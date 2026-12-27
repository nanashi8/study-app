// 読解の要点を、読み始める前の読み方の道具の場所にし、本文の中身に触れる解説は④文型・読後・答えたあとへ移す
// （requests/2026-12-18-reading-key-points-no-spoiler.json）。
// 2026-12-18 利用者「読解の要点は、これからその長文を読み始めるための読解方法の図形等のツールや読み方や展開の流れの掴み方等を
//   載せる場所にしてください。これから読む生徒に、話の内容をバラさないようにしなさい。トピックセンテンスはこれと読めてとか、
//   次の段落では言い換えられてとか、流れはこう読めるとかは④文型に分かりやすく解説しなさい。」
// 確認への回答：道具だけ残す／④文型と読後（⑤）・答えたあと（⑥）に分ける／④ではいつも出す／①準備も同じに直す。
// 中身は英語の長文99本の全部をデータで確かめ、画面で代表を開くのは tests/reading-key-points-screen.test.mjs・
// tests/prep-mark-guide-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { READING_KEY_POINT_ITEMS, readingKeyPointSentences } from '../src/lib/readingKeyPoints.js'
import { READING_INSTRUCTOR_NOTES } from '../src/data/reading-instructor-notes.js'
import { READING_PARAGRAPH_GUIDES } from '../src/data/reading-paragraph-guides.js'
import { READING_GISTS } from '../src/data/reading-gists.js'
import { svocReadingGuideFor, topicSentenceClue } from '../src/lib/svocReadingGuide.js'
import { ROLE_SET_BY_GENRE } from '../src/data/reading-instructor-guide.js'
import { readingApproachForPassage } from '../src/data/reading-rules.js'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { basicReadingApproach } from '../src/data/basic-reading/approaches.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const ESSAY = new Set(['論説文', '説明文', '随筆'])

