// 教材ごとの作業の表（スキル adapt-skills が使う）。2026-12-09、requests/2026-12-09-catalog-state-persist.json。
// プロジェクトのスキル（ship-change・screen-test など）は教材を問わない同じ手順なので、教材ごとに違うこと
// （データの置き場・画面・関係するテスト・押し直す台帳・npm の監査・動く固定値）をこの表と道具で引いて読み替える。
//
//   node scripts/content-profiles.mjs <教材の id>   … その教材の作業の表を出す（例 vocab・social-terms）
//   node scripts/content-profiles.mjs --list        … 全教材の id と、見つかったデータ・テスト・道具の数
//   node scripts/content-profiles.mjs --files <パス…> … 変えたファイルから、関係する教材と流すテストを出す
//
// 表の data・screens は人が書く（正規表現）。テスト・道具・npm の監査は、ファイルの中身から機械で探すので古くならない。
// 教材を足したら PROFILES にも足す（tests/content-profiles.test.mjs が全教材がそろっているかを止める）。
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

// 共通のもの（どの教材を変えても関係する）。
export const SHARED_NOTES = [
  'src/ にファイルを足すと tests/learner-japanese-audit.test.mjs の learnerFiles・sourceFiles が動く（スキル fixed-counters）',
  '学習者に見える日本語を変えたら npm run audit:japanese-review（読んでから --write）',
  '最後は npm run audit:all-content（スキル ship-change）',
]

