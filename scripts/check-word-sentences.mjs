// 10語を含む文章（src/data/word-sentences/）を全件確かめる（2026-12-14 の5語の英文を、
// 2026-12-15 依頼 2026-12-15-ten-word-passages で10語・1〜3文・45語以内・入試の題材の文章に、
// 準2級〜1級は 2026-12-22 依頼 2026-12-22-recall-passages-all で前後を手がかりに思い出す100〜140語の文章に置き換えた）。
//   node scripts/check-word-sentences.mjs              … 形と網羅（全見出し語がどれかの10語に入るか）
//   node scripts/check-word-sentences.mjs --level 5    … その級だけ（書いている途中の確認。網羅はその級の語で見る）
//   node scripts/check-word-sentences.mjs --reviewed   … 加えて、全文章を読んだ記録が今の文章と合うか
//   node scripts/check-word-sentences.mjs --stamp 5    … その級の文章を読んだ記録を押す（読んだあとにだけ使う）
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_WORDS } from '../src/data/vocab.js'
import { WORD_FORM_GROUPS } from '../src/data/word-forms.js'
import { allInflectedForms } from '../src/lib/wordInflections.js'
import { WORD_SENTENCES, isLongPassage, sentenceParts } from '../src/lib/wordSentences.js'

const REVIEW_PATH = new URL('../docs/audits/word-sentences-reviewed.json', import.meta.url)
// 準2級〜1級の文章の、10語それぞれの手がかり [語の形, 本文の中の手がかり, 手がかりの説明]。画面には出さず、
// 「どの語も前後から意味を推測できる」ことを確かめるためだけに使う（2026-12-22 依頼 recall-buttons）。
const CLUES = JSON.parse(readFileSync(new URL('../docs/audits/word-sentence-clues.json', import.meta.url), 'utf8'))
const cluesOf = (sentence) => (CLUES[sentence.id] ?? []).map(([form, clue, why]) => ({ form, clue, why }))

const WORDS_BY_ID = new Map(ALL_WORDS.map((word) => [word.id, word]))

