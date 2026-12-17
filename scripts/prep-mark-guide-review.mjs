// 長文の①準備の「記号の見方と読み方」を講師の目で読んだ記録（2026-12-17 requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
// 利用者「コンテンツを一流予備校・塾の講師として監査修正しなさい。」
//
//   node scripts/prep-mark-guide-review.mjs           … 今の中身と記録の指紋を比べる（合わなければ 1）
//   node scripts/prep-mark-guide-review.mjs --sheet   … 読むための一覧（実例・一言・中心文）を出す
//   node scripts/prep-mark-guide-review.mjs --stamp   … 読み終えた今の中身で記録の指紋を押し直す
//
// 解説の文・実例と一言・中心文のどれかが変わると指紋が合わなくなるので、--sheet で読み直してから --stamp する。
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { englishReadingTextsWithAnalyses } from './lib/english-reading-sentences.mjs'
import { MARK_GUIDE_KINDS, MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE, WHOLE_TEXT_ADVICE } from '../src/data/mark-guide.js'
import { markGuideForText } from '../src/lib/markGuide.js'
import { literatureParagraphs } from '../src/data/literature-sentences.js'

const LEDGER = fileURLToPath(new URL('../docs/audits/prep-mark-guide-review.json', import.meta.url))
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)

// 画面と同じ入力で、①準備のある英語の長文の全件の中身を作る
export async function allGuides() {
  const texts = (await englishReadingTextsWithAnalyses()).filter((text) => text.kind !== 'writing')
  return texts.map((text) => {
    const starts = text.kind === 'literature'
      ? new Set(literatureParagraphs(text.passage).map((paragraph) => paragraph.sentences[0]?.index))
      : null
    const guide = markGuideForText(text.id, text.sentences.map((sentence, index) => ({
      en: sentence.en,
      ja: sentence.ja,
      paragraphStart: starts ? starts.has(index) : text.passage.sentences[index]?.paragraphStart,
      markup: sentence.analysis?.structure?.markup,
    })))
    return { text, guide }
  })
}

export async function reviewState() {
  const guides = await allGuides()
  const examples = []
  const keys = []
  for (const { text, guide } of guides) {
    for (const kind of guide.kinds) {
      if (!kind.example) continue
      examples.push([text.id, kind.id, kind.example.index, kind.example.words.filter((word) => word.on).map((word) => word.text).join(' '), kind.example.note])
    }
    for (const item of guide.paragraphs) keys.push([text.id, item.paragraph, item.sentence ? item.sentence.en : `外:${item.reason}`])
  }
  return {
    explanations: hash([MARK_GUIDE_KINDS, MARK_READING_STEPS, TOPIC_SENTENCE_GUIDE, WHOLE_TEXT_ADVICE]),
    examples: hash(examples),
    keySentences: hash(keys),
    counts: {
      kinds: MARK_GUIDE_KINDS.length,
      steps: MARK_READING_STEPS.length,
      examples: examples.length,
      notes: examples.filter((row) => row[4]).length,
      paragraphs: keys.length,
      keySentences: keys.filter((row) => !`${row[2]}`.startsWith('外:')).length,
    },
    examplesList: examples,
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const state = await reviewState()
  if (process.argv.includes('--sheet')) {
    for (const row of state.examplesList) console.log(row.join('\t'))
  } else if (process.argv.includes('--stamp')) {
    const ledger = JSON.parse(readFileSync(LEDGER, 'utf8'))
    Object.assign(ledger, { explanations: state.explanations, examples: state.examples, keySentences: state.keySentences, counts: state.counts })
    writeFileSync(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log(`記録を押し直しました（実例 ${state.counts.examples}・一言 ${state.counts.notes}・中心文 ${state.counts.keySentences}/${state.counts.paragraphs}段落）`)
  } else {
    const ledger = JSON.parse(readFileSync(LEDGER, 'utf8'))
    const stale = ['explanations', 'examples', 'keySentences'].filter((key) => ledger[key] !== state[key])
    if (stale.length) {
      console.log(`読んだ記録と合わない：${stale.join('・')}（--sheet で読み直してから --stamp）`)
      process.exitCode = 1
    } else {
      console.log('読んだ記録と合っています')
    }
  }
}
