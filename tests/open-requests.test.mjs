// 止まっている依頼の見分けと片づけ（2026-12-28、requests/2026-12-28-queue-wait-defects.json）。
// 利用者「現在他のセッションでタスクが残って完了になっていないのは何の問題があるのか解決しなさい。また、スキル化で解決できるならば
// スキルを整備しなさい。」開いている依頼12件のうち9件は、持ち主のセッションが2〜75日前から動いていなかった。
//   閉じ忘れ 2件       … 条件が全部済みなのに開いたまま（check がテストの形でなく、閉じる手前で止まっていた）
//   利用者の返事待ち 5件 … 質問を1回聞いたセッションが終わり、質問が利用者の目に入らないまま
//   中断 2件           … 使用量の上限で止めた作業を「再開してよいか」と利用者の判断待ちにして、だれも続けなかった
// ターンを終えさせない仕組み（Stop）は持ち主のセッションにしか働かず、ほかのセッションには「このセッションは止めない」と見せていた。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  CRITERION_STATUSES, describe, loadRequests, stopBlocking, STUCK_LABELS, stuckKind, stuckReport, validateRequest,
} from '../scripts/check-requests.mjs'

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.parse('2026-12-28T03:00:00Z')
const criterion = (extra = {}) => ({ id: 'c1', text: '満たすこと', population: '全件', check: 'node --test tests/x.test.mjs', status: 'todo', ...extra })
const request = (criteria, extra = {}) => ({
  id: 'r', file: 'r.json', title: '依頼', asked: ['原文'], sessions: ['owner'], status: 'open', criteria, changedAt: NOW - 3 * DAY, ...extra,
})

test('止まり方は4つ：閉じ忘れ・利用者の返事待ち・中断・動きなし。1日以内に書き換わった依頼と閉じた依頼は、止まっていない', () => {
  assert.deepEqual(Object.keys(STUCK_LABELS), ['close', 'answer', 'paused', 'stalled'])
  const done = criterion({ status: 'done' })
  assert.deepEqual(stuckKind(request([done, criterion({ id: 'c2', status: 'done' })]), NOW), { kind: 'close', days: 3 })
  assert.deepEqual(stuckKind(request([done, criterion({ id: 'c2', status: 'needs-user', question: 'どちらにしますか' })]), NOW), { kind: 'answer', days: 3 })
  assert.deepEqual(stuckKind(request([done, criterion({ id: 'c2', status: 'paused', handover: 'a〜h は公開した。次は i から、台帳を1語ずつ作る' })]), NOW), { kind: 'paused', days: 3 })
  assert.deepEqual(stuckKind(request([done, criterion({ id: 'c2' })]), NOW), { kind: 'stalled', days: 3 })
  assert.deepEqual(stuckKind(request([criterion({ status: 'waiting', waitingFor: '公開' })], { changedAt: NOW - 75 * DAY }), NOW), { kind: 'stalled', days: 75 })
  // 持ち主が動いている（1日以内に書き換わった）依頼は、利用者の返事待ちでも止まっていない。
  assert.equal(stuckKind(request([criterion({ status: 'needs-user', question: 'どちらにしますか' })], { changedAt: NOW - DAY + 1000 }), NOW), null)
  assert.equal(stuckKind(request([done], { changedAt: NOW - 60_000 }), NOW), null)
  assert.equal(stuckKind(request([done], { status: 'done' }), NOW), null)
  // 書き換わった時刻が分からない依頼は、止まっていると決めない。
  assert.equal(stuckKind(request([done], { changedAt: null }), NOW), null)
})

