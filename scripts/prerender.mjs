import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, mkdir, rm, cp, access, readdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const env = process.env
const pages = process.argv.includes('--pages')
const url = new URL(
  pages ? 'https://dix-195.github.io/osama-portfolio/' : env.SITE_URL ||
    'https://' +
      (env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL || 'osama-almasrafi.finebluebird4.chatgpt.site'),
)
const base = url.pathname.replace(/\/?$/, '/')
const site = url.origin + base.slice(0, -1)
// Branch-based Pages serves the repository as-is. Reuse its public/ files in place.
const media = pages ? 'public/' : ''
const define = { 'import.meta.env.VITE_PUBLIC_PREFIX': JSON.stringify(media) }
await build({
  base,
  define,
  build: { assetsDir: pages ? 'pages-assets' : 'assets', copyPublicDir: !pages },
})
if (pages) await cp('public', 'dist/public', { recursive: true })
const template = await readFile('dist/index.html', 'utf8')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const staging = '.prerender'
await build({
  configFile: false,
  base,
  define,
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
  const social = site + '/' + media + 'share-' + lang + '.jpg'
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
    .replace('href="' + base + 'favicon.svg"', 'href="' + base + media + 'favicon.svg"')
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
  assert.match(html, /<script [^>]*src="[^"]+\.js"/)
  assert.ok(!html.includes('main.tsx'))
  for (const [, path] of html.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)) {
    assert.ok(path.startsWith(base), 'URL escapes project path: ' + path)
    await access('dist/' + path.slice(base.length))
  }
  await access('dist/' + media + 'share-' + lang + '.jpg')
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

if (pages) {
  // Only replace generated files after the build and both HTML checks have succeeded.
  await mkdir('en', { recursive: true })
  await mkdir('pages-assets', { recursive: true })
  await cp('dist/pages-assets', 'pages-assets', { recursive: true })
  for (const file of ['index.html', 'en/index.html', 'robots.txt', 'sitemap.xml']) {
    await cp('dist/' + file, file)
  }
  await writeFile('.nojekyll', '')
  const keep = new Set(await readdir('dist/pages-assets'))
  for (const file of await readdir('pages-assets')) {
    if (!keep.has(file) && /-[\w-]{8}\.(js|css|woff2?)$/.test(file)) await rm('pages-assets/' + file)
  }
  console.log('Prepared main / (root) for ' + site + '/')
}
