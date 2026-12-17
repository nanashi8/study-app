// 英語の長文の①準備に出す「④文型の記号の見方」の解説（2026-12-17 requests/2026-12-17-prep-mark-guide.json）。
// 依頼の原文は台帳にある。中心文（topic sentence）の呼び方は読解ルールの用語の表（READING_TERMS）に合わせる。
//
// MARK_GUIDE_KINDS … ④文型の記号の全9種類。記号の付け方は src/lib/discourse-markers.js と docs/reading-passage-spec.md の9章。
//   symbol  … 画面に出す記号
//   name    … 記号の名前
//   words   … 記号の付く語（見分ける手がかり）
//   means   … 何を表すか
//   judge   … 記号を見たときの判断のしかた（読むときにどうするか）
//   svoc    … ④文型でどう見えるか（主節と M の節の関係など）。画面は「④文型では：」に続けて出す
//   rules   … 使う読解ルール（src/data/reading-rules.js の id）
// MARK_READING_STEPS … ④文型で記号とルールを当てて読む手順。rules は各段で使う読解ルール。
// TOPIC_SENTENCE_GUIDE … 中心文（topic sentence）の見つけ方。

export const MARK_GUIDE_KINDS = Object.freeze([
  Object.freeze({
    id: 'key',
    symbol: '赤',
    name: '中心文',
    words: '評論（説明・意見の文章）の段落に、1文まで付く。段落の最初の文とは限らない',
    means: '段落でいちばん言いたいことを書いた1文（topic sentence）。段落の要旨か筆者の主張を述べる。',
    judge: [
      '段落を読み始めたら、まず赤の文を探して、段落の要旨をつかむ。',
      'ほかの文は、赤の文を支える文（理由・例・数字）として読む。',
      '内容の問題では、赤の文の言い換えが正解の選択肢になりやすい。',
    ],
    svoc: '英文の行の背景が薄い赤になり、波線も引かれる。赤の文は主節の S と V を先に読み、M の節や句は後から足す。',
    rules: Object.freeze(['paragraph-map', 'main-clause-skeleton']),
  }),
  Object.freeze({
    id: 'wavy',
    symbol: '波線',
    name: '筆者の主張・強調',
    words: 'must・should・need to・It is important・What … is・in fact・indeed・not A but B・I believe など',
    means: '筆者が言い切る考えや、強めて言う部分。',
    judge: [
      '波線の部分は筆者の考えなので、設問の根拠の候補として印をつける。',
      'ほかの人の考えの紹介（Some people say など）には引かれない。筆者の考えと分けて読む。',
    ],
    svoc: '語の下に波線が引かれる。should・must は V の一部なので、主節の S と V と合わせて「だれが何をすべきか」をつかむ。',
    rules: Object.freeze(['author-stance', 'evidence-backtrack']),
  }),
  Object.freeze({
    id: 'contrast',
    symbol: '▷◁',
    name: '逆接',
    words: 'but・yet・however（コンマで区切る）・although・though・even though・nevertheless・on the other hand・in contrast など',
    means: '話の流れや主張の向きが変わるところ。',
    judge: [
      '▷◁の前は一般の考えや認める内容、後ろに筆者の言いたいことが来ることが多い。',
      '▷◁が出たら読む速さを落とし、後ろの文の S と V を確かめる。',
    ],
    svoc: 'although・though は「M副詞節（譲歩）」の頭に付く。節の中は認める内容で、主節が言いたいこと。but・however は前と後ろの文をつなぎ、後ろの主節を重く読む。',
    rules: Object.freeze(['contrast-concession', 'reading-mode']),
  }),
  Object.freeze({
    id: 'forward',
    symbol: '▷',
    name: '順接',
    words: 'so・therefore・thus・as a result・for this reason・that is why・then など',
    means: '前の内容から、自然に結果や結論が続くところ。',
    judge: [
      '▷の前が原因・理由、後ろが結果・結論になる。向きを確かめる。',
      '▷の後ろは段落のまとめになりやすい。中心文の候補として読む。',
    ],
    svoc: 'so that の結果の節は「M副詞節（結果）」。therefore・as a result は文の M なので、外して主節の S と V を読む。',
    rules: Object.freeze(['cause-result', 'logic-connectors']),
  }),
  Object.freeze({
    id: 'reason',
    symbol: '◁',
    name: '理由',
    words: 'because・since（〜なので）・as（〜なので）・for（というのは）など',
    means: '前の内容の理由・原因を後ろから足すところ。',
    judge: [
      '◁の後ろは、主張や出来事を支える根拠として読む。',
      '「なぜ」を問う設問では、◁の付いた節が答えの場所になりやすい。',
    ],
    svoc: 'because・since の節は「M副詞節（理由）」「M副詞節（原因）」。主節が結論、M の節がその根拠という関係で読む。',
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
    svoc: 'in short などは文の M。外して主節の S・V・O をつかむと、まとめの中身が分かる。',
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
    ],
    svoc: 'and・or で並ぶ要素が、行を分けて1つ目の先頭にそろう。そろった行の頭を見れば、何と何が並ぶかが分かる。',
    rules: Object.freeze(['parallel-shape', 'logic-connectors']),
  }),
  Object.freeze({
    id: 'example',
    symbol: '（ ）',
    name: '具体例',
    words: 'for example・for instance・e.g.・such as',
    means: '前の主張や説明を、具体的な例で示すところ。',
    judge: [
      '括弧の中は例なので、まず何の例かを前の文から探す。',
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
      'first・another などの並べる語は、いくつの点を数えているかを数えながら読む。',
    ],
    svoc: '二重下線の語が S や O の中にあることが多い。This が S なら、前の文全体の内容を指すことがある。',
    rules: Object.freeze(['reference-chain', 'paragraph-map']),
  }),
])

