// 通常学習（学習状況に応じて出題を組む）の出題元の種類。下部の出題バランス（VocabMixConsole）が、
// 出題を組む本体（session.js・辞書）を読まずに使えるよう分けた（2026-12-17、起動を軽くするため）。
const AUTOMATIC_VOCAB_SOURCES = new Set([
  'all',
  'field',
  'pos',
  'level',
  'levelField',
])

export function isAutomaticVocabularySource(source = {}) {
  return AUTOMATIC_VOCAB_SOURCES.has(source.type)
}
