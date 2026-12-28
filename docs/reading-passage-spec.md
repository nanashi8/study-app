# 長文コンテンツ仕様書

新しい長文を作るとき、構造台帳を書くとき、表示の決まりに迷ったときに使う仕様。
作業の順番、台帳の書き方、表示と解説の決まり、判断の決め方、検査をまとめる。

土台は、長文の一文解説を作り始めたときの仕様 `docs/reading-phrase-explanation-method.md`（2026-08-02）。
意味フレーズ・語順訳・文法説明の決まりはそちらにあり、この仕様書はそれを今の作り（構造台帳）に当てはめ、
作る順番・台帳の書き方・括弧・迷ったときの決め方・検査を足したもの。

細かい決まりは次の文書にある。食い違いを見つけたら、どちらかを直してそろえる（古い文面を残さない）。

- 意味フレーズ・語順訳・文法説明（最初の仕様）：`docs/reading-phrase-explanation-method.md`
- 括弧 ( ) < > の決めた型の一覧と例文：`docs/reading-structure-brackets.md`
- 学習者に見せる文面の決まり：`docs/learner-facing-quality-contract.md`

## 1. 長文1本に揃えるもの

| もの | 置き場所 | 止める検査 |
| --- | --- | --- |
| 本文（英文）と自然訳 | `src/data/passages.js` ほか長文の種類ごとの `reading-*-passages.js`・`reading-extended-body-*.js` | 語数の帯 `READING_WORD_COUNT_TARGETS`（`scripts/check-data.mjs`） |
| 語順訳のブロック | `reading-*-translation-scenarios.js` | `tests/reading-translation-scenarios.test.mjs`、`src/lib/phrase-explanation-audit.js` |
| 5文型の正解表 | `reading-*-grammar-expectations.js` | 構造台帳の主節と照らす（`tests/reading-sentence-structures.test.mjs`） |
| 構造台帳（1文ずつ手で書く） | `src/data/reading-structures/<passageId>.js`、`index.js` に登録 | `tests/reading-sentence-structures.test.mjs` |
| 段落解説 | `src/data/reading-paragraph-guides.js` | 段落の数と4項目 |
| 読み方（5段階の手順） | `PASSAGE_READING_APPROACHES` | `extendedReadingAudit` |
| 設問・選択肢の訳と解説 | `reading-*-questions.js`・`reading-question-translations*.js`・`reading-choice-notes.js` | `tests/reading-question-translations.test.mjs` |
| タップした語の語義 | `src/data/passage-sense-glosses.js` | `tests/passage-sense-glosses.test.mjs` |
| 読解の要点の主張・結末 | `src/data/reading-gists.js` | `tests/reading-key-points.test.mjs`（英語の長文すべてに主張・結末とキーポイント1つ以上） |

## 2. 作る順番

1. **本文と自然訳を書く。** 級別の長文は `READING_WORD_COUNT_TARGETS`（`src/data/reading-study.js`）の帯に収める
   （5級 70〜110語、4級 160〜180語、3級 260〜300語、準2級 300〜330語、準2級プラス 330〜350語、2級 360〜400語、
   準1級 510〜550語、1級 800〜850語）。
   語彙強化ロングリーディングは目標語数（1000・2000・3000・4000語）の ±1.5%、節の数は 5・6・8・10、
   各節は段落2つ以上で節の冒頭を段落の始まりにする（`src/lib/extendedReadingAudit.js`）。
   重点語は本文に出さない（`重点語に追加前から本文出現済み` で落ちる）。
2. **語順訳のブロックを作る。** `analyzeReadingSentence` の区切りに、日本語の意味単位を1対1で合わせる。
   解析器が読み違える文は、解析器を直さず英文を言い換える（既存の長文の指紋を壊さないため）。
   解析器の読み違えの型は、記憶メモ「reading-field-balanced」「reading-word-order-defects」にある。
3. **5文型の正解表を書く。** 表は解析器の推定を上書きするので、教育的に正しい文型を書く。
   場所の副詞はM、help・ask＋O＋to は SVOC、teach＋人＋that は SVOO。受け身で目的語がなければ SV。
4. **構造台帳を1文ずつ手で書く**（3章）。書いたら、構造図・つなぐ語の解説・一文に戻す例を全部読む。
5. **段落解説・読み方・設問**を本文と照らして書く。
6. **語義・読解の要点**（主張・結末を `reading-gists.js` に、読み違えやすい文のキーポイントを `reading-keypoints.js` に）を足す。
7. **検査**（8章）を通し、固定値をそろえて push し、デプロイが成功するまで確かめる。

## 2.5 最初の仕様の決まりが、今の画面のどこで満たされているか

構造台帳のある文は、画面の構造・節と句の解説・語順訳を台帳から作る。最初の仕様の説明の決まりは、次の場所で満たす。
新しい決まりを足したら、この表も直す。

