// 高校の化学の要点に書き足した文と、本文で黒塗りにする出題箇所（requests/2026-12-04-high-school-common-test-100.json の blackout-coverage、requests/2026-12-04-high-school-common-test-expand.json）。
// 単元ごとに、要点の順に { mark: [本文で隠す語句], add: [書き足した文] } を並べる（書き足しのない要点は null）。書き足した文では、出題箇所を〖 〗でかこむ。
// どの問題をどの文が網羅したかは docs/audits/subject-point-coverage.json（node scripts/checks/subject-point-coverage.mjs）。
export const POINT_NOTES_CHEMISTRY = Object.freeze({
  "chm-01": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-02": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-03": [
    null,
    null,
    null,
    null,
    null,
    {
      "mark": [
        "35.5"
      ],
      "add": [
        "塩素の原子量は、³⁵Cl と ³⁷Cl の相対質量を存在比で平均した〖35.5〗である。"
      ]
    }
  ],
  "chm-04": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-05": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-06": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-07": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-08": [
    null,
    null,
    null,
    null,
    {
      "mark": [],
      "add": [
        "中和滴定では、価数 × モル濃度 × 体積 が酸と塩基で等しいことから、〖濃度のわからない溶液〗のモル濃度を求める。"
      ]
    },
    null
  ],
  "chm-09": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-10": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-11": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-12": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-13": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-14": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-15": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-16": [
    null,
    null,
    {
      "mark": [],
      "add": [
        "面心立方格子の単位格子には、8 × 1/8 ＋ 6 × 1/2 ＝ 〖4個〗の原子がふくまれる。"
      ]
    },
    null,
    null,
    null
  ],
  "chm-17": [
    null,
    null,
    null,
    {
      "mark": [],
      "add": [
        "60℃での溶解度が109g、20℃での溶解度が31.6gの物質では、水100gの飽和水溶液を60℃から20℃に冷やすと、〖約77g〗の結晶が出る。"
      ]
    },
    null,
    null
  ],
  "chm-18": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-19": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-20": [
    null,
    null,
    null,
    null,
    {
      "mark": [],
      "add": [
        "くり返し充電して使える電池の一つに、負極にカドミウムを使う〖ニッケル・カドミウム電池〗がある。"
      ]
    },
    null
  ],
  "chm-21": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-22": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-23": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-24": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-25": [
    null,
    null,
    null,
    null,
    {
      "mark": [],
      "add": [
        "ケイ酸ナトリウムに水を加えて加熱すると〖水ガラス〗になり、これに塩酸を加えるとケイ酸ができる。",
        "二酸化ケイ素からつくった〖光ファイバー〗は、通信ケーブルに使われる。"
      ]
    },
    null
  ],
  "chm-26": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-27": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-28": [
    null,
    {
      "mark": [],
      "add": [
        "炭素・水素・酸素の質量の比が 12:3:8 の化合物は、物質量の比が 2:6:1 なので〖C₂H₆O〗と表される。"
      ]
    },
    null,
    {
      "mark": [],
      "add": [
        "原油の分留では、沸点の低い順に石油ガス・ナフサ・〖灯油〗・軽油・重油が分かれる。"
      ]
    },
    null,
    null
  ],
  "chm-29": [
    null,
    null,
    null,
    null,
    null,
    null
  ],
  "chm-30": [
    null,
    {
      "mark": [],
      "add": [
        "ベンゼンスルホン酸ナトリウムを〖アルカリ融解〗してできたナトリウムフェノキシドに、酸を加えるとフェノールが得られる。"
      ]
    },
    null,
    {
      "mark": [],
      "add": [
        "ナフタレンを酸化バナジウム（Ⅴ）を触媒として酸化すると、〖無水フタル酸〗ができる。"
      ]
    },
    null,
    null
  ],
  "chm-31": [
    null,
    {
      "mark": [],
      "add": [
        "酢酸ビニルを付加重合させると〖ポリ酢酸ビニル〗ができ、けん化するとポリビニルアルコールになる。"
      ]
    },
    {
      "mark": [],
      "add": [
        "ポリビニルアルコールの −OH 2個を〖アセタール化〗すると、質量は 30 − 18 ＝ 12 ふえる。",
        "ε-カプロラクタムの〖開環重合〗でナイロン6ができる。"
      ]
    },
    null,
    {
      "mark": [],
      "add": [
        "アセチレンを付加重合させた〖ポリアセチレン〗は、ヨウ素などを加えると電気を通す。"
      ]
    },
    null
  ],
  "chm-32": [
    {
      "mark": [],
      "add": [
        "グルコース2分子からなる〖トレハロース〗は、保湿性があり化粧品に使われる。"
      ]
    },
    null,
    null,
    null,
    {
      "mark": [],
      "add": [
        "タンパク質の鎖は、水素結合で〖二次構造〗をつくり、システインどうしの〖ジスルフィド結合〗で形が保たれる。"
      ]
    },
    null
  ]
})
