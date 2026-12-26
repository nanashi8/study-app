// 英語の長文の①準備に出す「④文型の記号の見方」の解説（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 依頼の原文は台帳にある。トピックセンテンス（topic sentence）の呼び方は読解ルールの用語の表（READING_TERMS）に合わせる。
//
// MARK_GUIDE_KINDS … ④文型の記号の全10種類。記号の付け方は src/lib/discourse-markers.js と docs/reading-passage-spec.md の9章。
//   symbol  … 画面に出す記号
//   name    … 記号の名前
//   words   … 記号の付く語（見分ける手がかり）
//   means   … 何を表すか
//   judge   … 記号を見たときの判断のしかた（読むときにどうするか）
//   svoc    … ④文型でどう見えるか（主節と M の節の関係など）。画面は「④文型では：」に続けて出す
//   rules   … 使う読解ルール（src/data/reading-rules.js の id）
// MARK_READING_STEPS … ④文型で記号とルールを当てて読む手順。rules は各段で使う読解ルール。
// TOPIC_SENTENCE_GUIDE … トピックセンテンス（topic sentence）の見つけ方。

export const MARK_GUIDE_KINDS = Object.freeze([
  Object.freeze({
    id: 'key',
    symbol: '赤',
    name: 'トピックセンテンス（中心文）',
    words: '評論（説明・意見の文章）の段落に、1文まで付く。段落の最初の文とは限らない',
    means: '段落でいちばん伝えたいことを書いた1文（topic sentence）。段落の要旨か筆者の主張を述べる。',
    judge: [
      '段落を読み始めたら、まずトピックセンテンスを探して、段落の要旨を捉える。',
      'ほかの文は、トピックセンテンスを支える文（理由・例・数字）として読む。',
      '内容の問題では、トピックセンテンスの言い換えが正解の選択肢になりやすい。',
    ],
    svoc: '英文の行の背景に薄い赤の帯が付き、波線も引かれる。トピックセンテンスは主節の S と V を先に読み、M の節や句は後から足す。',
    rules: Object.freeze(['paragraph-map', 'main-clause-skeleton']),
  }),
  Object.freeze({
    id: 'wavy',
    symbol: '波線',
    name: '筆者の主張・強調',
    words: 'must・should・need to・It is important・What … is・in fact・indeed・not A but B・I believe など',
    means: '筆者が言い切る考えや、強めて言う部分。',
    judge: [
      '波線の部分は筆者の考えなので、設問の根拠の候補としてマークを付ける。',
      'ほかの人の考えの紹介（Some people say など）には引かれない。筆者の考えと分けて読む。',
    ],
    svoc: '語の下に波線が引かれる。should・must は V の一部なので、主節の S と V と合わせて「だれが何をすべきか」を捉える。',
    rules: Object.freeze(['author-stance', 'evidence-backtrack']),
  }),
  Object.freeze({
    id: 'contrast',
    symbol: '▷◁',
    name: '逆接・譲歩・対比',
    words: 'but・yet（2つの節を対等につなぐ等位接続詞）、however・nevertheless・still（文と文をつなぐ接続副詞。前はピリオドかセミコロンで、後ろにコンマ）、although・though・even though（譲歩の節を作る従属接続詞）、on the other hand・in contrast（対比）など。2つを並べて比べるだけの while・whereas や、even if（たとえ〜でも）には付かない',
    means: '話の流れや主張の向きが変わるところ。予想を打ち消す「逆接」、相手の考えや事実を認めてから伝えたいことを述べる「譲歩」、2つを並べて違いを示す「対比」の3つの働きがある。',
    judge: Object.freeze([
      '逆接（but・however）：前から予想されることと反対の内容が後ろに来る。筆者の伝えたいことは、ふつう but・however の後ろの節にある（Some people say A. However, B. の型）。',
      '譲歩（although・though／It is true that A, but B／Of course A, but B）：認める内容と伝えたいことを分ける。重く読むのは主節で、位置ではない。B, although A. のように譲歩の節が後ろに来ても、伝えたいことは主節の B。',
      '対比（on the other hand・in contrast）：2つを並べて違いを示すだけで、どちらが正しいとは限らない。筆者がどちらを選ぶかは、段落の結論で確かめる。not A but B（A ではなく B）は、B が伝えたいこと。',
      '▷◁が出たら読む速さを落とし、どの働きかを決めてから、主節の S と V を確かめる。物語では、予想と違う出来事や気持ちの変わり目になる。',
    ]),
    svoc: 'but は2つの節を対等につなぐ等位接続詞、however は文と文をつなぐ接続副詞で、文の M。although・though は「M副詞節（譲歩）」の頭に付き、節の中は認める内容。どれも、重く読むのは主節。',
    rules: Object.freeze(['contrast-concession', 'reading-mode']),
  }),
  Object.freeze({
    id: 'forward',
    symbol: '▷',
    name: '順接',
    words: 'so・therefore・thus・consequently・as a result・for this reason・that is why・then など',
    means: '前の内容を受けて、結果・結論や次の段階へ話が進むところ。',
    judge: [
      '▷の前が原因・理由、後ろが結果・結論になる。向きを確かめる。',
      'therefore・as a result の後ろは段落のまとめになりやすい。トピックセンテンスの候補として読む。',
      'then は「それから」（出来事の順）と「そうなると・その上で」（前を受けた結果）の2通り。和訳の流れで見分ける。',
    ],
    svoc: 'so（だから）は前後の節をつなぐ接続詞。therefore・as a result は文の M で、文頭だけでなく文の中に挟まることも多い（X, therefore, is …）。外して主節の S と V を読む。結果を表す , so that（その結果〜）は「M副詞節（結果）」で、目的の so that（〜するように）には付かない。',
    rules: Object.freeze(['cause-result', 'logic-connectors']),
  }),
  Object.freeze({
    id: 'reason',
    symbol: '◁',
    name: '理由',
    words: 'because・since（〜なので）・as（〜なので）・now that（今や〜なので）・for（というのは）など。since（〜以来）・as（〜とき・〜ように）の意味のときは付かない',
    means: '結論や出来事の理由・原因を示すところ。because の節は文の前にも後ろにも来る。',
    judge: [
      '◁の付いた節は、主張や出来事を支える根拠として読む。',
      '「なぜ」を問う設問では、◁の付いた節が答えの場所になりやすい。',
    ],
    svoc: 'because・since・as の節は「M副詞節（理由）」「M副詞節（原因）」。主節が結論、M の節がその根拠という関係で読む。for（というのは）は前の節のあとに理由の節をつなぐ語で、for の後ろの節がそのまま理由になる。',
    rules: Object.freeze(['cause-result', 'evidence-backtrack']),
  }),
  Object.freeze({
    id: 'summary',
    symbol: '⬜︎',
    name: '要約・説明',
    words: 'in short・in other words・in conclusion・in summary・to sum up・namely など',
    means: '前の内容を短くまとめたり、別の言葉で言い換えたりするところ。',
    judge: [
      '⬜︎の後ろは、前の内容のまとめ。ここで段落の要旨を確かめる。',
      '前の文が難しくても、⬜︎の後ろの言い換えで意味をつかめる。',
    ],
    svoc: 'in short などは文の M。外して主節の S・V・O を捉えると、まとめの中身が分かる。',
    rules: Object.freeze(['paragraph-map', 'example-restatement']),
  }),
  Object.freeze({
    id: 'add',
    symbol: '◯',
    name: '並列・追加',
    words: 'and・or・also・in addition・moreover・furthermore・besides・not only A but also B など',
    means: '同じ向きの内容を並べたり、付け足したりするところ。',
    judge: [
      '◯の前後は同じ向きの内容。話の向きは変わらないので、速く読んでよい。',
      'and・or は、同じ形のものどうし（名詞と名詞、動詞と動詞、節と節）をつなぐ。何と何を結ぶかを確かめる。',
      'also・in addition・moreover の後ろは、新しい論点の追加。いくつ目の論点かを数える。not only A but also B は B のほうを強めて言う。',
    ],
    svoc: 'and・or で並ぶ要素が、行を分けて1つ目の先頭にそろう。そろった行の頭を見れば、何と何が並ぶかが分かる。',
    rules: Object.freeze(['parallel-shape', 'logic-connectors']),
  }),
  Object.freeze({
    id: 'question',
    symbol: '◇',
    name: '問題提起・問いかけ',
    words: '文末の「?」（Why 〜?・How 〜?・Do you 〜? など）。The question is not whether 〜・It is more useful to ask who 〜 のように文の中に入った問いは、whether・who・what などの問いの語。会話・お知らせの中のふつうの質問や、人に尋ねたことを伝える文には付かない',
    means: '筆者が問いを投げるところ。これから論じることを示す「問題提起」と、答えを書かずに考えさせる「答えを求めない問い」（反語など）の2つの働きがある。',
    judge: Object.freeze([
      '◇が出たら、何を問うているかを日本語で一言にする。その問いが、文章や段落の話題になる。',
      '問題提起は、答えを後ろの文や段落で探す。答えの文が、筆者の伝えたいことになりやすい。',
      '後ろに答えがない問いは、答えを求めない問い。Who would not 〜?（〜しない人がいるだろうか）のような反語は、「だれでも〜する」と反対の意味の言い切りに直して読む。',
      'The question is not whether A の型では、A は筆者が退ける問い。後ろの文で、筆者が立て直した問いを確かめる。',
    ]),
    svoc: '文末の「?」か、文の中の問いの語を◇で囲む。疑問文は、助動詞や be動詞が S の前に出るので、V が2つに分かれることがある。文の中の問いは名詞節で、主節の O や C になる。',
    rules: Object.freeze(['paragraph-map', 'wh-clause']),
  }),
  Object.freeze({
    id: 'example',
    symbol: '（ ）',
    name: '具体例',
    words: 'for example・for instance・e.g.・such as',
    means: '前の主張や説明を、具体的な例で示すところ。',
    judge: [
      '括弧の中は例なので、まず何の例かを前の文から探す。for example の直前の文は、例で支える抽象的な主張であることが多い。',
      '例そのものより、例が支える主張のほうが大切。例は速く読んでよい。',
    ],
    svoc: 'for example の文は、文頭から文末までを大きい括弧で囲む。such as は、such as から例の終わりまでを（ ）で囲む。括弧の外の S と V が主張の骨組み。',
    rules: Object.freeze(['example-restatement', 'reading-mode']),
  }),
  Object.freeze({
    id: 'ref',
    symbol: '二重下線',
    name: '指示語・並べる語',
    words: 'this・that・these・those・it・they・such など（指示語）、first・second・one・another・the other など（並べる語）',
    means: '指示語は前に出た語句や内容を指す。並べる語は、いくつかの点を順に数える。',
    judge: [
      '指示語は、前の文から数（単数・複数）と意味の合う語句や内容を探して、置きかえて読む。',
      'it・they は前の名詞のかたまりを、this・that は前の文や段落の内容全体を指すことも多い。',
      'first・second・finally は論点や手順を数える。one（1つは）・another（別の1つは）・the other（残りの1つは）は、いくつかのものを1つずつ取り上げる。',
    ],
    svoc: '二重下線の語が S や O の中にあることが多い。This が S なら、前の文全体の内容を指すことがある。',
    rules: Object.freeze(['reference-chain', 'paragraph-map']),
  }),
])

