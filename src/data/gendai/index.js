// 現代文の読み方（ルールと読解問題）の入口。画面と検査はここから読む。
import { GENDAI_PASSAGES } from './passages.js'
import { GENDAI_KINDS, GENDAI_RULES, GENDAI_RULES_BY_ID, GENDAI_RULE_PHASES } from './rules.js'

export { GENDAI_KINDS, GENDAI_PASSAGES, GENDAI_RULES, GENDAI_RULES_BY_ID, GENDAI_RULE_PHASES }
export { getGendaiRulePhase, gendaiRulesByPhase } from './rules.js'

// 記録（contentQuizResults）の教材名。問題の id は「本文id#ルールid」。
export const GENDAI_QUIZ_DOMAIN = 'gendai'

export const GENDAI_PASSAGES_BY_ID = Object.freeze(Object.fromEntries(GENDAI_PASSAGES.map((passage) => [passage.id, passage])))

export function getGendaiPassage(id) {
  return GENDAI_PASSAGES_BY_ID[id] ?? null
}

export function gendaiQuestionId(passage, lesson) {
  return `${passage.id}#${lesson.rule}`
}

export const GENDAI_QUESTION_IDS = Object.freeze(
  GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => gendaiQuestionId(passage, lesson))),
)

// 段落ごとに、文とその番号（0から）をまとめる。
export function gendaiParagraphs(passage) {
  const paragraphs = []
  passage.sentences.forEach((item, index) => {
    if (item.paragraphStart || paragraphs.length === 0) paragraphs.push([])
    paragraphs[paragraphs.length - 1].push({ item, index })
  })
  return paragraphs
}

// 本文の文字数（句読点をふくむ）。
export function gendaiCharCount(passage) {
  return passage.sentences.reduce((sum, item) => sum + item.text.length, 0)
}

// ルールごとに、そのルールを学ぶ問題（本文と問題の番号）。
export function gendaiLessonsForRule(ruleId) {
  const found = []
  for (const passage of GENDAI_PASSAGES) {
    passage.lessons.forEach((lesson, index) => {
      if (lesson.rule === ruleId) found.push({ passage, lesson, index })
    })
  }
  return found
}

// 文を、傍線部・空欄の印のついた部品の並びに分ける。
// 戻り値は { text } か { text, mark: 'A' } か { text, blank: 'X' } の並び。
export function gendaiSentenceParts(passage, index) {
  const text = passage.sentences[index].text
  const spans = [
    ...(passage.marks ?? []).filter((mark) => mark.sentence === index).map((mark) => ({ ...mark, kind: 'mark' })),
    ...(passage.blanks ?? []).filter((blank) => blank.sentence === index).map((blank) => ({ ...blank, kind: 'blank' })),
  ]
    .map((span) => ({ ...span, start: text.indexOf(span.text) }))
    .filter((span) => span.start >= 0)
    .sort((a, b) => a.start - b.start)
  const parts = []
  let cursor = 0
  for (const span of spans) {
    if (span.start < cursor) continue
    if (span.start > cursor) parts.push({ text: text.slice(cursor, span.start) })
    parts.push(span.kind === 'mark' ? { text: span.text, mark: span.id } : { text: span.text, blank: span.id })
    cursor = span.start + span.text.length
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) })
  return parts
}

// 選択肢を見せる順。正解がいつも同じ位置にならないよう、問題ごとに決まった順に並べかえる。
// 段落の番号のように順に並べるほうが分かりやすい問題（keepChoiceOrder）は、そのままの順で見せる。
export function gendaiChoiceOrder(passage, lesson) {
  const order = lesson.choices.map((_, index) => index)
  if (lesson.keepChoiceOrder) return order
  // 問題の id から決まる数（FNV-1a）で並べる。同じ問題はいつも同じ順になる。
  let seed = 2166136261
  for (const char of gendaiQuestionId(passage, lesson)) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0
    seed = Math.imul(seed ^ (seed >>> 13), 3266489909) >>> 0
    const j = (seed >>> 8) % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export const GENDAI_CHOICE_LABELS = Object.freeze(['ア', 'イ', 'ウ', 'エ'])

// 問題の一覧（進み具合の数え方に使う）。
export const GENDAI_QUESTIONS = Object.freeze(
  GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => Object.freeze({
    id: gendaiQuestionId(passage, lesson),
    passageId: passage.id,
    rule: lesson.rule,
  }))),
)
