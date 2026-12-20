// 暗記カードの「確認」でスペルを並べる回数（画面下部の枠の「確認」で選ぶ・設定 confirmRounds）。
// 設定の既定値として useStore から読むので、ここには何も import しない（入口へ教材のデータを引き込まない）。
export const CONFIRM_ROUNDS = Object.freeze([1, 2, 3, 4, 5])
export const CONFIRM_ROUNDS_DEFAULT = 3

export function normalizeConfirmRounds(value) {
  const rounds = Number(value)
  return CONFIRM_ROUNDS.includes(rounds) ? rounds : CONFIRM_ROUNDS_DEFAULT
}

// 「確認」の書き取りで、その回を終えて（並べ終え、黒塗りの意味を見て）から次の回（最後の回なら「まだ／覚えた」の
// 画面）へ移る移り方（画面下部の枠の「確認」で選ぶ・設定 confirmAdvance、2026-12-20 の依頼
// requests/2026-12-20-card-confirm-drill-flow-setting.json）。自動は ms だけ待って移り、tap は「次へ」を押すまで移らない。
export const CONFIRM_ADVANCE = Object.freeze([
  Object.freeze({ id: 'quick', label: 'すぐ', ms: 600 }),
  Object.freeze({ id: 'medium', label: '1.5秒', ms: 1500 }),
  Object.freeze({ id: 'slow', label: '3秒', ms: 3000 }),
  Object.freeze({ id: 'tap', label: '次へを押す', ms: null }),
])
export const CONFIRM_ADVANCE_DEFAULT = 'quick'

export function normalizeConfirmAdvance(value) {
  return CONFIRM_ADVANCE.some((option) => option.id === value) ? value : CONFIRM_ADVANCE_DEFAULT
}

/** 移り方の待ち時間（ミリ秒）。「次へを押す」は null。 */
export const confirmAdvanceDelay = (value) => CONFIRM_ADVANCE.find((option) => option.id === normalizeConfirmAdvance(value)).ms

// 「確認」を置く暗記の画面（英単語と熟語・構文の暗記）と、その画面の項目の種類。下部の枠はこの画面でだけ「確認」を出す。
export const CONFIRM_DRILL_SCREENS = Object.freeze({
  vocabStudy: 'word',
  phraseStudy: 'phrase',
})

export const confirmDrillScreen = (screen) => Object.hasOwn(CONFIRM_DRILL_SCREENS, screen ?? '')
