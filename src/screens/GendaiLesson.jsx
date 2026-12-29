import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useScreenParam, useStore } from '../store/useStore.js'
import {
  GENDAI_CHOICE_LABELS,
  GENDAI_QUIZ_DOMAIN,
  GENDAI_RULES_BY_ID,
  getGendaiPassage,
  GENDAI_TRACKS,
  getGendaiRulePhase,
  gendaiChoiceOrder,
  gendaiIsCorrect,
  gendaiLessonKey,
  gendaiParagraphs,
  gendaiPassagesForCourse,
  gendaiQuestionId,
  gendaiSentenceParts,
} from '../data/gendai/index.js'
import { UNKNOWN_CHOICE_ID } from '../lib/quizChoices.js'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { GendaiDiagram } from '../components/GendaiDiagram.jsx'
import { GendaiRuleCard } from '../components/GendaiRuleCard.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, Chip, IconButton, cx } from '../components/ui.jsx'
import { ArrowRight, ChevronDown, ChevronUp, Close, Lightbulb, Refresh } from '../components/Icons.jsx'
import { getGendaiDiagram } from '../data/gendai/diagrams.js'
import { GENDAI_MARK_LEGEND, gendaiDiscourseMarks, splitWithDiscourseMarks } from '../data/gendai/discourse-marks.js'
import { TURN_SHAPE, drawDiscourseMarks, placeVerticalLabels } from '../lib/discourseMarkDraw.js'
import { scrollToStart, useVerticalText } from '../lib/verticalText.js'
import { RailSlot, VerticalScreen } from '../components/VerticalPage.jsx'
import { Sheet } from '../components/Sheet.jsx'
import { MarkText } from '../components/MarkFigure.jsx'
import { ParaphraseTrail } from '../components/ParaphraseTrail.jsx'
import { registerGendaiMarks } from '../lib/studyDock.js'
import { ReadingStepTool, ReadingSteps, readReadingStep } from '../components/ReadingSteps.jsx'
import { GendaiPrepGuide, GendaiStructure } from '../components/GendaiReadingParts.jsx'
import { LogicBadge } from '../components/GendaiFigureMarks.jsx'
import { gendaiLogicMarksOf, gendaiWordRanges } from '../lib/gendaiLogic.js'
import { getKokugoVocab } from '../data/kokugo-vocab/index.js'
import { useStudyDock } from '../components/WordBookSlot.jsx'
import { GENDAI_COLOR } from './GendaiHome.jsx'
import { playAnswerSound, playCompleteSoon } from '../lib/soundEffects.js'
import { ExamReference } from '../components/ExamReference.jsx'

const PARAGRAPH_NUMBERS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳']
const draftKey = (passageId) => `study-app:gendai:v2:${passageId}`

// 答えている途中でルールの画面へ移っても、戻ったときに同じ回答から続けられるよう、端末の一時保存に置く。
// answers は答え合わせした問題の答え、typed は抜き出しの打ちかけの文字、closed は解説を閉じた問題、checked は全問を答え終えたか。
function readDraft(passageId) {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(draftKey(passageId)) ?? 'null')
    const object = (value) => (value && typeof value === 'object' ? value : {})
    return {
      answers: object(parsed?.answers),
      typed: object(parsed?.typed),
      closed: object(parsed?.closed),
      checked: parsed?.checked === true,
    }
  } catch {
    return { answers: {}, typed: {}, closed: {}, checked: false }
  }
}

function writeDraft(passageId, draft) {
  try {
    sessionStorage.setItem(draftKey(passageId), JSON.stringify(draft))
  } catch {
    // 一時保存を使えない環境では、この画面の中だけで回答を持つ。
  }
}

function StepTitle({ step, children }) {
  return (
    <h2 className="flex items-center gap-2 px-1 font-display text-base font-extrabold text-ink">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-700 text-xs font-black text-white">{step}</span>
      {children}
    </h2>
  )
}

// 文の番号（解説の「第N文」の目印）。文の書き出しの左上に小さく重ねて、行の幅をとらない。
function SentenceNumber({ number }) {
  return (
    <span
      className="pointer-events-none absolute -left-1 -top-1 select-none text-[9px] font-black leading-none text-ink/30"
      aria-hidden="true"
      data-sentence-number
    >
      {number}
    </span>
  )
}

// つなぎの語の記号と波線（requests/2026-12-11-gendai-discourse-marks.json）。図形の語は data-dm-group で包み、
// 図形は本文の箱の上に drawDiscourseMarks が重ねる（英語の長文の④文型と同じ形・1色）。波線は語の下に引く。
// 論理の印の札の名前 → 下線の色の CSS の名前（src/index.css の .gd-logic-*）。
const LOGIC_CLASS = Object.freeze({ A: 'a', B: 'b', '＝': 'eq', 具: 'gu', 抽: 'chu', 因: 'in', 果: 'ka', 動: 'ev', 言: 'ev', 景: 'ev', 情: 'ev' })

