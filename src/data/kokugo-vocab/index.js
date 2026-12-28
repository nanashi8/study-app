// 国語アプリの「語彙」：漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句の5分野。
// 2026-12-11 の依頼（requests/2026-12-11-kokugo-vocab-quiz.json）。
// どの分野も、段（中学・高校）ごとに暗記とテストができる。高校の段は大学入試まで（2026-12-11 の依頼で大学入試の段を高校へまとめた。requests/2026-12-11-kokugo-vocab-high-expand.json）。
// データは分野ごとのファイルに、1行1項目・「|」区切りで書く（書き方は各ファイルの先頭）。
// 誤りの選択肢は、どれも説明を持つ（漢字の書き・読みは行に書き、ほかの3分野は同じ分野の見出し語を指し、その意味を説明にする）。

import { pickInStudyOrder, rankQuestionsForStudy } from '../../lib/studyOrder.js'
import { mixRankedForStudy, questionMixStockOf } from '../../lib/studyMix.js'
import { KANJI_WRITE_TEXT } from './kanji-write.js'
import { KANJI_READ_TEXT } from './kanji-read.js'
import { YOJI_TEXT } from './yoji.js'
import { KOTOWAZA_TEXT } from './kotowaza.js'
import { ABSTRACT_TEXT } from './abstract.js'

export const KOKUGO_VOCAB_LEVELS = Object.freeze([
  Object.freeze({ id: 'jh', mark: '中', label: '中学', detail: '高校入試まで', color: '#0284c7' }),
  Object.freeze({ id: 'hs', mark: '高', label: '高校', detail: '高校の教科書から大学入試（共通テスト・国公立大・私大）まで', color: '#7c3aed' }),
])

const LEVEL_BY_MARK = Object.fromEntries(KOKUGO_VOCAB_LEVELS.map((level) => [level.mark, level.id]))
export const KOKUGO_VOCAB_LEVEL_BY_ID = Object.fromEntries(KOKUGO_VOCAB_LEVELS.map((level) => [level.id, level]))

// 分野。contentId は学習の記録・一覧で使う教材の名前、prefix は項目の id の頭。
const ALL_DOMAINS = Object.freeze([
  Object.freeze({
    id: 'kanjiWrite', skill: 'kokugo_kanji_write', reportDomain: 'kokugoKanjiWrite', contentId: 'kokugo-kanji-write', prefix: 'kw', label: '漢字の書き', unit: '語', emoji: '✍️', color: '#0f766e',
    subtitle: '文の中のカタカナに当たる漢字を選ぶ',
    prompt: 'カタカナの部分を漢字で書いたものを選びなさい。',
  }),
  Object.freeze({
    id: 'kanjiRead', skill: 'kokugo_kanji_read', reportDomain: 'kokugoKanjiRead', contentId: 'kokugo-kanji-read', prefix: 'kr', label: '漢字の読み', unit: '語', emoji: '📖', color: '#2563eb',
    subtitle: '文の中の漢字の読みがなを選ぶ',
    prompt: '線を引いた漢字の読みがなを選びなさい。',
  }),
  Object.freeze({
    id: 'yoji', skill: 'kokugo_yoji', reportDomain: 'kokugoYoji', contentId: 'kokugo-yoji', prefix: 'yj', label: '四字熟語', unit: '語', emoji: '🀄', color: '#b45309',
    subtitle: '読み・意味・使う場面',
    prompt: '次の四字熟語の意味を選びなさい。',
  }),
  Object.freeze({
    id: 'kotowaza', skill: 'kokugo_kotowaza', reportDomain: 'kokugoKotowaza', contentId: 'kokugo-kotowaza', prefix: 'kt', label: 'ことわざ・慣用句', unit: '語', emoji: '🗣️', color: '#db2777',
    subtitle: 'ことわざ・慣用句・故事成語の意味と由来',
    prompt: '次の言葉の意味を選びなさい。',
  }),
  Object.freeze({
    id: 'abstract', skill: 'kokugo_abstract', reportDomain: 'kokugoAbstract', contentId: 'kokugo-abstract', prefix: 'ab', label: '抽象語句', unit: '語', emoji: '💭', color: '#4338ca',
    subtitle: '評論に出るカタカナ語と漢語',
    prompt: '線を引いた語の、この文での意味を選びなさい。',
  }),
])

