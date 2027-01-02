// 全コンテンツの著作権の確かめと、作りを参考にした入試の名前〔参考：◯◯〕（requests/2026-12-26-copyright-and-exam-credit.json）。
//   copyright-survey  … 全教材と素材の、もとにしたもの・写しの有無・判断が記録にそろう。
//   writing-rewritten … 英作文テーマ別21題に入試の原文がない（詳しくは tests/writing-real-exam.test.mjs）。
//   library-notices   … 公開版に入る部品・字体・発音データの権利表示が全部ある。
//   exam-credit-shown … 根拠の台帳に名前がある全件が表に入り、画面がその表を出す。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { PROFILES } from '../scripts/content-profiles.mjs'
import { buildExamReferences, shortExamName } from '../scripts/exam-references.mjs'
import { APACHE_PACKAGES, BUNDLED_PACKAGES, IOS_PACKAGES, licenseText, noticesFile } from '../scripts/third-party-notices.mjs'
import { expandReferenceIds, expandReferenceRanges } from '../src/lib/examReferences.js'
import { SUBJECT_REFERENCE_RANGES } from '../src/data/exam-references/subjects.js'
import { MATH_REFERENCE_RANGES } from '../src/data/exam-references/math.js'
import { KOKUGO_REFERENCE_IDS } from '../src/data/exam-references/kokugo.js'
import { CONVERSATION_REFERENCES, WRITING_ORDER_REFERENCES, WRITING_THEME_REFERENCES } from '../src/data/exam-references/english.js'
import { ALL_SUBJECT_QUESTIONS } from '../src/data/subjects/index.js'
import { MATH_CALC_PROBLEMS } from '../src/data/math-calc.js'
import { GENDAI_PASSAGES, GENDAI_TRACKS } from '../src/data/gendai/index.js'
import { conversationEpisode } from '../src/data/conversation/index.js'
import { WRITING_EXERCISES, WRITING_THEME_EXAMS } from '../src/data/writing.js'

const ROOT = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8')
const ledger = (name) => JSON.parse(read(`docs/audits/${name}.json`))

test('全教材と素材に、もとにしたもの・写しの有無・判断の記録がある', () => {
  const survey = ledger('copyright-survey')
  const ids = (Array.isArray(PROFILES) ? PROFILES.map((profile) => profile.id) : Object.keys(PROFILES)).sort()
  assert.deepEqual(Object.keys(survey.contents).sort(), ids)
  for (const [id, entry] of Object.entries(survey.contents)) for (const key of ['basis', 'copied', 'judgement']) assert.ok(entry[key]?.length > 3, `${id}.${key}`)
  for (const item of survey.materials) {
    assert.ok(item.basis && item.judgement, item.id)
    for (const file of item.files) assert.ok(existsSync(new URL(file, ROOT)), `${item.id}: ${file}`)
  }
  assert.ok(survey.materials.some((item) => item.id === 'legacy-game-images' && /利用者/u.test(item.judgement)))
  assert.ok(survey.limits.length > 0 && survey.notCredited.every((item) => item.what && item.why))
})

test('英作文のテーマ別21題は全部書き下ろしで、台帳にも公表された正答例の文を残していない', () => {
  const { items } = ledger('writing-theme-exam-basis')
  assert.equal(items.length, 21)
  assert.equal(items.reduce((sum, item) => sum + item.publishedModels, 0), 14)
  for (const item of items) {
    assert.equal(item.officialModels, undefined, item.id)
    assert.ok(item.sourcePhraseHashes.length + item.sourceJapaneseHashes.length > 0, `${item.id}: もとの文の指紋がない`)
    assert.equal(WRITING_THEME_EXAMS[item.id].adapted, true, item.id)
  }
})

test('公開版に入る部品・字体・発音データの権利表示が全部ある', () => {
  const notices = read('public/third-party-notices.txt')
  assert.equal(notices, noticesFile(notices), '部品のライセンスの文と合わない（node scripts/third-party-notices.mjs --write）')
  for (const name of BUNDLED_PACKAGES) assert.ok(notices.includes(licenseText(name)), name)
  const covered = new Set([...BUNDLED_PACKAGES, ...APACHE_PACKAGES.map(([name]) => name), ...IOS_PACKAGES, '@fontsource/m-plus-rounded-1c', 'onnxruntime-web', '@fontsource-variable/source-serif-4', 'wordlist-english'])
  const missing = Object.keys(JSON.parse(read('package.json')).dependencies).filter((name) => !covered.has(name))
  assert.deepEqual(missing, [], '権利表示のない部品')
  assert.match(notices, /Carnegie Mellon University/u)
  assert.match(notices, /SIL OPEN FONT LICENSE/iu)
})

