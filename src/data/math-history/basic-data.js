// 数学の歴史をたどるコース：第1部「算数の基本」のうち、データの活用の話。話の形は basic-number.js の冒頭を参照。
import { approxTex, nice, options, range } from './controls.js'

// グラフの話で使う例のデータ（実在の記録ではなく、グラフの向き・不向きを見るための例）。
export const CHART_EXAMPLES = {
  change: {
    label: '月ごとの変化',
    title: 'ある店のアイスの売れた数（例）',
    unit: 'こ',
    rows: [['4月', 20], ['5月', 35], ['6月', 50], ['7月', 80], ['8月', 90], ['9月', 60]],
  },
  parts: {
    label: '全体の内訳',
    title: '40人の好きなくだもの（例）',
    unit: '人',
    rows: [['りんご', 14], ['みかん', 10], ['いちご', 8], ['ぶどう', 5], ['その他', 3]],
  },
}

export const CHART_TYPES = {
  bar: '棒グラフ',
  line: '折れ線グラフ',
  pie: '円グラフ',
  band: '帯グラフ',
}

// 平均の話のデータ（例）。最後の1人の点数だけを動かす。
export const MEAN_BASE = [3, 4, 5, 5, 6, 7]

// 度数分布の話のデータ（例：30人の50m走の記録・秒）。
export const RUN_TIMES = [
  7.2, 7.6, 7.9, 8.0, 8.1, 8.3, 8.4, 8.4, 8.5, 8.6,
  8.7, 8.8, 8.8, 8.9, 9.0, 9.0, 9.1, 9.2, 9.3, 9.4,
  9.5, 9.6, 9.8, 9.9, 10.1, 10.3, 10.6, 10.9, 11.2, 11.8,
]

export function histogramBins(values, width, start = 7) {
  const bins = []
  for (let from = start; from < 12 - 1e-9; from += width) {
    const to = from + width
    bins.push({ from: nice(from, 1), to: nice(to, 1), count: values.filter((value) => value >= from - 1e-9 && value < to - 1e-9).length })
  }
  return bins
}

