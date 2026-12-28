// 公開の道具（scripts/ship-from-clone.sh）を同時に動かすのは3つまで。4つ目からは並んだ順に待ち、やり直しになった実行は
// 先に push する（scripts/checks/ship-slots.mjs。2026-12-10、5〜6セッションが同時に公開して origin が進み続け、
// やり直しが続いて「3回やり直しても push できない」で終わっていた）。
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { PUSH_WAIT_MS, enter, givePriority, leave, liveSlots, pushAhead, pushTurn, SLOTS } from '../scripts/checks/ship-slots.mjs'

const made = []
const children = []
after(() => {
  children.forEach((child) => child.kill('SIGKILL'))
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }))
})
// 札の時刻（3時間より古い札は数えないので、今に近い時刻にする）。
const BASE = Date.now() - 60_000
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-ship-slots-'))
  made.push(dir)
  return dir
}
// 生きている、ほかの処理（公開の道具の代わり）。
const sleeper = () => {
  const child = spawn('sleep', ['120'], { stdio: 'ignore' })
  children.push(child)
  return child
}
const waitFor = async (check, label, ms = 20_000) => {
  const until = Date.now() + ms
  while (Date.now() < until) {
    if (check()) return
    await new Promise((done) => setTimeout(done, 50))
  }
  assert.fail(`${label} が起きない`)
}

test('同時に動くのは3つまで。4つ目は並んだ順に待ち、何番目かを出して、空いたら進む', async () => {
  assert.equal(SLOTS(), 3)
  const dir = temp()
  const running = [sleeper(), sleeper(), sleeper()]
  running.forEach((child, index) => assert.equal(enter(child.pid, `/work/${index}`, { dir, now: BASE + index }), index, '3つ目までは待たない'))
  const env = { ...process.env, STUDY_APP_SHIP_SLOTS_DIR: dir, STUDY_APP_SHIP_SLOTS_POLL_MS: '50' }
  // 4つ目と5つ目（持ち主は生きている処理）。
  const owners = [sleeper(), sleeper()]
  const waiters = owners.map((owner, index) => {
    const child = spawn(process.execPath, ['scripts/checks/ship-slots.mjs', '--enter', String(owner.pid), `/work/late-${index}`], { env })
    children.push(child)
    let output = ''
    child.stdout.on('data', (chunk) => { output += chunk })
    const state = { child, output: () => output, code: null }
    child.on('exit', (code) => { state.code = code })
    return state
  })
  await waitFor(() => waiters.some((waiter) => /公開の順番待ち：1番目（同時に公開するのは3つまで。動いている公開：\/work\/0/.test(waiter.output())), '4つ目の順番待ちの知らせ')
  await waitFor(() => waiters.some((waiter) => /公開の順番待ち：2番目/.test(waiter.output())), '5つ目の順番待ちの知らせ')
  // 並んだ順（4つ目が1番目、5つ目が2番目）。
  const order = liveSlots(dir).map((ticket) => ticket.work)
  assert.deepEqual(order.slice(0, 3), ['/work/0', '/work/1', '/work/2'])
  // 先に並んだほうが1番目（2つがほぼ同時に並ぶので、どちらが先かは札の並びで見る）。
  const firstWork = order[3]
  const first = waiters[Number(firstWork.at(-1))]
  const second = waiters.find((waiter) => waiter !== first)
  assert.match(second.output().trim().split('\n').at(-1), /公開の順番待ち：2番目/)
  assert.equal(first.code, null)
  // 1つ終わると、1番目だけが進む。
  leave(running[0].pid, dir)
  await waitFor(() => first.code === 0, '1番目が進む')
  await new Promise((done) => setTimeout(done, 300))
  assert.equal(second.code, null, '2番目が先に進んだ')
  // 持ち主の処理が消えた札は数えない（止められた公開が番をふさがない）。
  running[1].kill('SIGKILL')
  await waitFor(() => second.code === 0, '2番目が進む')
})

