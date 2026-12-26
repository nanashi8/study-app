// 現代文の読み方（ルールと読解問題）の検査。tests/gendai-*.test.mjs と npm run check:content から使う。
// 依頼：requests/2026-12-04-gendai-reading.json、requests/2026-12-05-gendai-exam-courses.json（高校入試・大学入試の2コース）
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  GENDAI_COURSES,
  GENDAI_COURSES_BY_ID,
  GENDAI_COURSE_IDS,
  GENDAI_KINDS,
  GENDAI_PASSAGES,
  GENDAI_RULES,
  GENDAI_RULES_BY_ID,
  GENDAI_RULE_PHASES,
  GENDAI_TRACKS,
  gendaiCharCount,
  gendaiChoiceOrder,
  gendaiLessonKey,
  gendaiParagraphs,
  gendaiTotalCharCount,
  materialTexts,
} from '../../src/data/gendai/index.js'
import { GENDAI_STRUCTURE_READINGS } from '../../src/data/gendai/structure-readings.js'

export const SHEET_MAP_PATH = fileURLToPath(new URL('../../docs/audits/gendai-sheet-map.json', import.meta.url))

export function readSheetMap() {
  return JSON.parse(readFileSync(SHEET_MAP_PATH, 'utf8'))
}

// 表の文の指紋と同じ形にそろえる（空白と句読点・かっこ・記号・長音を除く）。
export function normalizeForFingerprint(text) {
  return String(text).replace(/[\s、。，,．・「」『』（）()〔〕【】①-⑳→―ー〜…！？!?：:；;]/gu, '')
}

export function fingerprintsOf(text, window) {
  const normalized = normalizeForFingerprint(text)
  const found = []
  for (let index = 0; index + window <= normalized.length; index += 1) {
    const piece = normalized.slice(index, index + window)
    found.push({ piece, hash: createHash('sha256').update(piece).digest('hex').slice(0, 16) })
  }
  return found
}

// 教材の全文字列（どこの欄かの名前つき）。
export function gendaiTexts() {
  const texts = []
  for (const phase of GENDAI_RULE_PHASES) texts.push([`段階 ${phase.id}`, `${phase.label}${phase.description}`])
  for (const rule of GENDAI_RULES) {
    texts.push([`ルール ${rule.id} title`, rule.title])
    texts.push([`ルール ${rule.id} short`, rule.short])
    rule.steps.forEach((step, index) => texts.push([`ルール ${rule.id} steps[${index}]`, step]))
    texts.push([`ルール ${rule.id} example`, `${rule.example.text}${rule.example.reading}`])
    texts.push([`ルール ${rule.id} caution`, rule.caution])
  }
  for (const [id, readings] of Object.entries(GENDAI_STRUCTURE_READINGS)) {
    readings.blocks.forEach((block, index) => texts.push([`構造 ${id} まとまり${index + 1}`, `${block.how}\n${block.get}`]))
    readings.claim.forEach((step, index) => texts.push([`構造 ${id} たどり方${index + 1}`, step.text]))
  }
  for (const passage of GENDAI_PASSAGES) {
    texts.push([`本文 ${passage.id} title`, passage.title])
    if (passage.lead) texts.push([`本文 ${passage.id} lead`, passage.lead])
    passage.sentences.forEach((sentence, index) => texts.push([`本文 ${passage.id} 第${index + 1}文`, sentence.text]))
    for (const material of passage.materials ?? []) texts.push([`本文 ${passage.id} 資料 ${material.id}`, materialTexts(material).join('')])
    passage.lessons.forEach((lesson) => {
      const where = `問題 ${passage.id}#${gendaiLessonKey(lesson)}`
      texts.push([`${where} question`, lesson.question])
      texts.push([`${where} how`, lesson.how])
      if (lesson.type === 'extract') texts.push([`${where} answerText`, lesson.answerText])
      else lesson.choices.forEach(([text, note], index) => texts.push([`${where} choices[${index}]`, `${text}${note}`]))
    })
  }
  for (const row of readSheetMap().rows) texts.push([`台帳 ${row.cell} summary`, row.summary])
  return texts
}

