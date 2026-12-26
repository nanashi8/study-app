// 英作文のテーマ別（大学入試を参考にした12題）の問題文。作りと書き方は writing-theme-exams-high-school.js と同じで、
// 読む本文・指示・条件・問いの英文は全部このアプリの書き下ろし。入試から参考にしたのは、テーマ・問う内容・語数の条件だけ。

const PASSAGE_LEAD = '次の英文を読んで、最後の問いに英語で答えなさい。＊のついた語の意味は、英文のあとの注にある。'
const OWN_WORDS = 'Use your own words instead of copying the text.'
const ARTICLE_ANSWER = 'Answer the question in English. The words and ideas in the text may help you, but do not copy whole sentences.'
const COUNT_RULE = 'コンマなどの符号は語数に入れず、don’t のような短縮形は1語と数える。'

export const UNIVERSITY_THEME_EXAMS = {
  wt_pre2_sustainable_travel: {
    adapted: true,
    blocks: [
      { t: 'text', text: PASSAGE_LEAD },
      {
        t: 'passage',
        title: 'Eight Ways to Travel More Sustainably',
        paras: [
          'Travel is one of the great joys of life, but it has a cost for the planet. A study published in 2018 found that tourism produces about 8% of the world’s greenhouse gas emissions, once flights, hotels, food, and shopping are all counted. Many of us try hard to live green lives at home, yet we often forget those habits the moment we go on holiday. The following eight principles can help travelers lower their impact without giving up the pleasure of seeing the world.',
          '(I) Travel Slow. Instead of taking many short trips, take fewer and longer ones. A long stay in one area lets you use trains and buses, get to know a place deeply, and spend your money with local people. Every flight you skip makes a real difference.',
          '(II) Fly Smart. When you must fly, choose direct flights, because take-offs and landings burn the most fuel. Some airlines also let passengers pay a little extra to *offset the emissions of their flight, for example by supporting forest projects.',
          '(III) Be Mindful What You Pack. A lighter bag means a lighter plane. Leave behind things you will not use, and carry a refillable bottle, a shopping bag, and your own cup so that you do not need *throwaway items on the road.',
          '(IV) Stay Green. Look for hotels that save water and energy, or for *certified eco-lodges. Be careful, though: some companies only claim to be green in their advertising, a practice known as *greenwashing. Ask hosts what they actually do. Small family-run guesthouses and homestays are often a better choice than huge resorts.',
          '(V) Reduce, Reuse, Recycle. Recycling rules differ from place to place, and some destinations have few recycling facilities. Find out how to sort your trash, and if there is nowhere to recycle, consider carrying your bottles and cans until you find a place that can take them.',
          '(VI) Support the Local Community. Eat at locally owned restaurants, try dishes made with local ingredients, and buy souvenirs from local *artisans rather than from *mass-market chains. That way, more of your money stays with the people who live there.',
          '(VII) Protect Endangered Species. Never buy products made from *endangered animals or plants, and avoid attractions that let tourists hold or ride wild animals. Animals kept for photos and shows rarely live healthy lives.',
          '(VIII) Leave No Trace. Stay on marked paths, take your trash home, and leave natural places as you found them. When you *snorkel, do not touch the coral or feed the fish, because even small actions can harm a fragile *ecosystem.',
          'None of these principles is difficult on its own, but following all of them takes planning. The good news is that a trip planned with care is often more relaxing and more memorable, too.',
        ],
      },
      { t: 'notes', items: [['offset', '埋め合わせる'], ['throwaway', '使い捨てのもの'], ['certified', '公認の'], ['greenwashing', 'うわべだけ環境に配慮しているように見せること'], ['artisans', '職人'], ['mass-market', '大量販売向けの'], ['endangered', '絶滅危惧種の'], ['snorkel', 'シュノーケルで泳ぐ'], ['ecosystem', '生態系']] },
      { t: 'ask', text: `Answer the question in 60 words or less. ${OWN_WORDS}` },
      { t: 'question', text: 'What could be difficult for travelers who try to follow the principles of sustainable tourism?' },
    ],
  },

  wt_pre2_alcohol_guideline: {
    adapted: true,
    blocks: [
      { t: 'text', text: PASSAGE_LEAD },
      {
        t: 'passage',
        title: 'Is Any Amount of Alcohol Good for Us?',
        paras: [
          'For many years, people heard that a glass of wine a day might be good for the heart. More and more scientists now say that this idea was wrong. Drinking alcohol raises the risk of several serious diseases, including some kinds of cancer, liver disease, and high blood pressure, and the risk grows with every drink.',
          'Why did people believe that a little alcohol was healthy? Researchers point out that many of the older studies were *flawed. Some compared drinkers with non-drinkers without asking why the non-drinkers did not drink. In fact, many people stop drinking because they are already sick, so the non-drinkers looked less healthy than they really were. Other studies mostly followed older people, who had already lived through the years when drinking does the most harm. When these problems are corrected, the benefits of moderate drinking mostly disappear.',
          'Advice about drinking differs from country to country. In the United States, the national guideline says that men should have no more than two drinks a day and women no more than one. In 2020, a group of experts advising the government suggested lowering the limit for men to one drink a day, but the final guideline did not include this change. Canada, on the other hand, now tells people that drinking no more than two drinks a week keeps the risk low.',
          'Part of the problem is that people often do not know how much they are drinking. In the United States, “one drink” means about 14 grams of pure alcohol. That is a small can of beer, a small glass of wine, or a tiny glass of *hard alcohol. Many glasses that people use at home or in restaurants hold much more than that, so one glass may really be two drinks.',
          'Experts agree on one simple message: when it comes to alcohol, less is better, and none is best for health.',
        ],
      },
      { t: 'notes', items: [['flawed', '欠陥のある'], ['hard alcohol', '蒸留酒（ウイスキーなど）']] },
      { t: 'ask', text: `Answer the question in 50 words or less. ${OWN_WORDS}` },
      { t: 'question', text: 'Imagine that you are on a committee that makes rules about drinking. What rule would help people drink less alcohol? Give at least one idea and explain it.' },
    ],
  },

  wt_pre2_technology_japan: {
    adapted: true,
    blocks: [
      { t: 'text', text: PASSAGE_LEAD },
      {
        t: 'passage',
        title: 'Who Leads the World in Technology?',
        paras: [
          'For decades, people around the world looked to the United States and Japan as the leaders of high technology. In the 1980s, Japanese companies were famous for cars, cameras, and electronics, and researchers began to use the phrase “the next Japan” for any country that seemed ready to become the next great maker and seller of high-tech products.',
          'In 2008, a team at the Georgia Institute of Technology published a study that surprised many readers. The team had followed 33 countries for many years, using data such as their national plans for technology, their *infrastructure for research, their factories, and the number of their scientists and engineers. Its conclusion was that China’s technological standing had moved past that of the United States.',
          'China’s rise had been fast. About fifteen years earlier, it was far from the top of the list. Then the country spent heavily on education, built new factories, and became a major exporter of high-tech goods. Researchers also noted that Chinese scientists were publishing a growing number of papers in new fields such as nanotechnology.',
          'Meanwhile, the positions of most other industrialized countries changed only a little. Japan stayed strong in many areas, but it no longer stood clearly at the front. One member of the team warned that the United States would find it hard to train scientists and engineers much better than it already did, but very easy to fall behind.',
          'The study showed that technological leadership is never permanent. Countries that want to stay at the top must keep investing in people, research, and new ideas, and they must find products and services that the rest of the world needs.',
        ],
      },
      { t: 'notes', items: [['infrastructure', '基盤']] },
      { t: 'ask', text: `Answer the question in 60 words or less. ${OWN_WORDS}` },
      { t: 'question', text: 'From a young person’s point of view, what product or service could make Japan a leader in technology again?' },
    ],
  },

  wt_2_slurping_noodles: {
    adapted: true,
    blocks: [
      { t: 'text', text: 'Read this article first.' },
      {
        t: 'passage',
        paras: [
          'The word “noodle harassment” describes the feeling that noisy *slurping of noodles is unpleasant or even stressful for people nearby. In many Western countries, eating noodles noisily is seen as bad manners, and some people even compare it to harassment. The expression is said to have spread in 2016, after a social media user claimed that noodle harassment exists in Japan and various media began to use the term.',
          'A Japanese TV program once took up this topic. When the program let visitors from abroad watch people eating ramen, many of them said the noise was rude, and others reacted badly as well. One guest on the show, however, said that slurping belongs to Japan’s food culture, so there is no need for Japanese diners to hold back because foreigners are watching. Slurping has a long history in Japan, and some people trace it back to the Edo period. In rakugo, a traditional form of comic storytelling, a performer may eat imaginary hot soba noodles with a folding fan used as chopsticks, and audiences praise the performer who makes the most realistic slurping sound. This shows that, in Japanese culture, eating noodles in this way can be seen as something good.',
          'Slurping also has practical advantages. When we slurp, air moves through both the mouth and the nose, so we can sense the smell of the food more strongly. Smell plays a large part in how we taste, so slurping makes the noodles more flavorful, much as wine tasters draw air into their mouths to bring out a wine’s flavor. Slurping also cools the noodles. On their short trip through the air, the noodles lose a little heat, so people are less likely to burn their mouths. This is especially helpful with very hot dishes such as ramen. Finally, the rhythm and sound of slurping may help people focus on their meal and enjoy it more.',
          'Japan now welcomes an enormous number of foreign tourists, and at some famous sightseeing spots there may be more visitors from abroad than Japanese people. In places like these, it is worth thinking again about what slurping noodles means.',
        ],
      },
      { t: 'notes', items: [['slurping', '（麺類などを）すすること']] },
      { t: 'ask', text: ARTICLE_ANSWER },
      { t: 'question', text: 'Imagine that a visitor from abroad is sitting next to you at a ramen or soba shop in Japan. Is it a problem if you slurp your noodles? Explain your idea in one paragraph of 70-100 words.' },
    ],
  },

  wt_2_inbound_tourism: {
    adapted: true,
    blocks: [
      { t: 'text', text: 'Read this article first.' },
      {
        t: 'passage',
        paras: [
          'The COVID-19 pandemic stopped international tourism almost everywhere. Now that the pandemic is over and the industry is recovering, people who could not travel for years are traveling again, and the number of tourists is growing fast. Popular destinations welcome this return because it helps them make up for the money they lost. At the same time, rapid growth can bring too many visitors to famous places, a problem known as overtourism, and it can make those places difficult to manage in a sustainable way.',
          'For Japan, tourists from abroad are an important way to bring new life to the economy. In March 2024, Japan received 3.08 million foreign visitors in a single month, breaking the old record of 2.99 million set in July 2019. On average, one visitor spent about 210,000 yen per trip, and in 2023 the spending of foreign tourists in Japan reached 5.3 trillion yen. This spending can also lead to better roads, transportation, and other facilities in the areas they visit. The government expects tourism to create more jobs, and it hopes that digital technology will help regions with too few workers to serve visitors well. New types of travel, such as eco-tourism and food tourism, are also showing visitors the charm of less famous places, which may help keep young people from leaving the countryside. For these reasons, the government aims to welcome far more visitors in the coming years.',
          'However, not everyone welcomes this push. In many places, the number of visitors has grown faster than local facilities can handle. Local governments and businesses have had to find ways to limit the number of tourists in order to protect nature and cultural heritage. The return of tourists has also affected the daily lives of people who live in famous tourist spots. In Kyoto, the city closed some private streets in the Gion district to tourists after geishas were repeatedly followed and photographed. In Kamakura, crowds of tourists taking photos near a railroad crossing have blocked traffic and made it hard for local people to get to work and school.',
          'Tourism can help a country’s economy recover after the pandemic. Even so, the government must find a balance between developing tourism and protecting the quality of life of local people. Tourism should grow without harming the society, culture, and environment of the country.',
        ],
      },
      { t: 'ask', text: ARTICLE_ANSWER },
      { t: 'question', text: 'The Japanese government wants more tourists to come from abroad. Do you support this plan? Write your opinion in 70-100 words, and give reasons or examples.' },
    ],
  },

  wt_2_better_world: {
    adapted: true,
    blocks: [
      { t: 'question', text: 'What is one thing that would make the world better for everyone? Write one paragraph in English. Start with your main idea, support it with reasons or examples, and end with a closing sentence.' },
      { t: 'conditions', items: ['80語以上100語以内で書くこと。', COUNT_RULE] },
    ],
  },

  wt_pre1_ai_imagination: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'AI（人工知能）を使う人が増えると、人間の想像力は豊かになるだろうか、それとも貧しくなるだろうか。[[|どちらかの立場を選び]]、読む人が納得できるように、理由をつけて英語で書きなさい。次の条件を守ること。' },
      { t: 'conditions', items: ['はじめに自分の立場を示し、次に理由や例で支え、最後に全体をまとめること。', '80語以上100語以内で書くこと。', COUNT_RULE] },
    ],
  },

  wt_pre1_politeness_rule: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'Read the topic and write 120-150 words in English.' },
      {
        t: 'question',
        text: 'A hospital in the United States once asked its staff to follow two easy rules about greeting people. When someone was about three meters away, the staff looked at the person and smiled. When the person came closer, they said “hello.” After that, the patients felt happier with the hospital.\nWhat rule about being polite would make your school or club a better place? Choose one or more rules and explain them in detail.',
      },
    ],
  },

  wt_pre1_interesting_lesson: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'Read the topic and write 120-150 words in English.' },
      { t: 'question', text: 'Think about the subjects you have studied in high school. Which lesson taught you something really interesting? Explain what you learned and why it interested you. Choose something from your classes, not from your club. Write clearly so that people who have never studied the subject can understand you.' },
    ],
  },

  wt_1_challenge_person: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'Read the topic and write 120-150 words in English.' },
      { t: 'question', text: 'Choose a person who faced a great difficulty in life, and write about that person. Do not write about yourself. You can choose a famous person or someone around you, from any country and any time.\nFirst, introduce the person in a few words. Then, explain the difficulty in detail and how the person got over it.' },
    ],
  },

  wt_1_young_politics: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'Read the topic and write 120-150 words in English.' },
      {
        t: 'question',
        text: 'When people live together in a town or a country, they have to decide many things as a group. That is the work of politics, so it touches everyone’s life. Even so, many young people in Japan show little interest in it. Some find it dull, and others do not trust politicians.\nWhy do so many young people feel this way, and how could we change the situation?',
      },
      { t: 'conditions', lead: 'Write one or two short paragraphs with these two points:', items: ['(1) one main reason for the low interest in politics among young people', '(2) one way to solve that problem and bring more young people into politics'] },
      { t: 'text', text: 'Support your opinion with details or examples.' },
    ],
  },

  wt_1_business_npo: {
    adapted: true,
    blocks: [
      { t: 'ask', text: 'Read the topic and write 120-150 words in English.' },
      { t: 'question', text: 'If you could start a business or an NPO (non-profit organization), which would you start, and what would it do? Explain why people need it.\nChoose only one of the two, a business or an NPO, and do not write about both.' },
    ],
  },
}