// 公開する分野。分野ごとに全件を書いて読み直してから公開する（依頼の進め方）。ここにない分野は、画面・記録の表・一覧に出さない。
export const KOKUGO_VOCAB_READY_DOMAINS = Object.freeze(['kanjiWrite', 'kanjiRead', 'yoji', 'kotowaza', 'abstract'])

export const KOKUGO_VOCAB_DOMAINS = Object.freeze(ALL_DOMAINS.filter((domain) => KOKUGO_VOCAB_READY_DOMAINS.includes(domain.id)))
// 書いている途中の分野も含めた全分野（データの検査・読み直しの道具が使う）。
export const KOKUGO_VOCAB_ALL_DOMAINS = ALL_DOMAINS
export const KOKUGO_VOCAB_DOMAIN_BY_ID = Object.fromEntries(KOKUGO_VOCAB_DOMAINS.map((domain) => [domain.id, domain]))
export const KOKUGO_VOCAB_DOMAIN_IDS = KOKUGO_VOCAB_DOMAINS.map((domain) => domain.id)

// ことわざ・慣用句の種類。行の2つ目の欄に「こ」「か」「故」で書く。
export const KOKUGO_KOTOWAZA_KINDS = Object.freeze({
  こ: Object.freeze({ id: 'proverb', label: 'ことわざ' }),
  か: Object.freeze({ id: 'idiom', label: '慣用句' }),
  故: Object.freeze({ id: 'kojiseigo', label: '故事成語' }),
})

const splitList = (value) => String(value ?? '').split('、').map((part) => part.trim()).filter(Boolean)

// 「誤り＝説明；誤り＝説明」を [{ text, note }] に。
function splitNotedChoices(value) {
  return String(value ?? '').split('；').map((part) => {
    const at = part.indexOf('＝')
    return at < 0
      ? { text: part.trim(), note: '' }
      : { text: part.slice(0, at).trim(), note: part.slice(at + 1).trim() }
  }).filter((choice) => choice.text)
}

// 「# 中」の行で段を切りかえ、空行と「//」で始まる行は読み飛ばす。
function parseLines(text, fieldCount, build) {
  let level = null
  const items = []
  String(text).split('\n').forEach((raw, lineIndex) => {
    const line = raw.trim()
    if (!line || line.startsWith('//')) return
    const heading = line.match(/^#\s*(\S+)$/u)
    if (heading) {
      level = LEVEL_BY_MARK[heading[1]] ?? null
      if (!level) throw new Error(`国語の語彙：段の見出し「${line}」が分からない`)
      return
    }
    const fields = line.split('|').map((field) => field.trim())
    if (fields.length !== fieldCount) {
      throw new Error(`国語の語彙：${lineIndex + 1}行目の欄の数が${fields.length}（${fieldCount}のはず）：${line}`)
    }
    if (!level) throw new Error(`国語の語彙：${lineIndex + 1}行目の前に段の見出しがない`)
    items.push(build(fields, level))
  })
  return items
}

// 例文の〔　〕で囲んだ部分を、問われる語の印にする。
export function splitMarkedSentence(sentence) {
  const match = String(sentence ?? '').match(/^(.*?)〔(.+?)〕(.*)$/u)
  if (!match) return { before: String(sentence ?? ''), target: '', after: '' }
  return { before: match[1], target: match[2], after: match[3] }
}

// 漢字の書きの読み（カタカナ）を、説明の中ではひらがなで出す。
export const katakanaToHiragana = (text) => String(text ?? '').replace(/[ァ-ヶ]/gu, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))

