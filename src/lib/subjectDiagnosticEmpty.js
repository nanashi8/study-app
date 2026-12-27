// 社会・理科の実力診断の空の記録。記録の保存（store/useStore.js）の初期値が、診断の本体を読まずに使えるよう分けた。
export function emptySubjectDiagnostics() {
  return { social: { current: null, history: [] }, science: { current: null, history: [] } }
}
