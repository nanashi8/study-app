import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  APP_FRAME_HEIGHT_VAR,
  SAFE_AREA_BOTTOM_VAR,
  SAFE_AREA_TOP_VAR,
  VISUAL_VIEWPORT_HEIGHT_VAR,
  VISUAL_VIEWPORT_TOP_VAR,
  isTextEntryElement,
  resolveAppFrameHeight,
  resolveSafeAreaTop,
  statusBarFallback,
  syncSafeArea,
} from '../src/lib/safeArea.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const repoRoot = fileURLToPath(new URL('../', import.meta.url))

function sourceFilesUnder(relativeDir) {
  const files = []
  const visit = (absoluteDir) => {
    for (const entry of readdirSync(absoluteDir, { withFileTypes: true })) {
      const absolutePath = join(absoluteDir, entry.name)
      if (entry.isDirectory()) visit(absolutePath)
      else if (/\.(?:jsx|js)$/.test(entry.name)) {
        files.push({
          path: absolutePath.slice(repoRoot.length),
          source: readFileSync(absolutePath, 'utf8'),
        })
      }
    }
  }
  visit(join(repoRoot, relativeDir))
  return files
}

const sourceFiles = sourceFilesUnder('src')

test('セーフエリアの実測値があるときは、そのまま使う', () => {
  assert.equal(resolveSafeAreaTop({ measuredTop: 59, standalone: true }), 59)
  assert.equal(resolveSafeAreaTop({ measuredTop: 47, standalone: false }), 47)
  assert.equal(resolveSafeAreaTop({ measuredTop: 20, standalone: true, viewportHeight: 800 }), 20)
})

test('ホーム画面アプリで実測0のときは、時刻表示ぶんを補う', () => {
  // iPhone 15 Pro 相当。画面の高さをまるごと使っている＝時刻表示の下まで描いている。
  const top = resolveSafeAreaTop({
    measuredTop: 0,
    standalone: true,
    viewportWidth: 393,
    viewportHeight: 852,
    screenWidth: 393,
    screenHeight: 852,
  })
  assert.equal(top, 59)

  // ノッチのない機種は時刻表示も低い。
  assert.equal(statusBarFallback({ screenWidth: 375, screenHeight: 667 }), 20)
  assert.equal(statusBarFallback({ screenWidth: 393, screenHeight: 852 }), 59)
})

test('アドレスバーがある表示や横向きでは、余分な余白を足さない', () => {
  // ブラウザ表示（アドレスバーぶん画面より低い）。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 0,
    standalone: false,
    viewportWidth: 393,
    viewportHeight: 720,
    screenWidth: 393,
    screenHeight: 852,
  }), 0)

  // ホーム画面アプリでも、iOSが時刻表示ぶんを引いてくれている場合。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 0,
    standalone: true,
    viewportWidth: 393,
    viewportHeight: 793,
    screenWidth: 393,
    screenHeight: 852,
  }), 0)

  // 横向きは時刻表示が消える。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 0,
    standalone: true,
    viewportWidth: 852,
    viewportHeight: 393,
    screenWidth: 393,
    screenHeight: 852,
  }), 0)
})

test('数pxのずれや小さすぎる実測値でも、時刻表示ぶんを確保する', () => {
  // 画面の高さとほぼ同じだが数pxずれる端末（文字サイズ設定など）。
  // 「ぴったり一致」しか認めないと余白が付かず、戻る・メニューが時刻に潜っていた。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 0,
    standalone: true,
    viewportWidth: 393,
    viewportHeight: 844,
    screenWidth: 393,
    screenHeight: 852,
  }), 59)

  // 実測が時刻表示より小さい値で返る端末は、不足ぶんまで引き上げる。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 20,
    standalone: true,
    viewportWidth: 393,
    viewportHeight: 852,
    screenWidth: 393,
    screenHeight: 852,
  }), 59)

  // 逆に実測のほうが大きいときは、その値を尊重する（勝手に縮めない）。
  assert.equal(resolveSafeAreaTop({
    measuredTop: 62,
    standalone: true,
    viewportWidth: 393,
    viewportHeight: 852,
    screenWidth: 393,
    screenHeight: 852,
  }), 62)
})

