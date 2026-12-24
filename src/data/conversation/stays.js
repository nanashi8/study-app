// 滞在の進み方。章では区切らず、2つの滞在（1年の留学・2年後の再留学）が、終えた場面の数だけ日を重ねて続いていく。
//
//   滞在日数 = 1 + 終えた場面の days の合計
//   場面は、after の場面を全部終え、滞在日数が from 日以上になると開く。
//   場面をぴったりの言い方で終えるか、さそう人との仲が深まっていると、相手がさそってくれて（invites）、
//   日数を待たずに次の行き先が開く。
//   trip の旅は、出発の場面を終えると、帰りの場面を終えるまで旅先の場面だけになる。
//   last の場面は、ほかの場面を全部終えたあとに開く。
//
// だから進むほど、行ける場所・会える人・一度に選べる行き先が広がる。どの順に回っても、どんな答え方をしても、
// 全部の場面を通る（tests/conversation-story-routes.test.mjs が、たどり着ける状態を全部調べる）。
//
// greet は、2回目からの出会いのあいさつ（greetings.js）を場面の始まりに言う人。
const at = (id, after, from, days, extra = {}) => Object.freeze({ id, after: Object.freeze(after), from, days, greet: null, trip: null, last: false, ...extra })

const period = (from, title, text) => Object.freeze({ from, title, text })

// さそいは、会話の終わりのほうで相手が言う一言。at は出す所：
//   'end'  … 別れのせりふのすぐあと（気持ちの選択で話す相手とは別の人が言うとき）
//   'last' … 気持ちの選択への返事のあと。lead があれば、その前に場面の説明を出す
const invite = (from, to, at, who, en, ja, lead = null) => Object.freeze({ from, to, at, lead, line: Object.freeze({ who, en, ja }) })

