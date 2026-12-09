---
name: subject-quiz-quality
description: 社会・理科の語句や選ぶ問題を足す・直すとき、または「選択肢に種類のちがうものがまじる」（山の問題に山でない選択肢など）と言われたときに使う。語句の細かい種類の決め方、選ぶ問題の選択肢の種類を機械で分けて読む順、直し方、押し直す記録の一覧。
---

# 社会・理科の問題の選択肢の品質

2026-12-09、利用者「山の名前を問題で選択肢に山でないものが混ざっている」。原因は、語句の種類が「地名（都市・地域・山・川・海など）」「そのほかの用語」「量・単位」のように大まかだったことと、作った選ぶ問題の誤りの選択肢に種類のちがう語がまじっていたこと。全7,024語を約250の細かい種類に分け直し、選ぶ問題7,953問のうち2,712問を読んで176問・258か所を直した（依頼台帳 requests/2026-12-09-subject-choice-kind-audit.json）。品質を守るテストは tests/subject-choice-kind-audit.test.mjs。

## 選択肢の決まり

- 誤りの選択肢は、正解と同じ細かい種類にする（山には山、山脈には山脈、川には川、条約には条約、単位には単位、イオンの名前にはイオンの名前）。
- 同じものの別の書き方（「ニクソン・ショック」と「ニクソン＝ショック」、「聖徳太子」と「厩戸王」）を、正解と誤りに並べない。
- くくりとその中のもの（「文化財」と「国宝」、「元寇」と「文永の役」、「陽イオン」と「ナトリウムイオン」）を、正解と誤りに並べない。
- 反対の頭の語（「金属」と「非金属」）や、区別を学ぶ組（「速さ」と「速度」、「精子」と「精細胞」、「よいの明星」と「明けの明星」）は、よい誤りの選択肢なので並べてよい。
- 作った問題では、問いの文が答えを1つに決めていれば、くくりの組も並べてよい（「熊本県の水俣湾」なら「新潟水俣病」は誤り）。

## 語句を足す・変えるとき

1. src/data/subjects/termKinds.js の TERM_KINDS に細かい種類を書く。種類の名前は TERM_KIND_LABELS。大まかな種類（place・concept・quantity）は使わない（テストが止める）。
2. 同じものの別の書き方は TERM_SAME_THINGS、くくりとその中のものは TERM_BROADER に足す。語の終わりが同じ組（「古墳」と「大仙古墳」）と、・＝の有無・送りがなのゆれは src/data/subjects/index.js の termNamesClash が機械で止めるので書かなくてよい。
3. 同じ種類だけで誤りが3つそろわない語句（くくりの語など）は、TERM_KIND_FALLBACK に近い種類を書く。近い種類から足した選択肢は、全件を出して読み、種類が遠すぎないか確かめる（下のコマンド）。
4. 読んでから `node scripts/checks/subject-term-kinds.mjs --stamp <単元ID>`。

```bash
node -e "import('./src/data/subjects/index.js').then(S=>{for(const t of S.ALL_SUBJECT_TERMS){const q=S.termQuestion(t);for(const c of q.choices)if(c!==t.term&&!S.ALL_SUBJECT_TERMS.some(x=>x.subject===t.subject&&x.term===c&&S.termKind(x)===S.termKind(t)))console.log(t.term,'→',c)}})"
```

## 選ぶ問題を足す・変えるとき

1. `node scripts/checks/subject-choice-kinds.mjs --list > <scratchpad>/choices.txt` で、読む問題（種類がまじる・文と短い語がまじる・機械で種類を決められない）を選択肢の種類つきで1行ずつ書き出す。
2. Read で150行ずつ読む（一度に読める量の上限）。図や表で答えが決まる問題は、`getSubjectQuestion(id)` で図を見てから判断する。
3. 合わない誤りの選択肢は、同じ種類で、問いに対して確かに誤りのものに入れかえる。直しは「問題ID|||元の選択肢|||新しい選択肢|||誤りである理由」の形の下書きに書きため、src/data/subjects/choiceKindFixes.js に書き出す。説明は「正しい・正解」で始めない。
4. 元の選択肢が src/data/subjects/choiceRewrites.js ですでに書き直されていたら、2つの表で同じ選択肢を書きかえない。choiceRewrites.js の行の新しい文と説明を改め、choiceKindFixes.js の CHOICE_KIND_FIXES_IN_REWRITES に問題IDを足す。
5. 読んだら `node scripts/checks/subject-choice-kinds.mjs --stamp <単元ID>`。

## 選択肢を変えたら押し直す記録

記録 | 道具 | 気をつけること
--- | --- | ---
問いと選択肢の組み合わせ | `node scripts/checks/subject-choice-match.mjs --stamp <問題ID>` | 「だれか」を問う問題は、選択肢の種類が人（PEOPLE_KINDS）でないと止まる
理科の問いと答え | `node scripts/checks/science-question-answer-match.mjs --stamp <問題ID>` | 理科・物理・化学だけ
正解の根拠 | `node scripts/checks/junior-social-science-answers.mjs --stamp <問題ID>` | 先に docs/audits/junior-social-science-answers.json の basis から古い選択肢にふれた文を外し、今の誤りの選択肢すべての説明で作り直す
入試をもとにした問題 | `node scripts/checks/junior-exam-basis.mjs --stamp <問題ID>` |
単元の精査 | `node scripts/checks/junior-social-science-review.mjs --stamp <単元ID>` |
選択肢の質 | `node scripts/checks/choice-quality.mjs` | 正解だけが目立って長くならないように、新しい誤りの長さを合わせる。問題文の言葉が正解にだけ入る問題は、誤りにも同じ言葉を入れるか、docs/audits/choice-quality.json の natural に理由を書く。もう当てはまらない natural の行は消す

zsh では変数の並びは `${=IDS}` で渡す。

## 確かめるテスト

```bash
node --test tests/subject-choice-kind-audit.test.mjs tests/subject-term-kinds.test.mjs tests/subject-choice-match.test.mjs tests/choice-quality.test.mjs tests/science-question-answer-match.test.mjs tests/junior-social-science-answers.test.mjs tests/junior-exam-questions.test.mjs tests/junior-social-science-review.test.mjs
```

そのあと公開まではスキル ship-change。教材ごとの読み替えはスキル adapt-skills。

## 効率よく進めるやり方

- 先に機械で分けて、読む量をしぼる。7,953問のうち、種類が1つにそろう問題と、選択肢がすべて文の問題は機械で通し、残りを読む。
- 種類の表は「大まかな種類 → 語の終わりの規則で細かく → 種類ごとの全語句の一覧を読んで直しを書く」の順で作る。一覧は種類ごとに語句を1行に並べると、まじりがすぐ見える。
- 「説明文に同じ種類のほかの語句が出る組」を機械で拾うと、くくりと中身の組の候補がまとめて見つかる。拾った組は、本当に一方がもう一方の一種かを読んで決める（説明に出るだけの別の概念は、よい誤りの選択肢）。
- 直しは下書きのファイルにためてから、道具でまとめて当てる。1件ずつ Edit するより速く、元の選択肢が見つからない・正解を変えたなどの誤りも道具が止める。

## 落とし穴

- 語句テストの選択肢は、アプリでも問題ごとに作る。誤りを選ぶ処理で全語句を毎回見ると遅くなるので、教科・種類ごとの並びを先に作り、名前のそろえ方は控えに残している（index.js の termsOfKind・spellingKey）。
- 誤りの選択肢どうしの判定は「同じものの別の書き方」だけにする。くくりの組まで避けると、岩石のように全部がくくりに入る種類で選択肢が4つそろわない。
