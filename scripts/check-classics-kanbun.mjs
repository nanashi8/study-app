import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  KOTEN_WORDS,
  pickKotenDistractors,
} from '../src/data/koten.js'
import { KOTEN_GRAMMAR } from '../src/data/koten-grammar.js'
import { KOTEN_GRAMMAR_QUESTIONS } from '../src/data/koten-grammar-questions.js'
import {
  KOTEN_CULTURE,
  KOTEN_CULTURE_QUESTIONS,
} from '../src/data/koten-culture.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KOTEN_CURRICULUM_PATHS } from '../src/data/koten-curriculum.js'
import { KANBUN_VOCAB } from '../src/data/kanbun-vocab.js'
import { KANBUN_GRAMMAR } from '../src/data/kanbun-grammar.js'
import { KANBUN_CULTURE } from '../src/data/kanbun-culture.js'
import {
  KANBUN_COLLECTIONS,
  makeKanbunQuestion,
} from '../src/data/kanbun-content.js'
import {
  KANBUN_KUNDOKU_EXERCISES,
  isCorrectKanbunKundokuOrder,
} from '../src/data/kanbun-kundoku.js'
import {
  KANBUN_READINGS,
  KANBUN_READING_FOCUS,
  KANBUN_READING_PASSAGES,
  kanbunReadingChoiceNoteFor,
  kanbunReadingTargetPieces,
} from '../src/data/kanbun-readings.js'
import { KANBUN_LEVELS } from '../src/data/kanbun-meta.js'
import {
  kanbunKakikudashiMatch,
  kanbunNotationIssues,
  kanbunPlainText,
  kanbunReadingOrder,
  kanbunTapOrder,
  parseKanbunMarkedText,
} from '../src/lib/kanbun-marks.js'
import { uncoveredKanbunKanji } from '../src/lib/kanbunFurigana.js'
import { CONTENTS } from '../src/data/contents.js'
import { APP_MENU_SCREEN_DESTINATIONS } from '../src/lib/appMenu.js'
import { PERSISTED_PROGRESS_FIELDS } from '../src/lib/progressCode.js'

const exactCounts = {
  kotenWords: 612,
  kotenGrammar: 130,
  kotenGrammarQuestions: 360,
  kotenCulture: 56,
  kotenCultureQuestions: 168,
  kotenInterpretations: 96,
  kanbunVocab: 293,
  kanbunGrammar: 131,
  kanbunCulture: 95,
  kanbunKundoku: 60,
  kanbunReading: 60,
}

assert.deepEqual({
  kotenWords: KOTEN_WORDS.length,
  kotenGrammar: KOTEN_GRAMMAR.length,
  kotenGrammarQuestions: KOTEN_GRAMMAR_QUESTIONS.length,
  kotenCulture: KOTEN_CULTURE.length,
  kotenCultureQuestions: KOTEN_CULTURE_QUESTIONS.length,
  kotenInterpretations: KOTEN_INTERPRETATIONS.length,
  kanbunVocab: KANBUN_VOCAB.length,
  kanbunGrammar: KANBUN_GRAMMAR.length,
  kanbunCulture: KANBUN_CULTURE.length,
  kanbunKundoku: KANBUN_KUNDOKU_EXERCISES.length,
  kanbunReading: KANBUN_READINGS.length,
}, exactCounts, '古典・漢文の全対象件数が契約と不一致です')

for (const word of KOTEN_WORDS) {
  assert.equal(pickKotenDistractors(word, 3, () => 0.41).length, 3, word.id)
  assert.ok(word.meanings?.length && word.note, `${word.id}: 語義または識別メモがありません`)
}
for (const question of [...KOTEN_GRAMMAR_QUESTIONS, ...KOTEN_CULTURE_QUESTIONS]) {
  assert.equal(question.choices.length, 4, question.id)
  assert.equal(new Set(question.choices).size, 4, question.id)
  assert.ok(question.choices.includes(question.answer), question.id)
  assert.ok(question.explanation, `${question.id}: 解説がありません`)
  // 問題に添えるラベルは問い方の種類だけ。作問の出どころ（オリジナル等）は学習に関係しない。
  assert.doesNotMatch(question.source, /オリジナル|過去問|作問/, `${question.id}: 作問の出どころをラベルにしています`)
}

