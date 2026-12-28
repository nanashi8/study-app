// 固まった処理を、時間切れで失敗にする。
// 2026-11-11、全教材監査が開始3秒で固まり、7時間そのままだった（前の日も7時間）。固まった処理は CPU を使わず、
// 失敗にも終了にもならないので、待っている側は気づけない。順番（lock.mjs）も持ち続けて、ほかの全監査・commit・push を待たせる。
// ここでは (1) 段ごとの時間切れ、(2) 子・孫のうち CPU が動かないまま残っているものの見張り、の2つで止める。
// 止めるときは、何が残っていたか（プロセスの一覧）を出してから、子・孫をまとめて止める。
import { spawn, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { waitingPids as lockWaitingPids } from './lock.mjs'
import { memoryWaitingPids } from './memory.mjs'

export const TIMED_OUT_STATUS = 124
// 機械全体の順番待ちの列（lock.mjs）に並んでいる間は、固まりではない。その時間は、時間切れにも「CPU が動かない」にも数えない
// （2026-12-10、done の確認がほかのセッションの重いテストの後ろで15分並び、「固まった」と止められて commit できなかった）。
// 2026-12-27 から、機械全体のメモリの枠（memory.mjs）を待って並んでいる間も同じに扱う。
const waitingPids = () => new Set([...lockWaitingPids(), ...memoryWaitingPids()])
const inLine = (table, pid, waiting) => waiting.size > 0 && (waiting.has(pid) || descendants(table, pid).some((row) => waiting.has(row.pid)))
const POLL_MS = 5000

const seconds = (text) => {
  // ps の time は macOS で「分:秒.百分の一」、Linux で「時:分:秒」（日があれば「日-時:分:秒」）。
  const [days, rest] = text.includes('-') ? text.split('-') : ['0', text]
  return rest.split(':').reduce((total, part) => total * 60 + Number(part), 0) + Number(days) * 86400
}

/** 今のプロセスの一覧（pid・親・使った CPU の秒・コマンド）。ps が使えなければ null。 */
export function processTable() {
  const result = spawnSync('ps', ['-Ao', 'pid=,ppid=,time=,command='], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (result.status !== 0 || !result.stdout) return null
  const table = []
  for (const line of result.stdout.split('\n')) {
    const match = line.match(/^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/)
    if (match) table.push({ pid: Number(match[1]), ppid: Number(match[2]), cpu: seconds(match[3]), command: match[4] })
  }
  return table
}

/** pid の子・孫（pid 自身は入れない）。 */
export function descendants(table, pid) {
  const children = new Map()
  for (const row of table) {
    if (!children.has(row.ppid)) children.set(row.ppid, [])
    children.get(row.ppid).push(row)
  }
  const found = []
  const walk = (parent) => {
    for (const row of children.get(parent) ?? []) {
      found.push(row)
      walk(row.pid)
    }
  }
  walk(pid)
  return found
}

const kill = (pid) => {
  try {
    process.kill(pid, 'SIGKILL')
  } catch {
    // もう終わっている
  }
}

/** pid と、その子・孫をまとめて止める。孫から先に止める（親を先に止めると、孫の親が変わってたどれなくなる）。 */
export function killTree(pid, table = processTable()) {
  for (const row of descendants(table ?? [], pid).reverse()) kill(row.pid)
  kill(pid)
}

/** 時間を「◯分」か、1分未満なら「◯秒」で。 */
export const duration = (ms) => (ms >= 60_000 ? `${Math.round(ms / 60_000)}分` : `${Math.round(ms / 1000)}秒`)

const brief = (command) => (command.length > 200 ? `${command.slice(0, 80)} … ${command.slice(-110)}` : command)

/**
 * 子・孫のうち「見張る相手」を選んで、CPU が動かない・長すぎるものを見つける見張りを作る。
 *   pick(row)  見張る相手なら、表示に使う名前を返す（そうでなければ null）
 *   idleMs     相手と、その子・孫の CPU が合わせてこれだけ動かなければ固まったとみなす
 *   maxMs      相手がこれより長く続いたら固まったとみなす
 * 返り値は (table, rootPid, now) => [{ pid, name, reason }]。
 */
export function stallWatcher({ pick, idleMs, maxMs, waiting = () => waitingPids() }) {
  const seen = new Map()
  // 一度知らせた相手は、もう知らせない（止めたあと、親が片付けるまで一覧に残ることがある）。
  const reported = new Set()
  return (table, rootPid, now = Date.now()) => {
    const stalled = []
    const alive = new Set()
    const lined = waiting()
    for (const row of descendants(table, rootPid)) {
      // 終わって片付けを待っているだけのもの（<defunct>）は相手にしない。
      const name = /^[<(]/.test(row.command) || reported.has(row.pid) ? null : pick(row)
      if (!name) continue
      alive.add(row.pid)
      const cpu = row.cpu + descendants(table, row.pid).reduce((total, child) => total + child.cpu, 0)
      const state = seen.get(row.pid) ?? { firstSeen: now, cpu, cpuChangedAt: now, lastSeen: now }
      if (cpu !== state.cpu) Object.assign(state, { cpu, cpuChangedAt: now })
      // 順番待ちの列に並んでいる間は、動かない時間にも続いた時間にも数えない。
      if (inLine(table, row.pid, lined)) {
        state.firstSeen += now - state.lastSeen
        state.cpuChangedAt = now
      }
      state.lastSeen = now
      seen.set(row.pid, state)
      if (now - state.cpuChangedAt >= idleMs) stalled.push({ pid: row.pid, name, reason: `CPU が ${Math.round((now - state.cpuChangedAt) / 1000)}秒 動かない` })
      else if (now - state.firstSeen >= maxMs) stalled.push({ pid: row.pid, name, reason: `${duration(now - state.firstSeen)} たっても終わらない` })
    }
    for (const found of stalled) reported.add(found.pid)
    for (const pid of seen.keys()) if (!alive.has(pid)) seen.delete(pid)
    return stalled
  }
}

/**
 * コマンドを流して終わるのを待つ。timeoutMs を過ぎたら、残っていたプロセスを出して子・孫ごと止め、status 124 を返す。
 * watch（stallWatcher）が固まった子を見つけたら、その子だけを止める（コマンドはその子の失敗として続く）。
 * 返り値は { status, timedOut, stalled, linedMs }。stalled は止めた子の名前。linedMs は順番・メモリの枠を待って並んでいた時間
 * （時間切れに数えなかった分。続けて流す側が、残りの時間を出すのに使う）。
 */
export function runWithDeadline(command, args, { label = command, timeoutMs, watch, pollMs = POLL_MS, log = (line) => console.error(line), ...options } = {}) {
  return new Promise((done, fail) => {
    const startedAt = Date.now()
    const child = spawn(command, args, { stdio: 'inherit', ...options })
    const stalled = []
    let timedOut = false
    // 順番待ちの列に並んでいた時間（時間切れに数えない）。
    let lined = 0
    let lastTick = startedAt
    const timer = setInterval(() => {
      const table = processTable()
      const now = Date.now()
      if (table && inLine(table, child.pid, waitingPids())) lined += now - lastTick
      lastTick = now
      if (timeoutMs && now - startedAt - lined >= timeoutMs) {
        timedOut = true
        clearInterval(timer)
        log(`\n❌ ${label} が ${duration(timeoutMs)} たっても終わらない（固まった）ので止めた${lined ? `（順番待ちの ${duration(lined)} は数えていない）` : ''}。残っていたプロセス：`)
        for (const row of descendants(table ?? [], child.pid)) log(`   pid ${row.pid}・CPU ${row.cpu}秒・${brief(row.command)}`)
        killTree(child.pid, table)
        return
      }
      if (!watch || !table) return
      for (const found of watch(table, child.pid)) {
        stalled.push(found.name)
        log(`\n❌ ${found.name} が固まった（${found.reason}）ので止めた（pid ${found.pid}・${brief(table.find((row) => row.pid === found.pid)?.command ?? '')}）`)
        killTree(found.pid, table)
      }
    }, pollMs)
    child.on('error', (error) => {
      clearInterval(timer)
      fail(error)
    })
    child.on('exit', (code) => {
      clearInterval(timer)
      done({ status: timedOut ? TIMED_OUT_STATUS : (code ?? 1), timedOut, stalled, linedMs: lined })
    })
  })
}

/**
 * テストの子に渡す環境。Mac のキーチェーンの証明書を読ませる NODE_USE_SYSTEM_CA を外す。
 * 2026-12-27、Mac からログアウトしている間に流れたテストが、キーチェーンを読めずに「SecItemCopyMatching failed -50」で落ち、
 * main の壊れと取りちがえた（この設定はアプリがセッションに渡している。テストは手元のサーバーしか使わないので要らない）。
 */
export const withoutSystemCa = (env = process.env) => Object.fromEntries(Object.entries(env).filter(([key]) => key !== 'NODE_USE_SYSTEM_CA'))

/** 環境変数の時間（ミリ秒）。なければ既定。テストが短い時間で確かめるために使う。 */
export const envMs = (name, fallback) => {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? value : fallback
}

// コマンドとして使う（同期で子を流す道具が、孫まで止める時間切れを使うため。scripts/check-requests.mjs の確認コマンド）。
//   node scripts/test-cache/deadline.mjs --timeout-ms <ミリ秒> --label <名前> -- <コマンド> [引数…]
// 時間切れなら、残っていたプロセスを出して子・孫ごと止め、終了コード 124。そうでなければコマンドの終了コード。
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const at = args.indexOf('--')
  const option = (name) => {
    const index = args.indexOf(name)
    return index >= 0 && index < at ? args[index + 1] : undefined
  }
  if (at < 0 || at === args.length - 1) {
    console.error('使い方: node scripts/test-cache/deadline.mjs --timeout-ms <ミリ秒> --label <名前> -- <コマンド> [引数…]')
    process.exitCode = 2
  } else {
    const [command, ...rest] = args.slice(at + 1)
    const { status } = await runWithDeadline(command, rest, {
      label: option('--label') ?? command,
      timeoutMs: Number(option('--timeout-ms')) || undefined,
      pollMs: envMs('STUDY_APP_STALL_POLL_MS', undefined),
    })
    process.exitCode = status
  }
}
