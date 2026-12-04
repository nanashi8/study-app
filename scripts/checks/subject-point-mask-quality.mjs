#!/usr/bin/env node
// 中学の社会・理科の要点の黒塗りの品質（依頼台帳 requests/2026-12-03-subject-point-mask-quality.json）。
// 2026-12-03 利用者「黒塗りが多すぎて、範囲が広すぎて、黒塗り部分を答えられない問題があるのではないか」。
// 黒塗りは、見える部分を手がかりに答えを思い出すためのもの。次の決まりを全102単元と高校の社会の全139単元の要点の全文で確かめる。
//   1. 短い語句だけを隠す：1か所の黒塗りは20字以下（文をまるごと隠さない）
//   2. 手がかりが残る：文（。で区切る）の黒塗りの字数は、その文の見える内容の字数以下。黒塗りのある文には見える語が4字以上
//   3. 黒塗りどうしを記号（→・、など）だけでつながない（間に見える語をはさむ）
//   4. 書き足した文が、要点のページにない問題の図・表・地図の記号（地図のA・表のXなど）を手がかりにしない
//   5. 黒塗りにした語句が、同じ要点の見える所（本文・書き足した文）に出て答えが見えてしまうことがない
//      （見出しは赤シートの教科書と同じく見せる。show に挙げた語句は、本文の並びを選ぶ手がかりとして見せる）
//   6. 全文を黒塗りの見え方で1文ずつ読んで判断した記録（文の指紋）が、今の文と一致する
//
//   node scripts/checks/subject-point-mask-quality.mjs                 … 全件を確かめ、決まりごとの数と例を出す
//   node scripts/checks/subject-point-mask-quality.mjs --unit civ-15   … 単元の要点を黒塗りの見え方（■）で並べ、決まりに合わない所に印
//   node scripts/checks/subject-point-mask-quality.mjs --stamp civ-15  … 読んで判断した単元の文の指紋を押す
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { maskSegments, pointHeadingMarks } from '../../src/lib/subjectPointMask.js'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { highCoverageUnits, juniorUnits } from './subject-point-coverage.mjs'
import { stop } from '../stop.mjs'

const ROOT = new URL('../../', import.meta.url)
// 高校の社会（2026-12-03 利用者「高校の社会も同じように黒塗りの品質を監査しなさい。」requests/2026-12-03-high-social-mask-quality.json）。
export const HIGH_SOCIAL_BOOKS = Object.freeze(['geoSogo', 'hisSogo', 'geoTankyu', 'jhsTankyu'])
export const highSocialUnits = () => ALL_SUBJECT_UNITS.filter((unit) => HIGH_SOCIAL_BOOKS.includes(unit.book))
/** 黒塗りの品質を確かめる単元：中学の社会・理科102、高校の社会139、高校の物理・化学（高校の社会は網羅の検査にも入る）。 */
// 高校の社会4冊は網羅の検査（highCoverageUnits）にも入るので、同じ単元を2回数えない。
export const maskUnits = () => [...new Map([...juniorUnits(), ...highSocialUnits(), ...highCoverageUnits()].map((unit) => [unit.id, unit])).values()]
export const MASK_REVIEW_PATH = new URL('docs/audits/subject-point-mask-review.json', ROOT)
export const MAX_MASK_LENGTH = 20
export const MIN_VISIBLE_CUE = 4

const length = (text) => [...text].length
// 手がかりにならない字（記号・空白・かっこ）。数字や単位は手がかりになるので残す。
const contentOf = (text) => String(text).replace(/[\s、。，．・：:；;（）()「」『』【】→⇒←〜～\-－—―…／/＋+＝=]/g, '')
const contentLength = (text) => length(contentOf(text))

/** 要点の文：{ at, text, marks, heading, point }。 */
export function maskLines(unit) {
  return unit.points.flatMap((point, index) => [
    { at: `${index + 1}.b`, text: point.body, marks: point.marks, show: point.show, point: index },
    ...point.add.map((line, at) => ({ at: `${index + 1}.${at + 1}`, text: line, marks: [], show: point.show, point: index })),
  ])
}

const termsOf = (unit) => unit.terms.map((term) => term.term)
export const lineSegments = (unit, line) => maskSegments(line.text, { terms: termsOf(unit), marks: line.marks, show: line.show })

// 文を「。」で区切った、区切りごとの黒塗りと見える部分。
function sentencesOf(segments) {
  const sentences = [[]]
  for (const segment of segments) {
    if (segment.hidden) { sentences.at(-1).push(segment); continue }
    const parts = segment.text.split('。')
    parts.forEach((part, index) => {
      if (part) sentences.at(-1).push({ text: part, hidden: false })
      if (index < parts.length - 1) sentences.push([])
    })
  }
  return sentences.filter((sentence) => sentence.some((segment) => segment.hidden))
}

