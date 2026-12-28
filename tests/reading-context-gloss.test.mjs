// 長文の②語句の段で、下線の下に出す意味は「その文の中で決まる意味」1つで、品詞名をつけない（requests/2026-12-15-reading-phrase-arc-gloss.json）。
// 2026-12-15 利用者：下線の下の意味は長文での意味が一つ表示されれば良いのではないか？品詞名もいらないな。
// 下線の下は文脈で決まる意味を、下の箱の、表示は今まで通りで。（和訳を参考に）全件揃えて公開。
// 対象は長文の全98本と英作文の問題文の押せる語すべて（数字だけの語を除く）と熟語の当たりすべて。
// 意味が2つ以上の語・熟語は、③直訳の訳で1つに決まるもの以外を、人が⑤和訳と③直訳を読んで決めた台帳
// scripts/data/reading-context-gloss-decisions.tsv で決める（scripts/reading-context-glosses.mjs）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { contextGlossProblems } from '../scripts/reading-context-glosses.mjs'
import { readingContextGloss } from '../src/data/reading-context-glosses.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { glosses, problems } = contextGlossProblems()

test('押せる語と熟語の全件で、下線の下の意味が決まっていて、表と台帳が今の本文・辞書と合う', () => {
  assert.deepEqual(problems, [])
  const counts = { one: 0, auto: 0, read: 0 }
  for (const { how } of glosses.values()) counts[how] += 1
  // 2026-12-15：全46,151件（意味が1つ 15,748・③直訳の訳で決まる 13,417・人が読んで決めた 16,986）。
  // 同じ日、熟語の a・one・所有の語・-self の語を熟語の語に入れ（requests/2026-12-15-phrase-arc-article-gap.json）、
  // それらの語の1語ずつの意味が熟語の意味に畳まれて 46,007件（意味が1つ 15,732・直訳 13,414・読んだ 16,861）。
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』を足して 1,386件（人が読んで決めた 427件。requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-16、長文の監査で、代名詞として使われた this・that の意味（この・その・〜ということ）を「これ・それ」に直した24件を
  // ③直訳から決まる意味から人が読んで決めた意味に移した（requests/2026-12-16-reading-content-audit.json）。
  // 2026-12-17、junior high school（中学校）のように2語以上で1つの名詞になる語の並び749件を熟語の表に入れ、
  // まとまりの語の1語ずつの意味がまとまりの意味に畳まれて 802件減った（まとまりは意味が1つ +237・直訳 −524・読んだ −515。
  // at a high school・Each region of の熟語の当たりの取り違え2件を外し、audits「監査」を読んで決めた意味に移した。
  // requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、熟語の見出しの語（was afraid of の was・there was の was・do not have to の do not など）を熟語の語に入れ、
  // その語の1語ずつの意味が熟語の意味に畳まれて 93件減った（意味が1つ −63・直訳 +2・読んだ −32。熟語の当たりの取り違え6件を外し、
  // 外した語 there「そこの」・with「〜と」・be「〜される」は人が決めた。requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した。1語ずつの意味が畳まれて −24（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(glosses.size, 46007 + 1386 - 802 - 199 + 1244 - 93 - 24)
  // 2026-12-17、下線の意味の全件を⑤和訳と照らして1文ずつ読み、和訳と合わない意味を人が決めた意味に直した
  // （First, の「最初の」→「まず」、助動詞 may の「5月」→「〜かもしれない」、関係詞 that の「その」など。
  // 意味が1つの語も台帳の行で直せるようにした。意味が1つ −1,853・直訳 −1,947・読んだ +3,800。
  // requests/2026-12-17-all-gloss-translation-check.json）。
  // 2026-12-17、意味が1つの has・had・does・did・been の下線の下に出ていた変化形の説明（haveの三人称単数 など）78件を、
  // 人が⑤和訳と照らして決めた意味（あります など）に移した。意味が1つ −78・読んだ +78
  // （requests/2026-12-17-form-description-glosses.json）。
  // 2026-12-18、英和辞書の抜けを見出し語にして辞書の意味が変わり、意味が1つ −23・直訳で決まる +9・読んだ +14（合計は同じ）（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で、意味が1つ −64・直訳で決まる +13・読んだ +51（合計は同じ）。
  // 2026-12-27、関係詞 that の「その」11か所と2語を人が決めた意味に移した。直訳で決まる −13・読んだ +13（requests/2026-12-27-rest-of-content-read.json）。
  // 2026-12-27、残りの教材の読み直しで、名作の語の意味（文ごと954行と共通の表の約60語）・下線の意味74か所・長文の和訳を直し、
  // 辞書の意味が1つに決まった語が87件増え、直訳の訳で決まる語が98件減り、人が決めた語が11件増えた（requests/2026-12-27-rest-of-content-read.json）。
  // 2026-12-28、全47,636件を1件ずつ読み直して、合わない意味1,599件を人が決めた意味に直した。意味が1つ −337・直訳 −584・読んだ +921
  // （requests/2026-12-28-reread-leftovers.json）。
  // 2026-12-28、熟語の見出しの語を熟語の語に入れた分（上の 93件）：意味が1つ −63・直訳 +2・読んだ −32。
  // 2026-12-28、英和辞書の抜けの i〜l を見出し語にして、辞書の意味が増えた語（local・influence・key・kiss・line・light など）と、
  // 見出し語になった語（itself・locally など）の下線の意味を1件ずつ決めた。意味が1つ −20・直訳 −2・読んだ +22
  // （requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-28、同じ依頼の m〜o で auto 10,843 → 10,862、one 14,836 → 14,809、read 21,864 → 21,872。
  // 2026-12-28、同じ依頼の p で auto 10,862 → 10,962、one 14,809 → 14,640、read 21,872 → 21,941。
  // 2026-12-28、同じ依頼の q〜r で auto 10,962 → 10,987、one 14,640 → 14,612、read 21,941 → 21,944。
  // 2026-12-28、同じ依頼の q〜r（長文の reading） で auto 10,987 → 10,986、one 14,612 → 14,613。
  // 2026-12-28、同じ変更と、前の依頼で変えた94文の読み直しで約60の意味を人が決めた意味にした：意味が1つ −25・直訳 −20・読んだ +21（requests/2026-12-28-phrase-second-occurrence.json）。
  // 2026-12-28、同じ依頼の i〜z で auto 10,825 → 11,003、one 14,831 → 14,541、read 21,863 → 21,975。
  assert.deepEqual(counts, { one: 15732 + 606 + 237 - 1853 - 78 - 23 - 64 - 9 + 87 + 621 - 337 - 63 - 25 - 290, auto: 13414 + 353 - 24 - 524 - 1947 + 9 + 13 - 62 - 13 - 98 + 306 - 584 + 2 - 20 + 178, read: 16861 + 427 + 24 - 515 + 3800 + 78 + 14 + 51 - 128 + 13 + 11 + 317 + 921 - 32 + 21 + 112 })
})

