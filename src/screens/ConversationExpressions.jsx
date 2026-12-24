import { useScreenParam, useStore } from '../store/useStore.js'
import { conversationExpressionsForStage, conversationTurnsForExpression } from '../data/conversation/index.js'
import { CONVERSATION_FUNCTION_GROUPS, CONVERSATION_FUNCTIONS } from '../data/conversation/functions.js'
import { CONVERSATION_QUIZ_DOMAIN } from '../lib/conversationStoryState.js'
import { learnedExpressionIds } from '../lib/conversationStory.js'
import { contentQuizKey, normalizeContentQuizResults } from '../lib/contentProgress.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { SpeakButton } from '../components/SpeakButton.jsx'
import { cx } from '../components/ui.jsx'
import { ArrowRight } from '../components/Icons.jsx'

// 会話表現の一覧。言語の働き（お礼を言う・聞き直す など）ごとに並べ、行を押すとその表現の会話だけを練習する。
const STAGES = Object.freeze([
  { id: 'junior', label: '高校受験' },
  { id: 'senior', label: '大学受験' },
])

function Tabs({ label, items, value, onChange, name }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === value}
          onClick={() => onChange(item.id)}
          className={cx(
            'min-h-10 rounded-full px-3.5 text-xs font-extrabold',
            item.id === value ? 'bg-brand-600 text-white' : 'bg-white text-ink/60 shadow-sm active:bg-brand-50',
          )}
          {...{ [`data-conversation-${name}`]: item.id }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function ConversationExpressionsScreen() {
  const navigate = useStore((state) => state.navigate)
  const story = useStore((state) => state.conversationStory)
  const quizResults = normalizeContentQuizResults(useStore((state) => state.contentQuizResults))
  const [stage, setStage] = useScreenParam('stage', (value) => (value === 'senior' ? 'senior' : 'junior'))
  const [groupId, setGroupId] = useScreenParam('group', (value) => (CONVERSATION_FUNCTION_GROUPS.some((group) => group.id === value) ? value : 'smooth'))
  const group = CONVERSATION_FUNCTION_GROUPS.find((item) => item.id === groupId)
  const expressions = conversationExpressionsForStage(stage)
  const learned = learnedExpressionIds(story.stays[stage === 'senior' ? 'second' : 'first'])
  const returnTo = { screen: 'conversationExpressions', params: { stage, group: groupId } }

  const statusOf = (item) => {
    const results = conversationTurnsForExpression(item.id).map((turn) => quizResults[contentQuizKey(CONVERSATION_QUIZ_DOMAIN, turn.id)]?.lastResult)
    if (results.some((result) => result === 'wrong')) return { label: '言い直す', className: 'text-rose-700' }
    if (results.every((result) => result === 'correct')) return { label: '正解', className: 'text-emerald-700' }
    return learned.has(item.id) ? { label: '学んだ', className: 'text-brand-700' } : { label: 'まだ', className: 'text-ink/45' }
  }

  return (
    <div className="pb-8">
      <ScreenHeader title="表現の一覧" subtitle="働きごとに見る。押すと、その表現の会話を練習する" />
      <div className="space-y-4 px-4 pt-3">
        <Tabs label="学年を選ぶ" name="stage" items={STAGES} value={stage} onChange={setStage} />
        <Tabs label="働きを選ぶ" name="group" items={CONVERSATION_FUNCTION_GROUPS} value={groupId} onChange={setGroupId} />
        {group.functions.map(([fn]) => {
          const items = expressions.filter((item) => item.fn === fn)
          if (!items.length) return null
          return (
            <section key={fn} className="space-y-1.5" data-conversation-function={fn}>
              <h2 className="px-1 text-sm font-extrabold text-ink/70">{CONVERSATION_FUNCTIONS[fn].label}</h2>
              <ul className="divide-y divide-slate-100 rounded-2xl bg-white shadow-sm">
                {items.map((item) => {
                  const status = statusOf(item)
                  return (
                    <li key={item.id} className="flex items-start gap-2 px-3 py-2.5" data-conversation-expression={item.id} data-return-row={item.id} data-speech-group>
                      <SpeakButton text={item.en.replaceAll('~', '…')} size="sm" title="表現の読み上げ" />
                      <button
                        type="button"
                        onClick={() => navigate('conversationPlay', { ids: conversationTurnsForExpression(item.id).map((turn) => turn.id), returnTo })}
                        className="flex min-w-0 flex-1 items-start gap-2 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-english font-extrabold leading-snug text-ink" lang="en">{item.en}</span>
                          <span className="block text-xs font-extrabold text-brand-700">{item.ja}</span>
                          <span className="mt-0.5 block text-[11px] font-bold leading-relaxed text-ink/60">{item.note}</span>
                        </span>
                        <span className={cx('shrink-0 pt-0.5 text-[10px] font-extrabold', status.className)}>{status.label}</span>
                        <ArrowRight size={14} className="mt-1 shrink-0 text-ink/25" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
