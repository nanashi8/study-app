// 英米の英語教育で使う読み方の道具を、読み始める前の要点のページに出す（requests/2026-12-18-reading-terms-us-uk-review.json）。
// 2026-12-18 利用者「英米の英語教育について入念に調べて、コンテンツの参考資料としながら、読解の要点にコンテンツとして活かせないか見直しなさい。」
// 調べた資料と、どこに活かしたかは docs/reading-us-uk-references.md（画面には出典を出さない決まり）。
// どれも本文の中身に触れない一般の道具で、文章の種類（ジャンル名）に合うものだけを出す。
// genres … 出すジャンル名（src/data/reading-genres.js）。rows … 表（名前・中身）、steps … 手順。
const ALL = Object.freeze(['論説文', '説明文', '随筆', '物語文', '小説', '童話', '案内文', '手紙', 'Eメール'])
const ESSAY = Object.freeze(['論説文', '説明文', '随筆'])
const STORY = Object.freeze(['物語文', '小説', '童話'])

export const READING_STRATEGY_TOOLS = Object.freeze([
  Object.freeze({
    id: 'previewing',
    name: '下見（プレビュー）',
    en: 'previewing',
    genres: ALL,
    text: '本文を読み始める前に、30秒ほどで全体を見わたす読み方です。英米の学校では、タイトル・見出し・最初と最後の段落・太字の語を先に見て、頭の中に地図を作ってから読むと教えます。',
    steps: Object.freeze([
      'タイトルと、文章の種類（ジャンル名）・長さを確かめる',
      '段落がいくつあるかを数え、各段落の最初の文にさっと目を通す',
      '設問がある試験では、設問の文を先に読み、何を探しながら読むかを決める',
      '「この文章は何について、どんな種類の文章か」を一言で予想してから、本文を読み始める',
    ]),
  }),
  Object.freeze({
    id: 'author-purpose',
    name: '筆者の目的',
    en: "author's purpose",
    genres: ALL,
    text: '筆者が何のためにこの文章を書いたかを、読む前に予想し、読みながら確かめます。目的が分かると、どこを重く読むかが決まります。1つの文章が2つの目的をもつこともあります。',
    rows: Object.freeze([
      ['知らせる・説明する（inform・explain）', '説明文・案内文に多い。事実や仕組みを、正確に読み取る'],
      ['説得する（persuade）', '論説文に多い。筆者の主張と、その根拠を分けて読む。事実の中に意見がまぜてあることに注意する'],
      ['楽しませる・伝える（entertain）', '物語・小説・童話・随筆に多い。人物の気持ちの変化や、作者が伝えたいことを読む'],
    ]),
  }),
  Object.freeze({
    id: 'text-structure',
    name: '文章の組み立ての5つの型',
    en: 'text structure',
    genres: ESSAY,
    text: '英米の学校では、説明文・論説文の組み立てを5つの型に分け、型ごとの目印の語で見分けると教えます。最初の段落と目印の語から型の見当をつけると、次に何が来るかを予想しながら読めます。',
    rows: Object.freeze([
      ['説明（description）', 'ある物事の特ちょうや例を並べる。目印：for example・such as・also・in addition'],
      ['順序（sequence）', '時間や手順の順に進む。目印：first・next・then・finally・after that'],
      ['比較・対比（compare and contrast）', '2つの似た点・違う点を示す。目印：both・similarly・however・on the other hand・whereas'],
      ['原因と結果（cause and effect）', 'なぜ起きたか・その結果どうなったかを示す。目印：because・so・therefore・as a result'],
      ['問題と解決（problem and solution）', '問題を示し、その解決と結果を述べる。目印：problem・solution・to deal with・as a result'],
    ]),
  }),
  Object.freeze({
    id: 'claim-evidence',
    name: '主張・根拠・理由づけ',
    en: 'claim, evidence, reasoning',
    genres: Object.freeze(['論説文', '随筆']),
    text: '論説文を、筆者の主張（claim）・それを支える根拠（evidence）・根拠が主張を支える理由（reasoning）の3つに分けて読みます。英米の学校では、根拠が主張に関係しているか、十分かも確かめるよう教えます。',
    steps: Object.freeze([
      '主張：筆者がいちばん伝えたいこと。should・must・I believe や、not A but B の B に出やすい',
      '根拠：主張を支える事実・数字・例・調査の結果',
      '理由づけ：その根拠が、なぜ主張を支えるのかのつながり',
      '譲歩と反論：It is true that A, but B ／ Some people say A. However, B. の型では、A は認める内容、B が筆者の主張',
    ]),
  }),
  Object.freeze({
    id: 'story-summary',
    name: '物語を一文にまとめる型',
    en: 'Somebody, Wanted, But, So, Then',
    genres: STORY,
    text: '英米の学校で物語の要約に使う型です。読みながら、5つの欄を埋めるつもりで読むと、話の筋を取りちがえません。読み終えたら、5つをつないで一文にします。',
    rows: Object.freeze([
      ['だれが（Somebody）', '主人公はだれか'],
      ['何を望み（Wanted）', '主人公は何をしたい・どうなりたいか'],
      ['しかし（But）', 'それをじゃまする問題・できごとは何か'],
      ['そこで（So）', '主人公はどうしたか'],
      ['そして（Then）', '最後にどうなったか・何を学んだか'],
    ]),
  }),
  Object.freeze({
    id: 'context-clues',
    name: '知らない語の意味を前後から推す手がかり',
    en: 'context clues',
    genres: ALL,
    text: '知らない語が出ても止まらず、前後の文にある手がかりから意味を推します。英米の学校では、手がかりを次の5つの型に分けて教えます。',
    rows: Object.freeze([
      ['定義（definition）', 'is・means・called のあとに意味が書いてある'],
      ['言い換え（synonym）', 'or・that is・コンマのあとに、似た意味の語が続く'],
      ['反対（antonym）', 'but・unlike・instead のあとに、反対の意味の語がある'],
      ['例（example）', 'such as・for example のあとの例から、まとめの語の意味を推す'],
      ['推論（inference）', '文や段落全体の流れから、意味を決める'],
    ]),
  }),
])

/** その文章の種類に出す道具。 */
export const readingStrategyToolsFor = (genre) => READING_STRATEGY_TOOLS.filter((tool) => tool.genres.includes(genre))
