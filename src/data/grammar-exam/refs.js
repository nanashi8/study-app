// 入試をもとにした文法の問題が、作り（形式・問う点）を参考にした入試の大問。
// 鍵は問題の行で「@」のあとに書く。学校・年度・大問・公開ページは docs/audits/grammar-exam-basis.json が持つ。
// ここには画面で使う入試の区分だけを置く（high＝高校入試、university＝大学入試）。
const HIGH = ['kn6-2', 'kn6-3', 'kn6-4', 'sg4-3', 'ao7-2', 'ao8-2', 'na8-1', 'na8-2', 'kt7-1', 'kt7-2',
  'tg25-2', 'tg25-3', 'tg25-4', 'tg26-2', 'tg26-3', 'ue8-2', 'ue8-3', 'ue8-4', 'ue8-6', 'ue7-2', 'ue7-3', 'ue7-6',
  'hk8-1', 'hk8-2', 'hk8-3', 'ke8-1', 'ke8-2', 'mi7-1']
const UNIVERSITY = ['c5-1', 'c5-2', 'c5-3', 'ch-3', 'ch-4', 'ch-5', 'ch-6', 'ck-2', 'ck-3', 'ck-5', 'cs-4',
  'cb-1', 'cb-2', 'cb-3', 'cr-2', 'cr-4', 'se-2', 'se-3', 'se-4', 'sb-2', 'ai-2', 'ai-4', 'ai-5', 'ri-3', 'ri-4',
  'ka-1', 'ka-2', 'ka-3', 'tk-2', 'tk-4', 'cg-1', 'cg-2', 'cg-3', 'gk-5',
  'kd-1', 'kd-2', 'sk-3', 'sk-4', 'ct-4']

export const GRAMMAR_EXAM_REFS = Object.freeze(Object.fromEntries([
  ...HIGH.map((id) => [id, 'high']),
  ...UNIVERSITY.map((id) => [id, 'university']),
]))
