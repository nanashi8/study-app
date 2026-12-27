// 長文の④文型のつなぎの語の目印（requests/2026-12-10-discourse-marker-prototype.json）。
// 2026-12-10〜11 利用者の依頼で試作し、12-11「本採用しなさい。」でアプリへ組み込んだ。
//   順接 ▷・逆接 ▷◁・理由 ◁・要約説明 ⬜︎・並列追加 ◯ の図形を語の上に1色で重ねて描き、例は ⬜︎ と内容の （ ）、
//   for example・for instance・e.g. の文は文頭から文末まで大きい括弧、指示語と並べる語（this・it・one・first・another など）は二重下線。
// 中身はデータで全件（④の画面を使う98本・2,753文）、画面は代表の長文で tests/discourse-markers-screen.test.mjs が確かめる。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_PASSAGES } from '../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../src/data/basic-reading/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../src/data/literature-structures/index.js'
import { literatureSentences } from '../src/data/literature-sentences.js'
import { getLiteratureWork } from '../src/data/public-domain-literature.js'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { analyzeReadingSentence } from '../src/lib/reading-grammar.js'
import { analyzeBasicReadingSentence } from '../src/lib/basicReadingSentence.js'
import { analyzeLiteratureSentence } from '../src/lib/literature-sentence-analysis.js'
import { nestedRolePieces } from '../src/lib/nested-role-layout.js'
import { DISCOURSE_MARK_KINDS, SENTENCE_EXAMPLES, discourseMarks, discourseMarksForWords } from '../src/lib/discourse-markers.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

function englishSentences() {
  const all = []
  for (const passage of ALL_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({ id: passage.id, index, en: sentence.en, analysis: analyzeReadingSentence(sentence) }))
  }
  for (const passage of BASIC_READING_PASSAGES) {
    passage.sentences.forEach((sentence, index) => all.push({ id: passage.id, index, en: sentence.en, analysis: analyzeBasicReadingSentence(passage, index) }))
  }
  for (const id of Object.keys(LITERATURE_SENTENCE_STRUCTURES)) {
    literatureSentences(getLiteratureWork(id)).forEach((sentence, index) => all.push({ id, index, en: sentence.en, analysis: analyzeLiteratureSentence(sentence) }))
  }
  return all
}
const SENTENCES = englishSentences()
const norm = (text) => text.toLowerCase().replace(/[^a-z.]/g, '').replace(/\.$/, '')

test('app-lib: 98本・2,753文で、判定の語が④の入れ子の表示の語へ文字の位置で1語ずつ移り、図形と二重下線が1つも欠けない', () => {
  // 2026-12-15、名作に『ヘンリー・ライクロフトの私記』（83文）を足して 99本・2,836文（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-27、級別の長文を4本・109文足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(new Set(SENTENCES.map((item) => item.id)).size, 98 + 1 + 4)
  assert.equal(SENTENCES.length, 2753 + 83 + 109)
  const problems = []
  const counts = Object.fromEntries(DISCOURSE_MARK_KINDS.map((kind) => [kind, 0]))
  let refs = 0
  for (const { id, index, en, analysis } of SENTENCES) {
    const where = `${id}#${index + 1}`
    const structure = analysis.structure
    const layout = nestedRolePieces(structure, readingLiteralUnits(id, index, en), en)
    if (!layout) {
      problems.push(`${where}：入れ子の表示に組めない`)
      continue
    }
    const words = layout.pieces.filter((piece) => piece.type === 'word').map((piece) => piece.text)
    const shown = discourseMarksForWords(structure.markup, words)
    const source = discourseMarks(structure.markup)
    if (!source.balanced) problems.push(`${where}：台帳の括弧が閉じない`)
    if (!shown) {
      problems.push(`${where}：判定の語と画面の語の文字がそろわない`)
      continue
    }
    const groups = new Set(source.words.filter((word) => word.kind).map((word) => word.group))
    const firsts = shown.filter((word) => word.groupFirst)
    if (firsts.length !== groups.size || shown.filter((word) => word.groupLast).length !== groups.size) {
      problems.push(`${where}：図形のまとまりが画面の語へ移らない`)
    }
    if (shown.filter((word) => word.ref).length !== source.words.filter((word) => word.ref).length) problems.push(`${where}：二重下線が欠ける`)
    for (const word of firsts) counts[word.kind] += 1
    refs += shown.filter((word) => word.ref).length
  }
  assert.deepEqual(problems, [])
  // 2026-12-11 時点の数（構造台帳を書き直すと動く。動いたら中身を読んで直す）
  // 2026-12-11、例示の表現（such as・for example など）は図形を付けず括弧だけ。逆接は主張や話の流れが変わる表現だけにして、
  // instead 24・while 44・whereas 3・譲歩の条件（even if・even when・whether・no matter）7・however＋形容詞 5 の83か所を外した
  //（requests/2026-12-11-example-paren-contrast-flow.json）。
  // 2026-12-15、ライクロフトの私記（83文）で 順接 +1（thus）・逆接 +9（but 6・yet 3）・理由 +3（for・because 2）・並列追加 +37。
  // 同じ日、数の one・from one … to another・一般の人の one を並べる語から外した（requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-17、講師の目の監査で as well as she could（できる限り）・just as well（同じくらい）・shrink any further（これ以上）の並列追加 -3
  // （requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
  assert.deepEqual(counts, { forward: 218 + 1 + 5, contrast: 279 + 9 + 8, reason: 145 + 3 + 2, summary: 2 + 1, add: 1481 + 37 - 3 + 38,
    // 2026-12-26、文の中に入った問いの語（whether・who など）の◇（requests/2026-12-26-question-diamond-mark.json）
    question: 34 })
  // 2026-12-15、ライクロフトの私記で +47、数の one などを外したほかの6本で -6。
  // 2026-12-17、講師の目の監査で、人が「何も指さない」と決めた指示語（関係詞の that・天気の it・this year の this・those who など）-87 と、
  // at first・in the first place・for the first time の first -13（requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
  assert.equal(refs, 1853 + 47 - 6 - 87 - 13 + 30)
})

