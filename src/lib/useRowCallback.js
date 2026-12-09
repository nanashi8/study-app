import { useCallback, useRef } from 'react'

/**
 * 一覧の行に渡す操作（スワイプ・押す）を、行ごとに変わらない関数にする（2026-12-09）。
 * 一覧を描き直すたびに行ごとに新しい関数を渡すと、memo にした行でも全部描き直されるため。
 * 返す forRow(row) は、同じ行（同じ row の物）には同じ関数を返し、呼ばれたときは最新の handler(row, ...args) を呼ぶ。
 */
export function useRowCallback(handler) {
  const latest = useRef(handler)
  latest.current = handler
  const cache = useRef(new WeakMap())
  return useCallback((row) => {
    let fn = cache.current.get(row)
    if (!fn) {
      fn = (...args) => latest.current(row, ...args)
      cache.current.set(row, fn)
    }
    return fn
  }, [])
}
