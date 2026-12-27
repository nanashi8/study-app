import { memo, useCallback, useLayoutEffect, useMemo } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import { createPortal } from 'react-dom'
import { useScreenParam, useStore } from '../store/useStore.js'
import {
  PRACTICE_KINDS,
  TERM_WRITE_SUBJECTS,
  PRACTICE_LEVELS,
  PRACTICE_LEVEL_IDS,
  SUBJECTS,
  bookMeta,
  getSubjectQuestion,
  getSubjectUnit,
  materialSets,
} from '../data/subjects/index.js'
import {
  SUBJECT_PRACTICE_RESULTS,
  latestSubjectPractice,
  subjectPracticeCounts,
} from '../lib/subjectPractice.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { SubjectFigure } from '../components/SubjectFigure.jsx'
import { SubjectMaskedText } from '../components/SubjectMaskedText.jsx'
import { SubjectText } from '../components/SubjectText.jsx'
import { maskSegments, pointHeadingMarks } from '../lib/subjectPointMask.js'
import { WordBookButton } from '../components/WordListSheet.jsx'
import { useStudyDock } from '../components/WordBookSlot.jsx'
import { registerSubjectMask } from '../lib/studyDock.js'
import { Button, Card, Chip } from '../components/ui.jsx'
import { ArrowRight, BookOpen, Cards, Target } from '../components/Icons.jsx'

// 単元のページ。めあて → 要点（図つき）→ 重要語句（暗記・語句テスト）→ 演習（基礎・標準・入試）の順に読む。
// 演習の問題は段階ごとに並べ、前回の結果を添える。1問を選んで解くこともできる。

// 資料のまとまりの一覧に出す、資料の型の名前。
const FIGURE_KIND_LABELS = Object.freeze({
  table: '表', bars: 'グラフ', lines: 'グラフ', ratio: 'グラフ', climate: '雨温図', japanMap: '地図', worldMap: '地図',
  azimuthalMap: '地図', worldOverview: '地図', topomap: '地形図', document: '史料', timeline: '年表', periods: '年表',
  chain: '流れ図', tree: 'しくみ図', diagram: '図', decision: '図', relation: '図', set: '資料',
})

// 資料の見出し：図の題。題のない図解は、最初の設問の初めの一文（「次の図は、〜を表している」）。
const materialTitle = (set) => set.figure?.caption ?? set.figure?.title ?? `${(getSubjectQuestion(set.questionIds[0])?.text ?? '資料').split('。')[0]}。`

const readMasked = (value) => value === true
const NO_MARKS = Object.freeze([])

// 要点の隠す箇所の鍵（SubjectMaskedText と同じ作り）。本文は「要点の番号:b」、書き足した文は「要点の番号:文の番号」。
// 見出しは「要点の番号:h」で、その要点で隠れる語句だけを隠す（pointHeadingMarks）。
function pointMaskKeys(unit, termNames) {
  const keys = []
  unit.points.forEach((point, index) => {
    maskSegments(point.heading, { marks: pointHeadingMarks(point, termNames) }).forEach((segment, at) => { if (segment.hidden) keys.push(`${index}:h:${at}`) })
    const texts = [[`${index}:b`, point.body, point.marks], ...point.add.map((line, at) => [`${index}:${at}`, line, []])]
    for (const [prefix, text, marks] of texts) {
      maskSegments(text, { terms: termNames, marks, show: point.show }).forEach((segment, at) => { if (segment.hidden) keys.push(`${prefix}:${at}`) })
    }
  })
  return keys
}

// 要点：見出しと本文（黒塗りで隠せる）、必要なら図。
// 黒塗りの切り替えは画面の params に置き（戻ったときも同じ見え方）、押して見せた箇所はこの部品の中だけに持つ。
// 押したときに描き直すのを要点だけにするため、単元のページから分けた（演習の一覧や図まで描き直すと、押してから見えるまで遅れる）。
const PointFigure = memo(function PointFigure({ figure }) {
  return <SubjectFigure figure={figure} showGuide />
})

