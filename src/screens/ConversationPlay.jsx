import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSessionState } from '../lib/useSessionResume.js'
import { createPortal } from 'react-dom'
import { useContentSettings, useStore } from '../store/useStore.js'
import { conversationEpisode, conversationStay, conversationTopic } from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../data/conversation/people.js'
import { CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { conversationSide } from '../data/conversation/sides.js'
import {
  advanceSession,
  answerGrade,
  answerSession,
  finishSession,
  flowSession,
  linkOf,
  linkSession,
  pickIndex,
  pickReviewOf,
  pickSession,
  reviewOf,
  sessionAnswered,
  sessionBlocks,
  sessionComplete,
  sessionEntry,
  sessionLength,
  sessionLinking,
  sessionPlayable,
  sessionQuestions,
  sessionStep,
  shownChoices,
  startPractice,
  trailReport,
  trailSoFar,
} from '../lib/conversationStory.js'
import { registerConversation } from '../lib/studyDock.js'
import { playAnswerSound, playResultSound } from '../lib/soundEffects.js'
import { LoadMoreButton } from '../components/LoadMoreButton.jsx'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { useStudyDock } from '../components/WordBookSlot.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, ProgressBar, cx } from '../components/ui.jsx'
import { ArrowRight, ChevronDown } from '../components/Icons.jsx'
import { conversationPersonLabel, conversationSessionTitle } from './Conversation.jsx'
import { ExamReference } from '../components/ExamReference.jsx'
import { CONVERSATION_REFERENCES } from '../data/exam-references/english.js'

// 会話表現の会話の画面。せりふが上から積み上がり、下で3〜5つの言い方から選ぶ。
// 選んだ言い方で相手の返事が変わり、惜しい・ちがう言い方でも、相手が会話を続けてくれる（lib/conversationStory.js）。
// 自分の応答の吹き出しは、正しい＝緑・どちらとも言えない（惜しい）＝黄・誤り＝赤にし、押すと解説を開く。解説を常には出さない。場面の終わりには、どれも正しい3つの言い方から気持ちで選ぶ。
// 答えると、進むボタンを押さなくても、相手の返事と次のせりふが間をおいて1つずつ出る。会話が変わっても、前の会話は上に残る。
// 選ぶ欄は、いつも画面の下の同じ高さの所にある。相手が話している間は、次の選択肢を薄く見せて、話し終わると押せる。入りきらない選択肢は、欄の中を送って見る。
// 和訳は、せりふの吹き出しを押したときだけ、そのせりふに出る。
// 会話が終わると、相手が「このあと、どうするの？」とたずねる。選んだ答えのとおりに次の会話が始まり、「終わる」を押すまで続く。
// 会話の題・進み具合・「終わる」は、画面下部の枠の「会話」の欄に出す。
// 「終わる」で中断すると、それまでの会話の全部で学んだこと（表現・言い直したい言い方・ぴったりに答えた会話・相手の気持ち）をまとめて見せる。
// 「終わる」を押さずに離れたときは、入口の「ここまでのまとめ」（params.summary）から同じまとめを見て、会話の続きへ戻れる。

// 自分の応答の色：正しい＝緑、どちらとも言えない＝黄、誤り＝赤。label は、うすい地の上に書く出来の名前の色。
const TONES = Object.freeze({
  best: { text: 'ぴったりの言い方', color: '#047857', label: '#047857' },
  okay: { text: '通じるけれど、この場面では惜しい', color: '#facc15', label: '#92400e' },
  miss: { text: '伝わる意味がちがう', color: '#dc2626', label: '#b91c1c' },
})
const SLOW_RATE = 0.6
const PAST_TALKS = 3 // 上に残しておく、前の会話の数
const untouched = (session) => Boolean(session) && session.cursor === 0 && session.answers.length === 0

/** 次のせりふを出すまでの間（ミリ秒）。長いせりふのあとほど、読む時間をとる。 */
function pauseAfter(block) {
  if (!block || block.type === 'title') return 300
  if (block.type === 'picked') return 1200
  if (block.type === 'mine') return 700
  return 600 + Math.min(1600, (block.en ?? '').length * 18 + (block.en ? 0 : block.ja.length * 25))
}

/** 1つの会話を、題とせりふの並びにする。前の会話も同じ形で上に残す。 */
function talkLines(number, session, story) {
  const title = session.kind === 'practice' ? [] : [{ key: 'title', type: 'title', ja: talkTitle(session) }]
  return [...title, ...sessionBlocks(session, story).filter(({ type }) => type !== 'answered')]
    .map((block) => ({ id: `${number}:${block.key}`, number, session, block }))
}

const newSeed = () => 1 + Math.floor(Math.random() * 9000)

/** 場所と場面の題。題に場所の名前が入っていれば、場所は重ねない。 */
const sceneTitle = (episode) => {
  const place = CONVERSATION_PLACES[episode.place]
  return episode.title.includes(place) ? episode.title : `${place}・${episode.title}`
}

const talkTitle = (session) => (session.kind === 'scene' ? sceneTitle(conversationEpisode(session.episode))
  : session.kind === 'side' ? sceneTitle(conversationSide(session.side))
    : conversationSessionTitle(session))

/** せりふの吹き出し。押すと和訳が開く。選んだ応答の吹き出しは、解説（children）もいっしょに開く。 */
function Bubble({ block, showName, slow, open, onToggle, children }) {
  if (block.type === 'scene') {
    return <p className="mx-auto max-w-[92%] py-1 text-center text-xs font-bold leading-relaxed text-ink/60" data-conversation-narration>{block.ja}</p>
  }
  const mine = block.type === 'mine'
  const dark = mine && block.tone !== 'okay'
  const person = CONVERSATION_PEOPLE[block.who]
  return (
    <div className={cx('flex flex-col', mine ? 'items-end' : 'items-start')} data-conversation-line={block.who}>
      {showName && (
        <p className="mb-0.5 px-1 text-[11px] font-extrabold text-ink/55">
          {mine ? 'あなた' : `${person.name}（${person.role}）`}
        </p>
      )}
      <div className={cx('flex max-w-[92%] items-end gap-1.5', mine && 'flex-row-reverse')} data-speech-group>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className={cx('flex min-h-11 min-w-0 items-center gap-2 rounded-2xl px-3.5 py-2.5 text-left active:opacity-85',
            mine ? 'rounded-tr-md' : 'rounded-tl-md bg-white shadow-sm', dark ? 'text-white' : 'text-ink', mine && !block.tone && 'bg-brand-600')}
          style={block.tone ? { backgroundColor: TONES[block.tone].color } : undefined}
          data-conversation-bubble
          data-conversation-tone={block.tone}
        >
          <span className="min-w-0">
            <span className="block text-english font-bold leading-relaxed" lang="en">{block.en}</span>
            {open && <span className={cx('mt-1 block text-xs font-bold leading-relaxed', dark ? 'text-white' : mine ? 'text-ink/80' : 'text-ink/60')} data-conversation-ja>{block.ja}</span>}
          </span>
          <ChevronDown size={16} className={cx('shrink-0 transition-transform', !dark && (mine ? 'text-ink/70' : 'text-ink/40'), open && 'rotate-180')} />
        </button>
        <SpeakButton text={block.en} size="sm" title="会話の読み上げ" />
      </div>
      {slow && !mine && (
        <span className="mt-1 inline-flex items-center gap-1.5 pl-1 text-[11px] font-extrabold text-brand-700" data-conversation-slow data-speech-group>
          <SpeakButton text={block.en} size="sm" rate={SLOW_RATE} title="ゆっくり読み上げ" />
          ゆっくり
        </span>
      )}
      {open && children}
    </div>
  )
}

/** そう言われた相手の気持ち。 */
function Thought({ person, text }) {
  return (
    <p className="rounded-xl bg-white px-3 py-2 text-xs font-bold leading-relaxed text-ink/80" data-conversation-thought={person}>
      <span className="font-extrabold text-brand-700">{`${conversationPersonLabel(person)}の気持ち`}</span>
      {`（${text}）`}
    </p>
  )
}

/** 気持ちの選択のあと：相手の気持ちと、ほかの言い方だったときの気持ち。 */
function PickReview({ session, index, open, onToggle }) {
  const { partner, said, others, expressions } = pickReviewOf(session, index)
  return (
    <section className="space-y-2 rounded-2xl bg-slate-100 p-2.5" data-conversation-picked={index}>
      <Thought person={partner} text={said.thought} />
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-9 w-full items-center gap-2 px-1 text-left" data-conversation-other-thoughts>
        <span className="min-w-0 flex-1 text-xs font-extrabold text-ink/70">ほかの言い方だったら</span>
        <ChevronDown size={16} className={cx('shrink-0 text-ink/40 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <>
          {others.map((row) => (
            <div key={row.en} className="space-y-1.5 rounded-xl bg-white/60 p-2" data-conversation-other>
              <p className="px-1 text-english font-bold leading-snug text-ink" lang="en">{row.en}</p>
              <p className="px-1 text-xs font-bold leading-relaxed text-ink/60">{row.ja}</p>
              <Thought person={partner} text={row.thought} />
            </div>
          ))}
          <p className="px-1 text-xs font-bold leading-relaxed text-ink/60" data-conversation-used>
            {'使った表現：'}
            {expressions.map((item, at) => (
              <span key={item.id}>{at > 0 && '／'}<span lang="en" className="text-english">{item.en}</span>{`（${item.ja}）`}</span>
            ))}
          </p>
        </>
      )}
    </section>
  )
}

/** 選んだ応答の吹き出しを押すと開く解説の枠。出来の名前と、その理由。 */
function ReviewBox({ tone, why, children, ...props }) {
  return (
    <section className="mt-1.5 w-full space-y-2 rounded-2xl bg-slate-100 p-2.5" data-conversation-review {...props}>
      <div className="px-1">
        <p className="text-sm font-extrabold" style={{ color: TONES[tone].label }}>{TONES[tone].text}</p>
        {why && <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/80">{why}</p>}
      </div>
      {children}
    </section>
  )
}

/** 言い方の一覧（英文・和訳・理由）。 */
function Wordings({ title, rows, ...props }) {
  return (
    <div className="px-1" {...props}>
      <p className="text-xs font-extrabold" style={{ color: TONES.best.label }}>{title}</p>
      {rows.map((row) => (
        <div key={row.en} className="mt-0.5">
          <p className="text-english font-bold leading-snug text-ink" lang="en">{row.en}</p>
          <p className="text-xs font-bold leading-relaxed text-ink/60">{row.ja}</p>
          {row.why && <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/80">{row.why}</p>}
        </div>
      ))}
    </div>
  )
}

/** 問題への応答の解説：理由・相手の気持ち・ぴったりの言い方（ぴったりのときは、ほかにもあれば）。 */
function AnswerReview({ session, block }) {
  const { choices, partner } = reviewOf(session, block.review)
  const said = choices.find((choice) => choice.key === block.said)
  const best = choices.filter((choice) => choice.grade === 'best' && choice !== said)
  return (
    <ReviewBox tone={block.tone} why={said.why}>
      {said.thought && <Thought person={partner} text={said.thought} />}
      {best.length > 0 && <Wordings title={block.tone === 'best' ? 'ほかのぴったりの言い方' : best.length > 1 ? 'どれもぴったりの言い方' : 'ぴったりの言い方'} rows={best} data-conversation-best />}
    </ReviewBox>
  )
}

/** 気持ちで選んだ言い方の解説。相手の気持ちとほかの言い方は、すぐ下の欄にある。 */
function PickNote({ session, index }) {
  const { expressions } = pickReviewOf(session, index)
  return (
    <ReviewBox tone="best" why="3つとも正しい言い方で、どれを選ぶかで伝わる気持ちが変わる。">
      <Wordings title="使った表現" rows={expressions} />
    </ReviewBox>
  )
}

/** 次の会話を選んだ返事の解説。 */
function LinkNote({ link }) {
  return (
    <ReviewBox tone="best" why={`3つとも正しい返事で、この返事は「${linkLabel(link.said)}」。`}>
      <Wordings title="ほかの返事" rows={link.others.map(({ en, ja }) => ({ en, ja }))} />
    </ReviewBox>
  )
}

/** 「考える時間をもらう」の手がかり：使う言い方の働きと、頭文字・語数。 */
function thinkingHint(session) {
  const { expressions, choices } = reviewOf(session, session.cursor)
  const lettersOf = (text) => text.match(/[A-Za-z][A-Za-z'’]*/g) ?? []
  if (!expressions.length) {
    return choices.filter((choice) => choice.grade === 'best').map(({ en }) => `${lettersOf(en)[0][0].toUpperCase()} で始まる${lettersOf(en).length}語`).join('／')
  }
  return expressions.map((item) => {
    const words = item.en.replaceAll('~', '').match(/[A-Za-z][A-Za-z'’]*/g) ?? []
    return `${CONVERSATION_FUNCTIONS[item.fn].label}言い方・${words[0]?.[0].toUpperCase() ?? ''} で始まる${words.length}語`
  }).join('／')
}

function SkillButton({ children, onClick, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-9 rounded-full border border-brand-200 bg-white px-3 text-xs font-extrabold text-brand-700 active:bg-brand-50"
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * 選ぶ欄。会話が進んでも、出たり消えたり、高さが変わったりしない。入りきらない分は、欄の中を送って見る。
 * 中身（content）が変わったら、欄の始まりから見せる。下に続きがある間は、下のふちに印を出す。
 */
function AnswerPanel({ content, ready, children }) {
  const box = useRef(null)
  const [more, setMore] = useState(false)
  const measure = () => {
    const { scrollTop, scrollHeight, clientHeight } = box.current
    setMore(scrollHeight - clientHeight - scrollTop > 8)
  }
  useLayoutEffect(() => { box.current.scrollTop = 0 }, [content])
  useLayoutEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box.current)
    observer.observe(box.current.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="relative h-[42%] shrink-0 border-t border-slate-200 bg-white" data-conversation-panel={ready ? 'ready' : 'waiting'}>
      <div ref={box} onScroll={measure} className="h-full overflow-y-auto overscroll-contain" data-conversation-answers>
        <fieldset disabled={!ready} className={cx('m-0 min-w-0 space-y-2 border-0 px-3 py-2.5 transition-opacity', !ready && 'opacity-45')}>
          {children}
        </fieldset>
      </div>
      {more && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-9 items-end justify-center bg-gradient-to-t from-white to-transparent pb-0.5" data-conversation-more>
          <ChevronDown size={18} className="text-brand-700" />
        </span>
      )}
    </div>
  )
}

/**
 * 会話の題・進み具合・「終わる」。画面下部の枠の「会話」の欄へ描き、会話の画面の上には何も置かない。
 * 高さは枠のほかの欄（見出し1行＋操作1行）と同じにし、読み上げの欄が増えても、選ぶ欄の場所が動かないようにする。
 */
function TalkDock({ title, place, value, onStop }) {
  const { conversationSlot } = useStudyDock()
  useLayoutEffect(() => registerConversation(), [])
  if (!conversationSlot) return null
  return createPortal(
    <section className="px-3 py-1" aria-label="会話の進み具合" data-conversation-dock>
      <div className="mb-1 flex h-8 min-w-0 items-center gap-2">
        <h1 className="min-w-0 flex-1 truncate text-sm font-extrabold text-ink">{title}</h1>
        <p className="max-w-[55%] shrink-0 truncate text-xs font-bold text-ink/60" data-conversation-place>{place}</p>
      </div>
      <div className="flex min-h-11 items-center gap-3">
        <ProgressBar value={value} className="min-w-0 flex-1" />
        <button
          type="button"
          onClick={onStop}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-slate-100 px-5 text-sm font-extrabold text-ink/70 active:bg-slate-200"
          data-conversation-stop
        >
          終わる
        </button>
      </div>
    </section>,
    conversationSlot,
  )
}

const RETRY_LIMIT = 20 // 一度に言い直す問いの数
const PAGE = 20
const OPEN_ROWS = 10 // これより長い一覧は、閉じておく

/** つなぎの答えを選ぶと、どう変わるか。 */
function linkLabel({ how, next }) {
  if (how === 'part') return '別れて、別の人に会う'
  if (how === 'topic') return `話題を変える（${conversationTopic(next.id).title}）`
  const { place } = next.kind === 'side' ? conversationSide(next.id) : conversationEpisode(next.id)
  if (how === 'tell') return `その日のことを話す（${CONVERSATION_PLACES[place]}）`
  return place === 'phone' || place === 'message' ? `${CONVERSATION_PLACES[place]}をする` : `場所を変える（${CONVERSATION_PLACES[place]}）`
}

/** 結果の中の一覧。長いときは閉じておき、押すと開く。main は、長くても最初から開く一覧。 */
function ReportList({ id, title, rows, main = false, children }) {
  const [open, setOpen] = useState(main || rows.length <= OPEN_ROWS)
  const [shown, setShown] = useState(PAGE)
  if (!rows.length) return null
  return (
    <section className="space-y-2" data-conversation-list={id} data-count={rows.length}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-11 w-full items-center gap-2 px-1 text-left">
        <span className="min-w-0 flex-1 text-sm font-extrabold text-ink/70">{title}</span>
        <span className="text-[11px] font-bold text-ink/50">{rows.length}</span>
        <ChevronDown size={16} className={cx('shrink-0 text-ink/40 transition-transform', open && 'rotate-180')} />
      </button>
      {open && rows.slice(0, shown).map(children)}
      {open && rows.length > shown && (
        <LoadMoreButton count={shown} onMore={() => setShown((value) => value + PAGE)}>{`残り${rows.length - shown}件を表示`}</LoadMoreButton>
      )}
    </section>
  )
}

/** 英文と和訳と読み上げ。 */
function ReportLine({ line, className }) {
  return (
    <div className={cx('flex items-start gap-2', className)} data-speech-group>
      <SpeakButton text={line.en} size="sm" title="会話の読み上げ" />
      <p className="min-w-0 flex-1">
        <span className="block text-english font-bold leading-snug text-ink" lang="en">{line.en}</span>
        <span className="block text-xs font-bold leading-relaxed text-ink/60">{line.ja}</span>
      </p>
    </div>
  )
}

/** 学んだ表現の1行。押すと、使い方と、会話に出てきた文が開く。 */
function LearnedRow({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl bg-white px-3 py-2.5 shadow-sm" data-conversation-learned={item.id}>
      <div className="flex items-start gap-2" data-speech-group>
        <SpeakButton text={item.en.replaceAll('~', '…')} size="sm" title="表現の読み上げ" />
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-11 min-w-0 flex-1 items-start gap-2 text-left">
          <span className="min-w-0 flex-1">
            <span className="block text-english font-extrabold leading-snug text-ink" lang="en">{item.en}</span>
            <span className="block text-xs font-bold text-ink/60">{item.ja}</span>
          </span>
          {item.waiting && <span className="shrink-0 pt-1 text-[11px] font-extrabold text-amber-700">言い直す</span>}
          <ChevronDown size={16} className={cx('mt-1 shrink-0 text-ink/40 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {open && (
        <div className="mt-2 space-y-2 rounded-xl bg-slate-100 p-2.5" data-conversation-usage>
          <p className="text-xs font-bold leading-relaxed text-ink/80">{item.note}</p>
          {item.example && <ReportLine line={item.example} />}
        </div>
      )}
    </div>
  )
}

/** ぴったりでなかった問い：相手のせりふ・自分の言い方・ぴったりの言い方と、その理由。 */
function CorrectionCard({ item }) {
  const { goal, grade, cue, said, best } = item
  return (
    <div className="space-y-2 rounded-2xl bg-white px-3 py-3 shadow-sm" data-conversation-correction={item.id}>
      <p className="text-sm font-extrabold leading-snug text-ink">{goal}</p>
      <ReportLine line={cue} />
      {said ? (
        <div className="rounded-xl bg-slate-100 px-2.5 py-2">
          <p className="text-xs font-extrabold" style={{ color: TONES[grade].label }}>{`あなた：${TONES[grade].text}`}</p>
          <p className="text-english font-bold leading-snug text-ink" lang="en">{said.en}</p>
          <p className="text-xs font-bold leading-relaxed text-ink/60">{said.ja}</p>
          {said.why && <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/80">{said.why}</p>}
        </div>
      ) : grade === 'unknown' && (
        <p className="rounded-xl bg-slate-100 px-2.5 py-2 text-xs font-extrabold text-ink/60">あなた：わからない</p>
      )}
      <Wordings title={best.length > 1 ? 'どれもぴったりの言い方' : 'ぴったりの言い方'} rows={best} />
    </div>
  )
}

/** 中断したときのまとめ：続けた会話の全部で学んだこと。paused は、「終わる」を押さずに離れた会話のここまでのまとめ。 */
function Report({ report, practice, paused, onLeave, onRetry, onContinue }) {
  const retry = report.missed.slice(-RETRY_LIMIT)
  return (
    <div className="space-y-4 px-4 pb-6 pt-4" data-conversation-report={practice ? 'practice' : paused ? 'paused' : 'trail'}>
      <section className="rounded-3xl bg-white p-5 text-center shadow-card">
        <h1 className="font-display text-xl font-extrabold text-ink">{paused ? 'ここまでに学んだこと' : '学んだことのまとめ'}</h1>
        <p className="mt-1 text-sm font-extrabold text-brand-700" data-conversation-talks={report.talks}>
          {`${practice ? '選んだ表現の練習' : `${report.talks}つの会話`}${report.expressions.length ? `で、表現を${report.expressions.length}個学んだ` : 'をした'}`}
        </p>
        {report.best + report.okay + report.miss > 0 && (
          <p className="mt-1 text-xs font-bold text-ink/60" data-conversation-counts>{`ぴったり ${report.best}・惜しい ${report.okay}・言い直し ${report.miss}`}</p>
        )}
        {report.places.length > 0 && (
          <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-xs font-extrabold leading-relaxed text-brand-700" data-conversation-visited>
            {`行った場所：${report.places.map((place) => CONVERSATION_PLACES[place]).join('・')}`}
          </p>
        )}
      </section>

      <ReportList id="expressions" title="学んだ表現" rows={report.expressions} main>
        {(item, index) => (
          <div key={item.id} className="space-y-1.5">
            {report.expressions[index - 1]?.fn !== item.fn && <h2 className="px-1 pt-1 text-xs font-extrabold text-brand-700">{CONVERSATION_FUNCTIONS[item.fn].label}</h2>}
            <LearnedRow item={item} />
          </div>
        )}
      </ReportList>

      <ReportList id="corrections" title="言い直したい言い方" rows={report.corrections} main>
        {(item) => <CorrectionCard key={item.id} item={item} />}
      </ReportList>

      <ReportList id="replies" title="ぴったりに答えた会話" rows={report.replies}>
        {(item) => (
          <div key={item.id} className="space-y-2 rounded-2xl bg-white px-3 py-2.5 shadow-sm" data-conversation-reply={item.id}>
            <ReportLine line={item.cue} />
            <ReportLine line={item.said} className="border-t border-slate-100 pt-2" />
          </div>
        )}
      </ReportList>

      <ReportList id="feelings" title="相手の気持ち" rows={report.feelings}>
        {(item, index) => (
          <div key={`${item.key}-${index}`} className="rounded-2xl bg-white py-1.5 shadow-sm">
            <p className="px-3 pt-1.5 text-english font-bold leading-snug text-ink" lang="en">{item.said.en}</p>
            <Thought person={item.partner} text={item.said.thought} />
          </div>
        )}
      </ReportList>

      <div className="grid grid-cols-2 gap-2.5">
        {paused ? (
          <Button variant="secondary" disabled={!onContinue} onClick={onContinue} data-conversation-resume>会話を続ける</Button>
        ) : (
          <Button variant="secondary" disabled={!retry.length} onClick={() => onRetry(retry)} data-conversation-retry>
            {retry.length ? `言い直す（${retry.length}問）` : '言い直しなし'}
          </Button>
        )}
        <Button onClick={onLeave} data-conversation-leave>戻る</Button>
      </div>
    </div>
  )
}

export function ConversationPlayScreen() {
  const params = useStore((state) => state.params)
  const returnTo = useStore((state) => state.returnTo)
  const story = useStore((state) => state.conversationStory)
  const setStory = useStore((state) => state.setConversationStory)
  const recordAnswer = useStore((state) => state.recordConversationAnswer)
  const settings = useContentSettings()
  // 一覧で選んだ表現の練習は、途中の会話を消さないように、この画面だけで持つ。
  const [practice, setPractice] = useSessionState('practice', () => (Array.isArray(params.ids) && params.ids.length ? startPractice(params.ids, { seed: newSeed() }) : null))
  const [finished, setFinished] = useSessionState('finished', () => (params.summary ? { report: trailReport(trailSoFar(story)), paused: true } : null)) // { report, practice, paused }
  const [openRows, setOpenRows] = useSessionState('openRows', {}) // 押して開いた吹き出し（和訳・解説）と、ほかの言い方の欄
  const [meaning, setMeaning] = useState(null)
  const [thinking, setThinking] = useState(null)
  const [past, setPast] = useSessionState('past', []) // 続けて話した前の会話。上へ送ると読み返せる
  const [talkNumber, setTalkNumber] = useSessionState('talkNumber', 0)
  const [shown, setShown] = useSessionState('shown', () => (untouched(practice ?? story.session) ? 2 : Infinity)) // 出し終えたせりふの数
  const chat = useRef(null)
  const reading = useRef(false) // 上へ送ったり解説を開いたりして、読んでいる間は、勝手に送らない
  const saved = story.session && sessionPlayable(story.session) ? story.session : null
  const session = practice ?? saved

  const leave = () => returnTo(params.returnTo?.screen ?? 'conversation', params.returnTo?.params ?? {})

  const talk = useMemo(() => (session ? talkLines(talkNumber, session, story) : []), [talkNumber, session, story])
  const lines = useMemo(() => [...past.flat(), ...talk], [past, talk])
  const visible = Math.min(shown, lines.length)
  const ready = visible === lines.length
  const linking = Boolean(session) && sessionLinking(session)
  const link = useMemo(() => (linking ? linkOf(session, story) : null), [linking, session, story])

  // 答えたままで終えていた会話（前の版の記録）は、開いたときに続きへ進める。
  useEffect(() => {
    if (!practice && saved && sessionAnswered(saved)) setStory((state) => flowSession(state, saved, { seed: newSeed() }).story)
  }, [practice, saved, setStory])

  // 続きのせりふを、読む間をおいて1つずつ出す。
  useEffect(() => {
    if (finished || ready) return undefined
    const timer = setTimeout(() => setShown(visible + 1), pauseAfter(lines[visible - 1]?.block))
    return () => clearTimeout(timer)
  }, [finished, ready, visible, lines])

  // いちばん新しいせりふが見えるように送る。1つで画面より長いときは、その始まりを見せる。
  useEffect(() => {
    const box = chat.current
    if (!box || reading.current) return
    const last = box.querySelector('[data-conversation-newest]')
    const top = Math.min(box.scrollHeight - box.clientHeight, last ? last.offsetTop - box.offsetTop - 8 : Infinity)
    box.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [visible, ready, finished, thinking, meaning])

  if (finished) {
    return (
      <div className="h-full overflow-y-auto" data-return-scroll="conversation-report">
        {!finished.paused && <CompletionSound />}
        <Report
          {...finished}
          onLeave={leave}
          onContinue={saved ? () => setFinished(null) : undefined}
          onRetry={(ids) => {
            setPractice(startPractice(ids, { seed: newSeed() }))
            setOpenRows({})
            setPast([])
            setShown(2)
            setFinished(null)
          }}
        />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="font-display text-lg font-extrabold text-ink">会話を選んでから始めよう</p>
        <Button onClick={leave}>戻る</Button>
      </div>
    )
  }

  const answered = sessionAnswered(session)
  const complete = sessionComplete(session)
  const picking = pickIndex(session) // 気持ちの選択の番号。問題のときは -1
  const item = session.items[session.cursor]
  const counter = linking ? 'このあとのこと' : picking < 0 ? `${session.cursor + 1}/${sessionQuestions(session)}` : session.kind === 'side' ? `${picking + 1}/${sessionLength(session) - 1}` : '最後のひとこと'

  // 答えたら、進むボタンを待たずに続きへ進む。自分のせりふをすぐ出し、続きは1つずつ出す。
  const go = (next) => {
    reading.current = false
    setThinking(null)
    setMeaning(null)
    if (practice) {
      setPractice(advanceSession(next))
      setShown(lines.length + 1)
      return
    }
    const { story: after, ended } = flowSession(story, next, { seed: newSeed() })
    if (ended) {
      const kept = [...past, talkLines(talkNumber, ended, story)].slice(-PAST_TALKS)
      const dropped = past.length + 1 > PAST_TALKS ? past[0].length : 0
      setPast(kept)
      setTalkNumber(talkNumber + 1)
      setShown(lines.length + 1 - dropped)
    } else {
      setShown(lines.length + 1)
    }
    setStory(() => after)
  }

  const answer = (value) => {
    if (answered || !ready) return
    if (value === 'unknown') playResultSound('unknown')
    else playAnswerSound(answerGrade(value) === 'best')
    if (item.type === 'turn' || item.type === 'again') recordAnswer(item.id, value)
    go(answerSession(session, value))
  }

  // 吹き出しや欄を開け閉めする。いまの問いのせりふの和訳なら、続きが出たら下へ送る。前のせりふや解説を読んでいる間は、勝手に送らない。
  const toggle = (id, open, { now = false, block = 'start' } = {}) => (event) => {
    event.stopPropagation()
    const row = event.currentTarget.closest('[data-conversation-row]')
    if (!now) reading.current = true
    if (!open) requestAnimationFrame(() => row.scrollIntoView({ block }))
    setOpenRows((state) => ({ ...state, [id]: !open }))
  }

  // 「終わる」：いまの会話までを記録に入れ、それまでに続けた会話の全部をまとめて見せる。
  const stop = () => {
    if (practice) {
      setFinished({ report: trailReport([sessionEntry(session)]), practice: true })
      return
    }
    const after = finishSession(story, session, { stopped: !complete && !linking })
    setStory(() => ({ ...after, trail: [] }))
    if (after.trail.length) setFinished({ report: trailReport(after.trail), practice: false })
    else leave()
  }

  // いまの問いの始まり（now は問いの目印で、選ぶ欄の中身が変わったことも、これで分かる）。ここから下のせりふに「ゆっくり」と「意味を聞く」が効く。
  const now = linking ? 'l' : picking < 0 ? `q${session.cursor}` : `m${picking}`
  const questionStart = lines.findIndex(({ number, block }) => number === talkNumber && (block.key.startsWith(`${now}-`) || block.key === `s${session.cursor}`))

  return (
    <div className="flex h-full flex-col bg-slate-50" data-conversation-play={session.kind}>
      <div
        ref={chat}
        role="log"
        className="flex-1 space-y-3 overflow-y-auto px-3 py-3"
        data-return-scroll="conversation-play"
        data-conversation-chat
        onClick={() => { if (!ready) setShown(lines.length) }}
        onWheel={() => { reading.current = true }}
        onTouchMove={() => { reading.current = true }}
      >
        {lines.slice(0, visible).map(({ id, number, session: from, block }, index) => {
          const newest = index === visible - 1 ? { 'data-conversation-newest': true } : {}
          if (block.type === 'title') {
            return (
              <div key={id} {...newest} className="py-1 text-center">
                <p className="text-xs font-extrabold text-brand-700" data-conversation-title>{block.ja}</p>
                <ExamReference name={CONVERSATION_REFERENCES[from.episode]} className="mt-0.5" />
              </div>
            )
          }
          if (block.type === 'picked') {
            return (
              <div key={id} {...newest} className="scroll-mt-2" data-conversation-row>
                <PickReview session={from} index={block.index} open={openRows[id] === true} onToggle={toggle(id, openRows[id] === true)} />
              </div>
            )
          }
          const previous = lines[index - 1]?.block
          const current = !answered && questionStart >= 0 && index >= questionStart
          const open = openRows[id] ?? (meaning === session.cursor && current && !block.tone)
          return (
            <div key={id} {...newest} className="scroll-mt-2" data-conversation-row data-talk={number}>
              <Bubble
                block={block}
                showName={previous?.who !== block.who || previous?.type !== block.type}
                open={open}
                onToggle={toggle(id, open, { now: !block.tone && (current || index === visible - 1), block: block.tone ? 'start' : 'nearest' })}
                slow={current && settings.ttsRate > SLOW_RATE}
              >
                {block.review !== undefined && <AnswerReview session={from} block={block} />}
                {block.pick !== undefined && <PickNote session={from} index={block.pick} />}
                {block.link && <LinkNote link={block.link} />}
              </Bubble>
            </div>
          )
        })}
        {!ready && lines[visible].block.type === 'line' && (
          <p className="inline-flex gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-3 shadow-sm" aria-label="入力中" data-conversation-typing>
            {[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 animate-pulse rounded-full bg-ink/30" />)}
          </p>
        )}
      </div>

      <AnswerPanel content={[talkNumber, now, thinking === session.cursor].join(':')} ready={ready}>
        {answered ? complete && (
          <Button full size="lg" onClick={stop} data-conversation-result>
            結果を見る <ArrowRight size={18} />
          </Button>
        ) : linking ? (
          <>
            <p className="text-sm font-extrabold leading-snug text-ink" data-conversation-link>{'どう答える？ 答えたとおりに、次の会話へ進む。'}</p>
            <div className="grid gap-1.5">
              {link.answers.map((row, index) => (
                <button
                  key={row.by}
                  type="button"
                  onClick={() => go(linkSession(session, index))}
                  className="min-h-11 w-full rounded-2xl border-2 border-slate-200 bg-white px-3 py-1 text-left active:border-brand-400 active:bg-brand-50"
                  data-conversation-link-answer={row.by}
                >
                  <span className="block text-english font-bold leading-snug text-ink" lang="en">{row.en}</span>
                  {meaning === session.cursor && <span className="mt-0.5 block text-xs font-bold leading-snug text-ink/60">{row.ja}</span>}
                  <span className="mt-0.5 block text-xs font-extrabold leading-snug text-brand-700">{`→ ${linkLabel(row)}`}</span>
                </button>
              ))}
            </div>
            {meaning !== session.cursor && (
              <SkillButton onClick={() => setMeaning(session.cursor)} data-conversation-meaning>意味を聞く</SkillButton>
            )}
          </>
        ) : picking >= 0 ? (
          <>
            <p className="text-sm font-extrabold leading-snug text-ink" data-conversation-feel>{'どれも正しい言い方。伝えたい気持ちで選ぼう。'}</p>
            <div className="grid gap-1.5">
              {sessionStep(session, picking).says.map((row, index) => (
                <button
                  key={row.en}
                  type="button"
                  onClick={() => go(pickSession(session, index))}
                  className="min-h-11 w-full rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-left active:border-brand-400 active:bg-brand-50"
                  data-conversation-pick={index}
                >
                  <span className="block text-english font-bold leading-snug text-ink" lang="en">{row.en}</span>
                  {meaning === session.cursor && <span className="mt-0.5 block text-xs font-bold leading-snug text-ink/60">{row.ja}</span>}
                </button>
              ))}
            </div>
            {meaning !== session.cursor && (
              <SkillButton onClick={() => setMeaning(session.cursor)} data-conversation-meaning>意味を聞く</SkillButton>
            )}
          </>
        ) : (
          <>
            <p className="text-sm font-extrabold leading-snug text-ink" data-conversation-goal>{reviewOf(session, session.cursor).goal}</p>
            {thinking === session.cursor && (
              <p className="rounded-xl bg-hint-soft px-3 py-2 text-xs font-bold leading-relaxed text-amber-900" data-conversation-hint>{thinkingHint(session)}</p>
            )}
            <div className="grid gap-2">
              {shownChoices(session, session.cursor).map((choice) => (
                <button
                  key={choice.key}
                  type="button"
                  onClick={() => answer(choice.key)}
                  className="min-h-11 w-full rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-left text-english font-bold leading-snug text-ink active:border-brand-400 active:bg-brand-50"
                  lang="en"
                  data-conversation-choice
                >
                  {choice.en}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {item.type !== 'retry' && <UnknownChoiceButton onClick={() => answer('unknown')} className="!w-auto !py-2" />}
              {thinking !== session.cursor && (
                <SkillButton onClick={() => setThinking(session.cursor)} data-conversation-think>考える時間をもらう</SkillButton>
              )}
              {meaning !== session.cursor && (
                <SkillButton onClick={() => setMeaning(session.cursor)} data-conversation-meaning>意味を聞く</SkillButton>
              )}
            </div>
          </>
        )}
      </AnswerPanel>

      <TalkDock
        title={talkTitle(session)}
        place={session.kind === 'practice' ? conversationStay(session.stay).range : `${session.person ? `${conversationPersonLabel(session.person)}と・` : ''}${counter}`}
        value={(session.answers.length + session.picks.length + (session.link === null ? 0 : 1)) / sessionLength(session)}
        onStop={stop}
      />
    </div>
  )
}
