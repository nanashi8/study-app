// 入試演習（大学入試）：数学Bの単元。問題の形は src/lib/mathExam.js の冒頭を参照。

export const MATH_EXAM_MATHB = {
  patterns: {
    seq: [
      { id: 'arithmetic', title: '等差数列' },
      { id: 'geometric', title: '等比数列' },
      { id: 'sigma', title: 'Σの計算と階差数列' },
      { id: 'recurrence', title: '漸化式' },
      { id: 'group', title: '群数列' },
    ],
    statB: [
      { id: 'distribution', title: '確率変数の期待値と分散' },
      { id: 'binomial', title: '二項分布' },
      { id: 'normal', title: '正規分布' },
      { id: 'estimate', title: '母平均の推定' },
      { id: 'test', title: '仮説検定' },
    ],
  },
  problems: [
    // ── 数列 ──
    {
      id: 'mx-seq-01', unit: 'seq', level: 'basic', pattern: 'arithmetic',
      text: '第3項が $8$、第7項が $20$ である等差数列 $\\{a_n\\}$ について答えなさい。',
      parts: [
        { q: '一般項を求めなさい。', answer: 'a_n=[ア]n-[イ]' },
        { q: '初項から第20項までの和を求めなさい。', answer: '[ウ]' },
      ],
      boxes: { ア: 3, イ: 1, ウ: 610 },
      solution: [
        { text: '2式を引くと $4d=12$、$d=3$、$a=2$。', math: 'a_n=2+3(n-1)=3n-1' },
        { text: '第20項は $59$。', math: 'S_{20}=\\dfrac{20(2+59)}{2}=610' },
      ],
      point: '等差数列は「初項と公差」の2つがわかれば決まる。',
      pitfall: '一般項を $a+nd$ としない。第 $n$ 項は $a+(n-1)d$。',
    },
    {
      id: 'mx-seq-02', unit: 'seq', level: 'basic', pattern: 'geometric',
      text: '初項 $3$、公比 $2$ の等比数列について、第6項と、初項から第6項までの和を求めなさい。',
      parts: [{ answer: '\\text{第6項}\\ [ア],\\quad\\text{和}\\ [イ]' }],
      boxes: { ア: 96, イ: 189 },
      solution: [
        { text: '第6項。', math: '3\\times2^5=96' },
        { text: '和。', math: '\\dfrac{3(2^6-1)}{2-1}=189' },
      ],
      point: '等比数列の和の公式は、公比が1より大きいときは $\\dfrac{a(r^n-1)}{r-1}$ の形が使いやすい。',
      pitfall: '第6項を $3\\times2^6$ としない。指数は $n-1=5$。',
    },
    {
      id: 'mx-seq-03', unit: 'seq', level: 'basic', pattern: 'sigma',
      text: '$\\displaystyle\\sum_{k=1}^{10}k(k+1)$ を求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 440 },
      solution: [
        { text: '分けて計算する。', math: '\\sum k^2+\\sum k=\\dfrac{10\\cdot11\\cdot21}{6}+\\dfrac{10\\cdot11}{2}=385+55' },
        { text: '合計。', math: '440' },
      ],
      point: 'Σは、公式が使える形（$k^2,\\ k,\\ $定数）に分けてから計算する。',
      pitfall: '$\\sum k(k+1)=\\sum k\\times\\sum(k+1)$ としない。積には分けられない。',
    },
    {
      id: 'mx-seq-04', unit: 'seq', level: 'basic', pattern: 'recurrence',
      text: '$a_1=2,\\ a_{n+1}=3a_n+2$ で定められる数列 $\\{a_n\\}$ の一般項を求めなさい。',
      parts: [{ answer: 'a_n=[ア]^n-[イ]' }],
      boxes: { ア: 3, イ: 1 },
      solution: [
        { text: '$\\alpha=3\\alpha+2$ より $\\alpha=-1$。', math: 'a_{n+1}+1=3(a_n+1)' },
        { text: '$a_n+1=(a_1+1)\\cdot3^{n-1}=3\\cdot3^{n-1}=3^n$。', math: 'a_n=3^n-1' },
      ],
      point: '$a_{n+1}=pa_n+q$ 型は、特性方程式 $\\alpha=p\\alpha+q$ で等比数列に直す。',
      pitfall: '$a_n+1=3^{n-1}$ としない。初項 $a_1+1=3$ をかける。',
    },
    {
      id: 'mx-seq-05', unit: 'seq', level: 'standard', pattern: 'sigma',
      text: '数列 $1,\\ 2,\\ 5,\\ 10,\\ 17,\\ \\ldots$ の一般項を求めなさい。',
      parts: [{ answer: 'a_n=n^2-[ア]n+[イ]' }],
      boxes: { ア: 2, イ: 2 },
      solution: [
        { text: '階差数列は $b_k=2k-1$。$n\\geqq2$ のとき', math: 'a_n=1+\\sum_{k=1}^{n-1}(2k-1)=1+(n-1)^2' },
        { text: '整理すると $a_n=n^2-2n+2$。$n=1$ のとき $1$ で成り立つ。' },
      ],
      point: '規則が見えにくい数列は、階差をとる。和の上端は $n-1$。',
      pitfall: 'Σの上端を $n$ にしない。$a_n$ までの差は $n-1$ 個。',
    },
    {
      id: 'mx-seq-06', unit: 'seq', level: 'standard', pattern: 'sigma',
      text: '$\\displaystyle\\sum_{k=1}^{n}\\dfrac{1}{(2k-1)(2k+1)}$ を求めなさい。',
      parts: [{ answer: '\\dfrac{n}{[ア]n+[イ]}' }],
      boxes: { ア: 2, イ: 1 },
      solution: [
        { text: '部分分数に分けて足す。', math: '\\dfrac{1}{2}\\left\\{\\left(1-\\dfrac13\\right)+\\left(\\dfrac13-\\dfrac15\\right)+\\cdots+\\left(\\dfrac{1}{2n-1}-\\dfrac{1}{2n+1}\\right)\\right\\}' },
        { text: '打ち消し合って', math: '\\dfrac{1}{2}\\left(1-\\dfrac{1}{2n+1}\\right)=\\dfrac{n}{2n+1}' },
      ],
      point: '分母が積の分数の和は、部分分数分解で差の形にして打ち消し合わせる。',
      pitfall: '前の $\\dfrac12$ をかけ忘れない。差の分母どうしの差が2なので $\\dfrac12$ がつく。',
    },
    {
      id: 'mx-seq-07', unit: 'seq', level: 'standard', pattern: 'recurrence',
      text: '数列 $\\{a_n\\}$ の初項から第 $n$ 項までの和 $S_n$ が、$S_n=2a_n-3$ を満たしている。一般項を求めなさい。',
      parts: [{ answer: 'a_n=[ア]\\cdot[イ]^{n-1}' }],
      boxes: { ア: 3, イ: 2 },
      solution: [
        { text: '$a_1=2a_1-3$ より $a_1=3$。' },
        { text: '$S_{n+1}-S_n=2a_{n+1}-2a_n$ で、左辺は $a_{n+1}$。', math: 'a_{n+1}=2a_n' },
        { text: '初項3、公比2の等比数列。', math: 'a_n=3\\cdot2^{n-1}' },
      ],
      point: '和 $S_n$ の式が与えられたら、$a_{n+1}=S_{n+1}-S_n$ で漸化式にする。',
      pitfall: '$a_1$ を求めずに一般項を書かない。初項は $n=1$ を代入して決める。',
    },
    {
      id: 'mx-seq-08', unit: 'seq', level: 'standard', pattern: 'group',
      text: '自然数を $1\\ |\\ 2,\\ 3\\ |\\ 4,\\ 5,\\ 6\\ |\\ 7,\\ 8,\\ 9,\\ 10\\ |\\ \\cdots$ のように、第 $n$ 群に $n$ 個の数が入るように区切る。',
      parts: [
        { q: '第10群の最初の数を求めなさい。', answer: '[ア]' },
        { q: '第10群に入る数の和を求めなさい。', answer: '[イ]' },
      ],
      boxes: { ア: 46, イ: 505 },
      solution: [
        { text: '第9群までの個数は $\\dfrac{9\\times10}{2}=45$ 個。第10群の最初の数は $46$。' },
        { text: '第10群は $46$ から $55$ までの10個。', math: '\\dfrac{10(46+55)}{2}=505' },
      ],
      point: '群数列は「第 $n-1$ 群までに何個あるか」を数えるのが出発点。',
      pitfall: '第10群の最初の数を $1+2+\\cdots+10=55$ としない。それは第10群の最後の数。',
    },

    // ── 統計的な推測 ──
    {
      id: 'mx-statB-01', unit: 'statB', level: 'basic', pattern: 'distribution',
      text: '1個のさいころを投げて出る目を $X$ とする。$X$ の期待値 $E(X)$ と分散 $V(X)$ を求めなさい。',
      parts: [{ answer: 'E(X)=\\dfrac{[ア]}{[イ]},\\quad V(X)=\\dfrac{[ウ]}{[エ]}' }],
      boxes: { ア: 7, イ: 2, ウ: 35, エ: 12 },
      solution: [
        { text: '期待値。', math: 'E(X)=\\dfrac{1+2+3+4+5+6}{6}=\\dfrac{7}{2}' },
        { text: '$E(X^2)=\\dfrac{1+4+9+16+25+36}{6}=\\dfrac{91}{6}$。', math: 'V(X)=\\dfrac{91}{6}-\\dfrac{49}{4}=\\dfrac{35}{12}' },
      ],
      point: '分散は「2乗の期待値－期待値の2乗」で計算すると速い。',
      pitfall: '$V(X)=E(X^2)-E(X)$ としない。引くのは期待値の2乗。',
    },
    {
      id: 'mx-statB-02', unit: 'statB', level: 'basic', pattern: 'binomial',
      text: '確率変数 $X$ が二項分布 $B\\left(100,\\ \\dfrac{1}{5}\\right)$ にしたがうとき、期待値、分散、標準偏差を求めなさい。',
      parts: [{ answer: 'E(X)=[ア],\\quad V(X)=[イ],\\quad\\sigma(X)=[ウ]' }],
      boxes: { ア: 20, イ: 16, ウ: 4 },
      solution: [
        { text: '期待値。', math: '100\\times\\dfrac{1}{5}=20' },
        { text: '分散と標準偏差。', math: '100\\times\\dfrac{1}{5}\\times\\dfrac{4}{5}=16,\\quad\\sigma=4' },
      ],
      point: '二項分布の期待値・分散は、確率を1つずつ計算しなくても公式で求まる。',
      pitfall: '分散を $np$ としない。$(1-p)$ をかける。',
    },
    {
      id: 'mx-statB-03', unit: 'statB', level: 'basic', pattern: 'distribution',
      text: '確率変数 $X$ の期待値が $4$、分散が $9$ である。$Y=-2X+5$ の期待値、分散、標準偏差を求めなさい。',
      parts: [{ answer: 'E(Y)=[ア],\\quad V(Y)=[イ],\\quad\\sigma(Y)=[ウ]' }],
      boxes: { ア: -3, イ: 36, ウ: 6 },
      solution: [
        { text: '期待値。', math: '-2\\times4+5=-3' },
        { text: '分散と標準偏差。', math: 'V(Y)=(-2)^2\\times9=36,\\quad\\sigma(Y)=6' },
      ],
      point: '1次式の変換で、分散は $a^2$ 倍、標準偏差は $|a|$ 倍。$b$ は関係しない。',
      pitfall: '標準偏差を $-2\\times3=-6$ としない。標準偏差は負にならない。',
    },
    {
      id: 'mx-statB-04', unit: 'statB', level: 'basic', pattern: 'normal',
      text: '確率変数 $X$ が正規分布 $N(50,\\ 10^2)$ にしたがうとき、$P(X\\geqq70)$ を求めなさい。ただし、標準正規分布 $Z$ について $P(0\\leqq Z\\leqq2)=0.4772$ とする。',
      parts: [{ answer: 'P(X\\geqq70)=0.0[ア]' }],
      boxes: { ア: 228 },
      solution: [
        { text: '標準化する。$X=70$ のとき $Z=2$。' },
        { text: '計算する。', math: 'P(Z\\geqq2)=0.5-0.4772=0.0228' },
      ],
      point: '正規分布の確率は、標準化して正規分布表の値を使う。左右対称なので半分は $0.5$。',
      pitfall: '$P(X\\geqq70)$ を $0.4772$ としない。それは $50\\leqq X\\leqq70$ の確率。',
    },
    {
      id: 'mx-statB-05', unit: 'statB', level: 'standard', pattern: 'estimate',
      text: 'ある母集団から大きさ49の標本を無作為に抽出したところ、標本平均は60だった。母標準偏差を10として、母平均 $m$ に対する信頼度95％の信頼区間を求めなさい。ただし、$P(|Z|\\leqq1.96)=0.95$ とする。',
      parts: [{ answer: '[ア].[イ]\\leqq m\\leqq[ウ].[エ]' }],
      boxes: { ア: 57, イ: 2, ウ: 62, エ: 8 },
      solution: [
        { text: '幅を計算する。', math: '1.96\\times\\dfrac{10}{\\sqrt{49}}=1.96\\times\\dfrac{10}{7}=2.8' },
        { text: '信頼区間。', math: '60-2.8\\leqq m\\leqq60+2.8,\\quad57.2\\leqq m\\leqq62.8' },
      ],
      point: '標本平均の標準偏差は $\\dfrac{\\sigma}{\\sqrt{n}}$。標本が大きいほど区間はせまくなる。',
      pitfall: '$\\dfrac{\\sigma}{\\sqrt n}$ を $\\dfrac{\\sigma}{n}$ としない。',
    },
    {
      id: 'mx-statB-06', unit: 'statB', level: 'standard', pattern: 'binomial',
      text: '1枚の硬貨を400回投げるとき、表が215回以上出る確率を、正規分布で近似して求めなさい。ただし、$P(0\\leqq Z\\leqq1.5)=0.4332$ とする。',
      parts: [{ answer: '0.0[ア]' }],
      boxes: { ア: 668 },
      solution: [
        { text: '$E(X)=200$、$\\sigma(X)=\\sqrt{400\\times\\dfrac12\\times\\dfrac12}=10$。' },
        { text: '$X=215$ のとき $Z=1.5$。', math: 'P(Z\\geqq1.5)=0.5-0.4332=0.0668' },
      ],
      point: '試行回数が大きい二項分布は、同じ期待値・分散の正規分布で近似できる。',
      pitfall: '標準偏差を分散の $100$ のまま使わない。標準化には $\\sigma=10$。',
    },
    {
      id: 'mx-statB-07', unit: 'statB', level: 'standard', pattern: 'test',
      text: 'あるさいころを180回投げたところ、1の目が42回出た。このさいころの1の目が出る確率は $\\dfrac16$ でないと判断してよいか。有意水準5％で検定する（$P(|Z|\\leqq1.96)=0.95$）。',
      parts: [
        { q: '帰無仮説「1の目の出る確率は $\\dfrac16$」のもとで、1の目の回数を標準化した値 $z$', answer: 'z=[ア].[イ]' },
        { q: '判断を、⓪・①から選びなさい。', answer: '[ウ]' },
      ],
      boxes: { ア: 2, イ: 4, ウ: 0 },
      choices: {
        ウ: {
          options: ['確率は $\\dfrac16$ ではないと判断できる', '確率は $\\dfrac16$ ではないとは判断できない'],
          notes: [
            '$z=2.4$ は $|z|>1.96$ で棄却域に入る。帰無仮説は棄却され、$\\dfrac16$ ではないと判断できる。',
            '$|z|\\leqq1.96$ なら棄却できないが、$z=2.4$ は $1.96$ より大きい。',
          ],
        },
      },
      solution: [
        { text: '期待値30、標準偏差 $\\sqrt{25}=5$。', math: 'z=\\dfrac{42-30}{5}=2.4' },
        { text: '$|z|=2.4>1.96$ なので、有意水準5％で帰無仮説を棄却する。確率は $\\dfrac16$ ではないと判断できる。' },
      ],
      point: '仮説検定は「帰無仮説のもとで、観測値がどれくらい珍しいか」を標準化した値で判断する。',
      pitfall: '「棄却できない」を「帰無仮説が正しいと証明された」と読まない。',
    },
    {
      id: 'mx-statB-08', unit: 'statB', level: 'standard', pattern: 'distribution',
      text: '1、2、3、4の数字を1つずつ書いた4枚のカードから、同時に2枚を取り出し、書かれた数の大きい方を $X$ とする。$X$ の期待値と分散を求めなさい。',
      parts: [{ answer: 'E(X)=\\dfrac{[ア]}{[イ]},\\quad V(X)=\\dfrac{[ウ]}{[エ]}' }],
      boxes: { ア: 10, イ: 3, ウ: 5, エ: 9 },
      solution: [
        { text: '期待値。', math: 'E(X)=2\\cdot\\dfrac16+3\\cdot\\dfrac26+4\\cdot\\dfrac36=\\dfrac{20}{6}=\\dfrac{10}{3}' },
        { text: '$E(X^2)=\\dfrac{4+18+48}{6}=\\dfrac{35}{3}$。', math: 'V(X)=\\dfrac{35}{3}-\\dfrac{100}{9}=\\dfrac{5}{9}' },
      ],
      point: '確率分布表（値と確率）をつくってから、期待値・分散を計算する。',
      pitfall: '$X=1$ を入れない。2枚取り出すので、大きい方が1になることはない。',
    },

    // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
    {
      id: 'mx-seq-09', unit: 'seq', level: 'standard', pattern: 'arithmetic',
      text: '第5項が $26$、第12項が $5$ である等差数列 $\\{a_n\\}$ について答えなさい。',
      parts: [
        { q: '初項と公差を求めなさい。', answer: '\\text{初項}\\ [ア],\\quad\\text{公差}\\ [イ]' },
        { q: '$a_n$ が初めて負になるのは第何項か。', answer: '\\text{第}\\ [ウ]\\ \\text{項}' },
        { q: '$\\displaystyle\\sum_{k=1}^{20}|a_k|$ を求めなさい。', answer: '[エ]' },
      ],
      boxes: { ア: 38, イ: -3, ウ: 14, エ: 330 },
      solution: [
        { text: '第5項から第12項まで、公差を7回たしている。', math: '26+7d=5,\\quad d=-3,\\quad a_1=26+12=38' },
        { text: '$a_n=41-3n<0$ から $n>13.6\\ldots$ なので、第14項から負になる。' },
        { text: '第13項までの和と、第14項から第20項までの和の符号を変えたものをたす。', math: '\\dfrac{13(38+2)}{2}+\\dfrac{7(1+19)}{2}=260+70=330' },
      ],
      point: '絶対値の和は、項の符号が変わるところで分けて計算する。',
      pitfall: '$\\displaystyle\\sum_{k=1}^{20}a_k=190$ をそのまま答えない。',
    },
    {
      id: 'mx-seq-10', unit: 'seq', level: 'basic', pattern: 'geometric',
      text: '数列 $\\{a_n\\}$ を $a_1=2,\\ a_{n+1}=-3a_n$ で定める。',
      parts: [
        { q: '$a_5$ の値を求めなさい。', answer: '[ア]' },
        { q: '初項から第5項までの和を求めなさい。', answer: '[イ]' },
        { q: '$a_n>1000$ となる最小の自然数 $n$ を求めなさい。', answer: 'n=[ウ]' },
      ],
      boxes: { ア: 162, イ: 122, ウ: 7 },
      solution: [
        { text: '初項 $2$、公比 $-3$ の等比数列。', math: 'a_n=2\\cdot(-3)^{n-1},\\quad a_5=2\\times81=162' },
        { text: '和の公式から', math: '\\dfrac{2\\{1-(-3)^5\\}}{1-(-3)}=\\dfrac{2\\times244}{4}=122' },
        { text: '$a_n>0$ になるのは $n$ が奇数のとき。$a_5=162,\\ a_7=2\\times729=1458$。', math: 'n=7' },
      ],
      point: '公比が負の等比数列は、正と負の項が交互に並ぶ。',
      pitfall: '$|a_n|>1000$ の条件ではない。負の項は大きい数ではない。',
    },
    {
      id: 'mx-seq-11', unit: 'seq', level: 'standard', pattern: 'sigma',
      text: '次の問いに答えなさい。',
      parts: [
        { q: '初項が $3$、階差数列 $b_n=a_{n+1}-a_n$ の一般項が $b_n=6n-2$ である数列 $\\{a_n\\}$ の一般項を求めなさい。', answer: 'a_n=3n^2-[ア]n+[イ]' },
        { q: '$S_n=\\displaystyle\\sum_{k=1}^n(2k-1)\\cdot2^k$ を求めなさい。', answer: 'S_n=(2n-[ウ])\\cdot2^{n+1}+[エ]' },
      ],
      boxes: { ア: 5, イ: 5, ウ: 3, エ: 6 },
      solution: [
        { text: '$n\\geqq2$ のとき', math: 'a_n=3+\\displaystyle\\sum_{k=1}^{n-1}(6k-2)=3+3n(n-1)-2(n-1)=3n^2-5n+5' },
        { text: '$n=1$ のとき $3-5+5=3$ で、この式は $n=1$ でも成り立つ。' },
        { text: '$2S_n$ を1つずらして並べ、$S_n-2S_n$ を計算する。', math: '-S_n=2+2(2^2+2^3+\\cdots+2^n)-(2n-1)\\cdot2^{n+1}' },
        { text: '等比数列の和を入れて整理する。', math: 'S_n=(2n-3)\\cdot2^{n+1}+6' },
      ],
      point: '（等差）×（等比）の和は、公比をかけて1つずらし、ひき算をする。',
      pitfall: '階差数列の和は $n-1$ 項まで。$n$ までたさない。',
    },
    {
      id: 'mx-seq-12', unit: 'seq', level: 'standard', pattern: 'recurrence',
      text: '数列 $\\{a_n\\}$ を $a_1=6,\\ a_{n+1}=3a_n+2\\cdot3^{n+1}$ で定める。',
      parts: [
        { q: '$b_n=\\dfrac{a_n}{3^n}$ とおくとき、数列 $\\{b_n\\}$ の一般項を求めなさい。', answer: 'b_n=[ア]n' },
        { q: '$\\{a_n\\}$ の一般項を求めなさい。', answer: 'a_n=[イ]n\\cdot3^n' },
        { q: '$a_4$ の値を求めなさい。', answer: '[ウ]' },
      ],
      boxes: { ア: 2, イ: 2, ウ: 648 },
      solution: [
        { text: '両辺を $3^{n+1}$ でわる。', math: '\\dfrac{a_{n+1}}{3^{n+1}}=\\dfrac{a_n}{3^n}+2,\\quad b_{n+1}=b_n+2' },
        { text: '$b_1=\\dfrac{6}{3}=2$ なので、$b_n=2+2(n-1)=2n$。' },
        { text: 'もとにもどす。', math: 'a_n=2n\\cdot3^n,\\quad a_4=8\\times81=648' },
      ],
      point: '$a_{n+1}=pa_n+q\\cdot p^{n+1}$ の形は、両辺を $p^{n+1}$ でわると等差数列になる。',
      pitfall: '$3a_n$ を $3^{n+1}$ でわると $\\dfrac{a_n}{3^n}$。指数が1つへる。',
    },
    {
      id: 'mx-seq-13', unit: 'seq', level: 'standard', pattern: 'group',
      text: '座標平面で、直線 $y=2x$ と $x$ 軸にはさまれた $x>0$ の部分の内部（境界はふくまない）にある格子点に、次の順で番号をつける。まず直線 $x=1$ 上の点、次に直線 $x=2$ 上の点を下から順に、続いて $x=3,\\ 4,\\ \\ldots$ と進む。格子点とは、$x$ 座標も $y$ 座標も整数の点である。',
      parts: [
        { q: '直線 $x=k$ 上にある格子点の個数を $k$ で表しなさい。', answer: '[ア]k-[イ]' },
        { q: '$x$ 座標が $n$ 以下の格子点の個数を求めなさい。', answer: 'n^{[ウ]}' },
        { q: '60番目の格子点の座標を求めなさい。', answer: '([エ],\\ [オ])' },
      ],
      boxes: { ア: 2, イ: 1, ウ: 2, エ: 8, オ: 11 },
      solution: [
        { text: '直線 $x=k$ 上では $0<y<2k$ なので、$y=1,\\ 2,\\ \\ldots,\\ 2k-1$。', math: '2k-1\\ \\text{個}' },
        { text: '$1$ から $n$ までたす。', math: '\\displaystyle\\sum_{k=1}^n(2k-1)=n(n+1)-n=n^2' },
        { text: '$7^2=49<60\\leqq64=8^2$ なので、60番目の点は $x=8$ の上にある。', math: '60-49=11' },
      ],
      point: '群に分けて「前の群までの個数」を求め、その何番目かを調べる。',
      pitfall: '境界の $y=0$ と $y=2k$ はふくまない。',
    },
    {
      id: 'mx-statB-09', unit: 'statB', level: 'standard', pattern: 'distribution',
      text: 'ある質問に、1人が「はい」と答える確率は $\\dfrac{1}{3}$ で、答えは互いに影響しない。3人の組にこの質問をし、「はい」と答えた人がちょうど1人なら $Y=1$、そうでなければ $Y=0$ とする。',
      parts: [
        { q: 'ちょうど1人が「はい」と答える確率を求めなさい。', answer: '\\dfrac{[ア]}{9}' },
        { q: '$Y$ の期待値と分散を求めなさい。', answer: 'E(Y)=\\dfrac{[イ]}{9},\\quad V(Y)=\\dfrac{[ウ]}{81}' },
      ],
      boxes: { ア: 4, イ: 4, ウ: 20 },
      solution: [
        { text: '「はい」と答える1人の選び方は3通り。', math: '{}_3\\mathrm{C}_1\\cdot\\dfrac{1}{3}\\cdot\\left(\\dfrac{2}{3}\\right)^2=\\dfrac{4}{9}' },
        { text: '$Y$ は $1$ か $0$ なので、期待値は $P(Y=1)$ に等しい。', math: 'E(Y)=1\\cdot\\dfrac{4}{9}+0\\cdot\\dfrac{5}{9}=\\dfrac{4}{9}' },
        { text: '$Y^2=Y$ なので', math: 'V(Y)=\\dfrac{4}{9}-\\left(\\dfrac{4}{9}\\right)^2=\\dfrac{20}{81}' },
      ],
      point: '$1$ か $0$ の値をとる確率変数では、$P(Y=1)=q$ のとき $E(Y)=q$、$V(Y)=q(1-q)$。',
      pitfall: '$\\dfrac{1}{3}$ をそのまま $Y=1$ の確率としない。',
    },
    {
      id: 'mx-statB-10', unit: 'statB', level: 'standard', pattern: 'binomial',
      text: 'ある工場の製品には、$10$ ％の割合で不良品がふくまれている。この製品を無作為に $400$ 個取り出すとき、ふくまれる不良品の個数を $X$ とする。',
      parts: [
        { q: '$X$ の期待値と標準偏差を求めなさい。', answer: 'E(X)=[ア],\\quad\\sigma(X)=[イ]' },
        { q: '$X\\geqq52$ となる確率を、正規分布で近似して求めなさい。ただし、$P(0\\leqq Z\\leqq2)=0.4772$ とする。', answer: '0.0[ウ]' },
      ],
      boxes: { ア: 40, イ: 6, ウ: 228 },
      solution: [
        { text: '$X$ は二項分布 $B(400,\\ 0.1)$ にしたがう。', math: 'E(X)=400\\times0.1=40,\\quad\\sigma(X)=\\sqrt{400\\times0.1\\times0.9}=6' },
        { text: '標準化する。', math: 'Z=\\dfrac{52-40}{6}=2' },
        { text: '右側の面積を求める。', math: 'P(Z\\geqq2)=0.5-0.4772=0.0228' },
      ],
      point: '試行の回数が多いとき、二項分布 $B(n,\\ p)$ は正規分布 $N(np,\\ np(1-p))$ で近似できる。',
      pitfall: '標準化でわるのは分散の $36$ ではなく、標準偏差の $6$。',
    },
    {
      id: 'mx-statB-11', unit: 'statB', level: 'basic', pattern: 'normal',
      text: 'ある農園でとれるみかんの重さ（g）は、正規分布 $N(120,\\ 15^2)$ にしたがう。ただし、標準正規分布の $Z$ について $P(0\\leqq Z\\leqq1)=0.3413$、$P(0\\leqq Z\\leqq2)=0.4772$ とする。',
      parts: [
        { q: '重さが $105$ g以上 $150$ g以下である確率を求めなさい。', answer: '0.[ア]' },
        { q: '$2000$ 個のみかんのうち、重さが $105$ g以上 $150$ g以下のものは、およそ何個と考えられるか。', answer: '\\text{およそ}\\ [イ]\\ \\text{個}' },
      ],
      boxes: { ア: 8185, イ: 1637 },
      solution: [
        { text: '標準化する。', math: '\\dfrac{105-120}{15}=-1,\\quad\\dfrac{150-120}{15}=2' },
        { text: '左右に分けて面積をたす。', math: 'P(-1\\leqq Z\\leqq2)=0.3413+0.4772=0.8185' },
        { text: '個数を求める。', math: '2000\\times0.8185=1637' },
      ],
      point: '正規分布の確率は、（値−平均）÷標準偏差で標準化し、左右対称であることを使う。',
      pitfall: '平均をはさんで両側にあるので、面積はたす。',
    },
    {
      id: 'mx-statB-12', unit: 'statB', level: 'standard', pattern: 'estimate',
      text: 'ある農園で今年とれたレモンから $225$ 個を無作為に抽出したところ、重さの標本平均は $112$ gだった。母標準偏差を $15$ gとする。',
      parts: [
        { q: '標本平均の標準偏差を求めなさい。', answer: '[ア]\\ \\text{g}' },
        { q: '母平均 $m$ に対する信頼度95％の信頼区間を求めなさい。ただし、$P(|Z|\\leqq1.96)=0.95$ とする。', answer: '110.0[イ]\\leqq m\\leqq113.[ウ]' },
        { q: '信頼度を変えずに信頼区間の幅を半分にするには、標本の大きさを何倍にすればよいか。', answer: '[エ]\\ \\text{倍}' },
      ],
      boxes: { ア: 1, イ: 4, ウ: 96, エ: 4 },
      solution: [
        { text: '標本平均の標準偏差は', math: '\\dfrac{15}{\\sqrt{225}}=\\dfrac{15}{15}=1' },
        { text: '標本平均から $1.96$ 倍の幅をとる。', math: '112-1.96\\leqq m\\leqq112+1.96' },
        { text: '幅は $2\\times1.96\\times\\dfrac{\\sigma}{\\sqrt{n}}$。半分にするには $\\sqrt{n}$ を2倍、$n$ を4倍にする。' },
      ],
      point: '標本を大きくすると信頼区間はせまくなる。幅は $\\sqrt{n}$ に反比例する。',
      pitfall: '標準偏差は $n$ ではなく $\\sqrt{n}$ でわる。',
    },
    {
      id: 'mx-statB-13', unit: 'statB', level: 'standard', pattern: 'test',
      text: 'ある資格試験の合格率は、例年 $0.2$ である。今年、A地域の受験者から無作為に $400$ 人を選ぶと、$96$ 人が合格していた。A地域の今年の合格率 $p$ は $0.2$ より高いと判断してよいかを、有意水準5％で片側検定する。ただし、$P(Z\\geqq1.64)=0.05$ とする。',
      parts: [
        { q: '帰無仮説 $p=0.2$ が正しいとするとき、標本での合格率の標準偏差を求めなさい。', answer: '0.0[ア]' },
        { q: '標本での合格率を標準化した値 $z$ を求めなさい。', answer: 'z=[イ]' },
        { q: '検定の結論を、⓪〜②から1つ選びなさい。', answer: '[ウ]' },
      ],
      boxes: { ア: 2, イ: 2, ウ: 0 },
      choices: {
        ウ: {
          options: ['帰無仮説を棄却し、合格率は $0.2$ より高いと判断してよい', '帰無仮説を棄却できず、$0.2$ より高いとは判断できない', '帰無仮説が正しいことが証明され、合格率は $0.2$ である'],
          notes: [
            '$z=2$ は $1.64$ 以上なので、めったに起こらないことが起きている。',
            '$z$ が $1.64$ より小さいときの結論。',
            '検定で帰無仮説が正しいと証明することはできない。',
          ],
        },
      },
      solution: [
        { text: '標本での合格率の標準偏差は', math: '\\sqrt{\\dfrac{0.2\\times0.8}{400}}=\\dfrac{0.4}{20}=0.02' },
        { text: '標本での合格率は $\\dfrac{96}{400}=0.24$。', math: 'z=\\dfrac{0.24-0.2}{0.02}=2' },
        { text: '$2\\geqq1.64$ なので、棄却域に入る。' },
      ],
      point: '「高いといえるか」を調べるときは、棄却域を大きい方だけにとる片側検定をする。',
      pitfall: '両側検定の $1.96$ と、片側検定の $1.64$ を取りちがえない。',
    },
  ],
}
