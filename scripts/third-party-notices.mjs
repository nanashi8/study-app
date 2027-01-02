// 公開版に入る部品の著作権表示（public/third-party-notices.txt の 5 番から後ろ）を、入れてある部品のライセンスの文から作る。
//   node scripts/third-party-notices.mjs --write
// 部品の並びは、本番のビルドの出力に入った部品を数えて決めた（2026-12-26）。部品を足したら PACKAGES に足す
// （tests/copyright-and-exam-credit.test.mjs が package.json の dependencies と照らす）。
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../', import.meta.url)
const FILE = new URL('public/third-party-notices.txt', ROOT)
const LINE = '='.repeat(78)
const MARK = `\n${LINE}\n5. Software libraries included in this app\n`

export const BUNDLED_PACKAGES = ['react', 'react-dom', 'scheduler', 'zustand', 'katex', 'compromise', 'efrt', 'grad-school', 'suffix-thumb', 'lz-string', 'qrcode.react', 'idb', 'tailwindcss']
export const IOS_PACKAGES = ['@capacitor/core', '@capacitor/ios', '@capacitor/filesystem', '@capacitor/share']
// Apache-2.0 の部品。全文は 2 番（PaddleOCR）に載せてある。
export const APACHE_PACKAGES = [['firebase', 'Copyright Google LLC'], ['jsqr', 'Copyright the jsQR authors (https://github.com/cozmo/jsQR)']]

const packageJson = (name) => JSON.parse(readFileSync(new URL(`node_modules/${name}/package.json`, ROOT), 'utf8'))
export function licenseText(name) {
  const dir = new URL(`node_modules/${name}/`, ROOT)
  const file = existsSync(dir) && readdirSync(dir).find((entry) => /^licen[sc]e/iu.test(entry))
  if (!file) throw new Error(`${name}: ライセンスの文がない`)
  return readFileSync(new URL(file, dir), 'utf8').replace(/\r\n/gu, '\n').replace(/[ \t]+$/gmu, '').trim()
}

const MICROSOFT_MIT = `MIT License

Copyright (c) Microsoft Corporation

${licenseText('react').slice(licenseText('react').indexOf('Permission is hereby granted'))}`

export function libraryNotices() {
  const parts = [`${MARK}${LINE}\n`]
  for (const name of BUNDLED_PACKAGES) parts.push(`--- ${name} (${packageJson(name).license}) ---\n\n${licenseText(name)}\n`)
  parts.push(`--- onnxruntime-web (MIT) ---\n\n${MICROSOFT_MIT}\n`)
  // iPhone アプリ（docs/ios/README.md）だけに入る部品。ion-ios-filesystem は Xcode が取り込むので node_modules にない（MIT、Copyright (c) 2025 Ionic）。
  for (const name of IOS_PACKAGES) parts.push(`--- ${name} (MIT, iPhone app only) ---\n\n${licenseText(name)}\n`)
  parts.push(`--- ion-ios-filesystem (MIT, iPhone app only) ---\n\nMIT License\n\nCopyright (c) 2025 Ionic\n\n${licenseText('react').slice(licenseText('react').indexOf('Permission is hereby granted'))}\n`)
  for (const [name, copyright] of APACHE_PACKAGES) parts.push(`--- ${name} (Apache-2.0) ---\n\n${copyright}\nLicensed under the Apache License, Version 2.0. The full text of the License is\nin section 2 of this file.\n`)
  parts.push(`${LINE}\n6. Fonts\n${LINE}\n`)
  parts.push(`--- Source Serif 4 (SIL Open Font License 1.1) ---\n\n${licenseText('@fontsource-variable/source-serif-4')}\n`)
  parts.push(`--- M PLUS Rounded 1c (SIL Open Font License 1.1, iPhone app only) ---\n\n${licenseText('@fontsource/m-plus-rounded-1c')}\n`)
  parts.push('--- KaTeX fonts ---\n\nThe KaTeX fonts are distributed with KaTeX under the MIT License shown in\nsection 5.\n')
  parts.push(`${LINE}\n7. CMU Pronouncing Dictionary\n   Used to make the phonetic symbols of the English words.\n${LINE}\n`)
  parts.push(`${readFileSync(new URL('scripts/data/cmudict-license.txt', ROOT), 'utf8').trim()}\n`)
  return parts.join('\n')
}

export function noticesFile(current) {
  const at = current.indexOf(MARK)
  return (at < 0 ? `${current.trimEnd()}\n` : current.slice(0, at)) + libraryNotices()
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const current = readFileSync(FILE, 'utf8')
  const next = noticesFile(current)
  if (process.argv.includes('--write')) writeFileSync(FILE, next)
  else if (current !== next) {
    console.error('❌ third-party-notices.txt が今の部品と合わない（node scripts/third-party-notices.mjs --write）')
    process.exitCode = 1
  }
}
