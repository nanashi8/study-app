import { useStore } from '../store/useStore.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button, Card } from '../components/ui.jsx'
import { ReadingRuleCard } from '../components/ReadingRuleCard.jsx'
import { SvocMarkGuide } from '../components/SvocMarkGuide.jsx'
import { MarkText } from '../components/MarkFigure.jsx'
import { getReadingKeyPointItem } from '../lib/readingKeyPoints.js'
import { readingKeyPointGuidesFor } from '../lib/readingKeyPointGuides.js'
import { readingInstructorNoteFor } from '../data/reading-instructor-notes.js'
import { ParagraphReading, ReadingStrategyTools, ReadingTypeGuide } from '../components/ReadingInstructorSections.jsx'

// 読解の要点（requests/2026-12-18-reading-key-points.json。「場面の束から読む」を置きかえた）。
// 長文1本（params.passageId）のページだけを出す。長文の一覧は「長文を読む」・基礎長文・名作の一覧と重なるので持たず、
// 各一覧のカードの［要点の確認］から開く（requests/2026-12-18-reading-key-points-merge.json）。
// これから読み始める生徒のための読み方の道具の場所（requests/2026-12-18-reading-key-points-no-spoiler.json）。
// 話の中身（主張・結末・段落の要旨・本文の文・設問の答え）は出さない。トピックセンテンス・言い換え・流れの解説は④文型、
// 主張・結末は⑤和訳の最後、設問の解き方は⑥問題で答えたあとに出す。
export function ReadingKeyPointsScreen() {
  const params = useStore((state) => state.params)
  return <ReadingKeyPointPage id={params.passageId} />
}

function ReadingKeyPointPage({ id }) {
  const navigate = useStore((state) => state.navigate)
  const item = getReadingKeyPointItem(id)
  if (!item) {
    return (
      <div className="pb-6">
        <ScreenHeader title="読解の要点" />
        <p className="px-4 pt-6 text-sm font-bold text-ink/60">{'この長文の要点は見つかりませんでした。'}</p>
      </div>
    )
  }
  const guides = readingKeyPointGuidesFor(item.id)
  const note = readingInstructorNoteFor(item.id)
  const read = () => navigate(item.open.screen, item.open.params)
  const openSvoc = () => navigate(item.open.screen, { ...item.open.params, readingView: 'svoc' })

  return (
    <div className="pb-6" data-reading-key-point-page={item.id}>
      <ScreenHeader title={item.title} subtitle={`読解の要点・${item.genre}・${item.words.toLocaleString('ja-JP')}語`} />

      <div className="space-y-3 px-4 pt-3">
        {note?.lead && (
          <Card className="p-4" data-reading-before-lead>
            <h2 className="text-xs font-extrabold text-indigo-700">{'読む前に決めること'}</h2>
            <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink"><MarkText>{note.lead}</MarkText></p>
            <p className="mt-2 text-xs font-bold leading-relaxed text-ink/55">
              {'トピックセンテンスがどの文か、どう言い換えられ、流れをどう読むかは、本文の④文型の段落ごとの解説で確かめます。'}
            </p>
          </Card>
        )}

        <ReadingTypeGuide genre={item.genre} />
        <ParagraphReading genre={item.genre} />
        <ReadingStrategyTools genre={item.genre} />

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
                    {uses.map(({ rule }) => (
                      <div key={rule.id} data-reading-key-point-rule={rule.id}>
                        <ReadingRuleCard rule={rule} compact withApplication={false} />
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
