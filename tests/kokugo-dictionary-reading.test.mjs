// 国語辞書の読解の資料（用例・評論のテーマ・現代文の要旨・読み方のルールを使う問題）を全件確かめる。
// 2026-12-12 の依頼（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  KOKUGO_DICTIONARY_BY_ID,
  KOKUGO_DICTIONARY_ENTRIES,
} from '../src/lib/kokugoDictionary.js'
import {
  ABSTRACT_THEMES,
  PASSAGE_KEYWORD_TYPES,
  USAGE_EXCLUSIONS,
  USAGE_LIMIT,
  kokugoEntryTheme,
  kokugoEntryUsages,
  kokugoPassageReference,
  kokugoReadingCorpus,
  kokugoRuleLessons,
  kokugoThemeEntries,
  kokugoUsageTerms,
} from '../src/lib/kokugoReadingReference.js'
import { ABSTRACT_THEME_BY_ID } from '../src/data/kokugo-vocab/abstract-themes.js'
import { GENDAI_PASSAGE_SUMMARIES } from '../src/data/gendai/passage-summaries.js'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { KOKUGO_VOCAB } from '../src/data/kokugo-vocab/index.js'
import { PUBLIC_DOMAIN_LITERATURE, getLiteratureWork } from '../src/data/public-domain-literature.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { KOTEN_INTERPRETATIONS } from '../src/data/koten-interpretations.js'
import { KANBUN_KUNDOKU_EXERCISES } from '../src/data/kanbun-kundoku.js'
import { KANBUN_READING_PASSAGES, KANBUN_READINGS } from '../src/data/kanbun-readings.js'

const corpus = kokugoReadingCorpus()
const usageById = new Map(KOKUGO_DICTIONARY_ENTRIES.map((entry) => [entry.id, kokugoEntryUsages(entry)]))

test('読解本文：現代文・名作の日本古典と漢文・短文解釈・返り点の全文が入る', () => {
  const count = (source) => corpus.filter((sentence) => sentence.source === source).length
  assert.equal(count('gendai'), GENDAI_PASSAGES.reduce((sum, passage) => sum + passage.sentences.length, 0))
  for (const kind of ['classical', 'kanbun']) {
    const works = PUBLIC_DOMAIN_LITERATURE.filter((work) => work.kind === kind)
    assert.ok(works.length > 0)
    assert.equal(count(kind), works.reduce((sum, work) => sum + literatureSentences(work).length, 0))
  }
  assert.equal(count('interpretation'), KOTEN_INTERPRETATIONS.length)
  assert.equal(count('kundoku'), KANBUN_KUNDOKU_EXERCISES.length)
  assert.equal(count('kanbunReading'), KANBUN_READING_PASSAGES.reduce((sum, passage) => sum + passage.lines.filter((line) => !line.omitted).length, 0))
})

test('用例：全8,196項目を本文と照らし、出した文はどれもその語を含むか本文に結んだ id で当たり、行き先がある', () => {
  assert.equal(usageById.size, 8196) // 2026-12-27、漢文の読解60問を足した（requests/2026-12-27-university-exam-gaps.json）。
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    const usage = usageById.get(entry.id)
    assert.ok(usage.items.length <= USAGE_LIMIT, entry.id)
    assert.ok(usage.total >= usage.items.length, entry.id)
    if (usage.total) assert.ok(usage.items.length === Math.min(USAGE_LIMIT, usage.total), entry.id)
    for (const item of usage.items) {
      const sentence = corpus.find((row) => row.id === item.id)
      assert.ok(sentence, `${entry.id} ${item.id}`)
      assert.notEqual(sentence.selfEntryId, entry.id, `${entry.id} は自分の本文を用例にしない`)
      if (item.term) {
        assert.ok(kokugoUsageTerms(entry).includes(item.term), `${entry.id} ${item.term}`)
        assert.ok(item.text.includes(item.term), `${entry.id} の用例の文に「${item.term}」がない`)
      } else {
        assert.ok(sentence.ids.includes(entry.itemId), `${entry.id} は本文に結んだ id で当たる`)
      }
      for (const phrase of USAGE_EXCLUSIONS[entry.id] ?? []) {
        if (!item.term) continue
        const rest = sentence.searchText.split(phrase).join('\u0002')
        assert.ok(rest.includes(item.term), `${entry.id} は「${phrase}」の中の当たりを用例にしない`)
      }
      const target = item.target
      if (target.entryId) assert.ok(KOKUGO_DICTIONARY_BY_ID[target.entryId], target.entryId)
      else if (target.screen === 'gendaiLesson') assert.ok(GENDAI_PASSAGES.some((passage) => passage.id === target.params.passageId))
      else if (target.screen === 'kanbunReadingQuiz') assert.ok(target.params.ids.every((id) => KANBUN_READINGS.some((question) => question.id === id)), item.id)
      else {
        assert.equal(target.screen, 'literatureReader')
        const work = getLiteratureWork(target.params.workId)
        assert.ok(work && target.params.sentence < literatureSentences(work).length, `${entry.id} ${item.id}`)
      }
    }
  }
})

