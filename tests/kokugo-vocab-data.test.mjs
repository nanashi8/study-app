// 国語の語彙のデータの検査（requests/2026-12-11-kokugo-vocab-quiz.json の kanji-write-1000 ほか）。
// 書いている途中の分野も含め、全分野の全項目の欄の形・段・例文の印・誤りの選択肢と説明・常用漢字表にない字の読みを確かめ、
// 公開した分野は約束の件数（1,000件前後）があることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import {
  KOKUGO_VOCAB,
  KOKUGO_VOCAB_ALL_DOMAINS,
  KOKUGO_VOCAB_DOMAINS,
  KOKUGO_VOCAB_DRAFT_BY_DOMAIN,
  KOKUGO_VOCAB_LEVELS,
  KOKUGO_VOCAB_QUESTIONS,
  KOKUGO_VOCAB_READY_DOMAINS,
  kokugoVocabByTitle,
  kokugoVocabQuestionOf,
  kokugoVocabWrongChoices,
  splitMarkedSentence,
} from '../src/data/kokugo-vocab/index.js'

const require = createRequire(import.meta.url)
const JOYO = new Set(require('joyo-kanji').kanji)
const KANJI_RUN = /[\p{Script=Han}々]+/gu
const LEVEL_IDS = new Set(KOKUGO_VOCAB_LEVELS.map((level) => level.id))
const ALL_ITEMS = KOKUGO_VOCAB_ALL_DOMAINS.flatMap(({ id }) => KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id])
const hasNonJoyo = (run) => [...run].some((char) => char !== '々' && !JOYO.has(char))

// 公開した分野の約束の件数（12-11 の最初の依頼「各1,000件前後」）。高校の段を各1,000件以上にする依頼
// （requests/2026-12-11-kokugo-vocab-high-expand.json）は分野ごとのテスト（kokugo-vocab-<分野>.test.mjs）が確かめる。
const MIN_READY = 950

test('公開した分野は、どれも1,000件前後以上あり、中学・高校の2つの段がそろう', () => {
  assert.deepEqual(KOKUGO_VOCAB_DOMAINS.map((domain) => domain.id), KOKUGO_VOCAB_READY_DOMAINS)
  for (const { id } of KOKUGO_VOCAB_DOMAINS) {
    const items = KOKUGO_VOCAB_DRAFT_BY_DOMAIN[id]
    assert.ok(items.length >= MIN_READY, `${id}: ${items.length}件`)
    for (const level of LEVEL_IDS) {
      assert.ok(items.filter((item) => item.level === level).length >= 300, `${id}: 段 ${level} が少ない`)
    }
  }
  assert.equal(KOKUGO_VOCAB_QUESTIONS.length, KOKUGO_VOCAB.length)
})

test('全分野の全項目：id が重ならず、段・見出し・意味・例文がある', () => {
  const ids = new Set()
  for (const item of ALL_ITEMS) {
    assert.ok(!ids.has(item.id), `id の重なり: ${item.id}`)
    ids.add(item.id)
    assert.ok(LEVEL_IDS.has(item.level), item.id)
    assert.ok(item.title && item.meaning && item.sentence, item.id)
    assert.doesNotMatch(`${item.title}${item.meaning}${item.sentence}${item.note ?? ''}`, /[|＝；]/u, `${item.id}: 区切りの記号が本文に残っている`)
  }
})

test('漢字の書きの答えは、常用漢字表の字だけで書ける語にする', () => {
  const outside = KOKUGO_VOCAB_DRAFT_BY_DOMAIN.kanjiWrite.filter((item) => hasNonJoyo(item.title.replace(/[^\p{Script=Han}]/gu, '')))
  assert.deepEqual(outside.map((item) => item.id), [])
})

test('例文の印：漢字の書きはカタカナの読み、漢字の読みと抽象語句は見出しそのものを囲む', () => {
  for (const item of ALL_ITEMS) {
    const { target } = splitMarkedSentence(item.sentence)
    const marks = (item.sentence.match(/〔/gu) ?? []).length
    if (item.domain === 'kanjiWrite') {
      assert.equal(marks, 1, item.id)
      assert.match(item.yomi, /^[ァ-ヶー]+$/u, `${item.id}: 読みはカタカナ`)
      assert.equal(target, item.yomi, `${item.id}: 例文の印が読みと合わない`)
    } else if (item.domain === 'kanjiRead' || item.domain === 'abstract') {
      assert.equal(marks, 1, item.id)
      assert.equal(target, item.title, `${item.id}: 例文の印が見出しと合わない`)
      if (item.domain === 'kanjiRead') assert.match(item.yomi, /^[ぁ-ゖー]+$/u, `${item.id}: 読みはひらがな`)
    } else {
      assert.equal(marks, 0, `${item.id}: 四字熟語・ことわざの例文には印を付けない`)
      assert.ok(item.sentence.includes(item.title.replace(/（.*?）/gu, '')) || item.domain === 'kotowaza', `${item.id}: 例文に見出しがない`)
      assert.match(item.yomi, /^[ぁ-ゖー、・ 　]+$/u, `${item.id}: 読みはひらがな`)
    }
  }
})

