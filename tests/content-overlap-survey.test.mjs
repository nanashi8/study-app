// 古典・漢文以外の16教材で、段・コースの重なりと項目の重複を調べた結果を守るテスト
// （requests/2026-10-02-koten-level-merge.json の other-level-structure・other-item-duplicates。「同様の重複が他のコンテンツにないか確認しなさい。」）。
//
// ① 段の作り：16教材の20,189件は、どの軸（級・単元・段など）でもちょうど1つの決まった値を持ち、id の重なりもない。
//    1つ下を含む積み上げのコースは古典の学年・目標別コースだけだったので、ほかの教材に難関・最難関のような重なりはない。
// ② 項目の重複：物差しを広げて拾った候補478組を1組ずつ読んで分けた（scripts/checks/content-overlap-survey.mjs の OTHER_PAIRS）。
//    同じ項目の二重登録は3組（熟語の keep on と keep on ~ing、英文法の the other の穴埋め2問と並べ替え2問）、
//    同じ語の別の形は11組。整理するか（どちらを残すか）は利用者が決める。
// 2026-11-04、地理総合・歴史総合の語句と問題を足し、地理探究・日本史探究の81単元を加えて、社会は116単元から197単元、
//    全体は20,239件から22,802件になった。中学と高校の社会の冊、高校の社会の冊どうしで学ぶ語句は199組から781組、
//    高校の社会の冊と理科の両方で学ぶ語句は40組から50組（requests/2026-11-04-high-school-social-tankyu.json）。
// 2026-11-05、地理総合 gso-20 の語句を「引用」から元の「出典」に戻し（requests/2026-11-05-citation-term-in-lessons.json）、
//    高校の社会の冊どうしで学ぶ「引用」の1組がなくなって、781組から780組（候補は1070組から1069組）。
// 2026-12-01、中学の社会に文で書く問題580問と語句2,255語を足し、全体は24,854件から27,689件になった。中学と高校の社会の冊で
//    学ぶ語句は780組から1349組、社会と理科の両方で学ぶ語句は50組から56組になり、同じ語で意味がちがう組が3組
//    （ワット・消費者・多様性）できた（候補は1069組から1647組。requests/2026-12-01-junior-social-80.json）。
// 2026-12-01、中学の社会の全58単元に資料を読む問題986問・資料を読んで書く問題580問と語句2語（紫式部・平清盛）を足し、全体は
//    27,689件から29,257件になった。高校の冊にもある語句が1組ふえ、中学と高校の社会の冊で学ぶ語句は1349組から1350組
//    （候補は1647組から1648組。requests/2026-12-01-junior-social-100.json）。
// 2026-12-03、中学の理科に入試の形の問題409問と語句76語を足し、全体は29,824件から30,309件になった。社会と理科の両方で学ぶ
//    語句は56組から57組（候補は1648組から1649組。requests/2026-12-02-choice-match-science-100.json）。
// 同じ日、前の評価用の入試9回の穴を埋める理科の問題39問と語句17語を足し、30,365件になった（requests/2026-12-02-choice-match-science-100.json）。
// 2026-12-04、高校の物理の冊（32単元・語句468語・問題512問）を足し、理科は44単元から76単元、全体は30,365件から31,345件になった。
//    中学の理科と高校の物理の冊で学ぶ語句は69組（質量・屈折・電圧など。中学で出会い、高校で深める。候補は1649組から1718組）。
//    社会×理科の組は、同じ語句が中学の理科と物理の両方にあるとき中学の理科の語句と組にして、57組のまま
//    （requests/2026-12-04-high-school-common-test-100.json）。
import test from 'node:test'
import assert from 'node:assert/strict'

import { surveyContentOverlaps } from '../scripts/checks/content-overlap-survey.mjs'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const result = surveyContentOverlaps()

