import { useMemo } from 'react'
import { useScreenParam, useStore } from '../store/useStore.js'
import {
  conversationEpisode,
  conversationExpressionsForStage,
  conversationStay,
  conversationTurnsForStage,
} from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../data/conversation/people.js'
import { CONVERSATION_SKILLS, CONVERSATION_STAY_IDS } from '../data/conversation/stays.js'
import {
  comingScenes,
  conversationSkills,
  detourFor,
  expressionProgress,
  invitedScenes,
  openScenes,
  peopleMet,
  placesInReach,
  reviewTurns,
  startScene,
  startVisit,
  startWalk,
  stayDay,
  stayFinished,
  stayPeriod,
  visitablePeople,
} from '../lib/conversationStory.js'
import { CONVERSATION_QUIZ_DOMAIN } from '../lib/conversationStoryState.js'
import { summarizeCompletionItems, summarizeQuizItems } from '../lib/contentProgress.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { ChooserTile, ChooserTiles, TodayCard, TodayRow } from '../components/ContentTop.jsx'
import { Card, cx } from '../components/ui.jsx'
import { ArrowRight, Book, Check, Lock, Play, Refresh, Scroll } from '../components/Icons.jsx'

// 会話表現の教材の入口。滞在の日数を重ねるほど、行ける場所・会える人・一度に選べる行き先が広がる（lib/conversationStory.js）。
// 絵は使わず、場所・人・日数を文字で出す。

export const CONVERSATION_GRADE_LABELS = Object.freeze({
  best: { mark: '◎', label: 'ぴったり', color: '#047857' },
  okay: { mark: '○', label: '通じた', color: '#b45309' },
  miss: { mark: '△', label: '助けてもらった', color: '#be123c' },
})

const UNITS = { learning: '表現', quiz: '問' }
const newSeed = () => 1 + Math.floor(Math.random() * 9000)

const nameOf = (person) => CONVERSATION_PEOPLE[person].name

function StayTabs({ stayId, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="滞在を選ぶ">
      {CONVERSATION_STAY_IDS.map((id) => {
        const stay = conversationStay(id)
        const selected = id === stayId
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(id)}
            className={cx(
              'min-h-14 rounded-2xl border-2 px-3 py-2 text-left transition-colors',
              selected ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white active:bg-slate-50',
            )}
            data-conversation-stay={id}
          >
            <span className={cx('block text-sm font-extrabold', selected ? 'text-brand-700' : 'text-ink')}>{stay.title}</span>
            <span className="block text-[11px] font-bold text-ink/55">{stay.range}</span>
          </button>
        )
      })}
    </div>
  )
}

function SceneRow({ scene, detour, invitedBy, onOpen }) {
  const episode = conversationEpisode(scene.id)
  const person = CONVERSATION_PEOPLE[episode.who]
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 text-left shadow-sm transition-transform active:scale-[0.98]"
      data-conversation-scene={scene.id}
      data-return-row={scene.id}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-extrabold text-brand-600">{CONVERSATION_PLACES[episode.place]}</span>
        <span className="block text-[15px] font-extrabold leading-snug text-ink">{episode.title}</span>
        <span className="block text-[11px] font-bold text-ink/55">{`${person.name}（${person.role}）・${episode.turns.length}問${detour ? `＋復習${detour}問` : ''}`}</span>
        {invitedBy && (
          <span className="mt-1 inline-block rounded-full bg-hint-soft px-2 py-0.5 text-[10px] font-extrabold text-amber-800" data-conversation-invited>
            {`${nameOf(invitedBy)} にさそわれている`}
          </span>
        )}
      </span>
      <ArrowRight size={18} className="shrink-0 text-ink/30" />
    </button>
  )
}