test('誤りの選択肢：どれも3つで、正解とも互いとも重ならず、どれにも説明がある', () => {
  for (const item of ALL_ITEMS) {
    const question = kokugoVocabQuestionOf(item)
    assert.equal(question.choices.length, 4, item.id)
    assert.equal(new Set(question.choices).size, 4, `${item.id}: 選択肢が重なる`)
    for (const choice of question.choices) {
      assert.ok(choice, `${item.id}: 空の選択肢`)
      assert.ok(question.notes[choice]?.length >= 3, `${item.id}: 「${choice}」の説明がない`)
      // 「誤り」とだけ書いて、なぜ誤りかを書かない説明にしない。
      assert.doesNotMatch(question.notes[choice], /^誤り。?$/u, `${item.id}: 「${choice}」の説明が理由になっていない`)
    }
    if (item.domain === 'kanjiRead') {
      for (const choice of question.choices) assert.match(choice, /^[ぁ-ゖー]+$/u, `${item.id}: 読みの選択肢はひらがな`)
    }
    if (item.wrongTitles) {
      for (const title of item.wrongTitles) {
        const other = kokugoVocabByTitle(item.domain, title)
        assert.ok(other, `${item.id}: 誤りの「${title}」が同じ分野にない`)
        assert.notEqual(other.id, item.id, `${item.id}: 自分を誤りにしている`)
        assert.ok(!(item.synonyms ?? []).includes(title), `${item.id}: 似た意味の語「${title}」を誤りにしている`)
        assert.ok(!(other.synonyms ?? []).includes(item.title), `${item.id}: 「${title}」の似た意味の語なので誤りにできない`)
      }
    }
    for (const title of [...(item.synonyms ?? []), ...(item.antonyms ?? [])]) {
      assert.notEqual(title, item.title, `${item.id}: 自分を似た意味・反対の意味にしている`)
    }
  }
})

// 誤りの選択肢が、じつは正しい別の書き方（異なる表記）になっていないか。説明にこの言い方が出たら、選択肢を入れかえる。
const MAYBE_CORRECT = /同じ意味で使|誤りではない|誤りにならない|古い書き方|今は「[^」]+」と書く|ふつうは「[^」]+」と書く|とも書く|こともある|には使わない|同じように使う|と字の似た|とも読む|こう読んだ|こう読むこと|この文の答えではない|別の読み|読み方で|ふつうは「|ふつうは[ぁ-ん]/u
// 書き方が二通りある語（どちらも正しい）。片方を正解にしたとき、もう片方を誤りにしない。
const VARIANT_SPELLINGS = [
  ['規範', '軌範'], ['遵守', '順守'], ['雑踏', '雑沓'], ['探検', '探険'], ['支度', '仕度'], ['先端', '尖端'],
  ['膨張', '膨脹'], ['濫用', '乱用'], ['抜粋', '抜萃'], ['洗練', '洗錬'], ['会う', '逢う'], ['覚める', '醒める'],
  ['連携', '連係'], ['連携', '連繋'], ['決心', '決意'], ['機運', '気運'], ['形態', '形体'], ['記念', '紀念'], ['実情', '実状'],
  // 2026-12-11、高校の段を広げたときに下書きで誤りにしかけた別の書き方（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  ['究極', '窮極'], ['関与', '干与'], ['賛美', '讃美'], ['侵略', '侵掠'], ['理屈', '理窟'], ['試練', '試錬'], ['浸食', '侵食'], ['随所', '随処'], ['豊富', '豊冨'], ['群集', '群衆'], ['推奨', '推賞'],
]

// 読み方が二通り以上ある語（本来の読み・慣用読み・辞書が並べて載せる読み）。どれも誤りの読みにしない。
// 2026-12-11、堪能（かんのう）・捏造（でつぞう）・貼付（てんぷ）・矜持（きんじ）・今昔（こんせき）・固執（こしゅう）・渇仰（かつぎょう）を誤りにしていた。
const VARIANT_READINGS = {
  堪能: ['かんのう'], 捏造: ['でつぞう'], 貼付: ['てんぷ'], 矜持: ['きんじ'], 今昔: ['こんせき'], 固執: ['こしゅう'],
  早急: ['そうきゅう'], 重複: ['じゅうふく'], 執着: ['しゅうじゃく'], 出生: ['しゅっせい'], 発足: ['はっそく'], 弛緩: ['ちかん'],
  消耗: ['しょうこう'], 憧憬: ['どうけい'], 情緒: ['じょうしょ'], 端緒: ['たんちょ'], 口腔: ['こうくう'], 稀有: ['きう'],
  慄く: ['わななく'],
  // 2026-12-11、高校の段を広げたときに読み直して見つけた別の読み（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  凹凸: ['でこぼこ'], 憤怒: ['ふんど'], 狭間: ['はさま'], 有職: ['ゆうしょく'], 調伏: ['ちょうふく', 'じょうぶく'], 冥罰: ['めいばつ'], 座右: ['ざう'], 象嵌: ['ぞうかん'], 牛車: ['ぎゅうしゃ'], 河口: ['かわぐち'], 浮世: ['ふせい'], 土蔵: ['つちくら'], 字面: ['じめん'], 高札: ['たかふだ'], 鼻白む: ['はなじらむ'], 洞穴: ['どうけつ'], 分泌: ['ぶんぴ'], 悪戯: ['あくぎ'], 化身: ['かしん'],
  漏洩: ['ろうせつ'], 遵守: ['じゅんしゅ'], 甲板: ['こうはん', 'かんぱん'], 相対: ['あいたい'], 戻る: ['もとる'], 潜る: ['くぐる'], 重宝: ['じゅうほう'], 生地: ['せいち'], 名代: ['なだい'], 固唾: ['かたづ'], 五月雨: ['さつきあめ'], 読経: ['どっきょう', 'どくきょう'], 十八番: ['じゅうはちばん'], 母屋: ['もや'], 三味線: ['さみせん'], 玩具: ['がんぐ'], 自重: ['じじゅう'], 栄える: ['はえる'], 所為: ['しょい'], 截然: ['さいぜん'], 囁く: ['ささめく'], 誑かす: ['たらかす'],
}

