import { useSessionState } from '../lib/useSessionResume.js'
import { useStore } from '../store/useStore.js'
import { getWritingExamUnit } from '../data/writing-exam.js'
import { WRITING_EXAM_EXTRAS } from '../data/writing-exam-extras.js'
import { getLevel } from '../data/levels.js'
import {
  maskWritingSentence,
  writingWordCount,
  writingWordTokens,
} from '../lib/writing.js'
import { WordOrderExercise } from '../components/WordOrderExercise.jsx'
import { wordOrderExerciseProps } from '../data/word-order-alternatives.js'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { SpeechSettingsButton } from '../components/SpeechSettingsButton.jsx'
import {
  Button,
  Card,
  IconButton,
  ProgressBar,
  cx,
} from '../components/ui.jsx'
import {
  ArrowRight,
  Check,
  Close,
  Lightbulb,
  Refresh,
} from '../components/Icons.jsx'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { WRITING_ORDER_REFERENCES } from '../data/exam-references/english.js'

// 単語カードは1問ごとに置き直す。問題を切り替えるたび、この空の並びへ戻す。
const EMPTY_ARRANGEMENT = {
  text: '',
  complete: false,
  correct: false,
  wrongPosition: false,
  tokenCount: 0,
}

function MissingUnit({ onBack }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <div className="text-5xl">🧭</div>
      <p className="font-display text-lg font-extrabold text-ink">
        文法単元を読み込めませんでした
      </p>
      <Button onClick={onBack}>単元一覧へ戻る</Button>
    </div>
  )
}

// 型と決まりの札。ヒントありでは最初から、チャレンジでは
// 自分でヒントを開いたときだけ出す。
// 進め方はどちらも入試の整序問題と同じ語句の並べ替え。チャレンジでは型を伏せ、
// 使わない語を1つまぜる（WRITING_EXAM_EXTRAS）。
function FormCard({ unit, level }) {
  return (
    <p
      className="rounded-xl px-3 py-2 font-mono text-[11px] font-extrabold leading-relaxed"
      style={{ background: `${level.color}14`, color: level.color }}
      data-writing-exam-form
    >
      {unit.form}
    </p>
  )
}

