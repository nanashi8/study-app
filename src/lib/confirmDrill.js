// 暗記カードの「確認」（2026-12-19 利用者の依頼）。どうしても覚えられない語の書き取りの練習。
//   「確認」を押すと、スペルを決めた回数だけ1文字ずつ並べる（1回目だけ見本あり、2回目からは見本なし）。
//   並べる画面には意味の黒塗りを一緒に出し、回ごとに黒塗りへ戻す。その回のスペルを並べ終え、黒塗りを押して
//   意味を確かめたら次の回へ進む（12-19 の2つ目の依頼）。最後の回のあとは語と意味を見せて「まだ」「覚えた」を選ぶ。
//   「まだ」は「まだ」で記録して輪から抜け、「覚えた」はカードの「覚えた」と同じに記録する。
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

// 黒塗りにする意味。暗記カードの「意味」の欄と同じく、全部の意味を「・」でつなぐ（12-20 の依頼。
// 前はテストの代表の意味＝最初の1つ・構文の例文は和訳だった）。
export const confirmDrillMeaning = (item) => (
  (item.meanings?.length ? item.meanings : [item.meaning]).join('・')
)

// その回を終えて次へ進めるか。スペルを並べ終え、黒塗りを押して意味を確かめたときだけ進む。
export const confirmRoundComplete = ({ spelled, meaningShown }) => Boolean(spelled && meaningShown)

// 文字はキーボードの配列（QWERTY の3段）で、a〜z の26字すべてを出す（2026-12-21 の依頼
// requests/2026-12-21-card-confirm-drill-keyboard.json）。キーは何度でも押せる。キーは小文字で、大文字の語
// （Monday・I）も同じキーで入れ、枠には語のとおりの形で入る。à などキーボードにない文字は、その語に使う
// 文字だけをキーの下の段に足す。
export const CONFIRM_KEYBOARD_ROWS = Object.freeze(['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row) => Object.freeze([...row])))
const KEYBOARD_LETTERS = new Set(CONFIRM_KEYBOARD_ROWS.flat())

/** 答えの1文字を入れるキー。 */
export const confirmKeyFor = (char) => String(char).toLowerCase()

/** その語のために、キーボードの下に足すキー（26字にない文字）。 */
export function confirmExtraKeys(puzzle) {
  return [...new Set((puzzle?.answer ?? []).map(confirmKeyFor).filter((key) => !KEYBOARD_LETTERS.has(key)))]
}

// 押せるのは、その語の答えに使う文字のキーだけ（2026-12-21 の追加の指示）。まだ入れていない枠に残る数を
// キーごとに数え、0 のキーは押せない（使い切ったキーは薄灰色、語に使わないキーは薄く見せる）。
export function confirmKeyRemaining(puzzle, placed = 0) {
  const remaining = new Map()
  for (const char of (puzzle?.answer ?? []).slice(placed)) {
    const key = confirmKeyFor(char)
    remaining.set(key, (remaining.get(key) ?? 0) + 1)
  }
  return remaining
}

/** キーの見え方：'open'（押せる）・'used'（語に使うが使い切った＝薄灰色）・'unused'（語に使わない）。 */
export function confirmKeyState(puzzle, placed, key) {
  if ((confirmKeyRemaining(puzzle, placed).get(key) ?? 0) > 0) return 'open'
  return (puzzle?.answer ?? []).some((char) => confirmKeyFor(char) === key) ? 'used' : 'unused'
}

// 押せるキーの濃さ。残りの回数で3段（1＝白・2＝薄い紫・3以上＝濃い紫）。何回か使うキーを濃く見せる
// （2026-12-21 の依頼 requests/2026-12-21-confirm-keyboard-repeat-shade.json）。押せないキーは 0。
export function confirmKeyShade(puzzle, placed, key) {
  return Math.min(confirmKeyRemaining(puzzle, placed).get(key) ?? 0, 3)
}
