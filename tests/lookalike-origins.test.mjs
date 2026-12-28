// 依頼 2026-09-26-lookalike-origins（つづりが似た語は語源がつながっているのか）の条件を守るテスト。
// 「humiliate と human に語源的なつながりはあるのか。生徒は似た語について疑問を持つので、その解説も」という依頼から。
//  1) humiliate と human … hum で始まる14語と exhume の、語根 humil（土・低い）とのつながり
//  2) 語根カードの似た語 … 語根カードの形に似た見出し語の全件の判定と説明（src/data/lookalike-root-cards.js）
//  3) つづり注意の組 … つづりが似ていて間違えやすい語の全組の語源のつながり（src/data/lookalike-confusables.js）
//  4) 単語の画面 … 辞書ページ・暗記カードの裏・テストの答えに出ること
//  5) 語源カードの画面 … 同じ語根の単語・カード・カードの暗記・カードのテストに出ること
//  6) 語の成り立ち … 既存の本文が名指しした語のつながりが、台帳と食いちがわないこと（見つけた誤りを直した）
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

import { ROOT_LOOKALIKES } from '../src/data/lookalike-origins.js'
import { lookalikeFormSectionsForWord } from '../src/lib/lookalikeForms.js'
import { ALL_WORDS, ETYMOLOGY_PACKS, etymologyStoryForWord, getWord } from '../src/data/vocab.js'
import { confusablesFor } from '../src/lib/wordRelations.js'
import {
  LOOKALIKE_ROOT_CARDS,
  cardFamilyIds,
  cardFormShownIn,
  isAffixCard,
  lookalikeOriginGroups,
  lookalikeRowsForCard,
  lookalikeSectionsForWord,
} from '../src/lib/lookalikeOrigins.js'
import { lookalikeOriginGaps, storyClaimConflicts } from '../scripts/checks/lookalike-origins.mjs'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const h = React.createElement
const count = (html, attribute) => html.split(attribute).length - 1
// 段（同じ語源の語・違う語源の語・はっきりしない語）ごとにはじめに並べる語の箱の数（src/components/LookalikeOrigins.jsx の WORD_LIMIT）。
const WORD_LIMIT = 5
// 単語の画面の語源解説の段：語根カードの似た語と形の似た語のまとまりを合わせ、同じまとまりの語は同じ語源の段に入れる。
const wordGroups = (word) => {
  const all = [...lookalikeSectionsForWord(word), ...lookalikeFormSectionsForWord(word)]
  return lookalikeOriginGroups(all.flatMap((section) => section.rows), { extraSame: all.flatMap((section) => section.siblings ?? []), exclude: [word.id] })
}

let vite
let parts
let relations
let bits

before(async () => {
  vite = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true },
  })
  parts = await vite.ssrLoadModule('/src/components/LookalikeOrigins.jsx')
  relations = await vite.ssrLoadModule('/src/components/WordRelations.jsx')
  bits = await vite.ssrLoadModule('/src/components/WordBits.jsx')
})

after(async () => {
  await vite?.close()
})

const humilSection = (id) => lookalikeSectionsForWord(getWord(id)).find((section) => section.card.rootId === 'humil')
const kindOfRowWith = (section, id) => section.rows.find((row) => row.words.some((word) => word.id === id))?.kind

