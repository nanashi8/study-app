import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { auditLearnerJapanese, jsxTextLineJoins } from '../scripts/audit-learner-japanese.mjs'

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8')

const SHARED_RESULT_ENTRIES = [
  '../src/screens/VocabStudy.jsx',
  '../src/screens/VocabQuiz.jsx',
  '../src/screens/PhraseStudy.jsx',
  '../src/screens/PhraseQuiz.jsx',
  '../src/screens/ListeningQuiz.jsx',
  '../src/screens/DictationPlay.jsx',
  '../src/screens/GrammarQuiz.jsx',
]

const DEDICATED_RESULT_SURFACES = [
  ['../src/screens/MathSolve.jsx', /if \(finished\)/],
  ['../src/screens/WritingPlay.jsx', /if \(finished && completedResult\)/],
  ['../src/screens/WritingGrammarReview.jsx', /if \(finished\)/],
  ['../src/screens/Diagnostic.jsx', /phase === 'result'/],
  ['../src/screens/KotenStudy.jsx', /if \(done\)/],
  ['../src/screens/KotenQuiz.jsx', /if \(done\)/],
  ['../src/screens/KotenInterpretationQuiz.jsx', /if \(done\)/],
  ['../src/screens/KotenGrammarStudy.jsx', /if \(done\)/],
  ['../src/screens/KotenGrammarQuiz.jsx', /if \(done\)/],
  ['../src/screens/KotenCultureStudy.jsx', /if \(done\)/],
  ['../src/screens/KotenCultureQuiz.jsx', /if \(done\)/],
  ['../src/screens/KanbunStudy.jsx', /if \(done\)/],
  ['../src/screens/KanbunQuiz.jsx', /if \(done\)/],
  ['../src/screens/KanbunKundokuQuiz.jsx', /if \(done\)/],
  ['../src/screens/KanbunReadingQuiz.jsx', /if \(done\)/],
  // 2026-12-23、会話表現の会話を終えたときの結果（requests/2026-12-23-conversation-story.json）。
  ['../src/screens/ConversationPlay.jsx', /if \(finished\)/],
]

const RESULT_COPY_FORBIDDEN = /最新が[「『]|今回の間隔アップ|長期定着(?:へ|への)到達|復習の段階|復習段階|定着段階|記憶段階|よく覚えた段階|覚えている見込み|忘れやすさの予測|復習しない場合の予測|覚え具合|復習期限|期限前の語|今日が期限|次の期限|語が期限|優先度/u

