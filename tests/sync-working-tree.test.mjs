// 手元の作業ツリーを公開版へそろえる道具（2026-12-28、requests/2026-12-28-queue-wait-defects.json）。
// 公開は検証用の clone から push するので、手元の基準（HEAD）は進まない。手元が公開版より275コミット古く、違う・無いファイルが
// 1,537件あって、古い版の上に書いた変更が公開のときに重ならずに止まっていた（27回・約7.8時間）。
// そろえてよいのは「古いだけ」と証明できるファイルだけ。だれかの未公開の作業を1つでも消したら、取り返せない。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { decide, DECISIONS, parseRaw, parseTree } from '../scripts/sync-working-tree.mjs'

const A = 'a'.repeat(40)
const B = 'b'.repeat(40)
const C = 'c'.repeat(40)
const LOCAL = 'f'.repeat(40)

test('そろえるのは、手元の中身が手元の基準の版か、その後の公開版のどれかの版と同じファイルだけ', () => {
  assert.deepEqual(DECISIONS, ['same', 'update', 'add', 'keep', 'deleted', 'gone'])
  // 公開版と同じ：何もしない（index が古くて「違う」と出るだけのファイルも、ここで外れる）。
  assert.equal(decide({ disk: C, origin: C, head: A, history: new Set([A, B, C]) }), 'same')
  assert.equal(decide({ disk: null, origin: null, head: null }), 'same')
  // 古いだけ：手元の基準の版のまま、または途中の版のまま。
  assert.equal(decide({ disk: A, origin: C, head: A, history: new Set([A, B, C]) }), 'update')
  assert.equal(decide({ disk: B, origin: C, head: A, history: new Set([A, B, C]) }), 'update')
  // 手元の基準に無かったファイルを、ほかのセッションが足して、そのあと書き換えた：途中の版のままなら古いだけ。
  assert.equal(decide({ disk: B, origin: C, head: null, history: new Set([B, C]) }), 'update')
  // 手元だけの変更：公開版のどの版とも違う。触らない。
  assert.equal(decide({ disk: LOCAL, origin: C, head: A, history: new Set([A, B, C]) }), 'keep')
  assert.equal(decide({ disk: LOCAL, origin: C, head: null, history: new Set([C]) }), 'keep', '同じ名前で手元に足したファイル')
  assert.equal(decide({ disk: LOCAL, origin: C, head: A }), 'keep', '履歴が読めないときは、古いと決めない')
  // 公開版で足されたファイル：手元にも手元の基準にも無い。
  assert.equal(decide({ disk: null, origin: C, head: null, history: new Set([C]) }), 'add')
  // 手元で消したファイル：手元の基準にはある。足し直さない。
  assert.equal(decide({ disk: null, origin: C, head: A, history: new Set([A, C]) }), 'deleted')
  // 公開版に無いファイルが手元にある（公開版で消えた・手元で足した）：消さない。
  assert.equal(decide({ disk: A, origin: null, head: A, history: new Set([A]) }), 'gone')
  assert.equal(decide({ disk: LOCAL, origin: null, head: null }), 'gone')
})

test('どの組み合わせでも、手元だけの変更と手元で消したファイルは、書き換える側（update・add）に入らない', () => {
  const blobs = [null, A, B, C, LOCAL]
  let checked = 0
  for (const disk of blobs) for (const origin of blobs) for (const head of blobs) for (const history of [new Set(), new Set([A]), new Set([A, B, C])]) {
    const decision = decide({ disk, origin, head, history })
    checked += 1
    if (decision === 'update') {
      // 書き換える前の中身は、必ず git の履歴にある版（＝取り戻せる）で、公開版に行き先がある。
      assert.ok(disk !== null && origin !== null && (disk === head || history.has(disk)), JSON.stringify({ disk, origin, head }))
    }
    if (decision === 'add') assert.ok(disk === null && head === null && origin !== null)
    // 手元にあって、基準の版でも途中の版でもない中身は、決して書き換えない。
    if (disk !== null && disk !== head && !history.has(disk) && disk !== origin) assert.ok(['keep', 'gone'].includes(decision), decision)
    // 手元で消したファイルは、足し直さない。
    if (disk === null && head !== null && origin !== null) assert.equal(decision, 'deleted')
  }
  assert.equal(checked, 5 * 5 * 5 * 3)
})