test('中断（paused）は条件の状態の1つで、引き継ぎ（handover）が要る。使用量の上限で止めたことを利用者の判断待ちに書くと、台帳の誤りになる', () => {
  assert.deepEqual(CRITERION_STATUSES, ['todo', 'done', 'waiting', 'needs-user', 'paused'])
  assert.match(validateRequest(request([criterion({ status: 'paused' })])).join('\n'), /paused には handover（どこまで済んだか・作業の置き場所・次にやること）が要る/)
  assert.match(validateRequest(request([criterion({ status: 'paused', handover: '途中' })])).join('\n'), /handover/)
  assert.deepEqual(validateRequest(request([criterion({ status: 'paused', handover: '頭文字 a〜h の570語は公開した。残りは i〜z の1,292語。次は i から' })])), [])
  // 2026-12-28 に9〜12日そのままだった2件の質問の形。
  for (const question of [
    '使用量の上限で作業を止めた。続きの手順は scratchpad の README-progress.md。上限が戻ったあと、このまま続けてよいか',
    '利用上限に達したため i〜o の途中で中断した。上限が戻ったら再開してよいか',
  ]) {
    assert.match(validateRequest(request([criterion({ status: 'needs-user', question })])).join('\n'), /needs-user に書かない（利用者が決めることではない）。paused にして handover を書く/)
  }
  // 利用者にしか決められない質問は、今までどおり書ける。
  assert.deepEqual(validateRequest(request([criterion({ status: 'needs-user', question: '試作をこのまま公開するか、手直しを先にするか' })])), [])
})

test('ターンを終えられないのは、未の条件が残るときと、条件が全部済みなのに依頼が開いたままのとき。待・問・中断は終えられる', () => {
  assert.equal(stopBlocking([request([criterion()])]).length, 1)
  for (const extra of [{ status: 'waiting', waitingFor: '公開' }, { status: 'needs-user', question: 'どちらにしますか' }, { status: 'paused', handover: '頭文字 a〜h は公開した。次は i から続ける' }]) {
    assert.deepEqual(stopBlocking([request([criterion({ status: 'done' }), criterion({ id: 'c2', ...extra })])]), [], extra.status)
  }
  // 全部済み：閉じるまで終えられない。check がテストの形でない条件があれば、その名前を出す（高校の共通テストの依頼の形）。
  const allDone = request([criterion({ status: 'done' }), criterion({ id: 'exam-90', status: 'done', check: 'node scripts/checks/high-common-test-score.mjs --min 90' })], { file: 'high.json' })
  const [line, ...rest] = stopBlocking([allDone])
  assert.equal(rest.length, 0)
  assert.match(line, /high\.json: 条件が全部済みなのに、依頼が開いたまま。status を done にして閉じ、公開する（その前に、check が tests\/\*\.test\.mjs の形でない条件 exam-90 をテストに直す）/)
  assert.match(stopBlocking([request([criterion({ status: 'done' })])])[0], /閉じ、公開する$/)
  // 閉じた依頼は止めない。
  assert.deepEqual(stopBlocking([]), [])
})

test('発言ごとの知らせ：ほかのセッションの止まっている依頼に止まり方と日数を付け、件数と片づけ方（スキル open-requests）を1行で出す', () => {
  const requests = [
    request([criterion()], { file: 'mine.json', title: '自分の依頼', sessions: ['me'], changedAt: NOW - 5 * DAY }),
    request([criterion({ status: 'done' })], { file: 'closed-late.json', title: '閉じ忘れの依頼', changedAt: NOW - 22 * DAY }),
    request([criterion({ status: 'needs-user', question: 'どちらにしますか' })], { file: 'ask.json', title: '返事待ちの依頼', changedAt: NOW - 75 * DAY }),
    request([criterion({ status: 'paused', handover: '頭文字 a〜h は公開した。次は i から続ける' })], { file: 'paused.json', title: '中断の依頼', changedAt: NOW - 9 * DAY }),
    request([criterion({ status: 'waiting', waitingFor: '公開' })], { file: 'active.json', title: '動いている依頼', changedAt: NOW - 600_000 }),
  ]
  const text = describe(requests, 'me', NOW)
  assert.match(text, /■ 自分の依頼（requests\/mine\.json）/)
  assert.match(text, /- 閉じ忘れの依頼（requests\/closed-late\.json・済1・【閉じ忘れ】条件は全部済み・22日）/)
  assert.match(text, /- 返事待ちの依頼（requests\/ask\.json・問1・利用者の返事待ち 75日）/)
  assert.match(text, /- 中断の依頼（requests\/paused\.json・断1・中断 9日）/)
  assert.match(text, /- 動いている依頼（requests\/active\.json・待1）\n/)
  assert.match(text, /【止まっている依頼】3件（閉じ忘れ 1・利用者の返事待ち 1・中断 1）。持ち主のセッションが1日より前から動いていないので、待っても終わらない。[^\n]*スキル open-requests[^\n]*node scripts\/check-requests\.mjs --stuck/)
  // 自分の依頼は、何日たっていても「止まっている依頼」に数えない（自分が進める）。
  assert.doesNotMatch(text, /mine\.json・[^\n]*日/)
  // 止まっている依頼がなければ、その行は出ない。
  assert.doesNotMatch(describe(requests.slice(0, 1).concat(requests.slice(4)), 'me', NOW), /【止まっている依頼】/)
})

