#!/usr/bin/env node
// 依頼台帳（requests/*.json）で、依頼を途中で止めずに最後までやり切らせる。
// Claude Code のフック（.claude/settings.json）と git のフック（scripts/git-hooks）から呼ばれ、次の場面で作業を止める。
//   --prompt         : 利用者の依頼が届いたとき。決まりと、このセッションの id・依頼の終わっていない条件を見せる
//                      （ほかのセッションの依頼は1行に畳む）。
//   --edit           : src/・tests/・scripts/ のファイルを書き換える前。このセッションの開いている依頼がなければ止める。
//   --stop           : 作業者がターンを終えようとしたとき。このセッションの依頼に「未」の条件が残っていれば終わらせない。
//   --git-commit     : git commit の前（scripts/git-hooks/prepare-commit-msg。--no-verify でも飛ばない）。そのコミットに入る依頼台帳の
//                      done にした条件の check と、コミットの名前を確かめる（ほかの依頼の done は push の前に確かめる）。
//   --git-pre-push   : git push の前（scripts/git-hooks/pre-push）。done にした条件の check と、push するコミットの名前、
//                      main へ push するコミットの全教材監査台帳を確かめる。
//   --report         : 開いている依頼と条件の一覧を表示する（人が読む用）。
//   --owners         : 開いている依頼ごとに、持ち主のセッション（台帳の sessions）を表示する。書いていない依頼があれば失敗。
//   --stuck          : 止まっている依頼（持ち主のセッションが1日より前から動いていない）を、止まり方・質問の全文・引き継ぎ・
//                      公開版との違いつきで表示する（片づけ方は .claude/skills/open-requests/SKILL.md）。
// 依頼の持ち主は、台帳の sessions に書いたセッション。台帳の書き方は CLAUDE.md の「依頼台帳」を参照。
import { execSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// テストでは CHECK_REQUESTS_DIR で別の台帳を読ませる。
const REQUESTS_DIR = process.env.CHECK_REQUESTS_DIR ?? join(ROOT, 'requests')
const SETTINGS_PATH = join(ROOT, '.claude', 'settings.json')
// git のフックの置き場所。.claude/settings.json の env で core.hooksPath に渡す（リポジトリのいちばん上からの相対なので、
// clone でもその clone のフックが呼ばれる）。
export const HOOKS_PATH = 'scripts/git-hooks'

// 条件の状態。done（確認コマンドが通る）以外で作業者がターンを終えてよいのは、
// 利用者の判断待ち（needs-user：question に聞くことを書く）、裏で走る処理の待ち（waiting：何を待つかを書く）、
// 中断（paused：handover に、どこまで済んだか・作業の置き場所・次にやることを書く）だけ。
// 2026-12-28、使用量の上限で止まった作業を needs-user（「再開してよいか」）にした依頼が2件・条件8つ、9〜12日そのままだった。
// 利用者が決めることではないので、だれも答えず、だれも続けなかった。中断は paused に書き、どのセッションも引き継げるようにする。
export const CRITERION_STATUSES = ['todo', 'done', 'waiting', 'needs-user', 'paused']
// 利用者の判断ではなく、作業を止めたことの知らせになっている質問（needs-user に書かない）。
const INTERRUPTION = /(使用量|利用量|利用)の?上限|上限に達した/
export const REQUEST_STATUSES = ['open', 'done']

const readStdin = () => {
  // 人が端末から直接動かしたときは、入力を待たずに進む。
  if (process.stdin.isTTY) return ''
  try {
    return readFileSync(0, 'utf8')
  } catch {
    return ''
  }
}

const readInput = () => {
  try {
    return JSON.parse(readStdin() || '{}')
  } catch {
    return {}
  }
}

/** 台帳を読み、書き方の誤りも返す。 */
export function loadRequests(dir = REQUESTS_DIR) {
  const requests = []
  const problems = []
  if (!existsSync(dir)) return { requests, problems }
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.json')).sort()) {
    const path = join(dir, file)
    let request
    try {
      request = JSON.parse(readFileSync(path, 'utf8'))
    } catch (error) {
      problems.push(`${file}: JSON として読めない（${error.message}）`)
      continue
    }
    request.file = file
    // 台帳が最後に書き換わった時刻（止まっている依頼の見分けに使う。stuckKind）。
    try {
      request.changedAt = statSync(path).mtimeMs
    } catch {
      request.changedAt = null
    }
    problems.push(...validateRequest(request))
    requests.push(request)
  }
  return { requests, problems }
}