test('用例：かなだけの短い形・1字の形では本文を探さない（別の語の中に当たる）', () => {
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    for (const term of kokugoUsageTerms(entry)) {
      assert.ok([...term].length >= 2, `${entry.id} ${term}`)
      if (/^[ぁ-ゖー]+$/u.test(term)) {
        assert.equal(entry.group, 'vocab', `${entry.id} ${term}`)
        assert.ok([...term].length >= 4, `${entry.id} ${term}`)
      }
    }
  }
})

test('用例：当たる項目の数（2026-12-12 に現代文の当たり全671か所を読み、意味のちがう6項目を除いた。2026-12-27 に足した5本の当たりも全部読み、意味のちがう8項目を除いた）', () => {
  const tally = {}
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    if (usageById.get(entry.id).total) tally[entry.type] = (tally[entry.type] ?? 0) + 1
  }
  assert.deepEqual(tally, {
    abstract: 87,
    kanbunCulture: 1,
    kanbunGrammar: 22,
    // 2026-12-27、漢文の読解の本文で左右・諸侯・百姓が当たった（天下も含めて全部読み、意味ちがいなし。requests/2026-12-27-university-exam-gaps.json）。
    kanbunVocab: 43,
    kanjiRead: 47,
    kanjiWrite: 99,
    // 2026-12-27、短文解釈の結び付きを直して2つ当たった（「もぞ」の問題→係助詞「は・も」、「いかならむ」の問題→「いかに」。どちらも読み、意味ちがいなし。requests/2026-12-27-explanation-reread.json）。
    kotenGrammar: 69,
    kotenWord: 144,
    kotowaza: 12,
    yoji: 1,
  })
  for (const id of Object.keys(USAGE_EXCLUSIONS)) assert.ok(KOKUGO_DICTIONARY_BY_ID[id], id)
  // 代表：抽象語句の「記憶」は評論「記録と記憶」に、古文単語「かばかり」は『徒然草』に、漢語「君子」は『論語』に。
  const titles = (id) => usageById.get(id).items.map((item) => item.title)
  assert.ok(titles('abstract:ab-記憶').includes('記録と記憶'))
  assert.ok(titles('kotenWord:k414').includes('徒然草'))
  assert.ok(usageById.get('kanbunVocab:kv017').items.some((item) => item.source === 'kanbun'))
  assert.equal(usageById.get('kanjiRead:kr-徒に').total, 0)
  assert.equal(usageById.get('kotowaza:kt-腕を振るう').total, 0)
})