export function ConversationScreen() {
  const navigate = useStore((state) => state.navigate)
  const story = useStore((state) => state.conversationStory)
  const quizResults = useStore((state) => state.contentQuizResults)
  const setStory = useStore((state) => state.setConversationStory)
  const [recordOpen, setRecordOpen] = useScreenParam('record', (value) => value === true)
  const stayId = story.stay
  const plan = conversationStay(stayId)
  const stay = story.stays[stayId]
  const day = stayDay(stayId, stay)
  const period = stayPeriod(stayId, day)
  const session = story.session?.stay === stayId ? story.session : null

  const view = useMemo(() => {
    const invites = new Set(invitedScenes(stayId, stay))
    return {
      open: openScenes(stayId, stay),
      detour: detourFor(stayId, stay).length,
      invitedBy: Object.fromEntries(plan.invites.filter((invite) => invites.has(invite.to)).map((invite) => [invite.to, invite.line.who])),
      coming: comingScenes(stayId, stay),
      people: visitablePeople(stayId, stay),
      review: reviewTurns(stayId, stay).length,
      skills: new Set(conversationSkills(stayId, stay)),
      progress: expressionProgress([stay]),
      places: placesInReach(stayId, stay).length,
      met: peopleMet(stay).length,
      turns: conversationTurnsForStage(plan.stage),
      finished: stayFinished(stayId, stay),
    }
  }, [plan, stay, stayId])

  const quiz = summarizeQuizItems({ items: view.turns, quizResults, quizDomain: CONVERSATION_QUIZ_DOMAIN })
  const expressions = conversationExpressionsForStage(plan.stage)
  const learning = summarizeCompletionItems({ items: expressions, ...view.progress })

  const begin = (next) => {
    if (!next) return
    setStory(() => ({ session: next }))
    navigate('conversationPlay')
  }
  const waiting = stay.queue.length

  return (
    <div className="pb-8">
      <ScreenHeader title="会話表現" subtitle="英語だけの町で暮らしながら、場面に合う言い方を選ぶ" />
      <div className="space-y-5 px-4 pt-3">
        <StayTabs stayId={stayId} onChange={(id) => setStory(() => ({ stay: id }))} />

        <Card className="p-4" data-conversation-status>
          <div className="flex items-baseline gap-2">
            <p className="font-display text-2xl font-extrabold text-ink" data-conversation-day={day}>{`滞在 ${day}日目`}</p>
            <p className="text-sm font-extrabold text-brand-600" data-conversation-period>{view.finished ? '滞在を終えた' : period.title}</p>
          </div>
          <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/60">
            {view.finished ? 'いつでも町へ戻って、会った人とまた話せる。' : period.text}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center" data-conversation-reach>
            {[
              ['行ける場所', view.places],
              ['会った人', view.met],
              ['選べる行き先', view.open.length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-paper px-1 py-2">
                <dt className="text-[10px] font-extrabold text-ink/50">{label}</dt>
                <dd className="font-display text-base font-extrabold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <LearningStatusBars progress={{ ...learning, quiz: quiz.counts }} className="mt-3" compact units={UNITS} />
        </Card>

        {(session || view.review > 0) && (
          <TodayCard>
            {session && (
              <TodayRow
                icon={<Play size={18} />}
                iconClassName="bg-brand-100 text-brand-600"
                title="続きから"
                detail={session.kind === 'scene'
                  ? `${CONVERSATION_PLACES[conversationEpisode(session.episode).place]}・${conversationEpisode(session.episode).title}`
                  : session.kind === 'visit' ? `${nameOf(session.person)} との話` : '町を歩いている途中'}
                onClick={() => navigate('conversationPlay')}
                data-conversation-continue
              />
            )}
            {view.review > 0 && (
              <TodayRow
                icon={<Refresh size={20} />}
                iconClassName="bg-hint/20 text-amber-600"
                title="町を歩く"
                detail={waiting ? `言い直したい表現が${waiting}問。会った人と別の会話で確かめる。` : '会った人と、別の会話でもう一度話す。'}
                detailClassName={waiting ? 'text-amber-700' : 'text-ink/55'}
                onClick={() => begin(startWalk(stayId, stay, { seed: newSeed() }))}
                data-conversation-walk
              />
            )}
          </TodayCard>
        )}

        {view.open.length > 0 && (
          <section className="space-y-2" data-conversation-destinations={view.open.length}>
            <h2 className="px-1 text-sm font-extrabold text-ink/70">行き先を選ぶ</h2>
            {view.open.map((scene) => (
              <SceneRow
                key={scene.id}
                scene={scene}
                detour={view.detour}
                invitedBy={day < scene.from ? view.invitedBy[scene.id] : null}
                onOpen={() => begin(startScene(stayId, stay, scene.id, { seed: newSeed() }))}
              />
            ))}
          </section>
        )}

        {view.coming.length > 0 && (
          <section className="space-y-1.5" data-conversation-coming>
            <h2 className="px-1 text-sm font-extrabold text-ink/70">これから行ける所</h2>
            <ul className="divide-y divide-slate-100 rounded-2xl bg-white/70 px-3.5">
              {view.coming.map((scene) => (
                <li key={scene.id} className="flex items-center gap-2 py-2 text-xs font-bold text-ink/55">
                  <Lock size={14} className="shrink-0 text-ink/30" />
                  <span className="flex-1">{CONVERSATION_PLACES[conversationEpisode(scene.id).place]}</span>
                  <span>{`${scene.from}日目ごろから`}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {view.people.length > 0 && (
          <section className="space-y-2" data-conversation-people={view.people.length}>
            <h2 className="px-1 text-sm font-extrabold text-ink/70">また会いに行く</h2>
            <div className="grid grid-cols-2 gap-2">
              {view.people.map(({ person, waiting: count }) => (
                <button
                  key={person}
                  type="button"
                  onClick={() => begin(startVisit(stayId, stay, person, { seed: newSeed() }))}
                  className="min-w-0 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 text-left shadow-sm transition-transform active:scale-[0.98]"
                  data-conversation-person={person}
                >
                  <span className="block truncate text-sm font-extrabold text-ink">{nameOf(person)}</span>
                  <span className="block text-[11px] font-bold leading-snug text-ink/50">{CONVERSATION_PEOPLE[person].role}</span>
                  {count > 0 && <span className="block text-[11px] font-extrabold text-amber-700">{`言い直したい表現 ${count}`}</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-2" data-conversation-skills>
          <h2 className="px-1 text-sm font-extrabold text-ink/70">会話の中でできること</h2>
          {view.skills.size < CONVERSATION_SKILLS.length && (
            <p className="px-1 text-[11px] font-bold text-ink/55">場面でその言い方を学ぶと、会話の中で使えるようになる。</p>
          )}
          <ul className="divide-y divide-slate-100 rounded-2xl bg-white px-3.5 shadow-sm">
            {CONVERSATION_SKILLS.map((skill) => {
              const ready = view.skills.has(skill.id)
              return (
                <li key={skill.id} className="flex items-start gap-2.5 py-2.5" data-conversation-skill={skill.id} data-ready={ready}>
                  {ready ? <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" /> : <Lock size={15} className="mt-0.5 shrink-0 text-ink/30" />}
                  <span className="min-w-0">
                    <span className={cx('block text-sm font-extrabold', ready ? 'text-ink' : 'text-ink/50')}>{skill.title}</span>
                    {ready && <span className="block text-[11px] font-bold leading-relaxed text-ink/55">{skill.text}</span>}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <ChooserTiles>
          <ChooserTile
            icon={<Book size={19} />}
            iconClassName="bg-sky-100 text-sky-600"
            label="表現の一覧"
            onClick={() => navigate('conversationExpressions', { stage: plan.stage })}
            data-conversation-expressions
          >
            {`${expressions.length}表現`}
          </ChooserTile>
          <ChooserTile
            icon={<Scroll size={19} />}
            iconClassName="bg-violet-100 text-violet-600"
            label="滞在の記録"
            aria-expanded={recordOpen}
            onClick={() => setRecordOpen(!recordOpen)}
            data-conversation-record-toggle
          >
            {`${stay.order.length}場面`}
          </ChooserTile>
        </ChooserTiles>

        {recordOpen && (
          <section className="space-y-1.5" data-conversation-record>
            {stay.order.length === 0 && <p className="px-1 text-xs font-bold text-ink/55">場面を終えると、ここから何度でも開ける。</p>}
            {stay.order.map((id) => {
              const episode = conversationEpisode(id)
              const grade = CONVERSATION_GRADE_LABELS[stay.done[id]]
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => begin(startScene(stayId, stay, id, { seed: newSeed() }))}
                  className="flex w-full items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-left shadow-sm active:bg-brand-50"
                  data-conversation-record-row={id}
                  data-return-row={`record-${id}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold text-ink">{episode.title}</span>
                    <span className="block text-[11px] font-bold text-ink/50">{CONVERSATION_PLACES[episode.place]}</span>
                  </span>
                  <span className="shrink-0 text-[11px] font-extrabold" style={{ color: grade.color }}>{`${grade.mark} ${grade.label}`}</span>
                </button>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
