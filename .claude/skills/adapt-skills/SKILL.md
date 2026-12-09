---
name: adapt-skills
description: 特定の教材（英単語・熟語・古典・漢文・現代文・数学・社会・理科・名作など）のデータや画面を変えるとき、共通のスキル（ship-change・screen-test・request-ledger・fixed-counters）の手順をその教材に合わせて読み替えるときに使う。教材の表が合わなかったときに、表とスキルを書き換える手順も含む。
---

# スキルを教材に合わせて読み替える

共通のスキルは教材を問わない手順で書いてある。教材ごとに違うこと（データの置き場・画面・関係するテスト・押し直す台帳・npm の監査・落としやすいこと）は、教材の表 `scripts/content-profiles.mjs` から引いて読み替える。

## 1. 教材の表を引く

```bash
node scripts/content-profiles.mjs --list            # 全教材の id と数
node scripts/content-profiles.mjs <教材の id>        # その教材の作業の表
node scripts/content-profiles.mjs --files <変えたファイル…>   # 変えたファイルから、関係する教材と先に流すテスト
```

- データ・画面は表に人が書いた正規表現、テスト・道具・押し直す台帳（--stamp）・npm の監査は中身から機械で探す。

## 2. 共通のスキルを読み替える

| 共通のスキル | 教材の表で読み替えるところ |
| --- | --- |
| request-ledger | 条件の母集団は「データ」の全件、check は「関係するテスト」と「npm の監査」から選ぶ |
| ship-change | 1の「先に流すテスト」は `--files` の結果、押し直す台帳は「押し直す台帳の道具」を読んでから `--stamp` |
| screen-test | 開く画面は「画面」、代表は教材のデータから選ぶ |
| fixed-counters | 「落としやすいこと」に書いた教材の固定値を、共通の固定値に足して見る |

- 押し直す台帳は、中身を読んで確かめてから押す（読まずに --stamp・--write しない）。

## 3. 表が合わなかったら直す

次のどれかに気づいたら、その場で表とスキルを直す（同じ読み替えを次の作業者がくり返さないため）。

- 教材のデータ・画面が表の正規表現から漏れている、ほかの教材のものが混ざっている → `PROFILES` の `data`・`screens` を直す
- 監査・テストで落ちて、表の「落としやすいこと」になかった → `notes` に1行足す
- 教材を足した → `PROFILES` に足す（`tests/content-profiles.test.mjs` が全教材がそろっているか、どの教材にもデータ・画面・テストがあるかを止める）
- 教材に関係なく共通の手順が合わなかった → そのスキルを直す（スキル review-skills）

直したら `node --test tests/content-profiles.test.mjs tests/project-skills.test.mjs` を流し、依頼台帳に書いて公開まで通す（スキル ship-change）。

## してはいけないこと

- 表を見ずに、教材の関係するテストを記憶で選ばない。
- 表が合わないのを、その場の手作業だけで済ませない（表を直す）。
