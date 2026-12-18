// 公開の道具（scripts/ship-from-clone.sh）に相対の作業場所（-w ../ship）を渡すと、clone の中へ移ったあとに
// 別の場所を指し、「npm ci が通らない」と道具の不具合で止まった（2026-12-18、requests/2026-12-18-subject-figure-clarity.json）。
// 作業場所は始めに絶対の場所へ直す（同じ日にほかのセッションも同じ直しを入れた）。その行を実際に流して確かめる。
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'

const source = readFileSync('scripts/ship-from-clone.sh', 'utf8')

test('作業場所（WORK）は、決めた直後に絶対の場所へ直す', () => {
  const start = source.indexOf('WORK=${WORK:-')
  const end = source.indexOf('CLONE="$WORK/ship-clone"')
  assert.ok(start >= 0 && end > start, '作業場所を決める行が見つからない')
  const block = source.slice(start, end).split('\n').filter((line) => /^(WORK=|mkdir -p "\$WORK")/.test(line)).join('\n')
  assert.match(block, /WORK=\$\(cd "\$WORK" && pwd( -P)?\)/)
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'ship-work-')))
  try {
    mkdirSync(path.join(root, 'repo'))
    const script = `fail() { echo "FAIL $1"; exit 1; }\nWORK=../ship\n${block}\necho "$WORK"`
    const out = execFileSync('bash', ['-c', script], { cwd: path.join(root, 'repo'), encoding: 'utf8' }).trim()
    assert.equal(out, path.join(root, 'ship'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