export const MARK_GUIDE_KIND_IDS = Object.freeze(MARK_GUIDE_KINDS.map((kind) => kind.id))

export const MARK_READING_STEPS = Object.freeze([
  Object.freeze({
    title: 'トピックセンテンスで、段落の要旨を捉える',
    text: '段落ごとにトピックセンテンス（④では薄い赤の帯が付く）を探し、主節の S と V を先に読む。トピックセンテンスが書かれていない段落は、支える文をまとめて、要旨を自分で一文にする。',
    rules: Object.freeze(['paragraph-map', 'main-clause-skeleton']),
  }),
  Object.freeze({
    title: '◇で、何を問うているかを決めて、答えを後ろで探す',
    text: '文末の「?」や、文の中の whether・who などに◇が付いたら、その問いが話題。答えの文は後ろの文や段落にあることが多い。答えがなければ、反語など、答えを求めない問いとして読む。',
    rules: Object.freeze(['paragraph-map', 'wh-clause']),
  }),
  Object.freeze({
    title: '▷◁で止まり、逆接・譲歩・対比のどれかを決める',
    text: '逆接（but・however）は後ろの節、譲歩（although・It is true that … but）は主節が伝えたいこと。譲歩の節が文の後ろに来ても、重く読むのは主節。対比（on the other hand）は2つを並べるだけなので、どちらが重いかは段落の結論で決める。',
    rules: Object.freeze(['contrast-concession', 'reading-mode']),
  }),
  Object.freeze({
    title: '◁と▷で、原因と結果の向きを確かめる',
    text: '◁の M副詞節（理由）は根拠、▷の後ろは結果・結論。「何が原因で、何が起きたか」を矢印でつなぐ。',
    rules: Object.freeze(['cause-result', 'logic-connectors']),
  }),
  Object.freeze({
    title: '（ ）と◯は支えとして速く読む',
    text: '括弧の中の例と、◯で並ぶ内容は、主張を支える部分。何の例か、何と何が並ぶかだけ確かめて先へ進む。',
    rules: Object.freeze(['example-restatement', 'parallel-shape']),
  }),
  Object.freeze({
    title: '二重下線は、前へ戻って指す内容を探す',
    text: 'this・it・they などは、前の文の名詞のかたまりや節を指す。置きかえて読むと、文と文のつながりが切れない。',
    rules: Object.freeze(['reference-chain', 'noun-boundary']),
  }),
  Object.freeze({
    title: '波線と⬜︎で、筆者の考えとまとめを確かめる',
    text: '波線は筆者が言い切る考え、⬜︎の後ろは前のまとめ。設問に答えるときは、ここから根拠を探す。',
    rules: Object.freeze(['author-stance', 'evidence-backtrack']),
  }),
])

