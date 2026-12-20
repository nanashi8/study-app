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
  // 見出しの行は置かず、短い札をボタンの左に置いて1行ずつ（2026-12-20、4行で暗記カードの下を大きく占めていた。
  // requests/2026-12-20-study-dock-compact.json）。ほかの欄と並ぶとき（titled）は、札の上の名前を読み上げに渡す。
  const rowClass = 'grid grid-cols-[2.75rem_1fr] items-center gap-1'
  const labelClass = 'text-[11px] font-extrabold leading-tight text-ink/60'
  const buttonClass = (on) => cx(
    'h-10 whitespace-nowrap rounded-lg px-0.5 font-extrabold transition-colors',
    on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink/60 active:bg-slate-200',
  )
  return (
    <div className="space-y-1 px-2 py-1" data-confirm-drill-console role={titled ? 'group' : undefined} aria-label={titled ? '確認の書き取り' : undefined}>
      <div className={rowClass} data-confirm-drill-row="rounds">
        <span className={labelClass}>{'回数'}</span>
        <div role="group" aria-label="確認でスペルを並べる回数" className="grid grid-cols-5 gap-1">
          {CONFIRM_ROUNDS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={rounds === value}
              onClick={() => setSetting('confirmRounds', value)}
              data-confirm-rounds={value}
              className={cx(buttonClass(rounds === value), 'text-sm')}
            >
              {value}回
            </button>
          ))}
        </div>
      </div>
      <div className={rowClass} data-confirm-drill-row="advance">
        <span className={labelClass}>{'移り方'}</span>
        <div role="group" aria-label="確認の回と回の間の移り方" className="grid grid-cols-[1fr_1fr_1fr_1.6fr] gap-1">
          {CONFIRM_ADVANCE.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={advance === option.id}
              onClick={() => setSetting('confirmAdvance', option.id)}
              data-confirm-advance={option.id}
              className={cx(buttonClass(advance === option.id), 'text-[11px]')}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
