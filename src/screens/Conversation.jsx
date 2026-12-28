import { useMemo } from 'react'
import { useScreenParam, useStore } from '../store/useStore.js'
import {
  conversationEpisode,
  conversationExpressionsForStage,
  conversationTopic,
  conversationTurnsForStage,
} from '../data/conversation/index.js'
import { CONVERSATION_PEOPLE, CONVERSATION_PLACES } from '../data/conversation/people.js'
import { conversationSide } from '../data/conversation/sides.js'
import {
  expressionProgress,
  finishSession,
  latestThought,
  levelOf,
  levelRecord,
  levelScenes,
  levelStays,
  levelTopics,
  peopleMet,
  reviewTurns,
  sessionPlayable,
  startAnywhere,
  startTalk,
  startVisit,
  startWalk,
  trailSoFar,
  visitablePeople,
} from '../lib/conversationStory.js'
import { CONVERSATION_QUIZ_DOMAIN } from '../lib/conversationStoryState.js'
import { summarizeCompletionItems, summarizeQuizItems } from '../lib/contentProgress.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { LearningStatusBars } from '../components/LearningStatusBars.jsx'
import { ChooserTile, ChooserTiles, TodayCard, TodayRow } from '../components/ContentTop.jsx'
import { Card, cx } from '../components/ui.jsx'
import { ArrowRight, Book, ChevronDown, Play, Refresh } from '../components/Icons.jsx'

// 会話表現の教材の入口。範囲（高校受験・大学受験・両方）を選んで会話を始めると、答えしだいで場所・話題・相手が変わりながら、
// 「終わる」を押すまで続く（lib/conversationStory.js）。どの場面・話題も、最初から自由に選べる。
// 仲の深さは数値やゲージで出さず、相手の気持ちで伝える。絵は使わず、場所・人を文字で出す。

export const CONVERSATION_GRADE_LABELS = Object.freeze({
  best: { mark: '◎', label: 'ぴったり', color: '#047857' },
  okay: { mark: '○', label: '通じた', color: '#b45309' },
  miss: { mark: '△', label: '助けてもらった', color: '#be123c' },
})

const UNITS = { learning: '表現', quiz: '問' }
const newSeed = () => 1 + Math.floor(Math.random() * 9000)

const nameOf = (person) => CONVERSATION_PEOPLE[person].name

/** 日本語の文の中での人の呼び方。名前のない人は、役どころで呼ぶ。 */
export const conversationPersonLabel = (person) => (
  /^(Officer|Guide|Taxi driver)$/.test(nameOf(person)) || CONVERSATION_PEOPLE[person].kind === 'stranger' ? CONVERSATION_PEOPLE[person].role : nameOf(person)
)

/** 会話の題。 */
export function conversationSessionTitle(session) {
  if (session.kind === 'scene') return conversationEpisode(session.episode).title
  if (session.kind === 'side') return conversationSide(session.side).title
  if (session.kind === 'topic') return conversationTopic(session.topic).title
  if (session.kind === 'visit') return `${nameOf(session.person)} との話`
  return session.kind === 'walk' ? '町を歩く' : '選んだ表現の練習'
}

const LEVELS = Object.freeze([
  { id: 'junior', label: '高校受験' },
  { id: 'senior', label: '大学受験' },
  { id: 'both', label: '両方' },
])