export const CONVERSATION_STAYS = Object.freeze({
  first: Object.freeze({
    id: 'first',
    stage: 'junior',
    title: 'はじめての留学',
    range: '高校受験の会話表現',
    text: '英語だけの町で、カーター家と過ごす1年間。',
    periods: Object.freeze([
      period(1, '着いたばかり', '家と学校のまわりから始めよう。'),
      period(10, '町に慣れてきた', '学校の中と、町の店へ。'),
      period(30, '顔なじみが増えた', '一人でも出かけられる。'),
      period(100, '町の一員', '学校や町の行事にも加わる。'),
      period(320, '旅立ちの前', '伝えたいことを、自分の言葉で。'),
    ]),
    scenes: Object.freeze([
      at('j1-airport', [], 1, 1),
      at('j1-home', ['j1-airport'], 1, 1),
      at('j1-class', ['j1-home'], 1, 1),
      at('j1-lunch', ['j1-class'], 3, 1),
      at('j1-store', ['j1-class'], 3, 1),
      at('j1-park', ['j1-class'], 3, 2),
      at('j1-club', ['j1-lunch'], 3, 2, { greet: 'leo' }),
      at('j1-party', ['j1-lunch', 'j1-club'], 6, 3),
      at('j2-library', ['j1-class'], 7, 4),
      at('j2-late', ['j1-class'], 10, 5),
      at('j2-morning', ['j1-party'], 10, 5),
      at('j2-science', ['j1-lunch'], 12, 6),
      at('j2-cafe', ['j1-store', 'j1-lunch'], 14, 6, { greet: 'olsen' }),
      at('j2-phone', ['j1-party'], 16, 6),
      at('j2-movie', ['j1-club'], 18, 6),
      at('j2-clinic', ['j1-home'], 20, 7),
      at('j3-tourist', ['j1-store'], 30, 8),
      at('j3-lost', ['j1-park', 'j2-cafe'], 30, 8, { greet: 'hill' }),
      at('j3-clock', ['j1-store'], 32, 8, { greet: 'olsen' }),
      at('j3-restaurant', ['j1-party'], 34, 10),
      at('j3-station', ['j1-class'], 40, 12, { greet: 'doyle' }),
      at('j3-clothes', ['j1-lunch'], 44, 12, { greet: 'kate' }),
      at('j3-museum', ['j2-science'], 48, 12),
      at('j3-evening', ['j3-tourist', 'j3-station'], 70, 10),
      at('j5-volunteer', ['j1-park'], 45, 8, { greet: 'hill' }),
      at('j5-trip', ['j3-station', 'j2-library'], 60, 10),
      at('j5-water', ['j5-volunteer', 'j1-lunch'], 75, 8),
      at('j4-meeting', ['j1-party', 'j2-cafe'], 80, 20),
      at('j4-noah', ['j1-home'], 80, 22),
      at('j4-cafeteria', ['j1-club'], 85, 22),
      at('j4-staffroom', ['j4-meeting', 'j2-science'], 100, 14),
      at('j4-mail', ['j2-late'], 110, 15),
      at('j4-festival', ['j4-meeting', 'j4-staffroom', 'j1-park'], 120, 20),
      at('j4-speech', ['j4-festival'], 150, 24),
      at('j5-survey', ['j5-trip'], 90, 8),
      at('j5-graph', ['j5-survey'], 105, 8),
      at('j5-film', ['j4-meeting'], 110, 12),
      at('j6-bus', ['j5-graph'], 120, 8),
      at('j6-market', ['j6-bus', 'j3-restaurant'], 135, 8),
      at('j6-gift', ['j6-market', 'j4-noah'], 150, 6),
      at('j6-booking', ['j6-gift'], 160, 6),
      at('j6-slides', ['j5-film', 'j6-gift'], 170, 8),
      at('j4-farewell', [], 1, 0, { last: true }),
    ]),
    invites: Object.freeze([
      invite('j1-store', 'j2-cafe', 'last', 'olsen', 'My cafe opens at ten. I’ll save you a seat!', 'カフェは10時に開くよ。席を取っておくからね！'),
      invite('j1-club', 'j2-movie', 'last', 'leo', 'Let’s do something this weekend, too. I’ll message you!', '今度の週末も何かしようよ。メッセージするね！'),
      invite('j2-morning', 'j3-restaurant', 'last', 'helen', 'Let’s all eat out soon. I want to show you a nice restaurant.', '近いうちに、みんなで外食しましょう。すてきなレストランを教えたいの。', '出かける前に、ホストマザーがもう一言、言いたした。'),
      invite('j2-science', 'j3-museum', 'end', 'bell', 'If you like science, you’ll love the sea museum. Let’s go there soon.', '理科が好きなら、海の博物館も気に入るはずだ。近いうちに行こう。'),
      invite('j2-late', 'j4-mail', 'end', 'reed', 'And your polite English is getting better. Someday, try writing to a professor. I’ll help you.', 'それに、ていねいな英語が上手になってきましたね。いつか、大学の先生にメールを書いてみましょう。手伝いますよ。'),
      invite('j2-phone', 'j3-clothes', 'last', 'ward', 'Emma wants to go shopping with you. Please go with her soon!', 'Emmaが、いっしょに買い物に行きたいそうよ。近いうちに行ってあげてね！'),
      invite('j3-tourist', 'j3-station', 'end', 'tourist', 'Take the train to Lake City someday. The lake is beautiful!', 'いつか電車でレイクシティへ行ってみて。湖がきれいですよ！'),
      invite('j3-museum', 'j4-meeting', 'last', 'bell', 'By the way, the school festival is coming. Your class will need your ideas!', 'ところで、もうすぐ文化祭だ。きみの考えが、クラスの力になるよ！'),
    ]),
  }),
  second: Object.freeze({
    id: 'second',
    stage: 'senior',
    title: '2年後の再留学',
    range: '大学受験の会話表現',
    text: '同じ町へ戻って、大学受験の学年を過ごす1年間。',
    periods: Object.freeze([
      period(1, '戻ってきたばかり', 'なつかしい人たちに会いに行こう。'),
      period(12, 'いつもの顔ぶれ', '議論も相談もできる仲になる。'),
      period(30, '遠くの街へ', '旅に出て、知らない街でも用を足す。'),
      period(60, 'はたらく', '仕事の電話やメールも任される。'),
      period(200, '進む先を決める', '面接と大学へ。'),
    ]),
    scenes: Object.freeze([
      at('s1-return', [], 1, 1),
      at('s1-friends', ['s1-return'], 1, 2),
      at('s1-bench', ['s1-return'], 1, 3),
      at('s1-physics', ['s1-return'], 1, 3),
      at('s1-chat', ['s1-friends'], 3, 2),
      at('s1-stranger', ['s1-return'], 5, 3),
      at('s1-professor', ['s1-return'], 6, 5),
      at('s4-debate', ['s1-physics'], 8, 8),
      at('s7-noodles', ['s4-debate', 's1-bench'], 15, 5),
      at('s4-news', ['s1-friends'], 8, 8),
      at('s4-grace', ['s1-chat'], 12, 11),
      at('s6-movie', ['s1-chat'], 20, 8),
      at('s6-hike', ['s1-friends'], 25, 8),
      at('s2-airport', ['s1-friends', 's1-stranger'], 30, 1, { trip: 'port' }),
      at('s2-hotel', ['s2-airport'], 1, 0, { trip: 'port' }),
      at('s2-restaurant', ['s2-airport'], 1, 0, { trip: 'port' }),
      at('s2-return', ['s2-airport'], 1, 1, { trip: 'port' }),
      at('s2-doctor', ['s2-airport'], 1, 0, { trip: 'port' }),
      at('s2-city', ['s2-airport'], 1, 0, { trip: 'port' }),
      at('s6-plane', ['s2-hotel', 's2-restaurant', 's2-return', 's2-doctor', 's2-city'], 1, 0, { trip: 'port' }),
      at('s6-connection', ['s6-plane'], 1, 0, { trip: 'port' }),
      at('s2-luggage', ['s6-connection'], 1, 1, { trip: 'port' }),
      at('s7-dad', ['s2-luggage'], 31, 4),
      at('s4-persuade', ['s2-luggage'], 30, 14),
      at('s7-podcast', ['s6-movie', 's7-dad'], 40, 6),
      at('s6-typo', ['s1-professor', 's4-debate', 's7-noodles'], 35, 6),
      at('s6-gym', ['s6-hike'], 50, 8),
      at('s3-firstday', ['s1-professor', 's1-physics'], 45, 8),
      at('s3-phone', ['s3-firstday', 's1-stranger'], 45, 8),
      at('s3-kitchen', ['s3-phone'], 45, 8),
      at('s3-schedule', ['s3-phone'], 50, 9),
      at('s3-mistake', ['s3-phone'], 50, 10),
      at('s3-visitor', ['s3-schedule'], 55, 9),
      at('s7-slides', ['s3-visitor'], 55, 6),
      at('s7-upcycle', ['s6-hike', 's7-dad'], 55, 6),
      at('s7-cat', ['s7-upcycle', 's7-podcast', 's6-gym'], 65, 6),
      at('s3-lastday', ['s3-kitchen', 's3-mistake', 's3-visitor', 's7-slides'], 80, 12),
      at('s5-lecture', ['s1-professor'], 60, 20),
      at('s4-dayout', ['s1-friends'], 45, 14),
      at('s4-campfire', ['s4-dayout', 's4-news'], 60, 14),
      at('s5-rain', ['s1-friends', 's5-interview'], 120, 17),
      at('s4-field', ['s4-grace', 's4-campfire'], 70, 18),
      at('s5-practice', ['s4-debate'], 80, 22),
      at('s5-interview', ['s5-practice', 's1-professor'], 110, 24),
      at('s5-campus', ['s5-interview'], 130, 20),
      at('s5-kitchen', ['s5-interview'], 130, 17),
      at('s6-camera', ['s5-campus'], 140, 8),
      at('s5-farewell', [], 1, 0, { last: true }),
    ]),
    invites: Object.freeze([
      invite('s1-friends', 's2-airport', 'last', 'emma', 'Let’s take a trip to the sea soon, just the three of us!', '近いうちに海へ旅行しようよ、三人で！'),
      invite('s1-professor', 's5-lecture', 'last', 'moore', 'I also give open lectures. You’re welcome anytime.', '公開講座も開いています。いつでも歓迎しますよ。'),
      invite('s1-physics', 's3-firstday', 'last', 'bell', 'By the way, a small company is looking for students like you. I’ll introduce you.', 'ところで、小さな会社が、きみのような生徒を探しているんだ。しょうかいするよ。'),
      invite('s4-debate', 's5-practice', 'end', 'reed', 'By the way, your interview is coming soon. Let’s start practicing early!', 'ところで、面接がもうすぐですね。練習を、早めに始めましょう！'),
      invite('s4-news', 's4-dayout', 'last', 'leo', 'You’re the best listener. Let’s hang out one Saturday!', 'Soraは最高の聞き上手だね。いつか土曜に遊ぼうよ！'),
      invite('s4-dayout', 's4-campfire', 'last', 'leo', 'Pack your warmest socks. The campfire is waiting!', 'いちばん暖かいくつ下を入れておいて。たき火が待ってるよ！'),
      invite('s2-luggage', 's4-persuade', 'end', 'tom', 'When you want to go out at night, just ask me. I trust you.', '夜に出かけたいときは、言ってごらん。Soraのことは信じているよ。'),
      invite('s3-phone', 's3-schedule', 'end', 'novak', 'I hope you’ll be on the phone next time, too.', '次のお電話も、あなたが出てくださるとうれしいです。'),
      invite('s5-interview', 's5-campus', 'end', 'moore', 'Before you go home, please look around our campus.', '帰る前に、ぜひ構内を見ていってください。'),
    ]),
  }),
})

export const CONVERSATION_STAY_IDS = Object.freeze(['first', 'second'])

// 会話の中でできること。表現を学ぶと使えるようになる。2つ目の滞在では最初から全部使える。
export const CONVERSATION_SKILLS = Object.freeze([
  Object.freeze({ id: 'slow', expressions: Object.freeze(['pardon', 'say-that-again', 'more-slowly']), title: '聞き返す', text: '相手の英語を、ゆっくり読み上げてもらう。' }),
  Object.freeze({ id: 'meaning', expressions: Object.freeze(['what-mean']), title: '意味を聞く', text: '和訳を消しているとき、いまの会話の意味を教えてもらう。' }),
  Object.freeze({ id: 'think', expressions: Object.freeze(['let-me-see']), title: '考える時間をもらう', text: '使う言い方の働きを手がかりにして、落ち着いて選ぶ。' }),
])

// 会いに行く相手にしない人（その場かぎりの人・旅先の人）。
export const CONVERSATION_NOT_VISITED = Object.freeze({
  first: Object.freeze(['officer', 'guide']),
  second: Object.freeze(['officer', 'dad', 'driver', 'agent', 'lane', 'marco', 'kate', 'novak']),
})