// 古典のコースは中学・基礎・標準・難関の4つ（2026-10-02 に最難関を難関に統合した）。
assert.equal(KOTEN_CURRICULUM_PATHS.length, 4)
for (const [index, level] of KOTEN_CURRICULUM_PATHS.entries()) {
  for (const field of ['vocabIds', 'grammarIds', 'cultureIds']) {
    assert.equal(new Set(level[field]).size, level[field].length, `${level.id}:${field}`)
    if (index > 0) {
      assert.ok(
        KOTEN_CURRICULUM_PATHS[index - 1][field].every((id) => level[field].includes(id)),
        `${level.id}:${field}: 前段階を包含していません`,
      )
    }
  }
}
assert.equal(KOTEN_CURRICULUM_PATHS.at(-1).vocabIds.length, KOTEN_WORDS.length)
assert.equal(KOTEN_CURRICULUM_PATHS.at(-1).grammarIds.length, KOTEN_GRAMMAR.length)
assert.equal(KOTEN_CURRICULUM_PATHS.at(-1).cultureIds.length, KOTEN_CULTURE.length)

const levelIds = new Set(KANBUN_LEVELS.map((level) => level.id))
for (const [domain, collection] of Object.entries(KANBUN_COLLECTIONS)) {
  assert.deepEqual(new Set(collection.map((item) => item.level)), levelIds, `${domain}: 5段階不足`)
  for (const item of collection) {
    for (const field of ['title', 'answer', 'detail', 'clue', 'pitfall', 'front']) {
      assert.ok(item[field]?.trim(), `${domain}:${item.id}:${field}`)
    }
    const question = makeKanbunQuestion(domain, item, () => 0.43)
    assert.equal(question.choices.length, 3, question.id)
    assert.equal(new Set(question.choices.map((choice) => choice.id)).size, 3, question.id)
    assert.ok(question.choices.some((choice) => choice.id === question.answerId), question.id)
  }
}

const grammarText = KANBUN_GRAMMAR.map((item) => Object.values(item).join(' ')).join('\n')
for (const term of ['白文', '訓読', '書き下し', 'レ点', '一二点', '上下点', '甲乙', '天地人', '再読文字', '使役', '受身', '反語', '比較']) {
  assert.ok(grammarText.includes(term), `漢文法に「${term}」がありません`)
}
// ── 訓点（送り仮名・返り点・再読文字の二度目の読み・句読点）──────────────
// 訓読文を返り点どおりに読み、送り仮名をつなぐと書き下し文と一字残らず一致すること。
// どの訓点が抜けても、返り点の付け方を誤っても、どこかで書き下し文から外れる。
function kundokuMismatch(where, marked, kakikudashi) {
  const match = kanbunKakikudashiMatch(marked, kakikudashi)
  assert.ok(
    match.ok,
    `${where}: 訓読文が書き下し文と合いません（${match.reason}: ${match.matched ?? ''}｜${match.unit ?? JSON.stringify(match.errors ?? [])}）`,
  )
  assert.deepEqual(kanbunNotationIssues(marked), [], `${where}: 返り点の付け方が誤っています`)
}

let kanbunReturnMarkCount = 0
let kanbunOkuriganaCount = 0
for (const exercise of KANBUN_KUNDOKU_EXERCISES) {
  assert.equal(isCorrectKanbunKundokuOrder(exercise, exercise.order), true, exercise.id)
  assert.equal(new Set(exercise.order).size, exercise.tokens.length, exercise.id)
  assert.ok(exercise.kakikudashi && exercise.translation && exercise.clue && exercise.pitfall, exercise.id)
  const parsed = parseKanbunMarkedText(exercise.marked)
  assert.deepEqual(parsed.errors, [], `${exercise.id}: 訓点の親字対応が不正`)
  assert.equal(parsed.units.map((unit) => unit.sourceText).join(''), exercise.marked, exercise.id)
  kundokuMismatch(exercise.id, exercise.marked, exercise.kakikudashi)
  // 正解のタップ順は訓読文の読む順そのもの（置き字「於」だけは助詞が入る位置でタップ）。
  const labels = Object.fromEntries(exercise.tokens.map((token) => [token.id, token.label.replace(/[①②]/gu, '')]))
  assert.equal(
    exercise.order.map((id) => labels[id]).join(''),
    kanbunTapOrder(exercise.marked).text,
    `${exercise.id}: 正解のタップ順が訓読文の読む順と合いません`,
  )
  kanbunReturnMarkCount += parsed.returnMarkCount
  kanbunOkuriganaCount += parsed.okuriganaCount
}
assert.equal(kanbunReturnMarkCount, 180, '返り点60題の点数が監査基準と不一致です')
assert.equal(kanbunOkuriganaCount, 273, '返り点60題の送り仮名の数が監査基準と不一致です')