// 表の文と同じ10文字の並びがある所。
export function copiedFromSheet() {
  const map = readSheetMap()
  const fingerprints = new Set(map.fingerprints)
  const problems = []
  for (const [where, text] of gendaiTexts()) {
    for (const { piece, hash } of fingerprintsOf(text, map.window)) {
      if (fingerprints.has(hash)) problems.push(`${where}：「${piece}」が表の文と同じ並び`)
    }
  }
  return problems
}

export function sheetMapProblems() {
  const map = readSheetMap()
  const problems = []
  const expected = Array.from({ length: 34 }, (_, index) => `C${index + 2}`)
  const cells = map.rows.map((row) => row.cell)
  if (JSON.stringify(cells) !== JSON.stringify(expected)) problems.push(`表の行が C2〜C35 の34行と一致しない：${cells.join(',')}`)
  const used = new Set()
  for (const row of map.rows) {
    if (!row.summary) problems.push(`${row.cell}：要約がない`)
    if (!row.rules?.length) problems.push(`${row.cell}：入れたルールがない（捨てる項目を作らない）`)
    for (const id of row.rules ?? []) {
      if (!GENDAI_RULES_BY_ID[id]) problems.push(`${row.cell}：ルール ${id} がない`)
      used.add(id)
    }
  }
  // 入試の問題の形に合わせて足したルール（origin が exam-format）は表から来ていない。ほかのルールは全部、表のどれかの行から来る。
  for (const rule of GENDAI_RULES) {
    if (rule.origin === 'sheet' && !used.has(rule.id)) problems.push(`ルール ${rule.id}：表のどの行からも来ていない`)
    if (rule.origin === 'exam-format' && used.has(rule.id)) problems.push(`ルール ${rule.id}：入試の形のルールなのに、表の行に入っている`)
    if (!['sheet', 'exam-format'].includes(rule.origin)) problems.push(`ルール ${rule.id}：出どころ ${rule.origin} が正しくない`)
  }
  if (!(map.fingerprints?.length > 0)) problems.push('指紋がない')
  return problems
}

export function ruleProblems() {
  const problems = []
  const phaseIds = new Set(GENDAI_RULE_PHASES.map((phase) => phase.id))
  const ids = new Set()
  for (const rule of GENDAI_RULES) {
    if (ids.has(rule.id)) problems.push(`${rule.id}：id が重なる`)
    ids.add(rule.id)
    if (!phaseIds.has(rule.phase)) problems.push(`${rule.id}：段階 ${rule.phase} がない`)
    if (!rule.kinds.length || rule.kinds.some((kind) => !GENDAI_KINDS[kind])) problems.push(`${rule.id}：文章の種類が正しくない`)
    for (const key of ['title', 'short', 'caution']) if (!rule[key]) problems.push(`${rule.id}：${key} がない`)
    if (rule.steps.length !== 3) problems.push(`${rule.id}：手順が3つでない`)
    for (const step of rule.steps) if (!/(る|す|う|く|ぐ|む|ぶ|ぬ|つ)$/u.test(step)) problems.push(`${rule.id}：手順「${step}」が動作の形で終わらない`)
    if (!rule.example?.text || !rule.example?.reading) problems.push(`${rule.id}：作例がない`)
    if (!rule.courses.length || rule.courses.some((course) => !GENDAI_COURSE_IDS.includes(course))) problems.push(`${rule.id}：コースが正しくない`)
  }
  for (const phase of GENDAI_RULE_PHASES) {
    if (!GENDAI_RULES.some((rule) => rule.phase === phase.id)) problems.push(`段階 ${phase.id} にルールがない`)
  }
  return [...problems, ...objectiveProblems()]
}