function SubjectPoints({ unit, book }) {
  const [masked, setMasked] = useScreenParam('mask', readMasked)
  const [revealed, setRevealed] = useSessionState('revealed', () => new Set())
  const termNames = useMemo(() => unit.terms.map((term) => term.term), [unit])
  const maskKeys = useMemo(() => pointMaskKeys(unit, termNames), [unit, termNames])
  const headingMarks = useMemo(() => unit.points.map((point) => pointHeadingMarks(point, termNames)), [unit, termNames])
  const toggleReveal = useCallback((key) => setRevealed((current) => {
    const next = new Set(current)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  }), [])
  const setMaskMode = (on) => {
    setRevealed(new Set())
    setMasked(on)
  }
  const maskProps = { terms: termNames, masked, revealed, onToggle: toggleReveal }

  // 黒塗りの切り替え・全部見る・全部隠すは、画面下部の枠の「黒塗り」の欄へ描く（2026-12-09、requests/2026-12-09-subject-mask-in-dock.json）。
  // 本文をどこまでスクロールしても、下部の枠から切り替えられる。枠のないサーバー描画（テスト）では、要点の見出しの下にそのまま描く。
  const dock = useStudyDock()
  useLayoutEffect(() => registerSubjectMask(), [])
  const toolButton = 'min-h-9 shrink-0 rounded-full border border-ink/15 bg-white px-2.5 text-[11px] font-extrabold text-ink/70 disabled:opacity-40'
  const controls = (
    <section aria-label="要点の黒塗り" className="px-2 py-1" data-subject-mask-dock>
      {/* 1段目：いまの見え方と案内。 */}
      <p className="mb-1 flex min-h-8 items-center truncate text-[11px] font-bold leading-snug text-ink/55" data-subject-mask-hint>
        {masked ? '黒い所を押すと見えます。もう一度押すと隠れます。' : '要点の重要語句を黒塗りにして確かめます。'}
      </p>
      {/* 2段目：黒塗りの切り替えと、全部見る・全部隠す。 */}
      <div className="flex min-h-11 items-center gap-1.5" data-subject-mask-tools>
        <button
          type="button"
          onClick={() => setMaskMode(!masked)}
          aria-pressed={masked}
          className={masked
            ? 'min-h-9 flex-1 rounded-full bg-ink px-3 text-xs font-extrabold text-white'
            : 'min-h-9 flex-1 rounded-full border border-ink/15 bg-white px-3 text-xs font-extrabold text-ink/75'}
          data-subject-mask-toggle
        >
          {masked ? '黒塗り：オン' : '黒塗りで確かめる'}
        </button>
        <button type="button" disabled={!masked} onClick={() => setRevealed(new Set(maskKeys))} className={toolButton} data-subject-mask-show-all>全部見る</button>
        <button type="button" disabled={!masked} onClick={() => setRevealed(new Set())} className={toolButton} data-subject-mask-hide-all>全部隠す</button>
      </div>
    </section>
  )
  const dockedControls = dock.subjectMaskSlot
    ? createPortal(controls, dock.subjectMaskSlot)
    : (typeof window === 'undefined' ? controls : null)

  return (
    <section className="space-y-3" aria-label="要点" data-subject-unit-points>
      <h2 className="px-1 font-display text-base font-extrabold text-ink/80">要点</h2>
      {dockedControls}
      {unit.points.map((point, index) => (
        <Card key={point.heading} className="p-4" data-subject-point={index + 1}>
          <h3 className="flex items-start gap-2 font-display text-base font-extrabold leading-snug text-ink">
            <span
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-white"
              style={{ backgroundColor: book.color }}
            >
              {index + 1}
            </span>
            <span className="min-w-0 flex-1"><SubjectMaskedText text={point.heading} marks={headingMarks[index]} idPrefix={`${index}:h`} {...maskProps} terms={NO_MARKS} /></span>
          </h3>
          <p className="mt-2 text-sm font-bold leading-relaxed text-ink/75">
            <SubjectMaskedText text={point.body} marks={point.marks} show={point.show} idPrefix={`${index}:b`} {...maskProps} />
          </p>
          {point.add.length > 0 && (
            <ul className="mt-2 space-y-1.5" data-subject-point-add>
              {point.add.map((line, at) => (
                <li key={line} className="flex gap-1.5 text-sm font-bold leading-relaxed text-ink/75">
                  <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: book.color }} />
                  <span className="min-w-0 flex-1"><SubjectMaskedText text={line} marks={NO_MARKS} show={point.show} idPrefix={`${index}:${at}`} {...maskProps} /></span>
                </li>
              ))}
            </ul>
          )}
          {point.figure && (
            <div className="mt-3 rounded-2xl bg-paper p-2">
              <PointFigure figure={point.figure} />
            </div>
          )}
        </Card>
      ))}
    </section>
  )
}

const RESULT_ROWS = Object.freeze([
  ...Object.entries(SUBJECT_PRACTICE_RESULTS),
  ['unanswered', { label: 'まだ', short: 'まだ', color: '#5f5b78' }],
])