// ③構造の本文の論理の印（下線と、語句の頭の札）と、押すと意味が出る語（requests/2026-12-18-gendai-reading-structure.json）。
// layers が null の所（答え合わせの根拠の文）は、記号と波線だけを描く。
function LayeredPiece({ piece, layers, children }) {
  let node = children
  const word = layers && piece.word >= 0 ? layers.words[piece.word] : null
  if (word) {
    node = (
      <span
        role="button"
        tabIndex={0}
        className="gd-word"
        style={{ '--gd-at': '0.5px' }}
        data-gendai-word={word.id}
        onClick={() => layers.onWord(word.id)}
        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); layers.onWord(word.id) } }}
      >
        {node}
      </span>
    )
  }
  const logic = layers && piece.logic >= 0 ? layers.logic[piece.logic] : null
  if (logic) {
    // 札は語句の最初の部品にだけ付ける（SentenceText が描く前に順に決めた印。描く途中で数えると、開発版の二度描きで消える）。
    const first = piece.logicFirst
    node = (
      <span className={cx('gd-logic', `gd-logic-${LOGIC_CLASS[logic.labels[0].mark] ?? 'eq'}`)} style={{ '--gd-at': `${piece.logicAt}px` }} data-gendai-logic={logic.labels.map((label) => label.label).join(' ')}>
        {/* 札は語句の頭の字の右、線の外に置く（幅を取らないので、行の折り返しと両端そろえが変わらず、本文の字の並びにも入らない）。 */}
        {first && (
          <span className="gd-logic-anchor">
            <span className="gd-logic-badges">
              {logic.labels.map((label) => <LogicBadge key={label.label} mark={label.mark} label={label.label} />)}
            </span>
          </span>
        )}
        {node}
      </span>
    )
  }
  return node
}

function MarkedPieces({ pieces, sentence, layers = null }) {
  return pieces.map((piece, pieceIndex) => (
    <LayeredPiece key={pieceIndex} piece={piece} layers={layers}>
      <PieceText piece={piece} sentence={sentence} />
    </LayeredPiece>
  ))
}

function PieceText({ piece, sentence }) {
  {
    const wavy = piece.wavy ? 'gd-wavy' : null
    const lane = piece.wavy ? { '--gd-at': `${piece.wavyAt}px` } : undefined
    if (piece.kind) {
      // 1字ずつの部品にして、語の途中でも行を折り返せるようにする（折り返さない塊にすると、両端そろえの行の字の間が広がる）。
      // 図形は同じまとまり（data-dm-group）の字を行ごとにまとめて描く。
      const chars = Array.from(piece.text)
      return (
        <span data-gendai-dm={piece.kind} {...(piece.wavy ? { 'data-gendai-wavy': '' } : {})}>
          {chars.map((char, charIndex) => (
            <span
              key={charIndex}
              className={cx(charIndex === 0 && 'gd-first', charIndex === chars.length - 1 && 'gd-last', wavy)}
              style={lane}
              data-dm-group={`${sentence}-${piece.group}`}
              data-dm-kind={piece.kind}
            >
              {char}
            </span>
          ))}
        </span>
      )
    }
    return piece.wavy
      ? <span className="gd-wavy" style={lane} data-gendai-wavy="">{piece.text}</span>
      : <span>{piece.text}</span>
  }
}

// ②本文の1文：入試の問題文に印刷されるもの（傍線部と空欄）だけを描く。マーク・波線・押せる語は付けない。
function PlainSentence({ passage, index }) {
  return gendaiSentenceParts(passage, index).map((part, partIndex) => {
    if (part.mark) {
      return (
        <span key={partIndex} data-gendai-mark={part.mark}>
          <span className="gd-sideline">{part.text}</span>
          <sup className="ml-0.5 text-[10px] font-black">{part.mark}</sup>
        </span>
      )
    }
    if (part.blank) {
      return <span key={partIndex} className="mx-0.5 rounded border border-ink/60 px-1.5 font-black" data-gendai-blank={part.blank}>{`【 ${part.blank} 】`}</span>
    }
    return <span key={partIndex}>{part.text}</span>
  })
}

// 線は全部、縦書きの決まりどおり字の右に引く（利用者「国語の傍線は本文の右側にあるべきではないか？」。
// requests/2026-12-29-kokugo-marks-position.json）。同じ字に線が重なるときは、字に近い順に、語の点線・傍線・波線・論理の線と並べる。
// ほかの線がなければ字のすぐ横（1px）。1つの語句の線は途中で段がつかないよう、語句の中でいちばん外の場所にそろえる。
function placeLines(parts, split) {
  const flat = split.flatMap((pieces, partIndex) => pieces.map((piece) => ({ piece, partIndex })))
  const has = (piece, name) => piece[name] >= 0
  const sideline = parts.map((part, partIndex) => (part.mark ? (split[partIndex].some((piece) => has(piece, 'word')) ? 3 : 1) : null))
  const outside = ({ piece, partIndex }) => (sideline[partIndex] != null ? sideline[partIndex] + 2.5 : has(piece, 'word') ? 3 : 1)
  const wavyAt = Math.max(1, ...flat.filter(({ piece }) => piece.wavy).map(outside))
  const logicAt = new Map()
  for (const item of flat) {
    if (!has(item.piece, 'logic')) continue
    const at = item.piece.wavy ? wavyAt + 5 : outside(item)
    logicAt.set(item.piece.logic, Math.max(logicAt.get(item.piece.logic) ?? 1, at))
  }
  for (const { piece } of flat) {
    if (piece.wavy) piece.wavyAt = wavyAt
    if (has(piece, 'logic')) piece.logicAt = logicAt.get(piece.logic)
  }
  return sideline
}

