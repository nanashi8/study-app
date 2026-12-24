// 会話の範囲（高校受験・大学受験）ごとの決まり。滞在日や順番の条件はなく、どの場面へも最初から行ける。
//
//   greets  … 2回目からの出会いのあいさつ（greetings.js）を、場面の始まりに言う人
//   trips   … 旅先の場面。続けて旅先へ行くときは、旅の途中として次の場面へつなぐ（links.js の CONVERSATION_ASKS）
//   invites … 場面をぴったりの言い方で終えるか、さそう人との仲が深まっていると、会話の終わりに相手が言うさそい。
//             つなぎの選択肢の「場所を移る」が、そのさそいの行き先になる（lib/conversationStory.js）
//
// 記録の入れ物の名前（first・second）は、前の版の記録をそのまま読むために残している。
//
// さそいの at は出す所：
//   'end'  … 別れのせりふのすぐあと（気持ちの選択で話す相手とは別の人が言うとき）
//   'last' … 気持ちの選択への返事のあと。lead があれば、その前に場面の説明を出す
const invite = (from, to, at, who, en, ja, lead = null) => Object.freeze({ from, to, at, lead, line: Object.freeze({ who, en, ja }) })

export const CONVERSATION_STAYS = Object.freeze({
  first: Object.freeze({
    id: 'first',
    stage: 'junior',
    title: '高校受験',
    range: '高校受験の会話表現',
    greets: Object.freeze({ 'j1-club': 'leo', 'j2-cafe': 'olsen', 'j3-lost': 'hill', 'j3-clock': 'olsen', 'j3-station': 'doyle', 'j3-clothes': 'kate', 'j5-volunteer': 'hill' }),
    trips: Object.freeze([]),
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
    title: '大学受験',
    range: '大学受験の会話表現',
    greets: Object.freeze({  }),
    trips: Object.freeze(['s2-airport', 's2-hotel', 's2-restaurant', 's2-return', 's2-doctor', 's2-city', 's6-plane', 's6-connection', 's2-luggage']),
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

export const CONVERSATION_NOT_VISITED = Object.freeze({
  first: Object.freeze(['officer', 'guide']),
  second: Object.freeze(['officer', 'dad', 'driver', 'agent', 'lane', 'marco', 'kate', 'novak']),
})