// 書き足した文で、問題の図の記号を手がかりにしている所（「地図のA」「表のX」「Aは」「X〜Z」など）。
const FIGURE_SYMBOL = /(?:図|表|地図|グラフ|年表|資料|写真|史料|雨温図|地形図|断面|模式図)(?:中)?の[A-ZＡ-Ｚア-オ](?![A-Za-z])|(?<![A-Za-z0-9])[A-Z](?![A-Za-z0-9])(?:は|が|を|に|の(?:国|県|地域|都市|島|州|時期|位置|部分|期間|品目|産業|経路|地点|資料))|(?<![A-Za-z])[A-Z]〜[A-Z](?![A-Za-z])|(?<![A-Za-z])[A-Z]・[A-Z](?![A-Za-z])|(?:Ａ|Ｂ|Ｃ|Ｄ|Ｘ|Ｙ|Ｚ)(?:は|が|の)/u

export const lineFingerprint = (unit, line) => createHash('sha256')
  .update(JSON.stringify([line.text, line.marks, lineSegments(unit, line).filter((segment) => segment.hidden).map((segment) => segment.text)]))
  .digest('hex')

export const readMaskReview = () => (existsSync(MASK_REVIEW_PATH) ? JSON.parse(readFileSync(MASK_REVIEW_PATH, 'utf8')) : { lines: {} })

// 黒塗りの語句が見える所に出て答えが見えるか。見せる語句（show）が「A・B・C」の並びの1つとして見えるだけなら、
// 並びは選ぶ手がかりで答えを明かさないので数えない（並びの外で見えれば数える）。
// 数で始まる語句（1時・2時間など）は、もっと長い数（11時）や別の語（1時間）の一部に出ても答えを明かさないので数えない。
function givesAway(phrase, visible, show) {
  const numeric = /^[0-9０-９]/.test(phrase)
  for (let at = visible.indexOf(phrase); at >= 0; at = visible.indexOf(phrase, at + 1)) {
    const before = visible[at - 1] ?? ''
    const after = visible[at + phrase.length] ?? ''
    if (numeric && (/[0-9０-９.．]/.test(before) || /[0-9０-９一-龠々]/.test(after))) continue
    if (show.includes(phrase) && (before === '・' || after === '・')) continue
    return true
  }
  return false
}

/** 決まりごとの食いちがい：{ rule, where, text }。 */
export function maskQualityProblems(review = readMaskReview(), units = maskUnits()) {
  const problems = []
  for (const unit of units) {
    const lines = maskLines(unit)
    const visibleByPoint = new Map()
    for (const line of lines) {
      const segments = lineSegments(unit, line)
      const where = `${unit.id} ${line.at}`
      for (const segment of segments) {
        if (segment.hidden && length(segment.text) > MAX_MASK_LENGTH) problems.push({ rule: 'long', where, text: `「${segment.text}」${length(segment.text)}字` })
      }
      for (const sentence of sentencesOf(segments)) {
        const hidden = sentence.filter((segment) => segment.hidden).reduce((sum, segment) => sum + contentLength(segment.text), 0)
        const visible = sentence.filter((segment) => !segment.hidden).reduce((sum, segment) => sum + contentLength(segment.text), 0)
        const shown = sentence.map((segment) => (segment.hidden ? '■' : segment.text)).join('')
        if (visible < MIN_VISIBLE_CUE) problems.push({ rule: 'cue', where, text: `見える語が${visible}字：${shown}` })
        else if (hidden > visible) problems.push({ rule: 'ratio', where, text: `黒塗り${hidden}字・見える${visible}字：${shown}` })
        for (let at = 1; at < sentence.length; at += 1) {
          if (!sentence[at].hidden) continue
          let between = ''
          let back = at - 1
          while (back >= 0 && !sentence[back].hidden) { between = sentence[back].text + between; back -= 1 }
          if (back >= 0 && !contentOf(between)) problems.push({ rule: 'joined', where, text: `「${sentence[back].text}」${between || ''}「${sentence[at].text}」` })
        }
      }
      if (!line.at.endsWith('.b') && FIGURE_SYMBOL.test(line.text)) problems.push({ rule: 'figure', where, text: line.text.match(FIGURE_SYMBOL)[0] + '：' + line.text.slice(0, 60) })
      const visible = visibleByPoint.get(line.point) ?? []
      visible.push(segments.filter((segment) => !segment.hidden).map((segment) => segment.text).join('／'))
      visibleByPoint.set(line.point, visible)
      if (review.lines?.[`${unit.id}:${line.at}`] !== lineFingerprint(unit, line)) problems.push({ rule: 'read', where, text: '黒塗りの見え方で読んで判断した記録がない（読んで --stamp）' })
    }
    // 見出しも見える所：画面は、その要点で隠れる語句を見出しでも隠す（pointHeadingMarks）。残りの見える部分に答えが出ないか見る。
    unit.points.forEach((point, index) => {
      const heading = maskSegments(point.heading, { marks: pointHeadingMarks(point, termsOf(unit)) })
      visibleByPoint.get(index)?.push(heading.filter((segment) => !segment.hidden).map((segment) => segment.text).join('／'))
    })
    for (const line of lines) {
      const visible = visibleByPoint.get(line.point).join('／')
      for (const segment of lineSegments(unit, line)) {
        if (segment.hidden && length(segment.text) >= 2 && givesAway(segment.text, visible, line.show ?? [])) {
          problems.push({ rule: 'giveaway', where: `${unit.id} ${line.at}`, text: `「${segment.text}」が同じ要点の見える所に出る` })
        }
      }
    }
  }
  return problems
}

