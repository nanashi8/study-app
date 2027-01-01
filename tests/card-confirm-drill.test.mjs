// 英単語・熟語の暗記の「確認」（書き取りの練習）を確かめる。依頼 requests/2026-12-19-card-confirm-drill.json の
// design-confirmed・confirm-button-screens・drill-all-items・dock-count と、
// requests/2026-12-19-card-confirm-drill-meaning-each-round.json の design-confirmed・drill-all-items、
// requests/2026-12-20-card-confirm-drill-flow-setting.json の setting-values（回と回の間の移り方）。
// 画面で押して確かめることは tests/card-confirm-drill-screen.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import {
  CONFIRM_KEYBOARD_ROWS,
  confirmDrillMeaning,
  confirmDrillPuzzle,
  confirmExtraKeys,
  confirmKeyFor,
  confirmKeyRemaining,
  confirmKeyShade,
  confirmKeyState,
  confirmRoundComplete,
  confirmRoundShowsModel,
} from '../src/lib/confirmDrill.js'
import {
  CONFIRM_ADVANCE,
  CONFIRM_ADVANCE_DEFAULT,
  CONFIRM_DRILL_SCREENS,
  CONFIRM_ROUNDS,
  confirmAdvanceDelay,
  normalizeConfirmAdvance,
  CONFIRM_ROUNDS_DEFAULT,
  confirmDrillScreen,
  normalizeConfirmRounds,
} from '../src/lib/confirmRounds.js'
import { STUDY_DOCK_PANELS, studyDockPanels } from '../src/lib/studyDock.js'
import { CONTENT_SETTING_GROUPS, APP_MENU_SECTIONS } from '../src/lib/appMenu.js'
import { cardSpeechItems, hideSpeechItemLabels } from '../src/lib/cardSpeech.js'
import { phraseSpeechText } from '../src/lib/phrase-speech.js'
import { heteronymFor, isAmbiguousSpeechText } from '../src/lib/speechGuard.js'
import { normalizeContentOverrides } from '../src/lib/contentSettings.js'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const LETTER = /[A-Za-zÀ-ÖØ-öø-ÿ]/

test('利用者に確かめた4点（対象・記録・見本・回数）が依頼台帳にある', () => {
  const ledger = JSON.parse(read('requests/2026-12-19-card-confirm-drill.json'))
  const answer = ledger.asked.find((text) => text.startsWith('（確認への回答）'))
  assert.ok(answer, '確認への回答が台帳にない')
  for (const decided of ['英単語・熟語の暗記だけ', '「まだ」で記録して輪から抜ける', '1回目だけ見本あり', '1〜5回・既定3回']) {
    assert.ok(answer.includes(decided), `回答に「${decided}」がない`)
  }
})

test('2つ目の依頼で利用者に確かめた2点（黒塗りは回ごと・最後は語と意味を見せて選ぶ）が依頼台帳にある', () => {
  const ledger = JSON.parse(read('requests/2026-12-19-card-confirm-drill-meaning-each-round.json'))
  const answer = ledger.asked.find((text) => text.startsWith('（確認への回答）'))
  assert.ok(answer, '確認への回答が台帳にない')
  for (const decided of ['回ごとに黒塗りに戻す', '語と意味（開いた状態）を見せて選ぶ', '「覚えた」はカードの「覚えた」と同じに記録する']) {
    assert.ok(answer.includes(decided), `回答に「${decided}」がない`)
  }
})

test('回を終えて次へ進むのは、スペルを並べ終え、黒塗りを押して意味を見たときだけ', () => {
  assert.equal(confirmRoundComplete({ spelled: true, meaningShown: true }), true)
  assert.equal(confirmRoundComplete({ spelled: true, meaningShown: false }), false)
  assert.equal(confirmRoundComplete({ spelled: false, meaningShown: true }), false)
  assert.equal(confirmRoundComplete({ spelled: false, meaningShown: false }), false)
})

