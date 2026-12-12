// 英作文のテーマ別（大学入試の12題）の問題文を、もとにした入試の問題冊子のとおりの並びで持つ
// （requests/2026-12-12-writing-real-exam.json）。書き方は writing-theme-exams-high-school.js と同じ。
// - 問いと条件の文は冊子のとおり。
// - 読む本文は使う権利がないので書き下ろし（adapted: true）。名古屋市立大学の問題1は、公開の冊子でも本文が
//   載っていない（著作権の関係で非掲載）ので、出典の題と小問・注から分かる事実だけをもとに一から書いた。
//   北海道大学の本文は、答えに使う事実（数字・例）をそろえて書き直した。
// - 小問 A・B や読解の設問は省き、英作文の設問だけを残した。前置きの「questions A to C」はそれに合わせた。

const NCU_LEAD = '次の英語の文章を読み，下記の設問に答えなさい。なお，＊のついている語（句）については，文末の（注）を参照しなさい。'
const NCU_TAIL = 'Be sure not to copy directly from the text. This question is testing your skills to think and express your ideas using English.'
const HOKUDAI_ANSWER = 'Answer the question below in English. You may use words and ideas from the text, but you must not copy complete sentences.'
const KYOTO_COUNT = '解答欄の各下線部分の上に単語 1 語を記入すること。カンマ（，）等の記号は，その直前の語と同じ下線に含めることとし，1 語と数えない。短縮形（例：don’t）は 1 語と数える。'