// ── 漢文の読解：本文の全行の訓点・ふりがなと、全問の傍線部・選択肢 ──────────────
assert.equal(KANBUN_READING_PASSAGES.length, 12)
for (const passage of KANBUN_READING_PASSAGES) {
  assert.ok(passage.lead && passage.summary && passage.notes.length, `${passage.id}: リード・注・まとめがありません`)
  for (const line of passage.lines) {
    if (line.omitted) continue
    kundokuMismatch(`${passage.id}: ${line.marked}`, line.marked, line.kakikudashi)
    assert.equal(line.ruby.map((segment) => segment.text).join(''), line.kakikudashi, `${passage.id}: ふりがなの本文が書き下し文と違います`)
    for (const segment of line.ruby) {
      assert.ok(segment.reading || !/[一-鿿々]/u.test(segment.text), `${passage.id}: ふりがなの振り漏れ ${segment.text}`)
      // ふりがなは現代仮名遣い（こうおう・いえども）。歴史的仮名遣いの「くわ・ゐ・ゑ」や、ア段＋うの長音を残さない。
      assert.doesNotMatch(segment.reading ?? '', /[ゐゑ]|くわ|[かさたなはまやらわがざだば]う/u, `${passage.id}: 歴史的仮名遣いのふりがな ${segment.reading}`)
    }
    assert.ok(line.translation, `${passage.id}: 現代語訳がありません`)
  }
  const questions = KANBUN_READINGS.filter((item) => item.passageId === passage.id)
  assert.deepEqual(questions.map((item) => item.focus), Object.keys(KANBUN_READING_FOCUS), `${passage.id}: 5つの問い方がそろっていません`)
  for (const item of questions) {
    assert.equal(new Set(item.choices).size, 4, item.id)
    assert.equal(item.answer, item.choices[0], item.id)
    assert.ok(item.question && item.clue && item.reference, item.id)
    for (const choice of item.choices) {
      assert.ok(kanbunReadingChoiceNoteFor(item, choice).length >= 12, `${item.id}: 選択肢の説明がありません（${choice}）`)
      // 返り点つきの選択肢は、誤りの選択肢でも読む順を組み立てられる形にする。
      if (/[㆐-㆟]/u.test(choice)) assert.deepEqual(kanbunReadingOrder(choice.split(' ― ')[0]).errors, [], `${item.id}: ${choice}`)
    }
    assert.ok(item.grammarIds.every((id) => KANBUN_GRAMMAR.some((grammar) => grammar.id === id)), `${item.id}: 漢文法の番号`)
    if (item.target) {
      assert.ok(kanbunReadingTargetPieces(passage.lines, item.target).flat().some((piece) => piece.target), `${item.id}: 傍線部が本文にありません`)
    }
    if (item.material) kundokuMismatch(`${item.id}: 資料`, item.material.marked, item.material.kakikudashi)
  }
}

let exampleReturnMarkCount = 0
let exampleOkuriganaCount = 0
let markedExampleCount = 0
for (const [domain, collection] of [['vocab', KANBUN_VOCAB], ['grammar', KANBUN_GRAMMAR]]) {
  for (const item of collection) {
    const parsed = parseKanbunMarkedText(item.marked)
    assert.deepEqual(parsed.errors, [], `${domain}:${item.id}: 訓点の親字対応が不正`)
    assert.equal(kanbunPlainText(parsed), item.original, `${domain}:${item.id}: 白文が訓読文と一致しません`)
    kundokuMismatch(`${domain}:${item.id}`, item.marked, item.kakikudashi)
    exampleReturnMarkCount += parsed.returnMarkCount
    exampleOkuriganaCount += parsed.okuriganaCount
    if (parsed.returnMarkCount > 0) markedExampleCount += 1
  }
}
assert.equal(exampleReturnMarkCount, 766, '用例の返り点の数が監査基準と不一致です')
assert.equal(markedExampleCount, 349, '返り点付き用例の数が監査基準と不一致です')
// 2026-12-27：漢語「異」「古」「社稷」と漢文法の抑揚・詠嘆の例文を直し、送り仮名の付く字が1つ減った（1504→1503）。
// 同日：漢語「江」の例文を「江流ハ天地ノ外」（江流は天地の外）に直し、もう1つ減った（1503→1502）。
assert.equal(exampleOkuriganaCount, 1502, '用例の送り仮名の数が監査基準と不一致です')

