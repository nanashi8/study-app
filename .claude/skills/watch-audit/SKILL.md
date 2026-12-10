---
name: watch-audit
description: 全教材監査・テスト・公開の道具を裏で流している間の見張り方、固まったか順番待ちかの見分け方、CPU を食い続けるプロセス（WebKit など）の調べ方と止め方に使う。
---

# 裏で流した処理を見張る

## 見張り方

- 流すときは記録の最後に終了コードを書く（`…; echo "audit exit $?" >> 記録`）。通知の exit code は最後のコマンドのもの。
- 10分たっても終わらなければ見に行く。記録の行数が増えているか、`ps -eo pid,etime,%cpu,command | grep <clone の場所>` で CPU が動いているか。
- 「⏳ 順番待ち：N番目（前に◯件）・いま持っている処理：…・見込みの待ち時間：…」は機械全体の順番待ちで、固まりではない。順番を取るのは重いテスト（ブラウザ・開発サーバー）を実際に流すときだけで、並んだ順に渡る。持ち主は `cat ~/.cache/study-app-test-lock/owner.json`、並んでいる札は `ls ~/.cache/study-app-test-lock.queue`、見込みの控えは `~/.cache/study-app-test-lock.stats.json`。
- 「⏳ 公開の順番待ち：N番目」「⏳ push を待つ」は公開の道具の順番（同時に3つまで・やり直した実行が先に push）で、固まりではない。今の並びは `node scripts/checks/ship-slots.mjs`、札は `ls ~/.cache/study-app-ship-slots`。持ち主の処理が消えた札は数えない。
- 通ったかは記録の「audit exit 0」と「✅ 全教材監査と台帳記録が完了しました」で見る。

## 固まったとき

- 止める前に `sample <pid> 2` で何を待っているかを見て、原因を依頼台帳に書く。流し直して通っても、原因が分かるまで「直った」としない。
- 時間切れ（`❌ … が固まった`・exit 124）のときは、出た名前とプロセスの一覧から原因を調べてから流し直す。

## CPU を食い続けるプロセス

テストが遅いときは、テストの外で CPU を使い続けているものがないかも見る。

```bash
ps -eo pid,etime,%cpu,rss,command | sort -k3 -rn | head -15
```

- 1時間以上 CPU を50%以上使い続ける `com.apple.WebKit.WebContent`（/System/Library/… の WebKit。Playwright の `ms-playwright` のものではない）は、Safari・メールなどの開いたページの中身。`ps -o ppid= -p <pid>` と `lsappinfo` で持ち主のアプリを確かめ、利用者に知らせて止めてよいか聞く。止めると、そのページが読み直しになるだけ（`kill <pid>`）。2026-12-08 に1日20時間・CPU 99.8% のものがあった（翌日には終わっていた）。
- 自分が流したテストのブラウザ（ms-playwright）が残っていたら、そのテストの道具の後始末の誤り。止めて、原因を直す。
