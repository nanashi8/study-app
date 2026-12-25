// 入試演習（大学入試）：数学Aの単元。問題の形は src/lib/mathExam.js の冒頭を参照。
// 図形の図は、問題の比・長さから座標を計算して描く（図の点・長さは問題の条件どおり）。
import {
  circumcenter, lerp, lineMeet, polar,
} from './figure-helpers.js'

// 角の二等分線：AB=6、AC=4、BC=5。
const BIS_A = [4.5, Math.sqrt(36 - 4.5 * 4.5)]
// チェバ：AF:FB=1:2、BD:DC=3:1、CE:EA=2:3。
const CEVA = { A: [2, 5], B: [0, 0], C: [8, 0] }
const CEVA_D = lerp(CEVA.B, CEVA.C, 3 / 4)
const CEVA_E = lerp(CEVA.C, CEVA.A, 2 / 5)
const CEVA_F = lerp(CEVA.A, CEVA.B, 1 / 3)
const CEVA_P = lineMeet(CEVA.A, CEVA_D, CEVA.B, CEVA_E)
// 方べき（交わる弦）：PA=4、PB=6、PC=3、PD=8。
const CHORD_A = polar(0, 0, 4, 20)
const CHORD_B = polar(0, 0, 6, 200)
const CHORD_C = polar(0, 0, 3, 110)
const CHORD_D = polar(0, 0, 8, 290)
const CHORD_O = circumcenter(CHORD_A, CHORD_B, CHORD_C)
// メネラウス：BD:DC=2:3、CE:EA=1:2。
const MEN = { A: [1, 5], B: [0, 0], C: [8, 0] }
const MEN_D = lerp(MEN.B, MEN.C, 2 / 5)
const MEN_E = lerp(MEN.C, MEN.A, 1 / 3)
const MEN_P = lineMeet(MEN.A, MEN_D, MEN.B, MEN_E)
// 方べき（接線と割線）：半径4の円、PT=6、PA=4、PB=9。
const TAN_R = 4
const TAN_D = Math.sqrt(36 + TAN_R * TAN_R)
const TAN_P = [TAN_D, 0]
const TAN_T = polar(0, 0, TAN_R, (Math.acos(TAN_R / TAN_D) * 180) / Math.PI)
const TAN_PHI = Math.asin(Math.sqrt(TAN_R * TAN_R - 2.5 * 2.5) / TAN_D) // 割線と PO のなす角
const TAN_DIR = [-Math.cos(TAN_PHI), -Math.sin(TAN_PHI)]
const TAN_A = [TAN_P[0] + 4 * TAN_DIR[0], TAN_P[1] + 4 * TAN_DIR[1]]
const TAN_B = [TAN_P[0] + 9 * TAN_DIR[0], TAN_P[1] + 9 * TAN_DIR[1]]
// 最短経路の格子：右へ5、上へ3。
const GRID = [
  ...[0, 1, 2, 3].map((y) => [[0, y], [5, y]]),
  ...[0, 1, 2, 3, 4, 5].map((x) => [[x, 0], [x, 3]]),
]

// 二等辺三角形13,13,10の内心。
const ISO_I = [0, 10 / 3]
// 半径6の円に内接する二等辺三角形（中心角90°）。
const CEN90_C = [0, 6]
const CEN90_D = [0, -3 * Math.SQRT2]
const CEN90_G = lerp(CEN90_C, CEN90_D, 2 / 3)
// メネラウスと面積：BD:DC=3:1、AE:EC=2:1。
const MEN2 = { A: [2.4, 6], B: [0, 0], C: [8, 0] }
const MEN2_D = lerp(MEN2.B, MEN2.C, 3 / 4)
const MEN2_E = lerp(MEN2.A, MEN2.C, 2 / 3)
const MEN2_H = lineMeet(MEN2.A, MEN2_D, MEN2.B, MEN2_E)
// 方べき（2本の割線）：AP=3、PQ=5、AT=2√2、TS=4√2。
const SEC_P = [3, 0]
const SEC_Q = [8, 0]
const SEC_T = polar(0, 0, 2 * Math.SQRT2, 38)
const SEC_S = polar(0, 0, 6 * Math.SQRT2, 38)
const SEC_O = circumcenter(SEC_P, SEC_Q, SEC_T)