test('段の作り：25教材45,021件が、どの軸でもちょうど1つの決まった値を持ち、id の重なりがない', () => {
  assert.deepEqual(result.problems, [])
  // 2026-12-04、高校の地理総合・歴史総合を共通テストの範囲を網羅するように広げ、語句240語・問題263問を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 2026-12-11、国語の語彙の漢字の書き（1,006語）・漢字の読み（997語）・四字熟語（962語）・ことわざ・慣用句（985語）・抽象語句（987語）を足した（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 同じ日、国語の語彙の高校の段を広げて、漢字の書き346語・漢字の読み386語・四字熟語219語・ことわざ・慣用句358語・抽象語句354語を足した（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  // 2026-12-11、数学の入試の計算（21単元×20問）を足した（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-23、会話表現の349表現を足した（requests/2026-12-23-conversation-story.json）。
  assert.equal(result.structure.length, 25)
  // 2026-12-05、現代文を高校入試・大学入試の2コースに分け、入試の型の本文13本を足した（requests/2026-12-05-gendai-exam-courses.json）。
  // 同じ日、共通テストの評価で見つけた抜けを埋めた問題35問・語句57語を足した（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-10、英作文のテーマ別を入試の自由英作文の21題に作り直した（旧14題から +7、requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-18、英和辞書の抜けを見出し語にした（ADDED_HEADWORDS 語、requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(result.structure.reduce((sum, content) => sum + content.total, 0), 22_856 + 1998 + 580 + 2255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 10 + 240 + 263 + 250 + 261 + 143 + 147 + 13 + 35 + 57 + 65 + 89 + 7 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + 420 + 4
    // 2026-12-15、名作にライクロフトの私記を足した（requests/2026-12-15-ryecroft-literature.json）。
    + 1 + ADDED_HEADWORDS + 349
    // 2026-12-24、会話表現に高校入試・大学入試に出る場面の表現を足した（高校44・大学52、requests/2026-12-24-conversation-real-turns.json）。
    + 44 + 52
    // 2026-12-25、own の問題を4級の代名詞に3問（並び替え1・語法2）足した（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問を足した（requests/2026-12-25-math-exam-expand.json）。
    + 206
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（全127単元×10問）を足した（requests/2026-12-26-grammar-exam-questions.json）。
    + 1270
    // 2026-12-27、大学入試の84単元に5問ずつ420問を足した（requests/2026-12-27-university-exam-expand.json）。
    + 420
    // 同じ依頼で、現代文の大学入試コースに本文5本（28問）を足した。
    + 5
    // 同じ依頼で、大学入試の段のリスニング50問を足した。
    + 50)
  for (const content of result.structure) {
    assert.deepEqual(content.duplicateIds, [], `${content.label}: id の重なり`)
    for (const axis of content.axes) assert.deepEqual(axis.bad, [], `${content.label}: ${axis.name}`)
  }
  assert.deepEqual(
    Object.fromEntries(result.structure.map((content) => [content.label, content.axes.map((axis) => `${axis.name}${axis.tiers}`).join('・')])),
    {
      英単語: '級7・分野41',
      '熟語・構文': '級7・熟語・構文2',
      英文法: '級7・単元101',
      リスニング: '級8',
      ディクテーション: '級7',
      語源: '語根340',
      英語長文: '級8',
      基礎長文: '級5・テーマ50',
      会話表現: '段2・働き46',
      英作文: '級7',
      現代文の読解: '文章の種類4・コース2',
      名作に親しむ: '種類3・難しさの目安10',
      数学: '単元45',
      数学の歴史: '部3',
      漢字の書き: '段2',
      漢字の読み: '段2',
      四字熟語: '段2',
      'ことわざ・慣用句': '段2',
      抽象語句: '段2',
      数学の入試演習: '段2・単元45',
      数学の入試の計算: '単元21',
      社会の重要語句: '単元197',
      社会の演習: '段3・単元197',
      理科の重要語句: '単元108',
      理科の演習: '段3・単元108',
    },
  )
})