test('app-svoc-marks: for example・for instance・e.g. の17文は文ごとの大きい括弧、such as の11か所は such as から例の終わりまで （ ）', () => {
  let sentenceExamples = 0
  let suchAs = 0
  const problems = []
  for (const { id, index, analysis } of SENTENCES) {
    const { words, marks } = discourseMarks(analysis.structure.markup)
    for (const mark of marks.filter((item) => item.kind === 'example')) {
      const text = words.slice(mark.a, mark.b + 1).map((word) => norm(word.text)).join(' ')
      if (SENTENCE_EXAMPLES.includes(text)) {
        sentenceExamples += 1
        if (!mark.sentence || !words[0].sentenceOpen || !words.at(-1).sentenceClose) problems.push(`${id}#${index + 1}：「${text}」の文に大きい括弧がない`)
        // 2026-12-11「for exampleは例示の接続詞なので、⬜︎を付けないてください。例示の表現は（）で括るだけにしなさい」
        for (let i = mark.a; i <= mark.b; i++) if (words[i].kind) problems.push(`${id}#${index + 1}：「${text}」に図形が付いている`)
      } else if (text === 'such as') {
        suchAs += 1
        const opens = words.reduce((sum, word) => sum + word.parenOpen, 0)
        const closes = words.reduce((sum, word) => sum + word.parenClose, 0)
        if (!mark.example || opens < 1 || opens !== closes) problems.push(`${id}#${index + 1}：such as の内容に （ ） がない`)
        // 2026-12-11「such asは例示で（）で括りなさい」：（ は such の前、） は例の終わり（requests/2026-12-11-discourse-marker-such-as-underline.json）
        if (mark.example && (mark.example.from !== mark.a || mark.example.to <= mark.b)) problems.push(`${id}#${index + 1}：such as から例の終わりまでが （ ） で括られていない`)
        if (!words[mark.a].parenOpen) problems.push(`${id}#${index + 1}：such の前に （ がない`)
        // 2026-12-11「such asは⬜︎で囲まなくて良い。（）で囲んでいるので」（requests/2026-12-11-such-as-no-box.json）
        for (let i = mark.a; i <= mark.b; i++) if (words[i].kind) problems.push(`${id}#${index + 1}：such as に図形が付いている`)
      } else {
        problems.push(`${id}#${index + 1}：知らない例のつなぎの語「${text}」`)
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.equal(sentenceExamples, 17)
  assert.equal(suchAs, 11 + 1) // 2026-12-15、ライクロフトの私記の days such as this
})

// 2026-12-11「逆説の図形は、主張や話の流れが変わる表現にのみ付けなさい」（requests/2026-12-11-example-paren-contrast-flow.json）
const TURNING = new Set(['but', 'yet', 'and yet', 'however', 'nevertheless', 'nonetheless', 'even so', 'on the contrary', 'on the other hand',
  'by contrast', 'in contrast', 'though', 'although', 'even though'])
test('app-svoc-marks: 逆接 ▷◁ は主張や話の流れが変わる表現だけ（instead・対比の while・whereas・譲歩の条件・however＋形容詞には付けない）', () => {
  const found = {}
  const problems = []
  for (const { id, index, analysis } of SENTENCES) {
    const { words, marks } = discourseMarks(analysis.structure.markup)
    for (const mark of marks.filter((item) => item.kind === 'contrast')) {
      const text = words.slice(mark.a, mark.b + 1).map((word) => norm(word.text)).join(' ')
      found[text] = (found[text] ?? 0) + 1
      if (!TURNING.has(text)) problems.push(`${id}#${index + 1}：「${text}」は話の流れが変わる表現ではない`)
      if (text === 'however' && !/[,;.!?][\u0022\u201d\u2019]?$/.test(words[mark.b].text)) problems.push(`${id}#${index + 1}：however＋形容詞（どんなに…でも）に逆接`)
    }
    words.forEach((word, k) => {
      if (/^instead/.test(norm(word.text)) && word.kind) problems.push(`${id}#${index + 1}：instead に図形`)
    })
  }
  assert.deepEqual(problems, [])
  // 2026-12-15、ライクロフトの私記の but 6・yet 3（requests/2026-12-15-ryecroft-literature.json）。
  assert.deepEqual(found, { but: 177 + 6 + 6, however: 40 + 1, yet: 21 + 3 + 1, though: 16, although: 11, 'and yet': 6, 'even though': 3,
    nevertheless: 1, 'by contrast': 1, 'on the other hand': 1, 'even so': 1, 'on the contrary': 1 })
  const sample = (markup) => discourseMarks(markup).words.filter((word) => word.kind === 'contrast').map((word) => norm(word.text))
  assert.deepEqual(sample('[S It] [V rained]. [M Instead], [S we] [V stayed] [M home].'), [])
  assert.deepEqual(sample('[S He] [V stayed] [M {前|instead of going}].'), [])
  assert.deepEqual(sample('[S It] [V rained]. [M However], [S we] [V went] [M out].'), ['however'])
})

test('app-svoc-marks: 二重下線は指示語と並べる語だけ（接続詞・関係詞の that、形式主語の it、no one・one another は引かない）', () => {
  const sample = (markup) => discourseMarks(markup).words.filter((word) => word.ref).map((word) => norm(word.text))
  assert.deepEqual(sample('[S I] [V know] [O {名詞節|[接 that] [S this] [V is] [C true]}].'), ['this'])
  assert.deepEqual(sample('[仮S It] [V is] [C hard] [真S {to|to say}].'), [])
  assert.deepEqual(sample('[S No one] [V helped] [O one another].'), [])
  assert.deepEqual(sample('[S One] [V stayed], [接 and] [S another] [V left].'), ['one', 'another'])
})

test('app-svoc-marks: ④の部品が目印を描き、図形の形・1色・出し入れの CSS がそろう', () => {
  const nested = read('src/components/NestedRoleSentence.jsx')
  assert.match(nested, /discourseMarksForWords\(structure\.markup, wordPieces\.map/)
  assert.match(nested, /drawDiscourseMarks\(box\)/)
  for (const shape of ["forward: [['polygon', { points: '0,0 100,50 0,100' }]]", "reason: [['polygon', { points: '100,0 0,50 100,100' }]]", "add: [['ellipse'", "question: [['polygon', { points: '50,0 100,50 50,100 0,50' }]]"]) {
    assert.ok(nested.includes(shape), shape)
  }
  assert.match(nested, /row\.size \* 1\.5/)
  const css = read('src/index.css')
  const block = css.slice(css.indexOf('.dm-word {'), css.indexOf('.dm-hide-paren .dm-paren'))
  // 目印は1色（墨色）。色分けしない
  assert.deepEqual([...new Set(block.match(/(?:stroke|color|text-decoration-color): [^;]+/g).map((rule) => rule.split(': ')[1]))], ['var(--color-ink)'])
  assert.match(block, /\.dm-first \{\s*margin-left: 4px;\s*padding-left: 0\.3em;/)
  assert.match(block, /\.dm-last \{\s*margin-right: 4px;\s*padding-right: 0\.3em;/)
  // 出し入れは見えなくするだけ（場所を残す）
  assert.match(css, /\.dm-hide-mark \[data-dm-overlay\] \{\s*visibility: hidden;/)
  assert.match(css, /\.dm-hide-ref \.dm-ref-line \{\s*visibility: hidden;/)
  assert.match(css, /\.dm-hide-paren \.dm-paren \{\s*visibility: hidden;/)
  assert.doesNotMatch(block, /display: none/)
})

test('app-dock-toggles: 画面下部の「段」の欄で、④のときだけ 記号・二重下線・（ ）・全て を出す', () => {
  const steps = read('src/components/ReadingSteps.jsx')
  // 現代文の4段（requests/2026-12-18-gendai-reading-structure.json）は discourseTools={false} で英語の目印を出さない。
  assert.match(steps, /step === 'svoc' && discourseTools\s*\? <><DiscourseMarkTools/)
  for (const label of ["label: 'マーク'", "label: '二重下線'", "label: '（ ）'", "label: '波線'", '全て']) assert.ok(steps.includes(label), label)
})
