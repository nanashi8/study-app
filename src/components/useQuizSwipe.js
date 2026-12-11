import { useMemo, useState } from 'react'
import { useHorizontalSwipe } from './useHorizontalSwipe.js'

/**
 * テストの問題の欄を左右に払って問題を変える（2026-12-11 利用者の依頼）。
 * 左へ払うと onNext（次へ・答える前ならスキップ）、右へ払うと onPrevious（前の問題へ）。
 * 返す関数を欄の ref に渡す。欄が後から現れても（出せる問題が無い画面から組み直したときも）付く。
 */
export function useQuizSwipe({ onNext, onPrevious }) {
  const [element, setElement] = useState(null)
  const ref = useMemo(() => ({ current: element }), [element])
  useHorizontalSwipe(ref, {
    onEnd: (direction) => {
      if (direction === 'next') onNext?.()
      else if (direction === 'previous') onPrevious?.()
    },
  })
  return setElement
}