test('humiliate と human：どちらの語の画面でも「遠い親戚」と出て、hum で始まるほかの語と exhume のつながりも出る', () => {
  // 母集団: hum で始まる見出し語14語と、ex- のあとに hum が続く exhume。
  const hum = ALL_WORDS.filter((word) => /^hum/.test(word.word)).map((word) => word.id).sort()
  assert.deepEqual(hum, [
    'hum', 'human', 'humane', 'humanitarian', 'humanity', 'humankind', 'humble', 'humbly', 'humid', 'humidity',
    'humiliate', 'humiliated', 'humiliation', 'humility', 'humor', 'humorous',
  ])
  const fromHumus = ['humble', 'humility', 'humiliate', 'humiliation', 'humiliated']
  const fromHumanus = ['human', 'humane', 'humanity', 'humanitarian', 'humankind']
  const fromUmere = ['humid', 'humidity', 'humor']
  // humiliate の画面: human の仲間は遠い親戚、humid の仲間と hum は別の語源、exhume は同じ語源。
  for (const id of fromHumus) {
    const section = humilSection(id)
    assert.equal(section?.role, 'family', id)
    assert.equal(kindOfRowWith(section, 'human'), 'distant', `${id} と human`)
    for (const other of fromHumanus) assert.equal(kindOfRowWith(section, other), 'distant', `${id} と ${other}`)
    for (const other of fromUmere) assert.equal(kindOfRowWith(section, other), 'unrelated', `${id} と ${other}`)
    assert.equal(kindOfRowWith(section, 'hum'), 'unrelated', `${id} と hum`)
    assert.equal(kindOfRowWith(section, 'exhume'), 'same', `${id} と exhume`)
  }
  // human の画面: humiliate（カードの語）とは遠い親戚、humid の仲間・hum とは別の語源。
  for (const id of fromHumanus) {
    const section = humilSection(id)
    assert.equal(section?.role, 'lookalike', id)
    assert.equal(section.rows[0].card, true)
    assert.equal(kindOfRowWith(section, 'humiliate'), 'distant', `${id} と humiliate`)
    for (const other of fromUmere) assert.equal(kindOfRowWith(section, other), 'unrelated', `${id} と ${other}`)
    assert.equal(kindOfRowWith(section, 'hum'), 'unrelated', `${id} と hum`)
  }
  for (const id of [...fromUmere, 'hum']) {
    assert.equal(kindOfRowWith(humilSection(id), 'humiliate'), 'unrelated', `${id} と humiliate`)
  }
  assert.equal(kindOfRowWith(humilSection('exhume'), 'humiliate'), 'same')
  // 説明: どちらも「土・大地」の古い語根にさかのぼることと、humid・hum の由来。
  const human = humilSection('humiliate').rows.find((row) => row.kind === 'distant')
  assert.match(human.note, /hūmānus/)
  assert.match(human.note, /humus「土・地面」/)
  assert.match(human.note, /遠い親戚/)
  const humid = humilSection('humiliate').rows.find((row) => row.words.some((word) => word.id === 'humid'))
  assert.match(humid.note, /ūmēre「湿っている」/)
  // 画面の部品にも出る（辞書ページ・暗記カードの裏・テストの答えの「語の成り立ち」の欄）。
  for (const id of ['humiliate', 'human']) {
    const html = renderToStaticMarkup(h(bits.EtymologyBlock, { word: getWord(id), onWord: () => {} }))
    // 遠い親戚は「同じ語源の語」の段に並べる。
    assert.ok(html.includes(`data-lookalike-word="${id}"`), id)
    assert.ok(html.includes('同じ語源の語'), id)
    const same = wordGroups(getWord(id)).find((group) => group.group === 'same')
    assert.ok(same.words.some((word) => word.id === (id === 'human' ? 'humiliate' : 'human')), id)
  }
})

