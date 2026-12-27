// 長文ごとの講師の解説と文の役割（requests/2026-12-18-reading-key-points-guides.json）。
// 2026-12-18 利用者「読解方法は一流予備校・塾の講師として解説しなさい。」「トピックセンテンスに以外に英米の英語教育で採用されている
//   読解方法も取り入れてなんとかセンテンスとして読解力向上のために一流予備校・塾の講師として解説しなさい。」
// 英語の長文99本を1本ずつ本文と設問を読んで書いた。points と roles の数字は本文の何文目か（1から）。
// lead … 読む前に決めること（要点のページに出す。話の中身・出来事・結末・主張・答え・本文の文には触れない。
//   requests/2026-12-18-reading-key-points-no-spoiler.json）
// points … [文番号, どこで止まり何に気づくか]（④文型のその文の下に出す）、exam … 設問の根拠の探し方とひっかけ（⑥問題で答えたあと）
// restates … [言い換えた文, もとの文, どう言い換えたか]（論説文・説明文・随筆。④文型に出す。ない長文は空）
// roles … [文番号, 役割]（役割の名前と説明は src/data/reading-instructor-guide.js の SENTENCE_ROLES）
// 書きかえたら node scripts/reading-instructor-review.mjs --stamp で読んだ記録を押し直す。
export const READING_INSTRUCTOR_NOTES = Object.freeze({
  p_5_lost_notebook: Object.freeze({
    lead: '3段落・9文の短い物語文です。物語は「いつ・だれが・何に困り・どうなったか」の順に追います。On Monday・After lunch・Then のような時を表す語にマークを付け、場面が変わる所で一度止まって、主人公の気持ちを確かめながら読みましょう。',
    points: Object.freeze([
      Object.freeze([5, 'After lunch で場面が変わり、「ノートが見つからない」という事件が起きます。物語はここから動くので、ここで一度止まって「何が困ったことか」を確かめましょう。']),
      Object.freeze([7, 'Then のあとで問題が解決します。どこで見つかったか（near the classroom door）は、設問でそのまま聞かれる場所です。前置詞のまとまりごと覚えておきましょう。']),
      Object.freeze([9, 'because（◁）のうしろが、うれしい理由です。理由を聞く設問は、because の後ろをそのまま答えにすればよい、というのが基本の型です。']),
    ]),
    exam: '設問は3つとも、本文の1文をそのまま言い換えた答えです。Why と聞かれたら because の文を、Where と聞かれたら場所を表すまとまりを探して戻る、と決めておけば迷いません。',
    roles: Object.freeze([[1, 'setting'], [5, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  p_5_school_open_day: Object.freeze({
    lead: '3段落の案内文です。案内文は上から全部を覚える文章ではありません。読む前に「何の案内か・いつ・どこで・何を持っていくか」の4つを探すと決め、時刻の語と Please で始まる文にマークを付けながら読みます。',
    points: Object.freeze([
      Object.freeze([3, 'First は、予定の1つ目の目印です。案内文は First → At ten → After that → At one と時間の順に並ぶので、時刻と行うことを組にして読みましょう。']),
      Object.freeze([6, 'Please で始まる文は、読み手へのお願いです。案内文では「持ってくる物・してほしいこと」がここに入り、設問でほぼ必ず聞かれます。']),
      Object.freeze([9, 'if you have any questions は、「質問があれば」という条件です。どこでだれに聞くか（a teacher near the front door）まで、ひとまとまりで答えます。']),
    ]),
    exam: '案内文の設問は「時刻・場所・持ち物」の3つがほとんどです。本文の Please の文と時刻の語に先にマークを付けておくと、聞かれたときにすぐ戻れます。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [6, 'request'], [9, 'request']]),
  }),
  p_5_weather_field_trip: Object.freeze({
    lead: '3段落の案内文です。予定を伝える文章では、ふつうの予定と、条件で変わる予定を分けて読むのが大切です。If で始まる文が出てきたら止まり、どの予定の話なのかを確かめましょう。',
    points: Object.freeze([
      Object.freeze([3, '持ち物が and でならんでいます（a hat, a notebook, and some water）。and が結ぶものは同じ形、ここでは名詞が3つです。and の後ろの some water まで、3つとも持ち物です。']),
      Object.freeze([8, 'If it rains と instead が出たら、予定が入れかわる目印です。ここから先は「雨の日の予定」なので、前の動物園の予定とまぜないことが大切です。']),
      Object.freeze([10, '最後の文に、いつ最終の予定が出るかが書いてあります。案内文は最後に「問い合わせ・最終のお知らせ」を置くことが多いので、最後の文は必ず読みましょう。']),
    ]),
    exam: '「雨の日は何をするか」の設問では、動物園の予定（ペンギンを見る など）を選ぶひっかけが出ます。If it rains の文に戻って、instead のうしろを答えましょう。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [8, 'transition'], [10, 'concluding']]),
  }),
  p_5_hot_summer_school: Object.freeze({
    lead: '学校の様子を紹介する短い説明文です。主張の1文を探すより、「何が困りごとで、どんな工夫がいくつあるか」を数えながら読みます。工夫が出てくるたびに、番号をつけるつもりで区切りましょう。',
    points: Object.freeze([
      Object.freeze([1, 'hotter than before は比べる形で、「前より暑い」という問題を最初に示しています。このあとの文はすべて、この問題への工夫として読めます。']),
      Object.freeze([3, 'カーテンの役目がこの文に書かれています。「なぜカーテンを付けたか」と聞かれたら、この文の stop strong sunlight を答えにします。']),
      Object.freeze([7, 'If で条件が示され、そのあとに do not run outside と打ち消しが続きます。条件と、そのときにしないことを組で読みましょう。not がどこにかかるかを取りちがえると逆の意味になります。']),
    ]),
    exam: '工夫が4つ（カーテン・植物・温度の確認・図書室）ならんでいるので、設問がどの工夫を聞いているかを先に決めてから本文に戻ります。最後の文の the most は「いちばん人気」を聞く設問の根拠です。',
    roles: Object.freeze([[1, 'thesis'], [3, 'supporting'], [7, 'supporting'], [10, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  p_4_library_event: Object.freeze({
    lead: '5段落の案内文です。最初の段落でいつも行われる催しの説明、そのあとで今回の中身、という順に進むのが案内文の型です。時刻・持ち物・注意の3つを探し、but や so のあとで止まって条件を確かめます。',
    points: Object.freeze([
      Object.freeze([3, 'This month で、毎月の説明から今月の話に切りかわります。今月のテーマ（local history）は、内容を聞く設問の中心になります。']),
      Object.freeze([7, 'so（▷）の前が理由、後ろが結果です。紙とのりを図書館が用意する → だから家族は道具を持ってこなくてよい、という流れです。持ち物の設問で、のりを選ばせるひっかけになります。']),
      Object.freeze([10, 'do not have to pay と but they should bring a pencil の組です。but（▷◁）の後ろが本当に伝えたいこと、つまり持ち物は鉛筆です。']),
    ]),
    exam: '「何を持っていくか」は but の後ろの鉛筆、「なぜ早く来るか」は because の後ろの部屋が広くないこと、と目印の後ろに答えがあります。最後の問い（主な内容）は、毎月のイベント＋今月のテーマの両方を含む選択肢を選びます。',
    roles: Object.freeze([[1, 'purpose'], [3, 'transition'], [10, 'request'], [13, 'concluding']]),
  }),
  p_4_bicycle_safety: Object.freeze({
    lead: '4段落の案内文で、曜日ごとに段落が分かれています。曜日と行うことを表にするつもりで読みます。can と cannot が並ぶ文は「できること・できないこと」の区別なので、必ず止まりましょう。',
    points: Object.freeze([
      Object.freeze([6, 'because（◁）の後ろが、ライトを付ける理由です。「暗くなると運転手が気づかないかもしれない」の may not は、言い切らない言い方です。設問の選択肢でも同じ弱さの言い方を選びます。']),
      Object.freeze([9, 'can repair と cannot replace の対比が but（▷◁）でつながれています。「できること」と「できないこと」を逆に覚えると、NOT を聞く設問で必ず落とします。']),
      Object.freeze([13, '最後の文は町の考え、つまり週間の目的です。案内文でも、最後に目的が書かれることがあります。目的を聞く設問はここが根拠です。']),
    ]),
    exam: 'What can the workers NOT do? のように NOT が大文字の設問は、本文の cannot の文に戻ります。正解は本文の cannot の後ろで、can の後ろ（小さな修理）はひっかけです。',
    roles: Object.freeze([[1, 'purpose'], [6, 'supporting'], [12, 'request'], [13, 'concluding']]),
  }),
  p_4_emergency_map: Object.freeze({
    lead: '4段落の説明文で、パラグラフリーディングが使えます。各段落のトピックセンテンス（④文型で薄い赤の帯が付く文）を探して段落の話題を一言にし、so や Because の文で「何が理由で、どうしたか」を矢印でつなぎながら読みます。',
    points: Object.freeze([
      Object.freeze([2, '第1段落の1文目は背景（大雨で道に水があふれる）で、伝えたいことは2文目の「安全な地図を作ることにした」です。背景の文を読み流し、トピックセンテンスで段落の話題を捉えます。']),
      Object.freeze([5, 'so（▷）の前が理由（水がすぐ上がる）、後ろが対策（別の道に印を付けた）です。理由と対策の組は、Why を聞く設問の定番です。']),
      Object.freeze([14, 'Because で始まる文は、理由が前に来る形です。毎年春に確かめ直す理由は「道や建物は変わるから」です。文の最後まで読んでから、理由の部分に戻りましょう。']),
    ]),
    exam: '設問はほぼ段落の順に1問ずつです。各段落のトピックセンテンスで「その段落に何が書いてあるか」を捉えておくと、設問ごとに戻る段落がすぐ決まります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  p_4_school_solar_roof: Object.freeze({
    lead: '4段落の説明文です。段落ごとに話題が変わるので、トピックセンテンスで「この段落は何の話か」を先に決めてから読みます。but の前と後ろで、思いこみと本当のことが入れかわる所に注意しましょう。',
    points: Object.freeze([
      Object.freeze([7, 'but（▷◁）の前は「生徒の思いこみ（こわれた）」、後ろが「本当の理由（天気）」です。but の後ろを取ることで、6月に数字が下がった理由の設問が解けます。']),
      Object.freeze([11, 'because（◁）の後ろ「体育館の明かりはまだついていた」が、家族が来た理由です。そのまま設問の答えになります。']),
      Object.freeze([12, 'The panels do not solve every problem. は、ここから「限界」の段落に入るという宣言です。前の段落までのよい話から、向きが変わる場所なので止まりましょう。']),
    ]),
    exam: '「パネルの限界」を聞く設問では、前の段落の非常時の話を選ぶひっかけがあります。12文目のトピックセンテンスで段落の向きが変わったことを捉えていれば、13文目に戻れます。',
    roles: Object.freeze([[2, 'thesis'], [7, 'supporting'], [12, 'transition'], [15, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  p_3_school_garden: Object.freeze({
    lead: '5段落の説明文で、活動の記録を時間の順に追う文章です。At first・After that・In June のような時の目印で区切り、段落ごとのトピックセンテンスをつなぐと全体の流れになります。but が出たら、前と後ろのどちらが本当に伝えたいことかを決めます。',
    points: Object.freeze([
      Object.freeze([2, 'At first ... but soon の形は、「最初の思いこみ」と「実際」の対比です。but（▷◁）の後ろの「植物には注意深い世話がいる」が、この段落で伝えたいことです。']),
      Object.freeze([9, 'but の前は生徒の案（強い薬をまく）、後ろが先生の提案（まず安全な方法を調べる）です。どちらが採用されたかは、次の10・11文目で確かめます。']),
      Object.freeze([16, '最後の段落のトピックセンテンスが、文章全体の主張にあたります。「環境を守ることは毎日の小さな行動から始められる」は、学んだことを聞く設問の根拠です。']),
    ]),
    exam: '最後の設問（学んだこと）は、16文目の言い換えを選びます。本文にない大きな話（地球全体の問題 など）を含む選択肢は、言いすぎのひっかけです。',
    roles: Object.freeze([[6, 'transition'], [10, 'supporting'], [16, 'thesis'], [18, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  p_3_lunch_food_waste: Object.freeze({
    lead: '5段落の説明文です。説明文には「問題 → 調べる → 手を打つ → 結果 → 分かったこと」と進む型がよくあります。最初の段落を読んだら、この型に当てはまるか見当をつけ、段落ごとのトピックセンテンスで確かめながら読みましょう。',
    points: Object.freeze([
      Object.freeze([5, 'while は、2つのグループの意見を比べる目印です。年下の生徒は「多すぎる」、年上の生徒は「もっとほしい」。全員に同じ量では合わない、という結論の伏線です。']),
      Object.freeze([7, '調べてわかったことが when の節で限定されています。「全員が同じ大盛りをもらった日」に食べ残しが最も多い、という条件まで読み取ることが大切です。']),
      Object.freeze([14, 'does not require one perfect rule は、打ち消しで主張を示す形です。「完全な1つのルールはいらない」の裏にある「情報と選べる道があればよい」（15文目）までが主張です。']),
    ]),
    exam: '「いつ食べ残しが最も多かったか」は7文目の when の節が根拠です。「昼食が少ない日」など、反対向きの選択肢に注意しましょう。教訓の設問は14・15文目の2文をまとめた選択肢が正解です。',
    roles: Object.freeze([[5, 'supporting'], [8, 'transition'], [14, 'thesis'], [17, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([15, 8, '第8文の「2つの大きさの皿を選べるようにする」という具体的な工夫を、第15文で「分かりやすい情報と、役に立つ選び方を与える」と一般的な言い方に言い換えています。']),
    ]),
  }),
  p_3_multilingual_town_guide: Object.freeze({
    lead: '5段落・21文の説明文で、何かを作り上げる過程を追う文章です。手順の順番（Before・Next など）と、途中で見つかる問題、その直し方を組にして読みます。最後の段落のトピックセンテンスは、文章全体のまとめとして必ず精読します。',
    points: Object.freeze([
      Object.freeze([8, 'therefore（▷）は、前の段落の調査の結果を受けた結論です。instead of listing every famous place は「名所をすべて並べる代わりに」で、何を選ばなかったかまで読み取りましょう。']),
      Object.freeze([14, 'but の後ろ「通りの名前だけで示した曲がり角を見落とした」が問題点です。次の16文目で、その問題にどう手を打ったかを確かめます。問題と対策の組は設問の定番です。']),
      Object.freeze([20, 'requires more than replacing words は「言葉を置きかえる以上のことが必要」です。次の21文目の It also requires で、何が必要かが具体的に書かれます。2文まとめて主張です。']),
    ]),
    exam: '最後の設問（よい翻訳について）は、20・21文目をまとめた選択肢です。「言葉を正しく置きかえること」だけの選択肢は、本文が否定した内容なのでひっかけです。',
    roles: Object.freeze([[8, 'supporting'], [13, 'transition'], [20, 'thesis'], [21, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([21, 20, '第20文の「言葉を置きかえる以上のことが必要」を、第21文で It also requires ... と受けて、必要なことの中身（読み手が場面ごとに何を必要とするかを思いえがくこと）に言い換えています。']),
    ]),
  }),
  p_3_ai_class_rules: Object.freeze({
    lead: '5段落の説明文で、いろいろな立場の意見が出てきます。だれの意見かを区別しながら読むのがこの文章のポイントです。Instead・but・therefore の後ろで止まり、最後の段落で筆者がどの考えでしめくくるかを確かめましょう。',
    points: Object.freeze([
      Object.freeze([6, 'Instead は、前の文の「禁止したくない」を受けて、代わりに何をしたかを示します。設問で What did the school do instead of ...? と聞かれたら、この文がそのまま答えです。']),
      Object.freeze([13, 'but（▷◁）の前「速く終わった」はよい点、後ろ「文が大まかすぎた」は問題点です。実験の結果を聞く設問では、両方を含む選択肢が正解になります。片方だけの選択肢は不十分です。']),
      Object.freeze([25, '最後の文は先生の言葉で、文章全体のしめくくりです。「情報を見分けることを学ぶのが本当の力だ」が主張で、AIの使い方そのものより大きな話になっている点を捉えましょう。']),
    ]),
    exam: '23・24文目は、生徒の反対意見と賛成意見を並べただけで、筆者の結論ではありません。意見を並べた文を主張と取りちがえるのが定番のひっかけです。主張は最後の先生の言葉です。',
    roles: Object.freeze([[6, 'transition'], [13, 'supporting'], [16, 'transition'], [25, 'thesis']]),
    restates: Object.freeze([
    ]),
  }),
  p_pre2_museum_volunteers: Object.freeze({
    lead: '6段落の論説文です。トピックセンテンスは段落の最初の文とは限りません。However や as well のような目印で話の向きが変わる所を探し、「だれにとって、どんな点が書かれているか」を段落ごとに整理します。',
    points: Object.freeze([
      Object.freeze([7, 'so（▷）の後ろが、答えが分からないときの対応です。「分からないと認め、職員に聞く」。次の8文目は、その対応がなぜよいかの理由づけです。']),
      Object.freeze([9, 'However（▷◁）の前は「仕事は楽ではない」、後ろが「責任感が身につく」です。苦労を認めたうえで、本当に言いたいよい点を後ろに置く形で、この段落では、筆者の評価は However の後ろにあります。']),
      Object.freeze([13, 'For the museum で、利点の話が生徒から博物館へ移ります。as well は「〜もまた」なので、ここから2つ目の利点が始まると分かります。段落の切れ目を読む大事な目印です。']),
    ]),
    exam: '「博物館は生徒の見方をどう使っているか」は、16〜18文目のラベルの書き方と質問の記録が根拠です。13文目のトピックセンテンスで段落の話題を捉え、具体的な文に戻って答えを決めます。',
    roles: Object.freeze([[9, 'transition'], [13, 'transition'], [14, 'supporting'], [19, 'thesis']]),
    restates: Object.freeze([
      Object.freeze([19, 10, '第10文の「博物館は学校・店・公園など地域の多くの所とつながっている」を、第19文で「人と人との関係を強くする」と、より大きな言い方に言い換えています。']),
    ]),
  }),
  p_pre2_later_school_start: Object.freeze({
    lead: '5段落の論説文で、賛成と反対の両方の材料が出てきます。片方だけの立場で読み進めると、最後の主張を取りちがえます。however が文の途中に入る所で止まり、最後の段落の not の文で筆者の立場を確かめましょう。',
    points: Object.freeze([
      Object.freeze([7, 'although は「〜だけれども」で、出席と気分はよくなった、ただし成績はすぐには上がらなかった、という制限つきの結果です。設問の正解は、この制限まで含んだ選択肢です。']),
      Object.freeze([8, 'however（▷◁）が文の途中に入り、利点の段落から課題の段落へ向きが変わります。文の途中の however も、文頭と同じように段落の向きを変える目印です。']),
      Object.freeze([18, 'It is that ... は、17文目の「いちばん強い主張は何か」の答えです。17文目の not（1つの時刻を求めるのではない）と組にして、「証拠を真剣に受け止めること」が主張だと読みます。']),
    ]),
    exam: '主張を聞く設問で「すべての学校が始業を遅らせるべきだ」を選ぶのが、いちばん多い失点です。17文目がその考えをはっきり打ち消しています。結論は18〜20文目の「証拠を使い、地域に合う計画を見直し続ける」です。',
    roles: Object.freeze([[8, 'transition'], [12, 'supporting'], [18, 'thesis'], [20, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([20, 14, '第14文の「時計を変えるだけでは完全な解決にならない」を、第20文で「慎重に変え、定期的に見直すほうが役に立つ」と、前向きな言い方に言い換えています。']),
    ]),
  }),
  p_pre2_phone_free_focus: Object.freeze({
    lead: '6段落・24文の論説文で、実験の手順と結果を説明する部分が長い文章です。手順の細かい所は速く読み、結果と、その結果をどう評価しているかで止まります。not A but B の形の文は、B の側が筆者の伝えたいことです。',
    points: Object.freeze([
      Object.freeze([11, 'This は前の10文目（比べるグループを最後に明かした）を指します。指示語が出たら必ず前に戻り、何を指すかを確かめます。「期待だけで答えが変わる」のを防ぐ、が理由です。']),
      Object.freeze([13, 'but の後ろ「少し多く答えただけを、深い学びの証拠とはしなかった」は、筆者が結果を言いすぎないようにしている部分です。「大きな効果があった」と言い切る選択肢は、言いすぎのひっかけです。']),
      Object.freeze([24, 'not simply A but B の形で、A（スマホを取り上げる）を打ち消し、B（集中を守る習慣を身につける）が主張です。not の後ろは否定された考えなので、正解にはなりません。']),
    ]),
    exam: '最後の設問は24文目と20文目をまとめた選択肢が正解です。「スマホを禁止すれば集中できる」は、本文が限界を示した考えなので選びません。',
    roles: Object.freeze([[12, 'supporting'], [14, 'transition'], [18, 'transition'], [24, 'thesis']]),
    restates: Object.freeze([
      Object.freeze([24, 20, '第20文の「通知を減らすことは集中を助けるが、分かりやすい授業の代わりにはならない」を、第24文で「スマホを取り上げるだけでなく、集中を守る習慣を作る」と言い換えています。']),
    ]),
  }),
  p_pre2_crowded_town_tourism: Object.freeze({
    lead: '5段落の説明文で、課題解決の型（問題 → 調べる → 手を打つ → 結果）で進みます。However で向きが変わる所と、first・then のような手順の目印にマークを付け、最後の段落でだれの言葉でしめくくられるかに注目します。',
    points: Object.freeze([
      Object.freeze([4, 'because（◁）の後ろが、店が観光客を歓迎した理由です。「若い家族が町を出ていった」という、町の事情を示す理由に注意しましょう。']),
      Object.freeze([11, 'first は手順の1つ目です。町はまず人数を数え、そのあとでバスを増やしました（13文目の then）。順番を聞く設問は、first と then の目印で答えます。']),
      Object.freeze([24, '最後の町長の言葉が、文章全体の主張です。「観光は、そこで毎日暮らす人の役に立たなければならない」。ここまでの手立ては、すべてこの考えを具体的にしたものです。']),
    ]),
    exam: '「店の主人が料金に反対した理由」は18文目の because の後ろです。料金の目的（掃除・トイレ・翻訳）を選ばせるひっかけがあるので、だれの意見かを確かめてから答えましょう。',
    roles: Object.freeze([[6, 'transition'], [10, 'transition'], [12, 'supporting'], [24, 'thesis']]),
    restates: Object.freeze([
    ]),
  }),
  p_pre2_pond_comeback: Object.freeze({
    lead: '5段落・25文の説明文です。原因を調べて手を打つ過程を追う文章なので、「原因は何か」が分かる文で必ず止まりましょう。so の前が理由、後ろが結果、と矢印で結びながら読みます。',
    points: Object.freeze([
      Object.freeze([7, '池が汚れていたのではなく（6文目）、昔に放した外国の魚が原因だった、と明かされます。思いこみを打ち消して本当の原因を示す流れで、トピックセンテンスはここです。']),
      Object.freeze([10, 'so（▷）の前「天敵がいない」が理由、後ろ「数が急に増えた」が結果です。Why の設問は、so の前の部分を答えにします。so の後ろを選ぶひっかけに注意しましょう。']),
      Object.freeze([24, 'it is much harder to protect ... than to damage ... は比べる形です。「守るほうが壊すよりずっと難しい」という生徒の考えが、学んだことを聞く設問の根拠です。']),
    ]),
    exam: '「調査を続ける理由」は18文目（先生の説明）と19文目の therefore を組にして答えます。therefore の文だけを見ても理由は書いていないので、前の文に戻るのがコツです。',
    roles: Object.freeze([[10, 'supporting'], [16, 'transition'], [24, 'thesis'], [25, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([24, 18, '第18文の「傷ついた住みかが落ち着くには何季節もかかる」を、第24文で「守ることは壊すことよりずっと難しい」と、比べる形に言い換えています。']),
    ]),
  }),
  p_pre2_green_umbrella: Object.freeze({
    lead: '5段落・28文の物語です。気持ちを表す語（embarrassed・shame・relief）で止まり、「なぜその気持ちになったか」を前後の文から見つけながら読みましょう。',
    points: Object.freeze([
      Object.freeze([8, 'too embarrassed to visit は「気まずすぎて行けない」です。not はありませんが、店に行っていないことを読み取ります。次の文の遠回りも、この気持ちから出た行動です。']),
      Object.freeze([13, 'not angry but worried は「怒っているのではなく、心配している」です。but の後ろが弟の伝えたいことで、ミナの考えが変わるきっかけになります。']),
      Object.freeze([20, 'had hoped は過去完了で、店で会う前からずっと願っていたことを表します。19文目の「ほっとした」の理由がここにあります。']),
    ]),
    exam: 'できごとの順を聞く設問は、The next morning・After a week・On Saturday・Two months later と時の語に印を付けて並べます。気持ちの変化を聞く設問は、15文目までと16文目からを分けて答えます。',
    roles: Object.freeze([[1, 'setting'], [8, 'problem'], [15, 'climax'], [28, 'resolution']]),
  }),
  p_2_river_day_messages: Object.freeze({
    lead: '4段落・28文で、お知らせ・メール・返事・変更のお知らせの四つの文書が並びます。段落ごとに「だれが書いたか」を確かめ、グループA・B・Cの条件を表にしながら読みましょう。',
    points: Object.freeze([
      Object.freeze([4, 'must be at least twelve years old が条件です。at least は「少なくとも」なので、12歳はふくみ、10歳のソウタは入れません。11文目を読んだら、ここへ戻ります。']),
      Object.freeze([19, 'therefore（▷）の前の18文目が理由、後ろが提案です。ダニエルがグループCをすすめたのは、ソウタの年齢と長靴の大きさのためです。']),
      Object.freeze([25, '初めのお知らせからの変更です。instead of の後ろの the bank が、もとの場所です。グループBが5月に集まらないことも、ここで分かります。']),
    ]),
    exam: '複数の文書を使う設問は、一つの段落だけでは答えが出ません。選択肢ごとに、条件は第1段落、家族の事情は第2・3段落、変更は第4段落、と戻る場所を決めて確かめます。',
    roles: Object.freeze([[1, 'purpose'], [7, 'request'], [19, 'supporting'], [24, 'transition']]),
  }),
  p_pre2plus_library_draft: Object.freeze({
    lead: '7段落・26文の文章で、意見文の下書きと、先生の四つの助言からできています。First・Second・Third で理由を数え、助言を読んだら、下書きの何番目の文のことかを必ず戻って確かめましょう。',
    points: Object.freeze([
      Object.freeze([5, 'I believe that … が、この下書きの主張です。for three reasons と数を予告しているので、First・Second・Third を目印に三つの理由を拾います。']),
      Object.freeze([13, 'If … closed は、今の事実とちがう仮定です。「もっと遅くまで開いていれば、相手が見つかるだろう」という、この段落の本当の理由がここにあります。']),
      Object.freeze([22, 'describes a fact but does not give a reason は「事実を述べているだけで、理由を示していない」。10文目を、開館時間を延ばすとよい理由が分かる文に直せばよいと読み取ります。']),
    ]),
    exam: '文を入れる設問は、入れる場所の前の文と後ろの文を両方読み、it や they が指すものと話の向きが合うかで選びます。トピックセンテンスを直す設問は、その段落の全部の文をまとめているかで決めます。',
    roles: Object.freeze([[5, 'thesis'], [6, 'supporting'], [19, 'concluding'], [20, 'transition']]),
    restates: Object.freeze([
      Object.freeze([19, 5, '第5文の「週末にもっと長く開いているべきだ」という主張を、第19文で「週末の開館時間を変えるべきだ」と、結びで言い換えています。']),
    ]),
  }),
  p_pre2plus_homework_views: Object.freeze({
    lead: '5段落・27文で、3人の意見をくらべる文章です。段落ごとに「賛成・反対」「根拠」「どうしたいか」の三つを書き出し、最後の段落で同じ点とちがう点を確かめましょう。',
    points: Object.freeze([
      Object.freeze([10, 'admits that … で一部を認め、but の後ろの doubts that … で反対の理由を述べています。先生が宿題の量は多いほうがよいと考えている、と読まないように注意します。']),
      Object.freeze([16, 'matters less than は「…ほど大切ではない」です。量より出す時期のほうが大切だ、という順に読みます。リー博士の意見の中心はここです。']),
      Object.freeze([22, 'None of them … は「3人のうちのだれも〜ない」です。3人が同じ考えを持つのはこの点で、「3人とも賛成していること」を聞く設問の根拠になります。']),
    ]),
    exam: '「だれの意見か」を聞く設問は、選択肢の内容が本当でも、別の人の意見なら不正解です。選択肢ごとに、ハルカ・オカダ先生・リー博士のどの段落にあるかを確かめてから選びます。',
    roles: Object.freeze([[3, 'supporting'], [10, 'supporting'], [16, 'supporting'], [21, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([22, 10, '第10文の「宿題が多すぎるのは害になる」というオカダ先生の考えを、第22文で「生徒を眠らせないほど長い宿題に賛成する人は、1人もいない」と、3人に共通する考えとして言い換えています。']),
    ]),
  }),
  p_pre2_morning_market: Object.freeze({
    lead: '5段落・29文の説明文で、短い文が多い文章です。段落ごとのトピックセンテンスが話題の切りかわりを予告しているので、まずそこを読み、明るい面と苦労の面のどちらの段落かを分けながら進みます。',
    points: Object.freeze([
      Object.freeze([8, 'therefore（▷）は、前の文（農家の名前のカードがある）を受けた結果です。「だから客は土や水や収穫について聞ける」。聞ける内容は、and でつながれた3つの名詞です。']),
      Object.freeze([20, '雨の多い気候では客が少なく、売り手が損を自分で負う、という厳しい面です。but などの目印がなくても、段落のトピックセンテンス（18文目）が「お金がいちばん大変」と予告しています。']),
      Object.freeze([29, '最後の文が主張で、「市場は人を集め、品物は2番目」です。28文目の「大きな利益より着実な成長」と2文で、生産者が大事にしていることを示しています。']),
    ]),
    exam: '「生産者がいちばん大事にしていること」は、28・29文目をまとめた選択肢が正解です。第2段落の値段や品質の話は客から見た評価なので、生産者の考えを聞く設問ではひっかけになります。',
    roles: Object.freeze([[9, 'supporting'], [12, 'transition'], [18, 'transition'], [29, 'thesis']]),
    restates: Object.freeze([
      Object.freeze([29, 27, '第27文の「日曜日の朝がいつもの集まりになった」を、第29文で「市場は人を集め、品物は2番目」と、生産者の言葉で言い換えています。']),
    ]),
  }),
  p_pre2_school_radio: Object.freeze({
    lead: '6段落・31文の説明文です。段落の頭にトピックセンテンスが置かれた段落が多いので、まず各段落の頭で話題を捉えます。ただし、どの段落もそうだと決めつけず、数を予告する文が出たら、いくつ出てくるかを数えながら読みます。',
    points: Object.freeze([
      Object.freeze([10, 'in three ways と予告があるので、このあと変えたことが3つ（またはそれ以上）続くと分かります。数を予告する文が出たら、1つずつ数えながら読みましょう。']),
      Object.freeze([22, 'but（▷◁）の前は「聞く人が増えた」、後ろが「仕事は重くなった」です。よいことのあとに苦労を置く形で、この段落はその苦労と、先生の励ましが中心です。']),
      Object.freeze([28, 'If で条件が示されます。「災害で学校のチャイムが止まったら、放送室が知らせを伝える」。非常時の役目を聞く設問は、この If の文が根拠です。']),
    ]),
    exam: 'この長文はトピックセンテンスが段落の1文目にそろっていますが、どの長文でもそうだとは限りません。設問の根拠は、トピックセンテンスのあとの具体的な文（アンケートの中身、年上の生徒が確かめること）にあります。',
    roles: Object.freeze([[4, 'transition'], [11, 'supporting'], [22, 'transition'], [31, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  p_pre2plus_repair_cafes: Object.freeze({
    lead: '4段落の論説文で、入試の論説文でいちばん多い「問題 → 解決の試み → 利点 → 限界 → 主張」の型です。However で利点から限界へ向きが変わる所を見つけ、最後の段落で筆者がどこまで言い切っているかを確かめます。',
    points: Object.freeze([
      Object.freeze([3, 'Because で始まる文は、理由が先に来ます。「新しく買うほうが直す人を探すより簡単だから」使える物がごみになる、という問題の原因です。1問目の根拠はここです。']),
      Object.freeze([18, 'However で、利点の段落から限界の段落に向きが変わるトランジションセンテンスです。この文そのものが「完全な解決策ではない」という段落の話題を示しています。']),
      Object.freeze([23, 'turn A into B（AをBに変える）で、「個人の問題（壊れた物）を、社会の学びに変える」と述べています。may be のように少し控えめな言い方でも、これが筆者の主張です。']),
    ]),
    exam: '主張の設問では、「リペアカフェでごみの問題は解決できる」という選択肢がひっかけです。18文目で筆者は完全な解決策ではないとはっきり言っています。限界を認めたうえで価値を述べた23文目が正解の根拠です。',
    roles: Object.freeze([[4, 'thesis'], [12, 'transition'], [18, 'transition'], [23, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([23, 22, '第22文の「修理をさまたげているものを消費者に示せる」を、第23文で「個人の問題を、ごみ・技能・責任についての社会の学びに変える」と、より大きな言い方に言い換えています。']),
    ]),
  }),
  p_pre2plus_city_bird_count: Object.freeze({
    lead: '5段落の論説文です。利点 → 問題点 → 対策 → 主張と進む型なので、However の段落と、They provide … のように対策を並べる段落を区別して読みます。最後の not because A, but because B の形の文は必ず精読しましょう。',
    points: Object.freeze([
      Object.freeze([8, 'However で、利点から問題点へ向きが変わります。cannot automatically ensure は「数が多いだけでは、確かなデータになるとは限らない」という部分の否定です。全部の否定と取りちがえないようにしましょう。']),
      Object.freeze([11, 'This は前の10文目（行きやすい場所ばかり訪れる）を指します。そのため報告が多い所と少ない所ができる、これが bias（かたより）です。設問の言い換え（行きやすい場所が多く報告される）に気づけるかが勝負です。']),
      Object.freeze([18, 'not because A, but because B の形です。A（ボランティアが専門家の代わりになる）は否定され、B（2つのグループがちがう強みを出し合う）が主張です。']),
    ]),
    exam: '「ボランティアは専門家の代わりになる」は、18文目が打ち消した考えなので、どの設問でも正解になりません。「鳥がいなかった訪問も報告する理由」は、17文目の「データが足りない所を見積もる」が根拠です。',
    roles: Object.freeze([[2, 'thesis'], [6, 'supporting'], [8, 'transition'], [18, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([19, 18, '第18文の「2つのグループがちがう強みを出し合う」の中身を、第19文（市民は時間・地元の知識・たくさんの観察）と第20文（科学者は研究の方法）で具体的に言い換えています。']),
    ]),
  }),
  p_pre2plus_clothing_second_life: Object.freeze({
    lead: '6段落・26文の論説文です。1つの取り組みを例に、「できること」と「できないこと」を分けて論じる文章です。alone・only のような限定の語が出たら止まり、何が「それだけでは足りない」のかを確かめます。',
    points: Object.freeze([
      Object.freeze([3, 'but not every donated item で「寄付すれば全部使われるわけではない」と、思いこみを打ち消しています。次の4文目は、そこから生まれる問題（海外に処分の負担が移る）です。']),
      Object.freeze([15, 'Counting exchanged items alone は「交換した数を数えるだけでは」で、alone が大事です。数えることを否定しているのではなく、それだけでは足りないと言っています。次の16文目が理由です。']),
      Object.freeze([26, 'A ... but it also depends on B の形で、「交換と修理から始まるが、丈夫な設計と、いらない買い物を減らすことにもよる」と主張をまとめます。but の後ろの also の部分がメーカーの責任につながります。']),
    ]),
    exam: '最後の設問は、25・26文目から「メーカーも丈夫で直せる製品を作るべき」を選びます。交換会の成功だけをほめる選択肢は、24文目（明るい合計だけを公表しなかった）の考えに合いません。',
    roles: Object.freeze([[2, 'thesis'], [9, 'supporting'], [14, 'transition'], [26, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([26, 23, '第23文の「地域のボランティアだけでは解けない問題がある」を、第26文で「丈夫な設計と、いらない買い物を減らすことにもよる」と、だれが何をすべきかの形に言い換えています。']),
    ]),
  }),
  p_pre2plus_rural_bus_future: Object.freeze({
    lead: '7段落の説明文で、問題と2つの対策を比べる文章です。対策ごとに「よい点」と「困った点」を表にするつもりで読み、However・Neither のような目印で、まとめの評価がどちら向きかを確かめます。',
    points: Object.freeze([
      Object.freeze([2, 'Yet は but と同じ逆接で、「バスは病院に行く唯一の手段」なのに「乗客は減り続けている」という問題を示します。4文目の A further problem（もう1つの問題）と合わせて、問題は2つです。']),
      Object.freeze([15, 'Because the vehicle is smaller は理由で、費用が1回あたり約3分の1下がった、が結果です。数字（about a third）は設問で言い換えられるので、「何がどれだけ」を正確に取ります。']),
      Object.freeze([23, 'Neither approach は「どちらの方法も〜ない」です。予約制のバスもタクシーも、運転する人がいなければうまくいかない、と2つの対策をまとめて限界を示しています。']),
    ]),
    exam: '「計画した人が予想しなかった問題」は17文目のトピックセンテンスから18・19文目に戻ります。最後の設問は23文目の Neither の文がそのまま答えです。片方の方法だけを選ぶ選択肢はひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [12, 'supporting'], [17, 'transition'], [23, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([23, 4, '第4文の「運転手の多くが退職の年齢に近い」という問題を、第23文で「運転する人がいなければ、どちらの方法もうまくいかない」と、まとめの言い方に言い換えています。']),
    ]),
  }),
  p_2_quiet_technology: Object.freeze({
    lead: '8段落・22文の論説文です。具体例 → まとめ → 課題 → 主張、と進みます。1文だけの段落は、前の例をまとめる大事な段落のことが多いので見落とさないこと。最後の not by A, but by B の形で主張を確かめます。',
    points: Object.freeze([
      Object.freeze([2, 'however は文の途中でも逆接です。1文目の「大きな機械や画面」という一般の思いこみを打ち消し、「最も役立つ技術はほとんど見えないように作られてきた」が、この文章のテーマになります。']),
      Object.freeze([10, 'These cases は前の2つの例（駅と図書館）を指し、suggest that 以下がその例から言えることです。具体例の直後に置かれた、まとめのトピックセンテンスです。']),
      Object.freeze([21, 'not by A, but by B（Aではなく、Bによって判断されるべき）の形で主張を示します。A「どれほど新しく見えるか」、B「使う人の本当の問題を解決するか」。設問の正解はBの言い換えです。']),
    ]),
    exam: '「図書館の空調の例を挙げた理由」は、10文目のまとめ（注目を集める技術がよい技術とは限らない）が根拠です。最後の設問は21文目の B の部分を言い換えた選択肢を選び、A に当たる「最新の技術を選ぶ」はひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [3, 'supporting'], [11, 'transition'], [21, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([10, 2, '第2文の designed to be almost invisible（ほとんど見えないように作られた）を、第10文で not ... the technology that attracts the most attention（いちばん注目を集める技術ではない）と言い換えています。']),
      Object.freeze([21, 10, '第10文の「よい技術は注目を集める技術とは限らない」を、第21文で not by how modern it appears, but by whether it solves a real problem と、判断の物差しの形に言い換えています。']),
    ]),
  }),
  p_2_online_health_claims: Object.freeze({
    lead: '6段落の論説文で、段落ごとに「確かめる点」を1つずつ示す文章です。各段落のトピックセンテンスを拾うと、確かめる点の一覧になります。例は速く読み、例が何を説明するためのものかだけを確かめます。',
    points: Object.freeze([
      Object.freeze([3, 'Yet は逆接で、「自信のある話し方や研究への言及」だけでは信頼できるとは言えない、と打ち消しています。these details alone の alone（それだけでは）を落とさないようにしましょう。']),
      Object.freeze([12, 'treat correlation as proof of cause は「相関を因果の証明として扱う」というまちがいです。13〜15文目のお茶の例は、その具体例として読みます。例は主張を説明するための部品です。']),
      Object.freeze([24, 'not A; B の形（セミコロンで結んだ対比）で、責任ある読み手とは「すべてを疑う人」ではなく「信じる強さを証拠の質に合わせる人」だ、と主張をまとめます。']),
    ]),
    exam: '「お茶の調査の別の説明」は、14文目の perhaps のあと「リラックスした人がお茶を多く選ぶだけかもしれない」です。「お茶がストレスを減らす」を選ぶのは、まさに筆者が注意したまちがいです。',
    roles: Object.freeze([[3, 'thesis'], [13, 'supporting'], [21, 'transition'], [24, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([24, 22, '第22文の「結論をどのくらい強く言えるかを判断する助けになる」を、第24文で「信じる強さを証拠の質に合わせる」と言い換えています。']),
    ]),
  }),
  p_2_vertical_farming: Object.freeze({
    lead: '7段落・26文の論説文です。できることとできないことを分けて論じる文章なので、表にするつもりで読みます。however が文の途中に入る所で向きが変わるので止まり、最後の段落で筆者が何を目標と言っているかを精読します。',
    points: Object.freeze([
      Object.freeze([7, 'however が文の途中に入り、利点の話から限界の話へ向きが変わります。do not make every ... は「どれもが〜になるわけではない」という部分の否定です。全部が悪いとは言っていません。']),
      Object.freeze([12, 'currently best suited to は「今のところ〜にいちばん向いている」です。向いている作物（すぐに育つ葉物野菜とハーブ）を、13文目の向いていない作物（小麦・米・果樹）と分けて読みましょう。']),
      Object.freeze([26, '最後の文が主張で、「限界を、約束と同じくらい注意深く測るときに、最も価値がある」です。23文目の「置きかえは目標がまちがっている」と合わせて、筆者の立場がつかめます。']),
    ]),
    exam: '「筆者が支持する役割」は24文目（土地が少ない所などで特定の作物を届ける）が根拠です。「ふつうの農業の代わりになる」は23文目が打ち消した考えなので、ひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [7, 'transition'], [13, 'supporting'], [26, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([26, 18, '第18文の「わくわくする映像だけではなく、はっきりした証拠にもとづくべき」を、第26文で「限界を、約束と同じくらい注意深く測るとき」と言い換えています。']),
    ]),
  }),
  p_2_space_debris: Object.freeze({
    lead: '7段落・30文の論説文です。原因から結果へ話が連なっていく部分があるので、then・still more のような順に広がる目印を追います。rather than を使った対比の文は、筆者の考えの核心なので必ず止まりましょう。',
    points: Object.freeze([
      Object.freeze([10, '10・11文目は、1つの衝突が破片を生み、その破片がまた別の物に当たる、という連鎖です。then や still more が、話が順に広がる目印です。連鎖を聞く設問は、この2文をつないで答えます。']),
      Object.freeze([20, 'political rather than technical は「技術の問題というより政治の問題」です。22文目で、慎重な会社がほかの会社に無視されると得をしない、と理由が示されます。']),
      Object.freeze([29, 'not that it is solved で、「問題は理解されているが、解決されたのではない」と今の対策を評価しています。筆者の見方を聞く設問は、この文がそのまま正解の根拠です。']),
    ]),
    exam: '「今の対策についての筆者の見方」で、「問題はほぼ解決した」を選ぶのがひっかけです。29文目が解決とは言っていません。最後の文の shared resource（みんなで分け合う資源）も、言い換えで出ます。',
    roles: Object.freeze([[4, 'thesis'], [10, 'supporting'], [20, 'transition'], [30, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([30, 21, '第21文の「地球の近くの宇宙はどの国のものでもない」を、第30文で shared resource（みんなで分け合う資源）と言い換え、各国が勝手に動くとうまくいかない、と結んでいます。']),
    ]),
  }),
  p_2_injury_free_practice: Object.freeze({
    lead: '6段落・36文の説明文で、記録から原因を見つけて習慣を変える過程を追います。短い文が多いので速く読めますが、therefore の文と、限界を述べる段落では止まって、筆者がどこまで言い切るかを確かめます。',
    points: Object.freeze([
      Object.freeze([7, 'けがの多くは「週の距離を急に増やしたあと」に起きた、というのが記録からの発見です。after a sudden rise の after を落とすと、時を聞く設問を取りちがえます。']),
      Object.freeze([21, 'therefore（▷）は、前の19・20文目（チームの場所を失うのが不安で痛みを隠していた）を受けた結果です。痛みの報告と選手選びを切り離した理由は、前の文にあります。']),
      Object.freeze([36, '最後の文が主張で、「自分たちの練習を測れば、チームは早めに手を打てる」です。32〜34文目の限界を認めたうえでの結論なので、言いすぎない選択肢を選びます。']),
    ]),
    exam: '「2年目に何が起きたか」は26・27文目の数字（9人 → 1人）の比べ方が根拠です。28文目の「練習時間を増やさずに記録が伸びた」も言い換えで聞かれやすい文です。',
    roles: Object.freeze([[4, 'thesis'], [7, 'supporting'], [18, 'transition'], [36, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([36, 4, '第4文の「練習のあとに簡単な記録をつける」を、第36文で measures its own practice（自分たちの練習を測る）と言い換え、それで早めに手を打てると結んでいます。']),
    ]),
  }),
  p_2_factory_museum: Object.freeze({
    lead: '7段落・37文の説明文で、出来事が時間の順に進む文章です。トピックセンテンスがほぼ段落の頭にあるので、まず各段落の最初の文をつないで流れを捉え、at first のような「あとで変わる」予告の語に注意します。',
    points: Object.freeze([
      Object.freeze([11, 'The numbers were not encouraging at first. の at first は「最初は」で、あとで状況が変わることの予告です。この段落は「お金の壁」の話だと、トピックセンテンスで先に決めて読みます。']),
      Object.freeze([19, '2つ目の案がどうやってお金を生むかは、Rent from those workshops（工房の家賃）です。those は前の18文目の「若い作り手のための小さな工房」を指します。指示語は前に戻って確かめましょう。']),
      Object.freeze([32, 'The result is not a complete success. は、明るい話のあとで限界に入るトランジションセンテンスです。33〜35文目の具体的な限界を読み、36・37文目の「写真では伝わらないことを教える場所か」という問いで結びます。']),
    ]),
    exam: '最後の設問は32文目がそのまま答えです。「町は古い建物をすべて残すべきだ」は、35文目（すべては残せない）に反するひっかけです。',
    roles: Object.freeze([[5, 'thesis'], [11, 'transition'], [19, 'supporting'], [32, 'transition'], [37, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([37, 28, '第28文の「元の働き手の記憶が、静かな部屋を本当の仕事の場所に変える」を、第37文で「写真では伝えられないことを、今も教えてくれる場所」と言い換えています。']),
    ]),
  }),
  p_2_disaster_translators: Object.freeze({
    lead: '7段落・38文の論説文です。意外な事実から問いを立て、原因 → 対策 → 結果 → 限界 → 主張と進む型です。alone（それだけでは）や not のついた文で、何が否定されているかを確かめながら読みましょう。',
    points: Object.freeze([
      Object.freeze([9, 'accurate in Japanese and useless in practice の対比が、原因の段落のまとめです。日本語として正しくても、実際には役に立たなかった。前の6〜8文目（古い言葉・機械翻訳）がその具体的な中身です。']),
      Object.freeze([17, 'Translation alone did not solve the problem. の alone（翻訳だけでは）がトランジションです。次の段落で、避難所で通訳する人が必要だった、と新しい対策に進みます。']),
      Object.freeze([32, 'not ... alone で「やさしい言葉は外国の住民だけのためのものではない」と述べます。29・31文目の「高齢の住民にも役立った」がその根拠です。']),
    ]),
    exam: '「最初の台風で家にとどまった理由」は、5〜9文目の原因（言葉と翻訳が急ぎの知らせを隠した）です。「警報が届かなかった」は3文目（1分以内に全員の電話に届いた）に反するひっかけです。',
    roles: Object.freeze([[4, 'thesis'], [9, 'supporting'], [17, 'transition'], [38, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([32, 31, '第31文の「やさしい言葉はみんなの役に立つ」を、第32文で「外国の住民だけのためのものではない」と、打ち消しの形で言い換えています。']),
      Object.freeze([38, 37, '第37文の「最後は近所の人どうしのつながりに頼る」を、第38文で「本当の安全は、ふだんの人と人との接触から育つ」と言い換えています。']),
    ]),
  }),
  p_ext_1000_civic_decisions: Object.freeze({
    lead: '約1,000語・20段落の長い論説文で、各段落が短い主張を1つずつ持っています。全部を同じ重さで読むと時間が足りません。まず各段落のトピックセンテンスだけを追って「どの段落に何の話があるか」の地図を作り、設問で聞かれた段落だけを精読します。',
    points: Object.freeze([
      Object.freeze([3, 'a practice rather than a title（肩書ではなく、実際の行い）が、文章全体を通す主張の1つ目です。therefore で、前の2文目（仕組みを知る人の声しか届かない）から導かれています。']),
      Object.freeze([27, 'not a courtesy ... but a condition の対比で、「情報を開くことは、役人の親切ではなく、正直な議論の条件だ」と述べます。not A but B の B が筆者の主張で、設問の正解はこちらです。']),
      Object.freeze([49, '「行動を導くほどしっかりし、証拠が変わったら直せるほど開いている」決定がよい決定だ、という主張です。最後の60文目（直せる決定は弱くない）と組で、文章の結論になります。']),
    ]),
    exam: '設問は4問で、冒頭（3文目）・情報（25〜27文目）・予算（37・38文目）・決定（49文目）と、文章のあちこちから出ます。トピックセンテンスで「どの段落に何が書いてあるか」の地図を作っておけば、戻る場所がすぐ決まります。',
    roles: Object.freeze([[3, 'thesis'], [6, 'supporting'], [27, 'transition'], [49, 'supporting'], [60, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([12, 3, '第3文の「代表とは肩書ではなく実際の行い」を、第12文で「人前で質問に答える習慣が、役所を代表の機関に変える」と、行いの中身で言い換えています。']),
      Object.freeze([60, 49, '第49文の「証拠が変われば直せるほど開いている決定がよい」を、第60文で「直せる決定は弱くない」と、打ち消しの形で言い換えています。']),
    ]),
  }),
  p_pre1_resilient_cities: Object.freeze({
    lead: '準1級の論説文で、1つの主張を5つほどの観点から支える文章です。reason・for instance・similarly のような理由と例を示す目印を追い、難しい用語はコロンの後ろの定義で意味を決めます。',
    points: Object.freeze([
      Object.freeze([4, 'One reason is that で、3文目の主張の理由が始まります。続く For instance（5文目）と Similarly（6文目）は、理由を支える2つの例です。例はサポーティングセンテンスなので、理由の文とのつながりで読みます。']),
      Object.freeze([11, 'コロン（:）の後ろが maladaptation の定義です。「ある危険を減らそうとして、新しい危険を生む、または前からある不平等を深める」。難しい用語は、直後の定義と12文目の例で意味を確かめます。']),
      Object.freeze([20, 'セミコロンの前「住民の観察は科学のデータの代わりにはならない」、後ろ「追加で測るべき場所を示す」。住民の知識の役割を聞く設問は、この文の後ろ半分が根拠です。']),
    ]),
    exam: '「筆者が支持する方法」は、13・25・29・30文目をまとめた選択肢（証拠と参加、公平な配分、定期的な見直し）です。「大きな堤防を建てる」は5文目で問題の例として出たものなので、ひっかけです。',
    roles: Object.freeze([[3, 'thesis'], [5, 'supporting'], [11, 'supporting'], [21, 'transition'], [30, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([30, 18, '第18文の「地域の知識は、模型が見落とす失敗を見つける助けになる」を、第30文で「専門の知識と市民の参加を組み合わせる」と、まとめの言い方に言い換えています。']),
    ]),
  }),
  p_pre1_cashless_inclusion: Object.freeze({
    lead: '準1級の論説文です。利点を認めてから問題を1つずつ検討する、譲歩から主張に入る型の文章です。but の前は「認める部分」、後ろが筆者の伝えたいこと、と分けて読み、最後の not A but B の形で結論を確かめます。',
    points: Object.freeze([
      Object.freeze([4, 'These benefits are real, but they are not shared equally. は、譲歩から主張に入る典型の形です。前半で利点を認め、後半で「等しく分け合われていない」と問題を示します。but の後ろが段落の話題です。']),
      Object.freeze([18, 'This does not make cash universally superior で、「現金が何にでも勝るわけではない」と言いすぎを防ぎ、but の後ろで「どの手段がよいかは人の事情による」と述べます。封筒の例を聞く設問の根拠です。']),
      Object.freeze([29, 'not one that A, but one that B の形で、「本当に新しい仕組みとは、古い道具をできるだけ早くなくすものではなく、便利さ・プライバシー・取り残さないこと・柔軟さを組み合わせるもの」と結論づけます。']),
    ]),
    exam: '主張に合う政策は、28文目「意味のある別の手段を残し、選ぶ自由をさまたげる壁を取り除く」です。「現金をなくす」「キャッシュレスをやめる」という両極端の選択肢は、どちらも27・28文目に合いません。',
    roles: Object.freeze([[1, 'thesis'], [4, 'transition'], [8, 'transition'], [17, 'supporting'], [29, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([29, 23, '第23文の「新しい仕組みは、使える人の広さで判断すべき」を、第29文で「便利さ・プライバシー・取り残さないこと・柔軟さを組み合わせるもの」と言い換えています。']),
    ]),
  }),
  p_pre1_dark_sky_policy: Object.freeze({
    lead: '準1級の論説文で、反対意見を受けとめて、問いを立て直す文章です。not whether A のように問いを打ち消す文が出たら、そのあとに来る本当の問いを4つの wh のまとまりで読み取ります。',
    points: Object.freeze([
      Object.freeze([12, 'therefore（▷）で、前の10・11文目（住民の安全・働く人・店の明かり）から、「すべての明かりを同じように有害と扱う方針は信頼を失う」と結論づけます。設問1の根拠はこの理由の部分です。']),
      Object.freeze([14, '13文目の not whether A（明かりか暗さか、ではない）を受けて、It is where ..., how much ..., what color ..., and when ... と、本当の問いを4つの wh 節で示します。4つそろえて読むのがコツです。']),
      Object.freeze([35, 'not a return to the past but a more disciplined use of modern light は、not A but B の形のまとめです。「昔に戻ることではなく、今の光を節度をもって使うこと」が主張です。']),
    ]),
    exam: '「筆者の望む基準」は31〜33文目（役に立つ光の目標・正当な例外・見張り続ける）の3点をそろえた選択肢です。「明かりを減らせば減らすほどよい」は31文目が打ち消した考えです。',
    roles: Object.freeze([[4, 'thesis'], [9, 'transition'], [14, 'supporting'], [27, 'transition'], [35, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([35, 31, '第31文の「暗さそのものを求めるのではなく、役に立つ光の目標を決める」を、第35文で「昔に戻るのではなく、今の光を節度をもって使う」と言い換えています。']),
    ]),
  }),
  p_pre1_ai_and_work: Object.freeze({
    lead: '準1級の論説文で、予測 → 視点 → 例 → 注意 → 配分 → 教育 → 政策 → 問いの立て直しと進みます。rather than の前後で「どちらの見方を取るか」を決め、例のあとに注意を加える文で、例をどう受けとめるべきかを確かめます。',
    points: Object.freeze([
      Object.freeze([10, 'at the level of tasks rather than whole occupations（職業全体ではなく作業の単位で）が、文章を通す視点です。11〜14文目の医者の例は、この視点を具体的に示すサポーティングセンテンスです。']),
      Object.freeze([19, 'Such examples should encourage caution rather than comfort. は、直前の銀行の例を受けて「安心ではなく注意を促すべきだ」と向きを変えるトランジションセンテンスです。21文目の「全体の安定が特定の地域や年代の大きな害を隠す」が、その注意の中身です。']),
      Object.freeze([42, '40文目で「機械が仕事を奪うか」をいちばん誤解を生む問いと退け、42文目で「だれが使い方を決め、移り変わりの間にだれが守られるか」と問いを立て直します。これが主張です。']),
    ]),
    exam: '銀行の例を挙げた理由（18文目：雇用はすぐには崩れなかった）と、その例に加えた注意（21文目）は別の設問です。例の目的と、例への注意を取りちがえないように、19文目の rather than で区切って読みます。',
    roles: Object.freeze([[4, 'thesis'], [12, 'supporting'], [19, 'transition'], [40, 'transition'], [42, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([42, 24, '第24文の「利益をどう分けるかが中心の問い」を、第42文で「だれが使い方を決め、移り変わりの間にだれが守られるか」と、問いの形に言い換えています。']),
    ]),
  }),
  p_ext_2000_customs_across_borders: Object.freeze({
    lead: '約2,000語・34段落の論説文です。いくつもの話題を順に扱うので、各段落のトピックセンテンスを見出しのように拾って目次を作り、設問で聞かれた段落だけを精読します。not A, but B や Neither の文で、筆者が何を否定しているかに注意します。',
    points: Object.freeze([
      Object.freeze([6, 'Neither habit is more polite than the other で「どちらの習慣がより丁寧ということはない」と述べ、because の後ろで「それぞれが、人がどこに属するかという別の問いに答えている」と理由を示します。設問1はこの because の部分です。']),
      Object.freeze([18, 'not that A, but that B の形で、「あいさつはでたらめだ」ではなく「学ぶもので、だから学び直せる」と述べます。前半（あいさつ）のまとめになる文です。']),
      Object.freeze([107, '106文目の not simply A（遠い人々の知識を集めるだけではない）を受けて、It is to notice ... と目的を示します。「自分の習慣も、その土地のもので、学んだもので、問い直せる」の3つの also が主張です。']),
    ]),
    exam: '「思いこみの誤り」は93文目（誤りは観察そのものではなく、当てはめる範囲にある）が根拠です。「観察がまちがっていた」を選ぶのが、not A, because B の形を読み落としたときのひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [11, 'transition'], [19, 'transition'], [91, 'supporting'], [107, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([107, 18, '第18文の「あいさつは学ぶもので、学び直せる」を、第107文で「自分の習慣も、その土地のもので、学んだもので、問い直せる」と、読み手自身のことに言い換えています。']),
    ]),
  }),
  p_ext_3000_shared_watershed: Object.freeze({
    lead: '約3,000語・40段落の論説文です。この長さでは、トピックセンテンスだけで「どこに何が書いてあるか」の目次を作るのが正しい読み方です。たとえの文（far less like A than like B など）は、何を何にたとえているかを確かめます。',
    points: Object.freeze([
      Object.freeze([7, 'far less like A than like B（AよりもずっとBに近い）の比べる形で、流域を「単純な管」ではなく「表面のでこぼこなスポンジ」にたとえます。設問1は、このたとえの理由（雨がしみこんで、ゆっくり出てくる）を4〜6文目から答えます。']),
      Object.freeze([31, 'This asymmetry は前の文の「こわすのは速くて安く、直すのは遅くて高い」を指します。This の中身は必ず前に戻って確かめます。「いちばん大事な事実」を聞く設問の根拠です。']),
      Object.freeze([150, 'rather than の対比で、条約をまとめているのは「中に書いた罰」ではなく「抜けるときの損」だと述べます。147文目（相手に我慢だけを求める合意は取引ではない）と合わせて読みます。']),
    ]),
    exam: '設問は4問だけで、文章のはじめ・中ほど・後半から出ます。全部を精読すると時間が足りなくなるので、トピックセンテンスで作った目次から戻る段落を決め、その段落だけを丁寧に読みます。',
    roles: Object.freeze([[3, 'thesis'], [7, 'supporting'], [121, 'transition'], [141, 'transition'], [160, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([160, 157, '第157文の「流域の機関は、決めたこととその理由が人々に見えるときだけ働く」を、第160文で「川沿いの隣人どうしが話し合えるかどうか」と言い換えています。']),
    ]),
  }),
  p_1_collective_memory: Object.freeze({
    lead: '1級の論説文です。冒頭で思いこみを Yet で打ち消し、論点を重ねていく文章です。Nor（〜もまた…ない）のように否定が続く所では、前の否定と同じ向きだと読みます。最後の段落の not A but B が、文章全体の答えになります。',
    points: Object.freeze([
      Object.freeze([8, 'In practice, however で「実際には、情報が多いことが別の失い方を生む」と、7文目の思いこみをくつがえします。設問1の「デジタルの豊かさの逆説」は、この however の後ろと10文目です。']),
      Object.freeze([20, 'Calls for complete neutrality do not resolve the problem と、21文目の Nor does greater participation ... は、2つの解決案をどちらも退ける形です。Nor（〜もまた…ない）が出たら、前の否定と同じ向きの否定が続くと読みます。']),
      Object.freeze([45, 'not a passive act of storage but an active practice（受け身の保存ではなく、自分から続ける営み）が結論です。not A but B の B に、タイトルの「集合的記憶」についての筆者の答えがあります。']),
    ]),
    exam: '「筆者の考えに合うネットの方針」は39文目（取り締まりをやめるのではなく、証拠・独立した見直し・見える理由づけと組み合わせる）です。「誤った主張をすぐ消す」だけの選択肢は、38文目で注意された考えです。',
    roles: Object.freeze([[2, 'thesis'], [8, 'transition'], [12, 'supporting'], [41, 'transition'], [45, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([45, 4, '第4文の「記憶は、保存だけでなく、くり返し解釈されることによる」を、第45文で「受け身の保存ではなく、自分から続ける営み」と言い換えています。']),
    ]),
  }),
  p_1_metric_fixation: Object.freeze({
    lead: '1級の論説文で、二択を退けてから、よりよい方法を First・Second・Third で並べる型です。順番の目印で段落を区切り、neither A nor B のような「どちらでもない」形の文で、筆者が何を退けているかを確かめます。',
    points: Object.freeze([
      Object.freeze([8, 'optimize the proxy rather than pursue the underlying mission（本来の目的を追わずに、代わりの数字をよくする）が、この文章の問題の中心です。proxy（代わりの指標）という語は、6・7文目の説明で意味を捉えます。']),
      Object.freeze([19, 'neither A nor B, because neither exists で、「完全な数字」も「純粋な知恵」もない、と二択そのものを退けます。15〜18文目の批判への答えで、設問2（判断に置きかえるのを退けた理由）は17文目です。']),
      Object.freeze([45, 'create questions rather than close them（問いを閉じるのではなく、問いを生む）が主張です。最後の47・48文目で、目的の代わりになったときと、証拠の1つにとどまるときを対比してまとめます。']),
    ]),
    exam: 'First（22文目）・Second（25文目）・Third（28文目）は、よい使い方を3つ並べたサポーティングセンテンスの目印です。設問3（評価の仕組みが変わり続けなければならない理由）は、Third の段落の31文目が根拠です。',
    roles: Object.freeze([[3, 'thesis'], [5, 'transition'], [22, 'supporting'], [45, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([45, 20, '第20文の「指標を自動の判決ではなく、判断の中の証拠として扱う」を、第45文で「問いを閉じるのではなく、問いを生むとき最も役に立つ」と言い換えています。']),
    ]),
  }),
  p_1_choice_architecture: Object.freeze({
    lead: '1級の論説文で、用語の定義から始まり、利点・倫理の問題・安全策の検討と進みます。コロンの後ろの定義を先に捉え、yet の前で「ある程度は認める」形の文で止まります。最後の only when の条件の文は必ず精読しましょう。',
    points: Object.freeze([
      Object.freeze([3, 'コロン（:）の後ろが用語の定義です。「人が決める環境」。4文目の because 以下で、なぜ「たとえではない」のか（どの画面も選択肢を何かの順に並べるしかない）を述べ、設問1の根拠になります。']),
      Object.freeze([22, 'This response is persuasive as far as it goes, yet ... は「その答えはそこまでは説得力があるが」と認めてから、yet の後ろで限界を示す形です。「避けられない」ことは、だれが・だれのために・何をめざして作るかを決めない、が筆者の反論です。']),
      Object.freeze([48, 'only when の条件で、便利さが倫理的に許されるのは「行動を形づくられる人が、条件を理解し、断り、異議を唱えられるときだけ」と述べます。47文目の5つの条件と組で主張です。']),
    ]),
    exam: '「透明性だけでは足りない理由」は25〜27文目です。隠れた一文では気づけないこと（25文目）と、力の弱い人に負担を強いる手続きを直せないこと（27文目の Nor）の2点をそろえた選択肢を選びます。',
    roles: Object.freeze([[3, 'thesis'], [6, 'supporting'], [14, 'transition'], [22, 'transition'], [48, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([48, 47, '第47文の5つの条件（正当な目的・本当に抜けられる道・配分を見る・データを限る・見直す）を、第48文で「理解し、断り、異議を唱えられるときだけ」と、利用者の側から言い換えています。']),
    ]),
  }),
  p_1_synthetic_media_trust: Object.freeze({
    lead: '1級・12段落の論説文で、危険を2つ示し、対策を1つずつ評価して、最後に問いを立て直す文章です。対策ごとに「役に立つ点」と「限界」を分けて読み、opposite direction のように前と逆の向きを予告する語で止まります。',
    points: Object.freeze([
      Object.freeze([14, 'A subtler danger works in the opposite direction は、10文目の「にせものが信じられる」とは逆向きの危険の予告です。15文目の「本物の証拠も、いつでも否定できるようになる」が、設問2の答えです。']),
      Object.freeze([24, 'asymmetric（非対称）の中身が since の後ろにあります。攻める側は1回うまくいけばよく、確かめる側はいつも正しくなければならない。設問3はこの since の部分です。']),
      Object.freeze([56, '53文目の「画像が本物かではなく、何がその主張を支えるかを問う」と組で、「信じることは画像だけに頼っていたのではなく、証拠を信頼できるものにしていた仕組みを作り直すことが今の課題だ」と結びます。']),
    ]),
    exam: '「検出ソフトでにせものは見分けられる」は、25文目（検出だけでは信頼の重さを支えきれない）に反するひっかけです。結論の設問は55・56文目の「独立した記録と、問いただせる制度」を選びます。',
    roles: Object.freeze([[6, 'thesis'], [14, 'transition'], [24, 'supporting'], [53, 'transition'], [56, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([56, 2, '第2文の「その権威は画像だけから来たのではない」を、第56文で「信じることは画像だけに頼っていたのではない」と、ほぼ同じ形で言い換えて結んでいます。']),
    ]),
  }),
  p_ext_4000_generational_city: Object.freeze({
    lead: '約4,000語・50段落の論説文です。冒頭の定義と、「このあとの節で調べる」と予告する文が文章の地図になっています。地図を手がかりに、節ごとのトピックセンテンスで話題を捉え、設問で聞かれた段落だけを精読します。',
    points: Object.freeze([
      Object.freeze([7, 'The choice of that single number therefore settles the answer long before any piece of evidence ... は、割引率を1つ決めた時点で、証拠を見る前に答えが決まってしまう、という指摘です。6文目の「高い率では遠い未来はほとんど価値がない」が、設問1の理由です。']),
      Object.freeze([36, 'Design therefore matters far more than persuasion は、35文目（望ましい行動をいちばん楽にした仕組みは、熱意が冷めても残る）からの結論です。therefore の前の文に理由があるので、設問2は35文目に戻ります。']),
      Object.freeze([200, '最後の文が、文章全体の主張です。199文目の「どんな仕組みもよい結果は約束できない」を受けて、What it does guarantee is ...（それが約束するのは）と、まだ直せる時にまちがいが見つかることだ、と結びます。']),
    ]),
    exam: '設問はわずか4問で、2・9・38・48段落から1問ずつ出ます。151文目（家族に移したのは費用を動かしただけ）と190文目（見直しの日付は、今の力を弱めずに決定を一時的なものにする）のように、各段落のトピックセンテンスがそのまま答えになる形です。',
    roles: Object.freeze([[1, 'thesis'], [20, 'transition'], [36, 'supporting'], [181, 'transition'], [200, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([200, 181, '第181文の「役に立つ計画は、はじめから変えられるように作られる」を、第200文で「まだ直せる時に、まちがいが見つかる」と、その計画が約束することとして言い換えています。']),
    ]),
  }),
  br5_family: Object.freeze({
    lead: '自己紹介の文章です。物語のように時間で動く話ではなく、人を1人ずつ紹介する順に段落が分かれています。段落ごとに「だれの話か」を捉え、S・V・O を先に見つけてから残りを足して読みます。',
    points: Object.freeze([
      Object.freeze([4, 'He（S）teaches（V）English（O）が文の骨組みで、at a high school は「どこで」を足すおまけです。S・V・O を先に見つけ、残りはあとから足す、が英文を読む基本の手順です。']),
      Object.freeze([8, 'many toy trains は「たくさんのおもちゃの電車」で、中心の名詞は trains です。前に付いた many や toy は、名詞を説明する部品だと考えましょう。']),
      Object.freeze([11, 'It は前の10文目の a dog を指します。指示語が出たら、すぐ前の文の名詞に戻って確かめる、を習慣にしましょう。']),
    ]),
    exam: '問題3問は、文の骨組み・名詞のかたまり・指示語です。どれも文の中の「中心」を見抜く練習で、長い文章になってもそのまま使える力です。',
    roles: Object.freeze([[1, 'setting'], [12, 'resolution']]),
  }),
  br5_school_day: Object.freeze({
    lead: '3段落の物語文で、1日を時間の順に追う文章です。On Monday・After school・at night のような時の目印で場面を区切ります。who で始まる説明はいったん外し、文の主語と動詞を先に見つけましょう。',
    points: Object.freeze([
      Object.freeze([3, 'eats・drinks・walks と、主語 He と組になる動詞が3つ並んでいます。and や then でつながっていても、動詞の数を数えると「何をしたか」が全部つかめます。']),
      Object.freeze([6, 'who sits next to Ken が The boy を説明しているので、文の骨組みは The boy … is from Canada です。説明の部分をいったん外して、S と V を見つけましょう。']),
      Object.freeze([10, 'so（▷）の後ろは結果です。「夜とても眠い → だから早く寝る」。so の前が原因、後ろが結果、と覚えておきましょう。']),
    ]),
    exam: '主語と動詞の組を聞く問題は、who などで始まる説明を外して答えます。The boy … sits と答えるのがひっかけで、文全体の動詞は is です。',
    roles: Object.freeze([[2, 'setting'], [6, 'problem'], [8, 'climax'], [10, 'resolution']]),
  }),
  br5_big_game: Object.freeze({
    lead: '3段落の物語文です。物語は「設定 → 困ったこと → きっかけ → 結末」と、主人公の気持ちが変わっていくのを追います。but や so で気持ちが動く所にマークを付けながら読みましょう。',
    points: Object.freeze([
      Object.freeze([2, 'not tall, but runs very fast で、but（▷◁）の後ろ「とても速く走る」が筆者の伝えたいことです。この長所が、あとの試合の話につながります。']),
      Object.freeze([6, '先生の言葉 "Run fast and have fun!" が、物語の転機です。物語では、だれかの言葉や出来事で主人公の気持ちが変わるところが山場になります。']),
      Object.freeze([9, 'but の前は「東チームのほうが点が多い（負けた）」、後ろは「悲しくなかった」です。なぜ悲しくないのかは、8文目の「チームと楽しめた」に戻って確かめます。']),
    ]),
    exam: '理由を聞く問題で、本文に書かれていない理由（勝ったから など）を選ばないように、必ず前の文に戻って根拠を探します。',
    roles: Object.freeze([[3, 'setting'], [5, 'problem'], [6, 'climax'], [9, 'resolution']]),
  }),
  br5_mr_sato: Object.freeze({
    lead: '人を紹介する短い説明文です。短くても、段落ごとに話題を示すトピックセンテンスがあります。コンマにはさまれた説明はいったん外し、and で並ぶ動詞を数えながら読みます。',
    points: Object.freeze([
      Object.freeze([1, 'コンマにはさまれた our English teacher は、Mr. Sato の説明を足す部分です。いったん外すと Mr. Sato likes many things. という短い文が残ります。']),
      Object.freeze([2, 'plays・sings・paints が and で並び、どれも主語 He と組になる動詞です。そしてこの3つは、1文目の many things の具体例になっています。']),
      Object.freeze([8, '最後の文がまとめのしめくくりの文です。最初の文で人物を紹介し、最後に筆者の気持ちで結ぶ、というのは紹介文の基本の型です。']),
    ]),
    exam: '「具体例はどの言葉を説明しているか」という問題は、具体例の前の文に戻って、まとめの言葉（many things）を探します。',
    roles: Object.freeze([[1, 'thesis'], [2, 'supporting'], [4, 'transition'], [8, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br5_curry: Object.freeze({
    lead: '3段落の物語文で、時間の順に出来事が進みます。to＋動詞の目的の形と、was＋過去分詞の受け身の形に注意し、「だれが何をしたか」を取りちがえないように読みましょう。',
    points: Object.freeze([
      Object.freeze([4, 'to buy は「買うために」と目的を表します。「店に行った」理由が to 以下にある、と読めると、文がすっきり2つに分かれます。']),
      Object.freeze([6, 'on the table が後ろから The curry を説明し、「テーブルの上のカレー」です。英語は説明を名詞の後ろに付けることが多いので、名詞のあとで一度止まって読みましょう。']),
      Object.freeze([7, 'was made by her sister は受け身で、「お姉さんが作った」と言い換えられます。だれがしたかは by の後ろにあります。カレーを作ったエミとまぜないようにしましょう。']),
    ]),
    exam: '受け身の文を「だれが何をしたか」に言い換える問題は、by の後ろを主語にします。エミがケーキを作ったと読むのがひっかけです。',
    roles: Object.freeze([[3, 'setting'], [4, 'problem'], [8, 'climax'], [9, 'resolution']]),
  }),
  br5_picnic_day: Object.freeze({
    lead: 'お知らせ（案内文）です。読む前に「何のお知らせか・いつ・どこで・何を持っていくか・雨ならどうなるか」を探すと決め、見出しの語と Please の文、If の文にマークを付けます。',
    points: Object.freeze([
      Object.freeze([3, 'Day・Time・Where の見出しの形で、日時と場所がまとめて書かれています。案内文は、見出しの語を拾えば必要な情報にすぐたどり着けます。']),
      Object.freeze([7, 'Please で始まるお願いの文に、持ち物が書かれています。案内文では、お願いの文が設問でいちばんよく聞かれます。']),
      Object.freeze([9, 'If it rains で、雨の日の予定に切りかわります。条件の文は、じっくり読む場所です。日付が12日から19日に変わることを読み落とさないようにしましょう。']),
    ]),
    exam: '「持っていく物」は7文目、「無料の物」は8文目です。水やお茶を持ち物に選ぶのがひっかけで、それは無料でもらえる物です。',
    roles: Object.freeze([[2, 'purpose'], [3, 'supporting'], [7, 'request'], [9, 'transition']]),
  }),
  br5_penguins: Object.freeze({
    lead: '3段落の説明文で、段落ごとにトピックセンテンスがあります。まず各段落の最初の文で話題を捉え、比べる形（as ... as）は「何と何を、どの点で」比べているかを組にして読みます。',
    points: Object.freeze([
      Object.freeze([1, 'but（▷◁）で、「鳥なのに空を飛べない」という意外な点を示します。説明文は、読み手が意外に思う点から始めることがよくあります。']),
      Object.freeze([5, 'as tall as a young child は比べる形で、「小さな子どもと同じくらいの背の高さ」です。何と何を、どの点で比べているかを、組にして読みましょう。']),
      Object.freeze([7, 'shrimp のすぐ後ろに small sea animals with many legs と説明があります。知らない語は、すぐ後ろの言い換えで意味を捉えます。']),
    ]),
    exam: '段落の役割を聞く問題は、その段落のトピックセンテンス（3文目の many kinds）で答えます。速さの話を選ぶのは、第3段落とまぜたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [3, 'transition'], [5, 'supporting'], [8, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br5_winter: Object.freeze({
    lead: '意見を述べる短い文章（論説文）です。意見文は「ほかの人の意見 → But わたしの意見 → 理由 → まとめ」の型が基本です。But の文と I think の文にマークを付け、だれの意見かを区別しながら読みます。',
    points: Object.freeze([
      Object.freeze([4, 'But で始まる文で、ほかの人の意見から筆者の意見に切りかわります。意見文では、But のあとに筆者の本当の意見が来ると予想して読みましょう。']),
      Object.freeze([9, 'That is true, but ... は「それは本当だが」と反対意見を認めてから、but の後ろで答える形です。認める部分は筆者の主張ではありません。']),
      Object.freeze([10, 'So で始まる最後の文が、意見のまとめです。5文目の I think と同じ考えを繰り返して、文章を結んでいます。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「書き手は夏が好き」が、ほかの人の意見とまぜたひっかけです。だれの意見かを確かめてから選びます。',
    roles: Object.freeze([[2, 'supporting'], [4, 'transition'], [5, 'thesis'], [10, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([10, 5, '第5文の「冬はすばらしい」を、第10文で So を付けて「冬がいちばん」と、少し強めて言い換えています。']),
    ]),
  }),
  br5_big_sale: Object.freeze({
    lead: 'お店の案内文です。「いつ・何が・いくらで・何時まで」を探して読みます。Not all のような部分の否定の文は読み落としやすいので、必ず止まって次の文で確かめましょう。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろで、「3種類の品物」の中身を具体的に挙げています。コロンは「つまり、こういうこと」という目印だと覚えましょう。']),
      Object.freeze([3, 'Not all the shoes は「すべてのくつが〜というわけではない」で、一部だけが売り出しという意味です。「くつは全部売り出しではない」と取ると逆になります。']),
      Object.freeze([7, 'standing at the front door が The girl を後ろから説明し、「入口に立っている女の子」です。困ったときにだれに聞くかの答えになります。']),
    ]),
    exam: 'Not all のような部分の否定は、入試で何度も聞かれます。4文目の Only the shoes for children で「子ども用だけ」と確かめれば、まちがえません。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [7, 'supporting'], [9, 'request']]),
  }),
  br5_card_for_lisa: Object.freeze({
    lead: '手紙です。手紙は「お礼 → 用件 → お願い → 結び」の順に書かれることが多いので、まず用件（何のために書いたか）を探します。Please の文と so の文にマークを付けましょう。',
    points: Object.freeze([
      Object.freeze([3, 'that は「〜ということ」というまとまりを作り、know の中身を表します。I know（わたしは知っている）＋ you are busy（あなたが忙しいこと）と2つに分けて読みます。']),
      Object.freeze([5, 'Please で始まるお願いの文です。who plays the violin が the friend を説明し、「バイオリンをひく友達といっしょに来て」というお願いになります。']),
      Object.freeze([7, 'what you like は「あなたが好きなもの」というひとかたまりの名詞で、know の目的語です。so の後ろが、そのためのお願い（教えてほしい）です。']),
    ]),
    exam: '手紙の問題は「何をお願いしているか」がよく聞かれます。Please の文（5・7文目）に先にマークを付けておくと、すぐ答えられます。',
    roles: Object.freeze([[2, 'purpose'], [4, 'purpose'], [5, 'request'], [7, 'request']]),
  }),
  br4_autumn_event: Object.freeze({
    lead: '学校行事の案内文です。見出し（Date・Time・Place）、プログラムの一覧、お願いと条件、と役割が分かれています。コロンの後ろで数を数え、If と Please の文で条件を確かめます。',
    points: Object.freeze([
      Object.freeze([6, 'コロン（:）の後ろで、3つのプログラムを具体的に挙げています。数（three）の予告と、そのあとの並びの数が合っているかを確かめましょう。']),
      Object.freeze([9, 'Please do not ... は「〜しないでください」という禁止のお願いです。音楽室で食べたり飲んだりしない、という注意は、設問でよく聞かれます。']),
      Object.freeze([10, 'If you want to see the science show は条件で、そのあとが「11時までに入口で券をもらう」です。条件つきのお願いは、時刻と場所までそろえて読みます。']),
    ]),
    exam: '科学ショーを見たい人が読むべき文は10文目です。7文目（歌のコンテストは10時から）の時刻とまぜないようにしましょう。',
    roles: Object.freeze([[2, 'purpose'], [6, 'supporting'], [9, 'request'], [10, 'request']]),
  }),
  br4_new_captain: Object.freeze({
    lead: '3段落の物語文です。主人公の立場や気持ちが、はじめと終わりでどう変わるかを追います。At first は「あとで変わる」という予告の語です。前と後ろで話が合わないと感じたら、間の文に戻りましょう。',
    points: Object.freeze([
      Object.freeze([4, 'At first ... but で、「はじめはがんばったが、ほかの部員は聞かなかった」と、うまくいかない場面を示します。At first は「あとで変わる」という予告です。']),
      Object.freeze([6, 'hitting balls が a first-year student を説明し、「ボールを打っている1年生」です。この出会いが物語の転機になります。']),
      Object.freeze([9, 'still not the strongest player, but now everyone ... trusts him で、but（▷◁）の後ろ「今はみんなが信頼している」が、筆者の重く見ている結末です。']),
    ]),
    exam: '4文目と9文目が食いちがって見えたら、その間の6〜8文目（下級生を手伝った → みんなが質問に来た）に戻ります。変化の理由は、間に書かれた出来事にあります。',
    roles: Object.freeze([[2, 'setting'], [4, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  br4_himeji_trip: Object.freeze({
    lead: '3段落の物語文で、旅行の出来事を時間の順に追います。so の前が原因、後ろが結果。指示語が2つ入る文は、1つずつ前に戻って何を指すか確かめながら読みます。',
    points: Object.freeze([
      Object.freeze([3, 'so（▷）の前「雨が強く降った」が原因、後ろ「外に出られなかった」が結果です。原因を聞く問題は so の前を答えます。']),
      Object.freeze([5, 'but（▷◁）の前「ユキは退屈していた」、後ろ「祖父が昔の話をしてくれた」。この話が、気持ちが変わるきっかけです。']),
      Object.freeze([6, 'They は前の文の old stories（昔の話）を、it は Himeji Castle を指します。指示語が2つある文は、1つずつ前に戻って確かめましょう。']),
    ]),
    exam: 'They を「ユキの家族」と取るのがひっかけです。動詞 were very interesting（とてもおもしろかった）に合うのは、人ではなく「話」です。',
    roles: Object.freeze([[1, 'setting'], [3, 'problem'], [5, 'climax'], [9, 'resolution']]),
  }),
  br4_email_emma: Object.freeze({
    lead: 'Eメールです。メールでは「相手に何を聞いているか・頼んでいるか（用件）」がいちばん大事です。that・what のまとまりを1つの名詞として読み、Could you の文にマークを付けます。',
    points: Object.freeze([
      Object.freeze([3, 'I was surprised that ... は、that の後ろに驚いた中身が来ます。「日本の生徒が自分の教室をそうじすること」に驚いた、と読みます。']),
      Object.freeze([6, 'what I should see there は「そこで何を見るとよいか」というひとかたまりで、know の目的語です。これが1つ目の質問です。']),
      Object.freeze([7, 'Could you tell me ... ? はていねいなお願いで、how I can get to your town from Osaka が聞きたい中身です。大阪からソラの町への行き方が2つ目の質問です。']),
    ]),
    exam: '「エマがソラに教えてほしいこと」は7文目です。4文目（オーストラリアの学校では職員がそうじする）はエマの学校の説明で、お願いではありません。',
    roles: Object.freeze([[2, 'purpose'], [5, 'supporting'], [6, 'request'], [7, 'request']]),
  }),
  br4_birthday_cake: Object.freeze({
    lead: '3段落の物語文で、計画から結末まで時間の順に進みます。has never のような経験の形、受け身の形、When で始まる節の区切りに注意して、「だれが何をしたか」を捉えます。',
    points: Object.freeze([
      Object.freeze([2, 'has never made は「一度も作ったことがない」という経験の否定です。初めての挑戦だと分かると、最後の父の言葉の重みが伝わります。']),
      Object.freeze([6, 'were chosen by Mei は受け身で、「メイがいちごを選んだ」と言い換えられます。by の後ろが、それをした人です。']),
      Object.freeze([7, 'When で始まる部分（父が帰ってケーキを見たとき）と、he smiled and thanked them の主節の2つの節からできています。節の数は、主語と動詞の組の数で数えます。']),
    ]),
    exam: '節の数を聞く問題は、came と saw、smiled と thanked のように動詞が4つあっても、主語と組になるまとまりは2つ、と数えるのがポイントです。',
    roles: Object.freeze([[1, 'setting'], [2, 'problem'], [5, 'climax'], [8, 'resolution']]),
  }),
  br4_reading_club: Object.freeze({
    lead: '図書館の案内文です。「だれのためか・何ができるか・注意・申し込み方」の4つを探して読みます。If の条件の文と、Not every のような部分の否定の文で止まりましょう。',
    points: Object.freeze([
      Object.freeze([7, 'If で始まる条件の文です。「夏の間に20冊読めば、特別な賞がもらえる」。冊数と時期をそろえて読みましょう。']),
      Object.freeze([8, 'Not every book は「すべての本が借りられるわけではない」という部分の否定です。9文目の「新しい雑誌は館内だけ」が、借りられない本の例です。']),
      Object.freeze([11, 'To join the club は「クラブに入るには」と目的を表し、そのあとが手順（親といっしょに受付に来る）です。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「図書館のすべての本が借りられる」が8文目に反するひっかけです。正解は7文目の言い換えです。',
    roles: Object.freeze([[3, 'purpose'], [7, 'supporting'], [8, 'transition'], [11, 'request']]),
  }),
  br4_piano: Object.freeze({
    lead: '3段落の物語文で、何年もの時間をまたいで主人公の成長を追います。Also（足す）と But（向きを変える）を区別し、that 以下で名詞を説明する部分を外して、文の骨組みを捉えます。',
    points: Object.freeze([
      Object.freeze([4, 'that she gave him が The music を説明しているので、文の骨組みは The music … was difficult です。説明の部分を外してから、主語と動詞を決めましょう。']),
      Object.freeze([6, 'But で始まる先生の言葉が、物語の転機です。直前の4・5文目の「難しい・サッカーもしたい」という気持ちに対して、続けるきっかけを与えています。']),
      Object.freeze([9, 'He is glad that ... は、that の後ろに「うれしい中身」が来ます。「レッスンをやめなかったこと」がうれしい、と読み、結末の気持ちを捉えます。']),
    ]),
    exam: 'Also（5文目）は前の内容に同じ向きの内容を足す目印です。But（6文目）と取りちがえて、向きが変わると読まないようにしましょう。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [6, 'climax'], [9, 'resolution']]),
  }),
  br4_helping_home: Object.freeze({
    lead: '意見を述べる説明文です。具体例から主張へ進む文章なので、For example の前の文が何を言っているかを確かめ、最後の So・should の文で筆者の主張を読み取ります。',
    points: Object.freeze([
      Object.freeze([2, 'For example（括弧）の後ろは、1文目の help their families at home の具体例です。例はトピックセンテンスを支える文なので、例の前の文が伝えたいことです。']),
      Object.freeze([6, 'But（▷◁）の前「疲れる」、後ろ「誇りに思っている」で、because（◁）の後ろがその理由（両親がとても忙しい）です。目印が2つある文は、1つずつ区切って読みます。']),
      Object.freeze([10, 'So で始まる最後の文が、筆者の主張です。should（〜するべきだ）は意見を表す語なので、主張の文を見つける目印になります。']),
    ]),
    exam: 'C（補語）を聞く問題は、makes her tired の形で「彼女を疲れた状態にする」と読み、tired を答えます。her を選ぶのがひっかけで、それは O（目的語）です。',
    roles: Object.freeze([[1, 'thesis'], [2, 'supporting'], [7, 'supporting'], [10, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br4_my_uncle: Object.freeze({
    lead: '意見文（論説文）で、「問題 → だれかの体験（例）→ わたしの考え」の型です。体験の段落は、最後の意見を支える例として読みます。「〜しなくてよい」と「〜してはいけない」の打ち消しを取りちがえないように注意しましょう。',
    points: Object.freeze([
      Object.freeze([2, 'コンマにはさまれた a pilot at a big airport は、My uncle の説明です。外すと My uncle says that is all right. となり、that is all right の that は1文目の「答えられないこと」を指します。']),
      Object.freeze([4, 'But he was not good at sports, so he gave up that wish. は、but（▷◁）と so（▷）が1文に入っています。「野球選手になりたかった → でも得意でなかった → だからあきらめた」と順に追いましょう。']),
      Object.freeze([6, 'I think で始まるのが、筆者の意見です。do not have to は「〜しなくてよい」で、「〜してはいけない」ではありません。打ち消しの意味を取りちがえると、主張が逆になります。']),
    ]),
    exam: '筆者の考えを聞く問題では、おじの意見（2文目）ではなく、6・7文目の I think と We should の文を根拠にします。',
    roles: Object.freeze([[1, 'thesis'], [3, 'supporting'], [6, 'transition'], [7, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([6, 2, '第2文のおじの言葉「それでかまわない」を、第6文で「今、仕事を選ばなくてよい」と、筆者自身の考えとして言い換えています。']),
    ]),
  }),
  br4_elephants: Object.freeze({
    lead: '3段落の説明文で、段落ごとにトピックセンテンスがあります。数字や比べる形が多いので、何についての数字かを確かめながら読み、知らない語はすぐ近くの言い換えで意味を決めます。',
    points: Object.freeze([
      Object.freeze([1, 'living on land が後ろから the largest animals を説明し、「陸に住む、いちばん大きな動物」です。名詞のあとの -ing のまとまりは、その名詞の説明です。']),
      Object.freeze([3, 'called trunks（trunks と呼ばれる）が、すぐ前の their long noses を説明しています。知らない語の意味は、すぐ近くの言い換えで分かります。']),
      Object.freeze([7, 'but（▷◁）と so（▷）が1文に入っています。「動物園にゾウは多い → でも広い場所がいる → だから飼うのは簡単ではない」と、つながりを順に読みましょう。']),
    ]),
    exam: '比べる問題（2文目）は、heavier than four cars の形から「ゾウと車4台を重さで比べている」と答えます。大きさや速さを選ぶのがひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [4, 'supporting'], [5, 'transition'], [9, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br3_river_clean_up: Object.freeze({
    lead: 'ボランティア募集の案内文です。読む前に「何をするか・いつどこで・持ち物・参加の条件・申し込みの期限」を探すと決めます。because・Not all・If の文で止まり、条件を正確に読みましょう。',
    points: Object.freeze([
      Object.freeze([6, 'because（◁）の後ろ「手袋と袋を配る」が、道具がいらない理由です。設問「作業の前に市が配る物」の根拠はこの文です。']),
      Object.freeze([8, 'Not all volunteers have to ... は「全員が3時間働く必要はない」という部分の否定です。次の9文目「中学生は10時30分に帰ってもよい」が、その中身です。']),
      Object.freeze([11, 'If you are interested で始まる申し込みの文です。だれに（市役所）・どうやって（メール）・いつまでに（6月1日）の3つをそろえて読みます。']),
    ]),
    exam: '案内文の最後の13〜15文目は、去年の成果と参加をすすめる文です。設問が「参加の条件」を聞いているときは、ここではなく8〜11文目に戻ります。',
    roles: Object.freeze([[2, 'purpose'], [5, 'supporting'], [7, 'request'], [11, 'request']]),
  }),
  br3_homestay: Object.freeze({
    lead: '近況を報告するEメールです。お願いではなく報告のメールなので、「何が変わったか・これから何をするか」を追います。At first が出たら、あとで何が変わるのかを待ちかまえて読みます。',
    points: Object.freeze([
      Object.freeze([6, 'At first, I could not understand ... と次の7文目 But now I can follow ... が組で、「最初は分からなかった → 今はほとんど分かる」という変化を示します。At first は変化の予告です。']),
      Object.freeze([9, 'so ... that ... は「とても〜なので…」です。湖がとても美しかったので、100枚以上の写真をとった、と原因と結果を読みます。']),
      Object.freeze([10, 'them は前の文の more than a hundred pictures を指します。代名詞は、すぐ前の文の名詞から、意味が合うものを選びます。']),
    ]),
    exam: '「来週すること」は13文目（日本の文化についての短いスピーチ）です。14文目の I am a little nervous, but ... は気持ちで、but の後ろの「よい機会だ」が筆者の考えです。',
    roles: Object.freeze([[2, 'purpose'], [7, 'supporting'], [13, 'transition'], [15, 'concluding']]),
  }),
  br3_helen_keller: Object.freeze({
    lead: '人物の一生を伝える説明文（伝記）です。伝記は年号と出来事を時間の順に追い、「苦労 → 転機 → その後の人生」の流れで読みます。最後の文が伝えたいことのまとめになっているかを確かめましょう。',
    points: Object.freeze([
      Object.freeze([4, 'so（▷）の前「何がほしいか伝えられない」が原因、後ろ「よく怒っていた」が結果です。言葉を学ぶ前の苦しさが、この文で分かります。']),
      Object.freeze([6, 'Helen was taught many words by Anne. は受け身で、「アンがヘレンにたくさんの言葉を教えた」と言い換えられます。教えた人は by の後ろです。']),
      Object.freeze([8, 'At that moment は、7文目の出来事（水に手を入れて water とつづった）の瞬間を指します。「すべての物に名前がある」と分かったことが、ヘレンの人生の転機です。']),
    ]),
    exam: '第3段落の内容を予想する問題は、「言葉を学んだあと、どんな人生を送ったか」を選びます。伝記は「苦労 → 転機 → その後の人生」の順に進むと覚えておきましょう。',
    roles: Object.freeze([[1, 'thesis'], [7, 'supporting'], [9, 'transition'], [15, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br3_christmas_australia: Object.freeze({
    lead: '2つの場所を比べる説明文です。比べる文章では、何と何を、どの点で比べているかを組にして読みます。However の後ろが筆者の重く見る側です。',
    points: Object.freeze([
      Object.freeze([2, 'However（▷◁）の前は日本（冬）、後ろはオーストラリア（夏）です。筆者が重く見ているのは However の後ろで、この文章全体がこのちがいの説明になります。']),
      Object.freeze([3, 'much warmer than in Tokyo は比べる形で、「シドニーのクリスマスの日は東京よりずっと暖かい」です。何と何を（シドニーと東京）・何で（暖かさ）比べているかを組にします。']),
      Object.freeze([9, 'コンマにはさまれた like people in many other countries を外すと、Australians still enjoy old songs about snow. が残ります。挟まれた部分は、あとから足す説明です。']),
    ]),
    exam: '筆者が重く見ている内容は、However の後ろの「オーストラリアでは夏に来る」です。日本のクリスマスの話は、比べるための前置きです。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([14, 2, '第2文の「オーストラリアでは夏に来る」というちがいを、第14文で「同じ祭りでも、場所によってちがって見える」と、一般的な言い方に言い換えています。']),
    ]),
  }),
  br3_koalas: Object.freeze({
    lead: '4段落の説明文で、よくある思いこみを打ち消す流れがあります。In other words（⬜︎）のあとは言い換えなので、難しい語の意味を教えてくれます。so と because で原因と結果の向きを確かめましょう。',
    points: Object.freeze([
      Object.freeze([3, 'because（◁）の後ろ「1日に約20時間眠る」が、なまけ者だと思われる理由です。この思いこみを、第2段落で打ち消していきます。']),
      Object.freeze([6, 'In other words（⬜︎）は「言いかえると」で、5文目の digest（消化する）をやさしく言い換えています。難しい語のすぐあとの In other words は、意味を教えてくれる文です。']),
      Object.freeze([8, 'So koalas are not lazy. は、第2段落の理由から導いた結論です。短い文ですが、文章の前半でいちばん伝えたいことです。']),
    ]),
    exam: '原因を聞く問題（7文目）は、so の前「葉からとても少ないエネルギーしか得られない」を答えます。so の後ろ「たくさん眠る必要がある」は結果なので、原因ではありません。',
    roles: Object.freeze([[3, 'thesis'], [7, 'supporting'], [10, 'transition'], [8, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([9, 8, '第8文の「コアラはなまけ者ではない」を、第9文で「長い眠りは、特別な食べ物で生きるかしこいやり方」と、肯定の形に言い換えています。']),
    ]),
  }),
  br3_letter_in_bag: Object.freeze({
    lead: '4段落の物語文で、主人公の気持ちが複雑に動く話です。but の前後で表の気持ちと本音が分かれる所に注意し、気持ちが変わったきっかけを探しながら読みます。',
    points: Object.freeze([
      Object.freeze([5, 'happy for her friend, but she also felt a little sad で、but（▷◁）の後ろの「少し悲しかった」が、このあとの行動（話さなくなる）につながる本音です。because の後ろがその理由です。']),
      Object.freeze([9, 'your piano always makes me brave は「あなたのピアノがいつもわたしを勇気づける」です。makes me brave の brave が C（補語）で、me がどうなるかを表します。']),
      Object.freeze([14, '最後の文が、この物語で主人公が学んだこと（テーマ）です。「本当の友達とは、相手の成功を喜べる人だ」。物語の主題を聞く設問の根拠です。']),
    ]),
    exam: '「マイが泣いた理由」は、手紙の中身（9文目）から考えます。手紙がいやだったのではなく、サキの本当の気持ちを知ったからです。前の文に戻って、気持ちのつながりを確かめましょう。',
    roles: Object.freeze([[4, 'setting'], [6, 'problem'], [9, 'climax'], [14, 'resolution']]),
  }),
  br3_recycling: Object.freeze({
    lead: '意見文（論説文）で、「反対意見 → わたしの意見 → 理由と例 → 限界を認める → それでも意見」という型です。Of course から But への流れは、論説文の大事な型なので必ず止まりましょう。',
    points: Object.freeze([
      Object.freeze([3, 'I believe で始まる文が、筆者の意見（トピックセンテンス）です。1・2文目の反対意見のあとに置かれ、ここから理由が続きます。']),
      Object.freeze([8, 'so（▷）の後ろ「リサイクルは人の仕事も生む」が、理由の2つ目です。6文目の also と合わせて、理由がいくつあるかを数えながら読みます。']),
      Object.freeze([10, '9文目の Of course で「すべての問題は解決できない」と限界を認め、But で「みんなが少しずつやれば大きなちがいになる」と意見に戻ります。But の後ろが主張です。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「リサイクルですべての問題が解決する」が9文目に反するひっかけです。1文目「大変すぎると言う人もいる」は本文どおりの内容です。',
    roles: Object.freeze([[3, 'thesis'], [5, 'supporting'], [9, 'transition'], [10, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([12, 10, '第10文の「みんなが少しずつやれば」を、第12文で「小さな一歩から始めよう」と、呼びかけの形に言い換えています。']),
    ]),
  }),
  br3_basketball: Object.freeze({
    lead: '物の始まりを伝える説明文で、時間の順に進みます。that 以下で名詞を説明する部分を外して骨組みを捉え、主語と組になる動詞を数えながら読みます。',
    points: Object.freeze([
      Object.freeze([4, 'too cold to play sports outside は「寒すぎて外で運動できない」です。これが、体育館でできるゲームが必要になった理由です。']),
      Object.freeze([5, 'that students could play inside が a game を説明し、「生徒が中でできるゲーム」です。このネイスミスの願いが、バスケットボールが生まれたきっかけです。']),
      Object.freeze([6, 'put と tried の2つの動詞が、それぞれの主語（He・the players）と組になっています。and で結ばれた2つの文だと分かれば、「だれが何をしたか」が整理できます。']),
    ]),
    exam: '動詞の数を聞く問題は、主語と組になっている動詞だけを数えます。to throw は主語と組になっていないので数えません。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [9, 'transition'], [12, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([12, 10, '第10文の「200以上の国で行われ、オリンピックの競技になった」を、第12文で「世界で人気のスポーツになった」とまとめて言い換えています。']),
    ]),
  }),
  br3_breakfast: Object.freeze({
    lead: '3段落の説明文です。Why で始まる問いの文は「このあと理由が来る」という予告です。Some say ..., and others say ... のように意見を並べる形に注意しながら読みましょう。',
    points: Object.freeze([
      Object.freeze([4, 'our brains need food to start working（脳が働き始めるのに食べ物がいる）が、朝食が大切な理由のトピックセンテンスです。3文目の「寝ている間もエネルギーを使う」と組で読みます。']),
      Object.freeze([7, 'Some say ..., and others say ... は「〜と言う人もいれば、…と言う人もいる」です。若者が朝食を食べない理由が2つ並んでいるので、2つとも捉えます。']),
      Object.freeze([8, 'eaten on the way to school が a banana を後ろから説明し、「学校に行く途中で食べるバナナ」です。better than nothing（何もないよりよい）が、この文の伝えたいことです。']),
    ]),
    exam: '「若者が朝食を食べない理由」は7文目です。11文目の医者の話（朝食を食べる子は健康なことが多い）を選ぶのは、理由を聞く設問への答えとしてずれたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [4, 'supporting'], [6, 'transition'], [9, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br3_smartphones: Object.freeze({
    lead: '意見文（論説文）で、「現状 → よい点と問題点 → わたしの考え → 例」と進みます。コロンの後ろに並ぶ中身を数え、I think の文で筆者の意見を読み取ります。',
    points: Object.freeze([
      Object.freeze([3, 'but（▷◁）の後ろ「問題もある」が段落の話題で、コロン（:）の後ろに問題の中身が3つ並びます。sleep less・study less・spend less time と、同じ形の並びを数えましょう。']),
      Object.freeze([4, '主語は The number of hours that we spend on our phones each day と長く、中心の名詞は number です。that 以下は hours の説明なので、外すと The number ... is something to think about. が骨組みです。']),
      Object.freeze([5, 'I think で始まるのが筆者の意見で、to make は「作ること」と is の後ろで主語の中身を表します。「いちばん大事なのは、自分たちの決まりを作ること」が主張です。']),
    ]),
    exam: '主張を聞く問題で「スマートフォンを使わないほうがよい」を選ぶのがひっかけです。筆者は8文目で「道具なので使い方を自分で決めるべきだ」と言っています。',
    roles: Object.freeze([[2, 'supporting'], [3, 'thesis'], [6, 'supporting'], [8, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([8, 5, '第5文の「自分たちの決まりを作ること」を、第8文で「使い方を自分たちで決めるべき」と言い換えています。']),
    ]),
  }),
  brp2_work_experience: Object.freeze({
    lead: '先生から生徒へのお知らせのメールです。期間・選び方・申し込みの期限・注意を探して読みます。Please の文と To apply の文、by のあとの日付にマークを付けましょう。',
    points: Object.freeze([
      Object.freeze([6, 'Please で始まるお願いの文で、「リストを見て、行きたい所を3つ選ぶ」です。choose three places that you are interested in の that 以下が places を説明しています。']),
      Object.freeze([7, 'To apply（申し込むには）は目的を表し、そのあとが手順です。だれに（担任）・いつまでに（10月10日）を組にして読みましょう。']),
      Object.freeze([8, 'but の後ろ「いつもできるとは限らない」は、第1希望に必ず行けるわけではない、という注意です。may not always は言い切らない言い方で、選択肢でも同じ弱さを選びます。']),
    ]),
    exam: '「10月10日までにすること」は7文目（用紙を担任に出す）です。9文目の報告書は、体験のあとに書くものなので、時期がずれたひっかけです。',
    roles: Object.freeze([[3, 'purpose'], [6, 'request'], [7, 'request'], [12, 'request']]),
  }),
  brp2_plastic: Object.freeze({
    lead: '4段落の説明文で、段落ごとのトピックセンテンスが話題を示します。However で向きが変わる所、because と As a result で原因と結果をつなぐ所にマークを付けて読みます。',
    points: Object.freeze([
      Object.freeze([5, 'because（◁）の後ろ「えさのように見えるから」が、魚や鳥がかけらを食べる理由です。6文目の As a result（その結果）が、その先に起きること（病気や死）を示します。']),
      Object.freeze([8, 'For example（括弧）の後ろは、7文目「多くの国がごみを減らそうとしている」の具体例です。例の前の文が伝えたいこと、例はそれを支える文です。']),
      Object.freeze([16, 'but の前「リサイクルは欠かせない」、後ろ「一人ひとりの協力がいる」です。but の後ろが筆者の結論で、文章全体のしめくくりの文です。']),
    ]),
    exam: '第2段落の役割は、3文目のトピックセンテンス（プラスチックは簡単には消えない）から「海で動物に害を与えるしくみ」と答えます。取り組みの話は第3段落です。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [10, 'transition'], [16, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([16, 10, '第10文の「多くの人が加われば大きなちがいになる」を、第16文で「一人ひとりの協力が必要」と言い換えています。']),
    ]),
  }),
  brp2_robots: Object.freeze({
    lead: '4段落の説明文です。受け身の文は「だれが何をするか」に言い換え、but の前後でどちらが重く見られているかを確かめます。rather than の文では、どちらが筆者の考えかを区別します。',
    points: Object.freeze([
      Object.freeze([3, 'food is carried to the tables by robots は受け身で、「ロボットが料理をテーブルに運ぶ」と言い換えられます。だれがするかは by の後ろです。']),
      Object.freeze([8, 'but（▷◁）の前「同じ作業のくり返しは得意」、後ろ「人の気持ちを理解するのは苦手」。後ろの内容が、人がロボットといっしょに働く意味（9文目）につながります。']),
      Object.freeze([14, 'Rather than fearing robots（ロボットをおそれるより）は退ける考え、we should expect to learn ... が主張です。rather than の前後で、どちらが筆者の考えかを区別します。']),
    ]),
    exam: '筆者が重く見ている内容は、8文目の but の後ろです。「同じ作業をくり返すのが得意」は前置きなので、結論につながる内容としてはひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([14, 9, '第9文の「ロボットとうまく働く力」を、第14文で「ロボットといっしょに働く新しいやり方を学ぶ」と言い換えています。']),
    ]),
  }),
  brp2_sleep: Object.freeze({
    lead: '5段落の説明文で、段落ごとのトピックセンテンスを拾うと全体がつかめます。比べる文は「何と何を、どの点で」を組にし、知らない語は次の文の具体的な様子から意味を決めます。',
    points: Object.freeze([
      Object.freeze([5, 'remember ... better than students who stay up late は比べる形です。よく眠る生徒と夜ふかしする生徒を、「勉強したことを覚えているか」で比べています。']),
      Object.freeze([6, 'drowsy の意味は、次の7文目「目を開けていられない」「注意を向けにくい」から「眠い」と分かります。知らない語は、次の文の具体的な様子から意味を決めます。']),
      Object.freeze([9, 'so（▷）の前が理由（画面の光が脳にまだ昼だと伝える）、後ろが結果（眠りにくくなる）です。8文目の原因の具体的なしくみを説明しています。']),
    ]),
    exam: '「睡眠不足の原因」は8文目です。13文目の「始業を遅くした学校」は対策の例なので、原因を聞く設問ではひっかけになります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([14, 3, '第3文の「体と脳の両方に大切」を、第14文で「体と心の健康の両方に欠かせない」と言い換えています。']),
    ]),
  }),
  brp2_washi: Object.freeze({
    lead: '3段落の説明文です。Because で始まる文は理由が先に来る形です。This is because ... のように、This が前の文全体を指す所では、必ず前に戻って中身を確かめましょう。',
    points: Object.freeze([
      Object.freeze([3, 'Because the fibers are long（せんいが長いので）が理由、washi is thin but very strong が結果です。薄いのに強い、という和紙の性質の理由がこの文にあります。']),
      Object.freeze([5, 'which repair old books and paintings with it は museums around the world の説明で、it は washi を指します。関係詞が出たら、どの名詞を説明しているかを確かめましょう。']),
      Object.freeze([6, 'This is because ... は「これは〜だからだ」で、This は前の5文目（世界中の美術館が和紙で修理している）を指します。和紙が長持ちすることが、その理由です。']),
    ]),
    exam: 'This が指す内容を聞く問題は、すぐ前の文の中身をまるごと答えます。「和紙の歴史」など前の段落の内容を選ぶのは、戻る範囲をまちがえたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  brp2_bees: Object.freeze({
    lead: '4段落の説明文で、よくある思いこみを打ち消してから本当の働きを説明します。But の後ろで話題が決まり、not ... all のような部分の否定の文では、何が分かっていて何が分かっていないのかを区別します。',
    points: Object.freeze([
      Object.freeze([2, 'But（▷◁）の後ろ「はちみつを作るよりずっと多くのことをする」が、文章の話題です。この文を読んだら、次の段落でその「多くのこと」が説明されると予想できます。']),
      Object.freeze([7, 'found that ... の後ろが発見の中身で、where flowers are は tell の伝える内容です。「花がどこにあるかを、ほかのハチにおどりで伝える」と読みます。']),
      Object.freeze([10, 'do not know all the reasons は「理由をすべて知っているわけではない」という部分の否定です。but の後ろで、分かっている原因の一部（農薬と病気）が示されます。']),
    ]),
    exam: '部分の否定（not ... all）は、「何も分からない」と取ると逆の意味になります。後ろの but の文に「分かっていること」が書かれている、と確かめて答えます。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [9, 'transition'], [16, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([11, 5, '第5文の「ハチがいないと多くの果物や野菜がよく育たない」を、第11文で「ハチを守ることは食べ物を守ること」と言い換えています。']),
    ]),
  }),
  brp2_curry: Object.freeze({
    lead: '4段落の説明文で、物が伝わった道すじを場所と時代の順に追います。However で向きが変わる所に注意し、had＋過去分詞の形で出来事の前後を確かめましょう。',
    points: Object.freeze([
      Object.freeze([2, 'However（▷◁）は、1文目「日本でとても人気」と反対の向きの内容を示します。「もともと日本の料理ではない」が、この文章で説明していく話題です。']),
      Object.freeze([4, 'living in India が British people を後ろから説明し、「インドに住んでいたイギリスの人々」です。had brought は、日本に伝わるより前にイギリスに持ち帰っていた、という時の順を表します。']),
      Object.freeze([14, 'It is interesting that ... で、筆者の感想としてまとめます。「インドの料理が、イギリスを通って日本の文化の一部になった」が、文章全体の要点です。']),
    ]),
    exam: 'カレーが日本に来た経路は、3文目の「インドから、イギリスによって日本に」です。「インドから直接日本に来た」を選ぶのがひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [9, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([14, 3, '第3文の「インドから、イギリスによって日本に伝えられた」を、第14文で「インドの料理が、イギリスを通って日本の文化の一部になった」と言い換えています。']),
    ]),
  }),
  brp2_tourism: Object.freeze({
    lead: '意見文（論説文）で、「よい面 → 一方で悪い面 → わたしの意見 → 提案」の型です。In my opinion の文で主張を見つけ、only if のような条件まで読み落とさないようにします。',
    points: Object.freeze([
      Object.freeze([3, 'On the other hand（一方で）が、よい面から悪い面へ向きを変えます。コロン（:）の後ろ「混みすぎている」が、a serious problem の中身です。']),
      Object.freeze([6, 'tourists can help towns, but only if their visits are managed well で、but の後ろの「うまく管理されたときだけ」が条件つきの主張です。only if を落とすと意味が変わります。']),
      Object.freeze([14, 'With careful planning（注意深い計画があれば）が、6文目の「うまく管理されたとき」の言い換えです。最初の意見と最後の文が同じことを言う、意見文の基本の型です。']),
    ]),
    exam: '筆者の考えは6文目と14文目です。「観光客を減らすべきだ」は、筆者が観光は町の助けになると認めているので言いすぎのひっかけです。',
    roles: Object.freeze([[2, 'supporting'], [3, 'transition'], [6, 'thesis'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([14, 6, '第6文の「うまく管理されたときだけ」を、第14文で「注意深い計画があれば」と言い換えています。']),
    ]),
  }),
  brp2_online_classes: Object.freeze({
    lead: '5段落の意見文（論説文）で、However が2回出てきます。それぞれが何から何へ向きを変えるのかを確かめながら読み、The best way の文で筆者の結論を捉えます。',
    points: Object.freeze([
      Object.freeze([4, 'Students can watch ... と they can study ... が and で並び、どちらも「主語＋can＋動詞」の同じ形です。よい点が2つあると数えながら読みます。']),
      Object.freeze([8, 'that we make in the classroom が The friends を説明しているので、文の骨組みは The friends … teach です。how to work with other people が、友達が教えてくれる中身です。']),
      Object.freeze([13, 'The best way may be to use both kinds of classes wisely. が結論のトピックセンテンスです。14文目の For example で、両方を使う具体的な方法が示されます。']),
    ]),
    exam: '主語と動詞の組を聞く問題では、we make を選ぶのがひっかけです。that 以下を外すと、文全体の動詞が teach だと分かります。',
    roles: Object.freeze([[3, 'supporting'], [7, 'transition'], [10, 'transition'], [13, 'thesis']]),
    restates: Object.freeze([
      Object.freeze([15, 13, '第13文の「両方の授業を賢く使う」を、第15文で「両方の強みを生かせる」と言い換えています。']),
    ]),
  }),
  brp2_community_cafe: Object.freeze({
    lead: '4段落の物語文で、主人公の気持ちの変化を追います。so の前後で原因と結果、but の前後で変わらない気持ちと変わった気持ちを分けて読みましょう。',
    points: Object.freeze([
      Object.freeze([4, 'so（▷）の前「恥ずかしがりで知らない人と話すのが好きでない」が原因、後ろ「はじめは断った」が結果です。この苦手な気持ちが、物語の問題です。']),
      Object.freeze([7, 'When で始まる部分、the man smiled and said、he could now see ... と、主語と動詞の組が3つあります。お年寄りが喜んだこの場面が、物語の転機です。']),
      Object.freeze([9, 'but（▷◁）の前「今でも緊張する」、後ろ「人を助けると自分もうれしいと分かった」。but の後ろが、主人公が学んだことです。']),
    ]),
    exam: '「苦手だったのに毎週通った理由」は、間の6・7文目（お年寄りが喜んでくれた）と、9文目の but の後ろに戻って答えます。苦手な気持ちが消えたのではない点に注意しましょう。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  br2_renewable_energy: Object.freeze({
    lead: '4段落の説明文で、利点と弱点の両方を示してから結論へ進みます。段落ごとのトピックセンテンスで「利点の段落か、弱点の段落か」を先に決め、Therefore の文で結論を確かめます。',
    points: Object.freeze([
      Object.freeze([5, 'much cheaper than they were ten years ago は比べる形で、「今の太陽光パネル」と「10年前のパネル」を値段で比べています。so の後ろが、その結果（多くの家や会社が買える）です。']),
      Object.freeze([7, 'Because で始まる理由「天気に左右される」が、いつも安定した電気を送れない原因です。第3段落のトピックセンテンス（6文目の weak points）の中身にあたります。']),
      Object.freeze([12, 'Therefore（▷）で、11文目の欠点（森を切ると生態系をこわす）から、「きれいなエネルギーと自然を守ることの釣り合いをとる計画がいる」と結論を出します。']),
    ]),
    exam: '第3段落の役割は、6文目のトピックセンテンスから「再生可能エネルギーの弱点を説明する」です。利点の話（第2段落）とまぜないように、段落の1文目で区切ります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [6, 'transition'], [12, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br2_antibiotics: Object.freeze({
    lead: '4段落の説明文で、時間の順に進んでから、使い方の注意で結ぶ文章です。難しい語はすぐ後ろの説明で意味を捉え、not all のような部分の否定と、For this reason の文で止まります。',
    points: Object.freeze([
      Object.freeze([2, 'bacteria のすぐ後ろにコンマで tiny living things that cause many kinds of illness と説明があります。難しい語は、すぐ後ろの言い換えで意味を捉えます。']),
      Object.freeze([6, 'not all illnesses can be treated は「すべての病気が治せるわけではない」という部分の否定です。7文目の For example（かぜはウイルスが原因）が、その具体例です。']),
      Object.freeze([11, 'For this reason は、9・10文目（使いすぎると細菌が効かなくなる・将来、治しにくくなる）を受けた結論です。only when a doctor tells them to（医師に言われたときだけ）が大事な条件です。']),
    ]),
    exam: '受け身の文（3文目）を「だれが何をしたか」に言い換える問題は、by の後ろのフレミングを主語にします。部分の否定（6文目）は、「どの病気も治せない」と取るのがひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [6, 'transition'], [11, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br2_false_news: Object.freeze({
    lead: '4段落の意見文（論説文）で、2つの意見を並べたあとに筆者の意見が来ます。Some people ... Others ... は筆者の意見ではありません。In my view の文で主張を確かめましょう。',
    points: Object.freeze([
      Object.freeze([2, 'but（▷◁）の後ろ「暗い面もある」が話題で、コロン（:）の後ろがその中身（まちがった情報が速く広がる）です。コロンは「つまり」と読みかえます。']),
      Object.freeze([5, 'Some people argue ... と6文目の Others say ... は、2つの意見を並べた形です。どちらも筆者の意見ではなく、筆者は7文目で自分の考えを述べます。']),
      Object.freeze([7, 'In my view, the most effective solution is education. が主張です。8文目で「学校は情報の出どころと証拠を確かめる方法を教えるべきだ」と、教育の中身を具体的に示します。']),
    ]),
    exam: '筆者の意見を聞く問題で「SNSの会社がまちがった情報をすべて消すべきだ」を選ぶのがひっかけです。それは5文目の、ほかの人の意見です。',
    roles: Object.freeze([[2, 'thesis'], [3, 'supporting'], [7, 'transition'], [15, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([15, 8, '第8文の「情報の出どころと証拠を確かめる方法を教える」を、第15文で「読んだことを注意深く考えるようになること」と言い換えています。']),
    ]),
  }),
  br2_homework: Object.freeze({
    lead: '4段落の意見文（論説文）です。Although の節は「認める部分」で、筆者の主張は主節にあります。However と Although の文で止まり、最後の After all の文で全体のまとめを確かめます。',
    points: Object.freeze([
      Object.freeze([4, 'Too much homework can make students tired and stressed は make＋O＋C の形で、students が O、tired and stressed が C です。「生徒を疲れさせる」と読みます。']),
      Object.freeze([6, 'Although（〜だけれども）の後ろは認める部分、I do not think schools should stop giving it が筆者の主張です。Although の節ではなく、主節に筆者の伝えたいことがあります。']),
      Object.freeze([15, 'After all（結局のところ）で始まる最後の文が、文章全体のまとめです。「宿題のいちばんの目的は、学ぶことを好きにさせることだ」。']),
    ]),
    exam: '筆者が重く見ている内容を聞く問題は、6文目の主節「学校は宿題を出すのをやめるべきではない」です。Although の節（宿題には問題がある）を選ぶのがひっかけです。',
    roles: Object.freeze([[3, 'transition'], [4, 'supporting'], [6, 'thesis'], [15, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([11, 7, '第7文の「ちょうどよい種類と量の宿題を出す」を、第11文で「生徒の重荷ではなく、学びを支えるもの」と言い換えています。']),
    ]),
  }),
  br2_aging_society: Object.freeze({
    lead: '4段落の説明文で、段落ごとのトピックセンテンスで役割がつかめます。This situation のように前の段落全体を受ける言い方に注意し、最後の段落のセミコロンの後ろを精読します。',
    points: Object.freeze([
      Object.freeze([2, '主語は Nearly 30 percent of the people living in Japan で、中心になる語は percent です。living in Japan は people の説明なので、主語のかたまりの外側から順に読みます。']),
      Object.freeze([4, 'This situation は、前の段落の内容（高齢者の割合が高く、生まれる子どもも少ない）をまとめて指します。This＋名詞の形は、前の段落全体を受けることがあります。']),
      Object.freeze([14, 'not only a problem; it can also be a chance（問題だけではなく、チャンスにもなる）が主張です。セミコロンの後ろが、筆者の伝えたいことです。']),
    ]),
    exam: '「日本が高齢化にどう対応しているか」は、7文目のトピックセンテンスで始まる第3段落をじっくり読みます。第2段落（問題）と、対応（第3段落）を取りちがえないようにしましょう。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br2_four_day_week: Object.freeze({
    lead: '4段落の説明文で、試みの結果と、その限界の両方を示す文章です。コロンの後ろの中身、However の後ろの限界、What matters most の文の3か所で止まって読みましょう。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろ a four-day work week が、new idea の中身です。However で「何年も週5日だった」という前の文と向きが変わり、この新しい考えが文章の話題になります。']),
      Object.freeze([8, 'However（▷◁）の後ろ「すべての仕事に合うとは限らない」が、この段落の話題です。9文目の For example（病院や店）が、合わない仕事の具体例です。']),
      Object.freeze([12, 'What matters most（いちばん大事なこと）は文全体の主語になるまとまりです。「会社と働き手の両方に合う働き方を見つけること」が、筆者の結論です。']),
    ]),
    exam: '主張を聞く問題で「すべての会社が週4日勤務にするべきだ」を選ぶのがひっかけです。8・9文目で、合わない仕事があると述べています。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [12, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br2_silk_mill: Object.freeze({
    lead: '歴史を説明する文章です。時間の順と、原因・結果の順に追います。To＋動詞の目的の形、had＋過去分詞の時の順、In this way のまとめの言い方に注意しながら読みます。',
    points: Object.freeze([
      Object.freeze([2, 'To earn money from abroad は目的（外国からお金を得るために）です。which was in great demand in Europe が silk の説明で、生糸をたくさん作った理由がそろいます。']),
      Object.freeze([6, 'After they had learned the new techniques（新しい技術を学んだあと）が先の出来事、returned and taught が後の出来事です。had learned で、時の順が分かります。']),
      Object.freeze([7, 'In this way（このようにして）は、前の5・6文目（若い女性が学び、故郷で教えた）を受けます。新しい方法が全国に広がり、生糸が大事な輸出品になった、が結果です。']),
    ]),
    exam: '主語と動詞の組を聞く問題（6文目）は、After で始まる部分を外して many of them … returned を答えます。they had learned を選ぶのがひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [6, 'supporting'], [7, 'transition'], [10, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([10, 6, '第6文の「技術を学んで故郷に戻り、ほかの人に教えた」を、第10文で「その技術が近代の日本を築く助けになった」と言い換えています。']),
    ]),
  }),
  br2_dolphins: Object.freeze({
    lead: '5段落の説明文で、いくつかの例を順に挙げてから、まとめに進みます。First・also・even のような並べる目印で例を数え、例のあとのまとめの文が何を言っているかを確かめます。',
    points: Object.freeze([
      Object.freeze([2, 'studying them が Scientists を後ろから説明し、「イルカを研究している科学者」です。several surprising abilities（いくつかの驚くべき力）が、このあとの段落で1つずつ説明されると予想できます。']),
      Object.freeze([5, 'which suggests that ... は、前の文全体（鏡の前で体をひねって印を見た）を受けて、そこから言えることを述べます。it was seeing itself は進行形で「自分を見ていた」です。']),
      Object.freeze([11, 'Studying dolphins shows us that ... は、3つの例をまとめたトピックセンテンスです。「動物はいろいろな形で賢くありうる」が、例から導かれた要点です。']),
    ]),
    exam: '具体例を聞く問題は、第2〜4段落の3つの力が、2文目の several surprising abilities の例だと答えます。例と、例がまとめている言葉を組にして読むのが大切です。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [13, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([11, 1, '第1文の「地球でいちばん賢い動物の仲間」を、3つの例のあとの第11文で「動物はいろいろな形で賢くなれる」と言い換えています。']),
    ]),
  }),
  br2_food_waste: Object.freeze({
    lead: '4段落の説明文です。コロンの後ろで数を予告する文があるので、その数で次の段落を区切って読みます。not only A but also B の形のまとめの文で、筆者の考えを確かめましょう。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろ farms, stores, and homes が three main places の中身です。予告の数（three）と並びの数が合っていることを確かめると、次の段落の読み方が決まります。']),
      Object.freeze([5, '主語 people と組になる動詞が buy・forget・throw の3つです。家庭で食べ物を捨ててしまう流れ（買いすぎる → 忘れる → 捨てる）を順に追います。']),
      Object.freeze([14, 'not only A but also B の形で、「個人の責任だけでなく、食品業界全体の課題でもある」と述べ、最後に「小さな変化でも役立つ」と結びます。']),
    ]),
    exam: '動詞の数を聞く問題は、主語と組になる動詞だけを数えます。並び（Growing・carrying・storing）を聞く問題は、and の前後で同じ -ing の形を探します。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
    restates: Object.freeze([
    ]),
  }),
  br2_community_bus: Object.freeze({
    lead: '市役所からのお知らせのメールです。用件を最初の段落で見つけ、開始日・時間・止まる場所・料金・注意を探して読みます。Please note の文と、その直後の However の文は必ず組で読みましょう。',
    points: Object.freeze([
      Object.freeze([2, 'We are pleased to announce that ... の that の後ろが、知らせたい中身（4月1日から新しいバスが走る）です。お知らせのメールは、最初の文で用件を述べることが多いです。']),
      Object.freeze([6, 'Please note that ... は「〜に注意してください」という大事なお知らせです。セントラル駅には止まらない、という注意で、which is under construction がその理由です。']),
      Object.freeze([7, 'However（▷◁）で、6文目とは反対に「それでもセントラル駅に行ける」と続きます。レイク駅で電車に乗りかえる、が行き方です。']),
    ]),
    exam: '6文目と7文目が食いちがって見えたら、7文目の by changing to the train at Lake Station（乗りかえれば）まで読みます。料金（8文目）は、年齢の条件まで正確に読み取りましょう。',
    roles: Object.freeze([[2, 'purpose'], [6, 'request'], [7, 'transition'], [9, 'request']]),
  }),
  lit_en_moby_dick_water_gazers: Object.freeze({
    lead: '小説の書き出しで、語り手が自分の考えを語る部分が長い文章です。パラグラフリーディングは当てはまりません。セミコロンやダッシュで区切られた長い文は、繰り返しの部分をひとまとめにして、主節を探しに行きます。',
    points: Object.freeze([
      Object.freeze([4, 'whenever ...; whenever ...; と条件が何度も繰り返され、文の最後にようやく主節（海へ出る時だ）が来ます。長い文は、繰り返しの部分をひとまとめにして、主節を探しに行くのがコツです。']),
      Object.freeze([17, 'But these are all landsmen は、前の段落で描いた「水辺に集まる人々」が、実は陸の人だと述べます。それでも海を見つめずにいられない、という対比が設問の根拠になります。']),
      Object.freeze([36, 'meditation and water are wedded for ever（思いにふけることと水は永久に結ばれている）が、この章の考えの中心です。29文目の「羅針盤の針の力」のたとえも、この考えを支えます。']),
    ]),
    exam: '小説の設問は、語り手の行動の理由や、たとえの意味をよく聞きます。たとえの設問（磁力にたとえた水の力）は、29文目の magnetic を本文から探して答えます。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [36, 'climax'], [100, 'resolution']]),
  }),
  lit_en_pride_prejudice_netherfield: Object.freeze({
    lead: '小説の書き出しで、ほとんどが会話です。会話文は said・returned などで「だれが言ったか」を確かめながら読み、言葉の表と裏（皮肉）に気をつけます。書き出しの文は物語全体の前提を示す文なので、精読しましょう。',
    points: Object.freeze([
      Object.freeze([1, 'It is a truth universally acknowledged, that ... は、「〜は世間で認められた真実だ」という書き出しです。本当は、まわりの家族がそう思いこんでいるだけ、という皮肉が設問1の根拠です。']),
      Object.freeze([5, 'for Mrs. Long has just been here の for は「というのは」で、理由を表します。ベネット夫人がうわさを知った理由（ロング夫人が来て話した）が、設問2の答えです。']),
      Object.freeze([16, 'What a fine thing for our girls! は感嘆文で、夫人の本音です。ビングリー氏の到着を、娘たちの結婚の好機と捉えていることが分かります。']),
    ]),
    exam: 'この場面の会話は、夫人の熱心さと、夫の皮肉なからかいの対比です。夫の言葉を本気の意見として選ぶと、人物の読み取りをまちがえます。',
    roles: Object.freeze([[1, 'setting'], [3, 'problem'], [16, 'climax'], [37, 'resolution']]),
  }),
  lit_en_tale_two_cities_times: Object.freeze({
    lead: '小説の書き出しで、反対の意味の言葉を対にして並べる書き方が続きます。対の形を見つけたら、何と何を並べているかを組にして読みます。たとえの人物が何を表すのかにも注意しましょう。',
    points: Object.freeze([
      Object.freeze([1, 'it was the best of times, it was the worst of times と、反対の意味の語を同じ形で並べ続けます。同じ時代を、両極端の言葉で表す書き方だと気づけば、設問1が解けます。']),
      Object.freeze([4, 'that things in general were settled for ever は、両国の支配者が「すべては永久に落ち着いている」と信じていたことです。このあとの段落で、その思いこみが危ういことが示されます。']),
      Object.freeze([14, 'that Woodman and that Farmer は、12・13文目の「やがて処刑台になる木」「荷車」をたとえで人の形にしたものです。音もなく進んでいる変化（革命）の予告として読みます。']),
    ]),
    exam: '最初の段落の書き方を聞く設問は「同じ時代を反対の言葉で組にして表した」です。2文目の「時代を極端な言葉だけで語る」という点も、言い換えで出ます。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [14, 'climax'], [27, 'resolution']]),
  }),
  lit_en_alice_rabbit_hole: Object.freeze({
    lead: '童話の書き出しで、場面が次々に変わります。括弧の中の心の声と地の文を区別し、場面が変わるたびに「どこで・何が起きたか」を確かめます。if を2つ並べて考える文では、主人公の考え方の特徴が出ます。',
    points: Object.freeze([
      Object.freeze([1, 'having nothing to do と、姉の本に pictures or conversations がないことが、アリスが退屈していた理由です。コロンの後ろに、その理由がくわしく書かれます。']),
      Object.freeze([5, 'took a watch out ..., and looked at it, and then hurried on と、ウサギの動作が3つ並びます。この「時計を持ったウサギ」の不思議さが、アリスが追いかけた理由です。']),
      Object.freeze([76, 'if it makes me grow larger ...; and if it makes me grow smaller ...; so either way と、2つの場合を考えてから決めます。アリスの考え方の特徴がよく出た文です。']),
    ]),
    exam: '「アリスがウサギを追った理由」は5文目の後半（時計を持ったウサギを見たことがない）です。ウサギが話したことだけを理由に選ぶと、半分しか合いません。',
    roles: Object.freeze([[1, 'setting'], [5, 'problem'], [56, 'climax'], [76, 'resolution']]),
  }),
  lit_en_happy_prince_statue: Object.freeze({
    lead: '長い童話で、同じお願いの場面が何度も繰り返されます。繰り返しのたびに、どこが前と同じで、どこが変わったかに注目しましょう。登場人物の気持ちの変化と、町の人々の見方の対比を追います。',
    points: Object.freeze([
      Object.freeze([47, 'happy indeed I was, if pleasure be happiness は「楽しみが幸せならば、本当に幸せだった」です。生きている間は町の苦しみを知らなかった、という王子の気づきが、物語の出発点です。']),
      Object.freeze([115, 'who really had a good heart（本当はやさしい心を持っていた）で、エジプトへ行きたがっていたツバメの本当の性質が示されます。繰り返しのお願いに、ツバメが少しずつ応えていく転機です。']),
      Object.freeze([209, 'Bring me the two most precious things in the city で、神が選んだのは割れた鉛の心臓と死んだ鳥でした。町の人が見た目で価値を決めたこと（194文目）との対比が、物語の主題です。']),
    ]),
    exam: '最後の設問（話の初めの人々に共通すること）は、第2〜7段落で、議員や母親たちが、王子の内面を知らずに、像の見た目や自分の都合で「幸福」「役に立たない」と決めていることが根拠です。結末の市長たちも見た目だけで像をみすぼらしいと決めます（192・194文目）。神の選んだ「いちばん尊い物」と、組にして読みます。',
    roles: Object.freeze([[1, 'setting'], [39, 'problem'], [188, 'climax'], [210, 'resolution']]),
  }),
  lit_en_gift_of_magi_opening: Object.freeze({
    lead: '短編小説で、物語のあとに作者が直接読み手に語る部分があります。主語も動詞もない短い文の繰り返しは、強調の書き方です。登場人物の行動と、作者の評価の言葉を分けて読みましょう。',
    points: Object.freeze([
      Object.freeze([1, 'One dollar and eighty-seven cents. は主語も動詞もない書き出しで、6文目でも繰り返されます。お金の少なさを強く印象づける書き方で、デラの苦しい状況を示します。']),
      Object.freeze([94, 'I had my hair cut off and sold because ... で、髪を売った理由（プレゼントなしではクリスマスを過ごせない）をデラ自身が語ります。have＋物＋過去分詞は「〜してもらう」です。']),
      Object.freeze([148, 'of all who give gifts these two were the wisest で、作者は「二人こそいちばん賢い」と結びます。贈り物は使えなくなったのに、なぜ賢いのか。たがいのためにいちばんの宝を手放したから、が主題です。']),
    ]),
    exam: '作者の結びを聞く設問で「二人は愚かだった」を選ぶのがひっかけです。147文目では愚かに見えると認めたうえで、148文目で「いちばん賢い」と言い切っています。',
    roles: Object.freeze([[1, 'setting'], [22, 'problem'], [126, 'climax'], [148, 'resolution']]),
  }),
  lit_en_ryecroft_spring: Object.freeze({
    lead: '随筆（エッセイ）です。物語ではなく語り手が自分の考えを語る文章なので、論説文に近い読み方ができます。答えを求めない問いの形（反語）と、should be と had to の対比に注意します。',
    points: Object.freeze([
      Object.freeze([5, 'should be a means to an end（目的のための手段であるべき）と、had to regard it as the end itself（それ自体を目的と見なさなければならなかった）の対比です。お金を稼ぐことの位置づけが、語り手の苦しさの中心です。']),
      Object.freeze([24, 'Who asked him to publish? のような問いの形は、答えを求めていない問い（反語）で、「だれも頼んでいない」という意味です。作家が世間に怒る正当な理由はない、と語り手は考えています。']),
      Object.freeze([80, 'To me the place and manner of my abode is of supreme import は、「住む場所と暮らし方こそ何より大切だ」という語り手の結論です。賢者の教え（74・75文目）を認めつつ、自分はそうはなれないと正直に述べています。']),
    ]),
    exam: '「この本の部屋が美しい理由」は62文目の chiefly because it is home です。部屋の飾りや広さを選ぶのは、60・61文目（飾りには無関心、まず心地よさ）に反するひっかけです。',
    roles: Object.freeze([[5, 'thesis'], [27, 'supporting'], [39, 'transition'], [80, 'concluding']]),
    restates: Object.freeze([
      Object.freeze([83, 80, '第80文の「住む場所と暮らし方こそ何より大切」を、第83文で「ここがわたしの選んだ住まい、わたしの家だ」と、自分のこととして言い換えて結んでいます。']),
    ]),
  }),
})

export const readingInstructorNoteFor = (id) => READING_INSTRUCTOR_NOTES[id] ?? null
