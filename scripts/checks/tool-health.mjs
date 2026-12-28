// 公開の道具（scripts/ship-from-clone.sh）の実行の記録と、道具の不具合・main の壊れの検知。
// 2026-12-10、公開の道具が全セッションで「clone できない」で11回止まり（やり直しの道の不具合と、同じ作業場所での重なり）、
// 英作文のコミットが台帳の固定値のテストを落としたまま main に入って、ほかのセッションの全教材監査が全部落ちた。
// どれも、止まったセッションが自分の変更の失敗と思ってやり直すだけで、道具や main の不具合として気づかれなかった
// （requests/2026-12-10-ship-tool-health.json）。
//
//   node scripts/checks/tool-health.mjs                      いまの知らせを出す（なければ何も出さない）
//   node scripts/checks/tool-health.mjs --record <JSON>      実行の結果を1件記録する（公開の道具が呼ぶ）
//   node scripts/checks/tool-health.mjs --shipped <ファイル> [--work <作業場所>]  この機械が（その作業場所から）公開したそのファイルの中身（blob）を新しい順に出す
//   node scripts/checks/tool-health.mjs --origin-check <記録> 監査の記録で落ちたものを、写す前の origin/main で流し直す
//                                                            （clone の中で呼ぶ。main でも落ちれば main の壊れ）
//   node scripts/checks/tool-health.mjs --stamp-guide <記録>  監査の記録に台帳の押し直し忘れ（--stamp など）が出ていれば、
//                                                            落ちたテストが使う押し直しの道具とコマンドを出す
//
// 知らせは利用者の発言ごとのフック（scripts/check-requests.mjs --prompt）が全セッションに出す。
//   【道具の不具合】：今の道具の版で起きた道具の失敗（clone できない・固まった・作業場所の重なりなど）。道具を直すと消える。
//   【main が壊れている】：origin/main だけで落ちるテストや検査があり、そのあと公開が通っていない。
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { acquireTestLock, isHeavyTest, needsTestLock } from '../test-cache/lock.mjs'
import { acquireMemory, LIGHT_MB, testMemoryMb } from '../test-cache/memory.mjs'

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))
export const SHIP_RUNS = () => process.env.STUDY_APP_SHIP_RUNS ?? join(homedir(), '.cache', 'study-app-ship-runs.jsonl')
// 知らせに使う期間。これより古い記録は出さない。
export const WINDOW_MS = 12 * 60 * 60 * 1000

// 道具の版：公開の道具・全教材監査・テストの道具・順番・メモリの枠・時間切れ。版が変われば（道具を直せば）前の版の不具合は出さない。
// 2026-12-28：メモリの枠（memory.mjs）が入っていなかった。枠の道具を直して公開が通ったあとも、直す前の失敗が
// 「今の道具の版の不具合」として全セッションに出続けた。
export const TOOL_FILES = [
  'scripts/ship-from-clone.sh',
  'scripts/record-content-audit.mjs',
  'scripts/run-tests.mjs',
  'scripts/test-cache/lock.mjs',
  'scripts/test-cache/memory.mjs',
  'scripts/test-cache/deadline.mjs',
  'scripts/checks/tool-health.mjs',
  'scripts/checks/ship-slots.mjs',
  'scripts/test-cache/store.mjs',
  'scripts/test-cache/preload.mjs',
  'scripts/test-cache/tree.mjs',
  'scripts/test-cache/scopes.mjs',
]
export function toolVersion(root = ROOT) {
  const hash = createHash('sha256')
  for (const file of TOOL_FILES) hash.update(existsSync(join(root, file)) ? readFileSync(join(root, file)) : '')
  return hash.digest('hex').slice(0, 16)
}

/**
 * 終わり方の種類。
 *   success      公開まで通った
 *   tool         道具の不具合（道具を直す）
 *   main-broken  origin/main だけで落ちる（自分の変更ではない。main を直す）
 *   change       自分の変更で監査・確認が落ちた（変更を直す）
 *   conflict     作業ツリーと origin が同じ所を変えた（作業ツリーをそろえる）
 *   deploy       公開の処理（GitHub のワークフロー）が失敗した・終わらない
 *   environment  Mac からログアウトしていて落ちた（ブラウザが閉じられ、キーチェーンも読めない。直すものはなく、ログインして流し直す）
 *   usage        使い方の誤り
 */