/** 依頼1件の書き方を確かめる。 */
export function validateRequest(request) {
  const at = request.file ?? request.id ?? '(依頼)'
  const problems = []
  if (!request.id) problems.push(`${at}: id がない`)
  if (!request.title) problems.push(`${at}: title がない`)
  if (!Array.isArray(request.asked) || !request.asked.length) problems.push(`${at}: asked（依頼の原文）がない`)
  if (!REQUEST_STATUSES.includes(request.status)) problems.push(`${at}: status は ${REQUEST_STATUSES.join('/')} のどれか`)
  // 開いている依頼は、進めるセッションの id を sessions に書く（Stop・一覧・変更の前の確認は、これで持ち主を決める）。
  if (request.status === 'open') {
    const sessions = request.sessions
    if (!Array.isArray(sessions) || !sessions.length || sessions.some((session) => typeof session !== 'string' || !session.trim())) {
      problems.push(`${at}: sessions（この依頼を進めるセッションの id の並び）がない。利用者の発言ごとに見せる「このセッションの id」を書く`)
    }
  }
  if (!Array.isArray(request.criteria) || !request.criteria.length) {
    problems.push(`${at}: criteria（受け入れ条件）がない`)
    return problems
  }
  const ids = new Set()
  for (const criterion of request.criteria) {
    const where = `${at} の ${criterion.id ?? '(条件)'}`
    if (!criterion.id) problems.push(`${where}: id がない`)
    if (ids.has(criterion.id)) problems.push(`${where}: id が重複`)
    ids.add(criterion.id)
    if (!criterion.text) problems.push(`${where}: text（何を満たすか）がない`)
    if (!criterion.population) problems.push(`${where}: population（対象の母集団。例「品詞のある全見出し語」）がない`)
    if (!criterion.check) problems.push(`${where}: check（満たしたかを確かめるコマンド）がない`)
    if (!CRITERION_STATUSES.includes(criterion.status)) {
      problems.push(`${where}: status は ${CRITERION_STATUSES.join('/')} のどれか`)
    }
    if (criterion.status === 'needs-user' && !criterion.question) problems.push(`${where}: needs-user には question（利用者に聞くこと）が要る`)
    if (criterion.status === 'waiting' && !criterion.waitingFor) problems.push(`${where}: waiting には waitingFor（何を待つか）が要る`)
    if (criterion.status === 'paused' && String(criterion.handover ?? '').length < 20) {
      problems.push(`${where}: paused には handover（どこまで済んだか・作業の置き場所・次にやること）が要る`)
    }
    if (criterion.status === 'needs-user' && INTERRUPTION.test(String(criterion.question ?? ''))) {
      problems.push(`${where}: 使用量の上限などで作業を止めたことは needs-user に書かない（利用者が決めることではない）。paused にして handover を書く`)
    }
    // 閉じた依頼の確認は、npm test に入っているテストで今後も守り続ける。
    if (request.status === 'done' && !/tests\/[\w./-]+\.test\.mjs/.test(criterion.check ?? '')) {
      problems.push(`${where}: 閉じた依頼の check は tests/*.test.mjs を実行するもの（npm test で守り続けるため）`)
    }
  }
  if (request.status === 'done') {
    const unfinished = request.criteria.filter((criterion) => criterion.status !== 'done')
    if (unfinished.length) problems.push(`${at}: status が done なのに、済んでいない条件がある（${unfinished.map((c) => c.id).join(', ')}）`)
  }
  return problems
}

const openRequests = (requests) => requests.filter((request) => request.status === 'open')

const DAY_MS = 24 * 60 * 60 * 1000
/**
 * 止まっている依頼の止まり方。台帳が1日より前から書き換わっていない（持ち主のセッションが動いていない）開いた依頼を見分ける。
 *   close   … 条件が全部済みなのに閉じていない（閉じ忘れ）
 *   answer  … 利用者の返事待ち（needs-user）
 *   paused  … 中断（paused）
 *   stalled … 未・待の条件が残ったまま動きがない
 * 動いている依頼（1日以内に書き換わった）・閉じた依頼は null。
 * 2026-12-28、開いている依頼12件のうち9件は、持ち主のセッションが2〜75日前から動いていなかった。ターンを終えさせない
 * 仕組み（Stop）は持ち主のセッションにしか働かず、ほかのセッションには「このセッションは止めない」と見せていたので、
 * 持ち主が終わった依頼は、だれの仕事でもなくなっていた（requests/2026-12-28-queue-wait-defects.json）。
 */
export function stuckKind(request, now = Date.now()) {
  if (request.status !== 'open' || !Array.isArray(request.criteria) || !request.criteria.length) return null
  if (!Number.isFinite(request.changedAt)) return null
  const days = Math.floor((now - request.changedAt) / DAY_MS)
  if (days < 1) return null
  const statuses = request.criteria.map((criterion) => criterion.status)
  if (statuses.every((status) => status === 'done')) return { kind: 'close', days }
  if (statuses.includes('needs-user')) return { kind: 'answer', days }
  if (statuses.includes('paused')) return { kind: 'paused', days }
  return { kind: 'stalled', days }
}
export const STUCK_LABELS = { close: '閉じ忘れ', answer: '利用者の返事待ち', paused: '中断', stalled: '動きなし' }
const stuckNote = (stuck) => (stuck.kind === 'close' ? `【閉じ忘れ】条件は全部済み・${stuck.days}日` : `${STUCK_LABELS[stuck.kind]} ${stuck.days}日`)