test('JSが動く前でも、ホーム画面アプリには最低限の上の余白がある', () => {
  const css = read('src/index.css')
  assert.match(css, /@media \(display-mode: standalone\)[^{]*\{\s*:root\s*\{\s*--app-safe-top:\s*max\(env\(safe-area-inset-top, 0px\), 20px\)/)

  // 確定値は JS が常に書き込む（保険のCSSを上書きできるようにする）。
  const lib = read('src/lib/safeArea.js')
  assert.match(lib, /root\.style\.setProperty\(SAFE_AREA_TOP_VAR/)
  assert.doesNotMatch(lib, /removeProperty\(SAFE_AREA_TOP_VAR/)

  // 他アプリから戻ったときも測り直す。
  assert.match(lib, /addEventListener\('pageshow'/)
  assert.match(lib, /addEventListener\('visibilitychange'/)
})

// ホーム画面アプリの iPhone を模した最小の window/document。
function fakeView({ envTop = 0, standalone = true, innerHeight = 852, screenHeight = 852 }) {
  const properties = new Map()
  const documentElement = {
    style: {
      setProperty: (name, value) => properties.set(name, value),
      removeProperty: (name) => properties.delete(name),
    },
  }
  const view = {
    innerWidth: 393,
    innerHeight,
    screen: { width: 393, height: screenHeight },
    navigator: { standalone },
    matchMedia: () => ({ matches: false }),
    document: {
      documentElement,
      body: { appendChild() {}, },
      createElement: () => ({ setAttribute() {}, style: {}, remove() {} }),
      defaultView: null,
    },
  }
  view.document.defaultView = {
    getComputedStyle: () => ({ paddingTop: `${envTop}px`, paddingBottom: '0px' }),
  }
  return { view, properties }
}

test('実測が0のホーム画面アプリでは、上の余白を確定値で書き込む', () => {
  const { view, properties } = fakeView({ envTop: 0 })
  const result = syncSafeArea(view)
  assert.equal(result.top, 59)
  assert.equal(properties.get(SAFE_AREA_TOP_VAR), '59px')
})

test('iOSが時刻表示ぶんを確保している場合は、余白を足さない', () => {
  const { view, properties } = fakeView({ envTop: 0, innerHeight: 793 })
  const result = syncSafeArea(view)
  assert.equal(result.top, 0)
  assert.equal(properties.get(SAFE_AREA_TOP_VAR), '0px')
})

test('ブラウザの見えている範囲を実測し、メニューを上下のコントロール内へ固定する', () => {
  const { view, properties } = fakeView({ envTop: 0, innerHeight: 720 })
  view.visualViewport = {
    height: 640,
    offsetTop: 48,
  }
  const result = syncSafeArea(view)
  assert.equal(result.viewportHeight, 640)
  assert.equal(result.viewportTop, 48)
  assert.equal(properties.get(VISUAL_VIEWPORT_HEIGHT_VAR), '640px')
  assert.equal(properties.get(VISUAL_VIEWPORT_TOP_VAR), '48px')
  // 文字を打っていないときは、外枠も見えている範囲に合わせる。
  assert.equal(properties.get(APP_FRAME_HEIGHT_VAR), '640px')

  const css = read('src/index.css')
  const shell = read('src/components/AppShell.jsx')
  const sheet = read('src/components/Sheet.jsx')
  const menu = read('src/components/SpeechSettings.jsx')
  const safeArea = read('src/lib/safeArea.js')
  assert.match(css, /:where\(\.study-app-surface\)\s*\{\s*height:\s*var\(--app-frame-height, 100svh\)/)
  assert.match(css, /:where\(\.study-app-viewport\)\s*\{\s*position:\s*fixed;\s*inset:\s*0 0 auto;\s*height:\s*var\(--app-frame-height, 100svh\)/)
  assert.doesNotMatch(shell, /(?:min-)?h-\[100svh\]/)
  assert.match(css, /\.app-viewport-overlay\s*\{[^}]*top:\s*var\(--app-visual-viewport-top[^}]*height:\s*var\(--app-visual-viewport-height/s)
  assert.match(sheet, /app-viewport-overlay fixed inset-x-0/)
  assert.match(menu, /maxH="calc\(var\(--app-visual-viewport-height\) - 0\.5rem\)"/)
  assert.match(safeArea, /visualViewport\?\.addEventListener\('scroll'/)
  assert.match(safeArea, /visualViewport\?\.removeEventListener\('scroll'/)
  assert.doesNotMatch(menu, /maxH="92vh"/)
})

test('ページそのもの（文書）は動かさず、外枠は画面に固定する', () => {
  // 2026-09-28、一番下までスクロールすると上へ戻れなくなる不具合（requests/2026-09-28-scroll-back-from-bottom.json）。
  // 外枠を流れに置き、html・body のはみ出しを切らずにいたため、外枠の実測高がページの高さより大きいあいだ
  // ページそのものがスクロールでき、ずれたページを main（contain）の中からは戻せなかった。
  const css = read('src/index.css')
  const base = css.slice(css.indexOf('/* ---- Base ---'))
  assert.match(base, /html,\s*body\s*\{[^}]*overflow:\s*hidden;[^}]*overscroll-behavior:\s*none;/)
  // 跳ね返し止めはページに効く html にも書く（body だけに書くと Safari のページには効かない）。
  assert.doesNotMatch(css, /overscroll-behavior-y:\s*none/)
  // 外枠は流れに置かない（置くと実測高とページの高さの差のぶん、ページがスクロールできる）。
  assert.doesNotMatch(css, /:where\(\.study-app-viewport\)\s*\{[^}]*min-height/)
  assert.match(css, /:where\(\.study-app-viewport\)\s*\{[^}]*position:\s*fixed;/)
  // 本文は main がスクロールし、ページへ指の動きを渡さない。
  assert.match(read('src/components/AppShell.jsx'), /study-app-content[^\n]*overflow-y-auto[^\n]*overscroll-contain/)
})

test('キーボードが出ている間は外枠を縮めず、打っている欄を本文の外へ押し出さない', () => {
  // iPhone でキーボードが出ると、見えている範囲だけが約340px縮み、ページの高さは変わらない。
  assert.equal(resolveAppFrameHeight({ viewportHeight: 476, layoutHeight: 812, typing: true }), 812)
  // 欄を離れたあと、キーボードが閉じきるまでの途中の高さでも縮めない。
  assert.equal(resolveAppFrameHeight({ viewportHeight: 560, layoutHeight: 812 }), 812)
  // ブラウザのバーの出入りくらいの差は、これまでどおり見えている範囲に合わせる。
  assert.equal(resolveAppFrameHeight({ viewportHeight: 752, layoutHeight: 812 }), 752)
  // ピンチで拡大しているだけのときも、これまでどおり。
  assert.equal(resolveAppFrameHeight({ viewportHeight: 406, layoutHeight: 812, scale: 2 }), 406)
  assert.equal(resolveAppFrameHeight({ viewportHeight: 812, layoutHeight: 812, typing: true }), 812)
  assert.equal(resolveAppFrameHeight({ viewportHeight: 0, layoutHeight: 812 }), 812)

  // 英作文の入力欄に文字を打っている iPhone を模す。
  const { view, properties } = fakeView({ envTop: 0, innerHeight: 812, screenHeight: 812 })
  view.visualViewport = { height: 476, offsetTop: 24, scale: 1 }
  view.document.activeElement = { tagName: 'TEXTAREA' }
  const result = syncSafeArea(view)
  assert.equal(result.frameHeight, 812)
  assert.equal(properties.get(APP_FRAME_HEIGHT_VAR), '812px')
  // 画面に重ねるシートは、これまでどおり見えている範囲（キーボードの上）に収める。
  assert.equal(properties.get(VISUAL_VIEWPORT_HEIGHT_VAR), '476px')
  assert.equal(properties.get(VISUAL_VIEWPORT_TOP_VAR), '24px')
})

test('キーボードが出る欄だけを「文字を打っている」とみなす', () => {
  assert.equal(isTextEntryElement({ tagName: 'TEXTAREA' }), true)
  assert.equal(isTextEntryElement({ tagName: 'INPUT', type: 'text' }), true)
  assert.equal(isTextEntryElement({ tagName: 'INPUT', type: 'search' }), true)
  assert.equal(isTextEntryElement({ tagName: 'INPUT' }), true)
  assert.equal(isTextEntryElement({ tagName: 'DIV', isContentEditable: true }), true)
  // 答え合わせのあとの読むだけの欄や、押すだけの部品ではキーボードは出ない。
  assert.equal(isTextEntryElement({ tagName: 'TEXTAREA', readOnly: true }), false)
  assert.equal(isTextEntryElement({ tagName: 'INPUT', type: 'text', disabled: true }), false)
  assert.equal(isTextEntryElement({ tagName: 'INPUT', type: 'checkbox' }), false)
  assert.equal(isTextEntryElement({ tagName: 'INPUT', type: 'range' }), false)
  assert.equal(isTextEntryElement({ tagName: 'BUTTON' }), false)
  assert.equal(isTextEntryElement(null), false)
})

test('ブラウザで開いても、流し込みの下端に使われない余白を作らない', () => {
  const css = read('src/index.css')
  // 流し込みの退避は端末のふちぶんだけ。ブラウザUIぶんを足し込まない。
  assert.match(css, /--app-bottom-clearance:\s*var\(--app-safe-bottom\)/)
  assert.doesNotMatch(css, /--app-bottom-clearance:\s*max\(/)
  // 下端バーもアプリ外枠の中に置くので、ブラウザUIぶんの退避そのものが要らない。
  assert.doesNotMatch(css, /--app-ios-browser-bottom-clearance/)
  assert.doesNotMatch(read('src/lib/safeArea.js'), /BrowserBottomClearance|100lvh/)
})

test('ふちの余白は共通変数だけで組み立て、上下それぞれ一か所が受け持つ', () => {
  assert.equal(SAFE_AREA_TOP_VAR, '--app-safe-top')
  assert.equal(SAFE_AREA_BOTTOM_VAR, '--app-safe-bottom')

  const css = read('src/index.css')
  assert.match(css, /--app-safe-top:\s*env\(safe-area-inset-top, 0px\)/)
  assert.match(css, /--app-safe-bottom:\s*env\(safe-area-inset-bottom, 0px\)/)
  assert.match(css, /--app-bottom-clearance:\s*var\(--app-safe-bottom\)/)
  assert.match(css, /\.study-app-bottom-clearance\s*\{\s*height:\s*var\(--app-bottom-clearance\)/)

  // 上は共通バー、下はflex末尾の共通退避領域が一度だけ受け持つ。
  const shell = read('src/components/AppShell.jsx')
  assert.match(shell, /pt-\[calc\(var\(--app-safe-top\)\+0\.5rem\)\]/)
  assert.match(shell, /<GlobalSpeechConsole \/>[\s\S]*data-app-bottom-clearance/)

  // 起動時に実測して補正を始める。
  assert.match(read('src/main.jsx'), /startSafeAreaSync\(\)/)
})

test('画面側は env(safe-area-inset-*) を直接使わない', () => {
  const offenders = []
  for (const path of [
    'src/index.css',
    'src/components/AppShell.jsx',
    'src/components/Sheet.jsx',
    'src/screens/Portal.jsx',
    'src/screens/KotenList.jsx',
    'src/screens/KotenGrammar.jsx',
    'src/screens/KanbunHome.jsx',
    'src/screens/MathMap.jsx',
    'src/screens/WritingPlay.jsx',
    'src/screens/WordDetail.jsx',
  ]) {
    const source = read(path)
    // 変数の定義そのもの（:root）だけは env(...) を使う。
    const withoutRoot = source.replace(/--app-safe-(top|bottom):[^;]*;/g, '')
    if (withoutRoot.includes('env(safe-area-inset')) offenders.push(path)
  }
  assert.deepEqual(offenders, [])
})

test('画面下の操作バーはviewportへ固定せず、本文の外の足元に置く', () => {
  // 固定配置のバーは本文へ重なり、末尾のカードを隠す。
  // 高さぶんの余白を各画面で見積もる方法は必ずずれるので、
  // 「本文はスクロール、バーはその外」という組み方だけを許す。
  const fixedBars = sourceFiles.flatMap(({ path, source }) => (
    source.split('\n')
      .filter((line) => line.includes('fixed inset-x-0') && !line.includes('app-viewport-overlay'))
      .map((line) => ({ path, line }))
  ))

  assert.deepEqual(fixedBars, [], '画面下の操作バーはflex末尾のフッターにしてください')
  assert.doesNotMatch(read('src/index.css'), /app-fixed-bottom-actions/)

  // フッターを持つ画面は、高さいっぱいの縦並びにする。
  for (const path of [
    'src/screens/Diagnostic.jsx',
    'src/screens/MathIntro.jsx',
    'src/screens/WordDetail.jsx',
    'src/screens/WritingPlay.jsx',
    'src/screens/SessionResult.jsx',
  ]) {
    assert.match(read(path), /flex h-full flex-col/, `${path}: 高さいっぱいの縦並びになっていません`)
  }

  // 本文はその中でだけスクロールし、フッターの下へは流れない。
  for (const path of [
    'src/screens/Diagnostic.jsx',
    'src/screens/MathIntro.jsx',
    'src/screens/WordDetail.jsx',
    'src/screens/WritingPlay.jsx',
    'src/components/StudyCompletionReport.jsx',
  ]) {
    assert.match(read(path), /min-h-0 flex-1 overflow-y-auto/, `${path}: 本文のスクロール領域がありません`)
  }
})

test('下端に接する操作欄40実装・追従欄4件・読み上げ欄を共通退避領域が守る', () => {
  const footerImplementations = sourceFiles.flatMap(({ path, source }) => (
    source.split('\n')
      .filter((line) => line.includes('shrink-0') && line.includes('border-t'))
      .map((line) => ({ path, line }))
  ))
  const stickyBottomControls = sourceFiles.flatMap(({ path, source }) => (
    source.split('\n')
      .filter((line) => /\bsticky\b[^\n]*\bbottom-/.test(line))
      .map((line) => ({ path, line }))
  ))
  const cardFooterUses = sourceFiles.reduce(
    (count, { source }) => count + (source.match(/<CardStudyFooter\b/g)?.length ?? 0),
    0,
  )

  // 自作カードの登録欄の「やめる・登録する」とテストの「次の問題へ」で2つ、暗記カードの下の操作で1つ増えた（2026-09-30）。
  // 自作カードの編集で選んだカードの操作（書き換える・移す・統合・削除）の欄で1つ増えた（2026-09-30）。
  // 基礎長文の学習の「答え合わせ」「解き直す・次の長文へ」の欄で1つ増えた（2026-10-28）。
  // 英語の長文の下の大きなボタンの欄（受験長文・ロングリーディング・基礎長文・2つの準備の画面）の5つをなくし、
  // 6段の切り替えのコントロール（src/components/ReadingSteps.jsx）1つにまとめて 36（2026-12-07、requests/2026-12-07-reading-scroll-taller.json）。
  // スペルのテスト（screens/SpellingQuiz.jsx）の「次の問題へ」の欄で 37（2026-12-11、requests/2026-12-11-vocab-test-meaning-spelling.json）。
  // 国語の語彙のテスト（screens/KokugoVocabQuiz.jsx）の「次の問題へ」の欄で 38（2026-12-11、requests/2026-12-11-kokugo-vocab-quiz.json）。
  // 数学の入試の計算を解く画面（screens/MathCalcSolve.jsx）の「わからない・次の問題へ」の欄で 39（2026-12-11、requests/2026-12-11-math-calc-from-exams.json）。
  // 現代文の本文の画面（screens/GendaiLesson.jsx）の「次の問題へ・解き直す」の欄を④問題の中へ移し、段の切り替えのコントロールに
  // まとめて 38（2026-12-18、requests/2026-12-18-gendai-reading-structure.json）。
  // 会話表現の会話の画面（screens/ConversationPlay.jsx）の、言い方を選ぶ欄で 39（2026-12-23、requests/2026-12-23-conversation-story.json）。
  // 2026-12-27、漢文の読解（requests/2026-12-27-university-exam-gaps.json）のテストの下の操作欄で40。
  assert.equal(footerImplementations.length, 40)
  assert.ok(footerImplementations.some(({ path }) => path === 'src/components/ReadingSteps.jsx'))
  // 国語の語彙の暗記カード（screens/KokugoVocabStudy.jsx）で 10（2026-12-11、requests/2026-12-11-kokugo-vocab-quiz.json）。
  assert.equal(cardFooterUses, 10)
  // 自作カードの「写真から作る」の「選んだ◯枚を登録する」の欄で、追従欄が1つ増えた（2026-10-22。教科書から単語追加の欄と同じ形）。
  // 英語の長文の本文の4段で、押した語の意味のカード（src/components/LayeredReadingText.jsx）で1つ増えた（2026-12-07）。
  // 現代文の②本文で押した語の意味のカード（src/screens/GendaiLesson.jsx）で1つ増えた（2026-12-18、requests/2026-12-18-gendai-reading-structure.json）。
  assert.equal(stickyBottomControls.length, 5)
  assert.ok(stickyBottomControls.some(({ path }) => path === 'src/components/LayeredReadingText.jsx'))
  // 追従欄は本文のスクロール領域の中に張り付く。ホームバーぶんは外枠の末尾が空けるので、欄の側で足さない。
  for (const { path, line } of stickyBottomControls) {
    assert.doesNotMatch(line, /app-bottom-clearance|safe-area-inset-bottom/, `${path}: 下端の余白を重ねています`)
  }
  assert.ok(stickyBottomControls.some(({ path }) => path === 'src/components/GrammarReferenceParts.jsx'))
  assert.match(read('src/components/SpeechConsole.jsx'), /data-speech-console/)

  const shell = read('src/components/AppShell.jsx')
  assert.match(shell, /study-app-content[^\n]*flex-1/)
  assert.match(shell, /<GlobalSpeechConsole \/>[\s\S]*study-app-bottom-clearance/)

  const result = read('src/screens/SessionResult.jsx')
  assert.match(result, /復習する/)
  assert.match(result, /continuation\.label/)
  const studyCompletion = read('src/components/StudyCompletionReport.jsx')
  assert.match(studyCompletion, /data-study-completion-actions/)
  assert.match(studyCompletion, /shrink-0 border-t border-indigo-100/)
})

test('下端固定オーバーレイ2件のスクロール末尾もSafari退避を持つ', () => {
  const bottomOverlays = sourceFiles.flatMap(({ path, source }) => (
    source.split('\n')
      .filter((line) => line.includes('items-end') && (
        line.includes('fixed inset-0') || line.includes('app-viewport-overlay')
      ))
      .map(() => ({ path, source }))
  ))

  assert.equal(bottomOverlays.length, 2, '下端固定オーバーレイの全件数が変わったら監査対象を更新してください')
  for (const { path, source } of bottomOverlays) {
    assert.match(source, /var\(--app-bottom-clearance\)/, `${path}: オーバーレイ末尾にSafari退避がありません`)
  }
})

test('単語カードの判定ボタンはiPhone Safariの下部UIより上へ退避する', () => {
  const css = read('src/index.css')
  const study = read('src/screens/VocabStudy.jsx')
  const shell = read('src/components/AppShell.jsx')

  // 下端の退避はflex末尾の一か所だけ。固定幅の作り置きはしない。
  assert.doesNotMatch(css, /--app-ios-browser-bottom-clearance/)
  assert.match(css, /--app-bottom-clearance:\s*var\(--app-safe-bottom\)/)

  assert.match(study, /className="vocab-study-actions[^\"]*"/)
  assert.match(study, /data-vocab-study-actions/)
  assert.match(shell, /data-app-bottom-clearance/)
})
