import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ADDED_HEADWORDS } from '../scripts/checks/basic-word-coverage.mjs'

const readJson = async (relative) => JSON.parse(await readFile(new URL(relative, import.meta.url), 'utf8'))

test('全教材監査台帳は34カテゴリの母数・ゲート・ハッシュ・合否を保持する', async () => {
  const ledger = await readJson('../docs/audits/content-audit-ledger.json')
  assert.equal(ledger.schemaVersion, 1)
  assert.equal(ledger.result, 'pass')
  assert.equal(ledger.failureCount, 0)
  // 2026-09-30、中学の社会・理科（重要語句・演習の4カテゴリ、2,069件）で24カテゴリになった。
  // 2026-10-28、基礎長文（50本・ルールの問題150問）で25カテゴリになった（requests/2026-10-28-basic-reading.json）。
  // 2026-12-04、現代文の読解（本文10本・問題30問）で26カテゴリになった（requests/2026-12-04-gendai-reading.json）。
  // 2026-12-11、国語の語彙の漢字の書き（1,006語・1,006問）で27カテゴリ、漢字の読み（997語・997問）で28カテゴリ、四字熟語（962語・962問）で29カテゴリ、ことわざ・慣用句（985語・985問）と抽象語句（987語・987問）で31カテゴリになった（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 同じ日、数学の入試の計算（420問）で32カテゴリになった（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-23、会話表現（349表現・269問）で33カテゴリになった（requests/2026-12-23-conversation-story.json）。
  // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）の60問で34カテゴリになった。
  assert.equal(ledger.scope.categoryCount, 34)
  assert.equal(ledger.categories.length, 34)
  // 2026-11-04、地理総合・歴史総合の語句と問題を足し、地理探究・日本史探究を加えて 21,632 から 24,195 項目になった。
  // 2026-11-13、文法の前置詞の3単元に選択問題54問を足して 24,249 項目・24,468 問になった（requests/2026-11-13-grammar-small-units.json）。
  // 2026-11-28、中学の入試の段に実際の公立高校入試をもとにした問題1998問を足した（requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、中学の社会の文で書く問題580問と語句2,255語を足した（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、中学の社会の資料を読む問題986問・資料を読んで書く問題580問と語句2語を足した（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため、中学の社会に選ぶ設問567問を足した（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、中学の理科に入試の形の問題409問と語句76語を足した（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の問題39問と語句17語を足した。
  // 2026-12-04、高校の物理の冊（語句468語・問題512問、うち選ぶ問題264問）と化学の冊（語句480語・問題512問、うち選ぶ問題282問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊に資料を読む選ぶ問題1,112問を足した。現代文の読解の本文10本を足した（requests/2026-12-04-gendai-reading.json）。
  // 同じ日、地理総合・歴史総合に語句240語・問題263問、地理探究・日本史探究に語句250語・問題261問を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 2026-12-05、現代文を2コースに分け入試の型の本文13本・問題73問を足し（requests/2026-12-05-gendai-exam-courses.json）、共通テストの評価で見つけた抜けを埋めた問題35問・語句57語を足した（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-10、英作文のテーマ別を実際の入試の自由英作文21題で作り直し、14題から21題（7題ふえた）になった（requests/2026-12-10-writing-reorder-exam.json）。
  assert.equal(ledger.scope.learningItemCount, 24_249 + 1998 + 580 + 2_255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 10 + 240 + 263 + 250 + 261 + 143 + 147 + 13 + 35 + 57 + 65 + 89 + 7 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + 4
    // 2026-12-11、数学の入試の計算420問（requests/2026-12-11-math-calc-from-exams.json）。
    + 420
    // 2026-12-15、名作にライクロフトの私記を足した（requests/2026-12-15-ryecroft-literature.json）。
    + 1
    // 2026-12-18、英和辞書で引けなかった基本語を見出し語にした（requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + ADDED_HEADWORDS
    // 2026-12-23、会話表現の349表現（requests/2026-12-23-conversation-story.json）。
    + 349
    // 2026-12-24、会話表現に高校入試・大学入試に出る場面の表現を足した（高校44・大学52、requests/2026-12-24-conversation-real-turns.json）。
    + 44 + 52
    // 2026-12-25、own の問題を4級の代名詞に3問足した（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問を足した（requests/2026-12-25-math-exam-expand.json）。
    + 206
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問を足した（requests/2026-12-26-grammar-exam-questions.json）。
    + 1270
    // 2026-12-27、大学入試の84単元に5問ずつ420問を足した（requests/2026-12-27-university-exam-expand.json）。
    + 420
    // 同じ依頼で、短文解釈60問・返り点ドリル20題を足した。
    + 80
    // 2026-12-27、漢文の読解60問を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 60
    // 同じ依頼で、現代文の大学入試コースに本文5本（28問）を足した。
    + 5
    // 同じ依頼で、大学入試の段のリスニング50問を足した。
    + 50)
  // 2026-10-25、数学の歴史のテスト252問を削除した。2026-10-28、基礎長文のルールの問題150問を足した。
  // 2026-11-04、社会の語句（1,417）と演習（1,146）を足して 21,851 から 24,414 問になった。
  // 2026-12-01、中学の社会の文で書く問題580問と語句テスト2,255問を足した。
  // 2026-12-04、高校の社会4冊に資料を読む選ぶ問題1,112問を足した。同じ日、現代文の読解の問題30問を足した。
  // 同じ日、高校の社会4冊を共通テストの範囲を網羅するように広げた語句と問題（240＋263、250＋261）を足した。
  // 2026-12-06、大学入試の定番の英熟語89件を足した（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-10、英作文のテーマ別が14題から21題になった（requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-11、国語の語彙の高校の段を広げ、漢字の書き346・読み386・四字熟語219・ことわざ358・抽象語句354を足した（requests/2026-12-11-kokugo-vocab-high-expand.json。学習の項目も同じ数）。
  assert.equal(ledger.scope.quizItemCount, 24_468 + 1998 + 580 + 2_255 + 986 + 580 + 2 + 567 + 409 + 76 + 39 + 17 + 468 + 512 + 480 + 512 + 1112 + 30 + 240 + 263 + 250 + 261 + 143 + 147 + 73 + 35 + 57 + 65 + 89 + 7 + 1006 + 997 + 962 + 985 + 987 + 346 + 386 + 219 + 358 + 354 + 4
    // 2026-12-11、数学の入試の計算420問（1問を一手ずつ解いて1問と数える）（requests/2026-12-11-math-calc-from-exams.json）。
    + 420
    // 2026-12-15、名作にライクロフトの私記を足した（読解チェックの作品として1つ。requests/2026-12-15-ryecroft-literature.json）。
    + 1
    // 2026-12-18、英和辞書で引けなかった基本語を見出し語にした（1語を1問。requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + ADDED_HEADWORDS
    // 2026-12-23、会話表現の三択269問（requests/2026-12-23-conversation-story.json）。
    + 269
    // 2026-12-24、会話表現に高校入試・大学入試に出る場面の表現を足した（高校44・大学52、requests/2026-12-24-conversation-real-turns.json）。
    + 44 + 52
    // 2026-12-25、own の問題を4級の代名詞に3問足した（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問を足した（requests/2026-12-25-math-exam-expand.json）。
    + 206
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問を足した（requests/2026-12-26-grammar-exam-questions.json）。
    + 1270
    // 2026-12-27、大学入試の84単元に5問ずつ420問を足した（requests/2026-12-27-university-exam-expand.json）。
    + 420
    // 同じ依頼で、古典文法96・古典常識56・短文解釈60・返り点20題を足した。
    + 232
    // 同じ依頼で、現代文の大学入試コースに本文5本（28問）を足した。
    + 28
    // 2026-12-27、漢文の読解60問を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 60
    // 同じ依頼で、大学入試の段のリスニング50問を足した（長文は本文の数で数えるので、足した設問60問はここに入らない）。
    + 50)
  assert.ok(ledger.scope.overallContentSha256)
  assert.ok(ledger.auditImplementation.sha256)
  for (const category of ledger.categories) {
    assert.equal(category.result, 'pass', category.id)
    assert.equal(category.failureCount, 0, category.id)
    assert.ok(category.learningItemCount > 0, category.id)
    assert.ok(category.contentSha256, category.id)
    assert.ok(category.auditGateIds.includes('inventory'), category.id)
  }
})

