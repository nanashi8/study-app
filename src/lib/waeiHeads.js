// 和英辞書の見出しの作り方。英単語・熟語・構文の意味の訳語から、日本語の見出しの形を決める。
// 規則で決まらない訳語は、人が決めた見出し（data/waei-heads.js）が先に当たる。

const POS_MARK = /[(（](?:名|動|形|副|前|接|代|助|冠|間|複)[)）]/gu
const BRACKET = /[(（]([^()（）]*)[)）]/gu
// 「取引(する)」「影響（を与える）」のように、続けて読んで別の見出しになる補足。
const ENDING = /^(?:する|の|な|を与える|に思う)$/u
const ONE_KANJI = /^\p{Script=Han}$/u
const AFTER_PARTICLE = '(?=[\\p{Script=Han}\\p{Script=Katakana}])'
// 「〜を引き起こす」→ 引き起こす、「〜について話す」→ 話す。訳語の前の「〜＋助詞」を外す。
const SLOT = new RegExp(`^[〜…]+(?:から|について|として|[をにへとがので])${AFTER_PARTICLE}`, 'u')
// 「AをBから守る」→ 守る。A・B と助詞の並びを外す。
const PAIR = new RegExp(`^(?:[AB](?:のことで|について|から|まで|より|と|を|に|へ|は|が|の|で))+${AFTER_PARTICLE}`, 'u')
// 「〜に対して」「〜の前に」のように、助詞からが1つの言い方になるものは外さない。
const FIXED = /^[〜…]+(?:に(?:対して|関して|関する|加えて|応じて|従って|基づいて|沿って$|比べて|比例して|関連して|先立つ|照らして)|と(?:同じ|共に$|共通|比べ|比較|一緒に|言え)|を(?:通|除|経由|含めて)|について言えば|から(?:判断|外へ)|の(?:前|後|間|上|下|中|方へ|場合|時代|代わりに|側|隣に|限り|終わりに|近くに))/u

/** 意味の文を訳語に分ける（かっこの中の「・」では分けない）。 */
export function splitMeaning(text) {
  const parts = []
  let depth = 0
  let current = ''
  for (const char of String(text ?? '')) {
    if (char === '(' || char === '（') depth += 1
    if (char === ')' || char === '）') depth -= 1
    if (char === '・' && depth === 0) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter(Boolean)
}

/** 訳語から見出しの形を規則で作る。「取引(する)」は 取引 と 取引する の2つになる。 */
export function ruleHeads(piece) {
  const text = String(piece).replace(POS_MARK, '').trim()
  const variants = [text.replace(BRACKET, '')]
  const inline = [...text.matchAll(BRACKET)]
  if (inline.length === 1 && inline[0].index > 0 && (ENDING.test(inline[0][1]) || ONE_KANJI.test(inline[0][1]))) {
    variants.push(text.replace(BRACKET, '$1'))
  }
  return [...new Set(variants.map((value) => {
    const trimmed = value.trim()
    const bare = FIXED.test(trimmed) ? trimmed : trimmed.replace(SLOT, '').replace(PAIR, '')
    return bare.replace(/[\s。]+$/u, '').trim()
  }).filter(Boolean))]
}