test('黒塗りにする意味は、暗記カードの「意味」の欄と同じ（英単語の全見出し語と熟語・構文の全件）', () => {
  // 依頼 requests/2026-12-20-card-confirm-drill-study-meaning.json の same-as-study-card。
  // 暗記カードの意味の欄の作り方（英単語は word.meanings、熟語・構文は meanings がなければ meaning）を読んで、同じ式で比べる。
  const wordCard = read('src/components/WordStudyCard.jsx')
  assert.match(wordCard, /<div className="text-xs font-extrabold text-brand-500">意味<\/div>\n\s*<div [^>]*>\n\s*<MeaningText>\{word\.meanings\.join\('・'\)\}<\/MeaningText>/)
  const phraseCard = read('src/components/PhraseStudyCard.jsx')
  assert.match(phraseCard, /const meanings = item\.meanings\?\.length \? item\.meanings : \[item\.meaning\]/)
  assert.match(phraseCard, /<MeaningText>\{meanings\.join\('・'\)\}<\/MeaningText>/)
  let multi = 0
  for (const word of ALL_WORDS) {
    assert.ok(word.meanings?.length, `${word.word}：意味がない`)
    assert.equal(confirmDrillMeaning(word), word.meanings.join('・'), `${word.word}：暗記カードの意味と違う`)
    if (word.meanings.length > 1) multi += 1
  }
  for (const phrase of PHRASES) {
    const card = (phrase.meanings?.length ? phrase.meanings : [phrase.meaning]).join('・')
    assert.ok(card.trim(), `${phrase.id}：意味が空`)
    assert.equal(confirmDrillMeaning(phrase), card, `${phrase.id}：暗記カードの意味と違う`)
  }
  // 意味が2つ以上の語では、前の代表の意味（最初の1つ）でなく全部を出す。
  assert.ok(multi > 1000)
  const apple = ALL_WORDS.find((word) => word.meanings.length > 1)
  assert.ok(confirmDrillMeaning(apple).includes(apple.meanings[1]))
  assert.match(read('src/components/CardConfirmDrill.jsx'), /const meaning = confirmDrillMeaning\(item\)/)
})

test('確認の書き取りの問題を、英単語の全見出し語で作れる（英字の全部が枠、つなぐと見出しになる）', () => {
  assert.ok(ALL_WORDS.length > 8000)
  for (const word of ALL_WORDS) {
    const puzzle = confirmDrillPuzzle(word, 'word')
    assert.ok(puzzle, `${word.word}：問題を作れない`)
    const rebuilt = puzzle.words.map((part) => part.cells.map((cell) => cell.char).join('')).join(' ')
    assert.equal(rebuilt, word.word, `${word.word}：枠と見せる文字をつなぐと見出しにならない`)
    assert.deepEqual(puzzle.answer, [...word.word].filter((char) => LETTER.test(char)), `${word.word}：英字の全部が枠でない`)
  }
})

test('確認の書き取りの問題を、熟語・構文の全件で作れる（枠が1つ以上、つなぐと見出しになる）', () => {
  assert.ok(PHRASES.length > 2000)
  for (const phrase of PHRASES) {
    const puzzle = confirmDrillPuzzle(phrase, 'phrase')
    assert.ok(puzzle, `${phrase.id} ${phrase.phrase}：問題を作れない`)
    const rebuilt = puzzle.words.map((part) => part.cells.map((cell) => cell.char).join('')).join(' ')
    assert.equal(rebuilt, puzzle.text, `${phrase.id}：枠と見せる文字をつなぐと見出しにならない`)
    assert.equal(puzzle.text, phrase.phrase)
    for (const char of puzzle.answer) assert.match(char, LETTER, `${phrase.id}：英字でない枠がある`)
  }
})

test('英字のない項目には「確認」を出さない（問題を作らない）', () => {
  assert.equal(confirmDrillPuzzle({ id: 'x', word: 'りんご' }, 'word'), null)
  assert.equal(confirmDrillPuzzle(null, 'word'), null)
})

test('見本は1回目だけ', () => {
  assert.equal(confirmRoundShowsModel(0), true)
  for (let round = 1; round < 5; round += 1) assert.equal(confirmRoundShowsModel(round), false)
})

