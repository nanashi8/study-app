import { useStore } from '../store/useStore.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button, Card } from '../components/ui.jsx'
import { BookOpen, Lightbulb } from '../components/Icons.jsx'
import { ReadingRuleCard } from '../components/ReadingRuleCard.jsx'
import { SvocMarkGuide } from '../components/SvocMarkGuide.jsx'
import { readingKeyPointSentences, readingKeyPointsFor } from '../lib/readingKeyPoints.js'
import { readingInstructorNoteFor } from '../data/reading-instructor-notes.js'
import { InstructorCommentary, ParagraphReading, SentenceRoles } from '../components/ReadingInstructorSections.jsx'
import { readingKeyPointGuidesFor } from '../lib/readingKeyPointGuides.js'

// 読解の要点（requests/2026-12-18-reading-key-points.json。「場面の束から読む」を置きかえた）。
// 長文1本（params.passageId）の要点のページだけを出す。長文の一覧は「長文を読む」・基礎長文・名作の一覧と重なるので持たず、
// 各一覧のカードの［要点の確認］から開く（requests/2026-12-18-reading-key-points-merge.json）。
// 主張・流れ・キーポイントのあとに、①準備と同じ読み方の中身（テーマの読み方・この本文で使う読解ルール・④文型の記号の見方）を載せる
// （requests/2026-12-18-reading-key-points-guides.json。準備して読むを要点の確認にしたときに入口から消えていた）。
export function ReadingKeyPointsScreen() {
  const params = useStore((state) => state.params)
  return <ReadingKeyPointPage id={params.passageId} />
}

function ReadingKeyPointPage({ id }) {
  const navigate = useStore((state) => state.navigate)
  const page = readingKeyPointsFor(id)
  if (!page) {
    return (
      <div className="pb-6">
        <ScreenHeader title="読解の要点" />
        <p className="px-4 pt-6 text-sm font-bold text-ink/60">{'この長文の要点は見つかりませんでした。'}</p>
      </div>
    )
  }
  const { item, flow, gist, keypoints } = page
  const guides = readingKeyPointGuidesFor(item.id)
  // 講師の解説・文の役割は本文の文番号で引く（requests/2026-12-18-reading-key-points-guides.json）。
  const note = readingInstructorNoteFor(item.id)
  const sentences = readingKeyPointSentences(item.id)
  const read = () => navigate(item.open.screen, item.open.params)
  const openSvoc = () => navigate(item.open.screen, { ...item.open.params, readingView: 'svoc' })

  return (
    <div className="pb-6" data-reading-key-point-page={item.id}>
      <ScreenHeader title={item.title} subtitle={`読解の要点・${item.genre}・${item.words.toLocaleString('ja-JP')}語`} />

      <div className="space-y-3 px-4 pt-3">
        {gist && (
          <Card className="p-4" data-reading-gist={gist.label}>
            <h2 className="text-xs font-black text-rose-700">{gist.label}</h2>
            <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink">{gist.text}</p>
          </Card>
        )}

        <Card className="p-4" data-reading-key-point-flow={flow.length}>
          <div className="flex items-center gap-1.5 text-emerald-800">
            <BookOpen size={15} />
            <h2 className="text-xs font-extrabold">{'文章の流れ'}</h2>
          </div>
          <ol className="mt-2 space-y-2">
            {flow.map((paragraph, index) => (
              <li key={index} className="border-l-2 border-emerald-200 pl-3" data-reading-key-point-paragraph={index + 1}>
                <p className="text-xs font-extrabold text-emerald-700">
                  <span className="font-black">{`P${index + 1}`}</span> {paragraph.role}
                </p>
                <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{paragraph.summary}</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-4" data-reading-key-point-list={keypoints.length}>
          <div className="flex items-center gap-1.5 text-amber-700">
            <Lightbulb size={15} />
            <h2 className="text-xs font-extrabold">{`キーポイント（${keypoints.length}）`}</h2>
          </div>
          <ol className="mt-2 space-y-3">
            {keypoints.map((point) => (
              <li key={point.number} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5" data-reading-key-point={point.rule}>
                <p className="text-[11px] font-black text-amber-700">
                  {`${point.number}文目・${READING_RULES_BY_ID[point.rule]?.title ?? ''}`}
                </p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-ink" lang="en">{point.en}</p>
                {point.ja && <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55">{point.ja}</p>}
                <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink/80">{point.text}</p>
              </li>
            ))}
          </ol>
        </Card>

        <InstructorCommentary note={note} sentences={sentences} />
        <SentenceRoles note={note} sentences={sentences} genre={item.genre} />
        <ParagraphReading genre={item.genre} />

        {guides?.approach && (
          <Card className="p-4" data-reading-key-point-approach>
            <div className="text-xs font-extrabold text-brand-600">{'このテーマの読み方'}</div>
            <h2 className="mt-1 font-display text-base font-extrabold leading-snug text-ink">{guides.approach.title}</h2>
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink/55">{guides.approach.summary}</p>
            <ol className="mt-3 grid gap-2">
              {guides.approach.steps.map((step, index) => (
                <li key={step} className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">
                    {index + 1}
                  </span>
                  <span className="text-xs font-extrabold leading-relaxed text-ink/70">{step}</span>
                </li>
              ))}
            </ol>
          </Card>
        )}

        {guides && guides.ruleCount > 0 && (
          <Card className="p-4" data-reading-key-point-rules={guides.ruleCount}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-ink/45">{'この本文で使う'}</div>
                <h2 className="mt-0.5 font-display text-lg font-extrabold text-ink">{`読解ルール ${guides.ruleCount}件`}</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('readingRules')}
                className="shrink-0 rounded-full bg-brand-100 px-3 py-1.5 text-xs font-extrabold text-brand-700"
              >
                {'全30件'}
              </button>
            </div>
            <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">{guides.ruleNote}</p>
            <div className="mt-3 space-y-3">
              {guides.ruleGroups.map(({ phase, uses }) => (
                <section key={phase.id} data-reading-key-point-rule-phase={phase.id}>
                  <h3 className="px-1 text-[11px] font-extrabold" style={{ color: phase.color }}>
                    {phase.step}. {phase.label}
                  </h3>
                  <div className="mt-1.5 space-y-2">
                    {uses.map(({ rule, lesson, sentences }) => (
                      <div key={rule.id} data-reading-key-point-rule={rule.id}>
                        {(lesson || sentences.length > 0) && (
                          <div className="mb-1 flex flex-wrap gap-1 px-1">
                            {lesson && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">{'問題で学ぶ'}</span>
                            )}
                            {sentences.length > 0 && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-ink/55">
                                {`第${sentences.join('・')}文`}
                              </span>
                            )}
                          </div>
                        )}
                        <ReadingRuleCard rule={rule} compact />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </Card>
        )}

        {guides?.markGuide && <SvocMarkGuide guide={guides.markGuide} onOpenSvoc={openSvoc} contextId={item.id} />}

        <Button full size="lg" onClick={read} data-reading-key-point-read aria-label={`${item.title}の本文を読む`}>
          {'この長文を読む'}
        </Button>
      </div>
    </div>
  )
}
