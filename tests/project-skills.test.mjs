// プロジェクトのスキル（.claude/skills）の確かめ（2026-12-09、requests/2026-12-09-test-method-skills.json）。
// スキルに書いたファイル・道具が消えたり名前が変わったりすると、スキルが古い手順を教えるので、ここで止める。
// 見直しの手順は .claude/skills/review-skills/SKILL.md。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const ROOT = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8')
const SKILLS_DIR = '.claude/skills'
const skills = readdirSync(new URL(SKILLS_DIR, ROOT), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()

test('定型の作業のスキルと、スキルを見直すスキルがある', () => {
  // 2026-12-09、社会・理科の選択肢の品質（requests/2026-12-09-subject-choice-kind-audit.json）。
  for (const name of ['request-ledger', 'ship-change', 'watch-audit', 'screen-test', 'review-skills', 'adapt-skills', 'fixed-counters', 'subject-quiz-quality']) assert.ok(skills.includes(name), name)
})

test('どのスキルも、先頭にフォルダと同じ name と、いつ使うかの description があり、本文は日本語', () => {
  for (const name of skills) {
    const text = read(`${SKILLS_DIR}/${name}/SKILL.md`)
    const head = text.match(/^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n/)
    assert.ok(head, `${name}: 先頭の name・description`)
    assert.equal(head[1], name)
    assert.ok(/[ぁ-ん]/.test(head[2]) && head[2].length >= 40, `${name}: description が短いか日本語でない`)
    assert.ok(/[ぁ-ん]/.test(text.slice(head[0].length)), `${name}: 本文が日本語でない`)
  }
})

test('スキルに書いたリポジトリのファイル・道具・npm のコマンドが、どれも今もある', () => {
  const scripts = JSON.parse(read('package.json')).scripts
  const missing = []
  for (const name of skills) {
    const text = read(`${SKILLS_DIR}/${name}/SKILL.md`)
    for (const [path] of text.matchAll(/(?:scripts|tests|docs|src|requests)\/[\w./-]+\.(?:mjs|js|jsx|sh|json|md)\b/g)) {
      if (/<|YYYY/.test(path)) continue
      if (!existsSync(new URL(path, ROOT))) missing.push(`${name}: ${path}`)
    }
    for (const [, script] of text.matchAll(/npm run ([\w:-]+)/g)) if (!scripts[script]) missing.push(`${name}: npm run ${script}`)
    for (const [, skill] of text.matchAll(/スキル ([a-z-]+)/g)) if (!skills.includes(skill)) missing.push(`${name}: スキル ${skill}`)
  }
  assert.deepEqual(missing, [])
})

test('公開まで通す道具は、書き方が正しく、コミットの文やファイルがないときは何もせずに止まる', () => {
  assert.equal(spawnSync('bash', ['-n', 'scripts/ship-from-clone.sh'], { cwd: ROOT }).status, 0)
  const noMessage = spawnSync('bash', ['scripts/ship-from-clone.sh', 'README.md'], { cwd: ROOT, encoding: 'utf8' })
  assert.equal(noMessage.status, 1)
  assert.match(noMessage.stdout, /❌ コミットの文（-m）がない/)
  const noFiles = spawnSync('bash', ['scripts/ship-from-clone.sh', '-m', 'x'], { cwd: ROOT, encoding: 'utf8' })
  assert.equal(noFiles.status, 1)
  assert.match(noFiles.stdout, /❌ 写すファイルがない/)
  // 作業ツリーにも HEAD にもない名前（zsh で変数のファイルの並びが1つの名前で渡った、など）は、何もせずに止まる。
  const typo = spawnSync('bash', ['scripts/ship-from-clone.sh', '-m', 'x', 'README.md tests/no-such.test.mjs'], { cwd: ROOT, encoding: 'utf8' })
  assert.equal(typo.status, 1)
  assert.match(typo.stdout, /❌ ファイルが見つからない：README\.md tests\/no-such\.test\.mjs/)
  // 手でやると起きた失敗を道具が防ぐ：npm ci のあとに監査、監査が通らなければ push しない、origin が進んだらやり直す。
  const source = read('scripts/ship-from-clone.sh')
  // 作業場所（-w）は相対パスでも、clone の中へ移る前に絶対パスにする（2026-12-18、相対パスで記録を見失い道具の不具合に数えた）。
  assert.match(source, /WORK=\$\(cd "\$WORK" && pwd\)/)
  assert.ok(source.indexOf('WORK=$(cd "$WORK" && pwd)') < source.indexOf('LOG="$WORK/ship-audit.log"'), '記録の場所は絶対パスにしてから決める')
  // 監査が通らなければ、main だけで落ちるか（main の壊れ）・固まったか（道具の不具合）を見分けて止める（2026-12-10）。
  assert.match(source, /npm ci --silent[\s\S]*npm run audit:all-content[\s\S]*\[ \$code -eq 0 \] && return 0[\s\S]*fail "全教材監査が通らない/)
  assert.match(source, /git diff --name-only HEAD\.\.\.origin\/main/)
  assert.doesNotMatch(source, /--no-verify|core\.hooksPath/)
})

test('CLAUDE.md から、スキルの置き場と見直しのスキルへたどれる', () => {
  const rules = read('CLAUDE.md')
  assert.match(rules, /\.claude\/skills/)
  assert.match(rules, /review-skills/)
})

// 2026-12-08、1日20時間 CPU を食い続けた macOS の WebKit のプロセスがテストを遅くした（翌日には終わっていた）。
test('CPU を食い続けるプロセス（macOS の WebKit など）の調べ方と止め方が、見張りのスキルに書いてある', () => {
  const text = read(`${SKILLS_DIR}/watch-audit/SKILL.md`)
  assert.match(text, /com\.apple\.WebKit\.WebContent/)
  assert.match(text, /ps -eo pid,etime,%cpu,rss,command \| sort -k3 -rn/)
  assert.match(text, /利用者に知らせて止めてよいか聞く/)
  assert.match(text, /kill <pid>/)
})

// 2026-12-09、clone から push し続けて作業ツリーの main が古いまま残った（手元だけのコミット4つ・差95ファイル）。
test('作業ツリーの main が origin からずれたときの調べ方とそろえ方が、公開まで通すスキルに書いてある', () => {
  const text = read(`${SKILLS_DIR}/ship-change/SKILL.md`)
  for (const step of ['git cherry -v origin/main HEAD', '作業ツリー・手元の HEAD・origin の3つを比べて分ける', 'git update-ref refs/backup/<日付>/local-main HEAD', 'git reset -q origin/main', '調べたあとに中身が変わっていないファイルだけ', 'git stash']) {
    assert.ok(text.includes(step), step)
  }
})
