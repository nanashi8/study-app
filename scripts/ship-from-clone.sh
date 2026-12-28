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
REPO=""
WORK_LOCK=""
STARTED=$(date +%s)
# 実行の結果を記録する（scripts/checks/tool-health.mjs。道具の不具合・main の壊れを全セッションに知らせる）。
record() {
  local kind="$1" reason="$2" extra="${3:-}"
  # 使い方の誤りは道具の働きではないので記録しない（テストが道具を呼んでも記録が増えない）。
  [ "$kind" != usage ] || return 0
  [ -n "$REPO" ] && [ -f "$REPO/scripts/checks/tool-health.mjs" ] || return 0
  node "$REPO/scripts/checks/tool-health.mjs" --record "$(node -e 'const [kind, reason, work, log, seconds, extra] = process.argv.slice(1); console.log(JSON.stringify({ kind, reason, work, log, seconds: Number(seconds), ...(extra ? JSON.parse(extra) : {}) }))' "$kind" "$reason" "${WORK:-}" "${LOG:-}" "$(( $(date +%s) - STARTED ))" "$extra")" 2>/dev/null || true
}
# 止める。2つ目の引数は終わり方の種類（tool-health.mjs の KINDS。道具の不具合は tool）。
fail() {
  local kind="${2:-change}"
  record "$kind" "$1" "${3:-}"
  case "$kind" in
    tool) echo "❌ $1（道具の不具合。自分の変更のせいではない）" ;;
    main-broken) echo "❌ $1（origin の main だけで落ちる。自分の変更のせいではない）" ;;
    environment) echo "❌ $1（Mac からログアウトしている間に落ちた。自分の変更のせいではない。ログインしてから流し直す）" ;;
    *) echo "❌ $1" ;;
  esac
  exit 1
}
[ -n "$MESSAGE" ] || fail "コミットの文（-m）がない" usage
[ ${#FILES[@]} -gt 0 ] || fail "写すファイルがない" usage
REPO=$(git rev-parse --show-toplevel) || fail "リポジトリの中で動かす" usage
WORK=${WORK:-"${TMPDIR:-/tmp}/study-app-ship-$$"}
ORIGIN=$(git -C "$REPO" remote get-url origin) || fail "origin がない" usage
mkdir -p "$WORK"
# 作業場所は絶対パスにする。相対パス（-w ../ship）のままだと、clone の中へ移ったあとで記録の場所を見失い、
# 「npm ci が通らない」と道具の不具合に数えていた（2026-12-18）。
WORK=$(cd "$WORK" && pwd) || fail "作業場所に入れない（$WORK）" usage
CLONE="$WORK/ship-clone"
LOG="$WORK/ship-audit.log"
# 同じ作業場所で2つ動くと、互いの clone を消す（2026-12-10、「clone できない」の1回）。2つ目は始めずに止める。
WORK_LOCK="$WORK/.ship.pid"
if [ -f "$WORK_LOCK" ] && kill -0 "$(cat "$WORK_LOCK" 2>/dev/null)" 2>/dev/null; then
  echo "❌ 同じ作業場所（$WORK）で公開の道具がもう動いている（pid $(cat "$WORK_LOCK")）。終わるのを待つか、別の -w を渡す"
  exit 1
fi
echo $$ > "$WORK_LOCK"
SLOTS="$REPO/scripts/checks/ship-slots.mjs"
trap '[ "$(cat "$WORK_LOCK" 2>/dev/null)" = "$$" ] && rm -f "$WORK_LOCK"; [ -f "$SLOTS" ] && node "$SLOTS" --leave $$ 2>/dev/null' EXIT
# 作業ツリーにも手元の HEAD にもない名前は打ちまちがい（zsh で変数に入れたファイルの並びが1つの名前で渡った、など）。
# 共有の作業ツリーは手元の HEAD が古いことがあるので、origin の main にある名前（ほかのセッションが公開したファイルを消すとき）も受け付ける
# （2026-12-13、requests/2026-12-13-writing-exam-layers.json で消した部品が渡せなかった）。
for file in "${FILES[@]}"; do
  [ -e "$REPO/$file" ] || git -C "$REPO" cat-file -e "HEAD:$file" 2>/dev/null || git -C "$REPO" cat-file -e "origin/main:$file" 2>/dev/null || fail "ファイルが見つからない：$file" usage
done
cleanup() { cd "$REPO" 2>/dev/null; [ "$KEEP" = 1 ] || rm -rf "$CLONE"; }
# 同時に公開するのは3つまで。4つ目からは並んだ順に待つ（scripts/checks/ship-slots.mjs。2026-12-10、5〜6セッションが同時に
# 公開して origin が進み続け、やり直しが続いた）。使い方の誤りで止まる実行は、ここまで来ないので並ばない。
node "$SLOTS" --enter $$ "$WORK" || fail "公開の順番に並べない" tool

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
  [ "$found" = 1 ] || { rm -f "$best"; fail "$file は手元にない新しいファイルなのに、origin に別の中身で入っている" conflict; }
  local merged
  merged=$(mktemp)
  cp "$REPO/$file" "$merged"
  if ! git merge-file -q "$merged" "$best" "$file"; then
    # 違いの行数がいちばん少ない版が元とは限らない。clone から push していると手元の HEAD は古いまま残り、書き直したファイルは
    # 古い HEAD の版のほうが行数で近く見えることがある（2026-12-10、自分が push した版の上に書いた変更が、古い HEAD を元にして
    # ぶつかったと止まった）。この道具が前に公開した版（tool-health.mjs の記録）が origin の履歴にあれば、それを元にして重ね直す。
    local shipped retried=0
    # 元にするのは、同じ作業場所（-w）から公開した版だけ。ほかのセッションが公開した版（origin の今の版）を元にすると、
    # そのセッションの変更を消して上書きする（2026-12-17）。
    for shipped in $(node "$REPO/scripts/checks/tool-health.mjs" --shipped "$file" --work "$WORK" 2>/dev/null); do
      for sha in $(git log --format=%H -n 40 HEAD -- "$file"); do
        [ "$(git rev-parse -q --verify "$sha:$file" 2>/dev/null)" = "$shipped" ] || continue
        git show "$sha:$file" > "$best"
        cp "$REPO/$file" "$merged"
        if git merge-file -q "$merged" "$best" "$file"; then retried=1; break 2; fi
      done
    done
    if [ "$retried" = 0 ]; then
      rm -f "$best" "$merged"
      fail "$file は作業ツリーと origin の両方で同じ所が変わっていて重ならない。作業ツリーをそろえてから流す" conflict
    fi
    echo "  $file は、前に公開した版を元にして重ねた"
  fi
  cmp -s "$merged" "$REPO/$file" || echo "  $file は origin でも変わっていたので、3方向で重ねた"
  cp "$merged" "$file"
  rm -f "$best" "$merged"
}

# 前の実行が残した clone（監査が落ちて止まったあとなど）が同じ origin のもので、依存パッケージも入っていれば、消さずに使う。
# 押し直し忘れなどで落ちて流し直すたびに、clone と npm ci（合わせて1〜2分）をやり直していた。
reusable() {
  [ -d "$CLONE/.git" ] && [ -d "$CLONE/node_modules" ] && [ "$(git -C "$CLONE" remote get-url origin 2>/dev/null)" = "$ORIGIN" ]
}

prepare() {
  # clone の外（作業ツリー）から作る（clone の中で clone を消すと作れない。2026-12-10）。
  cd "$REPO" || fail "作業ツリーへ戻れない" tool
  rm -rf "$CLONE"
  git clone -q "$ORIGIN" "$CLONE" || fail "clone できない" tool
  cd "$CLONE" || fail "clone へ移れない" tool
  overlay_all
  npm ci --silent >> "$LOG" 2>&1 || { rm -rf node_modules; fail "npm ci が通らない（$LOG）" tool; }
}

overlay_all() {
  for file in "${FILES[@]}"; do overlay "$file"; done
  [ -n "$(git status --short)" ] || fail "写しても origin/main と同じ（変更がない）" usage
  echo "▶ $(git log --oneline -1) の上に ${#FILES[@]} ファイルを写した"
}

# やり直し：clone を消して作り直さず、同じ clone を origin の最新にそろえて写し直す（npm ci は依存が変わったときだけ）。
# 前は clone を消して作り直していて、clone の中で消して止まる不具合（2026-12-10 に9回）と、毎回の clone・npm ci の時間があった。
refresh() {
  cd "$CLONE" 2>/dev/null || { prepare; return; }
  local lock_before
  # 入っている依存パッケージが、どの package-lock.json のものか（npm ci が node_modules に残す控えと比べる）。
  lock_before=$(git rev-parse -q --verify origin/main:package-lock.json 2>/dev/null)
  git rebase --abort 2>/dev/null
  git fetch -q origin main || fail "origin を取りこめない" tool
  git checkout -q -B main origin/main 2>/dev/null || git reset -q --hard origin/main || fail "clone を origin の最新にそろえられない" tool
  git reset -q --hard origin/main || fail "clone を origin の最新にそろえられない" tool
  git clean -q -fd || fail "clone の余分なファイルを消せない" tool
  overlay_all
  if [ "$(git rev-parse -q --verify HEAD:package-lock.json)" != "$lock_before" ] || [ ! -d node_modules ]; then
    npm ci --silent >> "$LOG" 2>&1 || { rm -rf node_modules; fail "npm ci が通らない（$LOG）" tool; }
  fi
}

audit() {
  echo "▶ 全教材監査（記録 $LOG）"
  local part="$WORK/ship-audit-this-run.log"
  npm run audit:all-content > "$part" 2>&1
  local code=$?
  echo "audit exit $code" >> "$part"
  cat "$part" >> "$LOG"
  grep -E "^テスト [0-9]+ ファイルのうち|⏱ 全教材監査の時間" "$part" | tail -2
  [ $code -eq 0 ] && return 0
  # 落ちたものが、写す前の origin/main だけでも落ちるか（main の壊れ）、固まったか（道具の不具合）を見分ける。
  echo "▶ 落ちたものを、写す前の origin/main で流し直して見分ける"
  local verdict
  verdict=$(node "$CLONE/scripts/checks/tool-health.mjs" --origin-check "$part" 2>>"$LOG" | tail -1)
  local kind
  kind=$(node -e 'try { console.log(JSON.parse(process.argv[1]).verdict) } catch { console.log("unknown") }' "$verdict")
  local extra
  extra=$(node -e 'try { const v = JSON.parse(process.argv[1]); console.log(JSON.stringify({ failed: v.failed, origin: process.argv[2] })) } catch { console.log("{}") }' "$verdict" "$(git rev-parse HEAD)")
  case "$kind" in
    main-broken) fail "全教材監査が通らない：origin/main（$(git log --oneline -1 | cut -c1-60)）でも同じものが落ちる（$LOG）" main-broken "$extra" ;;
    environment) fail "全教材監査が通らない：Mac の画面にログインしていないと動かないものが落ちた（$LOG）" environment "$extra" ;;
    tool) fail "全教材監査が通らない：監査の中で道具が固まった・止まった（$LOG）" tool "$extra" ;;
    *)
      # 台帳の押し直し忘れなら、押し直す道具と指示をここで出す（記録を読みに行かせない）。
      node "$CLONE/scripts/checks/tool-health.mjs" --stamp-guide "$part" 2>>"$LOG"
      fail "全教材監査が通らない（exit $code、$LOG の ✖ と ❌ を見る。直して流し直すと、残した clone を使う）" change "$extra" ;;
  esac
}

