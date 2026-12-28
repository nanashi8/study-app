---
name: reading-passage
description: 英語の長文（級別・時事・分野・語彙強化・基礎長文・名作の英語、新しい種類も）を足す・書き直すときに使う。6段（①準備②語句③直訳④文型⑤和訳⑥問題）の表示を全文そろえる順番、④の文型の下線・M の名前・並列・つなぎの語の図形・二重下線・例の括弧の付け方と、目印を1文ずつ読んで記録を押す手順。
---

# 英語の長文を足す

2026-12-11 利用者「長文のコンテンツを作成する時は、同様に文型や図形や下線等表示を追加するのでルール化しておきなさい」
（requests/2026-12-11-reading-passage-display-rule.json）。決まりの本体は docs/reading-passage-spec.md（9章が6段の一覧）。
英語の長文は、6段すべてが全文そろってから公開する。1文でも欠けると tests/reading-passage-completeness.test.mjs が落ちる。

## 1. 本文と自然訳

- 本文・自然訳（文ごとの `ja`）・語数の帯は仕様書の2章。段落の数だけ段落解説（src/data/reading-paragraph-guides.js）を書く。

## 2. 6段をそろえる（仕様書9章の表）

| 段 | すること |
| --- | --- |
| ①準備 | 語彙・読み方・読解ルール。級別は `vocab`、基礎長文は `lessons`・`phrases`（仕様書1章・2章） |
| ②語句 | 文脈で決まる語義を src/data/passage-sense-glosses.js に、熟語の当たりを scripts/data/reading-phrase-tap-review.tsv で判断して `node scripts/reading-phrase-taps.mjs`。「見出しの語 … が本文の語につながっていない」と出たら、文を読んで scripts/data/reading-phrase-head-review.tsv に、本文にない理由（none）か、つなぐ語の番号（link:番号）を書く（was afraid of の was など、すぐ前の be 動詞は道具がつなぐ）。「同じ熟語の語がもう1回そろう」と出たら、scripts/data/reading-phrase-repeat-review.tsv に keep か drop と理由を書く |
| ③直訳 | src/data/reading-literal/ に1文ずつ。語句をつなぐと本文と一語も違わない |
| ④文型 | 構造台帳を1文ずつ手で書く（仕様書3章〜4.5章：括弧・M の名前・並列 `{並列|…}`）。キーポイントを載せるかを scripts/data/reading-keypoint-review.tsv に全文判断 |
| ⑤和訳 | 文ごとの `ja` と段落解説 |
| ⑥問題 | 内容理解の問題と選択肢の訳・解説（基礎長文はルールを使う問題） |

## 3. ④の目印を全文読む

つなぎの語の図形（順接 ▷・逆接 ▷◁・理由 ◁・要約説明 ⬜︎・並列追加 ◯）、例示の表現の括弧（for example などは文の大きい括弧、
such as は （ ）。例示には図形を付けない）、指示語と並べる語の二重下線は、構造台帳から自動で付く（src/lib/discourse-markers.js）。
逆接 ▷◁ は主張や話の流れが変わる表現だけ（instead・対比の while・whereas・even if などの譲歩の条件には付けない。仕様書 docs/reading-passage-spec.md 9章）。
自動で付いたものを、必ず全文1文ずつ読む。

```bash
node scripts/discourse-marker-review.mjs --sheet <長文の id>
```

- 誤りは判定（src/lib/discourse-markers.js）か構造台帳を直す。判定を直したら `node scripts/discourse-marker-review.mjs --check` で目印が変わったほかの長文も出るので、それも読み直す。
- 読み終えたら `node scripts/discourse-marker-review.mjs --stamp <長文の id>` で記録を押す（docs/audits/discourse-marker-review.json）。
- 見た目（1色・重ね描き・図形の形・二重下線を文型の線に重ねない）は利用者が決めた形。変えるときは利用者に聞く。
- 強調表現・筆者の主張の波線（〰{ … } で出る）は自動では決まらない。候補の言い方（must・should・強調構文・do＋動詞・indeed など）に当たった所を
  `node scripts/english-emphasis-wavy.mjs --list` で全部出し、1か所ずつ文を読んで、scripts/english-emphasis-wavy.mjs の DECISIONS に
  波（主張が後ろの節だけなら `波:始まりの語`）か付けない理由を書き、`node scripts/english-emphasis-wavy.mjs` で書き直す。
  引く・引かないの決まりは仕様書 9章（物語・問い・お知らせ・事実の must・ほかの人の考えなどには引かない）。
  候補の数の固定値（tests/english-emphasis-wavy.test.mjs）は、新しい候補を全部読んでから直す。
  波線は筆者の主張とキーセンテンスだけで、whether・疑問詞の節を並べるだけの部分と会話の発言には引かない（範囲は RANGES）。
- 問題提起・問いかけの ◇（`◇[?]`・`◇[whether]` で出る）も自動では決まらない。`node scripts/english-question-marks.mjs` を流すと、判断のない候補で止まる
  （`--list` で候補と今の判断が出る）。前後の文を読んで、scripts/english-question-marks.mjs の MARKS（文末の「?」か、筆者が立てた問いの語）か
  SKIPS（付けない理由）に書き、もう一度流す。会話・お知らせ・設問のふつうの質問には付けない。決まりは仕様書 9章。
  現代文の本文を足したときは src/data/gendai/question-marks.js に「か」の判断を書く（tests/gendai-question-marks.test.mjs が止める）。
- 評論文なら、全段落を読んでキーセンテンス（段落の要旨・筆者の主張の1文）を決め、scripts/key-sentences.mjs の ENGLISH に段落ごとの文番号か
  理由の記号を書き、`node scripts/key-sentences.mjs` → `node scripts/english-emphasis-wavy.mjs` の順に流す（④で英文の行だけの薄い赤の帯と波線になる）。
  物語・お知らせ・手紙などは長文ごと理由を書く。現代文の評論は GENDAI に同じように書く（仕様書 9章）。

## 4. 新しい種類の長文・読む画面

- 全件の集め方 scripts/lib/english-reading-sentences.mjs に足す（直訳・キーポイント・熟語・目印の検査と道具はここから集める）。
- 読む画面は 6段の部品（src/components/ReadingSteps.jsx・src/components/LayeredReadingText.jsx）を使い、tests/reading-passage-completeness.test.mjs の `READERS` に足す。
- 段の一部だけを使う画面（英作文の問題文の5段など）は `stepIds` を渡す。英作文の台帳と決まりは仕様書9章「新しい種類の長文・読む画面を足すとき」。

## 5. 確かめて公開する

1. `node --test tests/reading-passage-completeness.test.mjs` と、仕様書9章の表の検査を流す。
2. 全件がそろってから、長文の本数・文の数・図形と二重下線の数の固定値（98本・2,753文など）を実測で直す（スキル fixed-counters）。中身がそろわないまま数だけ直さない。
3. 公開はスキル ship-change。
