import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

import { PHRASES } from '../src/data/phrases.js'
import { LISTENING_ITEMS } from '../src/data/listening.js'
import {
  APP_MENU_ACTIONS,
  APP_MENU_ITEMS,
  APP_MENU_SCREEN_DESTINATIONS,
} from '../src/lib/appMenu.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

const blockBetween = (source, start, end) =>
  source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)))

test('リスニングは210問を保持し、音声選択肢を番号で区別して重複案内を出さない', () => {
  const landing = read('../src/screens/Listening.jsx')
  const quiz = read('../src/screens/ListeningQuiz.jsx')

  // 2026-12-27、大学入試の段（準2級〜1級）に、入試の問われ方をもとにしたリスニング50問を足した（requests/2026-12-27-university-exam-expand.json）。
  assert.equal(LISTENING_ITEMS.length, 210)
  assert.doesNotMatch(`${landing}\n${quiz}`, /準備ができたら再生|音声で聞く/)
  assert.match(quiz, /第\{displayIndex \+ 1\}番を選ぶ/)
  assert.match(quiz, /aria-label=\{hideText \? `第\$\{displayIndex \+ 1\}番を選ぶ` : choice\.text\}/)
  assert.match(quiz, /playsUsed === 0[\s\S]*'問題を再生する'/)
})

test('熟語・構文は全2,348項目を級別内訳まで表示する', () => {
  const phrases = read('../src/screens/Phrases.jsx')
  const idioms = PHRASES.filter((item) => item.kind === 'idiom')
  const syntax = PHRASES.filter((item) => item.kind === 'syntax')

  assert.equal(PHRASES.length, 2348)
  assert.equal(idioms.length, 1998)
  assert.equal(syntax.length, 350)
  assert.match(phrases, /data-phrase-corpus-summary/)
  assert.match(phrases, /data-phrase-level-table/)
  assert.match(phrases, /PHRASE_COUNTS\.idiom/)
  assert.match(phrases, /PHRASE_COUNTS\.syntax/)
})

