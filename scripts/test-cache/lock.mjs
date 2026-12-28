// 機械全体でテストを流すのを1つずつにする順番待ち。
// 2026-11-03、2つのセッションが同時に全監査を流し、ブラウザを使うテストが重なってメモリが足りなくなり（16GB の機械で
// スワップ 2.5GB・書き出し23万回）、どちらの全監査も大きく遅れた。並べて流すより、1つずつ流す方が早く終わる。
// 全監査（record-content-audit.mjs）・テスト（run-tests.mjs）・commit と push の前の確認（check-requests.mjs）がこれを通る。
// 待っている側は、先に流しているもの（何をしているか・いつからか）を表示する。
// 2026-12-10、全教材監査が最初から最後まで順番を持ち、軽いテストや check:content まで待たせていた（62回の待ちで合計755分・
// 最長78分）。全監査は最初に順番を取らず、テストの道具（run-tests.mjs）が重いテストを実際に流すときだけ取る。
// 2026-12-28 から、取るのは流す重いテストの見込みの合計が大きい実行だけ（下の SMALL_HEAVY_MS）。commit・push の前の確認の
// テストは1本ずつなので取らない。
// 順番は並んだ順に渡す（前は2秒ごとに取りに行く早い者勝ちで、後から来たものが追い越せた）。並んだ処理は札（<順番>.queue/）を置き、
// いちばん古い生きている札の処理だけが順番を取りに行く。待っている側には何番目か・前に並ぶもの・見込みの待ち時間を出す。
// 見込みは、順番を持った時間の控え（<順番>.stats.json。種類ごとに最近の5回）の平均から出す。
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