// 現代文は本文に書かれたことだけで客観的に読む。読み手の感じ方を、ルールを使う手がかりや答えの根拠にしない
// （requests/2026-12-04-gendai-objective.json。「使う合図」の欄は、読み手が「〜と感じたとき」を手がかりにする
// 書き方が混じっていたので、欄ごとなくした）。
export const GENDAI_SUBJECTIVE_CUE = /感じた(とき|答え)|気になる|(ように|正しく)見える|いそうな|気がする|文の調子|印象(で|から)判断/u

export function objectiveProblems() {
  const problems = []
  for (const rule of GENDAI_RULES) {
    if ('signal' in rule) problems.push(`${rule.id}：使う合図の欄（signal）が残っている`)
    const fields = [['title', rule.title], ['short', rule.short], ...rule.steps.map((step, index) => [`steps[${index}]`, step]), ['example', `${rule.example.text}${rule.example.reading}`]]
    for (const [key, text] of fields) {
      const hit = text.match(GENDAI_SUBJECTIVE_CUE)
      if (hit) problems.push(`${rule.id} ${key}：読み手の感じ方を手がかりにしている「${hit[0]}」`)
    }
  }
  for (const passage of GENDAI_PASSAGES) {
    for (const lesson of passage.lessons) {
      if (lesson.type === 'extract') continue
      const [text, note] = lesson.choices[lesson.answer]
      const hit = `${text}${note}`.match(GENDAI_SUBJECTIVE_CUE)
      if (hit) problems.push(`問題 ${passage.id}#${gendaiLessonKey(lesson)}：正解の選択肢が読み手の感じ方に寄っている「${hit[0]}」`)
    }
  }
  return problems
}

// 問題文・解説で引く「…」のうち、本文や選択肢の言葉でなく、設問の条件・答えの形などを示すもの。
export const GENDAI_QUOTE_NOT_FROM_TEXT = Object.freeze({
  '本文中の語句を用いて': '設問の条件を示す言葉',
  '〜から。': '答えの文末の形',
  '〜こと。': '答えの文末の形',
  '〜から': '答えの文末の形',
  '〜ものだろうか': '引用の訳の文末',
  'すぐ答えが出ると、自分で考え続ける時間がなくなる': '文と文の間に補う考え（選択肢の言い方を短くしたもの）',
  しかし: '接続語そのもの',
  たとえば: '接続語そのもの',
  つまり: '接続語そのもの',
})

// 指示語に当てはめてみた文（「…」となり・「…」と文が通る）は、本文の言葉でなく読み手が作る文なので照らさない。
const quotesIn = (text) => [...String(text).matchAll(/「([^「」]*(?:「[^「」]*」[^「」]*)*)」(?!となり|と文が通|と、文が通)/gu)].map((match) => match[1])
const plain = (text) => String(text).replace(/[「」『』]/gu, '')

// 数を漢数字で書く（抜き出しの設問の「十七字」と答えの字数を照らす）。
export function kanjiNumber(value) {
  const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  if (!Number.isInteger(value) || value <= 0 || value >= 100) return String(value)
  const tens = Math.floor(value / 10)
  const ones = value % 10
  return `${tens === 0 ? '' : tens === 1 ? '十' : `${digits[tens]}十`}${digits[ones]}`
}

