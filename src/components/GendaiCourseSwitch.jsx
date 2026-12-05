import { GENDAI_COURSES } from '../data/gendai/index.js'
import { readChoice } from '../lib/screenParams.js'
import { cx } from './ui.jsx'

// 現代文アプリの2コース（高校入試・大学入試）の切り替え。ホームとルールの画面で使う。
// コースは画面の params（course）に置き、本文やルールから戻ったときも同じコースで始める。
export const readGendaiCourse = readChoice(GENDAI_COURSES.map((course) => course.id), GENDAI_COURSES[0].id)

export function GendaiCourseSwitch({ courseId, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="コースを選ぶ">
      {GENDAI_COURSES.map((course) => {
        const active = course.id === courseId
        return (
          <button
            key={course.id}
            type="button"
            onClick={() => onChange(course.id)}
            aria-pressed={active}
            data-gendai-course={course.id}
            className={cx(
              'min-h-14 rounded-2xl border-2 px-3 py-2 text-left transition-colors',
              active ? 'border-sky-700 bg-sky-700 text-white' : 'border-brand-100 bg-white text-ink',
            )}
          >
            <span className="block font-display text-base font-extrabold leading-tight">{course.label}</span>
            <span className={cx('mt-0.5 block text-[11px] font-bold leading-snug', active ? 'text-white/80' : 'text-ink/50')}>{course.target}</span>
          </button>
        )
      })}
    </div>
  )
}
