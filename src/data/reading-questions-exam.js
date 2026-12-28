// 追加長文の内容理解問題。本文の明示情報だけでなく、因果・対比・筆者の限定も問う。

export const EXAM_READING_QUESTIONS = {
  p_5_school_open_day: [
    {
      q: 'What do families watch first?',
      choices: ['A science class.', 'A famous sports game.', 'A short movie.', 'A bus ride.'],
      answer: 'A science class.',
      explain: '設問の first（最初に）と同じ語を本文で探します。第3文の頭の 〓{First,} は順番を表す語で、二重下線が付いています。その文に families visit classrooms and watch a science class（家族は教室を見て、理科の授業を見る）とあります。watch（見る）のあとの a science class が答えです。',
      paraphrase: [[["設","watch first"],[3,"First, families visit classrooms and watch a science class"],["選","A science class"]]],
    },
    {
      q: 'What should families bring?',
      choices: ['Their own drinks.', 'A lunch table.', 'Their outdoor shoes.', 'A music book.'],
      answer: 'Their own drinks.',
      explain: '“Please bring your own drinks.” と案内されています。',
      paraphrase: [[["設","What should families bring"],[6,"Please bring your own drinks"],["選","Their own drinks"]]],
    },
    {
      q: 'Where can visitors ask a teacher a question?',
      choices: [
        'Near the front door.',
        'In the school garden.',
        'At the bus stop.',
        'Behind the music hall.',
      ],
      answer: 'Near the front door.',
      explain: '質問がある人は正面玄関の近くにいる先生に尋ねます。',
      paraphrase: [[["設","ask a teacher a question"],[9,"ask a teacher near the front door if you have any questions"],["選","Near the front door"]]],
    },
  ],

  p_4_bicycle_safety: [
    {
      q: 'Why should riders use bicycle lights after dark?',
      choices: [
        'Drivers may not notice them.',
        'The park closes early.',
        'Helmets become difficult to wear.',
        'The bicycles move too slowly.',
      ],
      answer: 'Drivers may not notice them.',
      explain: 'Why（なぜ）の設問は、理由のマーク ◁ を探します。第6文 〓{They} must use bicycle lights ◁{because} drivers may not notice 〓{them} after dark. の ◁ の後ろが理由です。二重下線の 〓{They} と 〓{them} は、どちらも前の文の Children（子どもたち）を指します。運転手が暗い所で子どもたちに気づかないかもしれないから、です。',
      paraphrase: [[[5,"Children"],[6,"They"],[6,"them"]],[[6,"drivers may not notice them after dark"],["選","Drivers may not notice them"]]],
    },
    {
      q: 'What will local shop workers do on Wednesday?',
      choices: [
        'Check bicycle parts for free.',
        'Sell new bicycles in the park.',
        'Teach a class at the police station.',
        'Lead families through busy streets.',
      ],
      answer: 'Check bicycle parts for free.',
      explain: '公園でブレーキ、座席、ライトを無料点検します。',
      paraphrase: [[[8,"check the brakes, seats, and lights for free"],["選","Check bicycle parts for free"]],[[8,"the brakes, seats, and lights"],["選","bicycle parts"]]],
    },
    {
      q: 'What can the workers NOT do?',
      choices: [
        'Replace expensive parts.',
        'Check the seats of bicycles.',
        'Make small repairs.',
        'Look at bicycle lights.',
      ],
      answer: 'Replace expensive parts.',
      explain: 'NOT（できないこと）を聞く設問です。第9文の ▷◁{but} は逆向きのマークで、▷◁ の前ができること（small problems を直す）、後ろができないこと（〓{they} cannot replace expensive parts）です。この設問は、cannot のある ▷◁ の後ろが答えです。〓{They} は前の文の Local shop workers を指します。',
      paraphrase: [[[8,"Local shop workers"],[9,"They"]],[[9,"cannot replace expensive parts"],["選","Replace expensive parts"]]],
    },
    {
      q: 'Why should parents join the Saturday ride?',
      choices: [
        'To practice the rules with their children.',
        'To pay the volunteers for their work.',
        'To carry bicycles all the way back from the park.',
        'To choose a new police officer.',
      ],
      answer: 'To practice the rules with their children.',
      explain: '保護者も子どもと一緒に交通ルールを練習するためです。',
      paraphrase: [[["設","Why should parents join the Saturday ride"],[12,"Parents should join the ride too, so"]],[[12,"they can practice the rules with their children"],["選","To practice the rules with their children"]]],
    },
    {
      q: 'What is the main purpose of bicycle safety week?',
      choices: [
        'To help families prevent accidents through learning and practice.',
        'To encourage children to ride on crowded roads alone.',
        'To advertise expensive parts from local bicycle shops.',
        'To replace the town’s buses with bicycles.',
      ],
      answer: 'To help families prevent accidents through learning and practice.',
      explain: '講習、点検、実地練習を通して事故を防ぐ催しです。',
      paraphrase: [[[2,"show people how to prevent common bicycle accidents"],["選","help families prevent accidents"]],[[2,"teach simple traffic rules"],[10,"a practice ride"],["選","through learning and practice"]]],
    },
  ],

  p_3_lunch_food_waste: [
    {
      q: 'Why did the science class begin with a survey?',
      choices: [
        'To learn why different students left food.',
        'To decide which cooking staff should leave.',
        'To find a school with a larger cafeteria.',
        'To ask every student to eat the same amount.',
      ],
      answer: 'To learn why different students left food.',
      explain: 'アンケートは第4文の 〓{First,}（まず）で始まります。なぜ始めたかは、その前後を読みます。前の第3文は「みんなにもっと食べるよう頼むのではなく、問題を調べることにした」。後ろの第5文は、下級生には量が多すぎ、上級生はもっとほしい、という結果です。食べ残す理由が生徒によってちがうことを知るためだった、と分かります。',
      paraphrase: [[[3,"decided to study the problem"],["選","To learn why"]],[[5,"Many younger students said the usual portions were too large, while some older students wanted more food"],["選","different students left food"]]],
    },
    {
      q: 'When was food waste greatest?',
      choices: [
        'When every student received the same large portion.',
        'When students could return for more food.',
        'When pictures were placed near the entrance.',
        'When the cooking staff used daily records.',
      ],
      answer: 'When every student received the same large portion.',
      explain: '全員に同じ大盛りを配った日に、食品ロスが最も多くなりました。',
      paraphrase: [[["設","When was food waste greatest"],[7,"waste was greatest on days when"]],[[7,"every student received the same large portion"],["選","When every student received the same large portion"]]],
    },
    {
      q: 'How did the two plate sizes help students?',
      choices: [
        'They could choose an amount and get more later.',
        'They could take their lunch home every day.',
        'They could avoid eating vegetables completely.',
        'They could receive a different menu from every class.',
      ],
      answer: 'They could choose an amount and get more later.',
      explain: '小盛りを選んでも、必要なら後でおかわりできる仕組みでした。',
      paraphrase: [[[8,"offering two plate sizes"],["選","They could choose an amount"]],[[9,"could return for more food later"],["選","get more later"]]],
    },
    {
      q: 'What happened after one month?',
      choices: [
        'Leftover food fell to almost half.',
        'The cafeteria stopped serving bread.',
        'Sports practice moved to the morning.',
        'The school closed its cooking room.',
      ],
      answer: 'Leftover food fell to almost half.',
      explain: '設問の after one month と同じ語が、第11文の頭にあります。After 〓{one} month, food waste was almost half of the earlier amount（1か月後、食べ残しは前の量のほぼ半分になった）。続く第12文の ▷◁{but} は逆向きのマークで、「食べ終える生徒が増えた。しかし、おなかをすかせたままの人はいなかった」と、よい結果に悪い面がなかったことを足しています。',
      paraphrase: [[[11,"food waste"],["選","Leftover food"]],[[11,"was almost half of the earlier amount"],["選","fell to almost half"]]],
    },
    {
      q: 'What lesson did the students learn?',
      choices: [
        'Clear information and useful choices can reduce waste.',
        'One strict portion rule works perfectly for everyone.',
        'Food waste is caused only by younger students.',
        'Measuring a problem makes action unnecessary.',
      ],
      answer: 'Clear information and useful choices can reduce waste.',
      explain: '学んだこと（lesson）は、The project taught 〓{them} that … の文から読みます。第14文は「食べ残しを減らすのに、全員に同じ一つの完全なルールは要らない」。続く第15文の 〓{It} は reducing food waste を指し、「人々にはっきりした情報と、役に立つ選択を与えることから始められる」と言い換えています。◯{and} で並ぶ二つ（clear information・a useful choice）が答えです。',
      paraphrase: [[[14,"reducing food waste"],[15,"It"],["選","reduce waste"]],[[15,"giving people clear information and a useful choice"],["選","Clear information and useful choices"]]],
    },
  ],

  p_pre2_later_school_start: [
    {
      q: 'Why do many teenagers find it difficult to sleep early?',
      choices: [
        'Their body clock often changes during the teenage years.',
        'Their schools always hold sports practice at night.',
        'Their teachers often ask them to wake up during the night.',
        'Their buses arrive after morning classes begin.',
      ],
      answer: 'Their body clock often changes during the teenage years.',
      explain: '理由は第2・3文にあります。第2文は「体内時計は10代の間に変わることが多い」。第3文の ▷◁{but} は逆向きのマークで、前（夜おそくに眠くなる）と後ろ（朝は早く起きなければならない）がぶつかります。第4文の ▷{For this reason,} が、その結果（始業をおそくした学校がある）です。設問は「早く眠りにくい理由」なので、▷◁ の前と第2文が答えです。',
      paraphrase: [[[2,"the body clock often changes during the teenage years"],["選","Their body clock often changes during the teenage years"]],[[3,"The brain begins to feel sleepy later at night"],["設","find it difficult to sleep early"]]],
    },
    {
      q: 'Which result was reported in one experiment?',
      choices: [
        'Attendance and mood improved, but test scores did not rise right away.',
        'Transportation costs disappeared immediately.',
        'Every family preferred the same starting time.',
        'Afternoon activities ended earlier than before.',
      ],
      answer: 'Attendance and mood improved, but test scores did not rise right away.',
      explain: '設問の in one experiment と同じ語が第7文の頭にあります。▷◁{although} は逆向きのマークで、▷◁ の前がよくなったこと（attendance ◯{and} mood improved：出席と気分がよくなった）、後ろがそうならなかったこと（test scores did not rise immediately：点数はすぐには上がらなかった）。この設問では、▷◁ の前と後ろの両方を言う選択肢を選びます。',
      paraphrase: [[[7,"attendance and mood improved"],["選","Attendance and mood improved"]],[[7,"test scores did not rise immediately"],["選","test scores did not rise right away"]]],
    },
    {
      q: 'Why does the passage describe students helping to design a schedule?',
      choices: [
        'To show that cooperation can solve practical local problems.',
        'To prove that sleep research is unnecessary.',
        'To show that students should control every single school policy.',
        'To argue that buses should not be used after school.',
      ],
      answer: 'To show that cooperation can solve practical local problems.',
      explain: '例が何を支えているかを聞く設問です。第8文の ▷◁{however,} の後ろで、始業をおそくすると実際の問題が起きる、と話が変わります（バス・部活・家の事情）。第12文の生徒が計画を手伝った学校は、その問題を解いた例です。続く第13文の 〓{This} cooperation（この協力）が、例のまとめの言葉です。',
      paraphrase: [[[12,"students helped design the change"],[13,"This cooperation"],["選","cooperation"]],[[8,"practical problems for families and communities"],["選","practical local problems"]],[[12,"a bus timetable that protected both sleep and afternoon activities"],["選","can solve"]]],
    },
    {
      q: 'What is the author’s main conclusion?',
      choices: [
        'Schools should use sleep evidence and review plans that fit local needs.',
        'Every school should begin at exactly the same later time.',
        'Schools should cancel clubs whenever their starting time changes.',
        'An old schedule is best because families already know it.',
      ],
      answer: 'Schools should use sleep evidence and review plans that fit local needs.',
      explain: '結論は最後の段落です。第17文で「すべての学校に同じ始業時刻を求めるのではない」と打ち消し、第18文の 〓{It}（＝いちばん強い理由）が「学校の方針は、10代の眠りについての証拠を大切にあつかうべきだ」と言い切ります。第19文の ▷{then} の後ろで地域の事情とのつり合い、第20文で見直しが続きます。「すべての学校が同じ時刻に」と言う選択肢は、第17文と合いません。',
      paraphrase: [[[18,"school policies should take evidence about teenage sleep seriously"],["選","Schools should use sleep evidence"]],[[19,"balance health benefits with local challenges"],["選","fit local needs"]],[[20,"schools review them regularly"],["選","review plans"]]],
    },
  ],

  p_pre2plus_city_bird_count: [
    {
      q: 'What can researchers learn from thousands of bird reports?',
      choices: [
        'Patterns that a small team might miss.',
        'The exact age of every bird in a city.',
        'A way to make all birds live in gardens.',
        'The name of every person who visits a park.',
      ],
      answer: 'Patterns that a small team might miss.',
      explain: '設問の thousands と同じ語が第5文にあります。When thousands of people send reports, researchers can discover patterns that a small team might miss.（何千人もの人が報告を送ると、小さなチームなら見落とすかもしれない型を見つけられる）。次の第6文は for example の例で、大きな括弧でくくられています。括弧の中は例なので、答えは括弧の前の第5文から取ります。',
      paraphrase: [[["設","thousands of bird reports"],[5,"When thousands of people send reports"]],[[5,"patterns that a small team might miss"],["選","Patterns that a small team might miss"]]],
    },
    {
      q: 'How can easy-to-reach locations create bias?',
      choices: [
        'They receive more reports than distant locations.',
        'They always contain more bird species.',
        'They prevent experts from training volunteers.',
        'They make every beginner identify birds correctly.',
      ],
      answer: 'They receive more reports than distant locations.',
      explain: '第8文の ▷◁{However,} で、報告が多くても確かとは限らない、と向きが変わります。第10文の ◯{also} の後ろ（人は行きやすい場所を、遠い所や危ない所より多くおとずれる）が設問の話題です。第11文の 〓{This} はそのことを指し、理由のマーク ◁{because} の後ろで「多くの報告を受ける生息地と、少ししか受けない所ができる」と、かたよりの理由を言っています。',
      paraphrase: [[[10,"visit places that are easy to reach more often than distant or unsafe locations"],[11,"This"]],[[11,"some habitats receive many reports and others receive few"],["選","They receive more reports than distant locations"]]],
    },
    {
      q: 'Why should volunteers report visits when no birds appear?',
      choices: [
        'Those reports help researchers understand absence and incomplete data.',
        'Those reports allow volunteers to avoid recording time.',
        'Those reports prove that a habitat is permanently empty.',
        'Those reports replace the need for all other observations.',
      ],
      answer: 'Those reports help researchers understand absence and incomplete data.',
      explain: '答えは一つの文にはなく、二つの文をつないで読みます。第14文で、よい計画は「同じ長さの時間だけ見る」「鳥が出なかった回も報告する」よう頼みます。なぜ役立つかは第17文で、▷{then} の後ろ「データがどこで欠けているかを見つもれる」。鳥がいなかった記録があると、「いない」のか「だれも見に行っていない」のかを分けられます。',
      paraphrase: [[[14,"report visits when no birds appeared"],["設","report visits when no birds appear"]],[[17,"estimate where the data may be incomplete"],["選","understand absence and incomplete data"]]],
    },
    {
      q: 'How do professionals and volunteers contribute different strengths?',
      choices: [
        'Volunteers provide many local observations, while scientists provide research methods.',
        'Volunteers write conclusions, while scientists only take photographs.',
        'Volunteers study unsafe places, while scientists study easy places.',
        'Volunteers replace professionals after receiving one training session.',
      ],
      answer: 'Volunteers provide many local observations, while scientists provide research methods.',
      explain: '第18文は not ◁{because} A, but ◁{because} B の形で、理由を言い直しています（ボランティアが専門家の代わりになるからではなく、二つの集団がちがう強みを出し合うから）。強みの中身は次の2文です。第19文 The public contributes …（時間・地元の知識・多くの観察）、第20文 Scientists contribute research methods …。〓{those} observations は第19文の観察を指します。',
      paraphrase: [[[19,"The public contributes time, local knowledge, and a large number of observations"],["選","Volunteers provide many local observations"]],[[20,"Scientists contribute research methods"],["選","scientists provide research methods"]],[[18,"the two groups contribute different strengths"],["設","contribute different strengths"]]],
    },
    {
      q: 'What broader lesson does the partnership teach?',
      choices: [
        'Useful science records uncertainty as honestly as discovery.',
        'Large datasets are automatically free from mistakes.',
        'Only unusual observations are really valuable to conservation.',
        'Scientific conclusions should never be changed.',
      ],
      answer: 'Useful science records uncertainty as honestly as discovery.',
      explain: '発見だけでなく、限界や不確実性も正直に記録することが結論です。',
      paraphrase: [[[22,"The partnership also shows that"],["設","the partnership teach"]],[[22,"useful science depends on recording uncertainty as honestly as discovery"],["選","Useful science records uncertainty as honestly as discovery"]]],
    },
  ],

  p_2_online_health_claims: [
    {
      q: 'Why is a university report easier to check than an unnamed video?',
      choices: [
        'The report describes its methods and source.',
        'The report always reaches a smaller number of people.',
        'The video never mentions scientific ideas.',
        'The university cannot make mistakes.',
      ],
      answer: 'The report describes its methods and source.',
      explain: '第5文は than で二つを比べています。a university report that describes 〓{its} methods（方法を説明している大学の報告）と、a video with no named source（出どころの名前がない動画）。〓{its} は a university report を指します。確かめやすい理由は、比べた言葉そのもの（方法を書いている・出どころが分かる）です。続く第6文の ▷◁{However,} の後ろは「専門家の名前があるだけで調べるのを終えてはいけない」という注意です。',
      paraphrase: [[[5,"describes its methods"],["選","The report describes its methods"]],[[5,"a video with no named source"],["設","an unnamed video"]]],
    },
    {
      q: 'Why does sample size matter?',
      choices: [
        'A small group may not represent people with different conditions.',
        'A large group makes comparison between the two treatments impossible.',
        'Only twelve volunteers can produce reliable evidence.',
        'Sample size determines who paid for a study.',
      ],
      answer: 'A small group may not represent people with different conditions.',
      explain: '第8文 Sample size is 〓{one} important clue（人数は大切な手がかりの一つ）がまとめの文で、理由は次の第9文です。▷◁{but} の前（12人の結果はおもしろいかもしれない）をいったん認め、後ろ（〓{it} may not apply to people of different ages ◯{or} health conditions：年齢や体の状態がちがう人には当てはまらないかもしれない）が理由。〓{it} は A result を指します。',
      paraphrase: [[[9,"twelve volunteers"],["選","A small group"]],[[9,"may not apply to people of different ages or health conditions"],["選","may not represent people with different conditions"]]],
    },
    {
      q: 'What alternative explanation is given for the tea survey?',
      choices: [
        'Relaxed people may choose to drink more tea.',
        'Tea drinkers may answer every survey incorrectly.',
        'Stress may prevent researchers from measuring income.',
        'Working hours may be caused only by tea.',
      ],
      answer: 'Relaxed people may choose to drink more tea.',
      explain: 'お茶の調べは第13文から始まる例です。第14文の ▷◁{but} の前が一つ目の読み方（お茶がストレスを減らす）、後ろが別の読み方（perhaps relaxed people simply choose to drink more tea：もともと落ち着いた人がお茶を多く飲むだけかもしれない）。alternative explanation（別の説明）を聞く設問なので、▷◁ の後ろで答えます。第15文の ◯{as well.} は、さらに別の原因の付け足しです。',
      paraphrase: [[[14,"relaxed people simply choose to drink more tea"],["選","Relaxed people may choose to drink more tea"]],[[12,"treat correlation as proof of cause"],[14,"Tea might reduce stress"]]],
    },
    {
      q: 'How should readers treat company-funded research?',
      choices: [
        'Check its methods, conflicts, and independent review.',
        'Accept it if the advertisement sounds confident.',
        'Reject it automatically without reading the study itself.',
        'Use it instead of advice from a professional.',
      ],
      answer: 'Check its methods, conflicts, and independent review.',
      explain: '第19文の ▷◁{but} の前（会社がお金を出しただけで、研究がうそになるわけではない）をいったん認め、後ろ（その会社が調べている品を売っているかを確かめる）が読み手のすべきことです。第20文の ◯{and} で、Independent review（別の人による審査）と a clear statement of possible conflicts（利害のはっきりした説明）が並びます。「信じない」「信じる」と言い切る選択肢は、▷◁ の前後と合いません。',
      paraphrase: [[[19,"check whether the company sells the product being tested"],[20,"a clear statement of possible conflicts"],["選","conflicts"]],[[20,"Independent review"],["選","independent review"]]],
    },
    {
      q: 'What does the author mean by matching confidence to evidence?',
      choices: [
        'Strong conclusions require strong and repeated support.',
        'Readers should doubt every health statement equally.',
        'A popular claim is more reliable than a careful scientific review.',
        'Uncertainty means that research has no value.',
      ],
      answer: 'Strong conclusions require strong and repeated support.',
      explain: '最後の第24文はセミコロン（;）で二つの文を結んでいます。前（すべてを疑う人ではない）を打ち消し、後ろ（〓{they} are people who match 〓{their} confidence to the quality of the evidence：証拠の質に、自分の自信を合わせる人）が筆者の伝えたいこと。〓{they} は Responsible readers を指します。手がかりは第17文（1回の実験は可能性を示すだけ。繰り返した研究が効果を確かめる）と第22文です。',
      paraphrase: [[[24,"match their confidence to the quality of the evidence"],["設","matching confidence to evidence"]],[[17,"repeated studies help show whether an effect appears under different conditions"],["選","repeated support"]],[[22,"how strong a conclusion can reasonably be"],["選","Strong conclusions"]]],
    },
  ],

  p_pre1_cashless_inclusion: [
    {
      q: 'How can refusing cash restrict public participation?',
      choices: [
        'Some people lack the accounts, devices, access, or documents required for digital payment.',
        'Digital payments prevent every business from selling goods online.',
        'Cash users are unable to understand the price of food.',
        'Public facilities accept only foreign bank accounts.',
      ],
      answer: 'Some people lack the accounts, devices, access, or documents required for digital payment.',
      explain: '第4文の ▷◁{but} で、便利さ（▷◁ の前）から、それが平等に分けられていないこと（後ろ）へ向きが変わります。中身は第5・6文で、〓{Others} は「ほかの人々」。第7文の 〓{these} users はこの人々を指し、セミコロンの後ろ 〓{it} can limit access to food, transport, ◯{and} public life（食べ物・交通・公共の生活への道をせばめる）が設問の答えです。〓{it} は refusing cash を指します。',
      paraphrase: [[[5,"do not have a bank account, a suitable phone, reliable internet access, or the identity documents"],["選","lack the accounts, devices, access, or documents"]],[[7,"limit access to food, transport, and public life"],["設","restrict public participation"]]],
    },
    {
      q: 'Why does the author compare cash with backup power?',
      choices: [
        'Both may seem inefficient until a system failure makes them valuable.',
        'Both require every household to open several digital accounts.',
        'Both eliminate privacy risks during ordinary transactions.',
        'Both are used only by small shops with narrow margins.',
      ],
      answer: 'Both may seem inefficient until a system failure makes them valuable.',
      explain: 'たとえ（比べること）の役目を聞く設問です。第25文は just as（ちょうど〜のように）で、現金と予備の電源を並べています（ふだんの日にはむだに見える）。続く第26文の ▷◁{However,} の後ろが伝えたいことで、〓{this} apparent duplication（この、二重に見えること）が、ネットワークの故障のときに大切な回復の力になる。▷◁ の前（むだに見える）と後ろ（故障のとき役立つ）の両方を言う選択肢を選びます。',
      paraphrase: [[[25,"appear inefficient"],[25,"appear wasteful on an ordinary day"],["選","Both may seem inefficient"]],[[26,"provides valuable resilience during a network failure"],["選","until a system failure makes them valuable"]]],
    },
    {
      q: 'What does the envelope example show?',
      choices: [
        'The most useful payment tool can depend on a person’s circumstances.',
        'Cash is technically superior for every consumer.',
        'Digital balances are always incorrect.',
        'Financial training has no value for households.',
      ],
      answer: 'The most useful payment tool can depend on a person’s circumstances.',
      explain: '封筒の例は第17文です（封筒に入れた決まった金額は見えたままだが、デジタルの残高はいくつものアプリに分かれる）。例が何を示すかは、次の第18文で 〓{This} が受けています。▷◁{but} の前（現金がいつもすぐれているわけではない）をいったん認め、後ろ（のぞましい道具は、技術の知識だけでなく、その人の事情による）が筆者の伝えたいことです。',
      paraphrase: [[[17,"A fixed amount in an envelope stays visible"],[18,"This"],["設","the envelope example"]],[[18,"a preferred tool can depend on a person’s circumstances"],["選","The most useful payment tool can depend on a person’s circumstances"]]],
    },
    {
      q: 'Which policy best matches the author’s conclusion?',
      choices: [
        'Expand digital access while preserving meaningful payment alternatives.',
        'Require every transaction to become cashless immediately.',
        'Stop all digital innovation to protect older payment tools.',
        'Let efficiency alone decide which citizens may participate.',
      ],
      answer: 'Expand digital access while preserving meaningful payment alternatives.',
      explain: '結論は最後の3文です。第27文で「デジタルの支払いへの移り変わりを止めることが目標ではない」と打ち消し、第28文の 〓{It}（＝目標）が「意味のある別の方法を残しながら、人々が自由に選ぶのをさまたげる壁を取りのぞく」こと。第29文は not 〓{one} that …, but 〓{one} that … の形で、後ろが筆者の考える本当に新しい仕組みです。「現金にもどす」「現金をなくす」は、どちらも合いません。',
      paraphrase: [[[28,"preserve meaningful alternatives"],["選","preserving meaningful payment alternatives"]],[[28,"removing barriers that prevent people from choosing freely"],["選","Expand digital access"]]],
    },
  ],

  p_1_metric_fixation: [
    {
      q: 'What problem arises when an indicator becomes a practical definition of success?',
      choices: [
        'People may optimize the proxy while neglecting the underlying mission.',
        'Institutions become unable to publish any of their performance information.',
        'Professional judgment becomes perfectly consistent and unbiased.',
        'Every qualitative value is converted into an accurate number.',
      ],
      answer: 'People may optimize the proxy while neglecting the underlying mission.',
      explain: '第5文が設問と同じ内容です（役に立つ指標が、組織にとっての成功の定義そのものになると、むずかしさが始まる）。何が起きるかは第8文で、rather than の前後がぶつかります。people have an incentive to optimize the proxy rather than pursue the underlying mission（人は、もとの使命を追うより、身代わりの数字をよくしようとする）。第7文は for example の例（括弧）なので、答えは括弧の外から取ります。',
      paraphrase: [[[6,"a simplified representation of a broader objective"],[8,"the proxy"]],[[8,"optimize the proxy rather than pursue the underlying mission"],["選","People may optimize the proxy while neglecting the underlying mission"]]],
    },
    {
      q: 'Why does the author reject simply replacing metrics with professional judgment?',
      choices: [
        'Judgment can also be biased, inconsistent, and difficult to challenge.',
        'Professionals are unable to understand qualitative evidence.',
        'Measurement never creates unintended consequences.',
        'Outsiders should have no role in institutional accountability.',
      ],
      answer: 'Judgment can also be biased, inconsistent, and difficult to challenge.',
      explain: '第15文が批判者の考え（数にすること自体が問題で、専門家の判断を信じればよい）。第16文の 〓{That} position（その立場）を、筆者は「見落としている」と退けます。理由は第17文で、▷◁{but} の前（判断は、よく知ったうえで思いやりのあるものでいられる）をいったん認め、後ろが伝えたいこと（〓{it} can ◯{also} become inconsistent, biased, ◯{and} difficult for outsiders to challenge）。〓{it} は Judgment を指します。',
      paraphrase: [[[17,"become inconsistent, biased, and difficult for outsiders to challenge"],["選","Judgment can also be biased, inconsistent, and difficult to challenge"]],[[15,"experienced professionals should simply be trusted to exercise judgment"],["設","simply replacing metrics with professional judgment"]]],
    },
    {
      q: 'Why must evaluation systems be adaptive?',
      choices: [
        'People change their behavior when rewards or penalties depend on a measure.',
        'A single metric eventually captures every part of a mission.',
        'Published dashboards remove the need for audits.',
        'Stable definitions always reveal groups missing from the data.',
      ],
      answer: 'People change their behavior when rewards or penalties depend on a measure.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第31文 Evaluation systems must be adaptive ◁{because} the behavior 〓{they} observe changes in response to observation. の ◁ の後ろが理由です（見られているふるまいは、見られることに応じて変わる）。〓{they} は Evaluation systems を指します。具体的には第29文（昇進・資金・罰がその指標によるようになると、指標は当てにならなくなる）です。',
      paraphrase: [[[31,"the behavior they observe changes in response to observation"],["選","People change their behavior"]],[[29,"after promotion, funding, or punishment depends on it"],["選","when rewards or penalties depend on a measure"]]],
    },
    {
      q: 'What is the author’s final position on metrics?',
      choices: [
        'They are valuable as one contestable source of evidence, not as a substitute for a mission.',
        'They should automatically determine every institutional decision.',
        'They are useful only when they eliminate public disagreement.',
        'They should be abandoned whenever a value is difficult to quantify.',
      ],
      answer: 'They are valuable as one contestable source of evidence, not as a substitute for a mission.',
      explain: '最後の2文は、When で始まる二つの場合を並べています。第47文（指標が使命の身代わりになると、見かけの正確さが組織のずれをかくす）が悪い場合、第48文（〓{it} remains 〓{one} disciplined source of evidence among 〓{others,}：ほかの証拠と並ぶ一つの証拠のままなら、学びと説明責任を支える）が良い場合です。〓{it} は a measure を指します。第45文「指標は、問いを閉じるより問いを生むときに最も値打ちがある」も同じ考えです。',
      paraphrase: [[[48,"one disciplined source of evidence among others"],["選","one contestable source of evidence"]],[[47,"a substitute for that mission"],["選","not as a substitute for a mission"]],[[43,"judgment must remain visible and contestable"],["選","contestable"]]],
    },
  ],
}
