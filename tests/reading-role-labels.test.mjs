// 長文の②語句の段で、単独では意味のない文法の働きをする語に、下線の下の印を付ける（requests/2026-12-15-aux-role-labels.json）。
// 2026-12-15 利用者：現在完了形を作る has は三単現の has ではなくて、現完 has にしてはどうか？文法的な役割が分かるように。
// 過完 have とか、進 are とか、仮 were とか。（確認への答え）印だけ・単独で意味のない文法的な役割を持つもの全て・
// ふつうの is は変更なし・be・have・do は本動詞まで曲線でつなぎ、印と動詞の意味を和訳に沿って出す・印は重ならなければ短縮。
// 対象は長文98本と英作文の問題文の be・have・do・to・it・there・関係詞・接続詞の全件。scripts/reading-role-labels.mjs が
// 英文の並び・文脈の意味・和訳から決め、決めにくい語と規則の直しは人が読んだ台帳 scripts/data/reading-role-label-review.tsv。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roleLabelProblems } from '../scripts/reading-role-labels.mjs'
import { readingRoleAt } from '../src/data/reading-role-labels.js'
import { contextGlossTexts } from '../scripts/reading-context-glosses.mjs'
import { tokenize } from '../src/lib/text.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { bySentence, problems } = roleLabelProblems()
const items = [...bySentence.values()].flat()
const sentenceWords = new Map()
for (const text of contextGlossTexts()) for (const [i, sentence] of text.sentences.entries()) sentenceWords.set(`${text.id}\t${i + 1}`, tokenize(sentence.text).filter((token) => token.word).map((token) => token.word))
const LABELS = /^(?:否)?(?:仮)?(?:現完|過完|未完|完)?(?:進)?(?:受)?$|^(?:否|疑|強|否疑|仮|形主|形目|強構|非人|誘|否誘|関代|関副|接|不冠|定冠)$|^不(?:名|形|副|補)(?:受|進|現完)?$/u

test('全件で印が決まっていて、表と台帳が今の本文・文脈の意味と合う', () => {
  assert.deepEqual(problems, [])
  const counts = {}
  for (const item of items) counts[item.label] = (counts[item.label] ?? 0) + 1
  // 2026-12-15 の数（本文・台帳を変えたら数え直して理由を書く）。不冠・定冠は同じ日の依頼（requests/2026-12-15-article-not-gloss-swipe.json）で足した。
  assert.deepEqual(counts, {
    // 2026-12-28、2つ目の熟語の語になった to・a の印が外れた：不冠 −1・不名 −2・不補 −1・不副受 −1・受 +1（requests/2026-12-28-phrase-second-occurrence.json）
    // 不冠は、a few・such a・What a などの a を熟語の語に入れて、熟語と重なる冠詞のまとまり51件を熟語の曲線にした
    // （requests/2026-12-15-phrase-arc-article-gap.json）。
    // 「不」471か所は、不定詞の用法の印（不名・不形・不副・不補）のまとまり454か所にした（requests/2026-12-15-infinitive-usage-gloss.json）。
    // to be reduced・to have spread のような to のあとの受け身・進行・完了はそのまとまりに入れて印の後ろに足し（不形受）、受 414→406・
    // 現完 138→137・進 107→106。前置詞・have to・want to などの to 23か所は印を外した。
    // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』を足して 182件（不定詞12か所を含む。requests/2026-12-15-ryecroft-literature.json）。
    // 2026-12-16、代名詞の that（that of similar homes・I cannot do that など）4か所の意味を「〜ということ」から「それ」に直し、接の印が外れた
    // （requests/2026-12-16-reading-content-audit.json）。
    // 2026-12-17、訳を持つまとまり5,609件を和訳と照らして読み、印の誤りを直した（scripts/data/reading-role-gloss-review.tsv、
    // requests/2026-12-17-role-gloss-grammar.json）。a.m. の a を不冠と取り違えた4件・there を誘と取り違えた1件・can have などを完了と
    // 取り違えた1件・is, seen や is returned など受け身でない2件・be living・is not saving・do more than の3件と、to be burdened の中に
    // 重ねて入っていた受け身1件を外し、would have などの仮定の完了8件を仮完に、am come を現完に、are not used を否受に、try to live を不名にした。
    // 2026-12-17、early summer を「初夏」のまとまりにして the early summer が定冠のまとまりになった（requests/2026-12-17-compound-noun-gloss.json）。
    // 2026-12-17、下線の意味の全件を⑤和訳と照らして読み、関係代名詞の that 259か所の意味を「その」から「（〜する）もの」に、
    // 名詞の節を導く that 7か所を「〜ということ」に直して、関代・接の印がついた（requests/2026-12-17-all-gloss-translation-check.json）。
    // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
    定冠: 2406 + 73 + 1 + 4 + 96, 不冠: 1643 + 39 - 4 + 1 + 32 - 1, 不副: 163 - 1 - 14, 不名: 108 + 7 + 1 - 5 + 2 - 2, 不補: 87 + 2 - 1, 不形: 85 + 2 - 7 + 2, 不形受: 3 + 1, 不副受: 3 - 1, 不補受: 2, 不名受: 1,
    不補進: 1, 不補現完: 1,
    // 2026-12-27、「その」になっていた関係代名詞の that 11か所に印を付けた（requests/2026-12-27-rest-of-content-read.json）。
    // 2026-12-28、下線の意味の全件の読み直しで、「その」などになっていた関係代名詞の that 47か所と、名詞の節を導く that 6か所に印が付いた
    // （差し引き。requests/2026-12-28-reread-leftovers.json）。
    受: 406 + 5 - 4 - 7 + 1, 関代: 323 + 16 + 259 - 2 + 11 + 15 + 47, 接: 275 + 6 - 4 + 7 + 18 + 6, 現完: 137 + 12 + 1 - 1 + 3, 進: 106 + 2 - 1 + 3, 否: 96 + 3 - 1 + 3 + 2, 誘: 61 + 4 - 1 - 5 - 2, 否誘: 5, 過完: 60 + 11, 形主: 40 - 2, 関副: 31 + 2 - 1,
    疑: 23 + 1 - 2, 現完受: 15, 否受: 14 + 2 + 1 - 1, 形目: 12, 完: 11 + 1 - 9, 仮完: 8, 非人: 10, 進受: 8, 否過完: 7 + 1, 否現完: 6 + 1, 過完受: 6, 否進: 5 - 1, 強: 4 - 1,
    現完進: 4 + 1, 否現完受: 3, 強構: 3, 否疑: 2, 仮: 1, 過完進: 1, 仮過完: 1, 完受: 1,
  })
})