test('英単語の暗記と熟語・構文の暗記で、答える前と選び直しの両方に「確認」を置き、終えると選んだ「まだ」「覚えた」を記録する', () => {
  assert.deepEqual(CONFIRM_DRILL_SCREENS, { vocabStudy: 'word', phraseStudy: 'phrase' })
  for (const [screen, engine] of Object.entries(CONFIRM_DRILL_SCREENS)) {
    const file = screen === 'vocabStudy' ? 'src/screens/VocabStudy.jsx' : 'src/screens/PhraseStudy.jsx'
    const source = read(file)
    const item = screen === 'vocabStudy' ? 'word' : 'item'
    assert.match(source, new RegExp(`const confirmable = Boolean\\(confirmDrillPuzzle\\(${item}, '${engine}'\\)\\)`), `${file}：確認を出す条件`)
    // 答える前（まだ・確認・覚えた）と、選び直し（StudyAnswerReselect の middle）の2か所。
    assert.equal((source.match(/<ConfirmDrillButton onClick=\{\(\) => setConfirming\(i\)\} \/>/g) ?? []).length, 2, `${file}：確認のボタンが2か所にない`)
    assert.match(source, /middle=\{confirmable \? <ConfirmDrillButton/, `${file}：選び直しに確認がない`)
    assert.match(source, /\{confirmable && <ConfirmDrillButton/, `${file}：答える前に確認がない`)
    // 終えたら選んだ「まだ」「覚えた」をカードと同じ answer で記録し、やめたら何も記録しない。
    assert.match(source, /onComplete=\{\(remembered\) => \{\n\s*setConfirming\(null\)\n\s*answer\(remembered\)\n\s*\}\}\n\s*onCancel=\{\(\) => setConfirming\(null\)\}/, `${file}：終えたときの記録`)
    assert.match(source, new RegExp(`<CardConfirmDrill\\n\\s*key=\\{\`\\$\\{i\\}:\\$\\{${item}\\.id\\}\`\\}\\n\\s*item=\\{${item}\\}\\n\\s*engine="${engine}"`), `${file}：書き取りの部品`)
  }
  const controls = read('src/components/CardStudyControls.jsx')
  assert.match(controls, /className=\{cx\('grid gap-2', middle \? 'grid-cols-3' : 'grid-cols-2'\)\} data-card-answer-reselect/)
  // 書き取りの部品：回数は始めたときの教材の設定、見本は1回目だけ、並べる画面に意味の黒塗り（回ごとに黒塗りへ戻す）、
  // 最後は「まだ」「覚えた」。
  const drill = read('src/components/CardConfirmDrill.jsx')
  assert.match(drill, /useState\(\(\) => normalizeConfirmRounds\(currentContentSettings\(\)\.confirmRounds\)\)/)
  assert.match(drill, /confirmRoundShowsModel\(round\) \?/)
  assert.match(drill, /<MeaningBlackout meaning=\{meaning\} shown=\{meaningShown\} onShow=\{showMeaning\} \/>/)
  assert.match(drill, /setMeaningShown\(false\)/)
  assert.match(drill, /onClick=\{\(\) => onComplete\(false\)\} data-card-confirm-answer="forgot">まだ🤔/)
  assert.match(drill, /onClick=\{\(\) => onComplete\(true\)\} data-card-confirm-answer="remembered">覚えた👍/)
  assert.doesNotMatch(drill, /data-card-confirm-done/)
  assert.match(drill, /確認✍️/)
})

test('回数は1〜5回（既定3回）で、知らない値は既定に直す', () => {
  assert.deepEqual(CONFIRM_ROUNDS, [1, 2, 3, 4, 5])
  assert.equal(CONFIRM_ROUNDS_DEFAULT, 3)
  for (const value of CONFIRM_ROUNDS) assert.equal(normalizeConfirmRounds(value), value)
  for (const value of [0, 6, -1, 2.5, null, undefined, 'x', '9']) assert.equal(normalizeConfirmRounds(value), 3)
  assert.equal(normalizeConfirmRounds('4'), 4)
  // 端末・進捗コード・クラウドから読んだ教材ごとの値も直す。
  assert.deepEqual(normalizeContentOverrides({ vocabLevels: { confirmRounds: 9 }, phrases: { confirmRounds: 5 } }), {
    vocabLevels: { confirmRounds: 3 },
    phrases: { confirmRounds: 5 },
  })
  const store = read('src/store/useStore.js')
  assert.match(store, /confirmRounds: CONFIRM_ROUNDS_DEFAULT,/)
  assert.match(store, /normalized\.confirmRounds = normalizeConfirmRounds\(normalized\.confirmRounds\)/)
  // useStore（入口）は教材のデータを読まない confirmRounds.js だけを読む。
  assert.match(store, /from '\.\.\/lib\/confirmRounds\.js'/)
  assert.doesNotMatch(read('src/lib/confirmRounds.js'), /^import /m)
})

test('画面下部の枠の「確認」は英単語・熟語の暗記でだけ出し、1〜5回を選んで教材の設定に保存する', () => {
  assert.deepEqual(STUDY_DOCK_PANELS, ['steps', 'list', 'mask', 'marks', 'custom', 'talk', 'speech', 'mix', 'confirm', 'book'])
  assert.deepEqual(studyDockPanels({ confirmDrill: true }), ['confirm'])
  assert.deepEqual(studyDockPanels({ speechVisible: true, mixContext: {}, confirmDrill: true, wordBookButtons: 1 }), ['speech', 'mix', 'confirm', 'book'])
  assert.deepEqual(studyDockPanels({ confirmDrill: false }), [])
  assert.equal(confirmDrillScreen('vocabStudy'), true)
  assert.equal(confirmDrillScreen('phraseStudy'), true)
  for (const screen of ['vocabQuiz', 'phraseQuiz', 'kotenStudy', 'kanbunStudy', 'customCardStudy', 'portal', null, undefined, 'constructor']) {
    assert.equal(confirmDrillScreen(screen), false, `${screen} に「確認」を出している`)
  }
  const dock = read('src/components/SpeechConsole.jsx')
  assert.match(dock, /confirm: Object\.freeze\(\{ label: '確認', name: '確認の書き取りの回数と移り方' \}\)/)
  assert.match(dock, /confirmDrill: confirmDrillScreen\(screen\),/)
  assert.match(dock, /if \(id === 'confirm'\) return <ConfirmDrillConsole titled=\{!shared\} \/>/)
  const console = read('src/components/ConfirmDrillConsole.jsx')
  assert.match(console, /CONFIRM_ROUNDS\.map\(\(value\) => \(/)
  assert.match(console, /onClick=\{\(\) => setSetting\('confirmRounds', value\)\}/)
  assert.match(console, /aria-pressed=\{rounds === value\}/)
  // 下部の枠は入口に入るので、教材のデータを読む部品を読まない。
  const imports = console.split('\n').filter((line) => line.startsWith('import ')).join('\n')
  assert.doesNotMatch(imports, /CardConfirmDrill|spellingPuzzle|confirmDrill\.js|data\//)
  // メニューの「設定」の「暗記・テスト」にも置き、英単語・熟語の教材で効く。
  assert.ok(CONTENT_SETTING_GROUPS.find((group) => group.id === 'study').settings.includes('confirmRounds'))
  const items = APP_MENU_SECTIONS.flatMap((section) => section.items)
  for (const screen of ['vocabLevels', 'phrases']) {
    assert.ok(items.find((item) => item.screen === screen).settings.includes('confirmRounds'), `${screen} の設定に回数がない`)
  }
  assert.ok(!items.find((item) => item.screen === 'kotenList').settings.includes('confirmRounds'))
  assert.match(read('src/components/SpeechSettings.jsx'), /confirmRounds: ConfirmRoundsSetting,/)
})

test('3つ目の依頼で利用者に確かめた移り方（回と回の間・すぐ・1.5秒・3秒・次へを押す・既定はすぐ）が依頼台帳にある', () => {
  const ledger = JSON.parse(read('requests/2026-12-20-card-confirm-drill-flow-setting.json'))
  const decided = ledger.decisions.join('\n')
  for (const words of ['回と回の間の移り方', '「すぐ（0.6秒）」「1.5秒」「3秒」「次へを押す」', '既定は今と同じ「すぐ」', '画面下部の枠の「確認」']) {
    assert.ok(decided.includes(words), `決めたことに「${words}」がない`)
  }
})

test('回と回の間の移り方は すぐ（0.6秒）・1.5秒・3秒・次へを押す の4つ（既定はすぐ）で、知らない値は既定に直す', () => {
  assert.deepEqual(CONFIRM_ADVANCE.map((option) => [option.id, option.label, option.ms]), [
    ['quick', 'すぐ', 600],
    ['medium', '1.5秒', 1500],
    ['slow', '3秒', 3000],
    ['tap', '次へを押す', null],
  ])
  assert.equal(CONFIRM_ADVANCE_DEFAULT, 'quick')
  for (const option of CONFIRM_ADVANCE) {
    assert.equal(normalizeConfirmAdvance(option.id), option.id)
    assert.equal(confirmAdvanceDelay(option.id), option.ms)
  }
  for (const value of [undefined, null, '', 'fast', 600, 'constructor', 'toString', true]) {
    assert.equal(normalizeConfirmAdvance(value), 'quick', `${String(value)} を既定に直さない`)
    assert.equal(confirmAdvanceDelay(value), 600)
  }
  assert.deepEqual(normalizeContentOverrides({ vocabLevels: { confirmAdvance: 'x' }, phrases: { confirmAdvance: 'tap' } }), {
    vocabLevels: { confirmAdvance: 'quick' },
    phrases: { confirmAdvance: 'tap' },
  })
  const store = read('src/store/useStore.js')
  assert.match(store, /confirmAdvance: CONFIRM_ADVANCE_DEFAULT,/)
  assert.match(store, /normalized\.confirmAdvance = normalizeConfirmAdvance\(normalized\.confirmAdvance\)/)
  // 書き取りは移り方を今の教材の設定から読み、「次へを押す」は「次へ」を押すまで移らない。
  const drill = read('src/components/CardConfirmDrill.jsx')
  assert.match(drill, /const advanceDelay = confirmAdvanceDelay\(useContentSettings\(\)\.confirmAdvance\)/)
  assert.match(drill, /if \(advanceDelay === null\) \{\n\s+setWaitingNext\(true\)\n\s+return\n\s+\}\n\s+timer\.current = setTimeout\(advance, advanceDelay\)/)
  assert.doesNotMatch(drill, /ROUND_PAUSE_MS/)
  // 下部の枠とメニューの設定の両方で選べ、英単語・熟語の教材で効く。
  const console = read('src/components/ConfirmDrillConsole.jsx')
  assert.match(console, /onClick=\{\(\) => setSetting\('confirmAdvance', option\.id\)\}/)
  assert.match(console, /aria-pressed=\{advance === option\.id\}/)
  assert.ok(CONTENT_SETTING_GROUPS.find((group) => group.id === 'study').settings.includes('confirmAdvance'))
  const items = APP_MENU_SECTIONS.flatMap((section) => section.items)
  for (const screen of ['vocabLevels', 'phrases']) {
    assert.ok(items.find((item) => item.screen === screen).settings.includes('confirmAdvance'), `${screen} の設定に移り方がない`)
  }
  assert.match(read('src/components/SpeechSettings.jsx'), /confirmAdvance: ConfirmAdvanceSetting,/)
})

test('文字は QWERTY の3段（a〜z の26字）のキーボードで、確認の書き取りを出す全項目の答えの全文字をキーで入れられる（requests/2026-12-21-card-confirm-drill-keyboard.json）', () => {
  assert.deepEqual(CONFIRM_KEYBOARD_ROWS.map((row) => row.join('')), ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'])
  const letters = new Set(CONFIRM_KEYBOARD_ROWS.flat())
  assert.equal(letters.size, 26)
  let items = 0
  let chars = 0
  const extra = new Map()
  for (const [list, engine] of [[ALL_WORDS, 'word'], [PHRASES, 'phrase']]) {
    for (const item of list) {
      const puzzle = confirmDrillPuzzle(item, engine)
      if (!puzzle) continue
      items += 1
      const keys = new Set([...letters, ...confirmExtraKeys(puzzle)])
      for (const char of puzzle.answer) {
        chars += 1
        assert.ok(keys.has(confirmKeyFor(char)), `${item.id} の「${char}」を入れるキーがない`)
      }
      for (const key of confirmExtraKeys(puzzle)) extra.set(key, (extra.get(key) ?? 0) + 1)
    }
  }
  assert.ok(items > 9000, `確認を出す項目が ${items} 件しかない`)
  assert.ok(chars > 80000)
  // 大文字は小文字のキーで入れる。足す段に出るのは、26字にない文字（今は à の1語）だけ。
  assert.equal(confirmKeyFor('M'), 'm')
  for (const key of extra.keys()) assert.ok(!letters.has(key) && key === key.toLowerCase(), `${key} を足す段に出している`)
  assert.deepEqual([...extra.keys()], ['à'])
  // 書き取りはまぜたタイルを使わず、キーボードのキーで入れる。
  const drill = read('src/components/CardConfirmDrill.jsx')
  assert.doesNotMatch(drill, /spellingTiles|data-confirm-tile/)
  assert.match(drill, /if \(key !== confirmKeyFor\(puzzle\.answer\[placed\]\)\) \{/)
})

test('押せるのは語に使う文字のキーだけで、使い切ったキーは薄灰色（全項目の全文字の位置で数える。2026-12-21 の追加の指示）', () => {
  const letters = CONFIRM_KEYBOARD_ROWS.flat()
  let positions = 0
  for (const [list, engine] of [[ALL_WORDS, 'word'], [PHRASES, 'phrase']]) {
    for (const item of list) {
      const puzzle = confirmDrillPuzzle(item, engine)
      if (!puzzle) continue
      const wordKeys = new Set(puzzle.answer.map(confirmKeyFor))
      for (let placed = 0; placed <= puzzle.answer.length; placed += 1) {
        positions += 1
        const remaining = confirmKeyRemaining(puzzle, placed)
        // 次の枠の文字のキーは必ず押せる。
        if (placed < puzzle.answer.length) assert.equal(confirmKeyState(puzzle, placed, confirmKeyFor(puzzle.answer[placed])), 'open', `${item.id} の ${placed} 文字目のキーが押せない`)
        for (const key of [...letters, ...confirmExtraKeys(puzzle)]) {
          const expected = (remaining.get(key) ?? 0) > 0 ? 'open' : wordKeys.has(key) ? 'used' : 'unused'
          assert.equal(confirmKeyState(puzzle, placed, key), expected)
        }
      }
    }
  }
  assert.ok(positions > 90000, `${positions} 位置しか確かめていない`)
  const apple = confirmDrillPuzzle({ word: 'apple' }, 'word')
  assert.equal(confirmKeyState(apple, 1, 'p'), 'open')
  assert.equal(confirmKeyState(apple, 2, 'p'), 'open')
  assert.equal(confirmKeyState(apple, 3, 'p'), 'used')
  assert.equal(confirmKeyState(apple, 0, 'q'), 'unused')
  const drill = read('src/components/CardConfirmDrill.jsx')
  assert.match(drill, /disabled=\{state !== 'open'\}/)
  assert.match(drill, /state === 'used' && 'border-slate-200 bg-slate-200 text-ink\/35'/)
})

test('何回か使うキーは濃い：押せるキーの濃さは残りの回数で1・2・3以上の3段、押せないキーは0（全項目の全位置。requests/2026-12-21-confirm-keyboard-repeat-shade.json）', () => {
  const letters = CONFIRM_KEYBOARD_ROWS.flat()
  let checked = 0
  for (const [list, engine] of [[ALL_WORDS, 'word'], [PHRASES, 'phrase']]) {
    for (const item of list) {
      const puzzle = confirmDrillPuzzle(item, engine)
      if (!puzzle) continue
      for (let placed = 0; placed <= puzzle.answer.length; placed += 1) {
        const remaining = confirmKeyRemaining(puzzle, placed)
        for (const key of [...letters, ...confirmExtraKeys(puzzle)]) {
          checked += 1
          const shade = confirmKeyShade(puzzle, placed, key)
          assert.equal(shade, Math.min(remaining.get(key) ?? 0, 3))
          assert.equal(shade > 0, confirmKeyState(puzzle, placed, key) === 'open')
        }
      }
    }
  }
  assert.ok(checked > 2000000, `${checked} しか確かめていない`)
  const banana = confirmDrillPuzzle({ word: 'banana' }, 'word')
  assert.deepEqual(['b', 'a', 'n'].map((key) => confirmKeyShade(banana, 0, key)), [1, 3, 2])
  assert.deepEqual(['b', 'a', 'n'].map((key) => confirmKeyShade(banana, 2, key)), [0, 2, 2])
  const drill = read('src/components/CardConfirmDrill.jsx')
  for (const shade of [1, 2, 3]) assert.match(drill, new RegExp(`shade === ${shade} && '`))
})

test('英単語の確認には、全見出し語で発音ボタン（使い方で発音が変わる語は注釈）を出し、つづりは再生パネルにも読み上げ名にも出さない（requests/2026-12-30-confirm-drill-speak-button.json）', () => {
  let spoken = 0
  let noted = 0
  for (const word of ALL_WORDS) {
    assert.ok(word.word.trim(), `${word.id}：読む語がない`)
    // ボタンが出ない語には、必ず注釈が出る（何も出ない語を作らない）。
    if (isAmbiguousSpeechText(word.word)) {
      assert.ok(heteronymFor(word), `${word.word}：ボタンも注釈も出ない`)
      noted += 1
    } else spoken += 1
  }
  assert.equal(spoken + noted, ALL_WORDS.length)
  assert.ok(spoken > 8000 && noted > 0)
  const drill = read('src/components/CardConfirmDrill.jsx')
  // 並べる画面（全部の回）と最後の画面の2か所。
  assert.equal((drill.match(/<DrillSpeakButton item=\{item\} engine=\{engine\} hiddenName=\{hiddenName\} \/>/g) ?? []).length, 2)
  assert.equal((drill.match(/\{engine === 'word' && <PronunciationNote word=\{item\} /g) ?? []).length, 2)
  assert.match(drill, /hiddenName = 'この単語'/)
  assert.match(drill, /name=\{hiddenName\}\n\s*phrases=\{\[\{ label: hiddenName, segments: \[\{ text, style \}\] \}\]\}/)
  assert.match(read('src/components/SpeakButton.jsx'), /aria-label=\{`「\$\{name\}」を読み上げる`\}/)
})

test('熟語・構文の確認には、全件で発音ボタンを出し、暗記カードの発音ボタンと同じ文を読む。英語は再生パネルにも読み上げ名にも出さない（requests/2026-12-30-confirm-drill-speak-phrase.json）', () => {
  const silent = PHRASES.filter((phrase) => !phraseSpeechText(phrase).trim() || isAmbiguousSpeechText(phraseSpeechText(phrase)))
  assert.deepEqual(silent.map((phrase) => phrase.phrase), [], '発音ボタンが出ない熟語・構文')
  // 伏せる名前は熟語・構文・表現のどれかで、英字を含まない。
  const drill = read('src/components/CardConfirmDrill.jsx')
  assert.match(drill, /phrase \? phraseSpeechText\(item\) : item\.word/)
  assert.match(read('src/screens/PhraseStudy.jsx'), /engine="phrase"\n\s*hiddenName=\{`この\$\{itemKind\(item\)\.label\}`\}/)
  // 暗記カードの発音ボタンと同じ文・同じ読み方（構文は文、熟語は句）。
  assert.match(read('src/components/PhraseStudyCard.jsx'), /text=\{phraseSpeechText\(item\)\}/)
  assert.match(read('src/screens/PhraseStudy.jsx'), /headStyle: item\.kind === 'syntax' \? 'sentence' : 'phrase'/)
  assert.match(drill, /item\.kind === 'syntax' \? 'sentence' : 'phrase'/)
})

test('「確認」のあいだ、下部の再生パネルの見出しに答えの英語を出さない（英単語の全見出し語と熟語・構文の全件。読む中身は変えない。requests/2027-01-01-confirm-drill-speech-panel-hide.json）', () => {
  const check = (items, name, key) => {
    const hidden = hideSpeechItemLabels(items, name)
    assert.deepEqual(hidden.map((item) => item.segments), items.map((item) => item.segments), `${key}：読む中身が変わった`)
    for (const item of hidden) {
      assert.ok(item.label.startsWith(name), key)
      for (const label of [item.label, ...item.segments.map((segment) => segment.label ?? '')]) {
        assert.doesNotMatch(label, /[A-Za-z]/, `${key}：見出しに英語が出る`)
      }
    }
  }
  let count = 0
  // 伏せる名前そのもの（この単語・この熟語・この構文・この表現）にも英語は入らない（名前の元は PhraseStudyCard.jsx の phraseCardKind）。
  for (const word of ALL_WORDS) {
    check(cardSpeechItems({ id: word.id, head: word.word, meanings: word.meanings, meaningReadings: true, example: word.example, range: 'example', answerOpen: true }), 'この単語', word.word)
    count += 1
  }
  for (const phrase of PHRASES) {
    check(cardSpeechItems({ id: phrase.id, head: phraseSpeechText(phrase), meanings: phrase.meanings, example: phrase.example, range: 'example', answerOpen: true }), 'この熟語', phrase.phrase)
    count += 1
  }
  assert.equal(count, ALL_WORDS.length + PHRASES.length)
  assert.match(read('src/screens/VocabStudy.jsx'), /items: drilling \? hideSpeechItemLabels\(wordSpeechItems\) : wordSpeechItems,/)
  assert.match(read('src/screens/PhraseStudy.jsx'), /items: drilling \? hideSpeechItemLabels\(phraseSpeechItems, `この\$\{itemKind\(item\)\.label\}`\) : phraseSpeechItems,/)
})
