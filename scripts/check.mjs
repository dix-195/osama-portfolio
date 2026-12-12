import { readFile, access } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

// Middleware-only Vite transforms TS without opening a port or running the app.
const loader = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { certificates, categories } = await loader.ssrLoadModule('/src/content/certificates.ts')
  const { profile, projects, study, skills, volunteer } =
    await loader.ssrLoadModule('/src/content/profile.ts')
  const existing = async (path) => access('public/' + path)
  const checkText = (entry) =>
    ['ar', 'en'].forEach((lang) =>
      assert.ok(entry[lang]?.trim(), 'Missing ' + lang + ' translation for ' + JSON.stringify(entry)),
    )
  async function pdf(path) {
    const content = await readFile('public/' + path)
    assert.equal(content.toString('ascii', 0, 5), '%PDF-')
    if (path.startsWith('certificates/')) {
      assert.ok(
        !content.includes('/Annots') && !content.includes('/URI ') && !content.includes('/EmbeddedFiles'),
        'Check PDF links: ' + path,
      )
    }
  }
  for (const entry of [
    profile.name,
    profile.title,
    profile.about,
    profile.aim,
    profile.intro,
    ...study.map((s) => s.label),
    ...skills.map((s) => s.name),
    ...volunteer.map((v) => v.title),
  ])
    checkText(entry)
  assert.equal(new Set(certificates.map((c) => c.id)).size, certificates.length)
  assert.ok(
    profile.email.includes('@') &&
      profile.phone.startsWith('+') &&
      profile.whatsapp === profile.phone.slice(1),
  )
  await pdf(profile.cv.slice(1))
  for (const name of ['share-ar.jpg', 'share-en.jpg', 'favicon.svg']) await existing(name)
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
  for (const item of study) checkText(item.text)
  for (const skill of skills)
    for (const [name, desc] of skill.items) {
      if (typeof name !== 'string') checkText(name)
      checkText(desc)
    }
  for (const lang of ['ar', 'en'])
    assert.equal(profile.nameParts.map((p) => p[lang]).join(' '), profile.name[lang])
  for (const { id, title, issuer, kind, date, category } of certificates) {
    assert.match(id, /^[a-z0-9-]+$/)
    assert.ok(categories[category])
    assert.equal(new Date(date).toISOString().slice(0, 10), date)
    ;[title, issuer, kind].forEach(checkText)
    await pdf('certificates/' + id + '.pdf')
    for (const ext of ['-sm.webp', '.webp']) await existing('certificates/' + id + ext)
  }
  for (const p of projects) {
    assert.equal(new URL(p.url).protocol, 'https:')
    if (p.repo) assert.equal(new URL(p.repo).protocol, 'https:')
    assert.ok(p.shots.length)
    ;[p.title, p.description, p.detail, p.tag].forEach(checkText)
    for (const s of p.shots) {
      checkText(s.label)
      await existing('projects/' + s.file + '.webp')
    }
  }
  console.log(
    'Validated CV, ' +
      certificates.length +
      ' certificates, ' +
      projects.length +
      ' projects, ' +
      projects.reduce((n, p) => n + p.shots.length, 0) +
      ' project screens and bilingual content.',
  )
} finally {
  await loader.close()
}
