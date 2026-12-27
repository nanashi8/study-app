// 入口から外して後から読む重い処理（lib/deferredData.js）。記録の保存とクラウド同期が deferredData() で使う。
export { getGrammarStrand, grammarStrandLevels } from '../data/grammar-strands.js'
export { clampStrandPos, nextStrandPosition, resolveStrandPosition } from './grammarStrand.js'
export {
  normalizeGrammarDiagnostic,
  recordGrammarDiagnosticAnswer,
  startGrammarDiagnostic,
} from './grammarDiagnostic.js'
export {
  normalizeSubjectDiagnostics,
  recordSubjectDiagnosticAnswer,
  startSubjectDiagnostic,
} from './subjectDiagnosticRecord.js'
export { SUBJECTS } from '../data/subjects/meta.js'
export { learningContentCatalogReviewCommand } from './learningContentCatalogReview.js'