export const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export const MATH_HISTORY_BASIC_DATA = [
  {
    id: 'mh-charts',
    part: 'basic',
    theme: 'データの活用',
    emoji: '📊',
    title: '表とグラフ',
    headline: '数の表を、ひと目で分かる形に——グラフの発明',
    era: '1786年・1801年',
    year: 1786,
    place: 'イギリス',
    people: ['ウィリアム・プレイフェア'],
    question: '数がたくさん並んだ表から、増えたか減ったか、どれが多いかを、ひと目で分かるようにするには？',
    story: [
      '数の表は正確だが、数が多いと、増えているのか減っているのか、どれがいちばん多いのかがひと目では分からない。',
      '1786年、スコットランド生まれのウィリアム・プレイフェアが本を出した。イギリスの貿易の移り変わりを、折れ線グラフや棒グラフで表した本だ。1801年の本では円グラフも使った。',
      '折れ線グラフは時間とともに変わる様子、棒グラフは大きさの比べ、円グラフや帯グラフは全体の中の割合を見るのに向いている。',
      'グラフは目で見て比べられる反面、目盛りの取り方で印象が変わる。棒グラフを見るときは、縦の目盛りが0から始まっているかを確かめよう。',
    ],
    visual: {
      scene: 'chart-types',
      instruction: 'データの種類とグラフの種類を変えて、どのグラフが何を見るのに向いているかを比べよう。',
      controls: [
        options('data', 'データ', 'change', Object.entries(CHART_EXAMPLES).map(([value, meta]) => ({ value, label: meta.label }))),
        options('type', 'グラフ', 'line', Object.entries(CHART_TYPES).map(([value, label]) => ({ value, label: label.replace('グラフ', '') }))),
      ],
      formula: ({ data }) => {
        if (data === 'change') return '\\text{7月}-\\text{6月}=80-50=30\\ (\\text{こ})'
        return '\\text{りんご}\\ \\frac{14}{40}=0.35=35\\%'
      },
      insight: ({ data, type }) => {
        if (data === 'change') {
          if (type === 'line') return '折れ線グラフは、月ごとに増えたり減ったりする様子が、線の傾きで分かる。変化を見るのに向いている。'
          if (type === 'bar') return '棒グラフでも月ごとの多い・少ないは比べられるが、変化の流れは折れ線グラフのほうが見やすい。'
          return `${type === 'pie' ? '円グラフ' : '帯グラフ'}は全体の中の割合を見るグラフ。月ごとの変化を表しても、増え方は分かりにくい。`
        }
        if (type === 'pie' || type === 'band') return `${type === 'pie' ? '円グラフ' : '帯グラフ'}は、全体（40人）の中で、りんごが35%のように割合を見るのに向いている。`
        if (type === 'bar') return '棒グラフは、どのくだものがいちばん多いかを比べるのに向いている。'
        return '折れ線グラフは時間の変化を表すグラフ。くだものの種類を線でつないでも意味がない。'
      },
    },
    uses: [
      { emoji: '📰', title: 'ニュースのグラフ', text: '物の値段の移り変わりは折れ線、国ごとの比べは棒、予算の内訳は円グラフのように、目的でグラフを選んでいる。' },
      { emoji: '🌦️', title: '気温と降水量のグラフ', text: '気温を折れ線、降水量を棒で1つにかいたグラフで、土地ごとの気候を比べる。' },
    ],
    units: ['data1'],
    basics: ['b-graphs'],
  },
  {
    id: 'mh-mean',
    part: 'basic',
    theme: 'データの活用',
    emoji: '⚖️',
    title: '平均と代表値',
    headline: 'たくさんの数を1つの数で表す——生き残る人の表と年金',
    era: '1662年・1693年',
    year: 1693,
    place: 'イギリス',
    people: ['ジョン・グラント', 'エドモンド・ハレー'],
    question: 'ばらばらな数の集まりを、1つの数で表すにはどうすればよいか？',
    story: [
      'いくつかの数をならして同じ大きさにしたものを平均という。平均＝合計÷個数。はかった値がばらつくとき、平均はその「中心あたり」を表す1つの数になる。',
      '1662年、ロンドンのジョン・グラントは、教会の死亡の記録を集めて表にし、生まれる男女の数の比や、年ごとの変化を調べた。数の記録から社会の様子を読み取る、統計の始まりの1つとされる。',
      '1693年、ハレーすい星で知られる天文学者エドモンド・ハレーは、ブレスラウという町の記録を調べた。そこから、年れいごとに何人が生き残るかの表（生命表）を作り、年金の値段を決める計算に使った。',
      '平均は、ほかとかけはなれた値があると、そちらに引っぱられる。そこで、大きさの順に並べた真ん中の値（中央値）や、いちばん多く出てくる値（最頻値）もあわせて見る。',
    ],
    visual: {
      scene: 'mean-balance',
      instruction: '最後の1人の点数を動かして、平均（つり合う場所）と中央値の動き方を比べよう。',
      controls: [range('v', '7人目の点数', 0, 20, 1, 5)],
      formula: ({ v }) => {
        const values = [...MEAN_BASE, Number(v)]
        const sum = values.reduce((total, value) => total + value, 0)
        return `\\frac{${values.join('+')}}{7}=\\frac{${sum}}{7}${approxTex(sum / 7)}${nice(sum / 7, 2)}`
      },
      insight: ({ v }) => {
        const values = [...MEAN_BASE, Number(v)]
        const mean = values.reduce((total, value) => total + value, 0) / values.length
        return `平均は${nice(mean, 2)}、中央値は${median(values)}。7人目の点数を大きくすると、平均はそちらへ引っぱられるが、中央値はほとんど動かない。`
      },
    },
    uses: [
      { emoji: '🌡️', title: '平均気温', text: '毎日の気温の平均を何年分も集めた「平年」の値と比べて、今年が暑いか寒いかを言う。' },
      { emoji: '👵', title: '平均寿命', text: '平均寿命は、ハレーの表と同じように、年れいごとに生き残る人の割合から計算する。' },
      { emoji: '📝', title: 'テストの結果', text: '平均点だけでなく、中央値や点数の散らばりも見ると、クラスの様子がよく分かる。' },
    ],
    units: ['data1', 'dataI'],
    basics: ['b-mean', 'b-distribution'],
  },
  {
    id: 'mh-histogram',
    part: 'basic',
    theme: 'データの活用',
    emoji: '📶',
    title: '度数分布と柱状グラフ',
    headline: '区切って数えると、データの「形」が見える',
    era: '1835年・1846年',
    year: 1846,
    place: 'ベルギー',
    people: ['ケトレー', 'カール・ピアソン'],
    question: '何百・何千というデータ全体の様子を、どうすればつかめるか？',
    story: [
      'データを区間（階級）に分け、それぞれにいくつ入るか（度数）を数えた表が度数分布表だ。それを柱で表したグラフが、柱状グラフ（ヒストグラム）だ。',
      'ベルギーのケトレーは、人の身長や体重などの記録を集め、1835年の本で「平均的な人」という考えを示した。1846年には、スコットランドの兵士5738人の胸囲の記録を度数分布にまとめた。そして、真ん中が高く、左右になだらかに下がる山の形になることを示した。',
      '「ヒストグラム」という言葉は、1891年にイギリスのカール・ピアソンが使い始めた。',
      '階級の幅を変えると、山の形の見え方が変わる。細かすぎるとでこぼこし、粗すぎると形が分からなくなる。',
    ],
    visual: {
      scene: 'histogram-bins',
      instruction: '階級の幅を変えて、同じ30人の記録（例）の山の形の見え方を比べよう。',
      controls: [
        options('width', '階級の幅', 0.5, [0.5, 1, 2].map((value) => ({ value, label: `${value}秒` }))),
      ],
      formula: ({ width }) => {
        const bins = histogramBins(RUN_TIMES, Number(width))
        const most = Math.max(...bins.map((bin) => bin.count))
        const tops = bins.filter((bin) => bin.count === most).map((bin) => `${bin.from}\\sim${bin.to}`)
        return `\\text{最も多い階級}\\ ${tops.join(',\\ ')}\\ \\text{秒}\\ (${most}\\ \\text{人})`
      },
      insight: ({ width }) => {
        const W = Number(width)
        if (W === 0.5) return '幅0.5秒では、山はあるが、でこぼこも目立つ。細かいちがいまで見える。'
        if (W === 1) return '幅1秒では、8秒台から9秒台が高い山の形がはっきりする。'
        return '幅2秒では、区切りが粗すぎて、山の形がつかみにくい。'
      },
    },
    uses: [
      { emoji: '🏭', title: '工場の品質', text: '製品の重さや長さを度数分布にして、ばらつきが大きくなっていないかを見はる。' },
      { emoji: '📏', title: '体の成長の記録', text: '同じ年れいの人の身長の分布と比べて、成長の様子を見る。' },
    ],
    units: ['data1'],
    basics: ['b-distribution'],
  },
  {
    id: 'mh-cases',
    part: 'basic',
    theme: 'データの活用',
    emoji: '☯️',
    title: '起こり得る場合',
    headline: '2通りを6回くり返すと64通り——易と2進法',
    era: '古代の中国・1703年（ライプニッツ）',
    year: 1703,
    place: '中国・ドイツ・日本',
    people: ['ライプニッツ'],
    question: '起こり得る場合を、もれなく、重なりなく数えるにはどうすればよいか？',
    story: [
      '起こり得る場合をもれなく数えるには、順番に枝分かれさせた図（樹形図）や表を使う。1つのことが2通りで、それを6回くり返すと、$2\\times2\\times2\\times2\\times2\\times2=64$ 通りになる。',
      '中国の古い占いの本『易経』では、切れていない線（陽）と切れた線（陰）を6本重ねた64の形を使う。1本ごとに2通りなので、64通りになる。',
      '1703年、ドイツのライプニッツは、0と1だけで数を表す2進法を発表した。そして、易の64の形の並べ方の1つが、0から63までを2進法で書いた順と同じになっていることに注目した。',
      '日本の江戸時代には、「源氏香（げんじこう）」という楽しみがあった。5つの香りが同じか違うかの組み合わせを、『源氏物語』の巻の名前に当てはめる。組み合わせは全部で52通りある。',
    ],
    visual: {
      scene: 'binary-tree',
      instruction: '線の本数と形を変えて、樹形図の枝分かれと、形を2進法の数として読む方法を見よう。',
      controls: [
        range('n', '線の本数', 1, 6, 1, 3, (value) => `${value}本`),
        range('p', '形の番号', 0, 63, 1, 5),
      ],
      formula: ({ n, p }) => {
        const N = Number(n)
        const value = Math.min(Number(p), 2 ** N - 1)
        return `2^{${N}}=${2 ** N}\\ \\text{通り}\\qquad ${value.toString(2).padStart(N, '0')}_{(2)}=${value}`
      },
      insight: ({ n, p }) => {
        const N = Number(n)
        const value = Math.min(Number(p), 2 ** N - 1)
        const note = Number(p) > value ? `（${N}本の形は0〜${2 ** N - 1}番までなので、${value}番を表示）` : ''
        return `線が${N}本なら、1本ごとに2通りで${2 ** N}通り。いまの形を「陽＝1・陰＝0」と読むと、2進法の${value.toString(2).padStart(N, '0')}で${value}番。${note}`
      },
    },
    uses: [
      { emoji: '💻', title: 'コンピューターの1バイト', text: '0か1の2通りを8けた並べると $2^8=256$ 通り。コンピューターは、この組み合わせで文字や色を表す。' },
      { emoji: '⠿', title: '点字', text: '点字は6つの点が出ているかいないかの組み合わせで、$2^6=64$ 通り（点が1つもない形を含む）を作れる。' },
      { emoji: '🔢', title: '暗証番号', text: '0〜9の数字を4けた並べる暗証番号は $10\\times10\\times10\\times10=10000$ 通り。' },
    ],
    units: ['count'],
    basics: ['b-cases'],
  },
]