test('問題別解説と選択肢別根拠を混同せず、記録済み台帳の監査数を残す', async () => {
  const ledger = await readJson('../docs/audits/content-audit-ledger.json')
  const grammar = ledger.questionBanks.find((bank) => bank.id === 'grammar')
  const reading = ledger.questionBanks.find((bank) => bank.id === 'reading')
  const extendedReading = ledger.questionBanks.find((bank) => bank.id === 'extended-reading')
  // 数学の歴史のテストは 2026-10-25 に削除した（requests/2026-10-25-math-history-remove-quiz.json）。
  assert.equal(ledger.questionBanks.find((bank) => bank.id === 'math-history'), undefined)
  // 数学は手計算のいらない計算の経過の穴埋めで解く（requests/2026-10-25-math-work-fill.json）。誘導問題274問の空所のある547行・
  // タイル1,699枚と、入試演習566問の1,601行・5,030枚（2026-12-26 に206問を足して +736行・+2,284枚、requests/2026-12-25-math-exam-expand.json）は、行ごとの考え方と、全タイルの説明がある。
  for (const [id, lines, tiles] of [['math-guided-work', 547, 1_699], ['math-exam-work', 865 + 736, 2_746 + 2_284]]) {
    const bank = ledger.questionBanks.find((item) => item.id === id)
    assert.equal(bank.questionCount, lines, id)
    assert.equal(bank.choiceCount, tiles, id)
    assert.equal(bank.generalRationaleCount, lines, id)
    assert.equal(bank.choiceSpecificRationaleCount, tiles, id)
    assert.equal(bank.failureCount, 0, id)
  }
  assert.equal(ledger.questionBanks.some((bank) => ['math-fill', 'math-choice', 'math-exam-choices', 'math-guided-approach', 'math-exam-approach'].includes(bank.id)), false)
  // 社会・理科の演習の選ぶ問題（2,317問・9,268択）と語句テスト（3,135問・12,540択）は、どの選択肢にも説明がある。
  // 2026-11-04、地理総合・歴史総合を充実させ、地理探究・日本史探究を加えて、選ぶ問題 1,236→2,317、語句テスト 1,718→3,135。
  const subjectPractice = ledger.questionBanks.find((bank) => bank.id === 'subject-practice-choices')
  // 2026-11-28、中学の入試の段に実際の公立高校入試をもとにした選ぶ問題1,719問（6,876択）を足した（requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、中学の社会の資料を読む選ぶ問題860問（3,440択）を足した（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため選ぶ設問567問（2,268択）を足した（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、中学の理科に入試の形の選ぶ問題117問（468択）を足した（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の選ぶ問題1問（4択）を足した。
  // 2026-12-04、高校の物理の冊（語句468語・問題512問、うち選ぶ問題264問）を足した（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊の資料を読む選ぶ問題1,112問（4,448択）を足した。
  // 同じ日、共通テストの範囲を網羅するため、地理総合・歴史総合に選ぶ問題205問（820択）を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究に選ぶ問題165問（660択）を足した。同じ日、物理に選ぶ問題143問（572択）、化学に選ぶ問題147問（588択）を足した。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた選ぶ問題33問（132択）を足した（exam-90）。
  assert.equal(subjectPractice.questionCount, 2_317 + 1_719 + 860 + 567 + 117 + 1 + 264 + 282 + 1_112 + 205 + 165 + 143 + 147 + 33 + 21)
  assert.equal(subjectPractice.choiceCount, 9_268 + 6_876 + 3_440 + 2_268 + 468 + 4 + 1_056 + 1_128 + 4_448 + 820 + 660 + 572 + 588 + 132 + 84)
  assert.equal(subjectPractice.generalRationaleCount, 2_317 + 1_719 + 860 + 567 + 117 + 1 + 264 + 282 + 1_112 + 205 + 165 + 143 + 147 + 33 + 21)
  assert.equal(subjectPractice.choiceSpecificRationaleCount, 9_268 + 6_876 + 3_440 + 2_268 + 468 + 4 + 1_056 + 1_128 + 4_448 + 820 + 660 + 572 + 588 + 132 + 84)
  assert.equal(subjectPractice.failureCount, 0)
  const subjectTerms = ledger.questionBanks.find((bank) => bank.id === 'subject-terms')
  // 2026-12-01、中学の社会の語句2,255語（9,020択）を足した。
  // 2026-12-01、中学の社会の語句「紫式部」「平清盛」（8択）を足した。
  // 2026-12-03、中学の理科の語句76語（304択）を足した（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋める理科の語句17語（68択）を足した。
  // 2026-12-04、共通テストの範囲を網羅するため、地理総合・歴史総合に語句240語（960択）を足した（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究に語句250語（1,000択）を足した。
  // 2026-12-05、共通テストの評価で見つけた抜けを埋めた語句57語（228択）を足した（exam-90）。
  assert.equal(subjectTerms.questionCount, 3_135 + 2_255 + 2 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44)
  assert.equal(subjectTerms.choiceCount, 12_540 + 9_020 + 8 + 304 + 68 + 1_872 + 1_920 + 960 + 1_000 + 228 + 176)
  assert.equal(subjectTerms.generalRationaleCount, 3_135 + 2_255 + 2 + 76 + 17 + 468 + 480 + 240 + 250 + 57 + 44)
  assert.equal(subjectTerms.choiceSpecificRationaleCount, 12_540 + 9_020 + 8 + 304 + 68 + 1_872 + 1_920 + 960 + 1_000 + 228 + 176)
  assert.equal(subjectTerms.failureCount, 0)
  assert.equal(grammar.questionCount, 3_450)
  assert.equal(grammar.choiceCount, 13_800)
  assert.equal(grammar.generalRationaleCount, 3_450)
  assert.equal(grammar.choiceSpecificRationaleCount, 13_800)
  assert.equal(reading.generalRationaleCount, 167 + 60 + 27)
  assert.equal(extendedReading.questionCount, 16)
  assert.equal(extendedReading.choiceCount, 64)
  assert.equal(extendedReading.generalRationaleCount, 16)
  assert.equal(extendedReading.choiceSpecificRationaleCount, 64)
  assert.deepEqual(ledger.extendedReadingDetail.actualWords, [987, 1_977, 2_956, 3_940])
  assert.equal(ledger.extendedReadingDetail.totalWords, 9_860)
  assert.equal(ledger.extendedReadingDetail.sentenceCount, 528)
  assert.equal(ledger.extendedReadingDetail.targetVocabularyCount, 1_484)
  // 2026-10-09、読解の準備の整合（requests/2026-10-09-reading-prep-alignment.json、8bca277a）で語彙強化長文の本文を直し、
  // 本文に出る辞書の語が 1,942 から 1,940（21.75% から 21.73%）に、増えた語が 2,002 から 2,004 になった（合わせた数 3,944 は同じ）。台帳はそのとき作り直したが、ここが残っていた。
  // 2026-12-18、引けなかった基本語を見出し語にし（requests/2026-12-18-dictionary-basic-word-gaps.json）、本文に出る辞書の語が 1,940 から 1,942 に、
  // 合わせた数が 3,944 から 3,948 に、増えた語が 2,004 から 2,006 になった（割合は辞書の語 9,232 で割る）。
  // 2026-12-19、同じ依頼の d〜h で、本文に出る辞書の語が 1,942 から 1,948 に、合わせた数が 3,948 から 3,956 に、増えた語が 2,006 から 2,008 になった（割合は辞書の語 9,501 で割る）。
  // 2026-12-28、同じ依頼の i〜l で、本文に出る辞書の語が 1,948 から 1,952 に（interpretation・interference・itself・inaccessible・inconvenient が見出し語につながり、
  // itself が当たっていた self が外れた）、合わせた数が 3,956 から 3,961 に（語彙強化長文の largely）、増えた語が 2,008 から 2,009 になった（割合は辞書の語 9,631 で割る）。
  // 2026-12-28、同じ依頼の m〜o で、本文に出る辞書の語が 1,952 から 1,953 に、合わせた数が 3,961 から 3,965 に、増えた語が 2,009 から 2,012 になった（割合は辞書の語 9,777 で割る）。
  // 2026-12-28、同じ依頼の p で、本文に出る辞書の語が 1,953 から 1,957 に、合わせた数が 3,965 から 3,974 に、増えた語が 2,012 から 2,017 になった（割合は辞書の語 9,906 で割る）。
  // 2026-12-28、同じ依頼の q〜r で 1,957 → 1,948。
  // 2026-12-28、同じ依頼の q〜r（載せ直し） で 1,948 → 1,965。
  // 2026-12-28、同じ依頼の i〜z で 1,965 → 1,981。
  assert.equal(ledger.extendedReadingDetail.baselineCoveredVocabulary, 1_953 + 4 - 9 + 17 + 16)
  assert.equal(ledger.extendedReadingDetail.baselineCoveragePercent, 19.18)
  // 2026-12-28、同じ依頼の q〜r で 3,974 → 3,982。
  // 2026-12-28、同じ依頼の i〜z で 3,982 → 4,006。
  assert.equal(ledger.extendedReadingDetail.combinedCoveredVocabulary, 3_965 + 9 + 8 + 24)
  assert.equal(ledger.extendedReadingDetail.combinedCoveragePercent, 38.78)
  assert.equal(ledger.extendedReadingDetail.coverageGain, 2_012 + 5 + 8)
  assert.equal(ledger.extendedReadingDetail.unresolvedExtendedTokenCount, 0)
  assert.deepEqual(ledger.extendedReadingDetail.practiceTypeCounts, {
    'word-order': 4,
    grammar: 4,
    usage: 4,
  })
  assert.ok(ledger.extendedReadingDetail.contentSha256)
  assert.equal(ledger.grammarDetail.correctChoiceRationaleCount, 3_450)
  assert.equal(ledger.grammarDetail.distractorRationaleCount, 10_350)
  assert.equal(ledger.grammarDetail.answerPathCount, 17_250)
  assert.equal(ledger.grammarDetail.uniqueDecisionFailureCount, 0)
})

