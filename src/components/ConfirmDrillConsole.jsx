import { useContentSettings, useStore } from '../store/useStore.js'
import { CONFIRM_ADVANCE, CONFIRM_ROUNDS, normalizeConfirmAdvance, normalizeConfirmRounds } from '../lib/confirmRounds.js'
import { cx } from './ui.jsx'

// 下部の枠（SpeechConsole）は入口に入るので、ここは教材のデータを読まない（練習の本体は CardConfirmDrill.jsx）。
/**
 * 画面下部の枠の「確認」。確認の書き取りで並べる回数を1〜5回から選び、回と回の間の移り方を
 * すぐ・1.5秒・3秒・次へを押すから選ぶ（設定 confirmAdvance、2026-12-20）。
 * 値は出題バランスと同じく、いま開いている教材の設定 confirmRounds に保存する（端末に残る。メニューの「設定」の「暗記・テスト」でも変えられる）。
 */
export function ConfirmDrillConsole({ titled = false }) {
  const settings = useContentSettings()
  const setSetting = useStore((state) => state.setSetting)
  const rounds = normalizeConfirmRounds(settings.confirmRounds)
  const advance = normalizeConfirmAdvance(settings.confirmAdvance)
  return (
    <div className="px-2 py-1" data-confirm-drill-console>
      <p className="flex h-8 items-center text-[11px] font-extrabold text-ink/60">
        {titled ? '確認の書き取り：' : ''}「確認」でスペルを並べる回数
      </p>
      <div role="group" aria-label="確認でスペルを並べる回数" className="grid min-h-11 grid-cols-5 gap-1">
        {CONFIRM_ROUNDS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={rounds === value}
            onClick={() => setSetting('confirmRounds', value)}
            data-confirm-rounds={value}
            className={cx(
              'rounded-lg text-sm font-extrabold transition-colors',
              rounds === value ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink/60 active:bg-slate-200',
            )}
          >
            {value}回
          </button>
        ))}
      </div>
      <p className="flex h-8 items-center text-[11px] font-extrabold text-ink/60">
        {'回と回の間の移り方'}
      </p>
      <div role="group" aria-label="確認の回と回の間の移り方" className="grid min-h-11 grid-cols-4 gap-1">
        {CONFIRM_ADVANCE.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={advance === option.id}
            onClick={() => setSetting('confirmAdvance', option.id)}
            data-confirm-advance={option.id}
            className={cx(
              'whitespace-nowrap rounded-lg px-0.5 text-xs font-extrabold transition-colors',
              advance === option.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink/60 active:bg-slate-200',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
