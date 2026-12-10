#!/bin/bash
# 作業ツリーの変更を、検証用の clone で全教材監査に通して main へ push し、公開の処理まで確かめる（2026-12-09）。
# 作業ツリーはほかのセッションと共有しているので、渡したファイルだけを origin/main の最新の clone へ写して確かめる。
#
# 使い方: bash scripts/ship-from-clone.sh -m "コミットの文" [-w 作業フォルダ] [--keep] ファイル...
#   ファイル    : 作業ツリーから写すファイル（消したファイルは、作業ツリーにないまま渡すと clone でも消す）
#   -w          : clone を置くフォルダ（既定は $TMPDIR/study-app-ship-<番号>。セッションの scratchpad を渡すとよい）
#   --keep      : 終わっても clone を消さない（既定は消す。1つ約1.8GB）
# 手でやると起きた失敗（2026-12-08）を道具で防ぐ：npm ci の前に commit してフックが落ちる・取り込み用の参照が残って
# 「枝は main だけ」で落ちる・監査が落ちても push する・待つ間に origin が進んで台帳がぶつかる。
# 進みは標準出力に1行ずつ出し、最後に「✅ 公開まで通った」か「❌ …」を出す。終了コードは成否。
set -u
MESSAGE=""
WORK=""
KEEP=0
FILES=()
while [ $# -gt 0 ]; do
  case "$1" in
    -m) MESSAGE="$2"; shift 2 ;;
    -w) WORK="$2"; shift 2 ;;
    --keep) KEEP=1; shift ;;
    *) FILES+=("$1"); shift ;;
  esac