export const MARK_GUIDE_KIND_IDS = Object.freeze(MARK_GUIDE_KINDS.map((kind) => kind.id))

export const MARK_READING_STEPS = Object.freeze([
  Object.freeze({
    title: '赤の文で、段落の要旨をつかむ',
    text: '段落ごとに赤の文を探し、主節の S と V を先に読む。赤のない段落は中心文が書かれていないので、支える文をまとめて、要旨を自分で一文にする。',
    rules: Object.freeze(['paragraph-map', 'main-clause-skeleton']),
  }),
  Object.freeze({
    title: '▷◁で止まり、向きが変わる後ろを読む',
    text: '▷◁の前は認める内容、後ろが言いたいこと。although の M副詞節（譲歩）は外して、主節を重く読む。',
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
  title: '中心文（topic sentence）',
  text: '段落でいちばん言いたいことを書いた1文。ほかの文は支える文で、理由（◁）・例（括弧）・付け足し（◯）で中心文を支える。④では中心文に赤を付ける。',
  clues: Object.freeze([
    '段落の最初の文か、最後の文',
    'but・however（▷◁）のあとの文',
    'so・therefore（▷）や in short（⬜︎）で始まる文',
    '段落の中でくり返し出てくる語を使った文',
  ]),
  note: '中心文は段落の最初の文とは限らない。書かれていない段落もある。',
})

// 長文ごと評論でないとき（中心文の台帳の理由の記号 → 代わりに追う点）
export const WHOLE_TEXT_ADVICE = Object.freeze({
  story: '場面や出来事の順と、人物の気持ちの変化を追って読みます。',
  notice: '日時・場所・条件など、案内の中身を整理して読みます。',
  letter: 'だれがだれに何を伝えたいか（お礼・お願い・誘いなど）をつかんで読みます。',
  life: '紹介されている様子や出来事を、順に整理して読みます。',
  question: '問いが何を求めているかを確かめて読みます。',
  chat: 'だれが何を言っているかを、発言ごとに整理して読みます。',
})
