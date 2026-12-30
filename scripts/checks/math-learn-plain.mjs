// 数学の単元ページ「①この単元で学ぶこと」に出る文が、中学生でも分かる平易な文かを確かめる
// （requests/2026-12-08-math-learn-plain.json）。
//   集める文 … 生まれたきっかけ・役に立つところ（math-unit-articles.js）、②に出す考え方（math-unit-guide.js の idea）、
//              単元につながる歴史の話の見出し・困っていたこと・発見の筋道の全段落・今の使われ方（math-history）、
//              道具箱の道具すべて（単元の図 math-intros.js・確かめの道具 math-unit-tools.js・歴史の話の図）の
//              題・案内・操作の名前と選ぶもの・値の表し方・いま図に出ている関係の文（図の値のすべての組み合わせ）。
//              2026-12-30 から、歴史の話の全文と道具は①の下の1行に畳んである（開けば読むので、続けて確かめる）。
//              2026-12-10 に①を読み物と道具箱にしたとき（requests/2026-12-10-math-learn-article.json）、読み物と道具箱の文を足した。
//   確かめること
//     ・1文（。！？で区切る）が、数式 $…$ を除いて60字以内
//     ・中学生が分からない語（HARD_WORDS）を使っていない
//     ・すべての文を人が読み、指紋を台帳（docs/audits/math-learn-plain.json）に押した。文が変わったら読み直すまで止まる
// 使い方: node scripts/checks/math-learn-plain.mjs           … 確かめる
//         node scripts/checks/math-learn-plain.mjs --stamp   … 読み終えた今の文の指紋を台帳に押す
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { MATH_UNITS } from '../../src/data/math.js'
import { chaptersForUnit } from '../../src/data/math-history.js'
import { MATH_INTROS } from '../../src/data/math-intros.js'
import { MATH_UNIT_GUIDE } from '../../src/data/math-unit-guide.js'
import { MATH_UNIT_ARTICLES } from '../../src/data/math-unit-articles.js'
import { toolboxForUnit } from '../../src/data/math-unit-tools.js'

const LEDGER = fileURLToPath(new URL('../../docs/audits/math-learn-plain.json', import.meta.url))
export const MAX_SENTENCE = 60

// 中学生が読んでも分からない語（中学で習わない用語・専門語・かたい言い回し）。①の文では使わない。
// 単元の名前そのもの（二次関数・ベクトルなど）は、見出しで学ぶ語なので入れない。
export const HARD_WORDS = Object.freeze([
  '公理', '包含', '離心率', '逆関数', '標準誤差', '推定区間', '信頼区間', '一般相対性理論', '振動数',
  '原始関数', '放射性', '衝撃波', '結石', '準線', '正弦曲線', '単位円', '大円',
  '収束', '連鎖', '観察', '推し量', '見こむ', '見込む', '逆算', '倍率', '拡大率',
  'サイズ', '有利な', '選択肢', '漏れ', '葉を', '状態を切り替え', '真偽', '命題',
  '正規分布', '二項分布', '期待値', '分散', '共分散', '相関係数', '平均への回帰',
  '恒等式', '剰余の定理', '二項定理', '二項展開', '置換積分', '部分積分', '合成関数', '導関数',
  '加法定理', 'ラジアン', '実数解', '実数', '無理数', '虚数', '対称式', '素因数分解',
  '互除法', '同様に確からしい', '平方完成', '微分係数', '極値', '凹凸',
  '1階微分', '2階微分', '指数関数', '対数関数', '底を', '増減させ', '塗られる',
  '残りの次数', '次数', 'アルゴリズム', '検定', '回廊', '関心の的', '世に出た',
  '形をしている', 'こみ入った', '同僚', '注をつけた', '注には',
])

const mathless = (text) => text.replace(/\$[^$]*\$/g, '')
// 「語」（語）と、語（説明）の形を除く。説明をそえた語は難しい語に数えない。
const explainedRemoved = (text) => text
  .replace(/「[^「」]{1,12}」/g, '')
  .replace(/（[^（）]{1,12}）/g, '')
  .replace(/言葉/g, '')
export const sentencesOf = (text) => mathless(text).split(/(?<=[。！？])/).map((part) => part.trim()).filter(Boolean)

const controlValues = (control) => control.type === 'options'
  ? control.options.map((option) => option.value)
  : Array.from({ length: Math.round((control.max - control.min) / control.step) + 1 }, (_, k) => Number((control.min + k * control.step).toFixed(6)))

function insightsOf(intro) {
  let combos = [{}]
  for (const control of intro.controls) {
    combos = combos.flatMap((values) => controlValues(control).map((value) => ({ ...values, [control.id]: value })))
  }
  return [...new Set(combos.map((values) => intro.insight(values)))]
}

