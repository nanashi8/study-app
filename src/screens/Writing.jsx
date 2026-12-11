import { useMemo } from 'react'
import { useScreenParam, useStore } from '../store/useStore.js'
import { LEVELS, getLevel } from '../data/levels.js'
import { writingExercisesByLevel } from '../data/writing.js'
import { writingExamUnitsByLevel } from '../data/writing-exam.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Card, cx } from '../components/ui.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { contentQuizKey, summarizeCompletionItems } from '../lib/contentProgress.js'
import {
  ArrowRight,
  Bookmark,
  Check,
} from '../components/Icons.jsx'

const MODES = [
  { id: 'guide', title: 'ヒントあり' },
  { id: 'free', title: 'チャレンジ' },
]

// 同じ2つの進め方でも、テーマ別と文法別では足場の出し方が違う。
const MODE_NOTES = {
  theme: {
    guide: '内容の候補に日本語の意味が出ます',
    free: '内容の候補は英語だけ。意味とヒントは押すと出ます',
  },
  grammar: {
    guide: '型を見て、語句カードを並べる',
    free: '型を伏せ、使わない語が1つまざる',
  },
}

const TRACKS = [
  { id: 'theme', title: 'テーマ別' },
  { id: 'grammar', title: '文法別' },
]

const TRACK_NOTES = {
  theme: '入試の自由英作文を、構成・書き出し・内容を選んで組み立てる',
  grammar: '入試の並べかえ問題の形で、文法の型を確かめる',
}

// 2つから選ぶ切り替え（テーマ別｜文法別、ヒントあり｜チャレンジ）。
function Segmented({ items, value, onChange, label }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-brand-100/60 p-1" role="group" aria-label={label}>
      {items.map((item) => {
        const on = value === item.id
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            aria-pressed={on}
            className={cx(
              'rounded-xl py-2 font-display text-sm font-extrabold transition-colors',
              on ? 'bg-white text-brand-700 shadow-sm' : 'text-ink/50',
            )}
          >
            {item.title}
          </button>
        )
      })}
    </div>
  )
}

const readLevel = (value) => (LEVELS.some((item) => item.id === value) ? value : '5')
const readMode = (value) => (value === 'free' ? 'free' : 'guide')
const readTrack = (value) => (value === 'grammar' ? 'grammar' : 'theme')