| 最初の仕様の決まり | 今の作り |
| --- | --- |
| 意味と発音のまとまりで区切る・8語まで・英語順の対応日本語・括弧の受け直し | 台帳の `chunks`（3章） |
| 関係詞は先行詞・節内の役割・節のあとに戻る動詞を説明する | つなぐ語の解説（先行詞・役割・見分け方・一文に戻す例・主語の中の節は戻る動詞） |
| 目的格の関係詞の省略は、先行詞と欠けた語を示す | つなぐ語の解説（`関係省略`。前置詞が残る形は前置詞の目的語） |
| 間接疑問は疑問詞の節内の役割と、節全体をとる動詞・前置詞を示す | つなぐ語の解説と、節・句の解説の「〜の目的語Oです」 |
| 不定詞は用法・かかる先・意味上の主語を持つ | 台帳の `to:用法`、`前:意味上の主語`、節・句の解説 |
| -ing は動名詞・分詞・分詞構文・省略された副詞節を区別する | 台帳の種類（`動名詞` `現在分詞` `分詞構文` `副詞節`）と節・句の解説 |
| 過去分詞の後置修飾は、省略された関係詞＋be動詞と受け身を説明する | 節・句の解説（`過去分詞`：that is・that are が省かれた受け身） |
| 比較は前項・後項・省略された述語を示す | つなぐ語の解説（than・as の節、共通の主語と動詞の省略） |
| 並列は左右の語句と、共有する主語・助動詞・to・前置詞を示す | 並列の縦そろえ表示（4.5章）。並ぶものを縦にそろえ、共有する主語・助動詞・to・前置詞は並びの手前に残る |
| 共有された (to)・(can) を構造の表示だけに補う | **補わない**（2026-09-18 利用者が決定）。縦そろえで共有する助動詞・to が並びの手前に残るので、共有が見える。この決まりは縦そろえで置きかえた |
| ダッシュ・コロン・セミコロンを表示と説明に残す | 構造の表示には残る。記号のある文は、台帳の `marks` に、その文での記号の働き（挿入・言い換え・具体例・理由・並べる区切り・話の転換など）を**全部**書く（2026-09-29 利用者の指摘）。一文の構文解説の「記号の働き」に、記号の前後の語と並べて出る。`tests/reading-punctuation-notes.test.mjs` が長文と名作の全文で確かめる |

## 3. 構造台帳の書き方

1文につき `st(markup, { chunks, notes, unitNotes, rules, marks })` を1つ、本文の順に並べる。
`marks` は `[記号, 説明]` の並びで、本文に出る順に書く（記号は本文の文字 `—` `:` `;`。挿入をはさむ一対のダッシュは `'— —'`）。

### 役割

`[R 語句]` の R は次のどれか。

| 役割 | 意味 |
| --- | --- |
| S V O O1 O2 C M | 主語・動詞・目的語・間接目的語・直接目的語・補語・修飾語 |
| 接 | 接続詞（and・but・because など節や語句をつなぐ語） |
| 仮S 真S 仮O 真O | 形式主語・形式目的語の it と、その中身 |

### まとまりの種類

`{種類| 中身}` で書く。先行詞が要る種類は `{種類>先行詞| …}`。

| 表示 | 種類 | 使う場面 |
| --- | --- | --- |
| ( ) 節 | `関係>先行詞` `関係,>先行詞`（前の内容を受けるときは `関係,>前の内容`） | 関係詞節（コンマつきは非制限用法） |
| | `関係省略:目的格>先行詞` `関係省略:目的格(動詞)>先行詞` `関係省略:関係副詞>先行詞` | 省略された関係詞。欠けた語が不定詞の中などにあるときは（動詞）で戻す位置を示す |
| | `that節` `that省略` `同格that>名詞` `疑問詞節` `whether節` `if節` `what節` | 名詞節 |
| | `副詞節:時` ほか（理由・原因・条件・譲歩・対比・目的・結果・様態・比較・程度・範囲・場所・比例） | 副詞節。主語と be動詞を省いた形（while -ing・when possible）も副詞節。**原因**は主節の出来事・状態・気持ちを引き起こすこと（感情の形容詞のあとの that 節 glad that … もこれ）、**理由**は行動・決定の理由と判断・主張の根拠（2026-12-10、読んだ記録は `docs/audits/adverb-cause-reason.json`。書きかえたら `node scripts/adverb-cause-reason.mjs --stamp`） |
| | `強調` | It is 〜 that … |
| < > 句 | `前` | 前置詞句。**前置詞はすべてこれで囲む** |
| | `前:意味上の主語` | for A to do の for A（すぐ後ろに to のまとまりを置く） |
| | `to:名詞` `to:形容詞>名詞` `to:補語` `to:副詞(目的/結果/原因/根拠/程度/形容詞)` `疑問詞to` | to不定詞 |
| | `原形` `動名詞` `ing限定` `現在分詞>名詞` `過去分詞>名詞` `分詞構文:種類` `挿入` | 原形不定詞・動名詞・分詞など |
| | `数量` | more than・less than・fewer than＋数（`{数量| More than ten thousand}`） |
| | `反復` | year after year・from week to week（同じ名詞をくり返す決まった言い方） |
| 括らない | `同格>名詞` | 名詞の言いかえ。名詞そのものは括らず、中の句・節だけ括る |
| | `形容詞>名詞` | 名詞を後ろから説明する形容詞（full of …・least able to …） |
| | `並列` | and・or・but で並ぶ語句を `\|` で区切る（4.5章）。表示の改行だけに使い、括弧・役割は変えない |

