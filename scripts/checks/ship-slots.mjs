#!/usr/bin/env node
// 公開の道具（scripts/ship-from-clone.sh）を同時に動かす数を決める（2026-12-10）。
// 5〜6セッションが同時に公開すると、監査の間に origin が進み続けてやり直しが続き、「3回やり直しても push できない」で終わった。
//   - 同時に動かすのは SLOTS（既定3）まで。それより後に来た実行は、並んだ順に待つ（何番目かを出す）。
//   - やり直しになった実行は「先に push する番」を持つ。ほかの実行は、その実行が push し終えるまで push を待つ
//     （番は古い順。待つのは PUSH_WAIT_MS まで）。やり直した実行が、また追い越されてやり直すのを止める。
// 並びの札は <場所>/<時刻>-<pid>.json。持ち主の処理が消えた札・3時間たった札は数えない。
//   node scripts/checks/ship-slots.mjs --enter <pid> <作業場所>  : 並んで、番が来るまで待つ
//   node scripts/checks/ship-slots.mjs --priority <pid>          : やり直しになった（先に push する番を持つ）
//   node scripts/checks/ship-slots.mjs --push-turn <pid>         : push してよくなるまで待つ
//   node scripts/checks/ship-slots.mjs --leave <pid>             : 札を消す
//   node scripts/checks/ship-slots.mjs                           : 今の並びを出す
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const slotsDir = () => process.env.STUDY_APP_SHIP_SLOTS_DIR ?? join(homedir(), '.cache', 'study-app-ship-slots')
const envNumber = (name, fallback) => (Number.isFinite(Number(process.env[name])) && process.env[name] !== undefined && process.env[name] !== '' ? Number(process.env[name]) : fallback)
export const SLOTS = () => Math.max(1, envNumber('STUDY_APP_SHIP_SLOTS', 3))
export const STALE_MS = 3 * 60 * 60 * 1000
// やり直しの監査（重いテストの組は約30分）が終わるより長く待つ。2026-12-28、20分で待つのをやめていたので、やり直しの監査が
// 終わる前にほかの公開が push し、同じ公開が2回・3回とやり直しになった。消えた処理の番は札ごと外れるので、待ち続けることはない。
export const PUSH_WAIT_MS = () => envNumber('STUDY_APP_SHIP_PUSH_WAIT_MS', 60 * 60 * 1000)
const POLL_MS = () => envNumber('STUDY_APP_SHIP_SLOTS_POLL_MS', 2000)

const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** 生きている札の並び（古い順）。持ち主の消えた札・古すぎる札は消す。 */
export function liveSlots(dir = slotsDir(), now = Date.now()) {
  let names = []
  try {
    names = readdirSync(dir).filter((name) => name.endsWith('.json')).sort()
  } catch {
    return []
  }
  const live = []
  for (const name of names) {
    let ticket
    try {
      ticket = JSON.parse(readFileSync(join(dir, name), 'utf8'))
    } catch {
      continue
    }
    if (!alive(ticket.pid) || now - ticket.at > STALE_MS) rmSync(join(dir, name), { force: true })
    else live.push({ ...ticket, name })
  }
  return live
}

const mine = (dir, pid) => liveSlots(dir).find((ticket) => ticket.pid === pid)

export function enter(pid, work, { dir = slotsDir(), log = console.log, now = Date.now() } = {}) {
  mkdirSync(dir, { recursive: true })
  if (!mine(dir, pid)) {
    writeFileSync(join(dir, `${String(now).padStart(15, '0')}-${String(pid).padStart(8, '0')}.json`), JSON.stringify({ pid, work, at: now }))
  }
  let shown = ''
  for (;;) {
    const live = liveSlots(dir)
    const index = live.findIndex((ticket) => ticket.pid === pid)
    if (index < 0) throw new Error(`並びの札が消えた（pid ${pid}）`)
    if (index < SLOTS()) return index
    const line = `⏳ 公開の順番待ち：${index - SLOTS() + 1}番目（同時に公開するのは${SLOTS()}つまで。動いている公開：${live.slice(0, SLOTS()).map((ticket) => `${ticket.work}（${Math.round((Date.now() - ticket.at) / 60000)}分前から）`).join('・')}）`
    if (line !== shown) log(line)
    shown = line
    sleep(POLL_MS())
  }
}

export function leave(pid, dir = slotsDir()) {
  for (const ticket of liveSlots(dir)) if (ticket.pid === pid) rmSync(join(dir, ticket.name), { force: true })
}

/** やり直しになった実行に、先に push する番を持たせる（もう持っていれば変えない）。 */
export function givePriority(pid, { dir = slotsDir(), now = Date.now() } = {}) {
  const ticket = mine(dir, pid)
  if (!ticket || ticket.priority) return
  const { name, ...rest } = ticket
  writeFileSync(join(dir, name), JSON.stringify({ ...rest, priority: now }))
}

/** 自分より先に push する番を持つ、ほかの実行。 */
export function pushAhead(pid, dir = slotsDir()) {
  const live = liveSlots(dir)
  const own = live.find((ticket) => ticket.pid === pid)
  return live.filter((ticket) => ticket.pid !== pid && ticket.priority && (!own?.priority || ticket.priority < own.priority))
}

export function pushTurn(pid, { dir = slotsDir(), log = console.log } = {}) {
  const startedAt = Date.now()
  let shown = ''
  for (;;) {
    const ahead = pushAhead(pid, dir)
    if (!ahead.length) return true
    if (Date.now() - startedAt >= PUSH_WAIT_MS()) {
      log(`▶ やり直した公開（${ahead.map((ticket) => ticket.work).join('・')}）を${Math.round(PUSH_WAIT_MS() / 60000)}分待ったが終わらないので、先に push する`)
      return false
    }
    const line = `⏳ push を待つ：やり直しになった公開が先に push する（${ahead.map((ticket) => ticket.work).join('・')}）`
    if (line !== shown) log(line)
    shown = line
    sleep(POLL_MS())
  }
}

function main() {
  const [command, pidText, work] = process.argv.slice(2)
  const pid = Number(pidText)
  if (!command) {
    const live = liveSlots()
    console.log(live.length ? live.map((ticket, index) => `${index < SLOTS() ? '動いている' : '待っている'}：${ticket.work}（pid ${ticket.pid}・${Math.round((Date.now() - ticket.at) / 60000)}分前から${ticket.priority ? '・先に push する番' : ''}）`).join('\n') : '公開の道具は動いていない')
    return
  }
  if (!Number.isInteger(pid) || pid <= 0) {
    console.error('pid を渡す')
    process.exitCode = 2
    return
  }
  if (command === '--enter') enter(pid, work ?? '')
  else if (command === '--leave') leave(pid)
  else if (command === '--priority') givePriority(pid)
  else if (command === '--push-turn') pushTurn(pid)
  else {
    console.error(`分からない指示：${command}`)
    process.exitCode = 2
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
