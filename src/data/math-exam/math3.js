// 入試演習（大学入試）：数学IIIの単元。問題の形は src/lib/mathExam.js の冒頭を参照。

export const MATH_EXAM_MATH3 = {
  patterns: {
    limit: [
      { id: 'sequence', title: '数列の極限' },
      { id: 'series', title: '無限等比級数' },
      { id: 'function', title: '関数の極限' },
      { id: 'continuity', title: '極限と係数決定・連続性' },
    ],
    diff3: [
      { id: 'rules', title: '積・商・合成関数の微分' },
      { id: 'special', title: '三角・指数・対数関数の微分' },
      { id: 'tangent', title: '接線と法線' },
      { id: 'graph', title: '増減・凹凸とグラフ' },
      { id: 'apply', title: '最大・最小への応用' },
    ],
    integ3: [
      { id: 'substitution', title: '置換積分' },
      { id: 'parts', title: '部分積分' },
      { id: 'special', title: '三角・分数関数の積分' },
      { id: 'area', title: '面積' },
      { id: 'volume', title: '回転体の体積' },
    ],
  },
  problems: [
    // ── 極限 ──
    {
      id: 'mx-limit-01', unit: 'limit', level: 'basic', pattern: 'sequence',
      text: '極限 $\\displaystyle\\lim_{n\\to\\infty}\\dfrac{3n^2+2n}{n^2-1}$ を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 3 },
      solution: [
        { text: '分母・分子を $n^2$ でわる。', math: '\\lim_{n\\to\\infty}\\dfrac{3+\\dfrac{2}{n}}{1-\\dfrac{1}{n^2}}' },
        { text: '極限をとる。', math: '\\dfrac{3+0}{1-0}=3' },
      ],
      point: '分数式の極限は、分母の最高次の項で分母・分子をわる。',
      pitfall: '「$\\dfrac{\\infty}{\\infty}=1$」としない。最高次の係数の比で決まる。',
    },
    {
      id: 'mx-limit-02', unit: 'limit', level: 'basic', pattern: 'series',
      text: '無限等比級数 $\\displaystyle\\sum_{n=1}^{\\infty}3\\left(-\\dfrac{1}{2}\\right)^{n-1}$ の和を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 2 },
      solution: [
        { text: '初項は $n=1$ のときの $3$、公比は $-\\dfrac12$。$|r|=\\dfrac12<1$ なので収束する。' },
        { text: '和の公式に代入する。', math: '\\dfrac{3}{1-\\left(-\\dfrac{1}{2}\\right)}=\\dfrac{3}{\\dfrac{3}{2}}=2' },
      ],
      point: '無限等比級数は、まず $|r|<1$ を確かめてから和の公式を使う。',
      pitfall: '分母を $1-\\dfrac12$ としない。公比は $-\\dfrac12$。',
    },
    {
      id: 'mx-limit-03', unit: 'limit', level: 'basic', pattern: 'function',
      text: '次の極限を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\lim_{x\\to2}\\dfrac{x^2-4}{x-2}$', answer: '[ア]' },
        { q: '$\\displaystyle\\lim_{x\\to0}\\dfrac{\\sin3x}{x}$', answer: '[イ]' },
      ],
      boxes: { ア: 4, イ: 3 },
      solution: [
        { text: '(1)', math: '\\lim_{x\\to2}\\dfrac{(x-2)(x+2)}{x-2}=\\lim_{x\\to2}(x+2)=4' },
        { text: '(2)', math: '\\lim_{x\\to0}\\dfrac{\\sin3x}{3x}\\times3=1\\times3=3' },
      ],
      point: '$\\dfrac00$ の形は、約分や公式の形への変形で極限を求める。',
      pitfall: '(2) を $\\dfrac{\\sin3x}{x}\\to1$ としない。角が $3x$ なので分母も $3x$ にそろえる。',
    },
    {
      id: 'mx-limit-04', unit: 'limit', level: 'basic', pattern: 'sequence',
      text: '極限 $\\displaystyle\\lim_{n\\to\\infty}(\\sqrt{n^2+4n}-n)$ を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 2 },
      solution: [
        { text: '有理化する。', math: '\\dfrac{4n}{\\sqrt{n^2+4n}+n}' },
        { text: '$n$ でわって極限をとる。', math: '\\dfrac{4}{\\sqrt{1+\\dfrac{4}{n}}+1}\\to\\dfrac{4}{2}=2' },
      ],
      point: '根号をふくむ $\\infty-\\infty$ は、有理化して $\\dfrac{\\infty}{\\infty}$ の形に直す。',
      pitfall: '$\\sqrt{n^2+4n}\\fallingdotseq n$ として $0$ としない。差は有理化しないとわからない。',
    },
    {
      id: 'mx-limit-05', unit: 'limit', level: 'standard', pattern: 'series',
      text: '無限等比級数 $\\displaystyle\\sum_{n=0}^{\\infty}(x-1)^n$ が収束するような $x$ の値の範囲と、そのときの和を求めなさい。',
      parts: [
        { q: '収束する範囲', answer: '[ア]<x<[イ]' },
        { q: 'そのときの和', answer: '\\dfrac{1}{[ウ]-x}' },
      ],
      boxes: { ア: 0, イ: 2, ウ: 2 },
      solution: [
        { text: '$|x-1|<1$ より', math: '0<x<2' },
        { text: '和は', math: '\\dfrac{1}{1-(x-1)}=\\dfrac{1}{2-x}' },
      ],
      point: '初項が $0$ でない無限等比級数は、$|$公比$|<1$ で収束する。',
      pitfall: '$|x-1|\\leqq1$ と等号をふくめない。$|r|=1$ では収束しない。',
    },
    {
      id: 'mx-limit-06', unit: 'limit', level: 'standard', pattern: 'continuity',
      text: '等式 $\\displaystyle\\lim_{x\\to1}\\dfrac{a\\sqrt{x+3}-b}{x-1}=1$ が成り立つように、定数 $a,\\ b$ の値を定めなさい。',
      parts: [{ answer: 'a=[ア],\\quad b=[イ]' }],
      boxes: { ア: 4, イ: 8 },
      solution: [
        { text: '分子 $\\to0$ より $b=2a$。', math: '\\dfrac{a(\\sqrt{x+3}-2)}{x-1}=\\dfrac{a(x-1)}{(x-1)(\\sqrt{x+3}+2)}' },
        { text: '極限をとる。', math: '\\lim_{x\\to1}\\dfrac{a}{\\sqrt{x+3}+2}=\\dfrac{a}{4}=1' },
        { text: 'よって $a=4,\\ b=8$。' },
      ],
      point: '「分母 $\\to0$ で極限が有限」なら「分子 $\\to0$」が必要条件。まずこれで文字を減らす。',
      pitfall: '必要条件 $b=2a$ だけで終わらない。極限の値の条件でもう1つの式をつくる。',
    },
    {
      id: 'mx-limit-07', unit: 'limit', level: 'standard', pattern: 'sequence',
      text: '$a_1=1,\\ a_{n+1}=\\dfrac12a_n+3$ で定められる数列 $\\{a_n\\}$ の極限 $\\displaystyle\\lim_{n\\to\\infty}a_n$ を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 6 },
      solution: [
        { text: '$\\alpha=6$。', math: 'a_{n+1}-6=\\dfrac{1}{2}(a_n-6)' },
        { text: '一般項。', math: 'a_n=6-5\\left(\\dfrac{1}{2}\\right)^{n-1}\\to6' },
      ],
      point: '漸化式の極限は、一般項を求めてから極限をとる（特性方程式の解が極限の候補）。',
      pitfall: '「極限を $\\alpha$ とおいて $\\alpha=\\dfrac12\\alpha+3$」だけで答えにしない。収束することを一般項で確かめる。',
    },
    {
      id: 'mx-limit-08', unit: 'limit', level: 'standard', pattern: 'continuity',
      text: '関数 $f(x)=\\begin{cases}\\dfrac{x^2+ax+b}{x-2}&(x\\neq2)\\\\5&(x=2)\\end{cases}$ が $x=2$ で連続となるように、定数 $a,\\ b$ の値を定めなさい。',
      parts: [{ answer: 'a=[ア],\\quad b=[イ]' }],
      boxes: { ア: 1, イ: -6 },
      solution: [
        { text: '分子 $\\to0$ より $b=-2a-4$。', math: 'x^2+ax-2a-4=(x-2)(x+a+2)' },
        { text: '極限は', math: '\\lim_{x\\to2}(x+a+2)=a+4=5' },
        { text: 'よって $a=1,\\ b=-6$。' },
      ],
      point: '連続の条件は「極限値＝関数の値」。分母が0になる点では、まず分子も0になる条件を使う。',
      pitfall: '$f(2)=5$ を分数の式に代入しない。$x=2$ では分数の式は定義されていない。',
    },

    // ── 微分法（III）──
    {
      id: 'mx-diff3-01', unit: 'diff3', level: 'basic', pattern: 'rules',
      text: '次の関数の、$x=0$ における微分係数を求めなさい。',
      parts: [
        { q: '$y=(2x+1)^3$', answer: '[ア]' },
        { q: '$y=\\dfrac{x}{x^2+1}$', answer: '[イ]' },
      ],
      boxes: { ア: 6, イ: 1 },
      solution: [
        { text: '(1)', math: "y'=3(2x+1)^2\\times2=6(2x+1)^2,\\quad y'(0)=6" },
        { text: '(2)', math: "y'=\\dfrac{(x^2+1)-x\\cdot2x}{(x^2+1)^2}=\\dfrac{1-x^2}{(x^2+1)^2},\\quad y'(0)=1" },
      ],
      point: '合成関数は「外側の微分×内側の微分」。商の微分は分子の順番に注意。',
      pitfall: '(1) で内側の微分 $2$ をかけ忘れて $3$ としない。',
    },
    {
      id: 'mx-diff3-02', unit: 'diff3', level: 'basic', pattern: 'special',
      text: '次の値を求めなさい。',
      parts: [
        { q: '$y=e^{2x}\\sin x$ の $x=0$ における微分係数', answer: '[ア]' },
        { q: '$y=x\\log x$ の $x=e$ における微分係数', answer: '[イ]' },
      ],
      boxes: { ア: 1, イ: 2 },
      solution: [
        { text: '(1)', math: "y'=2e^{2x}\\sin x+e^{2x}\\cos x,\\quad y'(0)=0+1=1" },
        { text: '(2)', math: "y'=\\log x+x\\cdot\\dfrac{1}{x}=\\log x+1,\\quad y'(e)=1+1=2" },
      ],
      point: '指数・対数・三角関数の導関数と、積の微分の組み合わせ。',
      pitfall: '(1) で $(e^{2x})\'=e^{2x}$ としない。合成関数なので $2$ が出る。',
    },
    {
      id: 'mx-diff3-03', unit: 'diff3', level: 'basic', pattern: 'tangent',
      text: '曲線 $y=\\sqrt{x}$ 上の点 $(4,\\ 2)$ における接線の方程式を求めなさい。',
      parts: [{ answer: 'y=\\dfrac{1}{[ア]}x+[イ]' }],
      boxes: { ア: 4, イ: 1 },
      solution: [
        { text: '傾きは', math: "y'(4)=\\dfrac{1}{2\\sqrt{4}}=\\dfrac{1}{4}" },
        { text: '接線。', math: 'y-2=\\dfrac{1}{4}(x-4),\\quad y=\\dfrac{1}{4}x+1' },
      ],
      point: '累乗根は分数の指数に直して微分する。',
      pitfall: '$(\\sqrt{x})\'=\\dfrac{1}{\\sqrt{x}}$ としない。係数 $\\dfrac12$ がつく。',
    },
    {
      id: 'mx-diff3-04', unit: 'diff3', level: 'basic', pattern: 'graph',
      text: '曲線 $y=x^3-3x^2$ の変曲点の座標を求めなさい。',
      parts: [{ answer: '([ア],\\ [イ])' }],
      boxes: { ア: 1, イ: -2 },
      solution: [
        { text: '$y\'=3x^2-6x$、$y\'\'=6x-6$。$x=1$ の前後で $y\'\'$ の符号が変わる。' },
        { text: '$x=1$ のとき $y=1-3=-2$。', math: '(1,\\ -2)' },
      ],
      point: '変曲点は「凹凸が入れかわる点」。$y\'\'=0$ で、前後の符号が変わることを確かめる。',
      pitfall: '$y\'=0$ の点（極値）と取りちがえない。変曲点は $y\'\'$ で調べる。',
    },
    {
      id: 'mx-diff3-05', unit: 'diff3', level: 'standard', pattern: 'graph',
      text: '$0\\leqq x\\leqq\\pi$ で、関数 $f(x)=x+2\\cos x$ が極大となる $x$ と、極小となる $x$ を求めなさい。',
      parts: [
        { q: '極大となる $x$', answer: 'x=\\dfrac{\\pi}{[ア]}' },
        { q: '極小となる $x$', answer: 'x=\\dfrac{[イ]\\pi}{[ウ]}' },
      ],
      boxes: { ア: 6, イ: 5, ウ: 6 },
      solution: [
        { text: '$\\sin x=\\dfrac12$ より $x=\\dfrac{\\pi}{6},\\ \\dfrac{5\\pi}{6}$。' },
        { text: '$0<x<\\dfrac{\\pi}{6}$ で $f\'>0$、$\\dfrac{\\pi}{6}<x<\\dfrac{5\\pi}{6}$ で $f\'<0$、$\\dfrac{5\\pi}{6}<x<\\pi$ で $f\'>0$。' },
        { text: '極大は $x=\\dfrac{\\pi}{6}$、極小は $x=\\dfrac{5\\pi}{6}$。' },
      ],
      point: '三角関数をふくむ関数の増減は、$f\'(x)$ の符号を単位円で調べる。',
      pitfall: '$f\'(x)=1+2\\sin x$ としない。$(\\cos x)\'=-\\sin x$。',
    },
    {
      id: 'mx-diff3-06', unit: 'diff3', level: 'standard', pattern: 'tangent',
      text: '次の問いに答えなさい。',
      parts: [
        { q: '曲線 $y=\\log x$ 上の点 $(1,\\ 0)$ における法線の方程式を $y=-x+c$ の形で表したときの $c$', answer: 'c=[ア]' },
        { q: '原点から曲線 $y=e^x$ に引いた接線の、接点の $x$ 座標', answer: 'x=[イ]' },
      ],
      boxes: { ア: 1, イ: 1 },
      solution: [
        { text: '(1) $y\'=\\dfrac1x$ より接線の傾きは $1$、法線の傾きは $-1$。', math: 'y=-(x-1)=-x+1' },
        { text: '(2) 原点を通るので', math: '0=e^t(0-t)+e^t=e^t(1-t),\\quad t=1' },
      ],
      point: '曲線外の点からの接線は、接点を文字でおいて通過条件を立てる。',
      pitfall: '(1) で法線と接線を取りちがえない。法線は接点で接線に垂直な直線。',
    },
    {
      id: 'mx-diff3-07', unit: 'diff3', level: 'standard', pattern: 'graph',
      text: '関数 $y=\\dfrac{x^2+1}{x}$ の極値を求めなさい。',
      parts: [
        { q: '極小値', answer: '[ア]\\quad(x=[イ])' },
        { q: '極大値', answer: '[ウ]\\quad(x=[エ])' },
      ],
      boxes: { ア: 2, イ: 1, ウ: -2, エ: -1 },
      solution: [
        { text: '$y\'=\\dfrac{x^2-1}{x^2}$。$y\'=0$ となるのは $x=\\pm1$。' },
        { text: '$x=-1$ で＋→－（極大値 $-2$）、$x=1$ で－→＋（極小値 $2$）。' },
      ],
      point: '分数関数は、定義されない点（$x=0$）で増減表を区切って調べる。',
      pitfall: '極大値 $-2$ が極小値 $2$ より小さくてもまちがいではない。極値は「その近くで」の最大・最小。',
    },
    {
      id: 'mx-diff3-08', unit: 'diff3', level: 'standard', pattern: 'apply',
      text: '$0\\leqq x\\leqq2\\pi$ で、関数 $f(x)=x-2\\sin x$ の最小値を求めなさい。',
      parts: [{ answer: '\\dfrac{\\pi}{[ア]}-\\sqrt{[イ]}' }],
      boxes: { ア: 3, イ: 3 },
      solution: [
        { text: '$\\cos x=\\dfrac12$ より $x=\\dfrac{\\pi}{3},\\ \\dfrac{5\\pi}{3}$。$x=\\dfrac{\\pi}{3}$ で－→＋なので極小。', math: 'f\\left(\\dfrac{\\pi}{3}\\right)=\\dfrac{\\pi}{3}-\\sqrt{3}' },
        { text: '両端は $f(0)=0$、$f(2\\pi)=2\\pi$。$\\dfrac{\\pi}{3}-\\sqrt3<0$ なので、これが最小値。' },
      ],
      point: '区間での最小値は、極小値と端の値を比べる。',
      pitfall: '$f\\left(\\dfrac{\\pi}{3}\\right)$ で $2\\sin\\dfrac{\\pi}{3}=\\sqrt3$ を忘れない。',
    },

    // ── 積分法（III）──
    {
      id: 'mx-integ3-01', unit: 'integ3', level: 'basic', pattern: 'substitution',
      text: '定積分 $\\displaystyle\\int_0^1x(x^2+1)^3\\,dx$ を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 15, イ: 8 },
      solution: [
        { text: '置換する。', math: '\\int_1^2t^3\\cdot\\dfrac{1}{2}\\,dt=\\dfrac{1}{2}\\left[\\dfrac{t^4}{4}\\right]_1^2' },
        { text: '計算する。', math: '\\dfrac{1}{8}(16-1)=\\dfrac{15}{8}' },
      ],
      point: '「中身の微分」が外にあるときは置換積分。区間も新しい文字に直す。',
      pitfall: '積分区間を $0$ から $1$ のままにしない。$t$ の区間は $1$ から $2$。',
    },
    {
      id: 'mx-integ3-02', unit: 'integ3', level: 'basic', pattern: 'parts',
      text: '定積分 $\\displaystyle\\int_0^1xe^x\\,dx$ を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 1 },
      solution: [
        { text: '部分積分する。', math: '\\left[xe^x\\right]_0^1-\\int_0^1e^x\\,dx=e-(e-1)' },
        { text: '計算する。', math: '1' },
      ],
      point: '「多項式×指数関数」は、多項式を微分する側にして部分積分する。',
      pitfall: '$f=e^x$、$g\'=x$ と逆に選ばない。積分が複雑になる。',
    },
    {
      id: 'mx-integ3-03', unit: 'integ3', level: 'basic', pattern: 'special',
      text: '定積分 $\\displaystyle\\int_0^{\\frac{\\pi}{2}}\\sin^2x\\,dx$ を求めなさい。',
      parts: [{ answer: '\\dfrac{\\pi}{[ア]}' }],
      boxes: { ア: 4 },
      solution: [
        { text: '次数を下げる。', math: '\\int_0^{\\frac{\\pi}{2}}\\dfrac{1-\\cos2x}{2}\\,dx=\\left[\\dfrac{x}{2}-\\dfrac{\\sin2x}{4}\\right]_0^{\\frac{\\pi}{2}}' },
        { text: '計算する。', math: '\\dfrac{\\pi}{4}-0=\\dfrac{\\pi}{4}' },
      ],
      point: '$\\sin^2x,\\ \\cos^2x$ の積分は、半角の公式で1次の三角関数に直す。',
      pitfall: '$\\displaystyle\\int\\sin^2x\\,dx=\\dfrac{\\sin^3x}{3}$ としない。微分すると $\\sin^2x\\cos x$ になり、もとの式にもどらない。',
    },
    {
      id: 'mx-integ3-04', unit: 'integ3', level: 'basic', pattern: 'special',
      text: '次の定積分を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\int_1^{e^2}\\dfrac{dx}{x}$', answer: '[ア]' },
        { q: '$\\displaystyle\\int_0^1\\dfrac{dx}{x+1}$', answer: '\\log[イ]' },
      ],
      boxes: { ア: 2, イ: 2 },
      solution: [
        { text: '(1)', math: '\\left[\\log x\\right]_1^{e^2}=2-0=2' },
        { text: '(2)', math: '\\left[\\log(x+1)\\right]_0^1=\\log2-\\log1=\\log2' },
      ],
      point: '$\\dfrac{1}{x}$ の積分は対数。$\\dfrac{f\'(x)}{f(x)}$ の形は $\\log|f(x)|$。',
      pitfall: '$\\dfrac1x=x^{-1}$ に $\\dfrac{x^{n+1}}{n+1}$ の公式を使わない（$n=-1$ では分母が0）。',
    },
    {
      id: 'mx-integ3-05', unit: 'integ3', level: 'standard', pattern: 'area',
      text: '次の面積を求めなさい。',
      parts: [
        { q: '曲線 $y=\\sin x\\ (0\\leqq x\\leqq\\pi)$ と $x$ 軸で囲まれた部分', answer: '[ア]' },
        { q: '曲線 $y=\\log x$、$x$ 軸、直線 $x=e$ で囲まれた部分', answer: '[イ]' },
      ],
      boxes: { ア: 2, イ: 1 },
      solution: [
        { text: '(1)', math: '\\left[-\\cos x\\right]_0^\\pi=1-(-1)=2' },
        { text: '(2)', math: '\\left[x\\log x-x\\right]_1^e=(e-e)-(0-1)=1' },
      ],
      point: '$\\log x$ の積分は、$1\\times\\log x$ と見て部分積分する。',
      pitfall: '(2) の区間を $0$ から $e$ としない。$\\log x$ が $x$ 軸と交わるのは $x=1$。',
    },
    {
      id: 'mx-integ3-06', unit: 'integ3', level: 'standard', pattern: 'volume',
      text: '曲線 $y=\\sqrt{x}\\ (0\\leqq x\\leqq4)$ と $x$ 軸、直線 $x=4$ で囲まれた部分を、$x$ 軸のまわりに1回転させてできる立体の体積を求めなさい。',
      parts: [{ answer: '[ア]\\pi' }],
      boxes: { ア: 8 },
      solution: [
        { text: '体積の公式。', math: 'V=\\pi\\int_0^4x\\,dx=\\pi\\left[\\dfrac{x^2}{2}\\right]_0^4' },
        { text: '計算する。', math: '8\\pi' },
      ],
      point: '回転体の体積は、断面の円の面積 $\\pi y^2$ を積分する。',
      pitfall: '$\\pi\\displaystyle\\int y\\,dx$ としない。断面積なので $y$ を2乗する。',
    },
    {
      id: 'mx-integ3-07', unit: 'integ3', level: 'standard', pattern: 'parts',
      text: '定積分 $\\displaystyle\\int_0^{\\frac{\\pi}{2}}x\\cos x\\,dx$ を求めなさい。',
      parts: [{ answer: '\\dfrac{\\pi}{[ア]}-[イ]' }],
      boxes: { ア: 2, イ: 1 },
      solution: [
        { text: '部分積分する。', math: '\\left[x\\sin x\\right]_0^{\\frac{\\pi}{2}}-\\int_0^{\\frac{\\pi}{2}}\\sin x\\,dx=\\dfrac{\\pi}{2}-\\left[-\\cos x\\right]_0^{\\frac{\\pi}{2}}' },
        { text: '計算する。', math: '\\dfrac{\\pi}{2}-(0+1)=\\dfrac{\\pi}{2}-1' },
      ],
      point: '「$x$×三角関数」は、$x$ を微分して消える側にする部分積分。',
      pitfall: '$\\displaystyle\\int\\sin x\\,dx=\\cos x$ と符号をまちがえない。$-\\cos x$。',
    },
    {
      id: 'mx-integ3-08', unit: 'integ3', level: 'standard', pattern: 'volume',
      text: '放物線 $y=x^2$ と直線 $y=x$ で囲まれた部分を、$x$ 軸のまわりに1回転させてできる立体の体積を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}\\pi' }],
      boxes: { ア: 2, イ: 15 },
      solution: [
        { text: '外側から内側を引く。', math: 'V=\\pi\\int_0^1\\{x^2-(x^2)^2\\}\\,dx=\\pi\\left[\\dfrac{x^3}{3}-\\dfrac{x^5}{5}\\right]_0^1' },
        { text: '計算する。', math: '\\pi\\left(\\dfrac{1}{3}-\\dfrac{1}{5}\\right)=\\dfrac{2}{15}\\pi' },
      ],
      point: '2曲線の間を回転させると、穴のあいた立体になる。断面は円から円を除いた形。',
      pitfall: '$\\pi\\displaystyle\\int_0^1(x-x^2)^2\\,dx$ としない。引いてから2乗するのではなく、それぞれを2乗してから引く。',
    },

    // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
    {
      id: 'mx-limit-09', unit: 'limit', level: 'basic', pattern: 'sequence',
      text: '次の極限を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\lim_{n\\to\\infty}\\dfrac{3^n-5^{n+1}}{5^n+2^n}$', answer: '[ア]' },
        { q: '$\\displaystyle\\lim_{n\\to\\infty}n(\\sqrt{n^2+6}-n)$', answer: '[イ]' },
      ],
      boxes: { ア: -5, イ: 3 },
      solution: [
        { text: '分母と分子を $5^n$ でわる。', math: '\\dfrac{\\left(\\frac{3}{5}\\right)^n-5}{1+\\left(\\frac{2}{5}\\right)^n}\\to\\dfrac{0-5}{1+0}=-5' },
        { text: '分母と分子に $\\sqrt{n^2+6}+n$ をかける。', math: '\\dfrac{6n}{\\sqrt{n^2+6}+n}=\\dfrac{6}{\\sqrt{1+\\frac{6}{n^2}}+1}\\to\\dfrac{6}{2}=3' },
      ],
      point: '指数の数列は、底がいちばん大きい項でわる。$|r|<1$ なら $r^n\\to0$。',
      pitfall: '$\\infty-\\infty$ の形や $\\infty\\times0$ の形は、そのままでは求められない。',
    },
    {
      id: 'mx-limit-10', unit: 'limit', level: 'standard', pattern: 'series',
      text: '$a_n=2^n-(-1)^n$ とする。',
      parts: [
        { q: '無限級数 $\\displaystyle\\sum_{n=1}^{\\infty}\\dfrac{a_n}{3^n}$ の和を求めなさい。', answer: '\\dfrac{[ア]}{4}' },
        { q: '無限級数 $\\displaystyle\\sum_{n=1}^{\\infty}\\dfrac{a_n}{2^n}$ について正しいものを、⓪・①から選びなさい。', answer: '[イ]' },
      ],
      boxes: { ア: 9, イ: 1 },
      choices: {
        イ: {
          options: ['収束する', '発散する'],
          notes: [
            '一般項が $0$ に近づかないので、収束しない。',
            '一般項は $1-\\left(-\\dfrac{1}{2}\\right)^n$ で、$1$ に近づく。$0$ に近づかない。',
          ],
        },
      },
      solution: [
        { text: '2つの無限等比級数に分ける。', math: '\\displaystyle\\sum_{n=1}^{\\infty}\\left(\\dfrac{2}{3}\\right)^n-\\sum_{n=1}^{\\infty}\\left(-\\dfrac{1}{3}\\right)^n' },
        { text: 'それぞれの和を求める。', math: '\\dfrac{\\frac{2}{3}}{1-\\frac{2}{3}}=2,\\quad\\dfrac{-\\frac{1}{3}}{1+\\frac{1}{3}}=-\\dfrac{1}{4}' },
        { text: 'ひき算をする。', math: '2-\\left(-\\dfrac{1}{4}\\right)=\\dfrac{9}{4}' },
        { text: '$\\dfrac{a_n}{2^n}=1-\\left(-\\dfrac{1}{2}\\right)^n\\to1$ なので、2つ目の級数は発散する。' },
      ],
      point: '一般項が $0$ に近づかない無限級数は、必ず発散する。',
      pitfall: '$n=1$ から始まるので、等比級数の初項は $\\dfrac{2}{3}$ や $-\\dfrac{1}{3}$。$1$ ではない。',
    },
    {
      id: 'mx-limit-11', unit: 'limit', level: 'basic', pattern: 'function',
      text: '次の極限を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\lim_{x\\to0}\\dfrac{1-\\cos4x}{x^2}$', answer: '[ア]' },
        { q: '$\\displaystyle\\lim_{x\\to0}\\dfrac{x\\sin2x}{1-\\cos x}$', answer: '[イ]' },
      ],
      boxes: { ア: 8, イ: 4 },
      solution: [
        { text: '$1-\\cos4x=2\\sin^22x$ を使う。', math: '\\dfrac{2\\sin^22x}{x^2}=2\\left(\\dfrac{\\sin2x}{2x}\\right)^2\\times4\\to8' },
        { text: '分母と分子に $1+\\cos x$ をかける。', math: '\\dfrac{x\\sin2x(1+\\cos x)}{\\sin^2x}=\\dfrac{\\sin2x}{x}\\cdot\\left(\\dfrac{x}{\\sin x}\\right)^2(1+\\cos x)' },
        { text: '$\\dfrac{\\sin2x}{x}\\to2$、残りは $1\\times2$。', math: '2\\times1\\times2=4' },
      ],
      point: '三角関数の極限は $\\displaystyle\\lim_{x\\to0}\\dfrac{\\sin x}{x}=1$ が使える形に直す。',
      pitfall: '$\\dfrac{\\sin2x}{x}$ の極限は $1$ ではなく $2$。',
    },
    {
      id: 'mx-limit-12', unit: 'limit', level: 'standard', pattern: 'continuity',
      text: '等式 $\\displaystyle\\lim_{x\\to\\infty}(\\sqrt{ax^2+bx}-2x)=3$ が成り立つように、定数 $a,\\ b$ の値を定めなさい。',
      parts: [
        { answer: 'a=[ア],\\quad b=[イ]' },
      ],
      boxes: { ア: 4, イ: 12 },
      solution: [
        { text: '分母と分子に $\\sqrt{ax^2+bx}+2x$ をかける。', math: '\\dfrac{(a-4)x^2+bx}{\\sqrt{ax^2+bx}+2x}=\\dfrac{(a-4)x+b}{\\sqrt{a+\\frac{b}{x}}+2}' },
        { text: '有限の値に収束するには、$x$ の項がなくなることが必要。', math: 'a-4=0,\\quad a=4' },
        { text: 'このとき極限は', math: '\\dfrac{b}{\\sqrt{4}+2}=\\dfrac{b}{4}=3,\\quad b=12' },
      ],
      point: '$\\infty-\\infty$ の形は有理化して、$x$ でわる。収束する条件から、まず $a$ が決まる。',
      pitfall: '$a$ を決めずに $\\sqrt{a}x-2x$ だけを見て、$b$ を $0$ としない。',
    },
    {
      id: 'mx-diff3-09', unit: 'diff3', level: 'basic', pattern: 'rules',
      text: '関数 $f(x)=\\sqrt{x^2+5}$、$g(x)=xf(x)$ について、次の値を求めなさい。',
      parts: [
        { q: '$f\'(2)$', answer: '\\dfrac{[ア]}{3}' },
        { q: '$g\'(2)$', answer: '\\dfrac{[イ]}{3}' },
      ],
      boxes: { ア: 2, イ: 13 },
      solution: [
        { text: '合成関数の微分法から', math: 'f\'(x)=\\dfrac{2x}{2\\sqrt{x^2+5}}=\\dfrac{x}{\\sqrt{x^2+5}},\\quad f\'(2)=\\dfrac{2}{3}' },
        { text: '積の微分法から', math: 'g\'(x)=f(x)+xf\'(x)' },
        { text: '$x=2$ を代入する。', math: 'g\'(2)=3+2\\times\\dfrac{2}{3}=\\dfrac{13}{3}' },
      ],
      point: '$\\sqrt{u}$ の微分は $\\dfrac{u\'}{2\\sqrt{u}}$。中の式の微分 $u\'$ をかける。',
      pitfall: '積の微分で、$x$ の微分と $f(x)$ の微分をかけるだけにしない。',
    },
    {
      id: 'mx-diff3-10', unit: 'diff3', level: 'standard', pattern: 'special',
      text: '関数 $f(x)=e^{-x}\\sin2x$ について答えなさい。',
      parts: [
        { q: '導関数を求めなさい。', answer: 'f\'(x)=e^{-x}([ア]\\cos2x-\\sin2x)' },
        { q: '$f\'\'(0)$ の値を求めなさい。', answer: '[イ]' },
        { q: '$f\'\'(x)+2f\'(x)+kf(x)=0$ がすべての $x$ で成り立つような定数 $k$ の値を求めなさい。', answer: 'k=[ウ]' },
      ],
      boxes: { ア: 2, イ: -4, ウ: 5 },
      solution: [
        { text: '積の微分法と合成関数の微分法から', math: 'f\'(x)=-e^{-x}\\sin2x+2e^{-x}\\cos2x' },
        { text: 'もう一度微分する。', math: 'f\'\'(x)=e^{-x}(-4\\cos2x-3\\sin2x),\\quad f\'\'(0)=-4' },
        { text: '代入して整理する。', math: 'e^{-x}\\{(-4+4)\\cos2x+(-3-2+k)\\sin2x\\}=0,\\quad k=5' },
      ],
      point: '$e^{ax}$ や $\\sin bx$ の微分では、$a$ や $b$ が前に出る。',
      pitfall: '$e^{-x}$ の微分は $-e^{-x}$。符号を落とさない。',
    },
    {
      id: 'mx-diff3-11', unit: 'diff3', level: 'standard', pattern: 'tangent',
      text: '曲線 $C:\\ y=xe^x$ の接線で、点 $(-4,\\ 0)$ を通るものがただ1本ある。',
      parts: [
        { q: '接点の $x$ 座標を求めなさい。', answer: '[ア]' },
        { q: 'この接線の方程式を求めなさい。', answer: 'y=-\\dfrac{1}{e^{[イ]}}(x+[ウ])' },
      ],
      boxes: { ア: -2, イ: 2, ウ: 4 },
      solution: [
        { text: '$y\'=(x+1)e^x$ なので、$x=t$ の点での接線は', math: 'y=(t+1)e^t(x-t)+te^t' },
        { text: '点 $(-4,\\ 0)$ を通るので、$e^t\\neq0$ でわって', math: '(t+1)(-4-t)+t=0,\\quad t^2+4t+4=0,\\quad t=-2' },
        { text: '傾きは $(-2+1)e^{-2}=-\\dfrac{1}{e^2}$ で、点 $(-4,\\ 0)$ を通る。', math: 'y=-\\dfrac{1}{e^2}(x+4)' },
      ],
      point: '接点の座標がわからない接線は、接点を $t$ とおいて式を立て、通る点の条件で $t$ を求める。',
      pitfall: '$xe^x$ の微分は $e^x$ だけではない。積の微分法を使う。',
    },
    {
      id: 'mx-diff3-12', unit: 'diff3', level: 'standard', pattern: 'graph',
      text: '$x>0$ とする。次の関数の極小値を求めなさい。',
      parts: [
        { q: '$y=\\dfrac{e^x}{x^2}$', answer: '\\dfrac{e^{[ア]}}{[イ]}\\quad(x=[ウ])' },
        { q: '$y=x^3\\log x$', answer: '-\\dfrac{1}{[エ]e}' },
      ],
      boxes: { ア: 2, イ: 4, ウ: 2, エ: 3 },
      solution: [
        { text: '商の微分法から', math: 'y\'=\\dfrac{e^xx^2-e^x\\cdot2x}{x^4}=\\dfrac{e^x(x-2)}{x^3}' },
        { text: '$x=2$ の前後で $y\'$ は負から正に変わる。極小値は $\\dfrac{e^2}{4}$。' },
        { text: '積の微分法から', math: 'y\'=3x^2\\log x+x^2=x^2(3\\log x+1)' },
        { text: '$\\log x=-\\dfrac{1}{3}$、つまり $x=e^{-\\frac{1}{3}}$ で極小。', math: 'x^3=e^{-1},\\quad y=\\dfrac{1}{e}\\times\\left(-\\dfrac{1}{3}\\right)=-\\dfrac{1}{3e}' },
      ],
      point: '$y\'$ を積や商の形にまとめ、正になる部分をのぞいて符号を調べる。',
      pitfall: '$\\log x$ が負になる範囲（$0<x<1$）にも極値があることを見落とさない。',
    },
    {
      id: 'mx-diff3-13', unit: 'diff3', level: 'standard', pattern: 'apply',
      text: '半径 $5\\sqrt{2}$ の半円に、図のように長方形を内接させる。中心から長方形の頂点までの水平の長さを $x$ とする。',
      figure: {
        label: '半径5√2の半円に、底辺が直径の上にある長方形が内接している図',
        size: [300, 180],
        view: [-8, 8, -1.6, 8],
        points: { O: [0, 0], P: [5, 5] },
        labels: { O: 's', P: 'ne' },
        arcs: [{ c: [0, 0], r: 5 * Math.SQRT2, from: 0, to: 180 }],
        polygons: [{ pts: [[-5, 0], [5, 0], [5, 5], [-5, 5]], fill: true }],
        segments: [[[-5 * Math.SQRT2, 0], [5 * Math.SQRT2, 0]], ['O', 'P', { dash: true }]],
        texts: [{ at: [2.6, -0.8], text: 'x' }],
      },
      parts: [
        { q: '長方形の面積を $S=2x\\sqrt{k-x^2}$ と表すとき、$k$ の値を求めなさい。', answer: 'k=[ア]' },
        { q: '$S$ が最大となる $x$ の値と、最大値を求めなさい。', answer: 'x=[イ],\\quad\\text{最大値}\\ [ウ]' },
      ],
      boxes: { ア: 50, イ: 5, ウ: 50 },
      solution: [
        { text: '頂点の高さは、三平方の定理から $\\sqrt{(5\\sqrt{2})^2-x^2}$。', math: 'S=2x\\sqrt{50-x^2}\\quad(0<x<5\\sqrt{2})' },
        { text: '微分する。', math: 'S\'=2\\sqrt{50-x^2}-\\dfrac{2x^2}{\\sqrt{50-x^2}}=\\dfrac{4(25-x^2)}{\\sqrt{50-x^2}}' },
        { text: '$x=5$ の前後で $S\'$ は正から負に変わる。', math: 'S=2\\times5\\times\\sqrt{25}=50' },
      ],
      point: '最大・最小の応用では、変数の範囲を決め、$S\'$ の符号の変化で最大を確かめる。',
      pitfall: '$x$ は横の長さの半分。面積では $2x$ を使う。',
    },
    {
      id: 'mx-integ3-09', unit: 'integ3', level: 'standard', pattern: 'substitution',
      text: '定積分 $\\displaystyle\\int_0^9\\dfrac{dx}{1+\\sqrt{x}}$ を求めなさい。',
      parts: [
        { answer: '[ア]-[イ]\\log2' },
      ],
      boxes: { ア: 6, イ: 4 },
      solution: [
        { text: '$\\sqrt{x}=t$ とおくと $x=t^2,\\ dx=2t\\,dt$。$x$ が $0$ から $9$ まで動くとき、$t$ は $0$ から $3$ まで動く。', math: '\\displaystyle\\int_0^3\\dfrac{2t}{1+t}\\,dt' },
        { text: '分子の次数を下げる。', math: '\\displaystyle\\int_0^3\\left(2-\\dfrac{2}{1+t}\\right)dt=\\Bigl[2t-2\\log(1+t)\\Bigr]_0^3' },
        { text: '計算する。', math: '6-2\\log4=6-4\\log2' },
      ],
      point: '根号をふくむ積分は、根号全体を $t$ とおくと分数式の積分になる。',
      pitfall: '積分区間も $t$ の値に直す。$0$ から $9$ のままにしない。',
    },
    {
      id: 'mx-integ3-10', unit: 'integ3', level: 'standard', pattern: 'parts',
      text: '次の定積分を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\int_1^ex\\log x\\,dx$', answer: '\\dfrac{e^2+[ア]}{4}' },
        { q: '$\\displaystyle\\int_1^e\\dfrac{\\log x}{x^2}\\,dx$', answer: '1-\\dfrac{[イ]}{e}' },
      ],
      boxes: { ア: 1, イ: 2 },
      solution: [
        { text: '$x=\\left(\\dfrac{x^2}{2}\\right)\'$ とみて部分積分する。', math: '\\left[\\dfrac{x^2}{2}\\log x\\right]_1^e-\\displaystyle\\int_1^e\\dfrac{x}{2}\\,dx=\\dfrac{e^2}{2}-\\dfrac{e^2-1}{4}=\\dfrac{e^2+1}{4}' },
        { text: '$\\dfrac{1}{x^2}=\\left(-\\dfrac{1}{x}\\right)\'$ とみて部分積分する。', math: '\\left[-\\dfrac{\\log x}{x}\\right]_1^e+\\displaystyle\\int_1^e\\dfrac{1}{x^2}\\,dx=-\\dfrac{1}{e}+1-\\dfrac{1}{e}=1-\\dfrac{2}{e}' },
      ],
      point: '$\\log x$ をふくむ積分では、$\\log x$ を微分する側、もう一方を積分する側にする。',
      pitfall: '$\\log1=0$、$\\log e=1$ を正しく使う。',
    },
    {
      id: 'mx-integ3-11', unit: 'integ3', level: 'standard', pattern: 'special',
      text: '次の定積分を求めなさい。',
      parts: [
        { q: '$\\displaystyle\\int_0^{\\frac{\\pi}{4}}\\cos3x\\cos x\\,dx$', answer: '\\dfrac{1}{[ア]}' },
        { q: '$\\displaystyle\\int_1^4\\dfrac{dx}{x^2-2x+4}$', answer: '\\dfrac{\\sqrt{3}}{[イ]}\\pi' },
      ],
      boxes: { ア: 4, イ: 9 },
      solution: [
        { text: '積を和に直す。', math: '\\cos3x\\cos x=\\dfrac{1}{2}(\\cos4x+\\cos2x)' },
        { text: '積分する。', math: '\\dfrac{1}{2}\\left[\\dfrac{\\sin4x}{4}+\\dfrac{\\sin2x}{2}\\right]_0^{\\frac{\\pi}{4}}=\\dfrac{1}{2}\\times\\dfrac{1}{2}=\\dfrac{1}{4}' },
        { text: '$x^2-2x+4=(x-1)^2+3$ なので、$x-1=\\sqrt{3}\\tan\\theta$ とおく。', math: '\\displaystyle\\int_0^{\\frac{\\pi}{3}}\\dfrac{1}{3(1+\\tan^2\\theta)}\\cdot\\dfrac{\\sqrt{3}}{\\cos^2\\theta}\\,d\\theta=\\dfrac{\\sqrt{3}}{3}\\times\\dfrac{\\pi}{3}' },
      ],
      point: '三角関数の積は和に直す。分母が $u^2+a^2$ の積分は $u=a\\tan\\theta$ とおく。',
      pitfall: '$\\tan\\theta$ とおくときは、$dx=\\dfrac{\\sqrt{3}}{\\cos^2\\theta}\\,d\\theta$ と積分区間も変える。',
    },
    {
      id: 'mx-integ3-12', unit: 'integ3', level: 'standard', pattern: 'area',
      text: '曲線 $y=x+\\dfrac{4}{x}\\ (x>0)$ と直線 $y=5$ について答えなさい。',
      parts: [
        { q: '曲線と直線の交点の $x$ 座標を求めなさい。解は小さい順に答えなさい。', answer: 'x=[ア],\\ [イ]' },
        { q: '曲線と直線で囲まれた部分の面積を求めなさい。', answer: '\\dfrac{[ウ]}{2}-[エ]\\log2' },
      ],
      boxes: { ア: 1, イ: 4, ウ: 15, エ: 8 },
      solution: [
        { text: '両辺に $x$ をかける。', math: 'x^2-5x+4=0,\\quad x=1,\\ 4' },
        { text: '$1\\leqq x\\leqq4$ では直線が上にある。', math: '\\displaystyle\\int_1^4\\left(5-x-\\dfrac{4}{x}\\right)dx=\\left[5x-\\dfrac{x^2}{2}-4\\log x\\right]_1^4' },
        { text: '計算する。', math: '15-\\dfrac{15}{2}-4\\log4=\\dfrac{15}{2}-8\\log2' },
      ],
      point: '囲まれた面積は、交点を求め、（上の式）−（下の式）を積分する。',
      pitfall: '$4\\log4=8\\log2$。$\\log4$ を $2\\log2$ に直す。',
    },
    {
      id: 'mx-integ3-13', unit: 'integ3', level: 'standard', pattern: 'volume',
      text: '曲線 $y=\\tan x\\ \\left(0\\leqq x\\leqq\\dfrac{\\pi}{4}\\right)$ と $x$ 軸、および直線 $x=\\dfrac{\\pi}{4}$ で囲まれた図形を $D$ とする。',
      parts: [
        { q: '$D$ の面積を求めなさい。', answer: '\\dfrac{1}{[ア]}\\log2' },
        { q: '$D$ を $x$ 軸のまわりに1回転させてできる立体の体積を求めなさい。', answer: '\\pi-\\dfrac{\\pi^2}{[イ]}' },
      ],
      boxes: { ア: 2, イ: 4 },
      solution: [
        { text: '$\\tan x=\\dfrac{\\sin x}{\\cos x}=-\\dfrac{(\\cos x)\'}{\\cos x}$ なので', math: '\\Bigl[-\\log(\\cos x)\\Bigr]_0^{\\frac{\\pi}{4}}=-\\log\\dfrac{1}{\\sqrt{2}}=\\dfrac{1}{2}\\log2' },
        { text: '体積は $\\pi\\displaystyle\\int y^2\\,dx$。$\\tan^2x=\\dfrac{1}{\\cos^2x}-1$ を使う。', math: '\\pi\\Bigl[\\tan x-x\\Bigr]_0^{\\frac{\\pi}{4}}=\\pi\\left(1-\\dfrac{\\pi}{4}\\right)=\\pi-\\dfrac{\\pi^2}{4}' },
      ],
      point: '$x$ 軸のまわりの回転体の体積は $\\pi\\displaystyle\\int_a^by^2\\,dx$。$\\tan^2x$ は $\\dfrac{1}{\\cos^2x}-1$ に直して積分する。',
      pitfall: '体積の式で、$y$ を2乗し忘れない。',
    },
  ],
}