### 書き方の決まり

- 名詞を説明する節・句は、その名詞の要素の中に置く（O が「the power that … each day」全体になる）。
- 助動詞と否定・副詞をはさむ動詞は分けて書く（`[V has] [M not yet] [V been explained]`）。
- 関係詞節の先頭の役割は、節の中で欠けている語で決める。
  - 主語が欠ける → `[S that]`。**受け身の節（that cannot be recovered、that has been built on）も主語**。
  - 目的語・補語が欠ける → `[O that]` `[C that]`。このとき節には必ず主語がある。
  - 前置詞の目的語が欠ける（depend on、live with）→ `[M that]` と書き、残った前置詞は `[M on]`。
  - 欠けた語がない（the way that …、a way that paper documents cannot）→ `[M that]`。関係副詞の働き。
- 句動詞の副詞（turn out の out）は動詞 V の中に入れる。
- 語順訳 `chunks` は本文をすき間なく順に覆う。1まとまり8語まで。英単語を日本語に入れない。
  区切り方は `docs/reading-phrase-explanation-method.md` に従う。
- `notes` はそのまとまりに固有のことだけ書く。つなぐ語の種類と見分け方は画面が自動で出すので、notes に重ねて書かない。

### 名作（英語）の台帳

名作に親しむの英語6作品も、同じ記法で1文ずつ `src/data/literature-structures/` に書く（`ls(markup, { ja, p, part, fragment, chunks, notes, unitNotes, marks })`）。
台帳が本文・和訳・朗読の区切りの正本で、並べた文をつなぐと作品の本文と一字一句同じになる。長文の台帳との違いは次のとおり。

- `ja` はその文の自然な和訳、`p` は段落の始まり。
- 語順訳 `chunks` は交互朗読の区切りにもなる。1まとまり12語まで。
- 小説の文に出る形のために、役割 `独`（間投詞・呼びかけ・Yes/No の答えなど、文の骨組みの外の語句）と、
  まとまり `引用`（直接話法の発言そのもの。主語を省いた答えは `引用:主語省略`）・`挿入文`（語り手が文の途中にかっこなどで差し込んだ文。
  主節のどの要素にも属さず、「文の要素」では「挿入」として本文の順に出る）・`成句`（決まった言い方）を使う。
- 動詞のない文（Strange!・“Bingley.”）は `fragment: true`。文型を出さず、語句の働きだけを示す。
- とても長い1文は、セミコロン・コロン・ダッシュや、会話にはさまる語り（かっこ）・and の前で分け、続きのある部分に `part: true` を付ける。
  分けた位置は画面が「長い1文を◯つに分けた◯つ目」と、分けた記号・語で説明する。

## 4. 表示の決まり（括弧）

決めた型の一覧と例文は `docs/reading-structure-brackets.md`。基本は次のとおり。

- ( ) は節、< > は句。節は入れ子にし、節の中の句も < > で括る。
- 句の中の句は入れ子にせず、切れ目ごとに閉じて並べる（`<about the future> <of a city>`）。
- 前置詞の目的語になる節・動名詞は前置詞と同じ < > に入れる（`<about (who pays …)>` `<from losing their ability>`）。
- 名詞を後ろから説明する節は、句を名詞のところで閉じてから ( ) だけで示す（`<about the old station> (that stood …)`）。
- 同格の名詞と、名詞を後ろから説明する形容詞は括らない（`Ms. Brown, one <of the librarians>,` `<than a harsh law> full <of loopholes>`）。
- 決まった言い方（year after year・from week to week・more than＋数）は全体を一つの < >。

## 4.4 表示の決まり（④文型の M の名前）

2026-12-10 利用者の依頼（requests/2026-12-10-svoc-modifier-kinds.json）。名前は `structureModifierKind`（src/lib/reading-sentence-structure.js）が決める。

- 副詞節の M は `M副詞節（種類）`。種類は 時・場所・原因・理由・目的・結果・条件・譲歩・制限・対照・様態・比較・比例。台帳の書き方 `対比` は対照、`範囲` は制限と出す。
- 名詞を後ろから説明する関係詞節は、名詞の要素を開くと `M形容詞節（格）` の線が出る（格は 主格・目的格・所有格・補語（関係詞が節の中の補語）・関係副詞・前置詞＋関係代名詞。節の中で関係詞が受け持つ役割で決める）。前の内容を受ける which（`関係,>前の内容`）は名詞を説明しないので `M関係詞節（格）`。
- 句と1語の M は `M` だけ（修飾語・修飾句・修飾節とは呼ばない）。中に to不定詞句・分詞構文などのまとまりがあれば `M to不定詞句` のように添える。
- 下線を押すと、中を持つ要素は内側の文型を開き、開いた要素の中のそれ以上開けない下線を押すと1つ外側へ戻る。

