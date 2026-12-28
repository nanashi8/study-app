#!/usr/bin/env node
// 手元の作業ツリーのうち「公開版（origin/main）より古いだけ」のファイルを、公開版の中身にそろえる。
//
// 公開は検証用の clone から push するので、手元の作業ツリーの基準（HEAD）は進まない。ほかのセッション（別の作業ツリー・
// scratchpad の写しで作業するセッション）が公開した変更や、clone の中で3方向に重ねた結果は、手元には戻らない。
// 2026-12-28、手元の基準は 12-15 のままで公開版より275コミット古く、公開版と中身が違う・無いファイルが1,537件あった
// （src 808・tests 342・requests 175・docs 120・scripts 87）。古い版の上に書いた変更は、公開のときに「作業ツリーと origin の
// 両方で同じ所が変わっていて重ならない」で止まる（公開の記録570件のうち27回・合計28,174秒。12-27〜28 だけで12回）。
// 各セッションが動かす公開の道具（scripts/ship-from-clone.sh）も、手元のものは 12-17 の版のままだった。
//
// そろえるのは、手元の中身が「手元の基準の版」か「基準から公開版までの間のどれかの版」と一字も違わないファイルだけ
// （＝だれも手元で書き換えていない）。公開版のどの版とも違うファイルは、だれかの未公開の作業なので触らない。
// 手元で消したファイル・公開版で消えたファイルも触らない（一覧に出すだけ）。git の基準（HEAD）と index は動かさない
// （動かすと、公開の道具が「手元の版は公開版の最新から書いたもの」とみなして、ほかのセッションの変更を消して上書きする）。
//
//   node scripts/sync-working-tree.mjs            : そろえて、したことを出す
//   node scripts/sync-working-tree.mjs --dry-run  : 何をするかだけ出す（書き換えない）
//   node scripts/sync-working-tree.mjs --quiet    : そろえた件数の1行だけ出す（公開の道具が、公開が通るたびに流す）
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, lstatSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// そろえる作業ツリー。ふつうは、この道具が置いてあるリポジトリ（STUDY_APP_SYNC_ROOT は、道具を別の場所から試すときに使う）。
const ROOT = process.env.STUDY_APP_SYNC_ROOT ? resolve(process.env.STUDY_APP_SYNC_ROOT) : resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REF = 'origin/main'
const GIT_TIMEOUT_MS = 2 * 60 * 1000

export const DECISIONS = ['same', 'update', 'add', 'keep', 'deleted', 'gone']
export const DECISION_LABELS = {
  update: '古いだけ（公開版にそろえる）',
  add: '公開版で足されたファイル（足す）',
  keep: '手元だけの変更（触らない）',
  deleted: '手元で消したファイル（触らない）',
  gone: '公開版で消えたファイル（触らない）',
}

/**
 * ファイル1つをどうするか。disk・origin・head は、手元・公開版・手元の基準（HEAD）の中身の指紋（無ければ null）。
 * history は、手元の基準から公開版までの間に、そのファイルが取った中身の指紋の集まり。
 *   same    … 公開版と同じ（何もしない）
 *   update  … 手元の中身が、手元の基準の版か、その後のどれかの版と同じ＝古いだけ
 *   add     … 公開版にあって手元に無く、手元の基準にも無い＝ほかのセッションが足したファイル
 *   keep    … 公開版のどの版とも違う＝手元だけの変更
 *   deleted … 手元の基準にはあるのに手元に無い＝手元で消した
 *   gone    … 公開版に無いのに手元にある＝公開版で消えたか、手元で足したファイル
 */
export function decide({ disk, origin, head, history = new Set() }) {
  if (disk === origin) return 'same'
  if (disk === null) return head === null ? 'add' : 'deleted'
  if (origin === null) return 'gone'
  return disk === head || history.has(disk) ? 'update' : 'keep'
}

/** git ls-tree -r -z の出力を、場所 → { mode, blob } にする。 */
export function parseTree(text) {
  const map = new Map()
  for (const record of text.split('\0')) {
    const match = record.match(/^(\d+) (\w+) ([0-9a-f]+)\t([\s\S]+)$/)
    if (match && match[2] === 'blob') map.set(match[4], { mode: match[1], blob: match[3] })
  }
  return map
}

/** git log --raw --no-abbrev -z --format= の出力を、場所 → その間に取った中身の指紋の集まり にする。 */
export function parseRaw(text) {
  const map = new Map()
  const parts = text.split('\0')
  for (let index = 0; index < parts.length - 1; index++) {
    const match = parts[index].match(/:\d+ \d+ ([0-9a-f]+) ([0-9a-f]+) [A-Z]\d*$/)
    if (!match) continue
    const path = parts[index + 1]
    if (!map.has(path)) map.set(path, new Set())
    for (const blob of [match[1], match[2]]) if (!/^0+$/.test(blob)) map.get(path).add(blob)
    index += 1
  }
  return map
}