export const plainSentence = (sentence) => String(sentence ?? '').replace(/[〔〕]/gu, '')

const idOf = (prefix, title) => `${prefix}-${title}`

// 漢字の書き：段|答えの漢字|カタカナ|意味|例文（〔カタカナ〕）|誤り＝意味；…
const KANJI_WRITE = parseLines(KANJI_WRITE_TEXT, 5, ([title, kana, meaning, sentence, wrong], level) => ({
  id: idOf('kw', title), domain: 'kanjiWrite', level, title, yomi: kana, meaning, sentence,
  wrongChoices: splitNotedChoices(wrong),
}))

// 漢字の読み：段|語|読み|意味|例文（〔語〕）|誤った読み＝説明；…
const KANJI_READ = parseLines(KANJI_READ_TEXT, 5, ([title, yomi, meaning, sentence, wrong], level) => ({
  id: idOf('kr', title), domain: 'kanjiRead', level, title, yomi, meaning, sentence,
  wrongChoices: splitNotedChoices(wrong),
}))

// 四字熟語：語|読み|意味|例文|補足|似た意味の語|反対の意味の語|誤りに使う見出し語（3つ）
const YOJI = parseLines(YOJI_TEXT, 8, ([title, yomi, meaning, sentence, note, synonyms, antonyms, wrong], level) => ({
  id: idOf('yj', title), domain: 'yoji', level, title, yomi, meaning, sentence, note,
  synonyms: splitList(synonyms), antonyms: splitList(antonyms), wrongTitles: splitList(wrong),
}))

// ことわざ・慣用句：種類|語|読み|意味|例文|補足・由来|似た意味の語|反対の意味の語|誤りに使う見出し語（3つ）
const KOTOWAZA = parseLines(KOTOWAZA_TEXT, 9, ([kindMark, title, yomi, meaning, sentence, note, synonyms, antonyms, wrong], level) => {
  const kind = KOKUGO_KOTOWAZA_KINDS[kindMark]
  if (!kind) throw new Error(`国語の語彙：ことわざの種類「${kindMark}」が分からない（${title}）`)
  return {
    id: idOf('kt', title), domain: 'kotowaza', level, kind: kind.id, kindLabel: kind.label, title, yomi, meaning, sentence, note,
    synonyms: splitList(synonyms), antonyms: splitList(antonyms), wrongTitles: splitList(wrong),
  }
})

// 抽象語句：語|読み（カタカナ語は空）|意味|例文（〔語〕）|補足（言い換え・成り立ち）|反対の意味の語|誤りに使う見出し語（3つ）
const ABSTRACT = parseLines(ABSTRACT_TEXT, 7, ([title, yomi, meaning, sentence, note, antonyms, wrong], level) => ({
  id: idOf('ab', title), domain: 'abstract', level, title, yomi, meaning, sentence, note,
  antonyms: splitList(antonyms), wrongTitles: splitList(wrong),
}))

// 書いている途中の分野も含めた全データ。
export const KOKUGO_VOCAB_DRAFT_BY_DOMAIN = Object.freeze({
  kanjiWrite: KANJI_WRITE,
  kanjiRead: KANJI_READ,
  yoji: YOJI,
  kotowaza: KOTOWAZA,
  abstract: ABSTRACT,
})

export const KOKUGO_VOCAB_BY_DOMAIN = Object.freeze(Object.fromEntries(
  KOKUGO_VOCAB_DOMAIN_IDS.map((domain) => [domain, KOKUGO_VOCAB_DRAFT_BY_DOMAIN[domain]]),
))

export const KOKUGO_VOCAB = KOKUGO_VOCAB_DOMAIN_IDS.flatMap((domain) => KOKUGO_VOCAB_BY_DOMAIN[domain])
export const KOKUGO_VOCAB_BY_ID = Object.fromEntries(KOKUGO_VOCAB.map((item) => [item.id, item]))
export const getKokugoVocab = (id) => KOKUGO_VOCAB_BY_ID[id]

