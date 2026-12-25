// 入試演習（大学入試）：数学Cの単元。問題の形は src/lib/mathExam.js の冒頭を参照。
import {
  lineMeet,
} from './figure-helpers.js'

// 位置ベクトル：OC:CA=2:1、D は OB の中点、P は AD と BC の交点。
const VEC = { O: [0, 0], A: [6, 0], B: [2, 5] }
const VEC_C = [4, 0]
const VEC_D = [1, 2.5]
const VEC_P = lineMeet(VEC.A, VEC_D, VEC.B, VEC_C)

export const MATH_EXAM_MATHC = {
  patterns: {
    vector: [
      { id: 'component', title: '成分と大きさ・平行と垂直' },
      { id: 'inner', title: '内積となす角' },
      { id: 'position', title: '位置ベクトルと交点' },
      { id: 'space', title: '空間ベクトル' },
      { id: 'minimum', title: '内積の利用（面積・大きさの最小）' },
    ],
    curveC: [
      { id: 'parabola', title: '放物線の焦点と準線' },
      { id: 'ellipse', title: '楕円・双曲線' },
      { id: 'polar', title: '極座標と極方程式' },
      { id: 'complex', title: '複素数平面と極形式' },
      { id: 'geometry', title: '複素数と図形' },
    ],
  },
  problems: [
    // ── ベクトル ──
    {
      id: 'mx-vector-01', unit: 'vector', level: 'basic', pattern: 'component',
      text: '$\\vec{a}=(2,\\ -1)$、$\\vec{b}=(1,\\ 3)$ のとき、$2\\vec{a}-\\vec{b}$ の成分と大きさを求めなさい。',
      parts: [{ answer: '2\\vec{a}-\\vec{b}=([ア],\\ [イ]),\\quad|2\\vec{a}-\\vec{b}|=\\sqrt{[ウ]}' }],
      boxes: { ア: 3, イ: -5, ウ: 34 },
      solution: [
        { text: '成分。', math: '2\\vec{a}-\\vec{b}=(4-1,\\ -2-3)=(3,\\ -5)' },
        { text: '大きさ。', math: '\\sqrt{3^2+(-5)^2}=\\sqrt{34}' },
      ],
      point: 'ベクトルの和・差・実数倍は、成分ごとに計算する。',
      pitfall: '$-2-3$ を $1$ としない。$y$ 成分は $-5$。',
    },
    {
      id: 'mx-vector-02', unit: 'vector', level: 'basic', pattern: 'inner',
      text: '$|\\vec{a}|=2$、$|\\vec{b}|=3$、$\\vec{a}\\cdot\\vec{b}=-3$ のとき、$\\vec{a}$ と $\\vec{b}$ のなす角 $\\theta$ と、$|\\vec{a}+\\vec{b}|$ を求めなさい。',
      parts: [{ answer: '\\theta=[ア]^\\circ,\\quad|\\vec{a}+\\vec{b}|=\\sqrt{[イ]}' }],
      boxes: { ア: 120, イ: 7 },
      solution: [
        { text: 'なす角。', math: '\\cos\\theta=\\dfrac{-3}{2\\times3}=-\\dfrac{1}{2},\\quad\\theta=120^\\circ' },
        { text: '大きさ。', math: '|\\vec{a}+\\vec{b}|^2=4-6+9=7' },
      ],
      point: 'ベクトルの大きさは、2乗して内積で展開する。',
      pitfall: '$|\\vec{a}+\\vec{b}|=|\\vec{a}|+|\\vec{b}|=5$ としない。',
    },
    {
      id: 'mx-vector-03', unit: 'vector', level: 'basic', pattern: 'component',
      text: '$\\vec{a}=(1,\\ 2)$、$\\vec{b}=(x,\\ 6)$ について答えなさい。',
      parts: [
        { q: '$\\vec{a}\\parallel\\vec{b}$ となる $x$', answer: 'x=[ア]' },
        { q: '$\\vec{a}\\perp\\vec{b}$ となる $x$', answer: 'x=[イ]' },
      ],
      boxes: { ア: 3, イ: -12 },
      solution: [
        { text: '平行の条件。', math: '1\\times6-2x=0,\\quad x=3' },
        { text: '垂直の条件。', math: '1\\times x+2\\times6=0,\\quad x=-12' },
      ],
      point: '平行は「成分の比が等しい」、垂直は「内積が0」。',
      pitfall: '平行と垂直の条件を取りちがえない。',
    },
    {
      id: 'mx-vector-04', unit: 'vector', level: 'basic', pattern: 'position',
      text: '$\\triangle$ABC で、辺BCを2：1に内分する点をDとする。$\\overrightarrow{\\text{AB}}=\\vec{b}$、$\\overrightarrow{\\text{AC}}=\\vec{c}$ とするとき、$\\overrightarrow{\\text{AD}}$ を $\\vec{b},\\ \\vec{c}$ で表しなさい。',
      parts: [{ answer: '\\overrightarrow{\\text{AD}}=\\dfrac{[ア]}{[イ]}\\vec{b}+\\dfrac{[ウ]}{[エ]}\\vec{c}' }],
      boxes: { ア: 1, イ: 3, ウ: 2, エ: 3 },
      solution: [
        { text: '内分の公式より', math: '\\overrightarrow{\\text{AD}}=\\dfrac{1\\cdot\\vec{b}+2\\cdot\\vec{c}}{2+1}=\\dfrac{1}{3}\\vec{b}+\\dfrac{2}{3}\\vec{c}' },
        { text: '係数の和が $1$ になっていることで確かめられる（Dは直線BC上）。' },
      ],
      point: '内分点の公式は「たすき掛け」：遠い方の比を近い方の点にかける。',
      pitfall: '$\\dfrac{2\\vec{b}+\\vec{c}}{3}$ と逆にしない。',
    },
    {
      id: 'mx-vector-05', unit: 'vector', level: 'standard', pattern: 'position',
      text: '図の $\\triangle$OAB で、辺OAを2：1に内分する点をC、辺OBの中点をDとし、線分ADとBCの交点をPとする。$\\overrightarrow{\\text{OA}}=\\vec{a}$、$\\overrightarrow{\\text{OB}}=\\vec{b}$ とするとき、$\\overrightarrow{\\text{OP}}$ を $\\vec{a},\\ \\vec{b}$ で表しなさい。',
      figure: {
        label: '三角形OABで、OAを2:1に内分する点C、OBの中点Dをとり、ADとBCの交点をPとした図',
        size: [300, 220],
        view: [-0.6, 6.6, -0.8, 5.6],
        points: { O: VEC.O, A: VEC.A, B: VEC.B, C: VEC_C, D: VEC_D, P: VEC_P },
        labels: { O: 'sw', A: 'se', B: 'n', C: 's', D: 'w', P: 'ne' },
        polygons: [{ pts: ['O', 'A', 'B'] }],
        segments: [['A', 'D'], ['B', 'C']],
      },
      parts: [{ answer: '\\overrightarrow{\\text{OP}}=\\dfrac{[ア]}{[イ]}\\vec{a}+\\dfrac{[ウ]}{[エ]}\\vec{b}' }],
      boxes: { ア: 1, イ: 2, ウ: 1, エ: 4 },
      solution: [
        { text: '2通りの表し方の係数を比べる。', math: '1-s=\\dfrac{2}{3}(1-t),\\qquad\\dfrac{s}{2}=t' },
        { text: '解く。', math: 's=\\dfrac{1}{2},\\quad t=\\dfrac{1}{4}' },
        { text: 'よって', math: '\\overrightarrow{\\text{OP}}=\\dfrac{1}{2}\\vec{a}+\\dfrac{1}{4}\\vec{b}' },
      ],
      point: '交点の位置ベクトルは「2つの直線上にある」ことを別々の文字で表し、係数を比較する。',
      pitfall: '係数を比べられるのは、$\\vec{a},\\ \\vec{b}$ が1次独立（平行でなく $\\vec{0}$ でない）だから。この前提を忘れない。',
    },
    {
      id: 'mx-vector-06', unit: 'vector', level: 'standard', pattern: 'space',
      text: '空間の3点 A$(1,\\ 0,\\ 0)$、B$(0,\\ 2,\\ 0)$、C$(0,\\ 0,\\ 3)$ を頂点とする $\\triangle$ABC の面積を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 7, イ: 2 },
      solution: [
        { text: '$\\overrightarrow{\\text{AB}}=(-1,2,0)$、$\\overrightarrow{\\text{AC}}=(-1,0,3)$。', math: '|\\overrightarrow{\\text{AB}}|^2=5,\\quad|\\overrightarrow{\\text{AC}}|^2=10,\\quad\\overrightarrow{\\text{AB}}\\cdot\\overrightarrow{\\text{AC}}=1' },
        { text: '面積の公式に代入する。', math: 'S=\\dfrac{1}{2}\\sqrt{5\\times10-1^2}=\\dfrac{7}{2}' },
      ],
      point: '内積を使った面積の公式は、平面でも空間でも同じ形で使える。',
      pitfall: '内積を2乗し忘れない。$(\\overrightarrow{\\text{AB}}\\cdot\\overrightarrow{\\text{AC}})^2$。',
    },
    {
      id: 'mx-vector-07', unit: 'vector', level: 'standard', pattern: 'minimum',
      text: '$|\\vec{a}|=3$、$|\\vec{b}|=4$、$|\\vec{a}-\\vec{b}|=\\sqrt{13}$ のとき、内積 $\\vec{a}\\cdot\\vec{b}$ と、$\\vec{a},\\ \\vec{b}$ がつくる三角形の面積を求めなさい。',
      parts: [{ answer: '\\vec{a}\\cdot\\vec{b}=[ア],\\quad\\text{面積}\\ [イ]\\sqrt{[ウ]}' }],
      boxes: { ア: 6, イ: 3, ウ: 3 },
      solution: [
        { text: '内積。', math: '13=9-2\\vec{a}\\cdot\\vec{b}+16,\\quad\\vec{a}\\cdot\\vec{b}=6' },
        { text: '面積。', math: 'S=\\dfrac{1}{2}\\sqrt{9\\times16-36}=\\dfrac{1}{2}\\sqrt{108}=3\\sqrt{3}' },
      ],
      point: '大きさの条件は2乗して内積の式にする。内積がわかれば面積も求まる。',
      pitfall: '$\\sqrt{108}$ を簡単にするのを忘れない。$\\sqrt{108}=6\\sqrt3$。',
    },
    {
      id: 'mx-vector-08', unit: 'vector', level: 'standard', pattern: 'minimum',
      text: '$\\vec{a}=(2,\\ 1)$、$\\vec{b}=(1,\\ -1)$ とする。実数 $t$ を動かすとき、$|\\vec{a}+t\\vec{b}|$ の最小値と、そのときの $t$ の値を求めなさい。',
      parts: [{ answer: 't=\\dfrac{[ア]}{[イ]},\\quad\\text{最小値}\\ \\dfrac{[ウ]\\sqrt{[エ]}}{[オ]}' }],
      boxes: { ア: -1, イ: 2, ウ: 3, エ: 2, オ: 2 },
      solution: [
        { text: '2乗して展開する。', math: '|\\vec{a}+t\\vec{b}|^2=|\\vec{a}|^2+2t\\,\\vec{a}\\cdot\\vec{b}+t^2|\\vec{b}|^2=5+2t+2t^2' },
        { text: '平方完成する。', math: '2\\left(t+\\dfrac{1}{2}\\right)^2+\\dfrac{9}{2}' },
        { text: '$t=-\\dfrac12$ で最小。', math: '\\sqrt{\\dfrac{9}{2}}=\\dfrac{3\\sqrt{2}}{2}' },
      ],
      point: 'ベクトルの大きさの最小は、2乗して2次関数の最小値にもちこむ。',
      pitfall: '最小値 $\\dfrac92$ で止めない。求めるのは2乗する前の大きさ。',
    },

    // ── 式と曲線 ──
    {
      id: 'mx-curveC-01', unit: 'curveC', level: 'basic', pattern: 'parabola',
      text: '放物線 $y^2=8x$ の焦点の座標と準線の方程式を求めなさい。',
      parts: [{ answer: '\\text{焦点}\\ ([ア],\\ 0),\\quad\\text{準線}\\ x=[イ]' }],
      boxes: { ア: 2, イ: -2 },
      solution: [
        { text: '$4p=8$ より $p=2$。' },
        { text: '焦点 $(2,\\ 0)$、準線 $x=-2$。' },
      ],
      point: '放物線は「焦点からの距離＝準線からの距離」となる点の集まり。',
      pitfall: '焦点を $(8,\\ 0)$ としない。$4p=8$ なので $p=2$。',
    },
    {
      id: 'mx-curveC-02', unit: 'curveC', level: 'basic', pattern: 'ellipse',
      text: '楕円 $\\dfrac{x^2}{25}+\\dfrac{y^2}{9}=1$ の焦点の座標と、長軸の長さを求めなさい。',
      parts: [{ answer: '\\text{焦点}\\ (\\pm[ア],\\ 0),\\quad\\text{長軸}\\ [イ]' }],
      boxes: { ア: 4, イ: 10 },
      solution: [
        { text: '$a=5,\\ b=3$。', math: '\\sqrt{25-9}=4' },
        { text: '焦点 $(\\pm4,\\ 0)$、長軸の長さ $2\\times5=10$。' },
      ],
      point: '楕円の焦点は $\\sqrt{a^2-b^2}$、双曲線の焦点は $\\sqrt{a^2+b^2}$。',
      pitfall: '楕円で $\\sqrt{a^2+b^2}$ としない。それは双曲線の焦点。',
    },
    {
      id: 'mx-curveC-03', unit: 'curveC', level: 'basic', pattern: 'complex',
      text: '複素数 $z=1+\\sqrt{3}i$ の絶対値と偏角（$0\\leqq\\arg z<2\\pi$）を求めなさい。',
      parts: [{ answer: '|z|=[ア],\\quad\\arg z=\\dfrac{\\pi}{[イ]}' }],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: '絶対値。', math: '|z|=\\sqrt{1+3}=2' },
        { text: '$z=2\\left(\\dfrac12+\\dfrac{\\sqrt3}{2}i\\right)$ より', math: '\\arg z=\\dfrac{\\pi}{3}' },
      ],
      point: '極形式は、絶対値でくくってから $\\cos,\\ \\sin$ の値を読む。',
      pitfall: '偏角を $\\dfrac{\\pi}{6}$ としない。実部が $\\cos$、虚部が $\\sin$。',
    },
    {
      id: 'mx-curveC-04', unit: 'curveC', level: 'basic', pattern: 'complex',
      text: '$(1+i)^8$ を計算しなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 16 },
      solution: [
        { text: 'ド・モアブルの定理より', math: '(\\sqrt{2})^8(\\cos2\\pi+i\\sin2\\pi)' },
        { text: '計算する。', math: '16\\times1=16' },
      ],
      point: '複素数の累乗は、極形式にしてド・モアブルの定理を使う。',
      pitfall: '$(\\sqrt2)^8$ を $8$ としない。$(\\sqrt2)^8=2^4=16$。',
    },
    {
      id: 'mx-curveC-05', unit: 'curveC', level: 'standard', pattern: 'ellipse',
      text: '双曲線 $\\dfrac{x^2}{16}-\\dfrac{y^2}{9}=1$ の焦点の座標と漸近線の方程式を求めなさい。',
      parts: [{ answer: '\\text{焦点}\\ (\\pm[ア],\\ 0),\\quad\\text{漸近線}\\ y=\\pm\\dfrac{[イ]}{[ウ]}x' }],
      boxes: { ア: 5, イ: 3, ウ: 4 },
      solution: [
        { text: '$a=4,\\ b=3$。', math: '\\sqrt{16+9}=5' },
        { text: '焦点 $(\\pm5,\\ 0)$、漸近線 $y=\\pm\\dfrac34x$。' },
      ],
      point: '双曲線の漸近線は、右辺の1を0にした式 $\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=0$ から出てくる。',
      pitfall: '漸近線を $y=\\pm\\dfrac43x$ としない。傾きは $\\dfrac{b}{a}$。',
    },
    {
      id: 'mx-curveC-06', unit: 'curveC', level: 'standard', pattern: 'polar',
      text: '極方程式 $r=4\\cos\\theta$ が表す図形を、直交座標で答えなさい。',
      parts: [{ answer: '\\text{中心}\\ ([ア],\\ [イ]),\\ \\text{半径}\\ [ウ]\\ \\text{の円}' }],
      boxes: { ア: 2, イ: 0, ウ: 2 },
      solution: [
        { text: '直交座標に直す。', math: 'x^2+y^2=4x' },
        { text: '平方完成する。', math: '(x-2)^2+y^2=4' },
      ],
      point: '極方程式は、$r^2,\\ r\\cos\\theta,\\ r\\sin\\theta$ が出るように変形してから $x,\\ y$ に直す。',
      pitfall: '両辺を $r$ でわって $1=4\\cos\\theta/r$ のような形にしない。$r$ をかけて直す。',
    },
    {
      id: 'mx-curveC-07', unit: 'curveC', level: 'standard', pattern: 'complex',
      text: '方程式 $z^3=8i$ について答えなさい。',
      parts: [
        { q: '解のうち、実部が正であるもの', answer: 'z=\\sqrt{[ア]}+[イ]i' },
        { q: '3つの解を複素数平面上の点とするとき、それらを頂点とする三角形の面積', answer: '[ウ]\\sqrt{[エ]}' },
      ],
      boxes: { ア: 3, イ: 1, ウ: 3, エ: 3 },
      solution: [
        { text: '$r^3=8$、$3\\theta=\\dfrac{\\pi}{2}+2k\\pi$ より $r=2$、$\\theta=\\dfrac{\\pi}{6},\\ \\dfrac{5\\pi}{6},\\ \\dfrac{3\\pi}{2}$。' },
        { text: '実部が正なのは $\\theta=\\dfrac{\\pi}{6}$ のとき。', math: 'z=2\\left(\\dfrac{\\sqrt{3}}{2}+\\dfrac{1}{2}i\\right)=\\sqrt{3}+i' },
        { text: '3点は半径2の円に内接する正三角形で、1辺は $2\\sqrt3$。', math: '\\dfrac{\\sqrt{3}}{4}\\times(2\\sqrt{3})^2=3\\sqrt{3}' },
      ],
      point: '$z^n=w$ の解は、極形式で「絶対値の $n$ 乗根」「偏角を $n$ 等分（$2\\pi$ ずつずらす）」で求める。',
      pitfall: '偏角を $\\dfrac{\\pi}{6}$ の1つだけにしない。$2k\\pi$ を加えた3つがある。',
    },
    {
      id: 'mx-curveC-08', unit: 'curveC', level: 'standard', pattern: 'geometry',
      text: '複素数平面上で、3点 $0,\\ \\alpha=2+i,\\ \\beta$ が正三角形の頂点になっている。$\\beta$ の虚部が正のとき、$\\beta$ を求めなさい。',
      parts: [{ answer: '\\beta=\\dfrac{[ア]-\\sqrt{[イ]}}{[ウ]}+\\dfrac{[エ]+[オ]\\sqrt{[カ]}}{[キ]}i' }],
      boxes: { ア: 2, イ: 3, ウ: 2, エ: 1, オ: 2, カ: 3, キ: 2 },
      solution: [
        { text: '$\\dfrac{\\pi}{3}$ 回転する。', math: '(2+i)\\left(\\dfrac{1}{2}+\\dfrac{\\sqrt{3}}{2}i\\right)=1+\\sqrt{3}i+\\dfrac{1}{2}i-\\dfrac{\\sqrt{3}}{2}' },
        { text: '整理する。虚部 $\\sqrt3+\\dfrac12>0$ なので条件に合う。', math: '\\beta=\\dfrac{2-\\sqrt{3}}{2}+\\dfrac{1+2\\sqrt{3}}{2}i' },
        { text: '$-\\dfrac{\\pi}{3}$ 回転では虚部が $\\dfrac12-\\sqrt3<0$ になるので合わない。' },
      ],
      point: '複素数平面での回転は、絶対値1の複素数をかけること。正三角形は $\\pm60^\\circ$ の回転でつくれる。',
      pitfall: '回転の向きを1つだけにしない。2つの候補から、条件（虚部が正）に合う方を選ぶ。',
    },

    // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
    {
      id: 'mx-vector-09', unit: 'vector', level: 'basic', pattern: 'component',
      text: '$\\vec{a}=(5,\\ 0)$、$\\vec{c}=(x,\\ y)$ とする。$|\\vec{c}|=5$、$\\vec{a}\\cdot\\vec{c}=15$ で、$y>0$ である。',
      parts: [
        { q: '$x,\\ y$ の値を求めなさい。', answer: 'x=[ア],\\quad y=[イ]' },
        { q: '$|\\vec{a}+\\vec{c}|$ を求めなさい。', answer: '[ウ]\\sqrt{5}' },
      ],
      boxes: { ア: 3, イ: 4, ウ: 4 },
      solution: [
        { text: '内積を成分で表す。', math: '5x+0\\cdot y=15,\\quad x=3' },
        { text: '大きさの条件から', math: 'x^2+y^2=25,\\quad y^2=16,\\quad y=4\\ (y>0)' },
        { text: '成分をたして大きさを求める。', math: '\\vec{a}+\\vec{c}=(8,\\ 4),\\quad\\sqrt{64+16}=4\\sqrt{5}' },
      ],
      point: '大きさと内積の条件は、成分で表すと連立方程式になる。',
      pitfall: '$|\\vec{a}+\\vec{c}|$ を $|\\vec{a}|+|\\vec{c}|=10$ としない。',
    },
    {
      id: 'mx-vector-10', unit: 'vector', level: 'basic', pattern: 'inner',
      text: '空間の3点 A$(1,\\ 0,\\ 2)$、B$(2,\\ 2,\\ 3)$、C$(3,\\ 1,\\ 1)$ について答えなさい。',
      parts: [
        { q: '$\\angle$BAC の大きさを求めなさい。', answer: '[ア]^\\circ' },
        { q: '$\\triangle$ABC の面積を求めなさい。', answer: '\\dfrac{[イ]\\sqrt{3}}{2}' },
      ],
      boxes: { ア: 60, イ: 3 },
      solution: [
        { text: '成分を求める。', math: '\\overrightarrow{\\text{AB}}=(1,\\ 2,\\ 1),\\quad\\overrightarrow{\\text{AC}}=(2,\\ 1,\\ -1)' },
        { text: '内積と大きさから', math: '\\cos\\angle\\text{BAC}=\\dfrac{2+2-1}{\\sqrt{6}\\sqrt{6}}=\\dfrac{3}{6}=\\dfrac{1}{2}' },
        { text: '面積は', math: '\\dfrac{1}{2}\\times\\sqrt{6}\\times\\sqrt{6}\\times\\dfrac{\\sqrt{3}}{2}=\\dfrac{3\\sqrt{3}}{2}' },
      ],
      point: '空間でも、なす角は $\\cos\\theta=\\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}$ で求める。',
      pitfall: '点Aから出るベクトルを使う。位置ベクトルどうしの内積をとらない。',
    },
    {
      id: 'mx-vector-11', unit: 'vector', level: 'standard', pattern: 'position',
      text: '$\\triangle$ABC と点Mがあり、点Pを $\\overrightarrow{\\text{MP}}=\\dfrac{1}{6}\\overrightarrow{\\text{MA}}+\\dfrac{1}{3}\\overrightarrow{\\text{MB}}+\\dfrac{1}{2}\\overrightarrow{\\text{MC}}$ で定めると、PはMの位置によらず決まる。直線APと辺BCの交点をDとする。',
      figure: {
        label: '三角形ABCの内部の点Pと、直線APと辺BCの交点D',
        size: [270, 220],
        view: [-1, 9, -1, 7],
        points: { A: [2, 6], B: [0, 0], C: [8, 0], D: [4.8, 0], P: [2 + (5 / 6) * 2.8, 1] },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's', P: 'e' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D']],
      },
      parts: [
        { q: '$\\overrightarrow{\\text{AP}}$ を $\\overrightarrow{\\text{AB}},\\ \\overrightarrow{\\text{AC}}$ で表しなさい。', answer: '\\dfrac{1}{[ア]}\\overrightarrow{\\text{AB}}+\\dfrac{1}{[イ]}\\overrightarrow{\\text{AC}}' },
        { q: 'BD：DC を求めなさい。', answer: '[ウ]:[エ]' },
        { q: 'AP：PD を求めなさい。', answer: '[オ]:1' },
      ],
      boxes: { ア: 3, イ: 2, ウ: 3, エ: 2, オ: 5 },
      solution: [
        { text: 'MがAと一致するときを考えると、$\\overrightarrow{\\text{MA}}=\\vec{0}$。', math: '\\overrightarrow{\\text{AP}}=\\dfrac{1}{3}\\overrightarrow{\\text{AB}}+\\dfrac{1}{2}\\overrightarrow{\\text{AC}}' },
        { text: '係数の和 $\\dfrac{5}{6}$ でくくる。', math: '\\overrightarrow{\\text{AP}}=\\dfrac{5}{6}\\cdot\\dfrac{2\\overrightarrow{\\text{AB}}+3\\overrightarrow{\\text{AC}}}{5}' },
        { text: '分数の部分が $\\overrightarrow{\\text{AD}}$ なので、BD：DC$=3:2$、AP：PD$=5:1$。' },
      ],
      point: '係数の和でくくると、辺を内分する点の式があらわれる。',
      pitfall: '$\\dfrac{2\\overrightarrow{\\text{AB}}+3\\overrightarrow{\\text{AC}}}{5}$ は、BCを $3:2$ に内分する点。係数の順と逆になる。',
    },
    {
      id: 'mx-vector-12', unit: 'vector', level: 'standard', pattern: 'space',
      text: '空間の4点 A$(1,\\ 1,\\ 0)$、B$(2,\\ 3,\\ 1)$、C$(3,\\ 0,\\ 2)$、D$(4,\\ -3,\\ a)$ が同じ平面上にある。',
      parts: [
        { q: '$\\overrightarrow{\\text{AD}}=s\\overrightarrow{\\text{AB}}+t\\overrightarrow{\\text{AC}}$ となる実数 $s,\\ t$ の値を求めなさい。', answer: 's=[ア],\\quad t=[イ]' },
        { q: '$a$ の値を求めなさい。', answer: 'a=[ウ]' },
      ],
      boxes: { ア: -1, イ: 2, ウ: 3 },
      solution: [
        { text: '成分を求める。', math: '\\overrightarrow{\\text{AB}}=(1,\\ 2,\\ 1),\\quad\\overrightarrow{\\text{AC}}=(2,\\ -1,\\ 2),\\quad\\overrightarrow{\\text{AD}}=(3,\\ -4,\\ a)' },
        { text: '$x$ 成分と $y$ 成分をくらべる。', math: 's+2t=3,\\quad2s-t=-4' },
        { text: '解いて $s=-1,\\ t=2$。$z$ 成分から', math: 'a=s+2t=3' },
      ],
      point: '4点が同じ平面上にあるとき、1点から出る3つのベクトルのうち1つは、残り2つで表せる。',
      pitfall: '$\\overrightarrow{\\text{AD}}$ の $y$ 成分は $-3-1=-4$。点Aの座標をひくのを忘れない。',
    },
    {
      id: 'mx-vector-13', unit: 'vector', level: 'standard', pattern: 'minimum',
      text: '空間で、点A$(4,\\ 1,\\ -1)$ を通り、$\\vec{d}=(1,\\ 1,\\ -1)$ に平行な直線を $\\ell$ とする。点Pが $\\ell$ 上を動くとき、原点Oとの距離OPについて答えなさい。',
      parts: [
        { q: 'OPが最小になるときの点Pの座標を求めなさい。', answer: '([ア],\\ [イ],\\ [ウ])' },
        { q: 'OPの最小値を求めなさい。', answer: '\\sqrt{[エ]}' },
      ],
      boxes: { ア: 2, イ: -1, ウ: 1, エ: 6 },
      solution: [
        { text: '実数 $t$ を使って $\\overrightarrow{\\text{OP}}=(4+t,\\ 1+t,\\ -1-t)$ と表す。' },
        { text: 'OPが最小になるのは $\\overrightarrow{\\text{OP}}\\perp\\vec{d}$ のとき。', math: '(4+t)+(1+t)-(-1-t)=3t+6=0,\\quad t=-2' },
        { text: 'P$(2,\\ -1,\\ 1)$ なので', math: '\\sqrt{4+1+1}=\\sqrt{6}' },
      ],
      point: '点と直線の距離が最小になるのは、直線に垂直なとき。内積 $0$ の条件で $t$ が決まる。',
      pitfall: '$\\vec{d}$ の $z$ 成分は $-1$。内積をとるときの符号に注意する。',
    },
    {
      id: 'mx-curveC-09', unit: 'curveC', level: 'standard', pattern: 'parabola',
      text: '放物線 $y^2-4y-8x+20=0$ について答えなさい。',
      parts: [
        { q: '頂点の座標を求めなさい。', answer: '([ア],\\ [イ])' },
        { q: '焦点の座標を求めなさい。', answer: '([ウ],\\ [エ])' },
        { q: '準線の方程式を求めなさい。', answer: 'x=[オ]' },
      ],
      boxes: { ア: 2, イ: 2, ウ: 4, エ: 2, オ: 0 },
      solution: [
        { text: '$y$ について平方完成する。', math: '(y-2)^2=8x-16=8(x-2)' },
        { text: '放物線 $y^2=8x$ を $x$ 軸方向に $2$、$y$ 軸方向に $2$ だけ平行移動したもの。' },
        { text: '$y^2=4px$ で $p=2$。焦点 $(2,\\ 0)$ と準線 $x=-2$ を同じだけ動かす。', math: '\\text{焦点}\\ (4,\\ 2),\\quad\\text{準線}\\ x=0' },
      ],
      point: '平行移動した曲線は、もとの曲線の焦点・準線・頂点もすべて同じだけ動かして考える。',
      pitfall: '平行移動する前の焦点 $(2,\\ 0)$ をそのまま答えない。',
    },
    {
      id: 'mx-curveC-10', unit: 'curveC', level: 'standard', pattern: 'ellipse',
      text: '複素数平面上で $|z-2|+|z+2|=6$ を満たす点 $z=x+yi$ の全体がつくる図形を考える。',
      parts: [
        { q: 'この図形の方程式を求めなさい。', answer: '\\dfrac{x^2}{[ア]}+\\dfrac{y^2}{[イ]}=1' },
        { q: 'この図形と虚軸の交点のうち、虚部が正のものを求めなさい。', answer: '\\sqrt{[ウ]}\\,i' },
      ],
      boxes: { ア: 9, イ: 5, ウ: 5 },
      solution: [
        { text: '点 $z$ と、2点 $2,\\ -2$ の距離の和が $6$ で一定なので、2点を焦点とする楕円。' },
        { text: '長軸の長さが $6$ なので $a=3$、焦点から $c=2$。', math: 'b^2=a^2-c^2=9-4=5' },
        { text: '方程式は $\\dfrac{x^2}{9}+\\dfrac{y^2}{5}=1$。$x=0$ のとき $y=\\pm\\sqrt{5}$。' },
      ],
      point: '$|z-\\alpha|$ は点 $z$ と点 $\\alpha$ の距離。2点からの距離の和が一定な点の集まりは楕円になる。',
      pitfall: '$6$ は $a$ ではなく $2a$。',
    },
    {
      id: 'mx-curveC-11', unit: 'curveC', level: 'standard', pattern: 'polar',
      text: '極方程式 $r=6|\\sin\\theta|\\ (0\\leqq\\theta<2\\pi)$ の表す図形Cについて答えなさい。',
      parts: [
        { q: '$\\theta=\\dfrac{7}{6}\\pi$ のときの $r$ の値を求めなさい。', answer: 'r=[ア]' },
        { q: 'Cのうち $0\\leqq\\theta\\leqq\\pi$ の部分は円である。中心の直交座標と半径を求めなさい。', answer: '\\text{中心}\\ (0,\\ [イ]),\\quad\\text{半径}\\ [ウ]' },
        { q: 'Cで囲まれた部分の面積の和を求めなさい。', answer: '[エ]\\pi' },
      ],
      boxes: { ア: 3, イ: 3, ウ: 3, エ: 18 },
      solution: [
        { text: '$\\sin\\dfrac{7}{6}\\pi=-\\dfrac{1}{2}$ なので', math: 'r=6\\times\\left|-\\dfrac{1}{2}\\right|=3' },
        { text: '$0\\leqq\\theta\\leqq\\pi$ では $r=6\\sin\\theta$。両辺に $r$ をかける。', math: 'x^2+y^2=6y,\\quad x^2+(y-3)^2=9' },
        { text: '$\\pi\\leqq\\theta<2\\pi$ では $r=-6\\sin\\theta$ で、$x^2+(y+3)^2=9$。同じ大きさの円が2つ。', math: '9\\pi\\times2=18\\pi' },
      ],
      point: '極方程式は、両辺に $r$ をかけて $r^2=x^2+y^2,\\ r\\sin\\theta=y$ を使うと、直交座標の方程式になる。',
      pitfall: '絶対値があるので、$x$ 軸の下側にも円ができる。',
    },
    {
      id: 'mx-curveC-12', unit: 'curveC', level: 'standard', pattern: 'complex',
      text: '$\\alpha=1+\\sqrt{3}i,\\ \\beta=\\sqrt{2}(1+i)$ とする。',
      parts: [
        { q: '$|\\alpha|$ と $|\\beta|$ を求めなさい。', answer: '|\\alpha|=[ア],\\quad|\\beta|=[イ]' },
        { q: '$\\dfrac{\\alpha}{\\beta}$ の偏角（$0$ 以上 $2\\pi$ 未満）を求めなさい。', answer: '\\dfrac{\\pi}{[ウ]}' },
        { q: '$\\alpha^n=\\beta^n$ を満たす最小の自然数 $n$ を求めなさい。', answer: 'n=[エ]' },
      ],
      boxes: { ア: 2, イ: 2, ウ: 12, エ: 24 },
      solution: [
        { text: '極形式で表す。', math: '\\alpha=2\\left(\\cos\\dfrac{\\pi}{3}+i\\sin\\dfrac{\\pi}{3}\\right),\\quad\\beta=2\\left(\\cos\\dfrac{\\pi}{4}+i\\sin\\dfrac{\\pi}{4}\\right)' },
        { text: '商の偏角は、偏角の差。', math: '\\dfrac{\\pi}{3}-\\dfrac{\\pi}{4}=\\dfrac{\\pi}{12}' },
        { text: '$\\left(\\dfrac{\\alpha}{\\beta}\\right)^n=1$ となるのは $\\dfrac{n\\pi}{12}$ が $2\\pi$ の整数倍のとき。', math: 'n=24' },
      ],
      point: '$\\alpha^n=\\beta^n$ は $\\left(\\dfrac{\\alpha}{\\beta}\\right)^n=1$ と同じ。絶対値が1なら、偏角だけを考えればよい。',
      pitfall: '$\\dfrac{n\\pi}{12}=\\pi$ では $-1$ になる。$2\\pi$ の倍数が必要。',
    },
    {
      id: 'mx-curveC-13', unit: 'curveC', level: 'standard', pattern: 'geometry',
      text: '複素数平面上に、3点A$(1+i)$、B$(4+2i)$、C$(-1+7i)$ がある。',
      parts: [
        { q: '$\\alpha=1+i,\\ \\beta=4+2i,\\ \\gamma=-1+7i$ とするとき、$\\dfrac{\\gamma-\\alpha}{\\beta-\\alpha}$ の値を求めなさい。', answer: '[ア]i' },
        { q: '$\\angle$BAC の大きさを求めなさい。', answer: '[イ]^\\circ' },
        { q: '$\\triangle$ABC の面積を求めなさい。', answer: '[ウ]' },
      ],
      boxes: { ア: 2, イ: 90, ウ: 10 },
      solution: [
        { text: '差を求める。', math: '\\gamma-\\alpha=-2+6i,\\quad\\beta-\\alpha=3+i' },
        { text: 'わり算をする。', math: '\\dfrac{-2+6i}{3+i}=\\dfrac{(-2+6i)(3-i)}{10}=\\dfrac{20i}{10}=2i' },
        { text: '偏角が $\\dfrac{\\pi}{2}$ なので $\\angle$BAC$=90^\\circ$。AC＝2AB で、AB$=\\sqrt{10}$。', math: '\\dfrac{1}{2}\\times\\sqrt{10}\\times2\\sqrt{10}=10' },
      ],
      point: '$\\dfrac{\\gamma-\\alpha}{\\beta-\\alpha}$ の偏角が $\\angle$BAC、絶対値が $\\dfrac{\\text{AC}}{\\text{AB}}$ を表す。',
      pitfall: '純虚数なら垂直、実数なら3点は一直線上にある。',
    },
  ],
}
