// 入試をもとにした文法・語法の問題の組み立て（requests/2026-12-26-grammar-exam-questions.json）。
//
// 1問は6行。先頭の記号が形式、@ のあとが参考にした入試の大問（refs.js）。
//   c 空所の4択 / u 語法の4択 / f 語の適切な形 / d 対話の空所 / r 書き換え / o 並べかえ / e 誤りの指摘 / s 同じ用法 / w 共通の1語
//   > 選択肢を「 / 」で区切る。正解に * を付ける（並べかえと誤りの指摘では使わない）
//   = 和訳   ~ 狙い（語法は「型:狙い」）   ! 解説   - 選択肢の説明を選択肢の順に「 / 」で区切る
// 並べかえは [ ] が並べる部分（10語以上の文だけ）、+ が使わない語、& が別の正しい並び。
// 誤りの指摘は { } が下線部で、{*誤り=>正しい形} が答え。書き換えは「もとの文 => 空所のある文」（=> がなければ同じ内容の文を選ぶ）。
import { GRAMMAR_EXAM_REFS } from './refs.js'

const TYPES = Object.freeze({
  c: 'choice', u: 'usage', f: 'form', d: 'dialogue', r: 'rewrite', o: 'word-order', e: 'error', s: 'same-usage', w: 'common-word',
})

const PROMPTS = Object.freeze({
  form: '（　）の語をどの形にすると、正しい英文になる？',
  dialogue: '対話の流れに合うのは？',
  rewrite: 'ほぼ同じ意味の文になるのは？',
  sameSentence: '上の文と同じ内容を表しているのは？',
  error: '下線部のうち、誤りがあるのは？',
  'same-usage': '下線の語と同じ使い方の文は？',
  'common-word': '2つの空所に共通して入る語は？',
})

const list = (text) => text.split(' / ').map((part) => part.trim())
const fail = (where, message) => { throw new Error(`入試の文法問題 ${where}: ${message}`) }

function errorParts(text, where) {
  const parts = []
  let choices = []
  let answer = null
  let correction = null
  for (const piece of text.split(/(\{[^}]*\})/)) {
    if (!piece) continue
    if (!piece.startsWith('{')) { parts.push({ text: piece }); continue }
    const body = piece.slice(1, -1)
    if (body.startsWith('*')) {
      const [wrong, right] = body.slice(1).split('=>')
      if (right === undefined || answer) fail(where, '誤りの書き方')
      answer = wrong
      correction = right
      choices.push(wrong)
      parts.push({ text: wrong, choice: wrong })
    } else {
      choices.push(body)
      parts.push({ text: body, choice: body })
    }
  }
  if (!answer) fail(where, '誤りの下線部がない')
  const en = parts.map((part) => (part.choice === answer ? correction : part.text)).join('')
    .replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim()
  return { parts, choices, answer, correction, en }
}