const TITLE_INDEX = Object.fromEntries(ALL_DOMAINS.map(({ id: domain }) => [
  domain,
  Object.fromEntries(KOKUGO_VOCAB_DRAFT_BY_DOMAIN[domain].map((item) => [item.title, item])),
]))
export const kokugoVocabByTitle = (domain, title) => TITLE_INDEX[domain]?.[title] ?? null

export const kokugoVocabItems = (domain, level = 'all') => (
  (KOKUGO_VOCAB_BY_DOMAIN[domain] ?? []).filter((item) => level === 'all' || item.level === level)
)

// 誤りの選択肢を [{ text, note }] で。ほかの見出し語を指す分野は、その語の意味を選択肢にし、どの語の意味かを説明にする。
export function kokugoVocabWrongChoices(item) {
  if (item.wrongChoices) return item.wrongChoices
  return (item.wrongTitles ?? []).map((title) => {
    const other = kokugoVocabByTitle(item.domain, title)
    return {
      text: other?.meaning ?? '',
      note: other ? `「${other.title}${other.yomi && other.yomi !== other.title ? `（${other.yomi}）` : ''}」の意味。` : '',
      sourceId: other?.id ?? null,
    }
  })
}

// 短く書いた説明の型を、初めて読む人にも分かる言い方にする（2026-12-28、組み立てた説明の型401種類を全部読んで決めた）。
export function plainWrongNote(note, choice) {
  return note
    .replace(/^「[^」]」は(今はふつう|今は)?「([^」]+)」とは?書かない$/u, (_, now, kana) => `「${kana}」は${now ?? ''}「${choice.text}」とは書かない`)
    .replace(/^今はふつう「[^」]」を「([^」]+)」とは書かない$/u, (_, kana) => `「${kana}」は今はふつう「${choice.text}」とは書かない`)
    .replace(/^(「[^」]」は「[^」]+」と読(?:む字で|み)、「[^」]+」)とは書かない$/u, '$1とは読まない')
    .replace(/^(「[^」]+」)とにごらない$/u, '$1と、にごらずに読む')
    .replace(/^(「[^」]+」)とにごる$/u, '$1と、にごって読む')
    .replace(/^(「[^」]+」)と詰まる$/u, '$1と、つまる音（っ）で読む')
    .replace(/^(「[^」]+」)と詰まり、にごらない$/u, '$1と、つまる音（っ）で、にごらずに読む')
    .replace(/^詰まらない$/u, 'つまる音（っ）にしない')
    .replace(/^延ばしを落とした誤り$/u, 'のばす音を落とした誤り')
    .replace(/^音の変化をしない誤り/u, '音の変わり方を落とした誤り')
}

// 誤りの説明を、それだけ読んで分かる文にする。どの語の意味・読みかだけでなく、この問題の語の正しい書き方・読み方・意味とのちがいまで書く。
function fullWrongNote(item, choice) {
  const note = plainWrongNote(String(choice.note ?? '').replace(/。$/u, ''), choice)
  if (!note) return ''
  if (item.domain === 'kanjiWrite') {
    if (note.includes(`「${item.title}」と書く`)) return `${note}。`
    if (/[はが]誤り|字の順番が逆/u.test(note) && !/と書く$/u.test(note)) return `${note}。正しくは「${item.title}」と書く。`
    // 意味ではなく、字の読みや使い方のちがいを書いた説明。
    if (/と書く$|書かない$|とは読まない$|別の語|この語ではない|ここは|^「[^」]*」は/u.test(note)) return `${note}。この文では「${item.title}」と書く。`
    return `「${choice.text}」の意味は「${note}」で、この文には合わない。`
  }
  if (item.domain === 'kanjiRead' && note === `「${item.yomi}」と読む`) return `「${choice.text}」とは読まない。「${item.title}」は「${item.yomi}」と読む。`
  // 読み方の決まりを書いた説明は、正しい読みと1文にまとめる（同じ読みを2度くり返さない）。
  if (item.domain === 'kanjiRead' && note.startsWith(`「${item.yomi}」と、`)) return `「${item.title}」は${note}。`
  if (item.domain === 'kanjiRead') return note.includes(`「${item.title}」は「${item.yomi}」`) ? `${note}。` : `${note}。「${item.title}」は「${item.yomi}」と読む。`
  return /の意味$/u.test(note) ? `${note}で、「${item.title}」の意味ではない。` : `${note}。`
}

