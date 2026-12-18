// 長文読解30ルールの「本文で使うと」（2026-12-16 requests/2026-12-16-rule-application-references.json）。
// ルールのカードに、実際の長文の箇所でルールの3つの手順を当てはめると、何が読み取れるかを書く。
// できるだけ同じ長文（準2級「学校の『スマホなしの1時間』」）で通し、その長文にない形だけほかの長文から取る。
//   passage … 長文の id、title … 長文の日本語の題（検査で本文の題と照合する）、at … 何文目か（段落の話は段落）、
//   en … 本文の英文そのまま（検査で本文と照合する）、steps … ルールの手順1〜3を当てはめた結果、found … 読み取れたこと。

const PHONE = Object.freeze({ passage: 'p_pre2_phone_free_focus', title: '学校の「スマホなしの1時間」' })
const CLOTHES = Object.freeze({ passage: 'p_pre2plus_clothing_second_life', title: '服に役立つ「二度目の生」を与える' })
const CHOICE = Object.freeze({ passage: 'p_1_choice_architecture', title: '便利さが静かに選択を形づくるとき' })

const use = (source, at, en, steps, found) => Object.freeze({ ...source, at, en, steps: Object.freeze(steps), found })

export const READING_RULE_APPLICATIONS = Object.freeze({
  'purpose-first': use(PHONE, '題名と第1段落', 'One high school tested a daily phone-free hour instead of banning phones all day.', [
    '題名の A Phone-Free Hour at School と tested から、学校の取り組みを試した報告の文章だと見当をつける。',
    '注目する点を「何と何を比べたか」「結果」「うまくいかなかった点」の三つに決める。',
    '第4段落から生徒の不安や例外の話になるので、注目する点に「規則をどう直したか」を足す。',
  ], '比べた条件・結果・限界・規則の直し方の四つを追えばよいと分かり、細かい手順は軽く読める。'),

  'reading-mode': use(PHONE, '第4〜6文と第10〜11文', 'The school revealed the comparison group only after the four-week trial ended.', [
    '第2段落の第4〜6文は手順の説明なので、主語と動詞（students placed・The office kept・Teachers used）だけ押さえて進む。',
    '第10文の only after で、ペースを落とす。「終わったあとでだけ」明かしたことに意味がありそうだと見る。',
    '続く第11文 This reduced the chance … に、明かさなかった理由が書いてあるので、線を引く。',
  ], '手順の段落は速く読み、実験の工夫（比べる組を最後まで明かさない）とその理由に時間を使えばよいと分かる。'),

  'paragraph-map': use(PHONE, '第4段落（第14〜17文）', 'The result did not mean that every student liked the plan.', [
    'plan・phones・tools がくり返し出るので、話題は「スマホなしの計画への生徒の反応」。',
    'トピックセンテンスは段落の最初の第14文（全員が計画を気に入ったわけではない）。第15文（健康の連絡が来る生徒）と第16文（翻訳の道具が要る生徒）は、それを支える例。',
    '要旨を「例外が要る生徒がいたので、必要な学習の道具を認めた」とメモし、第3段落の「結果」→この段落の「例外」とつなぐ。',
  ], '第17文 therefore の文が、例を受けた学校の対応だと分かり、設問「どんな例外を足したか」の答えの場所がすぐ見つかる。'),

  'genre-prediction': use(PHONE, '第1段落（第1〜3文）', 'One high school tested a daily phone-free hour instead of banning phones all day.', [
    'tested と instead of から、実験の報告をまじえた論説文だと見当をつける。',
    '論説文なので、方法→結果→限界→筆者の考え、の順に根拠を探しながら読むと決める。',
    '第18文 another limit で、予想どおり限界の話が来たと確かめ、最後の段落で筆者の考えを探す。',
  ], '第24文 The goal is not simply … but … が筆者の考えのまとめだと、読む前から待ち構えられる。'),

  'finite-verb-check': use(PHONE, '第11文', 'This reduced the chance that expectations alone would change how students described their focus.', [
    '動詞らしい語は reduced・change・described。',
    'would change は助動詞と動詞で一組と数えるので、動詞は reduced・would change・described の三つ。',
    '三つの動詞の間には that と how の二つのつなぎの語があるので、節は三つ（This reduced …／that 以下／how 以下）。',
  ], '文の動詞は reduced だけで、that 以下は the chance の中身、how 以下は change の目的語だと分かる。'),

  'main-clause-skeleton': use(PHONE, '第19文', 'If an assignment was unclear, students became distracted even without a phone nearby.', [
    '文頭の If の節はコンマまで続くので、主語の候補はコンマの後ろの students。',
    'If an assignment was unclear と even without a phone nearby を、仮にかっこに入れる。',
    '残った students became distracted（生徒は気が散った）で意味が通る。',
  ], '文の中心は「生徒は気が散った」。かっこの中が「課題が分かりにくいと」「スマホがなくても」という条件だと読める。'),

  'svoc-core': use(PHONE, '第17文', 'The school therefore allowed teachers to approve necessary learning tools.', [
    'S は The school、V は allowed。',
    'allowed の後ろの teachers は O、to approve necessary learning tools は「先生が何をすることを」の部分（allow ＋人＋ to 〜）。',
    'therefore は M なので最後に付け足し、「それで」と前の段落の例につなぐ。',
  ], '「学校は、先生が必要な学習の道具を認めることを許した」。許したのは学校、道具を認めるのは先生、と役割が分かれる。'),

  'noun-boundary': use(PHONE, '第13文', 'The school compared completion rates but did not treat a few extra answers as proof of deeper learning.', [
    '目印の a few を見つける。',
    'かたまりの中心の名詞 answers まで読み、a few extra answers（わずかに多い答え）で一つのかたまりにする。',
    '後ろの as proof of deeper learning は、proof の後ろに of 句が続く別のかたまり（もっと深い学びの証拠）。',
  ], '「わずかに多い答えを、深い学びの証拠とはみなさなかった」と、二つの名詞のかたまりを取り違えずに読める。'),

  'parallel-shape': use(PHONE, '第6文', 'Teachers used the time for reading, writing, or problems that required steady attention.', [
    'reading, writing, or の or を丸で囲む。',
    'or の直後は problems that required steady attention で、名詞のかたまり。',
    'さかのぼると、同じ名詞の reading と writing があり、for の後ろに三つが並ぶ。',
  ], '先生がその時間を使ったのは「読むこと」「書くこと」「集中し続けることが要る問題」の三つ。that 以下は problems だけを説明している。'),

  'insertion': use(PHONE, '第2文', 'The same phones, however, can interrupt study with messages that feel urgent.', [
    '二つのコンマで、however がはさまれている。',
    'however を外すと The same phones can interrupt study … と主語と動詞がすぐつながる。',
    '外した however を戻すと、第1文（スマホは役に立つ）との逆接だと分かる。',
  ], '「しかし同じスマホが、急ぎに感じる連絡で勉強を中断させることもある」。第1文と第2文が、利点と問題の対になっている。'),

  'punctuation-map': use(CLOTHES, '第9文', 'A repair did not need to look perfect; it needed to make the item safe and useful.', [
    'セミコロンの前で「修理は完ぺきに見える必要はなかった」とまとめる。',
    '後ろは「必要だったのは、安全で役立つものにすること」で、前と対になっている。',
    '接続語はないが、did not need と needed の対比から、後ろが本当に大事な点だと判断する。',
  ], '修理の目標は見た目ではなく、安全に使えること。セミコロンの後ろに書き手の言いたい点がある。'),

  'that-diagnosis': use(PHONE, '第11文と第2文', 'This reduced the chance that expectations alone would change how students described their focus.', [
    '第11文の that の後ろは、主語 expectations と動詞 would change がそろった完全な文。',
    '第2文の messages that feel urgent の that の後ろは feel urgent で主語が欠けているので、messages を説明する関係詞の節。',
    'どちらの that も「あの」の意味で後ろの名詞にかかってはいない。',
  ], '第11文の that 以下は the chance の中身（期待だけで答えが変わる見こみ）。同じ that でも、第2文とは働きがちがう。'),

  'wh-clause': use(PHONE, '第9文', 'Students also reported how often their attention moved away from the work.', [
    'how often から文の終わりまでを［ ］で囲む。',
    '節の中は their attention（主語）moved（動詞）のふつうの語順。',
    '［ ］の節は reported の目的語。',
  ], '生徒が報告したのは「どのくらいの回数、注意が勉強からそれたか」。結果を比べる材料の一つだと分かる。'),

  'relative-clause': use(PHONE, '第5文', 'The office kept a number that families could call in an emergency.', [
    'that の直前の名詞 a number を、先行詞の候補にする。',
    '節の中の families could call は、call の目的語が欠けている。',
    '欠けた目的語に a number を入れると「家族が電話できる番号」になる。',
  ], '事務室は、緊急のときに家族が電話できる番号を用意した。スマホを預けても連絡は取れる、という手当てだと読める。'),

  'postmodifier': use(PHONE, '第15文', 'Some felt anxious because they regularly received health messages from home.', [
    '中心の名詞 health messages を先につかむ。',
    '後ろの from home までが説明。',
    '「家からの健康の連絡」として messages につなぐ。',
  ], '不安だったのは、家から健康についての連絡をいつも受け取る生徒。スマホが手元にないと困る理由が分かる。'),

  'infinitive-role': use(PHONE, '第24文', 'The goal is not simply to remove phones, but to build habits that protect attention.', [
    'to の直前は is と but で、文はまだ完成していない。',
    '「取り除くために」と訳すと通らない。',
    'to remove と to build は The goal is の後ろの補語で「〜すること」。',
  ], '目標は「スマホを取り除くこと」だけではなく「注意を守る習慣を作ること」。筆者のまとめの文だと分かる。'),

  'ing-ed-role': use(PHONE, '第20文', 'Reducing messages could support attention, but it could not replace clear teaching.', [
    'Reducing は be・have と組になっていない。',
    'Reducing messages は could support の主語なので、動名詞。',
    'コンマまでで終わらず動詞 could support が続くので、分詞構文ではない。',
  ], '「連絡を減らすことは集中を助けうる」。後半の it もこの Reducing messages を指す。'),

  'passive-active': use(CHOICE, '第2文', 'In practice, decisions are also shaped by which option appears first, which action requires effort, and what happens when someone does nothing.', [
    '主語の decisions は「形づくられる」側。',
    'by 以下を主語にすると「どの選択肢が先に出るか、どの行動に手間がかかるか、何もしないと何が起こるかが、決定を形づくる」。',
    'by 以下がはっきり書かれているので、書き手は「決定を形づくるもの」を言いたいのだと分かる。',
  ], '決定は本人が比べる前から、並び方・手間・何もしないときの結果に左右される。題名の「便利さが選択を形づくる」の中身。'),

  'comparison-pairs': use(PHONE, '第12文', 'The phone-free classes finished slightly more questions and reported fewer interruptions.', [
    '比べているのは、スマホなしのクラスと、ふだんの規則のクラス（第7文の two other classes）。',
    '比べている点は、解いた問題の数と、中断の回数の二つ。',
    'than は書かれていないので、than the other classes を補う。',
  ], '「スマホなしのクラスは、ほかのクラスより少し多く解き、中断が少なかった」。差は slightly（少し）だと押さえる。'),

  'negation-scope': use(PHONE, '第14文', 'The result did not mean that every student liked the plan.', [
    '否定語 not を丸で囲む。',
    '打ち消しているのは mean that every student liked the plan。',
    'not と every で、部分否定（全員が〜というわけではない）。',
  ], '「計画を気に入らない生徒もいた」。全員が嫌がったのではない。続く Some … Others … の例とつながる。'),

  'logic-connectors': use(PHONE, '第17文', 'The school therefore allowed teachers to approve necessary learning tools.', [
    '接続語 therefore を丸で囲む。',
    '前の内容は「健康の連絡を受ける生徒や、翻訳の道具が要る生徒がいた」。',
    'therefore は因果。前が理由、後ろが学校の対応。',
  ], '必要な学習の道具を認めたのは、困る生徒がいたから。設問の「例外」の答えと、その理由がそろう。'),

  'contrast-concession': use(PHONE, '第20文', 'Reducing messages could support attention, but it could not replace clear teaching.', [
    '前半から「連絡を減らせば集中できる」という予想を立てる。',
    '後半の but で「分かりやすい授業の代わりにはならない」とくつがえる。',
    '第19文（課題が分かりにくいと、スマホがなくても気が散る）とつながるのは、後半の側。',
  ], '書き手が重く見るのは後半。スマホを減らすだけでは足りず、分かりやすい授業も要る。'),

  'cause-result': use(PHONE, '第15文', 'Some felt anxious because they regularly received health messages from home.', [
    '原因は because 以下の「家から健康の連絡をいつも受け取っていた」。',
    '結果は Some felt anxious の「不安に感じた」。',
    'because の後ろが原因、前が結果と、向きを確かめる。',
  ], 'スマホを手放すと、大事な連絡を受け取れないことが不安の理由。計画を気に入らない生徒がいた例の一つ。'),

  'example-restatement': use(PHONE, '第14〜16文', 'Others needed translation or reading tools that were available on their phones.', [
    '具体例は第15文の Some … と第16文の Others … の二つ。',
    'さかのぼると、まとめの言葉は第14文の not … every student liked the plan。',
    '二つの例を「計画に困る生徒もいた」に置き換えて、段落の主張を確かめる。',
  ], '健康の連絡も翻訳の道具も、「全員が計画を気に入ったのではない」ことの例。細かい中身より、何の例かを押さえる。'),

  'reference-chain': use(PHONE, '第10〜11文', 'This reduced the chance that expectations alone would change how students described their focus.', [
    'This は単数なので、前の名詞一つか、前の文全体の内容を候補にする。',
    'the trial を当てはめると「実験が見こみを減らした」で、意味が合わない。',
    '第10文の内容全体「比べる組を実験が終わるまで明かさなかったこと」を当てはめると通る。',
  ], '比べる組を最後まで明かさなかったので、「比べられている」という期待で答えが変わる見こみが減った。設問2の答えになる。'),

  'unknown-word-context': use(PHONE, '第2文', 'The same phones, however, can interrupt study with messages that feel urgent.', [
    'urgent は feel の後ろで、messages を説明する形容詞。',
    '勉強を interrupt（中断させる）連絡なので、心を急がせる、落ち着かない側の意味。',
    '第1文の contact their families と合わせると「すぐに返したくなる」くらいの意味だと当てはめる。',
  ], 'urgent を知らなくても「急ぎに感じる連絡」と大まかに読め、なぜ勉強のじゃまになるかが分かる。'),

  'author-stance': use(PHONE, '第20文と第24文', 'The goal is not simply to remove phones, but to build habits that protect attention.', [
    '第1文の Many students say … は生徒の意見、第14〜16文は一部の生徒のようす。',
    '第20文は could support・could not replace と「〜しうる」の控えめな言い方。',
    '最後の段落の第24文で、書き手の立場は「スマホを除くことより、注意を守る習慣づくり」。',
  ], '書き手はスマホなしの時間に賛成しつつ、それだけで十分とは言っていない。言いすぎの選択肢を外す手がかりになる。'),

  'evidence-backtrack': use(PHONE, '設問2と第10〜11文', 'The school revealed the comparison group only after the four-week trial ended.', [
    '設問 Why did the school wait until the trial ended before revealing the comparison group? の中心は wait … before revealing。',
    '本文で同じ意味の言い換えは、第10文の revealed … only after the trial ended。',
    '根拠の文の次の第11文 This reduced the chance that expectations alone would change … に理由がある。',
  ], '答えは To reduce the effect of expectations on students’ reports.。第11文の言い換えになっている。'),

  'distractor-strength': use(PHONE, '設問4と第13・19文', 'If an assignment was unclear, students became distracted even without a phone nearby.', [
    '選択肢 Phones are the only reason students lose attention. の only に丸を付ける。',
    '本文の第19文は、スマホがなくても気が散ることがある、と書いている。',
    '「スマホだけが理由」は本文より強すぎるので外す。A few more answers prove … も、第13文の did not treat … as proof と食い違う。',
  ], '残るのは Reducing interruptions can help, but clear tasks and thoughtful choices are also necessary.。本文の控えめな言い方と強さが合う。'),

  'repair-monitor': use(PHONE, '第21〜22文', 'It also teaches students to choose when a device helps and when it interrupts.', [
    'It を「スマホ」と読むと「スマホが生徒に選び方を教える」となり、話が合わない。',
    '主語と否定語を見直すと、否定語はなく、主語は It。',
    '前の第21文 The school now keeps the hour … から、It は the school だと確かめ、段落のまとめを直す。',
  ], '「学校は、機器が役立つときとじゃまになるときを選ぶことも教えている」。最後の段落は学校の今の取り組みのまとめ。'),
})
