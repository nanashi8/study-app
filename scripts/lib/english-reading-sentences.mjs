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
