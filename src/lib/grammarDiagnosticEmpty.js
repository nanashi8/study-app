// 文法の実力診断の空の記録。記録の保存（store/useStore.js）の初期値が、診断の本体（grammarDiagnostic.js）と
// 文法のデータを読まずに使えるよう分けた（2026-12-17、起動を軽くするため）。
export function emptyGrammarDiagnostic() {
  return { current: null, history: [] }
}
