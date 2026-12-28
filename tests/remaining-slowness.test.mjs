// 公開までの残りの遅さ（requests/2026-12-28-remaining-slowness.json）。
// 2026-12-28、画面テスト（開発サーバーでアプリを開くテスト）は、アプリが起動後に裏で先読みする教材のデータ（社会・理科・会話・数学など
// 約410ファイル）を、開く画面に関係なく全部読んでいた。テストの控えは「読んだファイルが変わったら流し直す」ので、そのどれか1つが
// 変わるたびに、ほぼ全部の画面テストが流れ直していた。画面テストでは先読みを止め、公開版では必ず先読みすることを守る。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SKIP_WARMUP_ENV } from '../scripts/run-tests.mjs'

const read = (rel) => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8')

test('テストの道具は、画面テストの開発サーバーへ「先読みしない」の印を渡す', () => {
  assert.equal(SKIP_WARMUP_ENV, 'VITE_SKIP_CATALOG_WARMUP', 'vite がアプリへ渡すのは VITE_ で始まる環境変数だけ')
  assert.match(read('scripts/run-tests.mjs'), /\[SKIP_WARMUP_ENV\]: '1'/, 'テストの子へ渡す env に印がない')
})

test('アプリは、開発サーバーで印があるときだけ先読みを止める（公開版のビルドでは必ず先読みする）', () => {
  const main = read('src/main.jsx')
  // DEV（開発サーバー）との && でなければ、公開版のビルドに印が紛れたときに先読みが止まる。
  assert.match(main, /const skipWarmup = import\.meta\.env\.DEV && import\.meta\.env\.VITE_SKIP_CATALOG_WARMUP === '1'/)
  assert.match(main, /loadDeferredData\(\)\.catch\(\(\) => \{\}\)\.then\(\(\) => \(skipWarmup \? null : warmCatalog\(\)\)\)/, '画面を開くのに要る読み込み（loadDeferredData）は止めない')
  assert.equal(main.match(/warmCatalog\(/g).length, 1, '先読みを呼ぶ所は1つ（印を見ない呼び出しを足さない）')
})

test('先読みそのものを確かめるテストは、印を外してから開発サーバーを起こす', () => {
  const source = read('tests/catalog-response-regression.test.mjs')
  const off = source.indexOf('delete process.env.VITE_SKIP_CATALOG_WARMUP')
  assert.ok(off > 0 && off < source.indexOf('vite = await createServer('), '印を外すのが、開発サーバーを起こすより後になっている')
})

test('測った結果を依頼台帳に残し、決まりに書く', () => {
  const ledger = JSON.parse(read('requests/2026-12-28-remaining-slowness.json'))
  // トップページを開いただけで読む src のファイル数（先読みあり → なし）。
  assert.ok(ledger.measured.portalFiles.before > ledger.measured.portalFiles.after, '先読みを止めても、読むファイルが減っていない')
  // 大きな組2つを、順番に流す場合と並べて流す場合の計算（順番の仕組みを変えなかった理由）。
  assert.ok(ledger.measured.lockSimulation.length >= 3)
  assert.match(read('CLAUDE.md'), /VITE_SKIP_CATALOG_WARMUP/)
})

test('やり直しになった公開は、先に push する番を持つ公開の push を待ってから監査を始める', () => {
  const source = read('scripts/ship-from-clone.sh')
  const retry = source.slice(source.indexOf('node "$SLOTS" --priority $$'), source.indexOf('audit\n  commit'))
  // 番をもらう → 先の番の push を待つ → origin の最新に写し直す、の順（待つ前に写し直すと、先の公開の中身が入らない）。
  assert.ok(retry.indexOf('--push-turn $$') > 0 && retry.indexOf('--push-turn $$') < retry.indexOf('refresh'), '先の番の push を待つのが、写し直しより後になっている')
  assert.match(read('CLAUDE.md'), /先の番の実行が push するまで監査を始めない/)
})