export const KINDS = ['success', 'tool', 'main-broken', 'change', 'conflict', 'deploy', 'environment', 'usage']

/** Mac の画面にこの利用者がログインしていないか（ログアウトすると /dev/console の持ち主が変わる）。Mac のほかでは、いつも false。 */
export function loggedOut() {
  if (process.platform !== 'darwin') return false
  try {
    return statSync('/dev/console').uid !== process.getuid()
  } catch {
    return false
  }
}

// ログアウト中に落ちたものは、道具の不具合・main の壊れとして全セッションに知らせない（2026-12-27、ログアウト中に4本が落ちて
// 【main が壊れている】が出た。main は壊れていなかった）。
export function recordRun(entry, path = SHIP_RUNS(), { away = loggedOut } = {}) {
  if (!KINDS.includes(entry.kind)) throw new Error(`知らない種類：${entry.kind}`)
  if (['tool', 'main-broken'].includes(entry.kind) && away()) entry = { ...entry, kind: 'environment', was: entry.kind }
  mkdirSync(dirname(path), { recursive: true })
  appendFileSync(path, `${JSON.stringify({ at: Date.now(), ...entry })}\n`)
}

export function readRuns(path = SHIP_RUNS(), { now = Date.now(), windowMs = WINDOW_MS } = {}) {
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf8').split('\n').filter(Boolean).flatMap((line) => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  }).filter((run) => now - run.at <= windowMs)
}

const clock = (at) => new Date(at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })

/** 利用者の発言ごとに出す知らせ（なければ空）。 */
export function toolHealthNotice({ root = ROOT, path = SHIP_RUNS(), now = Date.now() } = {}) {
  const runs = readRuns(path, { now })
  const lines = []
  const version = toolVersion(root)
  const tool = runs.filter((run) => run.kind === 'tool' && run.toolVersion === version)
  if (tool.length) {
    const byReason = new Map()
    for (const run of tool) byReason.set(run.reason, [...(byReason.get(run.reason) ?? []), run])
    lines.push(`【道具の不具合】今の道具の版で、公開の道具が道具の不具合で ${tool.length}回 止まった。自分の変更のせいではない。ほかの作業より先に道具を直す（scripts/checks/tool-health.mjs）。`)
    for (const [reason, list] of byReason) {
      const last = list.at(-1)
      lines.push(`- ${reason}（${list.length}回・最後 ${clock(last.at)}・${last.work ?? ''}${last.log ? `・記録 ${last.log}` : ''}）`)
    }
  }
  // main の壊れは、記録のあとに公開が通っていなければ出す（通ったなら main は直っている）。
  const lastSuccess = Math.max(0, ...runs.filter((run) => run.kind === 'success').map((run) => run.at))
  const broken = runs.filter((run) => run.kind === 'main-broken' && run.at > lastSuccess)
  if (broken.length) {
    const last = broken.at(-1)
    lines.push(`【main が壊れている】origin/main（${String(last.origin ?? '').slice(0, 8)}）だけで落ちるものがあり、そのあと公開が通っていない（${broken.length}回・最後 ${clock(last.at)}）。`
      + `どのセッションの全教材監査も落ちるので、ほかの作業より先に直す：${(last.failed ?? []).join('・') || last.reason}`)
  }
  return lines.join('\n')
}

/**
 * この機械の公開の道具が公開したファイルの中身（blob）の並び。新しい順。期間を区切らない。
 * work を渡すと、その作業場所（-w）から公開したものだけ。ほかのセッションが公開した版を元にして重ねると、
 * 元＝origin の今の版になって、そのセッションの変更を消してしまう（2026-12-17、長文の①準備の固定値と数の台帳を
 * 自作カードの公開が上書きしかけた。requests/2026-12-17-custom-cards-dock.json）。
 */
export function shippedBlobs(file, path = SHIP_RUNS(), { work = null } = {}) {
  const runs = readRuns(path, { windowMs: Infinity })
  return [...new Set(runs
    .filter((run) => run.kind === 'success' && run.shipped?.[file] && (!work || run.work === work))
    .reverse()
    .map((run) => run.shipped[file]))]
}

