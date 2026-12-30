// 社会・理科の実力診断の空の記録（範囲ごと）。記録の保存（store/useStore.js）の初期値が、診断の本体を読まずに使えるよう分けた。
const emptyScope = () => ({ current: null, history: [] })

export function emptySubjectDiagnostics() {
  return { social: emptyScope(), science: emptyScope(), highGeography: emptyScope(), highHistory: emptyScope() }
}