test('下線の下の意味は1つで、品詞名・別の意味の並び・説明の文を含まない', () => {
  const bad = []
  for (const [key, { gloss }] of glosses) {
    if (!gloss) bad.push(`${key}：空`)
    else if (/[／;；・。]/u.test(gloss)) bad.push(`${key}：${gloss}`)
    else if (/(?:名詞|動詞|形容詞|副詞|前置詞|接続詞|代名詞|助動詞|冠詞|疑問詞|関係詞)/u.test(gloss) || /[（(](?:名|動|形|副)[）)]/u.test(gloss)) bad.push(`${key}：品詞名 ${gloss}`)
    else if (gloss.length > 16) bad.push(`${key}：長い ${gloss}`)
  }
  assert.deepEqual(bad, [])
})

test('画面の引き方（readingContextGloss）が全件で決めた意味を返す', () => {
  const differ = []
  for (const [key, { gloss, meaning }] of glosses) {
    const [id, n, slot] = key.split('\t')
    // 意味が1つの語は表に書かず、画面が辞書の意味（下の箱に出す意味）から同じ規則で出す。
    const shown = readingContextGloss(id, Number(n) - 1, slot, meaning)
    if (shown !== gloss) differ.push(`${key}：${shown} ≠ ${gloss}`)
  }
  assert.deepEqual(differ, [])
})

