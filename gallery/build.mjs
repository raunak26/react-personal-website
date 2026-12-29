import { build } from 'esbuild'
import { rooms } from './src/data.js'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
const read = path => readFile(path, 'utf8')
const photos = await Promise.all(
  rooms.map(async ({ slug }) => {
    const bytes = await readFile('views/' + slug + '.jpg')
    return 'data:image/jpeg;base64,' + bytes.toString('base64')
  })
)
const pack = await build({
  define: { GALLERY_PHOTOS: JSON.stringify(photos) },
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2020',
  format: 'iife',
  legalComments: 'inline'
})
let css = await read('src/style.css')
for (const [key, path] of Object.entries({
  fontRegular: '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  fontMono: '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'
})) {
  css = css.replace(
    key,
    'data:font/woff2;base64,' + (await readFile('node_modules/' + path)).toString('base64')
  )
}
const licenses = await Promise.all(
  ['three', '@fontsource-variable/manrope', '@fontsource/ibm-plex-mono'].map(lib =>
    read('node_modules/' + lib + '/LICENSE')
  )
)
const logo = 'data:image/png;base64,' + (await readFile('../public/images/me.png')).toString('base64')
const page = (await read('src/template.html'))
  .replace('/*LOGO*/', logo)
  .replace('/*STYLE*/', () => css)
  .replace('/*JS*/', () => pack.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
  .replace('<!--CREDITS-->', () => '<!--\n' + licenses.join('\n') + '\n-->')
// Keep the existing public links while excluding the previous React entry point.
await mkdir('dist/images', { recursive: true })
for (const path of ['RaunakAnand_Resume.pdf', 'robots.txt', 'images/me.png', 'images/profile.jpg']) {
  await copyFile('../public/' + path, 'dist/' + path)
}
await writeFile('dist/index.html', page)
console.log('dist/index.html • ' + (Buffer.byteLength(page) / 1024).toFixed(0) + ' KiB')
