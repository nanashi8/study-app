import { useScreenParam } from '../store/useStore.js'
import { GENDAI_COURSES_BY_ID, GENDAI_RULE_PHASES, gendaiRulesByPhase, gendaiRulesForCourse } from '../data/gendai/index.js'
import { readChoice } from '../lib/screenParams.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { GendaiCourseSwitch, readGendaiCourse } from '../components/GendaiCourseSwitch.jsx'
import { GendaiRuleCard } from '../components/GendaiRuleCard.jsx'
import { cx } from '../components/ui.jsx'
import { GENDAI_COLOR } from './GendaiHome.jsx'

const FILTER_ALL = 'all'
const readPhase = readChoice([FILTER_ALL, ...GENDAI_RULE_PHASES.map((phase) => phase.id)], FILTER_ALL)

export function GendaiRulesScreen() {
  // 段階の絞り込みは params に置き、問題から戻ったときも同じ段階を見られるようにする。
  const [phaseId, setPhaseId] = useScreenParam('phase', readPhase)
  // コースもparamsに置く。ルールと、ルールを使う問題は、そのコースのものだけを見せる。
  const [courseId, setCourseId] = useScreenParam('course', readGendaiCourse)
  const course = GENDAI_COURSES_BY_ID[courseId]
  const courseRules = gendaiRulesForCourse(courseId)
  const visible = phaseId === FILTER_ALL ? courseRules : gendaiRulesByPhase(phaseId, courseId)

  return (
    <div className="pb-8">
      <ScreenHeader title="現代文の読み方のルール" subtitle={`${course.label}・${GENDAI_RULE_PHASES.length}つの段階・${courseRules.length}のルール`} color={GENDAI_COLOR} />

      <div className="space-y-4 px-4 pt-3">
        <GendaiCourseSwitch courseId={courseId} onChange={setCourseId} />

        <ol className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-slate-200" aria-label={`読み方の${GENDAI_RULE_PHASES.length}つの段階`}>
          {GENDAI_RULE_PHASES.map((phase) => (
            <li key={phase.id} className="flex items-start gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base"
                style={{ backgroundColor: `${phase.color}18`, color: phase.color }}
                aria-hidden="true"
              >
                {phase.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-black" style={{ color: phase.color }}>{`段階${phase.step}`}</p>
                <p className="text-sm font-extrabold text-ink">{phase.label}</p>
                <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink/55">{phase.description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="-mx-4 overflow-x-auto px-4 pb-1" aria-label="段階でルールを絞り込む">
          <div className="flex w-max gap-2">
            {[{ id: FILTER_ALL, label: 'すべて', color: GENDAI_COLOR, count: courseRules.length }, ...GENDAI_RULE_PHASES.map((phase) => ({
              id: phase.id,
              label: `${phase.icon} ${phase.label}`,
              color: phase.color,
              count: gendaiRulesByPhase(phase.id, courseId).length,
            }))].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPhaseId(item.id)}
                aria-pressed={phaseId === item.id}
                className={cx(
                  'min-h-10 rounded-full border px-4 text-sm font-extrabold',
                  phaseId === item.id ? 'text-white' : 'border-brand-100 bg-white text-ink/60',
                )}
                style={phaseId === item.id ? { backgroundColor: item.color, borderColor: item.color } : undefined}
              >
                {item.label} {item.count}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visible.map((rule) => (
            <GendaiRuleCard key={rule.id} rule={rule} />
          ))}
        </div>
      </div>
    </div>
  )
}
