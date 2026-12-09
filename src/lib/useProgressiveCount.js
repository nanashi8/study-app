import { useEffect, useState } from 'react'

/**
 * 一覧に行を足すとき、一度に全部描かず、1コマに step 行ずつ描き足す（2026-12-09）。
 * 一番下で次の80行を一度に描くと、スマホで100〜300msスクロールが止まり、カクついていたため。
 * target が減ったとき（しぼり込み・隠した行）は、すぐ target に合わせる。最初に描く数（initial）はそのまま描く。
 */
export function useProgressiveCount(target, { step = 20, initial = target } = {}) {
  const [shown, setShown] = useState(() => Math.min(target, initial))
  const count = Math.min(shown, target)
  useEffect(() => {
    if (shown >= target) return undefined
    const frame = requestAnimationFrame(() => setShown((current) => Math.min(target, current + step)))
    return () => cancelAnimationFrame(frame)
  }, [shown, step, target])
  // 減ったときは描く数も減らす（次に増えたとき、減った所から描き足す）。
  useEffect(() => {
    if (shown > target) setShown(target)
  }, [shown, target])
  return count
}