test('要点のページは読む前の道具だけ：読む前に決めること・読み方の型・パラグラフリーディング・読解ルール・記号の見方', () => {
  const screen = read('src/screens/ReadingKeyPoints.jsx')
  for (const marker of ['data-reading-before-lead', '<ReadingTypeGuide genre={item.genre} />', '<ParagraphReading genre={item.genre} />', 'data-reading-key-point-rules=', '<SvocMarkGuide', 'data-reading-key-point-read']) {
    assert.ok(screen.includes(marker), marker)
  }
  // 主張・結末・段落の要旨・キーポイントの文・講師の解説の止まる文・設問・文の役割の文・テーマの読み方は出さない。
  assert.doesNotMatch(screen, /READING_GISTS|data-reading-gist|key-point-flow|key-point-list|keypoints|InstructorCommentary|SentenceRoles|readingKeyPointSentences|approach|note\.points|note\.exam|note\.roles/)
  // ルールのカードの「本文で使うと」（ある長文の実際の文）も出さない。
  assert.match(screen, /<ReadingRuleCard rule=\{rule\} compact withApplication=\{false\} \/>/)
  // 記号の見方の部品は、本文の実例とこの長文のトピックセンテンスの一覧を出さない（①準備と要点のページで共通）。
  const guide = read('src/components/SvocMarkGuide.jsx')
  assert.doesNotMatch(guide, /data-mark-guide-example|data-mark-guide-paragraph=|kind\.example\.|item\.sentence|MarkedExample/)
  const parts = read('src/components/ReadingInstructorSections.jsx')
  assert.doesNotMatch(parts, /sentences\[|QuotedSentence|note\.points|note\.roles/)
})

test('読む前に決めることは99本すべて、話の中身（本文の文・文番号・主張・結末）に触れない', () => {
  assert.equal(READING_KEY_POINT_ITEMS.length, 99 + 4)
  for (const item of READING_KEY_POINT_ITEMS) {
    const lead = READING_INSTRUCTOR_NOTES[item.id].lead
    assert.ok(lead.length >= 60 && lead.length <= 240, `${item.id}：${lead.length}字`)
    assert.doesNotMatch(lead, /第\d+文|\d+文目|第\d+段落/, `${item.id}：文番号・段落番号`)
    // 本文の文をそのまま引かない（2文字以上の英単語が4つ以上つづく英文がない。not A but B のような型の名前はよい）。
    assert.doesNotMatch(lead, /\b[A-Za-z]{2,} [A-Za-z]{2,} [A-Za-z]{2,} [A-Za-z]{2,}\b/, `${item.id}：英文の引用`)
    const sentences = readingKeyPointSentences(item.id)
    for (const sentence of sentences) {
      const words = sentence.en.split(/\s+/)
      if (words.length >= 4) assert.ok(!lead.includes(words.slice(0, 4).join(' ')), `${item.id}：本文の引用`)
    }
    // 主張・結末の文をそのまま書かない（主張の台帳の文の頭16字が出ない）。
    const gist = READING_GISTS[item.id].text
    assert.ok(!lead.includes(gist.slice(0, 16)), `${item.id}：主張・結末`)
  }
})

test('④文型の段落ごとの解説：全段落に役割・要旨・流れ、論説・説明文はトピックセンテンスとそう読める手がかり（ない段落は理由）', () => {
  let paragraphs = 0
  let keys = 0
  for (const item of READING_KEY_POINT_ITEMS) {
    const guide = svocReadingGuideFor(item.id)
    assert.ok(guide, item.id)
    assert.equal(guide.paragraphs.length, READING_PARAGRAPH_GUIDES[item.id].length, `${item.id}：段落の数`)
    const sentences = readingKeyPointSentences(item.id)
    for (const paragraph of guide.paragraphs) {
      assert.ok(paragraph.role && paragraph.summary && paragraph.connection, `${item.id} 第${paragraph.number}段落：役割・要旨・流れ`)
      if (paragraph.keyIndex != null) {
        assert.ok(paragraph.keyIndex >= 0 && paragraph.keyIndex < sentences.length, `${item.id} 第${paragraph.number}段落`)
        assert.match(paragraph.clue, /。$/, `${item.id} 第${paragraph.number}段落：手がかり`)
        keys += 1
      } else if (!guide.whole) {
        assert.ok(paragraph.skip, `${item.id} 第${paragraph.number}段落：トピックセンテンスがない理由`)
      }
      paragraphs += 1
    }
    if (!ESSAY.has(item.genre)) assert.equal(guide.paragraphs.filter((p) => p.keyIndex != null).length, 0, `${item.id}：物語・案内に赤はない`)
  }
  assert.ok(paragraphs >= 700, `段落 ${paragraphs}`)
  assert.ok(keys >= 400, `トピックセンテンス ${keys}`)
  // 手がかりの決め方：逆接・まとめの目印・あとに例・最初・最後・途中・1文だけの段落。
  assert.match(topicSentenceClue([{ index: 0, kinds: [] }, { index: 1, kinds: ['example'] }], 0), /具体例/)
  assert.match(topicSentenceClue([{ index: 0, kinds: [] }, { index: 1, kinds: ['contrast'] }], 1), /but・however/)
  assert.match(topicSentenceClue([{ index: 0, kinds: [] }, { index: 1, kinds: [] }], 0), /最初の文/)
  assert.match(topicSentenceClue([{ index: 0, kinds: [] }, { index: 1, kinds: [] }], 1), /最後の文/)
  assert.match(topicSentenceClue([{ index: 4, kinds: [] }], 4), /1文だけ/)
})

test('④文型の文ごとの講師の一言：止まる文297文と文の役割の文のすべてに出す', () => {
  let points = 0
  let roles = 0
  for (const item of READING_KEY_POINT_ITEMS) {
    const guide = svocReadingGuideFor(item.id)
    const note = READING_INSTRUCTOR_NOTES[item.id]
    for (const [number, text] of note.points) {
      assert.equal(guide.sentenceNotes[number - 1]?.point, text, `${item.id} 第${number}文`)
      points += 1
    }
    for (const [number, role] of note.roles) {
      assert.ok(guide.sentenceNotes[number - 1]?.roles.includes(role), `${item.id} 第${number}文 ${role}`)
      roles += 1
    }
  }
  assert.equal(points, 297 + 12)
  assert.ok(roles >= 300, `役割 ${roles}`)
})

test('言い換え：論説文・説明文・随筆の68本すべてで人が読んで決め（ない長文は空と記録）、④文型の言い換えた文に出す', () => {
  const essays = READING_KEY_POINT_ITEMS.filter((item) => ESSAY.has(item.genre))
  assert.equal(essays.length, 68 + 2)
  let pairs = 0
  for (const item of READING_KEY_POINT_ITEMS) {
    const note = READING_INSTRUCTOR_NOTES[item.id]
    if (!ESSAY.has(item.genre)) {
      assert.equal(note.restates, undefined, `${item.id}：物語・案内に言い換えの記録は置かない`)
      continue
    }
    assert.ok(Array.isArray(note.restates), `${item.id}：言い換えを決めた記録`)
    const sentences = readingKeyPointSentences(item.id)
    const guide = svocReadingGuideFor(item.id)
    for (const [to, from, text] of note.restates) {
      assert.ok(to !== from && to >= 1 && from >= 1 && to <= sentences.length && from <= sentences.length, `${item.id} ${to}←${from}`)
      assert.ok(text.includes(`第${from}文`) && text.includes(`第${to}文`) && /言い換え/.test(text), `${item.id}：説明に両方の文番号`)
      assert.ok(guide.sentenceNotes[to - 1].restates.some((entry) => entry.from === from), `${item.id}：④に出す`)
      pairs += 1
    }
  }
  assert.ok(pairs >= 50, `言い換え ${pairs}組`)
})

test('④文型・⑤和訳の最後・⑥問題で答えたあとに、4つの読む画面すべてで出す（②③⑤の段落解説の切り替えは④では出さない）', () => {
  const screens = {
    'src/screens/Reader.jsx': 'passage.id',
    'src/components/ExtendedReader.jsx': 'passage.id',
    'src/screens/BasicReadingLesson.jsx': 'passage.id',
    'src/screens/LiteratureReader.jsx': 'work.id',
  }
  for (const [path, id] of Object.entries(screens)) {
    const source = read(path)
    assert.match(source, /svocNoteFor=\{\(index\) => <SvocSentenceNote note=\{svocGuide\?\.sentenceNotes\[index\]\} \/>\}/, path)
    assert.match(source, /svocAfterParagraph=\{\(paragraphIndex\) => <SvocParagraphGuide paragraph=\{svocGuide\?\.paragraphs\[/, path)
    assert.match(source, /afterParagraph=\{\(paragraphIndex\) => view !== 'svoc' && showParagraphGuide/, path)
    assert.ok(source.includes(`<GistAfterReading id={${id}} />`), `${path}：⑤の最後に主張・結末`)
    assert.match(source, /view === 'japanese'(?: && finalSection)? && <GistAfterReading/, `${path}：⑤だけ`)
  }
  const layered = read('src/components/LayeredReadingText.jsx')
  assert.match(layered, /\{svocNoteFor\?\.\(item\.index\)\}/)
  assert.match(layered, /\{currentView === 'svoc' && svocAfterParagraph\?\.\(paragraphIndex\)\}/)
  // ⑥：答えたあと（答え合わせ）だけ。
  assert.match(read('src/components/ReadingComprehensionCheck.jsx'), /読了として記録しました<\/div>\n {10}<\/div>\n {10}<ExamAfterAnswer id=\{passageId\} \/>/)
  assert.match(read('src/screens/BasicReadingLesson.jsx'), /\{answeredAll && <ExamAfterAnswer id=\{passage\.id\} \/>\}/)
  assert.match(read('src/screens/LiteratureReader.jsx'), /\{allQuestionsAnswered && readingQuestions\.length > 0 && <ExamAfterAnswer id=\{work\.id\} \/>\}/)
  // 主張・結末と設問の解き方は99本すべてにある。
  for (const item of READING_KEY_POINT_ITEMS) {
    assert.ok(READING_GISTS[item.id], item.id)
    assert.ok(READING_INSTRUCTOR_NOTES[item.id].exam, item.id)
  }
})

test('①準備：記号の実例とトピックセンテンスの一覧を出さず、テーマの読み方は筋・結末・答えをばらさない', () => {
  for (const path of ['src/screens/ReadingPrep.jsx', 'src/screens/BasicReadingPrep.jsx', 'src/screens/LiteratureReader.jsx']) {
    assert.match(read(path), /<ReadingRuleCard (?:key=\{rule\.id\} )?rule=\{rule\} compact withApplication=\{false\} \/>/, path)
  }
  // 筋・結末・答えが分かる言い方（人が全件読んで直した8か所の型）を、テーマの読み方88本に置かない。
  const SPOILERS = /あとで変わっていきます|思いがけないよい出来事|だれかとの出会いで人生が大きく変わります|気持ちを手紙で伝えます|気が進まなかった主人公が|すべてを置き換えるわけではない|衝突が次の衝突を生む|申告しやすさ|申告できるかどうか/
  const approaches = [
    ...ALL_PASSAGES.map((passage) => [passage.id, readingApproachForPassage(passage)]),
    ...BASIC_READING_PASSAGES.map((passage) => [passage.id, basicReadingApproach(passage)]),
  ]
  assert.equal(approaches.length, 92 + 4)
  for (const [id, approach] of approaches) {
    const text = [approach.title, approach.summary, ...approach.steps].join('\n')
    assert.doesNotMatch(text, SPOILERS, id)
    assert.ok(!text.includes(READING_GISTS[id].text.slice(0, 16)), `${id}：主張・結末`)
  }
  assert.ok(ROLE_SET_BY_GENRE)
})