// 監査の記録（その回の分）から、落ちた段と落ちたテストのファイルを読む。
export function failedFromLog(text) {
  const step = text.match(/❌ 全教材監査を中止: (.+?) \((?:時間切れ・)?exit \d+\)/)?.[1] ?? null
  const files = new Set()
  for (const match of text.matchAll(/test at (tests\/[^\s:]+\.test\.mjs)/g)) files.add(match[1])
  for (const match of text.matchAll(/^✖ (tests\/\S+\.test\.mjs)/gm)) files.add(match[1])
  const hung = /が固まった|たっても終わらない（固まった）/.test(text)
  return { step, files: [...files].sort(), hung }
}

/**
 * 写す前の origin/main（clone の HEAD）で、落ちたものを流し直す。clone の中で呼ぶ。写したファイルは stash に逃がして戻す。
 * 返り値 { verdict: 'main-broken' | 'change' | 'tool' | 'environment' | 'unknown', failed, step }。
 */
export function originCheck(logText, { cwd = process.cwd(), run = spawnSync, away = loggedOut } = {}) {
  const { step, files, hung } = failedFromLog(logText)
  // ログアウト中は、origin で流し直しても同じ理由で落ちて見分けられない。
  if (away() || /SecItemCopyMatching failed/.test(logText)) return { verdict: 'environment', step, failed: files, reason: 'Mac からログアウトしている間に落ちた' }
  if (hung) return { verdict: 'tool', step, failed: files, reason: '監査の中で固まった（時間切れで止めた）' }
  const tests = step && /run-tests\.mjs/.test(step) && files.length
  if (!tests && !(step && /check:content/.test(step))) return { verdict: 'unknown', step, failed: files }
  const git = (...args) => run('git', args, { cwd, encoding: 'utf8' })
  if (git('stash', 'push', '-u', '-q').status !== 0) return { verdict: 'tool', step, failed: files, reason: '写したファイルを逃がせない（git stash）' }
  // 写す前の origin にないテスト（この公開で新しく足したテスト）は、origin では流せない。流すと「ファイルがない」で落ちて、
  // 自分の変更の失敗を main の壊れと取りちがえる（2026-12-19、tests/common-reading-rules.test.mjs で全セッションに
  // 【main が壊れている】が出た。requests/2026-12-19-common-reading-rules.json）。origin にあるものだけ流し、なければ自分の変更。
  const onOrigin = tests ? files.filter((file) => existsSync(join(cwd, file))) : []
  if (tests && !onOrigin.length) {
    if (git('stash', 'pop', '-q').status !== 0) return { verdict: 'tool', step, failed: files, reason: '写したファイルを戻せない（git stash pop）' }
    return { verdict: 'change', step, failed: files, reason: '落ちたテストは、どれも写す前の origin にない（新しく足したテスト）' }
  }
  const command = tests ? [process.execPath, ['--test', ...onOrigin]] : ['npm', ['run', 'check:content']]
  // 重いテストをたくさん流し直すときだけ、機械全体の順番を待つ（数本なら待たずにメモリの枠だけで流す。lock.mjs の needsTestLock）。
  const heavyFiles = onOrigin.filter((file) => isHeavyTest(join(cwd, file)))
  const release = needsTestLock(heavyFiles.map(() => null)) ? acquireTestLock('main の確かめ') : () => {}
  // 流し直すテストが使う見込みのメモリの分だけ、機械全体の枠を取る（scripts/test-cache/memory.mjs）。ここで流す node --test は
  // テストの道具の環境を渡さないので、子は自分では枠を取らない。check:content は node 1つ分。
  const releaseMemory = acquireMemory('main の確かめ', tests
    ? onOrigin.reduce((sum, file) => sum + testMemoryMb(file, readFileSync(join(cwd, file), 'utf8'), heavyFiles.includes(file)), 0)
    : LIGHT_MB)
  let result
  try {
    // テストの道具の環境（控え・順番を持つ印・node --test の子の印）は渡さない。渡すと結果が親へ流れて終了コードが当てにならない。
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(NODE_OPTIONS|NODE_USE_SYSTEM_CA|NODE_TEST_|AUDIT_TEST_|STUDY_APP_TEST_LOCK_HELD)/.test(key)))
    result = run(command[0], command[1], { cwd, encoding: 'utf8', timeout: 30 * 60 * 1000, env })
  } finally {
    releaseMemory()
    release()
  }
  if (git('stash', 'pop', '-q').status !== 0) return { verdict: 'tool', step, failed: files, reason: '写したファイルを戻せない（git stash pop）' }
  return { verdict: result.status === 0 ? 'change' : 'main-broken', step, failed: files.length ? files : [step] }
}

