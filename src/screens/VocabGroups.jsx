import { spellingQuizParams, withSpellingStatus } from '../lib/spellingQuiz.js'
import { useStore } from '../store/useStore.js'
import {
  ALL_WORDS,
  VOCAB_FIELD_GROUPS,
  wordsByField,
} from '../data/vocab.js'
import { wordProgress } from '../lib/session.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Refresh } from '../components/Icons.jsx'
import { Chip } from '../components/ui.jsx'
import { LearningEntryCard } from '../components/LearningEntryCard.jsx'
import { summarizeVocabularySrsItems } from '../lib/vocabScheduler.js'

function FieldCard({ field, words, srs, spellingSrs, onStudy, onQuiz, onSpellingQuiz, onCatalog }) {
  const progress = wordProgress(words, srs)
  const status = withSpellingStatus(summarizeVocabularySrsItems(words, srs), words, spellingSrs)
  // 読み上げ名も同じ注記から作り、見えている案内と食い違わせない。
  const note = progress.due > 0
    ? `復習が必要 ${progress.due}語`
    : progress.ready > 0
      ? `次に学ぶ ${progress.ready}語・1回10語`
      : '今日の分は完了・くり返し練習できます'
  return (
    <LearningEntryCard
      data-vocab-field={field.id}
      emoji={field.emoji}
      accentColor={field.color}
      title={field.label}
      chip={<Chip color={field.color}>{progress.total.toLocaleString('ja-JP')}語</Chip>}
      subtitle={field.description}
      status={status}
      units={{ learning: '語', quiz: '問' }}
      note={note}
      noteTone={progress.due > 0 ? 'alert' : 'muted'}
      // 今日の候補を学び終えても暗記は止めない。次の復習日を待たずにくり返せる。
      studyDisabled={!progress.total}
      studyAriaLabel={`${field.label}を暗記。${note}`}
      onStudy={onStudy}
      quizAriaLabel={`${field.label}の単語の意味をテスト`}
      onQuiz={onQuiz}
      spellingQuizAriaLabel={`${field.label}の単語のスペルをテスト`}
      onSpellingQuiz={onSpellingQuiz}
      catalogLabel="一覧を確認"
      catalogAriaLabel={`${field.label}の単語を一覧で確認する`}
      onCatalog={onCatalog}
    />
  )
}

export function VocabGroupsScreen() {
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.srs)
  const spellingSrs = useStore((state) => state.spellingSrs)
  const fields = VOCAB_FIELD_GROUPS.map((field) => ({
    field,
    words: wordsByField(field.id),
  }))

  const start = ({ field, quiz = false, spelling = false }) => navigate(quiz ? 'vocabQuiz' : 'vocabStudy', {
    source: { type: 'field', field: field.id },
    title: `分野：${field.label}`,
    ...(quiz ? {} : { mode: 'study' }),
    ...(quiz && spelling ? spellingQuizParams() : {}),
    returnTo: { screen: 'vocabGroups' },
  })

  return (
    <div className="pb-6" data-vocab-field-catalog>
      <ScreenHeader
        title="単語・10分野"
        subtitle={`${ALL_WORDS.length.toLocaleString('ja-JP')}語を10分野に整理`}
      />

      <div className="space-y-3 px-4">
        {fields.map(({ field, words }) => (
          <FieldCard
            key={field.id}
            field={field}
            words={words}
            srs={srs}
            spellingSrs={spellingSrs}
            onStudy={() => start({ field })}
            onQuiz={() => start({ field, quiz: true })}
            onSpellingQuiz={() => start({ field, quiz: true, spelling: true })}
            onCatalog={() => navigate('vocabDecks', { field: field.id })}
          />
        ))}

        <div className="flex items-start gap-2 rounded-2xl bg-white/70 px-4 py-3 text-xs font-bold leading-relaxed text-ink/50">
          <span className="mt-0.5 text-brand-500"><Refresh size={16} /></span>
          <p>
            分野ごとの「一覧を確認」から、学習とテストの記録をまとめて見直せます。
          </p>
        </div>
      </div>
    </div>
  )
}
