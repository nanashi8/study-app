// トップ（ポータル）に並べる「コンテンツ」の一覧。
//
// 設計方針：トップページは複数コンテンツの入り口。学習アプリ全体を
// 1コンテンツとして扱い、辞書・数学・古典など他の学びは《この配列に1件足すだけ》
// で別入り口として増やせる。画面側(Portal.jsx)はこの配列を（並べ替え設定を
// 反映して）描く。
//
//   id       … 一意キー（並べ替え・表示オン/オフの永続化キー。変更しないこと）
//   title    … タイトル
//   subtitle … 補足
//   emoji    … アイコン代わり
//   color    … テーマ色
//   screen   … 入った先の画面キー（App.jsx の SCREENS）。status:'available' のみ必須
//   status   … 'available'（公開中） | 'coming'（準備中・タップ不可）
//
// 並び順や表示/非表示はユーザーがポータルの「編集」から変えられる（useStore の
// portalOrder / portalHidden に保存）。ここでの配列順は初期値（既定の並び）。
export const CONTENTS = [
  {
    id: 'eigo-quest',
    title: '英語アプリ',
    subtitle: '英検5級〜1級の英単語・文法・長文',
    emoji: '🦉',
    color: '#6366f1',
    screen: 'home',
    status: 'available',
  },
  {
    // 現代文・古文・漢文は、国語アプリの中に置く（2026-12-08）。それぞれのホームは国語アプリのホームから開く。
    id: 'kokugo-quest',
    title: '国語アプリ',
    subtitle: '現代文・古文・漢文を、読み方のルール・単語・文法・常識で学ぶ',
    emoji: '📚',
    color: '#b45309',
    screen: 'kokugoHome',
    status: 'available',
  },
  {
    id: 'math-quest',
    title: '数学アプリ',
    subtitle: '数えることから数IIIまで・歴史と図で学び、入試問題で演習する',
    emoji: '📐',
    color: '#7c3aed',
    screen: 'mathMap',
    status: 'available',
  },
  {
    id: 'science-quest',
    title: '理科アプリ',
    subtitle: '1〜3年の理科を単元ごとに学び、基礎〜入試の問題で演習する',
    emoji: '🔬',
    color: '#15803d',
    screen: 'scienceHome',
    status: 'available',
  },
  {
    id: 'social-quest',
    title: '社会アプリ',
    subtitle: '地理・歴史・公民を単元ごとに学び、基礎〜入試の問題で演習する',
    emoji: '🗾',
    color: '#0f766e',
    screen: 'socialHome',
    status: 'available',
  },
  {
    id: 'literature-listening',
    title: '名作に親しむ',
    subtitle: '間で区切った原文と訳を一対ずつ交互に聴く',
    emoji: '🎙️',
    color: '#0f766e',
    screen: 'literatureLibrary',
    status: 'available',
  },
  {
    // 自分で作るカード。テンプレートで登録し、教科・カテゴリーごとに暗記・テストする（教科を選んだカードは、その教科のアプリにも出る）。
    id: 'custom-cards',
    title: '自作カード',
    subtitle: 'テンプレートでカードを作り、教科・カテゴリーごとに暗記・テストする',
    emoji: '✍️',
    color: '#0891b2',
    screen: 'customWords',
    status: 'available',
  },
]

// 国語アプリにまとめる前に、ポータルへ単独で並んでいたタイル（古典・漢文・現代文）。
// 保存された並びにこれがあれば、新しい既定の並びへ一度だけ移す（store の normalizeOrder）。
// 前に既定だった並び。保存された並びがこれと同じ（並べ替えていない）なら、今の既定の並びへ移す（store の normalizeOrder）。
// 2026-12-08 に 英語・社会・理科・国語・数学・名作・自作カード とし、同じ日に 英語・国語・数学・理科・社会 の順へ変えた。
export const PREVIOUS_DEFAULT_ORDERS = Object.freeze([
  Object.freeze(['eigo-quest', 'social-quest', 'science-quest', 'kokugo-quest', 'math-quest', 'literature-listening', 'custom-cards']),
])

export const RETIRED_CONTENT_IDS = Object.freeze(['koten-quest', 'kanbun-quest', 'gendai-quest'])

export const CONTENTS_BY_ID = Object.fromEntries(CONTENTS.map((c) => [c.id, c]))

// 既定の並び順（id配列）。保存された並び順が無いときの初期値。
export const DEFAULT_CONTENT_ORDER = CONTENTS.map((c) => c.id)