test('語根カードの似た語：母集団（語根カード 277枚の形に似た全見出し語）の全件に判定と説明があり、古い行・書き方の誤りがない', () => {
  // 接頭辞・接尾辞のカード（語の一部の形を教えるカード）は母集団から外す。
  assert.equal(ETYMOLOGY_PACKS.length, 340)
  assert.equal(LOOKALIKE_ROOT_CARDS.length, 277)
  assert.equal(ETYMOLOGY_PACKS.filter(isAffixCard).length, 63)
  const gaps = lookalikeOriginGaps()
  // 母集団は全見出し語 8,929語（Monday・post office のような大文字・空白・記号を含む語も小文字にして比べる）。
  // 2026-12-18、英和辞書の抜けを見出し語にして、似た語を持つ語根カードが 162 → 168、つづり注意が 993 → 1,009 組（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で、似た語を持つ語根カードが 168 → 175、カードと語の組が 1,037 → 1,068、似た語の見出し語が 943 → 970。
  // 2026-12-28、同じ依頼の i〜l で、似た語を持つ語根カードが 175 → 176（integ）、カードと語の組が 1,068 → 1,078、似た語の見出し語が 970 → 980。
  // 2026-12-28、同じ依頼の m〜o で 176 → 178。
  // 2026-12-28、同じ依頼の p で 178 → 182。
  // 2026-12-28、同じ依頼の i〜z で 182 → 185。
  assert.equal(gaps.cards, 168 + 7 + 1 + 2 + 4 + 3, '似た語を持つ語根カード')
  // 2026-12-28、同じ依頼の m〜o で 1,078 → 1,089。
  // 2026-12-28、同じ依頼の p で 1,089 → 1,138。
  // 2026-12-28、同じ依頼の q〜r で 1,138 → 1,143。
  // 2026-12-28、同じ依頼の i〜z で 1,143 → 1,179。
  assert.equal(gaps.entries, 1037 + 31 + 10 + 11 + 49 + 5 + 36, 'カードと語の組')
  // 2026-12-28、同じ依頼の m〜o で 980 → 991。
  // 2026-12-28、同じ依頼の p で 991 → 1,027。
  // 2026-12-28、同じ依頼の q〜r で 1,027 → 1,032。
  // 2026-12-28、同じ依頼の i〜z で 1,032 → 1,066。
  assert.equal(gaps.words, 943 + 27 + 10 + 11 + 36 + 5 + 34, '似た語の見出し語')
  // 大文字の見出し語も拾う（Monday は mon「注意させる」の形に似ているが別の語源）。
  assert.equal(lookalikeSectionsForWord(getWord('monday')).find((section) => section.card.rootId === 'mon')?.rows[0].kind, 'unrelated')
  for (const key of ['missing', 'stale', 'duplicate', 'badKind', 'notes', 'links']) {
    assert.deepEqual(gaps[key].slice(0, 20), [], key)
  }
})

test('つづり注意の組：993組の全件に語源のつながりと説明があり、語根カードの台帳と食いちがわない', () => {
  const gaps = lookalikeOriginGaps()
  // 12-15 にカタカナで似て見える組を47組足した（requests/2026-12-15-katakana-lookalike-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h でつづり注意が35組増えた（1,009 → 1,044）。
  // 2026-12-28、同じ依頼の i〜l で、つづり注意が 1,044 → 1,062 組（つづりが似た17組と、intend と intensive）。
  // 2026-12-28、同じ依頼の m〜o で 1,062 → 1,077。
  // 2026-12-28、同じ依頼の p で 1,077 → 1,098。
  // 2026-12-28、同じ依頼の q〜r で 1,098 → 1,120。
  // 2026-12-28、同じ依頼の i〜z で 1,120 → 1,203。
  assert.equal(gaps.confusables, 1009 + 35 + 18 + 15 + 21 + 22 + 83)
  assert.deepEqual(gaps.confusableMissing.slice(0, 20), [], '書いていない組')
  assert.deepEqual(gaps.confusableStale.slice(0, 20), [], '母集団にない組')
  assert.deepEqual(gaps.conflicts.slice(0, 20), [], '語根カードの台帳と食いちがう組')
  // 画面が引く形でも、全組の両方の語から、つながりと説明が引ける。
  let rows = 0
  for (const word of ALL_WORDS) {
    for (const item of confusablesFor(word)) {
      rows += 1
      assert.ok(item.origin?.label && item.origin.note, `${word.id} と ${item.word.word}`)
    }
  }
  // 2026-12-18、英和辞書の抜けの見出し語でつづり注意を16組足した（見出し語どうしの組は両方に出る）（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h でつづり注意を35組足した。
  // 2026-12-28、同じ依頼の i〜l で、つづり注意の見出し語どうしの組が19組増え（つづりが似た17組・intend と intensive・lag と lager）、
  // 見出し語になった intensive の「辞書にない語」の行を1つ消した。
  // 2026-12-28、同じ依頼の s〜z で、つづり注意が83組増えて、欄の行が169増えた。
  assert.equal(rows, (915 + 47 + 16 + 35 + 19 + 15 + 22 + 22) * 2 + 31 - 1 + 169, 'つづり注意の欄の行数（見出し語どうしの組は両方の語に出る）')
  assert.equal(confusablesFor(getWord('cure')).find((item) => item.word.id === 'care').origin.kind, 'unrelated')
  assert.equal(confusablesFor(getWord('state')).find((item) => item.word.id === 'statue').origin.kind, 'same')
  assert.equal(confusablesFor(getWord('weak')).find((item) => item.word.id === 'week').origin.kind, 'distant')
})

