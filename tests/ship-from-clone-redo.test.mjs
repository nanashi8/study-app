// 公開の道具（scripts/ship-from-clone.sh）は、待つ間に origin が進むと clone を作り直して監査からやり直す。
// 2026-12-10、やり直しのとき clone の中にいたまま clone を消して git clone を呼び、「Unable to read current working
// directory」で「clone できない」と2回止まった（requests/2026-12-10-audit-lock-queue.json）。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const source = readFileSync('scripts/ship-from-clone.sh', 'utf8')

test('clone を作る道（prepare）は、消す clone の外（作業ツリー）へ出てから消して作り直す', () => {
  const body = source.match(/^prepare\(\) \{\n([\s\S]*?)\n\}/m)?.[1]
  assert.ok(body, 'prepare が見つからない')
  const back = body.indexOf('cd "$REPO"')
  const remove = body.indexOf('rm -rf "$CLONE"')
  const clone = body.indexOf('git clone')
  assert.ok(back >= 0 && back < remove && remove < clone, body)
})

test('clone を作るのは prepare だけ。やり直しは clone を消さずに origin の最新へそろえる（refresh。clone がなければ prepare）', () => {
  assert.equal(source.match(/git clone/g)?.length, 1)
  assert.match(source, /for attempt in 1 2 3; do\n  if \[ "\$attempt" = 1 \]; then prepare; else refresh; fi\n/)
  const refresh = source.match(/^refresh\(\) \{\n([\s\S]*?)\n\}/m)?.[1] ?? ''
  assert.match(refresh, /cd "\$CLONE" 2>\/dev\/null \|\| \{ prepare; return; \}/)
  assert.doesNotMatch(refresh, /rm -rf/)
  assert.match(refresh, /git reset -q --hard origin\/main/)
})