test('一覧（--stuck）：止まり方の順に、質問の全文・引き継ぎ・閉じるのに足りないもの・公開されていない台帳を出す', () => {
  const requests = [
    request([criterion({ status: 'needs-user', question: '評価用の6回のうち4回が90点に届かない。（1）受け入れて閉じる（2）足す（3）別の入試で測る、のどれにするか' })], { file: 'ask.json', title: '返事待ちの依頼', changedAt: NOW - 26 * DAY }),
    request([criterion({ status: 'done' }), criterion({ id: 'exam-90', status: 'done', check: 'node scripts/checks/x.mjs --min 90' })], { file: 'close.json', title: '閉じ忘れの依頼', changedAt: NOW - 22 * DAY }),
    request([criterion({ status: 'paused', handover: '頭文字 a〜h の570語は公開した。残りは i〜z の1,292語。次は i から' })], { file: 'paused.json', title: '中断の依頼', changedAt: NOW - 9 * DAY }),
    request([criterion({ status: 'waiting', waitingFor: '公開の道具が終わる' }), criterion({ id: 'c2' })], { file: 'stalled.json', title: '動きのない依頼', changedAt: NOW - 2 * DAY }),
  ]
  const published = (file) => ({ 'ask.json': 'same', 'close.json': 'old', 'paused.json': null })[file]
  const read = (file) => ({ 'ask.json': 'same', 'close.json': 'new', 'paused.json': 'only here' })[file]
  const text = stuckReport(requests, { now: NOW, published, read })
  assert.match(text, /^止まっている依頼 4件（閉じ忘れ 1・利用者の返事待ち 1・中断 1・動きなし 1）。[^\n]*\.claude\/skills\/open-requests\/SKILL\.md/)
  const order = ['close.json', 'ask.json', 'paused.json', 'stalled.json'].map((file) => text.indexOf(file))
  assert.deepEqual(order, [...order].sort((a, b) => a - b), '止まり方の順')
  assert.match(text, /■【閉じ忘れ・22日】閉じ忘れの依頼（requests\/close\.json）\n {2}持ち主：owner\n {2}公開版：手元と違う[^\n]*\n {2}閉じるには：check が tests\/\*\.test\.mjs の形でない条件（exam-90）をテストに直してから、status を done にして公開する/)
  assert.match(text, /問（c1）：評価用の6回のうち4回が90点に届かない。（1）受け入れて閉じる（2）足す（3）別の入試で測る、のどれにするか/)
  assert.match(text, /■【中断・9日】[^\n]*\n {2}持ち主：owner\n {2}公開版：無い（この台帳は一度も公開されていない。手元の作業ツリーにだけある）\n {2}引き継ぎ（c1）：頭文字 a〜h の570語は公開した。残りは i〜z の1,292語。次は i から/)
  assert.match(text, /■【動きなし・2日】[^\n]*\n {2}持ち主：owner\n {2}待（c1）：公開の道具が終わる\n {2}未（c2）：満たすこと/)
  // 公開版と同じ台帳には、公開版の行を出さない。
  assert.doesNotMatch(text.slice(text.indexOf('ask.json'), text.indexOf('paused.json')), /公開版：/)
  assert.match(stuckReport([], { now: NOW }), /止まっている依頼はない/)
})

