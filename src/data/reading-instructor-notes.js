// 長文ごとの講師の解説と文の役割（requests/2026-12-18-reading-key-points-guides.json）。
// 2026-12-18 利用者「読解方法は一流予備校・塾の講師として解説しなさい。」「トピックセンテンスに以外に英米の英語教育で採用されている
//   読解方法も取り入れてなんとかセンテンスとして読解力向上のために一流予備校・塾の講師として解説しなさい。」
// 英語の長文99本を1本ずつ本文と設問を読んで書いた。points と roles の数字は本文の何文目か（1から）。
// lead … 読む前に決めること、points … [文番号, どこで止まり何に気づくか]、exam … 設問の根拠の探し方とひっかけ
// roles … [文番号, 役割]（役割の名前と説明は src/data/reading-instructor-guide.js の SENTENCE_ROLES）
// 書きかえたら node scripts/reading-instructor-review.mjs --stamp で読んだ記録を押し直す。
export const READING_INSTRUCTOR_NOTES = Object.freeze({
  p_5_lost_notebook: Object.freeze({
    lead: '物語文です。段落のトピックセンテンスを探す読み方ではなく、「いつ・だれが・どうなったか」を時間の順に追います。After lunch・Then のような時を表す語が、場面の切りかわりです。',
    points: Object.freeze([
      Object.freeze([5, 'After lunch で場面が変わり、「ノートが見つからない」という事件が起きます。物語はここから動くので、ここで一度止まって「何が困ったことか」を確かめましょう。']),
      Object.freeze([7, 'Then のあとで問題が解決します。どこで見つかったか（near the classroom door）は、設問でそのまま聞かれる場所です。前置詞のまとまりごと覚えておきましょう。']),
      Object.freeze([9, 'because（◁）のうしろが、うれしい理由です。理由を聞く設問は、because の後ろをそのまま答えにすればよい、というのが基本の型です。']),
    ]),
    exam: '設問は3つとも、本文の1文をそのまま言いかえた答えです。Why と聞かれたら because の文を、Where と聞かれたら場所を表すまとまりを探して戻る、と決めておけば迷いません。',
    roles: Object.freeze([[1, 'setting'], [5, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  p_5_school_open_day: Object.freeze({
    lead: '案内文です。読む前に「何の案内か・いつ・何を持っていくか」の3つを探すと決めておきます。案内文は、上から順にすべてを覚えようとせず、聞かれたことを探して戻る読み方で十分です。',
    points: Object.freeze([
      Object.freeze([3, 'First は、予定の1つ目の目印です。案内文は First → At ten → After that → At one と時間の順に並ぶので、時刻と行うことを組にして読みましょう。']),
      Object.freeze([6, 'Please で始まる文は、読み手へのお願いです。案内文では「持ってくる物・してほしいこと」がここに入り、設問でほぼ必ず聞かれます。']),
      Object.freeze([9, 'if you have any questions は、「質問があれば」という条件です。どこでだれに聞くか（a teacher near the front door）まで、ひとまとまりで答えます。']),
    ]),
    exam: '案内文の設問は「時刻・場所・持ち物」の3つがほとんどです。本文の Please の文と時刻の語に先に印をつけておくと、聞かれたときにすぐ戻れます。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [6, 'request'], [9, 'request']]),
  }),
  p_5_weather_field_trip: Object.freeze({
    lead: '遠足の案内文で、予定が2つ（晴れの日と雨の日）あるのがポイントです。読む前に「ふつうの予定」と「変わったときの予定」を分けて読むと決めておきましょう。',
    points: Object.freeze([
      Object.freeze([3, '持ち物が and でならんでいます（a hat, a notebook, and some water）。and が結ぶものは同じ形、ここでは名詞が3つです。最後の and の前まで全部が持ち物です。']),
      Object.freeze([8, 'If it rains と instead が出たら、予定が入れかわる目印です。ここから先は「雨の日の予定」なので、前の動物園の予定とまぜないことが大切です。']),
      Object.freeze([10, '最後の文に、いつ最終の予定が出るかが書いてあります。案内文は最後に「問い合わせ・最終のお知らせ」を置くことが多いので、最後の文は必ず読みましょう。']),
    ]),
    exam: '「雨の日は何をするか」の設問では、動物園の予定（ペンギンを見る など）を選ぶひっかけが出ます。If it rains の文に戻って、instead のうしろを答えましょう。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [8, 'transition'], [10, 'concluding']]),
  }),
  p_5_hot_summer_school: Object.freeze({
    lead: '学校の様子を紹介する文章です。評論ではないので、主張の1文を探すより「何が問題で、どんな工夫をしたか」を工夫ごとに区切って読みます。',
    points: Object.freeze([
      Object.freeze([1, 'hotter than before は比べる形で、「前より暑い」という問題を最初に示しています。このあとの文はすべて、この問題への工夫として読めます。']),
      Object.freeze([3, 'カーテンの役目がこの文に書かれています。「なぜカーテンを付けたか」と聞かれたら、この文の stop strong sunlight を答えにします。']),
      Object.freeze([7, 'If で条件が示され、そのあとに do not run outside と打ち消しが続きます。条件と、そのときにしないことを組で読みましょう。not がどこにかかるかを取りちがえると逆の意味になります。']),
    ]),
    exam: '工夫が4つ（カーテン・植物・温度の確認・図書室）ならんでいるので、設問がどの工夫を聞いているかを先に決めてから本文に戻ります。最後の文の the most は「いちばん人気」を聞く設問の根拠です。',
    roles: Object.freeze([[1, 'thesis'], [3, 'supporting'], [7, 'supporting'], [10, 'concluding']]),
  }),
  p_4_library_event: Object.freeze({
    lead: '図書館の案内文です。最初の段落で「毎月のイベント」、第2段落で「今月のテーマ」と、全体から具体へ進みます。案内文なので、予定・持ち物・注意を探して読みます。',
    points: Object.freeze([
      Object.freeze([3, 'This month で、毎月の説明から今月の話に切りかわります。今月のテーマ（local history）は、内容を聞く設問の中心になります。']),
      Object.freeze([7, 'so（▷）の前が理由、後ろが結果です。紙とのりを図書館が用意する → だから家族は道具を持ってこなくてよい、という流れです。持ち物の設問で、のりを選ばせるひっかけになります。']),
      Object.freeze([10, 'do not have to pay と but they should bring a pencil の組です。but（▷◁）の後ろが本当に伝えたいこと、つまり持ち物は鉛筆です。']),
    ]),
    exam: '「何を持っていくか」は but の後ろの鉛筆、「なぜ早く来るか」は because の後ろの部屋が広くないこと、と目印の後ろに答えがあります。最後の問い（主な内容）は、毎月のイベント＋今月のテーマの両方を含む選択肢を選びます。',
    roles: Object.freeze([[1, 'purpose'], [3, 'transition'], [10, 'request'], [13, 'concluding']]),
  }),
  p_4_bicycle_safety: Object.freeze({
    lead: '自転車安全週間の案内文です。月曜日・水曜日・土曜日と曜日ごとに段落が分かれているので、曜日と行うことを表にするつもりで読みます。',
    points: Object.freeze([
      Object.freeze([6, 'because（◁）の後ろが、ライトを付ける理由です。「暗くなると運転手が気づかないかもしれない」の may not は、言い切らない言い方です。設問の選択肢でも同じ弱さの言い方を選びます。']),
      Object.freeze([9, 'can repair と cannot replace の対比が but（▷◁）でつながれています。「できること」と「できないこと」を逆に覚えると、NOT を聞く設問で必ず落とします。']),
      Object.freeze([13, '最後の文は町の考え、つまり週間の目的です。案内文でも、最後に目的が書かれることがあります。目的を聞く設問はここが根拠です。']),
    ]),
    exam: 'What can the workers NOT do? のように NOT が大文字の設問は、本文の cannot の文に戻ります。正解は本文の cannot の後ろで、can の後ろ（小さな修理）はひっかけです。',
    roles: Object.freeze([[1, 'purpose'], [6, 'supporting'], [12, 'request'], [13, 'concluding']]),
  }),
  p_4_emergency_map: Object.freeze({
    lead: '説明文なので、ここからパラグラフリーディングが使えます。各段落のトピックセンテンス（赤）は、2文目・8文目・12文目です。段落の最初の文とは限らないことに注意しましょう。',
    points: Object.freeze([
      Object.freeze([2, '第1段落の1文目は背景（大雨で道に水があふれる）で、言いたいことは2文目の「安全な地図を作ることにした」です。背景の文を読み流し、トピックセンテンスで段落の話題をつかみます。']),
      Object.freeze([5, 'so（▷）の前が理由（水がすぐ上がる）、後ろが対策（別の道に印を付けた）です。理由と対策の組は、Why を聞く設問の定番です。']),
      Object.freeze([14, 'Because で始まる文は、理由が前に来る形です。毎年春に確かめ直す理由は「道や建物は変わるから」です。文の最後まで読んでから、理由の部分に戻りましょう。']),
    ]),
    exam: '設問はほぼ段落の順に1問ずつです。各段落のトピックセンテンスで「その段落に何が書いてあるか」をつかんでおくと、設問ごとに戻る段落がすぐ決まります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
  }),
  p_4_school_solar_roof: Object.freeze({
    lead: '説明文です。トピックセンテンスは各段落にあり、2・7・8・12文目です。「パネルの働き → 数字の読み方 → 非常時の役目 → 限界」と、段落ごとに話題が変わります。',
    points: Object.freeze([
      Object.freeze([7, 'but（▷◁）の前は「生徒の思いこみ（こわれた）」、後ろが「本当の理由（天気）」です。but の後ろを取ることで、6月に数字が下がった理由の設問が解けます。']),
      Object.freeze([11, 'because（◁）の後ろ「体育館の明かりはまだついていた」が、家族が来た理由です。そのまま設問の答えになります。']),
      Object.freeze([12, 'The panels do not solve every problem. は、ここから「限界」の段落に入るという宣言です。前の段落までのよい話から、向きが変わる場所なので止まりましょう。']),
    ]),
    exam: '「パネルの限界」を聞く設問では、前の段落の非常時の話を選ぶひっかけがあります。12文目のトピックセンテンスで段落の向きが変わったことをつかんでいれば、13文目に戻れます。',
    roles: Object.freeze([[2, 'thesis'], [7, 'supporting'], [12, 'transition'], [15, 'concluding']]),
  }),
  p_3_school_garden: Object.freeze({
    lead: '説明文です。「最初の失敗 → 工夫 → 結果 → 学んだこと」の順に進みます。トピックセンテンス（赤）をつなぐと、2・6・10・15・16文目だけで全体の流れが読めます。',
    points: Object.freeze([
      Object.freeze([2, 'At first ... but soon の形は、「最初の思いこみ」と「実際」の対比です。but（▷◁）の後ろの「植物には注意深い世話がいる」が、この段落で言いたいことです。']),
      Object.freeze([9, 'but の前は生徒の案（強い薬をまく）、後ろが先生の提案（まず安全な方法を調べる）です。どちらが採用されたかは、次の10・11文目で確かめます。']),
      Object.freeze([16, '最後の段落のトピックセンテンスが、文章全体の主張にあたります。「環境を守ることは毎日の小さな行動から始められる」は、学んだことを聞く設問の根拠です。']),
    ]),
    exam: '最後の設問（学んだこと）は、16文目の言いかえを選びます。本文にない大きな話（地球全体の問題 など）を含む選択肢は、言いすぎのひっかけです。',
    roles: Object.freeze([[6, 'transition'], [10, 'supporting'], [16, 'thesis'], [18, 'concluding']]),
  }),
  p_3_lunch_food_waste: Object.freeze({
    lead: '説明文で、「問題 → 調査 → 提案 → 結果 → 教訓」という課題解決の型です。この型だとわかれば、トピックセンテンス（1・7・8・11・14文目）が型のどこにあたるかで読めます。',
    points: Object.freeze([
      Object.freeze([5, 'while は、2つのグループの意見を比べる目印です。年下の生徒は「多すぎる」、年上の生徒は「もっとほしい」。全員に同じ量では合わない、という結論の伏線です。']),
      Object.freeze([7, '調べてわかったことが when の節で限定されています。「全員が同じ大盛りをもらった日」に食べ残しが最も多い、という条件まで読み取ることが大切です。']),
      Object.freeze([14, 'does not require one perfect rule は、打ち消しで主張を示す形です。「完全な1つのルールはいらない」の裏にある「情報と選べる道があればよい」（15文目）までが主張です。']),
    ]),
    exam: '「いつ食べ残しが最も多かったか」は7文目の when の節が根拠です。「昼食が少ない日」など、反対向きの選択肢に注意しましょう。教訓の設問は14・15文目の2文をまとめた選択肢が正解です。',
    roles: Object.freeze([[5, 'supporting'], [8, 'transition'], [14, 'thesis'], [17, 'concluding']]),
  }),
  p_3_multilingual_town_guide: Object.freeze({
    lead: '説明文です。ガイドを作る過程を「調べる → 確かめる → 試してもらう → 直す → 完成」と追います。トピックセンテンスは3・8・16・20文目で、最後の20文目が学んだこと（主張）です。',
    points: Object.freeze([
      Object.freeze([8, 'therefore（▷）は、前の段落の調査の結果を受けた結論です。instead of listing every famous place は「名所をすべて並べる代わりに」で、何を選ばなかったかまで読み取りましょう。']),
      Object.freeze([14, 'but の後ろ「通りの名前だけで示した曲がり角を見落とした」が問題点です。次の16文目で、その問題にどう手を打ったかを確かめます。問題と対策の組は設問の定番です。']),
      Object.freeze([20, 'requires more than replacing words は「言葉を置きかえる以上のことが必要」です。次の21文目の It also requires で、何が必要かが具体的に書かれます。2文まとめて主張です。']),
    ]),
    exam: '最後の設問（よい翻訳について）は、20・21文目をまとめた選択肢です。「言葉を正しく置きかえること」だけの選択肢は、本文が否定した内容なのでひっかけです。',
    roles: Object.freeze([[8, 'supporting'], [13, 'transition'], [20, 'thesis'], [21, 'concluding']]),
  }),
  p_3_ai_class_rules: Object.freeze({
    lead: '説明文ですが、賛成・反対の意見も出てくるので、論説文に近い読み方をします。トピックセンテンス（1・6・13・16・25文目）をつなぐと「AIの使い始め → 禁止せずにルール作り → 実験の結果 → ルールの中身 → 先生の言葉」になります。',
    points: Object.freeze([
      Object.freeze([6, 'Instead は、前の文の「禁止したくない」を受けて、代わりに何をしたかを示します。設問で What did the school do instead of ...? と聞かれたら、この文がそのまま答えです。']),
      Object.freeze([13, 'but（▷◁）の前「速く終わった」はよい点、後ろ「文が大まかすぎた」は問題点です。実験の結果を聞く設問では、両方を含む選択肢が正解になります。片方だけの選択肢は不十分です。']),
      Object.freeze([25, '最後の文は先生の言葉で、文章全体のしめくくりです。「情報を見分けることを学ぶのが本当の力だ」が主張で、AIの使い方そのものより大きな話になっている点をつかみましょう。']),
    ]),
    exam: '23・24文目は、生徒の反対意見と賛成意見を並べただけで、筆者の結論ではありません。意見を並べた文を主張と取りちがえるのが定番のひっかけです。主張は最後の先生の言葉です。',
    roles: Object.freeze([[6, 'transition'], [13, 'supporting'], [16, 'transition'], [25, 'thesis']]),
  }),
  p_pre2_museum_volunteers: Object.freeze({
    lead: '論説文です。「生徒にとっての利点」と「博物館にとっての利点」の2つを示し、最後に全体の主張でまとめる型です。トピックセンテンスは2・9・13・19文目です。',
    points: Object.freeze([
      Object.freeze([7, 'so（▷）の後ろが、答えが分からないときの対応です。「分からないと認め、職員に聞く」。次の8文目は、その対応がなぜよいかの理由づけです。']),
      Object.freeze([9, 'However（▷◁）の前は「仕事は楽ではない」、後ろが「責任感が身につく」です。苦労を認めたうえで、本当に言いたいよい点を後ろに置く形で、筆者の評価はいつも However の後ろにあります。']),
      Object.freeze([13, 'For the museum で、利点の話が生徒から博物館へ移ります。as well は「〜もまた」なので、ここから2つ目の利点が始まると分かります。段落の切れ目を読む大事な目印です。']),
    ]),
    exam: '「博物館は生徒の見方をどう使っているか」は、16〜18文目のラベルの書き方と質問の記録が根拠です。13文目のトピックセンテンスで段落の話題をつかみ、具体的な文に戻って答えを決めます。',
    roles: Object.freeze([[9, 'transition'], [13, 'transition'], [14, 'supporting'], [19, 'thesis']]),
  }),
  p_pre2_later_school_start: Object.freeze({
    lead: '論説文で、「問題 → 利点 → 課題 → 条件 → 結論」と、賛成と反対の両面を示してから結論を出す型です。どちらか一方だけの立場で読むと、最後の主張を取りちがえます。',
    points: Object.freeze([
      Object.freeze([7, 'although は「〜だけれども」で、出席と気分はよくなった、ただし成績はすぐには上がらなかった、という制限つきの結果です。設問の正解は、この制限まで含んだ選択肢です。']),
      Object.freeze([8, 'however（▷◁）が文の途中に入り、利点の段落から課題の段落へ向きが変わります。文の途中の however も、文頭と同じように段落の向きを変える目印です。']),
      Object.freeze([18, 'It is that ... は、17文目の「いちばん強い主張は何か」の答えです。17文目の not（1つの時刻を求めるのではない）と組にして、「証拠を真剣に受け止めること」が主張だと読みます。']),
    ]),
    exam: '主張を聞く設問で「すべての学校が始業を遅らせるべきだ」を選ぶのが、いちばん多い失点です。17文目がその考えをはっきり打ち消しています。結論は18〜20文目の「証拠を使い、地域に合う計画を見直し続ける」です。',
    roles: Object.freeze([[8, 'transition'], [12, 'supporting'], [18, 'thesis'], [20, 'concluding']]),
  }),
  p_pre2_phone_free_focus: Object.freeze({
    lead: '論説文で、実験の手順と結果を示す説明が長いのが特徴です。トピックセンテンス（3・12・14・20・24文目）で「実験 → 結果 → 合わない生徒 → 限界 → 目標」の骨組みを先に取ります。',
    points: Object.freeze([
      Object.freeze([11, 'This は前の10文目（比べるグループを最後に明かした）を指します。指示語が出たら必ず前に戻り、何を指すかを確かめます。「期待だけで答えが変わる」のを防ぐ、が理由です。']),
      Object.freeze([13, 'but の後ろ「少し多く答えただけを、深い学びの証拠とはしなかった」は、筆者が結果を言いすぎないようにしている部分です。「大きな効果があった」と言い切る選択肢は、言いすぎのひっかけです。']),
      Object.freeze([24, 'not simply A but B の形で、A（スマホを取り上げる）を打ち消し、B（集中を守る習慣を身につける）が主張です。not の後ろは否定された考えなので、正解にはなりません。']),
    ]),
    exam: '最後の設問は24文目と20文目をまとめた選択肢が正解です。「スマホを禁止すれば集中できる」は、本文が限界を示した考えなので選びません。',
    roles: Object.freeze([[12, 'supporting'], [14, 'transition'], [18, 'transition'], [24, 'thesis']]),
  }),
  p_pre2_crowded_town_tourism: Object.freeze({
    lead: '説明文です。「観光で人気に → 問題 → 調べる → 手を打つ → 結果」の課題解決の型です。However（6文目）で、よい話から問題の話へ向きが変わるところが最初の山です。',
    points: Object.freeze([
      Object.freeze([4, 'because（◁）の後ろが、店が観光客を歓迎した理由です。「若い家族が町を出ていった」という、町の事情を示す理由に注意しましょう。']),
      Object.freeze([11, 'first は手順の1つ目です。町はまず人数を数え、そのあとでバスを増やしました（13文目の then）。順番を聞く設問は、first と then の目印で答えます。']),
      Object.freeze([24, '最後の町長の言葉が、文章全体の主張です。「観光は、そこで毎日暮らす人の役に立たなければならない」。ここまでの手立ては、すべてこの考えを具体的にしたものです。']),
    ]),
    exam: '「店の主人が料金に反対した理由」は18文目の because の後ろです。料金の目的（掃除・トイレ・翻訳）を選ばせるひっかけがあるので、だれの意見かを確かめてから答えましょう。',
    roles: Object.freeze([[6, 'transition'], [10, 'transition'], [12, 'supporting'], [24, 'thesis']]),
  }),
  p_pre2_pond_comeback: Object.freeze({
    lead: '説明文です。池をよみがえらせた過程を「原因を調べる → 取り除く → 時間がかかる → 町が変わる」と追います。原因が7文目で明かされるところが、読み方の山です。',
    points: Object.freeze([
      Object.freeze([7, '池が汚れていたのではなく（6文目）、昔に放した外国の魚が原因だった、と明かされます。思いこみを打ち消して本当の原因を示す流れで、トピックセンテンスはここです。']),
      Object.freeze([10, 'so（▷）の前「天敵がいない」が理由、後ろ「数が急に増えた」が結果です。Why の設問は、so の前の部分を答えにします。so の後ろを選ぶひっかけに注意しましょう。']),
      Object.freeze([24, 'it is much harder to protect ... than to damage ... は比べる形です。「守るほうが壊すよりずっと難しい」という生徒の考えが、学んだことを聞く設問の根拠です。']),
    ]),
    exam: '「調査を続ける理由」は18文目（先生の説明）と19文目の therefore を組にして答えます。therefore の文だけを見ても理由は書いていないので、前の文に戻るのがコツです。',
    roles: Object.freeze([[10, 'supporting'], [16, 'transition'], [24, 'thesis'], [25, 'concluding']]),
  }),
  p_pre2_morning_market: Object.freeze({
    lead: '説明文です。朝市の明るい面（2段落）と、見えない苦労（3・4段落）を対比させています。12文目の「明るい光景が多くの静かな仕事を隠している」が、向きが変わる目印です。',
    points: Object.freeze([
      Object.freeze([8, 'therefore（▷）は、前の文（農家の名前のカードがある）を受けた結果です。「だから客は土や水や収穫について聞ける」。聞ける内容は、and でつながれた3つの名詞です。']),
      Object.freeze([20, '雨の多い気候では客が少なく、売り手が損を自分で負う、という厳しい面です。but などの目印がなくても、段落のトピックセンテンス（18文目）が「お金がいちばん大変」と予告しています。']),
      Object.freeze([29, '最後の文が主張で、「市場は人を集め、品物は2番目」です。28文目の「大きな利益より着実な成長」と2文で、生産者が大事にしていることを示しています。']),
    ]),
    exam: '「生産者がいちばん大事にしていること」は、28・29文目をまとめた選択肢が正解です。第2段落の値段や品質の話は客から見た評価なので、生産者の考えを聞く設問ではひっかけになります。',
    roles: Object.freeze([[9, 'supporting'], [12, 'transition'], [18, 'transition'], [29, 'thesis']]),
  }),
  p_pre2_school_radio: Object.freeze({
    lead: '説明文で、どの段落も1文目がトピックセンテンスというきれいな型です。1文目だけをつなぐと「止まりかけた → 聞き手を調べた → 番組を3つ変えた → 話題も変えた → 聞く人が増えた → 非常時の役目」となり、要旨がつかめます。',
    points: Object.freeze([
      Object.freeze([10, 'in three ways と予告があるので、このあと変えたことが3つ（またはそれ以上）続くと分かります。数を予告する文が出たら、1つずつ数えながら読みましょう。']),
      Object.freeze([22, 'but（▷◁）の前は「聞く人が増えた」、後ろが「仕事は重くなった」です。よいことのあとに苦労を置く形で、この段落はその苦労と、先生の励ましが中心です。']),
      Object.freeze([28, 'If で条件が示されます。「災害で学校のチャイムが止まったら、放送室が知らせを伝える」。非常時の役目を聞く設問は、この If の文が根拠です。']),
    ]),
    exam: 'この長文はトピックセンテンスが段落の1文目にそろっていますが、どの長文でもそうだとは限りません。設問の根拠は、トピックセンテンスのあとの具体的な文（アンケートの中身、年上の生徒が確かめること）にあります。',
    roles: Object.freeze([[4, 'transition'], [11, 'supporting'], [22, 'transition'], [31, 'concluding']]),
  }),
  p_pre2plus_repair_cafes: Object.freeze({
    lead: '論説文です。「問題（使える物がごみになる）→ 解決の試み（リペアカフェ）→ 利点 → 限界 → 主張」という、入試の論説文でいちばん多い型です。トピックセンテンスは4・6・12・23文目です。',
    points: Object.freeze([
      Object.freeze([3, 'Because で始まる文は、理由が先に来ます。「新しく買うほうが直す人を探すより簡単だから」使える物がごみになる、という問題の原因です。1問目の根拠はここです。']),
      Object.freeze([18, 'However で、利点の段落から限界の段落に向きが変わるトランジションセンテンスです。この文そのものが「完全な解決策ではない」という段落の話題を示しています。']),
      Object.freeze([23, 'turn A into B（AをBに変える）で、「個人の問題（壊れた物）を、社会の学びに変える」と述べています。may be のように少し控えめな言い方でも、これが筆者の主張です。']),
    ]),
    exam: '主張の設問では、「リペアカフェでごみの問題は解決できる」という選択肢がひっかけです。18文目で筆者は完全な解決策ではないとはっきり言っています。限界を認めたうえで価値を述べた23文目が正解の根拠です。',
    roles: Object.freeze([[4, 'thesis'], [12, 'transition'], [18, 'transition'], [23, 'concluding']]),
  }),
  p_pre2plus_city_bird_count: Object.freeze({
    lead: '論説文です。市民科学の利点（第2段落）と問題点（第3段落）、その対策（第4段落）を示し、最後に not A but B で主張をまとめます。トピックセンテンスは2・5・8・12・18文目です。',
    points: Object.freeze([
      Object.freeze([8, 'However で、利点から問題点へ向きが変わります。cannot automatically ensure は「数が多いだけでは、確かなデータになるとは限らない」という部分の否定です。全部の否定と取りちがえないようにしましょう。']),
      Object.freeze([11, 'This は前の10文目（行きやすい場所ばかり訪れる）を指します。そのため報告が多い所と少ない所ができる、これが bias（かたより）です。設問の言いかえ（行きやすい場所が多く報告される）に気づけるかが勝負です。']),
      Object.freeze([18, 'not because A, but because B の形です。A（ボランティアが専門家の代わりになる）は否定され、B（2つのグループがちがう強みを出し合う）が主張です。']),
    ]),
    exam: '「ボランティアは専門家の代わりになる」は、18文目が打ち消した考えなので、どの設問でも正解になりません。「鳥がいなかった訪問も報告する理由」は、17文目の「データが足りない所を見積もる」が根拠です。',
    roles: Object.freeze([[2, 'thesis'], [6, 'supporting'], [8, 'transition'], [18, 'concluding']]),
  }),
  p_pre2plus_clothing_second_life: Object.freeze({
    lead: '論説文です。服の交換会という具体的な取り組みを通して、「地域でできること」と「地域だけではできないこと」を分けて論じます。トピックセンテンスは2・5・10・15・19・26文目です。',
    points: Object.freeze([
      Object.freeze([3, 'but not every donated item で「寄付すれば全部使われるわけではない」と、思いこみを打ち消しています。次の4文目は、そこから生まれる問題（海外に処分の負担が移る）です。']),
      Object.freeze([15, 'Counting exchanged items alone は「交換した数を数えるだけでは」で、alone が大事です。数えることを否定しているのではなく、それだけでは足りないと言っています。次の16文目が理由です。']),
      Object.freeze([26, 'A ... but it also depends on B の形で、「交換と修理から始まるが、丈夫な設計と、いらない買い物を減らすことにもよる」と主張をまとめます。but の後ろの also の部分がメーカーの責任につながります。']),
    ]),
    exam: '最後の設問は、25・26文目から「メーカーも丈夫で直せる製品を作るべき」を選びます。交換会の成功だけをほめる選択肢は、24文目（明るい合計だけを公表しなかった）の考えに合いません。',
    roles: Object.freeze([[2, 'thesis'], [9, 'supporting'], [14, 'transition'], [26, 'concluding']]),
  }),
  p_pre2plus_rural_bus_future: Object.freeze({
    lead: '説明文ですが、問題と2つの対策を比べ、どちらにも限界があると示す論説に近い文章です。予約制の小型バスの利点（第4段落）と問題（第5段落）を、However（17文目）で切り分けて読みます。',
    points: Object.freeze([
      Object.freeze([2, 'Yet は but と同じ逆接で、「バスは病院に行く唯一の手段」なのに「乗客は減り続けている」という問題を示します。4文目の A further problem（もう1つの問題）と合わせて、問題は2つです。']),
      Object.freeze([15, 'Because the vehicle is smaller は理由で、費用が1回あたり約3分の1下がった、が結果です。数字（about a third）は設問で言いかえられるので、「何がどれだけ」を正確に取ります。']),
      Object.freeze([23, 'Neither approach は「どちらの方法も〜ない」です。予約制のバスもタクシーも、運転する人がいなければうまくいかない、と2つの対策をまとめて限界を示しています。']),
    ]),
    exam: '「計画した人が予想しなかった問題」は17文目のトピックセンテンスから18・19文目に戻ります。最後の設問は23文目の Neither の文がそのまま答えです。片方の方法だけを選ぶ選択肢はひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [12, 'supporting'], [17, 'transition'], [23, 'concluding']]),
  }),
  p_2_quiet_technology: Object.freeze({
    lead: '論説文で、具体例を2つ（駅のセンサー・図書館の空調）出してから一般化し、課題を3つ（費用・プライバシー・不平等）検討して主張に戻る型です。第4段落は1文だけの段落で、ここで例をまとめています。',
    points: Object.freeze([
      Object.freeze([2, 'however は文の途中でも逆接です。1文目の「大きな機械や画面」という一般の思いこみを打ち消し、「最も役立つ技術はほとんど見えないように作られてきた」が、この文章のテーマになります。']),
      Object.freeze([10, 'These cases は前の2つの例（駅と図書館）を指し、suggest that 以下がその例から言えることです。具体例の直後に置かれた、まとめのトピックセンテンスです。']),
      Object.freeze([21, 'not by A, but by B（Aではなく、Bによって判断されるべき）の形で主張を示します。A「どれほど新しく見えるか」、B「使う人の本当の問題を解決するか」。設問の正解はBの言いかえです。']),
    ]),
    exam: '「図書館の空調の例を挙げた理由」は、10文目のまとめ（注目を集める技術がよい技術とは限らない）が根拠です。最後の設問は21文目の B の部分を言いかえた選択肢を選び、A に当たる「最新の技術を選ぶ」はひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [3, 'supporting'], [11, 'transition'], [21, 'concluding']]),
  }),
  p_2_online_health_claims: Object.freeze({
    lead: '論説文で、ネットの健康情報を読むときの「確かめ方」を、だれが作ったか・人数・比べ方・相関と因果・お金の利害と、段落ごとに1つずつ示します。トピックセンテンス（4・8・12・18文目）を拾うと、確かめる点の一覧になります。',
    points: Object.freeze([
      Object.freeze([3, 'Yet は逆接で、「自信のある話し方や研究への言及」だけでは信頼できるとは言えない、と打ち消しています。these details alone の alone（それだけでは）を落とさないようにしましょう。']),
      Object.freeze([12, 'treat correlation as proof of cause は「相関を因果の証明として扱う」というまちがいです。13〜15文目のお茶の例は、その具体例として読みます。例は主張を説明するための部品です。']),
      Object.freeze([24, 'not A; B の形（セミコロンで結んだ対比）で、責任ある読み手とは「すべてを疑う人」ではなく「信じる強さを証拠の質に合わせる人」だ、と主張をまとめます。']),
    ]),
    exam: '「お茶の調査の別の説明」は、14文目の perhaps のあと「リラックスした人がお茶を多く選ぶだけかもしれない」です。「お茶がストレスを減らす」を選ぶのは、まさに筆者が注意したまちがいです。',
    roles: Object.freeze([[3, 'thesis'], [13, 'supporting'], [21, 'transition'], [24, 'concluding']]),
  }),
  p_2_vertical_farming: Object.freeze({
    lead: '論説文で、利点（第2段落）→ however で限界（第3〜5段落）→ 公平な比べ方（第6段落）→ 結論（第7段落）と進みます。「できること・できないこと」を分けて表にするつもりで読むと、設問で迷いません。',
    points: Object.freeze([
      Object.freeze([7, 'however が文の途中に入り、利点の話から限界の話へ向きが変わります。do not make every ... は「どれもが〜になるわけではない」という部分の否定です。全部が悪いとは言っていません。']),
      Object.freeze([12, 'currently best suited to は「今のところ〜にいちばん向いている」です。向いている作物（すぐに育つ葉物野菜とハーブ）を、13文目の向いていない作物（小麦・米・果樹）と分けて読みましょう。']),
      Object.freeze([26, '最後の文が主張で、「限界を、約束と同じくらい注意深く測るときに、最も価値がある」です。23文目の「置きかえは目標がまちがっている」と合わせて、筆者の立場がつかめます。']),
    ]),
    exam: '「筆者が支持する役割」は24文目（土地が少ない所などで特定の作物を届ける）が根拠です。「ふつうの農業の代わりになる」は23文目が打ち消した考えなので、ひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [7, 'transition'], [13, 'supporting'], [26, 'concluding']]),
  }),
  p_2_space_debris: Object.freeze({
    lead: '論説文で、「破片の危険 → 衝突の連鎖 → 解決策 → 本当の難しさ（政治）→ 進んだこと → 主張」と進みます。20文目の rather than を使った対比が、文章の核心です。',
    points: Object.freeze([
      Object.freeze([10, '10・11文目は、1つの衝突が破片を生み、その破片がまた別の物に当たる、という連鎖です。then や still more が、話が順に広がる目印です。連鎖を聞く設問は、この2文をつないで答えます。']),
      Object.freeze([20, 'political rather than technical は「技術の問題というより政治の問題」です。22文目で、慎重な会社がほかの会社に無視されると得をしない、と理由が示されます。']),
      Object.freeze([29, 'not that it is solved で、「問題は理解されているが、解決されたのではない」と今の対策を評価しています。筆者の見方を聞く設問は、この文がそのまま正解の根拠です。']),
    ]),
    exam: '「今の対策についての筆者の見方」で、「問題はほぼ解決した」を選ぶのがひっかけです。29文目が解決とは言っていません。最後の文の shared resource（みんなで分け合う資源）も、言いかえで出ます。',
    roles: Object.freeze([[4, 'thesis'], [10, 'supporting'], [20, 'transition'], [30, 'concluding']]),
  }),
  p_2_injury_free_practice: Object.freeze({
    lead: '説明文で、陸上部の取り組みを「原因を記録で見つける → 習慣を3つ変える → 痛みを言える仕組み → 結果 → 限界」と追います。いちばん大事な発見は、18文目の「いちばん難しい変化は体の問題ではなかった」です。',
    points: Object.freeze([
      Object.freeze([7, 'けがの多くは「週の距離を急に増やしたあと」に起きた、というのが記録からの発見です。after a sudden rise の after を落とすと、時を聞く設問を取りちがえます。']),
      Object.freeze([21, 'therefore（▷）は、前の19・20文目（チームの場所を失うのが不安で痛みを隠していた）を受けた結果です。痛みの報告と選手選びを切り離した理由は、前の文にあります。']),
      Object.freeze([36, '最後の文が主張で、「自分たちの練習を測れば、チームは早めに手を打てる」です。32〜34文目の限界を認めたうえでの結論なので、言いすぎない選択肢を選びます。']),
    ]),
    exam: '「2年目に何が起きたか」は26・27文目の数字（9人 → 1人）の比べ方が根拠です。28文目の「練習時間を増やさずに記録が伸びた」も言いかえで聞かれやすい文です。',
    roles: Object.freeze([[4, 'thesis'], [7, 'supporting'], [18, 'transition'], [36, 'concluding']]),
  }),
  p_2_factory_museum: Object.freeze({
    lead: '説明文で、古い工場を残すまでの経過を時間の順に追います。トピックセンテンスがほぼ各段落の頭にあり、5・6・11・16・21・31・32文目をつなぐと「取り壊す予定 → 延期 → お金の壁 → 別の案 → 採用 → 意味 → 限界」の筋になります。',
    points: Object.freeze([
      Object.freeze([11, 'The numbers were not encouraging at first. の at first は「最初は」で、あとで状況が変わることの予告です。この段落は「お金の壁」の話だと、トピックセンテンスで先に決めて読みます。']),
      Object.freeze([19, '2つ目の案がどうやってお金を生むかは、Rent from those workshops（工房の家賃）です。those は前の18文目の「若い作り手のための小さな工房」を指します。指示語は前に戻って確かめましょう。']),
      Object.freeze([32, 'The result is not a complete success. は、明るい話のあとで限界に入るトランジションセンテンスです。33〜35文目の具体的な限界を読み、36・37文目の「写真では伝わらないことを教える場所か」という問いで結びます。']),
    ]),
    exam: '最後の設問は32文目がそのまま答えです。「町は古い建物をすべて残すべきだ」は、35文目（すべては残せない）に反するひっかけです。',
    roles: Object.freeze([[5, 'thesis'], [11, 'transition'], [19, 'supporting'], [32, 'transition'], [37, 'concluding']]),
  }),
  p_2_disaster_translators: Object.freeze({
    lead: '論説文です。「警報が届いたのに人が動かなかった」という意外な事実から始め、原因 → 対策 → 結果 → 限界 → 主張と進みます。4文目の but did not move が、この文章の問いを立てています。',
    points: Object.freeze([
      Object.freeze([9, 'accurate in Japanese and useless in practice の対比が、原因の段落のまとめです。日本語として正しくても、実際には役に立たなかった。前の6〜8文目（古い言葉・機械翻訳）がその具体的な中身です。']),
      Object.freeze([17, 'Translation alone did not solve the problem. の alone（翻訳だけでは）がトランジションです。次の段落で、避難所で通訳する人が必要だった、と新しい対策に進みます。']),
      Object.freeze([32, 'not ... alone で「やさしい言葉は外国の住民だけのためのものではない」と述べます。29・31文目の「高齢の住民にも役立った」がその根拠です。']),
    ]),
    exam: '「最初の台風で家にとどまった理由」は、5〜9文目の原因（言葉と翻訳が急ぎの知らせを隠した）です。「警報が届かなかった」は3文目（1分以内に全員の電話に届いた）に反するひっかけです。',
    roles: Object.freeze([[4, 'thesis'], [9, 'supporting'], [17, 'transition'], [38, 'concluding']]),
  }),
  p_ext_1000_civic_decisions: Object.freeze({
    lead: '約1,000語の長い論説文で、20段落それぞれが短い主張を持っています。全部を同じ重さで読むと時間が足りません。各段落のトピックセンテンス（赤）だけを先に追い、設問で聞かれた段落だけを精読する、という読み分けが、この長さで点を取る方法です。',
    points: Object.freeze([
      Object.freeze([3, 'a practice rather than a title（肩書ではなく、実際の行い）が、文章全体を通す主張の1つ目です。therefore で、前の2文目（仕組みを知る人の声しか届かない）から導かれています。']),
      Object.freeze([27, 'not a courtesy ... but a condition の対比で、「情報を開くことは、役人の親切ではなく、正直な議論の条件だ」と述べます。not A but B の B が筆者の主張で、設問の正解はこちらです。']),
      Object.freeze([49, '「行動を導くほどしっかりし、証拠が変わったら直せるほど開いている」決定がよい決定だ、という主張です。最後の60文目（直せる決定は弱くない）と組で、文章の結論になります。']),
    ]),
    exam: '設問は4問で、冒頭（3文目）・情報（25〜27文目）・予算（37・38文目）・決定（49文目）と、文章のあちこちから出ます。トピックセンテンスで「どの段落に何が書いてあるか」の地図を作っておけば、戻る場所がすぐ決まります。',
    roles: Object.freeze([[3, 'thesis'], [6, 'supporting'], [27, 'transition'], [49, 'supporting'], [60, 'concluding']]),
  }),
  p_pre1_resilient_cities: Object.freeze({
    lead: '準1級の論説文です。「分野をまたぐ枠組みが必要」（3文目）という主張を、意図しない結果・不適応（maladaptation）・地域の証拠・お金・柔軟さの5つの観点から支えます。最後の30文目が文章全体のまとめです。',
    points: Object.freeze([
      Object.freeze([4, 'One reason is that で、3文目の主張の理由が始まります。続く For instance（5文目）と Similarly（6文目）は、理由を支える2つの例です。例はサポーティングセンテンスなので、理由の文とのつながりで読みます。']),
      Object.freeze([11, 'コロン（:）の後ろが maladaptation の定義です。「ある危険を減らそうとして、新しい危険を生む、または前からある不平等を深める」。難しい用語は、直後の定義と12文目の例で意味を確かめます。']),
      Object.freeze([20, 'セミコロンの前「住民の観察は科学のデータの代わりにはならない」、後ろ「追加で測るべき場所を示す」。住民の知識の役割を聞く設問は、この文の後ろ半分が根拠です。']),
    ]),
    exam: '「筆者が支持する方法」は、13・25・29・30文目をまとめた選択肢（証拠と参加、公平な配分、定期的な見直し）です。「大きな堤防を建てる」は5文目で問題の例として出たものなので、ひっかけです。',
    roles: Object.freeze([[3, 'thesis'], [5, 'supporting'], [11, 'supporting'], [21, 'transition'], [30, 'concluding']]),
  }),
  p_pre1_cashless_inclusion: Object.freeze({
    lead: '準1級の論説文です。キャッシュレスの利点を認めたうえで（4文目の but）、取り残される人・プライバシー・家計の管理・費用と、問題を1つずつ検討し、最後に not A but B で主張を示します。',
    points: Object.freeze([
      Object.freeze([4, 'These benefits are real, but they are not shared equally. は、譲歩から主張に入る典型の形です。前半で利点を認め、後半で「等しく分け合われていない」と問題を示します。but の後ろが段落の話題です。']),
      Object.freeze([18, 'This does not make cash universally superior で、「現金が何にでも勝るわけではない」と言いすぎを防ぎ、but の後ろで「どの手段がよいかは人の事情による」と述べます。封筒の例を聞く設問の根拠です。']),
      Object.freeze([29, 'not one that A, but one that B の形で、「本当に新しい仕組みとは、古い道具をできるだけ早くなくすものではなく、便利さ・プライバシー・取り残さないこと・柔軟さを組み合わせるもの」と結論づけます。']),
    ]),
    exam: '主張に合う政策は、28文目「意味のある別の手段を残し、選ぶ自由をさまたげる壁を取り除く」です。「現金をなくす」「キャッシュレスをやめる」という両極端の選択肢は、どちらも27・28文目に合いません。',
    roles: Object.freeze([[1, 'thesis'], [4, 'transition'], [8, 'transition'], [17, 'supporting'], [29, 'concluding']]),
  }),
  p_pre1_dark_sky_policy: Object.freeze({
    lead: '準1級の論説文です。「光害とは何か → 害 → 安全への反対 → 本当の問い → 方針の作り方 → 試し → お金 → 基準 → 結論」と進みます。光を消すか残すかの二択ではない、という14文目の問いの立て直しが核心です。',
    points: Object.freeze([
      Object.freeze([12, 'therefore（▷）で、前の10・11文目（住民の安全・働く人・店の明かり）から、「すべての明かりを同じように有害と扱う方針は信頼を失う」と結論づけます。設問1の根拠はこの理由の部分です。']),
      Object.freeze([14, '13文目の not whether A（明かりか暗さか、ではない）を受けて、It is where ..., how much ..., what color ..., and when ... と、本当の問いを4つの wh 節で示します。4つそろえて読むのがコツです。']),
      Object.freeze([35, 'not a return to the past but a more disciplined use of modern light は、not A but B の形のまとめです。「昔に戻ることではなく、今の光を節度をもって使うこと」が主張です。']),
    ]),
    exam: '「筆者の望む基準」は31〜33文目（役に立つ光の目標・正当な例外・見張り続ける）の3点をそろえた選択肢です。「明かりを減らせば減らすほどよい」は31文目が打ち消した考えです。',
    roles: Object.freeze([[4, 'thesis'], [9, 'transition'], [14, 'supporting'], [27, 'transition'], [35, 'concluding']]),
  }),
  p_pre1_ai_and_work: Object.freeze({
    lead: '準1級の論説文です。「両極端の予測 → 今回の技術のちがい → 職業ではなく作業で見る → 銀行の例 → 注意 → 利益の配分 → 教育 → 政策 → 問いの立て直し」と進みます。最後の段落で「いちばん誤解を生む問い」を退け、問いを立て直すのが結論です。',
    points: Object.freeze([
      Object.freeze([10, 'at the level of tasks rather than whole occupations（職業全体ではなく作業の単位で）が、文章を通す視点です。11〜14文目の医者の例は、この視点を具体的に示すサポーティングセンテンスです。']),
      Object.freeze([19, 'Such examples should encourage caution rather than comfort. は、直前の銀行の例を受けて「安心ではなく注意を促すべきだ」と向きを変えるトランジションセンテンスです。21文目の「全体の安定が特定の地域や年代の大きな害を隠す」が、その注意の中身です。']),
      Object.freeze([42, '40文目で「機械が仕事を奪うか」をいちばん誤解を生む問いと退け、42文目で「だれが使い方を決め、移り変わりの間にだれが守られるか」と問いを立て直します。これが主張です。']),
    ]),
    exam: '銀行の例を挙げた理由（18文目：雇用はすぐには崩れなかった）と、その例に加えた注意（21文目）は別の設問です。例の目的と、例への注意を取りちがえないように、19文目の rather than で区切って読みます。',
    roles: Object.freeze([[4, 'thesis'], [12, 'supporting'], [19, 'transition'], [40, 'transition'], [42, 'concluding']]),
  }),
  p_ext_2000_customs_across_borders: Object.freeze({
    lead: '約2,000語の論説文で、あいさつ・食事・祭り・物・言葉・思いこみの順に、文化の習慣を見る目を育てます。段落が34もあるので、各段落のトピックセンテンスで「この段落は何の話か」を見出しのように拾い、設問で聞かれた段落だけ精読します。',
    points: Object.freeze([
      Object.freeze([6, 'Neither habit is more polite than the other で「どちらの習慣がより丁寧ということはない」と述べ、because の後ろで「それぞれが、人がどこに属するかという別の問いに答えている」と理由を示します。設問1はこの because の部分です。']),
      Object.freeze([18, 'not that A, but that B の形で、「あいさつはでたらめだ」ではなく「学ぶもので、だから学び直せる」と述べます。前半（あいさつ）のまとめになる文です。']),
      Object.freeze([107, '106文目の not simply A（遠い人々の知識を集めるだけではない）を受けて、It is to notice ... と目的を示します。「自分の習慣も、その土地のもので、学んだもので、問い直せる」の3つの also が主張です。']),
    ]),
    exam: '「思いこみの誤り」は93文目（誤りは観察そのものではなく、当てはめる範囲にある）が根拠です。「観察がまちがっていた」を選ぶのが、not A, because B の形を読み落としたときのひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [11, 'transition'], [19, 'transition'], [91, 'supporting'], [107, 'concluding']]),
  }),
  p_ext_3000_shared_watershed: Object.freeze({
    lead: '約3,000語の論説文で、40の段落が「流域のしくみ → 生きもの → 農業と土 → 健康 → 設備 → 数字の読み方 → 条約」と大きく7つの話題に分かれます。この長さでは、トピックセンテンスだけで「どこに何が書いてあるか」の目次を作り、設問ごとにその段落へ戻るのが正しい読み方です。',
    points: Object.freeze([
      Object.freeze([7, 'far less like A than like B（Aよりもずっとbに近い）の比べる形で、流域を「単純な管」ではなく「表面のでこぼこなスポンジ」にたとえます。設問1は、このたとえの理由（雨がしみこんで、ゆっくり出てくる）を4〜6文目から答えます。']),
      Object.freeze([31, 'This asymmetry は前の文の「こわすのは速くて安く、直すのは遅くて高い」を指します。This の中身は必ず前に戻って確かめます。「いちばん大事な事実」を聞く設問の根拠です。']),
      Object.freeze([150, 'rather than の対比で、条約をまとめているのは「中に書いた罰」ではなく「抜けるときの損」だと述べます。147文目（相手に我慢だけを求める合意は取引ではない）と合わせて読みます。']),
    ]),
    exam: '設問は4問だけで、文章のはじめ・中ほど・後半から出ます。全部を精読すると時間が足りなくなるので、トピックセンテンスで作った目次から戻る段落を決め、その段落だけを丁寧に読みます。',
    roles: Object.freeze([[3, 'thesis'], [7, 'supporting'], [121, 'transition'], [141, 'transition'], [160, 'concluding']]),
  }),
  p_1_collective_memory: Object.freeze({
    lead: '1級の論説文です。「記録があれば覚えていられる」という思いこみを2文目の Yet で打ち消し、デジタルの時代・機関の責任・教育・ネットの場・市民の役割と、論点を重ねていきます。最後の45文目が主張です。',
    points: Object.freeze([
      Object.freeze([8, 'In practice, however で「実際には、情報が多いことが別の失い方を生む」と、7文目の思いこみをひっくり返します。設問1の「デジタルの豊かさの逆説」は、この however の後ろと10文目です。']),
      Object.freeze([20, 'Calls for complete neutrality do not resolve the problem と、21文目の Nor does greater participation ... は、2つの解決案をどちらも退ける形です。Nor（〜もまた…ない）が出たら、前の否定と同じ向きの否定が続くと読みます。']),
      Object.freeze([45, 'not a passive act of storage but an active practice（受け身の保存ではなく、自分から続ける営み）が結論です。not A but B の B に、題名の「集合的記憶」についての筆者の答えがあります。']),
    ]),
    exam: '「筆者の考えに合うネットの方針」は39文目（取り締まりをやめるのではなく、証拠・独立した見直し・見える理由づけと組み合わせる）です。「誤った主張をすぐ消す」だけの選択肢は、38文目で注意された考えです。',
    roles: Object.freeze([[2, 'thesis'], [8, 'transition'], [12, 'supporting'], [41, 'transition'], [45, 'concluding']]),
  }),
  p_1_metric_fixation: Object.freeze({
    lead: '1級の論説文です。数字の目標の利点（第1段落）と、目標がそのまま成功の定義になったときの害（第2・3段落）を示し、「数字か、専門家の判断か」の二択を退けて、よりよい使い方を First・Second・Third で示します。',
    points: Object.freeze([
      Object.freeze([8, 'optimize the proxy rather than pursue the underlying mission（本来の目的を追わずに、代わりの数字をよくする）が、この文章の問題の中心です。proxy（代わりの指標）という語は、6・7文目の説明で意味をつかみます。']),
      Object.freeze([19, 'neither A nor B, because neither exists で、「完全な数字」も「純粋な知恵」もない、と二択そのものを退けます。15〜18文目の批判への答えで、設問2（判断に置きかえるのを退けた理由）は17文目です。']),
      Object.freeze([45, 'create questions rather than close them（問いを閉じるのではなく、問いを生む）が主張です。最後の47・48文目で、目的の代わりになったときと、証拠の1つにとどまるときを対比してまとめます。']),
    ]),
    exam: 'First（22文目）・Second（25文目）・Third（28文目）は、よい使い方を3つ並べたサポーティングセンテンスの目印です。設問3（評価の仕組みが変わり続けなければならない理由）は、Third の段落の31文目が根拠です。',
    roles: Object.freeze([[3, 'thesis'], [5, 'transition'], [22, 'supporting'], [45, 'concluding']]),
  }),
  p_1_choice_architecture: Object.freeze({
    lead: '1級の論説文です。選ぶときの環境（choice architecture）を定義し、ナッジの利点と倫理の問題を示したうえで、透明性・断れること・配分・見直し・民主的な監視という安全策を順に検討します。最後の48文目が主張です。',
    points: Object.freeze([
      Object.freeze([3, 'コロン（:）の後ろが用語の定義です。「人が決める環境」。4文目の because 以下で、なぜ「たとえではない」のか（どの画面も選択肢を何かの順に並べるしかない）を述べ、設問1の根拠になります。']),
      Object.freeze([22, 'This response is persuasive as far as it goes, yet ... は「その答えはそこまでは説得力があるが」と認めてから、yet の後ろで限界を示す形です。「避けられない」ことは、だれが・だれのために・何をめざして作るかを決めない、が筆者の反論です。']),
      Object.freeze([48, 'only when の条件で、便利さが倫理的に許されるのは「行動を形づくられる人が、条件を理解し、断り、異議を唱えられるときだけ」と述べます。47文目の5つの条件と組で主張です。']),
    ]),
    exam: '「透明性だけでは足りない理由」は25〜27文目です。隠れた一文では気づけないこと（25文目）と、力の弱い人に負担を強いる手続きを直せないこと（27文目の Nor）の2点をそろえた選択肢を選びます。',
    roles: Object.freeze([[3, 'thesis'], [6, 'supporting'], [14, 'transition'], [22, 'transition'], [48, 'concluding']]),
  }),
  p_1_synthetic_media_trust: Object.freeze({
    lead: '1級の論説文です。写真の権威がどこから来たか（作るのが高く遅かった）から始め、合成の画像による2つの危険、検出・来歴・制度・表示・教育という対策を順に評価し、最後に問いを立て直します。',
    points: Object.freeze([
      Object.freeze([14, 'A subtler danger works in the opposite direction は、10文目の「にせものが信じられる」とは逆向きの危険の予告です。15文目の「本物の証拠も、いつでも否定できるようになる」が、設問2の答えです。']),
      Object.freeze([24, 'asymmetric（非対称）の中身が since の後ろにあります。攻める側は1回うまくいけばよく、確かめる側はいつも正しくなければならない。設問3はこの since の部分です。']),
      Object.freeze([56, '53文目の「画像が本物かではなく、何がその主張を支えるかを問う」と組で、「信じることは画像だけに頼っていたのではなく、証拠を信頼できるものにしていた仕組みを作り直すことが今の課題だ」と結びます。']),
    ]),
    exam: '「検出ソフトでにせものは見分けられる」は、25文目（検出だけでは信頼の重さを支えきれない）に反するひっかけです。結論の設問は55・56文目の「独立した記録と、問いただせる制度」を選びます。',
    roles: Object.freeze([[6, 'thesis'], [14, 'transition'], [24, 'supporting'], [53, 'transition'], [56, 'concluding']]),
  }),
  p_ext_4000_generational_city: Object.freeze({
    lead: '約4,000語の論説文で、都市を「費用と利益を時間をこえて動かす機械」と定義し（1文目）、注意・仕事・不平等・お金・制度・学び・健康・道具・時間の9つの分野で同じ見方を当てはめます。20文目が「このあと9つの節で調べる」と文章の地図を示しているので、ここを手がかりに読み進めます。',
    points: Object.freeze([
      Object.freeze([7, 'The choice of that single number therefore settles the answer long before any piece of evidence ... は、割引率を1つ決めた時点で、証拠を見る前に答えが決まってしまう、という指摘です。6文目の「高い率では遠い未来はほとんど価値がない」が、設問1の理由です。']),
      Object.freeze([36, 'Design therefore matters far more than persuasion は、35文目（望ましい行動をいちばん楽にした仕組みは、熱意が冷めても残る）からの結論です。therefore の前の文に理由があるので、設問2は35文目に戻ります。']),
      Object.freeze([200, '最後の文が、文章全体の主張です。199文目の「どんな仕組みもよい結果は約束できない」を受けて、What it does guarantee is ...（それが約束するのは）と、まだ直せる時にまちがいが見つかることだ、と結びます。']),
    ]),
    exam: '設問はわずか4問で、2・9・38・48段落から1問ずつ出ます。151文目（家族に移したのは費用を動かしただけ）と190文目（見直しの日付は、今の力を弱めずに決定を一時的なものにする）のように、各段落のトピックセンテンスがそのまま答えになる形です。',
    roles: Object.freeze([[1, 'thesis'], [20, 'transition'], [36, 'supporting'], [181, 'transition'], [200, 'concluding']]),
  }),
  br5_family: Object.freeze({
    lead: '自己紹介の文章です。物語のように時間で動く話ではなく、「家族を1人ずつ紹介する」順に段落が分かれています。段落ごとに「だれの話か」をつかめば、全体が読めます。',
    points: Object.freeze([
      Object.freeze([4, 'He（S）teaches（V）English（O）が文の骨組みで、at a high school は「どこで」を足すおまけです。S・V・O を先に見つけ、残りはあとから足す、が英文を読む基本の手順です。']),
      Object.freeze([8, 'many toy trains は「たくさんのおもちゃの電車」で、中心の名詞は trains です。前に付いた many や toy は、名詞を説明する部品だと考えましょう。']),
      Object.freeze([11, 'It は前の10文目の a dog を指します。指示語が出たら、すぐ前の文の名詞に戻って確かめる、を習慣にしましょう。']),
    ]),
    exam: '問題3問は、文の骨組み・名詞のかたまり・指示語です。どれも文の中の「中心」を見抜く練習で、長い文章になってもそのまま使える力です。',
    roles: Object.freeze([[1, 'setting'], [12, 'resolution']]),
  }),
  br5_school_day: Object.freeze({
    lead: '物語文で、月曜日の1日を「朝 → 英語の授業 → 放課後 → 夜」と時間の順に追います。On Monday・After school・at night が場面の切りかわりです。',
    points: Object.freeze([
      Object.freeze([3, 'eats・drinks・walks と、主語 He と組になる動詞が3つ並んでいます。and や then でつながっていても、動詞の数を数えると「何をしたか」が全部つかめます。']),
      Object.freeze([6, 'who sits next to Ken が The boy を説明しているので、文の骨組みは The boy … is from Canada です。説明の部分をいったん外して、S と V を見つけましょう。']),
      Object.freeze([10, 'so（▷）の後ろは結果です。「夜とても眠い → だから早く寝る」。so の前が原因、後ろが結果、と覚えておきましょう。']),
    ]),
    exam: '主語と動詞の組を聞く問題は、who などで始まる説明を外して答えます。The boy … sits と答えるのがひっかけで、文全体の動詞は is です。',
    roles: Object.freeze([[2, 'setting'], [6, 'problem'], [8, 'climax'], [10, 'resolution']]),
  }),
  br5_big_game: Object.freeze({
    lead: '物語文で、「強い相手をこわがる（問題）→ 先生の言葉（転機）→ 速く走る（変化）→ 負けても悲しくない（結末）」と、気持ちの変化を追うのが読み方の中心です。',
    points: Object.freeze([
      Object.freeze([2, 'not tall, but runs very fast で、but（▷◁）の後ろ「とても速く走る」が書き手の言いたいことです。この長所が、あとの試合の話につながります。']),
      Object.freeze([6, '先生の言葉 "Run fast and have fun!" が、物語の転機です。物語では、だれかの言葉や出来事で主人公の気持ちが変わるところが山場になります。']),
      Object.freeze([9, 'but の前は「東チームのほうが点が多い（負けた）」、後ろは「悲しくなかった」です。なぜ悲しくないのかは、8文目の「チームと楽しめた」に戻って確かめます。']),
    ]),
    exam: '理由を聞く問題で、本文に書かれていない理由（勝ったから など）を選ばないように、必ず前の文に戻って根拠を探します。',
    roles: Object.freeze([[3, 'setting'], [5, 'problem'], [6, 'climax'], [9, 'resolution']]),
  }),
  br5_mr_sato: Object.freeze({
    lead: '人物を紹介する説明文で、短くてもトピックセンテンスがあります。1文目「好きなことがたくさんある」、4文目「スポーツも好き」、8文目「みんな先生が大好き」の3つです。',
    points: Object.freeze([
      Object.freeze([1, 'コンマにはさまれた our English teacher は、Mr. Sato の説明を足す部分です。いったん外すと Mr. Sato likes many things. という短い文が残ります。']),
      Object.freeze([2, 'plays・sings・paints が and で並び、どれも主語 He と組になる動詞です。そしてこの3つは、1文目の many things の具体例になっています。']),
      Object.freeze([8, '最後の文がまとめのしめくくりの文です。最初の文で人物を紹介し、最後に書き手の気持ちで結ぶ、というのは紹介文の基本の型です。']),
    ]),
    exam: '「具体例はどの言葉を説明しているか」という問題は、具体例の前の文に戻って、まとめの言葉（many things）を探します。',
    roles: Object.freeze([[1, 'thesis'], [2, 'supporting'], [4, 'transition'], [8, 'concluding']]),
  }),
  br5_curry: Object.freeze({
    lead: '物語文で、「カレーを作りたい → 買い物 → 料理 → 父にほめられる」と時間の順に進みます。Last Sunday で場面が始まり、最後の気持ちの文で結びます。',
    points: Object.freeze([
      Object.freeze([4, 'to buy は「買うために」と目的を表します。「店に行った」理由が to 以下にある、と読めると、文がすっきり2つに分かれます。']),
      Object.freeze([6, 'on the table が後ろから The curry を説明し、「テーブルの上のカレー」です。英語は説明を名詞の後ろに付けることが多いので、名詞のあとで一度止まって読みましょう。']),
      Object.freeze([7, 'was made by her sister は受け身で、「お姉さんが作った」と言いかえられます。だれがしたかは by の後ろにあります。カレーを作ったエミとまぜないようにしましょう。']),
    ]),
    exam: '受け身の文を「だれが何をしたか」に言いかえる問題は、by の後ろを主語にします。エミがケーキを作ったと読むのがひっかけです。',
    roles: Object.freeze([[3, 'setting'], [4, 'problem'], [8, 'climax'], [9, 'resolution']]),
  }),
  br5_picnic_day: Object.freeze({
    lead: '案内文（お知らせ）です。読む前に「何のお知らせか・いつ・どこで・何を持っていくか・雨ならどうなるか」を探すと決めておきます。',
    points: Object.freeze([
      Object.freeze([3, 'Day・Time・Where の見出しの形で、日時と場所がまとめて書かれています。案内文は、見出しの語を拾えば必要な情報にすぐたどり着けます。']),
      Object.freeze([7, 'Please で始まるお願いの文に、持ち物が書かれています。案内文では、お願いの文が設問でいちばんよく聞かれます。']),
      Object.freeze([9, 'If it rains で、雨の日の予定に切りかわります。条件の文は、じっくり読む場所です。日付が12日から19日に変わることを読み落とさないようにしましょう。']),
    ]),
    exam: '「持っていく物」は7文目、「無料の物」は8文目です。水やお茶を持ち物に選ぶのがひっかけで、それは無料でもらえる物です。',
    roles: Object.freeze([[2, 'purpose'], [3, 'supporting'], [7, 'request'], [9, 'transition']]),
  }),
  br5_penguins: Object.freeze({
    lead: '説明文で、段落ごとにトピックセンテンス（1・3・6文目）があり、「飛べない鳥 → 種類と大きさ → 食べ物と速さ」と話題が変わります。',
    points: Object.freeze([
      Object.freeze([1, 'but（▷◁）で、「鳥なのに空を飛べない」という意外な点を示します。説明文は、読み手が意外に思う点から始めることがよくあります。']),
      Object.freeze([5, 'as tall as a young child は比べる形で、「小さな子どもと同じくらいの背の高さ」です。何と何を、どの点で比べているかを、組にして読みましょう。']),
      Object.freeze([7, 'shrimp のすぐ後ろに small sea animals with many legs と説明があります。知らない語は、すぐ後ろの言いかえで意味をつかみます。']),
    ]),
    exam: '段落の役割を聞く問題は、その段落のトピックセンテンス（3文目の many kinds）で答えます。速さの話を選ぶのは、第3段落とまぜたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [3, 'transition'], [5, 'supporting'], [8, 'concluding']]),
  }),
  br5_winter: Object.freeze({
    lead: '意見を述べる文章（論説文）です。「多くの人は夏が好き → But わたしは冬が好き → 理由 → 反対意見への答え → まとめ」という、意見文の基本の型です。',
    points: Object.freeze([
      Object.freeze([4, 'But で始まる文で、ほかの人の意見から書き手の意見に切りかわります。意見文では、But のあとに書き手の本当の意見が来ると予想して読みましょう。']),
      Object.freeze([9, 'That is true, but ... は「それは本当だが」と反対意見を認めてから、but の後ろで答える形です。認める部分は書き手の主張ではありません。']),
      Object.freeze([10, 'So で始まる最後の文が、意見のまとめです。5文目の I think と同じ考えをくり返して、文章を結んでいます。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「書き手は夏が好き」が、ほかの人の意見とまぜたひっかけです。だれの意見かを確かめてから選びます。',
    roles: Object.freeze([[2, 'supporting'], [4, 'transition'], [5, 'thesis'], [10, 'concluding']]),
  }),
  br5_big_sale: Object.freeze({
    lead: 'お店の案内文です。「いつ・何が安いか・何時まで開いているか」を探して読みます。3文目の Not all が、読み落としやすい大事な文です。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろで、「3種類の品物」の中身を具体的に挙げています。コロンは「つまり、こういうこと」という目印だと覚えましょう。']),
      Object.freeze([3, 'Not all the shoes は「すべてのくつが〜というわけではない」で、一部だけが売り出しという意味です。「くつは全部売り出しではない」と取ると逆になります。']),
      Object.freeze([7, 'standing at the front door が The girl を後ろから説明し、「入口に立っている女の子」です。困ったときにだれに聞くかの答えになります。']),
    ]),
    exam: 'Not all のような部分の否定は、入試で何度も聞かれます。4文目の Only the shoes for children で「子ども用だけ」と確かめれば、まちがえません。',
    roles: Object.freeze([[1, 'purpose'], [3, 'supporting'], [7, 'supporting'], [9, 'request']]),
  }),
  br5_card_for_lisa: Object.freeze({
    lead: '手紙です。手紙は「お礼 → 用件 → お願い → 結び」の順に書かれることが多いので、まず「何のために書いた手紙か（用件）」を探します。この手紙の用件はパーティーへの招待です。',
    points: Object.freeze([
      Object.freeze([3, 'that は「〜ということ」というまとまりを作り、know の中身を表します。I know（わたしは知っている）＋ you are busy（あなたが忙しいこと）と2つに分けて読みます。']),
      Object.freeze([5, 'Please で始まるお願いの文です。who plays the violin が the friend を説明し、「バイオリンをひく友達といっしょに来て」というお願いになります。']),
      Object.freeze([7, 'what you like は「あなたが好きなもの」というひとかたまりの名詞で、know の目的語です。so の後ろが、そのためのお願い（教えてほしい）です。']),
    ]),
    exam: '手紙の問題は「何をお願いしているか」がよく聞かれます。Please の文（5・7文目）に先に印をつけておくと、すぐ答えられます。',
    roles: Object.freeze([[2, 'purpose'], [4, 'purpose'], [5, 'request'], [7, 'request']]),
  }),
  br4_autumn_event: Object.freeze({
    lead: '学校行事の案内文です。見出し（Date・Time・Place）で日時と場所、6文目で3つのプログラム、最後の段落でお願いと条件、と役割が分かれています。',
    points: Object.freeze([
      Object.freeze([6, 'コロン（:）の後ろで、3つのプログラムを具体的に挙げています。数（three）の予告と、そのあとの並びの数が合っているかを確かめましょう。']),
      Object.freeze([9, 'Please do not ... は「〜しないでください」という禁止のお願いです。音楽室で食べたり飲んだりしない、という注意は、設問でよく聞かれます。']),
      Object.freeze([10, 'If you want to see the science show は条件で、そのあとが「11時までに入口で券をもらう」です。条件つきのお願いは、時刻と場所までそろえて読みます。']),
    ]),
    exam: '科学ショーを見たい人が読むべき文は10文目です。7文目（歌のコンテストは10時から）の時刻とまぜないようにしましょう。',
    roles: Object.freeze([[2, 'purpose'], [6, 'supporting'], [9, 'request'], [10, 'request']]),
  }),
  br4_new_captain: Object.freeze({
    lead: '物語文で、「キャプテンに選ばれる → 話を聞いてもらえない（問題）→ 下級生を手伝う（転機）→ 信頼される（解決）」と、主人公の立場の変化を追います。',
    points: Object.freeze([
      Object.freeze([4, 'At first ... but で、「はじめはがんばったが、ほかの部員は聞かなかった」と、うまくいかない場面を示します。At first は「あとで変わる」という予告です。']),
      Object.freeze([6, 'hitting balls が a first-year student を説明し、「ボールを打っている1年生」です。この出会いが物語の転機になります。']),
      Object.freeze([9, 'still not the strongest player, but now everyone ... trusts him で、but（▷◁）の後ろ「今はみんなが信頼している」が、書き手の重く見ている結末です。']),
    ]),
    exam: '4文目と9文目が食いちがって見えたら、その間の6〜8文目（下級生を手伝った → みんなが質問に来た）に戻ります。変化の理由は、間に書かれた出来事にあります。',
    roles: Object.freeze([[2, 'setting'], [4, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  br4_himeji_trip: Object.freeze({
    lead: '物語文で、「旅行の目的 → 雨で外に出られない（問題）→ 祖父の話（転機）→ 晴れた日にお城へ（解決）」と進みます。気持ちが「退屈 → もっと見たい → いちばんの旅行」と変わるのを追います。',
    points: Object.freeze([
      Object.freeze([3, 'so（▷）の前「雨が強く降った」が原因、後ろ「外に出られなかった」が結果です。原因を聞く問題は so の前を答えます。']),
      Object.freeze([5, 'but（▷◁）の前「ユキは退屈していた」、後ろ「祖父が昔の話をしてくれた」。この話が、気持ちが変わるきっかけです。']),
      Object.freeze([6, 'They は前の文の old stories（昔の話）を、it は Himeji Castle を指します。指示語が2つある文は、1つずつ前に戻って確かめましょう。']),
    ]),
    exam: 'They を「ユキの家族」と取るのがひっかけです。動詞 were very interesting（とてもおもしろかった）に合うのは、人ではなく「話」です。',
    roles: Object.freeze([[1, 'setting'], [3, 'problem'], [5, 'climax'], [9, 'resolution']]),
  }),
  br4_email_emma: Object.freeze({
    lead: 'Eメールです。「お礼と感想 → 来月の予定 → 聞きたいこと（用件）→ 結び」の順です。メールの問題では、相手に何を頼んでいるかがいちばん大事です。',
    points: Object.freeze([
      Object.freeze([3, 'I was surprised that ... は、that の後ろに驚いた中身が来ます。「日本の生徒が自分の教室をそうじすること」に驚いた、と読みます。']),
      Object.freeze([6, 'what I should see there は「そこで何を見るとよいか」というひとかたまりで、know の目的語です。これが1つ目の質問です。']),
      Object.freeze([7, 'Could you tell me ... ? はていねいなお願いで、how I can get to your town from Osaka が聞きたい中身です。大阪からソラの町への行き方が2つ目の質問です。']),
    ]),
    exam: '「エマがソラに教えてほしいこと」は7文目です。4文目（オーストラリアの学校では職員がそうじする）はエマの学校の説明で、お願いではありません。',
    roles: Object.freeze([[2, 'purpose'], [5, 'supporting'], [6, 'request'], [7, 'request']]),
  }),
  br4_birthday_cake: Object.freeze({
    lead: '物語文で、父の誕生日のために兄妹がケーキを作る話です。「計画 → 材料を買う → 作る → 父が喜ぶ」と時間の順に進みます。',
    points: Object.freeze([
      Object.freeze([2, 'has never made は「一度も作ったことがない」という経験の否定です。初めての挑戦だと分かると、最後の父の言葉の重みが伝わります。']),
      Object.freeze([6, 'were chosen by Mei は受け身で、「メイがいちごを選んだ」と言いかえられます。by の後ろが、それをした人です。']),
      Object.freeze([7, 'When で始まる部分（父が帰ってケーキを見たとき）と、he smiled and thanked them の主節の2つの節からできています。節の数は、主語と動詞の組の数で数えます。']),
    ]),
    exam: '節の数を聞く問題は、came と saw、smiled と thanked のように動詞が4つあっても、主語と組になるまとまりは2つ、と数えるのがポイントです。',
    roles: Object.freeze([[1, 'setting'], [2, 'problem'], [5, 'climax'], [8, 'resolution']]),
  }),
  br4_reading_club: Object.freeze({
    lead: '図書館の案内文です。「だれのためのクラブか → できること → 賞 → 注意 → 申し込み方」と役割が分かれています。最後の To join の文が、申し込みの手順です。',
    points: Object.freeze([
      Object.freeze([7, 'If で始まる条件の文です。「夏の間に20冊読めば、特別な賞がもらえる」。冊数と時期をそろえて読みましょう。']),
      Object.freeze([8, 'Not every book は「すべての本が借りられるわけではない」という部分の否定です。9文目の「新しい雑誌は館内だけ」が、借りられない本の例です。']),
      Object.freeze([11, 'To join the club は「クラブに入るには」と目的を表し、そのあとが手順（親といっしょに受付に来る）です。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「図書館のすべての本が借りられる」が8文目に反するひっかけです。正解は7文目の言いかえです。',
    roles: Object.freeze([[3, 'purpose'], [7, 'supporting'], [8, 'transition'], [11, 'request']]),
  }),
  br4_piano: Object.freeze({
    lead: '物語文で、「ピアノを始める → 難しくてサッカーもしたい（問題）→ 先生の言葉 → 毎日、続ける → 今は続けてよかった」と、時間をまたいで主人公の成長を追います。',
    points: Object.freeze([
      Object.freeze([4, 'that she gave him が The music を説明しているので、文の骨組みは The music … was difficult です。説明の部分を外してから、主語と動詞を決めましょう。']),
      Object.freeze([6, 'But で始まる先生の言葉が、物語の転機です。直前の4・5文目の「難しい・サッカーもしたい」という気持ちに対して、続けるきっかけを与えています。']),
      Object.freeze([9, 'He is glad that ... は、that の後ろに「うれしい中身」が来ます。「レッスンをやめなかったこと」がうれしい、と読み、結末の気持ちをつかみます。']),
    ]),
    exam: 'Also（5文目）は前の内容に同じ向きの内容を足す目印です。But（6文目）と取りちがえて、向きが変わると読まないようにしましょう。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [6, 'climax'], [9, 'resolution']]),
  }),
  br4_helping_home: Object.freeze({
    lead: '意見を述べる説明文です。「多くの子どもが手伝う（話題）→ 具体例 → クラスメートの例 → 手伝いがよい理由 → だから毎日少しずつ」と、具体から主張へ進みます。',
    points: Object.freeze([
      Object.freeze([2, 'For example（括弧）の後ろは、1文目の help their families at home の具体例です。例はトピックセンテンスを支える文なので、例の前の文が言いたいことです。']),
      Object.freeze([6, 'But（▷◁）の前「疲れる」、後ろ「誇りに思っている」で、because（◁）の後ろがその理由（両親がとても忙しい）です。目印が2つある文は、1つずつ区切って読みます。']),
      Object.freeze([10, 'So で始まる最後の文が、書き手の主張です。should（〜するべきだ）は意見を表す語なので、主張の文を見つける目印になります。']),
    ]),
    exam: 'C（補語）を聞く問題は、makes her tired の形で「彼女を疲れた状態にする」と読み、tired を答えます。her を選ぶのがひっかけで、それは O（目的語）です。',
    roles: Object.freeze([[1, 'thesis'], [2, 'supporting'], [7, 'supporting'], [10, 'concluding']]),
  }),
  br4_my_uncle: Object.freeze({
    lead: '意見文（論説文）です。「将来の仕事が答えられない（問題）→ おじの体験（例）→ わたしの考え」という型で、第2段落の体験は、最後の意見を支える例として読みます。',
    points: Object.freeze([
      Object.freeze([2, 'コンマにはさまれた a pilot at a big airport は、My uncle の説明です。外すと My uncle says that is all right. となり、that is all right の that は1文目の「答えられないこと」を指します。']),
      Object.freeze([4, 'But he was not good at sports, so he gave up that wish. は、but（▷◁）と so（▷）が1文に入っています。「野球選手になりたかった → でも得意でなかった → だからあきらめた」と順に追いましょう。']),
      Object.freeze([6, 'I think で始まるのが、書き手の意見です。do not have to は「〜しなくてよい」で、「〜してはいけない」ではありません。打ち消しの意味を取りちがえると、主張が逆になります。']),
    ]),
    exam: '筆者の考えを聞く問題では、おじの意見（2文目）ではなく、6・7文目の I think と We should の文を根拠にします。',
    roles: Object.freeze([[1, 'thesis'], [3, 'supporting'], [6, 'transition'], [7, 'concluding']]),
  }),
  br4_elephants: Object.freeze({
    lead: '説明文で、トピックセンテンス（1・3・5文目）が「大きさ → 鼻の使い方 → 食べ物と動物園」と話題を区切ります。数字や比べる形が多いので、何についての数字かを確かめながら読みます。',
    points: Object.freeze([
      Object.freeze([1, 'living on land が後ろから the largest animals を説明し、「陸に住む、いちばん大きな動物」です。名詞のあとの -ing のまとまりは、その名詞の説明です。']),
      Object.freeze([3, 'called trunks（trunks と呼ばれる）が、すぐ前の their long noses を説明しています。知らない語の意味は、すぐ近くの言いかえで分かります。']),
      Object.freeze([7, 'but（▷◁）と so（▷）が1文に入っています。「動物園にゾウは多い → でも広い場所がいる → だから飼うのは簡単ではない」と、つながりを順に読みましょう。']),
    ]),
    exam: '比べる問題（2文目）は、heavier than four cars の形から「ゾウと車4台を重さで比べている」と答えます。大きさや速さを選ぶのがひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [4, 'supporting'], [5, 'transition'], [9, 'concluding']]),
  }),
  br3_river_clean_up: Object.freeze({
    lead: 'ボランティア募集の案内文です。読む前に「何をするのか・いつどこで・持ち物・参加の条件・申し込みの期限」を探すと決めておきます。',
    points: Object.freeze([
      Object.freeze([6, 'because（◁）の後ろ「手袋と袋を配る」が、道具がいらない理由です。設問「作業の前に市が配る物」の根拠はこの文です。']),
      Object.freeze([8, 'Not all volunteers have to ... は「全員が3時間働く必要はない」という部分の否定です。次の9文目「中学生は10時30分に帰ってもよい」が、その中身です。']),
      Object.freeze([11, 'If you are interested で始まる申し込みの文です。だれに（市役所）・どうやって（メール）・いつまでに（6月1日）の3つをそろえて読みます。']),
    ]),
    exam: '案内文の最後の13〜15文目は、去年の成果と参加をすすめる文です。設問が「参加の条件」を聞いているときは、ここではなく8〜11文目に戻ります。',
    roles: Object.freeze([[2, 'purpose'], [5, 'supporting'], [7, 'request'], [11, 'request']]),
  }),
  br3_homestay: Object.freeze({
    lead: 'ホームステイ先からのEメールです。用件はお願いではなく「近況の報告」です。報告のメールは、「何が変わったか・これから何をするか」を追うと要点がつかめます。',
    points: Object.freeze([
      Object.freeze([6, 'At first, I could not understand ... と次の7文目 But now I can follow ... が組で、「最初は分からなかった → 今はほとんど分かる」という変化を示します。At first は変化の予告です。']),
      Object.freeze([9, 'so ... that ... は「とても〜なので…」です。湖がとても美しかったので、100枚以上の写真をとった、と原因と結果を読みます。']),
      Object.freeze([10, 'them は前の文の more than a hundred pictures を指します。代名詞は、すぐ前の文の名詞から、意味が合うものを選びます。']),
    ]),
    exam: '「来週すること」は13文目（日本の文化についての短いスピーチ）です。14文目の I am a little nervous, but ... は気持ちで、but の後ろの「よい機会だ」が書き手の考えです。',
    roles: Object.freeze([[2, 'purpose'], [7, 'supporting'], [13, 'transition'], [15, 'concluding']]),
  }),
  br3_helen_keller: Object.freeze({
    lead: '人物の一生を伝える説明文（伝記）です。年号と出来事を時間の順に追い、最後の15文目「勇気とまわりの支えで、人はすばらしいことができる」が、伝えたいことのまとめです。',
    points: Object.freeze([
      Object.freeze([4, 'so（▷）の前「何がほしいか伝えられない」が原因、後ろ「よく怒っていた」が結果です。言葉を学ぶ前の苦しさが、この文で分かります。']),
      Object.freeze([6, 'Helen was taught many words by Anne. は受け身で、「アンがヘレンにたくさんの言葉を教えた」と言いかえられます。教えた人は by の後ろです。']),
      Object.freeze([8, 'At that moment は、7文目の出来事（水に手を入れて water とつづった）の瞬間を指します。「すべての物に名前がある」と分かったことが、ヘレンの人生の転機です。']),
    ]),
    exam: '第3段落の内容を予想する問題は、「言葉を学んだあと、どんな人生を送ったか」を選びます。伝記は「苦労 → 転機 → その後の人生」の順に進むと覚えておきましょう。',
    roles: Object.freeze([[1, 'thesis'], [7, 'supporting'], [9, 'transition'], [15, 'concluding']]),
  }),
  br3_christmas_australia: Object.freeze({
    lead: '説明文です。日本とオーストラリアのクリスマスを比べ、「同じ祭りでも場所によってちがって見える」（14文目）ことを伝えます。トピックセンテンスは2・4・14文目です。',
    points: Object.freeze([
      Object.freeze([2, 'However（▷◁）の前は日本（冬）、後ろはオーストラリア（夏）です。書き手が重く見ているのは However の後ろで、この文章全体がこのちがいの説明になります。']),
      Object.freeze([3, 'much warmer than in Tokyo は比べる形で、「シドニーのクリスマスの日は東京よりずっと暖かい」です。何と何を（シドニーと東京）・何で（暖かさ）比べているかを組にします。']),
      Object.freeze([9, 'コンマにはさまれた like people in many other countries を外すと、Australians still enjoy old songs about snow. が残ります。挟まれた部分は、あとから足す説明です。']),
    ]),
    exam: '筆者が重く見ている内容は、However の後ろの「オーストラリアでは夏に来る」です。日本のクリスマスの話は、比べるための前置きです。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
  }),
  br3_koalas: Object.freeze({
    lead: '説明文で、「コアラはなまけ者だと思われている（思いこみ）→ 本当の理由（食べ物）→ だからなまけ者ではない → 今の危機」と進みます。思いこみを打ち消す流れをつかむのが要点です。',
    points: Object.freeze([
      Object.freeze([3, 'because（◁）の後ろ「1日に約20時間眠る」が、なまけ者だと思われる理由です。この思いこみを、第2段落で打ち消していきます。']),
      Object.freeze([6, 'In other words（⬜︎）は「言いかえると」で、5文目の digest（消化する）をやさしく言いかえています。難しい語のすぐあとの In other words は、意味を教えてくれる文です。']),
      Object.freeze([8, 'So koalas are not lazy. は、第2段落の理由から導いた結論です。短い文ですが、文章の前半でいちばん言いたいことです。']),
    ]),
    exam: '原因を聞く問題（7文目）は、so の前「葉からとても少ないエネルギーしか得られない」を答えます。so の後ろ「たくさん眠る必要がある」は結果なので、原因ではありません。',
    roles: Object.freeze([[3, 'thesis'], [7, 'supporting'], [10, 'transition'], [8, 'concluding']]),
  }),
  br3_letter_in_bag: Object.freeze({
    lead: '物語文で、「友達のサキがソロに選ばれる → マイの複雑な気持ち（問題）→ かばんの手紙（転機）→ あやまって一緒に練習（解決）→ 学んだこと」と進みます。',
    points: Object.freeze([
      Object.freeze([5, 'happy for her friend, but she also felt a little sad で、but（▷◁）の後ろの「少し悲しかった」が、このあとの行動（話さなくなる）につながる本音です。because の後ろがその理由です。']),
      Object.freeze([9, 'your piano always makes me brave は「あなたのピアノがいつもわたしを勇気づける」です。makes me brave の brave が C（補語）で、me がどうなるかを表します。']),
      Object.freeze([14, '最後の文が、この物語で主人公が学んだこと（テーマ）です。「本当の友達とは、相手の成功を喜べる人だ」。物語の主題を聞く設問の根拠です。']),
    ]),
    exam: '「マイが泣いた理由」は、手紙の中身（9文目）から考えます。手紙がいやだったのではなく、サキの本当の気持ちを知ったからです。前の文に戻って、気持ちのつながりを確かめましょう。',
    roles: Object.freeze([[4, 'setting'], [6, 'problem'], [9, 'climax'], [14, 'resolution']]),
  }),
  br3_recycling: Object.freeze({
    lead: '意見文（論説文）で、「反対意見 → わたしの意見 → 理由と例 → 限界を認める → それでも意見」という型です。9文目の Of course（もちろん）から10文目の But への流れが、論説文の大事な型です。',
    points: Object.freeze([
      Object.freeze([3, 'I believe で始まる文が、書き手の意見（トピックセンテンス）です。1・2文目の反対意見のあとに置かれ、ここから理由が続きます。']),
      Object.freeze([8, 'so（▷）の後ろ「リサイクルは人の仕事も生む」が、理由の2つ目です。6文目の also と合わせて、理由がいくつあるかを数えながら読みます。']),
      Object.freeze([10, '9文目の Of course で「すべての問題は解決できない」と限界を認め、But で「みんなが少しずつやれば大きなちがいになる」と意見に戻ります。But の後ろが主張です。']),
    ]),
    exam: '内容に合うものを選ぶ問題では、「リサイクルですべての問題が解決する」が9文目に反するひっかけです。1文目「大変すぎると言う人もいる」は本文どおりの内容です。',
    roles: Object.freeze([[3, 'thesis'], [5, 'supporting'], [9, 'transition'], [10, 'concluding']]),
  }),
  br3_basketball: Object.freeze({
    lead: '物の始まりを伝える説明文です。「今の人気 → 生まれたきっかけ → 最初のルール → 今の広がり → 書き手の感想」と、時間の順に進みます。',
    points: Object.freeze([
      Object.freeze([4, 'too cold to play sports outside は「寒すぎて外で運動できない」です。これが、体育館でできるゲームが必要になった理由です。']),
      Object.freeze([5, 'that students could play inside が a game を説明し、「生徒が中でできるゲーム」です。このネイスミスの願いが、バスケットボールが生まれたきっかけです。']),
      Object.freeze([6, 'put と tried の2つの動詞が、それぞれの主語（He・the players）と組になっています。and で結ばれた2つの文だと分かれば、「だれが何をしたか」が整理できます。']),
    ]),
    exam: '動詞の数を聞く問題は、主語と組になっている動詞だけを数えます。to throw は主語と組になっていないので数えません。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [9, 'transition'], [12, 'concluding']]),
  }),
  br3_breakfast: Object.freeze({
    lead: '説明文で、「朝食は大切だと言われる → なぜか（理由）→ しかし食べない若者がいる → 何か食べよう」と進みます。2文目の Why do they think so? が、このあと理由が来るという予告です。',
    points: Object.freeze([
      Object.freeze([4, 'our brains need food to start working（脳が働き始めるのに食べ物がいる）が、朝食が大切な理由のトピックセンテンスです。3文目の「寝ている間もエネルギーを使う」と組で読みます。']),
      Object.freeze([7, 'Some say ..., and others say ... は「〜と言う人もいれば、…と言う人もいる」です。若者が朝食を食べない理由が2つ並んでいるので、2つともつかみます。']),
      Object.freeze([8, 'eaten on the way to school が a banana を後ろから説明し、「学校に行く途中で食べるバナナ」です。better than nothing（何もないよりよい）が、この文の言いたいことです。']),
    ]),
    exam: '「若者が朝食を食べない理由」は7文目です。11文目の医者の話（朝食を食べる子は健康なことが多い）を選ぶのは、理由を聞く設問への答えとしてずれたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [4, 'supporting'], [6, 'transition'], [9, 'concluding']]),
  }),
  br3_smartphones: Object.freeze({
    lead: '意見文（論説文）です。「多くの生徒が持っている → 便利だが問題もある → わたしの考え（決まりを作る）→ 例」と進みます。3文目の but と5文目の I think が、文章の2つの柱です。',
    points: Object.freeze([
      Object.freeze([3, 'but（▷◁）の後ろ「問題もある」が段落の話題で、コロン（:）の後ろに問題の中身が3つ並びます。sleep less・study less・spend less time と、同じ形の並びを数えましょう。']),
      Object.freeze([4, '主語は The number of hours that we spend on our phones each day と長く、中心の名詞は number です。that 以下は hours の説明なので、外すと The number ... is something to think about. が骨組みです。']),
      Object.freeze([5, 'I think で始まるのが書き手の意見で、to make は「作ること」と is の後ろで主語の中身を表します。「いちばん大事なのは、自分たちの決まりを作ること」が主張です。']),
    ]),
    exam: '主張を聞く問題で「スマートフォンを使わないほうがよい」を選ぶのがひっかけです。書き手は8文目で「道具なので使い方を自分で決めるべきだ」と言っています。',
    roles: Object.freeze([[2, 'supporting'], [3, 'thesis'], [6, 'supporting'], [8, 'concluding']]),
  }),
  brp2_work_experience: Object.freeze({
    lead: '先生から生徒へのメール（お知らせ）です。用件は「職場体験の申し込み」なので、期間・選び方・申し込みの期限・注意を探して読みます。Please の文と by 日付の文が、設問の中心です。',
    points: Object.freeze([
      Object.freeze([6, 'Please で始まるお願いの文で、「リストを見て、行きたい所を3つ選ぶ」です。choose three places that you are interested in の that 以下が places を説明しています。']),
      Object.freeze([7, 'To apply（申し込むには）は目的を表し、そのあとが手順です。だれに（担任）・いつまでに（10月10日）を組にして読みましょう。']),
      Object.freeze([8, 'but の後ろ「いつもできるとは限らない」は、第1希望に必ず行けるわけではない、という注意です。may not always は言い切らない言い方で、選択肢でも同じ弱さを選びます。']),
    ]),
    exam: '「10月10日までにすること」は7文目（用紙を担任に出す）です。9文目の報告書は、体験のあとに書くものなので、時期がずれたひっかけです。',
    roles: Object.freeze([[3, 'purpose'], [6, 'request'], [7, 'request'], [12, 'request']]),
  }),
  brp2_plastic: Object.freeze({
    lead: '説明文で、トピックセンテンス（2・3・7・16文目）が「問題 → しくみ → 取り組み → まとめ」を示します。However（2文目）で、プラスチックの便利さから問題へ向きが変わります。',
    points: Object.freeze([
      Object.freeze([5, 'because（◁）の後ろ「えさのように見えるから」が、魚や鳥がかけらを食べる理由です。6文目の As a result（その結果）が、その先に起きること（病気や死）を示します。']),
      Object.freeze([8, 'For example（括弧）の後ろは、7文目「多くの国がごみを減らそうとしている」の具体例です。例の前の文が言いたいこと、例はそれを支える文です。']),
      Object.freeze([16, 'but の前「リサイクルは欠かせない」、後ろ「一人ひとりの協力がいる」です。but の後ろが書き手の結論で、文章全体のしめくくりの文です。']),
    ]),
    exam: '第2段落の役割は、3文目のトピックセンテンス（プラスチックは簡単には消えない）から「海で動物に害を与えるしくみ」と答えます。取り組みの話は第3段落です。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [10, 'transition'], [16, 'concluding']]),
  }),
  brp2_robots: Object.freeze({
    lead: '説明文で、「ロボットは工場の外にも広がった → 例 → 歓迎と心配 → 得意と苦手 → これからの働き方」と進みます。最後の14文目が、筆者の結論です。',
    points: Object.freeze([
      Object.freeze([3, 'food is carried to the tables by robots は受け身で、「ロボットが料理をテーブルに運ぶ」と言いかえられます。だれがするかは by の後ろです。']),
      Object.freeze([8, 'but（▷◁）の前「同じ作業のくり返しは得意」、後ろ「人の気持ちを理解するのは苦手」。後ろの内容が、人がロボットといっしょに働く意味（9文目）につながります。']),
      Object.freeze([14, 'Rather than fearing robots（ロボットをおそれるより）は退ける考え、we should expect to learn ... が主張です。rather than の前後で、どちらが筆者の考えかを区別します。']),
    ]),
    exam: '筆者が重く見ている内容は、8文目の but の後ろです。「同じ作業をくり返すのが得意」は前置きなので、結論につながる内容としてはひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
  }),
  brp2_sleep: Object.freeze({
    lead: '説明文で、段落ごとのトピックセンテンス（2・3・6・8・14文目）を拾うと、「睡眠が足りない → 体と脳に大事 → 足りないと眠い → 原因はスマホ → 体にも心にも大事」と全体がつかめます。',
    points: Object.freeze([
      Object.freeze([5, 'remember ... better than students who stay up late は比べる形です。よく眠る生徒と夜ふかしする生徒を、「勉強したことを覚えているか」で比べています。']),
      Object.freeze([6, 'drowsy の意味は、次の7文目「目を開けていられない」「注意を向けにくい」から「眠い」と分かります。知らない語は、次の文の具体的な様子から意味を決めます。']),
      Object.freeze([9, 'so（▷）の前が理由（画面の光が脳にまだ昼だと伝える）、後ろが結果（眠りにくくなる）です。8文目の原因の具体的なしくみを説明しています。']),
    ]),
    exam: '「睡眠不足の原因」は8文目です。13文目の「始業を遅くした学校」は対策の例なので、原因を聞く設問ではひっかけになります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
  }),
  brp2_washi: Object.freeze({
    lead: '説明文で、和紙の「歴史と性質 → 使われ方 → 今の課題と若い作り手 → 作り方の苦労 → わたしたちにできること」と進みます。最後の14文目が、読み手への呼びかけをこめたまとめです。',
    points: Object.freeze([
      Object.freeze([3, 'Because the fibers are long（せんいが長いので）が理由、washi is thin but very strong が結果です。薄いのに強い、という和紙の性質の理由がこの文にあります。']),
      Object.freeze([5, 'which repair old books and paintings with it は museums around the world の説明で、it は washi を指します。関係詞が出たら、どの名詞を説明しているかを確かめましょう。']),
      Object.freeze([6, 'This is because ... は「これは〜だからだ」で、This は前の5文目（世界中の美術館が和紙で修理している）を指します。和紙が長持ちすることが、その理由です。']),
    ]),
    exam: 'This が指す内容を聞く問題は、すぐ前の文の中身をまるごと答えます。「和紙の歴史」など前の段落の内容を選ぶのは、戻る範囲をまちがえたひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
  }),
  brp2_bees: Object.freeze({
    lead: '説明文です。「ミツバチ＝はちみつ」という思いこみを、2文目の But で打ち消し、ハチの本当の働き（花粉を運ぶ）を説明します。最後の16文目が全体のまとめです。',
    points: Object.freeze([
      Object.freeze([2, 'But（▷◁）の後ろ「はちみつを作るよりずっと多くのことをする」が、文章の話題です。この文を読んだら、次の段落でその「多くのこと」が説明されると予想できます。']),
      Object.freeze([7, 'found that ... の後ろが発見の中身で、where flowers are は tell の伝える内容です。「花がどこにあるかを、ほかのハチにおどりで伝える」と読みます。']),
      Object.freeze([10, 'do not know all the reasons は「理由をすべて知っているわけではない」という部分の否定です。but の後ろで、分かっている原因の一部（農薬と病気）が示されます。']),
    ]),
    exam: '部分の否定（not ... all）は、「何も分からない」と取ると逆の意味になります。後ろの but の文に「分かっていること」が書かれている、と確かめて答えます。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [9, 'transition'], [16, 'concluding']]),
  }),
  brp2_curry: Object.freeze({
    lead: '物が伝わった道すじを説明する文章です。「カレーはもともと日本の料理ではない（2文目）→ インドからイギリスを通って日本へ → 海軍から家庭へ → 今の広がり」と、場所と時代の順に追います。',
    points: Object.freeze([
      Object.freeze([2, 'However（▷◁）は、1文目「日本でとても人気」と反対の向きの内容を示します。「もともと日本の料理ではない」が、この文章で説明していく話題です。']),
      Object.freeze([4, 'living in India が British people を後ろから説明し、「インドに住んでいたイギリスの人々」です。had brought は、日本に伝わるより前にイギリスに持ち帰っていた、という時の順を表します。']),
      Object.freeze([14, 'It is interesting that ... で、書き手の感想としてまとめます。「インドの料理が、イギリスを通って日本の文化の一部になった」が、文章全体の要点です。']),
    ]),
    exam: 'カレーが日本に来た経路は、3文目の「インドから、イギリスによって日本に」です。「インドから直接日本に来た」を選ぶのがひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [9, 'transition'], [14, 'concluding']]),
  }),
  brp2_tourism: Object.freeze({
    lead: '意見文（論説文）で、「観光客が増えた → よい面 → On the other hand 悪い面 → わたしの意見 → 提案」という型です。6文目の In my opinion が、書き手の主張の目印です。',
    points: Object.freeze([
      Object.freeze([3, 'On the other hand（一方で）が、よい面から悪い面へ向きを変えます。コロン（:）の後ろ「混みすぎている」が、a serious problem の中身です。']),
      Object.freeze([6, 'tourists can help towns, but only if their visits are managed well で、but の後ろの「うまく管理されたときだけ」が条件つきの主張です。only if を落とすと意味が変わります。']),
      Object.freeze([14, 'With careful planning（注意深い計画があれば）が、6文目の「うまく管理されたとき」の言いかえです。最初の意見と最後の文が同じことを言う、意見文の基本の型です。']),
    ]),
    exam: '筆者の考えは6文目と14文目です。「観光客を減らすべきだ」は、筆者が観光は町の助けになると認めているので言いすぎのひっかけです。',
    roles: Object.freeze([[2, 'supporting'], [3, 'transition'], [6, 'thesis'], [14, 'concluding']]),
  }),
  brp2_online_classes: Object.freeze({
    lead: '意見文（論説文）で、オンライン授業の「よい点 → それでも学校は必要 → 課題 → まとめ（両方を賢く使う）」と進みます。However が2回出てくるので、それぞれ何から何へ向きを変えるかを確かめます。',
    points: Object.freeze([
      Object.freeze([4, 'Students can watch ... と they can study ... が and で並び、どちらも「主語＋can＋動詞」の同じ形です。よい点が2つあると数えながら読みます。']),
      Object.freeze([8, 'that we make in the classroom が The friends を説明しているので、文の骨組みは The friends … teach です。how to work with other people が、友達が教えてくれる中身です。']),
      Object.freeze([13, 'The best way may be to use both kinds of classes wisely. が結論のトピックセンテンスです。14文目の For example で、両方を使う具体的な方法が示されます。']),
    ]),
    exam: '主語と動詞の組を聞く問題では、we make を選ぶのがひっかけです。that 以下を外すと、文全体の動詞が teach だと分かります。',
    roles: Object.freeze([[3, 'supporting'], [7, 'transition'], [10, 'transition'], [13, 'thesis']]),
  }),
  brp2_community_cafe: Object.freeze({
    lead: '物語文で、「地域のカフェ（設定）→ 知らない人と話すのが苦手（問題）→ お年寄りにスマホを教える（転機）→ 毎週通う・将来の夢（解決）」と、主人公の気持ちの変化を追います。',
    points: Object.freeze([
      Object.freeze([4, 'so（▷）の前「恥ずかしがりで知らない人と話すのが好きでない」が原因、後ろ「はじめは断った」が結果です。この苦手な気持ちが、物語の問題です。']),
      Object.freeze([7, 'When で始まる部分、the man smiled and said、he could now see ... と、主語と動詞の組が3つあります。お年寄りが喜んだこの場面が、物語の転機です。']),
      Object.freeze([9, 'but（▷◁）の前「今でも緊張する」、後ろ「人を助けると自分もうれしいと分かった」。but の後ろが、主人公が学んだことです。']),
    ]),
    exam: '「苦手だったのに毎週通った理由」は、間の6・7文目（お年寄りが喜んでくれた）と、9文目の but の後ろに戻って答えます。苦手な気持ちが消えたのではない点に注意しましょう。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [7, 'climax'], [9, 'resolution']]),
  }),
  br2_renewable_energy: Object.freeze({
    lead: '説明文で、「化石燃料の問題 → 再生可能エネルギーへ → 利点 → 弱点 → 解決の工夫 → 自然との両立」と、利点と弱点を両方を示して結論へ進みます。トピックセンテンスは2・3・6・12文目です。',
    points: Object.freeze([
      Object.freeze([5, 'much cheaper than they were ten years ago は比べる形で、「今の太陽光パネル」と「10年前のパネル」を値段で比べています。so の後ろが、その結果（多くの家や会社が買える）です。']),
      Object.freeze([7, 'Because で始まる理由「天気に左右される」が、いつも安定した電気を送れない原因です。第3段落のトピックセンテンス（6文目の weak points）の中身にあたります。']),
      Object.freeze([12, 'Therefore（▷）で、11文目の欠点（森を切ると生態系をこわす）から、「きれいなエネルギーと自然を守ることの釣り合いをとる計画がいる」と結論を出します。']),
    ]),
    exam: '第3段落の役割は、6文目のトピックセンテンスから「再生可能エネルギーの弱点を説明する」です。利点の話（第2段落）とまぜないように、段落の1文目で区切ります。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [6, 'transition'], [12, 'concluding']]),
  }),
  br2_antibiotics: Object.freeze({
    lead: '説明文で、「昔は小さな傷で死ぬこともあった → 抗生物質の発見 → 効かない病気もある → 使いすぎの問題 → 正しい使い方」と進みます。11文目の For this reason が、読み手への結論です。',
    points: Object.freeze([
      Object.freeze([2, 'bacteria のすぐ後ろにコンマで tiny living things that cause many kinds of illness と説明があります。難しい語は、すぐ後ろの言いかえで意味をつかみます。']),
      Object.freeze([6, 'not all illnesses can be treated は「すべての病気が治せるわけではない」という部分の否定です。7文目の For example（かぜはウイルスが原因）が、その具体例です。']),
      Object.freeze([11, 'For this reason は、9・10文目（使いすぎると細菌が効かなくなる・将来、治しにくくなる）を受けた結論です。only when a doctor tells them to（医師に言われたときだけ）が大事な条件です。']),
    ]),
    exam: '受け身の文（3文目）を「だれが何をしたか」に言いかえる問題は、by の後ろのフレミングを主語にします。部分の否定（6文目）は、「どの病気も治せない」と取るのがひっかけです。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [6, 'transition'], [11, 'concluding']]),
  }),
  br2_false_news: Object.freeze({
    lead: '意見文（論説文）で、「SNSの便利さと暗い面 → 研究の結果 → 2つの意見 → わたしの意見（教育）→ 理由」と進みます。7文目の In my view が、筆者の主張の目印です。',
    points: Object.freeze([
      Object.freeze([2, 'but（▷◁）の後ろ「暗い面もある」が話題で、コロン（:）の後ろがその中身（まちがった情報が速く広がる）です。コロンは「つまり」と読みかえます。']),
      Object.freeze([5, 'Some people argue ... と6文目の Others say ... は、2つの意見を並べた形です。どちらも筆者の意見ではなく、筆者は7文目で自分の考えを述べます。']),
      Object.freeze([7, 'In my view, the most effective solution is education. が主張です。8文目で「学校は情報の出どころと証拠を確かめる方法を教えるべきだ」と、教育の中身を具体的に示します。']),
    ]),
    exam: '筆者の意見を聞く問題で「SNSの会社がまちがった情報をすべて消すべきだ」を選ぶのがひっかけです。それは5文目の、ほかの人の意見です。',
    roles: Object.freeze([[2, 'thesis'], [3, 'supporting'], [7, 'transition'], [15, 'concluding']]),
  }),
  br2_homework: Object.freeze({
    lead: '意見文（論説文）で、「宿題は当たり前だった → However 多すぎる宿題への疑問 → Although 問題はあるが、やめるべきではない → 大事なのは種類と量」と進みます。6文目が主張の中心です。',
    points: Object.freeze([
      Object.freeze([4, 'Too much homework can make students tired and stressed は make＋O＋C の形で、students が O、tired and stressed が C です。「生徒を疲れさせる」と読みます。']),
      Object.freeze([6, 'Although（〜だけれども）の後ろは認める部分、I do not think schools should stop giving it が筆者の主張です。Although の節ではなく、主節に筆者の言いたいことがあります。']),
      Object.freeze([15, 'After all（結局のところ）で始まる最後の文が、文章全体のまとめです。「宿題のいちばんの目的は、学ぶことを好きにさせることだ」。']),
    ]),
    exam: '筆者が重く見ている内容を聞く問題は、6文目の主節「学校は宿題を出すのをやめるべきではない」です。Although の節（宿題には問題がある）を選ぶのがひっかけです。',
    roles: Object.freeze([[3, 'transition'], [4, 'supporting'], [6, 'thesis'], [15, 'concluding']]),
  }),
  br2_aging_society: Object.freeze({
    lead: '説明文で、「日本は高齢化が進んでいる → 問題 → 解決の取り組み → まとめ（問題だけでなくチャンスでもある）」と進みます。トピックセンテンス（1・4・7・14文目）で4つの段落の役割がつかめます。',
    points: Object.freeze([
      Object.freeze([2, '主語は Nearly 30 percent of the people living in Japan で、中心になる語は percent です。living in Japan は people の説明なので、主語のかたまりの外側から順に読みます。']),
      Object.freeze([4, 'This situation は、前の段落の内容（高齢者の割合が高く、生まれる子どもも少ない）をまとめて指します。This＋名詞の形は、前の段落全体を受けることがあります。']),
      Object.freeze([14, 'not only a problem; it can also be a chance（問題だけではなく、チャンスにもなる）が主張です。セミコロンの後ろが、筆者の言いたいことです。']),
    ]),
    exam: '「日本が高齢化にどう対応しているか」は、7文目のトピックセンテンスで始まる第3段落をじっくり読みます。第2段落（問題）と、対応（第3段落）を取りちがえないようにしましょう。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [7, 'transition'], [14, 'concluding']]),
  }),
  br2_four_day_week: Object.freeze({
    lead: '説明文で、「週5日が普通 → 週4日勤務の試み → 実験の結果 → However 合わない仕事もある → 大事なのは会社と働き手に合う働き方」と進みます。However（8文目）で、よい結果から限界へ向きが変わります。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろ a four-day work week が、new idea の中身です。However で「何年も週5日だった」という前の文と向きが変わり、この新しい考えが文章の話題になります。']),
      Object.freeze([8, 'However（▷◁）の後ろ「すべての仕事に合うとは限らない」が、この段落の話題です。9文目の For example（病院や店）が、合わない仕事の具体例です。']),
      Object.freeze([12, 'What matters most（いちばん大事なこと）は文全体の主語になるまとまりです。「会社と働き手の両方に合う働き方を見つけること」が、筆者の結論です。']),
    ]),
    exam: '主張を聞く問題で「すべての会社が週4日勤務にするべきだ」を選ぶのがひっかけです。8・9文目で、合わない仕事があると述べています。',
    roles: Object.freeze([[2, 'thesis'], [5, 'supporting'], [8, 'transition'], [12, 'concluding']]),
  }),
  br2_silk_mill: Object.freeze({
    lead: '歴史を説明する文章です。「近代化をめざす → 生糸を外国に売る → 富岡製糸場 → 技術が全国に広がる → 世界遺産に」と、時間と原因・結果の順に追います。',
    points: Object.freeze([
      Object.freeze([2, 'To earn money from abroad は目的（外国からお金を得るために）です。which was in great demand in Europe が silk の説明で、生糸をたくさん作った理由がそろいます。']),
      Object.freeze([6, 'After they had learned the new techniques（新しい技術を学んだあと）が先の出来事、returned and taught が後の出来事です。had learned で、時の順が分かります。']),
      Object.freeze([7, 'In this way（このようにして）は、前の5・6文目（若い女性が学び、故郷で教えた）を受けます。新しい方法が全国に広がり、生糸が大事な輸出品になった、が結果です。']),
    ]),
    exam: '主語と動詞の組を聞く問題（6文目）は、After で始まる部分を外して many of them … returned を答えます。they had learned を選ぶのがひっかけです。',
    roles: Object.freeze([[2, 'thesis'], [6, 'supporting'], [7, 'transition'], [10, 'concluding']]),
  }),
  br2_dolphins: Object.freeze({
    lead: '説明文で、イルカの賢さを First（自分を見分ける）・also（複雑な伝え合い）・even（道具を使う）の3つの例で示し、そこから言えることと、今の危機へと進みます。',
    points: Object.freeze([
      Object.freeze([2, 'studying them が Scientists を後ろから説明し、「イルカを研究している科学者」です。several surprising abilities（いくつかの驚くべき力）が、このあとの段落で1つずつ説明されると予想できます。']),
      Object.freeze([5, 'which suggests that ... は、前の文全体（鏡の前で体をひねって印を見た）を受けて、そこから言えることを述べます。it was seeing itself は進行形で「自分を見ていた」です。']),
      Object.freeze([11, 'Studying dolphins shows us that ... は、3つの例をまとめたトピックセンテンスです。「動物はいろいろな形で賢くありうる」が、例から導かれた要点です。']),
    ]),
    exam: '具体例を聞く問題は、第2〜4段落の3つの力が、2文目の several surprising abilities の例だと答えます。例と、例がまとめている言葉を組にして読むのが大切です。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [13, 'transition'], [14, 'concluding']]),
  }),
  br2_food_waste: Object.freeze({
    lead: '説明文で、「食品ロスが多い → 3つの場所（畑・店・家）→ 環境への害 → 取り組み → まとめ」と進みます。2文目で「3つの場所」と予告されるので、第2段落を3つに区切って読みます。',
    points: Object.freeze([
      Object.freeze([2, 'コロン（:）の後ろ farms, stores, and homes が three main places の中身です。予告の数（three）と並びの数が合っていることを確かめると、次の段落の読み方が決まります。']),
      Object.freeze([5, '主語 people と組になる動詞が buy・forget・throw の3つです。家庭で食べ物を捨ててしまう流れ（買いすぎる → 忘れる → 捨てる）を順に追います。']),
      Object.freeze([14, 'not only A but also B の形で、「個人の責任だけでなく、食品業界全体の課題でもある」と述べ、最後に「小さな変化でも役立つ」と結びます。']),
    ]),
    exam: '動詞の数を聞く問題は、主語と組になる動詞だけを数えます。並び（Growing・carrying・storing）を聞く問題は、and の前後で同じ -ing の形を探します。',
    roles: Object.freeze([[1, 'thesis'], [5, 'supporting'], [8, 'transition'], [14, 'concluding']]),
  }),
  br2_community_bus: Object.freeze({
    lead: '市役所からのお知らせのメールです。用件は「新しいバスが走り始める」ことで、開始日・時間・止まる場所・料金・注意点を探して読みます。6・7文目の「止まらない駅と、その行き方」が読み落としやすい所です。',
    points: Object.freeze([
      Object.freeze([2, 'We are pleased to announce that ... の that の後ろが、知らせたい中身（4月1日から新しいバスが走る）です。お知らせのメールは、最初の文で用件を述べることが多いです。']),
      Object.freeze([6, 'Please note that ... は「〜に注意してください」という大事なお知らせです。セントラル駅には止まらない、という注意で、which is under construction がその理由です。']),
      Object.freeze([7, 'However（▷◁）で、6文目とは反対に「それでもセントラル駅に行ける」と続きます。レイク駅で電車に乗りかえる、が行き方です。']),
    ]),
    exam: '6文目と7文目が食いちがって見えたら、7文目の by changing to the train at Lake Station（乗りかえれば）まで読みます。料金（8文目）は、年齢の条件まで正確に読み取りましょう。',
    roles: Object.freeze([[2, 'purpose'], [6, 'request'], [7, 'transition'], [9, 'request']]),
  }),
  lit_en_moby_dick_water_gazers: Object.freeze({
    lead: '小説の書き出しです。パラグラフリーディングの型は当てはまりません。語り手イシュメールの「気がふさぐと海へ出る」という語りから、「人はなぜ水にひかれるのか」へ話が広がっていくのを追います。長い1文が多いので、セミコロンやダッシュで区切って、文の骨組みを先に取ります。',
    points: Object.freeze([
      Object.freeze([4, 'whenever ...; whenever ...; と条件が何度もくり返され、文の最後にようやく主節（海へ出る時だ）が来ます。長い文は、くり返しの部分をひとまとめにして、主節を探しに行くのがコツです。']),
      Object.freeze([17, 'But these are all landsmen は、前の段落で描いた「水辺に集まる人々」が、実は陸の人だと述べます。それでも海を見つめずにいられない、という対比が設問の根拠になります。']),
      Object.freeze([36, 'meditation and water are wedded for ever（思いにふけることと水は永久に結ばれている）が、この章の考えの中心です。29文目の「羅針盤の針の力」のたとえも、この考えを支えます。']),
    ]),
    exam: '小説の設問は、語り手の行動の理由や、たとえの意味をよく聞きます。たとえの設問（磁力にたとえた水の力）は、29文目の magnetic を本文から探して答えます。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [36, 'climax'], [100, 'resolution']]),
  }),
  lit_en_pride_prejudice_netherfield: Object.freeze({
    lead: '小説の書き出しで、ほとんどが夫婦の会話です。1文目は物語全体の皮肉な前提（お金持ちの独身男性は妻を求めているに決まっている）を示します。会話文は「だれが言ったか」を said や returned で確かめながら読みます。',
    points: Object.freeze([
      Object.freeze([1, 'It is a truth universally acknowledged, that ... は、「〜は世間で認められた真実だ」という書き出しです。本当は、まわりの家族がそう思いこんでいるだけ、という皮肉が設問1の根拠です。']),
      Object.freeze([5, 'for Mrs. Long has just been here の for は「というのは」で、理由を表します。ベネット夫人がうわさを知った理由（ロング夫人が来て話した）が、設問2の答えです。']),
      Object.freeze([16, 'What a fine thing for our girls! は感嘆文で、夫人の本音です。ビングリー氏の到着を、娘たちの結婚の好機ととらえていることが分かります。']),
    ]),
    exam: 'この場面の会話は、夫人の熱心さと、夫の皮肉なからかいの対比です。夫の言葉を本気の意見として選ぶと、人物の読み取りをまちがえます。',
    roles: Object.freeze([[1, 'setting'], [3, 'problem'], [16, 'climax'], [37, 'resolution']]),
  }),
  lit_en_tale_two_cities_times: Object.freeze({
    lead: '小説の有名な書き出しで、「最良の時代でもあり、最悪の時代でもあった」と反対の言葉を対にして並べます。この対の形を読み取ることが、第1段落の要点です。',
    points: Object.freeze([
      Object.freeze([1, 'it was the best of times, it was the worst of times と、反対の意味の語を同じ形で並べ続けます。同じ時代を、両極端の言葉で表す書き方だと気づけば、設問1が解けます。']),
      Object.freeze([4, 'that things in general were settled for ever は、両国の支配者が「すべては永久に落ち着いている」と信じていたことです。このあとの段落で、その思いこみが危ういことが示されます。']),
      Object.freeze([14, 'that Woodman and that Farmer は、12・13文目の「やがて処刑台になる木」「荷車」をたとえで人の形にしたものです。音もなく進んでいる変化（革命）の予告として読みます。']),
    ]),
    exam: '最初の段落の書き方を聞く設問は「同じ時代を反対の言葉で組にして表した」です。2文目の「時代を極端な言葉だけで語る」という点も、言いかえで出ます。',
    roles: Object.freeze([[1, 'setting'], [4, 'problem'], [14, 'climax'], [27, 'resolution']]),
  }),
  lit_en_alice_rabbit_hole: Object.freeze({
    lead: '童話の書き出しで、「退屈 → 白ウサギを見かける → 穴に落ちる → 小さな戸 → 小びんと菓子」と場面が次々に変わります。アリスの心の中の声（括弧の中の言葉）が多いので、地の文と区別して読みます。',
    points: Object.freeze([
      Object.freeze([1, 'having nothing to do と、姉の本に pictures or conversations がないことが、アリスが退屈していた理由です。コロンの後ろに、その理由がくわしく書かれます。']),
      Object.freeze([5, 'took a watch out ..., and looked at it, and then hurried on と、ウサギの動作が3つ並びます。この「時計を持ったウサギ」の不思議さが、アリスが追いかけた理由です。']),
      Object.freeze([76, 'if it makes me grow larger ...; and if it makes me grow smaller ...; so either way と、2つの場合を考えてから決めます。アリスの考え方の特徴がよく出た文です。']),
    ]),
    exam: '「アリスがウサギを追った理由」は5文目の後半（時計を持ったウサギを見たことがない）です。ウサギが話したことだけを理由に選ぶと、半分しか合いません。',
    roles: Object.freeze([[1, 'setting'], [5, 'problem'], [56, 'climax'], [76, 'resolution']]),
  }),
  lit_en_happy_prince_statue: Object.freeze({
    lead: '童話です。「王子の像とツバメの出会い → 宝石と金を1つずつ分け与える（くり返し）→ ツバメの死と心臓の割れ → 神の評価」と進みます。同じお願いのくり返しの中で、ツバメの気持ちが変わっていくのを追います。',
    points: Object.freeze([
      Object.freeze([47, 'happy indeed I was, if pleasure be happiness は「楽しみが幸せならば、本当に幸せだった」です。生きている間は町の苦しみを知らなかった、という王子の気づきが、物語の出発点です。']),
      Object.freeze([115, 'who really had a good heart（本当はやさしい心を持っていた）で、エジプトへ行きたがっていたツバメの本当の性質が示されます。くり返しのお願いに、ツバメが少しずつ応えていく転機です。']),
      Object.freeze([209, 'Bring me the two most precious things in the city で、神が選んだのは割れた鉛の心臓と死んだ鳥でした。町の人が見た目で価値を決めたこと（194文目）との対比が、物語の主題です。']),
    ]),
    exam: '最後の設問（町の人々の見方）は、市長たちが見た目だけで像をみすぼらしいと判断した場面（192・194文目）が根拠です。神の選んだ「いちばん大切な物」と、組にして答えます。',
    roles: Object.freeze([[1, 'setting'], [39, 'problem'], [188, 'climax'], [210, 'resolution']]),
  }),
  lit_en_gift_of_magi_opening: Object.freeze({
    lead: '短編小説で、「1ドル87セントしかない → 髪を売る → 時計の鎖を買う → ジムの帰宅と驚き → くしの包み → 作者の結び」と進みます。物語のあとに、作者が直接読み手に語る段落（144文目から）があるのが特徴です。',
    points: Object.freeze([
      Object.freeze([1, 'One dollar and eighty-seven cents. は主語も動詞もない書き出しで、6文目でもくり返されます。お金の少なさを強く印象づける書き方で、デラの苦しい状況を示します。']),
      Object.freeze([94, 'I had my hair cut off and sold because ... で、髪を売った理由（プレゼントなしではクリスマスを過ごせない）をデラ自身が語ります。have＋物＋過去分詞は「〜してもらう」です。']),
      Object.freeze([148, 'of all who give gifts these two were the wisest で、作者は「二人こそいちばん賢い」と結びます。贈り物は使えなくなったのに、なぜ賢いのか。たがいのためにいちばんの宝を手放したから、が主題です。']),
    ]),
    exam: '作者の結びを聞く設問で「二人は愚かだった」を選ぶのがひっかけです。147文目では愚かに見えると認めたうえで、148文目で「いちばん賢い」と言い切っています。',
    roles: Object.freeze([[1, 'setting'], [22, 'problem'], [126, 'climax'], [148, 'resolution']]),
  }),
  lit_en_ryecroft_spring: Object.freeze({
    lead: '随筆（エッセイ）です。物語ではなく、語り手が自分の考えを語る文章なので、論説文に近い読み方ができます。「書かずにいられる幸せ → お金を稼ぐための苦しい日々 → 作家への考え → 静かな家 → 住む場所の大切さ」と進みます。',
    points: Object.freeze([
      Object.freeze([5, 'should be a means to an end（目的のための手段であるべき）と、had to regard it as the end itself（それ自体を目的と見なさなければならなかった）の対比です。お金を稼ぐことの位置づけが、語り手の苦しさの中心です。']),
      Object.freeze([24, 'Who asked him to publish? のような問いの形は、答えを求めていない問い（反語）で、「だれも頼んでいない」という意味です。作家が世間に怒る正当な理由はない、と語り手は考えています。']),
      Object.freeze([80, 'To me the place and manner of my abode is of supreme import は、「住む場所と暮らし方こそ何より大切だ」という語り手の結論です。賢者の教え（74・75文目）を認めつつ、自分はそうはなれないと正直に述べています。']),
    ]),
    exam: '「この本の部屋が美しい理由」は62文目の chiefly because it is home です。部屋の飾りや広さを選ぶのは、60・61文目（飾りには無関心、まず心地よさ）に反するひっかけです。',
    roles: Object.freeze([[5, 'thesis'], [27, 'supporting'], [39, 'transition'], [80, 'concluding']]),
  }),
})

export const readingInstructorNoteFor = (id) => READING_INSTRUCTOR_NOTES[id] ?? null