test('単語の画面：辞書ページ・暗記カードの裏・テストの答えに「語源解説」が出て、つづり注意の全行に語源が出る', () => {
  let words = 0
  for (const word of ALL_WORDS) {
    const sections = lookalikeSectionsForWord(word)
    if (!sections.length) continue
    words += 1
    const html = renderToStaticMarkup(h(parts.LookalikeWordSection, { word, onWord: () => {} }))
    const groups = wordGroups(word)
    assert.equal(count(html, 'data-lookalike-group='), groups.length, `${word.id}: 段の数`)
    // テストの答え合わせでは見出しだけにしておき、押すと開く。
    const folded = renderToStaticMarkup(h(parts.LookalikeWordSection, { word, collapsible: true }))
    assert.ok(folded.includes('語源解説') && !folded.includes('data-lookalike-word-card='), `${word.id}: 畳んだ欄`)
  }
  // 似た語を持つカードの語（とその形）と、似た語（909語）。
  assert.ok(words > 2000, `似た語の欄を出す語 ${words}語`)
  // つづり注意の欄の全行に、語源の一行が出る。
  let confusableWords = 0
  for (const word of ALL_WORDS) {
    const items = confusablesFor(word)
    if (!items.length) continue
    confusableWords += 1
    const html = renderToStaticMarkup(h(relations.ConfusableSection, { word, items, onWord: () => {} }))
    assert.equal(count(html, 'data-word-origin-note='), items.length, `${word.id}: つづり注意の語源`)
  }
  assert.ok(confusableWords > 1000, `つづり注意の欄を出す語 ${confusableWords}語`)
  // 3画面は、語の成り立ちの欄（EtymologyBlock）とつづり注意の欄を通して出す。
  const wordBits = read('src/components/WordBits.jsx')
  assert.match(wordBits, /<LookalikeWordSection word=\{word\} onWord=\{onWord\} collapsible=\{lookalikeCollapsed\} \/>/)
  assert.match(read('src/components/WordRelations.jsx'), /<OriginNote origin=\{item\.origin\} rowId=\{item\.word\.id\} \/>/)
  // 属性の中に => があるので、EtymologyBlock の開きから閉じ（/>）までを見る。
  const blockOf = (file) => read(file).match(/<EtymologyBlock\b[\s\S]*?\/>/)?.[0] ?? ''
  // 辞書ページと暗記カードは同じカードの部品（WordStudyCard）。語へ移る方法は画面が部品へ渡す。
  assert.match(blockOf('src/components/WordStudyCard.jsx'), /onWord=\{openWord\}/)
  assert.match(read('src/screens/WordDetail.jsx'), /<WordStudyCard[\s\S]*?openWord=\{openWord\}/)
  assert.match(read('src/screens/VocabStudy.jsx'), /<WordStudyCard[\s\S]*?openWord=\{openRelatedWord\}/)
  assert.match(read('src/screens/VocabQuiz.jsx'), /<EtymologyBlock word=\{word\} lookalikeCollapsed \/>/)
  assert.match(read('src/components/WordStudyCard.jsx'), /<ConfusableSection /)
})

