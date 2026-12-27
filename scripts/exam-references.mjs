// 〔参考：◯◯〕の表（src/data/exam-references/*.js）を、参考にした入試の台帳（docs/audits/*-basis.json ほか）から作る。
//   node scripts/exam-references.mjs          … 件数を出し、今の表と合うかを確かめる
//   node scripts/exam-references.mjs --write  … 表を書き直す
// 学校・都道府県・試験の名前が台帳に残っているものだけに付ける。名前のないものは作り出さず、
// 理由を docs/audits/copyright-survey.json の notCredited に書く（requests/2026-12-26-copyright-and-exam-credit.json）。
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../', import.meta.url)
const ledger = (name) => JSON.parse(readFileSync(new URL(`docs/audits/${name}.json`, ROOT), 'utf8'))

/** 試験の正式な名前を、画面に出す短い名前にする（例：東京都立高等学校… → 東京都、北海道大学 → 北海道大）。 */
export function shortExamName(name) {
  if (/大学入学共通テスト/u.test(name)) return '共通テスト'
  if (/大学入試センター試験/u.test(name)) return 'センター試験'
  const prefecture = /^(東京都|北海道|(?:京都|大阪)府|.{2,3}?県)(?=.*高等学校)/u.exec(name)
  if (prefecture) return prefecture[1]
  const highSchool = /^(.+?高)等学校/u.exec(name)
  if (highSchool) return highSchool[1]
  const university = /^(.+?大)学/u.exec(name)
  if (university) return university[1]
  throw new Error(`短い名前にできない試験：${name}`)
}

const unique = (list) => [...new Set(list)]
const joinNames = (list) => unique(list).join('・')

