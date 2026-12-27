// テストの結果の控え。node --test の子プロセスへ NODE_OPTIONS=--import で読み込む。
// テスト1ファイルごとに「実際に読んだファイル」を記録し、合格したら中身のハッシュと一緒に控える。
// 次に流すとき、読んだファイルが1つも変わっていなければ、前回の合格をそのまま使って流さない。
// 外から入るもの（git などのコマンド）を使ったテストは、読んだものが分からないので控えない（毎回流す）。
import { createRequire, registerHooks, syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  appendHit, appendMiss, currentRecord, envSignature, evaluateRecord, GENERATED, loadTraces, removeRecord, saveRecord, saveTrace,
  usesTemp,
} from './store.mjs'
import { scopeOf } from './scopes.mjs'
import { treeState } from './tree.mjs'
import { acquireTestLock, isHeavyTest, LOCK_HELD_ENV } from './lock.mjs'
import { acquireMemory, testMemoryMb } from './memory.mjs'

const require = createRequire(import.meta.url)
const fs = require('node:fs')
const childProcess = require('node:child_process')

// node はテストのファイルの場所を本当の場所（/var → /private/var など）で渡すので、ROOT もそろえる。
const ROOT = process.env.AUDIT_TEST_ROOT && fs.realpathSync(process.env.AUDIT_TEST_ROOT)
const CACHE_DIR = process.env.AUDIT_TEST_CACHE_DIR
const USE_CACHE = process.env.AUDIT_TEST_USE_CACHE === '1'
const HIT_LOG = process.env.AUDIT_TEST_HIT_LOG
const MISS_LOG = process.env.AUDIT_TEST_MISS_LOG
// 作業ツリーの指紋を取る git は、テストの記録（読んだものが分からない印）に入れない。包む前の関数を取っておく。
const rawSpawnSync = childProcess.spawnSync
const { mkdtempSync, readdirSync, rmSync } = fs

const isTestChild = !process.env.AUDIT_TEST_OWNER
  && process.env.NODE_TEST_CONTEXT === 'child-v8'
  && Boolean(process.argv[1])
  && relative(ROOT ?? '', resolve(process.argv[1])).startsWith('tests')

if (ROOT && CACHE_DIR && (isTestChild || process.env.AUDIT_TEST_OWNER)) start()

