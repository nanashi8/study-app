// 暗記カードの「確認」でスペルを並べる回数（画面下部の枠の「確認」で選ぶ・設定 confirmRounds）。
// 設定の既定値として useStore から読むので、ここには何も import しない（入口へ教材のデータを引き込まない）。
export const CONFIRM_ROUNDS = Object.freeze([1, 2, 3, 4, 5])
export const CONFIRM_ROUNDS_DEFAULT = 3

export function normalizeConfirmRounds(value) {
  const rounds = Number(value)
  return CONFIRM_ROUNDS.includes(rounds) ? rounds : CONFIRM_ROUNDS_DEFAULT
}

// 「確認」を置く暗記の画面（英単語と熟語・構文の暗記）と、その画面の項目の種類。下部の枠はこの画面でだけ「確認」を出す。
export const CONFIRM_DRILL_SCREENS = Object.freeze({
  vocabStudy: 'word',
  phraseStudy: 'phrase',
})

export const confirmDrillScreen = (screen) => Object.hasOwn(CONFIRM_DRILL_SCREENS, screen ?? '')