test('語源カードの画面：同じ語根の単語・カード・カードの暗記・カードのテストに、似た語と語根とのつながりが出る', () => {
  let cards = 0
  for (const card of LOOKALIKE_ROOT_CARDS) {
    const rows = lookalikeRowsForCard(card.rootId)
    if (!rows.length) continue
    cards += 1
    for (const row of rows) assert.ok(row.label && row.note && row.words.length, `${card.rootId}: ${row.kind}`)
    const html = renderToStaticMarkup(h(parts.LookalikeCardSection, { rootId: card.rootId, onWord: () => {} }))
    assert.equal(count(html, 'data-lookalike-group='), lookalikeOriginGroups(rows).length, `${card.rootId}: 段の数`)
    const folded = renderToStaticMarkup(h(parts.LookalikeCardSection, { rootId: card.rootId, collapsible: true }))
    assert.ok(folded.includes('語源解説') && !folded.includes('data-lookalike-word-card='), `${card.rootId}: 畳んだ欄`)
  }
  // 2026-12-28、同じ依頼の m〜o で 176 → 178。
  // 2026-12-28、同じ依頼の p で 178 → 182。
  // 2026-12-28、同じ依頼の i〜z で 182 → 185。
  assert.equal(cards, 168 + 7 + 1 + 2 + 4 + 3)
  // 近い順（同じ語源→遠い親戚→はっきりしない→別の語源）に並ぶ。
  // 2026-12-19、humorous（ラテン語 ūmor「体液」から）を別の語源の行に足した。
  assert.deepEqual(lookalikeRowsForCard('humil').map((row) => row.kind), ['same', 'distant', 'unrelated', 'unrelated', 'unrelated'])
  for (const file of ['src/screens/RootDetail.jsx', 'src/screens/EtymologyPack.jsx']) {
    assert.match(read(file), /<LookalikeCardSection rootId=\{[^}]+\} onWord=/, file)
  }
  for (const file of ['src/screens/EtymologyStudy.jsx', 'src/screens/EtymologyQuiz.jsx']) {
    assert.match(read(file), /<LookalikeCardSection rootId=\{card\.rootId\} collapsible/, file)
  }
})

test('語の成り立ち：本文が名指しした語のつながりが似た語の台帳と食いちがわず、見つけた誤りを直してある', () => {
  const { claims, conflicts } = storyClaimConflicts()
  assert.deepEqual(conflicts, [])
  assert.ok(claims >= 667, `台帳で判定できた名指し ${claims}件`)
  // 直す前の本文なら食いちがいとして捕まえる。
  const before = storyClaimConflicts([
    { wordId: 'omit', note: 'ラテン語 omittere から。miss と同じ語源。' },
    { wordId: 'curious', note: 'ラテン語 cura「注意」→「好奇心が強い」。care と同じ語源。' },
    { wordId: 'isolate', note: 'ラテン語 insula「島」→「孤立させる」。island と同じ語源。' },
    { wordId: 'counsel', note: 'ラテン語 consilium「相談」→「助言」。council と同じ語源。' },
    { wordId: 'state', note: 'ラテン語 status から。stand と同じ語源。' },
    { wordId: 'arms', note: 'ラテン語 arma「武器」から。体の腕（arm）とは別の語源。' },
  ])
  assert.equal(before.conflicts.length, 6, before.conflicts.join('\n'))
  // 直した本文。
  const story = (id) => etymologyStoryForWord(id)?.note ?? ''
  for (const id of ['omit', 'dismiss', 'emission', 'surmise', 'intermittent']) {
    assert.match(story(id), /mission（使命）と同じ語源/, id)
    assert.doesNotMatch(story(id), /miss と同じ語源/, id)
  }
  for (const id of ['cure', 'curious', 'accurate']) {
    assert.match(story(id), /care（[^）]+）は古英語 caru/, id)
    assert.doesNotMatch(story(id), /care と同じ語源/, id)
  }
  assert.match(story('counsel'), /council（評議会）は concilium「集まり」から来た別の語/)
  for (const id of ['isolate', 'peninsula']) assert.match(story(id), /island は古英語 īegland から来た別の語/, id)
  assert.match(story('state'), /英語の stand（立つ）も、さかのぼると同じ古い語根から来た遠い親戚/)
  assert.match(story('depose'), /poser「置く」/)
  assert.match(story('college'), /lēgāre/)
  assert.match(story('prize'), /price（値段）と同じ語源/)
  // isolate・isolated・isolation は sōlus「ひとりの」ではなく īnsula「島」のカードの語。
  const card = (rootId) => ETYMOLOGY_PACKS.find((pack) => pack.rootId === rootId)
  for (const id of ['isolate', 'isolated', 'isolation']) {
    assert.ok(card('insul').coverageIds.includes(id), `${id} が insul のカードにない`)
    assert.ok(!card('solus').coverageIds.includes(id), `${id} が solus のカードに残っている`)
  }
})

