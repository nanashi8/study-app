// 中学の理科に入試の形で広げた問題のうち、数を入れる19問の検算（tests/junior-social-science-answers.test.mjs が使う）。
// 依頼台帳 requests/2026-12-02-choice-match-science-100.json の science-expand。
// given は問題文か図にそのまま書かれている数、value は問題文と図の数だけから答えを計算し直す式。
const round = (value, digits = 0) => Math.round(value * 10 ** digits) / 10 ** digits

export const SCIENCE_ADDED_RECOMPUTE = {
  'sc1-04-q38': { given: ['54.0g', '20.0cm³'], value: () => 54 / 20 },
  'sc1-06-q38': { given: ['15％', '200g'], value: () => 200 * 15 / 100 },
  'sc1-06-q39': { given: ['40g', '11.4g'], value: () => round(40 - 11.4, 1) },
  'sc1-09-q38': { given: ['2.5秒', '340m/s'], value: () => 340 * 2.5 },
  'sc1-10-q38': { given: ['2.4kg', '0.04m²', '100g', '1N'], value: () => round((2400 / 100) / 0.04) },
  'sc1-12-q38': { given: ['60km', '120km', '10時10分15秒', '10時10分25秒'], value: () => (120 - 60) / (25 - 15) },
  'sc1-12-q39': { given: ['60km', '120km', '10時10分15秒', '10時10分25秒'], value: () => 60 / ((120 - 60) / (25 - 15)) },
  'sc1-13-q39': { given: ['50m', '46m', '6m', '2m'], value: () => 50 - 6 },
  'sc2-07-q39': { given: ['0.5cm³', '3.5cm³'], value: () => round(3.5 - 0.5, 1) },
  'sc2-09-q38': { given: ['2.7秒', '9人'], value: () => round(2.7 / 9, 2) },
  'sc2-10-q38': { given: ['60％', '17.3g/m³'], value: () => round(17.3 * 60 / 100, 1) },
  'sc2-10-q39': { given: ['12.8'], value: (question) => Number(question.figure.rows.find(([, amount]) => amount === '12.8')[0]) },
  'sc2-14-q38': { given: ['6V', '0.3A'], value: () => round(6 / 0.3, 6) },
  'sc2-14-q39': { given: ['1200W', '5分間'], value: () => 1200 * 5 * 60 },
  'sc3-05-q38': { given: ['800個'], value: () => 800 / 4 },
  'sc3-08-q38': { given: ['5.0N', '3.2N'], value: () => round(5.0 - 3.2, 1) },
  'sc3-09-q38': { given: ['2kg', '1.5m', '100g', '1N'], value: () => (2000 / 100) * 1.5 },
  'sc3-09-q39': { given: ['5秒間'], value: () => ((2000 / 100) * 1.5) / 5 },
  'sc3-10-q38': { given: ['35°', '23.4°'], value: () => round(90 - 35 + 23.4, 1) },
}
