// 時事長文の内容理解問題。
// 各設問は本文の一か所へ戻れる根拠を持ち、explain で日本語の根拠を示す。

export const CURRENT_AFFAIRS_READING_QUESTIONS = Object.freeze({
  p_5_hot_summer_school: [
    {
      q: 'Why did the school put new curtains in every classroom?',
      choices: [
        'To stop strong sunlight in the afternoon.',
        'To make the classrooms darker at night.',
        'To keep rain out of the classrooms.',
        'To show pictures of the new school garden.',
      ],
      answer: 'To stop strong sunlight in the afternoon.',
      explain: 'Why（なぜ）の設問ですが、この本文には because がありません。そこで、設問の語 new curtains を本文で探し、その次の文を読みます。第2文で学校が新しいカーテンを付け、続く第3文に The curtains stop strong sunlight in the afternoon（そのカーテンは午後の強い日ざしを止める）とあります。これがカーテンを付けた目的です。答えは To stop …（〜を止めるため）の形になっています。',
      paraphrase: [[[2,"new curtains"],[3,"The curtains"]],[[3,"stop strong sunlight in the afternoon"],["選","To stop strong sunlight in the afternoon"]]],
    },
    {
      q: 'What does the teacher check every morning?',
      choices: [
        'The temperature in the gym.',
        'The number of green plants outside.',
        'The water in every bottle.',
        'The books in the library.',
      ],
      answer: 'The temperature in the gym.',
      explain: '第6文の “a teacher checks the temperature in the gym” が根拠です。何を確認するかを問う設問です。',
      paraphrase: [[["設","the teacher check every morning"],[6,"Every morning, a teacher checks the temperature in the gym"],["選","The temperature in the gym"]]],
    },
    {
      q: 'What do the students do on hot days?',
      choices: [
        'They study in the library and drink a lot of water.',
        'They run outside before lunch.',
        'They clean the gym after school.',
        'They plant new trees near the station.',
      ],
      answer: 'They study in the library and drink a lot of water.',
      explain: '設問の on hot days を本文で探すと、第8文に On hot days, we study in the library ◯{and} drink a lot of water. とあります。◯ は付け足しのマークで、and の前後の二つ（study in the library・drink a lot of water）が両方とも答えです。本文の we（私たち）は、選択肢では They（彼ら）になっています。',
      paraphrase: [[["設","on hot days"],[8,"On hot days, we study in the library and drink a lot of water"],["選","They study in the library and drink a lot of water"]]],
    },
  ],

  p_4_school_solar_roof: [
    {
      q: 'What does the screen near the office show?',
      choices: [
        'The power that the school makes each day.',
        'The names of students who clean the roof every week.',
        'The time of the next science class.',
        'The price of electricity in the town.',
      ],
      answer: 'The power that the school makes each day.',
      explain: '第3文に、事務室近くの画面が学校が毎日作る電力を伝えるとあります。',
      paraphrase: [[["設","the screen near the office"],[3,"A screen near the office"]],[[3,"reports the power that the school makes each day"],["選","The power that the school makes each day"]]],
    },
    {
      q: 'Why did the number fall in June?',
      choices: [
        'Because clouds and rain continued for two weeks.',
        'Because the panels were broken.',
        'Because students forgot to check.',
        'Because the school used less power.',
      ],
      answer: 'Because clouds and rain continued for two weeks.',
      explain: '第6文に In June, clouds ◯{and} rain lowered the number for two weeks（6月は雲と雨が2週間、数字を下げた）とあります。続く第7文の ▷◁{but} は逆向きのマークで、▷◁ の前は生徒の思いこみ（パネルがこわれた）、後ろが本当の理由（the weather was the real reason）です。▷◁ の後ろで、第6文の clouds and rain が the weather と言い換えられています。',
      paraphrase: [[[6,"clouds and rain"],[7,"the weather"]],[[6,"clouds and rain lowered the number for two weeks"],["選","clouds and rain continued for two weeks"]]],
    },
    {
      q: 'Why did families come to the gym after the typhoon?',
      choices: [
        'Because the lights there were still on.',
        'Because the school gave them free food.',
        'Because their houses were too hot.',
        'Because the science teacher asked them.',
      ],
      answer: 'Because the lights there were still on.',
      explain: 'Why（なぜ）の設問は、理由のマーク ◁ を探します。第11文 Families came to the gym ◁{because} the lights there were still on. の ◁ の後ろが理由です（そこの明かりがまだついていたので）。there（そこ）は the gym（体育館）を指します。第9文の、体育館の電池が電気をためられる、という説明とつながります。',
      paraphrase: [[["設","Why did families come to the gym"],[11,"Families came to the gym because"]],[[11,"the lights there were still on"],["選","the lights there were still on"]]],
    },
    {
      q: 'What is one limit of the solar panels?',
      choices: [
        'They cannot make enough power on dark winter days.',
        'They cannot be used during an emergency.',
        'They must be checked every morning.',
        'They make the classrooms too bright.',
      ],
      answer: 'They cannot make enough power on dark winter days.',
      explain: 'limit（限界・できないこと）を聞く設問です。第12文 The panels do not solve every problem（パネルがすべての問題を解決するわけではない）が、できないことの話の始まりです。続く第13文の 〓{They} は The panels を指し、cannot make enough power for the whole school on dark winter days（暗い冬の日には、学校全体に足りる電気を作れない）と中身を言っています。',
      paraphrase: [[[12,"The panels"],[13,"They"]],[[13,"cannot make enough power for the whole school on dark winter days"],["選","They cannot make enough power on dark winter days"]]],
    },
    {
      q: 'What change happened at home?',
      choices: [
        'Some families began checking their own use of electricity.',
        'Some families bought solar panels for their roofs.',
        'Some families stopped using the school website.',
        'Some families moved to another town.',
      ],
      answer: 'Some families began checking their own use of electricity.',
      explain: '最終文に、生徒が家でエネルギーの話をし、自分の使用量を確認する家庭もあるとあります。',
      paraphrase: [[["設","at home"],[15,"Now students talk about energy at home"]],[[15,"some families check their own use"],["選","Some families began checking their own use of electricity"]]],
    },
  ],

  p_3_ai_class_rules: [
    {
      q: 'What did one teacher notice about the reports?',
      choices: [
        'Several reports used the same unusual phrase.',
        'Several reports were much shorter than before.',
        'Several reports had no title at all.',
        'Several reports were written by hand.',
      ],
      answer: 'Several reports used the same unusual phrase.',
      explain: '第4文に、いくつかの報告が同じ珍しい表現を使っていることに先生が気づいたとあります。',
      paraphrase: [[["設","one teacher notice"],[4,"One teacher noticed that"]],[[4,"several reports used the same unusual phrase"],["選","Several reports used the same unusual phrase"]]],
    },
    {
      q: 'What did the school do instead of banning the tools?',
      choices: [
        'It asked each class to write its own rules instead.',
        'It checked every student’s computer.',
        'It bought the tools for every class.',
        'It asked students to finish homework faster.',
      ],
      answer: 'It asked each class to write its own rules instead.',
      explain: '第5文の ▷◁{but} で向きが変わります。▷◁ の前は「先生たちは心配した」、後ろは「道具をすっかり禁止したくはなかった」。続く第6文は Instead（その代わりに）で始まり、学校は各クラスに 〓{its} own rules（そのクラス自身のルール）を書くよう求めました。設問の instead of banning と同じ語が、第5・6文の ban・Instead です。',
      paraphrase: [[[5,"did not want to ban the tools completely"],["設","instead of banning the tools"]],[[6,"the school asked each class to write its own rules"],["選","It asked each class to write its own rules"]]],
    },
    {
      q: 'What did the short experiment show?',
      choices: [
        'The AI group finished faster but wrote general sentences.',
        'The AI group wrote longer and more exact summaries.',
        'Both groups finished at exactly the same time.',
        'The group without AI could not finish the task.',
      ],
      answer: 'The AI group finished faster but wrote general sentences.',
      explain: '実験の結果は第13文です。▷◁{but} は逆向きのマークで、▷◁ の前がよい点（The AI group finished faster：AI の組は速く終えた）、後ろが悪い点（〓{their} sentences were often too general：文がおおざっぱすぎた）。この設問では、▷◁ の前と後ろの両方を言っている選択肢を選びます。片方だけの選択肢は足りません。',
      paraphrase: [[[13,"The AI group finished faster"],["選","The AI group finished faster"]],[[13,"their sentences were often too general"],["選","wrote general sentences"]]],
    },
    {
      q: 'What must students do under the new rules?',
      choices: [
        'List the source of every piece of information.',
        'Write every report without any digital tool.',
        'Send their first draft to the town library.',
        'Ask a teacher before starting any of their homework.',
      ],
      answer: 'List the source of every piece of information.',
      explain: '第16文の ▷{therefore} は結果のマークで、実験の結果（第13・14文）を受けて、ルールに 〓{one} important step（一つの大切な手順）が入った、と言っています。その中身は次の第17文です。Each report must list the source of every piece of information（どの報告も、すべての情報の出どころを書かなければならない）。▷ の後ろの文と、その次の文を続けて読みます。',
      paraphrase: [[[16,"one important step"],[17,"list the source of every piece of information"],["選","List the source of every piece of information"]]],
    },
    {
      q: 'What does the teacher say the real skill is?',
      choices: [
        'Learning to judge information.',
        'Writing reports without any help.',
        'Using new tools more quickly.',
        'Remembering many long words.',
      ],
      answer: 'Learning to judge information.',
      explain: '最終文で、情報を判断できるようになることが本当の力だと先生が述べています。',
      paraphrase: [[[25,"learning to judge information is the real skill"],["選","Learning to judge information"]]],
    },
  ],

  p_pre2_crowded_town_tourism: [
    {
      q: 'Why did shops and restaurants welcome the visitors at first?',
      choices: [
        'Many young families had left the town.',
        'The council paid them to stay open longer.',
        'The shrine had been closed for many years.',
        'The buses had become cheaper for residents.',
      ],
      answer: 'Many young families had left the town.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第4文 Shops ◯{and} restaurants welcomed the change ◁{because} many young families had left the town. の ◁ の後ろが理由です（多くの若い家族が町を出ていったので）。設問の the visitors は、本文では the change（その変化＝客が増えたこと）と言われています。',
      paraphrase: [[[3,"The number of visitors on spring weekends doubled"],[4,"the change"],["設","the visitors"]],[[4,"many young families had left the town"],["選","Many young families had left the town"]]],
    },
    {
      q: 'What did the officials do before changing the bus service?',
      choices: [
        'They counted visitors and recorded the busiest hours.',
        'They asked the shrine to close on Saturdays.',
        'They stopped all tour buses for one season.',
        'They built a new road around the town.',
      ],
      answer: 'They counted visitors and recorded the busiest hours.',
      explain: '順番の語をたどります。第11文の 〓{first}（まず）で、役場は3か所で客を数え、いちばんこむ時間を記録しました。第13文の ▷{then}（それから）の後ろで、バス会社に朝のバスを2本足すよう頼んでいます。設問は「バスを変える前に」したことなので、▷ の前、〓{first} の文が答えです。',
      paraphrase: [[[11,"counted visitors at three points and recorded the busiest hours"],["選","They counted visitors and recorded the busiest hours"]],[[13,"asked the bus company to add two morning buses"],["設","changing the bus service"]]],
    },
    {
      q: 'Why did some shop owners disagree with the fee?',
      choices: [
        'They feared that fewer buses would mean fewer customers.',
        'They thought the money would be used for the shrine.',
        'They wanted the town to build a much larger parking area.',
        'They believed the streets were already quiet enough.',
      ],
      answer: 'They feared that fewer buses would mean fewer customers.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第18文 Some shop owners disagreed ◁{because} 〓{they} feared that fewer buses would mean fewer customers. の ◁ の後ろが理由です。〓{they} は Some shop owners を指します。反対の相手は、第15文の a small fee for large tour buses（大型の観光バスへの少しの料金）です。',
      paraphrase: [[[15,"a small fee for large tour buses"],["設","the fee"]],[[18,"they feared that fewer buses would mean fewer customers"],["選","They feared that fewer buses would mean fewer customers"]]],
    },
    {
      q: 'What is the writer’s point in the last paragraph?',
      choices: [
        'Tourism must serve the people who live in the town every day.',
        'Tourism should be stopped until the streets become much wider.',
        'Tourism brings only problems to small mountain towns.',
        'Tourism should be managed by the bus company alone.',
      ],
      answer: 'Tourism must serve the people who live in the town every day.',
      explain: '最後の段落は、▷◁ で結果の両面を並べています。第20文の ▷◁{but}（苦情は減ったが、昼はまだこんでいる）、第22文の ▷◁{However,}（お年寄りには役立ったが、若い住民は夜の催しを望む）。そのうえで最後の第24文が町長の言葉 tourism must serve the people who live there every day（観光は、毎日そこに住む人々の役に立たなければならない）。there は the town を指します。',
      paraphrase: [[[24,"there"],["選","in the town"]],[[24,"tourism must serve the people who live there every day"],["選","Tourism must serve the people who live in the town every day"]]],
    },
  ],

  p_pre2plus_rural_bus_future: [
    {
      q: 'What two problems does the first paragraph put together?',
      choices: [
        'Falling passenger numbers and drivers close to retirement.',
        'Rising fuel prices and damaged mountain roads.',
        'Longer routes and a shortage of hospitals.',
        'New railway lines and cheaper private cars.',
      ],
      answer: 'Falling passenger numbers and drivers close to retirement.',
      explain: '第1段落にはマークが三つあります。第2文の ▷◁{Yet}（しかし）の後ろが一つ目の問題（乗客がずっと減っている）。第3文の ▷◁{but} の後ろがその結果（今はバス1台もうめられない）。第4文の ◯{further}（さらに）が二つ目の問題（運転手の多くが定年に近い）を足します。◯ は「もう一つある」のマークなので、▷◁ の後ろと ◯ の後ろの二つを合わせて答えます。',
      paraphrase: [[[2,"the number of passengers has decreased steadily"],["選","Falling passenger numbers"]],[[4,"many drivers are close to retirement age"],["選","drivers close to retirement"]]],
    },
    {
      q: 'Why did the officials study one ordinary week of travel?',
      choices: [
        'To learn how residents actually traveled.',
        'To decide which company should be paid.',
        'To count the visitors from other prefectures.',
        'To prove that the old timetable was correct.',
      ],
      answer: 'To learn how residents actually traveled.',
      explain: '第8文の ▷◁{but} の後ろ（もとの時刻表にもどすだけでは高すぎる）が事情で、第9文の ▷{therefore} の後ろが役場のしたこと（住民がふつうの1週間に実際どう移動したかを調べた）です。調べた目的は、その文の how residents actually traveled に書かれています。結果は第10文で、〓{They} は Officials を指します。',
      paraphrase: [[[9,"studied how residents actually traveled during one ordinary week"],["選","To learn how residents actually traveled"]]],
    },
    {
      q: 'What happened to the cost after the small bus began?',
      choices: [
        'It dropped by about a third for each trip.',
        'It rose because many more drivers were needed.',
        'It stayed the same as the old timetable.',
        'It became higher than the taxi plan.',
      ],
      answer: 'It dropped by about a third for each trip.',
      explain: '費用の変化は第15文です。◁{Because} で始まり、コンマまでが理由（車が小さいので）、コンマの後ろが結果 the cost for each trip dropped by about a third（1回あたりの費用が約3分の1下がった）。◁ が文の頭にあるときは、コンマの後ろが結果です。設問は「何が起きたか」＝結果を聞いているので、コンマの後ろで答えます。',
      paraphrase: [[[15,"the cost for each trip dropped by about a third"],["選","It dropped by about a third for each trip"]]],
    },
    {
      q: 'Which difficulty did the planners not expect?',
      choices: [
        'Some residents could not use the app or disliked booking.',
        'The small bus was too large for narrow roads.',
        'The taxi companies refused to carry passengers.',
        'The prefecture suddenly stopped paying for the driver training.',
      ],
      answer: 'Some residents could not use the app or disliked booking.',
      explain: '第17文の ▷◁{However,} で、うまくいった話から、予想していなかった困りごとへ向きが変わります。中身は ▷◁ の後ろの2文です。第18文（予約がきらいなお年寄り）、第19文の 〓{Others}（ほかの人たち）は、◁{because} の後ろの理由（山では電波が弱い）でアプリを使えませんでした。第20文の ▷{therefore} は、その結果の手当てです。',
      paraphrase: [[[18,"Some older residents disliked booking"],["選","disliked booking"]],[[19,"Others could not use the app"],["選","Some residents could not use the app"]],[[17,"new difficulties that planners had not expected"],["設","difficulty did the planners not expect"]]],
    },
    {
      q: 'What does the writer say about the two plans at the end?',
      choices: [
        'Neither can succeed if no one is willing to drive.',
        'The taxi plan is clearly cheaper for every town.',
        'The booking bus removes the need for any new drivers.',
        'Both plans have already solved the problem.',
      ],
      answer: 'Neither can succeed if no one is willing to drive.',
      explain: '二つの案は、第13文の小さな予約のバスと、第21文のとなり町のタクシーです。第22文の 〓{That} plan はタクシーの案を指し、▷◁{but} の前（早く始められた）と後ろ（客1人あたりの費用は高いまま）を並べます。そのうえで第23文 Neither approach can succeed if no one is willing to drive.（運転しようという人がいなければ、どちらもうまくいかない）が筆者のまとめです。',
      paraphrase: [[[23,"Neither approach"],["設","the two plans"]],[[23,"Neither approach can succeed if no one is willing to drive"],["選","Neither can succeed if no one is willing to drive"]]],
    },
  ],

  p_2_space_debris: [
    {
      q: 'Why do operators move their satellites several times a year?',
      choices: [
        'To avoid possible collisions with other objects.',
        'To collect fragments left by old rockets.',
        'To send weather data to remote communities in need.',
        'To reach a higher and cheaper orbit.',
      ],
      answer: 'To avoid possible collisions with other objects.',
      explain: '第4文の ▷◁{However,} で、衛星の便利さから危険へ話の向きが変わります。▷◁ の後ろ（同じ軌道に、使い終わったロケットの部品やこわれた衛星、数えきれない破片がある）が事情で、第7文がその結果の行動です。Operators already move satellites several times a year to avoid possible collisions.（ぶつかるかもしれないのをさけるために）。to avoid …（〜するために）が目的を表します。',
      paraphrase: [[[7,"to avoid possible collisions"],["選","To avoid possible collisions with other objects"]],[[4,"used rocket parts, broken satellites, and countless small fragments"],["選","other objects"]]],
    },
    {
      q: 'What chain of events do the researchers describe?',
      choices: [
        'One collision creates fragments, which strike other objects and create more.',
        'One satellite fails, so operators launch two more to replace it.',
        'Fragments slowly burn away, so old orbits become safe again.',
        'Storms on the Earth push fragments into higher orbits.',
      ],
      answer: 'One collision creates fragments, which strike other objects and create more.',
      explain: 'くさりのように続く出来事は、二重下線の語と ▷ でたどれます。第10文 a single collision can create thousands of new fragments（1回の衝突が何千もの新しい破片を作る）。第11文の 〓{Those} fragments はその破片を指し、▷{then}（それから）ほかの物にぶつかって、さらに破片を作る。第12文の 〓{this} process が、この繰り返し全体を指します。',
      paraphrase: [[[10,"a single collision can create thousands of new fragments"],["選","One collision creates fragments"]],[[10,"thousands of new fragments"],[11,"Those fragments"]],[[11,"strike other objects and produce still more debris"],["選","strike other objects and create more"]]],
    },
    {
      q: 'Why does a careful company gain no direct advantage?',
      choices: [
        'Because other companies may ignore the same risk.',
        'Because careful design costs nothing at all.',
        'Because insurance covers every kind of damage.',
        'Because agencies pay for all of the removal missions.',
      ],
      answer: 'Because other companies may ignore the same risk.',
      explain: '第20文 The deeper difficulty is political rather than technical（より深いむずかしさは、技術ではなく政治にある）がまとめで、理由が続きます。第21文（地球に近い宇宙は、どの国のものでもない）。第22文の if の後ろ 〓{others} ignore the risk（ほかの会社が危険を無視すれば）が、得をしない理由です。〓{others} は「ほかの会社」。第23文の ▷{therefore} の後ろ（決まりには国どうしの合意が要る）が、その結果です。',
      paraphrase: [[[22,"gains no direct advantage if others ignore the risk"],["選","other companies may ignore the same risk"]],[[22,"A company that spends money on careful design"],["設","a careful company"]]],
    },
    {
      q: 'Which statement matches the writer’s view of current measures?',
      choices: [
        'They show that the problem is understood, not that it is solved.',
        'They prove that the crowded orbits are now safe.',
        'They remove the need for international agreement.',
        'They show that removal technology already works well at a large scale.',
      ],
      answer: 'They show that the problem is understood, not that it is solved.',
      explain: '第28文の ▷◁{Yet} で、進んだ点（第25〜27文）から足りない点へ向きが変わります。▷◁ の後ろは「守らせる力は弱いまま」で、◁{because} の後ろがその理由（すべての打ち上げを調べられる機関はない）。それを受けた第29文の 〓{These} measures（これらの取り組み）が筆者の見方です。show that the problem is understood, not that 〓{it} is solved（問題が分かっていることを示すが、解けたことを示すのではない）。',
      paraphrase: [[[26,"Several agencies now set a fixed period"],[27,"Insurance companies have also begun to ask about disposal plans"],[29,"These measures"],["設","current measures"]],[[29,"show that the problem is understood, not that it is solved"],["選","They show that the problem is understood, not that it is solved"]]],
    },
    {
      q: 'What does the last sentence suggest about orbits?',
      choices: [
        'They are a shared resource that fails when each user acts alone.',
        'They belong to the countries that launch the largest number of satellites.',
        'They should be closed until removal missions are cheaper.',
        'They can be divided fairly among insurance companies.',
      ],
      answer: 'They are a shared resource that fails when each user acts alone.',
      explain: '最後の第30文は ◯{and} で二つの文を足しています。前（地球のまわりの軌道は、みんなで分け合う資源である）と、後ろ（分け合う資源は、使う人がそれぞれ一人で動くとだめになる）。第22文（ほかの会社が危険を無視すれば、ていねいに作る会社は得をしない）と、第23文（国どうしの合意が要る）を、一文にまとめた結論です。',
      paraphrase: [[[30,"a shared resource"],["選","a shared resource"]],[[30,"shared resources fail when each user acts alone"],["選","fails when each user acts alone"]]],
    },
  ],

  p_pre1_ai_and_work: [
    {
      q: 'How do careful studies describe the change?',
      choices: [
        'At the level of tasks rather than whole occupations.',
        'As the sudden disappearance of most occupations.',
        'As a change limited to factory work.',
        'As proof that earlier forecasts were correct.',
      ],
      answer: 'At the level of tasks rather than whole occupations.',
      explain: '第10文に、職業全体ではなく作業の単位で変化を捉えるとあり、本文全体の枠組みになっています。',
      paraphrase: [[[10,"describe change at the level of tasks rather than whole occupations"],["選","At the level of tasks rather than whole occupations"]],[[11,"Most jobs consist of many tasks, and only some of them can be automated well"],[10,"tasks rather than whole occupations"]]],
    },
    {
      q: 'Why does the writer mention cash machines and bank clerks?',
      choices: [
        'To show that employment did not collapse when routine work was automated.',
        'To prove that automation always creates more jobs than it removes.',
        'To argue that banks should not use any new technology.',
        'To explain why bank clerks needed longer training.',
      ],
      answer: 'To show that employment did not collapse when routine work was automated.',
      explain: '例が何を支えているかを聞く設問です。第15文の 〓{This} pattern は、前の第13・14文（一つの作業が安くなると、残りの作業の値打ちが上がり、▷{then} 全体の需要がかえって増えることがある）を指します。その例が第16〜18文です。第17文の ▷{so} の後ろ（銀行は支店を増やし、行員は相談と販売へ移った）、第18文の 〓{that} occupation（＝銀行の窓口の仕事）の雇用は、20年のあいだくずれませんでした。',
      paraphrase: [[[16,"Cash machines reduced the routine work of bank clerks"],["選","when routine work was automated"]],[[18,"Employment in that occupation did not collapse for two decades"],["選","employment did not collapse"]],[[16,"bank clerks"],[18,"that occupation"]]],
    },
    {
      q: 'What warning does the writer add to that example?',
      choices: [
        'Aggregate stability can hide serious harm to particular regions and age groups.',
        'Every worker gains from automation within a few years.',
        'Retraining programs always reach the workers who need them.',
        'Older workers move easily to new cities for new jobs.',
      ],
      answer: 'Aggregate stability can hide serious harm to particular regions and age groups.',
      explain: '注意は、例の直後の第19文から始まります。〓{Such} examples（そうした例）は、should encourage caution rather than comfort（安心ではなく、用心をうながすべきだ）。rather than の前が筆者の側です。中身は続く第20文（調整はゆっくりで、個々の働き手はその間に収入を失った）と第21文 Aggregate stability can hide serious harm to particular regions ◯{and} age groups（全体の安定が、特定の地域と年齢の集団への深い害をかくすことがある）。',
      paraphrase: [[[19,"Such examples should encourage caution rather than comfort"],["設","What warning does the writer add to that example"]],[[21,"Aggregate stability can hide serious harm to particular regions and age groups"],["選","Aggregate stability can hide serious harm to particular regions and age groups"]]],
    },
    {
      q: 'Which question does the writer call the most misleading?',
      choices: [
        'Whether machines will take our jobs.',
        'Who decides how these systems are used.',
        'Who is protected during the transition.',
        'How any productivity gain is shared.',
      ],
      answer: 'Whether machines will take our jobs.',
      explain: '最後の段落は、打ち消しから言い直しへ進みます。第40文 The most misleading question asks whether machines will take our jobs（いちばん人をまどわす問いは、機械が私たちの仕事をうばうかどうか、という問い）。第41文がその理由（仕事は、分けられるのを待つ決まった量ではない）。第42文の It is more useful to ask …（こう問う方が役に立つ）が、筆者の出す別の問いです。設問は「まどわす問い」の方を聞いています。',
      paraphrase: [[[40,"The most misleading question asks whether machines will take our jobs"],["選","Whether machines will take our jobs"]]],
    },
  ],

  p_1_synthetic_media_trust: [
    {
      q: 'According to the writer, where did the old authority of a photograph come from?',
      choices: [
        'From a production process that was expensive, slow, and hard to conceal.',
        'From the image itself, which could not be changed at all.',
        'From laws that punished anyone who altered a picture.',
        'From the training that ordinary readers received at school.',
      ],
      answer: 'From a production process that was expensive, slow, and hard to conceal.',
      explain: '第2文の 〓{That} authority は、第1文の「写真や録音が持っていた特別な権威」を指します。「画像だけから来たのではない」と打ち消し、第3文の 〓{It}（＝その権威）が出どころを言います。depended on a production process that was expensive, slow, ◯{and} difficult to conceal（費用がかかり、おそく、かくしにくい作る過程によっていた）。第5文の ▷{therefore} の後ろが、その結果です。',
      paraphrase: [[[1,"a special kind of authority"],[2,"That authority"],[3,"It"]],[[3,"a production process that was expensive, slow, and difficult to conceal"],["選","From a production process that was expensive, slow, and hard to conceal"]]],
    },
    {
      q: 'What is the second danger described in the passage?',
      choices: [
        'Genuine evidence can be dismissed once audiences know anything can be faked.',
        'False recordings become easier to detect as tools improve.',
        'Officials lose the right to answer accusations in public.',
        'Corrections spread faster than the material they answer.',
      ],
      answer: 'Genuine evidence can be dismissed once audiences know anything can be faked.',
      explain: '危険は二つ、順に出ます。一つ目は第10文（The obvious concern：にせ物が信じられること）。二つ目は第14文 A subtler danger works in the opposite direction（もっと見えにくい危険は、逆の向きに働く）で始まり、中身は次の第15文です。Once audiences know that anything can be faked, genuine evidence can be dismissed at will（何でもにせ物にできると知ると、本物の証拠が好きなように退けられる）。第17文の 〓{this} がそれを指します。',
      paraphrase: [[[14,"A subtler danger"],["設","the second danger"]],[[15,"Once audiences know that anything can be faked, genuine evidence can be dismissed at will"],["選","Genuine evidence can be dismissed once audiences know anything can be faked"]]],
    },
    {
      q: 'Why does the writer call the detection contest asymmetric?',
      choices: [
        'One success is enough for an attacker, but a verifier needs consistent reliability.',
        'Detection software is far more expensive than generation software.',
        'Only large newsrooms are allowed to publish detection results.',
        'Compressed files can never be examined by any tool.',
      ],
      answer: 'One success is enough for an attacker, but a verifier needs consistent reliability.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第24文 The contest is asymmetric, ◁{since} 〓{one} success is enough for an attacker while a verifier needs consistent reliability. の ◁ の後ろが理由です（攻める側は1回の成功で足りるが、確かめる側はいつも当たらなければならない）。続く第25文の ▷{therefore} と ▷◁{but} が結論で、「見つける技術には投資を続ける値打ちがあるが、それだけで公共の信頼を背負うことはできない」。',
      paraphrase: [[[24,"one success is enough for an attacker while a verifier needs consistent reliability"],["選","One success is enough for an attacker, but a verifier needs consistent reliability"]]],
    },
    {
      q: 'Which statement best matches the writer’s conclusion?',
      choices: [
        'A claim should be judged by independent records and institutions that can be questioned.',
        'Provenance systems alone can restore trust in every image.',
        'Audiences should doubt every photograph they are shown.',
        'Platform labels are the strongest available protection.',
      ],
      answer: 'A claim should be judged by independent records and institutions that can be questioned.',
      explain: '結論は最後の4文です。第53文は rather than の前が筆者の側（その主張を何が支えているかを問う。画像が本物かどうかではなく）。第54文（一つのファイルだけでは、ほとんど決め手にならない）、第55文（別々の記録・一貫した証言・問いただせる機関が、合わさると大きな重みを持つ）。最後の第56文の ◯{and} の後ろが、いまの課題です（証拠を信頼できるものにしていた仕組みを作り直す）。',
      paraphrase: [[[55,"Independent records, consistent testimony, and institutions that can be questioned"],["選","independent records and institutions that can be questioned"]],[[53,"asks what supports a claim"],["選","A claim should be judged by"]],[[3,"depended on a production process"],[56,"Belief never rested on the image alone"]]],
    },
  ],
})
