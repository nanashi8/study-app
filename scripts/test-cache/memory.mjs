// 機械全体のメモリの枠。テストを実際に流すとき、そのテストが使う見込みのメモリの分だけ枠を取り、足りなければ並んで待つ。
// 2026-12-27、16GB の機械でスワップ 5,059MB／6,144MB・圧縮メモリ 7,346MB・空き 87MB・負荷 88 になり、テストのプロセス
// （node と chrome-headless-shell）の使用量の合計が 18GB をこえた。そのとき動いていたのは、順番を持つ1セッションの重いテスト
// 4レーン（約11.4GB）と、順番の外でブラウザを開いていたテスト（1本 約2.3GB）、ほかの2セッションの軽いテスト。
// 本数の固定値（重い4レーン・軽い8本・ページ3枚）は、どれも「1つのセッションだけが流すとき」の数で、山が重なったときの
// 合計を誰も数えていなかった（2026-11-03 にスワップ 2.5GB、2026-12-08 にスワップ 10GB で、そのたびに本数を1つ変えていた）。
// ここでは本数ではなく、使う見込みのメモリの合計を機械全体で数える。全教材監査・commit と push の前の確認・origin での
// 流し直しが、どれもこの枠を通る。
// 枠は並んだ順に渡す。ただし、先に並んだテストが入らない間は、空きに入る後ろのテストが先に流れる（追い越し）。追い越されるのは
// 並んでから60秒までで、60秒待っても入らないテストがいたら、その後ろは空きがあっても待つ（大きいテストが小さいテストに
// 追い越され続けて流れないことがない）。2026-12-28：前は並んだ順に厳密に渡していて、先頭の大きいテストが空くのを待つ間、
// 空きに入る後ろのテストも待っていた（全部流す監査で、10秒以上の枠待ちが 65〜71回・合計 3,375〜3,797秒）。
//   node scripts/test-cache/memory.mjs                    今の枠（使っている量・持っているテスト・並んでいるテスト）を出す
//   node scripts/test-cache/memory.mjs --sample <記録.tsv>  枠を持っているテストごとの実際の使用量を、10秒ごとに記録へ足す（止めるまで）
//   node scripts/test-cache/memory.mjs --table <記録.tsv>   記録から、テストごとの実測の最大の表（memory-measured.json の中身）を出す
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, totalmem } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// 枠を持っている処理の子は、同じ枠の中で動く（テストが子として流す node が、親の枠を待って止まらない）。
export const MEMORY_HELD_ENV = 'STUDY_APP_TEST_MEMORY_HELD'
export const memoryDir = () => process.env.STUDY_APP_TEST_MEMORY_DIR ?? join(homedir(), '.cache', 'study-app-test-memory')

// ───────── テスト1本が使う見込み ─────────
// 実測は top の MEM（圧縮された分を含む。テストの node と、その子・孫のブラウザを合わせる）。ps の rss は圧縮・スワップされた分を
// 含まないので、足りないときほど小さく出る。2026-12-27 に全553本を流して測った（最初は軽い 400MB・重い 2,400MB・ページを
// 並べるテスト 4,300MB と見込み、自分のテストの使用量が枠を303回中2回こえた。実測は軽い組が見込みの平均1.38倍、
// ページ1枚の重いテスト99本の最大が 中央 2,099MB・90% 2,989MB・最大 3,937MB、ページ3枚のテストが 4,876〜6,953MB）。