// 説明が「誤った読み」だけでは、なぜ誤りかがわからない（2026-12-11、漢字の読みに114件あった）。
test('誤りの選択肢の説明は、なぜ誤りかを書く（「誤った読み」「誤り」だけにしない）', () => {
  const problems = []
  for (const item of ALL_ITEMS) {
    for (const choice of kokugoVocabWrongChoices(item)) {
      if (/^(誤った読み|誤り|言いまちがい|別の語|別の語の読み)$/u.test(choice.note.trim())) problems.push(`${item.id}：${choice.text}（${choice.note}）`)
    }
  }
  assert.deepEqual(problems, [])
})

// 依頼の約束「故事成語は由来も」。故事成語はどれも補足（由来）を持つ。
test('故事成語には、どれも由来がある', () => {
  const missing = ALL_ITEMS.filter((item) => item.domain === 'kotowaza' && item.kind === 'kojiseigo' && !item.note?.trim()).map((item) => item.id)
  assert.deepEqual(missing, [])
})

test('誤りの読みは、辞書が認める別の読みになっていない', () => {
  const problems = []
  for (const item of ALL_ITEMS.filter((entry) => entry.domain === 'kanjiRead')) {
    for (const choice of kokugoVocabWrongChoices(item)) {
      if ((VARIANT_READINGS[item.title] ?? []).includes(choice.text)) problems.push(`${item.id}：${choice.text} は ${item.title} の別の読み`)
    }
  }
  assert.deepEqual(problems, [])
})

test('誤りの選択肢は、正しい別の書き方になっていない', () => {
  const problems = []
  for (const item of ALL_ITEMS) {
    for (const choice of kokugoVocabWrongChoices(item)) {
      if (MAYBE_CORRECT.test(choice.note)) problems.push(`${item.id}：${choice.text}（${choice.note}）`)
      for (const pair of VARIANT_SPELLINGS) {
        if (pair.includes(item.title) && pair.includes(choice.text)) problems.push(`${item.id}：${choice.text} は ${item.title} の別の書き方`)
      }
    }
  }
  assert.deepEqual(problems, [])
})

test('常用漢字表にない字は、見出し（読みを出す）と問う語のほかは、（よみ）を添える', () => {
  const problems = []
  for (const item of ALL_ITEMS) {
    const { before, target, after } = splitMarkedSentence(item.sentence)
    const texts = [
      ['意味', item.meaning],
      ['例文', `${before}${'＿'.repeat(target.length)}${after}`],
      ['補足', item.note ?? ''],
      // 意味を選ぶ分野の誤りの説明は「見出し（よみ）」の意味。と書くので、読みを添えた見出しは除いて確かめる。
      ...kokugoVocabWrongChoices(item).map((choice) => ['誤りの説明', choice.note.replace(/^「[^」]*（[ぁ-ゖー、・ 　]+）」/u, '')]),
    ]
    for (const [field, text] of texts) {
      for (const match of text.matchAll(KANJI_RUN)) {
        if (!hasNonJoyo(match[0])) continue
        // 見出しの語やその字は、見出しに読みを出すので（よみ）はいらない。
        if (item.title.includes(match[0])) continue
        const after = text.slice(match.index + match[0].length, match.index + match[0].length + 2)
        if (!/^[（(][ぁ-ゖ]/u.test(after)) problems.push(`${item.id} の${field}：${match[0]}`)
      }
    }
    // 漢字の書きの誤りの選択肢そのものに常用漢字表にない字があれば、説明に読みを書く。
    if (item.domain === 'kanjiWrite') {
      for (const choice of kokugoVocabWrongChoices(item)) {
        if (hasNonJoyo(choice.text.replace(/[^\p{Script=Han}]/gu, '')) && !/読みは「[ぁ-ゖ]+」/u.test(choice.note)) {
          problems.push(`${item.id} の誤りの選択肢：${choice.text}（説明に読みがない）`)
        }
      }
    }
  }
  assert.deepEqual(problems, [])
})
