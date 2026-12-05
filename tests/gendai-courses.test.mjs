import test from 'node:test'
import assert from 'node:assert/strict'

import {
  GENDAI_COURSES,
  GENDAI_PASSAGES,
  GENDAI_RULES,
  GENDAI_TRACKS,
  gendaiCharCount,
  gendaiPassagesForTrack,
  gendaiTotalCharCount,
} from '../src/data/gendai/index.js'
import { contentProblems, kanjiNumber, ruleProblems } from '../scripts/checks/gendai-reading.mjs'

// 現代文アプリを、高校入試用（茨城県立入試）と大学入試用（共通テスト・難関私立大学）の2コースに分ける
// （requests/2026-12-05-gendai-exam-courses.json）。

test('2コース（高校入試・大学入試）に分かれ、全本文がどちらか1つのコースの入試の型に入る', () => {
  assert.deepEqual(GENDAI_COURSES.map((course) => [course.id, course.label, course.target]), [
    ['high', '高校入試', '茨城県立入試'],
    ['univ', '大学入試', '共通テスト・難関私立大学'],
  ])
  assert.deepEqual(GENDAI_COURSES.map((course) => course.tracks), [['ibaraki', 'basic'], ['common', 'private']])
  for (const passage of GENDAI_PASSAGES) {
    const track = GENDAI_TRACKS[passage.track]
    assert.ok(track, `${passage.id}：入試の型`)
    assert.equal(track.course, passage.course, `${passage.id}：入試の型とコース`)
  }
  // 初めからある10本は高校入試の基礎に入る（記録の id は変えない）。
  assert.equal(gendaiPassagesForTrack('basic').length, 10)
  assert.deepEqual(GENDAI_PASSAGES.map((passage) => passage.track).filter((track, index, all) => all.indexOf(track) === index), ['ibaraki', 'basic', 'common', 'private'])
})

test('全ルールにコースがあり、どのルールも使うコースの本文の問題で学べる。入試の形に合わせたルールを足した', () => {
  assert.equal(GENDAI_RULES.length, 35)
  for (const rule of GENDAI_RULES) assert.ok(rule.courses.length >= 1, rule.id)
  const examFormat = GENDAI_RULES.filter((rule) => rule.origin === 'exam-format').map((rule) => rule.id).sort()
  assert.deepEqual(examFormat, ['charts-and-text', 'content-match', 'extract-exact', 'long-essay-blocks', 'multiple-texts', 'notes-discussion', 'practical-purpose'])
  assert.deepEqual(ruleProblems(), [])
  // 各問題のルールがその本文のコースに入っていること、ルールごとにコースの問題があることは contentProblems が確かめる。
  assert.deepEqual(contentProblems(), [])
})

test('茨城県立入試型：小説2・論説文2の4本。1本1,500字以上、6問以上、選択肢4つ、抜き出しをふくむ。論説文はノートか話し合いつき', () => {
  const passages = gendaiPassagesForTrack('ibaraki')
  assert.equal(passages.length, 4)
  assert.deepEqual(passages.map((passage) => passage.kind).sort(), ['criticism', 'criticism', 'novel', 'novel'])
  for (const passage of passages) {
    assert.ok(gendaiCharCount(passage) >= 1500, `${passage.id}：${gendaiCharCount(passage)}字`)
    assert.ok(passage.lessons.length >= 6, passage.id)
    for (const lesson of passage.lessons) if (lesson.type !== 'extract') assert.equal(lesson.choices.length, 4, `${passage.id}#${lesson.id}`)
    assert.ok(passage.lessons.some((lesson) => lesson.type === 'extract'), `${passage.id}：抜き出し`)
    if (passage.kind === 'criticism') assert.ok(passage.materials.some((material) => ['note', 'discussion'].includes(material.kind)), `${passage.id}：ノートか話し合い`)
  }
})

test('共通テスト型：論理的な文章2（複数の文章）・文学的な文章2・実用的な文章2（図表）の6本。2,500字以上、5問以上、すべて選択肢5つ', () => {
  const passages = gendaiPassagesForTrack('common')
  assert.equal(passages.length, 6)
  const kinds = passages.map((passage) => passage.kind)
  assert.equal(kinds.filter((kind) => kind === 'criticism').length, 2)
  assert.equal(kinds.filter((kind) => kind === 'novel' || kind === 'essay').length, 2)
  assert.equal(kinds.filter((kind) => kind === 'practical').length, 2)
  for (const passage of passages) {
    const chars = passage.kind === 'practical' ? gendaiTotalCharCount(passage) : gendaiCharCount(passage)
    assert.ok(chars >= 2500, `${passage.id}：${chars}字`)
    assert.ok(passage.lessons.length >= 5, passage.id)
    for (const lesson of passage.lessons) {
      assert.notEqual(lesson.type, 'extract', `${passage.id}#${lesson.id}：共通テスト型は選ぶ問題だけ`)
      assert.equal(lesson.choices.length, 5, `${passage.id}#${lesson.id}`)
    }
    if (passage.kind === 'criticism') {
      const sections = passage.sentences.filter((sentence) => sentence.section).map((sentence) => sentence.section)
      assert.deepEqual(sections, ['文章Ⅰ', '文章Ⅱ'], `${passage.id}：二つの文章`)
    }
    if (passage.kind === 'practical') assert.ok(passage.materials.some((material) => material.kind === 'table'), `${passage.id}：図表`)
  }
})

test('難関私大型：評論3本。3,500字以上、6問以上、選択肢5つ、抜き出しと内容合致をふくむ', () => {
  const passages = gendaiPassagesForTrack('private')
  assert.equal(passages.length, 3)
  for (const passage of passages) {
    assert.equal(passage.kind, 'criticism', passage.id)
    assert.ok(gendaiCharCount(passage) >= 3500, `${passage.id}：${gendaiCharCount(passage)}字`)
    assert.ok(passage.lessons.length >= 6, passage.id)
    for (const lesson of passage.lessons) if (lesson.type !== 'extract') assert.equal(lesson.choices.length, 5, `${passage.id}#${lesson.id}`)
    assert.ok(passage.lessons.some((lesson) => lesson.type === 'extract'), `${passage.id}：抜き出し`)
    assert.ok(passage.lessons.some((lesson) => lesson.rule === 'content-match'), `${passage.id}：内容合致`)
  }
})

test('抜き出しの答えは本文にそのままあり、設問と解説の字数が答えの字数と同じ', () => {
  assert.equal(kanjiNumber(17), '十七')
  assert.equal(kanjiNumber(24), '二十四')
  assert.equal(kanjiNumber(6), '六')
  const extracts = GENDAI_PASSAGES.flatMap((passage) => passage.lessons.filter((lesson) => lesson.type === 'extract').map((lesson) => [passage, lesson]))
  assert.ok(extracts.length >= 7, `抜き出し ${extracts.length}問`)
  for (const [passage, lesson] of extracts) {
    assert.ok(passage.sentences.map((sentence) => sentence.text).join('').includes(lesson.answerText), `${passage.id}#${lesson.id}`)
    assert.equal(lesson.answerText.length, lesson.length, `${passage.id}#${lesson.id}`)
    assert.ok(lesson.question.includes(`${kanjiNumber(lesson.length)}字`), `${passage.id}#${lesson.id}：設問の字数`)
  }
})