// 実測の表（テストごとの実測の最大・MB）。--sample で測り、--table で作る。表にあるテストは、実測に余裕を足した分を取る。
export const MEASURED_FILE = fileURLToPath(new URL('./memory-measured.json', import.meta.url))
// 実測に足す余裕（1割）と、表に入れるのに要る測った回数（1〜2回しか測れなかったテストは、山を測れていない）。
export const MEASURED_MARGIN = 1.1
export const MIN_SAMPLES = 3
// 表にないテストの見込み。軽いテスト：node 1つ（8本並べたときの合計の最大 5,383MB＝1本 673MB）。
export const LIGHT_MB = 700
// 表にない重いテスト（ブラウザのページ1枚＋開発サーバーを持つ node）：ページ1枚の重いテスト99本の実測の最大の90%（2,989MB）。
export const HEAVY_MB = 3000
// 表にない、ページを並べるテスト（tests/parallel-pages.mjs）の2枚目からの1枚（3枚で 4,876〜6,953MB）。
export const PAGE_MB = 2000
// 実測では決められないテストの名指し。audit-commit-speed は、ページを並べる部品だけを読み込んで確かめる道具のテスト
// （ブラウザは開かない。部品を読み込むので、名指ししないとページ3枚のテストの見込みになる）。
export const TEST_MB = Object.freeze({
  'tests/audit-commit-speed.test.mjs': HEAVY_MB,
})
// テストの外に残す分（MB）：macOS の固定の分 約2,400MB＋Claude のアプリとセッション 約2,500MB＋そのほかの常駐 約2,400MB。
// 16GB の機械で枠は 9,084MB＝表にない重いテスト3本（9,000MB）が並ぶ大きさ（実測でも、重い3本の合計は最大 8,776MB）。
export const RESERVED_MB = 7300

// 並べるページの数（tests/parallel-pages.mjs の PAGE_COUNT と同じ決め方。tests/test-memory-budget.test.mjs が合わせる）。
export const pageCount = () => Math.max(1, Number(process.env.STUDY_APP_TEST_PAGES) || 3)

const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}
let measuredCache
/** 実測の表（テストのファイル → 実測の最大 MB）。 */
export const measuredMb = () => (measuredCache ??= Object.freeze(readJson(MEASURED_FILE) ?? {}))
/** 実測から見込みへ（余裕を足して 100MB 単位に切り上げる。軽いテスト1本分より小さくはしない）。 */
export const fromMeasured = (mb) => Math.max(LIGHT_MB, Math.ceil((mb * MEASURED_MARGIN) / 100) * 100)

