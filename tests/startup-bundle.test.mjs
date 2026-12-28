// 起動（トップページ）と更新で読み込み直したときの読み込みを軽く保つ（2026-12-17、依頼 2026-12-17-faster-startup-loading）。
// 入口（src/main.jsx）から静的な import でたどれるファイルに、教材の本体のデータが入っていた。トップページを出す前に
// JS・CSS を 9.48MB（gzip 後）読み、回線 10Mbps・CPU 4倍遅い条件で約10秒かかっていた。教材のデータを1か所直すだけで
// 入口のファイルも変わり、更新のたびに全部を読み直していた。
// ここでは import をたどって、入口に教材のデータが戻らないこと、後から読む処理（lib/deferredData.js）を呼ぶ画面だけが
// それを待つことを確かめる。
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.resolve(new URL('..', import.meta.url).pathname)
const at = (relative) => path.resolve(root, relative)
const rel = (file) => path.relative(root, file)
const read = (file) => fs.readFileSync(file, 'utf8')
const EXTS = ['', '.js', '.jsx', '.mjs', '/index.js']

function resolveSpec(from, spec) {
  if (!spec.startsWith('.')) return null
  for (const ext of EXTS) {
    const file = path.resolve(path.dirname(from), spec + ext)
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file
  }
  return null
}

const depsCache = new Map()
// 静的な import・export … from だけ（import() で後から読むものはたどらない）。
function staticDeps(file) {
  if (depsCache.has(file)) return depsCache.get(file)
  const deps = []
  for (const match of read(file).matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) {
    const found = resolveSpec(file, match[1] || match[2])
    if (found) deps.push(found)
  }
  depsCache.set(file, [...new Set(deps)])
  return depsCache.get(file)
}

function reach(...starts) {
  const seen = new Set(starts)
  const queue = [...starts]
  while (queue.length) {
    for (const dep of staticDeps(queue.shift())) {
      if (!seen.has(dep)) {
        seen.add(dep)
        queue.push(dep)
      }
    }
  }
  return seen
}

const bytes = (files) => [...files].reduce((sum, file) => sum + fs.statSync(file).size, 0)
const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')

// 記録の保存（store/useStore.js）が後から読む処理を使う操作。これを呼ぶ画面は、後から読む処理を読み終えてから開く。
const DEFERRED_ACTIONS = /\b(advanceGrammarStrand|setGrammarStrandPos|startGrammarDiagnostic|recordGrammarDiagnosticAnswer|startSubjectDiagnostic|recordSubjectDiagnosticAnswer|reviewSubjectTerm|recordSubjectPractice|reviewLearningContent|importCode)\b/
const DEFERRED_OWNERS = new Set(['src/store/useStore.js', 'src/lib/deferredData.js', 'src/lib/deferredDataModules.js', 'src/lib/cloudSync.js',
  // 社会・理科の実力診断の記録の処理そのもの（トップの入口は、まとめを出すために読むだけで、記録の操作は呼ばない）。
  'src/lib/subjectDiagnosticRecord.js'].map(at))
const callsDeferred = (files) => [...files].filter((file) => !DEFERRED_OWNERS.has(file) && DEFERRED_ACTIONS.test(stripComments(read(file)))).map(rel)

const ENTRY = at('src/main.jsx')
const entry = reach(ENTRY)

// 入口が読んでよいデータは、小さな定数と表だけ（教材の本体は画面を開いたときに読む）。
const ENTRY_DATA_ALLOWED = [
  'src/data/contents.js', // ポータルのタイル
  'src/data/levels.js', // 級の名前
  'src/data/vocab-fields.js', // 英単語の分野・品詞の名前（自作カードの読み戻し）
  'src/data/custom-word-registry.js', // 自作単語の引き当て表
  'src/data/heteronyms.js', // 読み上げで発音が変わる語の注釈（上部の枠の読み上げ）
]

test('入口から静的にたどれるファイルに、教材の本体のデータを入れない', () => {
  const data = [...entry].map(rel).filter((file) => file.startsWith('src/data/')).sort()
  assert.deepEqual(data.filter((file) => !ENTRY_DATA_ALLOWED.includes(file)), [], '入口に教材のデータが入った（画面か後から読む処理へ移す）')
  for (const file of ENTRY_DATA_ALLOWED) assert.ok(fs.existsSync(at(file)), `${file} がない（表を直す）`)
})

