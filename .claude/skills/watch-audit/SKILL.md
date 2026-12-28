---
name: watch-audit
description: 全教材監査・テスト・公開の道具を裏で流している間の見張り方、固まったか順番待ちかの見分け方、CPU を食い続けるプロセス（WebKit など）の調べ方と止め方に使う。
---

# 裏で流した処理を見張る

## 見張り方

- 流すときは記録の最後に終了コードを書く（`…; echo "audit exit $?" >> 記録`）。通知の exit code は最後のコマンドのもの。
- 10分たっても終わらなければ見に行く。記録の行数が増えているか、`ps -eo pid,etime,%cpu,command | grep <clone の場所>` で CPU が動いているか。
- 「⏳ 順番待ち：N番目（前に◯件）・いま持っている処理：…・見込みの待ち時間：…」は機械全体の順番待ちで、固まりではない。順番を取るのは、重いテスト（ブラウザ・開発サーバー）をたくさん流す実行（流す重いテストの前回の時間の合計が10分をこえる）だけで、並んだ順に渡る。それより少ない実行は「⏩ 重いテスト N本（見込み 約M秒）は少ないので、機械全体の順番を待たずに流す」と出て、待たずにメモリの枠だけで流れる（commit・push の前の確認のテストも待たない）。小さな変更なのに順番待ちが出たら、流し直した理由の欄で、どの重いテストがなぜ流れたかを見る（「❌ … は読んだものが分からない…範囲の申告も、申告しない理由もない」と出たテストは `scripts/test-cache/scopes.mjs` に書く）。持ち主は `cat ~/.cache/study-app-test-lock/owner.json`、並んでいる札は `ls ~/.cache/study-app-test-lock.queue`、見込みの控えは `~/.cache/study-app-test-lock.stats.json`。
- 「⏳ 公開の順番待ち：N番目」「⏳ push を待つ」は公開の道具の順番（同時に3つまで・やり直した実行が先に push）で、固まりではない。今の並びは `node scripts/checks/ship-slots.mjs`、札は `ls ~/.cache/study-app-ship-slots`。持ち主の処理が消えた札は数えない。
- 「⏳ メモリの枠待ち：N番目・◯◯ に ◯MB・いま使っている ◯MB／◯MB」は機械全体のメモリの枠待ちで、固まりではない。実際に流すテストは、使う見込みのメモリの分だけ枠を取り、足りなければ並んで待つ（時間切れにも数えない）。先に並んだテストが入らない間は、空きに入る後ろのテストが先に流れる（「⏩ メモリの枠：入らない ◯件（先頭は ◯◯）より先に流す」）。追い越されるのは並んでから60秒までで、そのあとは後ろが空きがあっても待つ（待ちの行に「空きは先に並んだテストの分」、道具の表示に「もう追い越されない」と出る。大きいテストを流すために枠を空けているところで、固まりではない）。今の枠・持っているテスト・並んでいるテストは `node scripts/test-cache/memory.mjs`。20分待っても空かなければ「⚠ メモリの枠が … 待つのをやめて流す」と出て流れる。そのときは、持っているテストの見込み（実測の表 `scripts/test-cache/memory-measured.json`）と下の実測を比べる。
- 通ったかは記録の「audit exit 0」と「✅ 全教材監査と台帳記録が完了しました」で見る。

## 固まったとき

- 止める前に `sample <pid> 2` で何を待っているかを見て、原因を依頼台帳に書く。流し直して通っても、原因が分かるまで「直った」としない。
- 時間切れ（`❌ … が固まった`・exit 124）のときは、出た名前とプロセスの一覧から原因を調べてから流し直す。

## メモリが足りないとき

テストが遅い・重いテストの組が時間切れになるときは、先にメモリを見る。ブラウザが起動できない（`browserType.launch: Target page, context or browser has been closed`）・`SecItemCopyMatching failed` は、Mac からログアウトしていた間にも出る（公開の道具の記録の environment。メモリのせいと決めつけない）。

```bash
top -l 1 -o mem -n 25 -stats pid,ppid,mem,cmprs,command
```

```bash
sysctl vm.swapusage
```

- `top` の MEM は圧縮された分を含む使用量（`ps` の rss は圧縮・スワップされた分を含まないので、足りないときほど小さく出る）。1行目あたりの PhysMem の unused が数百MB で、スワップがほぼ埋まっていたら足りていない。
- テストのプロセス（node・chrome-headless-shell）の合計が枠（`node scripts/test-cache/memory.mjs` の1行目）をこえていたら、枠の外で流れているテストがある。持ち主は `lsof -a -p <pid> -d cwd -Fn` で作業場所を見る。テストの道具（`scripts/run-tests.mjs`・commit と push の前の確認）を通さずに `node --test` を並べて流すと、枠の外になる。
- テストごとの見込みと実際の使用量は、全部流す監査の間に裏で `node scripts/test-cache/memory.mjs --sample <scratchpad の記録.tsv>` を流して測る（枠を持っているテストごとに、10秒おきに1行）。終わったら止めて `node scripts/test-cache/memory.mjs --table <記録.tsv>` の出力を `scripts/test-cache/memory-measured.json` に書く（3回以上測れたテストだけ入り、前の値より小さくはしない）。重いテストのレーンや並べるページの本数を変えて済ませない。
- テストの外で大きいもの（ほかのプロジェクトの常駐など）は、利用者に知らせて止めてよいか聞く。

## CPU を食い続けるプロセス

テストが遅いときは、テストの外で CPU を使い続けているものがないかも見る。

```bash
ps -eo pid,etime,%cpu,rss,command | sort -k3 -rn | head -15
```

- 1時間以上 CPU を50%以上使い続ける `com.apple.WebKit.WebContent`（/System/Library/… の WebKit。Playwright の `ms-playwright` のものではない）は、Safari・メールなどの開いたページの中身。`ps -o ppid= -p <pid>` と `lsappinfo` で持ち主のアプリを確かめ、利用者に知らせて止めてよいか聞く。止めると、そのページが読み直しになるだけ（`kill <pid>`）。2026-12-08 に1日20時間・CPU 99.8% のものがあった（翌日には終わっていた）。
- 自分が流したテストのブラウザ（ms-playwright）が残っていたら、そのテストの道具の後始末の誤り。止めて、原因を直す。