commit() {
  local paths=("${FILES[@]}" docs/audits/content-audit-ledger.json)
  local others
  others=$(git status --short --untracked-files=all | awk '{print $2}' | grep -v -x -F -f <(printf '%s\n' "${paths[@]}") || true)
  [ -z "$others" ] || fail "監査が渡していないファイルを変えた：$others" tool
  # 消したファイルは写すときに git rm 済みなので、add には今あるファイルと index にあるファイルだけを渡す（消した名前がまざると
  # add 全体が失敗し、新しいファイルが commit に入らなかった。2026-12-13、requests/2026-12-13-writing-exam-layers.json）。
  local addable=()
  for path in "${paths[@]}"; do
    { [ -e "$path" ] || git ls-files --error-unmatch -- "$path" >/dev/null 2>&1; } && addable+=("$path")
  done
  git add -A -- "${addable[@]}"
  if ! git commit -q -m "$MESSAGE

Co-Authored-By: ${SHIP_COAUTHOR:-Claude Fable 5.2 <noreply@anthropic.com>}" -- "${paths[@]}" > "$WORK/ship-commit.log" 2>&1; then
    cat "$WORK/ship-commit.log"
    # 確かめのコマンドが固まって止められたのは道具の不具合（順番待ちは数えない。deadline.mjs）。
    if grep -q "固まった" "$WORK/ship-commit.log"; then fail "commit の前の確認が固まった（$WORK/ship-commit.log）" tool; fi
    fail "commit の前の確認が通らない（$WORK/ship-commit.log）"
  fi
  cat "$WORK/ship-commit.log"
  echo "▶ commit $(git log --oneline -1)"
}

