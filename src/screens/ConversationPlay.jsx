import { useEffect, useMemo, useRef, useState } from 'react'
import { useContentSettings, useStore } from '../store/useStore.js'
import { conversationEpisode, conversationStay } from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../data/conversation/people.js'
import { CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { CONVERSATION_SKILLS } from '../data/conversation/stays.js'
import {
  advanceSession,
  answerSession,
  closingLine,
  conversationSkills,
  finishSession,
  openScenes,
  reviewOf,
  sessionAnswered,
  sessionBlocks,
  sessionComplete,
  shownChoices,
  startPractice,
  startScene,
} from '../lib/conversationStory.js'
import { playAnswerSound, playResultSound } from '../lib/soundEffects.js'
import { ChoiceExplanations } from '../components/ChoiceExplanations.jsx'
import { CompletionSound } from '../components/CompletionSound.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { UnknownChoiceButton } from '../components/UnknownChoiceButton.jsx'
import { Button, ProgressBar, cx } from '../components/ui.jsx'
import { ArrowRight, ChevronDown, Eye, EyeOff } from '../components/Icons.jsx'
import { CONVERSATION_GRADE_LABELS } from './Conversation.jsx'

// 会話表現の会話の画面。せりふが上から積み上がり、下で3つの言い方から選ぶ。
// 選んだ言い方で相手の返事が変わり、惜しい・ちがう言い方でも、相手が会話を続けてくれる（lib/conversationStory.js）。

const ANSWER_LABELS = Object.freeze({
  best: { text: 'ぴったりの言い方', color: '#047857' },
  okay: { text: '通じるけれど、この場面では惜しい', color: '#b45309' },
  miss: { text: '伝わる意味がちがう', color: '#be123c' },
  unknown: { text: '言い方を教えてもらった', color: '#5f5b78' },
})
const SLOW_RATE = 0.6
const newSeed = () => 1 + Math.floor(Math.random() * 9000)

/** 場所と場面の題。題に場所の名前が入っていれば、場所は重ねない。 */
const sceneTitle = (episode) => {
  const place = CONVERSATION_PLACES[episode.place]
  return episode.title.includes(place) ? episode.title : `${place}・${episode.title}`
}

function Bubble({ block, showName, showJa, slow }) {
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
        <div className={cx('min-w-0 rounded-2xl px-3.5 py-2.5', mine ? 'rounded-tr-md bg-brand-600 text-white' : 'rounded-tl-md bg-white text-ink shadow-sm')}>
          <p className="text-[15px] font-bold leading-relaxed" lang="en">{block.en}</p>
          {showJa && <p className={cx('mt-1 text-xs font-bold leading-relaxed', mine ? 'text-white/85' : 'text-ink/60')} data-conversation-ja>{block.ja}</p>}
        </div>
        <SpeakButton text={block.en} size="sm" title="会話の読み上げ" />
      </div>
      {slow && !mine && (
        <span className="mt-1 inline-flex items-center gap-1.5 pl-1 text-[11px] font-extrabold text-brand-700" data-conversation-slow data-speech-group>
          <SpeakButton text={block.en} size="sm" rate={SLOW_RATE} title="ゆっくり読み上げ" />
          ゆっくり
        </span>
      )}
    </div>
  )
}

function ExpressionNotes({ expressions }) {
  return (
    <ul className="space-y-2" data-conversation-notes>
      {expressions.map((item) => (
        <li key={item.id} className="rounded-2xl bg-white p-3 ring-1 ring-brand-200" data-conversation-note={item.id} data-speech-group>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-extrabold leading-snug text-ink" lang="en">{item.en}</p>
              <p className="text-sm font-extrabold text-brand-700">{item.ja}</p>
            </div>
            <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-700">{CONVERSATION_FUNCTIONS[item.fn].label}</span>
          </div>
          <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink/70">{item.note}</p>
        </li>
      ))}
    </ul>
  )
}

function AnswerReview({ session, index, open, onToggle }) {
  const review = reviewOf(session, index)
  const label = ANSWER_LABELS[review.answer]
  return (
    <section className="rounded-2xl bg-slate-100 p-2.5" data-conversation-review={review.id} data-conversation-answer={review.answer}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-9 w-full items-center gap-2 px-1 text-left">
        <span className="min-w-0 flex-1 text-sm font-extrabold" style={{ color: label.color }}>{label.text}</span>
        <span className="text-[11px] font-extrabold text-ink/50">解説</span>
        <ChevronDown size={16} className={cx('shrink-0 text-ink/40 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2 space-y-2.5">
          <ExpressionNotes expressions={review.expressions} />
          <ChoiceExplanations
            title="3つの言い方のちがい"
            name="conversation"
            rows={review.choices.map((choice) => ({
              id: choice.grade,
              heading: <span lang="en">{choice.en}</span>,
              body: (
                <>
                  <span className="block text-ink/80">{choice.ja}</span>
                  <span className="mt-0.5 block">{choice.why}</span>
                </>
              ),
              correct: choice.grade === 'best',
              chosen: choice.grade === review.answer,
              speech: choice.en,
            }))}
          />
        </div>
      )}
    </section>
  )
}