export const MATH_EXAM_MATHA = {
  patterns: {
    count: [
      { id: 'perm', title: '順列（となり合う・円順列）' },
      { id: 'comb', title: '組合せ（図形の個数・道順）' },
      { id: 'prob', title: '確率と余事象' },
      { id: 'repeat', title: '反復試行の確率' },
      { id: 'cond', title: '条件付き確率と期待値' },
    ],
    geomA: [
      { id: 'bisector', title: '角の二等分線と線分の比' },
      { id: 'center', title: '三角形の重心・内心・外心' },
      { id: 'ceva', title: 'チェバの定理・メネラウスの定理' },
      { id: 'power', title: '方べきの定理' },
      { id: 'circles', title: '2つの円と共通接線' },
    ],
    intA: [
      { id: 'divisor', title: '約数の個数と総和' },
      { id: 'gcd', title: '最大公約数と互除法' },
      { id: 'mod', title: '余りによる分類と合同式' },
      { id: 'diophantine', title: '1次不定方程式' },
      { id: 'base', title: '記数法（n進法）' },
    ],
  },
  problems: [
    // ── 場合の数と確率 ──
    {
      id: 'mx-count-01', unit: 'count', level: 'basic', pattern: 'perm',
      text: '男子3人と女子2人の5人が1列に並ぶとき、女子2人がとなり合う並び方は何通りあるか。',
      parts: [{ answer: '[ア]\\ \\text{通り}' }],
      boxes: { ア: 48 },
      solution: [
        { text: '女子2人を1組にすると、男子3人と合わせて4つを並べる。', math: '4!=24' },
        { text: '女子2人の並び方は $2!=2$ 通り。', math: '24\\times2=48' },
      ],
      point: '「となり合う」はひとまとめにして並べ、まとめた中の並び方をかける。',
      pitfall: 'まとめた中の並び方（2通り）をかけ忘れない。',
    },
    {
      id: 'mx-count-02', unit: 'count', level: 'basic', pattern: 'comb',
      text: '正八角形について答えなさい。',
      parts: [
        { q: '頂点のうち3つを結んでできる三角形は何個あるか。', answer: '[ア]\\ \\text{個}' },
        { q: '対角線は何本あるか。', answer: '[イ]\\ \\text{本}' },
      ],
      boxes: { ア: 56, イ: 20 },
      solution: [
        { text: '三角形の個数。', math: '{}_8\\mathrm{C}_3=\\dfrac{8\\times7\\times6}{3\\times2\\times1}=56' },
        { text: '対角線の本数。', math: '{}_8\\mathrm{C}_2-8=28-8=20' },
      ],
      point: '図形の個数は「頂点をいくつ選ぶか」の組合せで数える。',
      pitfall: '対角線の数で、辺（となり合う頂点を結ぶ線分）を引き忘れない。',
    },
    {
      id: 'mx-count-03', unit: 'count', level: 'basic', pattern: 'prob',
      text: '3個のさいころを同時に投げるとき、少なくとも1個は6の目が出る確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 91, イ: 216 },
      solution: [
        { text: '1個も6が出ない確率は', math: '\\left(\\dfrac{5}{6}\\right)^3=\\dfrac{125}{216}' },
        { text: '余事象の確率を1から引く。', math: '1-\\dfrac{125}{216}=\\dfrac{91}{216}' },
      ],
      point: '「少なくとも〜」は余事象で考えると、場合分けがいらない。',
      pitfall: '「1個だけ6」「2個6」「3個6」を足そうとして、場合を落とさない。余事象の方が確実。',
    },
    {
      id: 'mx-count-04', unit: 'count', level: 'basic', pattern: 'repeat',
      text: '1個のさいころを4回投げるとき、1の目がちょうど2回出る確率を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 25, イ: 216 },
      solution: [
        { text: '反復試行の確率の公式にあてはめる。', math: '{}_4\\mathrm{C}_2\\left(\\dfrac{1}{6}\\right)^2\\left(\\dfrac{5}{6}\\right)^2=6\\times\\dfrac{1}{36}\\times\\dfrac{25}{36}' },
        { text: '約分する。', math: '\\dfrac{150}{1296}=\\dfrac{25}{216}' },
      ],
      point: '同じ試行のくり返しは、「何回目に起こるか」の組合せ×確率の積。',
      pitfall: '${}_4\\mathrm{C}_2$ をかけ忘れて $\\left(\\dfrac16\\right)^2\\left(\\dfrac56\\right)^2$ だけにしない。1回目と2回目に出る場合だけになってしまう。',
    },
    {
      id: 'mx-count-05', unit: 'count', level: 'standard', pattern: 'perm',
      text: 'A、Bをふくむ6人が、円形のテーブルのまわりに等間隔に座る。',
      parts: [
        { q: 'AとBがとなり合う座り方は何通りあるか。', answer: '[ア]\\ \\text{通り}' },
        { q: 'AとBが向かい合う座り方は何通りあるか。', answer: '[イ]\\ \\text{通り}' },
      ],
      boxes: { ア: 48, イ: 24 },
      solution: [
        { text: 'AとBを1組にすると5つの円順列で $(5-1)!=24$ 通り。AとBの並び方が2通り。', math: '24\\times2=48' },
        { text: 'Aの席を固定すると、Bは真向かいの1席。残り4人の並べ方は', math: '4!=24' },
      ],
      point: '円順列は「回転して同じになるものは1通り」と数えるので、1人を固定して考える。',
      pitfall: '円に座る並び方を $6!$ としない。回転して重なる並びを重複して数えている。',
    },
    {
      id: 'mx-count-06', unit: 'count', level: 'standard', pattern: 'comb',
      text: '図のような道がある。AからBまで、右か上にだけ進んで遠回りをせずに行く道順について答えなさい。',
      figure: {
        label: '横に5区画、縦に3区画の格子状の道。左下がA、右上がB、途中の点Pは左から2区画、下から1区画の交差点',
        size: [300, 200],
        view: [-0.6, 5.6, -0.6, 3.6],
        points: { A: [0, 0], B: [5, 3], P: [2, 1] },
        labels: { A: 'sw', B: 'ne', P: 'se' },
        segments: GRID,
      },
      parts: [
        { q: '道順は全部で何通りあるか。', answer: '[ア]\\ \\text{通り}' },
        { q: '点Pを通る道順は何通りあるか。', answer: '[イ]\\ \\text{通り}' },
      ],
      boxes: { ア: 56, イ: 30 },
      solution: [
        { text: '全部の道順。', math: '{}_8\\mathrm{C}_3=56' },
        { text: 'AからPは右2・上1で ${}_3\\mathrm{C}_1=3$ 通り、PからBは右3・上2で ${}_5\\mathrm{C}_2=10$ 通り。', math: '3\\times10=30' },
      ],
      point: '最短経路は「右と上の並べ方」＝同じものをふくむ順列（組合せ）で数える。',
      pitfall: '通る点があるときは、その点で道順を2つに分けてかけ算する。足し算にしない。',
    },
    {
      id: 'mx-count-07', unit: 'count', level: 'standard', pattern: 'cond',
      text: '箱Aには当たりくじ3本とはずれくじ2本、箱Bには当たりくじ1本とはずれくじ4本が入っている。さいころを1回投げ、1か2の目が出たら箱Aから、それ以外なら箱Bから、くじを1本引く。',
      parts: [
        { q: '当たりくじを引く確率を求めなさい。', answer: '\\dfrac{[ア]}{[イ]}' },
        { q: '当たりくじを引いたとき、それが箱Aのくじである条件付き確率を求めなさい。', answer: '\\dfrac{[ウ]}{[エ]}' },
      ],
      boxes: { ア: 1, イ: 3, ウ: 3, エ: 5 },
      solution: [
        { text: '箱Aで当たる確率は $\\dfrac{2}{6}\\times\\dfrac{3}{5}=\\dfrac{3}{15}$、箱Bで当たる確率は $\\dfrac{4}{6}\\times\\dfrac{1}{5}=\\dfrac{2}{15}$。', math: '\\dfrac{3}{15}+\\dfrac{2}{15}=\\dfrac{1}{3}' },
        { text: '条件付き確率は', math: '\\dfrac{3}{15}\\div\\dfrac{5}{15}=\\dfrac{3}{5}' },
      ],
      point: '「結果から原因の確率を求める」問題は、条件付き確率の定義に、場合ごとの確率をあてはめる。',
      pitfall: '(2) の答えは箱Aの当たりの割合 $\\dfrac35$ と同じ値になるが、これはたまたま。条件付き確率の分母は、当たりを引く確率全体。',
    },
    {
      id: 'mx-count-08', unit: 'count', level: 'standard', pattern: 'cond',
      text: '1個のさいころを2回投げ、出た目の大きい方（同じ目なら、その目）を $X$ とする。$X$ の期待値を求めなさい。',
      parts: [{ answer: '\\dfrac{[ア]}{[イ]}' }],
      boxes: { ア: 161, イ: 36 },
      solution: [
        { text: '$P(X=k)=\\dfrac{k^2-(k-1)^2}{36}=\\dfrac{2k-1}{36}$（$k=1,2,\\ldots,6$）。' },
        { text: '期待値は', math: '\\dfrac{1\\cdot1+2\\cdot3+3\\cdot5+4\\cdot7+5\\cdot9+6\\cdot11}{36}=\\dfrac{161}{36}' },
      ],
      point: '「最大値が $k$」の確率は、「$k$ 以下」の確率の差で求めると数えもれがない。',
      pitfall: '$P(X=k)$ を $\\dfrac{2}{36}$ のように一定としない。同じ目の場合もふくめて数える。',
    },

    // ── 図形の性質 ──
    {
      id: 'mx-geomA-01', unit: 'geomA', level: 'basic', pattern: 'bisector',
      text: '図の $\\triangle$ABC で、AB$=6$、AC$=4$、BC$=5$ である。$\\angle$A の二等分線と辺BCの交点をDとするとき、BDとDCの長さを求めなさい。',
      figure: {
        label: 'AB=6、AC=4、BC=5の三角形ABCで、角Aの二等分線が辺BCと点Dで交わる',
        size: [280, 200],
        view: [-0.6, 5.6, -0.8, 4.6],
        points: { A: BIS_A, B: [0, 0], C: [5, 0], D: [3, 0] },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D']],
        angles: [{ at: 'A', from: 'B', to: 'D', label: '●', r: 20 }, { at: 'A', from: 'D', to: 'C', label: '●', r: 26 }],
        texts: [{ at: ['A', 'B'], text: '6', size: 11 }, { at: ['A', 'C'], text: '4', size: 11 }],
      },
      parts: [{ answer: '\\text{BD}=[ア],\\quad\\text{DC}=[イ]' }],
      boxes: { ア: 3, イ: 2 },
      solution: [
        { text: 'BD：DC＝AB：AC＝6：4＝3：2。' },
        { text: 'BCを3：2に分ける。', math: '\\text{BD}=5\\times\\dfrac{3}{5}=3,\\quad\\text{DC}=5\\times\\dfrac{2}{5}=2' },
      ],
      point: '三角形の内角の二等分線は、向かい合う辺を、角をはさむ2辺の比に内分する。',
      pitfall: 'BD：DC＝AC：AB と逆にしない。Bに近い方の線分BDは、Bの側の辺ABに対応する。',
    },
    {
      id: 'mx-geomA-02', unit: 'geomA', level: 'basic', pattern: 'center',
      text: '$\\triangle$ABC について答えなさい。',
      parts: [
        { q: '重心をG、辺BCの中点をMとする。中線AM$=9$ のとき、AGの長さを求めなさい。', answer: '\\text{AG}=[ア]' },
        { q: '内心をIとする。$\\angle$A$=50^\\circ$ のとき、$\\angle$BIC を求めなさい。', answer: '\\angle\\text{BIC}=[イ]^\\circ' },
      ],
      boxes: { ア: 6, イ: 115 },
      solution: [
        { text: 'AG：GM＝2：1 なので', math: '\\text{AG}=9\\times\\dfrac{2}{3}=6' },
        { text: '$\\angle$B＋$\\angle$C$=130^\\circ$。$\\triangle$IBC で', math: '\\angle\\text{BIC}=180^\\circ-\\dfrac{130^\\circ}{2}=115^\\circ' },
      ],
      point: '重心は中線を2：1、内心は角の二等分線の交点、外心は辺の垂直二等分線の交点。',
      pitfall: '重心の比を $1:2$ と逆にしない。頂点に近い側が $2$。',
    },
    {
      id: 'mx-geomA-03', unit: 'geomA', level: 'basic', pattern: 'ceva',
      text: '図の $\\triangle$ABC で、辺AB上の点F、辺BC上の点D、辺CA上の点Eについて、線分AD、BE、CFが1点Pで交わっている。AF：FB＝1：2、BD：DC＝3：1 のとき、CE：EA を求めなさい。',
      figure: {
        label: '三角形ABCの3本の線分AD、BE、CFが1点Pで交わる図。AF:FB=1:2、BD:DC=3:1',
        size: [300, 210],
        view: [-0.6, 8.6, -0.8, 5.6],
        points: { A: CEVA.A, B: CEVA.B, C: CEVA.C, D: CEVA_D, E: CEVA_E, F: CEVA_F, P: CEVA_P },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's', E: 'ne', F: 'nw', P: 'n' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D'], ['B', 'E'], ['C', 'F']],
      },
      parts: [{ answer: '\\text{CE}:\\text{EA}=[ア]:[イ]' }],
      boxes: { ア: 2, イ: 3 },
      solution: [
        { text: 'チェバの定理に代入する。', math: '\\dfrac{1}{2}\\cdot\\dfrac{3}{1}\\cdot\\dfrac{\\text{CE}}{\\text{EA}}=1' },
        { text: '解く。', math: '\\dfrac{\\text{CE}}{\\text{EA}}=\\dfrac{2}{3},\\quad\\text{CE}:\\text{EA}=2:3' },
      ],
      point: 'チェバの定理は、頂点と分点を交互にたどって一周する。順番をまちがえなければ機械的に使える。',
      pitfall: '比の分母と分子の順を、たどる向きとずらさない。一周の向きをそろえる。',
    },
    {
      id: 'mx-geomA-04', unit: 'geomA', level: 'basic', pattern: 'power',
      text: '図のように、円の2つの弦AB、CDが点Pで交わっている。PA$=4$、PB$=6$、PC$=3$ のとき、PDの長さを求めなさい。',
      figure: {
        label: '円の中で、弦ABと弦CDが点Pで交わる図。PAが4、PBが6、PCが3',
        size: [240, 230],
        view: [-7.6, 6.6, -8.6, 5.6],
        points: { A: CHORD_A, B: CHORD_B, C: CHORD_C, D: CHORD_D, P: [0, 0] },
        labels: { A: 'e', B: 'w', C: 'n', D: 's', P: 'se' },
        circles: [{ c: CHORD_O, through: CHORD_A }],
        segments: [['A', 'B'], ['C', 'D']],
      },
      parts: [{ answer: '\\text{PD}=[ア]' }],
      boxes: { ア: 8 },
      solution: [
        { text: '方べきの定理より', math: '\\text{PA}\\cdot\\text{PB}=\\text{PC}\\cdot\\text{PD}' },
        { text: '代入して解く。', math: '4\\times6=3\\times\\text{PD},\\quad\\text{PD}=8' },
      ],
      point: '交わる2弦では、交点から両はしまでの長さの積が等しい（相似な三角形から導ける）。',
      pitfall: 'PA・PC＝PB・PD のように組み合わせをまちがえない。同じ弦の2つの部分をかける。',
    },
    {
      id: 'mx-geomA-05', unit: 'geomA', level: 'standard', pattern: 'ceva',
      text: '図の $\\triangle$ABC で、辺BCを2：3に内分する点をD、辺CAを1：2に内分する点をEとし、ADとBEの交点をPとする。AP：PD と BP：PE を求めなさい。',
      figure: {
        label: '三角形ABCで、BCを2:3に内分する点D、CAを1:2に内分する点Eをとり、ADとBEの交点をPとした図',
        size: [300, 210],
        view: [-0.6, 8.6, -0.8, 5.6],
        points: { A: MEN.A, B: MEN.B, C: MEN.C, D: MEN_D, E: MEN_E, P: MEN_P },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's', E: 'ne', P: 'ne' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D'], ['B', 'E']],
      },
      parts: [
        { q: 'AP：PD', answer: '[ア]:[イ]' },
        { q: 'BP：PE', answer: '[ウ]:[エ]' },
      ],
      boxes: { ア: 5, イ: 1, ウ: 1, エ: 1 },
      solution: [
        { text: '$\\triangle$ADC と直線BPE で、', math: '\\dfrac{\\text{AP}}{\\text{PD}}\\cdot\\dfrac{\\text{DB}}{\\text{BC}}\\cdot\\dfrac{\\text{CE}}{\\text{EA}}=\\dfrac{\\text{AP}}{\\text{PD}}\\cdot\\dfrac{2}{5}\\cdot\\dfrac{1}{2}=1' },
        { text: 'よって AP：PD＝5：1。' },
        { text: '$\\triangle$BCE と直線APD で、', math: '\\dfrac{\\text{BP}}{\\text{PE}}\\cdot\\dfrac{\\text{EA}}{\\text{AC}}\\cdot\\dfrac{\\text{CD}}{\\text{DB}}=\\dfrac{\\text{BP}}{\\text{PE}}\\cdot\\dfrac{2}{3}\\cdot\\dfrac{3}{2}=1' },
        { text: 'よって BP：PE＝1：1。' },
      ],
      point: '交点が線分をどんな比に分けるかは、メネラウスの定理で求める。どの三角形とどの直線を使うかを図で決める。',
      pitfall: 'メネラウスの定理で、三角形の外にある点（延長線上の点）をふくむ比を落とさない。',
    },
    {
      id: 'mx-geomA-06', unit: 'geomA', level: 'standard', pattern: 'power',
      text: '図のように、円の外の点Pから円に接線PTをひき（Tは接点）、Pを通る直線が円と2点A、Bで交わっている（PA＜PB）。PA$=4$、AB$=5$ のとき、PTの長さを求めなさい。',
      figure: {
        label: '円の外の点Pから、接線PTと、円と2点A、Bで交わる直線をひいた図。PAが4、ABが5',
        size: [320, 200],
        view: [-4.8, 7.8, -4.8, 4.8],
        points: { P: TAN_P, T: TAN_T, A: TAN_A, B: TAN_B },
        labels: { P: 'e', T: 'n', A: 's', B: 'sw' },
        circles: [{ c: [0, 0], r: TAN_R }],
        segments: [['P', 'T'], ['P', 'B']],
      },
      parts: [{ answer: '\\text{PT}=[ア]' }],
      boxes: { ア: 6 },
      solution: [
        { text: 'PB＝4＋5＝9。方べきの定理より', math: '\\text{PT}^2=\\text{PA}\\cdot\\text{PB}=4\\times9=36' },
        { text: 'PT$>0$ なので PT＝6。' },
      ],
      point: '接線の長さの2乗＝割線の2つの交点までの長さの積。',
      pitfall: 'PB を AB と取りちがえない。PB は Pから遠い方の交点までの長さ。',
    },
    {
      id: 'mx-geomA-07', unit: 'geomA', level: 'standard', pattern: 'circles',
      text: '半径5の円Oと半径2の円O′があり、中心間の距離OO′$=9$ である。',
      parts: [
        { q: '共通外接線の、2つの接点の間の長さを求めなさい。', answer: '[ア]\\sqrt{[イ]}' },
        { q: '共通内接線の、2つの接点の間の長さを求めなさい。', answer: '[ウ]\\sqrt{[エ]}' },
      ],
      boxes: { ア: 6, イ: 2, ウ: 4, エ: 2 },
      solution: [
        { text: '共通外接線：直角三角形の斜辺9、1辺 $5-2=3$。', math: '\\sqrt{9^2-3^2}=\\sqrt{72}=6\\sqrt{2}' },
        { text: '共通内接線：斜辺9、1辺 $5+2=7$。', math: '\\sqrt{9^2-7^2}=\\sqrt{32}=4\\sqrt{2}' },
      ],
      point: '共通接線の長さは、接点での直角を使って三平方の定理にもちこむ。',
      pitfall: '外接線と内接線で、半径の差と和を取りちがえない。',
    },
    {
      id: 'mx-geomA-08', unit: 'geomA', level: 'standard', pattern: 'center',
      text: '3辺の長さが $3,\\ 4,\\ 5$ の直角三角形について、内接円の半径 $r$ と外接円の半径 $R$ を求めなさい。',
      parts: [{ answer: 'r=[ア],\\quad R=\\dfrac{[イ]}{[ウ]}' }],
      boxes: { ア: 1, イ: 5, ウ: 2 },
      solution: [
        { text: '面積は $\\dfrac12\\times3\\times4=6$。', math: '6=\\dfrac{1}{2}r(3+4+5),\\quad r=1' },
        { text: '斜辺が外接円の直径なので', math: 'R=\\dfrac{5}{2}' },
      ],
      point: '直角三角形では、外接円の直径＝斜辺。内接円の半径は面積から。',
      pitfall: '外接円の半径を斜辺の $5$ としない。斜辺は直径。',
    },

    // ── 整数の性質 ──
    {
      id: 'mx-intA-01', unit: 'intA', level: 'basic', pattern: 'divisor',
      text: '360の正の約数について答えなさい。',
      parts: [
        { q: '正の約数の個数', answer: '[ア]\\ \\text{個}' },
        { q: '正の約数の総和', answer: '[イ]' },
      ],
      boxes: { ア: 24, イ: 1170 },
      solution: [
        { text: '個数。', math: '(3+1)(2+1)(1+1)=24' },
        { text: '総和。', math: '(1+2+4+8)(1+3+9)(1+5)=15\\times13\\times6=1170' },
      ],
      point: '約数は、素因数の指数をそれぞれ0から選ぶ組合せで表せる。',
      pitfall: '個数を指数の積 $3\\times2\\times1$ としない。指数が0の場合も選べるので、それぞれ＋1。',
    },
    {
      id: 'mx-intA-02', unit: 'intA', level: 'basic', pattern: 'gcd',
      text: '1071と1029について答えなさい。',
      parts: [
        { q: 'ユークリッドの互除法で、最大公約数を求めなさい。', answer: '[ア]' },
        { q: '最小公倍数を求めなさい。', answer: '[イ]' },
      ],
      boxes: { ア: 21, イ: 52479 },
      solution: [
        { text: '互除法。', math: '1071=1029\\times1+42,\\quad1029=42\\times24+21,\\quad42=21\\times2' },
        { text: 'わり切れた直前の余り $21$ が最大公約数。' },
        { text: '最小公倍数。', math: '\\dfrac{1071\\times1029}{21}=1071\\times49=52479' },
      ],
      point: '互除法は、余りが0になるまで「わる数を余りでわる」をくり返す。最後にわった数が最大公約数。',
      pitfall: '最後の余り $0$ を最大公約数としない。最大公約数は、0になる直前の余り（最後のわる数）。',
    },
    {
      id: 'mx-intA-03', unit: 'intA', level: 'basic', pattern: 'base',
      text: '次の問いに答えなさい。',
      parts: [
        { q: '2進法で表された $110101_{(2)}$ を10進法で表しなさい。', answer: '[ア]' },
        { q: '10進法の $25$ を3進法で表しなさい。', answer: '[イ]_{(3)}' },
      ],
      boxes: { ア: 53, イ: 221 },
      solution: [
        { text: '10進法に直す。', math: '32+16+4+1=53' },
        { text: '$25=2\\times9+2\\times3+1$ なので', math: '25=221_{(3)}' },
      ],
      point: '$n$ 進法の位は、右から $n^0,\\ n^1,\\ n^2,\\ldots$。',
      pitfall: '3進法で、余りを上から順に並べない。最初に出た余りが一の位。',
    },
    {
      id: 'mx-intA-04', unit: 'intA', level: 'basic', pattern: 'mod',
      text: '$7^{100}$ を5でわった余りを求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 1 },
      solution: [
        { text: '合同式で考える。', math: '7^{100}\\equiv2^{100}=(2^4)^{25}\\pmod5' },
        { text: '$2^4\\equiv1$ なので', math: '(2^4)^{25}\\equiv1^{25}=1' },
      ],
      point: '累乗の余りは、余りが1になる指数を見つけて、その倍数でくくる。',
      pitfall: '$7^{100}$ を計算しようとしない。余りだけを追えばよい。',
    },
    {
      id: 'mx-intA-05', unit: 'intA', level: 'standard', pattern: 'diophantine',
      text: '方程式 $7x+5y=1$ の整数解をすべて求めなさい。ただし、$k$ を整数とする。',
      parts: [{ answer: 'x=5k+[ア],\\quad y=-7k-[イ]' }],
      boxes: { ア: 3, イ: 4 },
      solution: [
        { text: '$x=3,\\ y=-4$ は解の1つ。', math: '7\\times3+5\\times(-4)=1' },
        { text: '引き算する。', math: '7(x-3)+5(y+4)=0,\\quad7(x-3)=-5(y+4)' },
        { text: '7と5は互いに素なので、$x-3=5k$。このとき $y+4=-7k$。', math: 'x=5k+3,\\quad y=-7k-4' },
      ],
      point: '1次不定方程式は「特殊解を1つ見つける → 引き算 → 互いに素を使う」の3段。',
      pitfall: '$x-3$ が5の倍数になる理由（7と5が互いに素）を落とさない。',
    },
    {
      id: 'mx-intA-06', unit: 'intA', level: 'standard', pattern: 'diophantine',
      text: '$11x+7y=100$ を満たす自然数の組 $(x,\\ y)$ を求めなさい。',
      parts: [{ answer: '(x,\\ y)=([ア],\\ [イ])' }],
      boxes: { ア: 4, イ: 8 },
      solution: [
        { text: '$7y=100-11x$ が7の倍数になる $x$ を $1\\leqq x\\leqq9$ で探すと、$x=4$ のとき $100-44=56$。' },
        { text: '$y=56\\div7=8$。ほかの $x$ ではわり切れない。', math: '(x,\\ y)=(4,\\ 8)' },
      ],
      point: '自然数解は、範囲がせまいので、係数の大きい方の文字を動かして調べるのが速い。',
      pitfall: '$y=0$ や負の数の解を答えにふくめない。自然数は1以上。',
    },
    {
      id: 'mx-intA-07', unit: 'intA', level: 'standard', pattern: 'mod',
      text: '$n$ を整数とする。$n^3-n$ がいつでもわり切れる自然数のうち、最大のものを求めなさい。',
      parts: [{ answer: '[ア]' }],
      boxes: { ア: 6 },
      solution: [
        { text: '$n^3-n=(n-1)n(n+1)$ は連続する3整数の積なので、2の倍数かつ3の倍数、つまり6の倍数。' },
        { text: '$n=2$ のとき $n^3-n=6$ なので、6より大きい数でいつもわり切れることはない。最大は6。' },
      ],
      point: '「いつでもわり切れる最大の数」は、①その数でわり切れることの証明と、②それ以上は無理（具体例）の2つで決まる。',
      pitfall: '$n=3$ のときの $24$ を答えにしない。$n=2$ では $6$ にしかならない。',
    },
    {
      id: 'mx-intA-08', unit: 'intA', level: 'standard', pattern: 'divisor',
      text: '次の条件を満たす最小の自然数を求めなさい。',
      parts: [
        { q: '正の約数がちょうど6個', answer: '[ア]' },
        { q: '正の約数がちょうど10個', answer: '[イ]' },
      ],
      boxes: { ア: 12, イ: 48 },
      solution: [
        { text: '6個：$p^5$ か $p^2q$。最小はそれぞれ $2^5=32$、$2^2\\times3=12$。よって12。' },
        { text: '10個：$p^9$ か $p^4q$。最小はそれぞれ $2^9=512$、$2^4\\times3=48$。よって48。' },
      ],
      point: '約数の個数の分解（積の分け方）ごとに、最小の数を比べる。',
      pitfall: '$2\\times3^2=18$ のように、大きい指数を大きい素数に使わない。$2^2\\times3=12$ の方が小さい。',
    },

    // ── 入試をもとにした問題（出どころは docs/audits/math-exam-basis.json） ──
    {
      id: 'mx-count-09', unit: 'count', level: 'standard', pattern: 'perm',
      text: 'A、B、Cの文字が1つずつ書かれた3枚のカードが入った袋から、1枚を取り出して文字を記録し、袋にもどす。これをくり返す。',
      parts: [
        { q: '$5$ 回くり返すとき、AとBだけがどちらも1回以上出る取り出し方は何通りあるか。', answer: '[ア]\\ \\text{通り}' },
        { q: '$4$ 回くり返すとき、A、B、Cがどれも1回以上出る取り出し方は何通りあるか。', answer: '[イ]\\ \\text{通り}' },
      ],
      boxes: { ア: 30, イ: 36 },
      solution: [
        { text: '5回ともAかBになるのは $2^5$ 通り。Aだけ、Bだけの2通りをのぞく。', math: '2^5-2=30' },
        { text: '4回でA、B、Cがすべて出るのは、1つの文字が2回、残りが1回ずつのとき。' },
        { text: '2回出る文字の選び方は3通り、その並べ方は $\\dfrac{4!}{2!}$ 通り。', math: '3\\times\\dfrac{4!}{2!}=36' },
      ],
      point: 'もとにもどしてくり返すときは、毎回の選び方が同じ数だけある重複順列になる。',
      pitfall: 'AとBが「どちらも」出るので、同じ文字だけの場合をのぞく。',
    },
    {
      id: 'mx-count-10', unit: 'count', level: 'standard', pattern: 'comb',
      text: '$1$ から $7$ までの自然数が1つずつ書かれた $7$ 枚のカードがある。花子さんが同時に $3$ 枚を取り出し、記録してもとにもどす。次に太郎さんが同時に $3$ 枚を取り出す。',
      parts: [
        { q: '花子さんの取り出し方は何通りあるか。', answer: '[ア]\\ \\text{通り}' },
        { q: '花子さんの取り出した3枚が決まっているとき、太郎さんの3枚のうち、ちょうど1枚だけが花子さんと同じ数になる取り出し方は何通りあるか。', answer: '[イ]\\ \\text{通り}' },
      ],
      boxes: { ア: 35, イ: 18 },
      solution: [
        { text: '7枚から3枚を選ぶ組合せ。', math: '{}_7\\mathrm{C}_3=\\dfrac{7\\cdot6\\cdot5}{3\\cdot2\\cdot1}=35' },
        { text: '花子さんと同じ数3枚から1枚、ちがう数4枚から2枚を選ぶ。', math: '{}_3\\mathrm{C}_1\\times{}_4\\mathrm{C}_2=3\\times6=18' },
      ],
      point: '「ちょうど1枚が同じ」は、同じ数の組とちがう数の組に分けて、それぞれから選ぶ。',
      pitfall: 'ちがう数2枚の選び方をかけ忘れない。',
    },
    {
      id: 'mx-count-11', unit: 'count', level: 'standard', pattern: 'prob',
      text: 'A、B、Cの3人が、他のすべての人と1回ずつ対戦する。引き分けはなく、AがB、Cに勝つ確率はどちらも $\\dfrac{3}{4}$、BがCに勝つ確率は $\\dfrac{1}{2}$ である。勝ち数がもっとも多い人が1人ならその人を優勝者とし、3人とも1勝1敗なら、くじで3人から1人を同じ確率で選んで優勝者とする。',
      parts: [
        { q: 'Aが2勝する確率を求めなさい。', answer: '\\dfrac{[ア]}{16}' },
        { q: '3人とも1勝1敗となり、Aがくじで優勝者に選ばれる確率を求めなさい。', answer: '\\dfrac{1}{[イ]}' },
        { q: 'Aが優勝する確率を求めなさい。', answer: '\\dfrac{5}{[ウ]}' },
      ],
      boxes: { ア: 9, イ: 16, ウ: 8 },
      solution: [
        { text: 'Aが2勝する確率は', math: '\\dfrac{3}{4}\\times\\dfrac{3}{4}=\\dfrac{9}{16}' },
        { text: '3人とも1勝1敗になるのは「AがBに勝ち、BがCに勝ち、CがAに勝つ」場合と、その逆回りの場合。', math: '\\dfrac{3}{4}\\times\\dfrac{1}{4}\\times\\dfrac{1}{2}\\times2=\\dfrac{3}{16}' },
        { text: 'くじで選ばれる確率をかけると $\\dfrac{1}{16}$。2つの場合は同時に起こらないのでたす。', math: '\\dfrac{9}{16}+\\dfrac{1}{16}=\\dfrac{5}{8}' },
      ],
      point: '優勝のしかたを、同時に起こらない場合に分けて、それぞれの確率をたす。',
      pitfall: '1勝1敗になる場合は、AがBに勝つときとCに勝つときの2通りある。',
    },
    {
      id: 'mx-count-12', unit: 'count', level: 'standard', pattern: 'repeat',
      text: 'Aは硬貨を $2$ 枚、Bは硬貨を $3$ 枚、それぞれ同時に投げ、表が出た枚数の多い方を勝ちとする。枚数が同じときは引き分けとする。',
      parts: [
        { q: 'Bの硬貨の表がちょうど $2$ 枚になる確率を求めなさい。', answer: '\\dfrac{[ア]}{8}' },
        { q: 'Aが勝つ確率を求めなさい。', answer: '\\dfrac{[イ]}{16}' },
      ],
      boxes: { ア: 3, イ: 3 },
      solution: [
        { text: '3枚のうち、どの2枚が表になるかを選ぶ。', math: '{}_3\\mathrm{C}_2\\left(\\dfrac{1}{2}\\right)^3=\\dfrac{3}{8}' },
        { text: 'Aが勝つのは、（A1枚、B0枚）、（A2枚、B0枚か1枚）のとき。', math: '\\dfrac{2}{4}\\times\\dfrac{1}{8}+\\dfrac{1}{4}\\times\\dfrac{1+3}{8}=\\dfrac{2+4}{32}=\\dfrac{3}{16}' },
      ],
      point: '表の枚数ごとの確率を先に求めておき、条件に合う組をたす。',
      pitfall: 'Aの表が1枚になるのは2通りあるので、確率は $\\dfrac{2}{4}$。',
    },
    {
      id: 'mx-count-13', unit: 'count', level: 'standard', pattern: 'cond',
      text: '箱Aには赤玉 $3$ 個と白玉 $2$ 個、箱Bには赤玉 $1$ 個と白玉 $3$ 個が入っている。2つの箱から1つを無作為に選んで玉を1個取り出し、続いて、もう一方の箱から玉を1個取り出す。',
      parts: [
        { q: '1個目が赤玉である確率を求めなさい。', answer: '\\dfrac{[ア]}{40}' },
        { q: '1個目が赤玉であったとき、2個目も赤玉である条件付き確率を求めなさい。', answer: '\\dfrac{[イ]}{17}' },
      ],
      boxes: { ア: 17, イ: 6 },
      solution: [
        { text: '1個目の箱がAのときとBのときに分ける。', math: '\\dfrac{1}{2}\\times\\dfrac{3}{5}+\\dfrac{1}{2}\\times\\dfrac{1}{4}=\\dfrac{17}{40}' },
        { text: '2個とも赤玉の確率は、どちらの箱から始めても同じ積になる。', math: '\\dfrac{1}{2}\\times\\dfrac{3}{5}\\times\\dfrac{1}{4}\\times2=\\dfrac{3}{20}' },
        { text: '条件付き確率は', math: '\\dfrac{3}{20}\\div\\dfrac{17}{40}=\\dfrac{6}{17}' },
      ],
      point: '$P_A(B)=\\dfrac{P(A\\cap B)}{P(A)}$。分母は「1個目が赤玉」の確率。',
      pitfall: '分母を $1$ のままにした $\\dfrac{3}{20}$ を答えない。',
    },
    {
      id: 'mx-geomA-09', unit: 'geomA', level: 'standard', pattern: 'bisector',
      text: '図の $\\triangle$ABC は、AB＝AC$=13$、BC$=10$ の二等辺三角形で、点Iは内心、直線AIと辺BCの交点をDとする。',
      figure: {
        label: 'AB=AC=13、BC=10の二等辺三角形ABCと内心I、直線AIと辺BCの交点D',
        size: [230, 270],
        view: [-6.2, 6.2, -1.6, 13.2],
        points: { A: [0, 12], B: [-5, 0], C: [5, 0], D: [0, 0], I: ISO_I },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's', I: 'e' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D'], ['B', 'I']],
        texts: [{ at: [-3.4, 6.4], text: '13' }, { at: [3.4, 6.4], text: '13' }],
      },
      parts: [
        { q: 'ADの長さを求めなさい。', answer: '\\text{AD}=[ア]' },
        { q: 'AI：ID を最も簡単な整数の比で求めなさい。', answer: '[イ]:[ウ]' },
        { q: 'AIの長さを求めなさい。', answer: '\\text{AI}=\\dfrac{[エ]}{3}' },
      ],
      boxes: { ア: 12, イ: 13, ウ: 5, エ: 26 },
      solution: [
        { text: '二等辺三角形の頂角の二等分線は底辺を垂直に2等分するので BD$=5$。', math: '\\text{AD}=\\sqrt{13^2-5^2}=12' },
        { text: 'BIは $\\angle$B の二等分線なので、$\\triangle$ABD で', math: '\\text{AI}:\\text{ID}=\\text{BA}:\\text{BD}=13:5' },
        { text: 'ADを $13:5$ に分ける。', math: '\\text{AI}=12\\times\\dfrac{13}{18}=\\dfrac{26}{3}' },
      ],
      point: '内心は角の二等分線の交点。$\\triangle$ABD の中の二等分線BIに、線分の比の性質を使う。',
      pitfall: '重心と取りちがえて AI：ID$=2:1$ としない。',
    },
    {
      id: 'mx-geomA-10', unit: 'geomA', level: 'standard', pattern: 'center',
      text: '図のように、点Oを中心とする半径 $6$ の円の周上に、$\\angle$AOB$=90^\\circ$ となる2点A、Bをとる。線分ABの垂直二等分線と円の交点のうち、直線ABについてOと同じ側にある点をCとする。線分ABの中点をD、$\\triangle$ABC の重心をGとする。',
      figure: {
        label: '中心O、半径6の円に内接する二等辺三角形ABC。角AOBが90度、ABの中点D、重心G',
        size: [240, 240],
        view: [-7.4, 7.4, -7.4, 7.4],
        points: { O: [0, 0], A: polar(0, 0, 6, 225), B: polar(0, 0, 6, 315), C: CEN90_C, D: CEN90_D, G: CEN90_G },
        labels: { O: 'e', A: 'sw', B: 'se', C: 'n', D: 's', G: 'w' },
        circles: [{ c: [0, 0], r: 6 }],
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['O', 'A'], ['O', 'B'], ['C', 'D']],
      },
      parts: [
        { q: 'ODの長さを求めなさい。', answer: '\\text{OD}=[ア]\\sqrt{2}' },
        { q: 'CGの長さを求めなさい。', answer: '\\text{CG}=[イ]+[ウ]\\sqrt{2}' },
      ],
      boxes: { ア: 3, イ: 4, ウ: 2 },
      solution: [
        { text: '$\\triangle$OAD は $45^\\circ$ の直角三角形。', math: '\\text{OD}=6\\times\\dfrac{1}{\\sqrt{2}}=3\\sqrt{2}' },
        { text: 'CDは中線で、CD$=6+3\\sqrt{2}$。重心は中線を $2:1$ に分ける。', math: '\\text{CG}=\\dfrac{2}{3}(6+3\\sqrt{2})=4+2\\sqrt{2}' },
      ],
      point: '重心は中線を頂点から $2:1$ に分ける点。外心は円の中心。2つは別の点である。',
      pitfall: 'CGを半径の $6$ と考えない。中心Oは重心ではない。',
    },
    {
      id: 'mx-geomA-11', unit: 'geomA', level: 'standard', pattern: 'ceva',
      text: '図の $\\triangle$ABC で、辺BCを $3:1$ に内分する点をD、辺ACを $2:1$ に内分する点をEとし、ADとBEの交点をHとする。',
      figure: {
        label: '三角形ABCで、BD:DC=3:1の点D、AE:EC=2:1の点E。ADとBEの交点がH',
        size: [280, 230],
        view: [-1, 9.2, -1, 7],
        points: { A: MEN2.A, B: MEN2.B, C: MEN2.C, D: MEN2_D, E: MEN2_E, H: MEN2_H },
        labels: { A: 'n', B: 'sw', C: 'se', D: 's', E: 'ne', H: 'nw' },
        polygons: [{ pts: ['A', 'B', 'C'] }],
        segments: [['A', 'D'], ['B', 'E'], ['H', 'C', { dash: true }]],
      },
      parts: [
        { q: 'AH：HD を最も簡単な整数の比で求めなさい。', answer: '[ア]:[イ]' },
        { q: '$\\triangle$HBC の面積は、$\\triangle$ABC の面積の何倍か。', answer: '\\dfrac{[ウ]}{11}\\ \\text{倍}' },
      ],
      boxes: { ア: 8, イ: 3, ウ: 3 },
      solution: [
        { text: '$\\triangle$ADC と直線BEに、メネラウスの定理を使う。', math: '\\dfrac{\\text{AH}}{\\text{HD}}\\times\\dfrac{\\text{DB}}{\\text{BC}}\\times\\dfrac{\\text{CE}}{\\text{EA}}=1' },
        { text: 'DB：BC$=3:4$、CE：EA$=1:2$ を入れる。', math: '\\dfrac{\\text{AH}}{\\text{HD}}=\\dfrac{4}{3}\\times2=\\dfrac{8}{3}' },
        { text: '底辺BCが共通なので、面積の比は高さの比、つまり HD：AD。', math: '\\dfrac{3}{8+3}=\\dfrac{3}{11}' },
      ],
      point: 'メネラウスの定理は、三角形を1本の直線が切る形。三角形のどの辺にも、直線との交点が1つずつある。',
      pitfall: 'DB：BC の $\\text{BC}$ は辺全体で $3+1=4$。DCの $1$ と取りちがえない。',
    },
    {
      id: 'mx-geomA-12', unit: 'geomA', level: 'standard', pattern: 'power',
      text: '図のように、円の外の点Aから円に2本の直線をひき、1本は円と点P、Qで、もう1本は円と点T、Sで交わっている。AP$=3$、PQ$=5$、AT：TS$=1:2$ である。',
      figure: {
        label: '円の外の点Aから2本の直線をひき、円とP、QとT、Sで交わっている図',
        size: [280, 250],
        view: [-0.9, 9.4, -2.4, 7],
        points: { A: [0, 0], P: SEC_P, Q: SEC_Q, T: SEC_T, S: SEC_S },
        labels: { A: 'w', P: 'sw', Q: 'se', T: 'nw', S: 'ne' },
        circles: [{ c: SEC_O, r: Math.hypot(SEC_O[0] - 3, SEC_O[1]) }],
        segments: [['A', 'Q'], ['A', 'S']],
        texts: [{ at: [1.5, -0.6], text: '3' }, { at: [5.5, 0.6], text: '5' }],
      },
      parts: [
        { q: 'ATの長さを求めなさい。', answer: '\\text{AT}=[ア]\\sqrt{2}' },
        { q: '点Aからこの円にひいた接線の、接点までの長さを求めなさい。', answer: '[イ]\\sqrt{6}' },
      ],
      boxes: { ア: 2, イ: 2 },
      solution: [
        { text: '方べきの定理から', math: '\\text{AP}\\cdot\\text{AQ}=3\\times8=24' },
        { text: 'AT$=t$ とすると AS$=3t$。', math: 't\\times3t=24,\\quad t^2=8,\\quad t=2\\sqrt{2}' },
        { text: '接線の長さを $\\ell$ とすると', math: '\\ell^2=24,\\quad\\ell=2\\sqrt{6}' },
      ],
      point: '点Aを通るどの直線でも、円との2つの交点までの距離の積は同じ。接線なら長さの2乗になる。',
      pitfall: 'AP$\\times$PQ としない。どちらも点Aからの距離を使う。',
    },
    {
      id: 'mx-geomA-13', unit: 'geomA', level: 'standard', pattern: 'circles',
      text: '図のように、半径 $9$ の円Oと半径 $4$ の円O′が外接し、直線 $\\ell$ にそれぞれ点A、Bで接している。さらに、円O、円O′、直線 $\\ell$ のすべてに接する小さい円O″がある。',
      figure: {
        label: '直線に接する半径9の円Oと半径4の円O′が外接し、そのすき間に3つに接する小さい円がある図',
        size: [320, 250],
        view: [-10, 17.4, -2, 19],
        points: { O: [0, 9], 'O′': [12, 4], A: [0, 0], B: [12, 0] },
        labels: { O: 'n', 'O′': 'n', A: 's', B: 's' },
        circles: [{ c: [0, 9], r: 9 }, { c: [12, 4], r: 4 }, { c: [7.2, 1.44], r: 1.44 }],
        segments: [[[-9.6, 0], [17, 0]], ['O', 'O′'], ['O', 'A', { dash: true }], ['O′', 'B', { dash: true }]],
      },
      parts: [
        { q: '線分ABの長さを求めなさい。', answer: '\\text{AB}=[ア]' },
        { q: '円O″の半径を求めなさい。', answer: '\\dfrac{[イ]}{25}' },
      ],
      boxes: { ア: 12, イ: 36 },
      solution: [
        { text: 'OO′$=9+4=13$、高さの差は $9-4=5$。', math: '\\text{AB}=\\sqrt{13^2-5^2}=12' },
        { text: '半径 $r$ の円の接点をCとすると、同じようにして', math: '\\text{AC}=\\sqrt{(9+r)^2-(9-r)^2}=6\\sqrt{r},\\quad\\text{CB}=4\\sqrt{r}' },
        { text: 'AC＋CB＝AB から', math: '10\\sqrt{r}=12,\\quad r=\\dfrac{36}{25}' },
      ],
      point: '外接する2円と共通な接線では、中心を結ぶ線分を斜辺とする直角三角形をつくる。',
      pitfall: '直角三角形の高さは半径の差、斜辺は半径の和。',
    },
    {
      id: 'mx-intA-09', unit: 'intA', level: 'standard', pattern: 'divisor',
      text: '自然数 $a,\\ b$（$a>b$）を使って $N=2^a\\cdot5^b$ と表される自然数 $N$ がある。$N$ の正の約数の個数が $18$ であるとき、$N$ の値をすべて求めなさい。',
      parts: [
        { answer: 'N=[ア],\\ [イ]\\quad\\text{（小さい順）}' },
      ],
      boxes: { ア: 800, イ: 1280 },
      solution: [
        { text: '約数の個数は $(a+1)(b+1)$ 個。', math: '(a+1)(b+1)=18' },
        { text: '$a+1>b+1\\geqq2$ なので、$18=9\\times2=6\\times3$ の2通り。', math: '(a,\\ b)=(8,\\ 1),\\ (5,\\ 2)' },
        { text: 'それぞれの値を求める。', math: '2^8\\cdot5=1280,\\quad2^5\\cdot5^2=800' },
      ],
      point: '$p^a q^b$ の正の約数の個数は $(a+1)(b+1)$。指数に $1$ をたしてからかける。',
      pitfall: '$b$ は自然数なので $b\\geqq1$。$18\\times1$ の組は使えない。',
    },
    {
      id: 'mx-intA-10', unit: 'intA', level: 'basic', pattern: 'gcd',
      text: '$667$ と $391$ について答えなさい。',
      parts: [
        { q: 'ユークリッドの互除法を用いて、最大公約数を求めなさい。', answer: '[ア]' },
        { q: '分数 $\\dfrac{391}{667}$ を既約分数で表しなさい。', answer: '\\dfrac{[イ]}{[ウ]}' },
      ],
      boxes: { ア: 23, イ: 17, ウ: 29 },
      solution: [
        { text: '大きい数を小さい数でわり、余りでわることをくり返す。', math: '667=391\\times1+276,\\quad391=276\\times1+115' },
        { text: '続ける。', math: '276=115\\times2+46,\\quad115=46\\times2+23,\\quad46=23\\times2' },
        { text: '最大公約数 $23$ で分母と分子をわる。', math: '\\dfrac{391\\div23}{667\\div23}=\\dfrac{17}{29}' },
      ],
      point: '余りが $0$ になったときの、わる数が最大公約数。素因数がすぐに見つからない数でも求められる。',
      pitfall: '最後の商ではなく、最後にわった数を答える。',
    },
    {
      id: 'mx-intA-11', unit: 'intA', level: 'standard', pattern: 'mod',
      text: '$9$ でわると $5$ 余り、$16$ でわると $6$ 余る自然数について答えなさい。',
      parts: [
        { q: 'このような自然数のうち、最小のものを求めなさい。', answer: '[ア]' },
        { q: 'このような自然数のうち、$1000$ 以下のものは何個あるか。', answer: '[イ]\\ \\text{個}' },
      ],
      boxes: { ア: 86, イ: 7 },
      solution: [
        { text: '$n=9x+5=16y+6$ とおく。', math: '9x=16y+1' },
        { text: '$y=0,\\ 1,\\ 2,\\ \\ldots$ と入れて、$16y+1$ が9の倍数になる最小のものをさがす。', math: 'y=5\\ \\text{のとき}\\ 16\\times5+1=81,\\quad n=86' },
        { text: '$9$ と $16$ は互いに素なので、次に条件を満たす数は $144$ ごとに現れる。', math: '86+144k\\leqq1000,\\quad k=0,\\ 1,\\ \\ldots,\\ 6' },
      ],
      point: '2つの余りの条件を満たす数は、1つ見つかれば、あとは最小公倍数ごとに並ぶ。',
      pitfall: '個数を数えるとき、$k=0$ の分を忘れない。',
    },
    {
      id: 'mx-intA-12', unit: 'intA', level: 'standard', pattern: 'diophantine',
      text: '1周 $420$ m のコースAを $x$ 周、1周 $300$ m のコースBを $y$ 周走って、ちょうど $12060$ m 走る。どちらのコースも $5$ 周以上走るものとする。',
      parts: [
        { q: '$x,\\ y$ の関係を、係数が最も小さい整数の式で表しなさい。', answer: '[ア]x+[イ]y=201' },
        { q: '走り方（$x,\\ y$ の組）は何通りあるか。', answer: '[ウ]\\ \\text{通り}' },
        { q: '周回数の合計 $x+y$ が最も少ないとき、$x,\\ y$ の値を求めなさい。', answer: 'x=[エ],\\quad y=[オ]' },
      ],
      boxes: { ア: 7, イ: 5, ウ: 4, エ: 23, オ: 8 },
      solution: [
        { text: '$420x+300y=12060$ の両辺を $60$ でわる。', math: '7x+5y=201' },
        { text: '$x=3,\\ y=36$ が1つの解。$7$ と $5$ は互いに素なので', math: 'x=5k+3,\\quad y=-7k+36' },
        { text: '$x\\geqq5,\\ y\\geqq5$ となるのは $k=1,\\ 2,\\ 3,\\ 4$。', math: '(8,29),\\ (13,22),\\ (18,15),\\ (23,8)' },
        { text: '1周が長いコースAを多く走る方が、周回数の合計は少ない。' },
      ],
      point: '1次不定方程式は、解を1つ見つけ、係数を入れかえて増減させる。',
      pitfall: '$x$ が $5$ ふえると、$y$ は $7$ へる。係数の組み合わせを逆にしない。',
    },
    {
      id: 'mx-intA-13', unit: 'intA', level: 'standard', pattern: 'base',
      text: '$n$ 進数を3桁で表示するタイマーを $\\mathrm{T}n$ とする。タイマーは $000$ から始まり、1秒ごとに1ずつふえる。3桁で表せる最大の数が表示された1秒後に $000$ にもどり、これをくり返す。',
      parts: [
        { q: 'T5は、スタートしてから $86$ 秒後（10進数）に何と表示されるか。', answer: '[ア]_{(5)}' },
        { q: 'T4が初めて $000$ にもどるのは、スタートしてから10進数で何秒後か。', answer: '[イ]\\ \\text{秒後}' },
        { q: 'T4とT5を同時にスタートさせたとき、初めて両方が同時に $000$ にもどるのは、10進数で何秒後か。', answer: '[ウ]\\ \\text{秒後}' },
      ],
      boxes: { ア: 321, イ: 64, ウ: 8000 },
      solution: [
        { text: '$86$ を $5$ で次々にわり、余りを下から読む。', math: '86=3\\cdot5^2+2\\cdot5+1' },
        { text: 'T4は $4^3$ 秒ごと、T5は $5^3$ 秒ごとに $000$ にもどる。', math: '4^3=64,\\quad5^3=125' },
        { text: '$64$ と $125$ は互いに素なので、最小公倍数は積になる。', math: '64\\times125=8000' },
      ],
      point: '$n$ 進数の3桁で表せる数は $0$ から $n^3-1$ まで。くり返しの長さは $n^3$。',
      pitfall: '最大の数 $333_{(4)}=63$ が表示された「1秒後」に $000$ にもどるので、$64$ 秒後。',
    },
  ],
}
