// 入試演習（高校入試）：中2の単元。問題の形は src/lib/mathExam.js の冒頭を参照。
// 角の図は、問題の角の大きさから座標を計算して描く（図の角・長さは問題の条件どおり）。
import {
  boxplot, polar, rayMeet,
} from './figure-helpers.js'

const rad = (deg) => (deg * Math.PI) / 180
const SQRT3 = Math.sqrt(3)

// 平行線と角（くの字）：ℓ は y=3、m は y=0。P から見て ℓ 側が 40°、m 側が 35°。
const ANGLE3_P = [3.4, 1.2]
const ANGLE3_A = [ANGLE3_P[0] - (3 - ANGLE3_P[1]) / Math.tan(rad(40)), 3]
const ANGLE3_B = [ANGLE3_P[0] - ANGLE3_P[1] / Math.tan(rad(35)), 0]
// 三角形の外角：∠B=80°、∠C=50°（外角130°）。
const ANGLE4_A = rayMeet([0, 0], 80, [5, 0], 130)
// くさび形：正三角形ABCの中の点Dで、∠ABD=20°、∠ACD=25°。
const ANGLE5_D = rayMeet([0, 0], 40, [6, 0], 145)
// 紙テープの折り返し：上の辺 y=2、下の辺 y=0。折り目PQが上の辺と50°。
const FOLD_P = [3, 2]
const FOLD_Q = [3 + 2 / Math.tan(rad(50)), 0]
const FOLD_R = [3 + (2 * Math.cos(rad(100))) / Math.sin(rad(100)), 0]
// 角の二等分線の交点：∠B=70°、∠C=46°。
const ANGLE8_A = rayMeet([0, 0], 70, [6, 0], 134)
const ANGLE8_P = rayMeet([0, 0], 35, [6, 0], 157)
// 二等辺三角形（頂角36°）と底角の二等分線。
const GOLD_A = [2, 2 * Math.tan(rad(72))]
const GOLD_D = rayMeet([0, 0], 36, [4, 0], 108)
// 平行四辺形と角の二等分線。
const PARA_A = [3, 3 * SQRT3]
const PARA_D = [13, 3 * SQRT3]
const PARA_E = [9, 3 * SQRT3]
// 角の二等分線上の点から2辺への垂線。
const BISECT_P = polar(0, 0, 6, 30)
const BISECT_B = polar(0, 0, 6 * Math.cos(rad(30)), 60)
// 箱ひげ図。
const BOX3 = boxplot(0.8, [20, 35, 45, 60, 80], 0.35)
const BOX5 = [boxplot(3.4, [4, 6, 12, 16, 20], 0.3), boxplot(2.2, [4, 7, 10, 16, 20], 0.3), boxplot(1, [4, 7, 12, 16, 20], 0.3)]
const BOX30 = boxplot(0.8, [30, 50, 62, 75, 95], 0.35)
const BOX30_FIGURE = {
  label: '30人の得点の箱ひげ図。最小値30点、第1四分位数50点、中央値62点、第3四分位数75点、最大値95点',
  size: [320, 130],
  stretch: true,
  view: [18, 102, -0.6, 1.4],
  points: {},
  polygons: BOX30.polygons,
  segments: [...BOX30.segments, [[20, 0], [100, 0]], ...[20, 30, 40, 50, 60, 70, 80, 90, 100].map((x) => [[x, -0.05], [x, 0.05]])],
}
const BOX7 = [boxplot(2.2, [40, 55, 65, 70, 90], 0.3), boxplot(1, [45, 50, 60, 80, 85], 0.3)]
const ticks = (values, y, size = 10) => values.map((value) => ({ at: [value, y], text: String(value), size }))

// 平行線と2つの折れ目：ℓ は y=5、m は y=0。∠P=70°、∠Q=65°、上の角30°、下の角25°。
const BEND_P = polar(0.5, 5, 4, -30)
const BEND_Q = polar(...BEND_P, 3, 220)
const BEND_B = [BEND_Q[0] + BEND_Q[1] / Math.tan(rad(25)), 0]
// 長方形を対角線BDで折る：∠DBC=28°。
const DIAG_H = 6 * Math.tan(rad(28))
const DIAG_E = polar(0, 0, 6, 56)
const DIAG_F = [DIAG_H / Math.tan(rad(56)), DIAG_H]
// 正三角形ABCと、辺BC上の点Dからつくる正三角形ADE。
const TWIN_A = [3, 3 * SQRT3]
const TWIN_D = [2, 0]
const TWIN_E = (() => {
  const [vx, vy] = [TWIN_D[0] - TWIN_A[0], TWIN_D[1] - TWIN_A[1]]
  return [TWIN_A[0] + vx / 2 - (vy * SQRT3) / 2, TWIN_A[1] + (vx * SQRT3) / 2 + vy / 2]
})()
// 正方形ABCDの頂点Aを通る直線に、B・Dからひいた垂線BF・DG（BF=3、DG=5）。
const DROP = { A: [0, 0], B: [5, 3], D: [-3, 5], C: [2, 8], F: [5, 0], G: [-3, 0] }
const BOX_TIME = boxplot(1, [10, 20, 32, 45, 60])
const BOX_THREE = [boxplot(3, [8, 14, 18, 23, 30]), boxplot(2, [10, 16, 21, 25, 28]), boxplot(1, [12, 15, 19, 26, 32])]