/** 閉じた依頼の check の形（npm test に入っているテストを流す）。 */
const isTestCheck = (check) => /tests\/[\w./-]+\.test\.mjs/.test(check ?? '')

/**
 * 止まっている依頼の一覧（人とスキルが読む）。止まり方ごとに、質問の全文・引き継ぎ・閉じるのに足りないものを出す。
 * published(file) は、公開版（origin/main）のその台帳の中身（なければ null、調べられなければ undefined）。
 */
export function stuckReport(requests, { now = Date.now(), published = () => undefined, read = () => undefined } = {}) {
  const found = openRequests(requests).map((request) => ({ request, stuck: stuckKind(request, now) })).filter((item) => item.stuck)
  if (!found.length) return '止まっている依頼はない（開いている依頼は、どれも1日以内に書き換わっている）'
  const order = ['close', 'answer', 'paused', 'stalled']
  found.sort((a, b) => order.indexOf(a.stuck.kind) - order.indexOf(b.stuck.kind) || b.stuck.days - a.stuck.days)
  const counts = order.map((kind) => [kind, found.filter((item) => item.stuck.kind === kind).length]).filter(([, count]) => count)
  const lines = [`止まっている依頼 ${found.length}件（${counts.map(([kind, count]) => `${STUCK_LABELS[kind]} ${count}`).join('・')}）。持ち主のセッションが1日より前から動いていない。片づけ方は .claude/skills/open-requests/SKILL.md`]
  for (const { request, stuck } of found) {
    lines.push('', `■【${STUCK_LABELS[stuck.kind]}・${stuck.days}日】${request.title}（requests/${request.file}）`)
    lines.push(`  持ち主：${(request.sessions ?? []).join(' ') || '書かれていない'}`)
    const origin = published(request.file)
    if (origin === null) lines.push('  公開版：無い（この台帳は一度も公開されていない。手元の作業ツリーにだけある）')
    else if (typeof origin === 'string' && origin !== read(request.file)) lines.push('  公開版：手元と違う（手元の台帳が公開されていないか、手元が古い。両方を読んで新しいほうを確かめる）')
    for (const criterion of request.criteria) {
      if (criterion.status === 'needs-user') lines.push(`  問（${criterion.id}）：${criterion.question}`)
      else if (criterion.status === 'paused') lines.push(`  引き継ぎ（${criterion.id}）：${criterion.handover}`)
      else if (criterion.status === 'waiting') lines.push(`  待（${criterion.id}）：${criterion.waitingFor}`)
      else if (criterion.status === 'todo') lines.push(`  未（${criterion.id}）：${criterion.text}`)
    }
    if (stuck.kind === 'close') {
      const loose = request.criteria.filter((criterion) => !isTestCheck(criterion.check)).map((criterion) => criterion.id)
      lines.push(loose.length
        ? `  閉じるには：check が tests/*.test.mjs の形でない条件（${loose.join(', ')}）をテストに直してから、status を done にして公開する`
        : '  閉じるには：check を流して通ることを確かめ、status を done にして公開する')
    }
  }
  return lines.join('\n')
}

/** そのセッションの開いている依頼（台帳の sessions に id がある依頼）。session_id が渡らないときは、開いている全依頼。 */
export function ownRequests(requests, sessionId) {
  const open = openRequests(requests)
  return sessionId ? open.filter((request) => (request.sessions ?? []).includes(sessionId)) : open
}

/**
 * ターンを終えさせない理由（そのセッションの依頼について）。未（todo）の条件と、条件が全部済みなのに閉じていない依頼。
 * 2026-12-28、条件12個が全部済みの依頼が22日、開いたままだった（check の2つがテストの形でなく、閉じる手前で止まっていた）。
 * 全部済んだら、同じターンで閉じる（閉じるのに足りないものを、その場で出す）。
 */
export function stopBlocking(own) {
  const blocking = []
  for (const request of own) {
    for (const criterion of request.criteria.filter((c) => c.status === 'todo')) {
      blocking.push(`- ${request.file} の ${criterion.id}: ${criterion.text}（対象: ${criterion.population}）`)
    }
    if (request.criteria.length && request.criteria.every((criterion) => criterion.status === 'done')) {
      const loose = request.criteria.filter((criterion) => !isTestCheck(criterion.check)).map((criterion) => criterion.id)
      blocking.push(`- ${request.file}: 条件が全部済みなのに、依頼が開いたまま。status を done にして閉じ、公開する`
        + (loose.length ? `（その前に、check が tests/*.test.mjs の形でない条件 ${loose.join(', ')} をテストに直す）` : ''))
    }
  }
  return blocking
}

