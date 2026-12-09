import { useEffect, useRef } from 'react'
import { rememberCatalog } from './catalogMemory.js'

/**
 * 一覧の部品が自分で持つ見え方（英単語の一覧・18教材の一覧）を、端末に保存し続ける（lib/catalogMemory.js）。
 * snapshot(scrollTop) は catalogReturnState の形を返す関数。描くたびに比べ、変わったときだけ書く。
 * スクロールは少し止まったら・一覧を閉じるときに書く。
 */
export function useRememberedCatalog(memoryKey, snapshot, listRef) {
  const latest = useRef(snapshot)
  latest.current = snapshot
  const written = useRef('')

  // 位置は一覧の要素から読む。閉じるときは要素が外れているので、控えた要素から読む。
  const lastTop = useRef(0)
  const save = (list = listRef.current) => {
    if (!memoryKey) return
    if (list) lastTop.current = list.scrollTop
    const value = latest.current(lastTop.current)
    const text = JSON.stringify(value)
    if (text === written.current) return
    written.current = text
    rememberCatalog(memoryKey, value)
  }
  const saveRef = useRef(save)
  saveRef.current = save

  useEffect(() => {
    saveRef.current()
  })

  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined
    let timer = null
    const onScroll = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = null
        saveRef.current(list)
      }, 250)
    }
    const flush = () => {
      if (timer) clearTimeout(timer)
      timer = null
      saveRef.current(list)
    }
    const hidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    list.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      list.removeEventListener('scroll', onScroll)
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hidden)
      // 閉じるときは、まだ書いていない位置を書く（一覧の要素は外れる前の位置を持っている）。
      if (timer) flush()
    }
  }, [listRef, memoryKey])
}