// 段ごとにはじめに出る語の箱（品詞・単語・意味・語源・違い）が、そのとおり HTML に出ているか。
const assertWordCards = (html, groups, label) => {
  let cards = 0
  for (const group of groups) {
    for (const word of group.words.slice(0, WORD_LIMIT)) {
      cards += 1
      const card = html.match(new RegExp(`data-lookalike-word-card="${word.id}"[\\s\\S]*?data-lookalike-difference="${word.id}"[\\s\\S]*?</span></span>`))?.[0] ?? ''
      assert.ok(card.includes(`>${word.word}<`), `${label}: ${word.id} の単語`)
      if (word.pos) assert.ok(card.includes(`>${word.pos}<`), `${label}: ${word.id} の品詞`)
      assert.ok(card.includes('text-ink/50'), `${label}: ${word.id} の意味`)
      assert.ok(card.includes(`data-lookalike-word-origin="${word.id}"`), `${label}: ${word.id} の語源`)
    }
    if (group.words.length > WORD_LIMIT) assert.ok(html.includes(`ほか${group.words.length - WORD_LIMIT}語も見る`), `${label}: ほかの語`)
  }
  assert.equal(count(html, 'data-lookalike-word-card='), cards, `${label}: 語の箱の数`)
  return cards
}

test('同じ語源・違う語源の語を箱で：単語の画面と語源カードの画面の全段の語が、品詞・単語・意味・語源・違いの箱で出る', () => {
  // 母集団: 似た語の欄を出す全見出し語の語源解説（語根カードの似た語・形の似た語のまとまり）と、似た語を持つ語根カード162枚。
  let words = 0
  let cards = 0
  for (const word of ALL_WORDS) {
    const sections = lookalikeSectionsForWord(word)
    const formSections = lookalikeFormSectionsForWord(word)
    if (!sections.length && !formSections.length) continue
    words += 1
    const html = renderToStaticMarkup(h(parts.LookalikeWordSection, { word, onWord: () => {} }))
    cards += assertWordCards(html, wordGroups(word), word.id)
  }
  assert.ok(words > 2000 && cards > words, `語 ${words}・箱 ${cards}`)
  let cardScreens = 0
  for (const card of LOOKALIKE_ROOT_CARDS) {
    const rows = lookalikeRowsForCard(card.rootId)
    if (!rows.length) continue
    cardScreens += 1
    const html = renderToStaticMarkup(h(parts.LookalikeCardSection, { rootId: card.rootId, onWord: () => {} }))
    assertWordCards(html, lookalikeOriginGroups(rows), card.rootId)
  }
  // 2026-12-28、同じ依頼の m〜o で 176 → 178。
  // 2026-12-28、同じ依頼の p で 178 → 182。
  // 2026-12-28、同じ依頼の i〜z で 182 → 185。
  assert.equal(cardScreens, 168 + 7 + 1 + 2 + 4 + 3)
  // 語を開けない所（カードの暗記の途中など）でも、カードの形で出す（ボタンにしない）。
  const still = renderToStaticMarkup(h(parts.LookalikeCardSection, { rootId: 'miss' }))
  assert.match(still, /<div class="[^"]*" data-lookalike-word-card="mitigate">[\s\S]*?>mitigate<[\s\S]*?>和らげる/)
  assert.ok(!still.includes('<button type="button" class="flex w-full'))
})

