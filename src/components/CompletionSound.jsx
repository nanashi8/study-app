import { useEffect } from 'react'
import { playSound } from '../lib/soundEffects.js'

// 学習を終えた表示（完了レポート・結果の画面・各テストの終わり）に置くと、出たときに完了の音を1回鳴らす。
// 開発版の StrictMode で effect が2回動いても、soundEffects.js が続けて鳴らさない。
export function CompletionSound() {
  useEffect(() => {
    playSound('complete')
  }, [])
  return null
}
