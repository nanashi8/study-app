// 2回目からの出会いの言葉。何回目に会ったか（count）と、相手の役どころ（people.js の kind）で決まる。
// 回数を言うせりふ（店・係の人・近所の人・医者の3回目）は、その回数のときだけ使う。
// 毎日会う友だち・家族・先生・会社の人は、回数を言わない。4回目からは、順に入れかえる。
const lines = (...rows) => Object.freeze(rows.map(([en, ja]) => Object.freeze({ en, ja })))

export const CONVERSATION_GREETINGS = Object.freeze({
  friend: {
    second: lines(['Hey, Sora! You came!', 'Sora！来てくれたんだね！']),
    third: lines(['Hi, Sora! I knew you’d come!', 'Sora！来ると思っていたよ！']),
    more: lines(
      ['There you are, Sora!', 'いたいた、Sora！'],
      ['Hey, Sora! Good timing!', 'Sora！いいところに来たね！'],
      ['Sora! I was just thinking about you.', 'Sora！ちょうど今、Soraのことを考えていたところだよ。'],
      ['Look who’s here!', 'だれかと思えば！'],
    ),
  },
  family: {
    second: lines(['Oh, Sora. Come and join me!', 'ああ、Sora。こっちへおいで！']),
    third: lines(['Welcome back, Sora! I heard your footsteps.', 'おかえり、Sora！足音で分かったよ。']),
    more: lines(
      ['There you are, Sora! We can talk now.', 'ここにいたんだね、Sora！さあ、話せるよ。'],
      ['Home again! It’s always nice to see your face.', 'おかえり！顔を見るといつもうれしいよ。'],
      ['Hi, Sora! The house is quiet without you.', 'Sora！いないと、家の中がとても静かだよ。'],
    ),
  },
  teacher: {
    second: lines(['Nice to see you again, Sora.', 'また会えてうれしいですよ、Sora。']),
    third: lines(['Hello again, Sora. You always have good questions for me.', 'また来ましたね、Sora。いつもよい質問をしてくれますね。']),
    more: lines(
      ['Ah, Sora. It’s always good to see you.', 'ああ、Sora。いつ会ってもうれしいですね。'],
      ['Hello, Sora. You’re a familiar face now.', 'こんにちは、Sora。すっかりおなじみの顔ですね。'],
      ['Sora! You came at a good time.', 'Sora！ちょうどいいときに来ましたね。'],
    ),
  },
  shop: {
    second: lines(['Oh, it’s you, Sora! Of course I remember you!', 'あっ、Sora！もちろん覚えていますよ！']),
    third: lines(['Hello again! This is our third talk, Sora!', 'また会えましたね！お話しするのは、これで3回目ですよ、Sora！']),
    more: lines(
      ['Here comes my favorite customer!', 'お気に入りのお客さんが来てくれました！'],
      ['Welcome back, Sora! You’re a regular now.', 'おかえりなさい、Sora！もうすっかり常連さんですね。'],
      ['Good to see you again, Sora!', 'また会えてうれしいですよ、Sora！'],
    ),
  },
  staff: {
    second: lines(['Hello again. I remember you from last time.', 'またお会いしましたね。前のことを覚えていますよ。']),
    third: lines(['Welcome back. I’ve seen you three times now.', 'お帰りなさい。お会いするのは3回目ですね。']),
    more: lines(
      ['Hello, Sora. I know your name by now!', 'こんにちは、Sora。もうお名前を覚えましたよ！'],
      ['Nice to see you again, Sora.', 'またお会いできてうれしいです、Sora。'],
    ),
  },
  neighbor: {
    second: lines(['Oh, it’s you again, Sora! How nice!', 'おや、またSoraだね！うれしいね！']),
    third: lines(['Well, well, we meet for the third time!', 'おやおや、会うのはこれで3回目だね！']),
    more: lines(
      ['Hello, my young friend!', 'こんにちは、わたしの若い友だち！'],
      ['Sora! I was hoping to see you today.', 'Sora！今日は会えるといいなと思っていたところだよ。'],
      ['Hello again, Sora! This town is small!', 'また会ったね、Sora！せまい町だね！'],
    ),
  },
  doctor: {
    second: lines(['Hello again, Sora. I hope you’re not sick today.', 'また会いましたね、Sora。今日は具合が悪いのではないといいのですが。']),
    third: lines(['We meet for the third time. You look much better!', '会うのは3回目ですね。ずっと元気そうです！']),
    more: lines(
      ['Hello, Sora! I like seeing you healthy.', 'こんにちは、Sora！元気な姿を見るとうれしいですね。'],
      ['Sora! You have good color in your face today.', 'Sora！今日は顔色がいいですね。'],
    ),
  },
  work: {
    second: lines(['Good to see you again, Sora.', 'また会えてうれしいです、Sora。']),
    third: lines(['Hello, Sora. I was about to call you!', 'こんにちは、Sora。ちょうど声をかけようとしていたんです！']),
    more: lines(
      ['Ah, Sora! Just the person I wanted to see.', 'ああ、Sora！ちょうど会いたかったんです。'],
      ['Hello, Sora. You seem quite busy these days.', 'こんにちは、Sora。最近は忙しそうですね。'],
      ['Nice to see you, as always.', 'いつもながら、会えてうれしいです。'],
    ),
  },
})