// 句法の「形」も訓読文と同じ記号で返り点を書く。普通の漢字「二・一・レ」で書くと本文と見分けられず、
// 「A見レV於B」のような一二点の付け忘れも読む順を組み立てられないので見逃す。
// kgw008 は点の名前の一覧、kgw071 の「三倍」は本文の数字なので対象外。
const LEGACY_PATTERN_MARK = /[A-Z][一二三上中下甲乙天地]|[一二三上中下]レ|[不弗無勿莫毋可能所見為非使令教遣被未]レ[A-Z能可不如若]|[不無非使令教遣被未莫与]二[A-Z必其]/u
let patternReturnMarkCount = 0
for (const item of KANBUN_GRAMMAR) {
  const parsed = parseKanbunMarkedText(item.pattern)
  assert.deepEqual(kanbunReadingOrder(parsed).errors, [], `grammar:${item.id}: 形の返り点が読めません（${item.pattern}）`)
  if (!['kgw008', 'kgw071'].includes(item.id)) {
    assert.doesNotMatch(item.pattern, LEGACY_PATTERN_MARK, `grammar:${item.id}: 形の返り点を普通の漢字で書いています（${item.pattern}）`)
  }
  patternReturnMarkCount += parsed.returnMarkCount
}
assert.equal(patternReturnMarkCount, 111, '句法の形の返り点の数が監査基準と不一致です')

// 2026-12-08 から、古文・漢文はポータルの国語アプリの中に別の入口として置く（requests/2026-12-08-kokugo-app.json）。
assert.equal(CONTENTS.find((content) => content.id === 'kokugo-quest')?.screen, 'kokugoHome', '国語アプリがポータルにありません')
const kokugoSource = readFileSync(new URL('../src/screens/KokugoHome.jsx', import.meta.url), 'utf8')
assert.match(kokugoSource, /label: '古文', screen: 'kotenList'/, '国語アプリに古文の入口がありません')
assert.match(kokugoSource, /label: '漢文', screen: 'kanbunHome'/, '国語アプリに漢文の入口がありません')
for (const screen of ['kotenList', 'kanbunHome']) {
  assert.ok(APP_MENU_SCREEN_DESTINATIONS.includes(screen), `${screen}: メニュー未接続`)
}

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const kundokuSource = readFileSync(new URL('../src/screens/KanbunKundoku.jsx', import.meta.url), 'utf8')
const kundokuQuizSource = readFileSync(new URL('../src/screens/KanbunKundokuQuiz.jsx', import.meta.url), 'utf8')
assert.match(kundokuSource, /KanbunMarkedText/, '返り点ドリルに構造化表示がありません')
assert.match(kundokuQuizSource, /KanbunMarkedText/, '返り点テストに構造化表示がありません')
assert.doesNotMatch(kundokuQuizSource, /\{exercise\.marked\}<\/p>/, '旧式の返り点文字列表示が残っています')
for (const screen of [
  'kanbunHome',
  'kanbunCatalog',
  'kanbunStudy',
  'kanbunQuiz',
  'kanbunKundoku',
  'kanbunKundokuQuiz',
  'kanbunReading',
  'kanbunReadingQuiz',
]) {
  assert.match(appSource, new RegExp(`${screen}:`), `${screen}: 公開ルート未接続`)
}

const kanbunProgressFields = [
  'kanbunVocabSrs',
  'kanbunGrammarSrs',
  'kanbunCultureSrs',
  'kanbunKundokuSrs',
  'kanbunReadingSrs',
]
for (const field of kanbunProgressFields) {
  assert.ok(PERSISTED_PROGRESS_FIELDS.includes(field), `${field}: 保存契約にありません`)
}

