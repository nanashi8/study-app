// 部品を読むだけの Vite（middlewareMode）は、依存の事前まとめ（rolldown）を始めない
// （requests/2026-12-25-vite-ssr-no-prebundle.json）。使わないのに裏で始めて、動いている間に閉じ、
// テストの中身が全部通ったあとに Node ごと落ちることがあった（2026-12-25 に tests/math-exam.test.mjs で2回）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const ROOT = new URL('../', import.meta.url)
const files = ['tests', 'scripts'].flatMap((folder) => readdirSync(new URL(folder, ROOT), { recursive: true })
  .filter((name) => /\.m?js$/.test(name) && !name.includes('node_modules'))
  .map((name) => `${folder}/${name}`))

/** createServer({ … }) の設定の文字列（かっこの対応で切り出す）。 */
function serverConfigs(source) {
  return [...source.matchAll(/createServer\(\{/g)].map((match) => {
    const start = match.index + match[0].length - 1
    let depth = 0
    for (let at = start; at < source.length; at += 1) {
      if (source[at] === '{') depth += 1
      else if (source[at] === '}') depth -= 1
      if (depth === 0) return source.slice(start, at + 1)
    }
    return source.slice(start)
  })
}

test('部品を読むだけの Vite は、どこでも依存の事前まとめを始めない', () => {
  const missing = []
  let count = 0
  for (const file of files) {
    for (const config of serverConfigs(readFileSync(new URL(file, ROOT), 'utf8'))) {
      if (!/middlewareMode:\s*true/.test(config)) continue
      count += 1
      if (!/optimizeDeps:\s*\{\s*noDiscovery:\s*true,\s*include:\s*\[\]\s*\}/.test(config)) missing.push(file)
    }
  }
  assert.ok(count >= 30, `${count}か所しか拾えない（切り出し方が合っていない）`)
  assert.deepEqual(missing, [], 'createServer に optimizeDeps: { noDiscovery: true, include: [] } を足す')
})
