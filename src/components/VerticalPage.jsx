import { createPortal } from 'react-dom'
import { useVerticalSlots, useVerticalText } from '../lib/verticalText.js'
import { VerticalScroll } from './VerticalScroll.jsx'
import '../vertical.css'

// 縦書きの画面（現代文・古文・漢文の読む画面）で、本文の外へ出す2か所。置き場所は AppShell にある。
// 置き場所のないサーバー描画（テスト）では、その場に描く。

/** 右の列：画面の見出し、または問題の操作（前へ・数・次へ・単語帳）。上部バーの下に続く。 */
export function RailSlot({ children }) {
  const { rail } = useVerticalSlots()
  return rail ? createPortal(children, rail) : children
}

/** 本文の下のボタンの段。下部メニューと同じく幅いっぱいにし、右の列はその上で止まる。 */
export function FootSlot({ children }) {
  const { foot } = useVerticalSlots()
  return foot ? createPortal(children, foot) : children
}

/**
 * 画面を丸ごと左へ続く縦書きにする（国語アプリの一覧・ホーム・結果の画面。requests/2026-12-29-kokugo-all-vertical.json）。
 * 画面の見出し（ScreenHeader・ContentMenu）は、この中では右の列へ移る。
 * もう縦書きの欄の中にあるときは、そのまま描く。戻ったときの位置は data-return-scroll で控える。
 */
export function VerticalScreen({ children, className = '' }) {
  const nested = useVerticalText()
  if (nested) return children
  return (
    <div className="flex h-full flex-col" data-vertical-screen>
      <VerticalScroll className={`vt-page ${className}`} data-return-scroll="vertical-screen">{children}</VerticalScroll>
    </div>
  )
}
