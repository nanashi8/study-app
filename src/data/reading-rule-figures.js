// 英語の長文読解ルールを、本文の目印（図形）でどう使うか（requests/2026-12-20-reading-method-with-marks.json）。
// 利用者「英語と現代文の読解方法を各種マーク（図形）の活用を織り交ぜて効率よく学習できるように改訂できないか」。
// 現代文のルールのカードの「図で確認」（src/data/gendai/rule-figures.js）と同じ作り。図形は④文型と同じ形で描く。
//
//   marks   … そのルールで使う目印（READING_FIGURE_MARKS の id）。④文型で同じ目印が見える
//   how     … 図形の使い方（1〜3文）。▷◁ などの記号は画面で図形として描く
//   flow    … 図で確認する手順（→ でつなぐ短い言葉）
//   example … ルールの例文に、本文と同じ図形を重ねたもの（記号{語} で語に重ねる。src/lib/markTextParts.js）
//
// 全30ルールにある（tests/reading-mark-explanations.test.mjs）。つなぎの語の図形に当たらない文法のルールは、
// ④文型の S・V・O・C・M の下線と札、節の（ ）、句の〈 〉をどう使うかを書く（marks は空でよい）。

export const READING_FIGURE_MARKS = Object.freeze({
  contrast: Object.freeze({ label: '逆接', word: 'but' }),
  forward: Object.freeze({ label: '順接', word: 'so' }),
  reason: Object.freeze({ label: '理由', word: 'because' }),
  summary: Object.freeze({ label: '説明・要約', word: 'in short' }),
  add: Object.freeze({ label: '並列・追加', word: 'also' }),
  question: Object.freeze({ label: '問題提起・問いかけ', word: '?' }),
  example: Object.freeze({ label: '例示', word: 'for example' }),
  ref: Object.freeze({ label: '指示語', word: 'this' }),
  wavy: Object.freeze({ label: '強調・筆者の主張', word: 'should' }),
  key: Object.freeze({ label: 'トピックセンテンス', word: 'Topic' }),
})

const figure = (marks, how, flow, example = '') => Object.freeze({ marks: Object.freeze(marks), how, flow: Object.freeze(flow), example })