/** ①に出る文を { key, where, text } で集める（同じ話・同じ文は1回）。 */
export function collectLearnTexts() {
  const items = new Map()
  const add = (key, where, text) => { if (text && !items.has(key)) items.set(key, { key, where, text }) }
  for (const unit of MATH_UNITS) {
    const guide = MATH_UNIT_GUIDE[unit.id]
    guide.idea.forEach((line, index) => add(`idea:${unit.id}:${index}`, `${unit.title}の考え方`, line))
    const article = MATH_UNIT_ARTICLES[unit.id]
    add(`article-when:${unit.id}`, `${unit.title}の生まれた時と場所`, article?.when)
    add(`article-born:${unit.id}`, `${unit.title}の生まれたきっかけ`, article?.born)
    add(`article-point:${unit.id}`, `${unit.title}の役に立つところ`, article?.point)
    article?.uses.forEach((use, index) => {
      add(`article-use-title:${unit.id}:${index}`, `${unit.title}の例の題`, use.title)
      add(`article-use:${unit.id}:${index}`, `${unit.title}の例「${use.title}」`, use.text)
    })
    const intro = MATH_INTROS[unit.id]
    const chapters = chaptersForUnit(unit.id)
    for (const chapter of chapters) {
      add(`history-headline:${chapter.id}`, `${chapter.title}の見出し`, chapter.headline)
      add(`history-question:${chapter.id}`, `${chapter.title}の困っていたこと`, chapter.question)
      add(`history-lead:${chapter.id}`, `${chapter.title}の話の書き出し`, chapter.story[0])
      chapter.story.slice(1).forEach((paragraph, index) => add(`history-story:${chapter.id}:${index + 1}`, `${chapter.title}の話の${index + 2}段落目`, paragraph))
      chapter.uses.forEach((use) => {
        add(`history-use-title:${chapter.id}:${use.title}`, `${chapter.title}の使われ方の題`, use.title)
        add(`history-use:${chapter.id}:${use.title}`, `${chapter.title}の使われ方「${use.title}」`, use.text)
      })
    }
    // 道具箱の道具。単元の図は前からの鍵（intro-…）のまま、ほかは道具の鍵（tool-…）で集める。
    for (const tool of toolboxForUnit(unit.id, intro, chapters)) {
      const prefix = tool.source === 'intro' ? 'intro' : `tool:${tool.key}`
      const where = tool.source === 'intro' ? `${unit.title}の図` : `${unit.title}の道具「${tool.title}」`
      add(tool.source === 'intro' ? `intro-question:${unit.id}` : `${prefix}:title`, `${where}の問い`, tool.title)
      add(tool.source === 'intro' ? `intro-instruction:${unit.id}` : `${prefix}:instruction`, `${where}の案内`, tool.instruction)
      const keyOf = (kind, rest) => (tool.source === 'intro' ? `intro-${kind}:${unit.id}:${rest}` : `${prefix}:${kind}:${rest}`)
      for (const control of tool.controls) {
        add(keyOf('control', control.id), `${where}の操作の名前`, control.label)
        if (control.type === 'options') control.options.forEach((option) => add(keyOf('option', `${control.id}:${option.value}`), `${where}の選択`, option.label))
        else if (control.valueLabel) controlValues(control).forEach((value) => add(keyOf('value', `${control.id}:${value}`), `${where}の値`, control.valueLabel(value)))
      }
      for (const text of insightsOf(tool)) add(tool.source === 'intro' ? `intro-insight:${unit.id}:${text}` : `${prefix}:insight:${text}`, `${where}の関係`, text)
    }
  }
  return [...items.values()]
}

export const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16)

export const loadLedger = () => (existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : { reviewed: {} })

/** 平易さの問題（長すぎる文・難しい語・読んでいない文）。 */
export function plainIssues(items = collectLearnTexts(), ledger = loadLedger()) {
  const problems = []
  for (const item of items) {
    for (const sentence of sentencesOf(item.text)) {
      if ([...sentence].length > MAX_SENTENCE) problems.push(`${item.where}：1文が${[...sentence].length}字「${sentence}」`)
    }
    // 難しい語は、ふつうの言葉で言いかえたうえで「語」や（語）として添えるか、語（説明）と説明をつけるなら使ってよい。
    const plain = explainedRemoved(mathless(item.text))
    for (const word of HARD_WORDS) if (plain.includes(word)) problems.push(`${item.where}：「${word}」が難しい「${item.text}」`)
    if (ledger.reviewed?.[item.key] !== fingerprint(item.text)) problems.push(`${item.where}：まだ読んでいない「${item.text}」`)
  }
  return problems
}

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const items = collectLearnTexts()
  if (process.argv.includes('--stamp')) {
    const reviewed = Object.fromEntries(items.map((item) => [item.key, fingerprint(item.text)]))
    writeFileSync(LEDGER, `${JSON.stringify({ note: '数学の単元ページ①の文を1つずつ読み、中学生が分かる平易な文だと確かめた指紋（scripts/checks/math-learn-plain.mjs）', reviewed }, null, 2)}\n`)
    console.log(`✅ ①の文 ${items.length}件の指紋を押しました`)
  } else {
    const problems = plainIssues(items)
    if (problems.length) {
      console.log(`❌ ①の文の平易さ: ${problems.length}件`)
      for (const problem of problems) console.log(`  - ${problem}`)
      process.exitCode = 1
    } else {
      console.log(`✅ ①の文 ${items.length}件すべて平易（1文${MAX_SENTENCE}字以内・難しい語なし・読んだ記録あり）`)
    }
  }
}
