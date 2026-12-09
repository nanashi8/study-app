---
name: fixed-counters
description: src にファイル・画面・教材・保存項目・メニューの行を足したり、学習者に見える日本語を変えたりして、件数を固定値で書いたテストや監査が落ちたとき（例「403 !== 401」）に使う。どの固定値が動くか、実測値の取り方、理由の書き方。
---

# 固定値を書き直す

このプロジェクトは全件の数を固定値で書いたテスト・監査で品質を守る。足したものに合わせて固定値を書き直すのは定型の作業だが、理由を書かずに数だけ変えると、意図しない増減を見落とす。

## 1. 先に、動く固定値を洗い出す

足したもの | 動く固定値
--- | ---
src にファイルを1つ（画面でもデータでも） | `tests/learner-japanese-audit.test.mjs` の `learnerFiles`（画面・部品・lib）と `sourceFiles`
学習者に見える日本語 | 同じテストの日本語の件数、`npm run audit:japanese-review` の台帳（読んでから --write）
画面 | `src/App.jsx`・`src/lib/appHome.js` の配線、`tests/readability-ui.test.mjs`・`tests/feature-upgrades.test.mjs`・`tests/safe-area.test.mjs`・`tests/speech-settings-menu.test.mjs` の数
一覧を確認のある画面 | `src/lib/catalogMemory.js` の `CATALOG_SCREENS` と `tests/catalog-memory-screens.test.mjs` の画面の並び
暗記・テストの画面 | `tests/session-size.test.mjs`・`tests/study-order.test.mjs`・`tests/study-priority-trend.test.mjs` の画面数
保存する記録の項目 | `tests/regressions.test.mjs` と `scripts/check-learner-facing-contract.mjs`（二重持ち）
メニューの行 | `tests/speech-settings-menu.test.mjs` と `scripts/check-learner-facing-contract.mjs`
教材 | `scripts/content-profiles.mjs` の表（スキル adapt-skills）、`scripts/check-learning-notebook.mjs`・`scripts/check-content-progress.mjs`

教材ごとの固定値は `node scripts/content-profiles.mjs <教材の id>` の「落としやすいこと」も見る。

## 2. 実測値を取る

- 落ちたテストを流して、`actual` の値を読む（手で数えない）。

```bash
node --test tests/learner-japanese-audit.test.mjs 2>&1 | grep -E "!==|at .*test.mjs"
```

- 1つ直すと次の固定値で落ちることがある（このテストは learnerFiles のあと sourceFiles を見る）。通るまで流し直す。
- 増え方が足したものと合うかを確かめる（ファイルを2つ足して +2 なら合う）。合わなければ数を変えずに理由を調べる。

## 3. 理由といっしょに書き直す

- 固定値のすぐ上に、日付・何を足したか・依頼台帳の名前を1〜2行で書く（前の行と同じ形）。
- 和で書いた固定値（`1051 + 8 + …`）は、最後に今回の数を `+ 2` のように足す。

## してはいけないこと

- 実測値をそのまま貼るだけで、増減の理由を確かめない。
- 固定値のテストを消したり、範囲の検査（`>=`）に緩めたりしない。
