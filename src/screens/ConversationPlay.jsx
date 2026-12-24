import { useEffect, useMemo, useRef, useState } from 'react'
import { useContentSettings, useStore } from '../store/useStore.js'
import { conversationEpisode, conversationStay } from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../data/conversation/people.js'
import { CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { conversationSide } from '../data/conversation/sides.js'
import { CONVERSATION_SKILLS } from '../data/conversation/stays.js'
import {
  advanceSession,
  answerGrade,
  answerSession,
  conversationSkills,
  finishSession,
  openScenes,
  openSides,
  pickIndex,
  pickReviewOf,
  pickSession,
  reviewOf,
  sessionAnswered,
  sessionBlocks,
  sessionComplete,
  sessionLength,
  sessionPlayable,
  sessionQuestions,
  sessionStep,
  shownChoices,
  startPractice,
  startScene,
  startSide,
} from '../lib/conversationStory.js'
import { playAnswerSound, playResultSound } from '../lib/soundEffects.js'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, ProgressBar, cx } from '../components/ui.jsx'
import { ArrowRight, ChevronDown, Eye, EyeOff } from '../components/Icons.jsx'
import { CONVERSATION_GRADE_LABELS, conversationPersonLabel, conversationSessionTitle } from './Conversation.jsx'

// 会話表現の会話の画面。せりふが上から積み上がり、下で3〜5つの言い方から選ぶ。
// 選んだ言い方で相手の返事が変わり、惜しい・ちがう言い方でも、相手が会話を続けてくれる（lib/conversationStory.js）。
// まずい答え（惜しい・意味がちがう）は自分の吹き出しの色を変え、押すと解説を開く。解説を常には出さない。場面の終わりには、どれも正しい3つの言い方から気持ちで選ぶ。

const FAULT_LABELS = Object.freeze({
  okay: { text: '通じるけれど、この場面では惜しい', color: '#b45309' },
  miss: { text: '伝わる意味がちがう', color: '#be123c' },
})
const SLOW_RATE = 0.6
const newSeed = () => 1 + Math.floor(Math.random() * 9000)

/** 場所と場面の題。題に場所の名前が入っていれば、場所は重ねない。 */
const sceneTitle = (episode) => {
  const place = CONVERSATION_PLACES[episode.place]
  return episode.title.includes(place) ? episode.title : `${place}・${episode.title}`
}

