// 中学の社会の全58単元に足した、資料を読む問題のうち数を入れる68問の検算（tests/junior-social-science-answers.test.mjs が使う）。
// 依頼台帳 requests/2026-12-01-junior-social-100.json の material-questions。
// given は問題文か図にそのまま書かれている数、value は問題文と図の数だけから答えを計算し直す式。
const series = (question, name) => {
  const all = question.figure.series ?? []
  return Object.fromEntries((name ? all.find((item) => item.name === name) : all[0]).points)
}
const bars = (question) => Object.fromEntries(question.figure.items)
const ratio = (question, label) => Object.fromEntries((label ? question.figure.rows.find((row) => row.label === label) : question.figure.rows[0]).parts)
const round = (value, digits = 0) => Math.round(value * 10 ** digits) / 10 ** digits

export const MATERIAL_RECOMPUTE = {
  'geo-01-q53': { given: ['2400万', '60万'], value: () => 24000000 / 600000 },
  'geo-02-q43': { given: ['東経135度', '午前9時', '経度0度'], value: () => (9 - 135 / 15 + 24) % 24 },
  'geo-02-q44': { given: ['東経135度', '午後2時', '西経75度'], value: () => (14 - (135 + 75) / 15 + 24) % 24 },
  'geo-03-q50': { given: ['52', '56', '118'], value: () => 52 + 56 + 118 },
  'geo-04-q50': { given: ['1億6000万人', '14万km²'], value: () => round(160000000 / 140000) },
  'geo-05-q52': { given: ['200', '10'], value: () => 200 + 200 * 0.1 },
  'geo-06-q51': { given: ['5400万', '58万'], value: () => round(54000000 / 580000) },
  'geo-07-q51': { given: ['180', '3'], value: () => 180 / 3 },
  'geo-08-q50': { given: ['280', '1050'], value: () => 1050 / 280 },
  'geo-09-q49': { given: ['769', '38'], value: () => round(769 / 38) },
  'geo-10-q39': { given: ['2万5千分の1', '4cm'], value: () => (4 * 25000) / 100 },
  'geo-10-q40': { given: ['5万分の1', '3cm'], value: () => (3 * 50000) / 100 },
  'geo-11-q52': { given: ['120', '6000'], value: () => 1200000 / 6000 },
  'geo-12-q51': { given: ['16', '12'], value: () => 16 + 12 + 16 },
  'geo-13-q49': { given: ['120', '55'], value: () => 120 - 55 },
  'geo-14-q49': { given: ['800', '5000'], value: () => (800 / 5000) * 100 },
  'geo-15-q49': { given: ['9', '10', '7'], value: () => 9 + 10 + 7 },
  'geo-16-q49': { given: ['1600', '4000'], value: () => (1600 / 4000) * 100 },
  'geo-17-q48': { given: ['1045', '1900'], value: () => (1045 / 1900) * 100 },
  'geo-18-q48': { given: ['3000', '100'], value: () => 3000 / 100 },
  'geo-19-q48': { given: ['5200', '8000'], value: () => (5200 / 8000) * 100 },
  'his-01-q40': { given: ['2026年', '21世紀'], value: () => 2026 - 2000 },
  'his-02-q46': { given: ['1426年', '2026年'], value: () => 2026 - 1426 },
  'his-03-q48': { given: ['紀元前221年', '紀元前202年'], value: () => 221 - 202 },
  'his-04-q48': { given: ['239年', '2026年'], value: () => 2026 - 239 },
  'his-05-q49': { given: ['743年', '701年'], value: () => 743 - 701 },
  'his-06-q48': { given: ['1192年', '1333年'], value: () => 1333 - 1192 },
  'his-07-q49': { given: ['1392年', '1467年'], value: () => 1467 - 1392 },
  'his-08-q49': { given: ['1543年', '1590年'], value: () => 1590 - 1543 },
  'his-09-q49': { given: ['1603年', '1867年'], value: () => 1867 - 1603 },
  'his-10-q49': { given: ['1716年', '1841年'], value: () => 1841 - 1716 },
  'his-11-q49': { given: ['1776年', '1789年'], value: () => 1789 - 1776 },
  'his-12-q48': { given: ['1853年', '1867年'], value: () => 1867 - 1853 },
  'his-13-q49': { given: ['約45万人', '約4000万人', '小数第1位'], value: () => round((450000 / 40000000) * 100, 1) },
  'his-14-q49': { given: ['約2億円', '約17億円'], value: () => round(17 / 2, 1) },
  'his-15-q48': { given: ['1914年', '1918年'], value: () => 1918 - 1914 },
  'his-16-q48': { given: ['約5.5％', '約19.8％'], value: () => round(19.8 / 5.5, 1) },
  'his-17-q48': { given: ['1929年', '1937年'], value: () => 1937 - 1929 },
  'his-18-q48': { given: ['1939年', '1945年'], value: () => 1945 - 1939 },
  'his-19-q48': { given: ['約19.8％', '約48.7％'], value: () => round(48.7 / 19.8, 1) },
  'his-20-q48': { given: ['7％', '約1.97'], value: () => round(1.97) },
  'his-21-q48': { given: ['1989年', '2026年'], value: () => 2026 - 1989 },
  'civ-01-q38': { given: ['2020年', '1970年'], value: (question) => { const points = series(question); return round(points[2020] / points[1970]) } },
  'civ-02-q45': { given: ['2020年', '1985年'], value: (question) => { const items = bars(question); return items['1985年'] / items['2020年'] } },
  'civ-03-q47': { given: ['案A'], value: (question) => { const items = bars(question); return (items['案A'] / Object.values(items).reduce((sum, value) => sum + value, 0)) * 100 } },
  'civ-04-q48': { given: ['1947年', '2026年'], value: () => 2026 - 1947 },
  'civ-05-q48': { given: ['2020年', '30歳', '1985年'], value: (question) => series(question, '2020年')[30] - series(question, '1985年')[30] },
  'civ-06-q41': { given: ['2020年', '2008年'], value: (question) => { const points = series(question); return points[2020] / points[2008] } },
  'civ-07-q38': { given: ['定数5', 'C党', '1200', '900', '480'], value: () => {
    const votes = { A: 1200, B: 900, C: 480 }
    const quotients = Object.entries(votes).flatMap(([party, count]) => [1, 2, 3].map((divisor) => [party, count / divisor])).sort((a, b) => b[1] - a[1]).slice(0, 5)
    return quotients.filter(([party]) => party === 'C').length
  } },
  'civ-07-q41': { given: ['X区', 'Z区'], value: (question) => { const items = bars(question); return items['X区'] / items['Z区'] } },
  'civ-08-q41': { given: ['内閣'], value: (question) => { const items = bars(question); return (items['内閣'] / (items['内閣'] + items['議員'])) * 100 } },
  'civ-09-q39': { given: ['12万人', '議会の解散', '3分の1'], value: () => 120000 / 3 },
  'civ-09-q40': { given: ['8万人', '条例の制定', '50分の1'], value: () => 80000 / 50 },
  'civ-09-q45': { given: ['2000年', '2010年'], value: (question) => { const points = series(question); return points[2000] - points[2010] } },
  'civ-10-q38': { given: ['45万円', '6万円'], value: () => round((6 / 45) * 100) },
  'civ-10-q40': { given: ['30万円', '交通・通信'], value: (question) => 300000 * (ratio(question)['交通・通信'] / 100) },
  'civ-11-q42': { given: ['1990年', '2020年'], value: (question) => { const points = series(question); return points[2020] - points[1990] } },
  'civ-12-q39': { given: ['150円'], value: (question) => {
    const at = (name) => Object.entries(series(question, name)).find(([, price]) => price === 150)[0]
    return Number(at('需要曲線')) - Number(at('供給曲線'))
  } },
  'civ-12-q44': { given: ['100円', '150円'], value: () => 150 - 100 },
  'civ-13-q40': { given: ['所得税', '消費税', '法人税'], value: (question) => { const parts = ratio(question); return parts['所得税'] + parts['消費税'] + parts['法人税'] } },
  'civ-14-q41': { given: ['2020年', '1990年'], value: (question) => { const points = series(question); return points[2020] / points[1990] } },
  'civ-15-q42': { given: ['5か国', '10か国'], value: () => 5 + 10 },
  'civ-15-q44': { given: ['2011年', '1945年'], value: (question) => { const points = series(question); return points[2011] - points[1945] } },
  'civ-16-q40': { given: ['石炭', '石油'], value: (question) => { const items = bars(question); return items['石炭'] - items['石油'] } },
  'civ-16-q43': { given: ['日本', 'B国'], value: (question) => { const items = bars(question); return round(items['日本'] / items['B国（アフリカ）']) } },
  'civ-17-q40': { given: ['ドイツ', '日本'], value: (question) => { const items = bars(question); return round(items['ドイツ'] / items['日本']) } },
  'civ-18-q40': { given: ['2003年', '2023年'], value: (question) => { const points = series(question); return points[2023] - points[2003] } },
  'civ-18-q42': { given: ['100人', '高齢者の見守り'], value: (question) => 100 * (ratio(question)['高齢者の見守り'] / 100) },
}
