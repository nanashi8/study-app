// 英単語の分野・品詞の定数。辞書の本体（vocab.js）を読まずに使えるよう分けた（2026-12-17、起動を軽くするため）。
// vocab.js がそのまま export し直すので、今までどおり vocab.js から読んでもよい。

// 全語彙の分類学習で使う分野・品詞インデックス。
// 元データの細分類は語源整理・誤答生成・旧 source 互換のため保持し、
// 学習者には中高生が見通しを持ちやすい10テーマへまとめて見せる。
export const VOCAB_FIELD_GROUPS = [
  {
    id: 'daily',
    label: '基本・日常',
    emoji: '🏠',
    color: '#0ea5e9',
    description: '基本語、家族、食事、時間など',
    sourceFields: ['一般', '機能語', '時間・数量', '家族・人', '食・生活', '料理'],
  },
  {
    id: 'action',
    label: '動作・変化',
    emoji: '🏃',
    color: '#f97316',
    description: '行動、出来事、ものごとの変化',
    sourceFields: ['動作・行為'],
  },
  {
    id: 'qualities',
    label: '性質・様子',
    emoji: '🎨',
    color: '#8b5cf6',
    description: '人やものの特徴、状態、程度',
    sourceFields: ['性質・状態', '様子・程度', '副詞'],
  },
  {
    id: 'mind',
    label: '心・コミュニケーション',
    emoji: '💭',
    color: '#ec4899',
    description: '感情、考え、ことば、伝え合い',
    sourceFields: ['心理', 'コミュニケーション', '言語'],
  },
  {
    id: 'school-culture',
    label: '学校・文化・スポーツ',
    emoji: '🎓',
    color: '#6366f1',
    description: '学習、文学、芸術、音楽、スポーツ',
    sourceFields: ['教育', '学問', '文学', '芸術', '音楽', 'スポーツ'],
  },
  {
    id: 'society-life',
    label: '社会・くらし',
    emoji: '🏙️',
    color: '#14b8a6',
    description: '社会、メディア、交通、まちと産業',
    sourceFields: ['社会', 'メディア', '交通', '農業', '建築'],
  },
  {
    id: 'work-economy',
    label: '仕事・経済',
    emoji: '💼',
    color: '#f59e0b',
    description: '仕事、会社、お金、経済の動き',
    sourceFields: ['経済', 'ビジネス'],
  },
  {
    id: 'civics-history',
    label: '政治・法律・歴史',
    emoji: '⚖️',
    color: '#64748b',
    description: '政治、制度、法律、歴史、宗教',
    sourceFields: ['政治', '法律', '軍事', '宗教', '歴史'],
  },
  {
    id: 'science-health',
    label: '科学・技術・健康',
    emoji: '🔬',
    color: '#06b6d4',
    description: '科学、IT、数と測定、医療',
    sourceFields: ['科学', '技術', '測定', '情報', '数学', '医学'],
  },
  {
    id: 'nature-earth',
    label: '自然・環境・地理',
    emoji: '🌿',
    color: '#22c55e',
    description: '自然、天気、環境、世界の地域',
    sourceFields: ['自然', '気象', '環境', '地理'],
  },
]

export const VOCAB_FIELDS = VOCAB_FIELD_GROUPS.map((group) => group.label)

export const VOCAB_POS = [
  { id: '名', label: '名詞' },
  { id: '動', label: '動詞' },
  { id: '形', label: '形容詞' },
  { id: '副', label: '副詞' },
  { id: '前', label: '前置詞' },
  { id: '接', label: '接続詞' },
  { id: '代', label: '代名詞' },
]