export const READING_RULE_FIGURES = Object.freeze({
  'paragraph-map': figure(
    ['key', 'contrast', 'summary', 'question'],
    '④文型では、段落のトピックセンテンスに薄い赤の背景が付く。▷◁ の後ろの文や、⬜︎ の後ろの文、◇ の問いに答える文がトピックセンテンスになりやすい。残りの文は、それを支える理由や例として読む。',
    ['トピックセンテンスを見つける', '▷◁・⬜︎ の後ろ、◇ の答えと比べる', '残りは支える文として読む'],
  ),
  'logic-connectors': figure(
    ['add', 'contrast', 'reason', 'forward', 'summary'],
    '接続語には図形が付く。◯ は付け足し、▷◁ は逆向き、◁ は理由、▷ は結果、⬜︎ は言い換え・まとめ。図形の形で前後の関係を先に決め、前後の中身で確かめる。',
    ['図形を見る', '前後の関係を決める', '中身で確かめる'],
    'The route was short; ▷◁{however}, it included many steps.',
  ),
  'contrast-concession': figure(
    ['contrast', 'wavy'],
    '▷◁ を見たら、前を「いったん認めた内容」、後ろを「筆者が重く見る内容」に分けて読む。後ろに 〰{should} のような強く言う所があれば、そこが主張。',
    ['▷◁ を見つける', '前＝いったん認めた内容', '後ろ＝重く読む'],
    '▷◁{Although} the tool was useful, it could not replace clear teaching.',
  ),
  'cause-result': figure(
    ['reason', 'forward'],
    '◁ の後ろが原因、▷ の後ろが結果。Why の設問は原因を聞いているので、◁ の後ろか、▷ の前を答えにする。',
    ['◁ の後ろ＝原因', '▷ の後ろ＝結果', 'Why の答えは原因の側'],
    '◁{Because} the sign was hidden, walkers missed the turn.',
  ),
  'example-restatement': figure(
    ['example', 'summary'],
    '（ ）でくくられた所は例。括弧の前にある、まとめの言葉を探す。⬜︎ の後ろは言い換えなので、例とまとめの言葉を結ぶ手がかりになる。',
    ['（ ）＝例', '前のまとめの言葉を探す', '例をまとめの言葉に置きかえる'],
  ),
  'reference-chain': figure(
    ['ref'],
    '二重下線の語（〓{it}・〓{this} など）を見たら、前の文へ戻り、数と意味が合う中身を探して置きかえる。',
    ['二重下線の語', '前の文で中身を探す', '置きかえて読む'],
  ),
  'author-stance': figure(
    ['wavy', 'contrast', 'question'],
    '〰 は筆者が強く言う所。Some say … のあとに ▷◁ が来たら、前がほかの人の意見、後ろが筆者の考え。◇ の問いは筆者の考えそのものではないので、答えの文を探す。結論を聞く設問は、最後の段落の ▷◁ の後ろと 〰 を見る。',
    ['ほかの人の意見の合図', '▷◁ の後ろ＝筆者の考え', '〰 で言い切りの強さを見る'],
  ),
  'distractor-strength': figure(
    ['contrast', 'forward'],
    '選択肢の all・only・always を、根拠の文の語と比べる。根拠の文は、▷◁ や ▷ の前と後ろを両方とも読んで、本文がどこまで言っているかを確かめる。',
    ['選択肢の強い語', '図形の前後の根拠の文', '本文より強ければ外す'],
  ),
'purpose-first': figure(
    ['key', 'wavy'],
    '文章の種類で、先に見る目印を決める。説明文・論説文はトピックセンテンスと ▷◁ の後ろ、物語は時を表す語と人物の動き、案内文は数字と条件の文を追う。',
    ['タイトルと形式を見る', '種類に合う目印を決める', '目印のある文から読む'],
  ),
  'reading-mode': figure(
    ['contrast', 'forward', 'summary', 'example'],
    '▷◁・▷・⬜︎ のある文でペースを落とす。（ ）でくくられた例は、何の例かだけを捉えて先へ進む。図形のない文が続く所は、主語と動詞だけ押さえる。',
    ['（ ）＝速く', '▷◁・▷・⬜︎＝ゆっくり', '設問の語がある文＝じっくり'],
  ),
  'genre-prediction': figure(
    ['contrast', 'forward', 'key', 'question'],
    '論説文は「紹介 → ▷◁ で問題や限界 → ▷ で対策や結論」と進むことが多い。▷◁ が出たら「ここから筆者の言いたい向き」、▷ が出たら「ここから結果・結論」、◇ が出たら「この後に答えが来る」と先を予想して読む。',
    ['文章の種類', '次に来る図形を予想する', '出た図形で予想を確かめる'],
  ),
  'finite-verb-check': figure(
    [],
    '④文型で V の札が付いた語を数える。and・but・or で並ぶ V は、まとめて一つと数える。それでも V が二つ以上あれば、節の（ ）がその数より一つ少なくあるはず。（ ）の頭の語（that・when・because など）が、二つの V をつないでいる。',
    ['V の札を数える', '（ ）の数と比べる', '（ ）の頭のつなぐ語を確かめる'],
  ),
  'main-clause-skeleton': figure(
    [],
    '④文型の（ ）と〈 〉の中をいったん飛ばして読む。括弧の外に残った S と V の下線が、文全体の骨組み。骨組みを読んでから、括弧の中を戻す。',
    ['（ ）〈 〉を飛ばす', '外の S・V を読む', '括弧の中を戻す'],
  ),
  'svoc-core': figure(
    [],
    '④文型の下線の札を、S → V → O・C の順に読む。M の札は説明なので最後に足す。札の並び（S V O・S V C・S V O C）が、その文の型になる。',
    ['S と V の下線', 'O・C の下線', 'M は最後に足す'],
  ),
  'noun-boundary': figure(
    [],
    'a・the・this・their から、中心の名詞までを一つのまとまりとして読む。④文型では、このまとまり全体に S や O の下線が1本で引かれている。下線の切れ目が、名詞のまとまりの切れ目。',
    ['a・the・their を見つける', '中心の名詞まで読む', '下線1本＝1まとまり'],
  ),
  'parallel-shape': figure(
    ['add'],
    'and・or には ◯ が付く（話の向きを変える but には ▷◁）。◯ の後ろの形（名詞・動詞・句・節）を見て、前にある同じ形の相手を探す。④文型では、並ぶものが縦にそろえて示される。',
    ['◯ を見つける', '後ろの形を見る', '前の同じ形と結ぶ'],
    'Students measured the route ◯{and} checked the signs.',
  ),
  insertion: figure(
    [],
    '二つのコンマやダッシュにはさまれた部分は、④文型では M の札か、前の名詞の言い換えとして示される。はさまれた部分を飛ばして S と V をつなぎ、あとから戻す。',
    ['二つの区切りを見つける', '間を飛ばして S・V をつなぐ', '飛ばした部分を戻す'],
  ),
  'punctuation-map': figure(
    ['summary', 'example'],
    'コロン（:）とダッシュ（—）の後ろは、前の語の中身や例。⬜︎ の付く語（that is・in other words）と同じ働きをする。セミコロン（;）は、前後の二つの文が対になっている合図。',
    ['記号を見つける', '後ろ＝説明・例・対', '前のどの語の説明かを決める'],
  ),
  'that-diagnosis': figure(
    ['ref'],
    '指示語の that には二重下線が付く。二重下線のない that は、節を作る that。④文型の（ ）の頭にあり、（ ）全体が O なら名詞節、名詞の直後で M なら関係詞節か同格。',
    ['二重下線があるか', '（ ）の頭か', '（ ）の札（O・M）を見る'],
  ),
  'wh-clause': figure(
    ['question'],
    'what・how・why・whether で始まる（ ）に、S・O・C の札が付いていれば、（ ）全体が一つの名詞として働いている。（ ）の中は、ふつうの「主語＋動詞」の順に読む。頭の語に ◇ が付いていれば、筆者が問いを立てている所なので、答えを後ろで探す。',
    ['wh の（ ）を見つける', '（ ）の札を見る', '中は S・V の順に読む'],
  ),
  'relative-clause': figure(
    [],
    '名詞の直後の（ ）に「M形容詞節」の札が付いていれば、関係詞節。（ ）から直前の名詞へ矢印を引いて「どんな名詞か」と読む。（ ）の中で欠けている語が、その名詞に当たる。',
    ['名詞の直後の（ ）', '札＝M形容詞節', '（ ）→名詞へつなぐ'],
  ),
  postmodifier: figure(
    [],
    '名詞の後ろの〈 〉（前置詞の句・分詞・不定詞）は、その名詞の説明。英語は核心の名詞を先に言い、説明を後ろに足す。日本語に直すときは、〈 〉を名詞の前へ回す。',
    ['中心の名詞を捉える', '後ろの〈 〉を読む', '名詞の説明として足す'],
  ),
  'infinitive-role': figure(
    [],
    'to＋動詞のまとまりに付いた札で働きを決める。S・O・C の下線なら「〜すること」、名詞の後ろの〈 〉なら「〜するための」、M の札なら「〜するために」などの副詞の働き。',
    ['to＋動詞を見つける', '札・括弧を見る', '働きに合う読み方を選ぶ'],
  ),
  'ing-ed-role': figure(
    [],
    '-ing・-ed の語に V の札があれば述語の一部（進行形・受け身・過去形）。名詞の前後で〈 〉に入っていれば名詞の説明、文頭からコンマまでの M なら分詞構文。札で見分ける。',
    ['-ing・-ed を見つける', 'V の札か、〈 〉か、M か', '働きを決めて読む'],
  ),
  'passive-active': figure(
    [],
    'be＋過去分詞に V の札が付いていれば受け身。S の下線の語が「される側」。by の〈 〉があれば「する側」なので、それを主語にして言い直すと、だれが何をしたかがはっきりする。',
    ['be＋過去分詞の V', 'S＝される側', 'by の〈 〉＝する側'],
  ),
  'comparison-pairs': figure(
    [],
    'than・as の前後で、比べている二つにマーク（A・B）を付ける。than の後ろは、前と同じ語句がはぶかれやすいので、前の文の形を写して補う。比べる点は、-er・more・as の付いた語。',
    ['比べる二つに A・B', '比べる点の語', 'than の後ろを補う'],
  ),
  'negation-scope': figure(
    [],
    'not・never・few・little を丸で囲み、後ろの all・every・always・both と組になっていないかを見る。組なら「全部が〜というわけではない」。not A but B の形は、but の後ろ（B）が伝えたいこと。',
    ['否定の語を囲む', '後ろの all・always を探す', '全部の否定か、一部の否定か'],
  ),
  'unknown-word-context': figure(
    ['summary', 'example', 'contrast'],
    '知らない語のまわりの図形を使う。⬜︎ の前後は同じ意味、（ ）の中はその語の例、▷◁ の前後は反対の意味。図形がなければ、④文型の札（S・V・O）から品詞を決め、前後の文で意味をしぼる。',
    ['まわりの図形を見る', '⬜︎＝同じ・（ ）＝例・▷◁＝反対', '文に当てはめて確かめる'],
  ),
  'evidence-backtrack': figure(
    ['reason', 'forward', 'ref'],
    '設問のたずね方で、本文で探す図形を決める。Why は ◁ の後ろか ▷ の前、結果を聞く設問は ▷ の後ろ、指す内容は二重下線の語の前の文。正解は本文の言い換えなので、同じ語ではなく同じ中身を探す。',
    ['設問のたずね方', '探す図形を決める', '図形の前後で言い換えを確かめる'],
  ),
  'repair-monitor': figure(
    ['contrast', 'ref'],
    '話が合わなくなったら、手前の図形に戻る。▷◁ を読み落としていないか（向きが逆になる）、二重下線の語の中身を取りちがえていないか、否定の語を落としていないかを、その順に確かめる。',
    ['合わない文にマーク', '手前の ▷◁・二重下線・否定に戻る', '読み直して確かめる'],
  ),
})

// ルールの例文に、本文の④文型と同じ図形を重ねたもの（記号{語} で語に重ねる）。図形の付く語がない例文は、もとの例文のまま出す。
export const READING_RULE_EXAMPLE_MARKS = Object.freeze({
  'reading-mode': 'The first plan was cheap. ▷◁{However}, 〓{it} was not safe.',
  'paragraph-map': 'Some people say homework is useless. ▷◁{However}, short homework helps students remember lessons. In one study, students who reviewed for ten minutes remembered more.',
  'example-restatement': 'The guide added landmarks, （{such as a red bridge and a stone tower}）.',
  'reference-chain': 'The team changed the map. 〓{This} improvement helped families.',
  'unknown-word-context': 'The material was durable; 〓{it} remained useful for many years.',
  'author-stance': 'The evidence suggests that the policy may help, ▷◁{but} 〓{it} is not a complete solution.',
  'comparison-pairs': 'The longer route was safer than the shorter 〓{one}.',
  'evidence-backtrack': 'Question: Why was the route changed? Text: 〓{It} included many unsafe steps.',
})
