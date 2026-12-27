import { PRACTICE_LEVELS, SUBJECTS, bookMeta, getSubjectUnit, subjectQuestions, subjectTerms } from '../data/subjects/index.js'
import { latestSubjectPractice } from './subjectPractice.js'
import { completionContent, srsContent } from './learningContentBuilders.js'
import { addLearningContents } from './learningContentCore.js'

// 一覧の行の見出し・説明（learningContentCatalog.js が使う）。分野は冊（中学地理・中1など）、級の欄は単元名（演習は段階も）。
const presentTerm = (item) => ({
  title: item.term,
  subtitle: item.meaning,
  field: bookMeta(item.subject, item.book)?.label || '',
  level: getSubjectUnit(item.unitId)?.title || '',
})
const presentPractice = (item) => ({
  title: item.text,
  subtitle: item.kind === 'number'
    ? `${item.answer}${item.unit}`
    : item.kind === 'order'
      ? item.items.join(' → ')
      : item.answer,
  field: bookMeta(item.subject, item.book)?.label || '',
  level: [getSubjectUnit(item.unitId)?.title, PRACTICE_LEVELS[item.level]?.label].filter(Boolean).join('・'),
})

// 社会・理科は教科ごとに2教材。重要語句は暗記とテスト（1語句1問）、演習は問題ごとの結果で数える。
// 演習は、いちばん新しい結果が正解の問題を学習を終えた問題、それ以外に解いた問題を解き直し中として数える。
function subjectContents(subject) {
  const meta = SUBJECTS[subject]
  const questions = subjectQuestions(subject)
  const latestOf = (state, question) => latestSubjectPractice(state[meta.practiceLogField], question.id)
  return [
    Object.freeze({
      ...srsContent(meta.termDomain, subject, `${meta.label}の重要語句`, '語句', meta.screens.home, subjectTerms(subject), meta.termSrsField),
      present: presentTerm,
      launchScreen: meta.screens.study,
    }),
    Object.freeze({
      ...completionContent(
        meta.practiceDomain,
        subject,
        `${meta.label}の演習`,
        '問',
        meta.screens.home,
        questions,
        (state) => questions.filter((question) => latestOf(state, question)?.result === 'correct').map((question) => question.id),
        meta.practiceDomain,
        {
          reviewingIds: (state) => questions
            .filter((question) => {
              const latest = latestOf(state, question)
              return latest && latest.result !== 'correct'
            })
            .map((question) => question.id),
        },
      ),
      present: presentPractice,
      launchScreen: meta.screens.practice,
    }),
  ]
}

export const SUBJECT_LEARNING_CONTENTS = Object.freeze(['social', 'science'].flatMap((subject) => subjectContents(subject)))
addLearningContents(SUBJECT_LEARNING_CONTENTS)