// 前に会ったときの出来で変わる一言。会いに行ったとき（復習）のあいさつのすぐあとに出す。
export const CONVERSATION_REMARKS = Object.freeze({
  friend: {
    best: ['You always find the right words. Tell me your secret!', 'いつもぴったりの言葉を見つけるよね。こつを教えてよ！'],
    okay: ['You speak more smoothly every time we talk.', '話すたびに、なめらかになっているね。'],
    miss: ['Don’t worry about last time. We had a good laugh!', '前のことは気にしないで。楽しく笑ったしね！'],
  },
  family: {
    best: ['Your English was perfect last time. I told everyone!', 'この前の英語は完ぺきだったね。みんなに話したよ！'],
    okay: ['I can hear how much you’ve improved.', 'ずいぶん上達したのが、聞いていて分かるよ。'],
    miss: ['Mistakes are fine at home. Just keep talking.', '家ではまちがえても平気。どんどん話してね。'],
  },
  teacher: {
    best: ['I still remember your excellent answer last time.', 'この前のすばらしい答えは、今も覚えていますよ。'],
    okay: ['You’re getting closer to natural English.', '自然な英語に近づいていますね。'],
    miss: ['You learned from your mistake last time. That’s real study.', 'この前は、まちがいから学びましたね。それが本当の勉強です。'],
  },
  shop: {
    best: ['It’s a joy to talk with you.', 'お話しすると、いつも楽しいですよ。'],
    okay: ['Your English sounds better today already.', '今日の英語は、もう前よりよく聞こえますね。'],
    miss: ['Take your time today, too. There’s no hurry here.', '今日もゆっくりでいいですよ。急がなくて大丈夫です。'],
  },
  staff: {
    best: ['You explained everything so clearly last time.', '前回は、とても分かりやすく話してくださいましたね。'],
    okay: ['It’s easy to understand you now.', 'お話が、もうよく分かりますよ。'],
    miss: ['Please speak slowly if you like. I have time.', 'よろしければゆっくり話してください。時間はありますから。'],
  },
  neighbor: {
    best: ['I told my friends about our nice talk.', 'この前の楽しい話を、友だちに聞かせたんだよ。'],
    okay: ['Your English grows like the trees in this town.', 'Soraの英語は、この町の木のように、ぐんぐんのびているね。'],
    miss: ['I liked our funny talk last time. Let’s have another!', 'この前のおかしな会話は楽しかったよ。また話そう！'],
  },
  doctor: {
    best: ['You explained yourself very well last time.', '前回は、自分のことをとても上手に説明できていましたよ。'],
    okay: ['I understood you well last time. Keep going.', '前回もよく伝わりましたよ。その調子です。'],
    miss: ['Tell me slowly today. I’m listening.', '今日もゆっくり話してください。聞いていますよ。'],
  },
  work: {
    best: ['People here still talk about how well you spoke.', 'あなたの話し方がよかったと、今も話題ですよ。'],
    okay: ['You sound more confident than before.', '前より自信のある話し方になりましたね。'],
    miss: ['Everyone makes mistakes at first. You’re doing fine.', '最初はだれでもまちがえます。順調ですよ。'],
  },
})