// 1文を、傍線部（下線と記号）・空欄（【X】）・つなぎの語の記号・波線の印をつけて描く。
function SentenceText({ passage, index, checked, onWord = null }) {
  const parts = gendaiSentenceParts(passage, index)
  const logic = onWord ? gendaiLogicMarksOf(passage, index) : []
  const words = onWord ? gendaiWordRanges(passage, index) : []
  const split = splitWithDiscourseMarks(parts, gendaiDiscourseMarks(passage)[index], onWord ? { logic, word: words } : {})
  const layers = onWord ? { logic, words, onWord } : null
  // 論理の印の語句ごとに、最初の部品に札を付ける（語句が傍線部や記号の語で分かれても、札は1つ）。
  const started = new Set()
  for (const pieces of split) {
    for (const piece of pieces) {
      if (piece.logic >= 0 && !started.has(piece.logic)) {
        started.add(piece.logic)
        piece.logicFirst = true
      }
    }
  }
  const sideline = placeLines(parts, split)
  return parts.map((part, partIndex) => {
    if (part.mark) {
      return (
        <span key={partIndex} data-gendai-mark={part.mark}>
          <span className="gd-sideline" style={{ '--gd-at': `${sideline[partIndex]}px` }}><MarkedPieces pieces={split[partIndex]} sentence={index} layers={layers} /></span>
          <sup className="ml-0.5 text-[10px] font-black text-sky-700">{part.mark}</sup>
        </span>
      )
    }
    if (part.blank) {
      return (
        <span key={partIndex} className="mx-0.5 rounded border border-sky-600 px-1.5 font-black text-sky-700" data-gendai-blank={part.blank}>
          {checked ? `${part.blank}：${part.text}` : `【 ${part.blank} 】`}
        </span>
      )
    }
    return <MarkedPieces key={partIndex} pieces={split[partIndex]} sentence={index} layers={layers} />
  })
}

// 例示（「たとえば」）の文を文頭から文末まで囲む大きい括弧（英語の長文の for example の文と同じ形）。
function ExampleParen({ side }) {
  const vertical = useVerticalText()
  return (
    <span className="gd-big" aria-hidden="true" data-gendai-example-paren={side}>
      <svg viewBox={vertical ? '0 0 100 10' : '0 0 10 100'} preserveAspectRatio="none">
        <path transform={vertical ? TURN_SHAPE : undefined} d={side === 'open' ? 'M9,1 C1,25 1,75 9,99' : 'M1,1 C9,25 9,75 1,99'} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  )
}

// 記号・括弧・波線の出し入れ（見えなくするだけで場所は残す。保存しない）。英語の長文の④の道具の段と同じく、画面下部の枠の
// 「記号」の欄から押す（requests/2026-12-11-gendai-marks-dock.json）。本文をどこまでスクロールしても、下部から切り替えられる。
// アプリを開いている間は、ほかの本文を開いても同じ見え方にする（英語の長文と同じ）。
const DM_TOGGLES = Object.freeze([
  ['mark', 'マーク'],
  ['paren', '括弧'],
  ['wavy', '波線'],
  // 評論文のキーセンテンスの赤の背景（requests/2026-12-13-key-sentence-red.json）。名前は国語の「段落の中心文」と
  // 英語の長文と同じ「中心文」（requests/2026-12-16-reading-terms-prototype.json）。
  ['key', '中心文'],
  // 対比・言い換え・具体と抽象・因果・心情の根拠の下線と札（requests/2026-12-18-gendai-reading-structure.json）
  ['logic', '論理のマーク'],
])
let rememberedMarks = Object.freeze({ mark: true, paren: true, wavy: true, key: true, logic: true })

function DiscourseMarkDockTools({ shown, onChange }) {
  const all = DM_TOGGLES.every(([key]) => shown[key])
  const button = (key, label, pressed, onClick, className) => (
    <ReadingStepTool key={key} pressed={pressed} onClick={onClick} className={className} data-gendai-dm-toggle={key}>
      {label}
    </ReadingStepTool>
  )
  return (
    <section aria-label="本文のマークの出し入れ" className="px-2 py-1" data-gendai-marks-dock>
      {/* 1段目：案内。 */}
      <p className="mb-1 flex min-h-8 items-center truncate text-[11px] font-bold leading-snug text-ink/55" data-gendai-marks-hint>
        {'本文のマーク・括弧・波線・中心文の赤・論理のマークを出し入れします。'}
      </p>
      {/* 2段目：記号・括弧・波線・全て。 */}
      <div className="flex min-h-11 items-center gap-1.5" data-gendai-marks-tools>
        {DM_TOGGLES.map(([key, label]) => button(key, label, shown[key], () => onChange({ ...shown, [key]: !shown[key] })))}
        {button('all', '全て', all, () => onChange(Object.fromEntries(DM_TOGGLES.map(([key]) => [key, !all]))), 'ring-1 ring-brand-400')}
      </div>
    </section>
  )
}