/**
 * 台帳の押し直し忘れの案内。中身を変えたあと、読み直した印の台帳（--stamp・--restamp・--write）を押し直さずに公開の道具を流すと、
 * 全教材監査で初めて落ちる（2026-12-10、「全教材監査が通らない」7回の多く）。落ちた記録に出た押し直しの指示と、
 * 落ちたテストが使う押し直しの道具（テストの文に出る scripts/…mjs のうち、その指示を受けるもの）を並べる。
 * @returns {string[]} 出す行（押し直しの指示が記録になければ空）
 */
export function stampGuide(logText, { root = ROOT } = {}) {
  const hints = new Map()
  for (const match of logText.matchAll(/--(?:re)?stamp(?: (?!して|する|を|で|し|の)[A-Za-z0-9][A-Za-z0-9_-]*)?|--write\b/g)) hints.set(match[0], (hints.get(match[0]) ?? 0) + 1)
  if (!hints.size) return []
  const flags = [...new Set([...hints.keys()].map((hint) => hint.split(' ')[0]))]
  const lines = ['▶ 台帳の押し直し忘れかもしれない（中身を変えたあと、読み直した印の台帳を押し直していない）']
  const { files } = failedFromLog(logText)
  let found = 0
  for (const file of files) {
    let source = ''
    try {
      source = readFileSync(join(root, file), 'utf8')
    } catch {
      continue
    }
    const scripts = [...new Set([...source.matchAll(/scripts\/[A-Za-z0-9_\/.-]+\.mjs/g)].map((match) => match[0]))].filter((script) => {
      try {
        const text = readFileSync(join(root, script), 'utf8')
        return flags.some((flag) => text.includes(flag))
      } catch {
        return false
      }
    })
    if (!scripts.length) continue
    found += scripts.length
    lines.push(`  ${file} が使う押し直しの道具：${scripts.map((script) => `node ${script}`).join('・')}`)
  }
  const shown = [...hints].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([hint, count]) => `${hint}（${count}か所）`)
  lines.push(`  記録に出た指示：${shown.join('・')}${hints.size > 12 ? ` ほか${hints.size - 12}種類` : ''}`)
  lines.push(found
    ? '  作業ツリーで、変えた所を読み直してから上の道具に指示をつけて流し、変わった台帳（docs/audits/…）も公開の道具に渡して流し直す'
    : '  作業ツリーで、落ちた検査の文（記録の ✖ と ❌）にある道具に指示をつけて流し、変わった台帳（docs/audits/…）も公開の道具に渡して流し直す')
  return lines
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, value] = process.argv.slice(2)
  if (mode === '--record') {
    recordRun({ toolVersion: toolVersion(), ...JSON.parse(value) })
  } else if (mode === '--shipped') {
    // --shipped <ファイル> [--work <作業場所>]：作業場所を渡すと、そこから公開した版だけ。
    const at = process.argv.indexOf('--work')
    for (const blob of shippedBlobs(value, SHIP_RUNS(), { work: at > 0 ? process.argv[at + 1] : null })) console.log(blob)
  } else if (mode === '--origin-check') {
    console.log(JSON.stringify(originCheck(readFileSync(value, 'utf8'))))
  } else if (mode === '--stamp-guide') {
    for (const line of stampGuide(readFileSync(value, 'utf8'))) console.log(line)
  } else if (!mode) {
    const notice = toolHealthNotice()
    if (notice) console.log(notice)
  } else {
    console.error('使い方: node scripts/checks/tool-health.mjs [--record <JSON> | --shipped <ファイル> | --origin-check <監査の記録> | --stamp-guide <監査の記録>]')
    process.exitCode = 2
  }
}