export const RULE_LABELS = Object.freeze({
  long: `1か所の黒塗りが${MAX_MASK_LENGTH}字をこえる`,
  cue: `黒塗りの文に見える語が${MIN_VISIBLE_CUE}字未満`,
  ratio: '文の黒塗りが見える内容より多い',
  joined: '黒塗りどうしが記号だけでつながる',
  figure: 'ページにない図の記号を手がかりにしている',
  giveaway: '黒塗りの語句が同じ要点の見える所に出る',
  read: '読んで判断した記録がない・文が変わった',
})

const runDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href
if (runDirectly) {
  const [mode, ...args] = process.argv.slice(2)
  const review = readMaskReview()
  if (mode === '--unit') {
    const unit = maskUnits().find((item) => item.id === args[0])
    if (!unit) { console.log(`単元 ${args[0]} がない`); stop(1) }
    const problems = maskQualityProblems({ lines: {} }, [unit]).filter((problem) => problem.rule !== 'read')
    console.log(`# ${unit.id} ${unit.title}`)
    for (const line of maskLines(unit)) {
      if (line.at.endsWith('.b')) console.log(`\n## 要点${line.point + 1} ${unit.points[line.point].heading}`)
      const shown = lineSegments(unit, line).map((segment) => (segment.hidden ? `[${segment.text}]` : segment.text)).join('')
      const marks = problems.filter((problem) => problem.where === `${unit.id} ${line.at}`).map((problem) => problem.rule)
      console.log(`${line.at}${marks.length ? ` ⚠${[...new Set(marks)].join(',')}` : ''} ${shown}`)
    }
  } else if (mode === '--stamp') {
    review.readMe = '中学の社会・理科の全102単元と高校の社会（地理総合・歴史総合・地理探究・日本史探究）の全139単元の要点の全文を、黒塗りの見え方で1文ずつ読み、見える部分を手がかりに黒塗りを答えられるか（範囲・手がかり・答えが一つに決まるか）を判断して直した記録。lines は文ごとの指紋（文・本文で隠す語句・黒塗りになる語句）。文を変えたら、読み直して node scripts/checks/subject-point-mask-quality.mjs --stamp <単元ID>。'
    review.lines ??= {}
    for (const id of args) {
      const unit = maskUnits().find((item) => item.id === id)
      if (!unit) { console.log(`単元 ${id} がない`); stop(1) }
      for (const key of Object.keys(review.lines)) if (key.startsWith(`${id}:`)) delete review.lines[key]
      for (const line of maskLines(unit)) review.lines[`${unit.id}:${line.at}`] = lineFingerprint(unit, line)
    }
    review.lines = Object.fromEntries(Object.entries(review.lines).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    writeFileSync(MASK_REVIEW_PATH, `${JSON.stringify({ readMe: review.readMe, lines: review.lines }, null, 2)}\n`)
    console.log(`押した: ${args.join(' ')}`)
  } else {
    const problems = maskQualityProblems(review)
    const showRead = args.includes('--with-read')
    const byRule = new Map()
    for (const problem of problems) byRule.set(problem.rule, [...(byRule.get(problem.rule) ?? []), problem])
    for (const [rule, list] of byRule) {
      console.log(`■ ${RULE_LABELS[rule]}：${list.length}件`)
      if (rule !== 'read' || showRead) for (const problem of list.slice(0, 5)) console.log(`  - ${problem.where} ${problem.text}`)
    }
    const units = maskUnits()
    const lineCount = units.reduce((sum, unit) => sum + maskLines(unit).length, 0)
    console.log(problems.length ? `❌ ${problems.length}件` : `✅ 中学の社会・理科と高校の社会・理科の全${units.length}単元・要点の全${lineCount}文の黒塗りが、短い語句・手がかりつきで、読んで判断した記録と一致`)
    process.exitCode = problems.length ? 1 : 0
  }
}