// 記号の凡例（本文の上に出す。出し入れのボタンは画面下部の枠）。
function DiscourseMarkLegend() {
  return (
    <p className="flex flex-wrap gap-x-3 px-1 text-[11px] font-bold leading-relaxed text-ink/55" data-gendai-dm-legend>
      {GENDAI_MARK_LEGEND.map(([symbol, label]) => (
        <span key={label} className="whitespace-nowrap">{`${symbol} ${label}`}</span>
      ))}
    </p>
  )
}

// 抜き出しの問題：本文の言葉をそのまま打ちこみ、「答える」を押すとその問題を答え合わせする。
// 答え合わせの後は、正しい抜き出しを見せる。縦書きの本文の中に打つ欄を置くと、iPhone と同じ系統のブラウザで本文が先頭へ
// 戻るので、縦の欄は押すところにし、下から開くシートの横書きの欄で打つ（requests/2026-12-28-kokugo-vertical-app.json）。
function ExtractAnswer({ lesson, questionId, answer, typed: draft, checked, onType, onChoose }) {
  const [writing, setWriting] = useState(false)
  const unknown = answer === UNKNOWN_CHOICE_ID
  const typed = checked ? (unknown ? '' : (answer ?? '')) : (draft ?? '')
  const length = [...typed.replace(/[\s\u3000]/gu, '')].length
  const ready = length > 0
  const label = `本文から抜き出して書く（${lesson.length}字）`
  const count = `${length}字`
  return (
    <div className="mt-3 space-y-2">
      <div>
        <span className="block text-[11px] font-extrabold text-ink/50">{label}</span>
        <button
          type="button"
          disabled={checked}
          onClick={() => setWriting(true)}
          aria-haspopup="dialog"
          aria-label={ready ? `${label}：${typed}` : label}
          className={cx('mt-1 w-full rounded-xl border-2 border-brand-100 bg-white px-3 py-2.5 text-base font-bold disabled:bg-paper', ready ? 'text-ink' : 'text-ink/40')}
          data-gendai-extract-open={questionId}
        >
          {typed || (checked ? '' : '押して書く')}
        </button>
        <span className="mt-1 block text-right text-[11px] font-bold text-ink/40" data-gendai-extract-count>{count}</span>
      </div>
      <Sheet horizontal open={writing && !checked} onClose={() => setWriting(false)} title={label}>
        <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); setWriting(false) }}>
          <p className="text-sm font-bold leading-relaxed text-ink/75">{lesson.question}</p>
          <input
            type="text"
            value={typed}
            onChange={(event) => onType(event.target.value)}
            className="w-full rounded-xl border-2 border-brand-100 bg-white px-3 py-2.5 text-base font-bold text-ink focus:border-brand-400 focus:outline-none"
            aria-label={label}
            data-gendai-extract-input={questionId}
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />
          <p className="text-right text-[11px] font-bold text-ink/40">{count}</p>
          <Button full type="submit" data-gendai-extract-done>決める</Button>
        </form>
      </Sheet>
      {!checked && (
        <Button full disabled={!ready} onClick={() => onChoose(typed)} data-gendai-extract-submit={questionId}>
          答える
        </Button>
      )}
      <UnknownChoiceButton
        selected={unknown}
        disabled={checked}
        onClick={() => onChoose(UNKNOWN_CHOICE_ID)}
        className="rounded-xl py-2.5"
      />
      {checked && (
        <div className="rounded-xl bg-correct-soft px-3 py-2.5" data-gendai-extract-answer>
          <p className="text-[10px] font-extrabold text-emerald-700">本文からの抜き出し</p>
          <p className="mt-0.5 text-sm font-extrabold text-emerald-800">{lesson.answerText}</p>
        </div>
      )}
    </div>
  )
}

// 解説を閉じる・開くボタン。閉じると、答える前と同じ長さ（問題文と選択肢だけ）に戻る。
function ExplanationToggle({ questionId, open, onToggle, where }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-center justify-center gap-1 rounded-xl border-2 border-sky-100 bg-white px-3 py-2 text-xs font-extrabold text-sky-700"
      data-gendai-explanation-toggle={questionId}
      data-gendai-explanation-toggle-where={where}
    >
      {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      {open ? '解説を閉じる' : '解説を開く'}
    </button>
  )
}

