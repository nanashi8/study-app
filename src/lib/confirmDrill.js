// 暗記カードの「確認」（2026-12-19 利用者の依頼）。どうしても覚えられない語の書き取りの練習。
//   「確認」を押すと、スペルを決めた回数だけ1文字ずつ並べる（1回目だけ見本あり、2回目からは見本なし）。
//   並べる画面には意味の黒塗りを一緒に出し、回ごとに黒塗りへ戻す。その回のスペルを並べ終え、黒塗りを押して
//   意味を確かめたら次の回へ進む（12-19 の2つ目の依頼）。最後の回のあとは語と意味を見せて「まだ」「覚えた」を選ぶ。
//   「まだ」は「まだ」で記録して輪から抜け、「覚えた」はカードの「覚えた」と同じに記録する。
//   並べる問題はスペルのテストと同じ spellingPuzzleFor（記号は枠にせず見せる）。
//   回数は画面下部の枠の「確認」で1〜5回から選ぶ（既定3回・設定 confirmRounds、決まりは confirmRounds.js）。
import { spellingPuzzleFor } from './spellingPuzzle.js'
import { quizMeaning } from '../data/compact.js'

// 並べる問題。枠が1つもない項目（英字のない自作単語など）は null（その語には「確認」を出さない）。
export function confirmDrillPuzzle(item, engine) {
  if (!item) return null
  const puzzle = spellingPuzzleFor(item, engine)
  return puzzle.answer.length ? puzzle : null
}

// 1回目だけ見本（正しいつづり）を見せる。round は 0 から数える。
export const confirmRoundShowsModel = (round) => round === 0

// 黒塗りにする意味。構文の例文は和訳、ほかは意味（スペルのテストと同じ）。
export const confirmDrillMeaning = (item, engine) => (
  engine === 'phrase' && item.category === 'grammar-example'
    ? item.example?.ja ?? item.meaning
    : quizMeaning(item)
)

// その回を終えて次へ進めるか。スペルを並べ終え、黒塗りを押して意味を確かめたときだけ進む。
export const confirmRoundComplete = ({ spelled, meaningShown }) => Boolean(spelled && meaningShown)
