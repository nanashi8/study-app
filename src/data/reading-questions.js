// 長文ごとの内容理解問題。
// answer は choices の文字列と完全一致させ、表示時は正解位置を安定的に分散する。
import { EXAM_READING_QUESTIONS } from './reading-questions-exam.js'
import { EXPANDED_READING_QUESTIONS } from './reading-expansion-questions.js'
import { CURRENT_AFFAIRS_READING_QUESTIONS } from './reading-current-affairs-questions.js'
import { FIELD_READING_QUESTIONS } from './reading-fields-questions.js'
import { EXTENDED_READING_QUESTIONS } from './reading-extended-questions.js'
import { enrichReadingQuestionWithJapanese } from './reading-question-translations.js'

const RAW_READING_QUESTIONS = {
  ...EXAM_READING_QUESTIONS,
  ...EXPANDED_READING_QUESTIONS,
  ...CURRENT_AFFAIRS_READING_QUESTIONS,
  ...FIELD_READING_QUESTIONS,
  p_5_lost_notebook: [
    {
      q: 'How does Rina go to school every morning?',
      choices: ['By bus.', 'By train.', 'By bicycle.', 'On foot.'],
      answer: 'By bus.',
      explain: '第2文の “She goes to school by bus every morning.” が根拠です。',
      paraphrase: [[["設","How does Rina go to school"],[2,"She goes to school by bus"],["選","By bus"]]],
      paraphrase: [[["設","How does Rina go to school"],[2,"She goes to school by bus"],["選","By bus"]]],
      paraphrase: [[["設","How does Rina go to school"],[2,"She goes to school by bus"],["選","By bus"]]],
    },
    {
      q: 'Where does Ken find Rina’s notebook?',
      choices: [
        'Near the classroom door.',
        'Under a bus seat.',
        'In the music room.',
        'Next to the teacher’s desk.',
      ],
      answer: 'Near the classroom door.',
      explain: '第7文の頭の ▷{Then} は「それから」の印で、▷ の後ろに次の出来事が来ます。第5文でノートが見つからず、第6文でケンがいっしょに探し、▷ の後ろで Ken sees the notebook near the classroom door（ケンは教室のドアの近くでノートを見つける）。設問の find（見つける）は、本文では sees（見る）と言いかえられています。',
      paraphrase: [[["設","find"],[7,"sees"]],[[7,"near the classroom door"],["選","Near the classroom door"]]],
      paraphrase: [[["設","find"],[7,"sees"]],[[7,"near the classroom door"],["選","Near the classroom door"]]],
      paraphrase: [[["設","find"],[7,"sees"]],[[7,"near the classroom door"],["選","Near the classroom door"]]],
    },
    {
      q: 'Why is Rina happy at the end?',
      choices: [
        'She can use her story in English class.',
        'She can go home before lunch.',
        'She has no science class.',
        'Her teacher gives her a new notebook.',
      ],
      answer: 'She can use her story in English class.',
      explain: 'Why（なぜ）の設問は、理由の印 ◁ を探します。最後の第9文に ◁{because} があり、◁ の後ろが理由です。She is happy ◁ she can use the story in English class（物語を英語の授業で使えるので、うれしい）。◁ の後ろをそのまま答えにします。本文の the story（その物語）は、選択肢では her story（彼女の物語）になっています。',
      paraphrase: [[["設","Why is Rina happy"],[9,"She is happy because"]],[[9,"she can use the story in English class"],["選","She can use her story in English class"]]],
      paraphrase: [[["設","Why is Rina happy"],[9,"She is happy because"]],[[9,"she can use the story in English class"],["選","She can use her story in English class"]]],
      paraphrase: [[["設","Why is Rina happy"],[9,"She is happy because"]],[[9,"she can use the story in English class"],["選","She can use her story in English class"]]],
    },
  ],

  p_4_library_event: [
    {
      q: 'What is this month’s topic at Green Town Library?',
      choices: ['Local history.', 'River animals.', 'Music from abroad.', 'Healthy lunches.'],
      answer: 'Local history.',
      explain: '“This month, the topic is local history.” と明記されています。',
      paraphrase: [[["設","this month’s topic"],[3,"This month, the topic is local history"],["選","Local history"]]],
      paraphrase: [[["設","this month’s topic"],[3,"This month, the topic is local history"],["選","Local history"]]],
      paraphrase: [[["設","this month’s topic"],[3,"This month, the topic is local history"],["選","Local history"]]],
    },
    {
      q: 'What will the children do after Ms. Brown’s talk?',
      choices: [
        'Build a paper model of the old station.',
        'Walk to the river with their parents.',
        'Write a story about a new train.',
        'Clean the library before lunch.',
      ],
      answer: 'Build a paper model of the old station.',
      explain: '話の後、小グループで古い駅の紙模型を作ります。',
      paraphrase: [[["設","after Ms. Brown’s talk"],[6,"After the talk"]],[[6,"build a paper model of the station"],["選","Build a paper model of the old station"]],[[5,"the old station"],[6,"the station"]]],
      paraphrase: [[["設","after Ms. Brown’s talk"],[6,"After the talk"]],[[6,"build a paper model of the station"],["選","Build a paper model of the old station"]],[[5,"the old station"],[6,"the station"]]],
      paraphrase: [[["設","after Ms. Brown’s talk"],[6,"After the talk"]],[[6,"build a paper model of the station"],["選","Build a paper model of the old station"]],[[5,"the old station"],[6,"the station"]]],
    },
    {
      q: 'What should people bring to the event?',
      choices: ['A pencil.', 'Some glue.', 'Old photographs.', 'Money for a ticket.'],
      answer: 'A pencil.',
      explain: '持ち物は二つの文で確かめます。第7文の ▷{so} の後ろは結果で、図書館が紙とのりを用意するので、家族は工作の材料を持ってこなくてよい。第10文の ▷◁{but} は逆向きの印で、▷◁ の前（お金は払わなくてよい）と後ろ（鉛筆は持ってくる）が逆になります。▷◁ の後ろの 〓{they} should bring a pencil が答えです。〓{they} は前の People を指します。',
      paraphrase: [[[10,"People"],[10,"they"]],[[10,"should bring a pencil"],["選","A pencil"]]],
      paraphrase: [[[10,"People"],[10,"they"]],[[10,"should bring a pencil"],["選","A pencil"]]],
      paraphrase: [[[10,"People"],[10,"they"]],[[10,"should bring a pencil"],["選","A pencil"]]],
    },
    {
      q: 'Why do many families come early?',
      choices: [
        'The room is not very large.',
        'The event begins before the library opens.',
        'The models are free only in the morning.',
        'Ms. Brown leaves at ten.',
      ],
      answer: 'The room is not very large.',
      explain: 'Why（なぜ）の設問は、理由の印 ◁ を探します。第11文 Many families come early ◁{because} the room is not very large. の ◁ の後ろが理由です（部屋があまり広くないので）。続く第12文の 〓{it} は the room を指し、いっぱいになったら図書館が知らせる、と続きます。',
      paraphrase: [[["設","Why do many families come early"],[11,"Many families come early because"]],[[11,"the room is not very large"],["選","The room is not very large"]]],
      paraphrase: [[["設","Why do many families come early"],[11,"Many families come early because"]],[[11,"the room is not very large"],["選","The room is not very large"]]],
      paraphrase: [[["設","Why do many families come early"],[11,"Many families come early because"]],[[11,"the room is not very large"],["選","The room is not very large"]]],
    },
    {
      q: 'What is the passage mainly about?',
      choices: [
        'A monthly library event where children learn local history.',
        'A plan to build a new station beside the library.',
        'A website that sells books and craft materials.',
        'A librarian who wants families to donate old pictures.',
      ],
      answer: 'A monthly library event where children learn local history.',
      explain: '日時、内容、持ち物、参加上の注意をまとめたイベント案内です。',
      paraphrase: [[[1,"a special event on the first Saturday of every month"],["選","A monthly library event"]],[[13,"children can learn about their town"],[3,"the topic is local history"],["選","children learn local history"]]],
      paraphrase: [[[1,"a special event on the first Saturday of every month"],["選","A monthly library event"]],[[13,"children can learn about their town"],[3,"the topic is local history"],["選","children learn local history"]]],
      paraphrase: [[[1,"a special event on the first Saturday of every month"],["選","A monthly library event"]],[[13,"children can learn about their town"],[3,"the topic is local history"],["選","children learn local history"]]],
    },
  ],

  p_3_school_garden: [
    {
      q: 'Why did the tomatoes not grow well during the first week?',
      choices: [
        'Some students forgot their jobs.',
        'The garden did not get any sunlight.',
        'The teacher removed the young plants.',
        'Older residents picked them too early.',
      ],
      answer: 'Some students forgot their jobs.',
      explain: 'Why の設問ですが、この文には because がありません。第4文の ▷{so} を使います。▷ の後ろが結果（the tomatoes did not grow well：トマトがよく育たなかった）、前が原因（Some students forgot 〓{their} jobs：仕事を忘れた生徒がいた）です。Why の答えは原因の側、つまり ▷ の前です。',
      paraphrase: [[["設","the tomatoes not grow well during the first week"],[4,"the tomatoes did not grow well"]],[[4,"Some students forgot their jobs during the first week"],["選","Some students forgot their jobs"]]],
      paraphrase: [[["設","the tomatoes not grow well during the first week"],[4,"the tomatoes did not grow well"]],[[4,"Some students forgot their jobs during the first week"],["選","Some students forgot their jobs"]]],
      paraphrase: [[["設","the tomatoes not grow well during the first week"],[4,"the tomatoes did not grow well"]],[[4,"Some students forgot their jobs during the first week"],["選","Some students forgot their jobs"]]],
    },
    {
      q: 'What did the science teacher ask each group to do?',
      choices: [
        'Make a schedule and record the weather.',
        'Move the garden inside the school.',
        'Buy vegetables from a community center.',
        'Use a chemical spray every morning.',
      ],
      answer: 'Make a schedule and record the weather.',
      explain: '設問の science teacher と each group を本文で探すと、第5文にあります。asked each group to make a schedule ◯{and} write short notes about the weather. の ◯ は付け足しの印で、頼まれたことは二つ（予定表を作る・天気の短い記録を書く）です。選択肢では write short notes about the weather が record the weather（天気を記録する）と言いかえられています。',
      paraphrase: [[[5,"make a schedule"],["選","Make a schedule"]],[[5,"write short notes about the weather"],["選","record the weather"]]],
      paraphrase: [[[5,"make a schedule"],["選","Make a schedule"]],[[5,"write short notes about the weather"],["選","record the weather"]]],
      paraphrase: [[[5,"make a schedule"],["選","Make a schedule"]],[[5,"write short notes about the weather"],["選","record the weather"]]],
    },
    {
      q: 'How did the class respond to the insects eating the leaves?',
      choices: [
        'They planted flowers that attract helpful insects.',
        'They stopped growing vegetables for the summer.',
        'They covered every plant with strong chemicals.',
        'They asked the community center to remove the insects.',
      ],
      answer: 'They planted flowers that attract helpful insects.',
      explain: '第9文の ▷◁{but} で向きが変わります。▷◁ の前は一部の生徒の案（強い薬のスプレー）、後ろは先生の求め（まず、もっと安全な方法を調べる）。その結果が第10・11文です。第11文の 〓{those} flowers は、第10文の certain flowers（害虫を食べる虫を引きよせる花）を指します。クラスはその花を菜園のまわりに植えました。',
      paraphrase: [[[10,"certain flowers attract insects that eat garden pests"],[11,"those flowers"],["選","flowers that attract helpful insects"]],[[11,"The class planted those flowers around the garden"],["選","They planted flowers"]]],
      paraphrase: [[[10,"certain flowers attract insects that eat garden pests"],[11,"those flowers"],["選","flowers that attract helpful insects"]],[[11,"The class planted those flowers around the garden"],["選","They planted flowers"]]],
      paraphrase: [[[10,"certain flowers attract insects that eat garden pests"],[11,"those flowers"],["選","flowers that attract helpful insects"]],[[11,"The class planted those flowers around the garden"],["選","They planted flowers"]]],
    },
    {
      q: 'What did the older residents do when the students visited them?',
      choices: [
        'They shared recipes and suggested autumn vegetables.',
        'They asked the students to sell all the food.',
        'They built a new garden behind the school.',
        'They taught the class how to use chemical sprays.',
      ],
      answer: 'They shared recipes and suggested autumn vegetables.',
      explain: '年配の住民はレシピと秋に植える野菜の案を伝えました。',
      paraphrase: [[[14,"shared recipes"],["選","shared recipes"]],[[14,"suggested vegetables that the class could plant in autumn"],["選","suggested autumn vegetables"]]],
      paraphrase: [[[14,"shared recipes"],["選","shared recipes"]],[[14,"suggested vegetables that the class could plant in autumn"],["選","suggested autumn vegetables"]]],
      paraphrase: [[[14,"shared recipes"],["選","shared recipes"]],[[14,"suggested vegetables that the class could plant in autumn"],["選","suggested autumn vegetables"]]],
    },
    {
      q: 'What is one lesson the students learned?',
      choices: [
        'Small daily actions and cooperation can help the environment.',
        'Only experts should decide how vegetables are grown.',
        'Gardening becomes easy when people ignore the weather.',
        'A school project should always end after one term.',
      ],
      answer: 'Small daily actions and cooperation can help the environment.',
      explain: '学んだこと（lesson）は、最後の段落の The experience taught 〓{them} that …（その経験は彼らに…を教えた）の文にあります。第16文は「環境を守ることは、毎日の小さな行動から始められる」。第17文の ◯{also} は付け足しの印で、もう一つの学び（年上の人たちと話す機会）が続きます。◯ があるので、答えは二つを合わせた選択肢です。',
      paraphrase: [[[16,"protecting the environment can begin with small daily actions"],["選","Small daily actions"]],[[17,"a chance to talk with older people"],["選","cooperation"]],[[16,"protecting the environment"],["選","help the environment"]]],
      paraphrase: [[[16,"protecting the environment can begin with small daily actions"],["選","Small daily actions"]],[[17,"a chance to talk with older people"],["選","cooperation"]],[[16,"protecting the environment"],["選","help the environment"]]],
      paraphrase: [[[16,"protecting the environment can begin with small daily actions"],["選","Small daily actions"]],[[17,"a chance to talk with older people"],["選","cooperation"]],[[16,"protecting the environment"],["選","help the environment"]]],
    },
  ],

  p_pre2_museum_volunteers: [
    {
      q: 'What do the volunteers do before the museum opens?',
      choices: [
        'They learn about the exhibition and practice explaining it.',
        'They sell worksheets to families with children.',
        'They move old buildings into the museum.',
        'They write college reports for the staff.',
      ],
      answer: 'They learn about the exhibition and practice explaining it.',
      explain: '設問の before the museum opens と同じ語が第3文の頭にあります。第3文の ◯{and} は付け足しの印で、職員に会う・その日の展示について学ぶ、の二つ。続く第4文の 〓{They} は the students を指し、◯{and} で三つ（地図を確かめる・ワークシートを用意する・展示をやさしい言葉で説明する練習をする）が並びます。選択肢は、このうち「展示を学ぶ」と「説明を練習する」を取り出したものです。',
      paraphrase: [[[3,"learn about the day's exhibition"],["選","They learn about the exhibition"]],[[4,"practice explaining the displays in easy words"],["選","practice explaining it"]],[[3,"the day's exhibition"],[4,"the displays"]]],
      paraphrase: [[[3,"learn about the day's exhibition"],["選","They learn about the exhibition"]],[[4,"practice explaining the displays in easy words"],["選","practice explaining it"]],[[3,"the day's exhibition"],[4,"the displays"]]],
      paraphrase: [[[3,"learn about the day's exhibition"],["選","They learn about the exhibition"]],[[4,"practice explaining the displays in easy words"],["選","practice explaining it"]],[[3,"the day's exhibition"],[4,"the displays"]]],
    },
    {
      q: 'What are volunteers taught to do when they do not know an answer?',
      choices: [
        'Admit it and ask a staff member for help.',
        'Give the visitor their best guess.',
        'Tell the visitor to leave the museum.',
        'Remove the object from the display.',
      ],
      answer: 'Admit it and ask a staff member for help.',
      explain: '第7文の ▷{so} は結果の印です。▷ の前が事情（〓{They} may not know the answer to every question：すべての質問の答えを知っているとは限らない）、後ろが教えられていること（admit uncertainty ◯{and} ask a staff member for help）。◯ で並ぶ二つが答えです。続く第8文の 〓{This} approach は、この「分からないと認めて助けを求めるやり方」を指します。',
      paraphrase: [[[7,"admit uncertainty"],["選","Admit it"]],[[7,"ask a staff member for help"],["選","ask a staff member for help"]],[[7,"admit uncertainty and ask a staff member for help"],[8,"This approach"]]],
      paraphrase: [[[7,"admit uncertainty"],["選","Admit it"]],[[7,"ask a staff member for help"],["選","ask a staff member for help"]],[[7,"admit uncertainty and ask a staff member for help"],[8,"This approach"]]],
      paraphrase: [[[7,"admit uncertainty"],["選","Admit it"]],[[7,"ask a staff member for help"],["選","ask a staff member for help"]],[[7,"admit uncertainty and ask a staff member for help"],[8,"This approach"]]],
    },
    {
      q: 'How did the program affect the student who answered foreign visitors?',
      choices: [
        'She became more confident.',
        'She decided museums were too crowded.',
        'She stopped studying local culture.',
        'She became unwilling to answer questions.',
      ],
      answer: 'She became more confident.',
      explain: '外国人来館者の質問に答えたことで自信がついたと述べています。',
      paraphrase: [[["設","the student who answered foreign visitors"],[11,"after answering questions from foreign visitors"]],[[11,"she had become more confident"],["選","She became more confident"]]],
      paraphrase: [[["設","the student who answered foreign visitors"],[11,"after answering questions from foreign visitors"]],[[11,"she had become more confident"],["選","She became more confident"]]],
      paraphrase: [[["設","the student who answered foreign visitors"],[11,"after answering questions from foreign visitors"]],[[11,"she had become more confident"],["選","She became more confident"]]],
    },
    {
      q: 'How does the museum use the students’ point of view?',
      choices: [
        'It improves labels and plans exhibitions from visitor feedback.',
        'It lets students choose which objects the museum will sell.',
        'It replaces all adult staff members with students.',
        'It writes longer explanations only for history experts.',
      ],
      answer: 'It improves labels and plans exhibitions from visitor feedback.',
      explain: '第15文の ◯{also} から、博物館の側の変化が二つ続きます。一つ目は第16文で、▷◁{but} の前が昔（大人向けの長い説明）、後ろが今（生徒のボランティアにまず読んでもらう）。二つ目は第18文で、◯{also} の後ろ、来館者がよくたずねる質問の記録。〓{this} feedback はその記録を指し、将来の展示の計画に使われます。◯ が二つあるので、答えも二つの内容を持つ選択肢です。',
      paraphrase: [[[16,"ask student volunteers to read the labels first"],[17,"make the language clearer"],["選","It improves labels"]],[[18,"the questions visitors ask most often"],[18,"this feedback"],["選","visitor feedback"]],[[18,"when planning future exhibitions"],["選","plans exhibitions"]]],
      paraphrase: [[[16,"ask student volunteers to read the labels first"],[17,"make the language clearer"],["選","It improves labels"]],[[18,"the questions visitors ask most often"],[18,"this feedback"],["選","visitor feedback"]],[[18,"when planning future exhibitions"],["選","plans exhibitions"]]],
      paraphrase: [[[16,"ask student volunteers to read the labels first"],[17,"make the language clearer"],["選","It improves labels"]],[[18,"the questions visitors ask most often"],[18,"this feedback"],["選","visitor feedback"]],[[18,"when planning future exhibitions"],["選","plans exhibitions"]]],
    },
  ],

  p_pre2plus_repair_cafes: [
    {
      q: 'Why do some usable products become waste?',
      choices: [
        'Buying a new item is often easier than finding someone to repair the old one.',
        'Communities do not allow people to keep old household devices.',
        'Manufacturers always replace broken products without charge.',
        'Repair cafes ask visitors to throw away anything they cannot open.',
      ],
      answer: 'Buying a new item is often easier than finding someone to repair the old one.',
      explain: 'Why の設問は、理由の印 ◁ を探します。第3文は ◁{Because} で始まり、コンマまでが理由です（新しい品を買う方が、古い 〓{one,} を直してくれる人を探すよりかんたんなことが多い）。コンマの後ろが結果（usable products become waste：まだ使える品がごみになる）。二重下線の 〓{one,} は item を指します。選択肢では fix が repair と言いかえられています。',
      paraphrase: [[[3,"usable products become waste"],["設","some usable products become waste"]],[[3,"buying a new item is often easier than finding someone to fix the old one"],["選","Buying a new item is often easier than finding someone to repair the old one"]],[[3,"fix"],["選","repair"]]],
      paraphrase: [[[3,"usable products become waste"],["設","some usable products become waste"]],[[3,"buying a new item is often easier than finding someone to fix the old one"],["選","Buying a new item is often easier than finding someone to repair the old one"]],[[3,"fix"],["選","repair"]]],
      paraphrase: [[[3,"usable products become waste"],["設","some usable products become waste"]],[[3,"buying a new item is often easier than finding someone to fix the old one"],["選","Buying a new item is often easier than finding someone to repair the old one"]],[[3,"fix"],["選","repair"]]],
    },
    {
      q: 'How is a repair cafe different from a normal repair shop?',
      choices: [
        'Visitors are expected to take part in the repair work.',
        'Only manufacturers are allowed to examine broken items.',
        'Every repair is completed without tools or instructions.',
        'Visitors must buy a replacement before asking for help.',
      ],
      answer: 'Visitors are expected to take part in the repair work.',
      explain: '設問の different from a normal repair shop と同じ語が第6文にあります。ちがいの中身は次の第7文です。Visitors are expected to sit with volunteers ◯{and} take part in the work instead of simply leaving an item at a counter. の ◯ は付け足しの印で、「ボランティアといっしょにすわる」「作業に加わる」の二つ。instead of の後ろ（品物をあずけるだけ）が、ふつうの修理の店の側です。',
      paraphrase: [[[7,"take part in the work"],["選","take part in the repair work"]],[[7,"Visitors are expected to"],["選","Visitors are expected to"]]],
      paraphrase: [[[7,"take part in the work"],["選","take part in the repair work"]],[[7,"Visitors are expected to"],["選","Visitors are expected to"]]],
      paraphrase: [[[7,"take part in the work"],["選","take part in the repair work"]],[[7,"Visitors are expected to"],["選","Visitors are expected to"]]],
    },
    {
      q: 'What is one environmental benefit of repair cafes?',
      choices: [
        'They reduce waste and demand for resources used in new goods.',
        'They make all modern products cheaper to manufacture.',
        'They prevent older residents from using household machines.',
        'They require families to purchase more replacement parts.',
      ],
      answer: 'They reduce waste and demand for resources used in new goods.',
      explain: '第12文は、良い点が二つ（environmental ◯{and} social）あると予告する文です。設問は environmental（環境）の方を聞いているので、次の第13文を読みます。Extending the life of a product reduces waste ◯{and} lowers demand for the energy ◯{and} resources required to make new goods. 第14文の ◯{also}（お金の節約）と第15文の ◯{In addition,}（持つことの見方）は、別の良い点です。',
      paraphrase: [[[13,"reduces waste"],["選","They reduce waste"]],[[13,"lowers demand for the energy and resources required to make new goods"],["選","demand for resources used in new goods"]]],
      paraphrase: [[[13,"reduces waste"],["選","They reduce waste"]],[[13,"lowers demand for the energy and resources required to make new goods"],["選","demand for resources used in new goods"]]],
      paraphrase: [[[13,"reduces waste"],["選","They reduce waste"]],[[13,"lowers demand for the energy and resources required to make new goods"],["選","demand for resources used in new goods"]]],
    },
    {
      q: 'What challenge do repair cafes sometimes face?',
      choices: [
        'Parts may be unavailable, and some products are difficult to open.',
        'Young people refuse to search for digital information.',
        'Visitors are never interested in learning practical skills.',
        'Local volunteers are required to accept dangerous jobs.',
      ],
      answer: 'Parts may be unavailable, and some products are difficult to open.',
      explain: '第18文の ▷◁{However,} で、良い点から限界へ話の向きが変わります。▷◁ の後ろの第19・20文が課題です。第19文の ◯{and} の後ろ（交換の部品が手に入らない・高すぎる）、第20文の ◯{also} の後ろ（特別な道具がないと開けにくい作りの品がある）。〓{they} は Some modern products を指します。challenge（課題）を聞く設問は ▷◁ の後ろで答えます。',
      paraphrase: [[[19,"replacement parts are sometimes unavailable"],["選","Parts may be unavailable"]],[[20,"they are difficult to open without special tools"],["選","some products are difficult to open"]]],
      paraphrase: [[[19,"replacement parts are sometimes unavailable"],["選","Parts may be unavailable"]],[[20,"they are difficult to open without special tools"],["選","some products are difficult to open"]]],
      paraphrase: [[[19,"replacement parts are sometimes unavailable"],["選","Parts may be unavailable"]],[[20,"they are difficult to open without special tools"],["選","some products are difficult to open"]]],
    },
    {
      q: 'What does the author suggest is the greatest value of repair cafes?',
      choices: [
        'They turn broken objects into public lessons about consumption and responsibility.',
        'They can force manufacturers to change every product immediately.',
        'They guarantee that consumers will never need to buy new devices.',
        'They make professional repair shops unnecessary in every community.',
      ],
      answer: 'They turn broken objects into public lessons about consumption and responsibility.',
      explain: '第22文の ▷◁{but} の前（リペアカフェだけでは製品の作りを変えられない）をいったん認め、後ろと最後の第23文で値打ちを言います。第23文の 〓{Their}・〓{they} は repair cafes を指します。a private problem, a broken object, は、コンマではさんだ言いかえ（個人の問題＝こわれた物）。それを a public lesson about waste, skills, ◯{and} responsibility（ごみ・技能・責任についての、みんなの学び）に変える、が答えです。',
      paraphrase: [[[23,"a private problem"],[23,"a broken object"],["選","broken objects"]],[[23,"a public lesson about waste, skills, and responsibility"],["選","public lessons about consumption and responsibility"]]],
      paraphrase: [[[23,"a private problem"],[23,"a broken object"],["選","broken objects"]],[[23,"a public lesson about waste, skills, and responsibility"],["選","public lessons about consumption and responsibility"]]],
      paraphrase: [[[23,"a private problem"],[23,"a broken object"],["選","broken objects"]],[[23,"a public lesson about waste, skills, and responsibility"],["選","public lessons about consumption and responsibility"]]],
    },
  ],

  p_2_quiet_technology: [
    {
      q: 'How do station sensors help passengers?',
      choices: [
        'They show where the platform is less crowded.',
        'They decide which train every passenger must take.',
        'They make trains travel faster between stations.',
        'They prevent parents from traveling with children.',
      ],
      answer: 'They show where the platform is less crowded.',
      explain: '第3文は for example の例で、大きな括弧でくくられています（駅のセンサーがホームのこみ具合をはかる）。どう役立つかは次の第4文です。▷{so} は結果の印で、▷ の前（情報が表示やアプリに送られる）が仕組み、後ろ（passengers can choose a less crowded area：すいている場所を選べる）が乗客への助けです。How の設問は、▷ の後ろで答えます。',
      paraphrase: [[[3,"sensors that measure how crowded each platform is"],["設","station sensors"]],[[4,"passengers can choose a less crowded area"],["選","They show where the platform is less crowded"]]],
      paraphrase: [[[3,"sensors that measure how crowded each platform is"],["設","station sensors"]],[[4,"passengers can choose a less crowded area"],["選","They show where the platform is less crowded"]]],
      paraphrase: [[[3,"sensors that measure how crowded each platform is"],["設","station sensors"]],[[4,"passengers can choose a less crowded area"],["選","They show where the platform is less crowded"]]],
    },
    {
      q: 'Why does the author mention quiet air-control systems in libraries?',
      choices: [
        'To show that useful technology can improve an experience without attracting attention.',
        'To prove that libraries should replace reading rooms with digital services.',
        'To explain why older equipment always protects privacy better.',
        'To argue that visitors should control public buildings themselves.',
      ],
      answer: 'To show that useful technology can improve an experience without attracting attention.',
      explain: '例が何を支えているかを聞く設問です。第7文の 〓{Another} example（もう一つの例）で図書館の話が始まり、第9文の ▷◁{yet} の前（来館者は仕組みに気づかないかもしれない）と後ろ（それでも、つかれずに読める長さに影響する）が例の中身です。例のまとめは第10文で、〓{These} cases が駅と図書館の二つの例を受け、「成功した技術は、いちばん目を引く技術とは限らない」と言っています。',
      paraphrase: [[[2,"designed to be almost invisible"],[9,"Visitors may not notice the system at all"],[10,"not always the technology that attracts the most attention"],["選","without attracting attention"]],[[8,"keep rooms comfortable"],["選","improve an experience"]]],
      paraphrase: [[[2,"designed to be almost invisible"],[9,"Visitors may not notice the system at all"],[10,"not always the technology that attracts the most attention"],["選","without attracting attention"]],[[8,"keep rooms comfortable"],["選","improve an experience"]]],
      paraphrase: [[[2,"designed to be almost invisible"],[9,"Visitors may not notice the system at all"],[10,"not always the technology that attracts the most attention"],["選","without attracting attention"]],[[8,"keep rooms comfortable"],["選","improve an experience"]]],
    },
    {
      q: 'What should officials explain about sensor systems?',
      choices: [
        'What data is collected and how it is protected.',
        'Why every old bus stop must be removed.',
        'How passengers can avoid paying fares.',
        'Which neighborhoods complain the least.',
      ],
      answer: 'What data is collected and how it is protected.',
      explain: '第12文の ◁{because} の後ろが、プライバシーが心配される理由です（センサーは人々のふるまいのデータを集められる）。第13文の For 〓{that} reason はその理由を受け、役人が説明すべきことを二つ、◯{and} で並べます（what kind of data is collected：どんなデータを集めるか・how 〓{it} will be protected：どう守るか）。〓{it} は data を指します。',
      paraphrase: [[[13,"what kind of data is collected"],["選","What data is collected"]],[[13,"how it will be protected"],["選","how it is protected"]]],
      paraphrase: [[[13,"what kind of data is collected"],["選","What data is collected"]],[[13,"how it will be protected"],["選","how it is protected"]]],
      paraphrase: [[[13,"what kind of data is collected"],["選","What data is collected"]],[[13,"how it will be protected"],["選","how it is protected"]]],
    },
    {
      q: 'Why have some cities begun small trial programs?',
      choices: [
        'To compare evidence before deciding whether wider introduction is useful.',
        'To make sure only wealthy areas receive new systems.',
        'To hide complaints from residents in different neighborhoods.',
        'To avoid maintaining any technology for more than one year.',
      ],
      answer: 'To compare evidence before deciding whether wider introduction is useful.',
      explain: '第18文の ▷{therefore} は結果の印で、▷ の後ろが「小さな試しを始めた」です。理由は ▷ の前（第16・17文：どこで効果が大きいか、だれが取り残されるかを問う必要がある。かんたんな修理の方が役立つこともある）。試しの中身と目的は後ろの第19・20文で、〓{They} は Several cities、〓{This} evidence は比べた結果を指します。',
      paraphrase: [[[19,"compare energy use, waiting times, and complaints in different neighborhoods"],[20,"This evidence"],["選","compare evidence"]],[[18,"before introducing a system everywhere"],["選","before deciding whether wider introduction is useful"]]],
      paraphrase: [[[19,"compare energy use, waiting times, and complaints in different neighborhoods"],[20,"This evidence"],["選","compare evidence"]],[[18,"before introducing a system everywhere"],["選","before deciding whether wider introduction is useful"]]],
      paraphrase: [[[19,"compare energy use, waiting times, and complaints in different neighborhoods"],[20,"This evidence"],["選","compare evidence"]],[[18,"before introducing a system everywhere"],["選","before deciding whether wider introduction is useful"]]],
    },
    {
      q: 'Which statement best expresses the author’s main point?',
      choices: [
        'Technology should be judged by the real problems it solves and the people it serves.',
        'The most successful public technology is always the most expensive.',
        'Cities should introduce digital systems before considering simpler repairs.',
        'Invisible technology is useful only when residents do not know it exists.',
      ],
      answer: 'Technology should be judged by the real problems it solves and the people it serves.',
      explain: '主張は第21文です。not by A, ▷◁{but} by B の形で、▷◁ の前（どれだけ新しく見えるか）を打ち消し、後ろ（その場所を使う人々の本当の問題を解くかどうか）が筆者の物差しです。二重下線の 〓{it} は Technology を指します。第2文の ▷◁{however,} の後ろ（役に立つ技術は、ほとんど見えないように作られている）と同じ向きの考えです。',
      paraphrase: [[[21,"whether it solves a real problem for the people who use the space"],["選","by the real problems it solves and the people it serves"]],[[21,"Technology should be judged"],["選","Technology should be judged"]]],
      paraphrase: [[[21,"whether it solves a real problem for the people who use the space"],["選","by the real problems it solves and the people it serves"]],[[21,"Technology should be judged"],["選","Technology should be judged"]]],
      paraphrase: [[[21,"whether it solves a real problem for the people who use the space"],["選","by the real problems it solves and the people it serves"]],[[21,"Technology should be judged"],["選","Technology should be judged"]]],
    },
  ],

  p_pre1_resilient_cities: [
    {
      q: 'Why do many planners support a broader framework for city policy?',
      choices: [
        'A measure in one area can create consequences in another.',
        'Floods, heat waves, and energy demand are completely unrelated.',
        'Every district has the same resources and vulnerabilities.',
        'Technical knowledge has become unnecessary for adaptation.',
      ],
      answer: 'A measure in one area can create consequences in another.',
      explain: '第3文が設問と同じ内容です（多くの計画者は、交通・住宅・エネルギー・公衆衛生をつなぐ広い枠組みが要ると主張する）。理由は次の第4文で、二重下線の 〓{One} reason（理由の一つ）が目印です。a measure designed for a single purpose can have unexpected consequences in 〓{another} area（一つの目的の対策が、別の分野で思わぬ結果を生む）。第5文は For instance の例で、括弧の中なので答えにしません。',
      paraphrase: [[[4,"a measure designed for a single purpose can have unexpected consequences in another area"],["選","A measure in one area can create consequences in another"]],[[3,"a broader framework"],["設","a broader framework"]]],
      paraphrase: [[[4,"a measure designed for a single purpose can have unexpected consequences in another area"],["選","A measure in one area can create consequences in another"]],[[3,"a broader framework"],["設","a broader framework"]]],
      paraphrase: [[[4,"a measure designed for a single purpose can have unexpected consequences in another area"],["選","A measure in one area can create consequences in another"]],[[3,"a broader framework"],["設","a broader framework"]]],
    },
    {
      q: 'Which situation is presented as an example of maladaptation?',
      choices: [
        'A new park raises rents and displaces residents who were meant to benefit.',
        'Residents add blocked drains to a map used by city officials.',
        'Volunteers receive warnings in several languages during an emergency.',
        'A government publishes review dates before revising a policy.',
      ],
      answer: 'A new park raises rents and displaces residents who were meant to benefit.',
      explain: 'maladaptation は第11文で定義されています。〓{This} は第10文（木を植えるのも、かんたんな解決ではない）を受け、コロン（:）の後ろが中身です。an attempt to reduce 〓{one} risk can create a new risk ◯{or} deepen an old inequality（一つの危険を減らそうとして、新しい危険を生むか、古い不平等を深める）。例は次の第12文（for example の括弧）で、公園が家賃を上げ、所得の低い住民を引っこさせる話です。',
      paraphrase: [[[11,"maladaptation"],[11,"an attempt to reduce one risk can create a new risk or deepen an old inequality"]],[[12,"may increase nearby rents"],["選","A new park raises rents"]],[[12,"force lower-income residents to move before they enjoy the benefits"],["選","displaces residents who were meant to benefit"]]],
      paraphrase: [[[11,"maladaptation"],[11,"an attempt to reduce one risk can create a new risk or deepen an old inequality"]],[[12,"may increase nearby rents"],["選","A new park raises rents"]],[[12,"force lower-income residents to move before they enjoy the benefits"],["選","displaces residents who were meant to benefit"]]],
      paraphrase: [[[11,"maladaptation"],[11,"an attempt to reduce one risk can create a new risk or deepen an old inequality"]],[[12,"may increase nearby rents"],["選","A new park raises rents"]],[[12,"force lower-income residents to move before they enjoy the benefits"],["選","displaces residents who were meant to benefit"]]],
    },
    {
      q: 'How can local knowledge improve adaptation planning?',
      choices: [
        'It can reveal practical failures that models or official maps overlook.',
        'It eliminates the need for scientific data and additional measurement.',
        'It prevents residents from disagreeing about project priorities.',
        'It guarantees that large infrastructure will be less expensive.',
      ],
      answer: 'It can reveal practical failures that models or official maps overlook.',
      explain: '第18文の ◯{also} で、地元の知識の役目が足されます（役人が、コンピューターの模型が見落とす失敗を見つけるのを助ける）。例は第19文で、▷◁{yet} の前（排水の地図は完全に見える）と後ろ（住民は、つまった排水口が決まった建物に水を送ることを知っている）が対になります。第20文の 〓{Such} observations はその気づきを指し、「どこで追加の測定が要るかを示す」と言っています。',
      paraphrase: [[[18,"identify failures that computer models miss"],["選","It can reveal practical failures that models or official maps overlook"]],[[19,"A drainage map may look complete"],["選","official maps"]],[[18,"miss"],["選","overlook"]]],
      paraphrase: [[[18,"identify failures that computer models miss"],["選","It can reveal practical failures that models or official maps overlook"]],[[19,"A drainage map may look complete"],["選","official maps"]],[[18,"miss"],["選","overlook"]]],
      paraphrase: [[[18,"identify failures that computer models miss"],["選","It can reveal practical failures that models or official maps overlook"]],[[19,"A drainage map may look complete"],["選","official maps"]],[[18,"miss"],["選","overlook"]]],
    },
    {
      q: 'Which approach would the author most likely support?',
      choices: [
        'Combining evidence and participation with fair distribution and regular policy review.',
        'Copying a visible project from another city without studying local conditions.',
        'Evaluating a project only in the year when politicians announce it.',
        'Treating later policy revision as proof that the original planners failed.',
      ],
      answer: 'Combining evidence and participation with fair distribution and regular policy review.',
      explain: '筆者が支持する進め方は、▷{therefore} の後ろの文をつなぐと分かります。第13文（効くかどうかだけでなく、費用と利益がどう分けられるかも調べる）、第14文（実際の地域の証拠にもとづく）、第25文（長い期間で評価する）、第29文（見直しの日を決め、結果を公表する）。最後の第30文の 〓{those} は the cities を指し、「技術の知識と、人々の参加を組み合わせる」が結論です。',
      paraphrase: [[[14,"based on evidence from the actual community"],[30,"combine technical knowledge with public participation"],["選","Combining evidence and participation"]],[[13,"how its costs and benefits are distributed"],["選","fair distribution"]],[[29,"Setting review dates and publishing results"],["選","regular policy review"]]],
      paraphrase: [[[14,"based on evidence from the actual community"],[30,"combine technical knowledge with public participation"],["選","Combining evidence and participation"]],[[13,"how its costs and benefits are distributed"],["選","fair distribution"]],[[29,"Setting review dates and publishing results"],["選","regular policy review"]]],
      paraphrase: [[[14,"based on evidence from the actual community"],[30,"combine technical knowledge with public participation"],["選","Combining evidence and participation"]],[[13,"how its costs and benefits are distributed"],["選","fair distribution"]],[[29,"Setting review dates and publishing results"],["選","regular policy review"]]],
    },
  ],

  p_1_collective_memory: [
    {
      q: 'What paradox of digital abundance does the author identify?',
      choices: [
        'More stored information can coexist with less public attention to demanding material.',
        'The cost of storage inevitably causes institutions to destroy their oldest records.',
        'Digital files become more influential whenever their quantity increases.',
        'Algorithmic recommendations make every historical perspective equally visible.',
      ],
      answer: 'More stored information can coexist with less public attention to demanding material.',
      explain: '逆説（一見おかしく見える本当のこと）は、▷ と ▷◁ のぶつかる所にあります。第7文の ▷{therefore} の後ろが世間の考え（たくさん保存できるので、忘れることは起きにくくなった）。第8文の ▷◁{however,} の後ろが筆者の指摘（豊かさは、別の種類の失い方を生む）。中身は第9文（じっくり読む資料は、ほとんど見えなくなる）と、▷{then} の付いた第10文（公共の記憶は、何があるかよりも、何がくり返し示されるかで形づくられる）です。',
      paraphrase: [[[7,"store enormous amounts of information"],["選","More stored information"]],[[9,"materials that require slow reading or moral reflection may become almost invisible"],["選","less public attention to demanding material"]],[[8,"abundance can produce a different kind of loss"],["設","paradox of digital abundance"]]],
      paraphrase: [[[7,"store enormous amounts of information"],["選","More stored information"]],[[9,"materials that require slow reading or moral reflection may become almost invisible"],["選","less public attention to demanding material"]],[[8,"abundance can produce a different kind of loss"],["設","paradox of digital abundance"]]],
      paraphrase: [[[7,"store enormous amounts of information"],["選","More stored information"]],[[9,"materials that require slow reading or moral reflection may become almost invisible"],["選","less public attention to demanding material"]],[[8,"abundance can produce a different kind of loss"],["設","paradox of digital abundance"]]],
    },
    {
      q: 'Why does the author reject neutrality and participation as automatic solutions?',
      choices: [
        'Selection is unavoidable, and participation can reproduce unequal power.',
        'Archives can preserve every item without making descriptive choices.',
        'Only political institutions are capable of interpreting historical evidence.',
        'Public consultation always prevents organized groups from influencing decisions.',
      ],
      answer: 'Selection is unavoidable, and participation can reproduce unequal power.',
      explain: '二つの案を、筆者は別々の理由で退けます。中立については第20文で、◁{since} の後ろが理由（どの記録の保管所も、何を集め、どう説明し、どれに資源を回すかを決めなければならない＝選ぶことはさけられない）。参加については第21文の ◯{Nor}（〜もまた…ない）で打ち消しを足し、第22文が理由（組織された集団の声が大きければ、今ある不平等をくり返す）。第23文の ▷{consequently} が、それを受けた筆者の案です。',
      paraphrase: [[[20,"every archive must decide what to collect"],["選","Selection is unavoidable"]],[[22,"may reproduce existing inequalities"],["選","participation can reproduce unequal power"]]],
      paraphrase: [[[20,"every archive must decide what to collect"],["選","Selection is unavoidable"]],[[22,"may reproduce existing inequalities"],["選","participation can reproduce unequal power"]]],
      paraphrase: [[[20,"every archive must decide what to collect"],["選","Selection is unavoidable"]],[[22,"may reproduce existing inequalities"],["選","participation can reproduce unequal power"]]],
    },
    {
      q: 'What intellectual discipline should education cultivate?',
      choices: [
        'Explaining interpretations, confronting contrary evidence, and marking the limits of certainty.',
        'Treating disagreement between historians as proof that evidence is useless.',
        'Replacing difficult historical narratives with a single national consensus.',
        'Rejecting every revision of the past as deliberate political distortion.',
      ],
      answer: 'Explaining interpretations, confronting contrary evidence, and marking the limits of certainty.',
      explain: '教育が育てるべき規律は、第32文に The discipline lies in …（規律は…にある）とそのまま書かれています。explaining 〓{those} choices（その選び方を説明する）、confronting contrary evidence（反対の証拠と向き合う）、◯{and} stating where certainty ends（確かさがどこで終わるかを言う）。〓{those} choices は第31文の、同じ証拠にちがう重みを置く歴史家の選び方を指します。◯ で並ぶ三つが、選択肢の三つに当たります。',
      paraphrase: [[[32,"explaining those choices"],["選","Explaining interpretations"]],[[32,"confronting contrary evidence"],["選","confronting contrary evidence"]],[[32,"stating where certainty ends"],["選","marking the limits of certainty"]]],
      paraphrase: [[[32,"explaining those choices"],["選","Explaining interpretations"]],[[32,"confronting contrary evidence"],["選","confronting contrary evidence"]],[[32,"stating where certainty ends"],["選","marking the limits of certainty"]]],
      paraphrase: [[[32,"explaining those choices"],["選","Explaining interpretations"]],[[32,"confronting contrary evidence"],["選","confronting contrary evidence"]],[[32,"stating where certainty ends"],["選","marking the limits of certainty"]]],
    },
    {
      q: 'Which platform policy is most consistent with the author’s argument?',
      choices: [
        'Moderation combined with accessible evidence, independent review, and visible reasoning.',
        'Giving private platforms final authority without requiring explanations.',
        'Removing all disputed historical claims before users can examine them.',
        'Abandoning moderation because any intervention limits public memory.',
      ],
      answer: 'Moderation combined with accessible evidence, independent review, and visible reasoning.',
      explain: '第38文の ▷◁{Although} で、削除を強める案の両面を言います（明らかな作り話はおさえられるが、民間の会社に公共の記憶への大きな力を与える）。筆者の案は第39文です。The alternative is not to abandon moderation, but to combine 〓{it} with …（管理をやめるのではなく、それを…と組み合わせる）。〓{it} は moderation を指し、◯{and} で三つ（手に入る証拠・独立した審査・利用者が調べられる説明）が並びます。',
      paraphrase: [[[39,"combine it with accessible evidence, independent review, and explanations that users can examine"],["選","Moderation combined with accessible evidence, independent review, and visible reasoning"]],[[39,"explanations that users can examine rather than merely obey"],[40,"a visible chain of reasoning"],["選","visible reasoning"]]],
      paraphrase: [[[39,"combine it with accessible evidence, independent review, and explanations that users can examine"],["選","Moderation combined with accessible evidence, independent review, and visible reasoning"]],[[39,"explanations that users can examine rather than merely obey"],[40,"a visible chain of reasoning"],["選","visible reasoning"]]],
      paraphrase: [[[39,"combine it with accessible evidence, independent review, and explanations that users can examine"],["選","Moderation combined with accessible evidence, independent review, and visible reasoning"]],[[39,"explanations that users can examine rather than merely obey"],[40,"a visible chain of reasoning"],["選","visible reasoning"]]],
    },
  ],
}

export const READING_QUESTIONS = Object.freeze(Object.fromEntries(
  Object.entries(RAW_READING_QUESTIONS).map(([passageId, questions]) => [
    passageId,
    Object.freeze(questions.map((question, questionIndex) =>
      enrichReadingQuestionWithJapanese(passageId, question, questionIndex))),
  ]),
))

export const READING_QUESTION_COUNTS = Object.freeze({
  5: 3,
  4: 5,
  3: 5,
  pre2: 4,
  pre2plus: 5,
  2: 5,
  pre1: 4,
  1: 4,
})

const choiceSeed = (text) => {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) {
    hash = (Math.imul(hash, 31) + text.charCodeAt(i)) >>> 0
  }
  return hash
}

const arrangeChoices = (choices, seedText) => {
  const offset = choiceSeed(seedText) % choices.length
  return choices.map((_, index) => choices[(index + offset) % choices.length])
}

export const getReadingQuestions = (passageId) =>
  (READING_QUESTIONS[passageId] ?? EXTENDED_READING_QUESTIONS[passageId] ?? []).map((question) => ({
    ...question,
    choices: arrangeChoices(question.choices, `${passageId}:${question.q}`),
  }))