function LevelTabs({ level, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="範囲を選ぶ">
      {LEVELS.map((item) => {
        const selected = item.id === level
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={cx(
              'min-h-12 rounded-2xl border-2 px-2 py-2 text-center text-sm font-extrabold transition-colors',
              selected ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-ink active:bg-slate-50',
            )}
            data-conversation-level={item.id}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

/** 場面・話題の1行。した会話には、出来の印を付ける。 */
function TalkRow({ kind, id, title, detail, grade, seen, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-12 w-full items-center gap-2.5 px-3.5 py-2 text-left active:bg-brand-50"
      data-conversation-talk={id}
      data-kind={kind}
      data-return-row={id}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug text-ink">{title}</span>
        {detail && <span className="block text-[11px] font-bold leading-snug text-ink/55">{detail}</span>}
      </span>
      {grade
        ? <span className="shrink-0 text-[11px] font-extrabold" style={{ color: grade.color }}>{`${grade.mark} ${grade.label}`}</span>
        : seen && <span className="shrink-0 text-[11px] font-extrabold text-ink/50">話した</span>}
      <ArrowRight size={16} className="shrink-0 text-ink/25" />
    </button>
  )
}

/** 場所ごと・話題の一覧。見出しを押すと開く。 */
function Group({ id, title, count, open, onToggle, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" data-conversation-group={id}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2 text-left active:bg-slate-50">
        <span className="min-w-0 flex-1 text-sm font-extrabold text-ink">{title}</span>
        <span className="shrink-0 text-[11px] font-bold text-ink/50">{count}</span>
        <ChevronDown size={16} className={cx('shrink-0 text-ink/40 transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="divide-y divide-slate-100 border-t border-slate-100">{children}</div>}
    </div>
  )
}

export function ConversationScreen() {
  const navigate = useStore((state) => state.navigate)
  const story = useStore((state) => state.conversationStory)
  const quizResults = useStore((state) => state.contentQuizResults)
  const setStory = useStore((state) => state.setConversationStory)
  const [openGroup, setOpenGroup] = useScreenParam('group', (value) => (typeof value === 'string' ? value : ''))
  const level = levelOf(story)
  const talked = trailSoFar(story).length
  const session = story.session && sessionPlayable(story.session) ? story.session : null

  const view = useMemo(() => {
    const record = levelRecord(story, level)
    const scenes = levelScenes(level).map(({ kind, id }) => {
      const data = kind === 'side' ? conversationSide(id) : conversationEpisode(id)
      return { kind, id, title: data.title, place: data.place, who: data.who, grade: CONVERSATION_GRADE_LABELS[record.done[id]], seen: Boolean(record.seen[id]) }
    })
    const topics = levelTopics(level).map(({ id, title }) => ({ kind: 'topic', id, title, seen: Boolean(record.seen[id]) }))
    const people = visitablePeople(story)
    return {
      groups: Object.entries(CONVERSATION_PLACES)
        .map(([place, title]) => ({ id: place, title, rows: scenes.filter((scene) => scene.place === place) }))
        .filter(({ rows }) => rows.length),
      topics,
      total: scenes.length + topics.length,
      seen: [...scenes, ...topics].filter((row) => row.seen).length,
      places: new Set(scenes.filter((row) => row.seen).map((row) => row.place)).size,
      met: peopleMet(record).length,
      people: people.map((row) => ({ ...row, thought: latestThought(record, row.person) })),
      review: reviewTurns(story).length,
      waiting: record.queue.length,
      progress: expressionProgress([record]),
      stages: levelStays(level).map((id) => (id === 'second' ? 'senior' : 'junior')),
    }
  }, [story, level])

  const quiz = summarizeQuizItems({ items: view.stages.flatMap(conversationTurnsForStage), quizResults, quizDomain: CONVERSATION_QUIZ_DOMAIN })
  const expressions = view.stages.flatMap(conversationExpressionsForStage)
  const learning = summarizeCompletionItems({ items: expressions, ...view.progress })

  // 途中の会話があるときは、答えた分を記録に入れてから、新しい会話を始める。
  const begin = (start) => {
    setStory((state) => {
      const before = state.session && sessionPlayable(state.session) ? finishSession(state, state.session, { stopped: true }) : state
      const next = start(before)
      return next ? { ...before, session: next } : {}
    })
    navigate('conversationPlay')
  }
  const toggle = (id) => setOpenGroup(openGroup === id ? '' : id)
  const row = (item) => (
    <TalkRow
      key={item.id}
      {...item}
      detail={item.who ? `${CONVERSATION_PEOPLE[item.who].name}（${CONVERSATION_PEOPLE[item.who].role}）` : null}
      onOpen={() => begin((state) => startTalk(state, item, { seed: newSeed() }))}
    />
  )

  return (
    <div className="pb-8">
      <ScreenHeader title="会話表現" subtitle="返事を選ぶと、場所・話題・相手が変わりながら会話が続く" />
      <div className="space-y-5 px-4 pt-3">
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-extrabold text-ink/70">どの範囲の会話をする？</h2>
          <LevelTabs level={story.level} onChange={(id) => setStory(() => ({ level: id }))} />
        </section>

        {story.level && (
          <>
            <TodayCard>
              {session && (
                <TodayRow
                  icon={<Play size={18} />}
                  iconClassName="bg-brand-100 text-brand-600"
                  title="続きから"
                  detail={session.kind === 'scene' || session.kind === 'side'
                    ? `${CONVERSATION_PLACES[(conversationEpisode(session.episode) ?? conversationSide(session.side)).place]}・${conversationSessionTitle(session)}`
                    : conversationSessionTitle(session)}
                  onClick={() => navigate('conversationPlay')}
                  data-conversation-continue
                />
              )}
              <TodayRow
                icon={<ArrowRight size={18} />}
                iconClassName="bg-emerald-100 text-emerald-700"
                title={session ? '新しい会話を始める' : '会話を始める'}
                detail="まだしていない会話から。終わるまで、いくらでも続く。"
                onClick={() => begin((state) => startAnywhere(state, { seed: newSeed() }))}
                data-conversation-start
              />
              {talked > 0 && (
                <TodayRow
                  icon={<Book size={18} />}
                  iconClassName="bg-sky-100 text-sky-600"
                  title="ここまでのまとめ"
                  detail={`続けている${talked}つの会話で学んだ表現と、言い直したい言い方を見る。`}
                  onClick={() => navigate('conversationPlay', { summary: true })}
                  data-conversation-summary
                />
              )}
              {view.review > 0 && (
                <TodayRow
                  icon={<Refresh size={20} />}
                  iconClassName="bg-hint/20 text-amber-600"
                  title="町を歩く"
                  detail={view.waiting ? `言い直したい表現が${view.waiting}問。会った人と別の会話で確かめる。` : '会った人と、別の会話でもう一度話す。'}
                  detailClassName={view.waiting ? 'text-amber-700' : 'text-ink/55'}
                  onClick={() => begin((state) => startWalk(state, { seed: newSeed() }))}
                  data-conversation-walk
                />
              )}
            </TodayCard>

            <Card className="p-4" data-conversation-status>
              <dl className="grid grid-cols-3 gap-2 text-center" data-conversation-reach>
                {[
                  ['した会話', `${view.seen}/${view.total}`],
                  ['行った場所', view.places],
                  ['会った人', view.met],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-paper px-1 py-2">
                    <dt className="text-[10px] font-extrabold text-ink/50">{label}</dt>
                    <dd className="font-display text-base font-extrabold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              <LearningStatusBars progress={{ ...learning, quiz: quiz.counts }} className="mt-3" compact units={UNITS} />
            </Card>

            {view.people.length > 0 && (
              <section className="space-y-2" data-conversation-people={view.people.length}>
                <h2 className="px-1 text-sm font-extrabold text-ink/70">会った人とまた話す</h2>
                <div className="grid grid-cols-2 gap-2">
                  {view.people.map(({ person, waiting, thought }) => (
                    <button
                      key={person}
                      type="button"
                      onClick={() => begin((state) => startVisit(state, person, { seed: newSeed() }))}
                      className="flex min-w-0 flex-col justify-start rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 text-left shadow-sm transition-transform active:scale-[0.98]"
                      data-conversation-person={person}
                    >
                      <span className="block truncate text-sm font-extrabold text-ink">{nameOf(person)}</span>
                      <span className="block text-[11px] font-bold leading-snug text-ink/50">{CONVERSATION_PEOPLE[person].role}</span>
                      {waiting > 0 && <span className="block text-[11px] font-extrabold text-amber-700">{`言い直したい表現 ${waiting}`}</span>}
                      {thought && <span className="mt-1 block text-[11px] font-bold leading-snug text-ink/70" data-conversation-latest-thought>{`（${thought}）`}</span>}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <ChooserTiles>
              <ChooserTile
                icon={<Book size={19} />}
                iconClassName="bg-sky-100 text-sky-600"
                label="表現の一覧"
                onClick={() => navigate('conversationExpressions', { stage: view.stages[0] })}
                data-conversation-expressions
              >
                {`${expressions.length}表現`}
              </ChooserTile>
            </ChooserTiles>

            <section className="space-y-2" data-conversation-places>
              <h2 className="px-1 text-sm font-extrabold text-ink/70">場所や話題を選んで始める</h2>
              <Group id="topics" title="いろいろな話題" count={`${view.topics.length}話題`} open={openGroup === 'topics'} onToggle={() => toggle('topics')}>
                {view.topics.map(row)}
              </Group>
              {view.groups.map((group) => (
                <Group key={group.id} id={group.id} title={group.title} count={`${group.rows.length}場面`} open={openGroup === group.id} onToggle={() => toggle(group.id)}>
                  {group.rows.map(row)}
                </Group>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
