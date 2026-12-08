// 現代文の問題ごとの図解の台帳（src/data/gendai/diagrams.js）を確かめる。
// 依頼台帳 requests/2026-12-08-gendai-instant-answers-diagrams.json の diagram-decided-all。
//   全103問に、図解か、図解を付けない理由があること。ほかの問題の鍵がないこと。
//   図解の語句は本文・資料・題名にそのままある表現だけであること。
//   どの図解にも、筆者の主張（気持ち・結論）にあたる目立たせる所があること。
//   見出しにかぎかっこの引用を書かないこと。
import test from 'node:test'
import assert from 'node:assert/strict'
import { GENDAI_PASSAGES, gendaiQuestionId, materialTexts } from '../src/data/gendai/index.js'
import { GENDAI_DIAGRAMS } from '../src/data/gendai/diagrams.js'

const LAYOUTS = new Set(['flow', 'contrast', 'pairs'])
const QUOTE = /[「」『』]/u

const sourceOf = (passage) => [
  passage.title,
  passage.sentences.map((sentence) => sentence.text).join(''),
  ...(passage.materials ?? []).flatMap((material) => materialTexts(material)),
  ...(passage.materials ?? []).flatMap((material) => (material.lines ?? []).flatMap((line) => (Array.isArray(line) ? line : [line]))),
].join('\n')

// 図解の語句・見出しを、どこに書かれたかと合わせて並べる。
function partsOf(diagram) {
  const texts = []
  const labels = [['title', diagram.title], ['point', diagram.point]]
  const addTexts = (where, list) => {
    assert.ok(Array.isArray(list) && list.length > 0, `${where}: 語句がない`)
    for (const text of list) texts.push([where, text])
  }
  if (diagram.layout === 'flow') {
    diagram.boxes.forEach((box, index) => {
      labels.push([`箱${index + 1}の見出し`, box.label], [`箱${index + 1}の矢印`, box.link])
      addTexts(`箱${index + 1}`, box.texts)
    })
  } else if (diagram.layout === 'contrast') {
    assert.equal(diagram.sides.length, 2, '比べるのは二つ')
    labels.push(['二つの間', diagram.link])
    diagram.sides.forEach((side, index) => {
      labels.push([`側${index + 1}の見出し`, side.label])
      addTexts(`側${index + 1}`, side.texts)
    })
  } else {
    diagram.rows.forEach(([label, value], index) => {
      labels.push([`行${index + 1}の見出し`, label])
      addTexts(`行${index + 1}`, Array.isArray(value) ? value : [value])
    })
  }
  if (diagram.claim) {
    labels.push(['主張の見出し', diagram.claim.label])
    addTexts('主張', diagram.claim.texts)
  }
  return { texts, labels: labels.filter(([, value]) => value != null) }
}

const emphasized = (diagram) => Boolean(
  diagram.claim
  || diagram.boxes?.some((box) => box.claim)
  || diagram.sides?.some((side) => side.focus || side.claim)
  || diagram.rows?.some((row) => row[2] === true),
)

test('全103問に、図解か、図解を付けない理由がある', () => {
  const ids = GENDAI_PASSAGES.flatMap((passage) => passage.lessons.map((lesson) => gendaiQuestionId(passage, lesson)))
  assert.equal(ids.length, 103)
  assert.deepEqual(Object.keys(GENDAI_DIAGRAMS).sort(), [...ids].sort())
  for (const id of ids) {
    const entry = GENDAI_DIAGRAMS[id]
    if (entry.skip) {
      assert.ok(entry.skip.length >= 20 && entry.skip.endsWith('ため。'), `${id}: 図解を付けない理由`)
      assert.ok(!entry.layout, `${id}: 理由と図解の両方がある`)
    } else {
      assert.ok(LAYOUTS.has(entry.layout), `${id}: 図解の形 ${entry.layout}`)
      assert.ok(entry.title, `${id}: 図解の見出し`)
    }
  }
})

test('筆者が言葉の意味を決めた文の箱は、見出しが筆者の考えで、要点として目立たせる', () => {
  const boxes = (id) => {
    const diagram = GENDAI_DIAGRAMS[id]
    return [...(diagram.boxes ?? []), ...(diagram.sides ?? [])]
  }
  for (const [id, text] of [
    ['gd_ct_mitate#q1', '見る人が石を島として受け取ったとき、はじめてそこに島が現れる'],
    ['gd_pv_monogatari#q3', '語り直しとは、すでに語った過去の出来事を、今の自分の地点から選び直し、つなぎ直すことである'],
    ['gd_ib_hougen#q1', 'ことばの居場所とは、その言葉がいちばん生き生きと働く、人と人との間柄のことである'],
  ]) {
    const box = boxes(id).find((item) => item.texts.includes(text))
    assert.ok(box, `${id}: 意味を決めた文の箱`)
    assert.match(box.label, /^筆者の考え/u, `${id}: 見出し`)
    assert.equal(box.claim, true, `${id}: 要点の印`)
  }
})

test('図解の語句は本文・資料・題名にそのままあり、見出しにかぎかっこの引用がなく、主張などを目立たせる所がある', () => {
  const problems = []
  let diagrams = 0
  for (const passage of GENDAI_PASSAGES) {
    const source = sourceOf(passage)
    for (const lesson of passage.lessons) {
      const id = gendaiQuestionId(passage, lesson)
      const diagram = GENDAI_DIAGRAMS[id]
      if (diagram.skip) continue
      diagrams += 1
      const { texts, labels } = partsOf(diagram)
      for (const [where, text] of texts) {
        if (!source.includes(text)) problems.push(`${id} ${where}: 本文にない「${text}」`)
      }
      for (const [where, label] of labels) {
        if (QUOTE.test(label)) problems.push(`${id} ${where}: 見出しにかぎかっこ「${label}」`)
      }
      if (!emphasized(diagram)) problems.push(`${id}: 主張などを目立たせる所がない`)
      // 筆者が言葉の意味を決めた文は「筆者の考え」と呼び、硬い「定め」は使わない（requests/2026-12-08-gendai-diagram-author-view.json）。
      for (const [where, label] of labels) {
        if (/定め/u.test(label)) problems.push(`${id} ${where}: 定め の言い方「${label}」`)
      }
    }
  }
  assert.deepEqual(problems, [])
  assert.ok(diagrams >= 80, `図解のある問題 ${diagrams}`)
})