# origin の中身（依頼台帳と文書のほか）が、監査した版から進んだか。進んでいれば、監査からやり直しになる。
origin_moved() {
  git fetch -q origin main
  changed=$(git diff --name-only HEAD...origin/main)
  [ -n "$changed" ] && echo "$changed" | grep -q -v -E '^(requests/.*\.json|docs/.*\.md)$'
}

# push する。待つ間に origin が進んだら、進んだ分が依頼台帳と文書だけなら載せ直して push し直し、
# 中身が変わっていたら clone を作り直して全教材監査からやり直す（台帳が中身と合わなくなるので）。
ATTEMPTS=5
for attempt in $(seq 1 $ATTEMPTS); do
  if [ "$attempt" = 1 ]; then
    if reusable; then echo "▶ 前の実行が残した clone を使う（clone と npm ci をやり直さない）"; refresh; else prepare; fi
  else
    # やり直しになった実行は、先に push する番を持つ（ほかの実行は、この実行が push し終えるまで push を待つ）。
    node "$SLOTS" --priority $$
    # 自分より先に push する番を持つ公開が動いている間は、監査を始めずにその push を待つ。先の公開が push すれば origin の中身が
    # 変わり、その前に始めた監査はやり直しになる（2026-12-28、やり直しの監査を2回・約2時間流したあとで、先の番の公開の push で
    # 3回目になった。待つ間、重いテストの順番とメモリも使っていた）。先の公開が終わるか止まれば、すぐ始める。
    node "$SLOTS" --push-turn $$
    refresh
  fi
  # やり直しの監査は、重いテストの順番の列でも、公開を始めた時刻で並ぶ（あとから始まった公開の後ろに並び直さない。
  # scripts/test-cache/lock.mjs の LOCK_SINCE_ENV。2026-12-28、やり直しの監査が列の後ろで約50分待っていた）。
  [ "$attempt" = 1 ] || export STUDY_APP_TEST_LOCK_SINCE=$(( STARTED * 1000 ))
  audit
  commit
  # もうやり直しと決まっているなら、push の番を待たずにやり直す（2026-12-28、待っても push できないのに20分待っていた）。
  if origin_moved; then
    echo "▶ 監査の間に origin の中身が変わった（$(echo "$changed" | head -3 | tr '\n' ' ')…）。origin の最新に写し直して監査からやり直す"
    continue
  fi
  for try in 1 2 3 4 5; do
    # やり直しになったほかの実行が先に push する番を持っていれば、その push を待つ。
    node "$SLOTS" --push-turn $$
    git fetch -q origin main
    changed=$(git diff --name-only HEAD...origin/main)
    if [ -n "$changed" ]; then
      if echo "$changed" | grep -q -v -E '^(requests/.*\.json|docs/.*\.md)$'; then
        echo "▶ 待つ間に origin の中身が変わった（$(echo "$changed" | head -3 | tr '\n' ' ')…）。origin の最新に写し直して監査からやり直す"
        continue 2
      fi
      git rebase -q origin/main || { git rebase --abort; continue 2; }
      node scripts/content-audit-ledger.mjs > /dev/null || continue 2
    fi
    if git push -q origin HEAD:main; then
      SHA=$(git rev-parse HEAD)
      echo "▶ push $(git log --oneline -1)"
      # push が済んだら、公開の番を空ける（公開の処理を待つ間、次の実行を待たせない）。
      node "$SLOTS" --leave $$
      # 公開の処理（main への push で動く全ワークフロー）を待つ。15分で打ち切る。
      for wait in $(seq 1 90); do
        runs=$(gh run list --branch main --limit 10 --json headSha,status,conclusion,name --jq "[.[] | select(.headSha == \"$SHA\")]" 2>/dev/null || echo '[]')
        if [ "$runs" != "[]" ] && ! echo "$runs" | grep -q -E '"status":"(in_progress|queued|waiting|requested|pending)"'; then
          if echo "$runs" | grep -q -E '"conclusion":"(failure|cancelled|timed_out)"'; then cleanup; fail "公開の処理が失敗した：$runs" deploy; fi
          # 公開したファイルの中身（blob）も記録する。次にこの上で書いた変更を重ねるときの元に使う（overlay）。
          # clone を消す前に読む（消したあとに読んで、記録がいつも空だった。2026-12-10）。
          shipped=$(for file in "${FILES[@]}"; do blob=$(git rev-parse -q --verify "HEAD:$file" 2>/dev/null) && printf '%s\t%s\n' "$file" "$blob"; done | node -e 'let t = ""; process.stdin.on("data", (c) => { t += c }).on("end", () => console.log(JSON.stringify(Object.fromEntries(t.trim().split("\n").filter(Boolean).map((l) => l.split("\t"))))))')
          cleanup
          record success "公開まで通った" "{\"sha\":\"$SHA\",\"attempts\":$attempt,\"shipped\":$shipped}"
          # 公開が通ったら、手元の作業ツリーのうち公開版より古いだけのファイルを、公開版にそろえる（手元だけの変更には触らない。
          # scripts/sync-working-tree.mjs。2026-12-28、手元が公開版より275コミット古く、重ならずに止まる公開が27回あった）。
          if [ -f "$REPO/scripts/sync-working-tree.mjs" ] && [ -f "$REPO/scripts/test-cache/deadline.mjs" ]; then
            git -C "$REPO" fetch -q origin main 2>/dev/null
            node "$REPO/scripts/test-cache/deadline.mjs" --timeout-ms 300000 --label "手元の作業ツリーをそろえる" -- node "$REPO/scripts/sync-working-tree.mjs" --quiet 2>/dev/null || true
          fi
          echo "✅ 公開まで通った（$SHA）"
          exit 0
        fi
        sleep 10
      done
      cleanup
      fail "push したが、公開の処理が15分で終わらない（$SHA）" deploy
    fi
    echo "▶ push が断られた（$try 回目）。載せ直す"
  done
done
fail "${ATTEMPTS}回やり直しても push できない（ほかのセッションの push が続いた）" tool
