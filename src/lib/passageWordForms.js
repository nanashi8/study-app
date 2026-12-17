// 見出し語が長文の本文のどの文に、どの形で出るか（原形・規則変化・長文で使う不規則変化）。
// もとは「場面の束」の照合だった（2026-09-16）。束をなくしたあとも、読解の準備の検査（scripts/checks/reading-prep-alignment.mjs）と
// 長文の必須語彙の検査（tests/reading-regressions.test.mjs）が使う（requests/2026-12-18-reading-key-points.json）。
import { PASSAGE_IRREGULAR_FORMS, resolvePassageWord } from '../data/passage-gloss.js'

// 比べる形（-er / -est）を持つのは形容詞・副詞だけ。teacher を teach の変化形と数えないため。
const COMPARABLE_POS = /形|副/

const IRREGULAR_FORMS_BY_LEMMA = new Map()
for (const [form, { lemma }] of Object.entries(PASSAGE_IRREGULAR_FORMS)) {
  if (!IRREGULAR_FORMS_BY_LEMMA.has(lemma)) IRREGULAR_FORMS_BY_LEMMA.set(lemma, [])
  IRREGULAR_FORMS_BY_LEMMA.get(lemma).push(form)
}

/** 見出し語が本文に出るときの形（原形・規則変化・長文で使う不規則変化）。 */
export function passageWordForms(word) {
  const base = String(word?.word ?? '').toLowerCase()
  const forms = new Set()
  if (!/^[a-z]+$/.test(base)) return forms
  const comparable = COMPARABLE_POS.test(word.pos ?? '')
  const add = (...items) => items.forEach((item) => forms.add(item))

  add(base, `${base}ed`, `${base}ing`)
  if (/(s|x|z|ch|sh|o)$/.test(base)) add(`${base}es`)
  if (!/(s|x|z|ch|sh)$/.test(base)) add(`${base}s`)
  if (comparable) add(`${base}er`, `${base}est`)
  if (base.endsWith('e')) {
    add(`${base}d`, `${base.slice(0, -1)}ing`)
    if (comparable) add(`${base}r`, `${base}st`)
  }
  if (/[^aeiou]y$/.test(base)) {
    const stem = base.slice(0, -1)
    add(`${stem}ies`, `${stem}ied`)
    if (comparable) add(`${stem}ier`, `${stem}iest`)
  }
  // plan → planned、stop → stopping のように、短母音＋子音で終わる語は子音を重ねる。
  if (/(^|[^aeiou])[aeiou][bdgklmnprt]$/.test(base)) {
    const last = base.at(-1)
    add(`${base}${last}ed`, `${base}${last}ing`)
    if (comparable) add(`${base}${last}er`, `${base}${last}est`)
  }
  if (base.endsWith('ie')) add(`${base.slice(0, -2)}ying`)
  if (base.endsWith('fe')) add(`${base.slice(0, -2)}ves`)
  else if (base.endsWith('f')) add(`${base.slice(0, -1)}ves`)
  for (const form of IRREGULAR_FORMS_BY_LEMMA.get(base) ?? []) add(form)
  return forms
}

const sentenceTokens = (sentence) => sentence?.en?.match(/[A-Za-z]+/g) ?? []

/**
 * 見出し語が本文で初めて出る文と、そのときの形。見つからなければ null。
 * 本文の語義が同じ見出し語を指す出現を先に選び、別の見出し語に解決される形（damaged など）は控えにする。
 * 同じつづりの別の語（id が _2 で終わる語）は、本文の語義がその語を指す出現だけを数える。
 */
export function findWordInPassage(passage, word) {
  if (!passage || !word) return null
  const forms = passageWordForms(word)
  const homograph = /_\d+$/.test(word.id)
  let fallback = null
  for (const [index, sentence] of (passage.sentences ?? []).entries()) {
    for (const token of sentenceTokens(sentence)) {
      const key = token.toLowerCase()
      if (!forms.has(key)) continue
      if (resolvePassageWord(key, sentence.gloss)?.id === word.id) return { index, surface: token }
      if (!homograph) fallback ??= { index, surface: token }
    }
  }
  return fallback
}
