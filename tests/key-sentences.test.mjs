// 評論文のキーセンテンスの赤の背景と波線（requests/2026-12-13-key-sentence-red.json）。
// 2026-12-13 利用者「評論文でキーセンテンスならば、キーセンテンスの背景を赤塗りつぶしにしてみなさい。」
// 確認への答え：英語は評論すべて・現代文の評論にも。キーセンテンスが段落にあれば段落ごとに。薄い赤の背景で、波線も引く。英語は④だけ。
// 全段落に判断（文番号か付けない理由）があること、書き出したデータが判断と同じこと、キーセンテンスに赤と波線が付くことを全件で確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildKeySentences, englishParagraphs, ledgerJson, keyModule } from '../scripts/key-sentences.mjs'
import { discourseMarks } from '../src/lib/discourse-markers.js'
import { ENGLISH_KEY_SENTENCES, GENDAI_KEY_SENTENCES } from '../src/data/key-sentences.js'
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js'
import { gendaiDiscourseMarks } from '../src/data/gendai/discourse-marks.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const built = await buildKeySentences()

test('ledger: 英語の全長文・現代文の評論の全段落に判断があり、書き出した台帳と画面のデータが判断と同じ', () => {
  assert.deepEqual(built.problems, [])
  assert.equal(read('docs/audits/key-sentences-ledger.json'), ledgerJson(built.ledger), 'node scripts/key-sentences.mjs で書き直す')
  assert.equal(read('src/data/key-sentences.js'), keyModule(built.englishKeys, built.gendaiKeys, built.englishParagraphKeys), 'node scripts/key-sentences.mjs で書き直す')
  // 2026-12-13 の時点：英語の評論の段落からキーセンテンス 492文、現代文の評論15本・109段落から 106文
  // 2026-12-27、大学入試の評論3本を足して 18本・135文（requests/2026-12-27-university-exam-expand.json）
  assert.equal(ENGLISH_KEY_SENTENCES.size, 492 + 6)
  assert.equal(Object.keys(GENDAI_KEY_SENTENCES).length, 18)
  assert.equal(Object.values(GENDAI_KEY_SENTENCES).flat().length, 135)
  // 付けない段落・長文には、どれも理由がある
  for (const value of [...Object.values(built.ledger.english), ...Object.values(built.ledger.gendai)]) {
    for (const row of [value].flat()) assert.match(row, /^(?:¶\d+:\d+:.+|(?:¶\d+:)?外:.{8,})$/, row)
  }
})

test('english: 段落ごとに1文まで、評論でない長文（物語・お知らせ・手紙・名作）には付けない', async () => {
  let paragraphs = 0
  for (const { text, paragraphs: list } of await englishParagraphs()) {
    const keys = text.sentences.filter((sentence) => sentence.analysis?.structure?.markup && discourseMarks(sentence.analysis.structure.markup).key)
    const decision = built.ledger.english[text.id]
    assert.ok(decision, text.id)
    if (typeof decision === 'string') {
      assert.equal(keys.length, 0, `${text.id}：評論でないのにキーセンテンスがある`)
      continue
    }
    paragraphs += list.length
    for (const indexes of list) {
      const inParagraph = indexes.filter((index) => text.sentences[index].analysis?.structure?.markup &&
        discourseMarks(text.sentences[index].analysis.structure.markup).key)
      assert.ok(inParagraph.length <= 1 || new Set(inParagraph.map((index) => text.sentences[index].en)).size < inParagraph.length,
        `${text.id}：1つの段落に2文`)
    }
  }
  // 英語の評論の段落 585（受験長文・ロングリーディング・基礎長文の説明と意見・英作文の問題文のまとまり）
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  assert.equal(paragraphs, 583 + 12)
  for (const text of ['lit_en_alice_rabbit_hole', 'p_4_library_event', 'br5_family', 'br4_email_emma']) {
    assert.match(built.ledger.english[text], /^外:/, text)
  }
})