function RuleQuestion({ passage, lesson, index, answer, typed, onType, onChoose, open, onToggle }) {
  // 答えた問題は、その場で答え合わせする（英語の長文の読解チェックと同じ。2026-12-08）。
  const checked = answer != null
  const boxRef = useRef(null)
  // 閉じたら、その問題の頭へ送り、すぐ下に次の問題が見えるようにする（requests/2026-12-08-gendai-explanation-collapse.json）。
  const toggle = () => {
    const closing = open
    onToggle()
    if (closing) requestAnimationFrame(() => scrollToStart(boxRef.current))
  }
  const rule = GENDAI_RULES_BY_ID[lesson.rule]
  const phase = getGendaiRulePhase(rule.phase)
  const questionId = gendaiQuestionId(passage, lesson)
  const extract = lesson.type === 'extract'
  const correct = gendaiIsCorrect(lesson, answer)
  const order = gendaiChoiceOrder(passage, lesson)
  const correctText = extract ? lesson.answerText : lesson.choices[lesson.answer][0]
  const rows = order.map((choiceIndex, position) => {
    const [text, note] = lesson.choices[choiceIndex]
    return {
      id: text,
      heading: `${GENDAI_CHOICE_LABELS[position]}　${text}`,
      body: note,
      correct: text === correctText,
      chosen: answer === text,
    }
  })
  const unknown = answer === UNKNOWN_CHOICE_ID

  return (
    <fieldset ref={boxRef} className="scroll-mt-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-question={questionId}>
      <legend className="sr-only">{`問${index + 1}`}</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-black text-ink/45">問{index + 1}</span>
        <Chip color={phase.color}>{phase.step}. {phase.label}</Chip>
      </div>
      <p className="mt-1.5 text-xs font-extrabold text-sky-700">ルール：{rule.title}</p>
      <p className="mt-1.5 text-sm font-extrabold leading-relaxed text-ink">{lesson.question}</p>
      {extract ? (
        <ExtractAnswer lesson={lesson} questionId={questionId} answer={answer} typed={typed} checked={checked} onType={onType} onChoose={onChoose} />
      ) : (
      <div className="mt-3 space-y-2">
        {order.map((choiceIndex, position) => {
          const text = lesson.choices[choiceIndex][0]
          const selected = answer === text
          const isCorrect = text === correctText
          const tone = checked
            ? isCorrect
              ? 'border-emerald-400 bg-correct-soft text-emerald-800'
              : selected
                ? 'border-rose-400 bg-wrong-soft text-rose-800'
                : 'border-transparent bg-paper text-ink/35'
            : selected
              ? 'border-brand-400 bg-brand-50 text-brand-800'
              : 'border-brand-100 bg-white text-ink'
          return (
            <button
              key={text}
              type="button"
              disabled={checked}
              aria-pressed={selected}
              onClick={() => onChoose(text)}
              className={cx('flex w-full gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-bold leading-relaxed transition-colors', tone)}
            >
              <span className="shrink-0 font-black">{GENDAI_CHOICE_LABELS[position]}</span>
              <span className="min-w-0">{text}</span>
            </button>
          )
        })}
        <UnknownChoiceButton
          selected={unknown}
          disabled={checked}
          onClick={() => onChoose(UNKNOWN_CHOICE_ID)}
          className="rounded-xl py-2.5"
        />
      </div>
      )}
      {checked && (
        <div className="mt-3 flex items-center gap-2" data-gendai-result={questionId}>
          <p className={cx('shrink-0 text-sm font-extrabold', correct ? 'text-emerald-600' : 'text-rose-600')}>
            {correct ? '正解' : unknown ? 'わからない' : '不正解'}
          </p>
          <div className="min-w-0 flex-1">
            <ExplanationToggle questionId={questionId} open={open} onToggle={toggle} where="top" />
          </div>
        </div>
      )}
      {checked && open && (
        <div className="mt-2 space-y-2" data-gendai-explanation={questionId}>
          {unknown && <p className="text-xs font-bold text-rose-600">正解を確かめよう</p>}
          <div className="rounded-xl bg-sky-50 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-sky-700">この本文での使い方</p>
            <p className="mt-0.5 text-sm font-bold leading-loose text-ink/75"><MarkText>{lesson.how}</MarkText></p>
          </div>
          <ParaphraseTrail chains={lesson.paraphrase} />
          <GendaiDiagram diagram={getGendaiDiagram(questionId)} questionId={questionId} />
          <ul className="space-y-1" aria-label="根拠になる文">
            {lesson.sentences.map((sentenceIndex) => (
              <li key={sentenceIndex} className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold leading-relaxed text-ink/80">
                <span className="text-xs font-black text-amber-700">第{sentenceIndex + 1}文 </span>
                <SentenceText passage={passage} index={sentenceIndex} checked />
              </li>
            ))}
          </ul>
          {!extract && <ChoiceExplanations title={`選択肢の説明（${rows.length}つすべて）`} name="gendai" rows={rows} />}
          <GendaiRuleCard rule={rule} compact />
          <ExplanationToggle questionId={questionId} open={open} onToggle={toggle} where="bottom" />
        </div>
      )}
    </fieldset>
  )
}

