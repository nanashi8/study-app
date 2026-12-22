import { useEffect } from 'react'
import { prepareSound } from './soundEffects.js'

/** 一覧を出したあとの手のあいたときに、払ったときの音の部品を用意する。 */
export function useMarkSoundReady() {
  useEffect(() => {
    const timer = setTimeout(() => prepareSound('card'), 600)
    return () => clearTimeout(timer)
  }, [])
}
