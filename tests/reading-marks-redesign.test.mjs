import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// 目印の作り直し（requests/2026-12-19-reading-marks-redesign.json）。受験生が鉛筆で問題文・選択肢に書き込む形。
const redesign = JSON.parse(readFileSync(new URL('../docs/audits/reading-marks-redesign.json', import.meta.url), 'utf8'))
const system = JSON.parse(readFileSync(new URL('../docs/audits/common-reading-rules.json', import.meta.url), 'utf8'))
const page = readFileSync(new URL('../docs/reading-marks-proposal.html', import.meta.url), 'utf8')
const ids = redesign.kinds.map((kind) => kind.id)

test('共通ルールの手順69個を全部読み、書き込む手順には印を決めた', () => {
  const all = system.rules.flatMap((rule) => rule.steps.map((text, index) => ({ step: `${rule.id}#${index}`, text })))
  assert.equal(all.length, 69)
  assert.deepEqual(redesign.steps.map((step) => step.step), all.map((step) => step.step))
  assert.deepEqual(redesign.steps.map((step) => step.text), all.map((step) => step.text), '手順の文が体系とずれている')
  for (const step of redesign.steps) for (const mark of step.marks) assert.ok(ids.includes(mark), `${step.step} の ${mark}`)
  // 「線を引く・囲む・印を付ける」と書いた手順は、どれも印を持つ（書き込む手順の取りこぼしを止める）
  for (const step of redesign.steps.filter((item) => /線を引|囲む|印を付ける|括弧を付ける|矢印を引く|を結ぶ$|区切る|型の名前を書く/.test(item.text))) {
    assert.ok(step.marks.length, `${step.step}「${step.text}」に印がない`)
  }
  assert.equal(redesign.steps.filter((step) => step.marks.length).length, 29)
})

test('印は20種類で、どれも手順で使われ、今のアプリ・前回の案との対応と書く手間を持つ', () => {
  assert.equal(ids.length, 20)
  for (const kind of redesign.kinds) {
    assert.ok(kind.usedBySteps.length, `${kind.id} はどの手順にも使われない`)
    assert.ok(kind.shape && kind.now && kind.old, kind.id)
    assert.match(kind.strokes, /^(1|2|各1〜2|各2)画$/, `${kind.id} は2画まで`)
  }
  assert.deepEqual(redesign.gaps.previousProposal.sort(), ['doubt', 'gap', 'slash', 'wrong'])
  assert.equal(redesign.gaps.currentApp.length, 10)
  assert.deepEqual(system.marks.kinds.map((kind) => kind.id), ids, '体系の目印と同じ20種類')
  for (const rule of system.rules) for (const mark of rule.marks) assert.ok(ids.includes(mark), `${rule.id} の ${mark}`)
})

test('試作のページは、20種類すべてを新しい案で描き、今のアプリ・前回の案と同じ段落で並べる', () => {
  for (const id of ids) {
    assert.ok(page.includes(`  ${id}: (`), `${id} の図形がない`)
    assert.ok(page.includes(`['${id}', '`), `${id} の見本がない`)
  }
  for (const scheme of ['NOW', 'OLD', 'NEW']) assert.ok(page.includes(`'en', ${scheme},`) && page.includes(`'ja', ${scheme},`), `${scheme} の比べる段`)
  // 見分けにくい線は使わない：新しい案の図形に点線（stroke-dasharray）がない
  const newPart = page.slice(page.indexOf('const NEW = {'), page.indexOf('const NOW = {'))
  assert.ok(newPart.length > 1000)
  assert.doesNotMatch(newPart, /dasharray/)
})