test('印は決めた名前だけで、be・have・do のまとまりは「印 本動詞の意味」、ほかは印だけ', () => {
  const bad = []
  for (const item of items) {
    if (!item.label || !LABELS.test(item.label)) bad.push(`名前 ${item.label}`)
    if (item.kind === 'chain' && item.main >= 0 && !new RegExp(`^${item.label} \\S`).test(item.gloss)) bad.push(`まとまり ${item.gloss}`)
    if (item.kind === 'article' && !new RegExp(`^${item.label} \\S`).test(item.gloss)) bad.push(`冠詞 ${item.gloss}`)
    if (item.kind === 'single' && item.main < 0 && !item.meaning && item.gloss !== item.label) bad.push(`1語 ${item.gloss}`)
    if (/[／;；。]|beの過去分詞|三人称|haveの/.test(item.gloss)) bad.push(`意味 ${item.gloss}`)
  }
  assert.deepEqual(bad, [])
})

test('画面は表からまとまりを引き、押した語が印のまとまりに入っていれば熟語より先に開く', () => {
  const [[key, [first]]] = [...bySentence.entries()]
  const [id, n] = key.split('\t')
  const found = readingRoleAt(id, Number(n) - 1, first.indices[0])
  assert.deepEqual({ indices: found.indices, gloss: found.gloss }, { indices: first.indices, gloss: first.gloss })
  const component = read('src/components/LayeredReadingText.jsx')
  // 開くまとまりは src/lib/readingTapGroup.js が、印のまとまり → 熟語 → 1語の順に決める（requests/2026-12-16-reading-words-retap-speech.json）。
  assert.match(component, /const infinitive = wordIndex == null \? null : readingRoleAt\(contextId, index, wordIndex\)/)
  assert.match(component, /readingTapGroup\(contextId, index, wordIndex, phrase\)/)
  assert.match(component, /\? \{ indices: group, gloss: role\.gloss, phrase: role\.indices\.length > 1 \}/)
  const tapGroup = read('src/lib/readingTapGroup.js')
  assert.match(tapGroup, /if \(role\) return role\.indices\n  if \(phrase\) return phrase\.indices/)
})

// 2026-12-15 利用者：冠詞と名詞のセットも、冠詞の役割を印として表示して、不定冠詞とか。和訳に沿った訳を添えられるかな？
// doとnotとrunをつながないと（確認への答え：不冠・定冠／冠詞から名詞まで／名詞のまとまりの訳）。
test('冠詞は名詞までのまとまりで「不冠・定冠 まとまりの訳」になり、not・never は be・have・do のまとまりに入る', () => {
  const article = items.filter((item) => item.kind === 'article')
  // 2026-12-17、early summer（初夏）を熟語の表のまとまりにして the early summer が冠詞のまとまりになった（requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-28、what a beautiful の a が熟語 What a ~ ! の語になった（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(article.length, 4049 + 112 - 4 + 1 + 5 + 128 - 1) // a.m. の4件を外した（2026-12-17）。 定冠 2406・不冠 1643（a few などの a を熟語の語にして 51件減った）
  // ↑ 2026-12-15、ライクロフトの私記の 定冠 73・不冠 39 を足して 4,161件。
  assert.ok(article.every((item) => item.indices.length >= 2 && /^(?:不冠|定冠) \S/.test(item.gloss)), '冠詞だけのまとまりがある')
  assert.ok(!article.some((item) => /[^も]の$/u.test(item.gloss)), '「の」で終わる訳（名詞のない訳）がある')
  const bad = []
  for (const [key, list] of bySentence) {
    const words = sentenceWords.get(key)
    for (const item of list) {
      if (item.kind !== 'chain' || item.indices.length < 2) continue
      const from = Math.min(...item.indices), to = Math.max(...item.indices)
      for (let i = from; i <= to; i += 1) if (/^(?:not|never)$/i.test(words[i]) && !item.indices.includes(i)) bad.push(`${key} ${i}`)
      if (item.indices.some((i) => /^(?:not|never)$/i.test(words[i])) && !item.label.includes('否')) bad.push(`${key} 否がない ${item.gloss}`)
    }
  }
  assert.deepEqual(bad, [], 'be・have・do と本動詞のあいだの not・never がまとまりに入っていない')
  // 例：p_2_quiet_technology 20文目 a design は「不冠 設計」、改善する は文脈の意味の表（tests/reading-context-gloss.test.mjs）。
  const found = readingRoleAt('p_2_quiet_technology', 19, 7)
  assert.deepEqual(found?.gloss, '不冠 設計')
  const read = readFileSync(new URL('../scripts/reading-role-labels.mjs', import.meta.url), 'utf8')
  assert.match(read, /not|never/)
})