test('本物の台帳：書き方の誤りがなく、条件が全部済みなのに開いたままの依頼がなく、中断には引き継ぎがある', () => {
  const { requests, problems } = loadRequests()
  assert.deepEqual(problems, [])
  assert.ok(requests.length >= 350)
  const open = requests.filter((item) => item.status === 'open')
  assert.deepEqual(open.filter((item) => item.criteria.every((c) => c.status === 'done')).map((item) => item.file), [], '条件が全部済みなのに閉じていない依頼')
  for (const item of open) for (const c of item.criteria) if (c.status === 'paused') assert.ok(c.handover.length >= 20, `${item.file} の ${c.id}`)
  // 2026-12-28 に閉じ忘れだった依頼は閉じてあり、中断だった依頼は中断と書いてある。
  const byFile = Object.fromEntries(requests.map((item) => [item.file, item]))
  for (const file of ['2026-12-04-high-school-common-test-100.json', '2026-10-14-camera-ocr-hard-photos.json', '2026-12-01-junior-social-100.json', '2026-12-02-choice-match-science-100.json', '2026-12-25-word-usage-summary.json']) {
    assert.equal(byFile[file]?.status, 'done', file)
    assert.match(byFile[file].closed, /引き継いで閉じた/, file)
  }
  for (const file of ['2026-12-18-dictionary-basic-word-gaps.json', '2026-12-16-phrase-arc-be-and-gloss-translation.json']) {
    // 続きは新しいセッションが進める。公開されている台帳では、中断を利用者の判断待ちに書いていない。
    const item = byFile[file]
    if (item?.status === 'open') assert.ok(item.criteria.every((c) => c.status !== 'needs-user'), `${file}：中断が利用者の判断待ちのまま`)
  }
})

test('調べた記録：開いていた12件の全部に、終わらない理由と、したことが書いてある', () => {
  const ledger = JSON.parse(readFileSync('requests/2026-12-28-queue-wait-defects.json', 'utf8'))
  const rows = ledger.openRequests.requests
  assert.equal(rows.length, 12)
  assert.equal(new Set(rows.map((row) => row.file)).size, 12)
  for (const row of rows) {
    // 台帳そのものがあるかは確かめない（取り下げて消す依頼がある）。調べた時点の記録として持つ。
    assert.equal(typeof row.published, 'boolean', row.file)
    assert.ok(['close', 'answer', 'paused', 'active'].includes(row.kind), row.file)
    assert.ok(row.why.length >= 15 && row.did.length >= 8, row.file)
  }
  const count = (kind) => rows.filter((row) => row.kind === kind).length
  assert.deepEqual({ close: count('close'), answer: count('answer'), paused: count('paused'), active: count('active') }, ledger.openRequests.counts)
  assert.equal(count('close') + count('answer') + count('paused'), 9, '持ち主が動いていない依頼')
})

test('決まりとスキルに、止まっている依頼の見分け方・片づけ方・止めないための決まりが書いてある', () => {
  const skill = readFileSync('.claude/skills/open-requests/SKILL.md', 'utf8')
  assert.match(skill, /node scripts\/check-requests\.mjs --stuck/)
  for (const label of Object.values(STUCK_LABELS)) assert.ok(skill.includes(label), label)
  assert.match(skill, /`sessions` にこのセッションの id を足してから直す/)
  assert.match(skill, /まとめて1回で聞く/)
  const rules = readFileSync('CLAUDE.md', 'utf8')
  assert.match(rules, /`paused`（中断。`handover` に/)
  assert.match(rules, /条件が全部済んだ依頼を開いたままターンを終えられない/)
  assert.match(rules, /\| open-requests \|/)
  assert.match(readFileSync('.claude/skills/request-ledger/SKILL.md', 'utf8'), /`paused` にして `handover`/)
})
