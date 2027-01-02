// iPhone アプリのアイコンと起動画面の絵を、public/favicon.svg から作る。
//   node scripts/ios/make-icons.mjs
// App Store のアイコンは、角を丸めず・透明のない 1024px の正方形で出す（角は iPhone が丸める）。
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const ROOT = new URL('../../', import.meta.url)
const ASSETS = new URL('ios/App/App/Assets.xcassets/', ROOT)
const svg = readFileSync(new URL('public/favicon.svg', ROOT), 'utf8')
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`favicon.svg に ${from} がない`)
  return text.replace(from, to)
}
const fullBleed = swap(
  swap(svg, '<rect x="20" y="20" width="472" height="472" rx="104" fill="#172554" />', ''),
  '<rect x="32" y="32" width="448" height="448" rx="92" fill="url(#background)" />',
  '<rect width="512" height="512" fill="url(#background)" />',
)

const browser = await chromium.launch()
try {
  const shot = async (picture, size, file, omitBackground) => {
    const page = await browser.newPage({ viewport: { width: size, height: size } })
    await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${picture}`)
    writeFileSync(new URL(file, ASSETS), await page.screenshot({ omitBackground }))
    await page.close()
  }
  await shot(fullBleed, 1024, 'AppIcon.appiconset/AppIcon.png', false)
  for (const scale of [1, 2, 3]) await shot(svg, 128 * scale, `Splash.imageset/splash-${scale}x.png`, true)
} finally {
  await browser.close()
}
for (const old of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) rmSync(new URL(`Splash.imageset/${old}`, ASSETS), { force: true })
writeFileSync(new URL('Splash.imageset/Contents.json', ASSETS), `${JSON.stringify({
  images: [1, 2, 3].map((scale) => ({ idiom: 'universal', filename: `splash-${scale}x.png`, scale: `${scale}x` })),
  info: { version: 1, author: 'xcode' },
}, null, 2)}\n`)
