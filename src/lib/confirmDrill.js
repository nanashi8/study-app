// 暗記カードの「確認」（2026-12-19 利用者の依頼）。どうしても覚えられない語の書き取りの練習。
//   「確認」を押すと、スペルを決めた回数だけ1文字ずつ並べ（1回目だけ見本あり、2回目からは見本なし）、
//   そのあと黒塗りの意味を押して思い出せたか確かめ、「確認」ボタンで「まだ」と同じに記録してカードが輪から抜ける。
//   並べる問題はスペルのテストと同じ spellingPuzzleFor（記号は枠にせず見せる）。
//   回数は画面下部の枠の「確認」で1〜5回から選ぶ（既定3回・設定 confirmRounds、決まりは confirmRounds.js）。
import { spellingPuzzleFor } from './spellingPuzzle.js'

// 並べる問題。枠が1つもない項目（英字のない自作単語など）は null（その語には「確認」を出さない）。
export function confirmDrillPuzzle(item, engine) {
  if (!item) return null
  const puzzle = spellingPuzzleFor(item, engine)
  return puzzle.answer.length ? puzzle : null
}

// 1回目だけ見本（正しいつづり）を見せる。round は 0 から数える。
export const confirmRoundShowsModel = (round) => round === 0