test('やり直しになった実行は先に push する：ほかの実行は、その push が終わるまで push を待つ', async () => {
  const dir = temp()
  const [a, b, c] = [sleeper(), sleeper(), sleeper()]
  enter(a.pid, '/work/a', { dir, now: BASE + 1 })
  enter(b.pid, '/work/b', { dir, now: BASE + 2 })
  enter(c.pid, '/work/c', { dir, now: BASE + 3 })
  assert.deepEqual(pushAhead(a.pid, dir), [], 'やり直しがなければ待たない')
  givePriority(b.pid, { dir, now: BASE + 100 })
  givePriority(b.pid, { dir, now: BASE + 999 })
  assert.equal(liveSlots(dir).find((ticket) => ticket.pid === b.pid).priority, BASE + 100, '先の番は取り直さない')
  assert.deepEqual(pushAhead(a.pid, dir).map((ticket) => ticket.work), ['/work/b'])
  assert.deepEqual(pushAhead(b.pid, dir), [], '番を持つ実行は待たない')
  // 番は古い順。あとからやり直しになった実行は、先にやり直しになった実行を待つ。
  givePriority(c.pid, { dir, now: BASE + 200 })
  assert.deepEqual(pushAhead(c.pid, dir).map((ticket) => ticket.work), ['/work/b'])
  assert.deepEqual(pushAhead(b.pid, dir), [])
  // 先の実行が終わる（札が消える）と進む。
  const env = { ...process.env, STUDY_APP_SHIP_SLOTS_DIR: dir, STUDY_APP_SHIP_SLOTS_POLL_MS: '50' }
  const waiter = spawn(process.execPath, ['scripts/checks/ship-slots.mjs', '--push-turn', String(a.pid)], { env })
  children.push(waiter)
  let output = ''
  let code = null
  waiter.stdout.on('data', (chunk) => { output += chunk })
  waiter.on('exit', (status) => { code = status })
  await waitFor(() => /push を待つ：やり直しになった公開が先に push する（\/work\/b・\/work\/c）/.test(output), 'push を待つ知らせ')
  leave(b.pid, dir)
  leave(c.pid, dir)
  await waitFor(() => code === 0, 'push へ進む')
})

test('先に push する実行が終わらなくても、決めた時間で待つのをやめる（固まった公開がほかを止め続けない）', () => {
  const dir = temp()
  const [a, b] = [sleeper(), sleeper()]
  enter(a.pid, '/work/a', { dir, now: BASE + 1 })
  enter(b.pid, '/work/b', { dir, now: BASE + 2 })
  givePriority(b.pid, { dir })
  const lines = []
  const before = { wait: process.env.STUDY_APP_SHIP_PUSH_WAIT_MS, poll: process.env.STUDY_APP_SHIP_SLOTS_POLL_MS }
  process.env.STUDY_APP_SHIP_PUSH_WAIT_MS = '200'
  process.env.STUDY_APP_SHIP_SLOTS_POLL_MS = '50'
  try {
    assert.equal(pushTurn(a.pid, { dir, log: (line) => lines.push(line) }), false)
  } finally {
    for (const [name, value] of [['STUDY_APP_SHIP_PUSH_WAIT_MS', before.wait], ['STUDY_APP_SHIP_SLOTS_POLL_MS', before.poll]]) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  }
  assert.match(lines.at(-1), /待ったが終わらないので、先に push する/)
})

