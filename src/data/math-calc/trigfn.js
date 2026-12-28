// 数学の入試の計算：三角関数（数II）。形は src/data/math-calc.js の冒頭を参照。
// 段ごとに確かめる（kind 'check'）問題の v は、教材の式とは別に、数で計算して true になる式。
const DOUBLE = '2倍角の公式：$\\sin2\\theta=2\\sin\\theta\\cos\\theta$、$\\cos2\\theta=1-2\\sin^2\\theta=2\\cos^2\\theta-1$。'
const ONE = '1種類の三角関数にそろえると、2次関数・2次方程式として扱える。そろえた文字の範囲（$-1\\leqq\\sin x\\leqq1$）を忘れない。'
const SYNTH = '合成：$a\\sin x+b\\cos x=\\sqrt{a^2+b^2}\\sin(x+\\alpha)$。$\\alpha$ は $\\cos\\alpha=\\dfrac{a}{\\sqrt{a^2+b^2}}$、$\\sin\\alpha=\\dfrac{b}{\\sqrt{a^2+b^2}}$ の角。'
const P = Math.PI
const grid = (f) => `(()=>{let m=-1e9,n=1e9;for(let k=0;k<20000;k++){const x=k*2*Math.PI/20000;const y=${f};if(y>m)m=y;if(y<n)n=y}return [m,n]})()`

