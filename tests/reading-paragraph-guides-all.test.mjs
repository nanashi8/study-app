// 英語の長文すべての段落解説と、ロングリーディングの重点語ケースの削除（requests/2026-12-07-reading-cases-and-guides.json）。
// 2026-12-07 利用者：この節の重点語ケースは不要。段落解説がない長文がある。
// 全98本の全段落に、本文を読んで書いた段落解説（役割・要旨・前後関係・読み方）があり、4つの画面の②〜⑤の段で
// 画面下部の「段落解説」から出せることを確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { basicReadingParagraphs } from '../src/lib/basicReading.js'
import { PUBLIC_DOMAIN_LITERATURE } from '../src/data/public-domain-literature.js'
import { literatureParagraphs } from '../src/data/literature-sentences.js'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { MORE_READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides-more.js'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const JAPANESE = /[ぁ-んァ-ヶ一-龠]/u

// 長文・作品ごとの段落の数（画面が段落に分ける作りと同じ数え方）。
function paragraphCounts() {
  const counts = {}
  for (const passage of ALL_PASSAGES) {
    counts[passage.id] = passage.sentences.filter((sentence, index) => index === 0 || sentence.paragraphStart).length
  }
  for (const passage of BASIC_READING_PASSAGES) counts[passage.id] = basicReadingParagraphs(passage).length
  for (const work of PUBLIC_DOMAIN_LITERATURE.filter((item) => item.kind === 'english')) {
    counts[work.id] = literatureParagraphs(work).length
  }
  return counts
}

test('英語の長文98本の全段落に、役割・要旨・前後関係・読み方の段落解説がある', () => {
  const counts = paragraphCounts()
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(Object.keys(counts).length, 98 + 1 + 4)
  const problems = []
  let paragraphs = 0
  for (const [id, count] of Object.entries(counts)) {
    const guides = READING_PARAGRAPH_GUIDES[id]
    if (!guides) {
      problems.push(`${id}：段落解説がない`)
      continue
    }
    if (guides.length !== count) problems.push(`${id}：段落${count}に解説${guides.length}`)
    for (const [index, guide] of guides.entries()) {
      for (const field of ['role', 'summary', 'connection', 'strategy']) {
        // 役割は「結論」のような短い名前もある（受験長文の台帳）。ほかは文で書く。
        const min = field === 'role' ? 2 : 8
        if (!JAPANESE.test(guide[field] ?? '') || guide[field].length < min) problems.push(`${id} P${index + 1}：${field}`)
      }
    }
    paragraphs += count
  }
  assert.deepEqual(problems, [])
  // 新しく書いたのは60本・531段落（ロングリーディング4本144・基礎長文50本176・名作の英語6作品211）。
  const more = Object.entries(MORE_READING_PARAGRAPH_GUIDES)
  // 2026-12-15、ライクロフトの私記の12段落を足して 61本・543段落（requests/2026-12-15-ryecroft-literature.json）。
  assert.equal(more.length, 60 + 1)
  assert.equal(more.reduce((sum, [, guides]) => sum + guides.length, 0), 531 + 12)
  const sumOf = (prefix) => more.filter(([id]) => id.startsWith(prefix)).reduce((sum, [, guides]) => sum + guides.length, 0)
  assert.equal(sumOf('p_ext_'), 144)
  assert.equal(sumOf('br'), 176)
  assert.equal(sumOf('lit_en_'), 211 + 12)
  assert.ok(paragraphs > 531 + 12)
})

test('ロングリーディングは節ごとの段落を足すと全体の段落の数になる（節の途中から段落が始まらない）', () => {
  for (const passage of ALL_PASSAGES.filter((item) => item.extended)) {
    let sum = 0
    for (const section of passage.sections) {
      sum += section.sentences.filter((sentence, index) => index === 0 || sentence.paragraphStart).length
      assert.ok(section.sentences[0] === passage.sentences[passage.sentences.indexOf(section.sentences[0])], passage.id)
    }
    assert.equal(sum, READING_PARAGRAPH_GUIDES[passage.id].length, passage.id)
  }
})

test('ロングリーディングの⑥の段に「この節の重点語ケース」を出さない', () => {
  const extended = read('src/components/ExtendedReader.jsx')
  assert.doesNotMatch(extended, /この節の重点語ケース|data-extended-reading-vocabulary-cases|vocabularyCases/)
})

test('4つの画面の②〜⑤の段で、画面下部の「段落解説」から段落の流れと段落ごとの解説を出す', () => {
  for (const file of ['src/screens/Reader.jsx', 'src/components/ExtendedReader.jsx', 'src/screens/BasicReadingLesson.jsx', 'src/screens/LiteratureReader.jsx']) {
    const source = read(file)
    assert.match(source, /useScreenParam\('showParagraphGuide'/, `${file}：段落解説の切り替え`)
    assert.match(source, /段落解説 \{showParagraphGuide \? 'ON' : 'OFF'\}/, `${file}：道具の段のボタン`)
    assert.match(source, /<ParagraphFlow\b/, `${file}：段落の流れ`)
    assert.match(source, /<ParagraphGuideNote\b/, `${file}：段落ごとの解説`)
  }
  const parts = read('src/components/ParagraphGuides.jsx')
  for (const label of ['要旨：', '前後関係：', '読み方：']) assert.ok(parts.includes(label), label)
})