export const TOPIC_SENTENCE_GUIDE = Object.freeze({
  title: 'トピックセンテンス（中心文）',
  text: '段落でいちばん伝えたいことを書いた1文。ほかの文は支える文で、理由（◁）・例（括弧）・付け足し（◯）でトピックセンテンスを支える。④ではトピックセンテンスに赤を付ける。',
  clues: Object.freeze([
    '段落の最初の文か、最後の文',
    'but・however（▷◁）で向きが変わった先の主節の文（対比の on the other hand は2つを並べるだけなので注意）',
    'so・therefore（▷）や in short（⬜︎）で始まる文',
    '問題提起（◇）に答えている文',
    'for example（括弧）の直前の、抽象的な文',
    '段落の中で繰り返し出てくる語を使った文',
  ]),
  note: 'トピックセンテンスは段落の最初の文とは限らない。書かれていない段落もある。',
})

// 長文ごと評論でないとき（トピックセンテンスの台帳の理由の記号 → 代わりに追う点）
export const WHOLE_TEXT_ADVICE = Object.freeze({
  story: '場面や出来事の順と、人物の気持ちの変化を追って読みます。',
  notice: '日時・場所・条件など、案内の中身を整理して読みます。',
  letter: 'だれがだれに何を伝えたいか（お礼・お願い・誘いなど）を捉えて読みます。',
  life: '紹介されている様子や出来事を、順に整理して読みます。',
  question: '問いが何を求めているかを確かめて読みます。',
  chat: 'だれが何を言っているかを、発言ごとに整理して読みます。',
})
