// 画面下部の枠（読み上げ・出題・単語帳）の一時状態。学習の記録ではないので保存しない。
//   wordBookButtons … いまの画面に出ている単語帳ボタンの数。1つ以上あれば、下部に「単語帳」（登録先）を出す
//   notice          … 単語帳ボタンを押した結果（入れた・外した・入らない）。下部の「単語帳」に少しのあいだ出す
//   settings        … 単語帳の設定（登録先を選ぶ窓）を開いているか。pending は、単語帳がないときに押した項目
//                     （設定で単語帳を作ったら、そこへ入れる）
//   readingSteps    … 英語の長文の6段の画面が開いている数。1つ以上あれば、下部に「段」（①〜⑥の切り替え）を出す（2026-12-07）
//   readingStepsSlot … 下部の「段」の欄の要素。長文の画面が①〜⑥の切り替えをここへ描く（createPortal）
//   catalogTools    … 一覧を確認の操作（CatalogTools）が開いている数。1つ以上あれば、下部に「一覧」を出す（2026-12-08）
//   catalogSlot     … 下部の「一覧」の欄の要素。一覧の画面が記録の切替・件数・しぼり込みボタンをここへ描く
//   catalogSheetSlot … 下部の枠のすぐ上に開く欄の要素。しぼり込み・並び替え・見方の切替をここへ描く
//   catalogRecordLists … 記録の一覧（NormalLearningRecordList）の数。一覧を確認の画面では、その切替と件数も「一覧」へ描く
//   catalogStatusSlot / catalogTabsSlot … 「一覧」の欄の1段目（件数・案内）と2段目の左（記録の切替）の要素
//   catalogSwitchSlot … 「一覧」の欄の2段目の「一覧｜暗記」の切替を置く要素（2026-12-09、lib/catalogStudy.js）
//   catalogSelectButtonSlot … 「一覧」の欄の1段目の右端。単語帳に入れるための「選ぶ」ボタンを置く要素（2026-12-15）
//   catalogSelectBarSlot … 「一覧」の欄の2段に重ねる要素。選んでいるあいだ、選択中・空き・全選択・全解除・単語帳に入れるをここへ描く
//   subjectMask     … 社会・理科の単元の要点（黒塗りできる）が開いている数。1つ以上あれば、下部に「黒塗り」を出す（2026-12-09）
//   subjectMaskSlot … 下部の「黒塗り」の欄の要素。単元のページが黒塗りの切り替え・全部見る・全部隠すをここへ描く
//   gendaiMarks     … 現代文の本文（つなぎの語の記号・括弧・波線のある画面）が開いている数。1つ以上あれば、下部に「記号」を出す（2026-12-11）
//   gendaiMarksSlot … 下部の「記号」の欄の要素。現代文の画面が 記号・括弧・波線・全て の出し入れをここへ描く
//   customEdit      … 自作カードの一覧（分類の一覧・分類1つのカード）が開いている数。1つ以上あれば、下部に「編集」を出す（2026-12-17）
//   conversation    … 会話表現の会話の画面が開いている数。1つ以上あれば、下部に「会話」を出す（2026-12-25）
//   conversationSlot … 下部の「会話」の欄の要素。会話の画面が 題・進み具合・終わる をここへ描く
//   customEditSlot  … 下部の「編集」の欄の要素。自作カードの画面が 作る・写真・カテゴリー・ファイル・選んで編集・書き換える・移す・統合・削除 をここへ描く
const EMPTY = Object.freeze({
  wordBookButtons: 0,
  notice: null,
  settings: null,
  readingSteps: 0,
  readingStepsSlot: null,
  catalogTools: 0,
  catalogSlot: null,
  catalogSheetSlot: null,
  catalogRecordLists: 0,
  catalogStatusSlot: null,
  catalogTabsSlot: null,
  catalogSwitchSlot: null,
  catalogSelectButtonSlot: null,
  catalogSelectBarSlot: null,
  subjectMask: 0,
  subjectMaskSlot: null,
  gendaiMarks: 0,
  gendaiMarksSlot: null,
  customEdit: 0,
  customEditSlot: null,
  conversation: 0,
  conversationSlot: null,
})

let state = EMPTY
let noticeSequence = 0
const listeners = new Set()

function update(patch) {
  state = Object.freeze({ ...state, ...patch })
  listeners.forEach((listener) => listener())
}

export const getStudyDockSnapshot = () => state
// このアプリはブラウザだけで描く。サーバー描画（テストで画面を描いて確かめるとき）も、いまの状態で描く。
export const getStudyDockServerSnapshot = () => state

export function subscribeStudyDock(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 単語帳ボタンが画面に出たことを知らせる。返す関数で、ボタンが消えたことを知らせる。 */
export function registerWordBookButton() {
  update({ wordBookButtons: state.wordBookButtons + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ wordBookButtons: Math.max(0, state.wordBookButtons - 1) })
  }
}

/** 英語の長文の6段の画面が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerReadingSteps() {
  update({ readingSteps: state.readingSteps + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ readingSteps: Math.max(0, state.readingSteps - 1) })
  }
}

/** 下部の「段」の欄の要素を知らせる（なくなったら null）。 */
export function setReadingStepsSlot(node) {
  if (state.readingStepsSlot !== node) update({ readingStepsSlot: node })
}

