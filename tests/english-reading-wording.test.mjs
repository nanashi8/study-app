// 英語の長文のルール・図・画面の欄の名前・説明の文を、現代文と同じ教える言葉の決まりにそろえた
// （2026-12-23、requests/2026-12-23-english-reading-wording.json。現代文は tests/gendai-culture-rule.test.mjs）。
//   捉える（つかむ・とらえる）／繰り返す／言い換え／タイトル（題名）／伝えたいこと（言いたいこと）／筆者（書き手）／たずね方（問い方）／
//   接続語（つなぎの語）／書きこむ図形はマーク（記号・印）。
// 変えないもの：本文・和訳・設問・選択肢・内容の要約と「 」の引用。句読点の意味の「記号」、本文の手がかりの語の意味の「目印」、
//   本文の中身の「印」（体に印を付けた、など）。物語の「作者」。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { READING_RULES } from '../src/data/reading-rules.js'
import { READING_RULE_FIGURES } from '../src/data/reading-rule-figures.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const BANNED = [
  [/(?<!いく|何|なん|いつ)つか[みむ]|つかん[でだ]|つかめば|つかもう|とらえ/, '捉える'],
  [/言いたいこと/, '伝えたいこと'], [/書き手/, '筆者'], [/題名/, 'タイトル'], [/くり返/, '繰り返す'],
  [/言いかえ|言い替え/, '言い換え'], [/問い方/, 'たずね方'], [/つなぎの語|つなぐ言葉/, '接続語'],
  [/(理由|結果|逆向き|付け足し|トピックセンテンス)の印/, 'マーク'],
]
const outsideQuotes = (text) => text.replace(/「[^」]*」|『[^』]*』/g, '')
const check = (where, text) => { for (const [re, use] of BANNED) assert.doesNotMatch(outsideQuotes(text), re, `${where}：「${use}」にそろえる`) }

test('英語の長文のルール30件と図30件の文は、言葉の決まりにそろっている', () => {
  assert.equal(READING_RULES.length, 30)
  for (const rule of READING_RULES) check(rule.id, [rule.title, rule.short, rule.signal, ...rule.steps, rule.caution].join('\n'))
  const figures = Object.entries(READING_RULE_FIGURES)
  assert.equal(figures.length, 30)
  for (const [id, figure] of figures) check(`図 ${id}`, JSON.stringify(figure))
})

// 説明の文だけでできているファイル（和訳・本文をふくまない）は、注釈の行を除いて全行を確かめる。
const EXPLANATION_FILES = [
  'src/data/reading-rule-figures.js', 'src/data/mark-guide.js', 'src/data/reading-strategy-tools.js', 'src/data/reading-instructor-guide.js',
  'src/data/reading-instructor-notes.js', 'src/data/reading-paragraph-guides.js', 'src/data/reading-paragraph-applications.js',
  'src/data/reading-keypoints.js', 'src/data/basic-reading/approaches.js',
]
test('英語の長文の説明の文（講師の解説・段落の読み方・読解の要点・基礎長文の読み方）も、同じ言葉の決まり', () => {
  for (const file of EXPLANATION_FILES) {
    const lines = read(file).split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    lines.forEach((line, index) => check(`${file} ${index + 1}行目あたり`, line))
  }
  // 設問の解説（explain・how）と、基礎長文の解き方（how）。和訳・設問・選択肢の行は見ない。
  const questionFiles = [
    ...readdirSync(new URL('../src/data', import.meta.url)).filter((name) => /^reading-.*questions.*\.js$/.test(name)).map((name) => `src/data/${name}`),
    ...readdirSync(new URL('../src/data/basic-reading', import.meta.url)).filter((name) => /^level/.test(name)).map((name) => `src/data/basic-reading/${name}`),
  ]
  assert.ok(questionFiles.length >= 15)
  for (const file of questionFiles) {
    for (const line of read(file).split('\n')) if (/^\s*(explain|how): '/.test(line)) check(file, line)
  }
})

test('④文型の欄の名前と「マークの見方」は、書きこむ図形をマークと呼ぶ', () => {
  assert.match(read('src/components/ReadingSteps.jsx'), /label: 'マーク'/)
  assert.doesNotMatch(read('src/components/ReadingSteps.jsx'), /label: '記号'/)
  const guide = read('src/components/SvocMarkGuide.jsx').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)).join('\n')
  assert.match(guide, /マークの見方と読み方/)
  assert.doesNotMatch(guide, /'[^']*記号[^']*'/)
})
