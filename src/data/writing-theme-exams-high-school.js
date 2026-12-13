// 英作文のテーマ別（高校入試の9題）の問題文を、もとにした入試の問題冊子のとおりの並びで持つ
// （requests/2026-12-12-writing-real-exam.json）。
// - 指示・条件・問いの文は冊子のとおり。設問の番号と下線の番号も冊子のまま残す（ほかの小問は省いた）。
// - 会話・発表・広告・記事などの資料は使う権利がないので、答えに使う事実・長さ・難しさをそろえた書き下ろし（adapted: true）。
//   省いた小問の空所は、正しい語句を入れた文にした。出典の行は画面に出さない。
// - 書き方：[[③|英文]] は番号つきの下線、[[~|英文]] は波線、*語 は注のある語。
// 冊子の読んだ記録は docs/audits/writing-theme-exam-basis.json の items[].exam。

const NAGANO_RULE = '（書き直す前の文は消した）'
const NAGANO_RULE_NEW = '（書き直す前の文は消した）'

export const HIGH_SCHOOL_THEME_EXAMS = {
  wt_5_important_thing: {
    part: '【問 4】',
    adapted: true,
    blocks: [
      { t: 'text', text: '各問いに答えなさい。' },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        paras: [
          '（書き直す前の文は消した）',
          '（書き直す前の文は消した）',
          '（書き直す前の文は消した）',
          '（書き直す前の文は消した）',
        ],
      },
      { t: 'notes', items: [['tsukumogami', '付喪神（長く使われた道具に宿るとされる魂）'], ['toy', 'おもちゃ'], ['volunteer(s)', 'ボランティア'], ['value', '大切にする'], ['tool ghost(s)', '道具のおばけ'], ['spirit(s)', '魂']] },
      { t: 'ask', text: `（書き直す前の文は消した）` },
    ],
  },

  wt_5_best_season: {
    part: '2 (6)',
    adapted: false,
    blocks: [
      { t: 'ask', text: '（書き直す前の文は消した）' },
      { t: 'chat', lines: [['（書き直す前の文は消した）', '（書き直す前の文は消した）'], ['Riko', 'All right. ［　　　　　　　　　　］']] },
    ],
  },

  wt_5_local_food: {
    part: '3',
    adapted: true,
    blocks: [
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: '【知美さんの発表】',
        paras: [
          'Hello, everyone. Do you ever think about the food on your table? Where was it grown, and how did it get to you? I believe that food is closely connected to the environment.',
          'Please look at Graph 1. Only 37% of the food we eat is produced in Japan. This means that more than 60% of our food comes from other countries. I was surprised, but my breakfast this morning showed me that it is true. I had rice, grilled fish, and miso soup with tofu. The rice came from a Japanese farm, but the fish came from the sea near another country. Miso and tofu are made from soybeans, and most of the soybeans were brought from abroad. My breakfast was traditional Japanese food, but it came from all over the world.',
          'Next, look at Graph 2. It shows *food mileage. Food mileage is found by *multiplying the *weight of food by the *distance it travels, so it tells us how much *fuel is used to carry food. Japan’s food mileage is much higher than the other countries’ in the graph, because Japan buys a lot of food from faraway countries. Burning a lot of fuel is bad for the environment. When we buy *locally produced food, less fuel is needed. I think that is one good way to protect the environment.',
          'There is one more problem. Many people around the world are hungry, but Japan throws away more than six million tons of food every year. Graph 3 shows that almost half of the food waste comes from our homes. Last week, I found some food in our *refrigerator that was too old to eat, and I had to throw it away. I felt very sorry. Let’s buy only the food we are going to eat.',
          'Food is very important in our lives. When we pay attention to what we eat each day, we may find ways to solve environmental problems. What do you think? Thank you.',
        ],
      },
      { t: 'notes', items: [['food mileage', 'フード・マイレージ（単位は t・km（トン・キロメートル））'], ['multiplying', 'multiply（かける）の ing 形'], ['weight', '重さ'], ['distance', '距離'], ['fuel', '燃料'], ['locally produced food', '地元でつくられた食べ物'], ['refrigerator', '冷蔵庫']] },
      {
        t: 'figures',
        title: '【知美さんの発表資料】',
        items: [
          { title: '[Graph 1] Japan’s Food Self-Sufficiency Rate', rows: [['Food Produced in Japan', '37%'], ['Food Imported from Other Countries', '63%']] },
          { title: '[Graph 2] Food Mileage (Food Mileage = Weight × Distance)', unit: '単位は千億 t・km', rows: [['Japan', '9.0'], ['Korea', '3.2'], ['the U.S.', '3.0'], ['the U.K.', '1.9'], ['Germany', '1.7'], ['France', '1.0']] },
          { title: '[Graph 3] Food Waste in Japan', rows: [['Waste from Industry', '52%'], ['Waste from Home', '48%']] },
        ],
      },
      {
        t: 'passage',
        title: '【健太さんの感想】',
        paras: [
          '（書き直す前の文は消した）',
        ],
      },
      { t: 'ask', text: '（書き直す前の文は消した）' },
      { t: 'starters', items: ['I agree', 'I disagree'] },
    ],
  },

  wt_4_movies: {
    part: '4',
    adapted: false,
    blocks: [
      { t: 'text', text: '次の問いに答えなさい。' },
      { t: 'ask', text: '（書き直す前の文は消した）' },
      { t: 'passage', title: '【ジョーンズ先生の問いかけ】', paras: ['（書き直す前の文は消した）'] },
    ],
  },

  wt_4_photo_place: {
    part: '4',
    adapted: false,
    blocks: [
      { t: 'text', text: '次の問いに答えなさい。' },
      { t: 'ask', text: '（書き直す前の文は消した）' },
      { t: 'passage', title: '【グリーン先生の問いかけ】', paras: ['（書き直す前の文は消した）'] },
    ],
  },

  wt_4_festival_ad: {
    part: '【問 3】',
    adapted: true,
    blocks: [
      { t: 'text', text: '（書き直す前の文は消した）' },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        numbered: true,
        paras: [
          'Have you ever heard of the Shirone Giant Kite Battle? It is a festival that people in the Shirone area of Niigata City have loved for many years. It means a lot to me, and I want it to continue for a long time. Let me tell you about it.',
          'Two teams stand on *opposite *banks of a river, and each team flies its own kite. Flying a huge kite together with your team is really exciting. The teams make their kites *tangle and fall into the river. Then they pull the *ropes as in a game of *tug-of-war. A team wins when the other team’s rope is cut.',
          'All the kites at this festival are made by hand. Each big kite measures about five meters across and seven meters from top to bottom, so it takes a lot of work to build one. People spend a lot of time getting ready for the festival, which lasts five days.',
          'I really enjoy flying kites with my friends at the festival. Visitors can also fly the kites and pull the ropes with us. I believe that the festival can make all of us one big team.',
        ],
      },
      { t: 'notes', items: [['opposite', '反対側の'], ['bank(s)', '岸'], ['tangle', '絡ませる'], ['rope(s)', 'ロープ'], ['tug-of-war', '綱引き']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      { t: 'passage', paras: ['（書き直す前の文は消した）'] },
      { t: 'ask', text: `（書き直す前の文は消した）` },
    ],
  },

  wt_3_tour_choice: {
    part: '【問 3】',
    adapted: true,
    blocks: [
      { t: 'text', text: '（書き直す前の文は消した）' },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'chat',
        lines: [
          ['Yui', 'What can we do to make the tour more *memorable for the *Australian students?'],
          ['Mr. Brown', 'Good question. They will be glad if they can learn about the history of our city. It is also important for them to see how local people live. You live in this city and know it well, so try to tell them about these things in English. Your English doesn’t need to be perfect.'],
        ],
      },
      { t: 'notes', items: [['memorable', '記憶に残る'], ['Australian', 'オーストラリアの']] },
      {
        t: 'ads',
        title: '広告',
        items: [
          { title: 'City Bus Tour', lines: ['Visit the old temple and enjoy Japanese green tea!', 'Time : 9:30 a.m. – 11:30 a.m. / 1:30 p.m. – 3:30 p.m.', 'Place : The bus leaves from City Hall.'] },
          { title: 'Enjoy Our *Farm Tour!', lines: ['Pick fruit, and local farmers will show you how to make jam with it!', 'Time : 10:00 a.m. – 11:50 a.m. / 2:00 p.m. – 3:50 p.m.', 'Place : Nagano Fruit Farm'] },
        ],
      },
      { t: 'notes', items: [['Farm', '農場']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        paras: [
          'A month ago, I traveled to a small town in Japan and went to see its shrine. The *building stood among many green trees, and it was a beautiful sight.',
          'Walking around the shrine was a pleasant experience. However, the shrine’s *information board was written only in Japanese, so I could not learn anything about its history.',
          'I hope that the shrine will explain its history in more languages for visitors from abroad. When we know the history of a place, our visit there becomes a good memory.',
        ],
      },
      { t: 'notes', items: [['building', '建物'], ['information board', '案内板']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        paras: [
          'A report shows that more and more foreign tourists are coming to Japan. Most of them stay in big cities and visit the famous places there. Our company, however, offers tours of small towns for foreign tourists.',
          'What makes our tours special is the *chance they give tourists to talk with people who live in the town. For example, at a local restaurant, tourists listen to Japanese *folk songs sung by the people of the town. After that, the tourists often sing songs from their own countries, too. By singing together, the tourists and the local people learn about each other’s cultures. Tours like this are popular with foreign tourists.',
          'We want foreign tourists to understand how local people live by talking with them. For this, we need *guides who connect the tourists and the local people. This does not mean that our guides must speak foreign languages. What matters most is that the guides understand what the tourists want to know and what the local people want to share.',
          'We hope that foreign tourists will learn about life in small towns and make good memories by talking with local people.',
        ],
      },
      { t: 'notes', items: [['attraction(s)', '魅力'], ['chance', '機会'], ['folk song(s)', '民謡'], ['guide(s)', '案内人']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'chat',
        lines: [
          ['Yui', 'Mr. Brown said that having the chance to learn about our city’s history and our lives was good for the Australian students. How do you like the two tours I found?'],
          ['Mai', 'They both look good. There may be no English sign at our city’s temple, so we need to practice English to explain the temple to the Australian students ourselves.'],
          ['（書き直す前の文は消した）', '（書き直す前の文は消した）'],
        ],
      },
      { t: 'ask', text: `（書き直す前の文は消した）` },
    ],
  },

  wt_3_washi: {
    part: '【問 3】',
    adapted: true,
    blocks: [
      { t: 'text', text: '（書き直す前の文は消した）' },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: 'Have You Ever Worn Washi?',
        paras: [
          'Washi is traditional Japanese paper, and people have used it in many ways for a long time. Our company makes comfortable *socks and T-shirts from washi.',
          'Washi clothes are getting more popular. Many athletes have tried them, and an astronaut even wore washi socks in *space.',
          'Clothes made with washi are light and dry quickly, so they feel good to wear, especially in summer. Please try our washi clothes and feel how comfortable they are.',
        ],
      },
      { t: 'notes', items: [['sock(s)', '靴下'], ['space', '宇宙']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        paras: [
          'Old paintings and *documents teach us about the past, so we must take care of them. When they are damaged, they are *restored, and washi plays a big part in this work. There are many reasons for this, but I will tell you about two of them.',
          'First, washi is strong. Paintings and documents restored with washi can last for many years. In Japan, there are still documents on washi that were written more than 1,000 years ago.',
          'Second, some kinds of washi are very *thin. We sometimes put thin washi over a painting or the *letters on a document. Even then, people can still see the painting and read the letters through it.',
          'For these reasons, washi is necessary for restoring paintings and documents. I hope many people will understand that we cannot do our work without it.',
        ],
      },
      { t: 'notes', items: [['document(s)', '文書'], ['restored ← restore', '修復する'], ['thin', '薄い'], ['letter(s)', '文字']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: 'Living with Washi',
        paras: [
          'A report says that fewer and fewer people in Japan use washi. Still, washi is a valuable part of Japan’s culture.',
          'Here, I will introduce two people from abroad, James and Alex. Both of them live in Japan and use washi in their everyday lives. I asked them what they like about washi. Here are their answers:',
          '・The *fibers of the plant that you can see in washi（James）\n・A *texture that is different from paper in Europe（Alex）',
          'For a few years, James has kept a washi *book jacket on his books, and he likes to look closely at the fibers in it. Alex takes shodo lessons. When he writes with a *writing brush, he enjoys how washi feels, which is not like any paper he used in Europe.',
          'I hope you will use washi in your daily life, too. If you do, I am sure you will find its good points.',
        ],
      },
      { t: 'notes', items: [['fiber(s)', '繊維'], ['texture', '質感'], ['book jacket(s)', 'ブックカバー'], ['writing brush', '筆']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'chat',
        lines: [
          ['Sae', 'The main message of this article is that using washi is the best way to discover what is good about it. I want to use washi together with the students from France.'],
          ['Aki', 'Good idea, Sae. How about making book jackets out of washi with them?'],
          ['Shun', 'Using washi can be a good experience. How about trying shodo on washi?'],
          ['（書き直す前の文は消した）', '（書き直す前の文は消した）'],
        ],
      },
      { t: 'ask', text: `（書き直す前の文は消した）` },
    ],
  },

  wt_3_packages: {
    part: '【問 4】',
    adapted: true,
    blocks: [
      { t: 'text', text: '各問いに答えなさい。' },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: '〔投書〕',
        paras: [
          'How do you get your *packages?',
          'Most of us get packages at home. When we are out, *delivery drivers leave a *delivery notice, and we use it to ask for *re-delivery. I hear that a lot of people use this re-delivery system. Because of so many re-deliveries, delivery drivers have become busier. What can we do about this problem?',
          'In my opinion, asking for re-delivery is not a good idea. I hope to be someone who makes delivery drivers’ work easier.（Kumi, Tokyo, Junior high school student）',
        ],
      },
      {
        t: 'chat',
        lines: [
          ['Ms. Lee', 'What is the problem Kumi writes about in her newspaper letter?'],
          ['Kai', 'She says that so many re-deliveries are making delivery drivers’ work harder.'],
          ['Ms. Lee', 'Yes. In this class, let’s think about what we can do.'],
        ],
      },
      { t: 'notes', items: [['package(s)', '荷物'], ['delivery driver(s)', '宅配ドライバー'], ['delivery notice', '不在連絡票'], ['re-delivery（re-deliveries）', '再配達']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: '〔ウェブサイト 1 〕',
        paras: [
          'Twice every year, the Japanese *government looks at the *rate of re-deliveries. When re-deliveries *increase, delivery drivers have to work more. The government’s goal is a rate of about 7.5%. The rate went down once, but it is *slowly going up again.',
        ],
      },
      {
        t: 'figures',
        items: [
          { title: '宅配便の再配達率（％）', rows: [['2017.10', '15.5'], ['2018.4', '15.0'], ['2018.10', '15.2'], ['2019.4', '16.0'], ['2019.10', '15.0'], ['2020.4', '8.5'], ['2020.10', '11.4'], ['2021.4', '11.2'], ['2021.10', '11.9']] },
        ],
      },
      {
        t: 'chat',
        lines: [
          ['Kai', 'I think delivery drivers often visit the same *customers again and again. It *wastes their time. What can we do to reach the goal?'],
          ['Chie', 'I don’t want to make trouble for delivery drivers, so I’ll be at home to get my packages.'],
          ['May', 'I see, but I can’t always be at home. How can I get my packages without asking for re-delivery?'],
        ],
      },
      { t: 'notes', items: [['government', '政府'], ['rate', '比率'], ['increase', '増加する'], ['slowly', '徐々に'], ['customer(s)', '客'], ['waste(s)', '無駄にする']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'passage',
        title: '〔ウェブサイト 2 〕 Get Your Packages at Delivery Lockers *for Free!',
        paras: [
          'You can find delivery lockers in many places, such as stations, supermarkets, and *drug stores. Delivery drivers put your packages in a locker. If you choose a locker when you order something online, a *password is sent to you. Open the locker with it and pick up your packages *within three days.',
        ],
      },
      {
        t: 'chat',
        lines: [
          ['Chie', 'Delivery drivers only need to visit the lockers, so I think their job will be easier.'],
          ['May', 'Customers can pick the most convenient locker, and they can stop by at any time that suits them. So the lockers are good for customers, too.'],
          ['Kai', 'You’re right. Ms. Lee, Chie and May want many people to use the lockers, because both drivers and customers can benefit from them.'],
          ['Ms. Lee', 'I see. These lockers are very useful. Do you want to try them?'],
          ['May', 'Yes, but there are not enough lockers near us, so we need more. Also, I want to know how much I pay to use the lockers, because this website doesn’t say.'],
        ],
      },
      { t: 'notes', items: [['for Free', '無料で'], ['drug store(s)', 'ドラッグストア'], ['password', 'パスワード'], ['within', '〜以内で']] },
      { t: 'text', text: '（書き直す前の文は消した）' },
      {
        t: 'chat',
        lines: [
          ['Chie', 'We learned about delivery lockers. They are good for both delivery drivers and customers.'],
          ['Ms. Lee', 'Thank you, Chie. Do you remember Kumi’s newspaper letter? One delivery driver read her idea and wrote a letter to her. He said, “It is hard to work when I don’t know about the re-delivery.” If we could tell him when we will be at home, he could bring our packages easily.'],
          ['Kai', 'Without that information, he must go back to the same house again and again, and the rate will stay high. So we should tell our re-delivery plan to delivery drivers. I didn’t do that before. Now I know what I should do for delivery drivers.'],
          ['May', 'Now I know several ways to receive packages, and I’ll pick the one that fits each time.'],
          ['（書き直す前の文は消した）', '（書き直す前の文は消した）'],
        ],
      },
      { t: 'ask', text: `（書き直す前の文は消した）` },
    ],
  },
}
