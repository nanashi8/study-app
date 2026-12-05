import { useScreenParam, useStore } from '../store/useStore.js'
import {
  GENDAI_COURSES_BY_ID,
  GENDAI_QUESTIONS,
  GENDAI_QUIZ_DOMAIN,
  GENDAI_RULES_BY_ID,
  GENDAI_RULE_PHASES,
  GENDAI_TRACKS,
  gendaiPassagesForCourse,
  gendaiPassagesForTrack,
  gendaiQuestionId,
  gendaiRulesForCourse,
  gendaiTotalCharCount,
} from '../data/gendai/index.js'
import {
  contentQuizKey,
  normalizeContentQuizResults,
  summarizeCompletionItems,
  summarizeQuizItems,
} from '../lib/contentProgress.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button, Card } from '../components/ui.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { GendaiCourseSwitch, readGendaiCourse } from '../components/GendaiCourseSwitch.jsx'
import { ArrowRight, Book, Check, Lightbulb } from '../components/Icons.jsx'

export const GENDAI_COLOR = '#0369a1'

// 本文1本の結果：答え合わせをしたか、問題の直近の正解数。
function passageResult(passage, readingsDone, quizResults) {
  const correct = passage.lessons.filter((lesson) => (
    quizResults[contentQuizKey(GENDAI_QUIZ_DOMAIN, gendaiQuestionId(passage, lesson))]?.lastResult === 'correct'
  )).length
  return { done: readingsDone.includes(passage.id), correct, total: passage.lessons.length }
}

function PassageCard({ passage, index, readingsDone, quizResults, navigate }) {
  const result = passageResult(passage, readingsDone, quizResults)
  const rules = [...new Set(passage.lessons.map((lesson) => lesson.rule))]
  return (
    <Card className="overflow-hidden" data-return-row={passage.id} data-gendai-passage={passage.id}>
      <div className="flex items-start gap-3 p-4">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl"
          style={{ backgroundColor: `${GENDAI_COLOR}1a` }}
          aria-hidden="true"
        >
          {passage.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black text-ink/40">{index + 1}本目 ・ {passage.subkind}</p>
          <h3 className="font-display text-base font-extrabold leading-snug text-ink">{passage.title}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {rules.map((ruleId) => (
              <span key={ruleId} className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">
                {GENDAI_RULES_BY_ID[ruleId]?.title}
              </span>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-ink/40">
            <span className="inline-flex items-center gap-0.5 whitespace-nowrap"><Book size={12} /> 本文 {gendaiTotalCharCount(passage).toLocaleString()}字</span>
            <span className="whitespace-nowrap">・ 問題 {passage.lessons.length}問</span>
            {result.done && (
              <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-emerald-600">
                <Check size={12} /> 正解 {result.correct}/{result.total}問
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-brand-100 bg-brand-50/40 p-3">
        <Button
          full
          size="sm"
          className="min-h-12"
          data-gendai-start={passage.id}
          aria-label={`${passage.title}の本文を読んで解く`}
          onClick={() => navigate('gendaiLesson', { passageId: passage.id })}
        >
          本文を読んで解く <ArrowRight size={16} />
        </Button>
      </div>
    </Card>
  )
}

export function GendaiHomeScreen() {
  const navigate = useStore((state) => state.navigate)
  const readingsDone = useStore((state) => state.readingsDone)
  const quizResults = normalizeContentQuizResults(useStore((state) => state.contentQuizResults))
  const [courseId, setCourseId] = useScreenParam('course', readGendaiCourse)
  const course = GENDAI_COURSES_BY_ID[courseId]
  const passages = gendaiPassagesForCourse(courseId)
  const learning = summarizeCompletionItems({ items: passages, completedIds: readingsDone })
  const quiz = summarizeQuizItems({ items: GENDAI_QUESTIONS.filter((question) => question.course === courseId), quizResults, quizDomain: GENDAI_QUIZ_DOMAIN })
  const rules = gendaiRulesForCourse(courseId)

  return (
    <div className="pb-8">
      <ScreenHeader title="現代文アプリ" subtitle="読み方のルールを、本文を読んで解きながら身につける" color={GENDAI_COLOR} />

      <div className="space-y-4 px-4 pt-3">
        <GendaiCourseSwitch courseId={courseId} onChange={setCourseId} />

        <Card className="p-4" data-gendai-status={courseId}>
          <LearningStatusBars progress={{ ...learning, quiz: quiz.counts }} compact units={{ learning: '本', quiz: '問' }} />
          <p className="mt-2 text-[10px] font-bold text-ink/45">{`${course.label}の本文（答え合わせまで）と、問題ごとの直近の結果`}</p>
        </Card>

        <Card className="p-4">
          <h2 className="font-display text-base font-extrabold text-ink">進め方</h2>
          <ol className="mt-2 grid gap-1.5">
            {[
              '読み方のルールで、段階ごとの手順を確かめる。',
              '本文を1本選び、本文の前の説明と文章の種類から、何をつかむかを決めて読む。',
              'ルールを使って問題を解き、答え合わせで本文のどの文が根拠かを確かめる。',
            ].map((text, index) => (
              <li key={text} className="flex gap-2 text-sm font-bold leading-relaxed text-ink/70">
                <span className="font-black text-sky-700">{index + 1}.</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </Card>

        <button
          type="button"
          onClick={() => navigate('gendaiRules', { course: courseId })}
          className="block w-full rounded-3xl bg-gradient-to-br from-sky-700 to-cyan-600 p-4 text-left text-white shadow-card"
          data-gendai-open-rules
        >
          <span className="flex items-center gap-2 text-xs font-extrabold text-white/80">
            <Lightbulb size={16} /> 読み方のルール（{course.label}）
          </span>
          <span className="mt-1 block font-display text-lg font-extrabold">{`${GENDAI_RULE_PHASES.length}つの段階・${rules.length}のルール`}</span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {GENDAI_RULE_PHASES.map((phase) => (
              <span key={phase.id} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-extrabold">
                {phase.icon} {phase.label}
              </span>
            ))}
          </span>
          <span className="mt-3 flex items-center justify-end gap-1 text-sm font-extrabold">
            ルールを見る <ArrowRight size={16} />
          </span>
        </button>

        {course.tracks.map((trackId) => {
          const track = GENDAI_TRACKS[trackId]
          const trackPassages = gendaiPassagesForTrack(trackId)
          return (
            <section key={trackId} className="space-y-3" data-gendai-track={trackId}>
              <div className="px-1">
                <h2 className="font-display text-lg font-extrabold text-ink">{`${track.label} ${trackPassages.length}本`}</h2>
                <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55">{track.description}</p>
              </div>
              {trackPassages.map((passage, index) => (
                <PassageCard
                  key={passage.id}
                  passage={passage}
                  index={index}
                  readingsDone={readingsDone}
                  quizResults={quizResults}
                  navigate={navigate}
                />
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