## 4.5 表示の決まり（並列）

2026-09-18 利用者が図で決めた形。「文の要素」と構造図の両方で、and・or・but で並ぶものを改行して縦にそろえる。

```
The students measured the water level
             and
             recorded the temperature every week.

The prefecture now bans that action,
but
the official rule was too late.

Farmers <from nearby villages> bring vegetables,
                                     fruit
                                     and
                                     flowers
<in small trucks>.
```

- 接続詞（and・or・but・nor・yet・so・rather than など）は単独の行に置く。接続詞の直後のコンマはその行に入れる（and,）。
- 並ぶものは1つ目の先頭の位置にそろえる。手前の語句（共有する主語・助動詞・前置詞）は1つ目の行の左に残る。
- 文どうしの並列は左端から行を分ける。
- 並びの後ろに続く語句は、その行の始まり（左端、または外側の並ぶものの先頭）に戻して次の行に置く。
  節・句の中の並びなら、その節・句の開き括弧の位置にそろえて続ける（2026-09-18 利用者が決定。例は7章の決まった型）。
- 並ぶものごとに左に細い線を引き、画面の幅で折り返した行と次の並ぶものを見分けられるようにする。接続詞の行には線を引かない。
- 手前の語句の右に 12rem 以上の幅が残らない狭い画面では、並びを次の行の左端から置く。

並ぶものの範囲（`src/lib/reading-sentence-structure.js` の `parallel`、配置は `src/lib/structure-parallel-layout.js`）:

- 要素どうし（台帳の `[接 and]` など）は台帳から自動で決める。
  - 接続詞のあとに主語がある → 文どうし。主語と動詞が入れかわる形（and so does X）も文どうし。
  - 接続詞のあとに動詞がある → 述語どうし。1つ目は主語のあとの動詞から。共有する助動詞・to（can・had to・how to、語形が合うときの be・have）は手前に残し、本動詞にそろえる。
  - それ以外 → 接続詞のあとの要素と同じ役割の要素を前へ探し、そこから並べる。コンマで続く同じ役割の要素（by A, by B, and by C）も並ぶものに入れる。対になる前半の語（neither・both・not only・not）は1つ目に入れる。
  - 最後の並ぶもののあとに、コンマで区切って続く修飾語（, while …）は、並びに入れずに後ろへ出す。
- 要素の中で並ぶ語句は、台帳に `{並列| vegetables, | fruit | and flowers}` と `|` で区切って書く。
  1つ目は名詞のかたまりの頭から、2つ目以降は接続詞から始める。対になる前半の語（both・neither・not only）は1つ目に入れる。
  すべての並ぶものが共有する the・enough などの限定詞は並列の外（手前）に置く（`[O the {並列| brakes, | seats, | and lights}]`。2026-09-18 利用者が決定）。
  後ろで共有する名詞は最後の並ぶものに入れる（`{並列| both environmental | and social benefits}`）。
- 自動で決めきれない要素どうしの並列は、要素を並べて `|` で区切る。重なる自動の並列は使わない。
  `[S It] [V travels] [M {前| with the next heavy rain}] {並列| [M {前| into a ditch}], | [M then] [M {前| into a stream}], | [接 and] [M finally] [M {前| into water …}]}`
- 動詞の中の並び（is compressed, cropped, or recorded）は、後ろの修飾語が最後の動詞だけにかかるなら動詞を要素に分けて `[接 or]` で結び、全部にかかるなら動詞の中に `{並列| …}` を書く（修飾語は並びの後ろの行に出る）。
- 関係節・分詞・不定詞が並ぶもの全体を説明するとき（equipment, skill, and time that very few people possessed）は、`{並列| …}` を閉じてから置く。1つだけを説明するときは最後の並ぶものに入れる。
- 検査は `tests/reading-parallel-layout.test.mjs`。利用者の図の3つの形を固定し、全台帳で語を落とさずに組めるかを見る。要素の中の and・or・but・nor が並列の接続詞として書いてあるかも見る（並べないのは文頭の接続詞と、or not・sooner or later だけ）。共有する限定詞が並びの中に残っていないかも見る（2つ目以降が別の名詞のかたまりで、読んで決めた4文だけが例外）。

## 5. つなぐ語の解説の決まり

画面の「節・句とつなぐ語の解説」は台帳から自動で作る（`src/lib/reading-structure-connectors.js`）。
節には必ず種類と見分け方が付く（空だと検査で止まる）。関係詞の解説は先行詞を戻した一文も見せるが、
英語として不自然になる形は出さない。決まりは `docs/reading-structure-brackets.md` の「一文に戻すとき」。