test('git の出力の読み方：ファイルの一覧と、基準から公開版までの間に取った中身の指紋', () => {
  const NUL = String.fromCharCode(0)
  const tree = parseTree([`100644 blob ${A}\tsrc/a.js`, `100755 blob ${B}\tscripts/ship-from-clone.sh`, `120000 blob ${C}\tlink`, `160000 commit ${C}\tsub`, `100644 blob ${C}\tdocs/日本語 の名前.md`, ''].join(NUL))
  assert.deepEqual(tree.get('src/a.js'), { mode: '100644', blob: A })
  assert.equal(tree.get('scripts/ship-from-clone.sh').mode, '100755')
  assert.equal(tree.get('docs/日本語 の名前.md').blob, C)
  assert.equal(tree.has('sub'), false)
  const zero = '0'.repeat(40)
  const raw = parseRaw([`:100644 100644 ${A} ${B} M`, 'src/a.js', `:000000 100644 ${zero} ${C} A`, 'src/new.js', '', `:100644 100644 ${B} ${C} M`, 'src/a.js', `:100644 000000 ${A} ${zero} D`, 'src/gone.js', ''].join(NUL))
  assert.deepEqual([...raw.get('src/a.js')].sort(), [A, B, C])
  assert.deepEqual([...raw.get('src/new.js')], [C])
  assert.deepEqual([...raw.get('src/gone.js')], [A])
})

test('道具は git の基準と index を動かさず、書き換える直前に中身を確かめ直す。公開の道具は、公開が通ったあとにだけ流す', () => {
  const source = readFileSync('scripts/sync-working-tree.mjs', 'utf8')
  // 使う git のコマンドは、読むものと、中身を取り出すものだけ。
  const commands = [...source.matchAll(/(?:text|git)\(\['([a-z-]+)'/g)].map((match) => match[1])
  assert.deepEqual([...new Set(commands)].sort(), ['cat-file', 'diff', 'hash-object', 'log', 'ls-tree', 'merge-base'])
  assert.doesNotMatch(source, /(?:text|git)\(\['(reset|checkout|restore|add|commit|stash|update-ref|update-index|clean|rm)'/)
  assert.match(source, /const now = diskBlobs\(\[item\.path\]\)\.get\(item\.path\)\n\s+if \(now !== item\.disk/)
  assert.match(source, /timeout: GIT_TIMEOUT_MS/)
  const ship = readFileSync('scripts/ship-from-clone.sh', 'utf8')
  assert.match(ship, /record success "公開まで通った"[^\n]*\n[\s\S]{0,500}git -C "\$REPO" fetch -q origin main[^\n]*\n\s+node "\$REPO\/scripts\/test-cache\/deadline\.mjs" --timeout-ms 300000 [^\n]*-- node "\$REPO\/scripts\/sync-working-tree\.mjs" --quiet[^\n]*\|\| true/)
  assert.equal(ship.split('sync-working-tree.mjs" --quiet').length - 1, 1, '流すのは、公開が通った所の1か所だけ')
})

test('決まりとスキルに、手元の作業ツリーのそろえ方が書いてあり、依頼台帳に 2026-12-28 のずれの数字がある', () => {
  const rules = readFileSync('CLAUDE.md', 'utf8')
  assert.match(rules, /`scripts\/sync-working-tree\.mjs`/)
  assert.match(rules, /git の基準（HEAD）と index も動かさない/)
  assert.match(readFileSync('.claude/skills/ship-change/SKILL.md', 'utf8'), /`node scripts\/sync-working-tree\.mjs`（`--dry-run` で、何をするかだけ出す）/)
  const drift = JSON.parse(readFileSync('requests/2026-12-28-queue-wait-defects.json', 'utf8')).measured.workingTree
  assert.equal(drift.commitsBehind, 275)
  assert.equal(drift.differing, 1537)
  assert.equal(drift.synced.update + drift.synced.add, 1413)
  assert.equal(drift.synced.kept, 54)
  assert.equal(drift.conflictStops.count, 27)
  assert.ok(drift.conflictStops.seconds > 7 * 3600)
})
