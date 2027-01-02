// 読んだものが分からないテスト（git・bash などのコマンドや vite の build を使う）が、結果を決めるものとして申告する範囲。
// 申告のないテストは作業ツリー全体の指紋で控えるので、どこか1ファイルが変わるたびに流れ直す（依頼台帳や文書だけの変更でも）。
// 2026-12-10、19本が公開のたびに流れ直し、そのうち重い3本（本番ビルド72秒など）のために、文書だけの公開も機械全体の順番を
// 待っていた。範囲を申告したテストは、範囲の中のファイル（と、テスト自身が node で読んだファイル）が同じなら流し直さない。
// 範囲は git の pathspec（フォルダかファイル）。範囲を足す・変えると、この道具の指紋が変わって前の控えは使われない。

// 本番の形に組み立てるテスト：ビルドに入るもの（vite.config.js が scripts/ocr-models.mjs を読む）。
const BUILD = ['src', 'public', 'index.html', 'ocr.html', 'vite.config.js', 'package.json', 'package-lock.json', 'scripts']
// 道具のテスト：一時フォルダに作ったリポジトリで道具（scripts/）を動かす。結果を決めるのは道具・テスト・決まりの文書。
const TOOLS = ['scripts', 'tests', '.claude', 'CLAUDE.md', 'README.md', 'package.json', 'package-lock.json']

export const TEST_SCOPES = Object.freeze({
  'tests/vocab-ocr-build.test.mjs': BUILD,
  'tests/resume-after-update-browser.test.mjs': BUILD,
  'tests/ios-app-build.test.mjs': BUILD,
  'tests/audit-speed.test.mjs': TOOLS,
  'tests/audit-hang-guard.test.mjs': TOOLS,
  'tests/test-lock-queue.test.mjs': TOOLS,
  // 機械全体のメモリの枠を、一時フォルダの枠と本物の node の子で動かす（2026-12-27）。
  'tests/test-memory-budget.test.mjs': TOOLS,
  'tests/ship-tool-health.test.mjs': TOOLS,
  'tests/ship-slots.test.mjs': TOOLS,
  // 公開の道具の作業場所を絶対の場所に直す数行を、bash で流す。結果を決めるのは道具の本体だけ（2026-12-18）。
  'tests/ship-from-clone-work-path.test.mjs': ['scripts/ship-from-clone.sh', 'tests/ship-from-clone-work-path.test.mjs'],
  'tests/test-scope.test.mjs': TOOLS,
  'tests/project-skills.test.mjs': TOOLS,
  'tests/test-temp-cleanup.test.mjs': TOOLS,
  'tests/requests-gate.test.mjs': [...TOOLS, 'requests'],
})

// 範囲を申告しないと決めたテストと理由。git の履歴・index そのものを読むので、HEAD が変われば結果が変わりうる
// （検証用の clone は毎回 HEAD が違う）。どれも軽いテスト（合わせて約25秒・並べて流れる）で、機械全体の順番は待たない。
export const UNSCOPED_REASONS = Object.freeze({
  'tests/external-source-history.test.mjs': '公開の履歴の全コミットの文と中身を読む',
  'tests/history-authors.test.mjs': '履歴の全コミットの作者を読む',
  'tests/unused-files.test.mjs': 'git が追うファイルの一覧（index）を読む',
  'tests/math-history-no-quiz.test.mjs': 'git が追うファイルの一覧を読む',
  'tests/leftover-changes.test.mjs': 'リポジトリの未コミットの変更を読む',
  'tests/public-secrets-audit.test.mjs': 'git が追うファイルの一覧と中身を読む',
  'tests/no-credits-page.test.mjs': 'git が追うファイルの一覧を読む',
  'tests/deploy-status-notice.test.mjs': 'git の HEAD と origin を読む',
  'tests/exam-reading-not-published.test.mjs': 'git が追うファイルの一覧と履歴を読む',
  'tests/requests-ledger.test.mjs': '依頼台帳の確認の道具を今のリポジトリ（git の状態）で動かす',
})

export const scopeOf = (owner) => TEST_SCOPES[owner] ?? null
