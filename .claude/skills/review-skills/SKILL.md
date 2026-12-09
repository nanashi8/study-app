---
name: review-skills
description: プロジェクトのスキル（.claude/skills）を見直すときに使う。利用者が「スキルを見直して」と言ったとき、決まり（CLAUDE.md）や道具を変えたあと、同じ手順を手で2回以上くり返したと気づいたとき。足す・直す・消すの決め方と確かめ方。
---

# スキルを見直す

## 1. いまのスキルを読む

```bash
ls .claude/skills; for f in .claude/skills/*/SKILL.md; do sed -n 1,4p "$f"; done
```

## 2. 古くなったところを探す

- スキルに書いたファイル・道具・コマンドが今もあるか（`node --test tests/project-skills.test.mjs` が、書いたパスの有無を確かめる）。
- CLAUDE.md の決まりと食い違っていないか。CLAUDE.md を変えたら、同じことを書いたスキルも直す。
- メモリー（~/.claude/projects/…/memory）の feedback に、スキルの手順を変えるべき叱られた記録がないか。

## 3. 足すスキルを探す

- このセッションと最近のセッションで、同じ手順を手で2回以上くり返したもの（同じ形の Bash を何度も書き直した・同じ失敗をした）。
- 手順が長く、まちがえると時間を食うものは、スキルにするだけでなく道具（scripts/）にして、スキルから呼ぶ（例 scripts/ship-from-clone.sh）。
- 1回きりの作業や、CLAUDE.md の1行で足りることはスキルにしない。
- 教材ごとに違うだけの手順は、スキルを教材ごとに分けず、教材の表 `scripts/content-profiles.mjs` に書く（スキル adapt-skills）。

## 4. 直す

- スキルは `.claude/skills/<名前>/SKILL.md`。先頭に `name`（フォルダ名と同じ）と `description`（いつ使うかを具体的に）を書く。本文は日本語で、手順と「してはいけないこと」。
- 消すときは、なぜ要らなくなったかを依頼台帳に書く。
- `tests/project-skills.test.mjs` を流し、依頼台帳を作って公開まで通す（スキル ship-change）。

## 5. 報告

見直したスキルの数、足した・直した・消したスキルと理由を日本語で書く。