test('語源の全公開入口は語根の暗記・テスト・一覧と通常の単語暗記をそろえる', () => {
  const roots = read('../src/screens/Roots.jsx')
  const modeData = read('../src/data/etymology-compression.js')
  const history = read('../src/data/etymology-history.js')
  const pack = read('../src/screens/EtymologyPack.jsx')
  const rootDetail = read('../src/screens/RootDetail.jsx')
  const vocabLevels = read('../src/screens/VocabLevels.jsx')
  const notebook = read('../src/screens/MyList.jsx')
  const appMenu = read('../src/lib/appMenu.js')
  const analytics = read('../src/lib/learningAnalyticsReport.js')
  // 教材の登録表は、社会・理科とそれ以外に分けてある（2026-12-22）。
  const learningContent = ['Progress', 'Core', 'Subjects'].map((part) => read(`../src/lib/learningContent${part}.js`)).join('\n')
  const app = read('../src/App.jsx')
  const wordBits = read('../src/components/WordBits.jsx')

  assert.match(roots, /data-etymology-intro/)
  assert.match(roots, /形を見る/)
  assert.match(roots, /意味をつなぐ/)
  assert.match(roots, /単語を暗記/)
  assert.match(roots, /data-etymology-dashboard/)
  assert.match(roots, /grid grid-cols-2 gap-2/)
  assert.match(roots, /aria-label="語源カードの進み具合で絞り込む"/)
  assert.match(roots, /data-etymology-card-browser/)
  assert.doesNotMatch(roots, /data-etymology-filters|originSource|もとの言語/)
  assert.match(wordBits, /etymologyCardsForWord/)
  assert.match(wordBits, /関連する\{card\.coverageIds\.length\}語/)
  assert.doesNotMatch(wordBits, /確認済み・関連する/)
  assert.match(wordBits, /data-reference-root-summary/)
  assert.match(wordBits, /語根を開くと、同じ由来の単語をまとめて確認できます/)
  assert.match(roots, /data-etymology-actions/)
  assert.match(pack, /data-etymology-pack-actions/)
  const activeEtymology = `${roots}\n${pack}\n${rootDetail}`
  assert.equal((activeEtymology.match(/data-etymology-word-study-action/g) ?? []).length, 3)
  assert.equal((activeEtymology.match(/navigate\('vocabStudy'/g) ?? []).length, 3)
  // カードを1枚開いた画面は、語根1つの暗記・テストではなく紐づく単語の暗記・テストを出す。
  const openedCard = `${pack}\n${rootDetail}`
  assert.equal((openedCard.match(/data-etymology-word-quiz-action/g) ?? []).length, 2)
  assert.equal((openedCard.match(/navigate\('vocabQuiz'/g) ?? []).length, 2)
  assert.doesNotMatch(openedCard, /語根を暗記|語根をテスト/)
  assert.doesNotMatch(openedCard, /navigate\('etymologyStudy'|navigate\('etymologyQuiz'/)
  assert.doesNotMatch(activeEtymology, /2択|単語クイズ|意味を見て学ぶ/)
  // 語根そのものも、単語・熟語と同じ「暗記・テスト・一覧を確認」でそろえる。
  assert.match(roots, /navigate\('etymologyStudy'/)
  assert.match(roots, /navigate\('etymologyQuiz'/)
  assert.match(roots, /LearningViewTabs/)
  assert.match(roots, /NormalLearningRecordList/)
  assert.match(roots, /data-etymology-entry="all"/)
  assert.match(vocabLevels, /語源から関連英単語を暗記/)
  assert.match(appMenu, /語源から関連英単語を一緒に暗記/)
  assert.doesNotMatch(`${vocabLevels}\n${appMenu}`, /語源の確認問題|2択/)
  assert.match(notebook, /domain\.id === 'etymology' \? \([\s\S]*単語を暗記/)
  assert.match(notebook, /getEtymologyPack\(id\)\?\.studyIds/)
  const notebookEtymology = blockBetween(notebook, "if (domainId === 'etymology' && mode === 'words') {", 'const target = wordBookLaunchTarget(')
  assert.match(notebookEtymology, /navigate\('vocabStudy'/)
  assert.doesNotMatch(notebookEtymology, /navigate\('vocabQuiz'/)
  assert.match(app, /etymologyStudy: EtymologyStudyScreen/)
  assert.match(app, /etymologyQuiz: EtymologyQuizScreen/)
  assert.match(analytics, /domain === 'etymology'[\s\S]{0,600}etymologyStudy' : 'etymologyQuiz'/)
  assert.match(learningContent, /srsContent\('etymology'[\s\S]*'etymologySrs'/)
  assert.doesNotMatch(`${activeEtymology}\n${wordBits}`, /もとの形・言語|もとの言語|どの言語から/)
  assert.doesNotMatch(`${activeEtymology}\n${wordBits}`, /現在義|共通軸|記載上の出発言語|濃縮パック/)
  // 廃止したのは2択の正誤問題を出す旧実装だけ。
  assert.equal(existsSync(new URL('../src/components/EtymologyKnowledge.jsx', import.meta.url)), false)
  for (const required of [
    '../src/screens/EtymologyStudy.jsx',
    '../src/screens/EtymologyQuiz.jsx',
    '../src/lib/etymologyQuiz.js',
  ]) {
    assert.equal(existsSync(new URL(required, import.meta.url)), true, required)
  }
})

test('単語テストは解答直後に語源を表示し、詳細遷移を必須にしない', () => {
  const quiz = read('../src/screens/VocabQuiz.jsx')
  const study = read('../src/screens/VocabStudy.jsx')
  const detail = read('../src/screens/WordDetail.jsx')

  // 語の成り立ちの欄は、似た語の欄を畳んで出す（lookalikeCollapsed）などの属性がついてもよい。
  assert.match(quiz, /answered && \([\s\S]*<EtymologyBlock word=\{word\}[^>]*\/>/)
  assert.match(quiz, /辞書ページで関連語も見る/)
  // 暗記カードの中身は辞書ページと同じ部品（WordStudyCard）。語源はカードの部品が出す。
  assert.match(study, /<WordStudyCard\b/)
  assert.match(read('../src/components/WordStudyCard.jsx'), /<EtymologyBlock/)
  assert.match(study, /辞書ページで関連語も見る/)
  assert.match(detail, /screenRef\.current\?\.scrollTo\(\{ top: 0 \}\)/)
  assert.match(detail, /\[word\?\.id\]/)
  assert.doesNotMatch(`${quiz}\n${study}`, /語源をくわしく見る|くわしく見る/)
})

test('学習分析は計算方法・記録数・図表・個別助言・値の限界を一画面で説明する', () => {
  const analytics = read('../src/components/LearningAnalytics.jsx')
  const progress = read('../src/screens/Progress.jsx')

  for (const marker of [
    'data-learning-analysis-report',
    'data-analysis-summary-table',
    'data-dimension-grade-table',
    'data-skill-analysis-table',
    'data-interval-recall-chart',
    'data-hourly-analysis-matrix',
    'data-action-plan-table',
    'data-scientific-basis',
    'data-activity-progress-split',
    'data-learning-gradebook',
    'data-24-hour-effect-clock',
    'data-memory-pass-effect',
    'data-personalized-prescriptions',
    'data-random-study-wisdom',
  ]) {
    assert.match(analytics, new RegExp(marker))
  }
  assert.doesNotMatch(analytics, /data-forgetting-curve-analysis|忘却曲線|記憶段階|復習の段階|覚えている見込み/)
  assert.doesNotMatch(analytics, /profile\.score|dimension\.score|gradeClass\(|group\.grade/)
  assert.match(analytics, /おすすめは学習記録をもとにした目安/)
  // 学び方の中身は残し、論文の書誌・リンクや出典確認の説明は生徒の画面に載せない。
  assert.match(analytics, /答えを見る前に、自力で一度思い出す。/)
  assert.doesNotMatch(analytics, /doi\.org|citation|参考文献|出典を確認した|科学的根拠と限界|このアプリの問題結果から求めた目安/)
  assert.match(progress, /data-progress-record-summary/)
  assert.match(progress, /data-level-progress-table/)
  assert.doesNotMatch(progress, /data-etymology-progress-table/)
  assert.match(progress, /onNavigate=\{\(screen, params\) => navigate\(screen, params\)\}/)
})

test('上部メニューとマイ学習は全教材種類・既存の出題ソースを接続する', () => {
  const app = read('../src/App.jsx')
  const header = read('../src/components/AppShell.jsx')
  const learning = read('../src/screens/MyLearning.jsx')
  // 教材の登録表は、社会・理科とそれ以外に分けてある（2026-12-22）。
  const learningCatalog = ['Progress', 'Core', 'Subjects'].map((part) => read(`../src/lib/learningContent${part}.js`)).join('\n')

  assert.match(app, /myLearning: MyLearningScreen/)
  assert.match(app, /<AppShell>/)
  assert.doesNotMatch(app, /BottomNav|nav=\{/)
  assert.match(header, /data-global-menu-button/)
  assert.match(header, /aria-label="メニューを開く"/)
  assert.ok(APP_MENU_SCREEN_DESTINATIONS.includes('myLearning'))
  assert.ok(APP_MENU_SCREEN_DESTINATIONS.includes('progress'))
  assert.match(learning, /data-my-learning-screen/)
  assert.match(learning, /data-learning-content-group={group\.id}/)
  assert.match(learning, /data-learning-content={content\.id}/)
  for (const label of ['英単語', '熟語・構文', '英文法', 'リスニング', 'ディクテーション', '語源', '古典単語', '漢語']) {
    assert.match(`${learning}\n${learningCatalog}`, new RegExp(label))
  }
  for (const screen of ['vocabLevels', 'phrases', 'grammar', 'listening', 'dictation', 'roots']) {
    assert.match(learningCatalog, new RegExp(`'${screen}'`))
  }
})

test('メニューの全教材・個人機能は公開ルートに存在し、履歴消去は一つの選択画面へ集約する', () => {
  const app = read('../src/App.jsx')
  const menu = read('../src/components/SpeechSettings.jsx')
  const screenMap = blockBetween(app, 'const SCREENS = {', '// 全公開画面')
  const publicScreens = new Set(
    [...screenMap.matchAll(/^  ([A-Za-z][A-Za-z0-9]*):/gm)].map((match) => match[1]),
  )

  // 2026-12-08、国語アプリのホーム（kokugoHome）で 96。メニューは国語アプリの行で 32 行・画面の行 28。
  // 2026-12-11、国語の語彙の4画面（kokugoVocabHome・kokugoVocab・kokugoVocabStudy・kokugoVocabQuiz）で 100、メニューの教材の行「国語・語彙」で 33 行（requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 2026-12-11、数学の入試の計算の2画面（mathCalc・mathCalcSolve）で 102。メニューの行は変わらない（requests/2026-12-11-math-calc-from-exams.json）。
  // 2026-12-12、国語辞書の画面（kokugoDictionary）で 103、メニューの画面の行「国語辞書」で 34 行・画面の行 30（requests/2026-12-12-kokugo-dictionary.json）。
  // 2026-12-17、語の成り立ちの元の語から開く同じ語源の単語の一覧（originWords）で 104。メニューの行は変わらない（requests/2026-12-17-etymology-origin-word-lists.json）。
  // 2026-12-18、現代文の読解の要点（gendaiKeyPoints）で 105。メニューの行は変わらない（requests/2026-12-18-gendai-reading-structure.json）。
  // 2026-12-23、会話表現の3画面（conversation・conversationPlay・conversationExpressions）で 108、メニューの教材の行「会話表現」で 35 行・画面の行 31（requests/2026-12-23-conversation-story.json）。
  // 2026-12-25、和英辞書の画面（waeiDictionary）で 109、メニューの画面の行「和英辞書」で 36 行・画面の行 32（requests/2026-12-25-waei-dictionary.json）。
  // 2026-12-27、社会・理科の実力診断の2画面（socialDiagnostic・scienceDiagnostic）で 111。メニューの行は変わらない（requests/2026-12-27-junior-subject-diagnostic.json）。
  // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）の2画面で 113。メニューの行は変わらない。
  assert.equal(publicScreens.size, 113)
  assert.equal(APP_MENU_ITEMS.length, 36)
  assert.equal(APP_MENU_SCREEN_DESTINATIONS.length, 32)
  assert.deepEqual(
    APP_MENU_SCREEN_DESTINATIONS.filter((screen) => !publicScreens.has(screen)),
    [],
  )
  assert.equal(new Set(APP_MENU_SCREEN_DESTINATIONS).size, APP_MENU_SCREEN_DESTINATIONS.length)
  assert.deepEqual(APP_MENU_ACTIONS, ['advisor', 'analytics', 'settings', 'reset'])
  assert.match(menu, /data-reset-select-all/)
  assert.match(menu, /data-reset-group=\{group\.id\}/)
  assert.doesNotMatch(menu, /DataManagementPanel|data-data-management-panel|clearLearningData/)
})