test('語根の形がつづりに見えない語には「語根 X とつづりが似た語」の欄を出さない（mitigate に actual・exactly を並べない）', () => {
  // 母集団: 似た語を持つ語根カードの語とその形のまとまりの全組（カード×語）。
  let pairs = 0
  const hidden = []
  for (const rootId of Object.keys(ROOT_LOOKALIKES)) {
    const card = ETYMOLOGY_PACKS.find((pack) => pack.rootId === rootId)
    if (!card) continue
    for (const id of cardFamilyIds(card)) {
      const word = getWord(id)
      if (!word) continue
      pairs += 1
      const shown = lookalikeSectionsForWord(word).some((section) => section.card.rootId === rootId && section.role === 'family')
      const expected = cardFormShownIn(card, word) && lookalikeRowsForCard(rootId).length > 0
      assert.equal(shown, expected, `${rootId} ${id}`)
      if (!cardFormShownIn(card, word)) hidden.push(`${rootId} ${id}`)
    }
  }
  // 2026-12-18、英和辞書の抜けを見出し語にして、組が 1,847 → 1,930（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で 1,930 → 2,066。
  // 2026-12-28、同じ依頼の i〜l で 2,066 → 2,096。
  // 2026-12-28、同じ依頼の m〜o で 2,096 → 2,105。
  // 2026-12-28、同じ依頼の m〜o で 2,105 → 2,119。
  // 2026-12-28、同じ依頼の p で 2,119 → 2,147。
  // 2026-12-28、同じ依頼の p で 2,147 → 2,230。
  // 2026-12-28、同じ依頼の q〜r で 2,230 → 2,245。
  // 2026-12-28、同じ依頼の i〜z で 2,245 → 2,305。
  assert.equal(pairs, 1930 + 136 + 30 + 9 + 14 + 28 + 83 + 15 + 60)
  // 2026-12-18、英和辞書の抜けを見出し語にして 280 → 290（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-19、同じ依頼の d〜h で 290 → 298。
  // 2026-12-28、同じ依頼の i〜l で 298 → 304。
  // 2026-12-28、同じ依頼の m〜o で 304 → 308。
  // 2026-12-28、同じ依頼の p で 308 → 311。
  // 2026-12-28、同じ依頼の p で 311 → 320。
  // 2026-12-28、同じ依頼の q〜r で 320 → 324。
  // 2026-12-28、同じ依頼の i〜z で 324 → 334。
  assert.equal(hidden.length, 290 + 8 + 6 + 4 + 3 + 9 + 4 + 10)
  // mitigate: ag（act）の似た語（actual・exactly・interact…）は出さず、mit / miss の「別の語源」だけをカードで出す。
  const mitigate = lookalikeSectionsForWord(getWord('mitigate'))
  assert.deepEqual(mitigate.map((section) => `${section.card.rootId}:${section.role}`), ['miss:lookalike'])
  assert.equal(mitigate[0].rows[0].kind, 'unrelated')
  assert.match(mitigate[0].rows[0].note, /mītis「柔らかい」/)
  const html = renderToStaticMarkup(h(bits.EtymologyBlock, { word: getWord('mitigate'), onWord: () => {} }))
  assert.ok(!html.includes('data-lookalike-word-card="actual"') && !html.includes('data-lookalike-word-card="interact"'))
  assert.ok(html.includes('data-lookalike-word-card="message"'))
  for (const id of ['navigate', 'agenda', 'agile', 'clear', 'receive', 'promise']) assert.ok(hidden.some((pair) => pair.endsWith(` ${id}`)), id)
  // つづりに act が見える active・react には、これまでどおり出る。
  for (const id of ['active', 'react', 'exact']) {
    if (!cardFamilyIds(ETYMOLOGY_PACKS.find((pack) => pack.rootId === 'ag')).has(id)) continue
    assert.ok(lookalikeSectionsForWord(getWord(id)).some((section) => section.card.rootId === 'ag' && section.role === 'family'), id)
  }
  // 似た語の側（actual）の画面と、カードの画面のつながりはそのまま。
  assert.ok(lookalikeSectionsForWord(getWord('actual')).some((section) => section.card.rootId === 'ag'))
  assert.ok(lookalikeRowsForCard('ag').some((row) => row.words.some((word) => word.id === 'actual')))
})
