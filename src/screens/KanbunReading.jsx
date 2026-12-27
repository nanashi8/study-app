import { todayIndex, useStore } from '../store/useStore.js'
import {
  KANBUN_READING_LEVELS,
  KANBUN_READING_PASSAGES,
  KANBUN_READINGS,
  getKanbunReading,
} from '../data/kanbun-readings.js'
import { Button, Card } from '../components/ui.jsx'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { ChooserTiles, ReviewTodayRow, TodayCard, WordBookTile } from '../components/ContentTop.jsx'
import { summarizeSrsItems } from '../lib/contentProgress.js'
import { contentReviewSummary, reviewTargetItems } from '../lib/contentReview.js'
import { Cards } from '../components/Icons.jsx'

export function KanbunReadingScreen() {
  const navigate = useStore((state) => state.navigate)
  const srs = useStore((state) => state.kanbunReadingSrs)
  const totalStatus = summarizeSrsItems(KANBUN_READINGS, srs)
  const review = contentReviewSummary(KANBUN_READINGS, srs, todayIndex())

  return (
    <div className="pb-8">
      <ScreenHeader title="漢文の読解" subtitle="まとまった本文を読み、語の意味から全体の趣旨まで答える" />

      <main className="space-y-3 px-4">
        <TodayCard data-kanbun-reading-today>
          <ReviewTodayRow
            state={review.state}
            due={review.dueItems.length}
            nextInDays={review.nextInDays}
            unit="問"
            onStart={() => navigate('kanbunReadingQuiz', {
              ids: reviewTargetItems(review).map((item) => item.id),
              title: review.state === 'due' ? '漢文の読解・今日の復習' : '漢文の読解・復習日より前に練習',
            })}
          />
        </TodayCard>
        <ChooserTiles data-kanbun-reading-choosers>
          <WordBookTile domain="kanbunReading" returnTo={{ screen: 'kanbunReading' }} />
        </ChooserTiles>

        <Card className="p-4" data-kanbun-reading-status>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-xl" aria-hidden="true">📜</span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-extrabold text-ink">漢文の読解の全範囲</h2>
              <p className="text-[11px] font-bold text-ink/45">
                本文{KANBUN_READING_PASSAGES.length}編・全{KANBUN_READINGS.length}問
              </p>
            </div>
          </div>
          <LearningStatusBars progress={totalStatus} className="mt-3" compact units={{ learning: '問', quiz: '問' }} />
          <Button full size="sm" className="mt-3" onClick={() => navigate('kanbunReadingQuiz')}>
            <Cards size={16} /> 全範囲から解く
          </Button>
        </Card>

        {KANBUN_READING_LEVELS.map((level) => (
          <section key={level.id}>
            <h2 className="px-1 pt-2 font-display text-base font-extrabold text-ink/80">{level.label}</h2>
            <div className="mt-2 space-y-3">
              {KANBUN_READING_PASSAGES.filter((passage) => passage.level === level.id).map((passage) => (
                <Card key={passage.id} className="p-4" data-kanbun-reading-card={passage.id} data-return-row={passage.id}>
                  <h3 className="font-display text-base font-extrabold text-ink">{passage.title}</h3>
                  <p className="text-[11px] font-bold text-ink/45">{passage.genre}・{passage.source}</p>
                  <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{passage.lead}</p>
                  <LearningStatusBars
                    progress={summarizeSrsItems(passage.questionIds.map(getKanbunReading), srs)}
                    className="mt-3"
                    compact
                    units={{ learning: '問', quiz: '問' }}
                  />
                  <Button
                    full
                    size="sm"
                    className="mt-3"
                    onClick={() => navigate('kanbunReadingQuiz', {
                      ids: passage.questionIds,
                      title: passage.title,
                      size: passage.questionIds.length,
                      preserveOrder: true,
                    })}
                  >
                    <Cards size={16} /> 読んで{passage.questionIds.length}問に答える
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