test('根拠の台帳に名前がある問題・場面・語は全部、〔参考：◯◯〕の表に入っている', async () => {
  const { maps, files } = await buildExamReferences()
  for (const [file, text] of Object.entries(files)) assert.equal(read(`src/data/exam-references/${file}`), text, `${file} が台帳と合わない（node scripts/exam-references.mjs --write）`)
  const subjects = expandReferenceRanges(SUBJECT_REFERENCE_RANGES, '-q')
  const math = expandReferenceRanges(MATH_REFERENCE_RANGES, '-')
  const kokugo = expandReferenceIds(KOKUGO_REFERENCE_IDS)
  assert.deepEqual([...subjects].sort(), [...maps.subjects].sort())
  assert.deepEqual([...math].sort(), [...maps.mathCalc, ...maps.mathExam].sort())
  assert.deepEqual([...kokugo].sort(), [...maps.kokugo].sort())

  const junior = ledger('junior-exam-basis')
  assert.equal(Object.keys(junior.questions).length, 1998)
  for (const [id, entry] of Object.entries(junior.questions)) assert.equal(subjects.get(id), junior.exams[entry.exam].pref, id)
  const ids = new Set(ALL_SUBJECT_QUESTIONS.map((question) => question.id))
  for (const id of subjects.keys()) assert.ok(ids.has(id), `${id}: 問題がない`)
  for (const problem of MATH_CALC_PROBLEMS) assert.ok(math.get(problem.id), problem.id)
  for (const id of Object.keys(ledger('math-exam-basis').problems)) assert.ok(math.get(id), id)
  for (const words of Object.values(ledger('kokugo-vocab-exam-basis').added)) {
    for (const [id, entry] of Object.entries(words)) assert.equal(kokugo.has(id), entry.basis === 'exam', id)
  }
  for (const id of Object.keys(CONVERSATION_REFERENCES)) assert.ok(conversationEpisode(id), id)
  assert.deepEqual(Object.keys(WRITING_THEME_REFERENCES).sort(), WRITING_EXERCISES.map((item) => item.id).sort())
  assert.deepEqual(Object.keys(WRITING_ORDER_REFERENCES), ['guide', 'free'])
  assert.deepEqual([maps.subjects, maps.mathCalc, maps.mathExam, maps.kokugo, maps.conversation, maps.writing].map((map) => map.size), [4409, 420, 206, 1120, 22, 21])
  const named = GENDAI_PASSAGES.filter((passage) => GENDAI_TRACKS[passage.track].reference)
  // 共通テスト型は 2026-12-27 に3本足して9本（requests/2026-12-27-university-exam-expand.json）
  assert.deepEqual(Object.entries(Object.groupBy(named, (passage) => GENDAI_TRACKS[passage.track].reference)).map(([name, list]) => [name, list.length]), [['茨城県', 4], ['共通テスト', 9]])

  // 名前は都道府県・◯◯大・◯◯高・試験の名前だけ。年度や大問は出さない。
  const names = new Set([...Object.values(maps)].flatMap((map) => [...map.values()]).flatMap((name) => name.split('・')))
  for (const name of names) assert.match(name, /^(?:共通テスト|センター試験|東京都|大阪府|京都府|\p{L}{2,3}県|[\p{L}]+(?:大|高))$/u)
  assert.equal(shortExamName('北海道大学 一般選抜 前期日程 数学（理系）'), '北海道大')
  assert.equal(shortExamName('三重県県立高等学校入学者選抜 学力検査 数学'), '三重県')
})

test('参考にした入試のある教材の画面は、どれも〔参考：◯◯〕の部品で名前を出す', () => {
  assert.match(read('src/components/ExamReference.jsx'), /〔参考：\$\{name\}〕/u)
  const uses = {
    'src/screens/SubjectPractice.jsx': '<ExamReference name={REFERENCES.get(question.id)}',
    'src/screens/MathCalcSolve.jsx': '<ExamReference name={REFERENCES.get(problem.id)}',
    'src/screens/MathExamSolve.jsx': '<ExamReference name={REFERENCES.get(problem.id)}',
    'src/components/KokugoVocabParts.jsx': '<KokugoVocabReference item={item}',
    'src/screens/KokugoVocabQuiz.jsx': '<KokugoVocabReference item={primary}',
    'src/screens/ConversationPlay.jsx': '<ExamReference name={CONVERSATION_REFERENCES[from.episode]}',
    'src/components/WritingExamLayered.jsx': '<ExamReference name={WRITING_THEME_REFERENCES[exerciseId]}',
    'src/screens/WritingExam.jsx': '<ExamReference name={WRITING_ORDER_REFERENCES[mode]}',
    'src/screens/GrammarQuiz.jsx': '<ExamReference name={GRAMMAR_EXAM_REFERENCES[item.examRef]}',
    'src/components/ReadingComprehensionCheck.jsx': '<ExamReference name={REFERENCES.get(',
    'src/screens/ListeningQuiz.jsx': '<ExamReference name={REFERENCES.get(item.id)}',
    'src/screens/KotenGrammarQuiz.jsx': '<ExamReference name=',
    'src/screens/KotenInterpretationQuiz.jsx': '<ExamReference name=',
    'src/screens/GendaiLesson.jsx': '<ExamReference name={GENDAI_TRACKS[passage.track].reference}',
  }
  for (const [file, use] of Object.entries(uses)) assert.ok(read(file).includes(use), file)
})
