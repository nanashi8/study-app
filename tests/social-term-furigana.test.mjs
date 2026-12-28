// 社会の読みにくい語句に、文中のどこに出てもふりがなが付くことの確認（requests/2026-12-05-social-term-furigana.json）。
// 2026-12-05 利用者「社会の問題となる用語や地名や自然等には、ふりがなを表示してください。有珠山とか読めない生徒もいるはずです。」
// 付ける範囲は利用者の答え「読みにくい語だけ文中すべてに」。決め方と全件の記録は docs/audits/social-term-furigana.json。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GAKUNEN_KANJI,
  EDU_KANJI,
  isHardTerm,
  readSocialTermFuriganaLedger,
  socialKanjiTermNames,
  socialTermFuriganaProblems,
  uncoveredKanji,
} from '../scripts/checks/social-term-furigana.mjs'
import { tokenizeFigureText, tokenizeSubjectText } from '../src/lib/subjectText.js'
import { subjectFigures } from '../scripts/checks/subject-figure-clarity.mjs'

test('学年別漢字配当表は第1〜6学年で 80・160・200・202・193・191 字、あわせて1,026字で重ならない', () => {
  assert.deepEqual(GAKUNEN_KANJI.map((grade) => [...grade].length), [80, 160, 200, 202, 193, 191])
  assert.equal(EDU_KANJI.size, 1026)
})

test('社会の漢字をふくむ全語句が、読みにくい字を読みがなで覆うか、1語ずつ決めた記録と合い、途中当たりを全件読んだ記録と合う', async () => {
  assert.deepEqual(await socialTermFuriganaProblems(), [])
  const names = socialKanjiTermNames()
  const ledger = readSocialTermFuriganaLedger()
  assert.equal(names.length, ledger.counts.socialKanjiTerms)
  // 2026-12-05 の時点で、社会の漢字をふくむ語句は 3,537（語句 4,729 件の重なりを除いた数）。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた社会の語句のうち、漢字をふくむ33語を足した（exam-90）。
  // 2026-12-06、追試験の社会で見つけた抜けを埋めた語句44語・問題21問（requests/2026-12-04-high-school-common-test-100.json の fresh-social-90）。漢字をふくむ語句35語、うち読みにくい字をふくむ語句13語。
  // 2026-12-27、「細川護煕」「細川護熙」と2通りだった字を「細川護熙」にそろえたので、漢字をふくむ語句と読みにくい字をふくむ語句が1つずつ減った（requests/2026-12-27-all-content-truth-and-explanations.json）。
  assert.equal(names.length, 3537 + 33 + 35 - 1)
  assert.equal(names.filter(isHardTerm).length, 1272 + 13 + 13 - 1) // 2026-12-05、読みにくい字をふくむ語句13語を足した（exam-90）
  for (const name of names.filter(isHardTerm)) {
    assert.deepEqual(uncoveredKanji(name).filter((char) => !EDU_KANJI.has(char) && char !== '々'), [], name)
  }
})

test('有珠山などの例と、読みを取り違えやすい所', () => {
  const read = (text) => tokenizeSubjectText(text).map((segment) => (segment.reading ? `${segment.text}(${segment.reading})` : segment.text)).join('')
  assert.equal(read('有珠山'), '有珠山(うすざん)')
  assert.equal(read('洞爺湖と有珠山'), '洞爺湖(とうやこ)と有珠山(うすざん)')
  assert.equal(read('北海道の気候'), '北海道(ほっかいどう)の気候')
  assert.equal(read('梅雨前線と梅雨'), '梅雨前線(ばいうぜんせん)と梅雨(つゆ)')
  assert.equal(read('市場町と市場経済'), '市場町(いちばまち)と市場(しじょう)経済')
  assert.equal(read('新田義貞と新田開発'), '新田義貞(にったよしさだ)と新田(しんでん)開発')
  // 1字の語句は、文字がその語句だけのときだけ読む。文中の「説明」「還元」には当てない。
  assert.equal(read('明'), '明(みん)')
  assert.equal(read('説明'), '説明')
  assert.equal(read('還元'), '還元')
  assert.equal(read('アレクサンドロス大王'), 'アレクサンドロス大王')
  assert.equal(read('大王'), '大王(おおきみ)')
})

// 図の中の文字は短い辞書だけを当てるので、長い語の一部を別の読みで読むことがあった
// （新居浜＝あらい・木下順庵と緒方洪庵＝いおり・蝦夷ヶ島＝えみし。requests/2026-12-28-reread-leftovers.json）。
test('社会・理科の全部の図で、図の中の読みがなが、本文に付ける読みがなと食いちがわない', () => {
  const texts = new Set()
  const collect = (value) => {
    if (typeof value === 'string') texts.add(value)
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  for (const item of subjectFigures()) collect(item.figure)
  assert.ok(texts.size > 20000)
  const spans = (segments) => {
    let at = 0
    return segments.map((segment) => ({ ...segment, start: at, end: (at += segment.text.length) })).filter((segment) => segment.reading)
  }
  const wrong = new Set()
  for (const text of texts) {
    const full = spans(tokenizeSubjectText(text))
    for (const part of spans(tokenizeFigureText(text))) {
      const over = full.filter((segment) => segment.start < part.end && segment.end > part.start)
      if (!over.map((segment) => segment.reading).join('').includes(part.reading)) wrong.add(`${part.text}＝${part.reading}（本文は ${over.map((segment) => `${segment.text}＝${segment.reading}`).join('・')}）`)
    }
  }
  assert.deepEqual([...wrong], [])
})