function Bubble({ block, showName, showJa, slow, fault, open, onToggle }) {
  if (block.type === 'scene') {
    return <p className="mx-auto max-w-[92%] py-1 text-center text-xs font-bold leading-relaxed text-ink/60" data-conversation-narration>{block.ja}</p>
  }
  const mine = block.type === 'mine'
  const person = CONVERSATION_PEOPLE[block.who]
  return (
    <div className={cx('flex flex-col', mine ? 'items-end' : 'items-start')} data-conversation-line={block.who}>
      {showName && (
        <p className="mb-0.5 px-1 text-[11px] font-extrabold text-ink/55">
          {mine ? 'あなた' : `${person.name}（${person.role}）`}
        </p>
      )}
      <div className={cx('flex max-w-[92%] items-end gap-1.5', mine && 'flex-row-reverse')} data-speech-group>
        {fault ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="flex min-h-11 min-w-0 items-center gap-2 rounded-2xl rounded-tr-md px-3.5 py-2.5 text-left text-white active:opacity-85"
            style={{ backgroundColor: FAULT_LABELS[fault.grade].color }}
            data-conversation-fault={fault.grade}
          >
            <span className="min-w-0">
              <span className="block text-english font-bold leading-relaxed" lang="en">{block.en}</span>
              {showJa && <span className="mt-1 block text-xs font-bold leading-relaxed" data-conversation-ja>{block.ja}</span>}
            </span>
            <ChevronDown size={16} className={cx('shrink-0 transition-transform', open && 'rotate-180')} />
          </button>
        ) : (
          <div className={cx('min-w-0 rounded-2xl px-3.5 py-2.5', mine ? 'rounded-tr-md bg-brand-600 text-white' : 'rounded-tl-md bg-white text-ink shadow-sm')}>
            <p className="text-english font-bold leading-relaxed" lang="en">{block.en}</p>
            {showJa && <p className={cx('mt-1 text-xs font-bold leading-relaxed', mine ? 'text-white/85' : 'text-ink/60')} data-conversation-ja>{block.ja}</p>}
          </div>
        )}
        <SpeakButton text={block.en} size="sm" title="会話の読み上げ" />
      </div>
      {slow && !mine && (
        <span className="mt-1 inline-flex items-center gap-1.5 pl-1 text-[11px] font-extrabold text-brand-700" data-conversation-slow data-speech-group>
          <SpeakButton text={block.en} size="sm" rate={SLOW_RATE} title="ゆっくり読み上げ" />
          ゆっくり
        </span>
      )}
      {fault && open && <FaultReview review={fault} />}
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

/** まずい答えの吹き出しを押すと開く解説：まずい理由・相手の気持ち・ぴったりの言い方。 */
function FaultReview({ review }) {
  const label = FAULT_LABELS[review.grade]
  const [said, best] = [review.choices.find((choice) => choice.key === review.answer), review.choices.filter((choice) => choice.grade === 'best')]
  return (
    <section className="mt-1.5 w-full space-y-2 rounded-2xl bg-slate-100 p-2.5" data-conversation-review={review.id}>
      <div className="px-1">
        <p className="text-sm font-extrabold" style={{ color: label.color }}>{label.text}</p>
        <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/80">{said.why}</p>
      </div>
      <Thought person={review.partner} text={review.thought} />
      <div className="px-1" data-conversation-best>
        <p className="text-xs font-extrabold text-emerald-700">{best.length > 1 ? 'どれもぴったりの言い方' : 'ぴったりの言い方'}</p>
        {best.map((row) => (
          <div key={row.key} className="mt-0.5">
            <p className="text-english font-bold leading-snug text-ink" lang="en">{row.en}</p>
            <p className="text-xs font-bold leading-relaxed text-ink/60">{row.ja}</p>
            {row.why && <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/80">{row.why}</p>}
          </div>
        ))}
      </div>
    </section>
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

function NextRow({ place, title, badge, onClick, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left shadow-sm active:bg-brand-50"
      {...props}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-extrabold text-brand-600">{CONVERSATION_PLACES[place]}</span>
        <span className="block text-sm font-extrabold text-ink">{title}</span>
      </span>
      {badge && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">{badge}</span>}
      <ArrowRight size={16} className="shrink-0 text-ink/30" />
    </button>
  )
}

function Report({ report, session, stay, onScene, onSide, onTown, onRetry }) {
  const grade = CONVERSATION_GRADE_LABELS[report.grade]
  const picked = session.picks.map((_, index) => pickReviewOf(session, index))
  const used = [...session.items.flatMap((_, index) => reviewOf(session, index).expressions), ...(session.kind === 'side' ? picked.flatMap((item) => item.expressions) : [])]
  const expressions = [...new Map(used.map((item) => [item.id, item])).values()]
  const counts = { best: 0, okay: 0, miss: 0, unknown: 0 }
  // 分かれ道の選び直しは数えない。分かれ道そのものは、1問だけの言い直しでは話が続かないので出さない。
  session.answers.forEach((answer, index) => { if (session.items[index].type !== 'retry') counts[answerGrade(answer)] += 1 })
  const missed = session.items.filter((item, index) => answerGrade(session.answers[index]) !== 'best' && !item.id.endsWith(':f')).map((item) => item.id)
  const sides = session.kind === 'practice' ? [] : openSides(session.stay, stay)
  const next = session.kind === 'practice' ? [] : openScenes(session.stay, stay).slice(0, 6)
  const fresh = new Set(report.opened)
  const skills = CONVERSATION_SKILLS.filter((skill) => report.skills.includes(skill.id))
  return (
    <div className="space-y-4 px-4 pb-6 pt-4" data-conversation-report={report.grade ?? session.kind}>
      <section className="rounded-3xl bg-white p-5 text-center shadow-card">
        {grade ? (
          <>
            <p className="text-xs font-extrabold text-ink/55">{conversationSessionTitle(session)}</p>
            <p className="mt-1 font-display text-2xl font-extrabold" style={{ color: grade.color }}>{`${grade.mark} ${grade.label}`}</p>
            <p className="mt-1 text-xs font-bold text-ink/60">{`ぴったり ${counts.best}・惜しい ${counts.okay}・言い直し ${counts.miss + counts.unknown}`}</p>
          </>
        ) : (
          <p className="font-display text-xl font-extrabold text-ink">{conversationSessionTitle(session)}</p>
        )}
        {report.day > report.dayBefore && (
          <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-sm font-extrabold text-brand-700" data-conversation-days>
            {`滞在 ${report.dayBefore}日目 → ${report.day}日目`}
          </p>
        )}
      </section>

      {picked.length > 0 && (
        <section className="space-y-2" data-conversation-feelings>
          <h2 className="px-1 text-sm font-extrabold text-ink/70">相手の気持ち</h2>
          {picked.map((item) => (
            <div key={item.said.en} className="rounded-2xl bg-white py-1.5 shadow-sm">
              <p className="px-3 pt-1.5 text-english font-bold leading-snug text-ink" lang="en">{item.said.en}</p>
              <Thought person={item.partner} text={item.said.thought} />
            </div>
          ))}
        </section>
      )}

      {report.calls.length > 0 && (
        <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm" data-conversation-calls>
          <h2 className="text-sm font-extrabold text-ink/70">さそわれた</h2>
          {report.calls.map(({ to, line }) => (
            <div key={to} className="text-xs font-bold leading-relaxed text-ink/70">
              <p className="font-extrabold text-brand-700">{`${conversationPersonLabel(line.who)}から「${conversationEpisode(to).title}」へ`}</p>
              <p className="text-english text-ink" lang="en">{line.en}</p>
              <p>{line.ja}</p>
            </div>
          ))}
        </section>
      )}

      {(report.places.length > 0 || report.people.length > 0 || skills.length > 0) && (
        <section className="rounded-2xl bg-white p-4 shadow-sm" data-conversation-wider>
          <h2 className="text-sm font-extrabold text-ink/70">できることが広がった</h2>
          <ul className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-ink/70">
            {report.places.length > 0 && <li>{`行ける場所：${report.places.map((place) => CONVERSATION_PLACES[place]).join('・')}`}</li>}
            {report.people.length > 0 && <li>{`新しく会った人：${report.people.map((person) => CONVERSATION_PEOPLE[person].name).join('・')}`}</li>}
            {skills.map((skill) => <li key={skill.id}>{`会話の中で：${skill.title}（${skill.text}）`}</li>)}
          </ul>
        </section>
      )}

      {(next.length > 0 || sides.length > 0) && (
        <section className="space-y-2" data-conversation-next>
          <h2 className="px-1 text-sm font-extrabold text-ink/70">次はどこへ行く？</h2>
          {sides.map((side) => (
            <NextRow
              key={side.id}
              place={side.place}
              title={side.title}
              badge={`${conversationPersonLabel(side.who)}が待っている`}
              onClick={() => onSide(side.id)}
              data-conversation-next-side={side.id}
            />
          ))}
          {next.map((scene) => (
            <NextRow
              key={scene.id}
              place={conversationEpisode(scene.id).place}
              title={conversationEpisode(scene.id).title}
              badge={fresh.has(scene.id) ? '新しい' : null}
              onClick={() => onScene(scene.id)}
              data-conversation-next-scene={scene.id}
            />
          ))}
        </section>
      )}

      <section className="space-y-2" data-conversation-learned>
        <h2 className="px-1 text-sm font-extrabold text-ink/70">使った表現</h2>
        <ul className="divide-y divide-slate-100 rounded-2xl bg-white px-3.5 shadow-sm">
          {expressions.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block text-english font-extrabold text-ink" lang="en">{item.en}</span>
                <span className="block text-xs font-bold text-ink/60">{item.ja}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="secondary" disabled={!missed.length} onClick={() => onRetry(missed)}>
          {missed.length ? `言い直す（${missed.length}問）` : '言い直しなし'}
        </Button>
        <Button onClick={onTown} data-conversation-to-town>{session.kind === 'practice' ? '戻る' : '町へ戻る'}</Button>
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
  // 一覧で選んだ表現の練習は、滞在の途中の会話を消さないように、この画面だけで持つ。
  const [practice, setPractice] = useState(() => (Array.isArray(params.ids) && params.ids.length ? startPractice(params.ids, { seed: newSeed() }) : null))
  const [finished, setFinished] = useState(null) // { report, session, stay }
  const [openReviews, setOpenReviews] = useState({})
  const [meaning, setMeaning] = useState(null)
  const [thinking, setThinking] = useState(null)
  const [replying, setReplying] = useState(null) // 相手のせりふを読み終えて、気持ちの選択を出した所
  const focus = useRef(null)
  const saved = story.session && sessionPlayable(story.session) ? story.session : null
  const session = practice ?? saved
  const showJa = story.showJa
  const stay = session ? story.stays[session.stay] : null
  const position = session ? `${session.cursor}:${session.answers.length}:${session.picks.length}` : ''

  const update = (next) => (practice ? setPractice(next) : setStory(() => ({ session: next })))
  const leave = () => returnTo(params.returnTo?.screen ?? 'conversation', params.returnTo?.params ?? {})

  // 答えたら自分のせりふから、次へ進んだら新しい問題の始まりから、気持ちの選択を出したら返事をするせりふが見えるように送る。
  useEffect(() => {
    if (!finished) focus.current?.scrollIntoView({ block: 'start' })
  }, [position, finished, replying])

  const blocks = useMemo(() => (session ? sessionBlocks(session, stay) : []), [session, stay])

  // 結果の画面から、次の会話を続けて始める。
  const begin = (start) => {
    setStory((state) => ({ session: start(finished.session.stay, state.stays[finished.session.stay]) }))
    setPractice(null)
    setOpenReviews({})
    setReplying(null)
    setFinished(null)
  }

  if (finished) {
    return (
      <div className="h-full overflow-y-auto" data-return-scroll="conversation-report">
        <CompletionSound />
        <Report
          {...finished}
          onTown={leave}
          onScene={(id) => begin((stayId, record) => startScene(stayId, record, id, { seed: newSeed() }))}
          onSide={(id) => begin((stayId) => startSide(stayId, id, { seed: newSeed() }))}
          onRetry={(ids) => {
            setPractice(startPractice(ids, { seed: newSeed() }))
            setOpenReviews({})
            setFinished(null)
          }}
        />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="font-display text-lg font-extrabold text-ink">行き先を選んでから始めよう</p>
        <Button onClick={leave}>戻る</Button>
      </div>
    )
  }

  const answered = sessionAnswered(session)
  const complete = sessionComplete(session)
  const picking = pickIndex(session) // 気持ちの選択の番号。問題のときは -1
  const item = session.items[session.cursor]
  const skills = new Set(conversationSkills(session.stay, stay))
  const place = session.kind === 'scene' ? sceneTitle(conversationEpisode(session.episode))
    : session.kind === 'side' ? sceneTitle(conversationSide(session.side))
      : conversationSessionTitle(session)
  const counter = picking < 0 ? `${session.cursor + 1}/${sessionQuestions(session)}` : session.kind === 'side' ? `${picking + 1}/${sessionLength(session)}` : '最後のひとこと'

  const answer = (value) => {
    if (answered) return
    if (value === 'unknown') playResultSound('unknown')
    else playAnswerSound(answerGrade(value) === 'best')
    if (item.type === 'turn' || item.type === 'again') recordAnswer(item.id, value)
    update(answerSession(session, value))
    setThinking(null)
    setMeaning(null)
  }

  const pick = (value) => {
    if (answered) return
    update(pickSession(session, value))
  }

  const proceed = () => {
    if (!complete) {
      setOpenReviews({})
      update(advanceSession(session))
      return
    }
    const result = finishSession(stay, session)
    if (practice) setFinished({ report: { ...result.report, day: 0, dayBefore: 0 }, session, stay })
    else {
      setStory((state) => ({ stays: { ...state.stays, [session.stay]: result.stay }, session: null }))
      setFinished({ report: result.report, session, stay: result.stay })
    }
  }

  // いま見ている所の始まり。答えたあとは、自分のせりふから見せる。初めは、場面の説明とあいさつから見せる。
  const now = picking < 0 ? `q${session.cursor}` : `m${picking}`
  const from = (match) => blocks.findIndex((block) => match(block.key))
  const questionStart = from((key) => key.startsWith(`${now}-`) || key === `s${session.cursor}`)
  const previousEnd = from((key) => key === (picking > 0 ? `p${picking - 1}` : `a${session.cursor - 1}`))
  const choosing = picking >= 0 && replying === position
  const focusIndex = answered ? from((key) => key === `${now}-me` || key === `${now}-help`)
    : choosing ? blocks.length - 1
      : session.cursor === 0 ? 0 : previousEnd + 1

  return (
    <div className="flex h-full flex-col bg-slate-50" data-conversation-play={session.kind}>
      <header className="shrink-0 border-b border-slate-200/80 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-extrabold text-ink">{place}</h1>
            <p className="text-[11px] font-bold text-ink/50">
              {session.kind === 'practice' ? conversationStay(session.stay).range : `${conversationStay(session.stay).title}・${counter}`}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={showJa}
            onClick={() => setStory((state) => ({ showJa: !state.showJa }))}
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 text-xs font-extrabold text-ink/70 active:bg-slate-200"
            data-conversation-show-ja
          >
            {showJa ? <Eye size={15} /> : <EyeOff size={15} />} 和訳
          </button>
        </div>
        <ProgressBar value={(session.answers.length + session.picks.length) / sessionLength(session)} className="mt-1.5" />
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3" data-return-scroll="conversation-play" data-conversation-chat>
        {blocks.map((block, index) => {
          if (block.type === 'picked') {
            return (
              <PickReview
                key={block.key}
                session={session}
                index={block.index}
                open={openReviews[block.key] === true}
                onToggle={() => setOpenReviews((state) => ({ ...state, [block.key]: state[block.key] !== true }))}
              />
            )
          }
          if (block.type === 'answered') return null // 問題の区切り。解説は、まずい答えの吹き出しから開く
          const previous = blocks[index - 1]?.type === 'answered' ? blocks[index - 2] : blocks[index - 1]
          const current = !answered && index >= questionStart
          return (
            <div key={block.key} ref={index === focusIndex ? focus : null} className="scroll-mt-2">
              <Bubble
                block={block}
                showName={previous?.who !== block.who || previous?.type !== block.type}
                showJa={showJa || (meaning === session.cursor && current)}
                fault={block.fault === undefined ? null : reviewOf(session, block.fault)}
                open={openReviews[block.key] === true}
                onToggle={() => setOpenReviews((state) => ({ ...state, [block.key]: state[block.key] !== true }))}
                slow={current && skills.has('slow') && settings.ttsRate > SLOW_RATE}
              />
            </div>
          )
        })}
      </div>

      <div className={cx('shrink-0 space-y-2 overflow-y-auto border-t border-slate-200 bg-white px-3 py-2.5', choosing ? 'max-h-[72%]' : 'max-h-[62%]')} data-conversation-panel>
        {answered ? (
          <Button full size="lg" onClick={proceed} data-conversation-next>
            {complete ? (session.kind === 'practice' ? '結果を見る' : 'この場をはなれる') : '会話を続ける'} <ArrowRight size={18} />
          </Button>
        ) : picking >= 0 && !choosing ? (
          <Button full size="lg" onClick={() => setReplying(position)} data-conversation-reply>
            {'ひとこと返す'} <ArrowRight size={18} />
          </Button>
        ) : picking >= 0 ? (
          <>
            <p className="text-sm font-extrabold leading-snug text-ink" data-conversation-feel>{'どれも正しい言い方。伝えたい気持ちで選ぼう。'}</p>
            <div className="grid gap-1.5">
              {sessionStep(session, picking).says.map((row, index) => (
                <button
                  key={row.en}
                  type="button"
                  onClick={() => pick(index)}
                  className="min-h-11 w-full rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-left active:border-brand-400 active:bg-brand-50"
                  data-conversation-pick={index}
                >
                  <span className="block text-english font-bold leading-snug text-ink" lang="en">{row.en}</span>
                  {(showJa || meaning === session.cursor) && <span className="mt-0.5 block text-xs font-bold leading-snug text-ink/60">{row.ja}</span>}
                </button>
              ))}
            </div>
            {skills.has('meaning') && !showJa && meaning !== session.cursor && (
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
              {skills.has('think') && thinking !== session.cursor && (
                <SkillButton onClick={() => setThinking(session.cursor)} data-conversation-think>考える時間をもらう</SkillButton>
              )}
              {skills.has('meaning') && !showJa && meaning !== session.cursor && (
                <SkillButton onClick={() => setMeaning(session.cursor)} data-conversation-meaning>意味を聞く</SkillButton>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