test('wavy: キーセンテンスには赤と波線の両方が付く（英語・現代文）', async () => {
  let english = 0
  for (const { text } of await englishParagraphs()) {
    for (const sentence of text.sentences) {
      const markup = sentence.analysis?.structure?.markup
      if (!markup) continue
      const marks = discourseMarks(markup)
      if (!marks.key) continue
      english += 1
      assert.ok(marks.wavy, `${text.id}：${sentence.en}`)
    }
  }
  assert.ok(english >= 492, `英語のキーセンテンス ${english}`)
  for (const [id, indexes] of Object.entries(GENDAI_KEY_SENTENCES)) {
    const passage = GENDAI_PASSAGES.find((item) => item.id === id)
    assert.equal(passage.kind, 'criticism', id)
    const marks = gendaiDiscourseMarks(passage)
    for (const index of indexes) {
      assert.equal(marks[index].key, true, `${id} ${index + 1}`)
      assert.ok(marks[index].wavy && marks[index].wavy.end > marks[index].wavy.start, `${id} ${index + 1}：波線がない`)
    }
    assert.equal(marks.filter((item) => item.key).length, indexes.length)
  }
  // 小説・随筆・実用の文章には付けない
  for (const passage of GENDAI_PASSAGES.filter((item) => item.kind !== 'criticism')) {
    assert.equal(gendaiDiscourseMarks(passage).filter((item) => item.key).length, 0, passage.id)
  }
})

test('screen-parts: ④は英文の行だけの薄い赤の帯・現代文は文に薄い赤の背景、「赤」で色だけを消す（場所は残す）', () => {
  const nested = read('src/components/NestedRoleSentence.jsx')
  assert.match(nested, /keySentence && 'dm-key isolate'/)
  assert.match(nested, /data-dm-key=/)
  // ④の赤は文の箱でなく、英文の字の行（.dm-text の中身）ごとの帯（requests/2026-12-13-key-sentence-english-only.json）
  assert.match(nested, /function drawKeyBands\(box\)/)
  assert.match(nested, /querySelectorAll\('\.dm-text'\)/)
  assert.match(nested, /-z-10" aria-hidden="true" data-dm-key-overlay=""/)
  const steps = read('src/components/ReadingSteps.jsx')
  // ボタンの名前は「中心文」（requests/2026-12-16-reading-terms-prototype.json）。英語の長文は 2026-12-18 に「トピックセンテンス」
  // （requests/2026-12-18-reading-key-points-guides.json）。現代文は中心文のまま。
  assert.match(steps, /id: 'key', label: 'トピックセンテンス', hideClass: 'dm-hide-key'/)
  const gendai = read('src/screens/GendaiLesson.jsx')
  assert.match(gendai, /\['key', '中心文'\]/)
  assert.match(gendai, /discourse\[index\]\.key && 'gd-key'/)
  assert.match(gendai, /!shownMarks\.key && 'gd-hide-key'/)
  const css = read('src/index.css')
  assert.match(css, /\.dm-key-band \{\s*position: absolute;\s*background-color: #fee2e2;/)
  assert.match(css, /\.dm-hide-key \.dm-key-band \{\s*visibility: hidden;/)
  assert.doesNotMatch(css, /\.dm-key \{/)
  assert.match(css, /\.gd-key \{\s*background-color: #fee2e2;/)
  assert.match(css, /\.gd-hide-key \.gd-key \{\s*background-color: transparent;/)
  for (const block of [css.slice(css.indexOf('.dm-key-band {'), css.indexOf('.dm-hide-key')), css.slice(css.indexOf('.gd-key {'), css.indexOf('.gd-hide-key'))]) {
    assert.doesNotMatch(block, /padding|margin/)
  }
})

test('rules: 仕様書・スキルにキーセンテンスの決まりがある', () => {
  assert.match(read('docs/reading-passage-spec.md'), /キーセンテンス/)
  assert.match(read('.claude/skills/reading-passage/SKILL.md'), /key-sentences/)
})
