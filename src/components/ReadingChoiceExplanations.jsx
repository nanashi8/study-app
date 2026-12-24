import { readingChoiceNoteFor } from '../lib/readingChoiceNotes.js'
import { ChoiceExplanations } from './ChoiceExplanations.jsx'

// 長文の内容理解の答え合わせ。出題した選択肢それぞれの和訳・本文と合う（合わない）理由を並べる。
// 設問の和訳は、答える前から質問の真下に出す（ReadingComprehensionCheck、2026-12-17）ので、ここでくり返さない。
export function ReadingChoiceExplanations({ passageId, questionIndex, question, selectedChoice }) {
  return (
    <div className="mt-2 space-y-2" data-reading-choice-explanations>
      <ChoiceExplanations
        title={`選択肢解説（${question.choices.length}択すべて）`}
        name="reading"
        rows={question.choices.map((choice) => ({
          id: choice,
          heading: <span lang="en" className="text-english">{choice}</span>,
          body: (
            <>
              <p className="text-ink/80" data-reading-choice-translation>和訳：{question.choiceTranslations?.[choice]}</p>
              <p className="mt-0.5">{readingChoiceNoteFor(passageId, questionIndex, choice)}</p>
            </>
          ),
          correct: choice === question.answer,
          chosen: selectedChoice === choice,
        }))}
      />
    </div>
  )
}
