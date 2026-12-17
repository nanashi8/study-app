import { useStore } from '../store/useStore.js'
import { getLevel } from '../data/levels.js'
import { READING_RULES_BY_ID } from '../data/reading-rules.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button, Card, cx } from '../components/ui.jsx'
import { BookOpen, Check, Lightbulb } from '../components/Icons.jsx'
import { ReadingEntryButtons, ReadingGenreWords } from '../components/ReadingEntryParts.jsx'
import {
  READING_KEY_POINT_GROUPS,
  READING_KEY_POINT_ITEMS,
  readingKeyPointLevels,
  readingKeyPointsFor,
} from '../lib/readingKeyPoints.js'

// 読解の要点（requests/2026-12-18-reading-key-points.json。「場面の束から読む」を置きかえた）。
// params.passageId があれば長文1本の要点、なければ一覧（長文・基礎長文・名作の英語 → 級）。
export function ReadingKeyPointsScreen() {
  const params = useStore((state) => state.params)
  return params.passageId ? <ReadingKeyPointPage id={params.passageId} /> : <ReadingKeyPointCatalog />
}

const groupFrom = (value) => (READING_KEY_POINT_GROUPS.some((group) => group.id === value) ? value : READING_KEY_POINT_GROUPS[0].id)

function ReadingKeyPointCatalog() {
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const replaceParams = useStore((state) => state.replaceParams)
  const readingsDone = useStore((state) => state.readingsDone)
  const groupId = groupFrom(params.group)
  const levels = readingKeyPointLevels(groupId)
  const levelId = levels.some((level) => level.id === params.levelId) ? params.levelId : levels[0]?.id ?? null
  const items = READING_KEY_POINT_ITEMS.filter((item) => item.group === groupId && (!levelId || item.level === levelId))

  // 本文や要点のページから戻ったときも、選んだ組と級のまま表示する。
  const select = (next) => replaceParams({ ...params, ...next })

  return (
    <div className="pb-6" data-reading-key-point-catalog>
      <ScreenHeader
        title="読解の要点"
        subtitle={`英語の長文${READING_KEY_POINT_ITEMS.length}本。文章の流れと主張、読み違えやすい文のキーポイント`}
      />

      <div className="space-y-3 px-4 pt-3">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-brand-100 p-1" role="tablist" aria-label="長文の種類を選ぶ">
          {READING_KEY_POINT_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={group.id === groupId}
              onClick={() => select({ group: group.id, levelId: undefined })}
              className={cx(
                'min-h-11 rounded-xl px-1 py-2 text-xs font-extrabold transition-colors',
                group.id === groupId ? 'bg-white text-brand-700 shadow-sm' : 'text-brand-700/65',
              )}
              data-reading-key-point-group={group.id}
            >
              {group.label}
            </button>
          ))}
        </div>

        {levels.length > 0 && (
          <div className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1" role="tablist" aria-label="級を選ぶ">
            {levels.map((level) => (
              <button
                key={level.id}
                type="button"
                role="tab"
                aria-selected={level.id === levelId}
                onClick={() => select({ levelId: level.id })}
                className={cx(
                  'min-h-11 rounded-xl px-1 py-2 text-xs font-extrabold transition-colors',
                  level.id === levelId ? 'bg-white text-brand-700 shadow-sm' : 'text-ink/50',
                )}
                data-reading-key-point-level={level.id}
              >
                {level.label}
              </button>
            ))}
          </div>
        )}

        {items.map((item) => {
          const level = item.level ? getLevel(item.level) : null
          const done = readingsDone.includes(item.id)
          return (
            <Card key={item.id} className="overflow-hidden" data-reading-key-point-item={item.id} data-return-row={item.id}>
              <div className="flex items-start gap-3 p-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl"
                  style={level ? { backgroundColor: `${level.color}22` } : undefined}
                  aria-hidden="true"
                >
                  {item.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-extrabold leading-snug text-ink">{item.title}</h2>
                  <p className="truncate text-[11px] font-extrabold text-brand-600">{item.subtitle}</p>
                  <ReadingGenreWords genre={item.genre} words={item.words} />
                  {done && (
                    <p className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600">
                      <Check size={12} /> 読了
                    </p>
                  )}
                </div>
              </div>
              <ReadingEntryButtons
                title={item.title}
                onKeyPoints={() => navigate('readingKeyPoints', { passageId: item.id })}
                onRead={() => navigate(item.open.screen, item.open.params)}
              />
            </Card>
          )
        })}
      </div>
    </div>
  )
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