test('公開の道具は、clone を作る前に並び、終わったら札を消し、やり直しで番を持ち、push の前に番を待つ', () => {
  const source = readFileSync('scripts/ship-from-clone.sh', 'utf8')
  const enterAt = source.indexOf('node "$SLOTS" --enter $$ "$WORK"')
  assert.ok(enterAt > 0, '並ぶ所がない')
  // 使い方の誤り（usage）で止まる所は、全部が並ぶ前。並んだあとに clone を作る。
  const usage = [...source.matchAll(/fail "[^"]+" usage/g)].filter((match) => !/写しても origin\/main と同じ/.test(match[0]))
  assert.ok(usage.length >= 4)
  for (const match of usage) assert.ok(match.index < enterAt, `${match[0]} が並んだあとにある`)
  assert.ok(enterAt < source.indexOf('\nATTEMPTS='), '並ぶ前にやり直しの輪へ入る')
  assert.match(source, /trap '[^']*node "\$SLOTS" --leave \$\$[^']*' EXIT/)
  // やり直しの道は1つ（else の枝）で、番を持ってから写し直す。
  // やり直しの監査は、先に push する番を持つ公開の push を待ってから始める（先の push で必ずやり直しになる監査を流さない）。
  assert.match(source, /else\n\s+#[^\n]*\n\s+node "\$SLOTS" --priority \$\$\n(?:\s+#[^\n]*\n)+\s+node "\$SLOTS" --push-turn \$\$\n\s+refresh\n\s+fi/)
  // push は1か所で、その輪の先頭で番を待つ。
  assert.equal(source.match(/git push /g)?.length, 1)
  assert.match(source, /for try in 1 2 3 4 5; do\n\s+#[^\n]*\n\s+node "\$SLOTS" --push-turn \$\$\n\s+git fetch -q origin main/)
  // もうやり直しと決まっている公開は、push の番を待たない。番は、やり直しの監査（重いテストの組の時間切れ35分）より長く続く（2026-12-28）。
  assert.match(source, /\n {2}commit\n[^\n]*\n {2}if origin_moved; then\n[^\n]*\n {4}continue\n {2}fi\n {2}for try in/)
  if (!process.env.STUDY_APP_SHIP_PUSH_WAIT_MS) assert.ok(PUSH_WAIT_MS() >= 60 * 60 * 1000)
  // 同時に3つまでなら、番を持ってから先に push されるのは多くて2回。やり直しは5回まで。
  assert.match(source, /\nATTEMPTS=5\nfor attempt in \$\(seq 1 \$ATTEMPTS\); do/)
  assert.match(source, /fail "\$\{ATTEMPTS\}回やり直しても push できない/)
})

test('公開の道具を動かすと：番がふさがっていれば clone を作らずに待ち、使い方の誤りは並ばない', async () => {
  const dir = temp()
  const work = temp()
  const env = { ...process.env, STUDY_APP_SHIP_SLOTS_DIR: dir, STUDY_APP_SHIP_SLOTS_POLL_MS: '50', STUDY_APP_SHIP_RUNS: join(work, 'runs.jsonl') }
  // 使い方の誤り。
  const typo = spawnSync('bash', ['scripts/ship-from-clone.sh', '-w', work, '-m', 'x', 'no-such-file-for-test'], { encoding: 'utf8', env, timeout: 60_000 })
  assert.match(typo.stdout, /ファイルが見つからない/)
  assert.ok(!existsSync(dir) || readdirSync(dir).length === 0, '使い方の誤りで並んだ')
  // 3つ動いている。
  ;[sleeper(), sleeper(), sleeper()].forEach((child, index) => enter(child.pid, `/work/${index}`, { dir, now: BASE + index }))
  const ship = spawn('bash', ['scripts/ship-from-clone.sh', '-w', work, '-m', 'x', 'package.json'], { env })
  children.push(ship)
  let output = ''
  ship.stdout.on('data', (chunk) => { output += chunk })
  await waitFor(() => /公開の順番待ち：1番目/.test(output), '公開の道具の順番待ち')
  assert.ok(!existsSync(join(work, 'ship-clone')), '待つ前に clone を作り始めた')
  assert.equal(liveSlots(dir).length, 4)
  // 止めると、札は残らない（残っても、持ち主が消えた札は数えない）。
  ship.kill('SIGTERM')
  await waitFor(() => liveSlots(dir).length === 3, '止めた公開の札が消える')
  writeFileSync(join(work, 'done'), '')
})
