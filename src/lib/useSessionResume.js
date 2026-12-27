import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import {
  clearItemLookup, keepSessionValue, recordsAtStart, recordsBefore, resumedSessionValue, setItemLookup, settleResumedSession, writeSessionValue,
} from './sessionResume.js'

// 学習の途中の状態を持つ画面が、useState・useRef の代わりに使う。使い方は同じで、はじめに名前を渡す（画面の中で重ならない名前）。
// 更新などで読み込み直しても、同じ値から続く（lib/sessionResume.js）。

const initialOf = (name, initial) => {
  const found = resumedSessionValue(name)
  if (found) return found.value
  return typeof initial === 'function' ? initial() : initial
}

function useKept(name, write) {
  const latest = useRef(write)
  latest.current = write
  useEffect(() => {
    const release = keepSessionValue(name, () => latest.current())
    settleResumedSession()
    return release
  }, [name])
}

/** この画面の項目を id から引く関数。途中の状態を読む前（画面の最初）に呼ぶ。 */
export function useSessionItems(lookup) {
  setItemLookup(lookup)
  useEffect(() => {
    setItemLookup(lookup)
    return () => clearItemLookup(lookup)
  }, [lookup])
}

export function useSessionState(name, initial) {
  const pair = useState(() => initialOf(name, initial))
  useKept(name, () => writeSessionValue(pair[0]))
  return pair
}

export function useSessionRef(name, initial) {
  const [first] = useState(() => ({ value: initialOf(name, () => initial) }))
  const ref = useRef(first.value)
  useKept(name, () => writeSessionValue(ref.current))
  return ref
}

/** 始めたときの記録（ストアの field）。結果で「前の段階」と比べるのに使う。 */
export function useRecordsAtStart(field) {
  const name = `records:${field}`
  const [start] = useState(() => {
    const now = useStore.getState()[field]
    const found = resumedSessionValue(name)
    return found ? recordsAtStart(now, found.value) : now
  })
  const write = useCallback(() => writeSessionValue(recordsBefore(start, useStore.getState()[field])), [field, start])
  useKept(name, write)
  return useRef(start)
}

/** key が同じ間は同じ値を使う（選択肢の並びなど）。読み込み直しても、いま見ている問題の並びが変わらない。 */
export function useSessionMemo(name, make, key) {
  const memo = useSessionRef(name, null)
  if (!memo.current || memo.current.key !== key) memo.current = { key, value: make() }
  return memo.current.value
}