/** 一覧を確認の操作（CatalogTools）が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerCatalogTools() {
  update({ catalogTools: state.catalogTools + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ catalogTools: Math.max(0, state.catalogTools - 1) })
  }
}

/** 記録の一覧（NormalLearningRecordList）が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerCatalogRecordList() {
  update({ catalogRecordLists: state.catalogRecordLists + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ catalogRecordLists: Math.max(0, state.catalogRecordLists - 1) })
  }
}

/** 社会・理科の単元の要点（黒塗りできる）が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerSubjectMask() {
  update({ subjectMask: state.subjectMask + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ subjectMask: Math.max(0, state.subjectMask - 1) })
  }
}

/** 現代文の本文（記号・括弧・波線のある画面）が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerGendaiMarks() {
  update({ gendaiMarks: state.gendaiMarks + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ gendaiMarks: Math.max(0, state.gendaiMarks - 1) })
  }
}

/** 自作カードの一覧が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerCustomEdit() {
  update({ customEdit: state.customEdit + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ customEdit: Math.max(0, state.customEdit - 1) })
  }
}

/** 会話表現の会話の画面が開いたことを知らせる。返す関数で、閉じたことを知らせる。 */
export function registerConversation() {
  update({ conversation: state.conversation + 1 })
  let registered = true
  return () => {
    if (!registered) return
    registered = false
    update({ conversation: Math.max(0, state.conversation - 1) })
  }
}

// 下部の「一覧」の欄とその上に開く欄、「一覧」の中の2つの欄の要素を知らせる（なくなったら null）。
const slotSetter = (key) => (node) => {
  if (state[key] !== node) update({ [key]: node })
}
export const setCatalogSlot = slotSetter('catalogSlot')
export const setCatalogSheetSlot = slotSetter('catalogSheetSlot')
export const setCatalogStatusSlot = slotSetter('catalogStatusSlot')
export const setCatalogTabsSlot = slotSetter('catalogTabsSlot')
export const setCatalogSwitchSlot = slotSetter('catalogSwitchSlot')
export const setCatalogSelectButtonSlot = slotSetter('catalogSelectButtonSlot')
export const setCatalogSelectBarSlot = slotSetter('catalogSelectBarSlot')
export const setSubjectMaskSlot = slotSetter('subjectMaskSlot')
export const setGendaiMarksSlot = slotSetter('gendaiMarksSlot')
export const setCustomEditSlot = slotSetter('customEditSlot')
export const setConversationSlot = slotSetter('conversationSlot')

/** 単語帳ボタンの結果を下部の「単語帳」に出す。tone は ok（入れた・外した）か warn（入らない）。 */
export function announceWordBook(text, tone = 'ok') {
  if (!text) return
  noticeSequence += 1
  update({ notice: Object.freeze({ id: noticeSequence, text, tone }) })
}

export function clearWordBookNotice(id) {
  if (state.notice && (id === undefined || state.notice.id === id)) update({ notice: null })
}

/** 単語帳の設定（登録先を選ぶ窓）を開く。pending は、作った単語帳にそのまま入れる項目 { refs, label }。 */
export function openWordBookSettings(pending = null) {
  update({ settings: Object.freeze({ pending }) })
}

export function closeWordBookSettings() {
  if (state.settings) update({ settings: null })
}

// 下部の枠に並べる順（左の縦の切り替えの上から）。steps は英語の長文の①〜⑥の切り替え（2026-12-07）、
// list は一覧を確認の記録の切替・件数・しぼり込み（2026-12-08）、mask は社会・理科の単元の要点の黒塗り（2026-12-09）、
// marks は現代文の本文の記号・括弧・波線の出し入れ（2026-12-11、英語の長文では「段」の④の道具の段にある）、
// custom は自作カードの作成・編集・削除（2026-12-17）、talk は会話表現の会話の題・進み具合・終わる（2026-12-25）。
// confirm は英単語・熟語の暗記の「確認」でスペルを並べる回数（2026-12-19）。前に出すのは音声・出題のあとにして、暗記の画面の最初の欄は今のまま。
export const STUDY_DOCK_PANELS = Object.freeze(['steps', 'list', 'mask', 'marks', 'custom', 'talk', 'speech', 'mix', 'confirm', 'book'])

/**
 * いまの画面で下部の枠に出すもの。
 * 長文の段（steps）は英語の長文の6段の画面、一覧（list）は一覧を確認の画面、黒塗り（mask）は社会・理科の単元のページ、記号（marks）は現代文の本文の画面、編集（custom）は自作カードの一覧、会話（talk）は会話表現の会話の画面、確認（confirm）は英単語・熟語の暗記、読み上げ（speech）は読み上げ列があるとき、出題（mix）は暗記・テストの全29画面、単語帳（book）は単語帳ボタンがあるとき。
 */
// 一覧から開いた暗記の画面（catalogStudy）でも「一覧」を出し、「一覧｜暗記」の切替で一覧へ戻れるようにする（2026-12-09）。
export function studyDockPanels({ speechVisible = false, mixContext = null, wordBookButtons = 0, readingSteps = 0, catalogTools = 0, catalogStudy = false, subjectMask = 0, gendaiMarks = 0, customEdit = 0, conversation = 0, confirmDrill = false } = {}) {
  const available = { steps: readingSteps > 0, list: catalogTools > 0 || Boolean(catalogStudy), mask: subjectMask > 0, marks: gendaiMarks > 0, custom: customEdit > 0, talk: conversation > 0, speech: Boolean(speechVisible), mix: Boolean(mixContext), confirm: Boolean(confirmDrill), book: wordBookButtons > 0 }
  return STUDY_DOCK_PANELS.filter((panel) => available[panel])
}

/**
 * 出すもののうち、いま前に出すもの。押した結果を見せている単語帳（flash）→ 自分で選んだもの（chosen）→ 並びの先頭。
 */
export function studyDockShowing(panels = [], { flash = null, chosen = null } = {}) {
  return [flash, chosen, ...panels].find((panel) => panel && panels.includes(panel)) ?? null
}