export const MATH_EXAM_JUNIOR2 = {
  patterns: {
    calc2: [
      { id: 'poly', title: '多項式・単項式の計算' },
      { id: 'value', title: '式を簡単にしてから値を求める' },
      { id: 'transform', title: '等式の変形' },
      { id: 'proof', title: '文字式を使った説明' },
    ],
    simul: [
      { id: 'solve', title: '連立方程式を解く（加減法・代入法）' },
      { id: 'param', title: '解から係数を求める' },
      { id: 'word', title: '文章題（代金・速さ・割合）' },
    ],
    lin: [
      { id: 'formula', title: '一次関数の式を求める' },
      { id: 'rate', title: '変化の割合と変域' },
      { id: 'intersect', title: '2直線の交点' },
      { id: 'area', title: 'グラフと図形の面積' },
      { id: 'apply', title: '一次関数の利用' },
    ],
    angle: [
      { id: 'parallel', title: '平行線と角' },
      { id: 'fold', title: '折り返した図形の角' },
      { id: 'polygon', title: '多角形の内角と外角' },
      { id: 'triangle', title: '三角形の内角と外角' },
    ],
    congr: [
      { id: 'condition', title: '三角形の合同条件' },
      { id: 'proofstep', title: '証明の根拠' },
      { id: 'isosceles', title: '二等辺三角形の性質' },
      { id: 'parallelogram', title: '平行四辺形の性質と条件' },
    ],
    prob: [
      { id: 'dice', title: '2つのさいころ' },
      { id: 'coin', title: '硬貨を投げる' },
      { id: 'draw', title: '玉・カードを取り出す' },
      { id: 'arrange', title: '選び方と並べ方' },
      { id: 'apply', title: '図形・座標と確率' },
    ],
    data2: [
      { id: 'quartile', title: '四分位数を求める' },
      { id: 'iqr', title: '四分位範囲と範囲' },
      { id: 'boxplot', title: '箱ひげ図を読む' },
      { id: 'compare', title: '箱ひげ図で比べる' },
    ],
  },
  problems: [
    // ── 式の計算 ──
    {
      id: 'mx-calc2-01', unit: 'calc2', level: 'basic', pattern: 'poly',
      text: '次の計算をしなさい。',
      math: '(3a^2-2ab+b^2)-(a^2-5ab+4b^2)',
      parts: [{ answer: '[ア]a^2+[イ]ab-[ウ]b^2' }],
      boxes: { ア: 2, イ: 3, ウ: 3 },
      solution: [
        { text: 'かっこをはずす。', math: '3a^2-2ab+b^2-a^2+5ab-4b^2' },
        { text: '同類項をまとめる。', math: '2a^2+3ab-3b^2' },
      ],
      point: '多項式のひき算は、ひく式の各項の符号を変えて足す。',
      pitfall: '$-(-5ab)$ を $-5ab$ のままにしない。符号を変えると $+5ab$。',
    },
    {
      id: 'mx-calc2-02', unit: 'calc2', level: 'basic', pattern: 'poly',
      text: '次の計算をしなさい。',
      math: '12x^2y\\div(-4xy)\\times3y',
      parts: [{ answer: '[ア]xy' }],
      boxes: { ア: -9 },
      solution: [
        { text: 'わる式を分母にして、1つの分数にする。', math: '-\\dfrac{12x^2y\\times3y}{4xy}' },
        { text: '数と文字をそれぞれ約分する。', math: '-\\dfrac{36x^2y^2}{4xy}=-9xy' },
      ],
      point: 'かけ算とわり算がまざった単項式の計算は、1つの分数にまとめてから約分する。',
      pitfall: '左から順に $12x^2y\\div(-4xy)$ を計算したあと、$\\times3y$ を分母に入れない。$3y$ は分子にかかる。',
    },
    {
      id: 'mx-calc2-03', unit: 'calc2', level: 'basic', pattern: 'transform',
      text: '等式 $3x-2y=6$ を、$y$ について解きなさい。',
      parts: [{ answer: 'y=\\dfrac{[ア]}{[イ]}x-[ウ]' }],
      boxes: { ア: 3, イ: 2, ウ: 3 },
      solution: [
        { text: '$3x$ を移項する。', math: '-2y=-3x+6' },
        { text: '両辺を $-2$ でわる。', math: 'y=\\dfrac{3}{2}x-3' },
      ],
      point: '「$y$ について解く」は、$y=\\ \\cdots$ の形にすること。方程式を解くのと同じ手順で変形する。',
      pitfall: '両辺を $-2$ でわるとき、右辺の $6$ の符号も変わる。$6\\div(-2)=-3$。',
    },
    {
      id: 'mx-calc2-04', unit: 'calc2', level: 'basic', pattern: 'value',
      text: '$x=3,\\ y=-2$ のとき、$2(x-3y)-3(2x-y)$ の値を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: -6 },
      solution: [
        { text: '式を簡単にする。', math: '2x-6y-6x+3y=-4x-3y' },
        { text: '代入する。', math: '-4\\times3-3\\times(-2)=-12+6=-6' },
      ],
      point: '式を簡単にしてから代入すると、計算の量が減る。',
      pitfall: '$-3(2x-y)$ の $-y$ に $-3$ をかけると $+3y$。',
    },
    {
      id: 'mx-calc2-05', unit: 'calc2', level: 'standard', pattern: 'poly',
      text: '次の計算をしなさい。',
      math: '\\dfrac{2x-y}{3}-\\dfrac{x-3y}{4}',
      parts: [{ answer: '\\dfrac{[ア]x+[イ]y}{[ウ]}' }],
      boxes: { ア: 5, イ: 5, ウ: 12 },
      solution: [
        { text: '通分する。', math: '\\dfrac{4(2x-y)-3(x-3y)}{12}' },
        { text: '分子のかっこをはずしてまとめる。', math: '\\dfrac{8x-4y-3x+9y}{12}=\\dfrac{5x+5y}{12}' },
      ],
      point: '分数の形の式は、分子をかっこでくくって通分し、最後に約分できるか確かめる。',
      pitfall: '通分するとき、分母だけ $12$ にして分子に $4$ や $3$ をかけ忘れない。',
    },
    {
      id: 'mx-calc2-06', unit: 'calc2', level: 'standard', pattern: 'transform',
      text: '台形の面積の公式 $S=\\dfrac{1}{2}(a+b)h$ を、$a$ について解きなさい。',
      parts: [{ answer: 'a=\\dfrac{[ア]S}{h}-b' }],
      boxes: { ア: 2 },
      solution: [
        { text: '両辺を2倍する。', math: '2S=(a+b)h' },
        { text: '両辺を $h$ でわる。', math: '\\dfrac{2S}{h}=a+b' },
        { text: '$b$ を移項する。', math: 'a=\\dfrac{2S}{h}-b' },
      ],
      point: '公式の変形も、方程式と同じく「両辺に同じ数をかける・わる、移項する」でできる。',
      pitfall: '両辺を $h$ でわるとき、$a+b$ 全体がわられることに注意。$a$ だけをわらない。',
    },
    {
      id: 'mx-calc2-07', unit: 'calc2', level: 'standard', pattern: 'proof',
      text: '「連続する3つの整数の和は、3の倍数である」ことを説明する。いちばん小さい整数を $n$ とするとき、3つの整数の和を次の形に表しなさい。',
      parts: [{ answer: 'n+(n+1)+(n+2)=[ア]n+[イ]=[ウ](n+[エ])' }],
      boxes: { ア: 3, イ: 3, ウ: 3, エ: 1 },
      solution: [
        { text: '3つの整数の和を計算する。', math: 'n+(n+1)+(n+2)=3n+3' },
        { text: '3でくくる。$n+1$ は整数なので、$3(n+1)$ は3の倍数。', math: '3n+3=3(n+1)' },
      ],
      point: '「〜の倍数」を説明するには、「〜×（整数）」の形に変形する。',
      pitfall: '$3n+3$ で止めない。$3(n+1)$ とくくって、かっこの中が整数だと言えて説明が完成する。',
    },
    {
      id: 'mx-calc2-08', unit: 'calc2', level: 'standard', pattern: 'proof',
      text: '2けたの自然数の十の位の数を $a$、一の位の数を $b$ とする。この数と、十の位と一の位を入れかえた数について、次の式を完成させなさい。',
      parts: [
        { q: '2つの数の和', answer: '(10a+b)+(10b+a)=[ア](a+b)' },
        { q: '2つの数の差（もとの数－入れかえた数）', answer: '(10a+b)-(10b+a)=[イ](a-b)' },
      ],
      boxes: { ア: 11, イ: 9 },
      solution: [
        { text: '和を計算する。', math: '10a+b+10b+a=11a+11b=11(a+b)' },
        { text: '差を計算する。', math: '10a+b-10b-a=9a-9b=9(a-b)' },
        { text: '和は11の倍数、差は9の倍数になる。' },
      ],
      point: '位取りのある数は「$10a+b$」のように、位の値×数字で表す。',
      pitfall: '十の位が $a$ の数を $ab$ と書かない。$ab$ は $a\\times b$ の意味になる。',
    },

    // ── 連立方程式 ──
    {
      id: 'mx-simul-01', unit: 'simul', level: 'basic', pattern: 'solve',
      text: '次の連立方程式を解きなさい。',
      math: '\\begin{cases}3x+2y=7\\\\x-2y=5\\end{cases}',
      parts: [{ answer: 'x=[ア],\\quad y=[イ]' }],
      boxes: { ア: 3, イ: -1 },
      solution: [
        { text: '2つの式をたす（加減法）。', math: '4x=12,\\quad x=3' },
        { text: '$x-2y=5$ に代入する。', math: '3-2y=5,\\quad y=-1' },
      ],
      point: '係数の絶対値がそろっている文字は、たすかひくかで消せる。',
      pitfall: '代入したあとの $-2y=2$ を $y=1$ としない。両辺を $-2$ でわって $y=-1$。',
    },
    {
      id: 'mx-simul-02', unit: 'simul', level: 'basic', pattern: 'solve',
      text: '次の連立方程式を解きなさい。',
      math: '\\begin{cases}y=2x-5\\\\4x-3y=11\\end{cases}',
      parts: [{ answer: 'x=[ア],\\quad y=[イ]' }],
      boxes: { ア: 2, イ: -1 },
      solution: [
        { text: '代入する。', math: '4x-3(2x-5)=11' },
        { text: '解く。', math: '4x-6x+15=11,\\quad -2x=-4,\\quad x=2' },
        { text: '$y=2x-5$ に代入する。', math: 'y=2\\times2-5=-1' },
      ],
      point: '$y=\\cdots$ や $x=\\cdots$ の形の式があるときは、代入法が速い。',
      pitfall: '$-3(2x-5)$ を $-6x-15$ としない。$(-3)\\times(-5)=+15$。',
    },
    {
      id: 'mx-simul-03', unit: 'simul', level: 'basic', pattern: 'solve',
      text: '次の連立方程式を解きなさい。',
      math: '\\begin{cases}0.2x+0.3y=1.3\\\\\\dfrac{x}{2}-\\dfrac{y}{3}=0\\end{cases}',
      parts: [{ answer: 'x=[ア],\\quad y=[イ]' }],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: '係数を整数にする。', math: '2x+3y=13,\\qquad 3x-2y=0' },
        { text: '1つ目を2倍、2つ目を3倍してたす。', math: '4x+6y=26,\\ 9x-6y=0\\ \\Rightarrow\\ 13x=26,\\ x=2' },
        { text: '$3x-2y=0$ に代入する。', math: '6-2y=0,\\quad y=3' },
      ],
      point: '小数や分数の係数は、まず整数に直す。右辺にもかけ忘れないこと。',
      pitfall: '1つ目の式を10倍するとき、右辺の $1.3$ も $13$ にする。',
    },
    {
      id: 'mx-simul-04', unit: 'simul', level: 'basic', pattern: 'param',
      text: '$x,\\ y$ についての連立方程式 $\\begin{cases}ax+by=7\\\\bx+ay=8\\end{cases}$ の解が $x=2,\\ y=1$ であるとき、$a,\\ b$ の値を求めなさい。',
      parts: [{ answer: 'a=[ア],\\quad b=[イ]' }],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: '$x=2,\\ y=1$ を代入する。', math: '\\begin{cases}2a+b=7\\\\2b+a=8\\end{cases}' },
        { text: '1つ目を2倍して2つ目をひく。', math: '4a+2b-(a+2b)=14-8,\\quad 3a=6,\\quad a=2' },
        { text: '$2a+b=7$ に代入する。', math: 'b=3' },
      ],
      point: '解がわかっているときは、代入して係数についての連立方程式をつくる。',
      pitfall: '2つ目の式は $bx+ay$ なので、代入すると $2b+a$。$a$ と $b$ の位置を入れかえない。',
    },
    {
      id: 'mx-simul-05', unit: 'simul', level: 'standard', pattern: 'word',
      text: '1個120円のりんごと1個80円のみかんを合わせて15個買ったところ、代金の合計は1480円だった。りんごとみかんを、それぞれ何個買ったか。',
      parts: [{ answer: '\\text{りんご}\\ [ア]\\ \\text{個},\\quad\\text{みかん}\\ [イ]\\ \\text{個}' }],
      boxes: { ア: 7, イ: 8 },
      solution: [
        { text: '2つの式をつくる。', math: '\\begin{cases}x+y=15\\\\120x+80y=1480\\end{cases}' },
        { text: '2つ目の式を $40$ でわり、1つ目の式の2倍をひく。', math: '3x+2y=37,\\quad 3x+2y-(2x+2y)=37-30,\\quad x=7' },
        { text: '$y=15-7=8$。' },
      ],
      point: '文章題は「何が等しいか」を2つ見つけて、2つの式にする。',
      pitfall: '代金の式で、単価と個数を取りちがえない。りんごの代金は $120x$ 円。',
    },
    {
      id: 'mx-simul-06', unit: 'simul', level: 'standard', pattern: 'word',
      text: '家から学校まで $1500$ m ある。家から途中の公園までは分速 $60$ m で歩き、公園から学校までは分速 $150$ m で走ったところ、全部で16分かかった。家から公園まで、公園から学校までの道のりを求めなさい。',
      parts: [{ answer: '\\text{家から公園}\\ [ア]\\ \\text{m},\\quad\\text{公園から学校}\\ [イ]\\ \\text{m}' }],
      boxes: { ア: 600, イ: 900 },
      solution: [
        { text: '2つの式をつくる。', math: '\\begin{cases}x+y=1500\\\\\\dfrac{x}{60}+\\dfrac{y}{150}=16\\end{cases}' },
        { text: '2つ目の式を $300$ 倍する。', math: '5x+2y=4800' },
        { text: '1つ目の式の2倍をひく。', math: '3x=1800,\\quad x=600,\\quad y=900' },
      ],
      point: '速さの文章題は「道のり」と「時間」で式をつくる。表にまとめると整理しやすい。',
      pitfall: '時間の式を $60x+150y=16$ としない。時間は道のりを速さでわる。',
    },
    {
      id: 'mx-simul-07', unit: 'simul', level: 'standard', pattern: 'word',
      text: 'ある中学校の昨年の生徒数は、男女合わせて500人だった。今年は、昨年に比べて男子が $5$ % 減り、女子が $10$ % 増えたので、全体では5人増えた。今年の男子と女子の人数をそれぞれ求めなさい。',
      parts: [{ answer: '\\text{男子}\\ [ア]\\ \\text{人},\\quad\\text{女子}\\ [イ]\\ \\text{人}' }],
      boxes: { ア: 285, イ: 220 },
      solution: [
        { text: '昨年の人数で2つの式をつくる。', math: '\\begin{cases}x+y=500\\\\-\\dfrac{5}{100}x+\\dfrac{10}{100}y=5\\end{cases}' },
        { text: '2つ目の式を $20$ 倍する。', math: '-x+2y=100' },
        { text: '1つ目の式とたす。', math: '3y=600,\\quad y=200,\\quad x=300' },
        { text: '今年の人数を求める。', math: '300\\times0.95=285,\\qquad 200\\times1.1=220' },
      ],
      point: '割合の問題は、もとにする量（昨年の人数）を文字にするとよい。',
      pitfall: '昨年の人数 $300$ 人・$200$ 人を答えにしない。問われているのは今年の人数。',
    },
    {
      id: 'mx-simul-08', unit: 'simul', level: 'standard', pattern: 'param',
      text: '2つの連立方程式 $\\begin{cases}x+y=5\\\\ax+by=7\\end{cases}$ と $\\begin{cases}x-y=1\\\\bx+ay=8\\end{cases}$ が同じ解をもつとき、$a,\\ b$ の値を求めなさい。',
      parts: [{ answer: 'a=[ア],\\quad b=[イ]' }],
      boxes: { ア: 1, イ: 2 },
      solution: [
        { text: '$x+y=5$ と $x-y=1$ を解く。', math: 'x=3,\\quad y=2' },
        { text: '残りの2つの式に代入する。', math: '\\begin{cases}3a+2b=7\\\\3b+2a=8\\end{cases}' },
        { text: '解く。', math: '9a+6b-(4a+6b)=21-16,\\quad a=1,\\quad b=2' },
      ],
      point: '「同じ解をもつ」問題は、文字をふくまない式どうしを組みかえて、先に解を出す。',
      pitfall: 'はじめの組のまま解こうとしない。$a,\\ b$ が残ったままでは解けない。',
    },

    // ── 一次関数 ──
    {
      id: 'mx-lin-01', unit: 'lin', level: 'basic', pattern: 'formula',
      text: '2点 $(-1,\\ 5)$、$(3,\\ -3)$ を通る直線の式を求めなさい。',
      parts: [{ answer: 'y=[ア]x+[イ]' }],
      boxes: { ア: -2, イ: 3 },
      solution: [
        { text: '傾きを求める。', math: '\\dfrac{-3-5}{3-(-1)}=\\dfrac{-8}{4}=-2' },
        { text: '$y=-2x+b$ に $(-1,\\ 5)$ を代入する。', math: '5=2+b,\\quad b=3' },
      ],
      point: '2点を通る直線は「傾き → 切片」の順に求める。',
      pitfall: '傾きの分母と分子を逆にしない。$y$ の増加量が分子。',
    },
    {
      id: 'mx-lin-02', unit: 'lin', level: 'basic', pattern: 'rate',
      text: '一次関数 $y=-3x+2$ について答えなさい。',
      parts: [
        { q: '$x$ の値が $2$ から $5$ まで増加するときの、$y$ の増加量を求めなさい。', answer: '[ア]' },
        { q: '$x$ の変域が $-1\\leqq x\\leqq 3$ のとき、$y$ の変域を求めなさい。', answer: '[イ]\\leqq y\\leqq[ウ]' },
      ],
      boxes: { ア: -9, イ: -7, ウ: 5 },
      solution: [
        { text: '$x$ の増加量は $3$。', math: '-3\\times3=-9' },
        { text: '$x=-1$ のとき $y=5$、$x=3$ のとき $y=-7$。', math: '-7\\leqq y\\leqq5' },
      ],
      point: '一次関数の変化の割合は一定で、傾き $a$ に等しい。',
      pitfall: '増加量を $y$ の値そのもの（$x=5$ のときの $-13$）と取りちがえない。',
    },
    {
      id: 'mx-lin-03', unit: 'lin', level: 'basic', pattern: 'intersect',
      text: '2直線 $y=2x-1$ と $y=-x+5$ の交点の座標を求めなさい。',
      parts: [{ answer: '([ア],\\ [イ])' }],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: '$y$ を消す。', math: '2x-1=-x+5,\\quad 3x=6,\\quad x=2' },
        { text: '$y=2\\times2-1=3$。' },
      ],
      point: '2直線の交点の座標は、2つの式の連立方程式の解。',
      pitfall: '$x$ だけ求めて終わらない。交点は $(x,\\ y)$ の組で答える。',
    },
    {
      id: 'mx-lin-04', unit: 'lin', level: 'basic', pattern: 'formula',
      text: '直線 $y=3x-2$ に平行で、点 $(2,\\ 1)$ を通る直線の式を求めなさい。',
      parts: [{ answer: 'y=[ア]x-[イ]' }],
      boxes: { ア: 3, イ: 5 },
      solution: [
        { text: '傾きは $3$。$y=3x+b$ に $(2,\\ 1)$ を代入する。', math: '1=6+b,\\quad b=-5' },
        { text: 'よって', math: 'y=3x-5' },
      ],
      point: '平行 → 傾きが同じ。あとは通る1点で切片を決める。',
      pitfall: '切片まで同じ $-2$ にしない。切片が同じだと同じ直線になってしまう。',
    },
    {
      id: 'mx-lin-05', unit: 'lin', level: 'standard', pattern: 'area',
      text: '図のように、直線 $\\ell:\\ y=-x+6$ と直線 $m:\\ y=2x$ が点Aで交わり、直線 $\\ell$ と $x$ 軸が点Bで交わっている。原点をOとする。',
      figure: {
        label: '直線 y=-x+6 と直線 y=2x が点Aで交わり、直線 y=-x+6 がx軸と点Bで交わる。三角形OABに色がついている',
        size: [300, 250],
        view: [-1, 7.5, -1, 7.5],
        axes: { x: 'x', y: 'y' },
        points: { A: [2, 4], B: [6, 0] },
        labels: { A: 'ne', B: 's' },
        polygons: [{ pts: [[0, 0], 'A', 'B'], fill: true }],
        curves: [
          { fn: (x) => -x + 6, from: -0.5, to: 7, label: 'ℓ', at: 0.6 },
          { fn: (x) => 2 * x, from: -0.4, to: 3.5, label: 'm', at: 3.2 },
        ],
      },
      parts: [
        { q: '$\\triangle$OAB の面積を求めなさい。', answer: '[ア]' },
        { q: '原点Oを通り、$\\triangle$OAB の面積を2等分する直線の式を求めなさい。', answer: 'y=\\dfrac{[イ]}{[ウ]}x' },
      ],
      boxes: { ア: 12, イ: 1, ウ: 2 },
      solution: [
        { text: 'A：$-x+6=2x$ より $x=2$、$y=4$。B：$0=-x+6$ より $x=6$。' },
        { text: '面積。', math: '\\dfrac{1}{2}\\times6\\times4=12' },
        { text: 'ABの中点は $\\left(\\dfrac{2+6}{2},\\ \\dfrac{4+0}{2}\\right)=(4,\\ 2)$。原点とこの点を通る直線は', math: 'y=\\dfrac{1}{2}x' },
      ],
      point: '三角形の頂点を通って面積を2等分する直線は、向かい合う辺の中点を通る（底辺が半分になる）。',
      pitfall: '2等分する直線の傾きを、AやBの座標から直接とらない。通るのはABの中点。',
    },
    {
      id: 'mx-lin-06', unit: 'lin', level: 'standard', pattern: 'apply',
      text: 'Aさんは9時に家を出て、分速 $80$ m で歩いて図書館へ向かった。兄は9時10分に家を出て、同じ道を自転車で分速 $240$ m で追いかけた。図は、9時から $x$ 分後の家からの道のりを $y$ m として、2人の進み方をグラフに表したものである。兄がAさんに追いつくのは、9時何分で、家から何 m の地点か。',
      figure: {
        label: '横軸が9時からの時間（分）、縦軸が家からの道のり（m）。Aさんは原点から、兄は10分の点から、それぞれ直線で進むグラフ',
        size: [320, 230],
        stretch: true,
        view: [-4, 32, -350, 2700],
        axes: { x: 'x（分）', y: 'y（m）' },
        points: {},
        curves: [
          { fn: (x) => 80 * x, from: 0, to: 30, label: 'Aさん', at: 27 },
          { fn: (x) => 240 * (x - 10), from: 10, to: 20, label: '兄', at: 19 },
        ],
        texts: [...ticks([10, 20], -170, 10), { at: [-2.2, 800], text: '800', size: 10 }, { at: [-2.4, 1600], text: '1600', size: 10 }, { at: [-2.4, 2400], text: '2400', size: 10 }],
      },
      parts: [{ answer: '9\\text{時}\\ [ア]\\ \\text{分},\\quad\\text{家から}\\ [イ]\\ \\text{m}' }],
      boxes: { ア: 15, イ: 1200 },
      solution: [
        { text: '2つの式を等しくおく。', math: '80x=240(x-10)' },
        { text: '解く。', math: '80x=240x-2400,\\quad 160x=2400,\\quad x=15' },
        { text: '道のりは', math: 'y=80\\times15=1200' },
      ],
      point: '「追いつく」「出会う」は、グラフの交点。出発時刻のずれは、式の中の $x-10$ で表す。',
      pitfall: '兄の式を $y=240x$ としない。兄は10分おくれて出発するので、$x=10$ のとき $y=0$。',
    },
    {
      id: 'mx-lin-07', unit: 'lin', level: 'standard', pattern: 'area',
      text: '図のように、2点A$(1,\\ 4)$、B$(5,\\ 2)$ と原点Oがある。$y$ 軸上に原点と異なる点Pをとり、$\\triangle$PAB の面積が $\\triangle$OAB の面積と等しくなるようにする。点Pの $y$ 座標を求めなさい。',
      figure: {
        label: '点A(1,4)、点B(5,2)と原点Oを頂点とする三角形OAB',
        size: [280, 260],
        view: [-1, 6.5, -1, 10],
        axes: { x: 'x', y: 'y' },
        points: { A: [1, 4], B: [5, 2] },
        labels: { A: 'n', B: 'ne' },
        polygons: [{ pts: [[0, 0], 'A', 'B'], fill: true }],
      },
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 9 },
      solution: [
        { text: '直線ABの式を求める。傾きは $\\dfrac{2-4}{5-1}=-\\dfrac12$。', math: 'y=-\\dfrac{1}{2}x+\\dfrac{9}{2}' },
        { text: '直線ABと $y$ 軸の交点は C$\\left(0,\\ \\dfrac92\\right)$。OからABまでと、PからABまでの高さを等しくするには、CP＝COとなる反対側にPをとる。' },
        { text: 'Pの $y$ 座標は', math: '\\dfrac{9}{2}+\\dfrac{9}{2}=9' },
      ],
      point: '底辺が共通の三角形は、高さが等しいと面積が等しい（等積変形）。平行線や対称な位置を使う。',
      pitfall: 'Oを通りABに平行な直線と $y$ 軸の交点はO自身。もう1つの答えは、ABの反対側にある。',
    },
    {
      id: 'mx-lin-08', unit: 'lin', level: 'standard', pattern: 'apply',
      text: 'ある月の電気料金は、Aプランが「基本料金1000円＋使用量1 kWhあたり20円」、Bプランが「基本料金400円＋使用量1 kWhあたり30円」である。',
      parts: [
        { q: '2つのプランの料金が等しくなるのは、使用量が何 kWh のときか。', answer: '[ア]\\ \\text{kWh}' },
        { q: '使用量が $100$ kWh のとき、安い方のプランの料金は何円か。', answer: '[イ]\\ \\text{円}' },
      ],
      boxes: { ア: 60, イ: 3000 },
      solution: [
        { text: '等しくおく。', math: '20x+1000=30x+400,\\quad 10x=600,\\quad x=60' },
        { text: '$x=100$ のとき、A：$20\\times100+1000=3000$、B：$30\\times100+400=3400$。安いのはAで $3000$ 円。' },
      ],
      point: '料金の比べは、一次関数のグラフの交点を境に、どちらが安いかが入れかわる。',
      pitfall: '基本料金が安いBがいつも安いとは限らない。使用量が交点をこえると逆になる。',
    },

    // ── 平行線と角 ──
    {
      id: 'mx-angle-01', unit: 'angle', level: 'basic', pattern: 'polygon',
      text: '正十二角形について答えなさい。',
      parts: [
        { q: '内角の和', answer: '[ア]^\\circ' },
        { q: '1つの内角の大きさ', answer: '[イ]^\\circ' },
      ],
      boxes: { ア: 1800, イ: 150 },
      solution: [
        { text: '内角の和。', math: '180^\\circ\\times(12-2)=1800^\\circ' },
        { text: '1つの内角。', math: '1800^\\circ\\div12=150^\\circ' },
      ],
      point: '正多角形の1つの内角は、$180^\\circ$ から1つの外角（$360^\\circ\\div n$）をひいても求められる。',
      pitfall: '内角の和を $180^\\circ\\times12$ としない。$n$ 角形は $(n-2)$ 個の三角形に分けられる。',
    },
    {
      id: 'mx-angle-02', unit: 'angle', level: 'basic', pattern: 'polygon',
      text: '1つの外角が $24^\\circ$ である正多角形は、正何角形か。',
      parts: [{ answer: '\\text{正}[ア]\\text{角形}' }],
      boxes: { ア: 15 },
      solution: [
        { text: '多角形の外角の和は、何角形でも $360^\\circ$。正多角形では、どの外角も等しい。' },
        { text: '外角の和を、1つの外角でわる。', math: '360^\\circ\\div24^\\circ=15' },
      ],
      point: '外角の和がいつも $360^\\circ$ であることを使うと、正多角形の角の数がすぐわかる。',
      pitfall: '内角の和の式に $24^\\circ$ を入れない。$24^\\circ$ は外角。',
    },
    {
      id: 'mx-angle-03', unit: 'angle', level: 'basic', pattern: 'parallel',
      text: '図で、$\\ell\\parallel m$ のとき、$\\angle x$ の大きさを求めなさい。',
      figure: {
        label: '平行な2直線ℓとmの間に点Pがあり、ℓ上の点AとPを結ぶ線がℓと40度、m上の点BとPを結ぶ線がmと35度をつくる。角APBがx',
        size: [300, 200],
        view: [-1.2, 5.6, -0.8, 3.8],
        points: { A: ANGLE3_A, P: ANGLE3_P, B: ANGLE3_B },
        labels: { A: 'n', P: 'e', B: 's' },
        segments: [[[-1, 3], [5.4, 3]], [[-1, 0], [5.4, 0]], ['A', 'P'], ['P', 'B']],
        angles: [
          { at: 'A', from: [5.4, 3], to: 'P', label: '40°', r: 22 },
          { at: 'B', from: [5.4, 0], to: 'P', label: '35°', r: 22 },
          { at: 'P', from: 'A', to: 'B', label: 'x', r: 16 },
        ],
        texts: [{ at: [5.2, 3.35], text: 'ℓ' }, { at: [5.2, 0.35], text: 'm' }],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 75 },
      solution: [
        { text: 'Pを通り $\\ell$ に平行な直線をひくと、$\\angle x$ はその直線で上下2つに分かれる。' },
        { text: '上の角は $\\ell$ との錯角で $40^\\circ$、下の角は $m$ との錯角で $35^\\circ$。', math: '\\angle x=40^\\circ+35^\\circ=75^\\circ' },
      ],
      point: '折れ曲がった線（くの字）では、へこんだ角＝両側の錯角の和。補助線は平行線をひく。',
      pitfall: '$40^\\circ$ と $35^\\circ$ の差をとらない。補助線で上下に分けた2つの角を足したものが $\\angle x$。',
    },
    {
      id: 'mx-angle-04', unit: 'angle', level: 'basic', pattern: 'triangle',
      text: '図の $\\triangle$ABC で、辺BCをCの方へのばした。$\\angle$A$=50^\\circ$、$\\angle$ACDの大きさが $130^\\circ$ のとき、$\\angle x$ の大きさを求めなさい。',
      figure: {
        label: '三角形ABCで、辺BCをCの先へのばした点をDとする。角Aが50度、角ACDが130度、角Bがx',
        size: [300, 210],
        view: [-0.8, 7.6, -0.8, 5.6],
        points: { A: ANGLE4_A, B: [0, 0], C: [5, 0], D: [7.2, 0] },
        labels: { A: 'n', B: 'sw', C: 's', D: 's' },
        segments: [['A', 'B'], ['B', 'D'], ['A', 'C']],
        angles: [
          { at: 'A', from: 'B', to: 'C', label: '50°', r: 20 },
          { at: 'C', from: 'A', to: 'D', label: '130°', r: 18 },
          { at: 'B', from: 'C', to: 'A', label: 'x', r: 18 },
        ],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 80 },
      solution: [
        { text: '外角の性質より', math: '\\angle\\text{ACD}=\\angle\\text{A}+\\angle x' },
        { text: '代入する。', math: '130^\\circ=50^\\circ+\\angle x,\\quad\\angle x=80^\\circ' },
      ],
      point: '三角形の外角＝となりにない2つの内角の和。内角の和 $180^\\circ$ から求めるより速い。',
      pitfall: '$\\angle$ACB（$50^\\circ$）と取りちがえない。$\\angle$ACB$=180^\\circ-130^\\circ=50^\\circ$ で、$x$ はBの角。',
    },
    {
      id: 'mx-angle-05', unit: 'angle', level: 'standard', pattern: 'triangle',
      text: '図のように、正三角形ABCの内部に点Dをとる。$\\angle$ABD$=20^\\circ$、$\\angle$ACD$=25^\\circ$ のとき、$\\angle x=\\angle$BDC の大きさを求めなさい。',
      figure: {
        label: '正三角形ABCの内部の点DとB、Cを結んだ図。角ABDが20度、角ACDが25度、角BDCがx',
        size: [260, 240],
        view: [-0.8, 6.8, -0.8, 6],
        points: { A: [3, 3 * SQRT3], B: [0, 0], C: [6, 0], D: ANGLE5_D },
        labels: { A: 'n', B: 'sw', C: 'se', D: 'n' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['B', 'D'], ['D', 'C']],
        angles: [
          { at: 'B', from: 'A', to: 'D', label: '20°', r: 30 },
          { at: 'C', from: 'D', to: 'A', label: '25°', r: 30 },
          { at: 'D', from: 'B', to: 'C', label: 'x', r: 14 },
        ],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 105 },
      solution: [
        { text: '$\\angle$DBC$=60^\\circ-20^\\circ=40^\\circ$、$\\angle$DCB$=60^\\circ-25^\\circ=35^\\circ$。' },
        { text: '$\\triangle$DBC の内角の和より', math: '\\angle x=180^\\circ-40^\\circ-35^\\circ=105^\\circ' },
        { text: '「$\\angle x=\\angle$A$+20^\\circ+25^\\circ$」（くさび形の角）とも一致する。', math: '60^\\circ+20^\\circ+25^\\circ=105^\\circ' },
      ],
      point: 'くさび形（ブーメランの形）では、へこんだ所の角 $\\angle$BDC＝残りの3つの角（$\\angle$A・$\\angle$ABD・$\\angle$ACD）の和。',
      pitfall: '$20^\\circ+25^\\circ=45^\\circ$ を答えにしない。$\\angle$A の $60^\\circ$ も足す。',
    },
    {
      id: 'mx-angle-06', unit: 'angle', level: 'standard', pattern: 'fold',
      text: '図のように、幅が一定の紙テープを、線分PQを折り目として折り返した。折り目PQとテープの上の辺がつくる角が $50^\\circ$ のとき、折り返した辺PRとテープの下の辺がつくる $\\angle x$ の大きさを求めなさい。',
      figure: {
        label: '平行な2本の辺をもつ紙テープを、上の辺の点Pと下の辺の点Qを結ぶ折り目で折り返した図。折り返した辺PRが下の辺と点Rで交わる。折り目と上の辺の角が50度、角PRQがx',
        size: [320, 170],
        view: [0, 7, -0.8, 2.8],
        points: { P: FOLD_P, Q: FOLD_Q, R: FOLD_R },
        labels: { P: 'n', Q: 's', R: 's' },
        polygons: [{ pts: ['P', 'R', 'Q'], fill: true }],
        segments: [[[0.2, 2], [6.8, 2]], [[0.2, 0], [6.8, 0]], ['P', 'Q', { dash: true }], ['P', 'R']],
        angles: [
          { at: 'P', from: [6.8, 2], to: 'Q', label: '50°', r: 26 },
          { at: 'R', from: 'Q', to: 'P', label: 'x', r: 18 },
        ],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 80 },
      solution: [
        { text: '折り返しで、$\\angle$QPR＝$50^\\circ$（折り目をはさむ角が等しい）。' },
        { text: '上の辺の右側からPRまでの角は $50^\\circ+50^\\circ=100^\\circ$。上の辺と下の辺は平行なので、同側内角の和は $180^\\circ$。', math: '\\angle x=180^\\circ-100^\\circ=80^\\circ' },
      ],
      point: '折り返しの問題は「折り目の両側の角が等しい」と「平行線の角」を組み合わせる。',
      pitfall: '$\\angle x$ を $50^\\circ$ としない。折り返した辺は、上の辺から $100^\\circ$ 回った向きにある。',
    },
    {
      id: 'mx-angle-07', unit: 'angle', level: 'standard', pattern: 'polygon',
      text: '内角の和が $1440^\\circ$ の多角形について答えなさい。',
      parts: [
        { q: '何角形か。', answer: '[ア]\\ \\text{角形}' },
        { q: '対角線は全部で何本あるか。', answer: '[イ]\\ \\text{本}' },
      ],
      boxes: { ア: 10, イ: 35 },
      solution: [
        { text: '$n$ を求める。', math: '180(n-2)=1440,\\quad n-2=8,\\quad n=10' },
        { text: '1つの頂点から $10-3=7$ 本。10個の頂点で数えると同じ対角線を2回ずつ数えるので', math: '\\dfrac{10\\times7}{2}=35' },
      ],
      point: '$n$ 角形の対角線の本数は $\\dfrac{n(n-3)}{2}$。',
      pitfall: '$10\\times7=70$ 本としない。対角線ABとBAは同じ1本なので、2でわる。',
    },
    {
      id: 'mx-angle-08', unit: 'angle', level: 'standard', pattern: 'triangle',
      text: '図の $\\triangle$ABC で、$\\angle$B と $\\angle$C の二等分線の交点をPとする。$\\angle$A$=64^\\circ$ のとき、$\\angle x=\\angle$BPC の大きさを求めなさい。',
      figure: {
        label: '三角形ABCで、角Bの二等分線と角Cの二等分線が点Pで交わる。角Aが64度、角BPCがx。角Bの半分をa、角Cの半分をbで示す',
        size: [280, 230],
        view: [-0.8, 6.8, -0.8, 5.6],
        points: { A: ANGLE8_A, B: [0, 0], C: [6, 0], P: ANGLE8_P },
        labels: { A: 'n', B: 'sw', C: 'se', P: 'n' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['B', 'P'], ['P', 'C']],
        angles: [
          { at: 'A', from: 'B', to: 'C', label: '64°', r: 18 },
          { at: 'B', from: 'C', to: 'P', label: 'a', r: 26 },
          { at: 'B', from: 'P', to: 'A', label: 'a', r: 34 },
          { at: 'C', from: 'P', to: 'B', label: 'b', r: 26 },
          { at: 'C', from: 'A', to: 'P', label: 'b', r: 34 },
          { at: 'P', from: 'B', to: 'C', label: 'x', r: 14 },
        ],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 122 },
      solution: [
        { text: '$\\triangle$ABC の内角の和より', math: '2a+2b=180^\\circ-64^\\circ=116^\\circ,\\quad a+b=58^\\circ' },
        { text: '$\\triangle$PBC の内角の和より', math: '\\angle x=180^\\circ-(a+b)=180^\\circ-58^\\circ=122^\\circ' },
      ],
      point: '二等分線の交点の角は $90^\\circ+\\dfrac12\\angle\\text{A}$ になる。$a+b$ をひとまとまりで求めるのがこつ。',
      pitfall: '$\\angle$B、$\\angle$C を1つずつ求めようとしない。わかるのは和の $a+b$ だけで十分。',
    },

    // ── 合同と証明 ──
    {
      id: 'mx-congr-01', unit: 'congr', level: 'basic', pattern: 'condition',
      text: '$\\triangle$ABC と $\\triangle$DEF で、AB＝DE、BC＝EF、$\\angle$B＝$\\angle$E である。このとき使える三角形の合同条件を、⓪〜②から1つ選びなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 2 },
      choices: {
        ア: {
          options: ['3組の辺がそれぞれ等しい', '1組の辺とその両端の角がそれぞれ等しい', '2組の辺とその間の角がそれぞれ等しい'],
          notes: [
            '3組の辺が等しいことを言うには、CA＝FD もわかっている必要がある。この問題でわかっているのは2組の辺だけ。',
            'この条件には、1組の辺と、その辺の両はしにある2つの角が必要。わかっている角は $\\angle$B と $\\angle$E の1組だけ。',
            'AB、BC と、その間にある $\\angle$B がそれぞれ DE、EF、$\\angle$E に等しい。「2組の辺とその間の角」にあたる。',
          ],
        },
      },
      solution: [
        { text: 'わかっているのは、2組の辺（AB＝DE、BC＝EF）と1組の角（$\\angle$B＝$\\angle$E）。' },
        { text: '$\\angle$B は辺ABと辺BCにはさまれた角なので、「2組の辺とその間の角がそれぞれ等しい」。' },
      ],
      point: '合同条件は、等しい辺・角の数だけでなく、角が辺の「間」にあるか「両端」にあるかで決まる。',
      pitfall: '2組の辺と「間でない」角が等しくても、合同とは限らない。角の位置を必ず確かめる。',
    },
    {
      id: 'mx-congr-02', unit: 'congr', level: 'basic', pattern: 'isosceles',
      text: '図の $\\triangle$ABC は、AB＝AC の二等辺三角形で、$\\angle$A$=40^\\circ$ である。$\\angle x=\\angle$B の大きさを求めなさい。',
      figure: {
        label: 'AB=ACの二等辺三角形ABC。頂角Aが40度、底角Bがx',
        size: [220, 240],
        view: [-0.8, 4.8, -0.8, 6.2],
        points: { A: [2, 2 * Math.tan(rad(70))], B: [0, 0], C: [4, 0] },
        labels: { A: 'n', B: 'sw', C: 'se' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        ticks: [{ seg: ['A', 'B'], n: 1 }, { seg: ['A', 'C'], n: 1 }],
        angles: [
          { at: 'A', from: 'B', to: 'C', label: '40°', r: 20 },
          { at: 'B', from: 'C', to: 'A', label: 'x', r: 18 },
        ],
      },
      parts: [{ answer: '\\angle x=[ア]^\\circ' }],
      boxes: { ア: 70 },
      solution: [
        { text: 'AB＝AC なので、底角 $\\angle$B と $\\angle$C は等しい。2つの底角の和は', math: '180^\\circ-40^\\circ=140^\\circ' },
        { text: '2でわる。', math: '\\angle x=140^\\circ\\div2=70^\\circ' },
      ],
      point: '二等辺三角形では、等しい辺の向かいにある2つの角（底角）が等しい。',
      pitfall: '頂角と底角を取りちがえない。等しい2辺にはさまれた角が頂角。',
    },
    {
      id: 'mx-congr-03', unit: 'congr', level: 'basic', pattern: 'parallelogram',
      text: '四角形ABCDが次の条件を満たすとき、いつでも平行四辺形になるとはいえないものを、⓪〜③から1つ選びなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 1 },
      choices: {
        ア: {
          options: [
            '2組の対辺がそれぞれ平行である',
            '1組の対辺が平行で、もう1組の対辺が等しい',
            '2組の対角がそれぞれ等しい',
            '対角線がそれぞれの中点で交わる',
          ],
          notes: [
            '平行四辺形の定義そのもの。いつでも平行四辺形になる。',
            '等脚台形（上底と下底が平行で、残りの2辺が等しい台形）もこの条件を満たす。平行四辺形になるとはいえない。',
            '平行四辺形になるための条件の1つ。いつでも平行四辺形になる。',
            '平行四辺形になるための条件の1つ。対角線が互いに他を2等分すれば平行四辺形。',
          ],
        },
      },
      solution: [
        { text: '⓪・②・③は、平行四辺形になるための条件そのもの。' },
        { text: '①は、「1組の対辺が平行で長さも等しい」ではない。上底と下底が平行で、脚の長さが等しい等脚台形は①を満たすが、平行四辺形ではない。' },
      ],
      point: '「1組の対辺が平行でその長さが等しい」なら平行四辺形。平行な辺と等しい辺が別の組だと成り立たない。',
      pitfall: '条件の言葉が似ていても、どの辺が平行でどの辺が等しいかで結論が変わる。反例（等脚台形）を思いうかべる。',
    },
    {
      id: 'mx-congr-04', unit: 'congr', level: 'basic', pattern: 'parallelogram',
      text: '図の平行四辺形ABCDで、$\\angle$A$=110^\\circ$、AB$=5$ cm、BC$=8$ cm である。',
      figure: {
        label: '平行四辺形ABCD。角Aが110度、ABが5cm、BCが8cm',
        size: [300, 180],
        view: [-0.8, 10.6, -0.8, 5.6],
        points: { A: polar(0, 0, 5, 70), B: [0, 0], C: [8, 0], D: [8 + 5 * Math.cos(rad(70)), 5 * Math.sin(rad(70))] },
        labels: { A: 'nw', B: 'sw', C: 'se', D: 'ne' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }],
        angles: [
          { at: 'A', from: 'D', to: 'B', label: '110°', r: 18 },
          { at: 'B', from: 'C', to: 'A', label: 'x', r: 18 },
        ],
        texts: [{ at: ['A', 'B'], text: '5 cm' }, { at: ['B', 'C'], text: '8 cm' }],
      },
      parts: [
        { q: '$\\angle x=\\angle$B の大きさを求めなさい。', answer: '\\angle x=[ア]^\\circ' },
        { q: '平行四辺形ABCDの周の長さを求めなさい。', answer: '[イ]\\ \\text{cm}' },
      ],
      boxes: { ア: 70, イ: 26 },
      solution: [
        { text: 'AD$\\parallel$BC なので、$\\angle$A＋$\\angle$B$=180^\\circ$。', math: '\\angle x=180^\\circ-110^\\circ=70^\\circ' },
        { text: 'CD＝AB＝5 cm、AD＝BC＝8 cm。', math: '(5+8)\\times2=26' },
      ],
      point: '平行四辺形の性質：対辺が等しい・対角が等しい・となり合う角の和が $180^\\circ$・対角線が中点で交わる。',
      pitfall: '$\\angle$B を $\\angle$A と同じ $110^\\circ$ としない。等しいのは向かい合う角（$\\angle$A＝$\\angle$C）。',
    },
    {
      id: 'mx-congr-05', unit: 'congr', level: 'standard', pattern: 'proofstep',
      text: '図で、AB$\\parallel$DC、線分ACとBDの交点をOとし、AO＝COである。$\\triangle$OAB$\\equiv\\triangle$OCD を次のように証明した。［ア］〜［ウ］にあてはまるものを、それぞれの選択肢から選びなさい。',
      math: '\\begin{array}{l}\\triangle\\text{OAB と }\\triangle\\text{OCD で}\\\\\\text{仮定より AO＝CO}\\ \\cdots\\text{①}\\\\\\angle\\text{OAB}=\\angle\\text{OCD}\\ （［ア］）\\cdots\\text{②}\\\\\\angle\\text{AOB}=\\angle\\text{COD}\\ （［イ］）\\cdots\\text{③}\\\\\\text{①②③より、［ウ］がそれぞれ等しいので}\\\\\\triangle\\text{OAB}\\equiv\\triangle\\text{OCD}\\end{array}',
      figure: {
        label: '平行な線分ABとDCがあり、線分ACとBDが点Oで交わる。AOとCOが等しい',
        size: [280, 180],
        view: [-0.8, 6.8, -0.8, 3.8],
        points: { A: [0, 3], B: [5, 3], C: [6, 0], D: [1, 0], O: [3, 1.5] },
        labels: { A: 'nw', B: 'ne', C: 'se', D: 'sw', O: 'e' },
        segments: [['A', 'B'], ['D', 'C'], ['A', 'C'], ['B', 'D']],
        ticks: [{ seg: ['A', 'O'], n: 1 }, { seg: ['O', 'C'], n: 1 }],
      },
      parts: [
        { q: '［ア］', answer: '[ア]' },
        { q: '［イ］', answer: '[イ]' },
        { q: '［ウ］', answer: '[ウ]' },
      ],
      boxes: { ア: 1, イ: 2, ウ: 1 },
      choices: {
        ア: {
          options: ['対頂角', '平行線の錯角', '平行線の同位角'],
          notes: [
            '対頂角は、2直線が交わってできる向かい合う角。$\\angle$OAB と $\\angle$OCD は交点Oの角ではない。',
            'AB$\\parallel$DC で、直線ACに対して反対側にある角どうし。平行線の錯角は等しい。',
            '同位角は、平行線と交わる直線に対して同じ側・同じ位置にある角。$\\angle$OAB と $\\angle$OCD は反対側にあるので錯角。',
          ],
        },
        イ: {
          options: ['平行線の錯角', '二等辺三角形の底角', '対頂角'],
          notes: [
            '$\\angle$AOB と $\\angle$COD は、平行線ABとDCがつくる角ではなく、ACとBDの交点Oの角。',
            '$\\triangle$OAB も $\\triangle$OCD も、二等辺三角形とはいえない。',
            '直線ACとBDが点Oで交わってできる、向かい合う角。対頂角は等しい。',
          ],
        },
        ウ: {
          options: ['2組の辺とその間の角', '1組の辺とその両端の角', '3組の辺'],
          notes: [
            '等しいとわかった辺は AO＝CO の1組だけなので、この条件は使えない。',
            '辺AOとCO、その両端の角（Aの角とOの角、Cの角とOの角）がそれぞれ等しい。',
            '等しいとわかった辺は1組だけで、3組の辺はそろっていない。',
          ],
        },
      },
      solution: [
        { text: '②：AB$\\parallel$DC なので、直線ACでできる錯角 $\\angle$OAB と $\\angle$OCD は等しい。' },
        { text: '③：直線ACとBDの交点Oにできる対頂角 $\\angle$AOB と $\\angle$COD は等しい。' },
        { text: '①の辺AO（CO）の両端の角が②③なので、「1組の辺とその両端の角がそれぞれ等しい」。' },
      ],
      point: '証明では、等しい理由（仮定・平行線の角・対頂角など）を1つずつ書き、最後に合同条件へまとめる。',
      pitfall: '錯角と同位角を取りちがえない。平行線の間で「Z」の形になるのが錯角。',
    },
    {
      id: 'mx-congr-06', unit: 'congr', level: 'standard', pattern: 'isosceles',
      text: '図の $\\triangle$ABC は、AB＝AC、$\\angle$A$=36^\\circ$ の二等辺三角形である。$\\angle$B の二等分線と辺ACの交点をDとする。BC$=4$ cm のとき、BDとADの長さを求めなさい。',
      figure: {
        label: 'AB=AC、頂角36度の二等辺三角形ABC。角Bの二等分線が辺ACと点Dで交わる。BCが4cm',
        size: [220, 250],
        view: [-0.8, 4.8, -0.8, 6.8],
        points: { A: GOLD_A, B: [0, 0], C: [4, 0], D: GOLD_D },
        labels: { A: 'n', B: 'sw', C: 'se', D: 'e' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['B', 'D']],
        angles: [{ at: 'A', from: 'B', to: 'C', label: '36°', r: 26 }],
        texts: [{ at: ['B', 'C'], text: '4 cm' }],
      },
      parts: [
        { q: 'BD', answer: '[ア]\\ \\text{cm}' },
        { q: 'AD', answer: '[イ]\\ \\text{cm}' },
      ],
      boxes: { ア: 4, イ: 4 },
      solution: [
        { text: '$\\angle$B＝$\\angle$C＝$72^\\circ$。二等分して $\\angle$ABD＝$\\angle$DBC＝$36^\\circ$。$\\triangle$DBC で $\\angle$BDC$=180^\\circ-36^\\circ-72^\\circ=72^\\circ$。' },
        { text: '$\\triangle$BCD は $\\angle$C＝$\\angle$BDC＝$72^\\circ$ の二等辺三角形なので、BD＝BC＝4 cm。' },
        { text: '$\\triangle$ABD は $\\angle$A＝$\\angle$ABD＝$36^\\circ$ の二等辺三角形なので、AD＝BD＝4 cm。' },
      ],
      point: '「2つの角が等しい三角形は二等辺三角形」を使うと、角から長さがわかる。',
      pitfall: 'BDとADを、BCと関係のない長さだと思いこまない。角を全部書きこむと、二等辺三角形が2つ見つかる。',
    },
    {
      id: 'mx-congr-07', unit: 'congr', level: 'standard', pattern: 'parallelogram',
      text: '図の平行四辺形ABCDで、AB$=6$ cm、AD$=10$ cm である。$\\angle$ABC の二等分線と辺ADの交点をEとするとき、AEとEDの長さを求めなさい。',
      figure: {
        label: '平行四辺形ABCD。角ABCの二等分線が辺ADと点Eで交わる。ABが6cm、ADが10cm',
        size: [320, 180],
        view: [-0.8, 13.8, -0.8, 6],
        points: { A: PARA_A, B: [0, 0], C: [10, 0], D: PARA_D, E: PARA_E },
        labels: { A: 'nw', B: 'sw', C: 'se', D: 'ne', E: 'n' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }],
        segments: [['B', 'E']],
        texts: [{ at: ['A', 'B'], text: '6 cm' }, { at: ['B', 'C'], text: '10 cm' }],
      },
      parts: [
        { q: 'AE', answer: '[ア]\\ \\text{cm}' },
        { q: 'ED', answer: '[イ]\\ \\text{cm}' },
      ],
      boxes: { ア: 6, イ: 4 },
      solution: [
        { text: 'AD$\\parallel$BC より $\\angle$AEB＝$\\angle$EBC（錯角）。BEは二等分線なので $\\angle$ABE＝$\\angle$EBC。' },
        { text: 'よって $\\angle$ABE＝$\\angle$AEB で、$\\triangle$ABE は AB＝AE の二等辺三角形。AE$=6$ cm。' },
        { text: 'AD＝BC＝10 cm なので', math: '\\text{ED}=10-6=4' },
      ],
      point: '平行線と角の二等分線が出てきたら、二等辺三角形ができていないかを探す。',
      pitfall: 'EがADの中点だと決めつけない。長さは二等辺三角形から決まる。',
    },
    {
      id: 'mx-congr-08', unit: 'congr', level: 'standard', pattern: 'condition',
      text: '図のように、$\\angle$XOY の二等分線上の点Pから、半直線OX、OYにそれぞれ垂線PA、PBをひいた。',
      figure: {
        label: '角XOYの二等分線上の点Pから、OXへ垂線PA、OYへ垂線PBをひいた図',
        size: [280, 220],
        view: [-0.6, 7.4, -0.8, 5.6],
        points: { O: [0, 0], P: BISECT_P, A: [BISECT_P[0], 0], B: BISECT_B },
        labels: { O: 'sw', P: 'e', A: 's', B: 'nw' },
        segments: [['O', [7.2, 0]], ['O', polar(0, 0, 6.4, 60)], ['O', 'P', { dash: true }], ['P', 'A'], ['P', 'B']],
        rights: [{ at: 'A', from: 'O', to: 'P' }, { at: 'B', from: 'O', to: 'P' }],
        texts: [{ at: [7.2, 0.35], text: 'X' }, { at: polar(0, 0, 6.7, 62), text: 'Y' }],
      },
      parts: [
        { q: '$\\triangle$POA$\\equiv\\triangle$POB を示すのに使う合同条件を、⓪〜②から1つ選びなさい。', answer: '[ア]' },
        { q: 'PA$=3$ cm のとき、PBの長さを求めなさい。', answer: '[イ]\\ \\text{cm}' },
      ],
      boxes: { ア: 1, イ: 3 },
      choices: {
        ア: {
          options: ['斜辺と他の1辺がそれぞれ等しい', '斜辺と1つの鋭角がそれぞれ等しい', '2組の辺とその間の角がそれぞれ等しい'],
          notes: [
            '等しいとわかっている辺は、斜辺OPだけ。PA＝PB はこれから示すことなので、使えない。',
            '$\\angle$PAO＝$\\angle$PBO$=90^\\circ$ の直角三角形で、斜辺OPが共通、$\\angle$POA＝$\\angle$POB（二等分線）。',
            'わかっている辺は斜辺OPの1組だけで、2組の辺はそろっていない。',
          ],
        },
      },
      solution: [
        { text: '$\\triangle$POA と $\\triangle$POB は、$\\angle$PAO＝$\\angle$PBO$=90^\\circ$ の直角三角形。' },
        { text: '斜辺OPは共通、OPは二等分線なので $\\angle$POA＝$\\angle$POB。よって「斜辺と1つの鋭角がそれぞれ等しい」。' },
        { text: '合同な図形の対応する辺は等しいので、PB＝PA＝3 cm。' },
      ],
      point: '直角三角形は、斜辺をふくむ2つの条件だけで合同がいえる。',
      pitfall: '証明したいこと（PA＝PB）を、証明の途中の根拠に使わない。',
    },

    // ── 確率 ──
    {
      id: 'mx-prob-01', unit: 'prob', level: 'basic', pattern: 'dice',
      text: '大小2つのさいころを同時に投げるとき、出た目の数の和が7になる確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 1, イ: 6 },
      solution: [
        { text: '和が7になるのは (1,6)(2,5)(3,4)(4,3)(5,2)(6,1) の6通り。' },
        { text: '確率は', math: '\\dfrac{6}{36}=\\dfrac{1}{6}' },
      ],
      point: '2つのさいころは、表（6×6のます目）にすると数えもれがない。',
      pitfall: '(1,6) と (6,1) を同じものとして数えない。大小2つのさいころは区別する。',
    },
    {
      id: 'mx-prob-02', unit: 'prob', level: 'basic', pattern: 'coin',
      text: '3枚の硬貨を同時に投げるとき、2枚が表で1枚が裏になる確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 3, イ: 8 },
      solution: [
        { text: '出方は全部で $8$ 通り。' },
        { text: '1枚だけが裏になるのは、裏になる硬貨の選び方で3通り。', math: '\\dfrac{3}{8}' },
      ],
      point: '硬貨も区別して数える。樹形図をかくと全体が見える。',
      pitfall: '「表3枚・表2枚・表1枚・表0枚」の4通りで考えて $\\dfrac14$ としない。それぞれの起こりやすさはちがう。',
    },
    {
      id: 'mx-prob-03', unit: 'prob', level: 'basic', pattern: 'draw',
      text: '赤玉3個と白玉2個が入った袋から、同時に2個の玉を取り出すとき、2個とも赤玉である確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 3, イ: 10 },
      solution: [
        { text: '5個から2個を選ぶ組は', math: '\\dfrac{5\\times4}{2}=10\\ \\text{通り}' },
        { text: '2個とも赤玉の組は $\\{r_1,r_2\\},\\{r_1,r_3\\},\\{r_2,r_3\\}$ の3通り。', math: '\\dfrac{3}{10}' },
      ],
      point: '同じ色の玉も区別して数える。「同時に取り出す」は順番を考えない組で数える。',
      pitfall: '「赤と赤・赤と白・白と白」の3通りで $\\dfrac13$ としない。それぞれの起こりやすさがちがう。',
    },
    {
      id: 'mx-prob-04', unit: 'prob', level: 'basic', pattern: 'arrange',
      text: 'A、B、C、Dの4人の中から、くじで代表を2人選ぶとき、Aが選ばれる確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 1, イ: 2 },
      solution: [
        { text: '選び方は AB, AC, AD, BC, BD, CD の6通り。' },
        { text: 'Aが入るのは AB, AC, AD の3通り。', math: '\\dfrac{3}{6}=\\dfrac{1}{2}' },
      ],
      point: '「選ぶ」は組み合わせ（順番なし）、「並べる」は順列（順番あり）。',
      pitfall: 'AB と BA を別々に数えない。代表2人を選ぶだけなので、順番は関係ない。',
    },
    {
      id: 'mx-prob-05', unit: 'prob', level: 'standard', pattern: 'dice',
      text: '大小2つのさいころを同時に投げ、大きいさいころの出た目の数を $a$、小さいさいころの出た目の数を $b$ とする。$\\dfrac{b}{a}$ が整数になる確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 7, イ: 18 },
      solution: [
        { text: '$a=1$：6通り、$a=2$：$b=2,4,6$ の3通り、$a=3$：$b=3,6$ の2通り、$a=4,5,6$：それぞれ1通り。' },
        { text: '合計は $6+3+2+1+1+1=14$ 通り。', math: '\\dfrac{14}{36}=\\dfrac{7}{18}' },
      ],
      point: '条件に合う場合は、一方の値を固定して、もう一方を数えると整理しやすい。',
      pitfall: '$a=1$ のときを忘れない。$b$ がどの目でも $\\dfrac{b}{1}$ は整数。',
    },
    {
      id: 'mx-prob-06', unit: 'prob', level: 'standard', pattern: 'draw',
      text: '1、2、3、4、5の数字を1つずつ書いた5枚のカードから、1枚ずつ続けて2枚取り出す（取り出したカードはもどさない）。1枚目の数字を十の位、2枚目の数字を一の位として2けたの整数をつくるとき、その整数が3の倍数になる確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 2, イ: 5 },
      solution: [
        { text: 'できる整数は $5\\times4=20$ 通り。' },
        { text: '2枚の和が3の倍数になる組は $\\{1,2\\},\\{1,5\\},\\{2,4\\},\\{4,5\\}$ の4組。それぞれ並べ方が2通りで8通り（12, 21, 15, 51, 24, 42, 45, 54）。', math: '\\dfrac{8}{20}=\\dfrac{2}{5}' },
      ],
      point: '「続けて取り出す」は順番のある並べ方。倍数の判定法（3の倍数は各位の和）を組み合わせる。',
      pitfall: '同じカードを2回使う 33 などを数えない。取り出したカードはもどさない。',
    },
    {
      id: 'mx-prob-07', unit: 'prob', level: 'standard', pattern: 'apply',
      text: '1つのさいころを2回投げ、1回目に出た目の数を $a$、2回目に出た目の数を $b$ とする。点 P$(a,\\ b)$ が、関数 $y=\\dfrac{12}{x}$ のグラフ上にある確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 1, イ: 9 },
      solution: [
        { text: '$ab=12$ となるのは (2,6)(3,4)(4,3)(6,2) の4通り。' },
        { text: '確率は', math: '\\dfrac{4}{36}=\\dfrac{1}{9}' },
      ],
      point: '「グラフ上にある」は「式に代入して成り立つ」と読みかえる。',
      pitfall: '(1,12) や (12,1) は、さいころの目にないので数えない。',
    },
    {
      id: 'mx-prob-08', unit: 'prob', level: 'standard', pattern: 'apply',
      text: '図のような正方形ABCDの頂点Aに点Pがある。1つのさいころを2回投げ、出た目の数の和だけ、点Pを A→B→C→D→A→… の順に頂点から頂点へ動かす。点Pが頂点Cで止まる確率を求めなさい。',
      figure: {
        label: '正方形ABCD。Aが左下、Bが右下、Cが右上、Dが左上で、点PはAにある',
        size: [200, 190],
        view: [-0.6, 2.6, -0.6, 2.6],
        points: { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2] },
        labels: { A: 'sw', B: 'se', C: 'ne', D: 'nw' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }],
        texts: [{ at: [0.35, 0.3], text: 'P', size: 12 }],
      },
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 1, イ: 4 },
      solution: [
        { text: '目の和は2〜12。Cに止まるのは和が 2、6、10 のとき。' },
        { text: '和が2：1通り、6：5通り、10：3通りで、合計9通り。', math: '\\dfrac{9}{36}=\\dfrac{1}{4}' },
      ],
      point: '周期的に動く問題は、「何でわった余り」で止まる位置が決まるかを見つける。',
      pitfall: '和が2のときだけを数えない。1周（4つ）ごとに同じ頂点へもどる。',
    },

    // ── 箱ひげ図 ──
    {
      id: 'mx-data2-01', unit: 'data2', level: 'basic', pattern: 'quartile',
      text: '次のデータは、9人の生徒が1か月に読んだ本の冊数である。第1四分位数、第2四分位数（中央値）、第3四分位数を求めなさい。',
      math: '12,\\ 4,\\ 9,\\ 18,\\ 6,\\ 2,\\ 14,\\ 7,\\ 11\\ \\text{（冊）}',
      parts: [{ answer: '\\text{第1}\\ [ア],\\quad\\text{第2}\\ [イ],\\quad\\text{第3}\\ [ウ]' }],
      boxes: { ア: 5, イ: 9, ウ: 13 },
      solution: [
        { text: '並べかえる。', math: '2,\\ 4,\\ 6,\\ 7,\\ \\underline{9},\\ 11,\\ 12,\\ 14,\\ 18' },
        { text: '前半 $2,4,6,7$ の中央値は $\\dfrac{4+6}{2}=5$、後半 $11,12,14,18$ の中央値は $\\dfrac{12+14}{2}=13$。' },
      ],
      point: 'データが奇数個のときは、中央値そのものを前半にも後半にも入れずに四分位数を求める。',
      pitfall: '並べかえずに、書かれた順のまん中をとらない。',
    },
    {
      id: 'mx-data2-02', unit: 'data2', level: 'basic', pattern: 'iqr',
      text: '次のデータは、10人の生徒のゲームの得点である。四分位範囲と範囲を求めなさい。',
      math: '20,\\ 15,\\ 26,\\ 12,\\ 18,\\ 30,\\ 21,\\ 17,\\ 25,\\ 23\\ \\text{（点）}',
      parts: [
        { q: '四分位範囲', answer: '[ア]\\ \\text{点}' },
        { q: '範囲', answer: '[イ]\\ \\text{点}' },
      ],
      boxes: { ア: 8, イ: 18 },
      solution: [
        { text: '並べかえる。', math: '12,\\ 15,\\ 17,\\ 18,\\ 20\\ \\big|\\ 21,\\ 23,\\ 25,\\ 26,\\ 30' },
        { text: '第1四分位数は前半の中央値 $17$、第3四分位数は後半の中央値 $25$。', math: '25-17=8' },
        { text: '範囲は', math: '30-12=18' },
      ],
      point: '四分位範囲は、まん中のおよそ半分のデータの散らばり。極端な値の影響を受けにくい。',
      pitfall: '四分位範囲と範囲を取りちがえない。範囲は最大値と最小値の差。',
    },
    {
      id: 'mx-data2-03', unit: 'data2', level: 'basic', pattern: 'boxplot',
      text: '図は、あるクラスの小テストの得点を箱ひげ図に表したものである。中央値と四分位範囲を読みとりなさい。',
      figure: {
        label: '箱ひげ図。最小値20点、第1四分位数35点、中央値45点、第3四分位数60点、最大値80点',
        size: [320, 130],
        stretch: true,
        view: [8, 94, -0.6, 1.4],
        points: {},
        ...BOX3,
        segments: [...BOX3.segments, [[10, 0], [90, 0]], ...[10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => [[x, -0.05], [x, 0.05]])],
        texts: ticks([10, 20, 30, 40, 50, 60, 70, 80, 90], -0.3),
      },
      parts: [
        { q: '中央値', answer: '[ア]\\ \\text{点}' },
        { q: '四分位範囲', answer: '[イ]\\ \\text{点}' },
      ],
      boxes: { ア: 45, イ: 25 },
      solution: [
        { text: '箱の中の線は $45$ 点。' },
        { text: '箱の左はしは $35$ 点、右はしは $60$ 点。', math: '60-35=25' },
      ],
      point: '箱ひげ図は「最小値・第1四分位数・中央値・第3四分位数・最大値」の5つの値を表す。',
      pitfall: '四分位範囲をひげの長さ（最大値－最小値＝範囲）と取りちがえない。',
    },
    {
      id: 'mx-data2-04', unit: 'data2', level: 'basic', pattern: 'boxplot',
      text: '図は、30人のテストの得点を箱ひげ図に表したもので、最小値30点、第1四分位数50点、中央値62点、第3四分位数75点、最大値95点である。正しいものを⓪〜②から1つ選びなさい。',
      figure: { ...BOX30_FIGURE, texts: ticks([20, 30, 40, 50, 60, 70, 80, 90, 100], -0.3) },
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 2 },
      choices: {
        ア: {
          options: ['四分位範囲は45点である', '中央値は62.5点である', '範囲は65点である'],
          notes: [
            '四分位範囲は第3四分位数－第1四分位数で $75-50=25$ 点。45点は第3四分位数－最小値。',
            '箱ひげ図の中央値は62点と読みとれる。62.5点になる理由はない。',
            '範囲は最大値－最小値で、$95-30=65$ 点。',
          ],
        },
      },
      solution: [
        { text: '範囲は $95-30=65$ 点、四分位範囲は $75-50=25$ 点、中央値は62点。' },
        { text: '正しいのは②。' },
      ],
      point: '範囲と四分位範囲は、どちらもデータの散らばりを表す。どの2つの値の差かを覚えておく。',
      pitfall: '「範囲」と「四分位範囲」を同じものとしない。',
    },
    {
      id: 'mx-data2-05', unit: 'data2', level: 'standard', pattern: 'quartile',
      text: '次の11個のデータを表した箱ひげ図として正しいものを、図の⓪〜②から1つ選びなさい。',
      math: '4,\\ 6,\\ 7,\\ 9,\\ 10,\\ 12,\\ 13,\\ 15,\\ 16,\\ 18,\\ 20',
      figure: {
        label: '3つの箱ひげ図⓪①②。⓪は第1四分位数6・中央値12・第3四分位数16、①は第1四分位数7・中央値10・第3四分位数16、②は第1四分位数7・中央値12・第3四分位数16。どれも最小値4、最大値20',
        size: [320, 210],
        stretch: true,
        view: [0, 23, -0.5, 4],
        points: {},
        polygons: BOX5.flatMap((box) => box.polygons),
        segments: [...BOX5.flatMap((box) => box.segments), [[2, 0], [22, 0]], ...[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map((x) => [[x, -0.05], [x, 0.05]])],
        texts: [...ticks([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], -0.3), { at: [1, 3.4], text: '⓪' }, { at: [1, 2.2], text: '①' }, { at: [1, 1], text: '②' }],
      },
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 2 },
      choices: {
        ア: {
          options: ['⓪の箱ひげ図', '①の箱ひげ図', '②の箱ひげ図'],
          notes: [
            '第1四分位数が6になっている。前半5個 $4,6,7,9,10$ の中央値は7なので合わない。',
            '中央値が10になっている。11個の中央値は6番目の12なので合わない。',
            '最小値4、第1四分位数7、中央値12、第3四分位数16、最大値20がすべて合っている。',
          ],
        },
      },
      solution: [
        { text: '中央値は6番目の $12$。前半 $4,6,7,9,10$ の中央値 $7$ が第1四分位数、後半 $13,15,16,18,20$ の中央値 $16$ が第3四分位数。' },
        { text: '最小値4・7・12・16・最大値20の箱ひげ図は②。' },
      ],
      point: '箱ひげ図を選ぶ問題は、先に5つの値を計算してから、図の目もりと1つずつ照らし合わせる。',
      pitfall: '箱の両はしだけ見て決めない。中央値の線の位置もちがうことがある。',
    },
    {
      id: 'mx-data2-06', unit: 'data2', level: 'standard', pattern: 'boxplot',
      text: '図は、30人のテストの得点を箱ひげ図に表したもので、最小値30点、第1四分位数50点、中央値62点、第3四分位数75点、最大値95点である。得点はすべて整数である。',
      figure: { ...BOX30_FIGURE, texts: ticks([20, 30, 40, 50, 60, 70, 80, 90, 100], -0.3) },
      parts: [
        { q: '50点以下の生徒は、少なくとも何人いるか。', answer: '[ア]\\ \\text{人}' },
        { q: '62点以上の生徒は、少なくとも何人いるか。', answer: '[イ]\\ \\text{人}' },
      ],
      boxes: { ア: 8, イ: 15 },
      solution: [
        { text: '前半15人（1〜15番目）の中央値は8番目。第1四分位数が50点なので、8番目は50点で、1〜8番目の8人は50点以下。' },
        { text: '中央値62点は15番目と16番目の平均。16番目は62点以上なので、16〜30番目の15人は62点以上。' },
      ],
      point: '四分位数が「何番目の値か」を考えると、箱ひげ図から人数についていえることがわかる。',
      pitfall: '「50点以下は全体の4分の1」だから7.5人としない。何番目の値かで考えると、少なくとも8人いる。',
    },
    {
      id: 'mx-data2-07', unit: 'data2', level: 'standard', pattern: 'compare',
      text: '図は、A組とB組のテストの得点を箱ひげ図に表したものである。',
      figure: {
        label: 'A組とB組の箱ひげ図。A組は最小値40・第1四分位数55・中央値65・第3四分位数70・最大値90、B組は最小値45・第1四分位数50・中央値60・第3四分位数80・最大値85',
        size: [320, 170],
        stretch: true,
        view: [26, 96, -0.5, 2.8],
        points: {},
        polygons: BOX7.flatMap((box) => box.polygons),
        segments: [...BOX7.flatMap((box) => box.segments), [[35, 0], [95, 0]], ...[40, 50, 60, 70, 80, 90].map((x) => [[x, -0.05], [x, 0.05]])],
        texts: [...ticks([40, 50, 60, 70, 80, 90], -0.3), { at: [30, 2.2], text: 'A組' }, { at: [30, 1], text: 'B組' }],
      },
      parts: [
        { q: '正しいものを、⓪〜②から1つ選びなさい。', answer: '[ア]' },
        { q: 'B組の四分位範囲を求めなさい。', answer: '[イ]\\ \\text{点}' },
      ],
      boxes: { ア: 1, イ: 30 },
      choices: {
        ア: {
          options: ['範囲が大きいのはB組である', '四分位範囲が大きいのはB組である', '中央値が大きいのはB組である'],
          notes: [
            '範囲はA組 $90-40=50$ 点、B組 $85-45=40$ 点。大きいのはA組。',
            '四分位範囲はA組 $70-55=15$ 点、B組 $80-50=30$ 点。大きいのはB組。',
            '中央値はA組65点、B組60点。大きいのはA組。',
          ],
        },
      },
      solution: [
        { text: '範囲：A組50点、B組40点。四分位範囲：A組15点、B組30点。中央値：A組65点、B組60点。' },
        { text: '正しいのは①。B組の四分位範囲は', math: '80-50=30' },
      ],
      point: '2つの集団を比べるときは、中央値（真ん中）と四分位範囲（まん中の半分の広がり）を見る。',
      pitfall: 'ひげの長さだけで散らばりを比べない。極端な値があると範囲は大きくなる。',
    },
    {
      id: 'mx-data2-08', unit: 'data2', level: 'standard', pattern: 'quartile',
      text: '次の8個のデータは小さい順に並んでいて、$a$ は整数である。このデータの中央値が $9$ のとき、$a$ の値と第3四分位数を求めなさい。',
      math: '3,\\ 5,\\ 7,\\ a,\\ 10,\\ 12,\\ 14,\\ 16',
      parts: [{ answer: 'a=[ア],\\quad\\text{第3四分位数}\\ [イ]' }],
      boxes: { ア: 8, イ: 13 },
      solution: [
        { text: '中央値は4番目と5番目の平均。', math: '\\dfrac{a+10}{2}=9,\\quad a=8' },
        { text: '後半 $10,\\ 12,\\ 14,\\ 16$ の中央値。', math: '\\dfrac{12+14}{2}=13' },
      ],
      point: '偶数個のデータでは、中央値・四分位数が「2つの値の平均」になることが多い。',
      pitfall: '中央値を4番目の $a$ そのものとしない。8個のときは4番目と5番目の平均。',
    },

    // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
    {
      id: 'mx-calc2-09', unit: 'calc2', level: 'standard', pattern: 'poly',
      text: '次の計算をしなさい。',
      math: '\\dfrac{3}{4}x^2y\\div\\left(-\\dfrac{1}{8}xy^2\\right)\\times2y^2',
      parts: [
        { answer: '[ア]xy' },
      ],
      boxes: { ア: -12 },
      solution: [
        { text: 'わる式を逆数にして、かけ算に直す。', math: '\\dfrac{3x^2y}{4}\\times\\left(-\\dfrac{8}{xy^2}\\right)\\times2y^2' },
        { text: '符号、数、文字の順に計算する。', math: '-\\dfrac{3\\times8\\times2}{4}\\times\\dfrac{x^2y\\times y^2}{xy^2}=-12xy' },
      ],
      point: '分数でわるときは、文字もふくめて全体の逆数をかける。$-\\dfrac{1}{8}xy^2=-\\dfrac{xy^2}{8}$ の逆数は $-\\dfrac{8}{xy^2}$。',
      pitfall: '逆数にするのはわる式だけ。あとの $2y^2$ はそのままかける。',
    },
    {
      id: 'mx-calc2-10', unit: 'calc2', level: 'basic', pattern: 'value',
      text: '$a=-2,\\ b=5$ のとき、$(8a^2b-12ab^2)\\div4ab$ の値を求めなさい。',
      parts: [
        { answer: '[ア]' },
      ],
      boxes: { ア: -19 },
      solution: [
        { text: '先に式を簡単にする。', math: '\\dfrac{8a^2b}{4ab}-\\dfrac{12ab^2}{4ab}=2a-3b' },
        { text: '$a=-2,\\ b=5$ を代入する。', math: '2\\times(-2)-3\\times5=-19' },
      ],
      point: '代入する前に式を簡単にすると、計算が少なくてすむ。',
      pitfall: 'わり算は、かっこの中の2つの項の両方にする。',
    },
    {
      id: 'mx-calc2-11', unit: 'calc2', level: 'basic', pattern: 'transform',
      text: '等式 $m=\\dfrac{2a+b}{5}$ を、$a$ について解きなさい。',
      parts: [
        { answer: 'a=\\dfrac{[ア]m-b}{[イ]}' },
      ],
      boxes: { ア: 5, イ: 2 },
      solution: [
        { text: '両辺に $5$ をかけて分母をはらう。', math: '5m=2a+b' },
        { text: '$b$ を移項して、$2$ でわる。', math: '2a=5m-b,\\quad a=\\dfrac{5m-b}{2}' },
      ],
      point: '「$a$ について解く」とは、$a=\\cdots$ の形にすること。ほかの文字は数と同じように扱う。',
      pitfall: '最後に $2$ でわるとき、右辺全体をわる。$5m$ だけをわらない。',
    },
    {
      id: 'mx-calc2-12', unit: 'calc2', level: 'standard', pattern: 'proof',
      text: '$1122$ や $5500$ のように、千の位と百の位の数が同じで、十の位と一の位の数も同じである4けたの自然数を考える。千の位と百の位の数を $a$、十の位と一の位の数を $b$ とする。',
      parts: [
        { q: 'この4けたの自然数を $a,\\ b$ を使って表し、$11$ の倍数であることがわかる形に変形しなさい。', answer: '[ア]a+[イ]b=11([ウ]a+b)' },
        { q: 'この形の自然数のうち、$9$ の倍数は何個あるか。', answer: '[エ]\\ \\text{個}' },
      ],
      boxes: { ア: 1100, イ: 11, ウ: 100, エ: 10 },
      solution: [
        { text: '各位の数から式をつくる。', math: '1000a+100a+10b+b=1100a+11b=11(100a+b)' },
        { text: '$100a+b$ は整数なので、$11$ の倍数である。' },
        { text: '$9$ の倍数になるのは、各位の数の和 $2(a+b)$ が $9$ の倍数、つまり $a+b=9$ または $18$ のとき。', math: '9+1=10\\ \\text{（個）}' },
      ],
      point: '$11$ の倍数であることを示すには、$11\\times$（整数）の形に変形する。',
      pitfall: '$a$ は千の位の数なので $0$ にならない。$b$ は $0$ でもよい。',
    },
    {
      id: 'mx-simul-09', unit: 'simul', level: 'standard', pattern: 'solve',
      text: '次の方程式を解きなさい。',
      math: '2x+3y+6=3x+2y-1=5',
      parts: [
        { answer: 'x=[ア],\\quad y=[イ]' },
      ],
      boxes: { ア: 4, イ: -3 },
      solution: [
        { text: '$A=B=C$ の形は、2つの式に分けて連立方程式にする。', math: '\\begin{cases}2x+3y+6=5\\\\3x+2y-1=5\\end{cases}' },
        { text: '整理する。', math: '\\begin{cases}2x+3y=-1\\\\3x+2y=6\\end{cases}' },
        { text: '係数をそろえて、$x$ を消す。', math: '(6x+9y)-(6x+4y)=-3-12,\\quad5y=-15,\\quad y=-3' },
        { text: '$y=-3$ を代入して $x$ を求める。', math: '2x-9=-1,\\quad x=4' },
      ],
      point: '$A=B=C$ の形の方程式は、$A=C$ と $B=C$ のように、簡単な $C$ を2回使って分ける。',
      pitfall: '$A=B$ と $A=B$ のように、同じ式を2回使わない。',
    },
    {
      id: 'mx-simul-10', unit: 'simul', level: 'standard', pattern: 'param',
      text: 'ノートに、次の連立方程式と、その解が書いてある。ところが、インクがついて、［ア］と［イ］の数が見えなくなった。もとの数を求めなさい。',
      math: '\\begin{cases}3x-y=11\\\\x+2y=\\text{［ア］}\\end{cases}\\qquad\\text{解は}\\ x=4,\\ y=\\text{［イ］}',
      parts: [
        { q: '［ア］', answer: '[ア]' },
        { q: '［イ］', answer: '[イ]' },
      ],
      boxes: { ア: 6, イ: 1 },
      solution: [
        { text: '数がすべてわかっている上の式に $x=4$ を代入する。', math: '12-y=11,\\quad y=1' },
        { text: '$x=4,\\ y=1$ を下の式に代入する。', math: '4+2\\times1=6' },
      ],
      point: '連立方程式の解は、どちらの式にもあてはまる。数がそろっている式から先に使う。',
      pitfall: '下の式から始めると、わからない数が2つ残って求められない。',
    },
    {
      id: 'mx-simul-11', unit: 'simul', level: 'standard', pattern: 'word',
      text: 'ある選手が、バスケットボールの試合で2点シュートと3点シュートを合わせて $30$ 本打った。2点シュートは打った本数の $60$ ％、3点シュートは打った本数の $30$ ％が成功し、得点は合わせて $33$ 点だった。2点シュートと3点シュートを、それぞれ何本打ったか。',
      parts: [
        { answer: '\\text{2点}\\ [ア]\\ \\text{本},\\quad\\text{3点}\\ [イ]\\ \\text{本}' },
      ],
      boxes: { ア: 20, イ: 10 },
      solution: [
        { text: '打った本数を、2点 $x$ 本、3点 $y$ 本とする。', math: 'x+y=30' },
        { text: '得点は（1本の点）×（成功した本数）。', math: '2\\times0.6x+3\\times0.3y=33' },
        { text: '整理して解く。', math: '\\begin{cases}x+y=30\\\\4x+3y=110\\end{cases}\\quad x=20,\\ y=10' },
      ],
      point: '「打った本数」と「成功した本数」を区別する。成功した本数は、打った本数×成功した割合。',
      pitfall: '得点の式に、打った本数をそのまま使って $2x+3y=33$ としない。',
    },
    {
      id: 'mx-lin-09', unit: 'lin', level: 'standard', pattern: 'formula',
      text: '3点 $(-2,\\ 7)$、$(4,\\ -5)$、$(a,\\ 1)$ が一直線上にある。',
      parts: [
        { q: 'この直線の式を求めなさい。', answer: 'y=[ア]x+[イ]' },
        { q: '$a$ の値を求めなさい。', answer: 'a=[ウ]' },
      ],
      boxes: { ア: -2, イ: 3, ウ: 1 },
      solution: [
        { text: '2点から傾きを求める。', math: '\\dfrac{-5-7}{4-(-2)}=-2' },
        { text: '$y=-2x+b$ に $(-2,\\ 7)$ を代入する。', math: '7=4+b,\\quad b=3' },
        { text: '$y=1$ を代入する。', math: '1=-2a+3,\\quad a=1' },
      ],
      point: '3点が一直線上にあるとは、2点を通る直線の上に、残りの1点もあるということ。',
      pitfall: '傾きは（$y$ の増加量）÷（$x$ の増加量）。上下を逆にしない。',
    },
    {
      id: 'mx-lin-10', unit: 'lin', level: 'standard', pattern: 'rate',
      text: '一次関数 $y=ax+b$ について、$x$ の変域が $-2\\leqq x\\leqq4$ のとき、$y$ の変域は $-5\\leqq y\\leqq13$ である。ただし、$a<0$ とする。$a,\\ b$ の値を求めなさい。',
      parts: [
        { answer: 'a=[ア],\\quad b=[イ]' },
      ],
      boxes: { ア: -3, イ: 7 },
      solution: [
        { text: '$a<0$ なので、$x$ がふえると $y$ は減る。$x=-2$ のとき $y=13$、$x=4$ のとき $y=-5$。' },
        { text: '2点 $(-2,\\ 13)$、$(4,\\ -5)$ を通る直線の式を求める。', math: 'a=\\dfrac{-5-13}{4-(-2)}=-3,\\quad b=13-6=7' },
      ],
      point: '傾きが負のときは、$x$ の小さい方のはしで $y$ が最大、大きい方のはしで $y$ が最小になる。',
      pitfall: '$a<0$ を見落として、$x=-2$ と $y=-5$ を組み合わせない。',
    },
    {
      id: 'mx-lin-11', unit: 'lin', level: 'standard', pattern: 'intersect',
      text: '2点A$(2,\\ 7)$、B$(4,\\ 3)$ がある。直線 $y=ax+1$ が線分AB（両はしをふくむ）と交わるとき、$a$ のとる値の範囲を求めなさい。',
      figure: {
        label: '点A(2,7)と点B(4,3)を結ぶ線分と、点(0,1)を通りA、Bをそれぞれ通る2本の直線',
        size: [240, 280],
        view: [-1.2, 6, -1, 8],
        axes: true,
        points: { A: [2, 7], B: [4, 3], P: [0, 1] },
        hide: ['P'],
        labels: { A: 'e', B: 'se' },
        segments: [['A', 'B'], ['P', 'A', { dash: true }], ['P', 'B', { dash: true }]],
        texts: [{ at: [-0.4, 1.1], text: '1' }],
      },
      parts: [
        { answer: '\\dfrac{1}{[ア]}\\leqq a\\leqq[イ]' },
      ],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: '直線 $y=ax+1$ は、$a$ の値に関係なく点 $(0,\\ 1)$ を通る。' },
        { text: 'Aを通るときとBを通るときの傾きを求める。', math: '7=2a+1\\Rightarrow a=3,\\quad3=4a+1\\Rightarrow a=\\dfrac{1}{2}' },
        { text: 'その間の傾きなら線分ABと交わる。', math: '\\dfrac{1}{2}\\leqq a\\leqq3' },
      ],
      point: '切片が決まっている直線は、1点を中心に回る。線分の両はしを通るときが境目になる。',
      pitfall: 'A、Bの一方だけを調べて終わらない。傾きの小さい方と大きい方の両方が必要。',
    },
    {
      id: 'mx-lin-12', unit: 'lin', level: 'standard', pattern: 'area',
      text: '図のように、直線 $\\ell:\\ y=-\\dfrac{1}{2}x+6$ が、$x$ 軸と点A、$y$ 軸と点Bで交わっている。線分AB上に点Pをとると、$\\triangle$OAP の面積が $\\triangle$OBP の面積の2倍になった。原点をOとする。',
      figure: {
        label: '直線y=-1/2x+6がx軸と点A、y軸と点Bで交わり、線分AB上に点Pがある。OとPを結ぶ',
        size: [320, 200],
        view: [-1.2, 13.4, -1.2, 7.6],
        axes: true,
        points: { O: [0, 0], A: [12, 0], B: [0, 6], P: [4, 4] },
        labels: { O: 'sw', A: 's', B: 'w', P: 'ne' },
        lines: [{ through: ['A', 'B'] }],
        segments: [['O', 'P']],
        texts: [{ at: [9.6, 2.2], text: 'ℓ' }],
      },
      parts: [
        { q: '点Aの $x$ 座標と点Bの $y$ 座標を求めなさい。', answer: '\\text{A}([ア],\\ 0),\\quad\\text{B}(0,\\ [イ])' },
        { q: '点Pの座標を求めなさい。', answer: '([ウ],\\ [エ])' },
      ],
      boxes: { ア: 12, イ: 6, ウ: 4, エ: 4 },
      solution: [
        { text: '$y=0$、$x=0$ を代入してA、Bの座標を求める。', math: '\\text{A}(12,\\ 0),\\ \\text{B}(0,\\ 6)' },
        { text: '点Pの $x$ 座標を $t$ とすると、P$\\left(t,\\ -\\dfrac{1}{2}t+6\\right)$。' },
        { text: '面積の関係を式にする。', math: '\\dfrac{1}{2}\\times12\\times\\left(-\\dfrac{1}{2}t+6\\right)=2\\times\\dfrac{1}{2}\\times6\\times t' },
        { text: '方程式を解く。', math: '-3t+36=6t,\\quad t=4' },
      ],
      point: '座標軸の上にある辺を底辺にすると、高さは点Pの $x$ 座標や $y$ 座標になる。',
      pitfall: '$\\triangle$OBP の底辺はOB（$y$ 軸の上）なので、高さはPの $x$ 座標。$y$ 座標ではない。',
    },
    {
      id: 'mx-lin-13', unit: 'lin', level: 'standard', pattern: 'apply',
      text: '2つの電気ポットA、Bで、どちらも $20$ ℃ の水を同時に温め始めた。温め始めてから $x$ 分後の水の温度を $y$ ℃ とすると、$y$ は $x$ の一次関数とみなせる。Aの水は4分後に $52$ ℃ になった。Bの水は、はじめ $20$ ℃ で、1分間に $5$ ℃ ずつ上がる。',
      parts: [
        { q: 'Aについて、$y$ を $x$ の式で表しなさい。', answer: 'y=[ア]x+20' },
        { q: 'Aの水が $100$ ℃ になるのは何分後か。', answer: '[イ]\\ \\text{分後}' },
        { q: 'Aの水が $100$ ℃ になったとき、Bの水は何℃か。', answer: '[ウ]\\ \\text{℃}' },
      ],
      boxes: { ア: 8, イ: 10, ウ: 70 },
      solution: [
        { text: 'Aは4分間で $32$ ℃ 上がる。', math: '\\dfrac{52-20}{4}=8,\\quad y=8x+20' },
        { text: '$y=100$ を代入する。', math: '100=8x+20,\\quad x=10' },
        { text: 'Bの式に $x=10$ を代入する。', math: 'y=5\\times10+20=70' },
      ],
      point: '一定の割合で変わる量は一次関数で表せる。傾きは1分あたりの変化、切片ははじめの量。',
      pitfall: '$52\\div4=13$ としない。はじめから $20$ ℃ あるので、上がった分だけをわる。',
    },
    {
      id: 'mx-angle-09', unit: 'angle', level: 'standard', pattern: 'parallel',
      text: '図で、$\\ell\\parallel m$ のとき、$\\angle x$ の大きさを求めなさい。',
      figure: {
        label: '平行な直線ℓとmの間に、A、P、Q、Bとつながる折れ線がある。Aの角が30度、Pの角が70度、Qの角が65度',
        size: [290, 270],
        view: [-0.6, 5.6, -0.8, 5.8],
        points: { A: [0.5, 5], P: BEND_P, Q: BEND_Q, B: BEND_B },
        labels: { A: 'n', P: 'e', Q: 'w', B: 's' },
        segments: [[[-0.3, 5], [5.2, 5]], [[-0.3, 0], [5.2, 0]], ['A', 'P'], ['P', 'Q'], ['Q', 'B']],
        angles: [{ at: 'A', from: 'P', to: [5, 5], label: '30°' }, { at: 'P', from: 'A', to: 'Q', label: '70°' }, { at: 'Q', from: 'B', to: 'P', label: '65°' }, { at: 'B', from: 'Q', to: [0, 0], label: 'x' }],
        texts: [{ at: [5.4, 5], text: 'ℓ' }, { at: [5.4, 0], text: 'm' }],
      },
      parts: [
        { answer: '\\angle x=[ア]^\\circ' },
      ],
      boxes: { ア: 25 },
      solution: [
        { text: '点P、Qを通って $\\ell$ に平行な直線をひく。Pの角は上が $30^\\circ$（錯角）、下が $40^\\circ$ に分かれる。', math: '70^\\circ-30^\\circ=40^\\circ' },
        { text: 'Qの角は、上が $40^\\circ$（錯角）、下が $\\angle x$（錯角）に分かれる。', math: '\\angle x=65^\\circ-40^\\circ=25^\\circ' },
      ],
      point: '折れ目の点を通る平行線をひいて、錯角を順に送っていく。',
      pitfall: '$30+70+65$ のように、全部をたすだけでは求められない。角を分けて考える。',
    },
    {
      id: 'mx-angle-10', unit: 'angle', level: 'standard', pattern: 'fold',
      text: '図のように、長方形ABCDの紙を、対角線BDを折り目として折り返したところ、頂点Cが点Eに移った。辺ADとBEの交点をFとする。$\\angle$DBC$=28^\\circ$ のとき、次の角の大きさを求めなさい。',
      figure: {
        label: '長方形ABCDを対角線BDで折り返し、頂点Cが点Eに移った図。ADとBEの交点がF。角DBCが28度',
        size: [290, 260],
        view: [-0.8, 6.8, -0.8, 5.6],
        points: { B: [0, 0], C: [6, 0], D: [6, DIAG_H], A: [0, DIAG_H], E: DIAG_E, F: DIAG_F },
        labels: { A: 'nw', B: 'sw', C: 'se', D: 'e', E: 'n', F: 'nw' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }, { pts: ['B', 'E', 'D'], fill: true }],
        angles: [{ at: 'B', from: 'C', to: 'D', label: '28°' }],
      },
      parts: [
        { q: '$\\angle$ABE', answer: '[ア]^\\circ' },
        { q: '$\\angle$BFD', answer: '[イ]^\\circ' },
      ],
      boxes: { ア: 34, イ: 124 },
      solution: [
        { text: '折り返した角は等しいので、$\\angle$DBE$=28^\\circ$。', math: '\\angle\\text{ABE}=90^\\circ-28^\\circ\\times2=34^\\circ' },
        { text: 'AD$\\parallel$BC の錯角から $\\angle$FDB$=\\angle$DBC$=28^\\circ$。', math: '\\angle\\text{BFD}=180^\\circ-28^\\circ\\times2=124^\\circ' },
      ],
      point: '折り返しでは、折り目の両側の角が等しい。長方形なので、平行線の錯角も使える。',
      pitfall: '$28^\\circ$ を1回だけひいて $62^\\circ$ としない。折り返した分の $28^\\circ$ もある。',
    },
    {
      id: 'mx-angle-11', unit: 'angle', level: 'basic', pattern: 'polygon',
      text: '内角の和が、外角の和の $6$ 倍である多角形について答えなさい。',
      parts: [
        { q: '何角形か。', answer: '[ア]\\ \\text{角形}' },
        { q: '1つの頂点からは、対角線が何本ひけるか。', answer: '[イ]\\ \\text{本}' },
      ],
      boxes: { ア: 14, イ: 11 },
      solution: [
        { text: '多角形の外角の和は、いつも $360^\\circ$ である。', math: '180(n-2)=360\\times6' },
        { text: '方程式を解く。', math: 'n-2=12,\\quad n=14' },
        { text: '1つの頂点からは、自分と両どなりをのぞいた頂点へ対角線がひける。', math: '14-3=11' },
      ],
      point: '外角の和は辺の数に関係なく $360^\\circ$。内角の和は $180^\\circ\\times(n-2)$。',
      pitfall: '$n-2$ を $n$ と取りちがえて、十二角形と答えない。',
    },
    {
      id: 'mx-angle-12', unit: 'angle', level: 'standard', pattern: 'triangle',
      text: '図のように、正方形ABCDの内部に、正三角形EBCをつくる。',
      figure: {
        label: '正方形ABCDの内部に、辺BCを1辺とする正三角形EBCがあり、AとE、DとEを結んだ図',
        size: [240, 240],
        view: [-0.7, 4.7, -0.7, 4.7],
        points: { A: [0, 4], B: [0, 0], C: [4, 0], D: [4, 4], E: [2, 2 * SQRT3] },
        labels: { A: 'nw', B: 'sw', C: 'se', D: 'ne', E: 's' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }, { pts: ['E', 'B', 'C'], fill: true }],
        segments: [['A', 'E'], ['D', 'E']],
      },
      parts: [
        { q: '$\\angle$BAE の大きさを求めなさい。', answer: '[ア]^\\circ' },
        { q: '$\\angle$AED の大きさを求めなさい。', answer: '[イ]^\\circ' },
      ],
      boxes: { ア: 75, イ: 150 },
      solution: [
        { text: '$\\angle$ABE$=90^\\circ-60^\\circ=30^\\circ$ で、BA＝BE の二等辺三角形である。', math: '\\dfrac{180^\\circ-30^\\circ}{2}=75^\\circ' },
        { text: '点Eのまわりの角の和は $360^\\circ$ である。', math: '360^\\circ-60^\\circ-75^\\circ\\times2=150^\\circ' },
      ],
      point: '正方形と正三角形の辺の長さが等しいことから、二等辺三角形を見つける。',
      pitfall: '$\\angle$BAE を $45^\\circ$ や $60^\\circ$ と見た目で決めない。',
    },
    {
      id: 'mx-congr-09', unit: 'congr', level: 'standard', pattern: 'condition',
      text: '図のように、正方形ABCDの頂点Aを通る直線 $\\ell$ に、頂点B、Dからそれぞれ垂線BF、DGをひいた。BF$=3$ cm、DG$=5$ cm である。',
      figure: {
        label: '正方形ABCDの頂点Aを通る直線ℓに、BとDから垂線BFとDGをひいた図。BFが3cm、DGが5cm',
        size: [300, 290],
        view: [-4.4, 6.4, -1.2, 8.8],
        points: DROP,
        labels: { A: 's', B: 'e', C: 'n', D: 'w', F: 's', G: 's' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'], fill: true }],
        segments: [[[-4.2, 0], [6, 0]], ['B', 'F'], ['D', 'G']],
        rights: [{ at: 'F', from: 'B', to: 'A' }, { at: 'G', from: 'D', to: 'A' }],
        texts: [{ at: [6.2, 0.4], text: 'ℓ' }, { at: [5.4, 1.4], text: '3' }, { at: [-3.4, 2.4], text: '5' }],
      },
      parts: [
        { q: '$\\triangle$ABF$\\equiv\\triangle$DAG を示すのに使う合同条件を、⓪〜②から1つ選びなさい。', answer: '[ア]' },
        { q: '線分FGの長さを求めなさい。', answer: '[イ]\\ \\text{cm}' },
      ],
      boxes: { ア: 0, イ: 8 },
      choices: {
        ア: {
          options: ['直角三角形の斜辺と1つの鋭角', '直角三角形の斜辺と他の1辺', '3組の辺'],
          notes: [
            '斜辺AB＝DA（正方形の辺）で、$\\angle$ABF と $\\angle$DAG はどちらも $90^\\circ-\\angle$BAF なので等しい。',
            '斜辺のほかに等しいとわかっている辺はない。BFとDGは対応する辺ではない。',
            '等しいとわかっている辺は、斜辺の1組だけである。',
          ],
        },
      },
      solution: [
        { text: '直角三角形で、斜辺AB＝DA。$\\angle$BAF$+\\angle$DAG$=90^\\circ$、$\\angle$BAF$+\\angle$ABF$=90^\\circ$ より $\\angle$ABF$=\\angle$DAG。' },
        { text: '対応する辺は等しいので、AG＝BF$=3$、AF＝DG$=5$。', math: '\\text{FG}=5+3=8' },
      ],
      point: '直角三角形の合同は、まず斜辺が等しいかを見る。残りは鋭角か、もう1辺。',
      pitfall: 'BFに対応するのはAG。BFとDGの長さがちがうので、対応を取りちがえない。',
    },
    {
      id: 'mx-congr-10', unit: 'congr', level: 'standard', pattern: 'proofstep',
      text: '図で、$\\triangle$ABC と $\\triangle$ADE はどちらも正三角形で、点Dは辺BC上にある。$\\triangle$ABD$\\equiv\\triangle$ACE を次のように証明した。［ア］、［イ］にあてはまるものを選び、最後の問いに答えなさい。',
      math: '\\begin{array}{l}\\triangle\\text{ABD と }\\triangle\\text{ACE で}\\\\\\text{正三角形の辺だから AB＝AC}\\ \\cdots\\text{①},\\quad\\text{AD＝AE}\\ \\cdots\\text{②}\\\\\\angle\\text{BAD}=60^\\circ-\\text{［ア］},\\quad\\angle\\text{CAE}=60^\\circ-\\text{［ア］}\\\\\\text{よって }\\angle\\text{BAD}=\\angle\\text{CAE}\\ \\cdots\\text{③}\\\\\\text{①、②、③より、［イ］がそれぞれ等しい}\\end{array}',
      figure: {
        label: '正三角形ABCの辺BC上に点Dがあり、ADを1辺とする正三角形ADEがある。CとEを結ぶ',
        size: [320, 230],
        view: [-0.7, 8.4, -0.8, 5.9],
        points: { A: TWIN_A, B: [0, 0], C: [6, 0], D: TWIN_D, E: TWIN_E },
        labels: { A: 'n', B: 'sw', C: 's', D: 's', E: 'e' },
        polygons: [{ pts: ['A', 'B', 'C'] }, { pts: ['A', 'D', 'E'] }],
        segments: [['C', 'E']],
      },
      parts: [
        { q: '［ア］', answer: '[ア]' },
        { q: '［イ］', answer: '[イ]' },
        { q: '$\\angle$ACE の大きさを求めなさい。', answer: '[ウ]^\\circ' },
      ],
      boxes: { ア: 1, イ: 0, ウ: 60 },
      choices: {
        ア: {
          options: ['$\\angle$ABD', '$\\angle$DAC', '$\\angle$CAE'],
          notes: [
            '$\\angle$ABD は $\\triangle$ABC の別の頂点の角で、Aの角ではない。',
            '$\\angle$BAC から $\\angle$DAC をひくと $\\angle$BAD、$\\angle$DAE から $\\angle$DAC をひくと $\\angle$CAE になる。',
            '$60^\\circ$ から $\\angle$CAE をひくと $\\angle$DAC になり、$\\angle$CAE にはならない。',
          ],
        },
        イ: {
          options: ['2組の辺とその間の角', '1組の辺とその両端の角', '3組の辺'],
          notes: [
            'AB＝AC、AD＝AE と、その間の $\\angle$BAD＝$\\angle$CAE が等しい。',
            '等しいとわかった角は1組だけなので、両端の角はそろっていない。',
            'BD＝CE は、合同がわかったあとで言えること。まだ使えない。',
          ],
        },
      },
      solution: [
        { text: '$\\angle$BAC も $\\angle$DAE も $60^\\circ$ で、$\\angle$DAC を共通にふくむ。' },
        { text: '2組の辺とその間の角がそれぞれ等しいので、$\\triangle$ABD$\\equiv\\triangle$ACE。' },
        { text: '対応する角は等しい。', math: '\\angle\\text{ACE}=\\angle\\text{ABD}=60^\\circ' },
      ],
      point: '同じ大きさの角から共通の角をひくと、残りも等しい。正三角形が2つある図でよく使う。',
      pitfall: '$\\angle$BAD と $\\angle$CAE が等しいことを、「見た目」や「正三角形だから」だけですませない。',
    },
    {
      id: 'mx-congr-11', unit: 'congr', level: 'standard', pattern: 'isosceles',
      text: '図の $\\triangle$ABC は、AB＝AC、$\\angle$A$=48^\\circ$ の二等辺三角形である。辺AC上に、BC＝BD となる点Dをとる。$\\angle$ABD の大きさを求めなさい。',
      figure: {
        label: 'AB=AC、角Aが48度の二等辺三角形ABC。辺AC上にBC=BDとなる点Dがある',
        size: [230, 270],
        view: [-0.8, 4.8, -0.7, 5.2],
        points: { A: [2, 2 * Math.tan(rad(66))], B: [0, 0], C: [4, 0], D: rayMeet([0, 0], 48, [4, 0], 114) },
        labels: { A: 'n', B: 'sw', C: 'se', D: 'e' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['B', 'D']],
        ticks: [{ seg: ['B', 'C'], n: 1 }, { seg: ['B', 'D'], n: 1 }],
        angles: [{ at: 'A', from: 'B', to: 'C', label: '48°' }],
      },
      parts: [
        { answer: '\\angle\\text{ABD}=[ア]^\\circ' },
      ],
      boxes: { ア: 18 },
      solution: [
        { text: 'AB＝AC より、底角を求める。', math: '\\angle\\text{ABC}=\\angle\\text{C}=(180^\\circ-48^\\circ)\\div2=66^\\circ' },
        { text: 'BC＝BD より $\\angle$BDC$=\\angle$C$=66^\\circ$。', math: '\\angle\\text{DBC}=180^\\circ-66^\\circ\\times2=48^\\circ' },
        { text: '求める角は、$\\angle$ABC から $\\angle$DBC をひいたもの。', math: '66^\\circ-48^\\circ=18^\\circ' },
      ],
      point: '二等辺三角形が2つ重なった図。どの2辺が等しいかを見て、等しい角の組を順に書きこむ。',
      pitfall: '$\\triangle$BCD の等しい角は、CとDの角。等しい2辺BC、BDにはさまれた角ではない。',
    },
    {
      id: 'mx-congr-12', unit: 'congr', level: 'standard', pattern: 'parallelogram',
      text: '図のように、平行四辺形ABCDの対角線BD上に、BE＝DF となる2点E、Fをとる。',
      figure: {
        label: '平行四辺形ABCDの対角線BD上に、BE=DFとなる点E、Fがある。AとE、CとE、AとF、CとFを結ぶ',
        size: [320, 190],
        view: [-0.8, 9.8, -0.8, 5],
        points: { A: [2, 4], B: [0, 0], C: [7, 0], D: [9, 4], E: [2.25, 1], F: [6.75, 3], O: [4.5, 2] },
        hide: ['O'],
        labels: { A: 'n', B: 'sw', C: 's', D: 'ne', E: 's', F: 'n' },
        polygons: [{ pts: ['A', 'B', 'C', 'D'] }, { pts: ['A', 'E', 'C', 'F'], fill: true }],
        segments: [['B', 'D']],
        ticks: [{ seg: ['B', 'E'], n: 1 }, { seg: ['D', 'F'], n: 1 }],
      },
      parts: [
        { q: '四角形AECFが平行四辺形であることを示す条件として使えるものを、⓪〜②から1つ選びなさい。ただし、対角線ACとBDの交点をOとする。', answer: '[ア]' },
        { q: 'BE：EF$=1:2$ で、平行四辺形ABCDの面積が $56$ cm$^2$ のとき、四角形AECFの面積を求めなさい。', answer: '[イ]\\ \\text{cm}^2' },
      ],
      boxes: { ア: 2, イ: 28 },
      choices: {
        ア: {
          options: ['4つの辺がすべて等しい', '4つの角がすべて等しい', '対角線がそれぞれの中点で交わる'],
          notes: [
            'AEとECの長さは、ふつう等しくない。ひし形になるとは限らない。',
            '角が等しいことは示されていない。長方形になるとは限らない。',
            'OA＝OC で、OE＝OB－BE、OF＝OD－DF より OE＝OF が成り立つ。',
          ],
        },
      },
      solution: [
        { text: '平行四辺形の対角線は中点で交わるので、OA＝OC、OB＝OD。BE＝DF より OE＝OF。' },
        { text: 'BE：EF：FD$=1:2:1$ なので、EFはBDの $\\dfrac{2}{4}=\\dfrac{1}{2}$。' },
        { text: '高さが同じ三角形の面積は底辺の長さに比例するので、四角形AECFはABCDの半分。', math: '56\\times\\dfrac{1}{2}=28' },
      ],
      point: '対角線の上に点をとる問題では、「対角線がそれぞれの中点で交わる」が使いやすい。',
      pitfall: 'BE：EF$=1:2$ から、EFを全体の $\\dfrac{2}{3}$ としない。FDの分もある。',
    },
    {
      id: 'mx-prob-09', unit: 'prob', level: 'basic', pattern: 'dice',
      text: '大小2つのさいころを同時に投げるとき、出た目の数の積が $6$ の倍数になる確率を求めなさい。',
      parts: [
        { answer: '\\dfrac{[ア]}{[イ]}' },
      ],
      boxes: { ア: 5, イ: 12 },
      solution: [
        { text: '目の出方は全部で $6\\times6=36$ 通り。' },
        { text: '大きいさいころの目ごとに、積が6の倍数になる小さいさいころの目を数える。', math: '1+2+3+2+1+6=15' },
        { text: '確率を求める。', math: '\\dfrac{15}{36}=\\dfrac{5}{12}' },
      ],
      point: '大きいさいころの目を1つずつ固定して、条件に合う目を数えると、もれや重なりがない。',
      pitfall: '「どちらかが6の目」だけを数えない。2と3のように、6がなくても積は6の倍数になる。',
    },
    {
      id: 'mx-prob-10', unit: 'prob', level: 'standard', pattern: 'coin',
      text: '100円硬貨1枚と50円硬貨3枚を同時に投げる。表が出た硬貨の金額の合計が $100$ 円以上になる確率を求めなさい。',
      parts: [
        { answer: '\\dfrac{[ア]}{[イ]}' },
      ],
      boxes: { ア: 3, イ: 4 },
      solution: [
        { text: '表裏の出方は全部で $2^4=16$ 通り。' },
        { text: '100円硬貨が表なら、残りはどう出てもよい。', math: '2\\times2\\times2=8' },
        { text: '100円硬貨が裏なら、50円硬貨が2枚以上表になる。', math: '3+1=4' },
        { text: '確率を求める。', math: '\\dfrac{8+4}{16}=\\dfrac{3}{4}' },
      ],
      point: '同じ50円硬貨でも、1枚ずつ区別して数える。金額の大きい硬貨の表・裏で場合を分ける。',
      pitfall: '50円硬貨の表の枚数だけを見て「0枚、1枚、2枚、3枚の4通り」としない。',
    },
    {
      id: 'mx-prob-11', unit: 'prob', level: 'standard', pattern: 'draw',
      text: '赤玉3個、白玉2個、青玉1個が入った袋から、同時に2個の玉を取り出すとき、2個の玉の色が異なる確率を求めなさい。',
      parts: [
        { answer: '\\dfrac{[ア]}{[イ]}' },
      ],
      boxes: { ア: 11, イ: 15 },
      solution: [
        { text: '6個から2個を選ぶ選び方を数える。', math: '5+4+3+2+1=15' },
        { text: '色が同じになるのは、赤2個が3通り、白2個が1通り。', math: '3+1=4' },
        { text: '色が異なるのは残りの場合。', math: '\\dfrac{15-4}{15}=\\dfrac{11}{15}' },
      ],
      point: '「異なる」場合が多いときは、「同じ」場合を数えて全体からひくと早い。',
      pitfall: '同じ色の玉も1個ずつ区別して数える。「赤赤」を1通りと数えない。',
    },
    {
      id: 'mx-prob-12', unit: 'prob', level: 'standard', pattern: 'arrange',
      text: '男子3人、女子3人の中から、くじ引きで班長と副班長を1人ずつ選ぶ。',
      parts: [
        { q: '選び方は全部で何通りあるか。', answer: '[ア]\\ \\text{通り}' },
        { q: '少なくとも1人は男子が選ばれる確率を求めなさい。', answer: '\\dfrac{[イ]}{[ウ]}' },
      ],
      boxes: { ア: 30, イ: 4, ウ: 5 },
      solution: [
        { text: '班長6通りのそれぞれに、副班長が残りの5通り。', math: '6\\times5=30' },
        { text: '2人とも女子になるのは $3\\times2=6$ 通り。', math: '1-\\dfrac{6}{30}=\\dfrac{4}{5}' },
      ],
      point: '「少なくとも1人は男子」は、「2人とも女子」でない場合。全体の1からひく。',
      pitfall: '班長と副班長は役がちがうので、AさんとBさんが入れかわれば別の選び方になる。',
    },
    {
      id: 'mx-prob-13', unit: 'prob', level: 'standard', pattern: 'apply',
      text: '数直線の $0$ の位置に点Pがある。1つのさいころを投げて、偶数の目が出たらその目の数だけ正の方向に、奇数の目が出たらその目の数だけ負の方向に、点Pを動かす。さいころを2回投げて、続けて点Pを動かすとき、次の確率を求めなさい。',
      parts: [
        { q: '点Pが $1$ の位置で止まる確率', answer: '\\dfrac{[ア]}{[イ]}' },
        { q: '点Pが $0$ より右側で止まる確率', answer: '\\dfrac{[ウ]}{[エ]}' },
      ],
      boxes: { ア: 1, イ: 6, ウ: 7, エ: 12 },
      solution: [
        { text: '目の数を動きの数に直すと、$-1,\\ +2,\\ -3,\\ +4,\\ -5,\\ +6$ である。' },
        { text: '和が $1$ になるのは、$(+2,-1)$、$(+4,-3)$、$(+6,-5)$ と、それぞれ順番を逆にしたもの。', math: '\\dfrac{6}{36}=\\dfrac{1}{6}' },
        { text: '和が正になるのは、2回とも偶数の $9$ 通りと、偶数の方が大きい奇数・偶数の組 $12$ 通り。', math: '\\dfrac{9+12}{36}=\\dfrac{7}{12}' },
      ],
      point: 'さいころの目を、正・負の動きに直して、2回の和で止まる位置を考える。',
      pitfall: '1回目と2回目の順番のちがいを数え忘れない。',
    },
    {
      id: 'mx-data2-09', unit: 'data2', level: 'standard', pattern: 'quartile',
      text: '次の10個のデータは小さい順に並んでいて、$a,\\ b$ は整数である。このデータの第1四分位数は $6$、四分位範囲は $10$ である。$a,\\ b$ の値と、第2四分位数（中央値）を求めなさい。',
      math: '3,\\ 5,\\ a,\\ 8,\\ 10,\\ 13,\\ 14,\\ b,\\ 18,\\ 20',
      parts: [
        { answer: 'a=[ア],\\quad b=[イ]' },
        { q: '第2四分位数', answer: '[ウ].5' },
      ],
      boxes: { ア: 6, イ: 16, ウ: 11 },
      solution: [
        { text: '10個を前半5個と後半5個に分ける。第1四分位数は前半の真ん中の $a$、第3四分位数は後半の真ん中の $b$。' },
        { text: '$a=6$。四分位範囲から $b$ を求める。', math: 'b-6=10,\\quad b=16' },
        { text: '中央値は5番目と6番目の平均。', math: '\\dfrac{10+13}{2}=11.5' },
      ],
      point: '四分位数は、データを半分に分け、前半と後半それぞれの中央値を求める。',
      pitfall: '四分位範囲の $10$ を、そのまま第3四分位数としない。（第3）−（第1）が四分位範囲。',
    },
    {
      id: 'mx-data2-10', unit: 'data2', level: 'standard', pattern: 'iqr',
      text: '9人の生徒の50点満点の小テストの得点を、小さい順に並べると次のようになった。ところが、最後の人の得点は $40$ 点ではなく、正しくは $46$ 点だった。',
      math: '24,\\ 26,\\ 28,\\ 30,\\ 31,\\ 33,\\ 35,\\ 37,\\ 40\\ \\text{（点）}',
      parts: [
        { q: '直す前のデータの四分位範囲を求めなさい。', answer: '[ア]\\ \\text{点}' },
        { q: '直したあとのデータの範囲を求めなさい。', answer: '[イ]\\ \\text{点}' },
        { q: '直したあとのデータの四分位範囲を求めなさい。', answer: '[ウ]\\ \\text{点}' },
      ],
      boxes: { ア: 9, イ: 22, ウ: 9 },
      solution: [
        { text: '前半4個の真ん中は $(26+28)\\div2=27$、後半4個の真ん中は $(35+37)\\div2=36$。', math: '36-27=9' },
        { text: '範囲は（最大値）−（最小値）。', math: '46-24=22' },
        { text: '最大値が変わっても、四分位数を決める値は変わらない。', math: '36-27=9' },
      ],
      point: '範囲は最大値・最小値が変わると大きく変わるが、四分位範囲はその影響を受けにくい。',
      pitfall: 'データが9個のとき、真ん中の5番目は前半にも後半にも入れない。',
    },
    {
      id: 'mx-data2-11', unit: 'data2', level: 'standard', pattern: 'boxplot',
      text: '図は、35人の生徒の1日の読書時間を箱ひげ図に表したもので、最小値10分、第1四分位数20分、中央値32分、第3四分位数45分、最大値60分である。',
      figure: {
        label: '35人の読書時間の箱ひげ図。最小値10、第1四分位数20、中央値32、第3四分位数45、最大値60',
        size: [320, 120],
        stretch: true,
        view: [4, 66, -0.4, 1.7],
        points: {},
        polygons: BOX_TIME.polygons,
        segments: [...BOX_TIME.segments, [[6, 0], [64, 0]], ...[10, 20, 30, 40, 50, 60].map((x) => [[x, -0.05], [x, 0.05]])],
        texts: ticks([10, 20, 30, 40, 50, 60], -0.25),
      },
      parts: [
        { q: '第3四分位数は、時間の短い方から数えて何番目の生徒の時間か。', answer: '[ア]\\ \\text{番目}' },
        { q: '読書時間が $20$ 分以上 $45$ 分以下の生徒は、少なくとも何人いるか。', answer: '[イ]\\ \\text{人}' },
      ],
      boxes: { ア: 27, イ: 19 },
      solution: [
        { text: '35人の真ん中は18番目。前半17人の真ん中は9番目、後半17人の真ん中は $18+9=27$ 番目。' },
        { text: '9番目から27番目までの生徒は、必ず20分以上45分以下である。', math: '27-9+1=19' },
      ],
      point: '箱ひげ図の5つの値が、小さい方から何番目のデータかを、人数から求める。',
      pitfall: '$27-9=18$ 人としない。9番目の生徒も数えるので1をたす。',
    },
    {
      id: 'mx-data2-12', unit: 'data2', level: 'standard', pattern: 'compare',
      text: '図は、A組、B組、C組のそれぞれ $30$ 人のハンドボール投げの記録を、箱ひげ図に表したものである。',
      figure: {
        label: 'A組・B組・C組の箱ひげ図。A組は8,14,18,23,30、B組は10,16,21,25,28、C組は12,15,19,26,32',
        size: [320, 200],
        stretch: true,
        view: [2, 36, -0.5, 3.8],
        points: {},
        polygons: BOX_THREE.flatMap((box) => box.polygons),
        segments: [...BOX_THREE.flatMap((box) => box.segments), [[6, 0], [35, 0]], ...[10, 15, 20, 25, 30].map((x) => [[x, -0.05], [x, 0.05]])],
        texts: [...ticks([10, 15, 20, 25, 30], -0.3), { at: [4.2, 3], text: 'A組' }, { at: [4.2, 2], text: 'B組' }, { at: [4.2, 1], text: 'C組' }],
      },
      parts: [
        { q: '記録が $20$ m 以上の生徒が、必ず15人以上いるといえる組を、⓪〜②から1つ選びなさい。', answer: '[ア]' },
        { q: 'C組の第1四分位数は $15$ m、第3四分位数は $26$ m である。C組の四分位範囲を求めなさい。', answer: '[イ]\\ \\text{m}' },
      ],
      boxes: { ア: 1, イ: 11 },
      choices: {
        ア: {
          options: ['A組', 'B組', 'C組'],
          notes: [
            'A組の中央値は18m。20m以上の生徒が必ず15人以上いるとはいえない。',
            'B組の中央値は21m。大きい方の15人はみな21m以上なので、20m以上になる。',
            'C組の中央値は19m。20m以上の生徒が必ず15人以上いるとはいえない。',
          ],
        },
      },
      solution: [
        { text: '30人の半分は15人。中央値が $20$ m より大きければ、大きい方の15人は20m以上といえる。', math: '\\text{A}:18,\\quad\\text{B}:21,\\quad\\text{C}:19' },
        { text: 'B組だけが条件に合う。C組の四分位範囲は', math: '26-15=11' },
      ],
      point: '中央値は、人数を半分に分ける値。「半分以上の人が◯以上か」は中央値でわかる。',
      pitfall: '最大値の大きいC組を、記録のよい生徒が多い組と考えない。最大値は1人の記録である。',
    },
  ],
}