書いたあと、表示される一文を全部読む。とくに次の形は台帳の書き誤りで壊れやすい。

- 前置詞が節の終わりに残る関係詞節
- 受け身の関係詞節
- the way that・the day that のような関係副詞の働きの that
- 文頭の名詞が先行詞になる文（大文字のまま戻っていないか）

## 6. 判断に迷ったとき

1. **文法で決まるものは自分で決める。** 文法的に成り立つ解釈が1つしかない形（前置詞の目的語がなくなる括り方、主語のない関係詞節など）は迷う型ではない。
2. **文法だけで決まらないものは、その場で聞かない。** 7章「確認待ちの型」に、本文の例文2〜3文・選べる形・推奨とその理由を足す。
3. **確認はまとめて1回で行う。** 確認待ちがたまったら、例文つきで一度に利用者に聞く。
4. **決まったら、同じ作業の中で次を全部やる。**
   - `docs/reading-structure-brackets.md` の決めた型の表に、日付つきで書く。
   - 台帳の書き方が増えたら、この仕様書の3章に足す。
   - 決まった例文を `tests/reading-sentence-structures.test.mjs` の `CONFIRMED_BRACKETS` に固定する（何を決めた例文かをコメントで書く）。
   - 表示が変わる文を全部読んで、崩れがないことを確かめる。
5. **確認済みの例文の期待値は、利用者に確認せずに書き換えない。**

## 7. 確認待ちの型

まだ決まっていない型。例文と選べる形を書いておき、作業の区切りで、たまった分をまとめて確認する。

（いまはない）

### 決まった型（2026-09-18、並列の縦そろえで出た4件をまとめて確認）

| 型 | 決定 | 例 |
| --- | --- | --- |
| between A and B | A と B を縦にそろえる（ほかの並列と同じ見え方） | `<between ten` ／ `and` ／ `two>` |
| sooner or later・whether … or not の or not のような決まった言い方 | 1行のまま。並列にしない | `will sooner or later be resisted`、`whether it happens to be genuine or not` |
| 共有された助動詞・to（can listen …, make …, and borrow …） | (can) を補わない。can は並びの手前に残り、動詞がそろう | `Children can listen …,` ／ `make …,` ／ `and` ／ `borrow …` |
| 共有する the などの限定詞 | the は並びの手前に残し、名詞からそろえる（推奨の「the から」ではなく利用者が選んだ形） | `check the brakes,` ／ `seats,` ／ `and` ／ `lights` |
| 節・句の途中で並びが終わったあとの続き（全台帳で27か所） | その節・句の開き括弧の位置にそろえて続ける（2026-09-18、(b) を選択） | `<to understand (how temperature,` ／ `rain,` ／ `and` ／ `insects` ／ （開き括弧の位置から）`affected the vegetables)>` |

## 8. 検査と固定値

push の前に、クリーンな複製で次を全部通す。

1. `npm test` … 構造台帳・括弧の固定例文・前置詞の囲み忘れ・つなぐ語の説明・5文型の照合・学習者向け日本語の監査を含む。
2. `npm run audit:all-content` … 全教材監査台帳 `docs/audits/content-audit-ledger.json` を作り直す（忘れるとビルドで止まる）。
3. `npm run build` … `npm run check` と公開物の監査を含む。
4. push のあと、GitHub Pages へのデプロイが成功するまで確かめる。

固定値が動いたら、実測してそろえる。

- `tests/learner-japanese-audit.test.mjs` の5つの数（学習者向け・台帳ファイルの日本語の件数）。台帳や解析器の日本語を変えるたびに動く。
- 意味フレーズ数・複数役割数（`scripts/check-data.mjs`、`tests/phrase-explanation-audit.test.mjs`、`tests/reading-translation-scenarios.test.mjs`）。
- 語義の文数・語数（`tests/passage-sense-glosses.test.mjs`）、役割の下線数（`tests/reading-role-annotations.test.mjs`）。

別の作業と同じ台帳・解析器を触るときは、コミットの直前に fetch と rebase をする。
衝突しやすいのは `docs/audits/content-audit-ledger.json` と固定値のテストで、
監査台帳は上流を採って作り直し、固定値は実測し直す。

## 9. 長文を足すときにそろえる6段の表示

2026-12-11 利用者「長文のコンテンツを作成する時は、同様に文型や図形や下線等表示を追加するのでルール化しておきなさい」で決めた
（`requests/2026-12-11-reading-passage-display-rule.json`）。手順はスキル `reading-passage`。

- **対象**：英語の長文すべて。級別・時事・分野・語彙強化（`ALL_PASSAGES`）、基礎長文（`BASIC_READING_PASSAGES`）、名作の英語
  （`LITERATURE_SENTENCE_STRUCTURES` のある作品）。これから足す種類も同じ。
- **範囲**：6段すべて（①準備 ②語句 ③直訳 ④文型 ⑤和訳 ⑥問題）を、全文そろえてから公開する。1文でも欠けたら公開しない。