const MARKS = { todo: '未', waiting: '待', 'needs-user': '問', paused: '断', done: '済' }

/**
 * 開いている依頼の一覧。sessionId を渡すと、そのセッションの依頼は条件まで全部、ほかのセッションの依頼は1行に畳む。
 * sessionId がなければ全部を見せる。
 */
export function describe(requests, sessionId = null, now = Date.now()) {
  const lines = []
  const others = []
  const stuckCounts = {}
  const own = new Set(ownRequests(requests, sessionId).map((request) => request.file))
  for (const request of openRequests(requests)) {
    if (!own.has(request.file)) {
      const counts = Object.entries(MARKS)
        .map(([status, mark]) => [mark, request.criteria.filter((criterion) => criterion.status === status).length])
        .filter(([, count]) => count)
        .map(([mark, count]) => `${mark}${count}`)
      const stuck = stuckKind(request, now)
      if (stuck) stuckCounts[stuck.kind] = (stuckCounts[stuck.kind] ?? 0) + 1
      others.push(`- ${request.title}（requests/${request.file}・${counts.join('・')}${stuck ? `・${stuckNote(stuck)}` : ''}）`)
      continue
    }
    lines.push(`■ ${request.title}（requests/${request.file}）`)
    for (const criterion of request.criteria) {
      lines.push(`  [${MARKS[criterion.status] ?? '?'}] ${criterion.id}: ${criterion.text}（対象: ${criterion.population}）`)
    }
  }
  if (others.length) {
    lines.push('【ほかのセッションの依頼】（このセッションは止めない。引き継ぐときは台帳を読み、sessions にこのセッションの id を足す）', ...others)
  }
  const stuckTotal = Object.values(stuckCounts).reduce((sum, count) => sum + count, 0)
  if (stuckTotal) {
    // 止まっている依頼は、持ち主のセッションが終わらせない。見つけたセッションが片づけられるように、止まり方を数えて見せる。
    const parts = Object.entries(STUCK_LABELS).filter(([kind]) => stuckCounts[kind]).map(([kind, label]) => `${label} ${stuckCounts[kind]}`)
    lines.push(`【止まっている依頼】${stuckTotal}件（${parts.join('・')}）。持ち主のセッションが1日より前から動いていないので、待っても終わらない。`
      + '利用者に残りを聞かれたとき・自分の依頼を閉じたあとに、スキル open-requests で片づける（質問の全文と引き継ぎは node scripts/check-requests.mjs --stuck）。')
  }
  return lines.join('\n')
}

// git のフックの中で動くとき、git はリポジトリの場所（GIT_DIR・GIT_INDEX_FILE など）を環境変数で渡す。
// 確認コマンドがほかのリポジトリ（テストの使い捨てのリポジトリなど）で git を動かしても取り違えないよう、これを外す。
const REPOSITORY_ENV = /^GIT_(?:DIR|WORK_TREE|INDEX_FILE|PREFIX|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|COMMON_DIR|NAMESPACE|QUARANTINE_PATH|REFLOG_ACTION|PUSH_OPTION_\w+)$/
// NODE_USE_SYSTEM_CA も外す（Mac からログアウトしている間、キーチェーンを読めずにテストが落ちる。scripts/test-cache/deadline.mjs の withoutSystemCa）。
const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([key]) => !REPOSITORY_ENV.test(key) && key !== 'NODE_USE_SYSTEM_CA'))

