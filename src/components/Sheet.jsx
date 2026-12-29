import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx, IconButton } from './ui.jsx'
import { Close } from './Icons.jsx'
import { VerticalScroll } from './VerticalScroll.jsx'
import { keepDigitsUpright, useVerticalText } from '../lib/verticalText.js'

/**
 * 下から出るボトムシート。アプリ幅(max-w-md)に揃えて中央寄せ表示。
 * 縦書きの欄の中から開いた窓は、中身も左へ続く縦書きにし、題と閉じるボタンを右の列に置く。
 * 文字を打つための窓は horizontal を渡して横書きのままにする。
 */
// 縦書きの窓の題。数字・絵文字を本文と同じ組み方にする（部品が消えるときに見張りも止まる）。
const keepTitleUpright = (node) => keepDigitsUpright(node)

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer = null,
  scrollAreaRef = null,
  horizontal = false,
  maxH = 'min(85svh, calc(var(--app-visual-viewport-height) - 0.5rem))',
}) {
  const layerRef = useRef(null)
  const vertical = useVerticalText() && !horizontal
  const longTitle = title?.length > 12
  useEffect(() => {
    if (!open) return
    // シートの上にシートを重ねたとき（長文の単語から単語帳を選ぶなど）は、いちばん上だけを閉じる。
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      const layers = document.querySelectorAll('[data-sheet-layer]')
      if (layerRef.current && layers[layers.length - 1] !== layerRef.current) return
      onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  // 画面側のバー（backdrop-blur などで重なりの文脈を作る要素）の下に潜り込まないよう、
  // シートは呼び出し位置ではなく body 直下へ描く。
  const layer = (
    <div ref={layerRef} className="app-viewport-overlay fixed inset-x-0 z-[70] flex items-end justify-center" data-sheet-layer>
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className="relative flex w-full max-w-md flex-col overflow-hidden rounded-t-[2rem] bg-paper shadow-[0_-10px_40px_-10px_rgba(30,27,75,0.4)] animate-slide-up"
        style={vertical ? { height: 'min(72svh, 40rem, calc(var(--app-visual-viewport-height) - 0.5rem))' } : { maxHeight: maxH }}
        data-vertical-sheet={vertical || undefined}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pt-3 pb-1">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-ink/15" />
        </div>
        {title && !vertical && (
          <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-2">
            <h3 className="min-w-0 font-display text-xl font-extrabold leading-tight text-ink">
              {title}
            </h3>
            <div className="shrink-0">
              <IconButton onClick={onClose} aria-label="閉じる">
                <Close size={20} />
              </IconButton>
            </div>
          </div>
        )}
        {vertical ? (
          <div className={cx('vt-sheet-body', !footer && 'pb-[var(--app-bottom-clearance)]')}>
            <VerticalScroll areaRef={scrollAreaRef} data-sheet-scroll-area>{children}</VerticalScroll>
            <div className="vt-sheet-rail">
              <IconButton onClick={onClose} aria-label="閉じる">
                <Close size={20} />
              </IconButton>
              {title && <h3 ref={keepTitleUpright} data-long={longTitle || undefined} className="font-display font-extrabold text-ink">{title}</h3>}
            </div>
          </div>
        ) : (
          <div
            ref={scrollAreaRef}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-[calc(1.5rem+var(--app-bottom-clearance))]"
            data-sheet-scroll-area
          >
            {children}
          </div>
        )}
        {footer && (
          <div
            className="shrink-0 border-t border-brand-100 bg-paper px-5 pt-3 pb-[calc(0.75rem+var(--app-bottom-clearance))]"
            data-sheet-footer
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  )
  return typeof document === 'undefined' ? layer : createPortal(layer, document.body)
}