| 段 | 長文に足すもの | 置き場所 | 止める検査 |
| --- | --- | --- | --- |
| ①準備 | 語彙・読み方・読解ルール（級別は `vocab`、基礎長文は `lessons`・`phrases`、名作は作品の `focus` など）。④文型の記号の見方（記号ごとの解説・その長文の実例・段落ごとの中心文）は④の目印とキーセンテンスの判断から自動で出る | 長文のデータ、`src/lib/readingPrepRules.js`、記号の解説 `src/data/mark-guide.js`（`src/lib/markGuide.js`） | `tests/reading-passage-completeness.test.mjs`、`tests/reading-prep-alignment.test.mjs`、`tests/basic-reading-prep.test.mjs`、`tests/prep-mark-guide.test.mjs` |
| ②語句 | 押した語の語義（文脈で決める語）・熟語の当たりの判断・熟語の見出しの語のつなぎ（be 動詞の変化形・there was の was・do not も熟語の語。本文にない見出しの語は理由を書く） | `src/data/passage-sense-glosses.js`、`scripts/data/reading-phrase-tap-review.tsv`・`scripts/data/reading-phrase-head-review.tsv`・`scripts/data/reading-phrase-repeat-review.tsv`（同じ熟語が1文にもう1回出る所） → `node scripts/reading-phrase-taps.mjs` | `tests/passage-sense-glosses.test.mjs`、`tests/reading-layered-views.test.mjs`、`tests/reading-phrase-heads-linked.test.mjs`、`tests/reading-phrase-second-occurrence.test.mjs` |
| ③直訳 | 英語の語句の位置で訳した直訳（つなぐと本文と一語も違わない） | `src/data/reading-literal/<id>.js` | `tests/reading-literal-fine.test.mjs` |
| ④文型 | 構造台帳（1文ずつ手で書く。3章〜4.5章の括弧・M の名前・並列）とキーポイントの判断 | 級別 `src/data/reading-structures/<id>.js`、基礎長文 `src/data/basic-reading/structures/`、名作 `src/data/literature-structures/`、`scripts/data/reading-keypoint-review.tsv` | `tests/reading-sentence-structures.test.mjs`、`tests/reading-keypoints.test.mjs`、`tests/reading-passage-completeness.test.mjs` |
| ④の目印 | つなぎの語の図形・二重下線・例の括弧は構造台帳から自動で付く（`src/lib/discourse-markers.js`）。全文を読んで記録を押す | `docs/audits/discourse-marker-review.json` | `tests/discourse-markers.test.mjs`、`tests/reading-passage-completeness.test.mjs` |
| ⑤和訳 | 文ごとの和訳と段落解説 | 長文のデータの `ja`、`src/data/reading-paragraph-guides.js` | `tests/reading-passage-completeness.test.mjs`、`tests/reading-sentence-structures.test.mjs` |
| ⑥問題 | 内容理解の問題・選択肢の訳と解説（基礎長文はルールを使う問題） | `src/data/reading-questions.js` ほか、`src/data/literature-reading.js`、基礎長文の `lessons` | `tests/reading-passage-completeness.test.mjs`、`tests/reading-question-translations.test.mjs` |

### ④の目印の見た目（利用者が決めた形。変えるときは利用者に聞く）

- 1色（墨色）で、図形は語の上に重ねて描く。順接 ▷、逆接 ▷◁、理由 ◁、要約説明 ⬜︎、並列追加 ◯（and・or は全部囲む）、
  問題提起・問いかけ ◇。
- 問題提起・問いかけの ◇（2026-12-26「現代文で問題提起の〜だろうか。〜ないか。等も、「か」を◇図形で囲うようにしなさい。また、英語長文の
  同様の表現も同じようにマークするようにしなさい。」`requests/2026-12-26-question-diamond-mark.json`）は、人が1か所ずつ読んで決める。
  - 英語は文末の「?」の1字だけを囲む。文の中に入った問い（The question is not whether … など）は、筆者が問いを立てている文だけ、
    問いの語（whether・who・what・how など）を囲む。会話・お知らせ・手紙・試験の設問のふつうの質問、人が人に尋ねた・調べたことを
    伝える文、決める・分かるなどの中身を言う文には付けない。
  - 判断は `scripts/english-question-marks.mjs`（MARKS・SKIPS）に書き、`node scripts/english-question-marks.mjs` で台帳
    `docs/audits/english-question-marks-ledger.json` と画面のデータ `src/data/english-question-marks.js` を書き直す。候補（「?」のある文と、
    問い・尋ねる・決めるなどの語の後ろに疑問詞が続く文）に判断がないと道具と `tests/english-question-marks.test.mjs` が止める。
  - 現代文は「〜だろうか」「〜のか」「〜ないか」の「か」の1字だけを囲む。台帳は `src/data/gendai/question-marks.js`（付ける所と、付けない「か」の
    理由）。働きは、問題提起（答えが後ろにある）・問いの形の主張（〜ないか。波線と重なる）・答えを書かない問いの3つ。
    小説の会話・お知らせの質問・「〜かどうか」・「〜か、〜か」と並べる言い方には付けない。
  - 英語の問いの文に波線は引かない（下の波線の決まりのまま）。現代文の「〜ではないか」は筆者の主張なので、波線と ◇ の両方を付ける。
