// 英語の長文の全98本（受験長文・ロングリーディング・基礎長文・名作の英語）の本文の文。
// 長文・作品の id → 本文の順の英文の並び。直訳・熟語・キーポイントの台帳と検査が共通で使う。
import { ALL_PASSAGES } from '../../src/data/passages.js'
import { BASIC_READING_PASSAGES } from '../../src/data/basic-reading/index.js'
import { LITERATURE_SENTENCE_STRUCTURES } from '../../src/data/literature-structures/index.js'
import { literatureSentences } from '../../src/data/literature-sentences.js'
import { getLiteratureWork } from '../../src/data/public-domain-literature.js'

export function englishReadingSentences() {
  const out = {}
  for (const passage of ALL_PASSAGES) out[passage.id] = passage.sentences.map((item) => item.en)
  for (const passage of BASIC_READING_PASSAGES) out[passage.id] = passage.sentences.map((item) => item.en)
  for (const id of Object.keys(LITERATURE_SENTENCE_STRUCTURES)) {
    out[id] = literatureSentences(getLiteratureWork(id)).map((item) => item.en)
  }
  return out
}

// 英語の長文の全件を、種類・文ごとの解析（④文型の構造を持つ）つきで返す。
// 長文を足したときの全件の検査（tests/reading-passage-completeness.test.mjs）と、つなぎの語の目印を読む道具
// （scripts/discourse-marker-review.mjs）が使う（2026-12-11、requests/2026-12-11-reading-passage-display-rule.json）。
// 長文の新しい種類を足したら、ここに足す（足さないと、読む画面の数の検査で落ちる）。
export async function englishReadingTextsWithAnalyses() {
  const { analyzeReadingSentence } = await import('../../src/lib/reading-grammar.js')
  const { analyzeBasicReadingSentence } = await import('../../src/lib/basicReadingSentence.js')
  const { analyzeLiteratureSentence } = await import('../../src/lib/literature-sentence-analysis.js')
  const out = []
  for (const passage of ALL_PASSAGES) {
    out.push({
      id: passage.id,
      kind: 'passage',
      passage,
      sentences: passage.sentences.map((sentence) => ({ en: sentence.en, ja: sentence.ja, analysis: analyzeReadingSentence(sentence) })),
    })
  }
  for (const passage of BASIC_READING_PASSAGES) {
    out.push({
      id: passage.id,
      kind: 'basic',
      passage,
      sentences: passage.sentences.map((sentence, index) => ({ en: sentence.en, ja: sentence.ja, analysis: analyzeBasicReadingSentence(passage, index) })),
    })
  }
  for (const id of Object.keys(LITERATURE_SENTENCE_STRUCTURES)) {
    const work = getLiteratureWork(id)
    out.push({
      id,
      kind: 'literature',
      passage: work,
      sentences: literatureSentences(work).map((sentence) => ({ en: sentence.en, ja: sentence.ja, analysis: analyzeLiteratureSentence(sentence) })),
    })
  }
  // 英作文のテーマ別の問題文（2026-12-13、requests/2026-12-13-writing-exam-layers.json）。①語句 ②直訳 ③文型 ④和訳 ⑤問題の段で読む。
  // 文でないまとまり（見出し・時刻・表の行）は構造を持たない（fragment）。段落解説・キーポイントは付けない（利用者の選択）。
  // 英文のない課題（問いが日本語の指示だけ）は数えない。
  const { WRITING_THEME_EXAMS } = await import('../../src/data/writing.js')
  const { writingExamReading } = await import('../../src/lib/writingExamReading.js')
  for (const [id, exam] of Object.entries(WRITING_THEME_EXAMS)) {
    const units = writingExamReading(id)
    if (!units.length) continue
    out.push({
      id,
      kind: 'writing',
      passage: exam,
      sentences: units.map((unit) => ({
        en: unit.en,
        ja: unit.ja,
        literal: unit.literal,
        fragment: unit.fragment,
        analysis: unit.structure ? { structure: unit.structure } : null,
      })),
    })
  }
  return out
}