const git = (args, options = {}) => spawnSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: ROOT, maxBuffer: 1 << 30, timeout: GIT_TIMEOUT_MS, ...options })
const text = (args, options) => {
  const result = git(args, { encoding: 'utf8', ...options })
  if (result.status !== 0) throw new Error(`git ${args.slice(0, 3).join(' ')} が通らない：${String(result.stderr ?? '').trim().slice(0, 200)}`)
  return result.stdout
}

/** 手元のファイルの中身の指紋（git が持つときの指紋）。無いファイル・フォルダ・リンクは null。 */
function diskBlobs(paths) {
  const files = paths.filter((path) => {
    try {
      return lstatSync(join(ROOT, path)).isFile()
    } catch {
      return false
    }
  })
  const map = new Map(paths.map((path) => [path, null]))
  if (!files.length) return map
  const hashes = text(['hash-object', '--stdin-paths'], { input: `${files.join('\n')}\n` }).trim().split('\n')
  files.forEach((path, index) => map.set(path, hashes[index]))
  return map
}

/** 何をするかの一覧。 */
export function plan() {
  const origin = parseTree(text(['ls-tree', '-r', '-z', REF]))
  const head = parseTree(text(['ls-tree', '-r', '-z', 'HEAD']))
  const base = text(['merge-base', 'HEAD', REF]).trim()
  const history = parseRaw(text(['log', '--raw', '--no-abbrev', '--no-renames', '-z', '--format=', `${base}..${REF}`]))
  // 公開版と違う・無いかもしれない場所（index が古いので、同じ中身のものも混じる。指紋で確かめる）。
  const paths = text(['diff', '--name-only', '-z', REF]).split('\0').filter(Boolean)
  const disk = diskBlobs(paths)
  return paths.map((path) => ({
    path,
    mode: origin.get(path)?.mode ?? null,
    disk: disk.get(path),
    origin: origin.get(path)?.blob ?? null,
    decision: decide({ disk: disk.get(path), origin: origin.get(path)?.blob ?? null, head: head.get(path)?.blob ?? null, history: history.get(path) }),
  }))
}

/** 1件をそろえる。書き換える直前に、手元の中身が調べたときのままかをもう一度確かめる（その間にだれかが書いたら触らない）。 */
function apply(item) {
  // リンク（120000）は、中身ではなく行き先なので触らない。
  if (item.mode !== '100644' && item.mode !== '100755') return false
  const content = git(['cat-file', 'blob', item.origin])
  if (content.status !== 0) return false
  const target = join(ROOT, item.path)
  const temporary = `${target}.sync-${process.pid}`
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(temporary, content.stdout)
  chmodSync(temporary, item.mode === '100755' ? 0o755 : 0o644)
  const now = diskBlobs([item.path]).get(item.path)
  if (now !== item.disk || (item.disk === null && existsSync(target))) {
    rmSync(temporary, { force: true })
    return false
  }
  renameSync(temporary, target)
  return true
}

function main(args) {
  const dryRun = args.includes('--dry-run')
  const quiet = args.includes('--quiet')
  const items = plan()
  const by = Object.fromEntries(DECISIONS.map((decision) => [decision, items.filter((item) => item.decision === decision)]))
  let changed = 0
  let skipped = 0
  if (!dryRun) {
    for (const item of [...by.update, ...by.add]) {
      if (apply(item)) changed += 1
      else skipped += 1
    }
  }
  const total = by.update.length + by.add.length
  if (quiet) {
    if (total || by.keep.length) console.log(`▶ 手元の作業ツリー：古いだけの ${dryRun ? total : changed} ファイルを公開版にそろえた（手元だけの変更 ${by.keep.length} ファイルは触っていない）`)
    return
  }
  console.log(`${dryRun ? '（書き換えない）' : ''}手元の作業ツリーと公開版（${REF}）：古いだけ ${by.update.length}・公開版で足された ${by.add.length}・手元だけの変更 ${by.keep.length}・手元で消した ${by.deleted.length}・公開版に無い ${by.gone.length}`)
  if (!dryRun) console.log(`そろえた ${changed} ファイル${skipped ? `（調べたあとで書き換わっていた・リンクなどで触らなかった ${skipped} ファイル）` : ''}`)
  const folders = {}
  for (const item of [...by.update, ...by.add]) folders[item.path.split('/')[0]] = (folders[item.path.split('/')[0]] ?? 0) + 1
  if (total) console.log(`  そろえる場所：${Object.entries(folders).sort((a, b) => b[1] - a[1]).map(([folder, count]) => `${folder} ${count}`).join('・')}`)
  for (const decision of ['keep', 'deleted', 'gone']) {
    if (!by[decision].length) continue
    console.log(`\n${DECISION_LABELS[decision]}：${by[decision].length}`)
    for (const item of by[decision].slice(0, 200)) console.log(`  ${item.path}`)
    if (by[decision].length > 200) console.log(`  ほか ${by[decision].length - 200} ファイル`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