- 逆接 ▷◁ は、主張や話の流れが変わる表現にだけ付ける（2026-12-11）。付けるのは but・yet・and yet・however（コンマで区切る文の副詞）・
  nevertheless・nonetheless・even so・on the contrary・on the other hand・by contrast・in contrast・though・although・even though。
  付けないのは instead・instead of（代わりに）、対比の while・whereas（2つを並べて比べる）、譲歩の条件の even if・even when・whether・
  no matter・however＋形容詞（どちらでも変わらない）。
- 例示の表現には図形を付けず、括弧で括るだけ（2026-12-11）。for example・for instance・e.g. は文頭から文末までの大きい括弧、
  such as は such as から例の終わりまでの （ ）。
- 指示語（this・it・they など）と並べる語（one・first・another など）は同じ二重下線。二重下線は文型の線・札に重ねない。
- 評論文のキーセンテンスは、文の背景を薄い赤（#fee2e2）で塗り、波線も引く（2026-12-13「評論文でキーセンテンスならば、
  キーセンテンスの背景を赤塗りつぶしにしてみなさい」と確認への答え、`requests/2026-12-13-key-sentence-red.json`）。英語は④文型だけに出し、
  赤は英文の字の行だけに行ごとの帯で敷く（役割の線・札・直訳の段は塗らない。2026-12-13「キーセンテンスは英文のところだけ塗れないか」、
  `requests/2026-12-13-key-sentence-english-only.json`）。
  段の欄の「赤」で出し入れする（色だけを消し、字は動かさない）。現代文の評論の本文にも同じ赤を付ける（下部の枠の「記号」の欄の「赤」）。
  - 対象は評論（説明・意見の文章）。物語・名作・お知らせ・手紙・メール・学校の様子を紹介する生活文・問題の指示だけの英作文は付けない。
  - キーセンテンスは段落ごとに、段落の要旨か筆者の主張を述べる1文。例・体験・手順・並べるだけの段落、ほかの人の考えの紹介、導入の問いかけ、
    会話・広告・図表・見出しのまとまりには付けない（理由を台帳に書く）。
  - 判断は `scripts/key-sentences.mjs`（ENGLISH・GENDAI。段落ごとに文番号か理由の記号）に書き、`node scripts/key-sentences.mjs` で
    台帳 `docs/audits/key-sentences-ledger.json` と画面のデータ `src/data/key-sentences.js` を書き直す。そのあと波線の道具
    `node scripts/english-emphasis-wavy.mjs` も流す（キーセンテンスの波線はそこで書き出す）。長文を足すと判断のない長文として
    `tests/key-sentences.test.mjs` が落ちるので、全段落を読んで書く。
- 強調表現・筆者の主張の文は波線（2026-12-13「英語の強調表現にも、国語のように波線を付しなさい。」
  `requests/2026-12-13-english-emphasis-wavy.json`）。現代文の波線と同じ波・1色で、語の下（二重下線のさらに下）に、
  文頭のつなぎの語の記号の後ろから文末まで引く（主張が後ろの節だけのときは、台帳に始まりの語を書く）。出し入れは「波線」。
  - 候補の言い方：must・should・ought to・have to・need to・It is important など・It is … that の強調構文・What … is・
    do＋動詞（強調の do）・indeed・in fact・above all・most importantly・certainly・surely・clearly など・no doubt・of course・
    really・I think／I believe など・the point is など・matter(s)・never・the very・not A but B・only。
  - 引くのは、筆者が言い切る主張（〜すべきだ・〜しなければならない・〜が大切だ）と、強調の形で言う筆者の考え。
  - 引かないもの（理由を台帳に書く）：物語（名作・物語の長文）の文、問いの文、お知らせ・案内・決まりの中身、
    事実・場面の説明の must・have to（〜しなければならなかった）、ほかの人の考えの紹介（Critics argue など）、問い・疑問詞の節の中、
    範囲を限る only、not only A but also B（並べる言い方）、not の文と逆接の but の文が並ぶだけのもの、譲歩（後の but で打ち消す前置き）、
    様子の副詞（explain clearly）、語を強めるだけの the very・very … indeed・really、名詞の matter・no matter、事実の否定の never、
    裏づけの事実を出す in fact、推し量りの I think、英作文の問題の指示。
  - 2026-12-13「その表現が筆者の主張やキーセンテンスでなければ、ただの並びとして波線は付与しない」（`requests/2026-12-13-key-sentence-red.json`）：
    波線は筆者の主張の文とキーセンテンスだけ。会話の発言には引かない。その文の中でも、調べる・問う中身として whether（〜かどうか）や
    疑問詞の節を並べるだけの部分には引かない（readers should check whether … は readers should check まで）。範囲は道具の RANGES に書く。
    疑問詞の節そのものが主張の中身のとき（It is where light is needed, …）は縮めない。
  - どこに引くかは人が1か所ずつ文を読んで決める。判断は `scripts/english-emphasis-wavy.mjs`（DEFAULTS と DECISIONS）に書き、
    `node scripts/english-emphasis-wavy.mjs` で台帳 `docs/audits/english-emphasis-wavy-ledger.json` と画面のデータ
    `src/data/english-emphasis-wavy.js` を書き直す（`--list` で候補と今の判断を出す）。長文を足すと候補の数の固定値
    （`tests/english-emphasis-wavy.test.mjs`）が落ちるので、新しい候補を全部読んで判断を書いてから数を直す。