// 確認コマンドの node --test にテストの結果の控えを使わせる（読むファイルが前回の合格から変わっていないテストは流さない。scripts/run-tests.mjs と同じ）。
const TEST_CACHE_PRELOAD = join(ROOT, 'scripts/test-cache/preload.mjs')
const TEST_CACHE_STORE = join(ROOT, 'scripts/test-cache/store.mjs')
// テストの使い捨てのリポジトリには道具がないので、あるときだけ読む（git のフックの確認の始めに読み込む）。
let storeModule = null
// 控えが使えずに流したテストと理由（最後に「⏱ done の確認」と一緒に出す）。
const CHECK_MISS_LOG = join(tmpdir(), `study-app-check-misses-${process.pid}-${Date.now()}`)
const checkEnv = () => {
  const env = cleanEnv()
  if (!existsSync(TEST_CACHE_PRELOAD)) return env
  return {
    ...env,
    NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${pathToFileURL(TEST_CACHE_PRELOAD).href}`].filter(Boolean).join(' '),
    AUDIT_TEST_ROOT: ROOT,
    AUDIT_TEST_CACHE_DIR: env.AUDIT_TEST_CACHE_DIR ?? join(homedir(), '.cache', 'study-app-test-cache'),
    AUDIT_TEST_USE_CACHE: '1',
    // 読んだものが分からないテスト（本番ビルドなど）も、作業ツリーの中身が全監査のときと同じなら流さない（store.mjs・tree.mjs）。
    AUDIT_TEST_MISS_LOG: CHECK_MISS_LOG,
  }
}

// 確認コマンドの時間切れ。scripts/test-cache/deadline.mjs を通して、時間切れなら孫のプロセスまで止める
// （execSync の timeout は、コマンドを流すシェルしか止めない。2026-11-11）。テストの使い捨てのリポジトリには道具がないので、
// ないときは execSync の timeout で止める。
export const CHECK_TIMEOUT_MS = 15 * 60 * 1000
const DEADLINE = join(ROOT, 'scripts/test-cache/deadline.mjs')
const LOCK_STALE_MS = 3 * 60 * 60 * 1000

function runCheck(command) {
  const timeoutMs = Number(process.env.STUDY_APP_CHECK_TIMEOUT_MS) || CHECK_TIMEOUT_MS
  if (existsSync(DEADLINE)) {
    const result = spawnSync(process.execPath, [DEADLINE, '--timeout-ms', String(timeoutMs), '--label', `確認コマンド「${command}」`, '--', '/bin/sh', '-c', command], {
      cwd: ROOT, env: checkEnv(), stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 1 << 28,
      // 道具そのものが止まったときの最後の砦（道具は timeoutMs で子・孫を止めて終わる）。道具は順番待ちの列にいた時間を
      // 数えないので、順番を取り上げるまでの3時間（lock.mjs）を足す（2026-12-10）。
      timeout: timeoutMs + LOCK_STALE_MS + 60 * 1000,
    })
    if (result.status === 0) return { ok: true, output: '' }
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n')
    return { ok: false, output: output || (result.error ? String(result.error.message) : `終了コード ${result.status}`) }
  }
  try {
    execSync(command, { cwd: ROOT, env: checkEnv(), stdio: ['ignore', 'pipe', 'pipe'], timeout: timeoutMs })
    return { ok: true, output: '' }
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n')
    return { ok: false, output }
  }
}

/**
 * commit の前に確かめる依頼：そのコミットに入る依頼台帳（git がこれから記録する index にある変更）。
 * 2026-12-08、commit のたびに全セッションの依頼の done（32件）を確かめ、コードのコミットだけで約8分、
 * 載せ直し（rebase）でコミットを作り直すたびにまた約8分かかった。done を偽ってコミットしないための確認なので、
 * コミットに入る台帳の条件だけを確かめる。ほかの依頼の done は、push の前（--git-pre-push）に全部確かめる。
 */
export function committedRequests(requests, stagedFiles, dir = relative(ROOT, REQUESTS_DIR)) {
  const staged = new Set(stagedFiles)
  return requests.filter((request) => staged.has(join(dir, request.file).split('\\').join('/')))
}

function stagedFiles() {
  // 台帳の置き場所がリポジトリの外（テストの使い捨ての台帳）なら、コミットに入るかが分からないので全部を確かめる。
  if (relative(ROOT, REQUESTS_DIR).startsWith('..')) return null
  // git commit -- <path> のときは、git が一時の index を GIT_INDEX_FILE で渡す（そのままの env で読む）。
  const result = spawnSync('git', ['diff', '--cached', '--name-only', '--no-renames'], { cwd: ROOT, encoding: 'utf8', timeout: 60 * 1000 })
  return result.status === 0 ? result.stdout.split('\n').map((line) => line.trim()).filter(Boolean) : null
}

/** 開いている依頼の done にした条件のうち、確認コマンドが通らないもの。 */
function doneCheckFailures(requests) {
  const failures = []
  const timings = []
  // かかった時間を出す（全監査が長いとき、どの確認に時間を使ったかを見るため。2026-11-03）。
  process.on('exit', () => {
    const total = timings.reduce((sum, [ms]) => sum + ms, 0)
    const slow = timings.filter(([ms]) => ms >= 30_000).sort((a, b) => b[0] - a[0])
    console.error(`⏱ done の確認 ${timings.length}件・${Math.round(total / 1000)}秒${slow.length ? `（30秒以上：${slow.map(([ms, name]) => `${name} ${Math.round(ms / 1000)}秒`).join('・')}）` : ''}`)
    const misses = storeModule?.missSummary(CHECK_MISS_LOG) ?? []
    rmSync(CHECK_MISS_LOG, { force: true })
    if (misses.length) console.error(`流し直したテストと理由：\n${misses.join('\n')}`)
  })
  for (const request of openRequests(requests)) {
    for (const criterion of request.criteria.filter((c) => c.status === 'done')) {
      const startedAt = Date.now()
      const result = runCheck(criterion.check)
      timings.push([Date.now() - startedAt, `${request.file.replace(/^requests\//, '')} ${criterion.id}`])
      if (!result.ok) failures.push(`${request.file} の ${criterion.id}（done にしたが確認が通らない。todo に戻すか、直す）\n  $ ${criterion.check}\n${result.output}`)
    }
  }
  return failures
}

// ---- コミットの名前と、push するコミットの全教材監査台帳 ----

/** このリポジトリのコミットの名前（.claude/settings.json の env で全セッションの git に渡す）。書いていなければ null。 */
export function projectIdentity(path = SETTINGS_PATH) {
  try {
    const env = JSON.parse(readFileSync(path, 'utf8')).env ?? {}
    if (!env.GIT_AUTHOR_NAME || !env.GIT_AUTHOR_EMAIL) return null
    return { name: env.GIT_AUTHOR_NAME, email: env.GIT_AUTHOR_EMAIL }
  } catch {
    return null
  }
}

/** このセッションの git に、.claude/settings.json の env で git のフック（core.hooksPath）が届いているか。 */
export function hooksActive(env = process.env) {
  const count = Number(env.GIT_CONFIG_COUNT ?? 0)
  for (let index = 0; index < count; index += 1) {
    if (String(env[`GIT_CONFIG_KEY_${index}`]).toLowerCase() === 'core.hookspath' && env[`GIT_CONFIG_VALUE_${index}`] === HOOKS_PATH) return true
  }
  return false
}

const git = (args, options = {}) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 30, timeout: 60 * 1000, ...options })
const same = (who, identity) => Boolean(who) && who.name === identity.name && who.email === identity.email
const showIdentity = (who) => (who ? `${who.name} <${who.email}>` : '（名前を決められない）')