// fixed は、単語カードで赤いカードを直しながら並べ終えたとき。
function ExplanationCard({ question, correct, fixed = false, extra = null, rules = [] }) {
  return (
    <div
      className={cx(
        'mt-3 overflow-hidden rounded-2xl border shadow-sm',
        correct ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50',
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/70 bg-white/65 px-3.5 py-2.5">
        <span
          className={cx(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
            correct ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-amber-950',
          )}
        >
          {correct ? <Check size={17} /> : <Lightbulb size={17} />}
        </span>
        <p className="font-display text-sm font-extrabold text-ink">
          {correct
            ? 'この型で正しく並べられました'
            : fixed
              ? '直して正しい語順になりました'
              : 'ここを直すと通ります'}
        </p>
      </div>
      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/75 px-3 py-2.5">
          <SpeakButton text={question.answer} size="sm" />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold tracking-wide text-ink/40">
              模範解答を聞く
            </p>
          </div>
        </div>
        {extra && (
          <div className="rounded-xl bg-white/75 px-3 py-2.5" data-writing-exam-extra>
            <p className="text-[10px] font-extrabold tracking-wide text-ink/40">
              使わない語：<span lang="en" className="font-display text-ink">{extra.word}</span>
            </p>
            <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/70">{extra.why}</p>
          </div>
        )}
        {question.alt.length > 0 && (
          <div className="rounded-xl bg-white/75 px-3 py-2.5">
            <p className="text-[10px] font-extrabold tracking-wide text-ink/40">
              こう並べても正解
            </p>
            {question.alt.map((item) => (
              <p
                key={item}
                lang="en"
                className="mt-0.5 text-english font-extrabold leading-relaxed text-ink/70"
              >
                {item}
              </p>
            ))}
          </div>
        )}
        {rules.length > 0 && (
          <ul className="space-y-1" data-writing-exam-rules>
            {rules.map((rule) => (
              <li key={rule} className="flex items-start gap-1.5 text-[11px] font-bold leading-relaxed text-ink/65">
                <Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />
                {rule}
              </li>
            ))}
          </ul>
        )}
        <div>
          <p className="text-[10px] font-extrabold tracking-wide text-brand-500">
            確かめる判断
          </p>
          <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/72">
            {question.point}
          </p>
        </div>
        <div className="rounded-xl bg-rose-50 px-3 py-2.5">
          <p className="text-[10px] font-extrabold tracking-wide text-rose-600">
            減点されやすい誤り
          </p>
          <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-rose-900/80">
            {question.trap}
          </p>
        </div>
      </div>
    </div>
  )
}

export function WritingExamScreen() {
  const params = useStore((s) => s.params)
  const back = useStore((s) => s.back)
  const returnTo = useStore((s) => s.returnTo)
  const recordWritingCompletion = useStore((s) => s.recordWritingCompletion)
  const recordContentQuizResult = useStore((s) => s.recordContentQuizResult)

  const unit = getWritingExamUnit(params.unitId)
  const mode = params.mode === 'free' ? 'free' : 'guide'

  const [index, setIndex] = useSessionState('index', 0)
  const [hintStep, setHintStep] = useSessionState('hintStep', 0)
  const [arranged, setArranged] = useSessionState('arranged', EMPTY_ARRANGEMENT)
  // この問題で、赤いカード（違う位置の語）を一度でも置いたか。
  const [misplaced, setMisplaced] = useSessionState('misplaced', false)
  const [checked, setChecked] = useSessionState('checked', false)
  const [results, setResults] = useSessionState('results', [])
  const [finished, setFinished] = useSessionState('finished', false)

  const leave = () => {
    if (params.returnTo?.screen) {
      returnTo(params.returnTo.screen, params.returnTo.params ?? {})
      return
    }
    back()
  }

  if (!unit) return <MissingUnit onBack={leave} />

  const level = getLevel(unit.level)
  const total = unit.questions.length
  const question = unit.questions[index]
  const arrangedResult = checked
    ? results.find((item) => item.questionId === question.id)
    : null
  const correct = Boolean(arrangedResult?.correct)
  const extra = mode === 'free' ? WRITING_EXAM_EXTRAS[question.id] ?? null : null

  const startQuestion = (nextIndex) => {
    setIndex(nextIndex)
    setHintStep(0)
    setArranged(EMPTY_ARRANGEMENT)
    setMisplaced(false)
    setChecked(false)
  }

  const restart = () => {
    setResults([])
    setFinished(false)
    startQuestion(0)
  }

  const settle = ({ correct: settledCorrect, text }) => {
    if (checked) return
    setChecked(true)
    setResults((items) => [
      ...items,
      { questionId: question.id, correct: settledCorrect, text },
    ])
  }

  // 単語カードは置いた瞬間に正誤が出るので、答え合わせを押させない。
  // すべて正しく並べ終えたところで解説を開き、結果を記録する。
  // 途中で赤いカードを置いた問題は「直して完成」として、型どおりには数えない。
  const arrange = (text, state) => {
    setArranged({ text, ...state })
    if (state.wrongPosition) setMisplaced(true)
    if (state.correct) settle({ correct: !misplaced, text })
  }

  const finish = (allResults) => {
    const correctCount = allResults.filter((item) => item.correct).length
    const lastText = [...allResults].reverse().find((item) => item.text)?.text ?? ''
    if (lastText) {
      recordWritingCompletion({
        exerciseId: unit.id,
        text: lastText,
        mode,
        wordCount: writingWordCount(lastText),
        grammarIds: [],
      })
    }
    recordContentQuizResult('writing', unit.id, correctCount, allResults.length)
    setFinished(true)
  }

  const advance = () => {
    if (index + 1 >= total) {
      finish(results)
      return
    }
    startQuestion(index + 1)
  }

  if (finished) {
    const correctCount = results.filter((item) => item.correct).length
    return (
      <div className="flex h-full flex-col bg-paper">
        <CompletionSound />
        <header className="relative z-20 shrink-0 border-b border-brand-100 bg-white/92 px-3 pb-3 pt-2 backdrop-blur">
          <div className="flex items-center gap-2">
            <IconButton onClick={leave} aria-label="単元一覧へ戻る">
              <Close size={21} />
            </IconButton>
            <p className="min-w-0 flex-1 truncate font-display text-sm font-extrabold text-ink">
              {unit.title}
            </p>
            <SpeechSettingsButton compact />
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-[11px] font-extrabold text-ink/45">
              {level.emoji} {level.label}・{unit.topic}
            </p>
            <h1 className="mt-1 font-display text-xl font-extrabold leading-tight text-ink">
              {correctCount}／{total}問を、型どおりに並べられました
            </h1>
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink/60">
              {correctCount === total
                ? 'この文法はもう英文にできます。別の文法単元へ進みましょう。'
                : '直した問題は、日をおいてもう一度並べると形が残ります。'}
            </p>
          </section>

          <section className="mt-4 space-y-3">
            {unit.questions.map((item, position) => {
              const result = results.find((entry) => entry.questionId === item.id)
              return (
                <Card key={item.id} className="p-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={cx(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold text-white',
                        result?.correct ? 'bg-emerald-500' : 'bg-rose-400',
                      )}
                    >
                      {position + 1}
                    </span>
                    <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-ink/72">
                      {item.ja}
                    </p>
                    <SpeakButton text={item.answer} size="sm" />
                  </div>
                  <p lang="en" className="mt-2 rounded-xl bg-paper px-3 py-2 font-display text-english font-extrabold leading-relaxed text-ink">
                    {item.answer}
                  </p>
                  <p className="mt-1.5 text-[11px] font-bold leading-relaxed text-ink/55">
                    {item.point}
                  </p>
                </Card>
              )
            })}
          </section>
        </main>

        <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
          <div className="flex gap-2.5">
            <Button variant="hint" size="lg" onClick={restart}>
              <Refresh size={17} /> もう一度
            </Button>
            <Button full size="lg" onClick={leave}>
              単元一覧へ戻る <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const showForm = mode === 'guide' || hintStep >= 1
  const showSkeleton = hintStep >= 2
  // 並べるのは文の一部だけなので、残りの語数は並べる部分の語数から数える（2026-12-08）。
  const orderProps = wordOrderExerciseProps(question.id, question.answer)
  const remainingWords = Math.max(0, writingWordTokens(orderProps.targetText).length - arranged.tokenCount)

  return (
    <div className="flex h-full flex-col bg-paper">
      <header className="relative z-20 shrink-0 border-b border-brand-100 bg-white/92 px-3 pb-3 pt-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <IconButton onClick={leave} aria-label="やめる">
            <Close size={21} />
          </IconButton>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-display text-sm font-extrabold text-ink">
                {unit.title}
              </p>
              <span className="shrink-0 text-[11px] font-extrabold text-ink/42">
                {index + 1}/{total}
              </span>
            </div>
            <ProgressBar
              className="mt-1.5 h-2"
              value={(index + (checked ? 1 : 0)) / total}
              color={level.color}
            />
          </div>
          <SpeechSettingsButton compact />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">
        <section>
          <p className="px-1 text-[11px] font-extrabold text-ink/45">
            日本語に合うように、語句を並べかえよう
          </p>
          <ExamReference name={WRITING_ORDER_REFERENCES[mode]} className="mt-0.5 px-1" />
          <div
            className="mt-2 rounded-2xl border-l-4 bg-white px-4 py-3.5 shadow-sm"
            style={{ borderColor: level.color }}
          >
            <p className="font-display text-lg font-extrabold leading-relaxed text-ink">
              {question.ja}
            </p>
            <p className="mt-1.5 text-[10px] font-extrabold text-ink/38">
              {extra ? '使わない語が1つまざっています' : '与えられた語句をすべて使います'}
            </p>
          </div>
        </section>

        {showForm && (
          <section className="mt-3">
            <FormCard unit={unit} level={level} />
          </section>
        )}

        {showSkeleton && !checked && (
          <section className="mt-3 rounded-2xl bg-cyan-50 px-3.5 py-3">
            <p className="text-[10px] font-extrabold tracking-wide text-cyan-700">
              語数と頭文字だけのヒント
            </p>
            <p lang="en" className="mt-1 break-words font-mono text-english font-extrabold text-indigo-900">
              {maskWritingSentence(question.answer)}
            </p>
            <p className="mt-1 text-[10px] font-bold leading-relaxed text-cyan-900/70">
              残りの文字は伏せています。型を思い出しながら埋めよう。
            </p>
          </section>
        )}

        <section className="mt-3">
          <p className="mb-2 px-1 text-[11px] font-bold text-ink/45">
            正しい位置ならすぐ緑。赤いカードは押して戻せます
          </p>
          <WordOrderExercise
            key={`${question.id}-order-${mode}`}
            {...orderProps}
            seed={question.id}
            extraWords={extra ? [extra.word] : []}
            initialText={arranged.text}
            checked={checked}
            liveFeedback
            onChange={arrange}
          />
        </section>

        {!checked && mode === 'free' && hintStep < 2 && (
          <section className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setHintStep(hintStep + 1)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-2 text-[11px] font-extrabold text-amber-700 active:scale-95"
            >
              <Lightbulb size={15} />
              {hintStep === 0 ? '型のヒントを見る' : '頭文字のヒントを見る'}
            </button>
          </section>
        )}

        {checked && (
          <ExplanationCard
            question={question}
            correct={correct}
            fixed={!correct}
            extra={extra}
            rules={unit.rule}
          />
        )}
      </main>

      <div className="shrink-0 border-t border-brand-100 bg-white/94 p-4 backdrop-blur">
        {checked ? (
          <Button full size="lg" onClick={advance}>
            {index + 1 >= total ? '結果を見る' : '次の問題へ'}
            <ArrowRight size={18} />
          </Button>
        ) : (
          // 語句カードは並べながら正誤が分かるので、答え合わせのボタンは置かない。
          // テーマ別英作文と同じく、並べ終えるまで「次へ」を止めて残りを示す。
          <Button full size="lg" disabled>
            {remainingWords > 0 ? `あと${remainingWords}語を並べよう` : '赤いカードを直そう'}
          </Button>
        )}
      </div>
    </div>
  )
}