// 1つの文章の決まり（2026-12-15 利用者の確認：1〜3文・合計45語以内。5〜3級）。
export const PASSAGE_WORDS = 10
export const MAX_PASSAGE_WORDS = 45
export const MAX_PASSAGE_SENTENCES = 3
// 前後を手がかりに思い出す文章（2026-12-22 依頼 recall-passages-all、準2級〜1級）：100〜140語、10語それぞれに別の手がかり。
export const RECALL_WORDS = Object.freeze([100, 140])
// 同じ文章に入れない結びつき：類義語の欄・共通の類義語・同じ日本語の意味・同じ語の派生形（1つの手がかりで2語が決まらないように）。
const lowerSynonyms = new Map(ALL_WORDS.map((word) => [word.id, new Set((word.synonyms ?? []).map((synonym) => synonym.w.toLowerCase()))]))
const meaningParts = new Map(ALL_WORDS.map((word) => [word.id, new Set(word.meaning.replace(/[（(].*?[)）]/g, '').split(/[・、]/).map((part) => part.trim()).filter(Boolean))]))
const formGroups = new Map()
WORD_FORM_GROUPS.forEach((group, index) => group.forEach((id) => formGroups.set(id, [...(formGroups.get(id) ?? []), index])))
const overlaps = (a, b) => [...a].some((item) => b.has(item))
export function similarity(a, b) {
  if (lowerSynonyms.get(a).has(WORDS_BY_ID.get(b).word.toLowerCase()) || lowerSynonyms.get(b).has(WORDS_BY_ID.get(a).word.toLowerCase())) return '類義語'
  if ((formGroups.get(a) ?? []).some((index) => (formGroups.get(b) ?? []).includes(index))) return '派生形'
  if (overlaps(meaningParts.get(a), meaningParts.get(b))) return '同じ意味'
  if (overlaps(lowerSynonyms.get(a), lowerSynonyms.get(b))) return '共通の類義語'
  return null
}
// まわりの語に、その級以上の見出し語を置かない（同じつづりの語がいくつもあるときは、いちばん易しい級で見る）。
const LEVEL_RANK = Object.freeze({ 5: 0, 4: 1, 3: 2, pre2: 3, 2: 4, pre1: 5, 1: 6 })
const easiestRank = new Map()
for (const word of ALL_WORDS) {
  for (const form of [word.word, ...allInflectedForms(word.id, word.word)]) {
    const key = form.toLowerCase()
    easiestRank.set(key, Math.min(easiestRank.get(key) ?? Infinity, LEVEL_RANK[word.level]))
  }
}
export function hardSurroundingWords(sentence) {
  const targets = new Set(sentence.targets.flatMap((target) => target.form.toLowerCase().split(/[ -]/)))
  const words = new Set((sentence.en.replace(/n['’]t\b/g, '').match(/[A-Za-z]+/g) ?? []).map((word) => word.toLowerCase()))
  return [...words].filter((word) => !targets.has(word) && easiestRank.get(word) >= LEVEL_RANK[sentence.level])
}
// 題材：5〜3級は高校入試、準2級〜1級は大学入試の長文の題材（利用者の確認）。表にない題材は止める。
export const HIGH_SCHOOL_EXAM_LEVELS = Object.freeze(['5', '4', '3'])
export const HIGH_SCHOOL_EXAM_TOPICS = Object.freeze(['学校生活', '家族', '友情', '地域の暮らし', '旅行・異文化', '環境', '健康・スポーツ', '食', '職業・将来', '自然・生き物', '科学・技術', '伝統・文化', 'ボランティア', '買い物・お金', '季節・天気', '趣味・芸術', '歴史', '言葉・コミュニケーション'])
export const UNIVERSITY_EXAM_TOPICS = Object.freeze(['環境', '科学', '医療・健康', '心理', '教育', '社会・経済', '政治・法', '技術・情報', '文化・言語', '歴史', '生物・生態系', '宇宙・地球', '芸術', '労働・仕事', '都市・暮らし', '食と農業', '倫理', '国際関係', 'メディア', 'スポーツ'])
export const examTopicsFor = (level) => (HIGH_SCHOOL_EXAM_LEVELS.includes(String(level)) ? HIGH_SCHOOL_EXAM_TOPICS : UNIVERSITY_EXAM_TOPICS)
export const countEnglishWords = (en) => (en.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) ?? []).length
// 文の数（. ? ! のあとに大文字で始まる語が来るか、文章の終わり）。Mr. などの略語の点は数えない。
export const countSentences = (en) => (en.replace(/\b(Mr|Mrs|Ms|Dr|St|Mt)\./g, '$1').match(/[.?!]["”’]?(?=\s+["“‘(]?[A-Z0-9]|$)/g) ?? []).length

// 英文の中の形が、見出し語そのものか、その変化形（word-inflections.js）か。大文字小文字は問わない。
function formMatches(word, form) {
  const lower = form.toLowerCase()
  if (word.word.toLowerCase() === lower) return true
  for (const inflected of allInflectedForms(word.id, word.word)) {
    if (inflected.toLowerCase() === lower) return true
  }
  return false
}

// 読んだ記録：題材・文章・和訳・10語（形・id・文中の意味）の指紋。文章を変えたら記録と合わなくなる。
// READ_PASS は読んだ回の印。2026-12-15 依頼 ten-word-passages で10語の文章に置き換え、「入試に出そうな題材の、
// 筋の通った文章か」を読む回にしたので、前の5語の英文の記録は使えない（全文章を読んで押す）。
// 2026-12-17 依頼 ten-word-passage-audit で全897本を読み直し、2つの話の寄せ集め・語を並べただけで筋のない文章・
// 語の使い方のずれを452本書き直した。「1つの場面として訳が分かるか・語がその場面で正しく使われているか」を
// 読む回にしたので、前の回の記録は使えない。
export const READ_PASS = 'ten-word-passage-audit-2026-12-17'
export const fingerprint = (sentence) => createHash('sha256')
  .update(JSON.stringify([READ_PASS, sentence.topic, sentence.en, sentence.ja, sentence.targets.map((t, index) => { const { clue, why } = cluesOf(sentence)[index] ?? {}; return clue ? [t.form, t.wordId, t.gloss, clue, why] : [t.form, t.wordId, t.gloss] })]))
  .digest('hex').slice(0, 16)
const readReviewed = () => (existsSync(REVIEW_PATH) ? JSON.parse(readFileSync(REVIEW_PATH, 'utf8')) : {})

// 全件の確かめ。level を渡すとその級の英文と語だけ。problems（形・級・長さなど）・missing（どの英文にも入らない語）・
// unreviewed（読んだ記録と指紋が合わない英文）を返す。
export function auditWordSentences({ level = null } = {}) {
const problems = []
const sentences = WORD_SENTENCES.filter((sentence) => !level || sentence.level === level)
if (!level) {
  const ids = new Set(sentences.filter(isLongPassage).map((sentence) => sentence.id))
  for (const id of Object.keys(CLUES)) if (!ids.has(id)) problems.push(`手がかりの表の ${id} に当たる文章がない`)
}
const seenEn = new Map()
for (const sentence of sentences) {
  const where = `${sentence.id}「${sentence.en}」`
  if (sentence.targets.length !== PASSAGE_WORDS) problems.push(`${where}：学ぶ語が10でない（${sentence.targets.length}）`)
  if (!examTopicsFor(sentence.level).includes(sentence.topic)) problems.push(`${where}：題材「${sentence.topic}」が${HIGH_SCHOOL_EXAM_LEVELS.includes(sentence.level) ? '高校' : '大学'}入試の題材の表にない`)
  if (!/[.?!]["”’]?$/.test(sentence.en)) problems.push(`${where}：英文が . ? ! で終わらない`)
  if (!/[。？！」]$/.test(sentence.ja)) problems.push(`${where}：和訳が 。？！ で終わらない`)
  const words = countEnglishWords(sentence.en)
  const recall = isLongPassage(sentence)
  const clues = cluesOf(sentence)
  if (recall) {
    if (clues.map(({ form }) => form).join('|') !== sentence.targets.map(({ form }) => form).join('|')) problems.push(`${where}：手がかりの表（docs/audits/word-sentence-clues.json）が10語とそろわない`)
    if (words < RECALL_WORDS[0] || words > RECALL_WORDS[1]) problems.push(`${where}：${words}語（${RECALL_WORDS.join('〜')}語）`)
    if (new Set(clues.map(({ clue }) => clue)).size !== sentence.targets.length) problems.push(`${where}：手がかりが重なる`)
    for (const target of clues) {
      if (!sentence.en.includes(target.clue)) problems.push(`${where}：${target.form} の手がかりが本文にない`)
      if (new RegExp(`\\b${target.form}\\b`, 'i').test(target.clue)) problems.push(`${where}：${target.form} の手がかりに答えの語がある`)
      if (!target.why) problems.push(`${where}：${target.form} の手がかりの説明がない`)
    }
    const known = sentence.targets.map((target) => target.wordId).filter((id) => WORDS_BY_ID.has(id))
    known.forEach((a, index) => known.slice(index + 1).forEach((b) => {
      const reason = a !== b && similarity(a, b)
      if (reason) problems.push(`${where}：似た語が同じ文章にある（${a}・${b}：${reason}）`)
    }))
    const hard = hardSurroundingWords(sentence)
    if (hard.length) problems.push(`${where}：まわりにその級以上の語（${hard.join('・')}）`)
  } else if (clues.length) problems.push(`${where}：手がかりを使わない級の文章に手がかりがある`)
  if (!recall && words > MAX_PASSAGE_WORDS) problems.push(`${where}：${words}語（上限 ${MAX_PASSAGE_WORDS}語）`)
  const sentenceCount = countSentences(sentence.en)
  if (sentenceCount < 1 || (!recall && sentenceCount > MAX_PASSAGE_SENTENCES)) problems.push(`${where}：${sentenceCount}文（1〜${MAX_PASSAGE_SENTENCES}文）`)
  if (seenEn.has(sentence.en)) problems.push(`${where}：同じ英文が ${seenEn.get(sentence.en)} にもある`)
  seenEn.set(sentence.en, sentence.id)
  const ids = new Set()
  for (const target of sentence.targets) {
    const word = WORDS_BY_ID.get(target.wordId)
    if (!word) { problems.push(`${where}：見出し語 ${target.wordId} がない`); continue }
    if (ids.has(target.wordId)) problems.push(`${where}：${target.wordId} が2回`)
    ids.add(target.wordId)
    if (String(word.level) !== sentence.level) problems.push(`${where}：${target.wordId} の級は ${word.level}（英文は ${sentence.level}）`)
    if (!formMatches(word, target.form)) problems.push(`${where}：「${target.form}」は ${word.word} の形でない`)
    if (!target.gloss || !/[ぁ-んァ-ヶ一-龠〜0-9]/.test(target.gloss)) problems.push(`${where}：${target.form} の文中の意味がない`)
  }
  try { sentenceParts(sentence) } catch (error) { problems.push(`${where}：${error.message}`) }
}

// 網羅：全見出し語（--level のときはその級の語）がどれかの文章の10語に入る。
const covered = new Set(sentences.flatMap((sentence) => sentence.targets.map((target) => target.wordId)))
const population = ALL_WORDS.filter((word) => !level || String(word.level) === level)
const missing = population.filter((word) => !covered.has(word.id))
const reviewed = readReviewed()
const unreviewed = sentences.filter((sentence) => reviewed[sentence.en] !== fingerprint(sentence))
return { sentences, population, problems, missing, unreviewed }
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
const args = process.argv.slice(2)
const levelArg = args.includes('--level') ? args[args.indexOf('--level') + 1] : null
const stampLevel = args.includes('--stamp') ? args[args.indexOf('--stamp') + 1] : null
const wantReviewed = args.includes('--reviewed')
if (stampLevel) {
  const next = { ...readReviewed() }
  for (const sentence of WORD_SENTENCES.filter((s) => s.level === stampLevel)) next[sentence.en] = fingerprint(sentence)
  // 今ない英文の記録は消す。
  const live = new Set(WORD_SENTENCES.map((s) => s.en))
  for (const key of Object.keys(next)) if (!live.has(key)) delete next[key]
  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(REVIEW_PATH, `${JSON.stringify(sorted, null, 2)}\n`)
  console.log(`${stampLevel} 級の ${WORD_SENTENCES.filter((s) => s.level === stampLevel).length} 本を読んだ記録を押した`)
}

const audit = auditWordSentences({ level: levelArg })
const { sentences, population, problems, missing } = audit
const unreviewed = wantReviewed ? audit.unreviewed : []

console.log(`文章 ${sentences.length} 本・見出し語 ${population.length} 語中 ${population.length - missing.length} 語を10語に入れた`)
if (missing.length) {
  console.log(`入っていない語 ${missing.length}：${missing.map((word) => word.id).join(' ')}`)
}
if (wantReviewed) console.log(`読んだ記録と合わない文章 ${unreviewed.length}`)
for (const problem of problems.slice(0, 200)) console.log(`✗ ${problem}`)
if (problems.length || missing.length || unreviewed.length) {
  console.log(`❌ 問題 ${problems.length}・入っていない語 ${missing.length}${wantReviewed ? `・読んでいない文章 ${unreviewed.length}` : ''}`)
  process.exitCode = 1
} else {
  console.log('✅ 10語を含む文章はすべてそろっている')
}
}
