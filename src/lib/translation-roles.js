export const TRANSLATION_ROLE_META = Object.freeze({
  LINK: Object.freeze({
    code: '接続',
    label: 'つなぎ・構文の合図',
    question: '後ろをどんな関係で足すか',
    japaneseShape: '「もし」「なぜなら」「そして」など',
  }),
  // 間投詞（Oh・Alas）・呼びかけ（my dear）・Yes/No の答え・動詞のない提示の語句。文の骨組み（S・V・O・C）の外に置く。
  IND: Object.freeze({
    code: '独立',
    label: '独立語',
    question: '呼びかけ・感動・答えなど、文の骨組みの外にある語句',
    japaneseShape: '「ああ」「ねえ、あなた」「いいえ」など、文の頭や途中に添える形',
  }),
  // 語り手が文の途中にかっこなどで差し込んだ文（挿入文）。文の骨組み（S・V・O・C）の外に置く。
  INS: Object.freeze({
    code: '挿入',
    label: '挿入文',
    question: '語り手が文の途中にはさんだ補足',
    japaneseShape: '（　）に入れた補足として訳し、前後の文をつないで読む',
  }),
  S: Object.freeze({
    code: 'S',
    label: '主語',
    question: 'だれが・何が',
    japaneseShape: '「〜は／〜が」',
  }),
  V: Object.freeze({
    code: 'V',
    label: '動詞',
    question: 'どうする・どんな状態だ',
    japaneseShape: '「〜する／〜である」',
  }),
  O: Object.freeze({
    code: 'O',
    label: '目的語',
    question: '何を・だれを',
    japaneseShape: '「〜を」',
  }),
  O1: Object.freeze({
    code: 'O1',
    label: '間接目的語',
    question: 'だれに',
    japaneseShape: '「〜に」',
  }),
  O2: Object.freeze({
    code: 'O2',
    label: '直接目的語',
    question: '何を',
    japaneseShape: '「〜を」',
  }),
  C: Object.freeze({
    code: 'C',
    label: '補語',
    question: 'S・Oは何か／どんな状態か',
    japaneseShape: '「〜だ／〜に」',
  }),
  M: Object.freeze({
    code: 'M',
    label: '修飾語',
    question: 'いつ・どこで・どのように・なぜ',
    japaneseShape: '「〜で／〜に／〜なので」など',
  }),
  S_FORMAL: Object.freeze({
    code: '仮S',
    label: '形式主語',
    question: '主語の位置に置く形だけの it',
    japaneseShape: '訳さず、後ろの真主語を主語として訳す',
  }),
  S_REAL: Object.freeze({
    code: '真S',
    label: '真主語',
    question: '形式主語 it が指す中身',
    japaneseShape: '「〜することは／〜ということは」',
  }),
  O_FORMAL: Object.freeze({
    code: '仮O',
    label: '形式目的語',
    question: '目的語の位置に置く形だけの it',
    japaneseShape: '訳さず、後ろの真目的語を目的語として訳す',
  }),
  O_REAL: Object.freeze({
    code: '真O',
    label: '真目的語',
    question: '形式目的語 it が指す中身',
    japaneseShape: '「〜することを／〜ということを」',
  }),
})

// M（修飾する要素）の札の名前は働きで決める：副詞節は「副詞節（時）」、関係詞節は「形容詞節（主格）」、
// 句と1語の M は名前を付けず M だけ（2026-12-10 利用者の依頼。requests/2026-12-10-svoc-modifier-kinds.json）。
// modifierKind は構造台帳の structureModifierKind（reading-sentence-structure.js）。
export function translationRoleMeta(role, modifierKind = null) {
  const meta = TRANSLATION_ROLE_META[role] ?? TRANSLATION_ROLE_META.M
  if (meta.code !== 'M' || modifierKind === null) return meta
  return { ...meta, label: modifierKind }
}

export function translationRoleHeading(roles, scope = '') {
  const normalized = (roles ?? []).filter(Boolean)
  const sequence = normalized
    .map((role) => translationRoleMeta(role).code)
    .join(' → ')
  return [scope, sequence].filter(Boolean).join('・')
}

export function translationRoleExplanation(roles, ja, scope = '') {
  const normalized = (roles ?? []).filter(Boolean)
  const prefix = scope
    ? scope.endsWith('内')
      ? `${scope}では、`
      : `${scope}の中で、`
    : ''
  if (!normalized.length) {
    return `${prefix}直前までの意味へ、英語の語順のまま足します。`
  }
  if (normalized.length === 1) {
    const meta = translationRoleMeta(normalized[0])
    return `${prefix}${meta.code}（${meta.label}）は「${meta.question}」を示す部分です。直訳では${meta.japaneseShape}の形で表します。`
  }
  const route = normalized
    .map((role) => {
      const meta = translationRoleMeta(role)
      return `${meta.code}（${meta.label}）`
    })
    .join('→')
  return `${prefix}この短いまとまりには${route}が続きます。`
}