/** git commit の前：git が使う作者（--author を含む）・コミッターの名前が、このリポジトリの名前か。 */
export function commitIdentityProblems(identity) {
  const problems = []
  for (const [role, variable] of [['作者', 'GIT_AUTHOR_IDENT'], ['コミッター', 'GIT_COMMITTER_IDENT']]) {
    const result = git(['var', variable])
    const match = result.status === 0 ? result.stdout.trim().match(/^(.*) <([^>]*)>/) : null
    const who = match ? { name: match[1], email: match[2] } : null
    if (same(who, identity)) continue
    problems.push(`コミットの${role}が「${showIdentity(who)}」になる（このリポジトリは「${showIdentity(identity)}」）。`
      + '--author は付けない。.claude/settings.json の env が届いていない場所なら、'
      + `git config user.name "${identity.name}" と git config user.email "${identity.email}" を入れてからコミットする。`)
  }
  return problems
}

/** git push の前：push するコミットのうち、まだどのリモートにもないものの作者・コミッターが、このリポジトリの名前か。 */
export function pushedIdentityProblems(sha, identity) {
  const log = git(['log', '--format=%h%x09%an%x09%ae%x09%cn%x09%ce', sha, '--not', '--remotes'])
  if (log.status !== 0) return [`push するコミット ${sha.slice(0, 7)} の履歴を読めない: ${log.stderr.trim()}`]
  const wrong = log.stdout.split('\n').filter(Boolean).map((line) => line.split('\t')).filter(([, an, ae, cn, ce]) => (
    !same({ name: an, email: ae }, identity) || !same({ name: cn, email: ce }, identity)
  ))
  if (!wrong.length) return []
  return [[
    `push するコミットに、このリポジトリの名前（${showIdentity(identity)}）でないものがある。`,
    ...wrong.map(([hash, an, ae, cn, ce]) => `  ${hash} 作者 ${an} <${ae}>・コミッター ${cn} <${ce}>`),
    'push する前にコミットを作り直す（直前の1つなら git commit --amend --no-edit --reset-author、'
      + 'いくつもあるなら git rebase --exec \'git commit --amend --no-edit --reset-author\' <push 済みのコミット>）。',
  ].join('\n')]
}

/** git push の前：push するコミットの中身だけを取り出し、全教材監査台帳がその中身と合うかを確かめる。 */
export function ledgerProblemsAt(sha) {
  const tree = mkdtempSync(join(tmpdir(), 'push-ledger-'))
  try {
    const archive = git(['archive', '--format=tar', sha], { encoding: 'buffer' })
    if (archive.status !== 0) return [`push するコミット ${sha.slice(0, 7)} の中身を取り出せない: ${String(archive.stderr).trim()}`]
    const extract = spawnSync('tar', ['-x', '-C', tree], { input: archive.stdout, maxBuffer: 1 << 30 })
    if (extract.status !== 0) return [`push するコミット ${sha.slice(0, 7)} の中身を展開できない: ${String(extract.stderr).trim()}`]
    if (!existsSync(join(tree, 'scripts', 'content-audit-ledger.mjs'))) return []
    const modules = join(ROOT, 'node_modules')
    if (existsSync(modules) && !existsSync(join(tree, 'node_modules'))) symlinkSync(modules, join(tree, 'node_modules'))
    const result = spawnSync(process.execPath, ['scripts/content-audit-ledger.mjs'], {
      cwd: tree,
      env: cleanEnv(),
      encoding: 'utf8',
      maxBuffer: 1 << 28,
      timeout: 10 * 60 * 1000,
    })
    if (result.status === 0) return []
    const detail = `${result.stdout ?? ''}${result.stderr ?? ''}`.split('\n')
      .filter((line) => /台帳|sha256|Error/.test(line)).slice(0, 8).join('\n')
    return [[
      `push するコミット ${sha.slice(0, 7)} の全教材監査台帳（docs/audits/content-audit-ledger.json）が、そのコミットの中身と合わない。`,
      'npm run audit:all-content で台帳を作り直し、コミットに入れてから push する（rebase・pull で取り込んだあとは必ず作り直す）。',
      detail,
    ].filter(Boolean).join('\n')]
  } finally {
    rmSync(tree, { recursive: true, force: true })
  }
}

