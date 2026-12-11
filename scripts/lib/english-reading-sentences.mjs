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
  return out
}