function SubjectUnitScreen({ subject }) {
  const meta = SUBJECTS[subject]
  const params = useStore((state) => state.params)
  const navigate = useStore((state) => state.navigate)
  const practiceLog = useStore((state) => state[meta.practiceLogField])
  const unit = getSubjectUnit(params.unitId)

  if (!unit || unit.subject !== subject) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-5xl">{meta.emoji}</div>
        <p className="font-display text-lg font-extrabold text-ink">この単元はありません</p>
      </div>
    )
  }

  const book = bookMeta(subject, unit.book)
  const returnTo = { screen: meta.screens.unit, params: { unitId: unit.id } }
  const questionIds = unit.questions.map((question) => question.id)
  const counts = subjectPracticeCounts(practiceLog, questionIds)
  // 資料つきの問題の資料ごとのまとまり（requests/2026-12-01-material-sets.json）。
  const sets = materialSets(unit.id)
  const study = () => navigate(meta.screens.study, {
    ids: unit.terms.map((term) => term.id),
    title: `${unit.title}の重要語句`,
    preserveOrder: true,
    returnTo,
  })
  const quiz = (extra = {}) => navigate(meta.screens.quiz, {
    ids: unit.terms.map((term) => term.id),
    title: `${unit.title}の語句テスト`,
    ...extra,
    returnTo,
  })
  const practice = (extra) => navigate(meta.screens.practice, { unitId: unit.id, ...extra, returnTo })
  const levelCount = (level) => unit.questions.filter((question) => question.level === level).length

  return (
    <div className="pb-8" data-subject-unit-page={unit.id}>
      <ScreenHeader title={<SubjectText>{unit.title}</SubjectText>} subtitle={`${book.label}・${unit.chapter}`} />

      <div className="space-y-4 px-4 pt-3">
        <Card className="p-4" data-subject-unit-goal>
          <div className="flex items-center gap-2">
            <Chip color={book.color}>{`${book.emoji} ${book.label}`}</Chip>
            <span className="text-[11px] font-extrabold text-ink/45">{unit.part}</span>
          </div>
          {unit.goal && (
            <p className="mt-3 text-sm font-extrabold leading-relaxed text-ink/80">
              <span className="mr-1 text-[11px] text-emerald-700">めあて</span>
              <SubjectText>{unit.goal}</SubjectText>
            </p>
          )}
          {unit.exam && (
            <p className="mt-2 text-sm font-bold leading-relaxed text-ink/70" data-subject-unit-exam>
              <span className="mr-1 text-[11px] font-extrabold text-rose-700">出題傾向</span>
              <SubjectText>{unit.exam}</SubjectText>
            </p>
          )}
        </Card>

        <SubjectPoints unit={unit} book={book} />

        {/* 重要語句：語句と意味。カードで暗記し、意味から語句を選ぶテストで確かめる。 */}
        <section className="space-y-3" aria-label="重要語句" data-subject-unit-terms>
          <h2 className="px-1 font-display text-base font-extrabold text-ink/80">{`重要語句（${unit.terms.length}）`}</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={study} disabled={!unit.terms.length} data-subject-unit-study>
              <BookOpen size={16} /> 暗記
            </Button>
            <Button variant="secondary" onClick={() => quiz()} disabled={!unit.terms.length} data-subject-unit-quiz>
              <Cards size={16} /> 語句テスト
            </Button>
            {TERM_WRITE_SUBJECTS.includes(subject) && (
              <Button
                variant="secondary"
                className="col-span-2"
                onClick={() => quiz({ answerMode: 'write', title: `${unit.title}の語句を書くテスト` })}
                disabled={!unit.terms.length}
                data-subject-unit-write-quiz
              >
                <Cards size={16} /> 語句を書いて答える
              </Button>
            )}
          </div>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-card">
            {unit.terms.map((term) => (
              <li key={term.id} className="px-4 py-3" data-subject-term={term.id}>
                <div className="flex items-start gap-2">
                  <p className="min-w-0 flex-1 font-display text-base font-extrabold text-ink"><SubjectText>{term.term}</SubjectText></p>
                  <div className="w-24 shrink-0">
                    <WordBookButton
                      domain={meta.notebookTerms}
                      itemId={term.id}
                      itemLabel={term.term}
                      className="min-h-9 bg-paper px-2 text-[10px] text-emerald-800"
                    />
                  </div>
                </div>
                <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65"><SubjectText>{term.meaning}</SubjectText></p>
                {term.note && <p className="mt-1 text-[13px] font-bold leading-relaxed text-ink/55" data-subject-term-note><SubjectText>{term.note}</SubjectText></p>}
              </li>
            ))}
          </ul>
        </section>

        {/* 演習：段階ごとの問題と、前回の結果。 */}
        <section className="space-y-3" aria-label="演習" data-subject-unit-practice>
          <h2 className="px-1 font-display text-base font-extrabold text-ink/80">{`演習（${unit.questions.length}問）`}</h2>
          <Card className="p-4">
            <div className="grid grid-cols-4 gap-1 text-center" data-subject-unit-counts>
              {RESULT_ROWS.map(([id, row]) => (
                <div key={id} className="rounded-xl bg-paper px-1 py-1.5">
                  <p className="text-[10px] font-extrabold leading-tight" style={{ color: row.color }}>{row.short}</p>
                  <p className="font-display text-base font-extrabold text-ink">{counts[id]}</p>
                </div>
              ))}
            </div>
            <Button
              full
              className="mt-3"
              disabled={!unit.questions.length}
              onClick={() => practice({ title: `${unit.title}の演習` })}
              data-subject-unit-start="all"
            >
              <Target size={17} /> {`すべて解く（${unit.questions.length}問）`}
            </Button>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {PRACTICE_LEVEL_IDS.map((level) => (
                <Button
                  key={level}
                  size="sm"
                  variant="secondary"
                  disabled={!levelCount(level)}
                  onClick={() => practice({ level, title: `${unit.title}の演習（${PRACTICE_LEVELS[level].label}）` })}
                  data-subject-unit-start={level}
                >
                  {`${PRACTICE_LEVELS[level].label}（${levelCount(level)}）`}
                </Button>
              ))}
            </div>
          </Card>

          {sets.length > 0 && (
            <section className="space-y-2" data-subject-material-sets>
              <h3 className="px-1 text-sm font-extrabold text-ink/80">{`資料で学ぶ（${sets.length}資料・${sets.reduce((sum, set) => sum + set.questionIds.length, 0)}問）`}</h3>
              <p className="px-1 text-xs font-bold leading-relaxed text-ink/55">1つの資料について、いくつかの設問を続けて解きます。</p>
              <ol className="space-y-2">
                {sets.map((set, setIndex) => {
                  const solved = set.questionIds.filter((id) => latestSubjectPractice(practiceLog, id)?.result === 'correct').length
                  return (
                    <li key={set.id} data-return-row={set.id}>
                      <button
                        type="button"
                        onClick={() => practice({ ids: [...set.questionIds], preserveOrder: true, size: set.questionIds.length, materialSet: set.id, title: `${unit.title}の資料${setIndex + 1}` })}
                        className="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card transition-transform active:scale-[0.99]"
                        data-subject-material-set={set.id}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <Chip color={book.color}>{`資料${setIndex + 1}`}</Chip>
                            <span className="text-[11px] font-extrabold text-ink/45">{FIGURE_KIND_LABELS[set.figure?.type] ?? '資料'}</span>
                            <span className="text-[11px] font-extrabold text-ink/45">{`設問${set.questionIds.length}問`}</span>
                            {solved > 0 && <span className="text-[11px] font-extrabold" style={{ color: SUBJECT_PRACTICE_RESULTS.correct.color }}>{`正解 ${solved}／${set.questionIds.length}`}</span>}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-sm font-bold leading-relaxed text-ink/80"><SubjectText>{materialTitle(set)}</SubjectText></span>
                        </span>
                        <span className="shrink-0" style={{ color: book.color }}><ArrowRight size={18} /></span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          {PRACTICE_LEVEL_IDS.map((level) => {
            const questions = unit.questions.filter((question) => question.level === level)
            if (!questions.length) return null
            const levelMeta = PRACTICE_LEVELS[level]
            return (
              <section key={level} className="space-y-2" data-subject-level-section={level}>
                <h3 className="px-1 text-sm font-extrabold" style={{ color: levelMeta.color }}>{levelMeta.label}</h3>
                <ol className="space-y-2">
                  {questions.map((question) => {
                    const latest = latestSubjectPractice(practiceLog, question.id)
                    return (
                      <li key={question.id} data-return-row={question.id}>
                        <button
                          type="button"
                          onClick={() => practice({ ids: [question.id], preserveOrder: true, title: `${unit.title}の演習（${levelMeta.label}）` })}
                          className="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card transition-transform active:scale-[0.99]"
                          data-subject-question-row={question.id}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <Chip color={levelMeta.color}>{levelMeta.label}</Chip>
                              <span className="text-[11px] font-extrabold text-ink/45">{PRACTICE_KINDS[question.kind].label}</span>
                              {latest && (
                                <span className="text-[11px] font-extrabold" style={{ color: SUBJECT_PRACTICE_RESULTS[latest.result].color }}>
                                  {`前回：${SUBJECT_PRACTICE_RESULTS[latest.result].short}`}
                                </span>
                              )}
                            </span>
                            <span className="mt-1 line-clamp-2 block text-sm font-bold leading-relaxed text-ink/80"><SubjectText>{question.text}</SubjectText></span>
                          </span>
                          <span className="shrink-0" style={{ color: book.color }}><ArrowRight size={18} /></span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )
          })}
        </section>
      </div>
    </div>
  )
}

export function SocialUnitScreen() {
  return <SubjectUnitScreen subject="social" />
}

export function ScienceUnitScreen() {
  return <SubjectUnitScreen subject="science" />
}