// ブラウザや開発サーバーを使う重いテスト（scripts/run-tests.mjs が本数をしぼる組）。メモリを多く使うのはこれ。
export const HEAVY_TEST = /playwright|createServer\(\{|startCustomCardBrowser|preview\(\{|\bbuild\(\{/

// 機械全体の順番を待つのは、重いテストを流す見込みの合計がこれをこえる実行だけ。それ以下の実行は順番を待たず、メモリの枠
// （memory.mjs）だけで流す。2026-12-28、順番は重いテストの組の全部（1回 最長35分）を持ち主が流し終えるまで渡らないので、
// 重いテストを数本（1〜3分）流すだけの公開が、ほかのセッションの組を並んだ順に待っていた（残っていた公開の記録で、
// 6〜40本を流した実行14回の 12,142秒のうち 8,984秒・74%が順番待ち。最長 1,626秒。requests/2026-12-28-queue-wait-defects.json）。
// メモリは 12-27 から枠が機械全体で数えるので、順番に残る役目は「大きい組どうしを並べない」ことだけ
// （大きい組を交互に流すと、どちらも遅く終わる）。小さい実行を先に通しても、大きい組はほとんど遅れない。
export const SMALL_HEAVY_MS = 10 * 60 * 1000
// 前回の時間の控えがない重いテスト（新しいテスト・落ちたあとのテスト）の見込み。
export const UNKNOWN_HEAVY_MS = 2 * 60 * 1000
// テストでは短くする（STUDY_APP_TEST_SMALL_HEAVY_MS。0 なら、重いテストを1本でも流す実行は順番を待つ）。
export const smallHeavyMs = () => {
  const raw = process.env.STUDY_APP_TEST_SMALL_HEAVY_MS
  const value = Number(raw)
  return raw !== undefined && raw !== '' && Number.isFinite(value) && value >= 0 ? value : SMALL_HEAVY_MS
}
/** 実際に流す重いテストの見込みの合計（ms）。durations はテストごとの前回の時間（分からなければ null）。 */
export const heavyEstimateMs = (durations) => durations.reduce((sum, ms) => sum + (Number.isFinite(ms) && ms > 0 ? ms : UNKNOWN_HEAVY_MS), 0)
/** 機械全体の順番を待つ実行か（実際に流す重いテストの見込みの合計が、決めた時間をこえる）。 */
export const needsTestLock = (durations, limit = smallHeavyMs()) => durations.length > 0 && heavyEstimateMs(durations) > limit

// テストが tests/ の中の部品（tests/subject-screen-harness.mjs など）を読み込み、その部品がブラウザや開発サーバーを使うなら、
// そのテストも重いテスト。2026-12-27、部品経由でブラウザや開発サーバーを使うテスト17本（ブラウザを開く画面テスト7本・
// 開発サーバーだけの10本）が、本体に印の語がないために軽いテストの組（8本並べる・順番を待たない）で流れ、ほかのセッションの
// 重いテストと重なってメモリが足りなくなった（画面テストは1本で 2.3〜3.0GB）。
// たどるのは tests/ の中だけ（scripts/ の道具は、印の語を説明や判定の式として持つだけのものがある）。
const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\.{1,2}\/[^'"]+)['"]/g

/**
 * 重いテスト（ブラウザ・開発サーバー・ビルドを使う）か。テストの本体だけでなく、読み込む tests/ の部品もたどる。
 * 全教材監査の組分け（run-tests.mjs）・確認のテストの順番取り（preload.mjs）・origin での流し直し（tool-health.mjs）が、
 * どれもこの1つの判定を使う（判定が場所ごとに違うと、どこかで順番の外に出る）。
 * @param {string} path テストのファイルの場所  @param {string} [source] 読んであれば中身
 */
export function isHeavyTest(path, source) {
  const start = resolve(path)
  const folder = dirname(start)
  const seen = new Set([start])
  const pending = [[start, source]]
  while (pending.length) {
    const [file, known] = pending.pop()
    let text = known
    if (text === undefined) {
      try {
        text = readFileSync(file, 'utf8')
      } catch {
        // ない部品は読めない（テストを流せば、そこで落ちる）。
        continue
      }
    }
    if (HEAVY_TEST.test(text)) return true
    for (const [, target] of text.matchAll(RELATIVE_IMPORT)) {
      const next = resolve(dirname(file), target)
      // テストと同じフォルダ（tests/）の部品だけをたどる。
      if (dirname(next) !== folder || seen.has(next)) continue
      seen.add(next)
      pending.push([next, undefined])
    }
  }
  return false
}

// 順番を持っている処理の子は、同じ順番の中で動く（持っている処理から呼ばれたテストが自分を待たない）。
export const LOCK_HELD_ENV = 'STUDY_APP_TEST_LOCK_HELD'
// やり直しになった公開（scripts/ship-from-clone.sh の2回目からの監査）は、並んだ時刻ではなく、公開を始めた時刻で並ぶ。
// 2026-12-28、全教材監査を一度通した公開が、待つ間に origin の中身が進んでやり直しになり、重いテストの順番の列の
// いちばん後ろ（あとから始まった公開2つの後ろ・見込み約50分）に並び直した。やり直しの公開が持つ「先に push する番」は
// 20分で切れるので、並んでいる間にまた別の公開が先に入り、やり直しが続く（12-28 は成功11回のうち5回がやり直し）。
// 公開を始めた時刻（ミリ秒）を、この環境変数で渡す。
export const LOCK_SINCE_ENV = 'STUDY_APP_TEST_LOCK_SINCE'
export const lockDir = () => process.env.STUDY_APP_TEST_LOCK_DIR ?? join(homedir(), '.cache', 'study-app-test-lock')
// 持ち主の処理が消えていたら（強制終了など）、順番を取り上げる。念のため、これより古い順番も取り上げる。
export const STALE_MS = 3 * 60 * 60 * 1000
// 取りに行く間隔。テストでは短くする（STUDY_APP_TEST_LOCK_POLL_MS）。
const WAIT_MS = Number(process.env.STUDY_APP_TEST_LOCK_POLL_MS) || 2000
const STATS_KEEP = 5

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}
// 順番のフォルダが作られた時刻（読めなければ、今＝作られたばかりとみなす）。
const createdAt = (dir) => {
  try {
    return statSync(dir).mtimeMs
  } catch {
    return Date.now()
  }
}
const readOwner = (dir) => {
  try {
    return JSON.parse(readFileSync(join(dir, 'owner.json'), 'utf8'))
  } catch {
    return null
  }
}

export const queueDir = (dir = lockDir()) => `${dir}.queue`
/**
 * 列に並ぶ順を決める時刻。ふつうは並んだ時刻。やり直しの公開は、公開を始めた時刻（LOCK_SINCE_ENV）。
 * 並んだ時刻より前で、古すぎない（STALE_MS 以内）ときだけ使う（先の時刻・でたらめな値で列の先頭を取らせない）。
 */
export function queueKeyTime(arrivedAt, env = process.env) {
  const since = Number(env[LOCK_SINCE_ENV])
  return Number.isFinite(since) && since > 0 && since < arrivedAt && arrivedAt - since <= STALE_MS ? since : arrivedAt
}
export const statsPath = (dir = lockDir()) => `${dir}.stats.json`

// 見込みの種類。「確認のテスト tests/x.test.mjs」のようにファイルごとに違う名前は、前半（種類）でまとめる。
export const statsKind = (label) => String(label ?? '').split(' ')[0]
const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}
const average = (stats, label) => {
  const list = stats?.[statsKind(label)]
  return Array.isArray(list) && list.length ? list.reduce((sum, ms) => sum + ms, 0) / list.length : null
}
function recordHeld(dir, label, ms) {
  try {
    const stats = readJson(statsPath(dir)) ?? {}
    stats[statsKind(label)] = [...(stats[statsKind(label)] ?? []), Math.round(ms)].slice(-STATS_KEEP)
    writeFileSync(statsPath(dir), JSON.stringify(stats))
  } catch {
    // 見込みの控えが書けなくても、順番そのものは手放す。
  }
}

/** 並んでいる札を古い順に返す。消えた処理・古すぎる札は取り除く。 */
export function liveTickets(dir = lockDir(), now = Date.now()) {
  let names = []
  try {
    names = readdirSync(queueDir(dir)).filter((name) => name.endsWith('.json')).sort()
  } catch {
    return []
  }
  const tickets = []
  for (const name of names) {
    const path = join(queueDir(dir), name)
    const ticket = readJson(path)
    if (!ticket) continue
    if (!alive(ticket.pid) || now - ticket.at > STALE_MS) {
      rmSync(path, { force: true })
      continue
    }
    tickets.push({ ...ticket, name, path })
  }
  return tickets
}

/**
 * いま順番待ちの列に並んでいる処理の pid（札の名前の後ろ半分）。固まりの見張り（deadline.mjs）が、並んでいるだけの処理を
 * 「CPU が動かない」「長すぎる」として止めないために使う（2026-12-10、done の確認が順番を15分待って「固まった」と止められた）。
 */
export function waitingPids(dir = lockDir()) {
  return new Set(liveTickets(dir).map((ticket) => ticket.pid))
}

const minutes = (ms) => `${Math.max(1, Math.round(ms / 60000))}分`

/** 待っている側に出す1行：何番目か・持っている処理・前に並ぶもの・見込みの待ち時間。 */
export function waitLine({ owner, ahead, stats, now = Date.now(), waitedMs = 0 }) {
  const parts = [`⏳ 順番待ち：${ahead.length + 1}番目（前に ${ahead.length + (owner ? 1 : 0)}件）`]
  if (owner) parts.push(`いま持っている処理：${owner.label}・${owner.cwd}・${Math.round((now - owner.at) / 60000)}分前から`)
  if (ahead.length) parts.push(`前に並ぶもの：${ahead.map((ticket) => ticket.label).join('、')}`)
  const ownerAvg = owner ? average(stats, owner.label) : 0
  const aheadAvg = ahead.map((ticket) => average(stats, ticket.label))
  if (ownerAvg === null || aheadAvg.includes(null)) parts.push('見込みの待ち時間：控えがなく不明')
  else {
    const rest = Math.max(0, ownerAvg - (owner ? now - owner.at : 0)) + aheadAvg.reduce((sum, ms) => sum + ms, 0)
    parts.push(`見込みの待ち時間：あと約${minutes(rest)}`)
  }
  parts.push(`待ち ${Math.round(waitedMs / 1000)}秒`)
  return parts.join('・')
}

/** 順番を取る（並んだ順に、取れるまで待つ）。返り値は手放す関数。持っている処理の子なら、待たずに何もしない関数を返す。 */
export function acquireTestLock(label, { log = (line) => console.error(line) } = {}) {
  if (process.env[LOCK_HELD_ENV]) return () => {}
  const dir = lockDir()
  mkdirSync(join(dir, '..'), { recursive: true })
  const startedAt = Date.now()
  mkdirSync(queueDir(dir), { recursive: true })
  // 札の名前は並んだ時刻の順に並ぶ（同じミリ秒でも pid で区別する）。やり直しの公開は、公開を始めた時刻で並ぶ（queueKeyTime）。
  const ticketName = `${String(queueKeyTime(startedAt)).padStart(15, '0')}-${String(process.pid).padStart(8, '0')}.json`
  const ticketPath = join(queueDir(dir), ticketName)
  // 札を置く。列のフォルダは消さないが、外から消されても置けるように、置くたびに作る。
  const putTicket = () => {
    mkdirSync(queueDir(dir), { recursive: true })
    writeFileSync(ticketPath, JSON.stringify({ pid: process.pid, label, cwd: process.cwd(), at: startedAt }))
  }
  putTicket()
  let lastLog = 0
  for (;;) {
    const tickets = liveTickets(dir)
    const index = tickets.findIndex((ticket) => ticket.name === ticketName)
    // 自分の札が消えていたら（古すぎるとして取り除かれた）置き直す。
    if (index < 0) putTicket()
    let owner = readOwner(dir)
    if (index <= 0) {
      try {
        mkdirSync(dir)
        writeFileSync(join(dir, 'owner.json'), JSON.stringify({ pid: process.pid, label, cwd: process.cwd(), at: Date.now() }))
        break
      } catch (error) {
        if (error.code !== 'EEXIST') throw error
        owner = readOwner(dir)
        // 作ったばかりで持ち主を書く前のときは、少し待てば書かれる。
        // 持ち主がまだ書かれていない順番は、作られてから10秒たっていれば取り上げる（自分が待った時間では決めない。
        // 長く待った処理が、いま作られたばかりの順番を取り上げて2つが同時に持つことになる）。
        const stale = owner ? (!alive(owner.pid) || Date.now() - owner.at > STALE_MS) : Date.now() - createdAt(dir) > 10_000
        if (stale) {
          rmSync(dir, { recursive: true, force: true })
          continue
        }
      }
    }
    if (Date.now() - lastLog >= 60_000) {
      lastLog = Date.now()
      log(waitLine({ owner, ahead: tickets.slice(0, Math.max(0, index)), stats: readJson(statsPath(dir)), waitedMs: Date.now() - startedAt }))
    }
    sleep(WAIT_MS)
  }
  // 列のフォルダは残す（空になった列を消すと、ちょうど並ぼうとした処理が札を置けずに落ちる）。
  rmSync(ticketPath, { force: true })
  const heldAt = Date.now()
  const waited = heldAt - startedAt
  if (waited > WAIT_MS) log(`⏳ 順番待ち ${Math.round(waited / 1000)}秒`)
  process.env[LOCK_HELD_ENV] = '1'
  let released = false
  const release = () => {
    if (released) return
    released = true
    delete process.env[LOCK_HELD_ENV]
    if (readOwner(dir)?.pid === process.pid) {
      recordHeld(dir, label, Date.now() - heldAt)
      rmSync(dir, { recursive: true, force: true })
    }
  }
  process.on('exit', release)
  // 止められたとき（Ctrl+C・kill）も手放す。手放したら、同じ合図で自分をもう一度止める（受け口は once なので、2回目は
  // ふつうの止まり方になる）。process.exit は呼ばない（Node 25 は process.exit の途中で固まることがある。scripts/stop.mjs）。
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.once(signal, () => {
      release()
      process.kill(process.pid, signal)
    })
  }
  return release
}