// 1項目に1問。正解の文字と、選択肢ごとの説明を持つ（書いている途中の分野の検査にも使う）。
export function kokugoVocabQuestionOf(item) {
  const answer = item.domain === 'kanjiWrite'
    ? item.title
    : item.domain === 'kanjiRead'
      ? item.yomi
      : item.meaning
  const answerNote = item.domain === 'kanjiWrite'
    ? `「${item.title}（${katakanaToHiragana(item.yomi)}）」は「${item.meaning}」という意味。`
    : item.domain === 'kanjiRead'
      ? `「${item.title}」は「${item.yomi}」と読み、「${item.meaning}」という意味。`
      : `「${item.title}${item.yomi && item.yomi !== item.title ? `（${item.yomi}）` : ''}」は「${item.meaning}」という意味。`
  const wrong = kokugoVocabWrongChoices(item)
  const notes = Object.fromEntries([[answer, answerNote], ...wrong.map((choice) => [choice.text, fullWrongNote(item, choice)])])
  return {
    id: `${item.id}-q`,
    itemId: item.id,
    domain: item.domain,
    level: item.level,
    prompt: ALL_DOMAINS.find((domain) => domain.id === item.domain).prompt,
    choices: [answer, ...wrong.map((choice) => choice.text)],
    answer,
    notes,
  }
}

// 問題ごとの結果（contentQuizResults）の名前。5分野の問題 id は重ならないので、1つの名前で残す。
export const KOKUGO_VOCAB_QUIZ_DOMAIN = 'kokugo-vocab'

export const KOKUGO_VOCAB_QUESTIONS = KOKUGO_VOCAB.map(kokugoVocabQuestionOf)
export const KOKUGO_VOCAB_QUESTION_BY_ID = Object.fromEntries(KOKUGO_VOCAB_QUESTIONS.map((question) => [question.id, question]))
export const kokugoVocabQuestionFor = (itemId) => KOKUGO_VOCAB_QUESTION_BY_ID[`${itemId}-q`] ?? null

// テストの問題を、全教材共通の出題順（lib/studyOrder.js）で選ぶ。ids がなければその分野の全部から。
export function pickKokugoVocabQuestions(
  ids,
  { domain = null, size = 20, rng = Math.random, srs = {}, quizResults = {}, now = Date.now(), freshShare = null } = {},
) {
  const wanted = new Set((ids ?? []).filter((id) => KOKUGO_VOCAB_BY_ID[id]))
  const candidates = KOKUGO_VOCAB_QUESTIONS.filter((question) => (
    wanted.size ? wanted.has(question.itemId) : (!domain || question.domain === domain)
  ))
  if (!candidates.length) return []
  const limit = Math.max(1, Math.min(Number(size) || 20, candidates.length))
  const ranked = mixRankedForStudy(rankQuestionsForStudy(candidates, {
    quizResults,
    quizDomain: KOKUGO_VOCAB_QUIZ_DOMAIN,
    srs,
    itemIdOf: (question) => question.itemId,
    now,
    rng,
  }), { freshShare, stockOf: questionMixStockOf })
  return pickInStudyOrder(ranked, limit)
}
