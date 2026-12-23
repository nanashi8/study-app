// 読んだものが分からないテスト（git・bash などのコマンドや vite の build を使う）は、申告した範囲（scripts/test-cache/scopes.mjs）の
// 外だけが変わったときは流し直さない（2026-12-10。前は作業ツリーのどこか1ファイルが変わるたびに19本が流れ直し、
// 重い3本のために文書だけの公開も機械全体の順番を待っていた）。
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { HEAVY_TEST } from '../scripts/test-cache/lock.mjs'
import { TEST_SCOPES, UNSCOPED_REASONS } from '../scripts/test-cache/scopes.mjs'
import { currentRecord, evaluateRecord, RECORDS_PER_TEST, saveRecord } from '../scripts/test-cache/store.mjs'

const made = []
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

const TESTS = {
  // 範囲（data・tests）を申告した、git を使うテスト。範囲の外の outside/own.txt は自分で読む。
  'scoped-git.test.mjs': `import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { test } from 'node:test'; test('a', () => { execFileSync('git', ['--version']); readFileSync('outside/own.txt') })`,
  // 申告のない、git を使うテスト。
  'unscoped-git.test.mjs': `import { execFileSync } from 'node:child_process'; import { test } from 'node:test'; test('b', () => { execFileSync('git', ['--version']) })`,
  // 機械の様子を見るだけのコマンド（ps）を使うテスト。読んだファイルで控える。
  'system-command.test.mjs': `import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { test } from 'node:test'; test('c', () => { execFileSync('ps', ['-p', String(process.pid)]); readFileSync('data/a.txt') })`,
}

const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: dir, encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))) })

function settle(dir) {
  const past = new Date(Date.now() - 60_000)
  const walk = (path) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.name === '.git') continue
      const full = join(path, entry.name)
      if (entry.isDirectory()) walk(full)
      else utimesSync(full, past, past)
    }
  }
  walk(dir)
}

function makeRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-test-scope-'))
  made.push(dir, `${dir}-cache`, `${dir}-lock`, `${dir}-lock.queue`, `${dir}-lock.stats.json`)
  for (const path of ['tests', 'data', 'outside', 'scripts/test-cache']) mkdirSync(join(dir, path), { recursive: true })
  copyFileSync('scripts/run-tests.mjs', join(dir, 'scripts/run-tests.mjs'))
  for (const name of readdirSync('scripts/test-cache')) copyFileSync(`scripts/test-cache/${name}`, join(dir, 'scripts/test-cache', name))
  // 使い捨てのリポジトリの申告の表。
  writeFileSync(join(dir, 'scripts/test-cache/scopes.mjs'), `export const TEST_SCOPES = { 'tests/scoped-git.test.mjs': ['data', 'tests'] }\nexport const scopeOf = (owner) => TEST_SCOPES[owner] ?? null\n`)
  for (const [name, body] of Object.entries(TESTS)) writeFileSync(join(dir, 'tests', name), body)
  writeFileSync(join(dir, 'package-lock.json'), '{}')
  writeFileSync(join(dir, 'data/a.txt'), 'a')
  writeFileSync(join(dir, 'outside/own.txt'), 'own')
  writeFileSync(join(dir, 'outside/unread.txt'), 'nobody reads this')
  git(dir, 'init', '-q')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'start')
  settle(dir)
  return dir
}

function run(dir) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(AUDIT_TEST_|NODE_OPTIONS$|NODE_TEST_|GIT_)/.test(key)))
  env.AUDIT_TEST_CACHE_DIR = `${dir}-cache`
  env.STUDY_APP_TEST_LOCK_DIR = `${dir}-lock`
  delete env.STUDY_APP_TEST_LOCK_HELD
  const result = spawnSync(process.execPath, ['scripts/run-tests.mjs'], { cwd: dir, env, encoding: 'utf8', timeout: 120_000 })
  const summary = result.stdout.match(/(\d+) ファイルのうち (\d+) ファイルを流した/)
  assert.ok(summary, result.stdout + result.stderr)
  assert.equal(result.status, 0, result.stdout + result.stderr)
  return { ran: Number(summary[2]), output: result.stdout }
}

const change = (dir, file, text) => {
  writeFileSync(join(dir, file), text)
  settle(dir)
}

test('範囲を申告したテストは、範囲の外だけが変わったときは流し直さず、範囲の中か自分で読んだファイルが変わると流し直す', () => {
  const dir = makeRepo()
  assert.equal(run(dir).ran, 3, '最初は全部流れる')
  assert.equal(run(dir).ran, 0, '何も変えなければ流れない')

  // 範囲の外の、だれも読まないファイル（依頼台帳や文書にあたる）。申告のないテストだけが流れ直す。
  change(dir, 'outside/unread.txt', 'changed outside, nobody reads')
  const outside = run(dir)
  assert.equal(outside.ran, 1, outside.output)
  assert.match(outside.output, /1本 読んだものが分からないテストで、作業ツリーの中身が前回の合格と違う：unscoped-git/)

  // commit で HEAD が変わっても（検証用の clone は毎回 HEAD が違う）、範囲を申告したテストは流れない。
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'next')
  const committed = run(dir)
  assert.doesNotMatch(committed.output.split('流し直した理由')[1] ?? '', /(?<!un)scoped-git/, committed.output)

  // 範囲の中。
  // 長さも変える（時刻を過去へ戻すので、同じ長さ・同じ秒だと git が変わっていないとみなす）。
  change(dir, 'data/a.txt', 'changed inside')
  const inside = run(dir)
  assert.match(inside.output, /申告した範囲の中身が前回の合格と違う：scoped-git/, inside.output)
  assert.match(inside.output, /data\/a\.txt が変わった：system-command/, inside.output)
  assert.equal(run(dir).ran, 0)

  // 範囲の外でも、テストが自分で読んだファイル。
  change(dir, 'outside/own.txt', 'changed own file')
  const own = run(dir)
  assert.match(own.output, /outside\/own\.txt が変わった：scoped-git/, own.output)
})