// 資料（ノート・話し合い・表）。資料の空欄【Ⅰ】は、そのまま見せる。
function Material({ material }) {
  if (material.kind === 'table') {
    return (
      <figure className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-material={material.id}>
        <figcaption className="text-sm font-extrabold leading-relaxed text-ink">{material.title}</figcaption>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-sm font-bold text-ink/80">
            <thead>
              <tr>
                {material.header.map((cell) => (
                  <th key={cell} className="border border-slate-200 bg-sky-50 px-2 py-1.5 text-left text-xs font-extrabold text-sky-800">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {material.rows.map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell, index) => (
                    <td key={index} className="border border-slate-200 px-2 py-1.5">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    )
  }
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200" data-gendai-material={material.id}>
      <p className="text-sm font-extrabold text-ink">{material.title}</p>
      <ul className="mt-2 space-y-1.5">
        {material.lines.map((line) => (Array.isArray(line) ? (
          <li key={line.join('|')} className="flex gap-2 text-sm font-bold leading-relaxed text-ink/80">
            <span className="shrink-0 font-black text-sky-700">{line[0]}</span>
            <span className="min-w-0">{line[1]}</span>
          </li>
        ) : (
          <li key={line} className="text-sm font-bold leading-relaxed text-ink/80">{line}</li>
        )))}
      </ul>
    </div>
  )
}

// 段落の番号は、文章のまとまり（【文章Ⅰ】など）ごとに①から数える。
function paragraphNumbers(passage, paragraphs) {
  let number = 0
  return paragraphs.map((paragraph) => {
    if (passage.sentences[paragraph[0].index].section) number = 0
    number += 1
    return number
  })
}

// 本文を読む画面の4段（requests/2026-12-18-gendai-reading-structure.json。利用者の確認で「4段にまとめる」）。
// 英語の長文の①〜⑥と同じ部品で、①準備（読む前の道具）②本文（何も書きこんでいない問題文）③構造（マークを書きこんだ本文と、読み取り方・図・要旨）
// ④問題（答え合わせと図解）。画面下部の枠の「段」と、本文を左右に払う操作で切り替える。
export const GENDAI_STEP_IDS = Object.freeze(['prep', 'words', 'svoc', 'check'])
export const GENDAI_STEP_LABELS = Object.freeze({ prep: '準備', words: '本文', svoc: '構造', check: '問題' })
const readGendaiStep = (value) => readReadingStep(value, 'words', GENDAI_STEP_IDS)

// 押した語の意味（国語アプリの語彙の見出し語）。本文の下に重ねて出し、×で閉じる。
function WordCard({ id, onClose }) {
  const item = getKokugoVocab(id)
  if (!item) return null
  return (
    <div className="sticky bottom-2 z-10 mt-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-sky-200" data-gendai-word-card={id}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-extrabold text-ink">
            {item.title}
            {item.yomi && <span className="ml-1.5 text-xs font-bold text-ink/45">{item.yomi}</span>}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-relaxed text-ink/75">{item.meaning}</p>
        </div>
        <IconButton onClick={onClose} aria-label="意味を閉じる">
          <Close size={18} />
        </IconButton>
      </div>
    </div>
  )
}

// 次の本文へ進むと同じ画面のまま params だけが変わるので、本文ごとに中身を作り直す。
export function GendaiLessonScreen() {
  const passageId = useStore((state) => state.params.passageId)
  return <GendaiLesson key={passageId ?? ''} passageId={passageId} />
}

function GendaiLesson({ passageId }) {
  const navigate = useStore((state) => state.navigate)
  const back = useStore((state) => state.back)
  const markReadingDone = useStore((state) => state.markReadingDone)
  const recordContentQuizResult = useStore((state) => state.recordContentQuizResult)
  const passage = getGendaiPassage(passageId)
  const initial = useRef(readDraft(passageId)).current
  const [answers, setAnswers] = useState(initial.answers)
  const [typed, setTyped] = useState(initial.typed)
  // 解説を閉じた問題（問題の名前 → true）。答えた直後は開いている。
  const [closed, setClosed] = useState(initial.closed)
  const recorded = useRef(initial.checked)
  const questionsRef = useRef(null)
  const passageBoxRef = useRef(null)
  const [step, setStep] = useScreenParam('readingView', readGendaiStep)
  const [tappedWord, setTappedWord] = useState(null)
  const [shownMarks, setShownMarksState] = useState(rememberedMarks)
  const setShownMarks = (next) => {
    rememberedMarks = Object.freeze(next)
    setShownMarksState(rememberedMarks)
  }
  // 記号・括弧・波線の出し入れは、画面下部の枠の「記号」の欄へ描く。枠のないサーバー描画（テスト）では、凡例の下にそのまま描く。
  const dock = useStudyDock()
  // マークを書きこんだ本文は③構造だけなので、出し入れの欄も③構造のあいだだけ出す（requests/2026-12-26-gendai-plain-text-structure.json）。
  useLayoutEffect(() => (step === 'svoc' ? registerGendaiMarks() : undefined), [step])
  const markTools = <DiscourseMarkDockTools shown={shownMarks} onChange={setShownMarks} />
  const dockedMarkTools = dock.gendaiMarksSlot
    ? createPortal(markTools, dock.gendaiMarksSlot)
    : (typeof window === 'undefined' ? markTools : null)
  const lessons = passage?.lessons ?? []
  // 全問を答え終えたら、点数を出し、読んだ本文として記録する。
  const checked = lessons.length > 0 && lessons.every((lesson) => answers[gendaiLessonKey(lesson)] != null)

  // つなぎの語の図形を、本文の箱の上に重ねて描く（幅が変わって行が折り返し直したら描き直す）。
  useLayoutEffect(() => {
    const box = passageBoxRef.current
    if (!box) return undefined
    const draw = () => {
      placeVerticalLabels(box)
      drawDiscourseMarks(box)
    }
    draw()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(draw)
    observer.observe(box)
    // 書体が遅れて届くと、箱の大きさが変わらないまま字の場所だけが動くことがある。届いたら描き直す。
    document.fonts?.addEventListener?.('loadingdone', draw)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', draw)
    }
  })

  useEffect(() => {
    if (passage) writeDraft(passage.id, { answers, typed, closed, checked })
  }, [answers, typed, closed, checked, passage])

  useEffect(() => {
    if (!passage || !checked || recorded.current) return
    recorded.current = true
    markReadingDone(passage.id)
  }, [checked]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!passage) {
    return (
      <VerticalScreen>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
          <p className="font-bold text-ink/50">本文が見つかりませんでした。</p>
          <Button onClick={back}>戻る</Button>
        </div>
      </VerticalScreen>
    )
  }

  const paragraphs = gendaiParagraphs(passage)
  const discourse = gendaiDiscourseMarks(passage)
  const numbers = paragraphNumbers(passage, paragraphs)
  const answeredCount = lessons.filter((lesson) => answers[gendaiLessonKey(lesson)] != null).length
  const correctCount = lessons.filter((lesson) => gendaiIsCorrect(lesson, answers[gendaiLessonKey(lesson)])).length
  // 次の本文は、同じコースの中で進む。
  const coursePassages = gendaiPassagesForCourse(passage.course)
  const nextPassage = coursePassages[coursePassages.findIndex((item) => item.id === passage.id) + 1] ?? null

  // 選んだ（抜き出しは「答える」を押した）問題は、その場で答え合わせし、問題ごとの結果を記録する。
  const choose = (lesson, value) => {
    const key = gendaiLessonKey(lesson)
    if (answers[key] != null || value == null) return
    setAnswers((current) => ({ ...current, [key]: value }))
    playAnswerSound(gendaiIsCorrect(lesson, value))
    // 最後の問題に答えたら、続けて完了の音。
    if (lessons.every((item) => item === lesson || answers[gendaiLessonKey(item)] != null)) playCompleteSoon()
    recordContentQuizResult(GENDAI_QUIZ_DOMAIN, gendaiQuestionId(passage, lesson), gendaiIsCorrect(lesson, value) ? 1 : 0, 1)
  }

  const type = (lesson, value) => {
    setTyped((current) => ({ ...current, [gendaiLessonKey(lesson)]: value }))
  }

  // まだ答えていない最初の問題へ送る。
  const goToNextQuestion = () => {
    const next = lessons.find((lesson) => answers[gendaiLessonKey(lesson)] == null)
    const target = next ? document.querySelector(`[data-gendai-question="${gendaiQuestionId(passage, next)}"]`) : null
    scrollToStart(target ?? questionsRef.current, { smooth: true })
  }

  const retry = () => {
    recorded.current = false
    setAnswers({})
    setTyped({})
    setClosed({})
    scrollToStart(questionsRef.current, { smooth: true })
  }

  // 段落の並び。②本文は書きこみなし、③構造はマークを書きこんだ本文（段落のまとまりごとに呼ぶ）。
  const renderParagraphs = (from, to, marked) => paragraphs.slice(from - 1, to).map((paragraph, offset) => {
    const paragraphIndex = from - 1 + offset
    const first = passage.sentences[paragraph[0].index]
    return (
      <div key={paragraphIndex} className="space-y-2">
        {first.section && (
          <p className={cx('pt-1 text-sm font-black', marked ? 'text-sky-800' : 'text-ink')} data-gendai-section={first.section}>
            {`【${first.section}】`}
            {first.sectionNote && <span className="ml-1 text-xs font-bold text-ink/50">{first.sectionNote}</span>}
          </p>
        )}
        <p className="indent-[1em]" data-reading-paragraph>
          {passage.numbered && (
            <span className={cx('mr-1 font-black', marked && 'text-sky-700')} data-gendai-paragraph-number>{PARAGRAPH_NUMBERS[numbers[paragraphIndex] - 1]}</span>
          )}
          {paragraph.map(({ index }) => (marked ? (
            <span
              key={index}
              className={cx('relative', discourse[index].key && 'gd-key')}
              data-gendai-sentence={index + 1}
              data-reading-sentence={index + 1}
              data-gendai-key={discourse[index].key ? '' : undefined}
            >
              <SentenceNumber number={index + 1} />
              {discourse[index].example && <ExampleParen side="open" />}
              <SentenceText passage={passage} index={index} checked={checked} onWord={setTappedWord} />
              {discourse[index].example && <ExampleParen side="close" />}
            </span>
          ) : (
            <span key={index} data-gendai-sentence={index + 1} data-reading-sentence={index + 1}>
              <PlainSentence passage={passage} index={index} />
            </span>
          )))}
        </p>
      </div>
    )
  })

  // ②本文：何も書きこんでいない問題文（requests/2026-12-26-gendai-plain-text-structure.json。
  // 利用者「何も書いていないまっさらな問題文を本文としなさい」）。
  const passageView = (
    <section className="space-y-2 pt-1" data-gendai-step-words>
      {passage.lead && (
        <p className="px-1 text-sm font-bold leading-relaxed text-ink/70" data-gendai-lead>{passage.lead}</p>
      )}
      {/* 本文は画面の幅いっぱいに近く並べ、行の右端をそろえる（requests/2026-12-10-gendai-passage-width.json）。 */}
      <div
        className="gd-plain-lines -mx-1 space-y-5 rounded-2xl bg-white px-3 py-5 text-justify text-base text-ink shadow-card"
        data-gendai-plain-text
      >
        {renderParagraphs(1, paragraphs.length, false)}
      </div>
      {(passage.materials ?? []).length > 0 && (
        <div className="space-y-3" data-gendai-materials>
          {passage.materials.map((material) => <Material key={material.id} material={material} />)}
        </div>
      )}
      <Button full variant="secondary" className="mt-2 min-h-12" onClick={() => setStep('svoc')} data-gendai-go-structure>
        {'③構造で、読み取り方を確かめる'} <ArrowRight size={16} />
      </Button>
    </section>
  )

  // ③構造：マークを書きこんだ本文を段落のまとまりごとに出し、そのすぐ下に読み取り方と図を置く。
  const structureView = (
    <section className="space-y-2 pt-1" data-gendai-step-structure>
      <p className="px-1 text-xs font-bold text-ink/45">
        {'文の右上の小さな数字は、図と解説で使う文の番号です。点線の語は、押すと意味が出ます。'}
      </p>
      <DiscourseMarkLegend />
      {dockedMarkTools}
      <GendaiStructure
        passage={passage}
        boxRef={passageBoxRef}
        textClassName={cx(
          !shownMarks.mark && 'dm-hide-mark',
          !shownMarks.wavy && 'gd-hide-wavy',
          !shownMarks.paren && 'gd-hide-paren',
          !shownMarks.key && 'gd-hide-key',
          !shownMarks.logic && 'gd-hide-logic',
        )}
        renderText={(from, to) => renderParagraphs(from, to, true)}
      />
      {tappedWord && <WordCard id={tappedWord} onClose={() => setTappedWord(null)} />}
    </section>
  )

  const questionsView = (
    <section className="space-y-2 pt-1" ref={questionsRef} data-gendai-step-check>
      <StepTitle step="④">ルールを使って解く</StepTitle>
      <p className="px-1 text-xs font-bold text-ink/45">
        {'選ぶと（抜き出しは「答える」を押すと）、その問題をすぐ答え合わせします。本文は②本文で読み返せます。文の番号は③構造の本文に付いています。'}
      </p>
      <div className="space-y-3">
        {lessons.map((lesson, index) => (
          <RuleQuestion
            key={gendaiLessonKey(lesson)}
            passage={passage}
            lesson={lesson}
            index={index}
            answer={answers[gendaiLessonKey(lesson)]}
            typed={typed[gendaiLessonKey(lesson)]}
            onType={(value) => type(lesson, value)}
            onChoose={(value) => choose(lesson, value)}
            open={!closed[gendaiLessonKey(lesson)]}
            onToggle={() => setClosed((current) => ({ ...current, [gendaiLessonKey(lesson)]: !current[gendaiLessonKey(lesson)] }))}
          />
        ))}
      </div>
      {checked && (
        <div className="rounded-2xl bg-sky-50 p-3 text-center" data-gendai-score={`${correctCount}/${lessons.length}`}>
          <p className="font-display text-lg font-extrabold text-sky-800">{correctCount}/{lessons.length}問 正解</p>
          <p className="text-xs font-bold text-sky-700/70">読んだ本文として記録しました</p>
        </div>
      )}
      <div className="pt-1">
        {checked ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" className="min-h-12" onClick={retry}>
              <Refresh size={16} /> 解き直す
            </Button>
            <Button
              className="min-h-12"
              onClick={() => (nextPassage
                ? navigate('gendaiLesson', { passageId: nextPassage.id })
                : navigate('gendaiHome', { course: passage.course }))}
            >
              {nextPassage ? '次の本文へ' : '一覧へ'} <ArrowRight size={18} />
            </Button>
          </div>
        ) : (
          <Button full size="lg" onClick={goToNextQuestion} data-gendai-progress={`${answeredCount}/${lessons.length}`}>
            {`まだ答えていない問題へ（${answeredCount}/${lessons.length}問）`}
            <ArrowRight size={18} />
          </Button>
        )}
      </div>
    </section>
  )

  const prepView = (
    <div className="space-y-3 pt-1" data-gendai-step-prep>
      <GendaiPrepGuide passage={passage} onOpenRules={() => navigate('gendaiRules', { course: passage.course })} />
      <Button full size="lg" onClick={() => setStep('words')} data-gendai-prep-read>
        {'②本文を読む'} <ArrowRight size={18} />
      </Button>
    </div>
  )

  return (
    <div className="flex h-full flex-col" data-gendai-lesson={passage.id}>
      <RailSlot>
        <header
          className="flex items-center gap-1 px-2 py-2.5"
          style={{ background: `linear-gradient(to bottom, ${GENDAI_COLOR}22, transparent)` }}
        >
          <IconButton onClick={back} aria-label="閉じる">
            <Close size={22} />
          </IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-base font-extrabold text-ink">{passage.title}</h1>
            <p className="truncate text-xs font-bold text-ink/50">{passage.subkind}</p>
            <ExamReference name={GENDAI_TRACKS[passage.track].reference} className="" />
          </div>
          <button
            type="button"
            onClick={() => navigate('gendaiRules', { course: passage.course })}
            className="flex shrink-0 items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-700"
          >
            <Lightbulb size={13} /> ルール
          </button>
        </header>
      </RailSlot>

      <ReadingSteps
        step={step}
        onStepChange={(next) => { setTappedWord(null); setStep(next) }}
        stepIds={GENDAI_STEP_IDS}
        stepLabels={GENDAI_STEP_LABELS}
        discourseTools={false}
        scrollKey="gendaiLesson"
        vertical
        prep={prepView}
        renderText={(view) => (view === 'svoc' ? structureView : passageView)}
        check={questionsView}
      />
    </div>
  )
}
