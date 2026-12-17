import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { READING_RULES } from '../src/data/reading-rules.js'
import { GENDAI_RULES } from '../src/data/gendai/index.js'

// 長文読解のルールの欄（signal）の名前（requests/2026-12-05-reading-rule-keypoint.json で合図→キーポイント、
// requests/2026-12-05-reading-rule-landmark.json でキーポイント→目印）。
// 目印は本文・設問の中で見つけるもの。学習者が自分で付けるしるしは「線を引く」「丸で囲む」と書き、目印と言葉を分ける。

const root = new URL('..', import.meta.url).pathname
const sourceFiles = (dir) => readdirSync(join(root, dir), { recursive: true })
  .filter((name) => /\.(?:jsx?|mjs)$/.test(name))
  .map((name) => join(dir, name))
const readingFiles = () => [...sourceFiles('src/components'), ...sourceFiles('src/screens')]
  .filter((file) => /\/(?:Reading|BasicReading)[^/]*\.jsx$/.test(file))

test('目印の欄を出す部品は、ふつうのカードとたたんだカードの見出しを目印にする', () => {
  const files = [...sourceFiles('src/components'), ...sourceFiles('src/screens')]
  const showing = files.filter((file) => /rule\.signal\b/.test(readFileSync(join(root, file), 'utf8')))
  assert.deepEqual(showing, ['src/components/ReadingRuleCard.jsx'])
  const card = readFileSync(join(root, showing[0]), 'utf8')
  assert.match(card, />目印：<\/span>\{rule\.signal\}/)
  assert.match(card, />目印<\/p>\s*<p[^>]*>\{rule\.signal\}/)
  // 一文の構文解説の窓（「文中の目印から選んだ」ルール）は 2026-12-07 になくした（requests/2026-12-07-reading-layered-views.json）。
  // ③の段の文ごとの「キーポイント」は、ルールの欄（目印）とは別の、その文での読み方の要点（LayeredReadingText.jsx）。
})

test('長文読解の画面・部品は、欄を合図・キーポイントと呼ばず、目印と呼ぶ', () => {
  const files = readingFiles()
  assert.ok(files.length >= 10, `長文読解の画面・部品 ${files.length} 本`)
  for (const file of files) {
    const text = readFileSync(join(root, file), 'utf8')
    // 読解の要点のページ（2026-12-18、requests/2026-12-18-reading-key-points.json）は、③の段の文ごとの「キーポイント」
    // （LayeredReadingText.jsx。ルールの欄の目印とは別のもの）を長文ごとに並べるので、その見出しにだけキーポイントと書く。
    // ルールの欄（rule.signal）は出さない。
    if (file === 'src/screens/ReadingKeyPoints.jsx') {
      assert.doesNotMatch(text, /合図|rule\.signal/, file)
      continue
    }
    assert.doesNotMatch(text, /合図|キーポイント/, file)
  }
  const expected = {
    'src/screens/ReadingRules.jsx': ['目印から根拠まで読み解く', 'thatなどの目印を見つけたら', 'その目印に合うルールで読み解く'],
    'src/screens/ReadingList.jsx': ['目印を見つけ、三つの手順で読み解き'],
    'src/screens/BasicReading.jsx': ['全ルールの目印・手順・図'],
  }
  for (const [file, phrases] of Object.entries(expected)) {
    const text = readFileSync(join(root, file), 'utf8')
    for (const phrase of phrases) assert.ok(text.includes(phrase), `${file}：${phrase}`)
  }
})

// 目印は目に見えるもの（語・記号・位置・文法の形）。内容のまとめや、読み手の感じ方を書かない。
const NOT_VISIBLE = /内容|賛成と反対|食い違う|言い方|まとめ|結論|調査結果|定義|感じ|思え|気がする|気になる|分からない|わからない|見える|ひっくり返る/u

test('全30ルールの目印は、本文・設問の中で目に見える語・記号・位置・形を並べる', () => {
  assert.equal(READING_RULES.length, 30)
  for (const rule of READING_RULES) {
    assert.equal(typeof rule.signal, 'string', rule.id)
    for (const item of rule.signal.split('、')) assert.ok(item.trim().length > 0, `${rule.id}：空の項目`)
    assert.doesNotMatch(rule.signal, NOT_VISIBLE, rule.id)
    assert.doesNotMatch(rule.signal, /。$/u, `${rule.id}：文で終えず並べる`)
  }
})

// 学習者が付けるしるしは、文や文の一部には「線を引く」、語には「丸で囲む」。「印を付ける」と書かない（「a・theなどを目印にして」のように本文で見つけるものを目印と呼ぶのはよい）。
const ruleTexts = (rule) => [rule.title, rule.short, ...rule.steps, rule.caution, rule.example?.ja, rule.example?.text, rule.example?.reading]
  .filter((text) => typeof text === 'string')

test('英語の長文読解と現代文の全ルールは、自分で付けるしるしを線を引く・丸で囲むと書く', () => {
  assert.equal(GENDAI_RULES.length, 35) // 2026-12-05、入試の形のルール7つを足した（requests/2026-12-05-gendai-exam-courses.json）
  for (const rule of [...READING_RULES, ...GENDAI_RULES]) {
    for (const text of ruleTexts(rule)) assert.doesNotMatch(text, /印を付け|印をつけ|線を引いて目印/u, `${rule.id}：${text}`)
  }
  const steps = (rules) => rules.flatMap((rule) => rule.steps)
  assert.ok(steps(READING_RULES).includes('設問の根拠になりそうな文に線を引く'))
  assert.ok(steps(READING_RULES).includes('否定語を丸で囲む'))
  assert.ok(steps(GENDAI_RULES).includes('接続語を丸で囲む'))
  assert.ok(steps(GENDAI_RULES).includes('設問の条件に線を引く'))
})

test('ルールを当てはめる解説（基礎長文・段落の読み方）も、印を付けると書かない', () => {
  const files = [...sourceFiles('src/data/basic-reading').filter((file) => /level-[^/]+\.js$/.test(file) && !file.includes('structures')), 'src/data/reading-paragraph-guides.js']
  for (const file of files) {
    const text = readFileSync(join(root, file), 'utf8')
    for (const line of text.split('\n')) {
      // mark の訳（研究者は印を付けました など）は英文の意味なので対象外。解説の how と、読み方の手引きの文だけを見る。
      if (/how:|^\s*'/.test(line) && /(?:語|動詞|持ち物)に印を付け/u.test(line)) assert.fail(`${file}：${line.trim().slice(0, 80)}`)
    }
  }
})