test('学習者向け日本語は画面・部品・自動生成文を全件監査する', async () => {
  const result = await auditLearnerJapanese()

  // 2026-09-26、つづりが似た語の語源（src/data/lookalike-*.js・src/lib/lookalikeOrigins.js・
  // src/components/LookalikeOrigins.jsx）を足して 5ファイル増えた。
  // 2026-09-27、ログイン画面（src/screens/Login.jsx）とログイン・保存の表示を外して 1ファイル減った。
  // 2026-09-28、画面下部の枠（読み上げ・出題・単語帳の登録先）で6ファイル増えた（src/components/StudyMix.jsx・
  // src/components/WordBookSlot.jsx・src/lib/cardSpeechPanel.js・src/lib/studyDock.js・src/lib/studyMix.js・src/lib/wordBookSlot.js）。
  // 2026-09-28、形は似ているが元の語がちがう語のまとまり（src/data/lookalike-forms.js・src/lib/lookalikeForms.js）で
  // 2ファイル増えた（画面の文言を持つのは src/lib/lookalikeForms.js）。
  // 2026-09-29、数学の入試演習で画面・部品・lib が7ファイル（src/screens/MathExam.jsx・MathExamUnit.jsx・
  // MathExamSolve.jsx・src/components/MathAnswerPad.jsx・MathExamFigure.jsx・src/lib/mathExam.js・mathExamLog.js）、
  // 問題データが11ファイル（src/data/math-exam.js と src/data/math-exam/ の10ファイル）増えた。
  // 2026-09-29、名作に親しむを全文表示にして、画面・部品・lib が3ファイル増えた（src/components/LiteratureFullText.jsx・
  // LiteratureSentenceSheet.jsx・src/lib/literature-sentence-analysis.js・punctuation-notes.js の4つを足し、
  // src/components/LiteratureSceneNavigator.jsx を外した）。ソース全体は、文ごとの台帳（literature-sentences.js・
  // literature-classics-notes.js・literature-structures/ の8ファイル）を足し、英語名作の古い全文の場面ファイル・
  // 訳の修正台帳（src/data/literature-full-text/ の12ファイル）を外して、差し引き1ファイル増えた。
  // 2026-09-30、中学の社会・理科で画面・部品・lib が10ファイル（src/screens/SubjectHome.jsx・SubjectUnit.jsx・
  // SubjectStudy.jsx・SubjectQuiz.jsx・SubjectPractice.jsx・Credits.jsx・src/components/SubjectFigure.jsx・
  // SubjectText.jsx・src/lib/subjectPractice.js・subjectText.js）、単元と出典のデータが12ファイル
  // （src/data/subjects/ の11ファイルと src/data/credits.js）増えた。
  // 2026-09-30、自作カード（テンプレート・教科・カテゴリー・CSV）で画面・部品・lib が9ファイル増えた（src/lib/customCards.js・
  // customLibrary.js・customEntryForm.js・customCardsCsv.js・src/components/CustomCardForm.jsx・CustomCardItems.jsx・
  // CustomCardsEntry.jsx・src/screens/CustomCardStudy.jsx・CustomCardQuiz.jsx）。
  // 2026-09-30、自作カードの編集（選んだカードの移動・統合・削除）で2ファイル増えた（src/lib/customCardsEdit.js・
  // src/components/CustomCardEdit.jsx）。
  // 2026-09-30、社会・理科の要点と演習の図で、図を描く部品が8ファイル（src/components/SubjectDiagrams.jsx・
  // SubjectScienceDiagrams.jsx・SubjectGeographyDiagrams.jsx・SubjectHistoryDiagrams.jsx・SubjectCivicsDiagrams.jsx・
  // SubjectMapReadingDiagrams.jsx・SubjectMapFigures.jsx・SubjectClimateFigure.jsx）、図のデータと計算が3ファイル
  // （src/data/subjects/figureKinds.js・figureMath.js・projection.js）増えた。語句の解説の書き直しで、読みの辞書
  // （src/data/subjects/readings.js）に印旛沼・滝沢馬琴・原敬の3語（語と読みで6表記）を足した。
  // 同じ日、全102単元を読み直して、読み方が特別な地名・人名・用語の77語を読みの辞書に足し（語と読みで154表記）、
  // カタカナで読む6語の読みをカタカナにし、出典の1件（国勢調査）と直した文で、教材の日本語が 232966 から 233134 になった。
  // 2026-10-01、疑問詞・関係詞の語の「文の中での働き」で、働きのデータ（src/data/word-grammar-roles.js）と
  // 働きの欄の部品（src/components/GrammarRoles.jsx）の2ファイルが増え、画面の文言が7表記（重複なし5）、
  // 教材の日本語が 233134 から 233340 になった（requests/2026-10-01-wh-word-grammar-roles.json）。
  // 2026-10-01、社会・理科の図表の充実で、図を描く部品が6ファイル（src/components/SubjectFigureKinds.jsx・
  // SubjectScienceParts.jsx・SubjectBiologyDiagrams.jsx・SubjectChemistryDiagrams.jsx・SubjectPhysicsDiagrams.jsx・
  // SubjectEarthDiagrams.jsx）と、図を押して大きく見る部品が1ファイル（src/components/SubjectFigureZoom.jsx）増えた。
  // 足した図・図の読み方・出典と、読みがなの辞書の5語（高句麗・百済・長宗我部・象潟・泉北）で、学習者画面の日本語が
  // 17565 から 18346 に、ソース全体が 233340 から 235558 になった（requests/2026-10-01-subject-figure-enrich.json）。
  // 2026-10-02、辞書の検索で、ほかの意味で当たった語の行に当たった意味の見出し（「ほかの意味」「文の中での働き」）を
  // 出したので、学習者画面の日本語が 18346 から 18348 に、ソース全体が 235558 から 235560 になった（重複なしは変わらない。
  // requests/2026-10-02-dictionary-search-other-senses.json）。
  // 2026-10-02、「語の成り立ち」の見出しが2回続けて出ないよう、部品（EtymologyBlock）の本文の箱の見出しを外したので、
  // 学習者画面の日本語が 18348 から 18347 に、ソース全体が 235560 から 235559 になった（重複なしは変わらない。
  // requests/2026-10-02-etymology-heading-once.json）。
  // 2026-10-02、古典単語・古典文法の重要度とコースから最難関をなくして難関に統合したので、最難関の段の名前
  // （古典単語と古典文法で「最難関大学」「最難関」を2つずつ）と最難関コースの名前・短い名前・説明の7表記が消え、
  // ソース全体が 235559 から 235552 になった（学習者画面の日本語は、古典単語のトップの説明の言い換えだけなので変わらない。
  // requests/2026-10-02-koten-level-merge.json）。
  // 2026-10-07、学習の記録の保存先を IndexedDB にし、保存できなかったときの知らせを出したので、保存の部品
  // （src/lib/appStorage.js）・知らせ（src/components/SaveFailureNotice.jsx）・読み戻しを待つ部品
  // （src/components/StoreReady.jsx）の3ファイルが増え、知らせの見出しと続け方の5表記（重複なし4）で、学習者画面の日本語が
  // 18347 から 18352 に、ソース全体が 235552 から 235557 になった（requests/2026-10-07-study-save-quota.json）。
  // 2026-10-08、英単語の解説の文に出る英単語をリンクにして意味を添えたので、解説の部品（src/components/ExplainedText.jsx）と
  // 文の分け方（src/lib/explanationWords.js。言語名・助詞などの見分けに日本語を持つ）の2ファイルが学習者画面に、
  // 添える意味の台帳（src/data/explanation-words.js）がソース全体に増えた。学習者画面の日本語が 18352 から 18376
  // （重複なし 13713 から 13722）に、ソース全体が 235557 から 237094 になった（requests/2026-10-08-explanation-word-links.json）。
  // 2026-10-09、熟語の級の上書き（src/data/phrase-levels-override.js）と中学の基本熟語155件（src/data/phrases-junior-core.js）の
  // 2ファイルが増え、ソース全体が 829 から 831 ファイル・237094 から 237116 になった（requests/2026-10-09-reference-list-level-caps.json）。
  // 2026-10-09、長文の単語まとめの単語の一覧を共通のスワイプ一覧にし、詳細の案内・空のときの文の6表記（重複なし3）で、
  // 学習者画面の日本語が 18376 から 18382 に、ソース全体が 237116 から 237122 になった（requests/2026-10-09-reading-summary-swipe.json）。
  // 2026-10-09、読解の準備を本文に合わせ、準備の読解ルールを読解画面から作る部品（src/lib/readingPrepRules.js）が学習者画面に、
  // 本文に出る熟語を足す台帳（src/data/reading-prep-phrase-additions.js）がソース全体に増えた。読解ルールの段の見出し・
  // 重点語ケースの入口と一覧・あらすじの書き直し・13語のほかの意味などで、学習者画面の日本語が 18382 から 18405
  // （重複なし 13725 から 13736）に、ソース全体が 831 から 833 ファイル・237122 から 237197 になった
  // （requests/2026-10-09-reading-prep-alignment.json）。
  // 2026-10-13、教科書から単語追加の読み取りで日本語も読み、実在しない英単語を出さないようにした。英語の単語表を読む部品
  // （src/lib/englishWordList.js）が増え、確かめられなかった文字の欄・不確かの印・読み違いを直した印・日本語の行の
  // 読み直しの知らせ・出典の1件（英単語の確かめ）などで、学習者画面の日本語が 18405 から 18417（重複なし 13736 から 13747）に、
  // ソース全体が 833 から 834 ファイル・237197 から 237212 になった（requests/2026-10-13-camera-ocr-japanese.json）。
  // 2026-10-14、教科書から単語追加の読み取りを、写真の下ごしらえ（src/lib/ocrImage.js）・2つのエンジンで読んでまとめる手順
  // （src/lib/ocrEngine.js）・文脈で読み分ける部品（src/lib/ocrContext.js）に分けたので、学習者画面とソース全体のファイルが3つずつ
  // 増えた（日本語の表記の数は、日本語の行の読み直しの知らせを外して変わらない。requests/2026-10-13-camera-ocr-japanese.json）。
  // 2026-10-14、教科書から単語追加の読み取りエンジンを Tesseract から PaddleOCR に置きかえ、モデルの表（src/lib/ocrModels.js）が
  // 増えた。Tesseract の進み具合の知らせ（エンジンの起動・準備など）をまとめて、学習者画面の日本語が 18421 から 18418（重複なし
  // 13747 から 13745）に、ソース全体が 838 から 839 ファイルになった。出典ページにモデルの1件（写真の文字の読み取り）を足して、ソース全体の
  // 日本語は 237223 のまま（requests/2026-10-14-camera-ocr-hard-photos.json）。
  // 2026-10-16、自作カードの Excel 入出力の漏れを直したので（CSV のカテゴリーの設定の列・上限5,000件・切り捨ての知らせ・
  // 区切りと括弧の書き方・テンプレート変更の置き換え、一覧の100枚ずつの表示、学習の記録のファイル保存と読み込み）、
  // 学習者画面の日本語が 18418 から 18445（重複なし 13745 から 13769）に、ソース全体の日本語が 237223 から 237250 になった
  // （requests/2026-10-16-custom-cards-excel-io-audit.json）。
  // 2026-10-18、本物の Excel で確かめた結果に合わせ、Excel の「CSV」（Shift_JIS）で保存したファイルの知らせ・
  // 列の書き方の2項目（保存の形・数字や日付に見える欄）・知らせの見出しの言い換えで、学習者画面の日本語が 18445 から 18450
  // （重複なし 13769 から 13774）に、ソース全体の日本語が 237250 から 237255 になった（同じ依頼台帳）。
  // 2026-10-20、どこからも読み込まれていなかった部品3つ（BattleOpponentStandingActor・BattleStageBackdrop・HeroPortrait）と
  // src/lib のモジュール3つ（etymologyCompanions・etymologyMeaning・reading-phrase-review）を消したので、学習者画面が 359 から 353、
  // ソース全体が 839 から 833 ファイルになり、学習者画面の日本語が 18450 から 18359（重複なし 13774 から 13687）に、
  // ソース全体の日本語が 237255 から 237164 になった（画面には出ていなかった文字列。requests/2026-10-20-remove-unused-files.json）。
  // 2026-10-21、熟語・構文の詳細シートを部品（components/PhraseDetailSheet.jsx）に切り出し、単語の熟語・構文カードに級と「説明」を足したので、
  // 学習者画面が 353 から 354、ソース全体が 833 から 834 ファイルになり、学習者画面の日本語が 18359 から 18358（重複なし 13687 から 13688）に、
  // ソース全体の日本語が 237164 から 237163 になった（requests/2026-10-21-word-phrase-cards.json）。
  // 2026-10-22、数学を手で計算せずに方針を選んで解く形にした。画面・部品・lib は、穴埋めと数字キーの部品
  // （src/components/MathFillIn.jsx・MathAnswerPad.jsx）を外し、方針の段の部品（src/components/MathExamApproach.jsx・
  // src/lib/mathExamApproach.js）を足して 354 のまま。ソース全体は、方針の段のデータ（src/data/math-exam-approach.js と
  // その9ファイル・src/data/math-guided-approach.js とその5ファイル）を足し、穴埋め・3択の説明の台帳
  // （src/data/math-fill-notes.js・math-choice-notes.js）を外して 834 から 848 ファイルになった。学習者画面の日本語は
  // 解答欄・目安時間・答え方の決まりの文を消し、誘導問題の「わからない」を共通の部品にして 18358 から 18343（重複なし 13688 から 13685）に、ソース全体の日本語は
  // 方針の段・考え方・手がかり・選択肢の説明を足して 237163 から 244924 になった（requests/2026-10-22-math-no-hand-calc.json）。
  // 2026-10-22、自作カードの「写真から作る」で、画面（src/components/CustomCardPhoto.jsx）・教科書から単語追加と共通の写真を読む部品
  // （src/components/PhotoOcrPicker.jsx）・候補の作り方（src/lib/customCardsPhoto.js）の3ファイルが増え、学習者画面が 354 から 357、
  // ソース全体が 848 から 851 ファイルになった（requests/2026-10-22-custom-cards-photo-ocr.json）。
  // 2026-10-24、続き表示のボタンを共通の部品（src/components/LoadMoreButton.jsx）にし、下までスクロールしたら押さなくても
  // 続きを足すようにしたので、学習者画面が 357 から 358 ファイルになった（requests/2026-10-24-load-more-on-scroll.json）。
  // 2026-10-25、数学の歴史のテストの画面を外して 358 から 357 ファイルになった
  // （requests/2026-10-25-math-history-remove-quiz.json）。
  // 2026-10-26、単語カードの級の印を共通の部品（src/components/WordLevelBadge.jsx）にして語源カードにも出したので、
  // 357 から 358 ファイルになった（requests/2026-10-26-etymology-word-levels.json）。
  // 2026-10-26、品詞バッジを似た語のカードでも使うため共通の部品（src/components/PosBadge.jsx）に分けて、358 から 359 ファイルになった
  // （requests/2026-10-26-lookalike-word-cards.json）。
  // 2026-10-26、使い分けカードを関連語の欄からつなぐ部品（src/components/UsageGuideLink.jsx）と、カードを語・熟語から引く
  // src/lib/usageGuides.js で 359 から 361 ファイルになった（requests/2026-10-26-usage-guide-cards.json）。
  // 2026-10-28、基礎長文の画面2つ（src/screens/BasicReading.jsx・BasicReadingLesson.jsx）と src/lib/basicReading.js で
  // 361 から 364 ファイルになった（requests/2026-10-28-basic-reading.json）。
  // 2026-10-28、基礎長文の一文の構文解説の部品（src/lib/basicReadingSentence.js）で 364 から 365 ファイルになった
  // （requests/2026-10-28-basic-reading-sentence-detail.json）。
  // 2026-10-29、基礎長文の読解の準備の画面（BasicReadingPrep.jsx）で 366 ファイルになった。
  // 同じ日、本文の1文を押せる部品（SentenceTap.jsx）で 367 ファイルになった。
  // 2026-11-02、写真の読み取りを専用のページと別スレッドへ移した（src/lib/ocrPage.js・ocrPageBridge.js・ocrWorker.js・
  // ocrWorkerClient.js）ので 371 ファイルになった（requests/2026-11-02-photo-ocr-dense-page-crash.json）。
  // 2026-11-03、写真の読み取りを1から組み直し、前後処理を自分で書いた部品（src/lib/ocrPipeline.js）で 372 ファイルになった（同じ依頼台帳）。
  // 2026-11-04、読み取りで変化形・熟語を引く部品（src/lib/ocrWordForms.js・ocrPhrases.js）で 374 ファイルになった
  // （requests/2026-11-03-ocr-forms-and-phrases.json）。
  // 2026-11-04、出典のページ（src/screens/Credits.jsx・src/data/credits.js）を消して（利用者の指示「出典の表示を削除しなさい」）、学習者画面が 374 から 373 ファイルになった。
  // 2026-11-10、英単語・熟語のカードを暗記と辞書・一覧の詳細で同じ部品（src/components/WordStudyCard.jsx・
  // PhraseStudyCard.jsx）にして 375 ファイルになった（requests/2026-11-10-detail-uses-study-card.json）。
  // 2026-11-13、文法の実力診断の画面（src/screens/GrammarDiagnostic.jsx）と部品（src/lib/grammarDiagnostic.js）で 377 ファイルになり、
  // 学習者画面の日本語が 18611 から 18689（重複なし 13833 から 13897）に、ソース全体が 923 から 925 ファイル・288941 から 289019 になった
  // （requests/2026-11-13-grammar-diagnostic-in-app.json）。同じ日、回ごとの履歴の文で 18714（重複なし 13920）・ソース全体 289044 になった。
  // 2026-11-26、変化形の欄（src/components/WordInflections.jsx）と台帳を読みほどく部品（src/lib/wordInflections.js）で
  // 379 ファイルになった（requests/2026-11-26-word-inflections.json）。
  // 2026-11-26、変化形の発音（src/lib/inflectionSpeech.js）と文法の「語形変化」（src/lib/inflectionQuiz.js・
  // src/components/GrammarInflectionDivision.jsx・src/screens/InflectionStudy.jsx）で 383 ファイルになった
  // （requests/2026-11-26-inflection-speech-and-quiz.json）。
  // 2026-11-27、語形変化を約5語の活用表の3か所の空所を埋める問題にまとめた部品（src/components/InflectionTableExercise.jsx）で
  // 384 ファイルになった（requests/2026-11-27-inflection-table-quiz.json）。
  // 2026-12-01、史料と地形図の図の部品（src/components/SubjectSourceFigures.jsx）で 385 ファイルになった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-03、天気図の部品（src/components/SubjectWeatherMap.jsx）で 386 ファイルになった（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-03、要点の黒塗りの部品（src/components/SubjectMaskedText.jsx）と切り分け（src/lib/subjectPointMask.js）で
  // 388 ファイルになった（requests/2026-12-03-subject-point-blackout.json）。
  // 2026-12-05、現代文のコースの切り替えの部品（src/components/GendaiCourseSwitch.jsx）で 393 ファイルになった（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-07、英語の長文の本文を4段（①単語 ②直訳 ③SVOC ④和訳）で読む部品（src/components/LayeredReadingText.jsx）を足し、
  // 一文の構文解説の窓（ReadingSentenceDetail.jsx）と文を押す部品（SentenceTap.jsx）を消して、学習者画面のファイルは 393 のまま
  // （requests/2026-12-07-reading-layered-views.json）。
  // 2026-12-07、6段の部品（src/components/ReadingSteps.jsx）で 394 になった（requests/2026-12-07-reading-scroll-taller.json）。
  // 2026-12-07、段落解説の共通の部品（src/components/ParagraphGuides.jsx）で 395 になった（requests/2026-12-07-reading-cases-and-guides.json）。
  // 2026-12-08、国語アプリのホーム（src/screens/KokugoHome.jsx）で 396 になった（requests/2026-12-08-kokugo-app.json）。
  // 2026-12-08、現代文の問題ごとの図解の部品（src/components/GendaiDiagram.jsx）で 397 になった（requests/2026-12-08-gendai-instant-answers-diagrams.json）。
  // 2026-12-08、数学の単元の考え方と用語集（src/data/math-unit-guide.js）で 398 になった（requests/2026-12-08-math-unit-three-steps.json）。
  // 2026-12-08、長文の④文型で文の入れ子を示す部品（src/components/NestedRoleSentence.jsx）と組み立て（src/lib/nested-role-layout.js）で
  // 400 になった（requests/2026-12-08-reading-svoc-nested.json）。
  // 2026-12-08、英単語・熟語の一覧の行に出す語源（src/lib/catalogRowOrigin.js）で 401 になった（requests/2026-12-08-catalog-tools-dock.json）。
  // 2026-12-09、一覧を確認の見え方を端末に保つ部品（src/lib/catalogMemory.js・src/lib/useRememberedCatalog.js）の2ファイルが
  // 増えて 403 になった。どちらも画面に出す日本語は持たない（requests/2026-12-09-catalog-state-persist.json）。
  // 2026-12-09、一覧から開く暗記の部品（src/lib/catalogStudy.js・src/components/CatalogStudySwitch.jsx）で 405
  // （requests/2026-12-09-catalog-detail-to-study.json）。
  // 2026-12-09、一覧の行に渡す操作を行ごとに変わらない関数にする部品（src/lib/useRowCallback.js）で 406
  // （requests/2026-12-09-catalog-performance.json）。
  // 2026-12-09、行を20行ずつ描き足す部品（src/lib/useProgressiveCount.js）で 407（requests/2026-12-09-catalog-scroll-jank.json）。
  // 2026-12-10、数学の単元ページ①の道具箱に足した道具の図（src/components/MathUnitTools.jsx）で 408
  // （requests/2026-12-10-math-learn-article.json）。
  // 2026-12-10、英作文のテーマ別の分岐の処理（src/lib/writingBranch.js）で 409（requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-11、英単語・熟語のスペルのテストの画面（src/screens/SpellingQuiz.jsx）と問題・入口の部品
  // （src/lib/spellingPuzzle.js・src/lib/spellingQuiz.js）で 412（requests/2026-12-11-vocab-test-meaning-spelling.json）。
  // 2026-12-11、国語の語彙の画面4つと部品1つ（KokugoVocabHome・KokugoVocab・KokugoVocabStudy・KokugoVocabQuiz・KokugoVocabParts）で 417（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-11、長文の④文型のつなぎの語の目印を決める部品（src/lib/discourse-markers.js。画面に出す日本語は持たない）で 418
  // （requests/2026-12-10-discourse-marker-prototype.json）。
  // 2026-12-11、新しい版を自分から確かめて読み込み直す部品（src/lib/appUpdate.js。画面に出す日本語は持たない）で 419
  // （requests/2026-12-11-app-update-check.json）。
  // 2026-12-11、現代文の本文のつなぎの語の記号と波線を描く部品（src/lib/discourseMarkDraw.js。画面に出す日本語は持たない）で 420
  // （requests/2026-12-11-gendai-discourse-marks.json）。
  // 2026-12-11、テストのスキップの行き先を決める部品（src/lib/quizSkip.js。画面に出す日本語は持たない）で 421
  // （requests/2026-12-11-quiz-skip-swipe.json）。
  // 2026-12-11、数学の入試の計算の画面2つ・部品1つ・lib 1つで 425（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-11、英単語・熟語のテストの答え合わせで選択肢の行が読む英語を決める部品（src/lib/quizChoiceSpeech.js。画面に出す日本語は持たない）で 426
  // （requests/2026-12-11-quiz-choice-speech.json）。
  // 2026-12-12、国語辞書の画面（src/screens/KokugoDictionary.jsx）と見出しの索引（src/lib/kokugoDictionary.js）で 428（requests/2026-12-12-kokugo-dictionary.json）。
  // 2026-12-12、国語辞書の読解の資料（src/lib/kokugoReadingReference.js）で 429（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
  // 2026-12-12、英作文の問題文を冊子のとおりに描く部品 src/components/WritingExamSheet.jsx を足して 430（requests/2026-12-12-writing-real-exam.json）。
  // 2026-12-12、英単語の苦手の語のすぐあとに派生語を続ける部品（src/lib/wordFamilyFollow.js）と印の部品（src/components/WordFamilyMark.jsx）で 432
  // （requests/2026-12-12-struggling-word-families.json）。
  // 2026-12-13、英作文の問題文を段で読む部品 WritingExamLayered.jsx と処理2つを足し、WritingExamSheet.jsx を消して 434（requests/2026-12-13-writing-exam-layers.json）。
  // 2026-12-13、上部バーのミュートの部品（src/lib/speechMute.js。画面に出す日本語は持たない）で 435（requests/2026-12-13-speech-mute.json）。
  // 2026-12-14、5語を含む短い英文の問題の部品（src/components/WordSentenceQuestion.jsx）と仕組み（src/lib/wordSentences.js）で 437
  // （requests/2026-12-14-five-word-sentences.json）。
  // 2026-12-15、効果音の部品（src/lib/soundEffects.js）と完了の音を鳴らす部品（src/components/CompletionSound.jsx）で 439
  // （requests/2026-12-15-sound-effects.json。ミュートの欄の4種類の名前は src/lib/speechMute.js に書いた）。
  // 2026-12-15、一覧を確認で選んで単語帳へ入れる部品（src/components/CatalogWordBookSelect.jsx）と教材と単語帳の種類の対応
  // （src/lib/catalogWordBook.js）で 441（requests/2026-12-15-catalog-select-word-book.json）。
  // 2026-12-15、単語帳の歯車の欄で入っている項目を1つずつ外す部品（src/components/WordBookItemList.jsx）と項目の並び
  // （src/lib/wordBookItems.js）で 443（requests/2026-12-15-word-book-remove.json）。
  // 2026-12-16、長文の②で押した語が開くまとまりと読み上げの文を決める部品（src/lib/readingTapGroup.js）で 444
  // （requests/2026-12-16-reading-words-retap-speech.json）。
  // 2026-12-17、同じ語源の単語の一覧の画面（src/screens/OriginWords.jsx）と本文の元の語を束へつなぐ部品（src/lib/etymologyOrigins.js）で 446
  // （requests/2026-12-17-etymology-origin-word-lists.json）。
  // 2026-12-17、長文の①準備の記号の見方の部品（src/components/SvocMarkGuide.jsx）と、その長文の実例・中心文を集める部品
  // （src/lib/markGuide.js）で 448（requests/2026-12-17-prep-mark-guide.json）。
  // 2026-12-17、起動を軽くするため入口から分けた部品（一覧の入れ物・メニューのボタン・後から読む処理の2つ・空の診断の記録・
  // 自動出題の種類）で 454（requests/2026-12-17-faster-startup-loading.json）。
  // 2026-12-18、学習者画面のファイルが 454 から 455 になった（requests/2026-12-18-reading-entry-genre.json：長文の一覧のカードのジャンル名・語数と要点の確認・本文を読むの部品 src/components/ReadingEntryParts.jsx、ジャンル名の表 src/data/reading-genres.js）。
  // 2026-12-18、要点のページに①準備と同じ読み方の中身を載せる src/lib/readingKeyPointGuides.js を足して 456（requests/2026-12-18-reading-key-points-guides.json）。
  // 2026-12-18、講師の解説・文の役割・パラグラフリーディングの部品 src/components/ReadingInstructorSections.jsx で 457（同じ依頼）。
  // 2026-12-18、④文型の段落ごとの読み方の src/lib/svocReadingGuide.js と部品 src/components/SvocReadingGuide.jsx で 459
  // （requests/2026-12-18-reading-key-points-no-spoiler.json）。
  // 2026-12-18、記号を④文型と同じ図形で描く部品 src/components/MarkFigure.jsx と src/lib/markTextParts.js で 461
  // （requests/2026-12-18-key-points-mark-figures.json）。
  // 2026-12-18、現代文の読解の要点・①準備・③構造の部品（src/components/GendaiReadingParts.jsx・GendaiFigureMarks.jsx）、
  // 要点の画面（src/screens/GendaiKeyPoints.jsx）、印と構造の組み立て（src/lib/gendaiLogic.js）で 465（requests/2026-12-18-gendai-reading-structure.json）。
  // 2026-12-19、英単語・熟語の暗記の「確認」の書き取りで4ファイル（src/components/CardConfirmDrill.jsx・ConfirmDrillConsole.jsx・
  // src/lib/confirmDrill.js・confirmRounds.js）が増え、画面の文言が21表記（重複なし13）増えた（requests/2026-12-19-card-confirm-drill.json）。
  // 2026-12-20、言い換えを追う図解の部品（src/components/ParaphraseTrail.jsx）と英語のルールの図（src/data/reading-rule-figures.js）で +2、
  // 「本文で使うと」のデータ（src/data/reading-rule-applications.js）を消して -1（requests/2026-12-20-reading-method-with-marks.json）。
  // 2026-12-22、最初の一覧を待たせないよう教材の登録表を分けた3ファイル（src/lib/learningContentCore.js・learningContentSubjects.js・
  // learningContentBuilders.js）、裏の先読み（catalogWarmup.js）、音の準備（useMarkSoundReady.js）で +5（requests/2026-12-22-catalog-response-regression.json）。
  // 2026-12-22、暗記の「10語を含む文章」の下線のない語も押すと意味が出るように、語を押す部品を長文と共通のファイルに分け
  // （src/components/TapWords.jsx）、意味を引く src/lib/wordSentenceGlosses.js を足して +2（requests/2026-12-22-passage-word-tap.json）。
  // 2026-12-28、単語カードの「発音のしくみ」の欄（src/components/PronunciationGuide.jsx）と39語の台帳（src/data/pronunciation-guides.js）で +1（requests/2026-12-16-pronunciation-guide-prototype.json）。
  assert.equal(result.learnerFiles, 1 + 454 + 1 + 1 + 1 + 2 + 2 + 4 + 4 + 2 - 1 + 5 + 2
    // 2026-12-27、読み込み直しても途中から続ける仕組み（src/lib/sessionResume.js・useSessionResume.js）で +2（requests/2026-12-27-resume-after-update.json）。
    + 2
    // 2026-12-25、和英辞書の画面（src/screens/WaeiDictionary.jsx）と、見出しの切り出し・索引（src/lib/waeiHeads.js・waeiDictionary.js）で +3（requests/2026-12-25-waei-dictionary.json）。
    + 3
    // 2026-12-23、会話表現の画面3つ（src/screens/Conversation.jsx・ConversationPlay.jsx・ConversationExpressions.jsx）と、進み方・記録の形（src/lib/conversationStory.js・conversationStoryState.js）で 5 増えた（requests/2026-12-23-conversation-story.json）。
    // 2026-12-24、英文を見分けて長文の本文と同じ大きさの指定を返す src/lib/englishText.js で +1（requests/2026-12-24-english-text-size.json）。
    + 5 + 1
    // 2026-12-25、中学の語の語法（src/data/word-usage-junior.js・src/lib/wordUsageRule.js・src/components/WordUsageRule.jsx）と
    // own の参考書の項目・問題3問（requests/2026-12-25-junior-word-usage-cards.json）。
    + 2
    // 2026-12-25、学習の記録をファイルに保存する・開く src/lib/progressFile.js で +1（requests/2026-12-25-progress-save-file.json）。
    + 1
    // 2026-12-26、参考にした入試の表示〔参考：◯◯〕（ExamReference.jsx・examReferences.js・表のデータ4ファイル）と、英作文のテーマ別21題の書き直しなど（requests/2026-12-26-copyright-and-exam-credit.json）。
    + 2
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（src/data/grammar-exam/）と、解く部品 src/components/GrammarExamQuestion.jsx・文法の入口の「入試」の区分で +1（requests/2026-12-26-grammar-exam-questions.json）。
    + 1
    // 2026-12-27、文法の「なぜ」の説明（src/data/grammar-whys/ の10ファイル・部品 src/components/GrammarWhys.jsx・src/lib/grammarWhyKey.js）で（requests/2026-12-27-grammar-why-explanations.json）。
    + 2
    // 2026-12-27、社会・理科の実力診断の画面（src/screens/SubjectDiagnostic.jsx）と部品（src/lib/subjectDiagnostic.js・subjectDiagnosticRecord.js・subjectDiagnosticEmpty.js）で +4（requests/2026-12-27-junior-subject-diagnostic.json）。
    + 4
    // 2026-12-27、漢文の読解12編60問の画面・部品・本文と、竪点の表示（requests/2026-12-27-university-exam-gaps.json）。
    + 3
    // 2026-12-28、国語の縦書きの部品（src/lib/verticalText.js・src/components/VerticalScroll.jsx・VerticalPage.jsx）で（requests/2026-12-28-kokugo-vertical-app.json）。
    + 3
    // 2026-12-30、実力診断を通しで出し、途中で中断しても弱点を見られるようにした画面の部品と処理（src/components/DiagnosticStopButton.jsx・src/lib/diagnosticRun.js）で（requests/2026-12-30-diagnostic-straight-through.json）。
    + 2
    // 2027-01-02、iPhone アプリの差し替えの部品（src/lib/iosApp.js）と、アプリ用の保存・起動の失敗の文、ポリシーとサポートへのリンクで（requests/2027-01-02-iphone-app.json）。
    + 1)
  // 2026-10-14、リスニングの本文の話者名に人物（女性・男性・男の子・女の子）を添える台帳（src/data/listening-speaker-roles.js）と
  // 話者名の部品が増え、学習者画面の日本語が 18417 から 18421 に、ソース全体が 834 から 835 ファイル・237212 から 237223 になった
  // （接尾辞カード -al を2枚に分けた見出し・意味・由来の3件をふくむ。requests/2026-10-14-content-observations-fix.json）。
  // 2026-10-22、単語の熟語・構文カードの「説明」の文字を外したので、学習者画面の日本語が 18343 から 18342 に、
  // ソース全体の日本語が 244924 から 244923 になった（requests/2026-10-22-word-phrase-card-layout.json）。
  // 同じ日、自作カードの「写真から作る」の画面の文（入口・候補の理由の知らせ・登録の知らせ・テンプレートごとの分け方の案内）で、
  // 学習者画面の日本語が 18342 から 18467（重複なし 13685 から 13770）に、ソース全体の日本語が 244923 から 245048 になった
  // （写真を読む部品は教科書から単語追加から移したので、移した文は数が変わらない。requests/2026-10-22-custom-cards-photo-ocr.json）。
  // 2026-10-23、自作カードの品詞・級・分野に「ー」を足した。級の表示の文字（級ー）と選択欄で学習者画面の日本語が 18469 から 18472（重複なし 13772 から 13774）
  // ソース全体の日本語は 6 増える（requests/2026-10-23-custom-card-unset-attrs.json）。
  // 2026-10-22、社会アプリに高校の地理総合・歴史総合を足した。冊の切り替えと出題傾向の画面の文で学習者画面の日本語が 18467 から 18469
  //（重複なし 13770 から 13772）に、教材のファイル（src/data/subjects の geoSogo・hisSogo 計16本）でソース全体が 851 から 867 ファイル・
  // 日本語が 245048 から 258252 になった（requests/2026-10-22-high-school-social.json）。
  // 2026-10-25、数学の歴史のテストの画面と、目次・話のテストの入口・間違えた問題のやり直しの文を外して、
  // 学習者画面の日本語が 18472 から 18430（重複なし 13774 から 13756）になった（requests/2026-10-25-math-history-remove-quiz.json）。
  // 2026-10-25、数学の誘導問題と入試演習を方針の3択から計算の経過の穴埋めにした。方針の段の部品（MathExamApproach.jsx・
  // mathExamApproach.js）を外し、穴埋めの部品（src/components/MathWork.jsx・src/lib/mathWork.js）を足したのでファイル数は変わらず、
  // 学習者画面の日本語が 18430 から 18426（重複なし 13756 から 13752）になった（requests/2026-10-25-math-work-fill.json）。
  // 2026-10-26、使い分けカードの「このカードで比べる語」と行のボタン「使い分けカード：」で 18426 から 18428 になった。
  // 2026-10-28、基礎長文の画面の文とメニュー・英語アプリの入口で 18428 から 18516 になった（requests/2026-10-28-basic-reading.json）。
  // 同じ日、基礎長文の学習画面に一文の構文解説を開く案内と文の移動を足して 18516 から 18523 になった。
  // 2026-10-29、基礎長文の読解の準備（テーマの読み方50本・単語と熟語の入口）を足し、本文の画面から単語の欄を移して 18583 になった。
  // 2026-11-02、写真を読む部品の文を関数へ移した（見える文は変わらない）ので、三つの数が 1 ずつ減った（requests/2026-11-02-photo-ocr-dense-page-crash.json）。
  // 2026-11-02、写真の読み取りを専用のページ（src/lib/ocrPage.js）へ移し、ページの文言と知らせ（文字認識エンジンを準備中…・
  // 読み取った文字を整えています…・やめる など）を足した（requests/2026-11-02-photo-ocr-dense-page-crash.json）。
  // 2026-11-04、読み取りで変化形・熟語を引く部品と、2画面の熟語の候補・単語帳にある候補の切り替えの文で 18589 から 18639
  // （重複なし 13810 から 13834）に、ソース全体の日本語が 258423 から 258473 になった（requests/2026-11-03-ocr-forms-and-phrases.json）。
  // 2026-11-04、出典のページ（src/screens/Credits.jsx・src/data/credits.js）を消して（利用者の指示「出典の表示を削除しなさい」）、学習者画面の日本語が 18639 から 18631 になった。
  // 2026-11-09、カタカナ語のヒントに「使う場面：」の行を足して（requests/2026-11-09-loanword-scenes.json）、18631 から 18632 になった。
  // 2026-11-10、暗記カードと辞書ページ・熟語の詳細で別々に書いていたカードの文を共通の部品1つにまとめ、
  // 辞書ページの分野の欄に見出し「分野」を足して 18605 になった（requests/2026-11-10-detail-uses-study-card.json）。
  // 2026-11-10、一文の構文解説の M を修飾語・修飾句・修飾節に呼び分ける変更（10-29 に作り、作業ツリーに残っていたもの）を公開版に載せて、
  // 学習者画面の日本語が 18605 から 18611 になった（requests/2026-10-29-modifier-word-phrase-clause.json）。
  // 2026-11-19、src/lib/cardSpeech.js の正規表現 ENGLISH_NOTE の中の ' を \u0027 にした。この ' で引用符の組がずれ、
  // コードの切れ端9件を日本語の文として数えていた（見える文は変わらない。requests/2026-11-19-meaning-speech-kana.json）。
  // 2026-11-26、変化形の欄（見出し・3単現などの行の名前・数えない名詞などの一言）と台帳の注意書きで、学習者画面の日本語が
  // 18705 から 18735（重複なし 13908 から 13926。解説の検査から外す印「変化形」3つをふくむ）に、台帳・部品の3ファイルでソース全体が 926 から 929 ファイル・
  // 297738 から 297960 になった（requests/2026-11-26-word-inflections.json）。
  // 同じ依頼で、語形変化のタブ・行・学習ページ・問題の説明の文で 18735 から 18915（重複なし 13926 から 14027）に、
  // 発音記号の台帳・誤答の台帳をふくむ6ファイルでソース全体が 929 から 935 ファイル・297960 から 298290 になった。
  // 2026-11-26、英和辞書の結果の行に「変化形」と「went は go の過去形」の文を足して 18920（重複なし 14029）、
  // ソース全体が 298295 になった（requests/2026-11-26-dictionary-inflection-lookup.json）。
  // 同じ依頼で、表の問題の文・空所ごとの解説・表の種類と級の行の文で 18920 から 18954（重複なし 14029 から 14051）、
  // ソース全体が 935 から 936 ファイル・298295 から 298329 になった。
  // 2026-11-27、不規則に変化する語の型ごとの表・行・学習の表の文で 18954 から 18989（重複なし 14051 から 14073）、
  // ソース全体が 298329 から 298364 になった（requests/2026-11-27-irregular-forms.json）。
  // 2026-11-27、一覧を確認の件数の行を3つの部品で共通の内訳（CatalogRecordCounts）にし、3か所の「学習済・テスト済 n/m」の文を
  // 内訳の1つの部品にまとめて 18989 から 18987 になった（requests/2026-11-27-catalog-narrowed-counts.json）。
  // 2026-11-27、一覧を確認の上の部分を2段にまとめ、3つのタブの「済み/母数」の文と、条件の長い文（〜で絞り込んだ・〜に一致する）を
  // 短い条件（narrowedScope）にして 18987 から 18983 になった（requests/2026-11-27-catalog-top-compact.json）。
  // 演習の「文で書く」形と語句テストの「書いて答える」の文言を足して 19010 になった（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、史料と地形図の図の部品の文言（地図記号の名前など）で 19012 になった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、単元のページの「資料で学ぶ」の一覧と、演習の「資料　設問 k／n」の文言で 19042 になった（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、天気図の部品の文言（天気図・高・低）で 19045 になった（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-03、要点の黒塗りの文言（黒塗りで確かめる・全部見る・全部隠すなど）で 19052 になった（requests/2026-12-03-subject-point-blackout.json）。
  // 2026-12-04、高校の物理の座標の図（SketchFigure）の名前の既定「図」で 19053 になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 2026-12-04、現代文のルールのカードから「使う合図」の欄をなくして 19122 になった（requests/2026-12-04-gendai-objective.json）。
  // 2026-12-05、現代文の2コースの切り替え・入試の型の見出し・資料・抜き出しの入力欄の文言で 19129 になった（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-07、一文の構文解説の窓をなくし本文の4段にして、19129 から 19090 になった（同じ依頼台帳）。
  // 2026-12-07、6段にまとめて下の大きなボタン・上の操作の文を減らし、19090 から 19076 になった（同じ依頼台帳）。
  // 2026-12-07、下部の枠の「段」（名前と切り替えの名前）で 19078 になった（requests/2026-12-07-reading-steps-in-dock.json）。
  // 2026-12-07、段の名前を ②語句・④文型・⑥問題 にして（SVOC が日本語の文型になり）19079（requests/2026-12-07-reading-step-labels.json）。
  // 2026-12-07、長文の問題を選ぶとすぐ答え合わせにし、答え合わせのボタンと案内の文を入れかえて 19078（requests/2026-12-07-reading-instant-check.json）。
  // 2026-12-07、重点語ケースと意味の窓をなくし、段落解説を共通の部品にして 19074（requests/2026-12-07-reading-cases-and-guides.json）。
  // 2026-12-08、国語アプリのホームと、古文・漢文・現代文の名前・メニューの行で 19082（requests/2026-12-08-kokugo-app.json）。
  // 2026-12-08、現代文のその場の答え合わせの案内と図解の部品（図解・要点）で 19085（requests/2026-12-08-gendai-instant-answers-diagrams.json）。
  // 2026-12-08、現代文の解説を閉じる・開くボタンで 19088（requests/2026-12-08-gendai-explanation-collapse.json）。
  // 2026-12-08、数学の単元ページの3段（学ぶこと・例題・問題演習）の文言で 19099（requests/2026-12-08-math-unit-three-steps.json）。
  // 2026-12-08、重点語の表示をなくし、④文型の入れ子の表示（役割・節と句の名前、M の修飾語・修飾句・修飾節）で 19127（requests/2026-12-08-reading-svoc-nested.json）。
  // 2026-12-08、並び替えの「この語順でも正解」と、選択肢のない並び替えの解説の見出し「語順の解説」で 19129（requests/2026-12-08-word-order-unique-answer.json）。
  // 2026-12-08、並び替えを入試の整序の形（文の一部だけを並べる）にした並べる欄の案内「ここに下の単語を順に置こう」で 19130（同じ依頼台帳）。
  // 2026-12-08、長文の入口のカードの準備・本文のボタンと語数・項目数の表示をなくし、④文型を押して開く形（札・押す案内）にして 11 減り 19119
  // （requests/2026-12-08-reading-svoc-rows.json）。
  // 2026-12-08、一覧を確認の操作を画面下部の枠の「一覧」へまとめ（表示中・一覧の表示としぼり込み・閉じる）、英単語・熟語の行に語源・ポイントの印を足して 19129（requests/2026-12-08-catalog-tools-dock.json）。
  // 2026-12-09、社会・理科の単元の要点の黒塗りの操作を画面下部の枠の「黒塗り」へ移し（欄の名前・切り替えの名前・黒塗りの前の案内）、19133（requests/2026-12-09-subject-mask-in-dock.json）。
  // 2026-12-09、④文型の語を押すと入れ子の文型を開く・閉じる（語の読み上げ名）で 19136（requests/2026-12-09-svoc-tap-toggles-nesting.json）。
  // 2026-12-09、一覧から開く暗記の切替（「一覧｜暗記」・読み上げ名・知らせの文）で 19156（requests/2026-12-09-catalog-detail-to-study.json）。
  // 2026-12-09、似た語の欄の同じ語源・遠い親戚・別の語源の説明文を消して 19155（requests/2026-12-09-lookalike-kind-guide.json）。
  // 2026-12-09、語源の学ぶ画面のしぼった範囲の操作を画面下部の枠へ移して 19162（requests/2026-12-09-roots-dock-duplicate.json）。
  // 2026-12-10、数学の単元ページ①を読み物（見出し・年表・コラム・まとめ・読む時間）と道具箱（道具の札・確かめの道具の図の文字・
  // はじめの値にもどす）にして 19215（requests/2026-12-10-math-learn-article.json）。
  // 2026-12-10、④文型の M の名前を働きの名前（M副詞節（時）・M形容詞節（主格）など）にし、副詞節の種類の名前の表・関係詞節の格・
  // 理由と原因の意味を足し、修飾語・修飾句・修飾節の名前を消して 19258（requests/2026-12-10-svoc-modifier-kinds.json）。
  // 2026-12-10、英作文のテーマ別を入試の自由英作文の分岐に作り直し、旧14題の段の画面と単元の知識の文を外して新しい画面にして
  // 表記が25減り、重複なしが16減った（requests/2026-12-10-writing-reorder-exam.json）。
  // 2026-12-11、英単語・熟語のスペルのテストの画面の文と、入口の「意味テスト」「スペルテスト」・読み上げ名・進み具合の帯の名前で 19304
  // （requests/2026-12-11-vocab-test-meaning-spelling.json）。
  // 2026-12-11、国語の語彙の画面・部品・表の文言で 19442（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-11、長文の④文型のつなぎの語の目印の出し入れのボタン（記号・二重下線・全て）と、目印を決める部品の役割の名前で 19460
  // （requests/2026-12-10-discourse-marker-prototype.json）。
  // 2026-12-11、逆接を話の流れが変わる表現だけにして、譲歩の節を although などに限る判定の文字 '譲歩' が増えて 19461
  //（requests/2026-12-11-example-paren-contrast-flow.json）。
  // 2026-12-11、現代文の本文の記号・括弧・波線の出し入れのボタン（記号・括弧・波線・全て）で 19465（requests/2026-12-11-gendai-discourse-marks.json）。
  // 2026-12-11、国語の語彙の段を中学・高校の2つにし、大学入試の段の名前と説明の文が減って 19464（requests/2026-12-11-kokugo-vocab-high-expand.json）。
  // 2026-12-11、スペルの問題で違う文字を選んだときの「不正解として記録します」「ざんねん…」「n回選びました」の文を消して 19459（requests/2026-12-11-spelling-no-mistake-message.json）。
  // 2026-12-11、現代文の本文の記号・括弧・波線の出し入れを画面下部の枠の「記号」へ移し（欄の名前・読み上げ名・案内の文）、19463
  // （requests/2026-12-11-gendai-marks-dock.json）。
  // 2026-12-11、スペルの問題の「わからない」の隣にヒントのボタンを足して 19464（requests/2026-12-11-spelling-hint-button.json）。
  // 2026-12-11、英単語・熟語のテスト3画面（意味の英単語・意味の熟語・スペル）の下のボタンの「スキップ」で 19467（requests/2026-12-11-quiz-skip-swipe.json）。
  // 2026-12-11、数学の入試の計算の画面（一覧・解く画面・一手の部品）と入口・結果の文、3色バーの数え方で 19550（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-11、英単語・熟語のテストの答え合わせの選択肢の行の発音ボタンの名前（選択肢の発音）で 19551（requests/2026-12-11-quiz-choice-speech.json）。
  // 2026-12-12、英作文のテーマ別を構成・書き出し・内容を選ぶ形にし、入口の一覧・練習・結果・文法別の練習から飾りの帯と重なる説明を外して
  // 19509（requests/2026-12-12-writing-compose-choices.json）。
  // 2026-12-12、国語辞書の画面（見出し・検索の欄・絞り込み・詳しい欄・行き先のボタン）と、見出しの種類・欄の名前で 19555
  // （requests/2026-12-12-kokugo-dictionary.json）。
  // 2026-12-12、国語辞書の読解の資料（用例・テーマの資料・テーマ別の一覧・本文に出てくる語・読み方を使う問題）で 19592
  // （requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
  // 2026-12-12、英作文のテーマ別で書き出しの語と内容を1画面で選ぶようにし（案内の文・「内容から書き出す」を足し、「書き出し：」の行を外す）、
  // 19593（requests/2026-12-12-writing-start-word-choice.json）。
  // 2026-12-12、英作文のテーマ別の候補を模範解答の文（和訳つき）にし、「意味を見る」と書き出しの語の案内の文を外して 19591
  // （requests/2026-12-12-writing-model-tree.json）。
  // 2026-12-12、英作文の問題文の部品の文言（問題文を見る・書き出し・注）で 19594（requests/2026-12-12-writing-real-exam.json）。
  // 2026-12-12、派生語の印の文（「の派生語」「苦手の語の派生語」）で 19596（requests/2026-12-12-struggling-word-families.json）。
  // 2026-12-13、英作文の問題文を段で読む部品の文言（段の名前・問題文の段・書き出し）で 19610（requests/2026-12-13-writing-exam-layers.json）。
  // 2026-12-13、英語の長文の④文型の目印の出し入れに「波線」のボタンを足して 19611（重複なしは現代文の「波線」と同じ文で変わらない。
  // requests/2026-12-13-english-emphasis-wavy.json）。
  // 2026-12-13、④文型と現代文の本文の出し入れに「赤」（キーセンテンスの背景）のボタンを足して 19613（現代文の案内の文は書きかえ。
  // requests/2026-12-13-key-sentence-red.json）。
  // 2026-12-13、上部バーのミュートのボタンの名前（「音を消す」「音を出す」）で 19615（requests/2026-12-13-speech-mute.json）。
  // 2026-12-14、5語を含む短い英文の問題の部品の文言（案内・和訳・覚えた／まだ・正解の数・わからない）と仕組みの止め文で 19637
  // （requests/2026-12-14-five-word-sentences.json）。
  // 2026-12-15、ミュートの欄の4種類の名前と説明・「すべて消す」「すべて鳴らす」・「音の切り替え」の文言で 19649（ボタンの名前
  // 「音を消す」「音を出す」は外した。requests/2026-12-15-sound-effects.json）。
  // 2026-12-15、まちがえた語の答え合わせに添える下の級の土台の語の欄（見出し「下の級の土台の語」と、印の「土台の語」）で 19650
  // （requests/2026-12-15-lower-level-family-first.json）。
  // 2026-12-15、似た語の欄を「語源解説」の箱（語源・違いの行）にし、古い前置きと行ごとの説明を外して 2 減った
  // （requests/2026-12-15-lookalike-origin-summary.json）。
  // 2026-12-15、画面下部の枠の「出題」に文章の問題の差し込みの切り替え（表示名「文章 オン／オフ」と読み上げ名）を足して 2 増えた
  // （英文の問題の文言の「5語」「英文」は「10語」「文章」に書きかえ。requests/2026-12-15-ten-word-passages.json）。
  // 同じ切り替えをメニューの設定（見出し・説明・切り替えの名前・行の短い名前）にも置いて 4 増えた。
  // 2026-12-15、一覧を確認で選んで単語帳へ入れる操作（選ぶ・全選択・全解除・選択中・空き・入れる・やめるの表示名と読み上げ名21、
  // 空きが足りない・全部入っているの知らせ2、選んでいる行の読み上げ名1、単位「語」1）で 25 増えた（requests/2026-12-15-catalog-select-word-book.json）。
  // 2026-12-15、長文の②語句の段で不定詞の to を押したカードの「この文では：」の文で 1 増えた（requests/2026-12-15-infinitive-usage-gloss.json）。
  // 2026-12-15、単語帳から外す操作（歯車の欄の「入っている項目を外す」・読み込み中・空の文、項目の行の読み上げ名と外した知らせ、
  // 一覧の「外す」の表示名と読み上げ名、まとめて外した・入っていないの知らせ）で 15 増えた（requests/2026-12-15-word-book-remove.json）。
  // 2026-12-15、つなぎの語の目印の判定（src/lib/discourse-markers.js）に、that is の that を外す条件のまとまりの種類の名前 '挿入' を足して 1 増えた
  // （画面に出る文ではない。requests/2026-12-15-ryecroft-literature.json）。
  // 2026-12-16、長文読解ルールのカードに「使う言葉」の見出しを足して 1 増えた（用語の名前と説明はルールのデータ。
  // requests/2026-12-16-reading-terms-prototype.json）。
  // 2026-12-16、長文読解ルールのカードに「本文で使うと」の欄（見出し・長文の場所・読み取れたこと）を足して 4 増えた
  // （中身はルールのデータ。requests/2026-12-16-rule-application-references.json）。
  // 同日、段落解説の欄に通し解説の見出し「当てはめたルール：」「分かったこと：」を足して 2 増えた
  // （中身は src/data/reading-paragraph-applications.js。requests/2026-12-16-rule-application-references.json）。
  // 2026-12-17、一覧を確認の全3部品（英単語・教材・ふつうの記録の一覧）に「再表示（同じ条件で最新の状態）」を足し、
  // 再表示した知らせ・空の一覧の「同じ条件で再表示」と、隠した行を戻した知らせの文を書きかえて 9 増えた
  // （requests/2026-12-17-catalog-refresh-latest.json）。
  // 2026-12-17、長文の読解チェックの設問の和訳を答える前から質問の真下に出し、答え合わせの欄の見出し「設問の和訳」を消して 1 減った
  // （和訳の中身は設問のデータ。requests/2026-12-17-reading-check-question-ja.json）。
  // 2026-12-17、語の成り立ちの元の語から開く同じ語源の単語の一覧の画面（src/screens/OriginWords.jsx。見出し・言語がないときの「語の部品」・
  // この語だけの知らせ・暗記とテストのボタンと読み上げ名・暗記とテストの題・カードへの入口・一覧の説明と行の名前・見つからないときの文）で 28 増えた
  // （requests/2026-12-17-etymology-origin-word-lists.json）。
  // 2026-12-17、長文の①準備の記号の見方（src/components/SvocMarkGuide.jsx の見出し・説明・欄の名前・数の文・ボタンと、
  // src/lib/markGuide.js の注釈の文。記号ごとの解説の中身は src/data/mark-guide.js）で 22 増えた（requests/2026-12-17-prep-mark-guide.json）。
  // 2026-12-17、自作カードの作成・編集・削除の操作を画面下部の枠の「編集」の欄にまとめ（欄の名前・見出し行の文・折り返しの印つきのボタンの名前・
  // 分類を開く入口の名前・画面下部を指す案内）、本文のボタンを消して 8 増えた（requests/2026-12-17-custom-cards-dock.json）。
  // 2026-12-17、講師の目の監査で、①準備の実例に読み方の一言（src/lib/markGuide.js の ▷◁・▷・◁・◯・⬜︎・This is because の型の文と
  // 物語での書き分け）と「前の文」の見出しを足して 23 増えた（requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
  // 2026-12-17、起動を軽くするため一覧を出すときに読むようにした入れ物の「一覧を読み込み中…」と、後から読む処理を読む前に
  // 呼んだときの例外の文で 2 増えた（メニューのボタンの文は別のファイルへ移しただけ。requests/2026-12-17-faster-startup-loading.json）。
  // 2026-12-18、「場面の束から読む」を読解の要点に置きかえた（場面の束の画面・部品と準備の欄の文言を外し、読解の要点の画面・入口4か所の文言を足した）ので、学習者画面の日本語が 19794 から 19779 になった（requests/2026-12-18-reading-key-points.json）。
  // 2026-12-18、学習者画面の日本語が 19779 から 19782 になった（requests/2026-12-18-reading-entry-genre.json：長文の一覧のカードのジャンル名・語数と要点の確認・本文を読むの部品 src/components/ReadingEntryParts.jsx、ジャンル名の表 src/data/reading-genres.js）。
  // 2026-12-18、読解の要点の一覧の画面（見出し・説明・組と級のタブの名前）と、長文を読む・基礎長文・名作に親しむの上の入口のカード3枚（見出し・説明）を
  // 長文のリストと重なるのでなくし、名作の英語のカードの「原文◯語」をジャンル名・語数の部品にして、学習者画面の日本語が 19782 から 19766 になった
  // （requests/2026-12-18-reading-key-points-merge.json）。
  // 2026-12-18、要点のページに①準備と同じ読み方の中身（テーマの読み方・読解ルールの欄の見出しと説明・問題で学ぶ・記号の見方）を載せて 9 増えた
  // （requests/2026-12-18-reading-key-points-guides.json）。
  // 2026-12-18、要点のページの講師の解説・文の役割・パラグラフリーディングの見出しと、講師のひとことの見出しで 5 増えた
  // （中身は src/data のデータ。requests/2026-12-18-reading-key-points-guides.json）。
  // 2026-12-18、要点のページを読む前の道具だけにし（主張・流れ・キーポイント・講師の解説の止まる文・文の役割の文を外す）、
  // ④文型の段落ごとの読み方・文ごとの講師の一言・⑤の主張・⑥の設問の解き方の見出しを足して 3 増えた
  // （requests/2026-12-18-reading-key-points-no-spoiler.json）。
  // 2026-12-18、「講師：」「講師のひとこと：」の札を消して 2 減った（見出しは言いかえ。requests/2026-12-18-remove-instructor-labels.json）。
  // 2026-12-18、英米の学校で教える読み方の道具の見出しと説明で 2 増えた（requests/2026-12-18-reading-terms-us-uk-review.json）。
  // 2026-12-18、現代文の読解の要点のページ・①準備・③構造・ルールの図・一覧のカードの2つのボタン・押した語の意味のカードの見出しと説明で 75 増えた
  // （中身の文は src/data/gendai のデータ。requests/2026-12-18-gendai-reading-structure.json）。
  // 2026-12-18、社会・理科の分かりにくい図の書き直しで、図の部品に書いた名前（SDGs の17の目標の名前・ハザードマップの凡例・
  // 三権分立など関係図の矢印の名前・都市の構造や水の電気分解のモデルの図の文字など）で 84 増えた（requests/2026-12-18-subject-figure-clarity.json）。
  // 2026-12-18、長文の②語句の段の道具「下線と意味」（開いた語の下線と意味をまとめて隠す・出す）で 1 増えた
  // （requests/2026-12-18-reading-gloss-visibility.json）。
  // 2026-12-25、会話表現の自分の応答を色分けして解説を全部に付けた文言と、回答欄の固定で +6（requests/2026-12-25-conversation-answer-colors.json）。
  // 2026-12-25、会話表現の題・進み具合・終わるを画面下部の枠の「会話」の欄へ移し、欄の名前と読み上げ名で +3（requests/2026-12-25-conversation-dock.json）。
  // 2026-12-25、まちがえた語に添える基本の語の欄を全見出し語へ広げ、見出しを「土台の語」「同じ語源のやさしい語」「意味の近いやさしい語」に
  // 分け、共通の元の語の行（「どちらも…から来た語」）を足して +3（requests/2026-12-25-base-word-for-every-word.json）。
  // 2026-12-27（diagnostic-round-advice）：実力診断の区切りの終わりに、弱点・あやふやの単元と次に確かめる単元の見出し2つを足した：+ 2。
  // 2026-12-28、単語カードの「発音のしくみ」の欄（src/components/PronunciationGuide.jsx）と39語の台帳（src/data/pronunciation-guides.js）で +15（requests/2026-12-16-pronunciation-guide-prototype.json）。
  assert.equal(result.learnerJapaneseEntries, 15 + 19650 + 3 + 3 - 2 + 2 + 4 + 25 + 1 + 15 + 1 + 1 + 4 + 2 + 9 - 1 + 28 + 22 + 8 + 23 + 2 - 15 + 3 - 16 + 9 + 5 + 3 - 2 + 2 + 75 + 84 + 1 + 2
    // 2027-01-01、並び替えの問題で、指示文と重なる「単語を押して、英文の先頭から組み立てよう」を消して -1（requests/2027-01-01-diagnostic-text-balance.json）。
    - 1
    // 2026-12-25、和英辞書の画面・ホーム・メニューの文言で +34（requests/2026-12-25-waei-dictionary.json）。
    + 34
    // 2026-12-18、②語句の段の道具「下線を消す」で 1、LayeredReadingText.jsx の消す処理の if の区切りでコードの断片が1つ多く分かれて 1、
    // 合わせて 2 増えた（学習者に見える文は「下線を消す」だけ。requests/2026-12-18-reading-gloss-clear.json）。
    + 2
    // 2026-12-19、暗記の文章の確認で、押せないボタンの文「10語すべてに覚えた／まだを付けます」を消し、残りの語数の文・
    // 「N語にまとめて付ける」「残りのN語にまとめて付ける」・ボタン「全部まだ／全部覚えた」を足して 4 増えた
    // （requests/2026-12-19-sentence-mark-all.json）。
    + 4 + 21
    // 2026-12-19、確認の書き取りの並べる画面に意味の黒塗りを置き、最後を「まだ」「覚えた」にして、
    // 「意味を思い出しながら並べよう」「N回の書き取りが終わりました」の分かれで 3 増えた（requests/2026-12-19-card-confirm-drill-meaning-each-round.json）。
    + 3
    // 2026-12-20、確認の意味を暗記カードと同じに全部の意味を「・」でつなぎ、その「・」で 1 増えた
    // （requests/2026-12-20-card-confirm-drill-study-meaning.json）。
    + 1
    // 2026-12-20、確認の書き取りの回と回の間の移り方（すぐ・1.5秒・3秒・次へを押す）を下部の枠とメニューの設定に置き、
    // 見出し・説明・「次へ（N回目）」などで 11 増えた（requests/2026-12-20-card-confirm-drill-flow-setting.json）。
    + 11
    // 2026-12-20、英語のルールのカードの「本文で使うと」の欄（見出し・読み取れたこと）と現代文のルールの画面の「このルールを使う問題」を消し、
    // 英語のルールの「図で確認」と解説の「言い換えを追う」（札の 設問・正解・第N文）を足して、差し引き 2 減った
    // （requests/2026-12-20-reading-method-with-marks.json）。
    - 2
    // 2026-12-22、暗記の文章で下線のない語も押せるように、語を押す部品を LayeredReadingText.jsx から TapWords.jsx へ分けた。見える文は減らず、コードとコメントの切れ端の数え方が変わって 9 減った（requests/2026-12-22-passage-word-tap.json）。
    - 9
    // 2026-12-23、会話表現の3画面の見出し・説明・ボタンの文と、場面の進み方の部品の文・メニューの行で 107 増えた（requests/2026-12-23-conversation-story.json）。
    + 107
    // 2026-12-24、会話表現に、相手の気持ち・気持ちの選択・仲が深まって開く場面・さそいの見出しと文、復習の会話の前置き5つ（src/lib/conversationStory.js）を足して 17 増えた
    // （requests/2026-12-23-conversation-flow-relations.json）。
    + 17
    // 2026-12-24、会話表現の答え合わせから解説の表示（表現の解説・3つの言い方のちがい）をなくして 4 減った（requests/2026-12-24-conversation-remove-explanations.json）。
    - 4
    // 2026-12-24、会話表現の会話を長くし、分かれ道と4択を入れた変更で 6 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 6
    // 2026-12-24、会話表現の滞在日をなくし、話題の会話40とつなぎ・範囲選び・続けた会話の結果を足した変更で 5 減った（requests/2026-12-24-conversation-endless-routes.json）。
    - 5
    // 2026-12-24、会話表現の選択肢511件を書き直し、進むボタンをなくしたので 1 減った（requests/2026-12-24-conversation-chat-flow.json）。
    - 1
    + 6
    // 2026-12-25、中学の語の語法（src/data/word-usage-junior.js・src/lib/wordUsageRule.js・src/components/WordUsageRule.jsx）と
    // own の参考書の項目・問題3問（requests/2026-12-25-junior-word-usage-cards.json）。
    + 9
    // 2026-12-25、数学の解く画面の選択肢を画面下部の欄に移し、欄の読み上げ名（いまの行の選択肢・次の一手の選択肢）・ヒントのボタンの読み上げ名・
    // 例題のヒントの注意を足し、「空所のある行 あとN行」を消して、差し引き 3 増えた（requests/2026-12-25-math-choices-bottom.json）。
    + 3
    // 2026-12-25、数学の「わからない」を1つの部品にまとめて選択肢と並べ、残りの空所の数の文をなくした（requests/2026-12-25-math-unknown-inline.json）。
    - 4
    // 2026-12-25、学習の記録の保存・読み込みの画面の文を書き直して -1（requests/2026-12-25-progress-save-file.json）。
    - 1
    // 2026-12-26、現代文の③構造に、読み取り方の欄の「ルール：」「読み取れること」と、主張の捉え方の見出し4つを足して +6
    // （中身の文は src/data/gendai のデータ。requests/2026-12-26-gendai-plain-text-structure.json）。
    + 6
    // 2026-12-26、問題提起・問いかけの◇の台帳・説明で +1（requests/2026-12-26-question-diamond-mark.json）。
    + 1
    // 2026-12-26、現代文の①準備の、◇の付く問いの読み方で +3（requests/2026-12-26-gendai-question-guide.json）。
    + 3
    // 2026-12-26、参考にした入試の表示〔参考：◯◯〕（ExamReference.jsx・examReferences.js・表のデータ4ファイル）と、英作文のテーマ別21題の書き直しなど（requests/2026-12-26-copyright-and-exam-credit.json）。
    + 1
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（src/data/grammar-exam/）と、解く部品 src/components/GrammarExamQuestion.jsx・文法の入口の「入試」の区分で +15（requests/2026-12-26-grammar-exam-questions.json）。
    + 15
    // 2026-12-27、漢語「江」の例文に当てる読み（江流・こうりゅう）で +2（requests/2026-12-27-rest-of-content-read.json）。
    + 2
    // 2026-12-27、実力診断の「すすめ方」に、入試に出る形の問題から先に出す説明を1文足した（requests/2026-12-27-grammar-exam-track-mix.json）。
    + 1
    // 2026-12-27、文法の「なぜ」の説明（src/data/grammar-whys/ の10ファイル・部品 src/components/GrammarWhys.jsx・src/lib/grammarWhyKey.js）で（requests/2026-12-27-grammar-why-explanations.json）。
    + 1
    // 2026-12-27、古文・漢文に、入試の問われ方をもとにした問題232問（短文解釈60・古典文法96・古典常識56・返り点20）とふりがなの読みを足した。
    + 296
    // 2026-12-27、現代文の大学入試コースに5本・28問を足した分
    + 18
    // 2026-12-27、社会・理科の実力診断の画面（始める画面・結果・弱点マップ・これまでの回）と入口の文で +90（requests/2026-12-27-junior-subject-diagnostic.json）。
    + 90
    // 2026-12-27、漢文の読解12編60問の画面・部品・本文と、竪点の表示（requests/2026-12-27-university-exam-gaps.json）。
    + 52
    // 2026-12-27、共通テストの形の長文4本（物語・複数の文書・下書きの直し・意見の読み比べ）を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 1
    // 2026-12-28、中学総合の表示名と、選択肢の長さ・正誤の組み合わせの偏りの直しで +2（requests/2026-12-28-subject-junior-combined.json）。
    + 2
    // 2026-12-28、会話表現を中断したときのまとめ（学んだ表現・言い直したい言い方・ぴったりに答えた会話・ここまでのまとめ）の文言で +20
    // （requests/2026-12-28-conversation-stop-summary.json）。
    + 20
    // 2026-12-28、単語画面の副題を、単語帳の入口がないときの文に分けて +1（requests/2026-12-28-word-book-tile-when-content.json）。
    + 1
    // 2026-12-28、国語の縦書きの、払う向き・抜き出しを書く欄の文で（requests/2026-12-28-kokugo-vertical-app.json）。
    + 6
    // 2026-12-28、選択肢に残っていた長さ・正誤・言い方の偏りの直し（requests/2026-12-28-choice-bias-remaining.json）。
    + 1
    // 2026-12-29、国語アプリ以下の全画面の縦書きで、行を払う向き（上・下）の文が横書きの文と分かれて +3、縦書きの窓の閉じるボタンで +1（requests/2026-12-29-kokugo-all-vertical.json）。
    + 4
   + 1
    // 2026-12-30、中学理科の文で書く296問を札を並べる形にした画面の文言と、札・使わない札の理由・順の考え方のデータ（src/data/subjects/science1Arrange.js・science2Arrange.js・science3Arrange.js・scienceArrangeForms.js）で（requests/2026-12-30-science-written-arrange-prototype.json）。
    + 18
    // 2026-12-30、社会の実力診断に高校地理・高校歴史の範囲を足した画面の文言と処理・出題数の表で（requests/2026-12-30-high-school-social-diagnostic.json）。
    + 17
    // 2026-12-30、英単語の暗記の「確認」に置いた発音ボタンの名前（この単語・確認の書き取り）で +2（requests/2026-12-30-confirm-drill-speak-button.json）。
    + 2
    // 2026-12-30、熟語・構文の「確認」の発音ボタンに渡す名前（この熟語・この構文・この表現）で +1（requests/2026-12-30-confirm-drill-speak-phrase.json）。
    + 1
    // 2027-01-01、「確認」のあいだ下部の「音声」の枠の英語を伏せて出す名前（この単語・この熟語など・◯◯の例文）で +3（requests/2027-01-01-confirm-drill-speech-panel-hide.json）。
    + 3
    // 2026-12-30、数学の単元ページの①を「生まれたきっかけ」「役に立つところ」の2つだけにして（requests/2026-12-30-math-learn-origin-use.json）。
    - 13
    // 2026-12-30、実力診断を通しで出し、途中で中断しても弱点を見られるようにした画面の文言と処理で（requests/2026-12-30-diagnostic-straight-through.json）。
    + 32
    // 2027-01-02、iPhone アプリの差し替えの部品（src/lib/iosApp.js）と、アプリ用の保存・起動の失敗の文、ポリシーとサポートへのリンクで（requests/2027-01-02-iphone-app.json）。
    + 8)
  // 2026-10-26、語源カード詳細と語根の一覧の単語の行に級の印（badgeFor）を足し、2画面の行の属性の並びが同じ文になったので、
  // 重複なしが 13752 から 13751 になった（見える文は変わらない。requests/2026-10-26-etymology-word-levels.json）。
  // 2026-10-26、似た語の行の「ほか◯語」を、語のカードの下のボタン「ほか◯語も見る」にした。文の数は同じで、
  // 重複なしが 13751 から 13752 になった（requests/2026-10-26-lookalike-word-cards.json）。
  // 同じく使い分けカードの2文で、重複なしが 13752 から 13754 になった（requests/2026-10-26-usage-guide-cards.json）。
  // 2026-11-04、出典のページ（src/screens/Credits.jsx・src/data/credits.js）を消して（利用者の指示「出典の表示を削除しなさい」）、重複なしが 13834 から 13830 になった。
  // 2026-11-09、カタカナ語のヒントの「使う場面：」で、重複なしが 13830 から 13831 になった（requests/2026-11-09-loanword-scenes.json）。
  // 2026-11-10、英和辞書の熟語の行をその場で開く詳細（使い方メモ・★ 単語帳から外す など）をやめ、暗記と同じカードを開く形にして 13829 になった。
  // 2026-11-10、一文の構文解説の M を修飾語・修飾句・修飾節に呼び分ける変更（10-29 に作り、作業ツリーに残っていたもの）を公開版に載せて、
  // 重複なしが 13829 から 13833 になった（requests/2026-10-29-modifier-word-phrase-clause.json）。
  // 2026-11-19、cardSpeech.js の引用符のずれを直し、コードの切れ端を数えなくなって重複なしが 13920 から 13908 になった
  // （ずれていた間は画面の4つの文も切れ端に含まれていた。requests/2026-11-19-meaning-speech-kana.json）。
  // 2026-11-27、一覧を確認の件数の行を共通の内訳の部品にまとめて、重複なしが 14073 から 14070 になった（requests/2026-11-27-catalog-narrowed-counts.json）。
  // 同じ依頼で、重複なしが 14070 から 14067 になった（requests/2026-11-27-catalog-top-compact.json）。
  // 2026-12-01、文で書く形と書いて答える語句テストの文言で、重複なしが 14067 から 14089 になった（requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、史料と地形図の図の部品の文言で、重複なしが 14089 から 14090 になった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、「資料で学ぶ」の一覧（資料の型の名前など）と演習の資料の文言で、重複なしが 14090 から 14108 になった（requests/2026-12-01-material-sets.json）。
  // 2026-12-03、天気図の部品の文言で 14109 になった（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-03、要点の黒塗りの文言で 14116 になった（requests/2026-12-03-subject-point-blackout.json）。
  // 2026-12-04、現代文のルールのカードから「使う合図」の欄をなくして 14146 になった（requests/2026-12-04-gendai-objective.json）。
  // 2026-12-05、現代文の2コースの文言で 14153 になった（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-07、同じ変更で 14153 から 14141 になった。
  // 2026-12-07、同じ変更で 14141 から 14132 になった。
  // 2026-12-07、同じ変更で 14134 になった。
  // 2026-12-07、同じ変更で 14135 になった。
  // 2026-12-07、同じ変更で 14129 になった。
  // 2026-12-08、国語アプリにまとめた変更で 14132 になった（requests/2026-12-08-kokugo-app.json）。
  // 2026-12-08、現代文のその場の答え合わせの案内と図解の部品で 14135（requests/2026-12-08-gendai-instant-answers-diagrams.json）。
  // 2026-12-08、現代文の解説を閉じる・開くボタンで 14137（requests/2026-12-08-gendai-explanation-collapse.json）。
  // 2026-12-08、数学の単元ページの3段の文言で 14147（requests/2026-12-08-math-unit-three-steps.json）。
  // 2026-12-08、同じ変更で 14161（requests/2026-12-08-reading-svoc-nested.json）。
  // 2026-12-08、並び替えの「この語順でも正解」「語順の解説」で 14163（requests/2026-12-08-word-order-unique-answer.json）。
  // 2026-12-08、並び替えの並べる欄の案内で 14164（同じ依頼台帳）。
  // 2026-12-08、同じ変更で 1 減り 14163（requests/2026-12-08-reading-svoc-rows.json）。
  // 2026-12-08、同じ変更で 14168（requests/2026-12-08-catalog-tools-dock.json）。
  // 2026-12-09、要点の黒塗りの操作を画面下部の枠の「黒塗り」へ移して、重複なしが 14168 から 14171 になった（requests/2026-12-09-subject-mask-in-dock.json）。
  // 2026-12-09、④文型の語を押して入れ子の文型を開く・閉じる読み上げ名で 14174（requests/2026-12-09-svoc-tap-toggles-nesting.json）。
  // 2026-12-09、一覧から開く暗記の切替で重なりのない文が 14185（requests/2026-12-09-catalog-detail-to-study.json）。
  // 2026-12-09、似た語の欄の説明文を消して重なりのない文が 14184（requests/2026-12-09-lookalike-kind-guide.json）。
  // 2026-12-09、語源の学ぶ画面のしぼった範囲の操作を画面下部の枠へ移して 14186（requests/2026-12-09-roots-dock-duplicate.json）。
  // 2026-12-10、数学の単元ページ①を読み物と道具箱にして 14236（requests/2026-12-10-math-learn-article.json）。
  // 2026-12-10、④文型の M の働きの名前（原因・対照・制限・格の名前など）で重なりのない文が 14243（requests/2026-12-10-svoc-modifier-kinds.json）。
  // 2026-12-11、英単語・熟語のスペルのテストの画面と入口の文で重なりのない文が 14253（requests/2026-12-11-vocab-test-meaning-spelling.json）。
  // 2026-12-11、④文型のつなぎの語の目印の出し入れのボタンと目印を決める部品で重なりのない文が 14319（requests/2026-12-10-discourse-marker-prototype.json）。
  // 2026-12-11、英単語・熟語のテストの入口の「意味テスト」「スペルテスト」を「意味」「スペル」にして（どちらもある文）、重なりのない文が 14317
  // （requests/2026-12-11-spelling-quiz-labels.json）。
  // 2026-12-11、現代文の本文の出し入れのボタンの「括弧」「波線」で重なりのない文が 14319（requests/2026-12-11-gendai-discourse-marks.json）。
  // 2026-12-11、スペルの問題で違う文字を選んだときの文を消して、重なりのない文が 14315（requests/2026-12-11-spelling-no-mistake-message.json）。
  // 2026-12-11、現代文の記号の出し入れを画面下部の枠の「記号」へ移した欄の名前と案内の文で、重なりのない文が 14317（requests/2026-12-11-gendai-marks-dock.json）。
  // 2026-12-11、数学の入試の計算の画面と入口・結果の文で、重なりのない文が 14379（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-11、答え合わせの選択肢の行の発音ボタンの名前（選択肢の発音）で、重なりのない文が 14380（requests/2026-12-11-quiz-choice-speech.json）。
  // 2026-12-12、英作文の画面を簡素にして、重複なしが 14380 から 14349 になった（requests/2026-12-12-writing-compose-choices.json）。
  // 2026-12-12、国語辞書の画面と見出しの種類・欄の名前で、重なりのない文が 14369（requests/2026-12-12-kokugo-dictionary.json）。
  // 2026-12-12、国語辞書の読解の資料で、重なりのない文が 14400（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
  // 2026-12-12、英作文の書き出しの語と内容を1画面で選ぶ形にして、重複なしが 14400 から 14401 になった（requests/2026-12-12-writing-start-word-choice.json）。
  // 2026-12-12、英作文の候補を模範解答の文にして、重複なしが 14401 から 14399 になった（requests/2026-12-12-writing-model-tree.json）。
  // 2026-12-12、英作文の問題文の部品の文言で、重なりなしが 14402（requests/2026-12-12-writing-real-exam.json）。
  // 2026-12-12、派生語の印の文（「の派生語」「苦手の語の派生語」）で 14404（requests/2026-12-12-struggling-word-families.json）。
  // 2026-12-13、英作文の問題文を段で読む部品の文言で、重なりなしが 14418（requests/2026-12-13-writing-exam-layers.json）。
  // 2026-12-13、上部バーのミュートのボタンの名前（「音を消す」「音を出す」）で、重なりなしが 14420（requests/2026-12-13-speech-mute.json）。
  // 2026-12-14、5語を含む短い英文の問題の部品の文言と仕組みの止め文で、重なりなしが 14435（requests/2026-12-14-five-word-sentences.json）。
  // 2026-12-15、ミュートの欄の種類の名前と説明などで、重なりなしが 14446（requests/2026-12-15-sound-effects.json）。
  // 2026-12-15、下の級の土台の語の欄の文言で、重なりなしが 14447（requests/2026-12-15-lower-level-family-first.json）。
  // 2026-12-15、出題の欄の文章の問題の切り替えの表示名と読み上げ名で、重なりなしが 14449（requests/2026-12-15-ten-word-passages.json）。
  // 同じ切り替えをメニューの設定にも置き、見出し（切り替えの名前と同じ）・説明・行の短い名前で 3 増えて 14452。
  // 2026-12-15、一覧を確認で選んで単語帳へ入れる操作の文言（25件のうち同じ文の重なりを除く）で、重なりなしが 14469
  // （requests/2026-12-15-catalog-select-word-book.json）。
  // 2026-12-15、不定詞の to のカードの「この文では：」の文で、重なりなしが 14470（requests/2026-12-15-infinitive-usage-gloss.json）。
  // 2026-12-15、単語帳から外す操作の文言（15件のうち、ほかの画面と同じ文を除く）で 9 増えて、重なりなしが 14479
  // （requests/2026-12-15-word-book-remove.json）。
  // 2026-12-16、長文読解ルールのカードの「使う言葉」と、中心文の赤の背景のボタンの名前「中心文」で、重なりなしが 14481
  // （requests/2026-12-16-reading-terms-prototype.json）。
  // 同日、ルールのカードの「本文で使うと」の欄で +3（requests/2026-12-16-rule-application-references.json）。
  // 同日、段落解説の欄の通し解説の見出し2つで +2（requests/2026-12-16-rule-application-references.json）。
  // 2026-12-17、一覧を確認の「再表示（同じ条件で最新の状態）」と、その知らせ・空の一覧のボタン、隠した行を戻した知らせで +7
  // （3部品で同じ文の重なりを除く。requests/2026-12-17-catalog-refresh-latest.json）。
  // 同日、長文の読解チェックの答え合わせの見出し「設問の和訳」を消して -1（設問の和訳は質問の真下へ。
  // requests/2026-12-17-reading-check-question-ja.json）。
  // 2026-12-17、同じ語源の単語の一覧の画面の文言（28件のうち、語根カードの画面と同じ文・同じ画面で重なる文を除く）で +12
  // （requests/2026-12-17-etymology-origin-word-lists.json）。
  // 2026-12-17、長文の①準備の記号の見方の文言（22件のうち、ほかの画面と同じ文を除く）で +21（requests/2026-12-17-prep-mark-guide.json）。
  // 2026-12-17、自作カードの操作を画面下部の枠の「編集」の欄にまとめた文言（新しい見出し行の文・ボタンの名前・案内）で +13
  // （requests/2026-12-17-custom-cards-dock.json）。
  // 2026-12-17、講師の目の監査で足した①準備の実例の読み方の一言と「前の文」で +23（requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
  // 2026-12-17、一覧を出すときに読む入れ物の「一覧を読み込み中…」と、後から読む処理の例外の文で +2
  // （requests/2026-12-17-faster-startup-loading.json）。
  // 2026-12-18、「場面の束から読む」を読解の要点に置きかえた（場面の束の画面・部品と準備の欄の文言を外し、読解の要点の画面・入口4か所の文言を足した）ので、重複なしが 14563 から 14560 になった（requests/2026-12-18-reading-key-points.json）。
  // 2026-12-18、重複なしが 14560 から 14562 になった（requests/2026-12-18-reading-entry-genre.json：長文の一覧のカードのジャンル名・語数と要点の確認・本文を読むの部品 src/components/ReadingEntryParts.jsx、ジャンル名の表 src/data/reading-genres.js）。
  // 2026-12-18、読解の要点の一覧の画面と、3つの一覧の上の入口のカードをなくして（長文のリストと重なるため）、重複なしが 14562 から 14554 になった（requests/2026-12-18-reading-key-points-merge.json）。
  // 2026-12-18、要点のページの読み方の中身のうち、準備の段にない文（読解ルールの欄の名前の文と名作の説明）で +2（requests/2026-12-18-reading-key-points-guides.json）。
  // 2026-12-18、講師の解説の見出しと、赤の文の呼び名をトピックセンテンスにした文で +6（requests/2026-12-18-reading-key-points-guides.json）。
  // 2026-12-18、要点のページを読む前の道具だけにし、④文型・⑤・⑥に読み方の解説を移して +5（requests/2026-12-18-reading-key-points-no-spoiler.json）。
  // 2026-12-18、「講師：」「講師のひとこと：」の札を消して -2（requests/2026-12-18-remove-instructor-labels.json）。
  // 2026-12-18、英米の学校で教える読み方の道具の見出しと説明で +2（requests/2026-12-18-reading-terms-us-uk-review.json）。
  // 2026-12-18、現代文の読解の要点・①準備・③構造・ルールの図・一覧のカードの見出しと説明で +54（requests/2026-12-18-gendai-reading-structure.json）。
  // 2026-12-18、社会・理科の分かりにくい図の書き直しで、図の部品に書いた名前（SDGs の目標の名前・凡例・関係図の矢印の名前など）で +69
  // （requests/2026-12-18-subject-figure-clarity.json）。
  // 2026-12-18、長文の②語句の段の道具「下線と意味」で 1 増えた（requests/2026-12-18-reading-gloss-visibility.json）。
  // 2026-12-25、会話表現の自分の応答を色分けして解説を全部に付けた文言と、回答欄の固定で +4（requests/2026-12-25-conversation-answer-colors.json）。
  // 2026-12-25、会話表現の題・進み具合・終わるを画面下部の枠の「会話」の欄へ移し、欄の名前と読み上げ名で +1（requests/2026-12-25-conversation-dock.json）。
  // 2026-12-25、まちがえた語が戻る基本の語の台帳（src/data/base-words.js）と、答え合わせの欄の文言で +3（requests/2026-12-25-base-word-for-every-word.json）。
  // 2026-12-27（diagnostic-round-advice）：実力診断の区切りの終わりに、弱点・あやふやの単元と次に確かめる単元の見出し2つを足した：+ 2。
  // 2026-12-28、単語カードの「発音のしくみ」の欄（src/components/PronunciationGuide.jsx）と39語の台帳（src/data/pronunciation-guides.js）で +12（requests/2026-12-16-pronunciation-guide-prototype.json）。
  // 2027-01-01、並び替えの問題で、指示文と重なる「単語を押して、英文の先頭から組み立てよう」を消して -1（requests/2027-01-01-diagnostic-text-balance.json）。
  assert.equal(result.learnerUniqueJapaneseEntries, -1 + 12 + 14479 + 3 + 1 + 2 + 3 + 2 + 7 - 1 + 12 + 21 + 13 + 23 + 2 - 3 + 2 - 8 + 2 + 6 + 5 - 2 + 2 + 54 + 69 + 1 + 2
    // 2027-01-01、「確認」のあいだ「音声」の枠に出す名前のうち、新しい文は「◯◯の例文」の1つ（requests/2027-01-01-confirm-drill-speech-panel-hide.json）。
    + 1
    // 2026-12-25、上の文言のうち重複しないもので +23（requests/2026-12-25-waei-dictionary.json）。
    + 23
    // 2026-12-18、「下線を消す」とコードの断片の分かれで 2 増えた（requests/2026-12-18-reading-gloss-clear.json）。
    + 2
    // 2026-12-19、暗記の文章の確認の押せないボタンの文を消し、残りの語数の文・まとめて付ける文2つ・ボタンの文で 4 増えた
    // （requests/2026-12-19-sentence-mark-all.json）。
    + 4 + 13
    // 2026-12-19、確認の書き取りの並べる画面に意味の黒塗りを置き、最後を「まだ」「覚えた」にして、
    // 「意味を思い出しながら並べよう」「N回の書き取りが終わりました」の分かれで 2 増えた（requests/2026-12-19-card-confirm-drill-meaning-each-round.json）。
    + 2
    // 2026-12-20、確認の書き取りの回と回の間の移り方（すぐ・1.5秒・3秒・次へを押す）を下部の枠とメニューの設定に置き、
    // 見出し・説明・「次へ（N回目）」などで 12 増えた（requests/2026-12-20-card-confirm-drill-flow-setting.json）。
    + 12
    // 2026-12-20、読解方法に図形を織り交ぜる改訂（英語のルールの「図で確認」と解説の「言い換えを追う」を足し、「本文で使うと」の欄とデータ・現代文の「このルールを使う問題」を消した差し引き）で 4 減った（requests/2026-12-20-reading-method-with-marks.json）。
    - 4
    // 2026-12-22、現代文のルール・図・解説・画面の欄の名前を言葉の決まり（マーク・タイトル・捉える・繰り返す など）にそろえたので 2 増えた（requests/2026-12-22-gendai-rule-wording.json）。
    + 2
    // 2026-12-22、暗記の文章で下線のない語も押せるように、語を押す部品を LayeredReadingText.jsx から TapWords.jsx へ分けた。見える文は減らず、コードとコメントの切れ端の数え方が変わって 11 減った（requests/2026-12-22-passage-word-tap.json）。
    - 11
    // 2026-12-23、会話表現の3画面の見出し・説明・ボタンの文などで 86 増えた（requests/2026-12-23-conversation-story.json）。
    + 86
    // 2026-12-24、同じ会話表現の文と、コードの切れ端の数え方の変わりで 16 増えた
    // （requests/2026-12-23-conversation-flow-relations.json）。
    + 16
    // 2026-12-24、会話表現の答え合わせから解説の表示（表現の解説・3つの言い方のちがい）をなくして 3 減った（requests/2026-12-24-conversation-remove-explanations.json）。
    - 3
    // 2026-12-24、会話表現の会話を長くし、分かれ道と4択を入れた変更で 3 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 3
    // 2026-12-24、会話表現の滞在日をなくし、話題の会話40とつなぎ・範囲選び・続けた会話の結果を足した変更で 9 減った（requests/2026-12-24-conversation-endless-routes.json）。
    - 9
    // 2026-12-24、会話表現の選択肢511件を書き直し、進むボタンをなくしたので 1 減った（requests/2026-12-24-conversation-chat-flow.json）。
    - 1
    + 4
    // 2026-12-25、中学の語の語法（src/data/word-usage-junior.js・src/lib/wordUsageRule.js・src/components/WordUsageRule.jsx）と
    // own の参考書の項目・問題3問（requests/2026-12-25-junior-word-usage-cards.json）。
    + 4
    // 2026-12-25、数学の解く画面の選択肢を画面下部の欄に移した文言（requests/2026-12-25-math-choices-bottom.json）。
    + 1
    // 2026-12-25、数学の「わからない」を1つの部品にまとめて選択肢と並べ、残りの空所の数の文をなくした（requests/2026-12-25-math-unknown-inline.json）。
    - 2
    // 2026-12-25、同じ書き直しで、重複なしは -1（requests/2026-12-25-progress-save-file.json）。
    - 1
    // 2026-12-26、現代文の③構造の読み取り方の欄の「ルール：」「読み取れること」と、主張の捉え方の見出し4つを足して +6（requests/2026-12-26-gendai-plain-text-structure.json）。
    + 6
    // 2026-12-26、現代文の①準備の、◇の付く問いの読み方で +1（requests/2026-12-26-gendai-question-guide.json）。
    + 1
    // 2026-12-26、参考にした入試の表示〔参考：◯◯〕（ExamReference.jsx・examReferences.js・表のデータ4ファイル）と、英作文のテーマ別21題の書き直しなど（requests/2026-12-26-copyright-and-exam-credit.json）。
    + 1
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（src/data/grammar-exam/）と、解く部品 src/components/GrammarExamQuestion.jsx・文法の入口の「入試」の区分で +6（requests/2026-12-26-grammar-exam-questions.json）。
    + 6
    // 2026-12-27、漢語「江」の例文に当てる読み（江流・こうりゅう）で +2（requests/2026-12-27-rest-of-content-read.json）。
    + 2
    // 2026-12-27、実力診断の「すすめ方」に、入試に出る形の問題から先に出す説明を1文足した（requests/2026-12-27-grammar-exam-track-mix.json）。
    + 1
    // 2026-12-27、文法の「なぜ」の説明（src/data/grammar-whys/ の10ファイル・部品 src/components/GrammarWhys.jsx・src/lib/grammarWhyKey.js）で（requests/2026-12-27-grammar-why-explanations.json）。
    + 1
    // 2026-12-27、古文・漢文に、入試の問われ方をもとにした問題232問（短文解釈60・古典文法96・古典常識56・返り点20）とふりがなの読みを足した。
    + 251
    // 2026-12-27、現代文の大学入試コースに5本・28問を足した分
    + 17
    // 2026-12-27、社会・理科の実力診断の画面・処理・入試の出題数の表で +42（requests/2026-12-27-junior-subject-diagnostic.json）。
    + 42
    // 2026-12-27、漢文の読解12編60問の画面・部品・本文と、竪点の表示（requests/2026-12-27-university-exam-gaps.json）。
    + 16
    // 2026-12-27、共通テストの形の長文4本（物語・複数の文書・下書きの直し・意見の読み比べ）を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 1
    // 2026-12-28、中学総合の表示名と、選択肢の長さ・正誤の組み合わせの偏りの直しで +1（requests/2026-12-28-subject-junior-combined.json）。
    + 1
    // 2026-12-28、会話表現を中断したときのまとめ（学んだ表現・言い直したい言い方・ぴったりに答えた会話・ここまでのまとめ）の文言で +17
    // （requests/2026-12-28-conversation-stop-summary.json）。
    + 17
    // 2026-12-28、単語画面の副題を、単語帳の入口がないときの文に分けて +1（requests/2026-12-28-word-book-tile-when-content.json）。
    + 1
    // 2026-12-28、国語の縦書きの、払う向き・抜き出しを書く欄の文で（requests/2026-12-28-kokugo-vertical-app.json）。
    + 6
    // 2026-12-28、選択肢に残っていた長さ・正誤・言い方の偏りの直し（requests/2026-12-28-choice-bias-remaining.json）。
    + 1
    // 2026-12-29、国語アプリ以下の全画面の縦書きで、行を払う向き（上・下）の文が横書きの文と分かれて（requests/2026-12-29-kokugo-all-vertical.json）。
    + 2
   + 1
    // 2026-12-30、中学理科の文で書く296問を札を並べる形にした画面の文言と、札・使わない札の理由・順の考え方のデータ（src/data/subjects/science1Arrange.js・science2Arrange.js・science3Arrange.js・scienceArrangeForms.js）で（requests/2026-12-30-science-written-arrange-prototype.json）。
    + 15
    // 2026-12-30、社会の実力診断に高校地理・高校歴史の範囲を足した画面の文言と処理・出題数の表で（requests/2026-12-30-high-school-social-diagnostic.json）。
    + 8
    // 2026-12-30、数学の単元ページの①を「生まれたきっかけ」「役に立つところ」の2つだけにして（requests/2026-12-30-math-learn-origin-use.json）。
    - 7
    // 2026-12-30、実力診断を通しで出し、途中で中断しても弱点を見られるようにした画面の文言と処理で（requests/2026-12-30-diagnostic-straight-through.json）。
    + 18
    // 2027-01-02、iPhone アプリの差し替えの部品（src/lib/iosApp.js）と、アプリ用の保存・起動の失敗の文、ポリシーとサポートへのリンクで（requests/2027-01-02-iphone-app.json）。
    + 7)
  // 2026-10-24、続き表示の共通の部品（src/components/LoadMoreButton.jsx）でソース全体が 867 から 868 ファイルになった
  // （requests/2026-10-24-load-more-on-scroll.json）。
  // 2026-10-25、数学の歴史のテストの画面と計算しない問いの検査を外して 868 から 867 ファイルになった。
  // 2026-10-26、単語カードの級の印の共通の部品（src/components/WordLevelBadge.jsx）で 867 から 868 ファイルになった。
  // 2026-10-26、品詞バッジの共通の部品（src/components/PosBadge.jsx）で 868 から 869 ファイルになった。
  // 2026-10-26、使い分けカードの台帳・部品・調査の道具（usage-guide-cards.js・usage-guides.js・usageGuides.js・UsageGuideLink.jsx）で 869 から 873 ファイルになった。
  // 2026-10-28、基礎長文の教材（src/data/basic-reading の6本）・画面2つ・lib で 873 から 882 ファイルになった。
  // 同じ日、基礎長文の構造台帳（src/data/basic-reading/structures の7本）と lib で 882 から 890 ファイルになった。
  // 2026-10-29、基礎長文の読み方（approaches.js）と準備の画面で 892 ファイルになった。
  // 同じ日、本文の1文を押せる部品（SentenceTap.jsx）で 893 ファイルになった。
  // 2026-11-02、写真の読み取りの専用のページと別スレッドの4ファイルで 897 ファイルになった。
  // 2026-11-03、写真の読み取りを組み直した部品（src/lib/ocrPipeline.js）で 898 ファイルになった。
  // 2026-11-04、読み取りで変化形・熟語を引く部品2つで 900 ファイルになった。
  // 2026-11-04、出典のページ（src/screens/Credits.jsx・src/data/credits.js）を消して（利用者の指示「出典の表示を削除しなさい」）、ソース全体が 900 から 898 ファイルになった。
  // 2026-11-04、地理探究・日本史探究の教材（src/data/subjects の geoTankyu・jhsTankyu の23本）で 898 から 921 ファイルになった
  // （requests/2026-11-04-high-school-social-tankyu.json）。
  // 2026-11-10、英単語・熟語のカードの共通の部品2つで 923 ファイルになった。
  // 2026-11-19、英単語の意味の読み上げの台帳（src/data/meaning-speech-kana.js）で 926 ファイルになった（requests/2026-11-19-meaning-speech-kana.json）。
  // 2026-11-28、中学の入試の段の問題の6ファイル（src/data/subjects の geographyExam.js など）で 936 から 942 ファイルになった
  // （requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、資料を読む問題のデータ3ファイル（src/data/subjects の geographyMaterial.js・historyMaterial.js・civicsMaterial.js）と
  // 史料と地形図の図の部品（src/components/SubjectSourceFigures.jsx）で 948 から 952 ファイルになった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、単元ごとの足した設問の数（src/data/subjects/materialAdded.js）で 953 ファイルになった（requests/2026-12-01-material-sets.json）。
  // 2026-12-01、語句の種類の台帳（src/data/subjects/termKinds.js）で 954 ファイルになった（requests/2026-12-01-term-quiz-same-kind.json）。
  // 2026-12-03、理科を入試の形で広げた教材（src/data/subjects の science1Added・science2Added・science3Added・scienceAddedDiagrams・
  // scienceAddedForms）と天気図の部品（src/components/SubjectWeatherMap.jsx）で 960 ファイルになった（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-03、前の評価用の入試9回の穴を埋めた理科の語句と問題（src/data/subjects/scienceGapFill.js）で 961 ファイルになった。
  // 2026-12-03、要点の書き足し（pointNotes.js と冊ごとの6ファイル）と黒塗りの部品・切り分けの2ファイルで 970 になった（requests/2026-12-03-subject-point-blackout.json）。
  // 2026-12-04、高校の物理（physics.js・physics1.js・physics02〜32.js の33ファイル）と化学（chemistry.js）の冊で 1004 になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 2026-12-04、高校の化学（chemistry01〜32.js の32ファイル）で 1036 になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の社会4冊の資料を読む問題（geoSogoMaterial.js など4ファイル）と要点の書き足し（pointNotesGeoSogo.js など4ファイル）で 1044 になった。
  // 同じ日、高校の6冊を広げた語句と問題（geoSogoAdded.js など6ファイル）と物理・化学の要点の書き足し（pointNotesPhysics.js・pointNotesChemistry.js）で 8 ファイル増えた（requests/2026-12-04-high-school-common-test-expand.json）。
  // 2026-12-05、社会の読みにくい語句の読み（src/data/subjects/socialTermReadings.js）で 1 ファイル増えた（requests/2026-12-05-social-term-furigana.json）。
  // 2026-12-05、社会・理科の選ぶ問題の誤りの選択肢の書き直し（src/data/subjects/choiceRewrites.js）で 1 ファイル増えた（requests/2026-12-05-choice-quality.json）。
  // 2026-12-05、社会・理科の選ぶ問題で決まり文句だった選択肢の説明の書き直し（src/data/subjects/noteRewrites.js）で 1 ファイル増えた（requests/2026-12-05-subject-content-audit.json）。
  // 2026-12-05、現代文の2コース（src/data/gendai の build.js・passages-ibaraki.js・passages-common.js・passages-private.js と
  // src/components/GendaiCourseSwitch.jsx）で 5 ファイル増えた（requests/2026-12-05-gendai-exam-courses.json）。
  // 2026-12-06、大学入試の定番の英熟語（src/data/phrases-exam-core.js）で 1 ファイル増えた（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-07、長文98本の直訳の台帳（src/data/reading-literal/ の98本と index.js）・キーポイント・熟語の表・意味を補う台帳・
  // 直訳を読みほどく部品・4段の部品で 104 増え、構文解説の窓と文を押す部品の 2 を消して、102 増えた（同じ依頼台帳）。
  // 2026-12-07、6段の部品で 1 増えた（requests/2026-12-07-reading-scroll-taller.json）。
  // 2026-12-07、段落解説の台帳（reading-paragraph-guides-more.js）と共通の部品で 2 増えた（同じ依頼台帳）。
  // 2026-12-08、国語アプリのホーム（src/screens/KokugoHome.jsx）で 1 増えた（requests/2026-12-08-kokugo-app.json）。
  // 2026-12-08、現代文の図解の台帳（src/data/gendai/diagrams.js）と図解の部品（src/components/GendaiDiagram.jsx）で 2 増えた（requests/2026-12-08-gendai-instant-answers-diagrams.json）。
  // 2026-12-08、数学の単元の考え方と用語集・3段の進み具合（math-unit-guide.js・mathUnitSteps.js）で 2 ファイル増えた。
  // 2026-12-08、④文型の入れ子の部品・組み立て・テストで +2（requests/2026-12-08-reading-svoc-nested.json）。
  // 2026-12-08、並び替えの別の正しい語順の表（src/data/word-order-alternatives.js）で 1 ファイル増えた（requests/2026-12-08-word-order-unique-answer.json）。
  // 2026-12-08、英単語・熟語の行の語源（src/lib/catalogRowOrigin.js）で 1 ファイル増えた（requests/2026-12-08-catalog-tools-dock.json）。
  // 2026-12-09、一覧を確認の見え方を端末に保つ部品2ファイル（src/lib/catalogMemory.js・src/lib/useRememberedCatalog.js）で +2
  // （requests/2026-12-09-catalog-state-persist.json）。
  // 2026-12-11、国語の語彙の画面・部品5ファイルとデータ6ファイル（src/data/kokugo-vocab/ の index と5分野）で +11（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-12、英作文の区切りの文の和訳（src/data/writing-theme-translations.js）を足して +1（requests/2026-12-12-writing-model-tree.json）。
  // 2026-12-12、英作文の問題文のデータ2つと部品1つを足して +3（requests/2026-12-12-writing-real-exam.json）。
  // 2026-12-13、英作文の問題文の台帳 src/data/writing-exam-reading/ の25ファイルと処理を足して +26（requests/2026-12-13-writing-exam-layers.json）。
  // 2026-12-15、効果音の部品 src/lib/soundEffects.js と src/components/CompletionSound.jsx で +2（requests/2026-12-15-sound-effects.json）。
  // 2026-12-18、ソース全体のファイルが 1332 から 1334 になった（requests/2026-12-18-reading-entry-genre.json：長文の一覧のカードのジャンル名・語数と要点の確認・本文を読むの部品 src/components/ReadingEntryParts.jsx、ジャンル名の表 src/data/reading-genres.js）。
  // 2026-12-18、英和辞書の抜けの見出し語のデータ words141.js・words142.js・words143.js で +3（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-22、上と同じ5ファイルで +5（requests/2026-12-22-catalog-response-regression.json）。
  // 2026-12-25、まちがえた語が戻る基本の語の台帳（src/data/base-words.js）と、答え合わせの欄の文言で +1（requests/2026-12-25-base-word-for-every-word.json）。
  // 2026-12-27、選択肢の短い説明を書き足した表（src/data/subjects/noteExpansions.js）で +1（requests/2026-12-27-all-content-truth-and-explanations.json）。
  // 2026-12-28、単語カードの「発音のしくみ」の欄（src/components/PronunciationGuide.jsx）と39語の台帳（src/data/pronunciation-guides.js）で +2（requests/2026-12-16-pronunciation-guide-prototype.json）。
  // 2026-12-28、英和辞書の抜けの見出し語（m〜o）のデータ words149.js・words150.js で +2（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-28、英和辞書の抜けの見出し語（p）のデータ words151.js・words152.js で +2（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-28、英和辞書の抜けの見出し語（s〜z）のデータ words155.js〜words159.js で +5（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  assert.equal(result.sourceFiles, 2 + 5 + 2 + 1 + 1051 + 1 + 8 + 1 + 1 + 1 + 5 + 1 + 102 + 1 + 2 + 1 + 2 + 2 + 2 + 1 + 1 + 2 + 2 + 2
    // 2026-12-27、読み込み直しても途中から続ける仕組みの2ファイルで +2（requests/2026-12-27-resume-after-update.json）。
    + 2
    // 2026-12-25、上の3ファイルと、見出し・読みの台帳（src/data/waei-heads.js・waei-readings.js）と、使い分けの台帳（waei-choice-notes.js）で +6（requests/2026-12-25-waei-dictionary.json）。
    + 6
    // 2026-12-09、一覧から開く暗記の部品2ファイルで +2（requests/2026-12-09-catalog-detail-to-study.json）。
    + 2
    // 2026-12-09、一覧の行の操作の部品（src/lib/useRowCallback.js）で +1（requests/2026-12-09-catalog-performance.json）。
    + 1
    // 2026-12-09、行を20行ずつ描き足す部品（src/lib/useProgressiveCount.js）で +1（requests/2026-12-09-catalog-scroll-jank.json）。
    + 1
    // 2026-12-09、選択肢の種類の直し（src/data/subjects/choiceKindFixes.js）で +1（requests/2026-12-09-subject-choice-kind-audit.json）。
    + 1
    // 2026-12-10、数学の単元ページ①の読み物の見出しとリード文（src/data/math-unit-articles.js）・道具箱の道具（src/data/math-unit-tools.js）・
    // 道具の図（src/components/MathUnitTools.jsx）で +3（requests/2026-12-10-math-learn-article.json）。
    + 3
    // 2026-12-10、英作文の課題・文法カード・使わない語・分岐の処理の6ファイルで +6（requests/2026-12-10-writing-reorder-exam.json）。
    + 6
    // 2026-12-10、答えの一部が出ていた文の書き直し（src/data/subjects/answerLeakFixes.js）で +1（requests/2026-12-10-social-answer-leak.json）。
    + 1
    // 2026-12-11、スペルのテストの画面・問題・入口の部品と構文の枠の台帳（src/data/syntax-spelling-targets.js）の4ファイルで +4
    // （requests/2026-12-11-vocab-test-meaning-spelling.json）。
    + 4 + 11
    // 2026-12-11、④文型のつなぎの語の目印を決める部品（src/lib/discourse-markers.js）で +1（requests/2026-12-10-discourse-marker-prototype.json）。
    + 1
    // 2026-12-11、新しい版を自分から確かめて読み込み直す部品（src/lib/appUpdate.js）で +1（requests/2026-12-11-app-update-check.json）。
    + 1
    // 2026-12-11、現代文の本文の記号・波線の判定と台帳（src/data/gendai/discourse-marks.js・discourse-marks-ledger.js）と
    // 図形を描く部品（src/lib/discourseMarkDraw.js）で +3（requests/2026-12-11-gendai-discourse-marks.json）。
    + 3
    // 2026-12-11、国語の語彙の見出しのふりがなの当て方（src/data/kokugo-vocab/ruby.js）で +1（requests/2026-12-11-kokugo-vocab-high-expand.json）。
    + 1
    // 2026-12-11、テストのスキップの行き先とスワイプの部品2ファイルで +2（requests/2026-12-11-quiz-skip-swipe.json）。
    + 2
    // 2026-12-11、数学の入試の計算の問題の目次（src/data/math-calc.js）と単元の21ファイル、一手を選ぶ道具（src/lib/mathCalc.js）、
    // 一手の部品（src/components/MathCalcMoves.jsx）、画面2つ（MathCalc.jsx・MathCalcSolve.jsx）で +26（requests/2026-12-11-math-calc-from-exams.json）。
    + 26
    // 2026-12-11、答え合わせの選択肢の行が読む英語を決める部品（src/lib/quizChoiceSpeech.js）で +1（requests/2026-12-11-quiz-choice-speech.json）。
    + 1
    // 2026-12-12、国語辞書の画面（src/screens/KokugoDictionary.jsx）と見出しの索引（src/lib/kokugoDictionary.js）で +2（requests/2026-12-12-kokugo-dictionary.json）。
    + 2
    // 2026-12-12、国語辞書の読解の資料（src/lib/kokugoReadingReference.js）・抽象語句の評論のテーマ（src/data/kokugo-vocab/abstract-themes.js）・
    // 現代文の要旨（src/data/gendai/passage-summaries.js）で +3（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
    + 3 + 1 + 3
    // 2026-12-12、苦手の語の派生語を続ける部品（src/lib/wordFamilyFollow.js）と印の部品（src/components/WordFamilyMark.jsx）で +2（requests/2026-12-12-struggling-word-families.json）。
    + 2 + 26
    // 2026-12-13、強調表現・筆者の主張の波線を引く文の台帳（src/data/english-emphasis-wavy.js）で +1（requests/2026-12-13-english-emphasis-wavy.json）。
    + 1
    // 2026-12-13、評論文のキーセンテンスの台帳（src/data/key-sentences.js）で +1（requests/2026-12-13-key-sentence-red.json）。
    + 1
    // 2026-12-13、上部バーのミュートの部品（src/lib/speechMute.js）で +1（requests/2026-12-13-speech-mute.json）。
    + 1
    // 2026-12-14、5語を含む短い英文（src/data/word-sentences/ の index と7級）・仕組み（src/lib/wordSentences.js）・
    // 部品（src/components/WordSentenceQuestion.jsx）で +10（requests/2026-12-14-five-word-sentences.json）。
    + 10
    // 2026-12-15、英単語の意味の欄に使わない分かりにくい漢語の台帳（src/data/hard-meaning-words.js）で +1（requests/2026-12-15-hard-meaning-words.json）。
    + 1
    // 2026-12-15、語源解説の語の語源・一言・組ごとの違いの台帳（src/data/lookalike-word-origins.js・lookalike-word-gists.js・
    // lookalike-pair-differences.js）で +3（requests/2026-12-15-lookalike-origin-summary.json）。
    + 3
    // 2026-12-15、長文の②語句の段で下線の下に出す文脈の意味の表（src/data/reading-context-glosses.js）で +1
    // （requests/2026-12-15-reading-phrase-arc-gloss.json）。
    + 1
    // 2026-12-15、長文の②語句の段の文法の働きの印の表（src/data/reading-role-labels.js）で +1（requests/2026-12-15-aux-role-labels.json）。
    + 1
    // 2026-12-15、一覧を確認で選んで単語帳へ入れる部品（src/components/CatalogWordBookSelect.jsx・src/lib/catalogWordBook.js）で +2
    // （requests/2026-12-15-catalog-select-word-book.json）。
    + 2
    // 2026-12-15、不定詞の用法の名前と訳し方の表（src/data/reading-infinitive-usages.js）で +1（requests/2026-12-15-infinitive-usage-gloss.json）。
    + 1
    // 2026-12-15、単語帳の歯車の欄で項目を外す部品（src/components/WordBookItemList.jsx）と項目の並び（src/lib/wordBookItems.js）で +2
    // （requests/2026-12-15-word-book-remove.json）。
    + 2
    // 2026-12-15、名作のライクロフトの私記の構造台帳（src/data/literature-structures/henry-ryecroft.js）と直訳（src/data/reading-literal/lit_en_ryecroft_spring.js）で +2
    // （requests/2026-12-15-ryecroft-literature.json）。
    + 2
    // 2026-12-16、長文読解ルールの「本文で使うと」のデータ（src/data/reading-rule-applications.js）で +1
    // （requests/2026-12-16-rule-application-references.json）。
    + 1
    // 同じ依頼で、英語の長文の指示語・代名詞の中身の表（src/data/reading-references.js）で +1。
    + 1
    // 同じ依頼で、段落ごとの通し解説の表（src/data/reading-paragraph-applications.js）で +1。
    + 1
    // 2026-12-16、長文の②で押した語が開くまとまりと読み上げの文を決める部品 src/lib/readingTapGroup.js で +1（requests/2026-12-16-reading-words-retap-speech.json）。
    + 1
    // 2026-12-17、同じ語源の単語の一覧の画面（src/screens/OriginWords.jsx）・本文の元の語を束へつなぐ部品（src/lib/etymologyOrigins.js）・
    // 束の台帳（src/data/etymology-origins.js）で +3（requests/2026-12-17-etymology-origin-word-lists.json）。
    + 3
    // 2026-12-17、長文の①準備の記号の見方の部品（src/components/SvocMarkGuide.jsx）・実例と中心文を集める部品（src/lib/markGuide.js）・
    // 記号ごとの解説（src/data/mark-guide.js）で +3（requests/2026-12-17-prep-mark-guide.json）。
    + 3
    // 2026-12-17、起動を軽くするため入口から分けた8ファイル（一覧の入れ物・メニューのボタン・英単語の分野と品詞の定数・自作単語の引き当て表・
    // 後から読む処理の2つ・空の診断の記録・自動出題の種類）で +8（requests/2026-12-17-faster-startup-loading.json）。
    + 8 + 2
    // 2026-12-18、要点のページの読み方の中身 src/lib/readingKeyPointGuides.js で +1（requests/2026-12-18-reading-key-points-guides.json）。
    + 1
    // 2026-12-18、講師の解説 src/data/reading-instructor-notes.js・講師のひとことと文の役割 src/data/reading-instructor-guide.js・
    // 部品 src/components/ReadingInstructorSections.jsx で +3（同じ依頼）。
    + 3
    // 2026-12-18、④文型の段落ごとの読み方の src/lib/svocReadingGuide.js と部品 src/components/SvocReadingGuide.jsx で +2
    // （requests/2026-12-18-reading-key-points-no-spoiler.json）。
    + 2
    // 2026-12-18、記号を④文型と同じ図形で描く部品 src/components/MarkFigure.jsx と src/lib/markTextParts.js で +2
    // （requests/2026-12-18-key-points-mark-figures.json）。
    + 2
    // 2026-12-18、英米の学校で教える読み方の道具のデータ src/data/reading-strategy-tools.js で +1（requests/2026-12-18-reading-terms-us-uk-review.json）。
    + 1
    // 2026-12-18、現代文の論理の印と構造の台帳 src/data/gendai/logic-figures.js・ルールの図 rule-figures.js・読む前に決めることと要旨 key-points.js、
    // 組み立て src/lib/gendaiLogic.js、部品 src/components/GendaiReadingParts.jsx・GendaiFigureMarks.jsx、要点の画面 src/screens/GendaiKeyPoints.jsx で +7
    // （requests/2026-12-18-gendai-reading-structure.json）。
    + 7
    // 2026-12-18、分かりにくい図の書き直しの表 src/data/subjects/figureClarityFixTable.js と当てる部品 figureClarityFixes.js で +2
    // （requests/2026-12-18-subject-figure-clarity.json）。
    + 2 + 3
    // 2026-12-19、同じ依頼（英和辞書の抜け）の d〜h のデータ words144.js・words145.js・words146.js で +3。
    + 3 + 4
    // 2026-12-20、読解方法に図形を織り交ぜる改訂（英語のルールの「図で確認」と解説の「言い換えを追う」を足し、「本文で使うと」の欄とデータ・現代文の「このルールを使う問題」を消した差し引き）で 1 増えた（requests/2026-12-20-reading-method-with-marks.json）。
    + 1 + 5
    // 2026-12-22、暗記の文章の下線のない語の意味で、TapWords.jsx・wordSentenceGlosses.js・意味の表 glosses.js の3つ増えた（requests/2026-12-22-passage-word-tap.json）。
    + 3
    // 2026-12-23、会話表現の画面3つ・lib 2つと、教材のデータ15ファイル（src/data/conversation/）で 20 増えた（requests/2026-12-23-conversation-story.json）。
    + 20
    // 2026-12-24、会話表現の相手の気持ちと気持ちの選択のデータ（src/data/conversation/ の build-hearts.js・hearts-j1〜j4.js・hearts-s1〜s5.js・sides.js の11ファイル）で 11 増えた
    // （requests/2026-12-23-conversation-flow-relations.json）。
    + 11
    // 2026-12-24、英文を見分けて文字の大きさを決める src/lib/englishText.js で +1（requests/2026-12-24-english-text-size.json）。
    + 1
    // 2026-12-24、会話表現の会話を長くし、分かれ道と4択を入れた変更で 3 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 3
    // 2026-12-24、会話表現の慣れてきたころ8場面に足した問いの分（2026-12-24）で 1 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1
    // 2026-12-24、会話表現の顔なじみが増えたころ8場面に足した問いの分（2026-12-24）で 1 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1
    // 2026-12-24、会話表現の町の一員になったころ8場面に足した問いの分（2026-12-24）で 1 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1
    // 2026-12-24、会話表現の2年目・戻ってきたばかりのころの7場面を長くしたで 1 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1
    // 2026-12-24、会話表現の再留学1〜3章（21場面）に、会話を長くする問いと分かれ道を足したで 2 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 2
    // 2026-12-24、会話表現の再留学4・5章（14場面）に、会話を長くする問いと分かれ道を足し、誤答を入試の型に書き直したで 2 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 2
    // 2026-12-24、会話表現の1つ目の留学に、高校入試に出る11場面を足したので 6 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 6
    // 2026-12-24、会話表現の2つ目の留学に、大学入試に出る7場面を足したので 3 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 3
    // 2026-12-24、会話表現の2つ目の留学に、大学入試に出る6場面を足したので 3 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 3
    // 2026-12-24、会話表現の滞在日をなくし、話題の会話40とつなぎ・範囲選び・続けた会話の結果を足した変更で 7 増えた（requests/2026-12-24-conversation-endless-routes.json）。
    + 7
    // 2026-12-25、中学の語の語法（src/data/word-usage-junior.js・src/lib/wordUsageRule.js・src/components/WordUsageRule.jsx）と
    // own の参考書の項目・問題3問（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3
    // 2026-12-25、準2級・2級の語の語法（src/data/word-usage-high.js）（requests/2026-12-25-high-word-usage-cards.json）。
    + 1
    // 2026-12-25、準1級・1級の語の語法（src/data/word-usage-top.js）（requests/2026-12-25-top-word-usage-cards.json）。
    + 1
    // 2026-12-25、学習の記録をファイルに保存する・開く src/lib/progressFile.js で +1（requests/2026-12-25-progress-save-file.json）。
    + 1
    // 2026-12-26、現代文の本文ごとの読み取り方の台帳（src/data/gendai/structure-readings.js）で +1（requests/2026-12-26-gendai-plain-text-structure.json）。
    + 1
    // 2026-12-26、問題提起・問いかけの◇の台帳・説明で +2（requests/2026-12-26-question-diamond-mark.json）。
    + 2
    // 2026-12-26、参考にした入試の表示〔参考：◯◯〕（ExamReference.jsx・examReferences.js・表のデータ4ファイル）と、英作文のテーマ別21題の書き直しなど（requests/2026-12-26-copyright-and-exam-credit.json）。
    + 6
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（src/data/grammar-exam/）と、解く部品 src/components/GrammarExamQuestion.jsx・文法の入口の「入試」の区分で +11（requests/2026-12-26-grammar-exam-questions.json）。
    + 11
    // 2026-12-27、文法の「なぜ」の説明（src/data/grammar-whys/ の10ファイル・部品 src/components/GrammarWhys.jsx・src/lib/grammarWhyKey.js）で（requests/2026-12-27-grammar-why-explanations.json）。
    + 12
    // 2026-12-27、大学入試をもとにした文法・語法の追加420問（more-pre2.js・more-2.js・more-pre1.js・more-1.js。requests/2026-12-27-university-exam-expand.json）。
    + 4
    // 2026-12-27、古文・漢文に、入試の問われ方をもとにした問題232問（短文解釈60・古典文法96・古典常識56・返り点20）とふりがなの読みを足した。
    + 3
    // 2026-12-27、大学入試の段の長文の設問60問・リスニング50問（和訳・選択肢の説明・参考の表。requests/2026-12-27-university-exam-expand.json）を足した分
    + 6
    // 2026-12-27、社会・理科の実力診断の画面・処理・入試の出題数の表で +5（requests/2026-12-27-junior-subject-diagnostic.json）。
    + 5
    // 2026-12-27、漢文の読解12編60問の画面・部品・本文と、竪点の表示（requests/2026-12-27-university-exam-gaps.json）。
    + 4
    // 2026-12-27、共通テストの形の長文4本（物語・複数の文書・下書きの直し・意見の読み比べ）を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 8
    // 2026-12-28、中学総合の表示名と、選択肢の長さ・正誤の組み合わせの偏りの直しで +2（requests/2026-12-28-subject-junior-combined.json）。
    + 2
    // 2026-12-28、国語の縦書きの部品3つで（requests/2026-12-28-kokugo-vertical-app.json）。
    + 3
    // 2026-12-28、選択肢に残っていた長さ・正誤・言い方の偏りの直し（requests/2026-12-28-choice-bias-remaining.json）。
    + 1
    // 2026-12-28、英和辞書の抜けの i〜l の見出し語のファイル（src/data/words147.js・words148.js）で +2（requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + 2
   + 2
    // 2026-12-30、中学理科の文で書く296問を札を並べる形にした画面の文言と、札・使わない札の理由・順の考え方のデータ（src/data/subjects/science1Arrange.js・science2Arrange.js・science3Arrange.js・scienceArrangeForms.js）で（requests/2026-12-30-science-written-arrange-prototype.json）。
    + 4
    // 2026-12-30、実力診断を通しで出し、途中で中断しても弱点を見られるようにした画面の部品と処理（src/components/DiagnosticStopButton.jsx・src/lib/diagnosticRun.js）で（requests/2026-12-30-diagnostic-straight-through.json）。
    + 2
    // 2027-01-02、iPhone アプリの差し替えの部品（src/lib/iosApp.js）と、アプリ用の保存・起動の失敗の文、ポリシーとサポートへのリンクで（requests/2027-01-02-iphone-app.json）。
    + 1)
  // 2026-10-23、カタカナ語の台帳（src/data/loanword-hints.js）を全見出し語 8,929語で読み直して 1,550 語から約 2,950 語に増やし、
  // 注意書きの日本語でソース全体の日本語が 258252 から 260042 になった（学習者画面の日本語は変わらない。requests/2026-10-23-loanword-katakana-expand.json）。
  // 自作カードの「ー」の6文は、あとから足したのでソース全体は 260042 から 260048。
  // 2026-10-25、数学の歴史のテスト252問（問い・選択肢・解説・選択肢の説明・考え方）を外して 260048 から 257937 になった。
  // 2026-10-25、数学の方針の段のデータ（16ファイル）を経過の穴埋めのデータ（src/data/math-guided-work.js とその5ファイル・
  // src/data/math-exam-work.js とその9ファイル）に置きかえ、ファイル数は 867 のまま、日本語が 257937 から 251704 になった
  // （requests/2026-10-25-math-work-fill.json）。
  // 2026-10-26、候補の組を全件読んで足した使い分けカード152枚と、解説の英単語の意味の台帳で 251704 から 253239 になった
  // （requests/2026-10-26-usage-guide-cards.json）。
  // 2026-10-28、基礎長文50本の和訳・ルールの学習の文で 253239 から 255344 になった（requests/2026-10-28-basic-reading.json）。
  // 同じ日、基礎長文の全611文の語順訳と解説で 255344 から 258107 になった。
  // 2026-10-29、基礎長文の読み方50本と準備の画面で 258417 になった。
  // 2026-11-04、出典のページ（src/screens/Credits.jsx・src/data/credits.js）を消して（利用者の指示「出典の表示を削除しなさい」）、ソース全体の日本語が 258473 から 258378 になった。
  // 2026-11-04、地理総合・歴史総合に足した要点・語句・問題と、地理探究・日本史探究の81単元・社会の読みの辞書で、
  // ソース全体の日本語が 258378 から 286567 になった（学習者画面の日本語は変わらない。requests/2026-11-04-high-school-social-tankyu.json）。
  // 2026-11-09、カタカナだけだった 2,392語に使う場面（scene）を書き、spur を注意書きにして、286567 から 288960 になった
  // （requests/2026-11-09-loanword-scenes.json）。spur の注意書きに出る spar・spurt の意味2つで 288962。
  // 2026-11-10、暗記と辞書・一覧の詳細で別々に書いていた英単語・熟語のカードを共通の部品にまとめ、辞書ページの分野の見出しを足して 288935 になった。
  // 2026-11-10、一文の構文解説の M を修飾語・修飾句・修飾節に呼び分ける変更（10-29 に作り、作業ツリーに残っていたもの）を公開版に載せて、
  // ソース全体の日本語が 288935 から 288941 になった（requests/2026-10-29-modifier-word-phrase-clause.json）。
  // 2026-11-19、英単語の意味の読み上げの台帳（8,325語の「かたまり=よみ」）で 8,325 増え、cardSpeech.js の引用符のずれで数えていた
  // コードの切れ端 9 件が消えて、289422 から 297738 になった（requests/2026-11-19-meaning-speech-kana.json）。
  // 2026-11-27、一覧を確認の件数の行を共通の内訳の部品にまとめて、298364 から 298362 になった（requests/2026-11-27-catalog-narrowed-counts.json）。
  // 2026-11-27、一覧を確認の上の部分を2段にまとめて 298362 から 298358 になった（requests/2026-11-27-catalog-top-compact.json）。
  // 2026-11-28、中学の入試の段の問題1998問（問題文・選択肢・説明・解説・解き方・台帳の読み）と読みの辞書の39語で
  // 298358 から 317541 になった（requests/2026-11-28-junior-exam-questions.json）。
  // 2026-12-01、中学の社会に文で書く問題580問と語句2,255語を足し、ソース全体が 942 から 948 ファイル・317541 から 328014 になった
  // （語句を書いて答えるときの別の書き方66語と読みの辞書の語をふくむ。requests/2026-12-01-junior-social-80.json）。
  // 2026-12-01、中学の社会の全58単元に資料を読む問題986問・資料を読んで書く問題580問（図・読み取り方・選択肢の説明・解説）と
  // 語句2語を足し、328014 から 353757 になった（requests/2026-12-01-junior-social-100.json）。
  // 2026-12-01、資料ごとに設問を2つ以上にするため選ぶ設問567問（問題文・読み取り方・選択肢の説明・解説）と、図をまとめた資料・
  // 「資料で学ぶ」の画面の文言で 353757 から 364642 になった（requests/2026-12-01-material-sets.json）。
  // 2026-12-01、語句の種類の名前（TERM_KIND_LABELS）とその説明で 364642 から 364680 になった（requests/2026-12-01-term-quiz-same-kind.json）。
  // 2026-12-02、問いと選択肢の種類が合わない47問の選択肢と説明を書き直して 364680 から 364683 になった（requests/2026-12-02-choice-match-science-100.json）。
  // 2026-12-03、理科に入試の形の問題409問と語句76語、天気図の部品を足して 368609 になった（requests/2026-12-02-choice-match-science-100.json）。
  // 同じ日、前の評価用の入試9回の穴を埋めた理科の語句17語と問題39問（scienceGapFill.js）で 369014 になった。
  // 同じ日、理科の問いと答えの食いちがい21件を直し、関係のない図を問いに合う図（関係図2つ）にかえて 369036 になった
  // （requests/2026-12-03-science-question-answer-match.json）。
  // 2026-12-03、中学の社会・理科の全102単元の要点に、全問題の答えと全語句を書き足した文（pointNotes*.js）と黒塗りの画面の文言で
  // 371589 になった（requests/2026-12-03-subject-point-blackout.json）。
  // 同じ日、黒塗りの品質の見直し（要点の文の書き直し・見出しの黒塗り）で 372450 になった（requests/2026-12-03-subject-point-mask-quality.json）。
  // 同じ日、並べる問題の並びと大陸の大きさの順を要点に書き足して 372462 になった（requests/2026-12-03-point-complete-sequences.json）。
  // 2026-12-04、高校の物理の冊（32単元の要点・語句・問題）を足し、化学の冊の説明の行を全単元がそろうまで外して 380749 になった（requests/2026-12-04-high-school-common-test-100.json）。
  // 同じ日、高校の化学の冊（32単元の要点・語句・問題と、冊の説明の行・読みの辞書の8語）を足して 390431 になった。
  // 同じ日、高校の社会4冊の資料を読む問題1,112問（図・読み取り方・選択肢の説明・解説）と要点の書き足し、読みの辞書の14語（中国の省名3つのカタカナの読みをふくむ）で 417991 になった。
  // 2026-12-04、現代文の28ルールの「使う合図」の文とカードの見出しをなくし、手順・作例を言い直して 418764 になった（requests/2026-12-04-gendai-objective.json）。
  // 同じ日、高校の地理総合・歴史総合を共通テストの範囲を網羅するように広げた語句240語・問題263問と要点の書き足し、読みの辞書の2語で 422261 になった（requests/2026-12-04-high-school-common-test-expand.json）。
  // 同じ日、地理探究・日本史探究も広げた語句250語・問題261問と要点の書き足し、読みの辞書の3語で 425544。
  // 同じ日、物理に足した問題143問で 427431。
  // 同じ日、化学に足した問題147問で 429726。
  // 同じ日、現代文の書き直し（29件減る）と合わせて 429697。
  // 2026-12-05、社会の読みにくい語句の読み（socialTermReadings.js の語と読み・注釈）と、読みの判定の注釈で 432007 になった（requests/2026-12-05-social-term-furigana.json）。
  // 同じ日、社会・理科の選ぶ問題の誤りの選択肢を書き直した 1,938問・4,914か所（新しい選択肢と説明）で 446746 になった（requests/2026-12-05-choice-quality.json）。
  // 同じ日、社会・理科の中身の監査で、決まり文句だった選択肢の説明 970か所を理由のわかる文に書き直し、物理・化学などの誤りを直して 449562 になった（requests/2026-12-05-subject-content-audit.json）。
  // 同じ日、現代文の入試の型の本文13本・問題73問・ルール7つと2コースの画面の文で +1448（requests/2026-12-05-gendai-exam-courses.json）。
  // 同じ日、共通テストの評価で見つけた抜けを埋めた社会・化学の語句・問題・要点の文で +845（requests/2026-12-04-high-school-common-test-100.json の exam-90）。
  // 2026-12-06、追試験の社会で見つけた抜けを埋めた語句・問題・要点の文で +585（requests/2026-12-04-high-school-common-test-100.json の fresh-social-90）。
  // 同じ日、高校の6冊の要点の本文を共通テストの出方に合わせて書き直し、要点のあとの書き足した文を本文に組み入れた（requests/2026-12-06-high-point-exam-rewrite.json）。
  // 書き足した文が本文の一つながりの文章になって数が減り、地理総合・歴史総合の2冊で −375、地理探究で −113、日本史探究で −259、物理で −236、化学で −432。
  // 同じ日、大学入試の定番の英熟語89件（src/data/phrases-exam-core.js）と熟語の級の見直しの注釈、基礎長文の熟語の理由で +12（requests/2026-12-06-phrase-exam-levels.json）。
  // 2026-12-07、長文の直訳・キーポイント・熟語の表と4段の部品で 4965 増えた（構文解説の窓を消した分を差し引いて。同じ依頼台帳）。
  // 2026-12-07、6段にまとめて 14 減った（同じ依頼台帳）。
  // 2026-12-08、国語アプリのホームと、古文・漢文・現代文の名前・メニューの行・ポータルの説明で 8 増えた（requests/2026-12-08-kokugo-app.json）。
  // 2026-12-08、現代文の全103問の図解（88問）と図解を付けない理由（15問）、図解の部品・その場の答え合わせの案内で 776 増えた
  // （requests/2026-12-08-gendai-instant-answers-diagrams.json）。
  // 同じ日、現代文の解説を閉じる・開くボタンと正解を確かめる案内で 3 増えた（requests/2026-12-08-gendai-explanation-collapse.json）。
  // 2026-12-08、数学の単元の考え方・用語集と単元ページの3段で 652 増えた（requests/2026-12-08-math-unit-three-steps.json）。
  // 2026-12-08、重点語の表示をなくし、④文型の入れ子の部品とそのテストで +28（requests/2026-12-08-reading-svoc-nested.json）。
  // 2026-12-08、並び替えの「この語順でも正解」「語順の解説」で 2 増えた（requests/2026-12-08-word-order-unique-answer.json）。
  // 2026-12-08、並び替えの並べる欄の案内で 1 増えた（同じ依頼台帳）。
  // 2026-12-08、長文の入口のボタンと数の表示をなくし、④文型を押して開く形にして 11 減った（requests/2026-12-08-reading-svoc-rows.json）。
  // 2026-12-08、一覧を確認の操作を画面下部の枠へまとめ、英単語・熟語の行に語源の印を足して 10 増えた（requests/2026-12-08-catalog-tools-dock.json）。
  // 2026-12-09、要点の黒塗りの操作を画面下部の枠の「黒塗り」へ移し、欄の名前・案内とテストの文で 4 増えた（requests/2026-12-09-subject-mask-in-dock.json）。
  // 2026-12-09、④文型の語を押して入れ子の文型を開く・閉じる読み上げ名で 3 増えた（requests/2026-12-09-svoc-tap-toggles-nesting.json）。
  // 2026-12-09、一覧から開く暗記の部品の日本語で +20（requests/2026-12-09-catalog-detail-to-study.json）。
  // 2026-12-09、似た語の欄の説明文を消して -1（requests/2026-12-09-lookalike-kind-guide.json）。
  // 2026-12-11、国語の語彙（データは分野ごとに1つの文字列で、画面・部品・表の文言が増えた）で +183（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-12、英作文のテーマ別に構成・書き出し・表現（説明つき）を足し、内容の説明を書き直して +1082
  // （requests/2026-12-12-writing-compose-choices.json）。
  // 2026-12-12、英作文の書き出しの語と内容を1画面で選ぶ形にして +1（requests/2026-12-12-writing-start-word-choice.json）。
  // 2026-12-12、英作文の区切りの文の和訳375と、構成ごとの模範解答の文で +373（requests/2026-12-12-writing-model-tree.json）。
  // 2026-12-12、英作文の問題文（冊子の指示・導入の文・注）で +136（requests/2026-12-12-writing-real-exam.json）。
  // 2026-12-13、英作文の問題文の和訳・直訳と語の意味（408まとまり・約130語）で +1275（requests/2026-12-13-writing-exam-layers.json）。
  // 2026-12-18、「場面の束から読む」を読解の要点に置きかえた（場面の束の画面・部品と準備の欄の文言を外し、読解の要点の画面・入口4か所の文言を足した）ので、ソース全体の日本語が 548642 から 548676 になった（主張・結末99本とキーポイント21文の台帳を含む）（requests/2026-12-18-reading-key-points.json）。
  // 2026-12-18、ソース全体の日本語が 548676 から 548743 になった（requests/2026-12-18-reading-entry-genre.json：長文の一覧のカードのジャンル名・語数と要点の確認・本文を読むの部品 src/components/ReadingEntryParts.jsx、ジャンル名の表 src/data/reading-genres.js）。
  // 2026-12-18、英和辞書の抜けの見出し語の意味・例文・語源・一言など、ソース全体の日本語が +3018、解説の英単語の句の意味4つと類義語の使い分け1つで +5（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-25、会話表現の自分の応答を色分けして解説を全部に付けた文言と、回答欄の固定で +6（requests/2026-12-25-conversation-answer-colors.json）。
  // 2026-12-25、会話表現の題・進み具合・終わるを画面下部の枠の「会話」の欄へ移し、欄の名前と読み上げ名で +3（requests/2026-12-25-conversation-dock.json）。
  // 2026-12-25、まちがえた語が戻る基本の語の台帳（src/data/base-words.js）と、答え合わせの欄の文言で +386（requests/2026-12-25-base-word-for-every-word.json）。
  // 2026-12-27、選択肢の短い説明を書き足した表（3,317件の選択肢・元の説明・新しい説明）と、読みがな11語の行で +9923（requests/2026-12-27-all-content-truth-and-explanations.json）。
  // 2026-12-27、「細川護煕」「細川護熙」と2通りだった字を「細川護熙」にそろえたので、読みがなの表の1行（2つの文字列）が減った（同じ依頼）。
  // 2026-12-27、社会の語句の説明に出る人名・寺の名の読みを3つ（泰衡・賀川豊彦・慈照寺）足し、読みがなの表が3行（6つの文字列）増えた（同じ依頼）。
  // 2026-12-27、文法の自動の問題で、can の受け身の和訳4文を1文ずつ書き、場所の関係代名詞の和訳を「ここは〜町です」の形に分けたので +5（同じ依頼）。
  // 2026-12-27、数学の入試演習の説明・漢字の読み書き・使い分けカードの直しで +2（同じ依頼）。
  // 2026-12-27、数学の計算ドリルの説明の直し（ひくまちがいの説明・因数分解の説明・解の公式の分母の誤りの一手）で +6（同じ依頼）。
  // 2026-12-27、10〜14字の短い説明のうち、打ち消すだけ・問いをくり返すだけの861件を書き直し、表の行（選択肢・元の説明・新しい説明）で +2574（同じ依頼）。
  // 2026-12-27、英単語・熟語の例文と成り立ちを全件読んで直した文（短い例文の表・構文36件の文ごとの説明・成り立ち・使い分け・英作文と長文の説明の直し）で +233、名作の英語7作品の語の意味を文ごとに書いた表（954行を足し、出ていなかった121行を消した）などで +810（requests/2026-12-27-rest-of-content-read.json）。
  // 2026-12-27、社会・理科の解説と説明の読み直しの直しで、日本語の文字列が1つ減った（requests/2026-12-27-explanation-reread.json）。
  // 2026-12-27（diagnostic-round-advice）：実力診断の区切りの終わりに、弱点・あやふやの単元と次に確かめる単元の見出し2つを足した：+ 2。
  // 2026-12-27、名作の英語の、文に合う語の意味を17件足した：+17（requests/2026-12-27-explanation-reread.json）。
  // 2026-12-27、英作文の問題文の注から、本文に出ない attraction(s)「魅力」を1つ外した：-1（requests/2026-12-27-explanation-reread.json）。
  // 2026-12-28、元の語の表で混ざっていた別の語を分けた分（etymology-origins.js）で +36、変化形の数え方の直しで +5、和英の彫刻家の使い分けで +3、
  // maternal の成り立ちで +1、もう使わない読み（彫刻刀・宿恨・刀）を外して -6：+39（requests/2026-12-27-explanation-reread.json）。
  // 2026-12-28、熟語の見出しの語（be 動詞・do not など）を熟語の語に入れ、熟語の意味に畳まれた語の意味が下線の意味の表から30行減り、
  // 取り違えで外した熟語の当たり6件の意味が熟語の表から減って -36（requests/2026-12-16-phrase-arc-be-and-gloss-translation.json）。
  // 2026-12-28、英和辞書の抜けの m〜o の見出し語と、その台帳の日本語で +2,145（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-28、1文に2回ある熟語の2つ目22か所を熟語の当たりに足した・下線の意味の読み直しで +15（requests/2026-12-28-phrase-second-occurrence.json）。
  // 2026-12-28、単語カードの「発音のしくみ」の欄（src/components/PronunciationGuide.jsx）と39語の台帳（src/data/pronunciation-guides.js）で +98（requests/2026-12-16-pronunciation-guide-prototype.json）。
  // 2026-12-28、英和辞書の抜けの i〜z で +7,075（requests/2026-12-18-dictionary-basic-word-gaps.json）。
  // 2026-12-29、和英辞書の「複数の」に multiple と more than one を足した見出し・意味・使い分けで +3（requests/2026-12-29-waei-fukusuu-multiple.json）。
  // 2027-01-01、並び替えの問題で、指示文と重なる「単語を押して、英文の先頭から組み立てよう」を消して -1（requests/2027-01-01-diagnostic-text-balance.json）。
  assert.equal(result.sourceJapaneseEntries, -1 + 3 + 98 + 7075 + 15 - 36 + 39 + 17 - 1 - 1 + 810 + 233 + 2574 + 6 + 2 + 5 + 6 - 2 + 9923 + 449562 + 386 + 3 + 1448 + 845 + 585 - 375 - 113 - 259 - 236 - 432 + 12 + 4965 - 14 + 2 + 1 - 1 + 2120 + 8 + 776 + 3 + 652 + 28 + 2 + 1 - 11 + 10 + 4 + 3 + 20 - 1 + 2
    // 2026-12-25、和英辞書の見出しと読みの台帳（src/data/waei-heads.js・waei-readings.js）、使い分けの台帳（waei-choice-notes.js）と画面の文言で +41879（requests/2026-12-25-waei-dictionary.json）。
    + 41879
    // 2026-12-26、数学の入試演習に、実際の入試をもとにした206問（問題文・解き方・計算の経過のタイルの説明）を足して +5418（requests/2026-12-25-math-exam-expand.json）。
    + 5418
    // 2026-12-25、「種」「額」を語ごとに読み分ける行を6つ足して（鍵と読みで +12）前の2行を外し（−4）、使い分けの説明の「種」を2つに分けて「額」を外した（−2）ので +6（requests/2026-12-25-meaning-speech-kana-review.json）。
    + 6
    // 2026-12-09、語源の学ぶ画面のしぼった範囲の操作を画面下部の枠へ移して +7（requests/2026-12-09-roots-dock-duplicate.json）。
    + 7
    // 2026-12-09、社会・理科の選択肢の種類の直し（入れかえた選択肢と説明・細かい種類の名前・同じもの・くくりの表）で +2061
    // （requests/2026-12-09-subject-choice-kind-audit.json）。
    + 2061
    // 2026-12-09、社会の図の確かめ（海流・時代の帯の名前と注・地形の模式図・図の検査とテストの文）で +47
    // （requests/2026-12-09-social-figure-check.json）。
    + 47
    // 2026-12-10、数学の単元ページ①を読み物と道具箱にした（見出しとリード文45単元・確かめの道具16個・道具の図・画面の文言・
    // 歴史の話の文を分けたこと・検査とテストの文）で +240（requests/2026-12-10-math-learn-article.json）。
    + 240
    // 2026-12-10、④文型の M の働きの名前（副詞節の種類・関係詞節の格・理由と原因の意味）で +44（requests/2026-12-10-svoc-modifier-kinds.json）。
    + 44
    // 2026-12-10、英作文の新しい課題の日本語（場面・問い・候補の意味・ポイント・文法カード・使わない語の理由）で +327
    // （requests/2026-12-10-writing-reorder-exam.json）。
    + 327
    // 2026-12-10、社会の答えの一部が出ていた語句の意味・問題文・図の見出しの書き直しの表と、検査・テスト・台帳の文で +3440
    // （requests/2026-12-10-social-answer-leak.json）。
    + 3440
    // 2026-12-11、英単語・熟語のスペルのテストの画面と入口の文で +71（requests/2026-12-11-vocab-test-meaning-spelling.json）。
    + 71 + 183
    // 2026-12-11、④文型のつなぎの語の目印の出し入れのボタンと、目印を決める部品の役割の名前で +18（requests/2026-12-10-discourse-marker-prototype.json）。
    + 18
    // 2026-12-11、譲歩の節を although などに限る判定の文字 '譲歩' で +1（requests/2026-12-11-example-paren-contrast-flow.json）。
    + 1
    // 2026-12-11、現代文の本文の記号・波線の台帳（464行の語と付けない理由）・候補の辞書・凡例と出し入れのボタンで +597
    // （requests/2026-12-11-gendai-discourse-marks.json）。
    + 597
    // 2026-12-11、国語の語彙の段を中学・高校の2つにし、見出しのふりがなの当て方と人が決めた表で +20（requests/2026-12-11-kokugo-vocab-high-expand.json）。
    + 20
    // 2026-12-11、スペルの問題で違う文字を選んだときの文を消して -5（requests/2026-12-11-spelling-no-mistake-message.json）。
    - 5
    // 同じ日、現代文の記号の出し入れを画面下部の枠の「記号」へ移して +4（requests/2026-12-11-gendai-marks-dock.json）。
    + 4
    // 同じ日、国語の語彙の高校の段を広げたときに見つけた、ふりがなの当て方が2通りになる語を表に足して +4（requests/2026-12-11-kokugo-vocab-high-expand.json）。
    + 4
    // 2026-12-11、スペルの問題のヒントのボタンで +1（requests/2026-12-11-spelling-hint-button.json）。
    + 1
    // 2026-12-11、英単語・熟語のテスト3画面の「スキップ」で +3（requests/2026-12-11-quiz-skip-swipe.json）。
    + 3
    // 2026-12-11、数学の入試の計算の420問（問題・一手・考え方・誤りの一手と説明）と画面の文、3色バーの数え方で +7299（requests/2026-12-11-math-calc-from-exams.json）。
    + 7299
    // 2026-12-11、現代文の「もちろん」「たしかに」を文の中も読んだ台帳の2行（譲歩・強調の判断）で +2（requests/2026-12-11-gendai-concession-wavy.json）。
    + 2
    // 2026-12-11、答え合わせの選択肢の行の発音ボタンの名前（選択肢の発音）で +1（requests/2026-12-11-quiz-choice-speech.json）。
    + 1 + 1082
    // 2026-12-12、国語辞書の画面と見出しの種類・欄の名前で +46（requests/2026-12-12-kokugo-dictionary.json）。
    + 46
    // 2026-12-12、抽象語句1,341語の評論のテーマ（語の id が日本語）とテーマごとの資料、現代文23本の要旨、
    // 読解の資料の画面と部品で +1550（requests/2026-12-12-kokugo-dictionary-reading-reference.json）。
    + 1550 + 1 + 373 + 136
    // 2026-12-12、苦手の語の派生語の印の文と部品の説明で +2（requests/2026-12-12-struggling-word-families.json）。
    + 2 + 1275
    // 2026-12-13、④文型の目印の出し入れの「波線」のボタンで +1（requests/2026-12-13-english-emphasis-wavy.json）。
    + 1
    // 2026-12-13、④文型と現代文の本文の出し入れの「赤」のボタン2つで +2（requests/2026-12-13-key-sentence-red.json）。
    + 2
    // 2026-12-13、上部バーのミュートのボタンの名前（「音を消す」「音を出す」）で +2（requests/2026-12-13-speech-mute.json）。
    + 2
    // 2026-12-14、5語を含む短い英文（全7級の和訳・文中の意味）と問題の部品の文言（requests/2026-12-14-five-word-sentences.json）。
    // 同日、5語を場面ごとに組み直して全文を書き直し、1,963文から1,905文になって +11438（requests/2026-12-14-word-sentences-scene.json）。
    + 11438
    // 2026-12-15、英単語の意味の欄に使わない分かりにくい漢語の台帳（233語）と、その語を書き直した訳語と例文の和訳の出入り、当てていた読み違えの読みを外したことで +172
    // （requests/2026-12-15-hard-meaning-words.json）。
    + 172
    // 2026-12-15、ミュートの欄の種類の名前と説明・効果音の部品の止め文などで +12（requests/2026-12-15-sound-effects.json）。
    + 12
    // 2026-12-15、下の級の土台の語の欄と印の文言で +1（requests/2026-12-15-lower-level-family-first.json）。
    + 1
    // 2026-12-15、カタカナで似て見える組47組の語源のつながりの説明（deliberate と delivery など）で +47
    // （requests/2026-12-15-katakana-lookalike-gaps.json）。
    + 47
    // 2026-12-15、語源解説の3,789語の一言・組ごとの違い567組・手で短く書いた語源44語と、箱の部品の文言で +4398
    // （requests/2026-12-15-lookalike-origin-summary.json）。
    + 4398
    // 同じ依頼で、行ごとの長い説明を外して解説の英単語の台帳（src/data/explanation-words.js）から出なくなった177行を外し、-14。
    - 14
    // 2026-12-15、長文の②語句の段で下線の下に出す文脈の意味の表（src/data/reading-context-glosses.js。意味が2つ以上の語・熟語の、
    // 文脈で決めた意味の文字列）で +30259（requests/2026-12-15-reading-phrase-arc-gloss.json）。
    + 30259
    // 2026-12-15、長文の②語句の段の文法の働きの印の表（src/data/reading-role-labels.js。印と「印 本動詞の意味」の文字列）で +2152
    // （requests/2026-12-15-aux-role-labels.json）。
    + 2152
    // 2026-12-15、同じ表に冠詞から名詞までのまとまり（「不冠・定冠 名詞のまとまりの訳」）4,100件を足して +4100
    // （requests/2026-12-15-article-not-gloss-swipe.json）。
    + 4100
    // 2026-12-15、5語の英文1,905文を10語の文章897本（和訳と文中の意味）に置き換えて -673、出題の欄の文章の問題の
    // 切り替えの文言で +2、同じ切り替えをメニューの設定にも置いて +4（requests/2026-12-15-ten-word-passages.json）。
    - 673 + 2 + 4
    // 2026-12-15、一覧を確認で選んで単語帳へ入れる操作の表示名・読み上げ名と知らせの文で +25（requests/2026-12-15-catalog-select-word-book.json）。
    + 25
    // 2026-12-15、熟語の a・one・所有の語・-self の語を熟語の語に入れ、それらの語の1語ずつの文脈の意味が熟語の意味に畳まれ、
    // 熟語と重なる冠詞のまとまり51件が熟語の曲線になって、文脈の意味の表と働きの印の表の文字列が合わせて -179
    // （requests/2026-12-15-phrase-arc-article-gap.json）。
    - 179
    // 2026-12-15、働きの印の表の不定詞のまとまり454か所の「印 訳」と③直訳の訳、用法の名前と訳し方の表で +461
    // （用法の鍵は英字。requests/2026-12-15-infinitive-usage-gloss.json）。
    + 461
    // 2026-12-15、単語帳から外す操作の文言（学習者画面に数えた15件と同じ）で +15（requests/2026-12-15-word-book-remove.json）。
    + 15
    // 2026-12-15、名作にライクロフトの私記を足して +1957：構造台帳 580・直訳 83・文脈の意味の表 780・働きの印 182・作品の単語 193・
    // 熟語の表 52・段落解説 48・キーポイント 14・設問と選択肢の説明 15・作品の情報 9・目印の判定 1（requests/2026-12-15-ryecroft-literature.json）。
    + 1957
    // 同じ依頼で、不定詞の用法の仕組み（requests/2026-12-15-infinitive-usage-gloss.json）がライクロフトの私記の不定詞12か所に文の訳を足して +12、
    // 不定詞のまとまりと重なった 47文の受け身の印の行を外して -1。
    + 12 - 1
    // 2026-12-16、長文読解ルールに米英の読解の用語15個（名前と一文の説明）を足して +30（requests/2026-12-16-reading-terms-prototype.json）。
    + 30
    // 2026-12-16、長文読解30ルールの「本文で使うと」（長文の題・場所・手順の当てはめ・読み取れたこと）とカードの欄の文で +157
    // （requests/2026-12-16-rule-application-references.json）。
    + 157
    // 同じ依頼で、英語の長文の指示語・代名詞が指す中身の表（src/data/reading-references.js、中身2,185語と画面に足す「（＝」）で +2186。
    + 2186
    // 同じ依頼で、段落ごとの通し解説（src/data/reading-paragraph-applications.js の775段落と、段落解説の欄の見出し）で +777。
    + 777
    // 2026-12-16、長文の監査で代名詞の this・that の②の意味を直し、文脈の意味の表と働きの印の表の日本語が 4 減った
    // （requests/2026-12-16-reading-content-audit.json）。
    - 4
    // 2026-12-17、一覧を確認の全3部品に「再表示（同じ条件で最新の状態）」とその処理・注記を足して +9
    // （requests/2026-12-17-catalog-refresh-latest.json）。
    + 9
    // 2026-12-17、英語の名作の読解チェックの質問の和訳21と、長文の答え合わせの見出し「設問の和訳」を消した -1 で +20
    // （requests/2026-12-17-reading-check-question-ja.json）。
    + 20
    // 2026-12-17、長文の②語句の段の働きのまとまりの訳を全件読み直して直し（scripts/data/reading-role-gloss-review.tsv。
    // requests/2026-12-17-role-gloss-grammar.json）、表 src/data/reading-role-labels.js の日本語が 12 減った（同じ訳にそろって重なった分と、外した印の分）。
    - 12
    // 2026-12-17、本文の元の語の束の台帳（src/data/etymology-origins.js。5,723束の言語名と本文に書かれた意味）で +10679、
    // 同じ語源の単語の一覧の画面の文言で +28（requests/2026-12-17-etymology-origin-word-lists.json）。
    + 10679 + 28
    // 2026-12-17、長文の①準備の記号の見方：記号9種類の解説・読む手順6段・中心文の見つけ方・評論でない長文の代わりに追う点
    // （src/data/mark-guide.js）、中心文の段落を付けない理由18件（src/data/key-sentences.js）、部品の文言22件で +123
    // （requests/2026-12-17-prep-mark-guide.json）。
    + 123
    // 2026-12-17、自作カードの操作を画面下部の枠の「編集」の欄にまとめた文言で +8（requests/2026-12-17-custom-cards-dock.json）。
    + 8
    // 2026-12-17、junior high school（中学校）のように2語以上で1つの名詞になる語の並び749件を熟語の表に入れ
    // （src/data/reading-phrase-taps.js の日本語が増え）、まとまりの語の1語ずつの意味が文脈の意味の表
    // （src/data/reading-context-glosses.js）から消えて、差し引き -287（名作の rose・singed の文ごとの語義と注記を含む。
    // requests/2026-12-17-compound-noun-gloss.json）。
    - 287
    // 2026-12-17、講師の目の監査で①準備の記号の解説に判断のしかた5段（not A but B・then の2通り・新しい論点・one と another など）を足し、
    // 実例の読み方の一言と「前の文」の見出しで +28（requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
    + 28
    // 2026-12-17、長文の②語句の段の下線の意味の全件を⑤和訳と照らして読み、和訳と合わない意味を人が決めた意味に直して
    // （文脈の意味の表 src/data/reading-context-glosses.js に1語ずつの意味が増え）+2117（requests/2026-12-17-all-gloss-translation-check.json）。
    + 2117
    // 2026-12-17、has・had・does・did・been の下線の下の変化形の説明（haveの三人称単数 など）を、文脈の意味の表に
    // 1語ずつ書いた意味（あります など）に直して +78（requests/2026-12-17-form-description-glosses.json）。
    + 78
    // 2026-12-17、起動を軽くするため英単語の分野・品詞の定数を src/data/vocab-fields.js へ移し、数える道具が vocab.js の途中で
    // 引用符を読みずらしていて数えていなかった分野の名前・説明・元の分類75件が数えられるようになった。ほかに一覧の読み込み中の文と
    // 後から読む処理の例外の文で +2（メニューのボタンの文は移しただけ）。計 +77（requests/2026-12-17-faster-startup-loading.json）。
    + 77 + 34 + 67
    // 2026-12-18、読解の要点の一覧の画面と3つの一覧の上の入口のカードをなくし（長文のリストと重なるため）、説明の文とテストを書きかえて
    // 548743 から 548727 になった（requests/2026-12-18-reading-key-points-merge.json）。
    - 16
    // 2026-12-18、要点のページに①準備と同じ読み方の中身を載せて +9（requests/2026-12-18-reading-key-points-guides.json）。
    + 9
    // 2026-12-18、英語の長文99本の講師の解説と文の役割、読解ルール30件・記号9種類・読む手順6つの講師のひとこと、
    // 文の役割とパラグラフリーディングの説明、赤の文の呼び名をトピックセンテンスにした文で +596（同じ依頼）。
    + 596
    // 2026-12-18、読む前に決めることを中身に触れない形に書き直し、言い換え52組と④文型の段落ごとの読み方・⑤⑥の見出し、
    // テーマの読み方8か所の書き直しで +55（requests/2026-12-18-reading-key-points-no-spoiler.json）。
    + 55
    // 2026-12-18、「講師：」「講師のひとこと：」の札を消し、見出しを言いかえて -2（requests/2026-12-18-remove-instructor-labels.json）。
    - 2
    // 2026-12-18、「赤の文」をトピックセンテンスに言い換え、逆接・譲歩・対比の説明を書き直し、用語2つと英米の読み方の道具6つを足して +80
    // （requests/2026-12-18-reading-terms-us-uk-review.json）。
    + 80
    // 2026-12-18、現代文の論理の印と構造の台帳（全23本・254段落の印の語句）・ルール35件の図・読む前に決めること23本・小説と随筆の要旨6本・
    // 読み方の型・画面の見出しと説明で +1712（requests/2026-12-18-gendai-reading-structure.json）。
    + 1712
    // 2026-12-18、現代文の札を4文字以内にするため、印の語句を5か所外し・移して -4（requests/2026-12-18-gendai-badge-max-4.json）。
    - 4
    // 2026-12-18、分かりにくい図の書き直し（図ごとの直しの表 figureClarityFixTable.js の地名・凡例・矢印の名前・注記と、
    // 理由のコメント、図の部品に書いた名前・説明）で +712（requests/2026-12-18-subject-figure-clarity.json）。
    + 712
    // 2026-12-18、長文の②語句の段の道具「下線と意味」で +1（requests/2026-12-18-reading-gloss-visibility.json）。
    + 1
    // 2026-12-18、「下線を消す」とコードの断片の分かれで +2（requests/2026-12-18-reading-gloss-clear.json）。
    + 2 + 3018 + 5
    // 2026-12-19、同じ依頼の d〜h の見出し語・ほかの意味・関連語の説明・10語の文章などで +2881。
    + 2881
    // 2026-12-19、暗記の文章の確認の押せないボタンの文を消し、残りの語数とまとめて付けるボタンの文で +4
    // （requests/2026-12-19-sentence-mark-all.json）。
    + 4 + 21
    // 2026-12-19、確認の書き取りの並べる画面に意味の黒塗りを置き、最後を「まだ」「覚えた」にして、
    // 「意味を思い出しながら並べよう」「N回の書き取りが終わりました」の分かれで 3 増えた（requests/2026-12-19-card-confirm-drill-meaning-each-round.json）。
    + 3
    // 2026-12-20、確認の意味を暗記カードと同じに全部の意味を「・」でつなぎ、その「・」で 1 増えた
    // （requests/2026-12-20-card-confirm-drill-study-meaning.json）。
    + 1
    // 2026-12-20、確認の書き取りの回と回の間の移り方（すぐ・1.5秒・3秒・次へを押す）を下部の枠とメニューの設定に置き、
    // 見出し・説明・「次へ（N回目）」などで 11 増えた（requests/2026-12-20-card-confirm-drill-flow-setting.json）。
    + 11
    // 2026-12-20、読解方法に図形を織り交ぜる改訂（英語のルールの「図で確認」と解説の「言い換えを追う」を足し、「本文で使うと」の欄とデータ・現代文の「このルールを使う問題」を消した差し引き）で 2077 増えた（requests/2026-12-20-reading-method-with-marks.json）。
    + 2077
    // 2026-12-20、漢字語の切れ端を作らない言い方に直した分（両方を言う・いくつもの画面 など）で 805 増えた（requests/2026-12-20-reading-method-with-marks.json）。
    + 805
    // 2026-12-20、現代文の文化論のルールを日本と日本以外の構図に書き直し、言い換えの図解の重なった行（595行）を消したので 2097 減った（requests/2026-12-20-gendai-culture-rule-japan-vs-others.json）。
    - 2097
    // 2026-12-22、同じ変更の切れ端の減りと、意味の表の2つの文字列を合わせて 2 増えた（requests/2026-12-22-passage-word-tap.json）。
    + 2
    // 2026-12-23、会話表現のデータ（349表現・67場面・269問と別の会話の復習269問・人・場所・あいさつ）と画面の文、検査とテストの文で 6814 増えた（requests/2026-12-23-conversation-story.json）。
    + 6814
    // 2026-12-24、会話表現の相手の気持ち（269問と復習269問の3つの言い方）・気持ちの選択（67場面と12場面の3段）・復習の前置きなどの文で 2943 増えた
    // （requests/2026-12-23-conversation-flow-relations.json）。
    + 2943
    // 2026-12-24、会話表現の答え合わせから解説の表示（表現の解説・3つの言い方のちがい）をなくして 4 減った（requests/2026-12-24-conversation-remove-explanations.json）。
    - 4
    // 2026-12-24、会話表現の会話を長くし、分かれ道と4択を入れた変更で 1318 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1318
    // 2026-12-24、会話表現の慣れてきたころ8場面に足した問いの分（2026-12-24）で 1055 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1055
    // 2026-12-24、会話表現の顔なじみが増えたころ8場面に足した問いの分（2026-12-24）で 1014 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1014
    // 2026-12-24、会話表現の町の一員になったころ8場面に足した問いの分（2026-12-24）で 1069 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1069
    // 2026-12-24、会話表現の2年目・戻ってきたばかりのころの7場面を長くしたで 1040 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1040
    // 2026-12-24、会話表現の再留学1〜3章（21場面）に、会話を長くする問いと分かれ道を足したで 1753 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1753
    // 2026-12-24、会話表現の再留学4・5章（14場面）に、会話を長くする問いと分かれ道を足し、誤答を入試の型に書き直したで 2015 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 2015
    // 2026-12-24、会話表現の1つ目の留学に、高校入試に出る11場面を足したので 2979 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 2979
    // 2026-12-24、会話表現の2つ目の留学に、大学入試に出る7場面を足したので 1895 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1895
    // 2026-12-24、会話表現の2つ目の留学に、大学入試に出る6場面を足したので 1650 増えた（requests/2026-12-24-conversation-real-turns.json）。
    + 1650
    // 2026-12-24、会話表現の滞在日をなくし、話題の会話40とつなぎ・範囲選び・続けた会話の結果を足した変更で 3833 増えた（requests/2026-12-24-conversation-endless-routes.json）。
    + 3833
    // 2026-12-24、会話表現の選択肢511件を書き直し、進むボタンをなくしたので 1 減った（requests/2026-12-24-conversation-chat-flow.json）。
    - 1
    + 6
    // 2026-12-25、中学の語の語法（src/data/word-usage-junior.js・src/lib/wordUsageRule.js・src/components/WordUsageRule.jsx）と
    // own の参考書の項目・問題3問（requests/2026-12-25-junior-word-usage-cards.json）。
    + 3650
    // 2026-12-25、準2級・2級の語の語法（src/data/word-usage-high.js）（requests/2026-12-25-high-word-usage-cards.json）。
    + 3759
    // 2026-12-25、数学の解く画面の選択肢を画面下部の欄に移した文言（requests/2026-12-25-math-choices-bottom.json）。
    + 3
    // 2026-12-25、数学の「わからない」を1つの部品にまとめて選択肢と並べ、残りの空所の数の文をなくした（requests/2026-12-25-math-unknown-inline.json）。
    - 4
    // 2026-12-25、準1級・1級の語の語法（src/data/word-usage-top.js）（requests/2026-12-25-top-word-usage-cards.json）。
    + 3031
    // 2026-12-25、同じ書き直しで、ソース全体は -1（requests/2026-12-25-progress-save-file.json）。
    - 1
    // 2026-12-26、現代文23本・131まとまりの読み取り方と主張の捉え方の文で +345（requests/2026-12-26-gendai-plain-text-structure.json）。
    + 345
    // 2026-12-26、問題提起・問いかけの◇の台帳・説明で +121（requests/2026-12-26-question-diamond-mark.json）。
    + 121
    // 2026-12-26、現代文の①準備の、◇の付く問いの読み方で +16（requests/2026-12-26-gendai-question-guide.json）。
    + 16
    // 2026-12-26、参考にした入試の表示〔参考：◯◯〕（ExamReference.jsx・examReferences.js・表のデータ4ファイル）と、英作文のテーマ別21題の書き直しなど（requests/2026-12-26-copyright-and-exam-credit.json）。
    - 5
    // 2026-12-26、入試をもとにした文法・語法の問題1,270問（src/data/grammar-exam/）と、解く部品 src/components/GrammarExamQuestion.jsx・文法の入口の「入試」の区分で +433（requests/2026-12-26-grammar-exam-questions.json）。
    + 433
    // 2026-12-27、漢語「江」の例文に当てる読み（江流・こうりゅう）で +2（requests/2026-12-27-rest-of-content-read.json）。
    + 2
    // 2026-12-27、実力診断の説明の1文と、入試の区分とちがう入試にならった問題を止める文、書き直した16問の文（requests/2026-12-27-grammar-exam-track-mix.json）。
    + 2
    // 2026-12-27、文法の「なぜ」の説明（src/data/grammar-whys/ の10ファイル・部品 src/components/GrammarWhys.jsx・src/lib/grammarWhyKey.js）で（requests/2026-12-27-grammar-why-explanations.json）。
    + 2504
    // 2026-12-27、大学入試をもとにした文法・語法の追加420問（more-pre2.js・more-2.js・more-pre1.js・more-1.js。requests/2026-12-27-university-exam-expand.json）。
    + 9
    // 2026-12-27、古文・漢文に、入試の問われ方をもとにした問題232問（短文解釈60・古典文法96・古典常識56・返り点20）とふりがなの読みを足した。
    + 3142
    // 2026-12-27、現代文の大学入試コースに5本・28問を足した分
    + 1676
    // 2026-12-27、大学入試の段の長文の設問60問・リスニング50問（和訳・選択肢の説明・参考の表。requests/2026-12-27-university-exam-expand.json）を足した分
    + 1060
    // 2026-12-27、大学入試の問題を約1.5倍にした分と、足した文法の「なぜ」の説明26件
    + 52
    // 2026-12-27、社会・理科の実力診断の画面・処理・入試の出題数の表で +90（requests/2026-12-27-junior-subject-diagnostic.json）。
    + 90
    // 2026-12-27、漢文の読解12編60問の画面・部品・本文と、竪点の表示（requests/2026-12-27-university-exam-gaps.json）。
    + 1212
    // 2026-12-27、共通テストの形の長文4本（物語・複数の文書・下書きの直し・意見の読み比べ）を足した（requests/2026-12-27-university-exam-gaps.json）。
    + 2725
    // 2026-12-28、中学総合の表示名と、選択肢の長さ・正誤の組み合わせの偏りの直しで +647（requests/2026-12-28-subject-junior-combined.json）。
    + 647
    // 2026-12-28、会話表現を中断したときのまとめ（学んだ表現・言い直したい言い方・ぴったりに答えた会話・ここまでのまとめ）の文言で +20
    // （requests/2026-12-28-conversation-stop-summary.json）。
    + 20
    // 2026-12-28、単語画面の副題を、単語帳の入口がないときの文に分けて +1（requests/2026-12-28-word-book-tile-when-content.json）。
    + 1
    // 2026-12-28、長文②の下線の意味1,599件を直して、意味の表（reading-context-glosses.js）と印の表（reading-role-labels.js）の行が増えた分と、
    // 国語の語彙の説明の型の書き直し（requests/2026-12-28-reread-leftovers.json）。
    + 400
    // 2026-12-28、国語の縦書きの文で（requests/2026-12-28-kokugo-vertical-app.json）。
    + 7
    // 2026-12-28、選択肢に残っていた長さ・正誤・言い方の偏りの直し（requests/2026-12-28-choice-bias-remaining.json）。
    + 2141
    // 2026-12-28、英和辞書の抜けの i〜l：見出し語130語（意味・例文の和訳・語の成り立ち）、ほかの意味15件、変化形・ほかの品詞の形・つづり注意・
    // 使い分け・カタカナ語・語法・和英辞書の読みと使い分け・元の語の束・基本の語・語源解説の一言と対比の文・形の似た語の説明・10語を含む文章16本と語の意味で +1921
    // （requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + 1921
    // 2026-12-28、英和辞書の抜けの見出し語（p）の本文・台帳・10語を含む文章で +2139（requests/2026-12-18-dictionary-basic-word-gaps.json）。
    + 2139
    // 2026-12-29、国語アプリ以下の全画面の縦書きの文で（requests/2026-12-29-kokugo-all-vertical.json）。
    + 4
   + 1294
    // 2026-12-30、中学理科の文で書く296問を札を並べる形にした画面の文言と、札・使わない札の理由・順の考え方のデータ（src/data/subjects/science1Arrange.js・science2Arrange.js・science3Arrange.js・scienceArrangeForms.js）で（requests/2026-12-30-science-written-arrange-prototype.json）。
    + 1797
    // 2026-12-30、社会の実力診断に高校地理・高校歴史の範囲を足した画面の文言と処理・出題数の表で（requests/2026-12-30-high-school-social-diagnostic.json）。
    + 17
    // 2026-12-30、英単語の暗記の「確認」に置いた発音ボタンの名前（この単語・確認の書き取り）で +2（requests/2026-12-30-confirm-drill-speak-button.json）。
    + 2
    // 2026-12-30、熟語・構文の「確認」の発音ボタンに渡す名前（この熟語・この構文・この表現）で +1（requests/2026-12-30-confirm-drill-speak-phrase.json）。
    + 1
    // 2027-01-01、「確認」のあいだ下部の「音声」の枠の英語を伏せて出す名前（この単語・この熟語など・◯◯の例文）で +3（requests/2027-01-01-confirm-drill-speech-panel-hide.json）。
    + 3
    // 2026-12-30、数学の単元ページの①を「生まれたきっかけ」「役に立つところ」の2つだけにして（requests/2026-12-30-math-learn-origin-use.json）。
    + 212
    // 2026-12-30、実力診断を通しで出し、途中で中断しても弱点を見られるようにした画面の文言と処理で（requests/2026-12-30-diagnostic-straight-through.json）。
    + 32
    // 2027-01-02、iPhone アプリの差し替えの部品（src/lib/iosApp.js）と、アプリ用の保存・起動の失敗の文、ポリシーとサポートへのリンクで（requests/2027-01-02-iphone-app.json）。
    + 8)
  assert.equal(result.issues.length, 0)
})