test('評論のテーマ：抽象語句の全1,341語に、12のテーマのどれかが付き、資料の欄がそろう', () => {
  const abstract = KOKUGO_VOCAB.filter((item) => item.domain === 'abstract')
  assert.equal(abstract.length, 1341)
  assert.deepEqual(Object.keys(ABSTRACT_THEME_BY_ID).sort(), abstract.map((item) => item.id).sort())
  assert.equal(ABSTRACT_THEMES.length, 12)
  const ids = new Set(ABSTRACT_THEMES.map((theme) => theme.id))
  for (const item of abstract) assert.ok(ids.has(ABSTRACT_THEME_BY_ID[item.id]), item.id)
  let total = 0
  for (const theme of ABSTRACT_THEMES) {
    assert.ok(theme.summary.length >= 20 && theme.flow.length >= 20, theme.id)
    assert.ok(theme.axes.length >= 3 && theme.axes.every((axis) => axis.includes('⇔')), theme.id)
    assert.ok(theme.points.length >= 3, theme.id)
    const words = kokugoThemeEntries(theme.id)
    assert.ok(words.length >= 40, `${theme.id} ${words.length}`)
    total += words.length
  }
  assert.equal(total, 1341)
  for (const entry of KOKUGO_DICTIONARY_ENTRIES) {
    const theme = kokugoEntryTheme(entry)
    if (entry.type !== 'abstract') assert.equal(theme, null)
    else assert.ok(theme, entry.id)
  }
  const themeOf = (title) => kokugoEntryTheme(KOKUGO_DICTIONARY_BY_ID[`abstract:ab-${title}`]).id
  assert.equal(themeOf('パラダイム'), 'science')
  assert.equal(themeOf('近代'), 'modern')
  assert.equal(themeOf('主観'), 'knowledge')
  assert.equal(themeOf('他者'), 'self')
  assert.equal(themeOf('比喩'), 'language')
  assert.equal(themeOf('贈与'), 'economy')
  assert.equal(themeOf('共生'), 'nature')
  assert.equal(themeOf('余白'), 'culture')
})

test('現代文の本文：全28本に、本文を読んで書いた要旨・読むときの軸・テーマと、本文に出てくる語がある', () => {
  assert.equal(GENDAI_PASSAGES.length, 28)
  assert.deepEqual(Object.keys(GENDAI_PASSAGE_SUMMARIES).sort(), GENDAI_PASSAGES.map((passage) => passage.id).sort())
  for (const passage of GENDAI_PASSAGES) {
    const entry = KOKUGO_DICTIONARY_BY_ID[`gendaiPassage:${passage.id}`]
    const reference = kokugoPassageReference(entry)
    assert.ok(reference.summary.length >= 60, passage.id)
    assert.ok(reference.axis.length >= 10, passage.id)
    assert.ok(reference.theme, passage.id)
    const labels = entry.fields.map((item) => item.label)
    assert.ok(labels.includes('要旨'), passage.id)
    assert.ok(labels.includes(passage.kind === 'novel' ? '心情の動き' : '対比の軸'), passage.id)
    const text = passage.sentences.map((sentence) => sentence.text).join('')
    for (const keyword of reference.keywords) {
      assert.ok(PASSAGE_KEYWORD_TYPES.includes(keyword.type), keyword.id)
      assert.ok(kokugoUsageTerms(keyword).some((term) => text.includes(term)), `${passage.id} ${keyword.id}`)
    }
  }
  const keywords = (id) => kokugoPassageReference(KOKUGO_DICTIONARY_BY_ID[`gendaiPassage:${id}`]).keywords.map((item) => item.head)
  assert.ok(keywords('gd_kiroku').includes('記憶'))
  assert.ok(keywords('gd_ct_ame').includes('狐の嫁入り'))
})

test('読み方のルール：全ルールに、そのルールを使う現代文の問題を出し、全問題がどれかのルールに出る', () => {
  const rules = KOKUGO_DICTIONARY_ENTRIES.filter((entry) => entry.type === 'gendaiRule')
  let shown = 0
  for (const rule of rules) shown += kokugoRuleLessons(rule).length
  const lessons = GENDAI_PASSAGES.flatMap((passage) => passage.lessons ?? [])
  assert.equal(shown, lessons.filter((lesson) => rules.some((rule) => rule.itemId === lesson.rule)).length)
  assert.equal(shown, lessons.length)
})