### ①準備の記号の見方（2026-12-17）

2026-12-17 利用者「長文の準備で、記号やトピックセンテンス等の解説を追加して、④文型でルールを適用した読解や記号による判断方法を絡めて解説しなさい。」
（`requests/2026-12-17-prep-mark-guide.json`）。①準備に「記号の見方と読み方」の欄（`src/components/SvocMarkGuide.jsx`）を出す。

- 記号とルールで読む手順（`MARK_READING_STEPS`）、トピックセンテンス（中心文）の見つけ方と、その長文の段落ごとの中心文か付けない理由、
  記号の全10種類（▷ ▷◁ ◁ ⬜︎ ◯ ◇・二重下線・例の括弧・波線・赤）ごとの意味・見分ける語・判断のしかた・④での見え方・読解ルール・その長文の実例。
- 実例と中心文は④と同じ判定（`discourseMarks`）とキーセンテンスの段落の判断（`ENGLISH_KEY_PARAGRAPHS`。`node scripts/key-sentences.mjs` が書き出す）から作る。
  長文を足すと自動で出る。記号の種類を足したら `MARK_GUIDE_KINDS` に解説を書く（書かないと `tests/prep-mark-guide.test.mjs` が落ちる）。

### 目印を読む

自動の判定は、分かっている形（接続詞の that・形式主語の it・no one など）は外しているが、それ以外の文の形では読み違えることがある。
新しい長文と、構造台帳や判定を変えて目印が変わった長文は、次の道具で全文を1文ずつ読む。

```bash
node scripts/discourse-marker-review.mjs --sheet <長文の id>
```

誤りは、判定（`src/lib/discourse-markers.js`）か構造台帳を直す（判定を直したら、ほかの長文の目印も変わるので `--check` で出た長文を読み直す）。
読み終えたら `--stamp <長文の id>` で記録を押す。押していない長文があると `tests/reading-passage-completeness.test.mjs` が落ちる。
2026-12-11 より前からある98本は、本採用の時点の目印を基準として押した（1文ずつ読み直した記録ではない）。

### 新しい種類の長文・読む画面を足すとき

- 長文の集め方 `scripts/lib/english-reading-sentences.mjs`（`englishReadingSentences`・`englishReadingTextsWithAnalyses`）に足す。
  直訳・キーポイント・熟語・目印の検査と道具は、ここから全件を集める。
- 6段の部品 `ReadingSteps`・`LayeredReadingText` を使い、`prep`・`check`・`analysisFor`・`literalFor`・`keypointFor`・`phraseAt` を渡す。
  読む画面の一覧は `tests/reading-passage-completeness.test.mjs` の `READERS`。
- 段の一部だけを使う画面は、`ReadingSteps` に `stepIds` で使う段を並べて渡す（番号は①から振り直す）。
  英作文のテーマ別の問題文（2026-12-13、`requests/2026-12-13-writing-exam-layers.json`）は ①語句 ②直訳 ③文型 ④和訳 ⑤問題 の5段で、
  台帳は `src/data/writing-exam-reading/<課題id>.js`（まとまりごとに `en`・`ja`・`lit`・`st`。見出し・時刻などの文でないまとまりは `st` を書かない）、
  まとまりの切り方は `src/lib/writingExamText.js`。解析つきの全件（`englishReadingTextsWithAnalyses`）にだけ `kind: 'writing'` で入り、
  文の一覧（`englishReadingSentences`。キーポイント・熟語の台帳が使う）には入れない。段落解説・キーポイント・熟語の当たりは付けない（利用者の選択）。

### 動く固定値

波線の候補・波・波線の文の数（526か所・163・559、物語112）は `tests/english-emphasis-wavy.test.mjs`、キーセンテンスの数（英語492・現代文106・英語の評論の段落585）は `tests/key-sentences.test.mjs`。

全件がそろってから、長文の本数と文の数の固定値（98本・2,753文）を実測で直す（スキル `fixed-counters`）。
`tests/reading-literal-fine.test.mjs`・`tests/reading-keypoints.test.mjs`・`tests/reading-layered-views.test.mjs`・
`tests/discourse-markers.test.mjs`（図形と二重下線の数も）。中身がそろわないまま数だけを直さない。