export function lessonProblems(passage, lesson) {
  const problems = []
  const where = `${passage.id}#${gendaiLessonKey(lesson)}`
  const rule = GENDAI_RULES_BY_ID[lesson.rule]
  if (!rule) return [`${where}：ルールがない`]
  if (!rule.kinds.includes(passage.kind)) problems.push(`${where}：${GENDAI_KINDS[passage.kind]}の本文で、このルールの文章の種類（${rule.kinds.map((kind) => GENDAI_KINDS[kind]).join('・')}）と合わない`)
  if (!rule.courses.includes(passage.course)) problems.push(`${where}：${GENDAI_COURSES_BY_ID[passage.course]?.label}の本文で、このルールのコース（${rule.courses.join('・')}）と合わない`)
  if (!lesson.sentences.length) problems.push(`${where}：使う文がない`)
  for (const index of lesson.sentences) if (!passage.sentences[index]) problems.push(`${where}：使う文 ${index} がない`)
  if (!lesson.question || !lesson.how) problems.push(`${where}：問題文か解説がない`)
  const body = passage.sentences.map((sentence) => sentence.text).join('')
  const materials = (passage.materials ?? []).map((material) => materialTexts(material).join(''))
  if (lesson.type === 'extract') {
    // 抜き出し：答えは本文にそのままあり、設問の字数と同じ長さで、設問に「〇〇字」と書いてある。
    if (passage.track === 'common') problems.push(`${where}：共通テスト型は選ぶ問題だけにする（抜き出しを置かない）`)
    if (!lesson.answerText || !body.includes(lesson.answerText)) problems.push(`${where}：抜き出しの答え「${lesson.answerText}」が本文にない`)
    if (!Number.isInteger(lesson.length) || lesson.answerText?.length !== lesson.length) problems.push(`${where}：抜き出しの字数 ${lesson.length} が答えの ${lesson.answerText?.length} 字と合わない`)
    else if (!lesson.question.includes(`${kanjiNumber(lesson.length)}字`)) problems.push(`${where}：設問に「${kanjiNumber(lesson.length)}字」と書いていない`)
    if (!lesson.how.includes(`${kanjiNumber(lesson.length)}字`)) problems.push(`${where}：解説に「${kanjiNumber(lesson.length)}字」と書いていない`)
  } else {
    const count = GENDAI_COURSES_BY_ID[passage.course]?.choices ?? 4
    if (lesson.choices.length !== count) problems.push(`${where}：選択肢が${count}つでない（${lesson.choices.length}つ）`)
    for (const [text, note] of lesson.choices) if (!text || !note) problems.push(`${where}：選択肢の本文か説明がない`)
    if (new Set(lesson.choices.map(([text]) => text)).size !== lesson.choices.length) problems.push(`${where}：選択肢が重なる`)
    if (!Number.isInteger(lesson.answer) || !lesson.choices[lesson.answer]) problems.push(`${where}：正解の番号が正しくない`)
  }
  const choiceTexts = lesson.type === 'extract' ? [lesson.answerText] : lesson.choices.map(([text]) => text)
  const pool = [body, ...materials, passage.lead ?? '', ...choiceTexts, lesson.question].map(plain)
  const paragraphs = gendaiParagraphs(passage).length
  const notes = lesson.type === 'extract' ? [] : lesson.choices.map(([, note], index) => [`choices[${index}]の説明`, note])
  for (const [field, text] of [['question', lesson.question], ['how', lesson.how], ...notes]) {
    for (const match of String(text).matchAll(/第(\d+)文/gu)) {
      if (Number(match[1]) > passage.sentences.length) problems.push(`${where} ${field}：第${match[1]}文がない`)
    }
    for (const match of String(text).matchAll(/第(\d+)段落/gu)) {
      if (Number(match[1]) > paragraphs) problems.push(`${where} ${field}：第${match[1]}段落がない`)
    }
    for (const match of String(text).matchAll(/傍線部([A-Z])/gu)) {
      if (!(passage.marks ?? []).some((mark) => mark.id === match[1])) problems.push(`${where} ${field}：傍線部${match[1]}がない`)
    }
    for (const match of String(text).matchAll(/空欄([A-Z])/gu)) {
      if (!(passage.blanks ?? []).some((blank) => blank.id === match[1])) problems.push(`${where} ${field}：空欄${match[1]}がない`)
    }
    // 資料（ノート・話し合い）の空欄は【Ⅰ】のように書く。
    for (const match of String(text).matchAll(/空欄([Ⅰ-Ⅹ])/gu)) {
      if (!materials.some((material) => material.includes(`【${match[1]}】`))) problems.push(`${where} ${field}：資料に空欄${match[1]}がない`)
    }
    for (const match of String(text).matchAll(/【(文章[Ⅰ-Ⅹ]|ノート|話し合い|資料|表\d?|レポート|お知らせ|説明会の日程)】/gu)) {
      const named = [passage.lead ?? '', ...materials, ...passage.sentences.map((sentence) => sentence.section ?? '')].join('')
      if (!named.includes(match[1])) problems.push(`${where} ${field}：【${match[1]}】が本文・資料にない`)
    }
    for (const quote of quotesIn(text)) {
      if (GENDAI_QUOTE_NOT_FROM_TEXT[quote]) continue
      const pieces = plain(quote).split(/…|〜|／/u).map((piece) => piece.replace(/。$/u, '').trim()).filter((piece) => piece.length >= 2)
      for (const piece of pieces) {
        if (!pool.some((source) => source.includes(piece))) problems.push(`${where} ${field}：「${piece}」が本文・選択肢にない`)
      }
    }
  }
  return problems
}