test('②語句の段を描く5画面が、文脈の意味の表の鍵（長文・作品の id、英作文は writing:<課題>）を渡す', () => {
  const component = read('src/components/LayeredReadingText.jsx')
  assert.match(component, /gloss: readingContextGloss\(contextId, index, shown\.slot, shown\.ja \?\? ''\)/)
  // 下の意味のカードは今までどおり辞書の意味（word.ja）を全部出す。
  assert.match(component, /<MeaningText>\{word\.ja\}<\/MeaningText>/)
  const screens = {
    'src/screens/Reader.jsx': 'contextId={passage.id}',
    'src/components/ExtendedReader.jsx': 'contextId={passage.id}',
    'src/screens/BasicReadingLesson.jsx': 'contextId={passage.id}',
    'src/screens/LiteratureReader.jsx': 'contextId={work.id}',
    'src/components/WritingExamLayered.jsx': 'contextId={`writing:${exerciseId}`}',
  }
  for (const [file, prop] of Object.entries(screens)) assert.ok(read(file).includes(prop), `${file}：${prop}`)
})

// 2026-12-15 利用者：和訳の中の意味と下線部の意味が異なるものがある。improveは和訳で改善するだが、下線の下はよくするとなっている
// （requests/2026-12-15-article-not-gloss-swipe.json）。辞書の意味のうち1つだけが⑤和訳にそのまま出ていれば、その言い方にそろえる。
test('下線の下の意味は⑤和訳の言い方にそろう（improve は「改善する」）', () => {
  const aligned = [...glosses.values()].filter((entry) => entry.fromSentence)
  // 2026-12-15：⑤和訳の言い方にそろえたのは 818件（本文・台帳・辞書を変えたら数え直して理由を書く）。
  // 同じ日、熟語の a・one を熟語の語に入れて、熟語に畳まれた語と新しく1語になった語（scores on scores of の前の scores）で 819件。
  // 2026-12-15、ライクロフトの私記の6件で 825件。
  // 2026-12-17、2語以上で1つの名詞になる語の並びを熟語の表に入れ、まとまりに畳まれた語の31件が減って 794件
  // （requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-17、下線の意味を⑤和訳と照らして人が決め直し、和訳の言い方にそろえる処理を通らなくなった27件が減って 767件
  // （requests/2026-12-17-all-gloss-translation-check.json）。
  // 2026-12-19、英和辞書の抜け（d〜h）で辞書の意味が増え、和訳にそろえる処理から台帳の決定に移った5件が減って 762件
  // （requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-27、語彙強化の長文の和訳に抜けていた語句を足し、和訳の言い方にそろう下線が13件増えた（requests/2026-12-27-rest-of-content-read.json）。
  // 同じ日、名作の語の意味を直して、和訳にそろえる処理から台帳の決定に移った2件が減った（同じ依頼）。
  // 2026-12-28、全件の読み直しで、和訳にそろえる処理から台帳の決定に移った33件が減った（requests/2026-12-28-reread-leftovers.json）。
  // 2026-12-28、同じ依頼の m〜o で 746 → 747。
  // 2026-12-28、同じ依頼の p で 747 → 750。
  // 2026-12-28、同じ依頼の q〜r で 750 → 751。
  // 2026-12-28、読み直しで、和訳にそろえる処理から台帳の決定に移った2件が減った（requests/2026-12-28-phrase-second-occurrence.json）。
  // 2026-12-28、同じ依頼の i〜z で 744 → 748。
  assert.equal(aligned.length, 819 + 6 - 31 - 27 - 5 + 2 + 13 - 2 + 4 - 33 - 2 + 4)
  assert.equal(readingContextGloss('p_2_quiet_technology', 19, 6, ''), '改善する')
})
