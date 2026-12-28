// 追加8長文の内容理解問題。本文内の根拠へ戻れる説明を全問に付ける。

const freezeQuestions = (questions) => Object.freeze(
  questions.map((question) => Object.freeze({
    ...question,
    choices: Object.freeze(question.choices),
  })),
)

export const EXPANDED_READING_QUESTIONS = Object.freeze({
  p_5_weather_field_trip: freezeQuestions([
    {
      q: 'What should everyone bring to the field trip?',
      choices: ['A hat, a notebook, and some water.', 'A lunch box and indoor shoes.', 'A camera and a return train ticket.', 'A map and a blue bag.'],
      answer: 'A hat, a notebook, and some water.',
      explain: '設問の bring（持ってくる）を本文で探すと、第3文に Everyone brings a hat, a notebook, ◯{and} some water. とあります。◯ は「付け足し」のマークで、and の前後に同じ形のもの（a hat・a notebook・some water）が並びます。三つとも答えに入れます。',
      paraphrase: [[["設","What should everyone bring"],[3,"Everyone brings a hat, a notebook, and some water"],["選","A hat, a notebook, and some water"]]],
    },
    {
      q: 'What will the class do if it rains?',
      choices: ['Visit the science museum.', 'Stay in the school library.', 'Go to the animal hospital.', 'Meet at the train station.'],
      answer: 'Visit the science museum.',
      explain: '“If it rains” が条件で、その場合は科学博物館を訪れます。',
      paraphrase: [[["設","if it rains"],[8,"If it rains, we visit the science museum instead"],["選","Visit the science museum"]]],
    },
    {
      q: 'When will the teacher put the final plan on the website?',
      choices: ['Thursday evening.', 'Friday morning.', 'Friday afternoon.', 'Saturday evening.'],
      answer: 'Thursday evening.',
      explain: '最終文の “on Thursday evening” が掲載時刻の根拠です。',
      paraphrase: [[["設","put the final plan on the website"],[10,"puts the final plan on the school website on Thursday evening"],["選","Thursday evening"]]],
    },
  ]),

  p_4_emergency_map: freezeQuestions([
    {
      q: 'Why did the students make a new walking map?',
      choices: ['Some streets became dangerous during heavy rain.', 'The town wanted more tourists in spring.', 'The community center was moving beside the river.', 'Families could not read the old school website.'],
      answer: 'Some streets became dangerous during heavy rain.',
      explain: '大雨で道路が冠水し、嵐のときに危険になる場所を住民へ聞いたことが活動の出発点です。',
      paraphrase: [[[1,"Heavy rain sometimes covers streets in our town with water"],[3,"places that became dangerous during storms"],["選","Some streets became dangerous during heavy rain"]]],
    },
    {
      q: 'What danger did residents describe near the river?',
      choices: ['Water could rise quickly near a low bridge.', 'A large tree could fall on the community center.', 'Bicycles moved too fast after dark.', 'The website stopped working during storms.'],
      answer: 'Water could rise quickly near a low bridge.',
      explain: '設問の near the river を本文で探すと、第4文に a low bridge near the river とあります。続く第5文の ▷{so} は結果のマークで、▷ の前が理由（Water can rise there quickly：そこは水がすぐに上がる）、後ろが結果（生徒は別の道に印を付けた）です。危険の中身は ▷ の前に書かれています。there（そこ）は第4文の a low bridge near the river を指します。',
      paraphrase: [[[4,"a low bridge near the river"],[5,"there"]],[[5,"Water can rise there quickly"],["選","Water could rise quickly near a low bridge"]]],
    },
    {
      q: 'What did families discover when they tested the first map?',
      choices: ['One sign was hidden behind a tree.', 'The map showed the wrong town website.', 'The community center had no lights.', 'The safest route crossed the low bridge.'],
      answer: 'One sign was hidden behind a tree.',
      explain: '実地テストで、一つの標識が大きな木の後ろに隠れていると分かりました。',
      paraphrase: [[["設","tested the first map"],[8,"families tested it"]],[[9,"one sign was hidden behind a large tree"],["選","One sign was hidden behind a tree"]]],
    },
    {
      q: 'How did the students make the map easier to use?',
      choices: ['They added larger letters, pictures, and safe waiting places.', 'They removed every route near shops and schools.', 'They asked only young residents for advice.', 'They printed it once and stopped checking it.'],
      answer: 'They added larger letters, pictures, and safe waiting places.',
      explain: '家族の意見を二つの文から拾います。第10文の ◯{also} と ◯{and} は付け足しのマークで、larger letters（大きな文字）と simple pictures（かんたんな絵）が並びます。第11文は、雨が強くなったときに安全に待てる場所に印を付ける案。第12文で生徒は地図を変えたので、三つとも取り入れたと分かります。◯ が続くときは、並んだものを全部数えます。',
      paraphrase: [[[10,"larger letters and simple pictures"],["選","larger letters, pictures"]],[[11,"places where people could wait safely"],["選","safe waiting places"]],[[12,"The students changed the map"],["選","They added"]]],
    },
    {
      q: 'Why will the class check every route again each spring?',
      choices: ['Streets and buildings can change.', 'The map may become wet in winter.', 'Students must interview a new teacher.', 'The community center opens only in spring.'],
      answer: 'Streets and buildings can change.',
      explain: 'Why（なぜ）の設問は、理由のマーク ◁ を探します。最後の第14文は ◁{Because} で始まり、コンマまでが理由です（streets ◯{and} buildings change：道や建物は変わる）。コンマの後ろが結果（毎年春にすべての道をもう一度確かめる）。◁ が文の頭にあるときは、コンマの前が理由です。',
      paraphrase: [[[14,"streets and buildings change"],["選","Streets and buildings can change"]]],
    },
  ]),

  p_3_multilingual_town_guide: freezeQuestions([
    {
      q: 'What did the survey at the station change about the guide?',
      choices: ['It made the class choose practical information visitors needed.', 'It made the class list every famous place in town.', 'It removed all Japanese from the guide.', 'It limited the guide to restaurant prices.'],
      answer: 'It made the class choose practical information visitors needed.',
      explain: '第8文の ▷{therefore} は結果のマークです。▷ の前（第4〜7文）がアンケートで分かったこと、▷ の文が結果（practical information を選んだ）です。アンケートでは、バスの時刻や閉まる時刻が見つけにくい（第5文）、水を入れる所やごみを捨てる所を知りたい（第6文）という声がありました。第6文の 〓{Others} は「ほかの旅行者たち」です。',
      paraphrase: [[[5,"bus times and closing times were difficult to find"],[8,"practical information"],["選","practical information visitors needed"]],[[8,"chose practical information instead of listing every famous place"],["選","made the class choose practical information"]]],
    },
    {
      q: 'Why did the teams measure each walking time twice?',
      choices: ['Busy summer streets could slow a group.', 'Restaurant owners asked them to walk at night.', 'The first measurement used a wheelchair.', 'The station closed during the first test.'],
      answer: 'Busy summer streets could slow a group.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第10文 〓{They} tested the walking times twice ◁{because} busy summer streets could slow a group. の ◁ の後ろが理由です（夏のこんだ道では、グループの歩みがおそくなることがあるので）。〓{They} は第9文の Teams を指します。',
      paraphrase: [[[9,"Teams"],[10,"They"]],[[10,"tested the walking times twice"],["設","measure each walking time twice"]],[[10,"busy summer streets could slow a group"],["選","Busy summer streets could slow a group"]]],
    },
    {
      q: 'What problem did the wheelchair user find?',
      choices: ['A short route had many steps.', 'The online map could not open on a phone.', 'The guide used only difficult English.', 'The red bridge was closed every summer.'],
      answer: 'A short route had many steps.',
      explain: '第15文に 〓{One} student in a wheelchair ◯{also} found that a short route had many steps（車いすの生徒も、短い道に階段が多いと気づいた）とあります。◯{also} は付け足しのマークで、前の第14文（通りの名前だけの曲がり角を見落とした）に続く、二つ目の問題です。その結果、第16文でクラスは a longer route without steps（階段のない長めの道）を足しました。',
      paraphrase: [[["設","the wheelchair user"],[15,"One student in a wheelchair"]],[[15,"a short route had many steps"],["選","A short route had many steps"]]],
    },
    {
      q: 'Why is a code printed in the paper guide?',
      choices: ['To open the newest online map.', 'To pay restaurant owners.', 'To translate street names automatically.', 'To reserve a seat at the station.'],
      answer: 'To open the newest online map.',
      explain: '印刷版のコードは、スマートフォンで最新のオンライン地図を開くためのものです。',
      paraphrase: [[[18,"a code that opens the newest online map on a phone"],["選","To open the newest online map"]]],
    },
    {
      q: 'What did the students learn about good translation?',
      choices: ['It requires imagining what readers need, not only replacing words.', 'It should always make a walking route shorter.', 'It is complete when every place name is listed.', 'It should be written only by hotel workers.'],
      answer: 'It requires imagining what readers need, not only replacing words.',
      explain: '学んだことは最後の2文です。第20文 good translation requires more than replacing words（よい翻訳には、単語を置きかえる以上のことが要る）。第21文の 〓{It} は good translation を指し、◯{also} で「旅のそれぞれの場面で読み手が何を必要とするかを想像すること」を足しています。more than …（…だけではない）と ◯ の二つを合わせた選択肢が答えです。',
      paraphrase: [[[20,"good translation"],[21,"It"]],[[20,"requires more than replacing words"],["選","not only replacing words"]],[[21,"requires imagining what a reader needs"],["選","It requires imagining what readers need"]]],
    },
  ]),

  p_pre2_phone_free_focus: freezeQuestions([
    {
      q: 'Why did the school use a phone-free hour instead of an all-day ban?',
      choices: ['It wanted to test a limited way to protect attention.', 'It wanted students to stop contacting families.', 'It had no lockers for phones after lunch.', 'It planned to replace every phone with a new computer.'],
      answer: 'It wanted to test a limited way to protect attention.',
      explain: 'Why の設問なので、原因を探します。第2文の ▷◁{however,} の前（第1文：スマートフォンは宿題や家族との連絡に役立つ）と、後ろ（第2文：急ぎに見える通知が学習を中断させる）の両方があるので、学校は一日中の禁止ではなく（第3文 instead of banning phones all day）、1時間に限る方法を試しました。▷◁ の前だけ、後ろだけを言う選択肢は外します。',
      paraphrase: [[[3,"tested a daily phone-free hour instead of banning phones all day"],["選","test a limited way"]],[[2,"can interrupt study"],[24,"protect attention"],["選","protect attention"]]],
    },
    {
      q: 'Why did the school wait until the trial ended before revealing the comparison group?',
      choices: ['To reduce the effect of expectations on students’ reports.', 'To prevent teachers from giving reading tasks.', 'To hide emergency phone numbers from families.', 'To allow one group to use easier questions.'],
      answer: 'To reduce the effect of expectations on students’ reports.',
      explain: '理由の語（because など）がないので、指示語をたどります。第11文の 〓{This} は、直前の第10文「4週間の試行が終わるまで、比べる組を明かさなかったこと」を指します。This reduced the chance … と続くので、第11文の中身（期待だけで、生徒が自分の集中をどう答えるかが変わる可能性を小さくする）が理由です。',
      paraphrase: [[[10,"revealed the comparison group only after the four-week trial ended"],[11,"This"]],[[11,"reduced the chance that expectations alone would change how students described their focus"],["選","To reduce the effect of expectations on students’ reports"]],[[11,"how students described their focus"],["選","students’ reports"]]],
    },
    {
      q: 'What exception did the school add to the phone-free rule?',
      choices: ['Teachers could approve necessary learning tools.', 'Every student could answer messages at any time of the day.', 'Only health messages were permanently blocked.', 'Assignments no longer required steady attention in class.'],
      answer: 'Teachers could approve necessary learning tools.',
      explain: '第17文の ▷{therefore} の後ろが結果（先生が必要な学習の道具を認められるようにした）、▷ の前の第15・16文が原因です。第15文は ◁{because} の後ろ（家から健康の連絡が来る）、第16文の 〓{Others} は「ほかの生徒たち」で、翻訳や読むための道具が要る生徒。設問は「足した例外」＝結果を聞いているので、▷ の後ろで答えます。',
      paraphrase: [[["設","exception"],[17,"allowed teachers to approve necessary learning tools"],["選","Teachers could approve necessary learning tools"]],[[16,"translation or reading tools"],[17,"necessary learning tools"]]],
    },
    {
      q: 'What is the passage’s main conclusion?',
      choices: ['Reducing interruptions can help, but clear tasks and thoughtful choices are also necessary.', 'Phones are the only reason students lose attention.', 'A few more answers prove that every student learned deeply.', 'Schools should use the same permanent rule without review.'],
      answer: 'Reducing interruptions can help, but clear tasks and thoughtful choices are also necessary.',
      explain: '結論を聞く設問は、▷◁ の後ろと最後の段落を見ます。第20文の ▷◁{but} の前（通知を減らすと集中を助ける）と後ろ（分かりやすい指導の代わりにはならない）で、筆者は効果を限定しています。最後の第24文は not simply A, but B（単にAではなく、B）の形で、B（集中を守る習慣を作る）が結論です。この but は話の流れを変えないので図形は付きません。A だけを言う選択肢は、筆者の考えの半分です。',
      paraphrase: [[[20,"Reducing messages could support attention"],["選","Reducing interruptions can help"]],[[20,"it could not replace clear teaching"],[19,"If an assignment was unclear"],["選","clear tasks"]],[[22,"choose when a device helps and when it interrupts"],["選","thoughtful choices"]]],
    },
  ]),

  p_pre2plus_clothing_second_life: freezeQuestions([
    {
      q: 'Why can sending unwanted clothing overseas create a problem?',
      choices: ['It can shift disposal costs to communities that cannot use every item.', 'It always makes local clothing more expensive.', 'It prevents any item from finding a new owner.', 'It makes cotton impossible to reuse as cleaning cloths.'],
      answer: 'It can shift disposal costs to communities that cannot use every item.',
      explain: '第3文の ▷◁{but} で、寄付の限界へ向きが変わります（寄付は役立つ。▷◁ しかし、寄付された品がすべて新しい持ち主に出会うわけではない）。続く第4文が設問の答えです。Sending unwanted clothing overseas can shift disposal costs to communities that cannot use every item.（要らない服を外国へ送ると、捨てる費用を、すべては使い切れない地域へ移すことになりうる）。',
      paraphrase: [[[4,"can shift disposal costs to communities that cannot use every item"],["選","It can shift disposal costs to communities that cannot use every item"]]],
    },
    {
      q: 'What standard did volunteers use to sort the clothes?',
      choices: ['Size and condition rather than price.', 'Color and original shop rather than size.', 'Age of the owner and family income.', 'Environmental benefit alone.'],
      answer: 'Size and condition rather than price.',
      explain: '交換会では価格ではなく、サイズと状態で衣服を分類しました。',
      paraphrase: [[[7,"sorted the clothes by size and condition rather than by price"],["選","Size and condition rather than price"]]],
    },
    {
      q: 'Why was counting exchanged items alone not enough?',
      choices: ['An item has little benefit if nobody actually uses it.', 'The organizers did not know how many tables they had.', 'Every exchanged shirt replaced a new purchase.', 'Mixed materials were counted twice.'],
      answer: 'An item has little benefit if nobody actually uses it.',
      explain: '第15文が設問と同じ内容です（交換した数を数えるだけでは、答えが足りない）。理由は次の第16文で、二重下線の 〓{it} は A shirt を指します。A shirt has little environmental benefit if it remains unused in 〓{another} closet（別のたんすで使われないままなら、環境への良い点はほとんどない）。第17文の ▷{therefore} の後ろが、その結果のアンケートです。',
      paraphrase: [[[15,"Counting exchanged items alone would give an incomplete answer"],["設","counting exchanged items alone not enough"]],[[16,"A shirt has little environmental benefit if it remains unused"],["選","An item has little benefit if nobody actually uses it"]]],
    },
    {
      q: 'How did the project protect participants’ dignity?',
      choices: ['It did not require anyone to explain why they wanted low-cost clothing.', 'It separated students from neighbors at different tables.', 'It published the names of everyone who received clothing.', 'It allowed only teachers to choose items.'],
      answer: 'It did not require anyone to explain why they wanted low-cost clothing.',
      explain: '第19文の ◯{also} で、計画が考えなければならなかったこと（hygiene, personal taste, ◯{and} dignity：清潔さ・好み・尊厳）が足されます。dignity（尊厳）を守った中身は次の2文です。第20文 Nobody was required to explain why 〓{they} wanted free ◯{or} low-cost clothing（理由を説明させない）、第21文（生徒も先生も近所の人も、同じ机と同じ選び方）。',
      paraphrase: [[[20,"Nobody was required to explain why they wanted free or low-cost clothing"],["選","It did not require anyone to explain why they wanted low-cost clothing"]]],
    },
    {
      q: 'What broader responsibility does the passage identify?',
      choices: ['Along with local reuse efforts, manufacturers should make durable, repairable products.', 'Volunteers should solve every material problem alone.', 'Consumers should replace clothing whenever styles change.', 'Schools should report only successful exchanges.'],
      answer: 'Along with local reuse efforts, manufacturers should make durable, repairable products.',
      explain: '広い責任は最後の段落にあります。第23文の ◯{also} で「地元のボランティアだけでは解けない問題」が足され、第25文で Manufacturers（作る会社）が出てきます。最後の第26文の ▷◁{but} の前（二度目の生は交換と修理から始まる）をいったん認め、後ろ（〓{it} ◯{also} depends on durable design：長もちする作りにもよる）が筆者の伝えたいことです。▷◁ の前と後ろの両方を言う選択肢を選びます。',
      paraphrase: [[[26,"begins with exchange and repair"],["選","Along with local reuse efforts"]],[[25,"decide whether products can be repaired"],[26,"durable design"],["選","manufacturers should make durable, repairable products"]]],
    },
  ]),

  p_2_vertical_farming: freezeQuestions([
    {
      q: 'Why can some vertical farms use less water than field farms?',
      choices: ['They collect and reuse water.', 'They grow only during rainy seasons.', 'They transport water from distant fields.', 'They keep crops outside during storms.'],
      answer: 'They collect and reuse water.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第4文は ◁{Because} で始まり、コンマまでが理由（water is collected ◯{and} used again：水が集められ、もう一度使われる）、コンマの後ろが結果（畑の農業よりずっと少ない水で済む）。選択肢の reuse は、used again の言い換えです。',
      paraphrase: [[[4,"water is collected and used again"],["選","They collect and reuse water"]],[[4,"used again"],["選","reuse"]]],
    },
    {
      q: 'Why does the source of electricity matter?',
      choices: ['Fossil-fuel electricity may cancel some transport savings.', 'Renewable power prevents every crop from growing.', 'Electricity changes the distance between cities.', 'Field farms do not use any form of energy.'],
      answer: 'Fossil-fuel electricity may cancel some transport savings.',
      explain: '第7文の ▷◁{however,} で、良い点から限界へ向きが変わります。第8文（人工の光と冷やす仕組みは多くの電気を使う）に続き、第9文の 〓{that} electricity はその電気を指します。If 〓{that} electricity comes from fossil fuels, saved transport may not balance the extra energy use（化石燃料の電気なら、運ぶ距離を短くして節約した分は、余分に使うエネルギーとつり合わないかもしれない）。',
      paraphrase: [[[8,"large amounts of electricity"],[9,"that electricity"]],[[9,"saved transport may not balance the extra energy use"],["選","may cancel some transport savings"]],[[9,"comes from fossil fuels"],["選","Fossil-fuel electricity"]]],
    },
    {
      q: 'Which crops are currently most suitable for vertical farms?',
      choices: ['Fast-growing leafy vegetables and herbs.', 'Wheat, rice, and large fruit trees.', 'Only crops that need outdoor pollinators.', 'All crops with low value per shelf.'],
      answer: 'Fast-growing leafy vegetables and herbs.',
      explain: '第12文で、早く育つ葉物野菜やハーブが今のところ最も向いていると書かれています。',
      paraphrase: [[[12,"best suited to leafy vegetables and herbs that grow quickly"],["選","Fast-growing leafy vegetables and herbs"]],[[12,"that grow quickly"],["選","Fast-growing"]]],
    },
    {
      q: 'What should a fair comparison include?',
      choices: ['The same crop, season, destination, and full life of the system.', 'Only photographs of a new city farm.', 'Only construction cost and no social effects.', 'A city farm and an unrelated distant average.'],
      answer: 'The same crop, season, destination, and full life of the system.',
      explain: '第19文 Useful comparisons examine the whole life of a system（役に立つ比べ方は、仕組みの一生全体を調べる）がまとめで、中身が3つの文で続きます。第20・21文の 〓{They} は Useful comparisons を指し、第21文の ◯{also} で付け足し。第22文はセミコロンの前（同じ作物・同じ季節・同じ届け先の農場どうしを比べる）が公平な比べ方、後ろがしてはいけない比べ方です。',
      paraphrase: [[[19,"the whole life of a system"],["選","full life of the system"]],[[22,"the same crop for the same season and destination"],["選","The same crop, season, destination"]]],
    },
    {
      q: 'What role does the author support for vertical farming?',
      choices: ['Supplying certain crops where its measured strengths fit local needs.', 'Replacing all ordinary farms as quickly as possible.', 'Growing every crop without regard to energy cost.', 'Receiving public support without transparent evidence.'],
      answer: 'Supplying certain crops where its measured strengths fit local needs.',
      explain: '筆者が認める役目は最後の段落です。第23文で「ふつうの農業に取って代わることは、ありそうにないし、目標としてもまちがい」と打ち消し、第24文の 〓{It} may instead supply certain crops where …（その代わりに、土地が足りない・運びにくい・天気が安定しない所で、ある作物を届ける）が筆者の考え。〓{It} は Vertical farming を指します。「すべての農業に代わる」と言う選択肢は第23文と逆です。',
      paraphrase: [[[24,"supply certain crops where land is scarce, transport is difficult, or weather is unstable"],["選","Supplying certain crops where its measured strengths fit local needs"]],[[26,"its limits are measured as carefully as its promises"],["選","measured strengths"]]],
    },
  ]),

  p_pre1_dark_sky_policy: freezeQuestions([
    {
      q: 'Why would a policy treating every lamp as equally harmful lose trust?',
      choices: ['People have legitimate safety, work, and business needs for some light.', 'Every lamp produces exactly the same environmental effect.', 'Residents want all public spaces closed after sunset.', 'Researchers cannot measure brightness or energy use.'],
      answer: 'People have legitimate safety, work, and business needs for some light.',
      explain: '第12文の ▷{therefore} は結果のマークで、▷ の文が設問と同じ内容です（どの明かりも同じように害だとあつかう政策は、人々の信頼を失う）。理由は ▷ の前の3文にあります。第9文（安全についての反対）、第10文（住民は暗い歩道をこわがり、夜の勤めの人は見える道が要る）、第11文の ◯{also}（店は明かりで、開いていることを知らせる）。',
      paraphrase: [[[10,"Residents may reasonably fear darker sidewalks"],["選","legitimate safety"]],[[10,"workers may need visible routes during late shifts"],["選","work"]],[[11,"Businesses also use light to signal that a place is open"],["選","business needs for some light"]]],
    },
    {
      q: 'What does the author say is the relevant policy question?',
      choices: ['Where, how much, what color, and when light is useful.', 'Whether communities must choose complete light or complete darkness.', 'How to sell darkness only in tourist areas.', 'Which single measure can prove every policy successful.'],
      answer: 'Where, how much, what color, and when light is useful.',
      explain: '第13文で The relevant question is not …（大事な問いは、明るさか暗さかではない）と打ち消し、第14文の 〓{It}（＝大事な問い）が中身を言います。where light is needed, how much is useful, what color 〓{it} should be, ◯{and} when 〓{it} should operate（どこに要るか・どれだけが役立つか・どんな色か・いつ点けるか）。◯{and} で並ぶ四つが答えです。',
      paraphrase: [[[13,"The relevant question"],[14,"It"]],[[14,"where light is needed, how much is useful, what color it should be, and when it should operate"],["選","Where, how much, what color, and when light is useful"]]],
    },
    {
      q: 'Why do communities begin with small trials?',
      choices: ['To measure several effects and reveal trade-offs before wider rules.', 'To avoid listening to residents who work late.', 'To keep all crossings dark after the last bus.', 'To prove that tourism is the only useful goal.'],
      answer: 'To measure several effects and reveal trade-offs before wider rules.',
      explain: '第22文が設問と同じ内容です（町全体の決まりより先に、小さな試しから始める）。目的は後ろの文にあります。第24文の ▷{then} の後ろ（空の明るさ・エネルギー・交通の出来事・生き物・住民の安心をはかれる）、第25文の ▷◁{but} の後ろ（several forms of evidence can reveal trade-offs：いくつもの証拠が、何を得て何を失うかを見せる）。',
      paraphrase: [[[24,"measure sky brightness, energy use, traffic incidents, wildlife activity, and residents' reported comfort"],["選","To measure several effects"]],[[25,"several forms of evidence can reveal trade-offs"],["選","reveal trade-offs"]],[[22,"rather than immediate town-wide rules"],["選","before wider rules"]]],
    },
    {
      q: 'What principle best summarizes the author’s preferred standards?',
      choices: ['Set goals for useful light, allow justified exceptions, and keep monitoring.', 'Demand darkness for its own sake in every neighborhood.', 'Protect only places where darkness can be sold.', 'Replace equipment once and never review the results.'],
      answer: 'Set goals for useful light, allow justified exceptions, and keep monitoring.',
      explain: '筆者ののぞむ基準は最後の段落にあります。第31文（役に立つ明かりの目標を決める。暗さそのものを求めるのではない）。第32・33文の 〓{They} は The strongest standards を指し、「正当な例外を認める」、◯{also} で「見守りを求める」（◁{because} の後ろが理由）と続きます。最後の第35文の ▷{therefore} が全体のまとめです。',
      paraphrase: [[[31,"set goals for useful light"],["選","Set goals for useful light"]],[[32,"allowing justified exceptions"],["選","allow justified exceptions"]],[[33,"require monitoring"],["選","keep monitoring"]]],
    },
  ]),

  p_1_choice_architecture: freezeQuestions([
    {
      q: 'Why are choice architectures described as unavoidable?',
      choices: ['Every form, screen, and procedure must arrange alternatives somehow.', 'Researchers can remove every influence from a decision.', 'People make choices only after conscious comparison.', 'Public institutions never use defaults.'],
      answer: 'Every form, screen, and procedure must arrange alternatives somehow.',
      explain: 'Why の設問は、理由のマーク ◁ を探します。第4文 Architecture is not merely a metaphor, ◁{because} every digital screen, form, cafeteria, ◯{and} public procedure must arrange alternatives somehow. の ◁ の後ろが理由です（どの画面・書類・食堂・手続きも、選ぶものを何かの形で並べなければならない）。同じ考えが、第20文（書類はどれかの質問を先に置かなければならない）と第46文の ▷◁{but} の前（選ぶ環境はさけられない）で繰り返されます。',
      paraphrase: [[[4,"every digital screen, form, cafeteria, and public procedure must arrange alternatives somehow"],["選","Every form, screen, and procedure must arrange alternatives somehow"]],[[20,"A form must place one question before another"],[46,"Choice architecture is unavoidable"],["設","unavoidable"]]],
    },
    {
      q: 'What ethical problem does the subscription example illustrate?',
      choices: ['A formally available choice can be weakened by unequal friction.', 'Automatic renewal always improves customer autonomy.', 'Transparency makes difficult cancellation harmless.', 'Commercial designers never benefit from defaults.'],
      answer: 'A formally available choice can be weakened by unequal friction.',
      explain: '例が何を示すかを聞く設問です。第16文の ▷◁{but} の前（その判断は、よい証拠と正当な目的を映すかもしれない）をいったん認め、後ろ（〓{it} may ◯{also} serve the designer\'s interests：作る側の利益にもなりうる）が問題です。その例が第17文（for example の括弧：解約はいくつもの画面がかかり、更新は自動）。まとめは第18文で、セミコロンの前（形の上では選べる）と後ろ（実際には、手間が片方を守るように配られている）が対です。',
      paraphrase: [[[18,"Formally, customers retain a choice"],["選","A formally available choice"]],[[18,"friction has been distributed to protect one side"],["選","can be weakened by unequal friction"]],[[17,"cancellation requires several screens while renewal occurs automatically"],[18,"friction has been distributed to protect one side"]]],
    },
    {
      q: 'Why is transparency alone insufficient?',
      choices: ['Hidden or unusable information may not create awareness or remove unequal burdens.', 'People should never be told that a default was chosen.', 'Every user reads long policy documents carefully.', 'Transparency automatically provides an easy refusal.'],
      answer: 'Hidden or unusable information may not create awareness or remove unequal burdens.',
      explain: '第23文で、見えるようにすること（Transparency）が一つ目の守りとして出ます。足りない理由は3文で言われます。第25文の ▷◁{but} の後ろ（長い方針にかくれた一文は、本当の気づきを生まない）、第26文の ◯{also}（技術的に手に入る情報と、ふつうの利用者が気づいて動ける情報はちがう）、第27文（見えるようにしただけでは、いちばん余力のない人に繰り返し手間をかける仕組みは直らない）。',
      paraphrase: [[[25,"a sentence hidden in a long policy does not create meaningful awareness"],["選","Hidden or unusable information may not create awareness"]],[[27,"imposes repeated effort on the people least able to provide it"],["選","remove unequal burdens"]],[[26,"information that is technically available"],["選","unusable information"]]],
    },
    {
      q: 'Which set of conditions makes choice architecture ethically defensible according to the author?',
      choices: ['A legitimate goal, real exit, distribution review, limited data, and revision.', 'Maximum convenience with no review or public challenge.', 'A strong default that vulnerable minorities cannot refuse.', 'Commercial benefit, hidden burdens, and permanent data collection.'],
      answer: 'A legitimate goal, real exit, distribution review, limited data, and revision.',
      explain: '条件は最後の段落にまとまっています。第46文の ▷◁{but} の前（選ぶ環境そのものはさけられない）、後ろ（どの作りにするかは、さけられないものではない）。第47文が条件の並びで、◯{and} で五つ（正当な目的を追う・本当の出口を残す・分かれ方を調べる・データを限る・見直しに開く）。この五つは、前の段落の守り（第28文の断れること、第32文の分配、第35文のデータ、第36文の見直し）の言い換えです。',
      paraphrase: [[[47,"pursues a legitimate goal, preserves a real exit, examines distribution, limits data, and remains open to revision"],["選","A legitimate goal, real exit, distribution review, limited data, and revision"]],[[28,"easy and genuine refusal"],[47,"a real exit"]],[[36,"should not become permanent without review"],[47,"remains open to revision"]]],
    },
  ]),
})