// 会いに行って、話し終えたときの別れの一言。
export const CONVERSATION_PARTINGS = Object.freeze({
  friend: lines(['Let’s talk again soon!', 'また近いうちに話そうね！'], ['See you around, Sora!', 'またね、Sora！']),
  family: lines(['It was fun talking with you. Let’s do it again!', '話せて楽しかった。また話そうね！'], ['Thanks for the chat, Sora.', '話してくれてありがとう、Sora。']),
  teacher: lines(['That was good practice. See you soon.', 'よい練習になりましたね。では、また。'], ['Come and talk to me anytime.', 'いつでも話しに来てください。']),
  shop: lines(['Come back anytime!', 'いつでもまた来てくださいね！'], ['Thanks for stopping by, Sora!', '寄ってくれてありがとう、Sora！']),
  staff: lines(['It was nice talking to you. Take care.', 'お話しできてよかったです。お気をつけて。'], ['Have a safe trip!', '気をつけて行ってらっしゃい！']),
  neighbor: lines(['What a lovely chat! See you, Sora.', '楽しいおしゃべりだったね！またね、Sora。'], ['Say hello to your host family for me!', 'ホストファミリーによろしくね！']),
  doctor: lines(['Stay healthy, Sora!', '元気でね、Sora！'], ['Get plenty of sleep tonight.', '今夜はたっぷり眠ってくださいね。']),
  work: lines(['Thank you for your time, Sora.', '時間を取ってくれてありがとう、Sora。'], ['Let’s catch up again soon.', 'また近いうちに話しましょう。']),
})

/** 2回目からのあいさつ。初めて会うとき（count 1）と、あいさつを持たない役どころでは null。 */
export function conversationGreeting(kind, count) {
  const table = CONVERSATION_GREETINGS[kind]
  if (!table || count < 2) return null
  if (count === 2) return table.second[0]
  if (count === 3) return table.third[0]
  return table.more[(count - 4) % table.more.length]
}

/** 前に会ったときの出来に合わせた一言。 */
export function conversationRemark(kind, grade) {
  const row = CONVERSATION_REMARKS[kind]?.[grade]
  return row ? { en: row[0], ja: row[1] } : null
}

/** 会いに行ったあとの別れの一言。 */
export function conversationParting(kind, count) {
  const rows = CONVERSATION_PARTINGS[kind]
  return rows ? rows[Math.max(0, count - 1) % rows.length] : null
}

// 「わからない」と言われて、言い方を教えた相手の気持ち。相手の役どころごとに3つずつあり、順に入れかえる。
export const CONVERSATION_UNKNOWN_THOUGHTS = Object.freeze({
  friend: ['困ってるみたい。いっしょに言えば大丈夫。', '分からないって言ってくれてよかった。何度でも教えるよ。', 'あせらなくていいのに。待つのは平気だよ。'],
  family: ['ゆっくりでいいの。言えるまで、ここにいるからね。', '分からないと言えるのは、安心している証拠だ。', '一つずつ覚えていけばいい。家族なんだから。'],
  teacher: ['分からないと言えるのは、学ぶ力がある証拠です。', 'ここでつまずいたのですね。次は言えるようになりますよ。', '助けを求められるのは、よいことです。'],
  neighbor: ['言葉を探しているんだね。のんびり待つとしよう。', '教えるのも楽しいものだ。', '困った顔をしなくていい。時間はたっぷりある。'],
  shop: ['だいじょうぶ、よくあること。', '言い方を知らなかっただけだった。教えてあげられてよかった。', '次に来るときは、きっと言えるよ。'],
  staff: ['お困りのようだ。ゆっくりご案内しよう。', '伝え方が分かれば、すぐに手続きできる。', '急がせてしまったかな。落ち着いて話してもらおう。'],
  stranger: ['言葉が出てこないみたい。手伝ってあげよう。', '英語を勉強しているのかな。がんばって。', '分かるよ、とっさに言うのは難しいよね。'],
  work: ['初めてなら、分からなくて当然だ。', '聞いてくれたほうが助かる。まちがいを防げるからね。', '一度覚えれば、次からは一人でできるだろう。'],
  doctor: ['うまく言えなくて不安だろう。ゆっくり聞こう。', '言い方が分かれば、体のことも伝えやすくなる。', 'あせらせないようにしよう。'],
})

/** 「わからない」と言われた相手の気持ち。 */
export const conversationUnknownThought = (kind, at) => {
  const rows = CONVERSATION_UNKNOWN_THOUGHTS[kind]
  return rows[at % rows.length]
}
