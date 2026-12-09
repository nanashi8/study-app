import { useEffect, useState, useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import { catalogMemoryReady } from '../lib/catalogMemory.js'

const subscribeHydration = (callback) => useStore.persist.onFinishHydration(callback)
const hasHydrated = () => useStore.persist.hasHydrated()

/**
 * 端末に保存した学習の記録を読み戻し終えてから画面を出す。
 * 保存先の IndexedDB は読み戻しが非同期なので、読み戻す前の空の記録で出題を組んだり、
 * 画面が空の記録を前提に動いたりしないようにする（lib/appStorage.js）。
 * 一覧を確認の見え方（lib/catalogMemory.js）も読み戻してから出し、一覧を前の続きから開けるようにする。
 */
export function StoreReady({ children }) {
  const ready = useSyncExternalStore(subscribeHydration, hasHydrated, hasHydrated)
  const [catalogReady, setCatalogReady] = useState(false)
  useEffect(() => {
    let alive = true
    catalogMemoryReady().then(() => {
      if (alive) setCatalogReady(true)
    })
    return () => {
      alive = false
    }
  }, [])
  if (!ready || !catalogReady) return null
  return children
}
