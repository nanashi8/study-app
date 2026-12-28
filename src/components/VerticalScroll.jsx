import { useLayoutEffect, useRef } from 'react'
import { VerticalTextContext, keepDigitsUpright, placeScroll, registerVerticalArea, settleScroll } from '../lib/verticalText.js'
import { cx } from './ui.jsx'

/**
 * 左へ続く縦書きの欄。外側の枠が横に動き、中（vt-text）が縦書き。この欄が出ているあいだ、上部メニューは右の列になる。
 * areaRef … 動く枠の要素を渡す ／ resetKey … 変わったら先頭（右はし）から見せる（問題番号など）
 */
export function VerticalScroll({ areaRef, resetKey, className, children, ...props }) {
  const outerRef = useRef(null)
  const innerRef = useRef(null)

  const setOuter = (node) => {
    outerRef.current = node
    if (typeof areaRef === 'function') areaRef(node)
    else if (areaRef) areaRef.current = node
  }

  useLayoutEffect(() => {
    const outer = outerRef.current
    const leave = registerVerticalArea()
    const stopDigits = keepDigitsUpright(innerRef.current)
    const note = () => { settleScroll(outer) }
    // 開いたときは書き出し（右はし）から。戻ってきたときは、このあと AppShell が離れたときの位置に置く。
    note()
    // 中身は左へ伸びるので、伸び縮みしても読んでいる所（右はしからの距離）を保つ。
    const observer = new ResizeObserver(note)
    observer.observe(innerRef.current)
    observer.observe(outer)
    // マウスのホイールは、縦に回しても読む向き（左）へ送る。
    const wheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      event.preventDefault()
      outer.scrollLeft -= event.deltaY
    }
    outer.addEventListener('scroll', note, { passive: true })
    outer.addEventListener('wheel', wheel, { passive: false })
    return () => {
      observer.disconnect()
      outer.removeEventListener('scroll', note)
      outer.removeEventListener('wheel', wheel)
      stopDigits()
      leave()
    }
  }, [])

  const resetRef = useRef(resetKey)
  useLayoutEffect(() => {
    if (resetRef.current === resetKey) return
    resetRef.current = resetKey
    placeScroll(outerRef.current, 0)
  }, [resetKey])

  return (
    <div ref={setOuter} className="vt-scroll" data-vertical-scroll {...props}>
      <div ref={innerRef} className={cx('vt-text', className)}>
        <VerticalTextContext.Provider value>{children}</VerticalTextContext.Provider>
      </div>
    </div>
  )
}