export function passageProblems(passage) {
  const problems = []
  if (!GENDAI_KINDS[passage.kind]) problems.push(`${passage.id}：文章の種類 ${passage.kind} がない`)
  if (!passage.sentences[0]?.paragraphStart) problems.push(`${passage.id}：最初の文が段落の始まりでない`)
  for (const mark of passage.marks ?? []) {
    const sentence = passage.sentences[mark.sentence]
    if (!sentence || !sentence.text.includes(mark.text)) problems.push(`${passage.id}：傍線部${mark.id}「${mark.text}」が第${mark.sentence + 1}文にない`)
    else if (sentence.text.indexOf(mark.text) !== sentence.text.lastIndexOf(mark.text)) problems.push(`${passage.id}：傍線部${mark.id}が文の中に2回ある`)
  }
  for (const blank of passage.blanks ?? []) {
    const sentence = passage.sentences[blank.sentence]
    if (!sentence || !sentence.text.includes(blank.text)) problems.push(`${passage.id}：空欄${blank.id}「${blank.text}」が第${blank.sentence + 1}文にない`)
  }
  const track = GENDAI_TRACKS[passage.track]
  if (!track) return [...problems, `${passage.id}：入試の型 ${passage.track} がない`]
  if (track.course !== passage.course) problems.push(`${passage.id}：入試の型 ${passage.track} とコース ${passage.course} が合わない`)
  if (passage.track === 'basic' ? passage.lessons.length !== 3 : passage.lessons.length < track.minLessons) problems.push(`${passage.id}：問題が${passage.lessons.length}つ（${track.label}は${passage.track === 'basic' ? '3つ' : `${track.minLessons}つ以上`}）`)
  // 字数：本文の字数（実用的な文章は、表やノートなどの資料もふくめた字数）。
  const chars = passage.kind === 'practical' ? gendaiTotalCharCount(passage) : gendaiCharCount(passage)
  if (chars < track.minChars) problems.push(`${passage.id}：${chars}字（${track.label}は${track.minChars}字以上）`)
  const keys = passage.lessons.map((lesson) => gendaiLessonKey(lesson))
  if (new Set(keys).size !== keys.length) problems.push(`${passage.id}：問題の名前が重なる`)
  for (const material of passage.materials ?? []) {
    if (!['note', 'discussion', 'table'].includes(material.kind)) problems.push(`${passage.id}：資料 ${material.id} の種類 ${material.kind} が正しくない`)
    if (material.kind === 'table') {
      for (const row of material.rows) if (row.length !== material.header.length) problems.push(`${passage.id}：表 ${material.id} の行「${row[0]}」の欄の数が見出しと合わない`)
    }
  }
  for (const lesson of passage.lessons) problems.push(...lessonProblems(passage, lesson))
  return problems
}

