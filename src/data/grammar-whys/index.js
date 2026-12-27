// 文法の解説を読んで「なぜこの語順？」「なぜこの形？」と思う所の説明。
// 解説の文（問題は同じ文を使い回すので、文の短い印で引く）・参考書の単元と系統・
// 英作文の文法・ディクテーションの文から引く。結び付けは scripts/data/grammar-why-links.tsv。
import { grammarRuleExplanationFor } from '../../lib/grammarQuestionExplanations.js'
import { grammarWhyTextKey } from '../../lib/grammarWhyKey.js'
import { GRAMMAR_WHYS_5 } from './level-5.js'
import { GRAMMAR_WHYS_4 } from './level-4.js'
import { GRAMMAR_WHYS_3 } from './level-3.js'
import { GRAMMAR_WHYS_PRE2 } from './level-pre2.js'
import { GRAMMAR_WHYS_2 } from './level-2.js'
import { GRAMMAR_WHYS_PRE1 } from './level-pre1.js'
import { GRAMMAR_WHYS_1 } from './level-1.js'
import { GRAMMAR_WHYS_EXTRA } from './extra.js'
import { GRAMMAR_WHY_LINKS } from './links.js'

export const GRAMMAR_WHYS = Object.freeze([
  ...GRAMMAR_WHYS_5,
  ...GRAMMAR_WHYS_4,
  ...GRAMMAR_WHYS_3,
  ...GRAMMAR_WHYS_PRE2,
  ...GRAMMAR_WHYS_2,
  ...GRAMMAR_WHYS_PRE1,
  ...GRAMMAR_WHYS_1,
  ...GRAMMAR_WHYS_EXTRA,
])

const byId = new Map(GRAMMAR_WHYS.map((why) => [why.id, why]))
if (byId.size !== GRAMMAR_WHYS.length) throw new Error('文法の「なぜ」の説明の id が重複しています')

const resolve = (ids) => (ids ? ids.split(' ').map((id) => byId.get(id)).filter(Boolean) : [])
// ページ用：説明そのものに例がないときだけ、その説明が付いた問題（sampleId）の文を例にする。
const resolvePage = (rows) => (rows ?? [])
  .map(([id, sampleId]) => ({ why: byId.get(id), sampleId: sampleId ?? null }))
  .filter(({ why }) => why)

export const grammarWhyById = (id) => byId.get(id) ?? null
/** 答え合わせの解説の文から引く。 */
export const grammarWhysForText = (text) => resolve(GRAMMAR_WHY_LINKS.text[grammarWhyTextKey(text)])
// 前置詞・接続詞・代名詞などをまとめて説明する解説は、問題ごとに聞いている語がちがうので、問題の id で先に引く。
export const grammarWhysForQuestion = (item) => {
  const own = GRAMMAR_WHY_LINKS.item[item.id]
  return own ? resolve(own) : grammarWhysForText(grammarRuleExplanationFor(item))
}
export const grammarWhysForUnit = (unitId) => resolvePage(GRAMMAR_WHY_LINKS.unit[unitId])
export const grammarWhysForStrand = (strandId) => resolvePage(GRAMMAR_WHY_LINKS.strand[strandId])
export const grammarWhysForWriting = (grammarId) => resolve(GRAMMAR_WHY_LINKS.writing[grammarId])
export const grammarWhysForDictation = (itemId) => resolve(GRAMMAR_WHY_LINKS.dictation[itemId])