const RULES = [
  '【依頼の完了の決まり（CLAUDE.md・requests/）】',
  '- 利用者の依頼は、作業を始める前に requests/<日付>-<名前>.json へ原文（asked）と受け入れ条件（criteria）を書き、sessions にこのセッションの id を入れる。',
  '- 条件ごとに対象の母集団（population）を書き、全件を確かめるコマンド（check）を持たせる。「規則で拾えた分」「作りやすい分」に母集団を狭めない。',
  '- 条件を done にできるのは check が通るときだけ。自分の依頼に未（todo）が残る間はターンを終えられない。利用者の判断が要るときは needs-user と question。使用量の上限などで続けられないときは paused と handover（needs-user にしない）。条件が全部済んだら、同じターンで閉じる。',
  '- 報告では、条件ごとに母集団と達成数を数字で書く。範囲を狭めたこと・やっていないことを必ず書く。',
].join('\n')

function mode(name) {
  return process.argv.includes(`--${name}`)
}

// 終了コードを返す（process.exit は呼ばない。Node 25 は process.exit の途中で固まることがある。scripts/stop.mjs）。
async function main() {
  const { requests, problems } = loadRequests()

  if (mode('report')) {
    console.log(describe(requests) || '開いている依頼はない')
    if (problems.length) console.log(`\n台帳の誤り:\n${problems.join('\n')}`)
    return problems.length ? 1 : 0
  }

  if (mode('stuck')) {
    // 公開版（origin/main）にその台帳があるか・手元と同じかも出す。git が使えなければ、その行は出さない。
    const published = (file) => {
      const shown = git(['show', `origin/main:${relative(ROOT, join(REQUESTS_DIR, file))}`])
      if (shown.status === 0) return shown.stdout
      return /does not exist|exists on disk, but not in/.test(shown.stderr ?? '') ? null : undefined
    }
    const read = (file) => {
      try {
        return readFileSync(join(REQUESTS_DIR, file), 'utf8')
      } catch {
        return undefined
      }
    }
    console.log(stuckReport(requests, { published, read }))
    return 0
  }

  if (mode('owners')) {
    const open = openRequests(requests)
    const orphans = open.filter((request) => !(request.sessions ?? []).length)
    for (const request of open) {
      const sessions = request.sessions ?? []
      console.log(`■ requests/${request.file}: ${sessions.length ? sessions.join(' ') : '持ち主のセッション（sessions）が書かれていない'}`)
    }
    if (!open.length) console.log('開いている依頼はない')
    return orphans.length ? 1 : 0
  }

  if (mode('prompt')) {
    // このセッションの id を見せ、このセッションの依頼は条件まで全部、ほかのセッションの依頼は1行に畳んで見せる。
    const input = readInput()
    const open = describe(requests, input.session_id ?? null)
    // 公開の自動処理の最新が失敗していたら知らせる（scripts/checks/deploy-status.mjs。テストの使い捨てのリポジトリには道具がない）。
    const deployStatus = join(ROOT, 'scripts/checks/deploy-status.mjs')
    let deployNotice = ''
    if (existsSync(deployStatus)) {
      try {
        deployNotice = (await import(pathToFileURL(deployStatus).href)).deployStatusNotice({ root: ROOT })
      } catch {
        deployNotice = ''
      }
    }
    // 公開の道具の不具合と main の壊れを知らせる（scripts/checks/tool-health.mjs。2026-12-10）。
    const toolHealth = join(ROOT, 'scripts/checks/tool-health.mjs')
    let toolNotice = ''
    if (existsSync(toolHealth)) {
      try {
        toolNotice = (await import(pathToFileURL(toolHealth).href)).toolHealthNotice({ root: ROOT })
      } catch {
        toolNotice = ''
      }
    }
    const context = [
      RULES,
      // commit・push の前の確認は git のフックがする。フックの場所が env で届いていなければ、確認が動かない。
      hooksActive() ? '' : `\n【注意】このセッションの git に .claude/settings.json の env（core.hooksPath=${HOOKS_PATH}）が届いていない。`
        + 'commit・push の前の確認が動かないので、commit・push の前にセッションを起動し直す。',
      input.session_id ? `\n【このセッションの id】${input.session_id}（依頼台帳の sessions に書く）` : '',
      open ? `\n【開いている依頼】\n${open}` : '\n【開いている依頼】なし（新しい依頼なら、作業の前に requests/ へ書く）',
      problems.length ? `\n【台帳の誤り】\n${problems.join('\n')}` : '',
      deployNotice ? `\n${deployNotice}` : '',
      toolNotice ? `\n${toolNotice}` : '',
    ].filter(Boolean).join('\n')
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } }))
    return 0
  }

  if (mode('edit')) {
    const input = readInput()
    const filePath = input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? ''
    const rel = filePath ? relative(ROOT, resolve(filePath)) : ''
    const guarded = /^(src|tests|scripts)\//.test(rel)
    if (!guarded) return 0
    if (problems.length) {
      console.error(`依頼台帳に誤りがある。直してから変更すること。\n${problems.join('\n')}`)
      return 2
    }
    if (!ownRequests(requests, input.session_id).length) {
      const who = input.session_id ? `、sessions にこのセッションの id（${input.session_id}）を入れること` : 'こと'
      console.error(`${rel} を変更する前に、requests/ に依頼の原文と受け入れ条件（母集団・確認コマンドつき）を書き${who}。\n${RULES}`)
      return 2
    }
    return 0
  }

  if (mode('git-commit') || mode('git-pre-push')) {
    // 機械全体の順番（scripts/test-cache/lock.mjs）は、ここでは取らない。確認コマンドのテストが控えで済まずに実際に流れるときだけ、
    // そのテストが順番を取る（scripts/test-cache/preload.mjs）。2026-12-08、控えで8秒で終わる確認が、ほかのセッションの
    // 全教材監査が終わるまで最長54分待っていた。
    if (existsSync(TEST_CACHE_STORE)) storeModule = await import(pathToFileURL(TEST_CACHE_STORE).href)
    const failures = problems.map((problem) => `台帳の誤り: ${problem}`)
    // commit の前は、そのコミットに入る依頼台帳だけ（committedRequests）。index が読めないときは全部を確かめる。
    const staged = mode('git-commit') ? stagedFiles() : null
    failures.push(...doneCheckFailures(staged ? committedRequests(requests, staged) : requests))
    const identity = projectIdentity()
    if (mode('git-commit')) {
      if (identity) failures.push(...commitIdentityProblems(identity))
    } else {
      // git が push する枝ごとに「ローカルの枝 ローカルのコミット リモートの枝 リモートのコミット」を1行ずつ渡す。
      const pushes = readStdin().split('\n').map((line) => line.trim().split(/\s+/)).filter((parts) => parts.length === 4)
      for (const [, localSha, remoteRef] of pushes) {
        if (/^0+$/.test(localSha)) continue // 枝を消す push
        if (identity) failures.push(...pushedIdentityProblems(localSha, identity))
        // 公開の自動処理（.github/workflows/deploy.yml）が確かめるのは main だけ。
        if (remoteRef === 'refs/heads/main') failures.push(...ledgerProblemsAt(localSha))
      }
    }
    if (failures.length) {
      const where = mode('git-commit') ? 'commit の前の確認（prepare-commit-msg）' : 'push の前の確認（pre-push）'
      console.error(`${where}が通らないので止めた（${HOOKS_PATH}）。\n\n${failures.join('\n\n')}`)
      return 1
    }
    return 0
  }

  if (mode('stop')) {
    // このセッションの依頼（sessions に id がある依頼）だけを見る。ほかのセッションの依頼は、そのセッションが終わらせる。
    // session_id が渡らないときは、開いている全依頼で止める。台帳の書き方の誤りは、どのセッションも止める。
    const input = readInput()
    const blocking = []
    blocking.push(...stopBlocking(ownRequests(requests, input.session_id)))
    if (problems.length) blocking.push(...problems.map((problem) => `- 台帳の誤り: ${problem}`))
    if (blocking.length) {
      const reason = [
        input.session_id
          ? 'このセッションの依頼に、まだ終わっていない受け入れ条件がある。ターンを終えずに作業を続けること。'
          : 'まだ終わっていない受け入れ条件がある。ターンを終えずに作業を続けること。',
        '利用者の判断が要る条件だけが残っているなら、その条件を needs-user にして question を書き、質問してから終える。',
        '使用量の上限などで続けられないときは、その条件を paused にして handover（どこまで済んだか・作業の置き場所・次にやること）を書いてから終える。',
        ...blocking,
      ].join('\n')
      console.log(JSON.stringify({ decision: 'block', reason }))
    }
    return 0
  }

  console.log('使い方: node scripts/check-requests.mjs --report | --owners | --stuck | --prompt | --edit | --stop | --git-commit | --git-pre-push')
  return 0
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await main()
