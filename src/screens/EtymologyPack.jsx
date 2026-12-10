import { spellingQuizParams } from '../lib/spellingQuiz.js'
import { useStore } from '../store/useStore.js'
import { getEtymologyPack, getWord } from '../data/vocab.js'
import { etymologyOriginFamilyMeta } from '../data/etymology-origin-families.js'
import { etymologyGlanceNote } from '../lib/etymologyGlance.js'
import {
  etymologyKnowledgeStatus,
  isEtymologyDue,
} from '../lib/etymologyProgress.js'
import { summarizeVocabularySrsItems } from '../lib/vocabScheduler.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { NormalLearningRecordList } from '../components/NormalLearningRecordList.jsx'
import { WordLevelBadge } from '../components/WordLevelBadge.jsx'
import { StatusDistributionBar } from '../components/LearningStatusBars.jsx'
import { Button, Card } from '../components/ui.jsx'
import { ArrowRight, Book, Cards } from '../components/Icons.jsx'
import { LookalikeCardSection } from '../components/LookalikeOrigins.jsx'

// このカード自身の暗記・テストの記録（紐づく単語のほうとは別に持つ）。
const statusLabel = (entry) => {
  if (isEtymologyDue(entry)) return '今日復習'
  const status = etymologyKnowledgeStatus(entry)
  if (status === 'mastered') return '覚えた'
  if (status === 'learning') return '学習中'
  return '未学習'
}

export function EtymologyPackScreen() {
  const packId = useStore((state) => state.params.packId)
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.srs)
  const etymologySrs = useStore((state) => state.etymologySrs)
  const pack = getEtymologyPack(packId)

  if (!pack) {
    return (
      <div>
        <ScreenHeader title="語源カード" />
        <div className="p-8 text-center font-bold text-ink/50">
          語源カードが見つかりませんでした。
        </div>
      </div>
    )
  }

  const words = pack.studyIds.map(getWord).filter(Boolean)
  const wordProgress = summarizeVocabularySrsItems(words, srs)
  const cardEntry = etymologySrs[pack.id]

  // 語根1つだけを覚え直しても身につかないため、このカードからは紐づく単語そのものを、
  // いつもの単語の暗記・テストで学ぶ。1回の数は「1回の問題数」の設定で組む。
  const returnTarget = { screen: 'etymologyPack', params: { packId: pack.id } }
  const studyWords = () => navigate('vocabStudy', {
    source: { type: 'deck', ids: pack.studyIds, preserveOrder: true },
    title: `${pack.rootForm}（${pack.rootMeaning}）に紐づく単語`,
    mode: 'study',
    returnTo: returnTarget,
  })
  const quizWords = (extra = {}) => navigate('vocabQuiz', {
    ...extra,
    source: { type: 'deck', ids: pack.studyIds },
    title: `${pack.rootForm}（${pack.rootMeaning}）に紐づく単語`,
    returnTo: returnTarget,
  })

  return (
    <div className="pb-6">
      <ScreenHeader title="語源カード" />

      <div className="space-y-4 px-4">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-violet-700 to-indigo-700 p-5 text-white">
            <div className="flex items-start gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl" aria-hidden="true">
                {pack.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-white/75">語源カード</p>
                  <span className="rounded-full bg-white/15 px-2 py-1 text-xs font-extrabold">{statusLabel(cardEntry)}</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight">{pack.rootForm}</h1>
                <p className="mt-1 font-display text-lg font-extrabold text-white/90">＝ {pack.rootMeaning}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-emerald-700">意味の出発点</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                  {etymologyOriginFamilyMeta(pack.originFamily).emoji} {etymologyOriginFamilyMeta(pack.originFamily).label}
                </span>
              </div>
              <p className="mt-1 font-display text-base font-extrabold leading-relaxed text-ink">{pack.rootOrigin}</p>
            </div>
            <p className="text-sm font-bold leading-relaxed text-ink/60">
              「{pack.rootForm} ＝ {pack.rootMeaning}」を手がかりに、紐づく英単語を覚えます。
            </p>
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-extrabold leading-relaxed text-amber-800 ring-1 ring-amber-100">
              {pack.caution}
            </p>
          </div>
        </Card>

        <section className="rounded-2xl bg-white p-3 ring-1 ring-slate-200" data-etymology-pack-actions>
          <p className="mb-2 text-center text-xs font-extrabold text-violet-700">
            このカードに紐づく{words.length}語を、いつもの単語の暗記とテストで覚えます
          </p>
          <div className="space-y-2">
            <Button
              full
              onClick={studyWords}
              disabled={!words.length}
              aria-label={`${pack.rootForm}に紐づく単語を暗記`}
              data-etymology-word-study-action
            >
              <Book size={18} /> 紐づく単語を暗記
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                onClick={() => quizWords()}
                disabled={!words.length}
                aria-label={`${pack.rootForm}に紐づく単語の意味をテスト`}
                data-etymology-word-quiz-action
              >
                <Cards size={18} /> 意味テスト
              </Button>
              <Button
                variant="secondary"
                onClick={() => quizWords(spellingQuizParams())}
                disabled={!words.length}
                aria-label={`${pack.rootForm}に紐づく単語のスペルをテスト`}
                data-etymology-word-spelling-action
              >
                <Cards size={18} /> スペルテスト
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200" aria-labelledby="etymology-words-heading">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="etymology-words-heading" className="font-display text-base font-extrabold text-ink">この形を使う語</h2>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">
                単語・意味・語源を一目で確認できます。左右のスワイプで、その場の答えを記録できます。
              </p>
            </div>
            <span className="shrink-0 text-xs font-extrabold text-violet-700">{words.length}語</span>
          </div>
          <StatusDistributionBar kind="learning" counts={wordProgress.learning} compact unit="語" className="mt-3" />
          <NormalLearningRecordList
            className="mt-3"
            entryId={`etymology-pack:${pack.id}`}
            contentId="vocab"
            items={words}
            unit="語"
            titleLanguage="en"
            onOpen={(item) => navigate('wordDetail', { id: item.id })}
            openLabel="この単語の詳細を見る"
            openHint="詳細"
            badgeFor={(item) => <WordLevelBadge word={item} marks={{ 'data-etymology-pack-word-level': item.id }} />}
            noteFor={(item) => etymologyGlanceNote(item, pack)}
            emptyMessage="このカードに紐づく単語はまだありません。"
          />
        </section>

        {/* カードの形とつづりが似ていてもカードに入れていない語が、この語根とつながるか。 */}
        <LookalikeCardSection rootId={pack.rootId} onWord={(id) => navigate('wordDetail', { id })} />

        <button
          type="button"
          onClick={() => navigate('rootDetail', { rootId: pack.rootId })}
          className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-violet-50 px-3 text-xs font-extrabold text-violet-700 ring-1 ring-violet-100 active:bg-violet-100"
        >
          この語根の一覧を見る <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
