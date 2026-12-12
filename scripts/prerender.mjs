import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const env = process.env
const url = new URL(
  env.SITE_URL ||
    'https://' +
      (env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL || 'osama-almasrafi.finebluebird4.chatgpt.site'),
)
const site = url.origin
const template = await readFile('dist/index.html', 'utf8')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const staging = '.prerender'
await build({
  configFile: false,
  resolve: {
    alias: {
      'three-core': fileURLToPath(new URL('../node_modules/three/build/three.core.js', import.meta.url)),
    },
  },
  plugins: [react()],
  publicDir: false,
  logLevel: 'error',
  build: {
    ssr: 'src/render.tsx',
    outDir: staging,
    emptyOutDir: true,
    target: 'node22',
    rollupOptions: { output: { entryFileNames: 'entry.mjs' } },
  },
})
const { render } = await import('../.prerender/entry.mjs')
for (const lang of ['ar', 'en']) {
  const { title, bio, url: canonical, markup, data } = render(lang, site)
  const folder = 'dist' + (lang === 'en' ? '/en' : '')
  const social = site + '/share-' + lang + '.jpg'
  const tags = [
    '<meta name="description" content="' + escape(bio) + '">',
    '<link rel="canonical" href="' + canonical + '">',
    '<link rel="alternate" hreflang="ar" href="' + site + '/">',
    '<link rel="alternate" hreflang="en" href="' + site + '/en/">',
    '<link rel="alternate" hreflang="x-default" href="' + site + '/">',
    ...Object.entries({
      'og:title': title,
      'og:description': bio,
      'og:type': 'profile',
      'og:url': canonical,
      'og:locale': lang === 'ar' ? 'ar_SA' : 'en_US',
      'og:image': social,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': title,
    }).map(([key, v]) => '<meta property="' + key + '" content="' + escape(v) + '">'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="' + social + '">',
    '<script type="application/ld+json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n    ')
  const html = template
    .replace(/<title>.*?<\/title>/, '<title>' + escape(title) + '</title>')
    .replace('lang="ar" dir="rtl"', lang === 'ar' ? 'lang="ar" dir="rtl"' : 'lang="en" dir="ltr"')
    .replace('<!--seo-->', () => tags)
    .replace('<!--app-->', () => markup)
  assert.ok(
    html.includes('application/ld+json') &&
      html.includes('id="certificates"') &&
      html.includes('id="journey"'),
  )
  for (const anchor of html.matchAll(/href="#([a-zA-Z0-9-]+)"/g))
    assert.ok(html.includes('id="' + anchor[1] + '"'), 'Broken anchor ' + anchor[0])
  assert.ok(html.includes(data.mainEntity.name))
  await mkdir(folder, { recursive: true })
  await writeFile(folder + '/index.html', html)
}
await rm(staging, { recursive: true, force: true })
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n')
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    site +
    '/</loc></url><url><loc>' +
    site +
    '/en/</loc></url></urlset>',
)
console.log('Rendered Arabic and English pages, checked navigation, generated SEO for ' + site)
