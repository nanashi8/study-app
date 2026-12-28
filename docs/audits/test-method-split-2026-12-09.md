# 重い画面テストの確かめ方の見直し（2026-12-09）

依頼：requests/2026-12-09-test-method-skills.json（「テスト方法を改善しなさい」）。前の測定は docs/audits/audit-commit-speed-2026-12-08.md。

全問・全単元を1つずつ画面で開いて答えるテストは、答え合わせの画面がデータをそのまま並べるだけなのに、1問ごとの中身を
画面で確かめていた。中身は画面を使わないデータのテストで全件を確かめ、画面では、画面でしか分からないこと（375px で
横にはみ出さない・図が描かれる・押して進める）だけを、崩れやすい代表（tests/representatives.mjs）で確かめる。
代表は、同じ形の中で、文がいちばん長いもの・途中で折り返せない英数字の並びがいちばん長いもの・部品の数がいちばん
多いものと、最初のもの。いちばん崩れやすいものが崩れなければ、同じ形のほかも崩れない。その前提（折り返せない並びが
24字以下）は全問のデータで見張る。

## 移した先（確かめていたことは1つも捨てていない）

| テスト | 確かめていたこと | いまの確かめ方 |
| --- | --- | --- |
| junior-exam-screens | 入試の段の全5,465問で、正解を押すと「正解」になる | データで全問（subject-practice-all-questions：checkSubjectPractice に同じ答えを渡す） |
| junior-exam-screens | 正解の選択肢を読みがなを除いた文字で見つけて押せる | データで全問（subject-practice-all-questions：3択に正解があり、読みがなの区切りで文字が変わらない） |
| junior-exam-screens | 選択肢すべての説明・順の理由・解き方・図の読み取り方・模範解答と観点が出る | データで全問（junior-social-science：全問に説明・解き方・順の理由・模範解答と観点）＋画面は代表255問 |
| junior-exam-screens | 出典の表示がない | データで全問（subject-practice-all-questions）＋画面は代表 |
| junior-exam-screens | 375px で横にはみ出さない・図が描かれる | 画面で代表255問（形ごとに文・折り返せない並び・選択肢・説明・部品の数の最大）＋データで全問の折り返せない並び24字以下 |
| junior-social-science-screens | 全冊の単元の一覧が教科書の順にそろう | 画面で全冊（変えていない） |
| junior-social-science-screens | 全305単元の入口3つを押すとその単元が開く | 画面で代表109単元（冊ごとの最大と、全229種類の図の種類・図解をふくむ単元） |
| junior-social-science-screens | 全単元のページの要点・図・語句・段階の問題の数 | データで全件（junior-social-science）＋画面は代表109単元 |
| junior-social-science-screens | 図を使う全4,035問で図と読み取り方が出る | 画面で代表259問＋図そのものは figure-layout・figure-zoom が異なる図の全部で |
| junior-social-science-figure-layout | 要点の図の全1,683枚と問題の図で文字が重ならない・はみ出さない・読みがなが付く | 画面で全部（描かないと分からない）。問題の図は同じ図を1回だけ（4,035問→2,566問） |
| junior-social-science-figure-zoom | 図を押すと大きくして読め、閉じると戻る | 画面で全部。問題の図は同じ図を1回だけ |
| junior-social-material-sets-screen | 全1,001個の資料で、資料が1回だけ出て設問に図をくり返さない | 画面で代表（図の種類ごとの最大）。どの代表も幅を確かめる（前は50個に1つ）。設問が同じ図を使うことはデータで全件（junior-social-material-sets） |
| basic-reading-top-bar | 全50本・611文で上の帯が見える | 画面で代表（級ごとの文の数・長さ・折り返せない並び・問題の数の最大と最初）。本数と文の数はデータで確かめる |

## 時間（1本ずつ流した、ページ3枚）

| テスト | 前の日の朝 | 2026-12-08 の夜（ページを並べた） | 2026-12-09（代表だけ） |
| --- | --- | --- | --- |
| junior-exam-screens | 669秒 | 約210秒 | 18秒 |
| junior-social-science-screens | 602秒 | 約206秒 | 56秒 |
| junior-social-science-figure-zoom | 598秒 | 156秒 | 149秒 |
| junior-social-science-figure-layout | 426秒 | 125秒 | 107秒 |
| basic-reading-top-bar | 158秒 | 50秒 | 25秒 |
| junior-social-material-sets-screen | 67秒 | 24秒 | 9秒 |

図の2本は、要点の図（1,683枚、どれも別の図）を1枚ずつ描くのが時間の大半で、描かないと分からないので残した。

## 国語の縦書き（2026-12-28、requests/2026-12-28-kokugo-vertical-app.json）

| 確かめること | 確かめ方 |
| --- | --- |
| どの画面が縦書きか | App.jsx の全画面を開いて、上部メニューの場所を見る（kokugo-vertical-app） |
| 縦書きの訓読文の字・送り仮名・返り点 | 横書きと同じかを、画面を使わず全部の文で比べる（kanbun-mark-rendering） |
| 字の切れ・重なり | 描かないと分からず、ブラウザごとにちがうので、全3,462項目を Chromium と WebKit で開く（kokugo-vertical-fit-chromium 約90秒・-webkit 約115秒） |
| 操作 | 代表の画面で1回ずつ（kokugo-vertical-app） |
