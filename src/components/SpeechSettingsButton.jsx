import { useStore } from '../store/useStore.js'
import { Menu } from './Icons.jsx'
import { cx } from './ui.jsx'

// 画面の上のメニューを開くボタン。メニューの本体（SpeechSettings.jsx）は全体の進み具合のために英単語の辞書を使うので、
// ボタンだけを分けて、数学などのホームがメニューの本体を読まずに済むようにした（2026-12-17、起動を軽くするため）。
export function SpeechSettingsButton({
  className = '',
  compact = false,
  inverse = false,
  label = 'メニュー',
}) {
  const openSpeechSettings = useStore((state) => state.openSpeechSettings)

  return (
    <button
      type="button"
      onClick={() => openSpeechSettings()}
      aria-label={`${label}を開く`}
      aria-haspopup="dialog"
      data-settings-menu-trigger
      data-speech-settings-trigger
      className={cx(
        'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full font-extrabold transition-transform active:scale-90',
        compact ? 'w-11' : 'min-w-16 px-2.5',
        inverse
          ? 'bg-white/15 text-white active:bg-white/25'
          : 'bg-brand-50 text-brand-700 active:bg-brand-100',
        className,
      )}
    >
      <Menu size={compact ? 20 : 18} />
      {!compact && <span className="text-[11px]">{label}</span>}
    </button>
  )
}
