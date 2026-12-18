import { useStore } from '../store/useStore.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button, Card } from '../components/ui.jsx'
import { BookOpen, Lightbulb } from '../components/Icons.jsx'
import { readingKeyPointsFor } from '../lib/readingKeyPoints.js'

// 読解の要点（requests/2026-12-18-reading-key-points.json。「場面の束から読む」を置きかえた）。
// 長文1本（params.passageId）の要点のページだけを出す。長文の一覧は「長文を読む」・基礎長文・名作の一覧と重なるので持たず、
// 各一覧のカードの［要点の確認］から開く（requests/2026-12-18-reading-key-points-merge.json）。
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
  const read = () => navigate(item.open.screen, item.open.params)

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

        <Button full size="lg" onClick={read} data-reading-key-point-read aria-label={`${item.title}の本文を読む`}>
          {'この長文を読む'}
        </Button>
      </div>
    </div>
  )
}