function start() {
  const startedAt = Date.now()
  if (isTestChild) {
    const owner = relative(ROOT, resolve(process.argv[1])).split('\\').join('/')
    const signature = envSignature(ROOT)
    let before
    // 範囲を申告したテスト（scopes.mjs）は、範囲の中だけの指紋で比べる。
    const scope = scopeOf(owner)
    const state = () => (before ??= treeState(ROOT, rawSpawnSync, scope))
    if (USE_CACHE) {
      const verdict = evaluateRecord({ root: ROOT, record: currentRecord(CACHE_DIR, owner), signature, now: startedAt, state })
      if (verdict.hit) {
        appendHit(HIT_LOG, owner)
        // process.exit は呼ばない。Node 25 は、裏のコンパイル用スレッドが動いている間に process.exit すると、
        // 終了の途中で止まったまま終わらないことがある（2026-11-11、全教材監査が開始3秒で固まり7時間そのままだった。
        // 836回に6回）。テストの本体を空のモジュールに差し替えて、ふつうに終わらせる。
        skipTestBody(process.argv[1])
        return
      }
      appendMiss(MISS_LOG, owner, verdict.reason)
    }
    const source = fs.readFileSync(process.argv[1], 'utf8')
    // 重いテスト（ブラウザ・開発サーバー）を実際に流すときだけ、機械全体の順番を取る（ほかのセッションの重いテストと
    // 重ねない。scripts/test-cache/lock.mjs）。全監査・run-tests の中では、もう順番を持っているので待たない（LOCK_HELD_ENV）。
    // commit・push の前の確認は最初に順番を取らず、ここで取る。控えで済むテストと軽いテストは、ほかのセッションの
    // 全教材監査を待たない（2026-12-08、数秒の確認が約14分待った）。
    // 部品（tests/ の .mjs）経由でブラウザを使うテストも重いテスト（lock.mjs の isHeavyTest）。
    const heavy = isHeavyTest(process.argv[1], source)
    if (!process.env[LOCK_HELD_ENV] && heavy) acquireTestLock(`確認のテスト ${owner}`)
    // 実際に流すテストは、軽いテストも重いテストも、使う見込みのメモリの分だけ機械全体の枠を取る（足りなければ並んで待つ。
    // scripts/test-cache/memory.mjs）。順番は重いテストどうしを重ねないためのもので、軽いテストや、ほかのセッションの
    // 軽い組との合計は数えない（2026-12-27、合計が物理メモリをこえてスワップ 5GB になった）。控えで済むテストは取らない。
    acquireMemory(owner, testMemoryMb(owner, source, heavy))
    // かかった時間の控えは、順番と枠を待ったあとから数える（store.mjs の saveRecord）。
    const ranAt = Date.now()
    // 流す前の作業ツリーの指紋（読んだものが分からないテストは、終わったときの指紋と同じなら控える）。包む前に取る。
    state()
    process.env.AUDIT_TEST_OWNER = owner
    process.env.AUDIT_TEST_TRACE_DIR = mkdtempSync(join(tmpdir(), 'study-app-test-trace-'))
    // 一時フォルダを使うテストは、空の一時フォルダ（TMPDIR）で流し、終わったときに何も残っていないことを確かめる。
    // 2026-09-28、使い捨てのリポジトリ 112個・台帳のフォルダ 169個がたまっていた。前は tests/test-temp-cleanup.test.mjs が
    // そのテストを子としてもう一度流していた（約160秒。2026-11-05 にこちらへ移した）。
    const realTmp = process.env.TMPDIR
    const privateTmp = usesTemp(source) ? mkdtempSync(join(tmpdir(), 'study-app-test-tmp-')) : null
    if (privateTmp) process.env.TMPDIR = `${privateTmp}/`
    const trace = installTrace()
    // vite の build は Rust の中でファイルを読むので、読んだものが分からない。
    if (/\bbuild\(\{/.test(source)) trace.uncacheable.add('vite build')
    process.on('exit', (code) => {
      if (privateTmp) {
        const left = readdirSync(privateTmp)
        rmSync(privateTmp, { recursive: true, force: true })
        if (realTmp === undefined) delete process.env.TMPDIR
        else process.env.TMPDIR = realTmp
        if (left.length) {
          console.error(`\n${owner} が一時フォルダに作ったものを消さずに終わった：${left.slice(0, 10).join('、')}${left.length > 10 ? ` ほか${left.length - 10}件` : ''}`)
          process.exitCode = 1
        }
      }
      const merged = loadTraces(process.env.AUDIT_TEST_TRACE_DIR, trace)
      if (code !== 0 || process.exitCode) {
        removeRecord(CACHE_DIR, owner)
        return
      }
      saveRecord({
        root: ROOT, cacheDir: CACHE_DIR, owner, signature, trace: merged, startedAt, ranAt,
        state: { before, after: () => treeState(ROOT, rawSpawnSync, scope) },
        scope,
      })
    })
    return
  }
  const trace = installTrace()
  process.on('exit', () => saveTrace(process.env.AUDIT_TEST_TRACE_DIR, trace))
}

/** テストの本体（最初に読むファイル）を空のモジュールに差し替える。前回の合格を使うときに、流さずにふつうに終わらせる。 */
function skipTestBody(entry) {
  const target = fs.realpathSync(resolve(entry))
  const fallback = pathToFileURL(resolve(entry)).href
  registerHooks({
    load(url, context, next) {
      if (url.startsWith('file:') && (url === fallback || fileURLToPath(url) === target)) {
        return { format: 'module', source: '', shortCircuit: true }
      }
      return next(url, context)
    },
  })
}

function installTrace() {
  const trace = { read: new Set(), stat: new Set(), list: new Set(), rlist: new Set(), uncacheable: new Set() }
  const inside = (value) => {
    let text
    try {
      if (typeof value === 'string') text = value
      else if (value instanceof URL) text = fileURLToPath(value)
      else if (Buffer.isBuffer(value)) text = value.toString()
      else return null
    } catch {
      return null
    }
    const rel = relative(ROOT, resolve(text))
    if (rel.startsWith('..') || GENERATED.test(rel)) return null
    return rel === '' ? '.' : rel
  }
  const note = (set, value) => {
    const rel = inside(value)
    if (rel) set.add(rel)
  }

  registerHooks({
    load(url, context, next) {
      if (url.startsWith('file:')) note(trace.read, new URL(url))
      return next(url, context)
    },
  })

  const wrap = (target, names, record) => {
    for (const name of names) {
      const original = target[name]
      if (typeof original !== 'function') continue
      target[name] = function traced(...args) {
        record(args)
        return original.apply(this, args)
      }
      Object.assign(target[name], original)
    }
  }
  const noteRead = ([path]) => note(trace.read, path)
  // 開発サーバーのファイル監視は全フォルダを見て回るだけで、テストの結果には関わらない。
  const fromWatcher = () => /ReaddirpStream|NodeFsHandler|FSWatcher/.test(new Error().stack)
  const noteStat = ([path]) => {
    if (!fromWatcher()) note(trace.stat, path)
  }
  const noteList = ([path, options]) => {
    if (!fromWatcher()) note(options?.recursive ? trace.rlist : trace.list, path)
  }
  const noteGlob = ([pattern]) => trace.uncacheable.add(`glob ${pattern}`)
  wrap(fs, ['readFileSync', 'readFile', 'createReadStream', 'openSync', 'open'], noteRead)
  wrap(fs, ['statSync', 'stat', 'lstatSync', 'lstat', 'existsSync', 'exists', 'accessSync', 'access', 'realpathSync', 'realpath'], noteStat)
  wrap(fs, ['readdirSync', 'readdir', 'opendirSync', 'opendir'], noteList)
  wrap(fs, ['globSync', 'glob'], noteGlob)
  wrap(fs.promises, ['readFile', 'open'], noteRead)
  wrap(fs.promises, ['stat', 'lstat', 'access', 'realpath'], noteStat)
  wrap(fs.promises, ['readdir', 'opendir'], noteList)
  wrap(fs.promises, ['glob'], noteGlob)
  syncBuiltinESMExports()

  // node 以外のコマンドは読んだものが分からない。ブラウザの本体だけはリポジトリを読まない（画面は開発サーバー経由で traced）。
  const isBrowser = (command) => /ms-playwright|chrome|chromium|webkit|firefox/i.test(command)
  const isNode = (command) => command === process.execPath || /^node(\s|$)/.test(command)
  // 機械の様子を見るだけのコマンドは、リポジトリを読まない（処理の一覧・メモリの測り方・コマンドの場所・待つだけ）。
  const readsNoFiles = (command) => /^(which|ps|notifyutil|footprint|launchctl|sleep)$/.test(command.split(/\s+/)[0])
  const noteSpawn = (command, options) => {
    const text = String(command ?? '')
    if (isBrowser(text) || readsNoFiles(text)) return
    if (isNode(text) && !/[;&|]/.test(text) && (!options?.env || options.env.NODE_OPTIONS)) return
    trace.uncacheable.add(`command ${text.split(/\s+/)[0]}`)
  }
  const optionsOf = (args) => args.find((arg) => arg && typeof arg === 'object' && !Array.isArray(arg))
  wrap(childProcess, ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync'], (args) => noteSpawn(args[0], optionsOf(args)))
  wrap(childProcess, ['fork'], (args) => {
    const options = optionsOf(args)
    if (options?.env && !options.env.NODE_OPTIONS) trace.uncacheable.add('command fork')
  })
  syncBuiltinESMExports()
  return trace
}
