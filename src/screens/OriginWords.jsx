// 語の成り立ちの本文の元の語（ラテン語 tempus・接頭辞 in- など）から来た単語の一覧（requests/2026-12-17-etymology-origin-word-lists.json）。
// 形は語根カードの画面（RootDetail.jsx）と同じ：元の語と意味、紐づく単語を暗記／テスト、単語の一覧（品詞・意味・語源）。
// 単語は、本文にその元の語が出る語（人が読んで束ねた台帳 src/data/etymology-origins.js）と、同じ語の語根カードの語。
import { spellingQuizParams } from '../lib/spellingQuiz.js'
import { useStore } from '../store/useStore.js'
import { getEtymologyPack, getWord } from '../data/vocab.js'
import { getOriginBundle, originWordIds } from '../lib/etymologyOrigins.js'
import { etymologyGlanceNote } from '../lib/etymologyGlance.js'
import { summarizeVocabularySrsItems } from '../lib/vocabScheduler.js'
import { nextWordsForRoot } from '../lib/etymologyProgress.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { NormalLearningRecordList } from '../components/NormalLearningRecordListLoader.jsx'
import { WordLevelBadge } from '../components/WordLevelBadge.jsx'
import { StatusDistributionBar } from '../components/LearningStatusBars.jsx'
import { useSessionSize } from '../components/SessionSize.jsx'
import { Button, Card } from '../components/ui.jsx'
import { ArrowRight, Book, Cards } from '../components/Icons.jsx'

export function OriginWordsScreen() {
  const bundleId = useStore((state) => state.params.bundleId)
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.srs)
  const bundle = getOriginBundle(bundleId)
  const card = bundle?.rootId ? getEtymologyPack(`root:${bundle.rootId}`) : null
  const words = bundle ? originWordIds(bundle.id).map(getWord).filter(Boolean) : []
  // 1回に暗記・テストする語の数は、ほかの教材と同じ「1回の問題数」の設定に合わせる。
  const batchSize = useSessionSize(words.length || Infinity)

  if (!bundle) {
    return (
      <div className="pb-6">
        <ScreenHeader title="同じ語源の単語" />
        <div className="space-y-4 px-4 py-8 text-center">
          <p className="font-display text-lg font-extrabold text-ink">この語源は見つかりません</p>
          <p className="text-sm font-bold leading-relaxed text-ink/50">戻って、語の成り立ちから開き直してください。</p>
        </div>
      </div>
    )
  }

  const label = `${bundle.form}${bundle.meaning ? `（${bundle.meaning}）` : ''}`
  const wordProgress = summarizeVocabularySrsItems(words, srs)
  // 何度もまちがえている語 → 復習する語 → まだ学んでいない語 → 覚えた語の順に、次に学ぶ語を選ぶ。
  const nextWords = nextWordsForRoot(words, srs, batchSize)
  const returnTarget = { screen: 'originWords', params: { bundleId } }
  const studyWords = () => navigate('vocabStudy', {
    source: { type: 'deck', ids: nextWords.map((word) => word.id), preserveOrder: true },
    title: `${label}から暗記`,
    mode: 'study',
    size: nextWords.length,
    returnTo: returnTarget,
  })
  const quizWords = (extra = {}) => navigate('vocabQuiz', {
    ...extra,
    source: { type: 'deck', ids: words.map((word) => word.id) },
    title: `${label}のテスト`,
    size: Math.min(batchSize, words.length),
    returnTo: returnTarget,
  })

  return (
    <div className="pb-6">
      <ScreenHeader title="同じ語源の単語" />

      <div className="space-y-4 px-4">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-violet-700 to-indigo-700 p-5 text-white">
            <p className="text-xs font-extrabold text-white/75" data-origin-language>{bundle.language || '語の部品'}</p>
            <h1 className="font-display text-3xl font-extrabold" data-origin-form>{bundle.form}</h1>
            {bundle.meaning && <p className="text-base font-extrabold text-white/90">＝ {bundle.meaning}</p>}
          </div>
          <div className="space-y-3 p-4">
            {words.length === 1 && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-extrabold leading-relaxed text-amber-800 ring-1 ring-amber-100" data-origin-only-word>
                この語源から来た単語は、この語だけです。
              </p>
            )}
            <StatusDistributionBar kind="learning" counts={wordProgress.learning} compact unit="語" />
            <div className="space-y-2">
              <Button full onClick={studyWords} disabled={!nextWords.length} aria-label={`${bundle.form}に紐づく単語を暗記`} data-origin-word-study-action>
                <Book size={18} /> 紐づく単語を暗記
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => quizWords()} disabled={!words.length} aria-label={`${bundle.form}に紐づく単語の意味をテスト`} data-origin-word-quiz-action>
                  <Cards size={18} /> 意味
                </Button>
                <Button variant="secondary" onClick={() => quizWords(spellingQuizParams())} disabled={!words.length} aria-label={`${bundle.form}に紐づく単語のスペルをテスト`} data-origin-word-spelling-action>
                  <Cards size={18} /> スペル
                </Button>
              </div>
            </div>
            <p className="text-center text-xs font-bold text-ink/50">暗記は、まだ覚えていない{nextWords.length}語から始めます。</p>
            {card && (
              <button
                type="button"
                onClick={() => navigate('rootDetail', { rootId: card.rootId })}
                className="flex min-h-12 w-full items-center gap-2 rounded-2xl bg-violet-50 px-3 py-2 text-left ring-1 ring-violet-100 active:bg-violet-100"
                data-origin-root-card={card.rootId}
              >
                <span className="text-xl" aria-hidden="true">{card.emoji}</span>
                <span className="min-w-0 flex-1 text-sm font-extrabold text-violet-800">語源カード {card.rootForm}（{card.rootMeaning}）を開く</span>
                <ArrowRight size={17} className="shrink-0 text-violet-400" />
              </button>
            )}
          </div>
        </Card>

        <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200" aria-labelledby="origin-words-heading">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="origin-words-heading" className="font-display text-base font-extrabold text-ink">同じ語源の単語</h2>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">
                単語・意味・語源を一目で確認できます。左右のスワイプで、その場の答えを記録できます。
              </p>
            </div>
            <span className="shrink-0 text-xs font-extrabold text-violet-700">{words.length}語</span>
          </div>
          <NormalLearningRecordList
            className="mt-3"
            entryId={`origin:${bundleId}`}
            contentId="vocab"
            items={words}
            unit="語"
            titleLanguage="en"
            onOpen={(item) => navigate('wordDetail', { id: item.id })}
            openLabel="この単語の詳細を見る"
            openHint="詳細"
            badgeFor={(item) => <WordLevelBadge word={item} marks={{ 'data-origin-word-level': item.id }} />}
            noteFor={(item) => etymologyGlanceNote(item, card)}
            emptyMessage="この語源に紐づく単語はまだありません。"
          />
        </section>
      </div>
    </div>
  )
}