test('JSXの地の文を改行でつなぐ所は、つなぎ目の前後が日本語のときだけ止める', () => {
  const source = [
    'export const Joined = () => (',
    '  <p>',
    '    この問題数は、すべての暗記・テストに使われます。',
    '    今の番号より少なくしても、記録は残ります。',
    '  </p>',
    ')',
    'export const Split = ({ count }) => (',
    '  <p>',
    "    {'この問題数は、すべての暗記・テストに使われます。'}",
    "    {`今の${count}問より少なくしても、記録は残ります。`}",
    '    全{count}語',
    '    <strong>強調</strong>',
    '    あとの文です。',
    '  </p>',
    ')',
    'export const English = () => (',
    '  <p>',
    '    English sentences',
    '    may wrap freely.',
    '  </p>',
    ')',
    'export const Mixed = () => (',
    '  <p>',
    '    級別は各4問の結果です。',
    '    1マスだけで決めない。',
    '  </p>',
    ')',
  ].join('\n')

  assert.deepEqual(jsxTextLineJoins(source), [
    { line: 3, before: 'この問題数は、すべての暗記・テストに使われます。', after: '今の番号より少なくしても、記録は残ります。' },
    { line: 24, before: '級別は各4問の結果です。', after: '1マスだけで決めない。' },
  ])
})