export function WritingScreen() {
  const navigate = useStore((s) => s.navigate)
  const writingProgress = useStore((s) => s.writingProgress)
  const contentQuizResults = useStore((s) => s.contentQuizResults)
  const myGrammarList = useStore((s) => s.myGrammarList)
  // 級・書き方・トラックは params に置き、問題から戻ったときも同じ一覧から続ける。
  const [level, setLevel] = useScreenParam('level', readLevel)
  const [mode, setMode] = useScreenParam('mode', readMode)
  const [track, setTrack] = useScreenParam('track', readTrack)

  const meta = getLevel(level)
  const exercises = useMemo(() => writingExercisesByLevel(level), [level])
  const examUnits = useMemo(() => writingExamUnitsByLevel(level), [level])
  const examQuestionCount = examUnits.reduce(
    (count, item) => count + item.questions.length,
    0,
  )
  const items = track === 'grammar' ? examUnits : exercises
  const completed = items.filter(
    (item) => (writingProgress[item.id]?.completed ?? 0) > 0,
  ).length
  const status = summarizeCompletionItems({
    items,
    completedIds: items.flatMap((item) => (
      (writingProgress[item.id]?.completed ?? 0) > 0 ? [item.id] : []
    )),
    quizResults: contentQuizResults,
    quizDomain: 'writing',
  })

  return (
    <div className="pb-8">
      <ScreenHeader
        title="英作文"
        subtitle="構成と表現を選んで、答案を組み立てる"
        right={
          <button
            onClick={() => navigate('myGrammar')}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-brand-700 active:bg-brand-100"
            aria-label="マイ文法"
          >
            <Bookmark size={21} />
            {myGrammarList.length > 0 && (
              <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-hint px-1 text-[10px] font-extrabold text-white">
                {myGrammarList.length > 99 ? '99+' : myGrammarList.length}
              </span>
            )}
          </button>
        }
      />

      <div className="space-y-4 px-4">
        <section className="space-y-2">
          <Segmented items={TRACKS} value={track} onChange={setTrack} label="何を練習するか" />
          <p className="px-1 text-[11px] font-bold text-ink/50">{TRACK_NOTES[track]}</p>
          <Segmented items={MODES} value={mode} onChange={setMode} label="進め方" />
          <p className="px-1 text-[11px] font-bold text-ink/50">{MODE_NOTES[track][mode]}</p>
        </section>

        <section>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {LEVELS.map((item) => {
              const on = level === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setLevel(item.id)}
                  aria-pressed={on}
                  className={cx(
                    'shrink-0 rounded-2xl px-3.5 py-2 font-display text-sm font-extrabold transition-all',
                    on ? 'text-white shadow-card' : 'bg-white text-ink/50',
                  )}
                  style={on ? { background: item.color } : undefined}
                >
                  {item.emoji} {item.label}
                </button>
              )
            })}
          </div>
          <div className="mt-2 rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-sm font-extrabold text-ink">
                {meta.emoji} {meta.label}・{track === 'grammar' ? `${examUnits.length}単元・${examQuestionCount}問` : `${exercises.length}題`}
              </p>
              <span className="text-xs font-extrabold" style={{ color: meta.color }}>
                {completed}/{items.length}
              </span>
            </div>
            <LearningStatusBars progress={status} className="mt-2" compact units={{ learning: '題', quiz: '題' }} />
          </div>
        </section>

        {track === 'grammar' && (
          <section className="space-y-2.5">
            {examUnits.map((unit) => {
              const progress = writingProgress[unit.id]
              const done = (progress?.completed ?? 0) > 0
              const result = contentQuizResults[contentQuizKey('writing', unit.id)]
              return (
                <Card key={unit.id} className="overflow-hidden">
                  <button
                    onClick={() =>
                      navigate('writingExam', {
                        unitId: unit.id,
                        mode,
                        // 解き終わって戻ったとき、級と文法別の一覧をそのまま開き直す。
                        returnTo: { screen: 'writing', params: { level, mode, track } },
                      })
                    }
                    className="flex w-full items-center gap-3 p-4 text-left transition-colors active:bg-brand-50/70"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold" style={{ color: meta.color }}>{unit.topic}</p>
                      <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-ink">
                        {unit.title}
                      </h3>
                      <p className="mt-1 text-[11px] font-bold leading-relaxed text-ink/52">{unit.focus}</p>
                      {(done || result) && (
                        <p className="mt-1.5 flex items-center gap-2 text-[11px] font-extrabold">
                          {done && <span className="inline-flex items-center gap-1 text-emerald-600"><Check size={13} /> {progress.completed}回</span>}
                          {result && <span className="text-ink/45">前回 {result.correct}/{result.total}問</span>}
                        </p>
                      )}
                    </div>
                    <ArrowRight size={19} className="shrink-0 text-brand-300" />
                  </button>
                </Card>
              )
            })}
          </section>
        )}

        {track === 'theme' && (
          <section className="space-y-2.5">
            {exercises.map((exercise) => {
              const progress = writingProgress[exercise.id]
              const done = (progress?.completed ?? 0) > 0
              return (
                <Card key={exercise.id} className="overflow-hidden">
                  <button
                    onClick={() =>
                      navigate('writingPlay', {
                        exerciseId: exercise.id,
                        mode,
                        returnTo: { screen: 'writing', params: { level, mode, track } },
                      })
                    }
                    className="flex w-full items-center gap-3 p-4 text-left transition-colors active:bg-brand-50/70"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl"
                      style={{ background: `${meta.color}14` }}
                    >
                      {exercise.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-extrabold leading-tight text-ink">
                        {exercise.title}
                      </h3>
                      <p className="mt-1 text-[11px] font-bold text-ink/50" data-writing-theme-meta>
                        {exercise.genre}・{exercise.wordRange[0]}〜{exercise.wordRange[1]}語・構成{exercise.plans.length}通り
                      </p>
                      {done && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600">
                          <Check size={13} /> {progress.completed}回完成
                        </p>
                      )}
                    </div>
                    <ArrowRight size={19} className="shrink-0 text-brand-300" />
                  </button>
                </Card>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