// 2026-12-04、地理探究・日本史探究に語句250語を足し、中学と高校の社会で同じ語句を学ぶ組が1523組から1667組に、社会と理科の両方で学ぶ組が68組から73組になった。
// 2026-12-04、地理総合・歴史総合に語句240語を足し、中学と高校の社会で同じ語句を学ぶ組が1350組から1523組に、社会と理科の両方で学ぶ組が61組から68組になった（requests/2026-12-04-high-school-common-test-expand.json）。
test('項目の重複：候補1815組をすべて分けてあり、二重登録3組・別の形11組・社会と理科の両方で学ぶ語句68組・中学と高校の社会の冊、高校の社会の冊どうしで学ぶ語句1523組・中学の理科と高校の物理・化学の冊、高校の物理と化学の冊で学ぶ語句157組・物理と化学で練習する同じ計算1問', () => {
  const rows = result.overlaps.sets.filter((set) => set.candidates)
    .map((set) => [set.label, set.candidates, set.duplicate.length, set.form.length, set.same.length, set.different])
  assert.deepEqual(rows, [
    // 2026-12-18、英和辞書の抜けの見出し語で候補が5組増え、bacteria と bacterium を別の形に、4組を別の語にした（requests/2026-12-18-dictionary-basic-word-gaps.json）。
    // 2026-12-19、同じ依頼の d〜h で候補が8組増え、disc と disk・geographic と geographical を別の形に、6組を別の語にした。
    // 2026-12-28、同じ依頼の i〜l で候補が4組増え、4組とも別の語にした（inverse と adverse・converse・reverse、baggage と luggage）。
    // 同じ日、m〜o で3組増えた（optimal と optimum、optic と optical、同じつづりの別の語の mine）。
    // 同じ日、p で4組増えた（present と presently、precedence と preference、merely と purely、同じつづりの別の語の pop）。
    // 同じ日、s〜z で7組増え、7組とも別の語にした。
    ['英単語', 204 + 8 + 4 + 3 + 4 + 7, 0, 8 + 2, 0, 196 + 6 + 4 + 3 + 4 + 7],
    ['熟語・構文', 23, 1, 3, 0, 19],
    ['英文法', 5, 2, 1, 0, 2],
    ['語源', 12, 0, 0, 0, 12],
    // 2026-12-23、会話表現で和訳が同じになる言い方の7組（お礼への返事の3つ など）。使う相手・場面がちがうので別の表現（requests/2026-12-23-conversation-story.json）。
    // 2026-12-24、足した96表現で4組（人数のたずね方の2つ、感想のたずね方の2つ など）増えた。どれも別の表現（requests/2026-12-24-conversation-real-turns.json）。
    ['会話表現', 7 + 3 + 1, 0, 0, 0, 7 + 3 + 1],
    // 2026-12-05、共通テストの評価で見つけた抜けを埋めた語句57語で、中学と高校の社会で同じ語句を学ぶ組が1667組から1674組に、物理・化学と中学の理科で学ぶ組が157組から158組になった（exam-90）。
    // 2026-12-06、追試験の社会で見つけた抜けを埋めた語句44語で、中学と高校の社会で同じ語句を学ぶ組が1685組になった（fresh-social-90）。
    // 2026-12-27、日本史探究の「細川護熙」の字のまちがいを直して、中学・歴史総合と同じ語句として数えられるようになり、1687組になった（all-content-truth-and-explanations）。
    ['社会の重要語句', 1687, 0, 0, 1687, 0],
    ['理科の重要語句', 158, 0, 0, 158, 0],
    ['理科の演習', 1, 0, 0, 1, 0],
    ['社会の語句 × 理科の語句', 76, 0, 0, 73, 3],
  ])
  const keys = (kind) => result.overlaps.sets.flatMap((set) => set[kind].map((pair) => pair.key)).sort()
  assert.deepEqual(keys('duplicate'), [
    'grammar:gr_pre2_pron_3|gr_unit_us_pre2_pronoun_02',
    'grammar:gr_unit_wo_4_pronoun_02|gr_unit_wo_pre2_pronoun_01',
    'usage:curr1900_idm_5_keep_on_blanking|exam_idm_keep_on',
  ])
  assert.deepEqual(keys('form'), [
    'grammar:gr_depth_1_opt_02|gr_unit_wo_1_optative_01',
    'usage:curr1900_idm_2_generally_speaking|curr_syn_gr_auto_pre1_participle_idiom_001',
    'usage:curr1900_idm_3_help_a_with_b|exam_idm_help_with',
    'usage:curr1900_idm_pre2_turn_a_into_b|curr_idm_pre2_turn_into',
    'vocab:acknowledgement|acknowledgment',
    'vocab:bacteria|bacterium',
    'vocab:claim|claims',
    'vocab:corrupt|corrupted',
    'vocab:demand|demands',
    'vocab:disc|disk',
    'vocab:geographic|geographical',
    'vocab:grape|grapes',
    'vocab:notice|notices',
    'vocab:sock|socks',
  ])
})