export function contentProblems() {
  const problems = []
  for (const passage of GENDAI_PASSAGES) problems.push(...passageProblems(passage))
  // どのルールも、使うコースごとに、そのコースの本文の問題で学べる。
  for (const rule of GENDAI_RULES) {
    for (const course of rule.courses) {
      const practiced = GENDAI_PASSAGES.some((passage) => passage.course === course && passage.lessons.some((lesson) => lesson.rule === rule.id))
      if (!practiced) problems.push(`ルール ${rule.id}：${GENDAI_COURSES_BY_ID[course].label}の問題がない`)
    }
  }
  for (const course of GENDAI_COURSES) {
    for (const trackId of course.tracks) {
      if (!GENDAI_PASSAGES.some((passage) => passage.track === trackId)) problems.push(`${course.label}：${GENDAI_TRACKS[trackId].label}の本文がない`)
    }
  }
  for (const kind of Object.keys(GENDAI_KINDS)) {
    if (!GENDAI_PASSAGES.some((passage) => passage.kind === kind)) problems.push(`文章の種類 ${GENDAI_KINDS[kind]} の本文がない`)
  }
  for (const subkind of ['文化論', '文明論', '古典']) {
    if (!GENDAI_PASSAGES.some((passage) => passage.subkind.includes(subkind))) problems.push(`${subkind}の本文がない`)
  }
  // 見せる順で、正解がどこか1つの位置にかたよらない（コースごとに、選択肢の数で数える）。
  for (const course of GENDAI_COURSES) {
    const positions = Array.from({ length: course.choices }, () => 0)
    for (const passage of GENDAI_PASSAGES.filter((item) => item.course === course.id)) {
      for (const lesson of passage.lessons) {
        if (lesson.type === 'extract') continue
        positions[gendaiChoiceOrder(passage, lesson).indexOf(lesson.answer)] += 1
      }
    }
    const total = positions.reduce((sum, count) => sum + count, 0)
    if (Math.max(...positions) > total / 2) problems.push(`${course.label}：正解の位置がかたよる：${positions.join('/')}`)
  }
  return problems
}

// 引用してよい古典（著作権の切れた作品）。本文で 『』 に入れて名前を出せるのはこれだけ。
export const GENDAI_PUBLIC_DOMAIN_WORKS = Object.freeze({
  徒然草: '兼好法師、鎌倉時代末（14世紀）',
  方丈記: '鴨長明、鎌倉時代の初め（1212年）',
})

export function quotationProblems() {
  const problems = []
  for (const passage of GENDAI_PASSAGES) {
    for (const sentence of passage.sentences) {
      for (const match of sentence.text.matchAll(/『([^』]+)』/gu)) {
        if (!GENDAI_PUBLIC_DOMAIN_WORKS[match[1]]) problems.push(`${passage.id}：『${match[1]}』は引用してよい古典の一覧にない`)
      }
    }
  }
  return problems
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const problems = [...sheetMapProblems(), ...ruleProblems(), ...contentProblems(), ...quotationProblems(), ...copiedFromSheet()]
  for (const problem of problems) console.log(`❌ ${problem}`)
  const byTrack = Object.values(GENDAI_TRACKS).map((track) => `${track.label}${GENDAI_PASSAGES.filter((passage) => passage.track === track.id).length}本`).join('・')
  console.log(problems.length ? `現代文の検査：${problems.length}件` : `✅ 現代文：ルール${GENDAI_RULES.length}・本文${GENDAI_PASSAGES.length}本（${byTrack}）・問題${GENDAI_PASSAGES.reduce((sum, passage) => sum + passage.lessons.length, 0)}問・表の${readSheetMap().rows.length}行`)
  process.exitCode = problems.length ? 1 : 0
}