// ── ふりがな（ルビ）───────────────────────────────────────────
// 漢文そのもの（見出し語・書き下し文）は、読める漢字が一つも残らないようにする。
// 現代語の解説文は漢文用の読みを当てると誤読になるため、ここでは対象にしない。
const furiganaMisses = []
for (const item of [...KANBUN_VOCAB, ...KANBUN_GRAMMAR, ...KANBUN_CULTURE]) {
  const headwordReading = item.reading ? [[item.title, String(item.reading).split('・')[0]]] : []
  for (const [field, text, extra] of [
    ['title', item.title, headwordReading],
    ['kakikudashi', item.kakikudashi, []],
    ['example.kakikudashi', item.example?.kakikudashi, []],
  ]) {
    if (!text) continue
    const missing = uncoveredKanbunKanji(text, extra)
    if (missing.length) furiganaMisses.push(`${item.id}.${field}: ${[...new Set(missing)].join('')}`)
  }
  // 白文には読み仮名を直接振れないので、必ず書き下し文と対にする。
  if (item.original) {
    assert.ok(item.kakikudashi, `${item.id}: 白文に対応する書き下し文がありません`)
  }
}
for (const exercise of KANBUN_KUNDOKU_EXERCISES) {
  const missing = uncoveredKanbunKanji(exercise.kakikudashi ?? '')
  if (missing.length) furiganaMisses.push(`${exercise.id}.kakikudashi: ${[...new Set(missing)].join('')}`)
}
assert.deepEqual(furiganaMisses, [], `ふりがなの振り漏れ: ${furiganaMisses.slice(0, 12).join(' / ')}`)

// 表示側も、見出し語と書き下し文は共通のルビ部品を通す。
for (const [file, needles] of [
  ['src/screens/KanbunStudy.jsx', ['KanbunHeadword', '<KanbunText>{item.kakikudashi}', 'marked={item.marked}']],
  ['src/screens/KanbunQuiz.jsx', ['<KanbunText>{question.kakikudashi}', 'marked={question.marked}']],
  ['src/screens/KanbunCatalog.jsx', ['KanbunHeadword']],
  ['src/screens/KanbunKundokuQuiz.jsx', ['<KanbunText>{exercise.kakikudashi}']],
]) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  for (const needle of needles) {
    assert.ok(source.includes(needle), `${file}: ${needle} のルビ表示がありません`)
  }
}

console.log('古典・漢文全件監査: PASS')
console.log(`  古典: 暗記${KOTEN_WORDS.length + KOTEN_GRAMMAR.length + KOTEN_CULTURE.length}項目 / 選択問題${KOTEN_WORDS.length + KOTEN_GRAMMAR_QUESTIONS.length + KOTEN_CULTURE_QUESTIONS.length}問相当（出題は3択） / 短文読解${KOTEN_INTERPRETATIONS.length}問 / ${KOTEN_CURRICULUM_PATHS.length}段階`)
const kanbunItemCount = KANBUN_VOCAB.length + KANBUN_GRAMMAR.length + KANBUN_CULTURE.length
console.log(`  漢文: 暗記${kanbunItemCount}項目 / 自動生成3択${kanbunItemCount}問 / 返り点・訓読60題・返り点${kanbunReturnMarkCount}個・送り仮名を付けた字${kanbunOkuriganaCount}を親字へ固定 / ${KANBUN_LEVELS.length}段階`)
console.log(`  漢文の読解: 本文${KANBUN_READING_PASSAGES.length}編 / 問い${KANBUN_READINGS.length}問 / 訓読文は全文が書き下し文と一字残らず一致`)
console.log(`  用例の訓点: ${markedExampleCount}例文に返り点${exampleReturnMarkCount}個・送り仮名を付けた字${exampleOkuriganaCount} / 訓読文は全件が書き下し文と一字残らず一致`)
console.log(`  保存契約: 漢文5項目 / 全${PERSISTED_PROGRESS_FIELDS.length}永続項目`)
console.log('  ふりがな: 見出し語・書き下し文の振り漏れ0 / 白文は書き下し文と必ず対')