test('結果画面へ至る全23経路は、回答と次の行動を直接示す日本語だけを使う', () => {
  assert.equal(SHARED_RESULT_ENTRIES.length, 7)
  assert.equal(DEDICATED_RESULT_SURFACES.length, 16) // 2026-12-27、漢文の読解（KanbunReadingQuiz.jsx）で1つ増えた（requests/2026-12-27-university-exam-gaps.json）。
  assert.equal(SHARED_RESULT_ENTRIES.length + DEDICATED_RESULT_SURFACES.length, 23) // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）で23。

  const sharedSources = SHARED_RESULT_ENTRIES.map((relative) => {
    const source = read(relative)
    assert.match(source, /navigate\('sessionResult'/, `${relative} must reach the shared result`)
    return source
  })
  const dedicatedSources = DEDICATED_RESULT_SURFACES.map(([relative, marker]) => {
    const source = read(relative)
    assert.match(source, marker, `${relative} must retain its result branch`)
    return source
  })
  const resultImplementations = [
    read('../src/screens/SessionResult.jsx'),
    read('../src/components/StudyCompletionReport.jsx'),
    ...dedicatedSources,
  ]

  assert.doesNotMatch(
    [...sharedSources, ...resultImplementations].join('\n'),
    RESULT_COPY_FORBIDDEN,
  )
})