/** 「考える時間をもらう」の手がかり：使う言い方の働きと、頭文字・語数。 */
function thinkingHint(session) {
  const { expressions } = reviewOf(session, session.cursor)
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

function Report({ report, session, stay, onScene, onTown, onRetry }) {
  const episode = session.kind === 'scene' ? conversationEpisode(session.episode) : null
  const grade = CONVERSATION_GRADE_LABELS[report.grade]
  const expressions = [...new Map(session.items.flatMap((_, index) => reviewOf(session, index).expressions).map((item) => [item.id, item])).values()]
  const counts = { best: 0, okay: 0, miss: 0, unknown: 0 }
  session.answers.forEach((answer) => { counts[answer] += 1 })
  const missed = session.items.filter((_, index) => session.answers[index] !== 'best').map((item) => item.id)
  const next = session.kind === 'practice' ? [] : openScenes(session.stay, stay).slice(0, 6)
  const fresh = new Set(report.opened)
  const skills = CONVERSATION_SKILLS.filter((skill) => report.skills.includes(skill.id))
  return (
    <div className="space-y-4 px-4 pb-6 pt-4" data-conversation-report={report.grade}>
      <section className="rounded-3xl bg-white p-5 text-center shadow-card">
        <p className="text-xs font-extrabold text-ink/55">{episode ? episode.title : session.kind === 'visit' ? `${CONVERSATION_PEOPLE[session.person].name} との話` : session.kind === 'walk' ? '町を歩いた' : '選んだ表現の練習'}</p>
        <p className="mt-1 font-display text-2xl font-extrabold" style={{ color: grade.color }}>{`${grade.mark} ${grade.label}`}</p>
        <p className="mt-1 text-xs font-bold text-ink/60">{`ぴったり ${counts.best}・惜しい ${counts.okay}・言い直し ${counts.miss + counts.unknown}`}</p>
        {report.day > report.dayBefore && (
          <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-sm font-extrabold text-brand-700" data-conversation-days>
            {`滞在 ${report.dayBefore}日目 → ${report.day}日目`}
          </p>
        )}
      </section>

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

      {next.length > 0 && (
        <section className="space-y-2" data-conversation-next>
          <h2 className="px-1 text-sm font-extrabold text-ink/70">次はどこへ行く？</h2>
          {next.map((scene) => {
            const target = conversationEpisode(scene.id)
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onScene(scene.id)}
                className="flex w-full items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left shadow-sm active:bg-brand-50"
                data-conversation-next-scene={scene.id}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-extrabold text-brand-600">{CONVERSATION_PLACES[target.place]}</span>
                  <span className="block text-sm font-extrabold text-ink">{target.title}</span>
                </span>
                {fresh.has(scene.id) && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">新しい</span>}
                <ArrowRight size={16} className="shrink-0 text-ink/30" />
              </button>
            )
          })}
        </section>
      )}

      <section className="space-y-2" data-conversation-learned>
        <h2 className="px-1 text-sm font-extrabold text-ink/70">使った表現</h2>
        <ul className="divide-y divide-slate-100 rounded-2xl bg-white px-3.5 shadow-sm">
          {expressions.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-ink" lang="en">{item.en}</span>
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
  const focus = useRef(null)
  const session = practice ?? story.session
  const showJa = story.showJa
  const stay = session ? story.stays[session.stay] : null
  const position = session ? `${session.cursor}:${session.answers.length}` : ''

  const update = (next) => (practice ? setPractice(next) : setStory(() => ({ session: next })))
  const leave = () => returnTo(params.returnTo?.screen ?? 'conversation', params.returnTo?.params ?? {})

  // 答えたら自分のせりふから、次へ進んだら新しい問題の始まりから読めるように送る。
  useEffect(() => {
    if (!finished) focus.current?.scrollIntoView({ block: 'start' })
  }, [position, finished])

  const blocks = useMemo(() => (session ? sessionBlocks(session) : []), [session])

  if (finished) {
    return (
      <div className="h-full overflow-y-auto" data-return-scroll="conversation-report">
        <CompletionSound />
        <Report
          {...finished}
          onTown={leave}
          onScene={(id) => {
            setStory((state) => ({ session: startScene(finished.session.stay, state.stays[finished.session.stay], id, { seed: newSeed() }) }))
            setPractice(null)
            setOpenReviews({})
            setFinished(null)
          }}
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
  const item = session.items[session.cursor]
  const current = reviewOf(session, session.cursor)
  const skills = new Set(conversationSkills(session.stay, stay))
  const place = session.kind === 'scene'
    ? sceneTitle(conversationEpisode(session.episode))
    : session.kind === 'visit' ? `${CONVERSATION_PEOPLE[session.person].name} との話` : session.kind === 'walk' ? '町を歩く' : '選んだ表現の練習'
  const closing = complete ? closingLine(session) : null
  const invites = complete && session.kind === 'scene'
    ? finishSession(stay, session).report.invited.map((invite) => invite.line)
    : []

  const answer = (value) => {
    if (answered) return
    if (value === 'unknown') playResultSound('unknown')
    else playAnswerSound(value === 'best')
    recordAnswer(item.id, value)
    update(answerSession(session, value))
    setOpenReviews((state) => ({ ...state, [session.cursor]: true }))
    setThinking(null)
    setMeaning(null)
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

  // 最後の問題では、別れのせりふとさそいを解説より先に見せる。
  const lines = complete
    ? [
        ...blocks.slice(0, -1),
        ...(closing ? [{ key: 'end', type: 'line', ...closing }] : []),
        ...invites.map((line, index) => ({ key: `invite${index}`, type: 'line', ...line })),
        ...blocks.slice(-1),
      ]
    : blocks
  const questionStart = lines.findIndex((block) => block.key.startsWith(`q${session.cursor}-`) || block.key === `s${session.cursor}`)
  // 初めの問題は、場面の説明とあいさつから見せる。
  const focusIndex = answered
    ? lines.findIndex((block) => block.key === `q${session.cursor}-me` || block.key === `q${session.cursor}-help` || block.key === `a${session.cursor}`)
    : session.cursor === 0 ? 0 : lines.findIndex((block, index) => index > lines.findIndex((item) => item.key === `a${session.cursor - 1}`))

  return (
    <div className="flex h-full flex-col bg-slate-50" data-conversation-play={session.kind}>
      <header className="shrink-0 border-b border-slate-200/80 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-extrabold text-ink">{place}</h1>
            <p className="text-[11px] font-bold text-ink/50">
              {session.kind === 'practice' ? conversationStay(session.stay).range : `${conversationStay(session.stay).title}・${session.cursor + 1}/${session.items.length}`}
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
        <ProgressBar value={session.answers.length / session.items.length} className="mt-1.5" />
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3" data-return-scroll="conversation-play" data-conversation-chat>
        {lines.map((block, index) => {
          if (block.type === 'answered') {
            return (
              <div key={block.key} ref={index === focusIndex ? focus : null} className="scroll-mt-2">
                <AnswerReview
                  session={session}
                  index={block.index}
                  open={openReviews[block.index] === true}
                  onToggle={() => setOpenReviews((state) => ({ ...state, [block.index]: state[block.index] !== true }))}
                />
              </div>
            )
          }
          const previous = lines[index - 1]
          const now = !answered && index >= questionStart
          return (
            <div key={block.key} ref={index === focusIndex ? focus : null} className="scroll-mt-2">
              <Bubble
                block={block}
                showName={previous?.who !== block.who || previous?.type !== block.type}
                showJa={showJa || meaning === session.cursor && now}
                slow={now && skills.has('slow') && settings.ttsRate > SLOW_RATE}
              />
            </div>
          )
        })}
      </div>

      <div className="max-h-[62%] shrink-0 space-y-2 overflow-y-auto border-t border-slate-200 bg-white px-3 py-2.5" data-conversation-panel>
        {answered ? (
          <Button full size="lg" onClick={proceed} data-conversation-next>
            {complete ? (session.kind === 'practice' ? '結果を見る' : 'この場をはなれる') : '会話を続ける'} <ArrowRight size={18} />
          </Button>
        ) : (
          <>
            <p className="text-sm font-extrabold leading-snug text-ink" data-conversation-goal>{current.goal}</p>
            {thinking === session.cursor && (
              <p className="rounded-xl bg-hint-soft px-3 py-2 text-xs font-bold leading-relaxed text-amber-900" data-conversation-hint>{thinkingHint(session)}</p>
            )}
            <div className="grid gap-2">
              {shownChoices(session, session.cursor).map((choice) => (
                <button
                  key={choice.grade}
                  type="button"
                  onClick={() => answer(choice.grade)}
                  className="min-h-11 w-full rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-left text-sm font-bold leading-snug text-ink active:border-brand-400 active:bg-brand-50"
                  lang="en"
                  data-conversation-choice
                >
                  {choice.en}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <UnknownChoiceButton onClick={() => answer('unknown')} className="!w-auto !py-2" />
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
