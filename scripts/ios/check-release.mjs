// App Store へ提出する前に、人が決めること・公開ページがそろっているかを確かめる。
//   npm run ios:check-release
import { readFileSync } from 'node:fs'
import { PUBLIC_APP_URL } from '../../src/lib/iosApp.js'

const ROOT = new URL('../../', import.meta.url)
const missing = []
if (readFileSync(new URL('public/support.html', ROOT), 'utf8').includes('data-contact="undecided"')) {
  missing.push('問い合わせ先が決まっていない（public/support.html の data-contact の段落を書き換える）')
}
for (const page of ['privacy.html', 'support.html']) {
  const url = `${PUBLIC_APP_URL}${page}`
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
    const published = response.ok ? await response.text() : null
    if (published === null) missing.push(`${url} がまだ公開されていない（${response.status}）`)
    else if (published !== readFileSync(new URL(`public/${page}`, ROOT), 'utf8')) missing.push(`${url} の中身が手元と違う（main へ push する）`)
  } catch (error) {
    missing.push(`${url} を確かめられない（${error.message}）`)
  }
}
if (missing.length) {
  console.error(`❌ まだ提出できない\n${missing.map((line) => `  - ${line}`).join('\n')}`)
  process.exitCode = 1
} else {
  console.log('✅ 問い合わせ先と公開ページがそろっている')
}