function buildItem(unit, order, lines) {
  const where = `${unit.level}_${unit.key} ${order}`
  const head = lines[0].match(/^([cufdroesw])@(\S+) (.+)$/)
  if (!head) fail(where, `1行目を読めない: ${lines[0]}`)
  const [, code, ref, body] = head
  if (!GRAMMAR_EXAM_REFS[ref]) fail(where, `参考にした入試がない: ${ref}`)
  // 入試の区分は単元の級で決める（5〜3級は高校入試、準2級から上は大学入試）。区分とちがう入試にはならわない。
  const examTrack = ['5', '4', '3'].includes(unit.level) ? 'high' : 'university'
  if (GRAMMAR_EXAM_REFS[ref] !== examTrack) fail(where, `区分とちがう入試にならっている: ${ref}`)
  const row = {}
  for (const line of lines.slice(1)) row[line[0]] = (row[line[0]] ? `${row[line[0]]}\n` : '') + line.slice(2).trim()
  const questionType = TYPES[code]
  const id = `gr_nyushi_${unit.level}_${unit.key}_${String(order).padStart(2, '0')}`
  if (!row['='] || !row['~'] || !row['!']) fail(where, '和訳・狙い・解説のどれかがない')

  let focus = row['~']
  const extra = {}
  if (questionType === 'usage') {
    const at = focus.indexOf(':')
    if (at < 0) fail(where, '語法の型がない')
    extra.usageKind = focus.slice(0, at)
    focus = focus.slice(at + 1)
  }

  let q = body
  let choices = []
  let answer
  let en
  if (questionType === 'word-order') {
    const span = body.match(/\[([^\]]+)\]/)?.[1] ?? null
    en = body.replace(/[[\]]/g, '')
    answer = en
    q = '次の意味になるように、空いた所に入る単語を正しい順に並べなさい。'
    if (row['+']) {
      extra.extraWords = Object.freeze(list(row['+']))
      q = `次の意味になるように、空いた所に入る単語を正しい順に並べなさい。使わない語が${extra.extraWords.length}つあります。`
    }
    if (span) extra.orderSpan = span
    if (row['&']) extra.orderAlternatives = Object.freeze(row['&'].split('\n'))
  } else if (questionType === 'error') {
    const parsed = errorParts(body, where)
    q = parsed.parts.map((part) => part.text).join('')
    choices = parsed.choices
    answer = parsed.answer
    en = parsed.en
    extra.parts = Object.freeze(parsed.parts.map(Object.freeze))
    extra.correction = parsed.correction
  } else {
    if (!row['>']) fail(where, '選択肢がない')
    const raw = list(row['>'])
    const right = raw.filter((choice) => choice.startsWith('*'))
    if (right.length !== 1) fail(where, '正解が1つでない')
    answer = right[0].slice(1)
    choices = raw.map((choice) => choice.replace(/^\*/, ''))
    if (questionType === 'rewrite') {
      const [from, to] = body.split(' => ')
      extra.source = from
      q = to ?? from
      if (!to) extra.sameSentence = true
      en = to ? to.replace('___', answer) : answer
    } else if (questionType === 'dialogue') {
      extra.lines = Object.freeze(list(body))
      q = extra.lines.join('\n')
      en = extra.lines.map((line) => line.replace(/^[A-Z]: /, '')).join(' ').replace('___', answer)
    } else if (questionType === 'common-word') {
      extra.lines = Object.freeze(list(body))
      q = extra.lines.join('\n')
      en = extra.lines.join(' ').replaceAll('___', answer)
    } else if (questionType === 'form') {
      const base = body.match(/ \(([^)]+)\)$/)
      if (!base) fail(where, 'もとの語がない')
      extra.baseWord = base[1]
      q = body.slice(0, base.index)
      en = q.replace('___', answer)
    } else if (questionType === 'same-usage') {
      const target = body.match(/\{([^}]+)\}/)
      if (!target) fail(where, '下線の語がない')
      extra.targetWord = target[1]
      en = body.replace(/[{}]/g, '')
      q = en
      extra.parts = Object.freeze(body.split(/(\{[^}]*\})/).filter(Boolean)
        .map((piece) => Object.freeze(piece.startsWith('{') ? { text: piece.slice(1, -1), underline: true } : { text: piece })))
    } else {
      en = body.replace('___', answer)
    }
  }

  let choiceNotes
  if (questionType !== 'word-order') {
    const notes = list(row['-'] ?? '')
    if (choices.length !== 4 || new Set(choices).size !== 4) fail(where, `選択肢が4つでない（${choices.length}）`)
    if (notes.length !== 4) fail(where, `選択肢の説明が4つでない（${notes.length}）`)
    choiceNotes = Object.freeze(Object.fromEntries(choices.map((choice, index) => [choice, notes[index]])))
  }
  const prompt = extra.sameSentence ? PROMPTS.sameSentence : PROMPTS[questionType]

  return Object.freeze({
    id,
    level: unit.level,
    topic: unit.topic,
    unitId: unit.id,
    focus,
    questionType,
    examTrack,
    examRef: ref,
    q,
    choices: Object.freeze(choices),
    answer,
    explain: row['!'],
    ruleExplanation: row['!'],
    ...(choiceNotes ? { choiceNotes } : {}),
    ...(prompt ? { prompt } : {}),
    ...extra,
    sentence: Object.freeze({ en, ja: row['='] }),
    variationGroup: `nyushi:${id}`,
    formatSource: 'grammar-exam',
  })
}

/** 級のデータ（単元は「# 単元の鍵|単元名」、問題は空行で区切る）を問題の並びにする。before は、単元の中で前に置いた問題の数。 */
export function examQuestions(level, text, before = 0) {
  const items = []
  let unit = null
  let order = 0
  for (const block of text.trim().split(/\n\s*\n/)) {
    const lines = block.trim().split('\n').map((line) => line.trim()).filter(Boolean)
    if (lines[0].startsWith('# ')) {
      const [key, topic] = lines.shift().slice(2).split('|')
      unit = { level, key, topic, id: `gref_${level}_${key}` }
      order = before
    }
    if (!lines.length) continue
    order += 1
    items.push(buildItem(unit, order, lines))
  }
  return Object.freeze(items)
}