export const MATH_CALC_TRIGFN = [
  {
    id: 'mc-trigfn-01', kind: 'check', type: '2倍角で sin の2次不等式に', q: '\\cos2x<\\sin x\\ (0\\leqq x<2\\pi)', text: '$0\\leqq x<2\\pi$ のとき、不等式 $\\cos2x<\\sin x$ を解きなさい。', answer: '\\dfrac{\\pi}{6}<x<\\dfrac{5}{6}\\pi',
    steps: [
      ['$\\cos2x=1-2\\sin^2x$ で $\\sin x$ だけの式にする', DOUBLE + ONE, '1-2\\sin^2x<\\sin x',
        [['$\\cos2x=2\\cos x$ とする', '$\\cos2x$ は $\\cos x$ の2倍ではない。2倍角の公式を使う。'],
          ['$\\cos2x=1-\\sin^2x$ とする', '$\\cos2x=1-2\\sin^2x$。係数の $2$ を落としている。$1-\\sin^2x$ は $\\cos^2x$ のこと。']], '[0.3,1,2,4].every(x=>Math.abs(Math.cos(2*x)-(1-2*Math.sin(x)**2))<1e-12)'],
      ['$\\sin x=s$ とおいて因数分解する', '$2s^2+s-1>0$、$(2s-1)(s+1)>0$。', '(2\\sin x-1)(\\sin x+1)>0',
        [['式を書きかえて $(2s+1)(s-1)>0$ にする', '展開すると $2s^2-s-1$。$s$ の係数が合わない。'],
          ['不等号の向きを $<0$ にする', '移項して $2s^2+s-1>0$。$1-2s^2<s$ は $0<2s^2+s-1$。']], '[0.3,1,2,4].every(x=>{const s=Math.sin(x);return (Math.cos(2*x)<s)===((2*s-1)*(s+1)>0)})'],
      ['$\\sin x+1\\geqq0$ なので $2\\sin x-1>0$、$\\sin x>\\dfrac12$', '$\\sin x=-1$ のとき積は $0$ で成り立たない。それ以外は $\\sin x+1>0$。単位円で $\\sin x>\\dfrac12$ の範囲を読む。', '\\dfrac{\\pi}{6}<x<\\dfrac{5}{6}\\pi',
        [['$\\sin x<-1$ も解とする', '$\\sin x$ は $-1$ より小さくならない。'],
          ['$\\dfrac{\\pi}{3}<x<\\dfrac23\\pi$ にする', '$\\sin x=\\dfrac12$ になるのは $\\dfrac{\\pi}{6}$ と $\\dfrac56\\pi$。$\\dfrac{\\pi}{3}$ は $\\dfrac{\\sqrt3}{2}$。']], '[0.1,0.6,1,2.5,2.7,3,4,5,6].every(x=>(Math.cos(2*x)<Math.sin(x))===(x>Math.PI/6+1e-9&&x<5*Math.PI/6-1e-9))'],
    ],
  },
  {
    id: 'mc-trigfn-02', kind: 'check', type: '振幅と周期を読む', q: 'y=\\dfrac{1}{5}\\sin3\\theta', text: '関数 $y=\\dfrac15\\sin3\\theta$ の最大値と周期を求めなさい。', answer: '\\text{最大値 }\\dfrac{1}{5},\\ \\text{周期 }\\dfrac{2}{3}\\pi',
    steps: [
      ['$\\sin3\\theta$ のとる範囲から最大値を出す', '$-1\\leqq\\sin3\\theta\\leqq1$ なので、$\\dfrac15$ 倍して最大値は $\\dfrac15$。', '\\text{最大値 }\\dfrac{1}{5}',
        [['最大値を $\\dfrac35$ にする', '$\\theta$ の係数 $3$ は周期を変えるだけ。高さは変えない。'],
          ['最大値を $1$ にする', '$\\sin3\\theta$ の最大値 $1$ に $\\dfrac15$ をかける。']], `Math.abs(${grid('Math.sin(3*x)/5')}[0]-0.2)<1e-6`],
      ['$\\sin k\\theta$ の周期 $\\dfrac{2\\pi}{k}$ で周期を出す', '$\\theta$ を $3$ 倍すると、グラフは横に $\\dfrac13$ に縮む。周期は $\\dfrac{2\\pi}{3}$。', '\\text{最大値 }\\dfrac{1}{5},\\ \\text{周期 }\\dfrac{2}{3}\\pi',
        [['周期を $6\\pi$ にする', '$\\theta$ の係数が大きいほど速くくり返す。$2\\pi\\times3$ ではなく $2\\pi\\div3$。'],
          ['周期を $\\dfrac{2\\pi}{5}$ にする', '周期を決めるのは $\\theta$ の係数 $3$。前の $\\dfrac15$ は高さ。']], '[0.2,1.1,2.5].every(t=>Math.abs(Math.sin(3*(t+2*Math.PI/3))-Math.sin(3*t))<1e-12) && Math.abs(Math.sin(3*(0.2+Math.PI/3))-Math.sin(0.6))>1e-3'],
    ],
  },
  {
    id: 'mc-trigfn-03', kind: 'check', type: '弧の長さは rθ', q: 'r=4,\\ \\theta=\\dfrac{5}{12}\\pi', text: '半径 $4$、中心角 $\\dfrac{5}{12}\\pi$ の扇形の弧の長さを求めなさい。', answer: '\\dfrac{5}{3}\\pi',
    steps: [
      ['弧度法の弧の長さの公式 $l=r\\theta$ を使う', '弧度法では、半径 $r$、中心角 $\\theta$ の弧の長さは $r\\theta$。', 'l=4\\times\\dfrac{5}{12}\\pi',
        [['$l=2\\pi r\\times\\dfrac{5}{12}\\pi$ にする', '弧度法の角は「弧の長さ÷半径」のこと。半径に角をかければ弧の長さになる。$2\\pi$ をさらにかけない。'],
          ['$l=\\dfrac12r^2\\theta$ にする', 'それは扇形の面積の公式。弧の長さは $r\\theta$。']], 'Math.abs(2*Math.PI*4*(5*Math.PI/12)/(2*Math.PI)-4*5*Math.PI/12)<1e-12'],
      ['約分する', '$\\dfrac{20}{12}\\pi=\\dfrac53\\pi$。', '\\dfrac{5}{3}\\pi',
        [['$\\dfrac{20}{12}\\pi$ のまま答える', '$20$ と $12$ は $4$ で約分できる。'],
          ['$\\dfrac{5}{48}\\pi$ にする', '$4$ は分子にかける。分母にかけると小さくなりすぎる。']], 'Math.abs(4*5*Math.PI/12-5*Math.PI/3)<1e-12'],
    ],
  },
  {
    id: 'mc-trigfn-04', kind: 'check', type: '扇形の面積は ½r²θ', q: 'r=4,\\ \\theta=\\dfrac{5}{12}\\pi', text: '半径 $4$、中心角 $\\dfrac{5}{12}\\pi$ の扇形の面積を求めなさい。', answer: '\\dfrac{10}{3}\\pi',
    steps: [
      ['弧度法の面積の公式 $S=\\dfrac12r^2\\theta$ を使う', '円の面積 $\\pi r^2$ のうち $\\dfrac{\\theta}{2\\pi}$ の割合。$\\pi r^2\\times\\dfrac{\\theta}{2\\pi}=\\dfrac12r^2\\theta$。', 'S=\\dfrac{1}{2}\\times4^2\\times\\dfrac{5}{12}\\pi',
        [['$S=r^2\\theta$ にする', '$\\dfrac12$ を落としている。$\\dfrac12r^2\\theta$。'],
          ['$S=\\dfrac12r\\theta$ にする', '$r$ は2乗する。$\\dfrac12rl$（$l$ は弧の長さ）とまちがえている。']], 'Math.abs(Math.PI*16*(5*Math.PI/12)/(2*Math.PI)-0.5*16*5*Math.PI/12)<1e-12'],
      ['計算して約分する', '$8\\times\\dfrac{5}{12}\\pi=\\dfrac{40}{12}\\pi=\\dfrac{10}{3}\\pi$。', '\\dfrac{10}{3}\\pi',
        [['$\\dfrac{20}{3}\\pi$ にする', '$\\dfrac12\\times16=8$。$16$ のままかけている。'],
          ['$\\dfrac{40}{12}\\pi$ のまま答える', '$40$ と $12$ は $4$ で約分できる。約分しきった形で答える。']], 'Math.abs(0.5*16*5*Math.PI/12-10*Math.PI/3)<1e-12'],
    ],
  },
  {
    id: 'mc-trigfn-05', kind: 'check', type: '2倍角の公式を逆に使う', q: '\\cos2\\theta=-\\dfrac{3}{5}', text: '鋭角 $\\theta$ が $\\cos2\\theta=-\\dfrac35$ を満たすとき、$\\cos\\theta$ を求めなさい。', answer: '\\cos\\theta=\\dfrac{\\sqrt{5}}{5}',
    steps: [
      ['$\\cos2\\theta=2\\cos^2\\theta-1$ で $\\cos^2\\theta$ を出す', DOUBLE + '$2\\cos^2\\theta-1=-\\dfrac35$ から $\\cos^2\\theta=\\dfrac15$。', '\\cos^2\\theta=\\dfrac{1}{5}',
        [['$\\cos\\theta=\\dfrac12\\cos2\\theta$ にする', '$\\cos2\\theta$ は $\\cos\\theta$ の2倍ではない。2倍角の公式を使う。'],
          ['$2\\cos^2\\theta-1=-\\dfrac35$ から $\\cos^2\\theta=-\\dfrac45$ にする', '$1$ を移項して $2\\cos^2\\theta=\\dfrac25$。$\\cos^2\\theta=\\dfrac15$。']], '(()=>{const t=Math.acos(-0.6)/2;return Math.abs(Math.cos(t)**2-0.2)<1e-12})()'],
      ['鋭角なので正のほうをとって有理化する', '$\\cos\\theta=\\dfrac{1}{\\sqrt5}=\\dfrac{\\sqrt5}{5}$。', '\\cos\\theta=\\dfrac{\\sqrt{5}}{5}',
        [['$\\cos\\theta=\\pm\\dfrac{\\sqrt5}{5}$ にする', '$\\theta$ は鋭角なので $\\cos\\theta>0$。'],
          ['$\\cos\\theta=\\dfrac15$ にする', '$\\cos^2\\theta=\\dfrac15$ なので、根号をとる。']], '(()=>{const t=Math.acos(-0.6)/2;return t<Math.PI/2 && Math.abs(Math.cos(t)-Math.sqrt(5)/5)<1e-12})()'],
    ],
  },
  {
    id: 'mc-trigfn-06', kind: 'check', type: 'tan の2倍角', q: '\\tan4\\theta', text: '鋭角 $\\theta$ が $\\cos2\\theta=-\\dfrac35$ を満たすとき、$\\tan4\\theta$ を求めなさい。', answer: '\\tan4\\theta=\\dfrac{24}{7}',
    steps: [
      ['$\\sin2\\theta$ を出して $\\tan2\\theta$ を求める', '$0<2\\theta<\\pi$ なので $\\sin2\\theta>0$。$\\sin2\\theta=\\dfrac45$、$\\tan2\\theta=\\dfrac{4/5}{-3/5}=-\\dfrac43$。', '\\tan2\\theta=-\\dfrac{4}{3}',
        [['式を書きかえて $\\sin2\\theta=-\\dfrac45$ にする', '$\\theta$ が鋭角なら $2\\theta$ は $0$ と $\\pi$ の間で、$\\sin$ は正。'],
          ['$\\tan2\\theta=-\\dfrac34$ にする', '$\\tan=\\dfrac{\\sin}{\\cos}$。$\\dfrac{4}{-3}$ で、逆になっている。']], '(()=>{const t=Math.acos(-0.6)/2;return Math.abs(Math.tan(2*t)+4/3)<1e-12})()'],
      ['$\\tan$ の2倍角の公式を使う', '$\\tan4\\theta=\\dfrac{2\\tan2\\theta}{1-\\tan^22\\theta}=\\dfrac{-\\frac83}{1-\\frac{16}{9}}=\\dfrac{-\\frac83}{-\\frac79}$。', '\\tan4\\theta=\\dfrac{24}{7}',
        [['分母を計算して $1+\\tan^22\\theta$ にする', '$\\tan$ の2倍角の分母は $1-\\tan^2$。'],
          ['$\\dfrac{-\\frac83}{-\\frac79}$ を負にする', '分子も分母も負なので、負÷負で正になる。']], '(()=>{const t=Math.acos(-0.6)/2;return Math.abs(Math.tan(4*t)-24/7)<1e-9})()'],
    ],
  },
  {
    id: 'mc-trigfn-07', kind: 'check', type: 'sin だけの式にそろえる', q: 'y=2\\cos2x+6\\sin^2x-\\cos^2x-2\\sin x+2', text: '関数 $y=2\\cos2x+6\\sin^2x-\\cos^2x-2\\sin x+2$ を $\\sin x$ だけの式で表しなさい。', answer: 'y=3\\sin^2x-2\\sin x+3',
    steps: [
      ['$\\cos2x=1-2\\sin^2x$、$\\cos^2x=1-\\sin^2x$ でおきかえる', DOUBLE + ONE, 'y=2(1-2\\sin^2x)+6\\sin^2x-(1-\\sin^2x)-2\\sin x+2',
        [['$\\cos2x=2\\cos^2x-1$ でおきかえる', '$\\cos$ が残る。$\\sin$ にそろえるには $1-2\\sin^2x$。'],
          ['$\\cos^2x=\\sin^2x-1$ とする', '$\\sin^2x+\\cos^2x=1$ から $\\cos^2x=1-\\sin^2x$。']], '[0.3,1.2,2.5,4].every(x=>Math.abs(2*Math.cos(2*x)+6*Math.sin(x)**2-Math.cos(x)**2-2*Math.sin(x)+2-(2*(1-2*Math.sin(x)**2)+6*Math.sin(x)**2-(1-Math.sin(x)**2)-2*Math.sin(x)+2))<1e-12)'],
      ['かっこをはずして整理する', '$\\sin^2x$ の項：$-4+6+1=3$。数の項：$2-1+2=3$。', 'y=3\\sin^2x-2\\sin x+3',
        [['$-(1-\\sin^2x)$ を $-1-\\sin^2x$ にする', 'かっこの前が $-$ なので $+\\sin^2x$。'],
          ['数の項を $2+1+2=5$ にする', '$-(1-\\sin^2x)$ の $1$ はひく。$2-1+2=3$。']], '[0.3,1.2,2.5,4].every(x=>Math.abs(2*Math.cos(2*x)+6*Math.sin(x)**2-Math.cos(x)**2-2*Math.sin(x)+2-(3*Math.sin(x)**2-2*Math.sin(x)+3))<1e-12)'],
    ],
  },
  {
    id: 'mc-trigfn-08', kind: 'check', type: 'おきかえた文字の範囲で最大最小', q: 'y=3\\sin^2x-2\\sin x+3', text: '$0\\leqq x<2\\pi$ において、$y=3\\sin^2x-2\\sin x+3$ の最大値と最小値を求めなさい。', answer: '\\text{最大値 }8,\\ \\text{最小値 }\\dfrac{8}{3}',
    steps: [
      ['$t=\\sin x$ とおき、$-1\\leqq t\\leqq1$ で平方完成する', '$y=3\\left(t-\\dfrac13\\right)^2+\\dfrac83$。軸 $t=\\dfrac13$ は範囲の中。', 'y=3\\left(t-\\dfrac{1}{3}\\right)^2+\\dfrac{8}{3}\\ (-1\\leqq t\\leqq1)',
        [['$t$ の範囲を考えない', '$t=\\sin x$ は $-1$ から $1$ まで。範囲の中で最大・最小を探す。'],
          ['$3\\left(t-\\dfrac23\\right)^2$ にする', '$3(t^2-\\dfrac23t)$ の $-\\dfrac23$ の半分は $-\\dfrac13$。']], '[-1,0,0.5,1].every(t=>Math.abs(3*t*t-2*t+3-(3*(t-1/3)**2+8/3))<1e-12)'],
      ['軸から遠いはし $t=-1$ で最大、頂点で最小', '$t=-1$：$3+2+3=8$。$t=\\dfrac13$：$\\dfrac83$。', '\\text{最大値 }8,\\ \\text{最小値 }\\dfrac{8}{3}',
        [['$t=1$ で最大として $4$ にする', '軸 $t=\\dfrac13$ から遠いのは $t=-1$。'],
          ['最小値を $t=-1$ のときの値にする', '軸が範囲の中にあるので、頂点の値がいちばん小さい。']], `(()=>{const r=${grid('3*Math.sin(x)**2-2*Math.sin(x)+3')};return Math.abs(r[0]-8)<1e-6 && Math.abs(r[1]-8/3)<1e-6})()`],
    ],
  },
  {
    id: 'mc-trigfn-09', kind: 'check', type: '単位円上の点と原点を通る直線', q: '(\\cos75^\\circ,\\ \\sin75^\\circ),\\ y=\\dfrac{\\sin105^\\circ}{\\cos105^\\circ}x', text: '座標平面上の点 $(\\cos75^\\circ,\\ \\sin75^\\circ)$ と直線 $y=\\dfrac{\\sin105^\\circ}{\\cos105^\\circ}x$ の距離を求めなさい。', answer: '\\dfrac{1}{2}',
    steps: [
      ['直線は、原点を通り $x$ 軸となす角が $105^\\circ$ の直線', '傾き $\\dfrac{\\sin105^\\circ}{\\cos105^\\circ}=\\tan105^\\circ$。点は単位円上の $75^\\circ$ の点。', '\\text{直線の角 }105^\\circ,\\ \\text{点の角 }75^\\circ',
        [['傾きを $\\tan75^\\circ$ と読む', '式の角は $105^\\circ$。点の角とはちがう。'],
          ['点を原点から $75$ 離れた点とする', '$(\\cos75^\\circ,\\ \\sin75^\\circ)$ は原点からの距離が $1$ の点。']], 'Math.abs(Math.hypot(Math.cos(75*Math.PI/180),Math.sin(75*Math.PI/180))-1)<1e-12'],
      ['原点から点までの長さ $1$ と、角の差 $30^\\circ$ で距離を出す', '直線と、原点と点を結ぶ線分のなす角は $105^\\circ-75^\\circ=30^\\circ$。距離は $1\\times\\sin30^\\circ$。', '\\dfrac{1}{2}',
        [['距離を $\\cos30^\\circ$ にする', '直線までの距離は、角の向かい側の長さ。$\\sin$ を使う。'],
          ['角の和 $180^\\circ$ を使う', '直線と線分のなす角は、角の差の $30^\\circ$。和ではない。']], '(()=>{const d=Math.PI/180;const px=Math.cos(75*d),py=Math.sin(75*d),m=Math.tan(105*d);return Math.abs(Math.abs(m*px-py)/Math.hypot(m,1)-0.5)<1e-12})()'],
    ],
  },
  {
    id: 'mc-trigfn-10', kind: 'check', type: 'cos² を sin で表して最大', q: 'y=\\cos^2\\theta-\\sin\\theta+3', text: '関数 $y=\\cos^2\\theta-\\sin\\theta+3$（$0\\leqq\\theta<2\\pi$）の最大値を求めなさい。', answer: '\\dfrac{17}{4}',
    steps: [
      ['$\\cos^2\\theta=1-\\sin^2\\theta$ で $\\sin$ だけの式にする', ONE + '$y=-\\sin^2\\theta-\\sin\\theta+4$。', 'y=-\\sin^2\\theta-\\sin\\theta+4',
        [['$\\cos^2\\theta=\\sin^2\\theta-1$ にする', '$\\cos^2\\theta=1-\\sin^2\\theta$。'],
          ['$\\cos^2\\theta=1-\\sin\\theta$ にする', '$\\cos^2\\theta=1-\\sin^2\\theta$。$\\sin$ も2乗する。']], '[0.3,2,5].every(t=>Math.abs(Math.cos(t)**2-Math.sin(t)+3-(-(Math.sin(t)**2)-Math.sin(t)+4))<1e-12)'],
      ['$t=\\sin\\theta$ とおいて平方完成する', '$y=-\\left(t+\\dfrac12\\right)^2+\\dfrac{17}{4}$。軸 $t=-\\dfrac12$ は $-1\\leqq t\\leqq1$ の中。', 'y=-\\left(t+\\dfrac{1}{2}\\right)^2+\\dfrac{17}{4}',
        [['式を書きかえて $-\\left(t-\\dfrac12\\right)^2$ にする', '$-(t^2+t)$ なので $t+\\dfrac12$。'],
          ['$+4$ のままにする', '$-\\left\\{(t+\\dfrac12)^2-\\dfrac14\\right\\}+4$。$\\dfrac14$ をたして $\\dfrac{17}{4}$。']], '[-1,0,1].every(t=>Math.abs(-t*t-t+4-(-((t+0.5)**2)+17/4))<1e-12)'],
      ['上に凸で軸が範囲の中なので、頂点で最大', '$t=-\\dfrac12$ のとき最大値 $\\dfrac{17}{4}$。', '\\dfrac{17}{4}',
        [['はし $t=1$ で最大とする', '上に凸なので頂点がいちばん高い。$t=1$ では $2$。'],
          ['最大値を $4$ にする', '$t=0$ のときの値。頂点のほうが大きい。']], `Math.abs(${grid('Math.cos(x)**2-Math.sin(x)+3')}[0]-17/4)<1e-6`],
    ],
  },
  {
    id: 'mc-trigfn-11', kind: 'check', type: '最小ははしで', q: 'y=\\cos^2\\theta-\\sin\\theta+3', text: '関数 $y=\\cos^2\\theta-\\sin\\theta+3$（$0\\leqq\\theta<2\\pi$）の最小値を求めなさい。$y=-\\left(t+\\dfrac12\\right)^2+\\dfrac{17}{4}$（$t=\\sin\\theta$）と表せる。', answer: '2',
    steps: [
      ['$t$ の範囲 $-1\\leqq t\\leqq1$ で、軸から遠いはしを探す', '上に凸なので、軸 $t=-\\dfrac12$ から遠いはしで最小。$t=1$ のほうが遠い。', 't=1',
        [['$t=-1$ で最小とする', '$t=-1$ は軸から $\\dfrac12$、$t=1$ は $\\dfrac32$ 離れている。遠いのは $t=1$。'],
          ['頂点で最小とする', '上に凸の放物線の頂点は最大。']], 'Math.abs(1-(-0.5))>Math.abs(-1-(-0.5))'],
      ['$t=1$ を入れる', '$t=1$ を $-t^2-t+4$ に入れて $-1-1+4=2$。', '2',
        [['$-1+1+4=4$ にする', '$-t$ に $t=1$ を入れると $-1$。'],
          ['最小値を $\\dfrac{17}{4}$ にする', 'それは頂点の値で、最大値。上に凸なので、最小ははしの $t=1$ でとる。']], `Math.abs(${grid('Math.cos(x)**2-Math.sin(x)+3')}[1]-2)<1e-6`],
    ],
  },
  {
    id: 'mc-trigfn-12', kind: 'check', type: '分子を分母で割れる形に', q: 'y=\\dfrac{7+\\cos4\\theta}{2+\\sin2\\theta}', text: '関数 $y=\\dfrac{7+\\cos4\\theta}{2+\\sin2\\theta}$（$0\\leqq\\theta<\\pi$）が最大となる $\\theta$ と最大値を求めなさい。', answer: '\\theta=\\dfrac{3}{4}\\pi\\text{ で最大値 }6',
    steps: [
      ['$\\cos4\\theta=1-2\\sin^22\\theta$ で $t=\\sin2\\theta$ の式にする', DOUBLE + '$\\cos4\\theta$ は $2\\theta$ の2倍角。$y=\\dfrac{8-2t^2}{2+t}$。', 'y=\\dfrac{8-2t^2}{2+t}',
        [['$\\cos4\\theta=1-2\\sin^2\\theta$ にする', '$4\\theta=2\\times2\\theta$ なので、$\\sin^22\\theta$ を使う。'],
          ['$\\cos4\\theta=4\\cos\\theta$ にする', '$\\cos4\\theta$ は $\\cos\\theta$ の4倍ではない。']], '[0.2,1,2.5].every(th=>{const t=Math.sin(2*th);return Math.abs((7+Math.cos(4*th))/(2+t)-(8-2*t*t)/(2+t))<1e-12})'],
      ['分子を因数分解して約分する', '$8-2t^2=2(2-t)(2+t)$。$2+t>0$ なので約分して $y=2(2-t)$。', 'y=4-2t',
        [['$8-2t^2=2(4-t)(4+t)$ にする', '$2(4-t^2)=2(2-t)(2+t)$。$4=2^2$。'],
          ['約分せずに分子だけで最大を考える', '分母も $t$ で変わる。約分すると1次式になる。']], '[-1,0,0.7].every(t=>Math.abs((8-2*t*t)/(2+t)-(4-2*t))<1e-12)'],
      ['$t=\\sin2\\theta=-1$ のとき最大', '$-1\\leqq t\\leqq1$ で $4-2t$ は $t=-1$ のとき最大 $6$。$\\sin2\\theta=-1$ から $2\\theta=\\dfrac32\\pi$、$\\theta=\\dfrac34\\pi$。', '\\theta=\\dfrac{3}{4}\\pi\\text{ で最大値 }6',
        [['$t=1$ で最大とする', '$4-2t$ は $t$ が大きいほど小さい。$t=-1$ で最大。'],
          ['$2\\theta=\\dfrac32\\pi$ から $\\theta=\\dfrac32\\pi$ にする', '$2$ でわる。$\\theta=\\dfrac34\\pi$。']], '(()=>{let m=-1e9,at=0;for(let k=0;k<20000;k++){const th=k*Math.PI/20000;const y=(7+Math.cos(4*th))/(2+Math.sin(2*th));if(y>m){m=y;at=th}}return Math.abs(m-6)<1e-6 && Math.abs(at-3*Math.PI/4)<1e-3})()'],
    ],
  },
  {
    id: 'mc-trigfn-13', kind: 'check', type: '2倍角で積の形に', q: '\\sin2x+\\sqrt{3}\\cos x=0\\ (0\\leqq x<2\\pi)', text: '$0\\leqq x<2\\pi$ のとき、方程式 $\\sin2x+\\sqrt3\\cos x=0$ を解きなさい。', answer: 'x=\\dfrac{\\pi}{2},\\ \\dfrac{4}{3}\\pi,\\ \\dfrac{3}{2}\\pi,\\ \\dfrac{5}{3}\\pi',
    steps: [
      ['$\\sin2x=2\\sin x\\cos x$ にして $\\cos x$ でくくる', DOUBLE + '$\\cos x(2\\sin x+\\sqrt3)=0$。', '\\cos x(2\\sin x+\\sqrt{3})=0',
        [['両辺を $\\cos x$ でわる', '$\\cos x=0$ のときの解を落とす。わらずにくくる。'],
          ['$\\sin2x=2\\sin x$ にする', '$\\sin2x$ は $\\sin x$ の2倍ではない。']], '[0.3,1,2,4].every(x=>Math.abs(Math.sin(2*x)+Math.sqrt(3)*Math.cos(x)-Math.cos(x)*(2*Math.sin(x)+Math.sqrt(3)))<1e-12)'],
      ['$\\cos x=0$ と $\\sin x=-\\dfrac{\\sqrt3}{2}$ をそれぞれ解く', '$\\cos x=0$：$\\dfrac{\\pi}{2},\\ \\dfrac32\\pi$。$\\sin x=-\\dfrac{\\sqrt3}{2}$：$\\dfrac43\\pi,\\ \\dfrac53\\pi$。', 'x=\\dfrac{\\pi}{2},\\ \\dfrac{4}{3}\\pi,\\ \\dfrac{3}{2}\\pi,\\ \\dfrac{5}{3}\\pi',
        [['$\\sin x=-\\dfrac{\\sqrt3}{2}$ を $\\dfrac{\\pi}{3},\\ \\dfrac23\\pi$ にする', 'それは $\\sin x=+\\dfrac{\\sqrt3}{2}$ の解。負なので単位円の下半分。'],
          ['$\\cos x=0$ を $x=0$ にする', '$\\cos0=1$。$\\cos x=0$ は $\\dfrac{\\pi}{2}$ と $\\dfrac32\\pi$。']], '[Math.PI/2,4*Math.PI/3,3*Math.PI/2,5*Math.PI/3].every(x=>Math.abs(Math.sin(2*x)+Math.sqrt(3)*Math.cos(x))<1e-12)'],
    ],
  },
  {
    id: 'mc-trigfn-14', kind: 'check', type: '合成して sin(x+α) の方程式に', q: '\\sin x+\\sqrt{3}\\cos x=1\\ (0\\leqq x<2\\pi)', text: '$0\\leqq x<2\\pi$ のとき、方程式 $\\sin x+\\sqrt3\\cos x=1$ を解きなさい。', answer: 'x=\\dfrac{\\pi}{2},\\ \\dfrac{11}{6}\\pi',
    steps: [
      ['左辺を合成する', SYNTH + '$\\sqrt{1+3}=2$、$\\alpha=\\dfrac{\\pi}{3}$。', '2\\sin\\left(x+\\dfrac{\\pi}{3}\\right)=1',
        [['$\\alpha=\\dfrac{\\pi}{6}$ にする', '$\\cos\\alpha=\\dfrac12$、$\\sin\\alpha=\\dfrac{\\sqrt3}{2}$ の角は $\\dfrac{\\pi}{3}$。'],
          ['振幅を $1+\\sqrt3$ にする', '合成の振幅は $\\sqrt{a^2+b^2}=\\sqrt{1+3}=2$。']], '[0.3,1,2,4].every(x=>Math.abs(Math.sin(x)+Math.sqrt(3)*Math.cos(x)-2*Math.sin(x+Math.PI/3))<1e-12)'],
      ['$x+\\dfrac{\\pi}{3}$ の範囲で $\\sin=\\dfrac12$ を解く', '$\\dfrac{\\pi}{3}\\leqq x+\\dfrac{\\pi}{3}<\\dfrac73\\pi$ なので $x+\\dfrac{\\pi}{3}=\\dfrac56\\pi,\\ \\dfrac{13}{6}\\pi$。', 'x=\\dfrac{\\pi}{2},\\ \\dfrac{11}{6}\\pi',
        [['$x+\\dfrac{\\pi}{3}=\\dfrac{\\pi}{6}$ も解に入れる', '$x+\\dfrac{\\pi}{3}$ は $\\dfrac{\\pi}{3}$ 以上。$\\dfrac{\\pi}{6}$ は範囲の外。かわりに $\\dfrac{13}{6}\\pi$。'],
          ['角の範囲をずらさずに $0\\leqq x+\\dfrac{\\pi}{3}<2\\pi$ で考える', '$x$ の範囲に $\\dfrac{\\pi}{3}$ をたした範囲で考える。']], '[Math.PI/2,11*Math.PI/6].every(x=>Math.abs(Math.sin(x)+Math.sqrt(3)*Math.cos(x)-1)<1e-12)'],
    ],
  },
  {
    id: 'mc-trigfn-15', kind: 'check', type: 'tan から cos2θ', q: '\\tan\\theta=3', text: '$\\tan\\theta=3$ のとき、$\\cos2\\theta$ の値を求めなさい。', answer: '\\cos2\\theta=-\\dfrac{4}{5}',
    steps: [
      ['$1+\\tan^2\\theta=\\dfrac{1}{\\cos^2\\theta}$ で $\\cos^2\\theta$ を出す', '$\\dfrac{1}{\\cos^2\\theta}=10$ から $\\cos^2\\theta=\\dfrac{1}{10}$。', '\\cos^2\\theta=\\dfrac{1}{10}',
        [['$\\cos\\theta=\\dfrac13$ にする', '$\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$。$\\dfrac{1}{\\tan\\theta}$ は $\\cos\\theta$ ではない。'],
          ['$\\cos^2\\theta=\\dfrac19$ にする', '$1+\\tan^2\\theta=10$。$\\tan^2\\theta$ だけではない。']], '(()=>{const t=Math.atan(3);return Math.abs(Math.cos(t)**2-0.1)<1e-12})()'],
      ['$\\cos2\\theta=2\\cos^2\\theta-1$ に入れる', DOUBLE + '$\\dfrac{2}{10}-1=-\\dfrac45$。', '\\cos2\\theta=-\\dfrac{4}{5}',
        [['式を書きかえて $\\cos2\\theta=2\\cos^2\\theta$ にする', '$\\cos2\\theta=2\\cos^2\\theta-1$ の $-1$ を落としている。'],
          ['$\\cos2\\theta=1-2\\cos^2\\theta$ にする', 'それは $\\sin^2$ を使う形と取りちがえている。$2\\cos^2\\theta-1$。']], 'Math.abs(Math.cos(2*Math.atan(3))+0.8)<1e-12'],
    ],
  },
  {
    id: 'mc-trigfn-16', kind: 'check', type: 'sin2θ を tan で', q: '\\tan\\theta=3', text: '$\\tan\\theta=3$ のとき、$\\sin2\\theta$ の値を求めなさい。', answer: '\\sin2\\theta=\\dfrac{3}{5}',
    steps: [
      ['$\\sin2\\theta=2\\sin\\theta\\cos\\theta=2\\tan\\theta\\cos^2\\theta$ と変形する', '$\\sin\\theta=\\tan\\theta\\cos\\theta$ を使う。$\\cos^2\\theta=\\dfrac{1}{1+\\tan^2\\theta}=\\dfrac{1}{10}$。', '\\sin2\\theta=2\\times3\\times\\dfrac{1}{10}',
        [['$\\sin2\\theta=2\\tan\\theta$ にする', '$\\sin2\\theta=2\\sin\\theta\\cos\\theta$。$\\tan$ だけにはならない。'],
          ['$\\cos^2\\theta=\\dfrac{1}{9}$ にする', '$1+\\tan^2\\theta=10$ なので $\\dfrac{1}{10}$。']], 'Math.abs(Math.sin(2*Math.atan(3))-2*3/10)<1e-12'],
      ['計算する', '$\\dfrac{6}{10}=\\dfrac35$。$\\sin\\theta$ と $\\cos\\theta$ は同じ符号なので正。', '\\sin2\\theta=\\dfrac{3}{5}',
        [['$\\pm\\dfrac35$ にする', '$\\tan\\theta>0$ なら $\\sin\\theta$ と $\\cos\\theta$ は同符号で、積は正。'],
          ['$\\dfrac{6}{10}$ のまま答える', '$\\dfrac{6}{10}$ は $2$ で約分して $\\dfrac35$ にする。']], 'Math.abs(Math.sin(2*(Math.atan(3)+Math.PI))-0.6)<1e-12'],
    ],
  },
  {
    id: 'mc-trigfn-17', kind: 'check', type: 'tan の2倍角', q: '\\tan\\theta=3', text: '$\\tan\\theta=3$ のとき、$\\tan2\\theta$ の値を求めなさい。', answer: '\\tan2\\theta=-\\dfrac{3}{4}',
    steps: [
      ['$\\tan$ の2倍角の公式を使う', '$\\tan2\\theta=\\dfrac{2\\tan\\theta}{1-\\tan^2\\theta}$。', '\\tan2\\theta=\\dfrac{2\\times3}{1-9}',
        [['$\\tan2\\theta=2\\tan\\theta=6$ にする', '$\\tan2\\theta$ は $\\tan\\theta$ の2倍ではない。'],
          ['分母を計算して $1+9$ にする', '$\\tan$ の2倍角の分母は $1-\\tan^2\\theta$。']], 'Math.abs(Math.tan(2*Math.atan(3))-6/(1-9))<1e-12'],
      ['計算する', '$\\dfrac{6}{-8}=-\\dfrac34$。', '\\tan2\\theta=-\\dfrac{3}{4}',
        [['$\\dfrac34$ にする', '分母 $1-9=-8$ が負なので、答えは負になる。'],
          ['$-\\dfrac43$ にする', '$\\dfrac{6}{-8}$ を約分すると $-\\dfrac34$。逆数にしない。']], 'Math.abs(Math.tan(2*Math.atan(3))+0.75)<1e-12'],
    ],
  },
  {
    id: 'mc-trigfn-18', kind: 'check', type: 'sin が両辺にあるときは符号で分ける', q: '\\tan x\\leqq\\dfrac{2}{\\sqrt{3}}\\sin x\\ \\left(-\\dfrac{\\pi}{2}<x<\\dfrac{\\pi}{2}\\right)', text: '$-\\dfrac{\\pi}{2}<x<\\dfrac{\\pi}{2}$ で、不等式 $\\tan x+\\dfrac{\\sqrt3}{2}\\cos x\\leqq\\dfrac{\\sqrt3}{2}\\cos x+\\dfrac{2}{\\sqrt3}\\sin x$ を満たす $x$ の範囲を求めなさい。', answer: '-\\dfrac{\\pi}{2}<x\\leqq-\\dfrac{\\pi}{6},\\ 0\\leqq x\\leqq\\dfrac{\\pi}{6}',
    steps: [
      ['両辺の $\\dfrac{\\sqrt3}{2}\\cos x$ を消して、$\\sin x$ でくくる', '$\\tan x=\\dfrac{\\sin x}{\\cos x}$。$\\sin x\\left(\\dfrac{1}{\\cos x}-\\dfrac{2}{\\sqrt3}\\right)\\leqq0$。この範囲では $\\cos x>0$。', '\\sin x\\left(\\dfrac{1}{\\cos x}-\\dfrac{2}{\\sqrt{3}}\\right)\\leqq0',
        [['両辺を $\\sin x$ でわる', '$\\sin x$ は正にも負にも $0$ にもなる。わると不等号の向きがわからない。くくって符号で分ける。'],
          ['$\\tan x$ を $\\sin x\\cos x$ にする', '$\\tan x=\\dfrac{\\sin x}{\\cos x}$。かけるのではない。']], '[-1.2,-0.3,0.2,0.8].every(x=>(Math.tan(x)<=2/Math.sqrt(3)*Math.sin(x))===(Math.sin(x)*(1/Math.cos(x)-2/Math.sqrt(3))<=1e-15))'],
      ['$\\sin x\\geqq0$ のとき：$\\dfrac{1}{\\cos x}\\leqq\\dfrac{2}{\\sqrt3}$', '$\\cos x\\geqq\\dfrac{\\sqrt3}{2}$ なので $0\\leqq x\\leqq\\dfrac{\\pi}{6}$。', '0\\leqq x\\leqq\\dfrac{\\pi}{6}',
        [['$\\cos x\\leqq\\dfrac{\\sqrt3}{2}$ にする', '$\\dfrac{1}{\\cos x}\\leqq\\dfrac{2}{\\sqrt3}$ は、正の数どうしなので逆数にすると向きが逆。$\\cos x\\geqq\\dfrac{\\sqrt3}{2}$。'],
          ['式を書きかえて $0\\leqq x\\leqq\\dfrac{\\pi}{3}$ にする', '$\\cos x=\\dfrac{\\sqrt3}{2}$ は $x=\\dfrac{\\pi}{6}$。']], '[0,0.3,Math.PI/6].every(x=>Math.tan(x)<=2/Math.sqrt(3)*Math.sin(x)+1e-12) && !(Math.tan(0.6)<=2/Math.sqrt(3)*Math.sin(0.6))'],
      ['$\\sin x<0$ のとき：$\\dfrac{1}{\\cos x}\\geqq\\dfrac{2}{\\sqrt3}$', '$\\cos x\\leqq\\dfrac{\\sqrt3}{2}$ なので $-\\dfrac{\\pi}{2}<x\\leqq-\\dfrac{\\pi}{6}$。2つを合わせる。', '-\\dfrac{\\pi}{2}<x\\leqq-\\dfrac{\\pi}{6},\\ 0\\leqq x\\leqq\\dfrac{\\pi}{6}',
        [['$\\sin x<0$ のときも $\\cos x\\geqq\\dfrac{\\sqrt3}{2}$ にする', '$\\sin x<0$ なら、かっこの中は $\\geqq0$ が条件になる。向きが逆。'],
          ['$-\\dfrac{\\pi}{6}\\leqq x<0$ にする', '$\\cos x\\leqq\\dfrac{\\sqrt3}{2}$ になるのは $x$ が $-\\dfrac{\\pi}{6}$ より左。']], '[-1.4,-0.7,-Math.PI/6,0,0.4,Math.PI/6].every(x=>Math.tan(x)<=2/Math.sqrt(3)*Math.sin(x)+1e-12) && [-0.4,-0.1,0.7,1.3].every(x=>!(Math.tan(x)<=2/Math.sqrt(3)*Math.sin(x)))'],
    ],
  },
  {
    id: 'mc-trigfn-19', kind: 'check', type: '分母をはらって sin の2次方程式に', q: '4\\cos x-\\dfrac{3(\\sin x+1)}{\\cos x}=0', text: '$0<x<\\dfrac{\\pi}{2}$ の範囲で $4\\cos x-\\dfrac{3(\\sin x+1)}{\\cos x}=0$ となる $x$ を $\\alpha$ とする。$\\sin\\alpha$ の値を求めなさい。', answer: '\\sin\\alpha=\\dfrac{1}{4}',
    steps: [
      ['両辺に $\\cos x$ をかけて、$\\cos^2x=1-\\sin^2x$ でおきかえる', '$4\\cos^2x=3(\\sin x+1)$。$\\sin x$ だけの式にする。', '4(1-\\sin^2x)=3\\sin x+3',
        [['$\\cos x$ を分数の項だけにかけて $4\\cos x=3(\\sin x+1)$ にする', 'すべての項にかける。$4\\cos x$ にもかけて $4\\cos^2x$。'],
          ['$\\cos^2x=\\sin^2x-1$ にする', '$\\cos^2x=1-\\sin^2x$。']], '(()=>{const x=Math.asin(0.25);return Math.abs(4*(1-0.0625)-3*(0.25+1))<1e-12 && Math.abs(4*Math.cos(x)-3*(Math.sin(x)+1)/Math.cos(x))<1e-12})()'],
      ['$\\sin x=s$ とおいて因数分解する', '$4s^2+3s-1=0$、$(4s-1)(s+1)=0$。', '(4\\sin x-1)(\\sin x+1)=0',
        [['$(4s+1)(s-1)=0$ にする', '展開すると $4s^2-3s-1$。$s$ の係数が合わない。'],
          ['式を書きかえて $4s^2-3s+1=0$ にする', '$4-4s^2=3s+3$ を移項すると $4s^2+3s-1=0$。']], '[0.25,-1].every(s=>Math.abs(4*s*s+3*s-1)<1e-12)'],
      ['範囲に合うほうを選ぶ', '$0<x<\\dfrac{\\pi}{2}$ では $0<\\sin x<1$ なので $\\sin\\alpha=\\dfrac14$。', '\\sin\\alpha=\\dfrac{1}{4}',
        [['$\\sin\\alpha=-1$ も答えにする', '$0<x<\\dfrac{\\pi}{2}$ では $\\sin x$ は正。'],
          ['$\\sin\\alpha=4$ にする', '$4s-1=0$ から $s=\\dfrac14$。$\\sin$ は $1$ をこえない。']], '(()=>{const a=Math.asin(0.25);return a>0&&a<Math.PI/2&&Math.abs(4*Math.cos(a)-3*(Math.sin(a)+1)/Math.cos(a))<1e-12})()'],
    ],
  },
  {
    id: 'mc-trigfn-20', kind: 'check', type: '振幅と周期を読む', q: 'y=\\dfrac{1}{5}\\sin3\\theta', text: '関数 $y=\\dfrac15\\sin3\\theta$ の最小値を求めなさい。', answer: '-\\dfrac{1}{5}',
    steps: [
      ['$\\sin3\\theta$ のとる範囲を書く', '$\\theta$ がどんな値でも、$-1\\leqq\\sin3\\theta\\leqq1$。', '-1\\leqq\\sin3\\theta\\leqq1',
        [['$-3\\leqq\\sin3\\theta\\leqq3$ にする', '$\\sin$ の値は角が何であっても $-1$ から $1$。$3$ 倍されるのは角。'],
          ['式を書きかえて $0\\leqq\\sin3\\theta\\leqq1$ にする', '$\\sin$ は角によって負にもなる。下の限りは $-1$。']], `(()=>{const r=${grid('Math.sin(3*x)')};return Math.abs(r[0]-1)<1e-6&&Math.abs(r[1]+1)<1e-6})()`],
      ['$\\dfrac15$ 倍して最小値を出す', '$-1\\times\\dfrac15=-\\dfrac15$。', '-\\dfrac{1}{5}',
        [['最小値を計算して $0$ にする', '$\\sin3\\theta=-1$ のとき $y=-\\dfrac15$ で、$0$ より小さい。'],
          ['最小値を $-\\dfrac35$ にする', '$\\theta$ の係数 $3$ は高さを変えない。']], `Math.abs(${grid('Math.sin(3*x)/5')}[1]+0.2)<1e-6`],
    ],
  },
]