test('機械の様子を見るだけのコマンドは、読んだものが分からない印にしない', () => {
  const source = readFileSync('scripts/test-cache/preload.mjs', 'utf8')
  const pattern = source.match(/const readsNoFiles = \(command\) => \/\^\(([^)]+)\)\$\//)
  assert.ok(pattern, 'preload.mjs に readsNoFiles がない')
  const commands = pattern[1].split('|')
  // リポジトリの中身を読むコマンドを足さない。
  for (const command of ['git', 'bash', 'sh', 'tar', 'find', 'node', 'cat', 'grep']) assert.ok(!commands.includes(command), `${command} はリポジトリを読む`)
  assert.deepEqual(commands.sort(), ['footprint', 'launchctl', 'notifyutil', 'ps', 'sleep', 'which'])
})

test('コマンドやビルドを使うテストは、範囲を申告するか、申告しない理由を書く', () => {
  const files = readdirSync('tests').filter((name) => name.endsWith('.test.mjs')).map((name) => `tests/${name}`)
  const USES = /(spawn|spawnSync|exec|execSync|execFile|execFileSync)\(\s*['"`](git|bash|sh|\/bin\/sh|tar|find|gh)\b|\bbuild\(\{/
  const using = files.filter((file) => USES.test(readFileSync(file, 'utf8')))
  const listed = [...Object.keys(TEST_SCOPES), ...Object.keys(UNSCOPED_REASONS)]
  assert.deepEqual(using.filter((file) => !listed.includes(file)), [], 'scripts/test-cache/scopes.mjs に載っていない')
  assert.equal(new Set(listed).size, listed.length, '2つの表に同じテストがある')
  for (const file of listed) assert.ok(existsSync(file), `${file} がない`)
  for (const [file, scope] of Object.entries(TEST_SCOPES)) {
    assert.ok(scope.length > 0, file)
    for (const path of scope) assert.ok(existsSync(path), `${file} の範囲 ${path} がない`)
  }
  for (const [file, reason] of Object.entries(UNSCOPED_REASONS)) assert.ok(reason.length >= 8, file)
  // 重いテスト（機械全体の順番を待つ）で、読んだものが分からないものは、全部が範囲を申告している。
  const heavyUsing = using.filter((file) => HEAVY_TEST.test(readFileSync(file, 'utf8')))
  assert.deepEqual(heavyUsing.filter((file) => !TEST_SCOPES[file]), [], '重いテストが申告のないまま毎回流れ直す')
})

test('範囲の申告の表は、控えの道具の指紋に入る（表を変えたら前の控えを使わない）', () => {
  assert.match(readFileSync('scripts/test-cache/store.mjs', 'utf8'), /TOOL_FILES = \[[^\]]*'scopes\.mjs'/)
})

test('環境（道具の版）のちがう控えは消し合わない：直す前の道具と直した後の道具が同時に動いても、互いの合格を使える', () => {
  const root = mkdtempSync(join(tmpdir(), 'study-app-test-scope-records-'))
  made.push(root, `${root}-cache`)
  mkdirSync(join(root, 'data'))
  writeFileSync(join(root, 'data/a.txt'), 'a')
  const past = new Date(Date.now() - 60_000)
  utimesSync(join(root, 'data/a.txt'), past, past)
  const cacheDir = `${root}-cache`
  const owner = 'tests/x.test.mjs'
  const trace = () => ({ read: new Set(['data/a.txt']), stat: new Set(), list: new Set(), rlist: new Set(), uncacheable: new Set() })
  const save = (signature) => saveRecord({ root, cacheDir, owner, signature, trace: trace(), startedAt: Date.now() - 1000 })
  const hit = (signature) => evaluateRecord({ root, record: currentRecord(cacheDir, owner), signature, now: Date.now() })
  save('old-tools')
  save('new-tools')
  assert.equal(hit('new-tools').hit, true)
  assert.equal(hit('old-tools').hit, true, '直した後の道具の合格が、直す前の道具の控えを消した')
  // 交互に流しても増え続けない（同じ環境・同じ中身の控えは1件）。
  save('old-tools')
  save('new-tools')
  assert.equal(currentRecord(cacheDir, owner).length, 2)
  // どちらの環境でもない道具は使えない。中身が変われば、どの環境でも使えない（理由は今の環境の控えのものを出す）。
  assert.deepEqual(hit('other-tools'), { hit: false, reason: '環境が変わった' })
  writeFileSync(join(root, 'data/a.txt'), 'b')
  assert.deepEqual(hit('old-tools'), { hit: false, reason: 'data/a.txt が変わった' })
  assert.ok(RECORDS_PER_TEST >= 4)
})
