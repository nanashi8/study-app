import { useEffect, useRef } from 'react'
import { settleScroll } from '../lib/verticalText.js'
import { Button } from './ui.jsx'

// 縦書きの一覧（国語）は左へ伸びるので、足した直後はボタンが見える所へ来て、位置を戻すと見えなくなる。
// 戻す前の見え方で知らせが来ると、1回で2回分の行を足すので、位置を戻してから本当に見えているかを確かめる。
const seenInVertical = (node) => {
  const area = node.closest('[data-vertical-scroll]')
  if (!area) return true
  settleScroll(area)
  const [button, view] = [node.getBoundingClientRect(), area.getBoundingClientRect()]
  return button.right > view.left && button.left < view.right
}

// 一覧の続きを足して表示するボタン。押しても足せるし、下までスクロールしてボタンが見えたら押さなくても足す。
// 足したあともボタンが見えたまま（足した行が短い）なら、見えなくなるか全部並ぶまで続けて足す。
// count は今並べている数。数が変わるたびに見張り直し、見えているかを確かめ直す。
export function LoadMoreButton({ count, onMore, children, ...props }) {
  const ref = useRef(null)
  const onMoreRef = useRef(onMore)
  onMoreRef.current = onMore

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    let done = false
    const observer = new IntersectionObserver((entries) => {
      if (done || !entries.some((entry) => entry.isIntersecting) || !seenInVertical(node)) return
      done = true
      observer.disconnect()
      onMoreRef.current()
    })
    observer.observe(node)
    return () => {
      done = true
      observer.disconnect()
    }
  }, [count])

  return (
    <Button ref={ref} full variant="secondary" data-load-more onClick={() => onMoreRef.current()} {...props}>
      {children}
    </Button>
  )
}