test('次回の台帳算定は長文の全和訳ゲートと全選択肢解説を必須にする', async () => {
  const source = await readFile(new URL('../scripts/content-audit-ledger.mjs', import.meta.url), 'utf8')
  assert.match(source, /readingTranslations:\s*\{[\s\S]*?npm run audit:reading-translations/)
  assert.match(source, /extendedReading:\s*\{[\s\S]*?npm run audit:extended-reading/)
  assert.match(source, /questionFormats:\s*\{[\s\S]*?npm run audit:question-formats/)
  assert.match(source, /reading: \['english', 'readingTranslations', 'extendedReading', 'questionFormats'\]/)
  assert.match(source, /grammar: \['english', 'grammar', 'questionFormats'\]/)
  assert.match(source, /stringBank\('reading'[\s\S]*?choiceRationalesFor:/)
  assert.match(source, /既存英語長文560択、語彙強化長文64択で全択監査/)
})

test('長文と診断の読解の正解・全誤答・わからない経路数と、選択肢の説明の数を残す', async () => {
  const ledger = await readJson('../docs/audits/content-audit-ledger.json')
  const paths = ledger.readingAnswerPaths
  assert.equal(ledger.instructorAnswerPaths, undefined)
  assert.equal(paths.coverageTest, 'tests/reading-question-translations.test.mjs')
  assert.equal(paths.result, 'pass')
  assert.equal(paths.failureCount, 0)
  // 長文42本の243問と、学習診断の読解28問。どの経路でも根拠の解説と出題した選択肢すべての説明を出す。
  // 2026-12-27、大学入試の段の長文に設問60問（選択肢240）を足した（requests/2026-12-27-university-exam-expand.json）。
  // 2026-12-27、共通テストの形の長文4本の設問27問（選択肢108）を足した（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(paths.questionCount, 211 + 60 + 27)
  assert.equal(paths.displayedChoiceCount, 823 + 240 + 108)
  assert.equal(paths.choiceNoteCount, 823 + 240 + 108)
  assert.equal(paths.unknownPathCount, 211 + 60 + 27)
  assert.equal(paths.answerPathCount, 1_034 + 300 + 135)
  assert.deepEqual(
    paths.families.map(({ id }) => id),
    [
      'reading',
      'diagnostic',
    ],
  )
})

test('全教材監査コマンドは成功後だけ台帳を書き、通常checkは陳腐化を検査する', async () => {
  const packageJson = await readJson('../package.json')
  assert.equal(packageJson.scripts['audit:all-content'], 'node scripts/record-content-audit.mjs')
  assert.equal(packageJson.scripts['audit:content-ledger'], 'node scripts/content-audit-ledger.mjs')
  assert.match(packageJson.scripts.check, /check:content.*audit:content-ledger/)
})

// 2026-11-11、全教材監査のたびに台帳の時刻（auditedAt）だけが変わり、中身を変えていない commit にも台帳の差分が入り
// （直近40コミットのうち16コミットは時刻の1行だけ）、検証用の clone には監査のたびに未コミットの変更が出ていた。
test('中身が同じなら、書き直しても全教材監査台帳は1バイトも変わらない。中身が変わっていれば時刻ごと書き直す', () => {
  const dir = mkdtempSync(join(tmpdir(), 'study-app-ledger-'))
  try {
    const out = join(dir, 'ledger.json')
    const write = () => spawnSync(process.execPath, ['scripts/content-audit-ledger.mjs', '--write'], {
      encoding: 'utf8', env: { ...process.env, CONTENT_AUDIT_LEDGER_OUT: out },
    })
    const first = write()
    assert.equal(first.status, 0, first.stderr)
    assert.match(first.stdout, /全教材監査台帳を更新/)
    const written = readFileSync(out, 'utf8')
    const second = write()
    assert.equal(second.status, 0, second.stderr)
    assert.match(second.stdout, /前の監査から中身が変わっていない（書き変えない）/)
    assert.equal(readFileSync(out, 'utf8'), written)

    // 古い中身の台帳は、時刻ごと書き直す。
    const stale = JSON.parse(written)
    stale.auditedAt = '2000-01-01T00:00:00.000Z'
    stale.scope.learningItemCount += 1
    writeFileSync(out, `${JSON.stringify(stale, null, 2)}\n`)
    const third = write()
    assert.equal(third.status, 0, third.stderr)
    assert.match(third.stdout, /全教材監査台帳を更新/)
    const rewritten = JSON.parse(readFileSync(out, 'utf8'))
    assert.ok(rewritten.auditedAt > '2026-11-11', rewritten.auditedAt)
    assert.deepEqual({ ...rewritten, auditedAt: '' }, { ...JSON.parse(written), auditedAt: '' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  // 確かめるとき（--write なし）は、書き直す先の指定を見ない（必ずリポジトリの台帳を読む）。
  const source = readFileSync('scripts/content-audit-ledger.mjs', 'utf8')
  assert.match(source, /const LEDGER_PATH = \(WRITE && process\.env\.CONTENT_AUDIT_LEDGER_OUT\) \|\| path\.join\(ROOT, 'docs\/audits\/content-audit-ledger\.json'\)/)
})