export const UNIVERSITY_THEME_EXAMS = {
  wt_pre2_sustainable_travel: {
    part: '問題 1',
    adapted: true,
    blocks: [
      { t: 'text', text: NCU_LEAD },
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
      { t: 'ask', text: `設問 6 Write a response to the following question within 60 words. ${NCU_TAIL}` },
      { t: 'question', text: 'In your opinion, what might be challenging about implementing sustainable tourism principles when you travel?' },
    ],
  },

  wt_pre2_alcohol_guideline: {
    part: '問題 1',
    adapted: true,
    blocks: [
      { t: 'text', text: NCU_LEAD },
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
      { t: 'ask', text: `設問 7 Write a response to the following question within 50 words. ${NCU_TAIL}` },
      { t: 'question', text: 'If you were a member of the alcohol advisory committee, what guideline(s) would you propose to limit alcohol intake? Propose one or more idea(s) and explain.' },
    ],
  },

  wt_pre2_technology_japan: {
    part: '問題 1',
    adapted: true,
    blocks: [
      { t: 'text', text: NCU_LEAD },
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
      { t: 'ask', text: `設問 6 Write a response to the following question within 60 words. ${NCU_TAIL}` },
      { t: 'question', text: 'As a young person, which technological product or service do you think can help Japan recover as a leading global competitor?' },
    ],
  },

  wt_2_slurping_noodles: {
    part: '読解問題',
    adapted: true,
    blocks: [
      { t: 'text', text: 'Read the following passage.' },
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
      { t: 'ask', text: HOKUDAI_ANSWER },
      { t: 'question', label: 'Question C', text: 'Considering the article you have read, at noodle restaurants in Japan (e.g. ramen shops, soba shops, udon shops), do you think it is problematic or not to slurp your noodles when eating them next to a foreigner? Write a 70-100 word paragraph to explain your thoughts.' },
    ],
  },

  wt_2_inbound_tourism: {
    part: '読解問題',
    adapted: true,
    blocks: [
      { t: 'text', text: 'Read the following passage.' },
      {
        t: 'passage',
        paras: [
          'The COVID-19 pandemic stopped international tourism almost everywhere. Now that the pandemic is over and the industry is recovering, people who could not travel for years are traveling again, and the number of tourists is growing fast. Popular destinations welcome this return because it helps them make up for the money they lost. At the same time, rapid growth can bring too many visitors to famous places, a problem known as overtourism, and it can make those places difficult to manage in a sustainable way.',
          'For Japan, tourists from abroad are an important way to bring new life to the economy. In March 2024, Japan received 3.08 million foreign visitors in a single month, breaking the old record of 2.99 million set in July 2019. On average, one visitor spent about 210,000 yen per trip, and in 2023 the spending of foreign tourists in Japan reached 5.3 trillion yen. This spending can also lead to better roads, transportation, and other facilities in the areas they visit. The government expects tourism to create more jobs, and it hopes that digital technology will help regions with too few workers to serve visitors well. New types of travel, such as eco-tourism and food tourism, are also showing visitors the charm of less famous places, which may help keep young people from leaving the countryside. For these reasons, the government aims to welcome far more visitors in the coming years.',
          'However, not everyone welcomes this push. In many places, the number of visitors has grown faster than local facilities can handle. Local governments and businesses have had to find ways to limit the number of tourists in order to protect nature and cultural heritage. The return of tourists has also affected the daily lives of people who live in famous tourist spots. In Kyoto, the city closed some private streets in the Gion district to tourists after geishas were repeatedly followed and photographed. In Kamakura, crowds of tourists taking photos near a railroad crossing have blocked traffic and made it hard for local people to get to work and school.',
          'Tourism can help a country’s economy recover after the pandemic. Even so, the government must find a balance between developing tourism and protecting the quality of life of local people. Tourism should grow without harming the society, culture, and environment of the country.',
        ],
      },
      { t: 'ask', text: HOKUDAI_ANSWER },
      { t: 'question', label: 'Question C', text: 'Do you agree or disagree with the Japanese government’s push for more inbound tourism? In 70-100 words, state your opinion. Give examples or reasons to support your position.' },
    ],
  },

  wt_2_better_world: {
    part: 'Ⅳ',
    adapted: false,
    blocks: [
      { t: 'question', text: 'In English, write a paragraph explaining one thing that could be done to make the world a better place to live in. Begin with a statement summarizing your main argument, followed by supporting points, and conclude with a final sentence.' },
      { t: 'conditions', items: ['語数は 80 語以上 100 語以内とすること。', KYOTO_COUNT] },
    ],
  },

  wt_pre1_ai_imagination: {
    part: 'Ⅳ',
    adapted: false,
    blocks: [
      { t: 'ask', text: '「人間の想像力は人工知能の普及によって豊かになる」あるいは「人間の想像力は人工知能の普及によって乏しくなる」の[[|どちらかの主張を選択し]]，その主張を論証する英文を書きなさい。なお，解答に際しては，以下の 1 〜 3 の条件をまもること。' },
      { t: 'conditions', items: ['英文には，選択した主張を提示する文，理由や例などを述べて主張の妥当性を論証する文，それまでの主張と論証を総括する文を必ず含めること。', '語数は 80 語以上 100 語以内とすること。', KYOTO_COUNT] },
    ],
  },

  wt_pre1_politeness_rule: {
    part: '自由英作文',
    adapted: false,
    blocks: [
      { t: 'ask', text: 'Read the topic below carefully. Write your answer in English in 120-150 words.' },
      {
        t: 'question',
        text: 'Doctor Patrick Quinlan, the former director of Ochsner Health System in Louisiana (USA), introduced two simple but very successful rules to improve patient satisfaction in his hospital.\n—Rule 1: make eye contact and smile when you are 3 meters away from people.\n—Rule 2: say “hello” when you are 1.5 meters away from people.\nThe success of these simple rules confirm research on the impact of politeness and respect on an organization’s performance. Explain in detail what rule or rules connected to politeness and respect you would like to introduce in your school or club in order to improve its atmosphere.',
      },
    ],
  },

  wt_pre1_interesting_lesson: {
    part: '自由英作文',
    adapted: false,
    blocks: [
      { t: 'ask', text: 'Read the topic carefully. Answer in English in 120-150 words.' },
      { t: 'question', text: 'What is the single most interesting thing you have learned in your high school lessons? Clearly explain what it is you learned and why it is so interesting for you. Make sure your answer is about what you learned in your classroom subjects at school (not club activity). Furthermore make sure your answer is clear for your reader and can be understood even by someone who has not studied that topic.' },
    ],
  },

  wt_1_challenge_person: {
    part: '自由英作文',
    adapted: false,
    blocks: [
      { t: 'ask', text: 'Read the topic carefully. Answer in English in 120-150 words.' },
      { t: 'question', text: 'Write about a person who experienced significant challenge in their life — someone other than yourself. This person can be living or dead, Japanese or foreign. They can be famous or somebody you know personally.\nBriefly describe the background of this person’s life, for example, age, where they live, etc. Next, explain in detail what challenge they experienced and how they overcame it.' },
    ],
  },

  wt_1_young_politics: {
    part: '4',
    adapted: false,
    blocks: [
      { t: 'ask', text: 'Read the following carefully. Write your answer in English in 120-150 words.' },
      {
        t: 'question',
        text: 'Politics refers to activities that involve decision-making in groups, including communities, schools, companies, governments, and so on. Therefore, politics is closely related to our lives. However, it is said that many young people in Japan are not interested in politics. Some think politics is boring and heavy; some believe it is essential, but they lack trust in the government. Many young people stay *pessimistic and passive when it comes to political topics.\nThere are many reasons why young people tend to be reluctant and *indifferent about politics. What is one major reason for this, and what can be done to improve this situation?',
      },
      { t: 'conditions', lead: 'In one or two short paragraphs, please include the following:', items: ['(1) ONE major reason that you think young Japanese people tend not to be interested in politics.', '(2) Based on your answer to (1), what can be done to attract more young people to participate in politics?'] },
      { t: 'text', text: 'Make sure to use details or examples to explain your opinions clearly.' },
      { t: 'notes', items: [['pessimistic', 'if you are pessimistic about something, you don’t feel positive or hopeful about it.'], ['indifferent', 'if you are indifferent about something, you don’t care about it.']] },
    ],
  },

  wt_1_business_npo: {
    part: '4',
    adapted: false,
    blocks: [
      { t: 'ask', text: 'Read the following carefully. Write your answer in English in 120-150 words.' },
      { t: 'question', text: 'Imagine you are to start a business or an NPO (non-profit organization). What do you want to start? Why do you think there is a need to start this business or NPO?\nPlease make sure that you only talk about a business or an NPO, not both.' },
    ],
  },
}