/** テスト1本が使う見込みのメモリ（MB）。owner は tests/x.test.mjs、heavy は重いテストか（lock.mjs の isHeavyTest）。 */
export function testMemoryMb(owner, source, heavy, measured = measuredMb()) {
  if (TEST_MB[owner]) return TEST_MB[owner]
  if (Number.isFinite(measured[owner])) return fromMeasured(measured[owner])
  if (!heavy) return LIGHT_MB
  // ページを並べるテストは、部品（tests/parallel-pages.mjs）を読み込むもの。
  return HEAVY_MB + (/from\s+['"]\.\/parallel-pages\.mjs['"]/.test(source) ? (pageCount() - 1) * PAGE_MB : 0)
}

/** 枠の大きさ（MB）。物理メモリから、テストの外に残す分を引く。表にない重いテスト1本分より小さくはしない。 */
export function capacityMb(totalBytes = totalmem()) {
  const fixed = Number(process.env.STUDY_APP_TEST_MEMORY_MB)
  if (Number.isFinite(fixed) && fixed > 0) return fixed
  return Math.max(HEAVY_MB, Math.floor(totalBytes / 1048576) - RESERVED_MB)
}

// ───────── 枠 ─────────

// 持ち主の処理が消えていたら（強制終了など）、枠を取り上げる。テストのファイル1つは30分で止められるので
// （scripts/run-tests.mjs の FILE_MAX_MS）、これより古い札も取り上げる。
export const STALE_MS = 60 * 60 * 1000
// これだけ待っても空かなければ、待つのをやめて流す（枠の数えまちがいで全教材監査が止まり続けないため）。
export const MAX_WAIT_MS = 20 * 60 * 1000
// 入らないテストが追い越される時間の上限。これだけ待ったテストより後ろは、空きがあっても追い越さない（枠が空くのを待って、
// そのテストを流す）。重い145本の時間の控えで重い組を計算で流すと、上限なしでは大きいテストが最後まで流れず（待ちの最長 661秒）
// 組の時間は短くならない。30〜300秒では組の時間がほぼ同じ（1,670〜1,803秒。並んだ順は 1,782秒）なので、短い方の60秒にした。
export const OVERTAKE_MS = 60 * 1000
const envMs = (name, fallback) => {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? value : fallback
}
const pollMs = () => envMs('STUDY_APP_TEST_MEMORY_POLL_MS', 1000)
const maxWaitMs = () => envMs('STUDY_APP_TEST_MEMORY_MAX_WAIT_MS', MAX_WAIT_MS)
const overtakeMs = () => envMs('STUDY_APP_TEST_MEMORY_OVERTAKE_MS', OVERTAKE_MS)

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}
const holdersDir = (dir) => join(dir, 'holders')
const queueDir = (dir) => join(dir, 'queue')

/** フォルダの札を名前の順に返す。消えた処理・古すぎる札は取り除く。 */
function liveEntries(folder, now = Date.now()) {
  let names = []
  try {
    names = readdirSync(folder).filter((name) => name.endsWith('.json')).sort()
  } catch {
    return []
  }
  const entries = []
  for (const name of names) {
    const path = join(folder, name)
    const entry = readJson(path)
    // 書いている途中の札は読めない。次に見たときに読める。
    if (!entry) continue
    if (!alive(entry.pid) || now - entry.at > STALE_MS) {
      rmSync(path, { force: true })
      continue
    }
    entries.push({ ...entry, name, path })
  }
  return entries
}

/** 枠を持っているテスト（持った順ではなく pid の順）。 */
export const holders = (dir = memoryDir()) => liveEntries(holdersDir(dir))
/** 並んでいるテスト（並んだ順）。 */
export const tickets = (dir = memoryDir()) => liveEntries(queueDir(dir))
/**
 * いま枠を待って並んでいる処理の pid。固まりの見張り（deadline.mjs）が、並んでいるだけのテストを「CPU が動かない」
 * 「長すぎる」として止めないために使う。
 */
export const memoryWaitingPids = (dir = memoryDir()) => new Set(tickets(dir).map((ticket) => ticket.pid))

// 枠の数え直しと札の出し入れを、1つの処理ずつにする（数えてから書くまでの間に、ほかの処理が同じ空きを取らない）。
// 中は数ミリ秒で終わる。持ち主が消えていたら取り上げる。
function withGate(dir, fn) {
  const gate = join(dir, 'gate')
  for (;;) {
    try {
      mkdirSync(gate)
      writeFileSync(join(gate, 'owner.json'), JSON.stringify({ pid: process.pid, at: Date.now() }))
      break
    } catch (error) {
      if (error.code !== 'EEXIST' && error.code !== 'ENOENT') throw error
      // 枠のフォルダが外から消されていたら作り直す。取ったばかりの入口を取り上げられたとき（ENOENT）も、取り直す。
      if (error.code === 'ENOENT') {
        mkdirSync(dir, { recursive: true })
        continue
      }
      const owner = readJson(join(gate, 'owner.json'))
      let age = 0
      try {
        age = Date.now() - statSync(gate).mtimeMs
      } catch {
        continue
      }
      // 持ち主を書く前の一瞬は、少し待てば書かれる。10秒たっても書かれないか、持ち主が消えていれば取り上げる。
      if (owner ? (!alive(owner.pid) || age > 60_000) : age > 10_000) {
        rmSync(gate, { recursive: true, force: true })
        continue
      }
      sleep(20)
    }
  }
  try {
    return fn()
  } finally {
    rmSync(gate, { recursive: true, force: true })
  }
}

const minutes = (ms) => `${Math.max(1, Math.round(ms / 60000))}分`

/** この処理の親・祖先の pid（近い順）。ps が使えなければ空。 */
function ancestorPids() {
  const result = spawnSync('ps', ['-axo', 'pid=,ppid='], { encoding: 'utf8', timeout: 10_000, maxBuffer: 16 * 1024 * 1024 })
  if (result.status !== 0 || !result.stdout) return []
  const parent = new Map()
  for (const line of result.stdout.split('\n')) {
    const [pid, ppid] = line.trim().split(/\s+/).map(Number)
    if (pid > 0 && ppid >= 0) parent.set(pid, ppid)
  }
  const chain = []
  for (let pid = parent.get(process.pid); pid > 1 && !chain.includes(pid); pid = parent.get(pid)) chain.push(pid)
  return chain
}

/**
 * 並んでいる札（並んだ順。mb と、並んだ時刻 at）のうち、いま枠を取ってよい札の添字。
 * 前から順に見て、入る札には渡す（渡した分は、後ろの札を数えるときに使っているものとする。入る先頭を、後ろが先に取って
 * 入らなくしない）。入らない札は、並んでから limit たつまでは飛ばして後ろを見る（追い越し）。limit たっても入らない札が
 * いたら、そこで止める（後ろは空きがあっても待つ）。だれも持っていなければ、枠より大きい札も渡す。
 */
export function grantable(line, usedMb, heldCount, capacity, now, limit = OVERTAKE_MS) {
  const granted = []
  let used = usedMb
  let count = heldCount
  for (const [index, ticket] of line.entries()) {
    if (used + ticket.mb <= capacity || count === 0) {
      granted.push(index)
      used += ticket.mb
      count += 1
    } else if (now - ticket.at >= limit) break
  }
  return granted
}

/**
 * メモリの枠を mb だけ取る（空くまで並んで待つ。渡す順は grantable の説明）。返り値は手放す関数。
 * 枠を持っている処理の子なら、待たずに何もしない関数を返す。誰も持っていなければ、枠より大きいテストも流す。
 */
export function acquireMemory(label, mb, { log = (line) => console.error(line), dir = memoryDir(), capacity = capacityMb() } = {}) {
  if (process.env[MEMORY_HELD_ENV]) return () => {}
  const startedAt = Date.now()
  const ticketName = `${String(startedAt).padStart(15, '0')}-${String(process.pid).padStart(8, '0')}.json`
  const ticketPath = join(queueDir(dir), ticketName)
  const holderPath = join(holdersDir(dir), `${String(process.pid).padStart(8, '0')}.json`)
  const entry = { pid: process.pid, mb, label, cwd: process.cwd(), at: startedAt }
  // フォルダは消さないが、外から消されても置けるように、置くたびに作る。
  const putTicket = () => {
    mkdirSync(queueDir(dir), { recursive: true })
    writeFileSync(ticketPath, JSON.stringify(entry))
  }
  mkdirSync(holdersDir(dir), { recursive: true })
  putTicket()
  let lastLog = startedAt
  let forced = false
  let passed = []
  let nestedChecked = false
  for (;;) {
    const waited = Date.now() - startedAt
    const state = withGate(dir, () => {
      const held = holders(dir)
      const line = tickets(dir)
      const index = line.findIndex((ticket) => ticket.name === ticketName)
      // 自分の札が消えていたら（外から消された）置き直して、次に数えるときに並び直す。
      if (index < 0) putTicket()
      const used = held.reduce((sum, holder) => sum + holder.mb, 0)
      // 自分までの札のうち、いま渡してよい札（自分より前の、入る札の分は残して数える）。
      const takers = index < 0 ? [] : grantable(line.slice(0, index + 1), used, held.length, capacity, Date.now(), overtakeMs())
      const fits = takers.includes(index)
      const giveUp = waited >= maxWaitMs()
      if (fits || giveUp) {
        mkdirSync(holdersDir(dir), { recursive: true })
        writeFileSync(holderPath, JSON.stringify({ ...entry, at: Date.now() }))
        rmSync(ticketPath, { force: true })
        // 追い越した札（自分より前で、いま入らない札）。
        const passed = fits ? line.slice(0, index).filter((_, position) => !takers.includes(position)) : []
        return { granted: true, forced: !fits, used, count: held.length, passed }
      }
      // 大きさは入るのに渡されないのは、先に並んだテストの分を残しているとき（入る札の分か、60秒待った札が空くのを待つ分）。
      return { granted: false, used, count: held.length, ahead: Math.max(0, index), kept: used + mb <= capacity }
    })
    if (state.granted) {
      forced = state.forced
      passed = state.passed
      break
    }
    // 待つことになったら、1回だけ、親・祖先が枠を持っているかを見る。持っている処理の子・孫は、目印の環境変数がなくても
    // 親の枠の中で動く（親の見込みは、子・孫を合わせた実測で決めている）。道具のテストは、使い捨てのフォルダの小さな監査を
    // 環境変数を消して流す。2026-12-28、その中のテストが機械全体の枠に並び、ほかのセッションの監査と重なって5秒待ち、
    // 時間切れを確かめるテスト（tests/audit-hang-guard.test.mjs）が落ちた。
    if (!nestedChecked) {
      nestedChecked = true
      const ancestors = ancestorPids()
      const nested = ancestors.length > 0 && withGate(dir, () => {
        const found = holders(dir).some((holder) => ancestors.includes(holder.pid))
        if (found) rmSync(ticketPath, { force: true })
        return found
      })
      if (nested) {
        process.env[MEMORY_HELD_ENV] = '1'
        return () => {}
      }
    }
    if (Date.now() - lastLog >= 60_000) {
      lastLog = Date.now()
      log(`⏳ メモリの枠待ち：${state.ahead + 1}番目・${label} に ${mb}MB・いま使っている ${state.used}MB／${capacity}MB（${state.count}件）・待ち ${Math.round(waited / 1000)}秒${state.kept ? '・空きは先に並んだテストの分' : ''}`)
    }
    sleep(pollMs())
  }
  const waited = Date.now() - startedAt
  if (forced) log(`⚠ メモリの枠が ${minutes(waited)} 待っても空かないので、待つのをやめて流す（${label}・${mb}MB）。今の枠は node scripts/test-cache/memory.mjs`)
  else if (waited >= 10_000) log(`⏳ メモリの枠待ち ${Math.round(waited / 1000)}秒（${label}・${mb}MB）`)
  // 追い越したことを記録に残す（追い越しが効いているか・だれが追い越されているかを、監査の記録から数えられるように）。
  if (passed.length) log(`⏩ メモリの枠：入らない ${passed.length}件（先頭は ${passed[0].label}・${passed[0].mb}MB）より先に流す（${label}・${mb}MB）`)
  process.env[MEMORY_HELD_ENV] = '1'
  let released = false
  const release = () => {
    if (released) return
    released = true
    delete process.env[MEMORY_HELD_ENV]
    if (readJson(holderPath)?.pid === process.pid) rmSync(holderPath, { force: true })
  }
  // 止められたとき（kill）は、次に枠を数える処理が、消えた持ち主の札を取り除く。
  process.on('exit', release)
  return release
}

/** 今の枠を読める形で返す（道具の表示と見張り用）。 */
export function memoryReport(dir = memoryDir(), now = Date.now()) {
  const held = holders(dir)
  const line = tickets(dir)
  const used = held.reduce((sum, holder) => sum + holder.mb, 0)
  const row = (item) => `pid ${item.pid}・${item.mb}MB・${item.label}・${item.cwd}・${minutes(now - item.at)}前から`
  // 並んでから OVERTAKE_MS たった札は、もう追い越されない（後ろは、この札が流れるまで待つ）。
  const kept = (item) => (now - item.at >= overtakeMs() ? '・もう追い越されない' : '')
  return [
    `メモリの枠：使っている ${used}MB／${capacityMb()}MB（物理メモリ ${Math.floor(totalmem() / 1048576)}MB から、テストの外に残す ${RESERVED_MB}MB を引いた分）`,
    ...held.map((item) => `持っている：${row(item)}`),
    ...line.map((item, index) => `並んでいる（${index + 1}番目）：${row(item)}${kept(item)}`),
  ]
}

// ───────── 実測（見込みを実測に合わせるための道具） ─────────

const toMb = (text) => {
  const value = parseFloat(text)
  if (!Number.isFinite(value)) return 0
  if (/G/.test(text)) return value * 1024
  if (/M/.test(text)) return value
  if (/K/.test(text)) return value / 1024
  return value / 1048576
}

/** top -l 1 -stats pid,ppid,mem の出力を、プロセスの一覧（pid・親・使用量 MB）にする。 */
export function parseTop(text) {
  const rows = []
  for (const line of String(text).split('\n')) {
    const match = line.match(/^\s*(\d+)\s+(\d+)\s+(\d[\d.]*[BKMG])[+-]?\s*$/)
    if (match) rows.push({ pid: Number(match[1]), ppid: Number(match[2]), mb: toMb(match[3]) })
  }
  return rows
}

/** pid と、その子・孫の使用量の合計（MB）と数。一覧に pid がなければ null。 */
export function treeMb(rows, pid) {
  const own = rows.find((row) => row.pid === pid)
  if (!own) return null
  const children = new Map()
  for (const row of rows) {
    if (!children.has(row.ppid)) children.set(row.ppid, [])
    children.get(row.ppid).push(row)
  }
  let mb = own.mb
  let count = 1
  const walk = (parent) => {
    for (const row of children.get(parent) ?? []) {
      if (row.pid === parent) continue
      mb += row.mb
      count += 1
      walk(row.pid)
    }
  }
  walk(pid)
  return { mb: Math.round(mb), count }
}

/** 枠を持っているテストごとの「見込み」と「実際の使用量」を、いま1回測る。top が使えなければ空。 */
export function sampleHolders(dir = memoryDir()) {
  const result = spawnSync('top', ['-l', '1', '-o', 'mem', '-n', '600', '-stats', 'pid,ppid,mem'], { encoding: 'utf8', timeout: 30_000, maxBuffer: 16 * 1024 * 1024 })
  if (result.status !== 0 || !result.stdout) return []
  const rows = parseTop(result.stdout)
  return holders(dir).flatMap((holder) => {
    const tree = treeMb(rows, holder.pid)
    return tree ? [{ label: holder.label, estimate: holder.mb, actual: tree.mb, count: tree.count }] : []
  })
}

/**
 * 測った記録（--sample の tsv：時刻・テスト・見込み・実際・プロセスの数）から、テストごとの実測の最大の表を作る。
 * MIN_SAMPLES 回より少ないテストは入れない（山を測れていない）。ただし、1回でも実測がそのときの見込みをこえたテストは入れる
 * （見込みが小さいと分かったものを、測った回数が少ないからと落とさない）。前の表にあるテストは、前の値と今回の大きい方を残す
 * （10秒ごとの測定は短い山を取りこぼすので、小さい方へは自動で下げない。下げるときは、表からそのテストを消して測り直す）。
 */
export function measuredTable(tsv, previous = {}, { minSamples = MIN_SAMPLES, exists = (file) => existsSync(file) } = {}) {
  const max = new Map()
  const count = new Map()
  const over = new Set()
  for (const line of String(tsv).split('\n').slice(1)) {
    const [, label, estimate, actual] = line.split('\t')
    if (!label || !Number.isFinite(Number(actual))) continue
    max.set(label, Math.max(max.get(label) ?? 0, Number(actual)))
    count.set(label, (count.get(label) ?? 0) + 1)
    if (Number(actual) > Number(estimate)) over.add(label)
  }
  const table = { ...previous }
  for (const [label, mb] of max) if (count.get(label) >= minSamples || over.has(label)) table[label] = Math.max(mb, previous[label] ?? 0)
  // 消えたテストは外し、名前の順に並べる。
  return Object.fromEntries(Object.entries(table).filter(([file]) => exists(file)).sort(([a], [b]) => a.localeCompare(b)))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, file] = process.argv.slice(2)
  if (mode === '--sample' && file) {
    if (!existsSync(file)) writeFileSync(file, 'time\tlabel\testimate\tactual\tprocs\n')
    // 止められるまで測り続ける（全教材監査の間、裏で流す）。
    for (;;) {
      const now = new Date().toTimeString().slice(0, 8)
      for (const row of sampleHolders()) appendFileSync(file, `${now}\t${row.label}\t${row.estimate}\t${row.actual}\t${row.count}\n`)
      sleep(8000)
    }
  } else if (mode === '--table' && file) {
    console.log(JSON.stringify(measuredTable(readFileSync(file, 'utf8'), readJson(MEASURED_FILE) ?? {}), null, 2))
  } else if (mode) {
    console.error('使い方: node scripts/test-cache/memory.mjs [--sample <記録.tsv> | --table <記録.tsv>]')
    process.exitCode = 2
  } else {
    for (const line of memoryReport()) console.log(line)
  }
}