/** 番号の並びを「10-14,17」の形に畳む。 */
export function foldNumbers(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b)
  const runs = []
  for (const number of sorted) {
    const last = runs.at(-1)
    if (last && last[1] === number - 1) last[1] = number
    else runs.push([number, number])
  }
  return runs.map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`)).join(',')
}

async function subjectReferences() {
  const subjects = await import('../src/data/subjects/index.js')
  const junior = ledger('junior-exam-basis')
  const creation = Object.values(ledger('junior-science-creation-items').exams)
  const gap = Object.values(ledger('junior-science-heldout-score').exams)
  // 小問の話題の語が問題に出ていれば、その入試だけ。出ていなければ、同じ単元の小問があった入試。
  const byTopic = (exams, unitId, question) => {
    const text = JSON.stringify(question)
    const inUnit = exams.flatMap((exam) => exam.items.filter((item) => item.units.includes(unitId)).map((item) => ({ pref: exam.pref, keys: item.keys ?? [] })))
    const matched = inUnit.filter((item) => item.keys.some((key) => key.length > 1 && text.includes(key)))
    const counts = new Map()
    for (const { pref } of matched.length > 0 ? matched : inUnit) counts.set(pref, (counts.get(pref) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja')).map(([pref]) => pref)
  }
  const result = new Map()
  const uncredited = []
  for (const unit of subjects.ALL_SUBJECT_UNITS) {
    const exam = subjects.examSourceQuestions(unit.id)
    const written = subjects.writtenSourceQuestions(unit.id)
    const material = subjects.materialSourceQuestions(unit.id)
    const science = subjects.scienceAddedQuestions(unit.id)
    const high = subjects.highAddedQuestions(unit.id)
    const gapCount = subjects.scienceGapQuestions(unit.id).length
    const highUnit = high.length > 0
    let at = unit.questions.length - exam.length - written.length - material.length - science.length - high.length
    for (const question of exam) {
      const id = unit.questions[at].id
      const basis = junior.questions[id]
      if (!basis) throw new Error(`${id}: 台帳にもとの入試がない（${question.text.slice(0, 30)}）`)
      result.set(id, junior.exams[basis.exam].pref)
      at += 1
    }
    for (const list of [written, material]) {
      for (let index = 0; index < list.length; index += 1, at += 1) {
        const { id } = unit.questions[at]
        if (list === material && highUnit) result.set(id, '共通テスト')
        else uncredited.push(id)
      }
    }
    science.forEach((question, index) => {
      const { id } = unit.questions[at]
      const names = byTopic(index >= science.length - gapCount ? gap : creation, unit.id, question)
      if (names.length > 0) result.set(id, joinNames(names))
      else uncredited.push(id)
      at += 1
    })
    for (let index = 0; index < high.length; index += 1, at += 1) result.set(unit.questions[at].id, '共通テスト')
    if (at !== unit.questions.length) throw new Error(`${unit.id}: 問題の並びが合わない`)
  }
  return { result, uncredited }
}

function basisReferences(name) {
  const { exams, problems } = ledger(name)
  return new Map(Object.entries(problems).map(([id, entry]) => {
    const also = (Array.isArray(entry.also) ? entry.also : entry.also ? [entry.also] : []).map((item) => item.exam ?? item)
    return [id, joinNames([entry.exam, ...also].filter((key) => exams[key]).map((key) => shortExamName(exams[key].name)))]
  }))
}

function kokugoReferences() {
  const { exams, added } = ledger('kokugo-vocab-exam-basis')
  return new Map(Object.values(added).flatMap((words) => Object.entries(words)).filter(([, entry]) => entry.basis === 'exam')
    .map(([id, entry]) => [id, joinNames(entry.exams.map((key) => shortExamName(exams[key].name)))]))
}

function conversationReferences() {
  const { added, scenes } = ledger('conversation-exam-scenes')
  // 入試を見て足した場面だけ。前からあった場面は、あとで照らし合わせただけなので参考にしたとは言えない。
  const result = new Map()
  for (const id of added) {
    const names = scenes.filter((scene) => scene.cover !== 'none' && scene.scenes.includes(id)).map((scene) => scene.exam.split(/[\s（]/u)[0]).filter((name) => /[都道府県大]$/u.test(name))
    if (names.length > 0) result.set(id, joinNames(names))
  }
  return result
}

const writingReferences = () => new Map(ledger('writing-theme-exam-basis').items.map((item) => [item.id, shortExamName(item.exam)]))

function writingOrderReferences() {
  const { formats } = ledger('writing-grammar-reorder-basis')
  return new Map(['guide', 'free'].map((mode) => [mode, joinNames(formats.filter((format) => [mode, 'both'].includes(format.mode)).map((format) => shortExamName(format.exam)))]))
}

/** 文法の問題がならった大問の鍵 → 入試の名前（問題は examRef に鍵を持つ）。 */
function grammarReferences() {
  const { exams, problems } = ledger('grammar-exam-basis')
  const used = new Set(Object.values(problems).map((entry) => entry.exam))
  return new Map(Object.entries(exams).filter(([key]) => used.has(key)).map(([key, exam]) => [key, shortExamName(exam.name)]))
}

/** 名前 → 「まとまり:番号」の並び。ID は「まとまり + 区切り + 番号」。 */
function foldIds(map, pattern) {
  const groups = new Map()
  for (const [id, name] of map) {
    const [, group, number] = pattern.exec(id) ?? []
    if (!group) throw new Error(`${id}: ID の形がちがう`)
    if (!groups.has(name)) groups.set(name, new Map())
    if (!groups.get(name).has(group)) groups.get(name).set(group, [])
    groups.get(name).get(group).push(Number(number))
  }
  return Object.fromEntries([...groups].sort((a, b) => a[0].localeCompare(b[0], 'ja')).map(([name, byGroup]) => [name, [...byGroup].map(([group, numbers]) => `${group}:${foldNumbers(numbers)}`).join(' ')]))
}
const groupIds = (map) => {
  const groups = {}
  for (const [id, name] of map) (groups[name] ??= []).push(id)
  return Object.fromEntries(Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0], 'ja')).map(([name, ids]) => [name, ids.join(' ')]))
}

const HEAD = '// scripts/exam-references.mjs が、参考にした入試の台帳から作る（手で直さない。台帳を変えたら --write）。\n'
const table = (value) => `Object.freeze(${JSON.stringify(value, null, 2)})`

export async function buildExamReferences() {
  const { result: subjects, uncredited } = await subjectReferences()
  const maps = {
    subjects,
    mathCalc: basisReferences('math-calc-basis'),
    mathExam: basisReferences('math-exam-basis'),
    kokugo: kokugoReferences(),
    conversation: conversationReferences(),
    writing: writingReferences(),
    writingOrder: writingOrderReferences(),
    grammar: grammarReferences(),
    comprehension: basisReferences('comprehension-exam-basis'),
  }
  const files = {
    'subjects.js': `${HEAD}// 参考にした入試の名前 → 「単元:問題の番号」の並び。\nexport const SUBJECT_REFERENCE_RANGES = ${table(foldIds(subjects, /^(.+)-q(\d+)$/u))}\n`,
    'math.js': `${HEAD}// 参考にした入試の名前 → 「単元:問題の番号」の並び（mc は入試の計算、mx は入試演習）。\nexport const MATH_REFERENCE_RANGES = ${table(foldIds(new Map([...maps.mathCalc, ...maps.mathExam]), /^(.+)-(\d+)$/u))}\n`,
    'kokugo.js': `${HEAD}// 参考にした入試の名前 → 国語の語彙の ID の並び。\nexport const KOKUGO_REFERENCE_IDS = ${table(groupIds(maps.kokugo))}\n`,
    'english.js': `${HEAD}// 会話表現の場面・英作文のテーマ・英作文の並べかえの形・文法の問題がならった大問 → 参考にした入試の名前。\nexport const CONVERSATION_REFERENCES = ${table(Object.fromEntries(maps.conversation))}\nexport const WRITING_THEME_REFERENCES = ${table(Object.fromEntries(maps.writing))}\nexport const WRITING_ORDER_REFERENCES = ${table(Object.fromEntries(maps.writingOrder))}\nexport const GRAMMAR_EXAM_REFERENCES = ${table(Object.fromEntries(maps.grammar))}\n`,
  }
  files['comprehension.js'] = `${HEAD}// 参考にした入試の名前 → 長文の設問（長文 ID:設問の番号）・リスニング（段:番号）の並び。\nexport const COMPREHENSION_REFERENCE_RANGES = ${table(foldIds(maps.comprehension, /^(.+)[#_](\d+)$/u))}\n`
  return { maps, files, uncredited }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { maps, files, uncredited } = await buildExamReferences()
  for (const [name, map] of Object.entries(maps)) console.log(`${name}: ${map.size}件・名前 ${new Set(map.values()).size}通り`)
  console.log(`社会・理科の、入試の名前の記録がない書き足し：${uncredited.length}問`)
  for (const [file, text] of Object.entries(files)) {
    const url = new URL(`src/data/exam-references/${file}`, ROOT)
    if (process.argv.includes('--write')) writeFileSync(url, text)
    else if (readFileSync(url, 'utf8') !== text) {
      console.error(`❌ ${file} が台帳と合わない（node scripts/exam-references.mjs --write）`)
      process.exitCode = 1
    }
  }
}