test('入口から静的にたどれるファイルの合計を、作業前の 39.9MB（654ファイル）から 1.5MB 未満に保つ', () => {
  const total = bytes(entry)
  // 2026-12-17 の作業後は約1.0MB・85ファイル（ソースの大きさ。index.css を含む）。
  assert.ok(total < 1.5e6, `入口が ${(total / 1e6).toFixed(2)}MB・${entry.size}ファイル`)
  assert.ok(entry.size < 120, `入口が ${entry.size}ファイル`)
})

test('入口のファイル（ポータル・上部の枠・メニューの入れ物）は、後から読む処理を使う操作を呼ばない', () => {
  assert.deepEqual(callsDeferred(entry), [])
})

const app = read(at('src/App.jsx'))
const appScreens = [...app.matchAll(/const (\w+) = (lazyScreen|deferredScreen)\(\s*\(\) => import\('([^']+)'\)/g)]
  .map(([, name, kind, spec]) => ({ name, kind, file: resolveSpec(at('src/App.jsx'), spec) }))

test('後から読む処理を呼ぶ画面だけが、それを読み終えてから開く（deferredScreen）', () => {
  assert.ok(appScreens.length >= 100, `App.jsx の遅延読込の画面が ${appScreens.length}`)
  const wrong = []
  for (const screen of appScreens) {
    const needs = callsDeferred(reach(screen.file)).length > 0
    if (needs !== (screen.kind === 'deferredScreen')) wrong.push(`${screen.name}: ${needs ? '呼ぶのに待たない' : '呼ばないのに待つ'}`)
  }
  assert.deepEqual(wrong, [])
  // 2026-12-17 は 104画面（メニューの本体を含む）中 12画面が待つ（文法の3画面・社会理科の6画面・結果・記録・進捗コード）。
  assert.equal(appScreens.filter((screen) => screen.kind === 'deferredScreen').length, 14) // 2026-12-27、社会・理科の実力診断の2画面で 14（requests/2026-12-27-junior-subject-diagnostic.json）
})

test('deferredScreen は後から読む処理を待ち、lazyScreen は待たない', () => {
  assert.match(app, /const deferredScreen = \(loader, name\) =>\s*lazy\(\(\) => Promise\.all\(\[importWithRetry\(loader\), loadDeferredData\(\)\]\)/)
  assert.match(app, /const lazyScreen = \(loader, name\) =>\s*lazy\(\(\) => importWithRetry\(loader\)\.then/)
  assert.match(read(ENTRY), /loadDeferredData\(\)\.catch/, '起動のあと裏で読み始めていない')
})

test('画面の中で後から読む部品（import()）は、後から読む処理を呼ぶなら、それを読み終えてから出す', () => {
  const lazyParts = []
  for (const file of reach(ENTRY, ...appScreens.map((screen) => screen.file))) {
    // catalogWarmup.js は、一覧の部品を裏で読んでおくだけで、出さない（最初の1つとして後から読む処理も読む。2026-12-22）。
    if ([at('src/App.jsx'), at('src/lib/deferredData.js'), at('src/lib/catalogWarmup.js')].includes(file)) continue
    const source = read(file)
    for (const match of source.matchAll(/import\(\s*'(\.[^']+)'\s*\)/g)) {
      // 同じ文の中で loadDeferredData() も待っているか（Promise.all でいっしょに待つ）。
      const statement = source.slice(source.lastIndexOf('lazy(', match.index), source.indexOf('\n\n', match.index))
      lazyParts.push({ file, part: resolveSpec(file, match[1]), waits: /loadDeferredData\(\)/.test(statement) })
    }
  }
  assert.ok(lazyParts.length >= 5, `画面の中の後から読む部品が ${lazyParts.length}`)
  const wrong = lazyParts.filter(({ part, waits }) => !waits && callsDeferred(reach(part)).length).map(({ file, part }) => `${rel(file)} → ${rel(part)}`)
  assert.deepEqual(wrong, [], '後から読む処理を呼ぶのに、読み終えるのを待たない')
  // 一覧を確認の一覧は、画面が静的に読まず、出すときに読む（全教材の登録表を使うため）。
  const screensUsingList = reach(...appScreens.map((screen) => screen.file))
  assert.ok(!screensUsingList.has(at('src/components/NormalLearningRecordList.jsx')), '一覧の本体を画面が静的に読んでいる（NormalLearningRecordListLoader.jsx から読む）')
  assert.ok(lazyParts.some(({ part, waits }) => part === at('src/components/NormalLearningRecordList.jsx') && waits))
})

test('一覧の中断した場所へ戻す処理は、画面と一覧を読み込み中のあいだ待ち続ける', () => {
  assert.match(read(at('src/App.jsx')), /data-screen-loading/)
  assert.match(read(at('src/components/NormalLearningRecordListLoader.jsx')), /data-record-list-loading/)
  assert.match(read(at('src/components/AppShell.jsx')), /if \(scrollArea\.querySelector\('\[data-screen-loading\], \[data-record-list-loading\]'\)\) \{\s*started = now/)
})

test('記録の保存とクラウド同期が後から読む処理として使う名前は、すべて deferredDataModules.js が出す', () => {
  const modules = read(at('src/lib/deferredDataModules.js'))
  const exported = new Set([...modules.matchAll(/export \{([^}]+)\}/g)].flatMap((match) => match[1].split(',').map((name) => name.trim()).filter(Boolean)))
  const used = new Set()
  for (const file of ['src/store/useStore.js', 'src/lib/cloudSync.js']) {
    const source = read(at(file))
    for (const match of source.matchAll(/deferredData\(\)\.(\w+)/g)) used.add(match[1])
    for (const match of source.matchAll(/const \{([^}]+)\} = deferredData\(\)/g)) for (const name of match[1].split(',')) used.add(name.trim())
  }
  assert.ok(used.size >= 10, `使う名前が ${used.size}`)
  for (const name of used) assert.ok(exported.has(name), `${name} を deferredDataModules.js が出していない`)
  // クラウドから読み戻すときは、読み終えてからそろえる。
  assert.match(read(at('src/lib/cloudSync.js')), /await loadDeferredData\(\)\s*\n\s*const cur = useStore\.getState\(\)\s*\n\s*useStore\.setState\(progressStateFromCloud\(d, cur\)\)/)
})

test('ブラウザ向けのビルドでは、node 用にその場で読む枝を通らない', () => {
  const source = read(at('src/lib/deferredData.js'))
  assert.match(source, /if \(!import\.meta\.env && typeof process !== 'undefined' && process\.getBuiltinModule\)/)
})

// 更新で読み込み直したときに戻る11画面（lib/appUpdate.js の SAFE_SCREENS）。
const SAFE_SCREENS = ['portal', 'home', 'kokugoHome', 'gendaiHome', 'kotenList', 'kanbunHome', 'kokugoVocabHome', 'mathMap', 'socialHome', 'scienceHome', 'literatureLibrary']

test('更新で戻る全11画面は、どれも入口と自分の画面に要るものだけを読む（全教材のデータを読まない）', async () => {
  const { SAFE_SCREENS: actual } = await import('../src/lib/appUpdate.js')
  assert.deepEqual([...actual].sort(), [...SAFE_SCREENS].sort())
  const screensBlock = app.slice(app.indexOf('const SCREENS = {'))
  const before = 39.9e6 // 作業前は、どの画面も入口だけで 39.9MB（ソース）を読んでいた。
  const sizes = {}
  for (const id of SAFE_SCREENS) {
    const component = screensBlock.match(new RegExp(`\\n\\s+${id}: (\\w+),`))?.[1]
    assert.ok(component, `${id} の画面が SCREENS にない`)
    const screen = appScreens.find((item) => item.name === component)
    const starts = [ENTRY]
    if (screen) starts.push(screen.file)
    if (screen?.kind === 'deferredScreen') starts.push(at('src/lib/deferredDataModules.js'))
    sizes[id] = bytes(reach(...starts))
  }
  // 2026-12-17 の作業後（ソースの大きさ）：portal 1.0・home 1.1・kokugoHome 1.0・gendaiHome 1.4・kanbunHome 1.1・
  // kokugoVocabHome 2.6・mathMap 1.9・literatureLibrary 10.5（作品のデータが英単語の辞書を使う）、
  // kotenList・socialHome・scienceHome は自分の教材のデータの分（下の表）。
  const LIMITS = { literatureLibrary: 13e6, kotenList: 12e6, socialHome: 33e6, scienceHome: 33e6 } // 社会・理科は 2026-12-28 に、選択肢の長さと正誤の組み合わせをそろえる表（計0.06MB）と、英和辞書へ足した見出し語（約0.4MB）の分だけ上げた。literatureLibrary は 2026-12-28 に、英和辞書へ足した見出し語（約850語）の分で 12.0MB をこえたので上げた
  const over = Object.entries(sizes).filter(([id, size]) => size > (LIMITS[id] ?? 3e6)).map(([id, size]) => `${id} ${(size / 1e6).toFixed(1)}MB`)
  assert.deepEqual(over, [])
  for (const size of Object.values(sizes)) assert.ok(size < before)
})
