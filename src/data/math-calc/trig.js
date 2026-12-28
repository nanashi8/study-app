// 数学の入試の計算：三角比（数I）。形は src/data/math-calc.js の冒頭を参照。
// 段ごとに確かめる（kind 'check'）問題の v は、教材の式とは別に、数で計算して true になる式。
const SINE = '正弦定理：$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$。向かい合う辺と角を組にする。'
const COSINE = '余弦定理：$\\cos B=\\dfrac{c^2+a^2-b^2}{2ca}$。求める角をはさむ2辺の2乗の和から、向かいの辺の2乗をひく。'
const AREA = '三角形の面積は $\\dfrac12\\times(\\text{2辺})\\times\\sin(\\text{その間の角})$。'
const PYTH = '$\\sin^2\\theta+\\cos^2\\theta=1$。鋭角なら $\\cos\\theta>0$、$\\sin\\theta>0$。'
const deg = (d) => `(${d})*Math.PI/180`
const near = (a, b) => `Math.abs((${a})-(${b}))<1e-9`

export const MATH_CALC_TRIG = [
  {
    id: 'mc-trig-01', kind: 'check', type: '傾きは tan（x軸となす角）', q: 'y=-x', text: '直線 $y=-x$ と $x$ 軸のなす角（鋭角）を求めなさい。', answer: '45^\\circ',
    steps: [
      ['傾き $-1$ を $\\tan\\theta$ と見て、$x$ 軸の正の向きとなす角を出す', '直線の傾きは $\\tan\\theta$（$\\theta$ は $x$ 軸の正の向きからはかった角）。$\\tan\\theta=-1$ なので $\\theta=135^\\circ$。', '\\theta=135^\\circ',
        [['$\\tan\\theta=-1$ から $\\theta=-45^\\circ$ にする', '$0^\\circ\\leqq\\theta<180^\\circ$ で考える。$\\tan\\theta<0$ なら鈍角。'],
          ['傾き $-1$ を $\\sin\\theta=-1$ と見る', '傾きは $\\tan\\theta$。$\\sin$ ではない。']], near(`Math.tan(${deg(135)})`, -1)],
      ['鋭角のほうを答える', '$180^\\circ-135^\\circ=45^\\circ$。2直線のなす角は鋭角のほうで答える。', '45^\\circ',
        [['$135^\\circ$ と答える', '問題は鋭角を求めている。$180^\\circ$ からひく。'],
          ['式を書きかえて $90^\\circ-135^\\circ$ にする', '補う角は $180^\\circ$ からひく。']], '180-135===45'],
    ],
  },
  {
    id: 'mc-trig-02', kind: 'check', type: '2直線のなす角は角の差', q: 'y=-x,\\ y=-\\sqrt{3}x', text: '直線 $y=-x$ と直線 $y=-\\sqrt3x$ のなす角（鋭角）を求めなさい。', answer: '15^\\circ',
    steps: [
      ['それぞれの直線が $x$ 軸の正の向きとなす角を出す', '$\\tan\\alpha=-1$ から $\\alpha=135^\\circ$、$\\tan\\beta=-\\sqrt3$ から $\\beta=120^\\circ$。', '\\alpha=135^\\circ,\\ \\beta=120^\\circ',
        [['$\\tan\\beta=-\\sqrt3$ から $\\beta=150^\\circ$ にする', '$\\tan150^\\circ=-\\dfrac{1}{\\sqrt3}$。$-\\sqrt3$ になるのは $120^\\circ$。'],
          ['$\\beta=60^\\circ$ にする', '$\\tan60^\\circ=+\\sqrt3$。傾きが負なので鈍角。']], `${near(`Math.tan(${deg(135)})`, -1)} && ${near(`Math.tan(${deg(120)})`, '-Math.sqrt(3)')}`],
      ['角の差をとる', '$135^\\circ-120^\\circ=15^\\circ$。鋭角なのでそのまま答える。', '15^\\circ',
        [['角をたして $255^\\circ$ にする', 'なす角は、それぞれの角の差。'],
          ['$\\tan$ の値の差 $\\sqrt3-1$ を角とする', '角の差をとる。$\\tan$ の値どうしをひいても角にはならない。']], '135-120===15'],
    ],
  },
  {
    id: 'mc-trig-03', kind: 'check', type: '正弦定理で辺を出す', q: '\\angle B=15^\\circ,\\ \\angle C=45^\\circ,\\ BC=2\\sqrt3', text: '$\\triangle ABC$ において、$\\angle B=15^\\circ$、$\\angle C=45^\\circ$、$BC=2\\sqrt3$ のとき、$AB$ を求めなさい。', answer: 'AB=2\\sqrt{2}',
    steps: [
      ['残りの角 $\\angle A$ を出す', '内角の和は $180^\\circ$。$\\angle A=180^\\circ-15^\\circ-45^\\circ=120^\\circ$。', '\\angle A=120^\\circ',
        [['$\\angle A=60^\\circ$ にする', '$180-15-45=120$。$60$ ではない。'],
          ['$\\angle A$ を出さずに余弦定理を使う', '辺が1つしかわかっていないので、余弦定理は使えない。角を出して正弦定理を使う。']], '180-15-45===120'],
      ['正弦定理で、$BC$ と $\\angle A$、$AB$ と $\\angle C$ を組にする', SINE + '$\\dfrac{AB}{\\sin45^\\circ}=\\dfrac{2\\sqrt3}{\\sin120^\\circ}$。', '\\dfrac{AB}{\\sin45^\\circ}=\\dfrac{2\\sqrt{3}}{\\sin120^\\circ}',
        [['$AB$ と $\\angle B$ を組にする', '$AB$ の向かいの角は $\\angle C$。$\\angle B$ の向かいは $AC$。'],
          ['$\\sin120^\\circ=-\\dfrac{\\sqrt3}{2}$ とする', '$\\sin120^\\circ=\\sin60^\\circ=\\dfrac{\\sqrt3}{2}$。$\\sin$ は鈍角でも正。']], near(`2*Math.sqrt(2)/Math.sin(${deg(45)})`, `2*Math.sqrt(3)/Math.sin(${deg(120)})`)],
      ['$AB$ について解く', '$AB=\\dfrac{2\\sqrt3\\times\\frac{\\sqrt2}{2}}{\\frac{\\sqrt3}{2}}=2\\sqrt2$。', 'AB=2\\sqrt{2}',
        [['計算した結果を $AB=\\sqrt6$ にする', '$\\sqrt6$ は分子だけの値。$\\dfrac{\\sqrt3}{2}$ でわる（$\\dfrac{2}{\\sqrt3}$ をかける）のを忘れている。'],
          ['$AB=2\\sqrt3$ にする', '$\\sin45^\\circ$ と $\\sin120^\\circ$ はちがう値。']], near(`2*Math.sqrt(3)*Math.sin(${deg(45)})/Math.sin(${deg(120)})`, '2*Math.sqrt(2)')],
    ],
  },
  {
    id: 'mc-trig-04', kind: 'check', type: '余弦定理で辺→正弦定理で sin', q: '\\sin15^\\circ', text: '$\\triangle ABC$ において、$\\angle B=15^\\circ$、$\\angle C=45^\\circ$、$BC=2\\sqrt3$、$AB=2\\sqrt2$ である。このことを使って $\\sin15^\\circ$ を求めなさい。', answer: '\\sin15^\\circ=\\dfrac{\\sqrt{6}-\\sqrt{2}}{4}',
    steps: [
      ['$\\angle C$ について余弦定理を立てて $AC$ を求める', '$AB^2=AC^2+BC^2-2\\cdot AC\\cdot BC\\cos45^\\circ$。$8=AC^2+12-2\\sqrt6AC$。', 'AC^2-2\\sqrt{6}AC+4=0',
        [['$\\cos45^\\circ$ の項の符号を $+$ にする', '余弦定理は $-2bc\\cos A$。ひく。'],
          ['$AB$ のかわりに $BC$ を左辺にする', '$\\angle C$ の向かいの辺は $AB$。左辺は $AB^2$。']], '(()=>{const x=Math.sqrt(6)-Math.sqrt(2);return Math.abs(x*x-2*Math.sqrt(6)*x+4)<1e-9})()'],
      ['2次方程式を解き、いちばん小さい辺を選ぶ', '$AC=\\sqrt6\\pm\\sqrt2$。$\\angle B=15^\\circ$ がいちばん小さい角なので、向かいの $AC$ がいちばん短い。', 'AC=\\sqrt{6}-\\sqrt{2}',
        [['$AC=\\sqrt6+\\sqrt2$ にする', 'いちばん小さい角の向かいの辺がいちばん短い。$\\sqrt6+\\sqrt2$ は $AB$ より長い。'],
          ['$AC=\\sqrt6$ にする', '解の公式で $\\pm\\sqrt2$ の部分を落としている。']], `${near(`2*Math.sqrt(3)*Math.sin(${deg(15)})/Math.sin(${deg(120)})`, 'Math.sqrt(6)-Math.sqrt(2)')}`],
      ['正弦定理 $\\dfrac{AC}{\\sin B}=2R$ から $\\sin15^\\circ$ を出す', '$2R=\\dfrac{BC}{\\sin120^\\circ}=\\dfrac{2\\sqrt3}{\\frac{\\sqrt3}{2}}=4$。$\\sin15^\\circ=\\dfrac{AC}{2R}$。', '\\sin15^\\circ=\\dfrac{\\sqrt{6}-\\sqrt{2}}{4}',
        [['$2R$ を $2$ にする', '$2\\sqrt3\\div\\dfrac{\\sqrt3}{2}=4$。$\\dfrac{\\sqrt3}{2}$ でわるときは $\\dfrac{2}{\\sqrt3}$ をかける。分母の $2$ を落としている。'],
          ['$\\sin15^\\circ=\\dfrac{AC}{BC}$ にする', '直角三角形ではないので、$\\dfrac{\\text{向かいの辺}}{\\text{別の辺}}$ にはならない。$2R$ でわる。']], near(`Math.sin(${deg(15)})`, '(Math.sqrt(6)-Math.sqrt(2))/4')],
    ],
  },
  {
    id: 'mc-trig-05', kind: 'check', type: '比が等しい辺は k とおく', q: 'AB:BC:CA=\\sqrt5:2:1', text: '$\\triangle ABC$ で、3辺の長さの比が $AB:BC:CA=\\sqrt5:2:1$ であるとする。$BC=\\sqrt3$ のとき、$AB$ と $CA$ を求めなさい。', answer: 'AB=\\dfrac{\\sqrt{15}}{2},\\ CA=\\dfrac{\\sqrt{3}}{2}',
    steps: [
      ['3辺を $\\sqrt5k$、$2k$、$k$ とおく', '比が等しいときは、共通の数 $k$ を使って長さを表す。', 'AB=\\sqrt{5}k,\\ BC=2k,\\ CA=k',
        [['$AB=\\sqrt5$、$BC=2$、$CA=1$ とする', '比は長さそのものではない。実際の長さは $k$ 倍。'],
          ['$AB=5k$ とする', '比は $\\sqrt5$。根号を外さない。']], 'true && Math.sqrt(5)/2>0'],
      ['$BC=2k=\\sqrt3$ から $k$ を出す', '$k=\\dfrac{\\sqrt3}{2}$。', 'k=\\dfrac{\\sqrt{3}}{2}',
        [['$k=2\\sqrt3$ にする', '$2k=\\sqrt3$ の両辺を $2$ でわる。かけるのではない。'],
          ['計算した結果を $k=\\sqrt3$ にする', '$BC$ は $2k$。$k$ そのものではない。']], near('2*Math.sqrt(3)/2', 'Math.sqrt(3)')],
      ['$AB$ と $CA$ を計算する', '$AB=\\sqrt5\\times\\dfrac{\\sqrt3}{2}=\\dfrac{\\sqrt{15}}{2}$、$CA=\\dfrac{\\sqrt3}{2}$。', 'AB=\\dfrac{\\sqrt{15}}{2},\\ CA=\\dfrac{\\sqrt{3}}{2}',
        [['$AB=\\dfrac{\\sqrt8}{2}$ にする', '根号どうしはかける。$\\sqrt5\\times\\sqrt3=\\sqrt{15}$。たすのではない。'],
          ['式を書きかえて $CA=\\sqrt3$ にする', '$CA=k=\\dfrac{\\sqrt3}{2}$。']], `(()=>{const k=Math.sqrt(3)/2;return ${near('Math.sqrt(5)*k', 'Math.sqrt(15)/2')} && ${near('k', 'Math.sqrt(3)/2')}})()`],
    ],
  },
  {
    id: 'mc-trig-06', kind: 'check', type: 'sin から cos、tan(90°−A)', q: '\\sin A=\\dfrac{2}{3}', text: '$A$ が鋭角で $\\sin A=\\dfrac23$ のとき、$\\cos A$ と $\\tan(90^\\circ-A)$ を求めなさい。', answer: '\\cos A=\\dfrac{\\sqrt{5}}{3},\\ \\tan(90^\\circ-A)=\\dfrac{\\sqrt{5}}{2}',
    steps: [
      ['$\\sin^2A+\\cos^2A=1$ から $\\cos A$ を出す', PYTH + '$\\cos^2A=1-\\dfrac49=\\dfrac59$。', '\\cos A=\\dfrac{\\sqrt{5}}{3}',
        [['$\\cos A=1-\\dfrac23=\\dfrac13$ にする', '$\\sin A+\\cos A=1$ ではない。2乗の和が $1$。'],
          ['式を書きかえて $\\cos A=-\\dfrac{\\sqrt5}{3}$ にする', '$A$ は鋭角なので $\\cos A>0$。負のほうは選ばない。']], `(()=>{const A=Math.asin(2/3);return ${near('Math.cos(A)', 'Math.sqrt(5)/3')}})()`],
      ['$\\tan(90^\\circ-A)=\\dfrac{1}{\\tan A}$ を使う', '$90^\\circ-A$ の $\\tan$ は、$\\tan A$ の逆数。$\\dfrac{\\cos A}{\\sin A}$。', '\\tan(90^\\circ-A)=\\dfrac{\\cos A}{\\sin A}',
        [['$\\tan(90^\\circ-A)=\\tan A$ にする', '$90^\\circ-A$ にすると $\\sin$ と $\\cos$ が入れかわる。$\\tan$ は逆数。'],
          ['$\\tan(90^\\circ-A)=-\\tan A$ にする', '$90^\\circ-A$ も鋭角なので、$\\tan$ は正。']], `(()=>{const A=Math.asin(2/3);return ${near('Math.tan(Math.PI/2-A)', 'Math.cos(A)/Math.sin(A)')}})()`],
      ['値を入れて計算する', '$\\dfrac{\\sqrt5}{3}\\div\\dfrac23=\\dfrac{\\sqrt5}{2}$。', '\\cos A=\\dfrac{\\sqrt{5}}{3},\\ \\tan(90^\\circ-A)=\\dfrac{\\sqrt{5}}{2}',
        [['$\\dfrac{\\sqrt5}{3}\\times\\dfrac23$ にする', '$\\dfrac{\\cos A}{\\sin A}$ は $\\sin A$ でわる。かけるのではない。'],
          ['計算した結果を $\\dfrac{2}{\\sqrt5}$ にする', 'それは $\\tan A$。逆数の $\\dfrac{\\sqrt5}{2}$。']], `(()=>{const A=Math.asin(2/3);return ${near('Math.tan(Math.PI/2-A)', 'Math.sqrt(5)/2')}})()`],
    ],
  },
  {
    id: 'mc-trig-07', kind: 'check', type: '正弦定理で辺を出す', q: '\\angle A=60^\\circ,\\ \\angle C=75^\\circ,\\ BC=k', text: '$\\triangle ABC$ において、$\\angle A=60^\\circ$、$\\angle C=75^\\circ$、$BC=k$ とする。辺 $AC$ の長さを $k$ の式で表しなさい。', answer: 'AC=\\dfrac{\\sqrt{6}}{3}k',
    steps: [
      ['残りの角 $\\angle B$ を出す', '内角の和は $180^\\circ$。$\\angle B=180^\\circ-60^\\circ-75^\\circ=45^\\circ$。', '\\angle B=45^\\circ',
        [['$\\angle B=55^\\circ$ にする', '内角の和から計算すると $180-60-75=45$。'],
          ['$\\angle B$ を求めずに $AC$ を $\\angle C$ と組にする', '$AC$ の向かいの角は $\\angle B$。$\\angle C$ の向かいは $AB$。']], '180-60-75===45'],
      ['正弦定理で、$BC$ と $\\angle A$、$AC$ と $\\angle B$ を組にする', SINE + '$\\dfrac{AC}{\\sin45^\\circ}=\\dfrac{k}{\\sin60^\\circ}$。', '\\dfrac{AC}{\\sin45^\\circ}=\\dfrac{k}{\\sin60^\\circ}',
        [['$\\dfrac{AC}{\\sin60^\\circ}=\\dfrac{k}{\\sin45^\\circ}$ にする', '辺と向かいの角を組にする。$BC$ の向かいは $\\angle A=60^\\circ$。'],
          ['$\\sin45^\\circ=\\dfrac12$ とする', '$\\sin45^\\circ=\\dfrac{\\sqrt2}{2}$。$\\dfrac12$ は $\\sin30^\\circ$。']], '(()=>{const d=Math.PI/180,k=1.3;const t=k/(Math.cos(45*d)-Math.sin(45*d)*Math.cos(105*d)/Math.sin(105*d));const A=[t*Math.cos(45*d),t*Math.sin(45*d)];const AC=Math.hypot(A[0]-k,A[1]);return Math.abs(AC/Math.sin(45*d)-k/Math.sin(60*d))<1e-9})()'],
      ['$AC$ について解いて有理化する', '$AC=k\\times\\dfrac{\\sqrt2}{2}\\div\\dfrac{\\sqrt3}{2}=\\dfrac{\\sqrt2}{\\sqrt3}k=\\dfrac{\\sqrt6}{3}k$。', 'AC=\\dfrac{\\sqrt{6}}{3}k',
        [['$AC=\\dfrac{\\sqrt2}{\\sqrt3}k$ のまま答える', '分母の根号は有理化する。$\\dfrac{\\sqrt6}{3}k$。'],
          ['式を書きかえて $AC=\\dfrac{\\sqrt3}{\\sqrt2}k$ にする', '$\\sin45^\\circ$ を分子、$\\sin60^\\circ$ を分母にする。逆になっている。']], `(()=>{const k=1.7;return Math.abs(k*Math.sin(Math.PI/4)/Math.sin(Math.PI/3)-Math.sqrt(6)/3*k)<1e-9})()`],
    ],
  },
  {
    id: 'mc-trig-08', kind: 'check', type: 'sin75° は加法定理か図で', q: 'AB', text: '$\\triangle ABC$ において、$\\angle A=60^\\circ$、$\\angle B=45^\\circ$、$\\angle C=75^\\circ$、$BC=k$ とする。$\\sin75^\\circ=\\dfrac{\\sqrt6+\\sqrt2}{4}$ を使って、辺 $AB$ の長さを $k$ の式で表しなさい。', answer: 'AB=\\dfrac{3\\sqrt{2}+\\sqrt{6}}{6}k',
    steps: [
      ['正弦定理で $AB$ と $\\angle C$ を組にする', SINE + '$\\dfrac{AB}{\\sin75^\\circ}=\\dfrac{k}{\\sin60^\\circ}$。', 'AB=\\dfrac{k\\sin75^\\circ}{\\sin60^\\circ}',
        [['$AB$ と $\\angle A$ を組にする', '$\\angle A$ の向かいは $BC$。$AB$ の向かいは $\\angle C$。'],
          ['式を書きかえて $AB=k\\sin75^\\circ\\sin60^\\circ$ にする', '$\\sin60^\\circ$ でわる。かけるのではない。']], '(()=>{const d=Math.PI/180,k=1.3;const t=k/(Math.cos(45*d)-Math.sin(45*d)*Math.cos(105*d)/Math.sin(105*d));const A=[t*Math.cos(45*d),t*Math.sin(45*d)];const AC=Math.hypot(A[0]-k,A[1]);return Math.abs(t-k*Math.sin(75*d)/Math.sin(60*d))<1e-9})()'],
      ['値を入れて計算する', '$\\dfrac{\\sqrt6+\\sqrt2}{4}\\div\\dfrac{\\sqrt3}{2}=\\dfrac{\\sqrt6+\\sqrt2}{2\\sqrt3}$。', 'AB=\\dfrac{\\sqrt{6}+\\sqrt{2}}{2\\sqrt{3}}k',
        [['$\\dfrac{\\sqrt6+\\sqrt2}{4}\\times\\dfrac{\\sqrt3}{2}$ にする', '$\\sin60^\\circ$ でわる。逆数 $\\dfrac{2}{\\sqrt3}$ をかける。'],
          ['$\\sin75^\\circ$ を $\\sin45^\\circ+\\sin30^\\circ$ にする', '$\\sin$ は角の和に分けられない。与えられた値を使う。']], `(()=>{const k=1.3;return Math.abs(k*Math.sin(75*Math.PI/180)/Math.sin(Math.PI/3)-(Math.sqrt(6)+Math.sqrt(2))/(2*Math.sqrt(3))*k)<1e-9})()`],
      ['分母を有理化する', '分母と分子に $\\sqrt3$ をかけると $\\dfrac{\\sqrt{18}+\\sqrt6}{6}=\\dfrac{3\\sqrt2+\\sqrt6}{6}$。', 'AB=\\dfrac{3\\sqrt{2}+\\sqrt{6}}{6}k',
        [['分子の $\\sqrt6$ だけに $\\sqrt3$ をかける', '分子のすべての項に $\\sqrt3$ をかける。$\\sqrt2\\times\\sqrt3=\\sqrt6$ も必要。'],
          ['$\\sqrt{18}$ を $9\\sqrt2$ にする', '$18=3^2\\times2$。外に出るのは $3$。']], `(()=>{const k=1.3;return Math.abs(k*Math.sin(75*Math.PI/180)/Math.sin(Math.PI/3)-(3*Math.sqrt(2)+Math.sqrt(6))/6*k)<1e-9})()`],
    ],
  },
  {
    id: 'mc-trig-09', kind: 'check', type: '外接円の半径は正弦定理', q: 'R', text: '$\\triangle ABC$ において、$\\angle A=60^\\circ$、$BC=k$ とする。$\\triangle ABC$ に外接する円の半径 $R$ を $k$ の式で表しなさい。', answer: 'R=\\dfrac{\\sqrt{3}}{3}k',
    steps: [
      ['正弦定理 $\\dfrac{BC}{\\sin A}=2R$ を使う', SINE + '辺 $BC$ とその向かいの角 $\\angle A$ がわかっている。', '2R=\\dfrac{k}{\\sin60^\\circ}',
        [['計算した結果を $R=\\dfrac{k}{\\sin60^\\circ}$ にする', '正弦定理の値は $2R$。半径はその半分。'],
          ['$2R=k\\sin60^\\circ$ にする', '$\\sin A$ でわる。かけるのではない。']], '(()=>{const d=Math.PI/180,k=1.3;const t=k/(Math.cos(45*d)-Math.sin(45*d)*Math.cos(105*d)/Math.sin(105*d));const A=[t*Math.cos(45*d),t*Math.sin(45*d)];const AC=Math.hypot(A[0]-k,A[1]);const S=0.5*k*A[1];const R=k*t*AC/(4*S);return Math.abs(2*R-k/Math.sin(60*d))<1e-9})()'],
      ['計算して有理化する', '$2R=\\dfrac{2k}{\\sqrt3}$ から $R=\\dfrac{k}{\\sqrt3}=\\dfrac{\\sqrt3}{3}k$。', 'R=\\dfrac{\\sqrt{3}}{3}k',
        [['$R=\\dfrac{2\\sqrt3}{3}k$ にする', '$\\dfrac{2\\sqrt3}{3}k$ は直径 $2R$。半径は $2$ でわる。'],
          ['計算した結果を $R=\\sqrt3k$ にする', '$\\dfrac{1}{\\sqrt3}=\\dfrac{\\sqrt3}{3}$。$\\sqrt3$ ではない。']], `(()=>{const k=2.1;return Math.abs(k/Math.sin(Math.PI/3)/2-Math.sqrt(3)/3*k)<1e-9})()`],
    ],
  },
  {
    id: 'mc-trig-10', kind: 'check', type: '2辺とはさむ角で面積', q: 'S', text: '$\\triangle ABC$ において、$\\angle A=60^\\circ$、$AB=\\dfrac{3\\sqrt2+\\sqrt6}{6}k$、$AC=\\dfrac{\\sqrt6}{3}k$ である。$\\triangle ABC$ の面積を $k$ の式で表しなさい。', answer: '\\dfrac{3+\\sqrt{3}}{12}k^2',
    steps: [
      ['$AB$、$AC$ とその間の角 $\\angle A$ で面積の式を立てる', AREA, 'S=\\dfrac{1}{2}\\cdot AB\\cdot AC\\sin60^\\circ',
        [['$\\dfrac12\\cdot AB\\cdot AC$ だけにする', 'それは直角三角形のとき。$\\sin$（間の角）をかける。'],
          ['$\\sin60^\\circ$ のかわりに $\\cos60^\\circ$ をかける', '面積は $\\sin$。$\\cos$ ではない。']], '(()=>{const d=Math.PI/180,k=1.3;const t=k/(Math.cos(45*d)-Math.sin(45*d)*Math.cos(105*d)/Math.sin(105*d));const A=[t*Math.cos(45*d),t*Math.sin(45*d)];const AC=Math.hypot(A[0]-k,A[1]);return Math.abs(0.5*t*AC*Math.sin(60*d)-0.5*k*A[1])<1e-9})()'],
      ['$AB\\cdot AC$ を計算する', '$\\dfrac{(3\\sqrt2+\\sqrt6)\\sqrt6}{18}k^2=\\dfrac{6\\sqrt3+6}{18}k^2=\\dfrac{\\sqrt3+1}{3}k^2$。', 'AB\\cdot AC=\\dfrac{\\sqrt{3}+1}{3}k^2',
        [['$3\\sqrt2\\times\\sqrt6$ を $3\\sqrt8$ にする', '根号の中どうしをかける。$3\\sqrt{12}=6\\sqrt3$。'],
          ['$\\sqrt6\\times\\sqrt6$ を $\\sqrt{12}$ にする', '同じ根号どうしの積は根号がとれて $6$。']], `(()=>{const k=1;return Math.abs((3*Math.sqrt(2)+Math.sqrt(6))/6*Math.sqrt(6)/3-(Math.sqrt(3)+1)/3)<1e-12})()`],
      ['$\\dfrac12$ と $\\sin60^\\circ$ をかける', '$\\dfrac12\\times\\dfrac{\\sqrt3+1}{3}\\times\\dfrac{\\sqrt3}{2}=\\dfrac{3+\\sqrt3}{12}$。', '\\dfrac{3+\\sqrt{3}}{12}k^2',
        [['$\\dfrac{\\sqrt3+1}{3}\\times\\dfrac{\\sqrt3}{2}$ を $\\dfrac{\\sqrt3+1}{2}$ にする', '分子の $\\sqrt3+1$ に $\\sqrt3$ をかけると $3+\\sqrt3$。'],
          ['$\\dfrac12$ をかけ忘れて $\\dfrac{3+\\sqrt3}{6}$ にする', '面積の式の $\\dfrac12$ もかける。']], `(()=>{const k=1.4;const a=(3*Math.sqrt(2)+Math.sqrt(6))/6*k,c=Math.sqrt(6)/3*k;return Math.abs(0.5*a*c*Math.sin(Math.PI/3)-(3+Math.sqrt(3))/12*k*k)<1e-9})()`],
    ],
  },
  {
    id: 'mc-trig-11', kind: 'check', type: '正三角形の面積', q: 'S', text: '1辺の長さが $3$ の正四面体 $ABCD$ で、底面 $\\triangle BCD$ の面積 $S$ を求めなさい。', answer: 'S=\\dfrac{9\\sqrt{3}}{4}',
    steps: [
      ['正三角形なので、2辺とその間の角 $60^\\circ$ で面積の式を立てる', AREA + '正三角形の角はどれも $60^\\circ$。', 'S=\\dfrac{1}{2}\\cdot3\\cdot3\\sin60^\\circ',
        [['$S=3\\times3$ にする', '三角形の面積は $\\dfrac12$ と $\\sin$（間の角）が必要。'],
          ['間の角を $90^\\circ$ にする', '正三角形の内角はどれも $60^\\circ$。直角ではない。']], 'Math.abs(0.5*3*3*Math.sin(Math.PI/3)-Math.sqrt(4.5*1.5*1.5*1.5))<1e-12'],
      ['計算する', '$\\dfrac12\\times9\\times\\dfrac{\\sqrt3}{2}=\\dfrac{9\\sqrt3}{4}$。', 'S=\\dfrac{9\\sqrt{3}}{4}',
        [['$\\dfrac{9\\sqrt3}{2}$ にする', '$\\dfrac12$ と $\\dfrac{\\sqrt3}{2}$ の両方をかける。分母は $4$。'],
          ['$\\dfrac{9}{4}$ にする', '$\\sin60^\\circ=\\dfrac{\\sqrt3}{2}$。$\\sqrt3$ を落としている。']], 'Math.abs(0.5*9*Math.sin(Math.PI/3)-9*Math.sqrt(3)/4)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-12', kind: 'check', type: '外接円の半径→三平方→体積', q: 'V', text: '1辺の長さが $3$ の正四面体 $ABCD$ で、頂点 $A$ から底面 $\\triangle BCD$ に垂線 $AH$ を下ろす。$BH$、$AH$ と体積 $V$ を求めなさい。', answer: 'BH=\\sqrt{3},\\ AH=\\sqrt{6},\\ V=\\dfrac{9\\sqrt{2}}{4}',
    steps: [
      ['$H$ は $\\triangle BCD$ の外心なので、$BH$ は外接円の半径', '$AB=AC=AD$ なので、$H$ から $B$、$C$、$D$ までの距離は等しい。正弦定理 $\\dfrac{3}{\\sin60^\\circ}=2BH$。', 'BH=\\sqrt{3}',
        [['$BH=\\dfrac32$ にする', '$H$ は辺の中点ではなく、正三角形の中心（外心）。'],
          ['$2BH=3\\sin60^\\circ$ にする', '正弦定理は $\\sin$ でわる。$2BH=\\dfrac{3}{\\sin60^\\circ}=2\\sqrt3$。']], 'Math.abs(3/Math.sin(Math.PI/3)/2-Math.sqrt(3))<1e-12'],
      ['直角三角形 $ABH$ で三平方の定理', '$AH^2=AB^2-BH^2=9-3=6$。', 'AH=\\sqrt{6}',
        [['式を書きかえて $AH^2=9+3$ にする', '斜辺は $AB$。$AH^2=AB^2-BH^2$。'],
          ['$AH=6$ にする', '$AH^2=6$ なので $AH=\\sqrt6$。']], 'Math.abs(Math.sqrt(9-3)-Math.sqrt(6))<1e-12'],
      ['錐の体積の公式で $V$ を出す', '$V=\\dfrac13\\times\\dfrac{9\\sqrt3}{4}\\times\\sqrt6=\\dfrac{9\\sqrt{18}}{12}=\\dfrac{9\\sqrt2}{4}$。', 'BH=\\sqrt{3},\\ AH=\\sqrt{6},\\ V=\\dfrac{9\\sqrt{2}}{4}',
        [['$\\dfrac13$ をかけ忘れて $\\dfrac{27\\sqrt2}{4}$ にする', '錐の体積は（底面積）×（高さ）×$\\dfrac13$。'],
          ['$\\sqrt3\\times\\sqrt6$ を $\\sqrt9=3$ にする', '根号の中をかける。$\\sqrt{18}=3\\sqrt2$。']], 'Math.abs(9*Math.sqrt(3)/4*Math.sqrt(6)/3-9*Math.sqrt(2)/4)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-13', kind: 'check', type: '直角の三角錐は底面×高さ÷3', q: 'V', text: '三角錐 $OABC$ において、$OA=OB=\\sqrt3$、$OC=\\sqrt6$、$\\angle AOB=\\angle AOC=\\angle BOC=90^\\circ$ とする。体積 $V$ を求めなさい。', answer: 'V=\\dfrac{\\sqrt{6}}{2}',
    steps: [
      ['$\\triangle OAB$ を底面、$OC$ を高さと見る', '$OC$ は $OA$ にも $OB$ にも垂直なので、平面 $OAB$ に垂直。', 'V=\\dfrac{1}{3}\\times\\triangle OAB\\times OC',
        [['$\\triangle ABC$ を底面、$OC$ を高さとする', '$OC$ は平面 $ABC$ に垂直ではない。直角が集まる $O$ の面を底面にする。'],
          ['$V=\\triangle OAB\\times OC$ にする', '錐の体積は $\\dfrac13$ をかける。']], '(()=>{const a=Math.sqrt(3),c=Math.sqrt(6);const det=a*a*c;return Math.abs((0.5*a*a)*c/3-det/6)<1e-12})()'],
      ['底面積と高さをかける', '$\\triangle OAB=\\dfrac12\\cdot\\sqrt3\\cdot\\sqrt3=\\dfrac32$。$V=\\dfrac13\\times\\dfrac32\\times\\sqrt6$。', 'V=\\dfrac{\\sqrt{6}}{2}',
        [['$\\triangle OAB$ を $3$ にする', '三角形なので $\\dfrac12$ をかける。$\\dfrac32$。'],
          ['計算した結果を $V=\\dfrac{3\\sqrt6}{2}$ にする', '錐の体積は（底面積）×（高さ）に $\\dfrac13$ をかける。かけ忘れている。']], 'Math.abs(Math.sqrt(3)*Math.sqrt(3)/2*Math.sqrt(6)/3-Math.sqrt(6)/2)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-14', kind: 'check', type: '余弦定理→sin', q: '\\sin\\angle ABC', text: '三角錐 $OABC$ で $OA=OB=\\sqrt3$、$OC=\\sqrt6$、$O$ に集まる3つの角がすべて $90^\\circ$ のとき、$\\angle ABC=\\theta$ として $\\sin\\theta$ を求めなさい。', answer: '\\sin\\theta=\\dfrac{\\sqrt{30}}{6}',
    steps: [
      ['三平方の定理で $\\triangle ABC$ の3辺を出す', '$AB^2=3+3=6$、$BC^2=AC^2=3+6=9$。', 'AB=\\sqrt{6},\\ BC=CA=3',
        [['式を書きかえて $BC=\\sqrt3+\\sqrt6$ にする', '直角三角形の斜辺は三平方の定理。長さをたすのではない。'],
          ['$AB=\\sqrt3$ にする', '$\\angle AOB=90^\\circ$ なので $AB^2=OA^2+OB^2=6$。']], 'Math.abs(Math.hypot(Math.sqrt(3),Math.sqrt(3))-Math.sqrt(6))<1e-12 && Math.abs(Math.hypot(Math.sqrt(3),Math.sqrt(6))-3)<1e-12'],
      ['余弦定理で $\\cos\\theta$ を出す', COSINE + '$\\cos\\theta=\\dfrac{6+9-9}{2\\cdot\\sqrt6\\cdot3}=\\dfrac{1}{\\sqrt6}$。', '\\cos\\theta=\\dfrac{1}{\\sqrt{6}}',
        [['向かいの辺 $CA^2$ をたす', '$\\theta=\\angle ABC$ の向かいの辺 $CA$ の2乗はひく。'],
          ['分母を計算して $\\sqrt6\\cdot3$ にする', '分母は $2\\times$（はさむ2辺の積）。']], 'Math.abs((6+9-9)/(2*Math.sqrt(6)*3)-1/Math.sqrt(6))<1e-12'],
      ['$\\sin^2\\theta+\\cos^2\\theta=1$ で $\\sin\\theta$ を出す', '$\\sin^2\\theta=1-\\dfrac16=\\dfrac56$。$\\sin\\theta>0$ なので $\\sqrt{\\dfrac56}=\\dfrac{\\sqrt{30}}{6}$。', '\\sin\\theta=\\dfrac{\\sqrt{30}}{6}',
        [['式を書きかえて $\\sin\\theta=1-\\dfrac{1}{\\sqrt6}$ にする', '2乗の和が $1$。$\\sin+\\cos=1$ ではない。'],
          ['$\\sqrt{\\dfrac56}$ を $\\dfrac{\\sqrt5}{6}$ にする', '分母も根号に入っている。$\\dfrac{\\sqrt5}{\\sqrt6}=\\dfrac{\\sqrt{30}}{6}$。']], 'Math.abs(Math.sqrt(1-1/6)-Math.sqrt(30)/6)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-15', kind: 'check', type: '2辺とはさむ角で面積', q: 'S', text: '$\\triangle ABC$ で $AB=\\sqrt6$、$BC=3$、$\\sin\\angle ABC=\\dfrac{\\sqrt{30}}{6}$ のとき、$\\triangle ABC$ の面積 $S$ を求めなさい。', answer: 'S=\\dfrac{3\\sqrt{5}}{2}',
    steps: [
      ['$AB$、$BC$ とその間の角 $\\angle ABC$ で面積の式を立てる', AREA, 'S=\\dfrac{1}{2}\\cdot\\sqrt{6}\\cdot3\\cdot\\dfrac{\\sqrt{30}}{6}',
        [['$\\dfrac12\\cdot\\sqrt6\\cdot3$ だけにする', '直角三角形ではないので、$\\sin$（間の角）をかける。'],
          ['$AB$ と $CA$ を使う', '$\\angle ABC$ をはさむのは $AB$ と $BC$。']], '(()=>{const A=[Math.sqrt(3),0,0],B=[0,Math.sqrt(3),0],C=[0,0,Math.sqrt(6)];const u=B.map((v,i)=>v-A[i]),w=C.map((v,i)=>v-A[i]);const cr=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];return Math.abs(0.5*Math.hypot(...cr)-0.5*Math.sqrt(6)*3*Math.sqrt(30)/6)<1e-12})()'],
      ['計算する', '$\\sqrt6\\times\\sqrt{30}=\\sqrt{180}=6\\sqrt5$。$\\dfrac12\\times3\\times\\dfrac{6\\sqrt5}{6}=\\dfrac{3\\sqrt5}{2}$。', 'S=\\dfrac{3\\sqrt{5}}{2}',
        [['$\\sqrt{180}$ を $3\\sqrt{20}$ のままにする', '$180=6^2\\times5$。$6\\sqrt5$ まで簡単にする。'],
          ['$\\dfrac12$ をかけ忘れて $3\\sqrt5$ にする', '面積の式の $\\dfrac12$ もかける。']], 'Math.abs(0.5*Math.sqrt(6)*3*Math.sqrt(30)/6-3*Math.sqrt(5)/2)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-16', kind: 'check', type: '体積を2通りに表して高さ', q: 'OH', text: '三角錐 $OABC$ の体積は $V=\\dfrac{\\sqrt6}{2}$、$\\triangle ABC$ の面積は $\\dfrac{3\\sqrt5}{2}$ である。頂点 $O$ から $\\triangle ABC$ に下ろした垂線 $OH$ の長さを求めなさい。', answer: 'OH=\\dfrac{\\sqrt{30}}{5}',
    steps: [
      ['$\\triangle ABC$ を底面とする見方で体積の式を立てる', '同じ体積を、底面を変えて表す。$V=\\dfrac13\\times\\triangle ABC\\times OH$。', '\\dfrac{\\sqrt{6}}{2}=\\dfrac{1}{3}\\times\\dfrac{3\\sqrt{5}}{2}\\times OH',
        [['$\\dfrac13$ をかけずに式を立てる', '錐の体積は $\\dfrac13$ をかける。'],
          ['$OH$ を $OA$ と同じとする', '$OA$ は $\\triangle ABC$ に垂直ではない。$OH$ は別の長さ。']], '(()=>{const OH=1/Math.sqrt(1/3+1/3+1/6);return Math.abs(Math.sqrt(6)/2-(3*Math.sqrt(5)/2)*OH/3)<1e-12})()'],
      ['$OH$ について解いて有理化する', '$\\dfrac{\\sqrt5}{2}OH=\\dfrac{\\sqrt6}{2}$ から $OH=\\dfrac{\\sqrt6}{\\sqrt5}=\\dfrac{\\sqrt{30}}{5}$。', 'OH=\\dfrac{\\sqrt{30}}{5}',
        [['式を書きかえて $OH=\\dfrac{\\sqrt5}{\\sqrt6}$ にする', '$OH$ の係数 $\\dfrac{\\sqrt5}{2}$ でわる。逆数になっている。'],
          ['$OH=\\dfrac{\\sqrt6}{\\sqrt5}$ のまま答える', '分母を有理化する。$\\dfrac{\\sqrt{30}}{5}$。']], 'Math.abs(3*(Math.sqrt(6)/2)/(3*Math.sqrt(5)/2)-Math.sqrt(30)/5)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-17', kind: 'check', type: '外接円の半径は正弦定理', q: 'BO', text: '$BC=6+2\\sqrt3$、$\\angle BAC=45^\\circ$ である鋭角三角形 $ABC$ について、外接円の中心を $O$ とする。$BO$ の長さを求めなさい。', answer: 'BO=3\\sqrt{2}+\\sqrt{6}',
    steps: [
      ['$BO$ は外接円の半径 $R$。正弦定理を使う', SINE + '$\\dfrac{BC}{\\sin\\angle BAC}=2R$。', '2R=\\dfrac{6+2\\sqrt{3}}{\\sin45^\\circ}',
        [['$BO=BC\\sin45^\\circ$ にする', '正弦定理は、辺を向かいの角の $\\sin$ でわる。かけるのではない。'],
          ['$BC$ と $\\angle B$ を組にする', '$BC$ の向かいの角は $\\angle A=\\angle BAC$。']], '(()=>{const R=3*Math.sqrt(2)+Math.sqrt(6);const chord=2*R*Math.sin(Math.PI/4);return Math.abs(chord-(6+2*Math.sqrt(3)))<1e-12})()'],
      ['計算して有理化する', '$2R=(6+2\\sqrt3)\\times\\dfrac{2}{\\sqrt2}=\\sqrt2(6+2\\sqrt3)$。$R=\\dfrac{\\sqrt2(6+2\\sqrt3)}{2}=3\\sqrt2+\\sqrt6$。', 'BO=3\\sqrt{2}+\\sqrt{6}',
        [['$R=\\sqrt2(6+2\\sqrt3)$ にする', '$\\sqrt2(6+2\\sqrt3)$ は直径 $2R$。半径は $2$ でわる。'],
          ['$\\sqrt2\\times2\\sqrt3$ を $2\\sqrt5$ にする', '根号の中どうしをかける。$2\\sqrt6$。']], 'Math.abs((6+2*Math.sqrt(3))/Math.sin(Math.PI/4)/2-(3*Math.sqrt(2)+Math.sqrt(6)))<1e-12'],
    ],
  },
  {
    id: 'mc-trig-18', kind: 'check', type: '3辺から余弦定理で cos', q: '\\cos B', text: '$\\triangle ABC$ で $AB=9$、$BC=5$、$AC=6$ のとき、$\\cos B$ を求めなさい。', answer: '\\cos B=\\dfrac{7}{9}',
    steps: [
      ['$\\angle B$ をはさむ2辺 $AB$、$BC$ で余弦定理を立てる', COSINE, '\\cos B=\\dfrac{9^2+5^2-6^2}{2\\cdot9\\cdot5}',
        [['向かいの辺 $AC^2$ をたす', '$\\angle B$ の向かいの辺 $AC$ の2乗はひく。'],
          ['$AB$ と $AC$ をはさむ2辺にする', '$\\angle B$ をはさむのは $AB$ と $BC$。']], '(()=>{const x=(81-36+25)/10;return Math.abs(x/9-(81+25-36)/(2*9*5))<1e-12})()'],
      ['計算して約分する', '$\\dfrac{81+25-36}{90}=\\dfrac{70}{90}=\\dfrac79$。', '\\cos B=\\dfrac{7}{9}',
        [['計算した結果を $\\dfrac{70}{45}$ にする', '分母は $2\\times9\\times5=90$。$2$ をかけ忘れている。'],
          ['$\\dfrac{142}{90}$ にする', '$36$ はひく。$81+25-36=70$。']], 'Math.abs((81+25-36)/90-7/9)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-19', kind: 'check', type: 'cos から sin', q: '\\sin B', text: '$\\triangle ABC$ で $\\cos B=\\dfrac79$ のとき、$\\sin B$ を求めなさい。', answer: '\\sin B=\\dfrac{4\\sqrt{2}}{9}',
    steps: [
      ['$\\sin^2B=1-\\cos^2B$ を計算する', PYTH + '$1-\\dfrac{49}{81}=\\dfrac{32}{81}$。三角形の角なので $\\sin B>0$。', '\\sin^2B=\\dfrac{32}{81}',
        [['$\\sin B=1-\\dfrac79=\\dfrac29$ にする', '$\\sin B+\\cos B=1$ ではない。2乗の和が $1$。'],
          ['式を書きかえて $\\sin^2B=1+\\dfrac{49}{81}$ にする', '$\\sin^2B=1-\\cos^2B$。$\\cos^2B$ はひく。']], 'Math.abs(1-49/81-32/81)<1e-12'],
      ['根号を簡単にする', '$\\sqrt{\\dfrac{32}{81}}=\\dfrac{\\sqrt{32}}{9}=\\dfrac{4\\sqrt2}{9}$。', '\\sin B=\\dfrac{4\\sqrt{2}}{9}',
        [['$\\sqrt{32}$ を $2\\sqrt8$ のままにする', '$32=4^2\\times2$。$4\\sqrt2$ まで簡単にする。'],
          ['$\\sin B=-\\dfrac{4\\sqrt2}{9}$ も答えに入れる', '三角形の内角は $0^\\circ$ と $180^\\circ$ の間なので、$\\sin$ は正。']], 'Math.abs(Math.sin(Math.acos(7/9))-4*Math.sqrt(2)/9)<1e-12'],
    ],
  },
  {
    id: 'mc-trig-20', kind: 'check', type: '2辺とはさむ角で面積', q: 'S', text: '$\\triangle ABC$ で $AB=9$、$BC=5$、$\\sin B=\\dfrac{4\\sqrt2}{9}$ のとき、$\\triangle ABC$ の面積を求めなさい。', answer: '10\\sqrt{2}',
    steps: [
      ['$AB$、$BC$ とその間の角 $\\angle B$ で面積の式を立てる', AREA, 'S=\\dfrac{1}{2}\\cdot9\\cdot5\\cdot\\dfrac{4\\sqrt{2}}{9}',
        [['$\\dfrac12\\cdot9\\cdot5$ だけにする', '直角三角形ではないので、$\\sin B$ をかける。'],
          ['$\\cos B$ をかける', '三角形の面積に使うのは $\\sin$（間の角）。$\\cos$ ではない。']], 'Math.abs(0.5*9*5*4*Math.sqrt(2)/9-Math.sqrt(10*1*5*4))<1e-12'],
      ['約分して計算する', '$9$ と分母の $9$ が約分されて、$\\dfrac12\\times5\\times4\\sqrt2=10\\sqrt2$。', '10\\sqrt{2}',
        [['計算した結果を $20\\sqrt2$ にする', '三角形の面積の式の $\\dfrac12$ をかけ忘れている。'],
          ['$\\dfrac{10\\sqrt2}{9}$ にする', '分母の $9$ は $AB=9$ と約分されて消える。']], 'Math.abs(0.5*9*5*4*Math.sqrt(2)/9-10*Math.sqrt(2))<1e-12'],
    ],
  },
]