done
fail() { echo "❌ $1"; exit 1; }
[ -n "$MESSAGE" ] || fail "コミットの文（-m）がない"
[ ${#FILES[@]} -gt 0 ] || fail "写すファイルがない"
REPO=$(git rev-parse --show-toplevel) || fail "リポジトリの中で動かす"
WORK=${WORK:-"${TMPDIR:-/tmp}/study-app-ship-$$"}
CLONE="$WORK/ship-clone"
LOG="$WORK/ship-audit.log"
ORIGIN=$(git -C "$REPO" remote get-url origin) || fail "origin がない"
mkdir -p "$WORK"
# 作業ツリーにも手元の HEAD にもない名前は打ちまちがい（zsh で変数に入れたファイルの並びが1つの名前で渡った、など）。
for file in "${FILES[@]}"; do
  [ -e "$REPO/$file" ] || git -C "$REPO" cat-file -e "HEAD:$file" 2>/dev/null || fail "ファイルが見つからない：$file"
done
cleanup() { [ "$KEEP" = 1 ] || rm -rf "$CLONE"; }

# 作業ツリーのファイルを clone（origin/main の最新）へ重ねる。作業ツリーの版がどの版から変えたものかは分からないので、
# origin の履歴と手元の HEAD の版の中から、作業ツリーにいちばん近い版を元とみなし、作業ツリーの変更と origin の変更を
# 3方向で重ねる（元が origin の最新なら、そのまま写すのと同じ。ほかの人が origin で変えた所は残る）。ぶつかったら止める。
overlay() {
  local file="$1"
  if [ ! -e "$REPO/$file" ]; then
    git rm -q --ignore-unmatch -- "$file"
    return
  fi
  mkdir -p "$(dirname "$file")"
  if [ ! -e "$file" ] || cmp -s "$REPO/$file" "$file"; then
    cp "$REPO/$file" "$file"
    return
  fi
  # 手元の HEAD の版が origin の最新と同じなら、origin では変わっていないので作業ツリーの版をそのまま写す。
  # 過去の版から元を選ぶと、作業ツリーの書き換えが偶然昔の版に似ていたとき、古い版を元にしてぶつかったと誤る（2026-12-09）。
  if git -C "$REPO" show "HEAD:$file" 2>/dev/null | cmp -s - "$file"; then
    cp "$REPO/$file" "$file"
    return
  fi
  local candidate best found=0 bestDistance=999999999 distance
  candidate=$(mktemp)
  best=$(mktemp)
  for sha in $(git log --format=%H -n 40 HEAD -- "$file") HEAD-OF-REPO; do
    if [ "$sha" = HEAD-OF-REPO ]; then
      git -C "$REPO" show "HEAD:$file" > "$candidate" 2>/dev/null || continue
    else
      git show "$sha:$file" > "$candidate" 2>/dev/null || continue
    fi
    distance=$(diff "$candidate" "$REPO/$file" | grep -c '^[<>]')
    if [ "$distance" -lt "$bestDistance" ]; then
      bestDistance=$distance
      found=1
      cp "$candidate" "$best"
    fi
  done
  rm -f "$candidate"
  [ "$found" = 1 ] || { rm -f "$best"; fail "$file は手元にない新しいファイルなのに、origin に別の中身で入っている"; }
  local merged
  merged=$(mktemp)
  cp "$REPO/$file" "$merged"
  if ! git merge-file -q "$merged" "$best" "$file"; then
    rm -f "$best" "$merged"
    fail "$file は作業ツリーと origin の両方で同じ所が変わっていて重ならない。作業ツリーをそろえてから流す"
  fi
  cmp -s "$merged" "$REPO/$file" || echo "  $file は origin でも変わっていたので、3方向で重ねた"
  cp "$merged" "$file"
  rm -f "$best" "$merged"
}

prepare() {
  # やり直しのときは clone の中にいる。消す前に外へ出る（消したフォルダの中では clone を作れない。2026-12-10）。
  cd "$REPO" || fail "作業ツリーへ戻れない"
  rm -rf "$CLONE"
  git clone -q "$ORIGIN" "$CLONE" || fail "clone できない"
  cd "$CLONE" || fail "clone へ移れない"
  for file in "${FILES[@]}"; do overlay "$file"; done
  [ -n "$(git status --short)" ] || fail "写しても origin/main と同じ（変更がない）"
  echo "▶ $(git log --oneline -1) の上に ${#FILES[@]} ファイルを写した"
  npm ci --silent >> "$LOG" 2>&1 || fail "npm ci が通らない（$LOG）"
}

audit() {
  echo "▶ 全教材監査（記録 $LOG）"
  npm run audit:all-content >> "$LOG" 2>&1
  local code=$?
  echo "audit exit $code" >> "$LOG"
  grep -E "^テスト [0-9]+ ファイルのうち|⏱ 全教材監査の時間" "$LOG" | tail -2
  [ $code -eq 0 ] || fail "全教材監査が通らない（exit $code、$LOG の ✖ と ❌ を見る）"
}

commit() {
  local paths=("${FILES[@]}" docs/audits/content-audit-ledger.json)
  local others
  others=$(git status --short --untracked-files=all | awk '{print $2}' | grep -v -x -F -f <(printf '%s\n' "${paths[@]}") || true)
  [ -z "$others" ] || fail "監査が渡していないファイルを変えた：$others"
  git add -A -- "${paths[@]}" 2>/dev/null
  git commit -q -m "$MESSAGE

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- "${paths[@]}" || fail "commit の前の確認が通らない"
  echo "▶ commit $(git log --oneline -1)"
}

# push する。待つ間に origin が進んだら、進んだ分が依頼台帳と文書だけなら載せ直して push し直し、
# 中身が変わっていたら clone を作り直して全教材監査からやり直す（台帳が中身と合わなくなるので）。
for attempt in 1 2 3; do
  prepare
  audit
  commit
  for try in 1 2 3 4 5; do
    git fetch -q origin main
    changed=$(git diff --name-only HEAD...origin/main)
    if [ -n "$changed" ]; then
      if echo "$changed" | grep -q -v -E '^(requests/.*\.json|docs/.*\.md)$'; then
        echo "▶ 待つ間に origin の中身が変わった（$(echo "$changed" | head -3 | tr '\n' ' ')…）。監査からやり直す"
        continue 2
      fi
      git rebase -q origin/main || { git rebase --abort; continue 2; }
      node scripts/content-audit-ledger.mjs > /dev/null || continue 2
    fi
    if git push -q origin HEAD:main; then
      SHA=$(git rev-parse HEAD)
      echo "▶ push $(git log --oneline -1)"
      # 公開の処理（main への push で動く全ワークフロー）を待つ。15分で打ち切る。
      for wait in $(seq 1 90); do
        runs=$(gh run list --branch main --limit 10 --json headSha,status,conclusion,name --jq "[.[] | select(.headSha == \"$SHA\")]" 2>/dev/null || echo '[]')
        if [ "$runs" != "[]" ] && ! echo "$runs" | grep -q -E '"status":"(in_progress|queued|waiting|requested|pending)"'; then
          if echo "$runs" | grep -q -E '"conclusion":"(failure|cancelled|timed_out)"'; then cleanup; fail "公開の処理が失敗した：$runs"; fi
          cleanup
          echo "✅ 公開まで通った（$SHA）"
          exit 0
        fi
        sleep 10
      done
      cleanup
      fail "push したが、公開の処理が15分で終わらない（$SHA）"
    fi
    echo "▶ push が断られた（$try 回目）。載せ直す"
  done
done
fail "3回やり直しても push できない"