// data … src/ からの相対パスに当てる正規表現。screens … App.jsx の画面名に当てる正規表現。
// notes … その教材で落としやすいこと（メモリーの記録から）。
export const PROFILES = {
  vocab: {
    data: /^data\/(words\d*\.js|words-|vocab\.js|levels(-override)?\.js|word-|homograph|meaning-|loanword|spelling-|lookalike|phonetic|heteronyms|inflection|exam-lexicon|duplicate-forms)/,
    screens: /^(vocab|wordDetail|dictionary|myList)/,
    notes: ['見出し語を足す・級を動かすと語源パック・一覧・ノートの固定値が動く', '見出し語・形のまとまりを足す、級・成り立ちを変えたら、戻る基本の語を node scripts/base-words.mjs sheet で読んで scripts/data/base-words.tsv に決め、build を流す', '意味を変えたら meaning-speech-kana・learner-japanese-review の台帳を読んで --stamp／--write'],
  },
  usage: {
    data: /^data\/(phrase|phrases|syntax-families|usage-guide|idiom-form|word-idiom)/,
    screens: /^(phrase|usage)/,
    notes: ['熟語の id を変えない（級は phrase-levels-override.js）', '構文カードの組の数は固定値'],
  },
  grammar: {
    data: /^data\/(grammar|diagnostic|word-order-alternatives)/,
    screens: /^grammar/,
    notes: ['全選択肢に問題ごとの説明が必須', '例文・和訳を変えたら grammar-reference-translations・grammar-quiz-translations を --stamp', '解説の文・問題を足したら「なぜ」の説明を scripts/data/grammar-why-links.tsv で結び付け、node scripts/grammar-whys.mjs --write --stamp'],
  },
  listening: { data: /^data\/listening/, screens: /^listening/, notes: ['話す人の性別は listening-speaker-roles.js'] },
  dictation: { data: /^data\/dictation/, screens: /^dictation/, notes: [] },
  etymology: {
    data: /^data\/(etymology|roots|derive-roots|words-etymology)/,
    screens: /^(roots|etymology)/,
    notes: ['公開カードは指紋（hash）固定。変化が除去だけと証明してから押し直す'],
  },
  reading: {
    data: /^data\/(reading-(?!literal\/br)|passages|passage-|long-sentence|reading-gists)/,
    screens: /^(reading|reader|passage)/,
    notes: ['長文を足すと語順訳・文型表・指紋・読解の要点（主張・結末とキーポイント）までそろえて初めて通る', 'gloss を変えると語順訳の区切り・指紋が動く', '熟語の当たりの語の番号を変えると、下線の意味・働きの訳・和訳と照らした台帳の鍵（p:id:語の番号）が動く：鍵を移してから reading-context-glosses → reading-role-labels → reading-gloss-translation-read --stamp → explanation-reread --stamp-ids reading-glosses の順。本文にない見出しの語は scripts/data/reading-phrase-head-review.tsv に理由を書く'],
  },
  'basic-reading': {
    data: /^data\/(basic-reading\/|reading-literal\/br)/,
    screens: /^basicReading/,
    notes: ['級の語彙だけで読む（npm run audit:basic-reading）'],
  },
  conversation: {
    data: /^data\/conversation\//,
    screens: /^conversation/i,
    notes: ['表現・場面・問題を変えたら全文を読み直して conversation-story を --stamp', 'せりふ・返事・説明・気持ちの選択を変えたら、変わったつなぎ目を node scripts/checks/conversation-joints.mjs --show で全部読んでから --stamp（読む前に押さない）', '返事は、その問題で最後に話した人が言う', '場面を足したら stays.js に行き先（after・from・days）を書き、日数の合計を365日目に合わせる'],
  },
  writing: { data: /^data\/writing/, screens: /^writing/, notes: [] },
  'koten-vocab': {
    data: /^data\/koten(\.js|-added|-advanced|-expanded|-curriculum|-word)/,
    screens: /^koten(List|Study|Quiz|WordDetail)$/,
    notes: ['古典の重要度・コースは4段（漢文は5段）'],
  },
  'koten-grammar': { data: /^data\/koten-grammar/, screens: /^kotenGrammar/, notes: [] },
  'koten-culture': { data: /^data\/koten-culture/, screens: /^kotenCulture/, notes: [] },
  'koten-reading': { data: /^data\/koten-interpretation/, screens: /^kotenInterpretation/, notes: [] },
  'kanbun-vocab': { data: /^data\/kanbun-(vocab|content|meta)/, screens: /^kanbun(Catalog|Study|Quiz)/, notes: ['訓読文と書き下し文は一字残らず一致（npm run audit:classics-kanbun）'] },
  'kanbun-grammar': { data: /^data\/kanbun-grammar/, screens: /^kanbun(Catalog|Study|Quiz)/, notes: ['返り点の数は固定値'] },
  'kanbun-culture': { data: /^data\/kanbun-culture/, screens: /^kanbun(Catalog|Study|Quiz)/, notes: [] },
  'kanbun-kundoku': { data: /^data\/kanbun-kundoku/, screens: /^kanbunKundoku/, notes: ['訓読60題の点数は固定値'] },
  'kanbun-reading': { data: /^data\/kanbun-readings/, screens: /^kanbunReading/, notes: ['本文は原典との照合の記録（docs/audits/classics-text-collation.json）と一字ずつ合わせる', 'ふりがなは本文に「漢字《よみ》」で直接書く'] },
  // 国語の語彙（2026-12-11）。5分野のデータは1つのフォルダで、公開した分野だけが教材になる（KOKUGO_VOCAB_READY_DOMAINS）。
  'kokugo-kanji-write': {
    data: /^data\/kokugo-vocab\//,
    screens: /^kokugoVocab/,
    notes: ['分野を公開するときは KOKUGO_VOCAB_READY_DOMAINS に足し、PROFILES にも教材を足す', '中身を変えたら全件を読み直して kokugo-vocab-review を --stamp'],
  },
  'kokugo-kanji-read': {
    data: /^data\/kokugo-vocab\//,
    screens: /^kokugoVocab/,
    notes: ['漢字の書きと同じフォルダ・同じ画面。中身を変えたら全件を読み直して kokugo-vocab-review を --stamp'],
  },
  'kokugo-yoji': {
    data: /^data\/kokugo-vocab\//,
    screens: /^kokugoVocab/,
    notes: ['漢字の書きと同じフォルダ・同じ画面。中身を変えたら全件を読み直して kokugo-vocab-review を --stamp'],
  },
  'kokugo-kotowaza': {
    data: /^data\/kokugo-vocab\//,
    screens: /^kokugoVocab/,
    notes: ['漢字の書きと同じフォルダ・同じ画面。中身を変えたら全件を読み直して kokugo-vocab-review を --stamp'],
  },
  'kokugo-abstract': {
    data: /^data\/kokugo-vocab\//,
    screens: /^kokugoVocab/,
    notes: ['漢字の書きと同じフォルダ・同じ画面。中身を変えたら全件を読み直して kokugo-vocab-review を --stamp'],
  },
  gendai: { data: /^data\/gendai\//, screens: /^gendai/, notes: ['本文・問題を変えたら gendai-content-review を --stamp（npm run audit:gendai）'] },
  literature: {
    data: /^data\/(literature|public-domain-literature)/,
    screens: /^literature/,
    notes: ['英語は文ごとの構造台帳が正本'],
  },
  math: {
    data: /^data\/(math\.js|math-guided|math-intros|math-unit-guide)/,
    screens: /^math(Map|Unit|Quest|Problem)/,
    notes: ['手で計算させない（計算の経過の穴埋め）。math-work-review・math-learn-plain を --stamp'],
  },
  'math-history': { data: /^data\/math-history/, screens: /^mathHistory|^mathStory/, notes: ['math-history を --stamp'] },
  'math-exam': { data: /^data\/math-exam/, screens: /^mathExam/, notes: ['全欄の検算（tests/math-exam-verify）。足した問題の出どころは math-exam-basis、中身を変えたら math-work-review を --stamp'] },
  // 2026-12-11、数学の入試の計算（requests/2026-12-11-math-calc-from-exams.json）。
  'math-calc': {
    data: /^data\/math-calc/,
    screens: /^mathCalc/,
    notes: ['全段を計算し直す検算（tests/math-calc-verify）。出どころは math-calc-basis、中身を変えたら math-calc-review を --stamp'],
  },
  'social-terms': {
    data: /^data\/subjects\/(civics|geo|his|history|geography|jhs|maps|climate|projection|readings|socialTerm|termKinds|choiceRewrites|noteRewrites|noteExpansions|meta|index|pointNotes\.js|pointNotes(Civics|Geo|His|Jhs))/,
    screens: /^(social|subject)/,
    notes: ['語句を変えたら termKinds・social-term-furigana を --stamp', '中身を変えたら subject-content-audit ほか押し直す台帳がある'],
  },
  'social-practice': {
    data: /^data\/subjects\/(civics|geo|his|history|geography|jhs|maps|climate|projection|readings|choiceRewrites|noteRewrites|noteExpansions|materialAdded|meta|index|figure)/,
    screens: /^(social|subject)/,
    notes: ['答えの確認台帳（junior-social-science-answers）・選択肢の組み合わせ（subject-choice-match）を --stamp'],
  },
  'science-terms': {
    data: /^data\/subjects\/(science|physics|chemistry|termKinds|choiceRewrites|noteRewrites|noteExpansions|meta|index|pointNotes\.js|pointNotes(Science|Physics|Chemistry))/,
    screens: /^(science|subject)/,
    notes: ['語句を変えたら termKinds を --stamp'],
  },
  'science-practice': {
    data: /^data\/subjects\/(science|physics|chemistry|choiceRewrites|noteRewrites|noteExpansions|meta|index|figure)/,
    screens: /^(science|subject)/,
    notes: ['問いと答えの組み合わせ（science-question-answer-match）を --stamp'],
  },
}

const walk = (dir) => readdirSync(join(ROOT, dir)).flatMap((name) => {
  const path = join(dir, name)
  return statSync(join(ROOT, path)).isDirectory() ? walk(path) : [path]
})
const read = (path) => readFileSync(join(ROOT, path), 'utf8')

// App.jsx の画面名 → 画面のファイル。
export function screenFiles() {
  const app = read('src/App.jsx')
  const components = Object.fromEntries([...app.matchAll(/const (\w+) = (?:lazyScreen|deferredScreen)\(\s*\(\) => import\('\.\/(screens\/[\w.-]+)'\)/g)].map(([, name, file]) => [name, `src/${file}`]))
  return Object.fromEntries([...app.matchAll(/^ {2}(\w+): (\w+),$/gm)].filter(([, , component]) => components[component]).map(([, screen, component]) => [screen, components[component]]))
}

let cache = null
function corpus() {
  if (cache) return cache
  const src = walk('src').filter((path) => /\.(js|jsx)$/.test(path))
  const tests = walk('tests').filter((path) => /\.mjs$/.test(path))
  const scripts = walk('scripts').filter((path) => /\.(mjs|js|sh)$/.test(path))
  cache = {
    src,
    tests: tests.map((path) => ({ path, text: read(path) })),
    scripts: scripts.map((path) => ({ path, text: read(path) })),
    npm: JSON.parse(read('package.json')).scripts,
    screens: screenFiles(),
  }
  return cache
}

// ファイルの中で、そのパスを読んでいるか（import や文字列で、拡張子を除いた名前まで一致）。
const mentions = (text, path) => {
  const stem = path.replace(/^src\//, '').replace(/\.(js|jsx)$/, '')
  return text.includes(`${stem}.js`) || text.includes(`${stem}'`) || text.includes(`${stem}"`) || text.includes(`${stem}\``)
}

/** 教材の作業の表。 */
export function contentProfile(id) {
  const profile = PROFILES[id]
  if (!profile) return null
  const { src, tests, scripts, npm, screens } = corpus()
  const data = src.filter((path) => profile.data.test(path.replace(/^src\//, '')))
  const screenNames = Object.keys(screens).filter((name) => profile.screens.test(name))
  const files = [...data, ...screenNames.map((name) => screens[name])]
  const touches = (text) => files.some((path) => mentions(text, path)) || text.includes(`'${id}'`)
  const relatedTests = tests.filter(({ text }) => touches(text)).map(({ path }) => path)
  const relatedScripts = scripts.filter(({ path, text }) => !path.endsWith('content-profiles.mjs') && files.some((file) => mentions(text, file)))
  const stamps = relatedScripts.filter(({ text }) => text.includes('--stamp')).map(({ path }) => path)
  const npmScripts = Object.entries(npm)
    .filter(([, command]) => relatedScripts.some(({ path }) => command.includes(path.replace(/^\.\//, ''))))
    .map(([name]) => `npm run ${name}`)
  return {
    id,
    data,
    screens: screenNames.map((name) => `${name}（${screens[name]}）`),
    tests: relatedTests,
    scripts: relatedScripts.map(({ path }) => path),
    stamps,
    npm: npmScripts,
    notes: [...profile.notes, ...SHARED_NOTES],
  }
}

// src の import のつながり（読む側 → 読まれる側）を逆にした表。変えたファイルを読むモジュールを、たどって集める。
let importers = null
function importersOf() {
  if (importers) return importers
  importers = new Map()
  for (const path of corpus().src) {
    const text = read(path)
    for (const [, spec] of text.matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      let target = normalize(join(dirname(path), spec))
      if (!/\.(js|jsx)$/.test(target)) target += '.js'
      if (!importers.has(target)) importers.set(target, new Set())
      importers.get(target).add(path)
    }
  }
  return importers
}

/** 変えたファイルと、それを（たどって）読む src のモジュール。 */
export function dependents(paths) {
  const graph = importersOf()
  const seen = new Set(paths)
  const queue = [...paths]
  while (queue.length) {
    for (const next of graph.get(queue.shift()) ?? []) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return [...seen]
}

/**
 * 変えたファイルから、関係する教材とテストを引く。direct は変えたファイルを直接読むテスト、
 * tests は import をたどって読むテストまで（データの入口 index.js を読むテストなど）。
 */
export function profilesForFiles(paths) {
  const ids = Object.keys(PROFILES).filter((id) => {
    const profile = contentProfile(id)
    return paths.some((path) => profile.data.includes(path) || profile.screens.some((screen) => screen.includes(`（${path}）`)))
  })
  const reading = (files) => corpus().tests.filter(({ text }) => files.some((path) => mentions(text, path))).map(({ path }) => path).sort()
  return { ids, direct: reading(paths), tests: reading(dependents(paths)) }
}

const section = (title, items) => `## ${title}（${items.length}）\n${items.length ? items.map((item) => `- ${item}`).join('\n') : '- なし'}`

function main(args) {
  if (args[0] === '--list') {
    for (const id of Object.keys(PROFILES)) {
      const profile = contentProfile(id)
      console.log(`${id}\tデータ ${profile.data.length}\t画面 ${profile.screens.length}\tテスト ${profile.tests.length}\t道具 ${profile.scripts.length}\t押し直す ${profile.stamps.length}`)
    }
    return 0
  }
  if (args[0] === '--files') {
    const result = profilesForFiles(args.slice(1).map((path) => relative(ROOT, join(ROOT, path))))
    console.log(`関係する教材：${result.ids.join('・') || 'なし'}（教材の表は node scripts/content-profiles.mjs <教材の id>）`)
    console.log(section('先に流すテスト（変えたファイルを直接読む）', result.direct))
    console.log(`\nimport をたどって読むテストは ${result.tests.length} 本（全教材監査が流す）`)
    return 0
  }
  const profile = contentProfile(args[0])
  if (!profile) {
    console.log(`❌ 教材の id を渡す：${Object.keys(PROFILES).join(' ')}`)
    return 1
  }
  console.log(`# ${profile.id} の作業の表\n`)
  console.log([
    section('データ', profile.data),
    section('画面', profile.screens),
    section('関係するテスト（ship-change の1で先に流す）', profile.tests),
    section('関係する道具', profile.scripts),
    section('押し直す台帳の道具（--stamp）', profile.stamps),
    section('npm の監査', profile.npm),
    section('落としやすいこと', profile.notes),
  ].join('\n\n'))
  return 0
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv.slice(2))
