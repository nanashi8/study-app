import { hearts, mind, moment, say } from './build-hearts.js'

// 2年後の再留学・電話と電車、家と会社での相談：場面の終わりのひとことと、答えを聞いた相手の気持ち。
export default hearts({
  moments: {
    's7-dad': moment({
      after: '電話を切る前に、父が小さな声で言った。',
      cue: [['dad', 'You sound so grown up now, Sora. The house is a little too quiet without you.', 'すっかり大人になったね、Sora。いないと、家が少し静かすぎるんだ。']],
      says: [
        say(['cant-wait-to'], 'I can’t wait to play shogi with you again. Be ready!', 'また将棋をするのが待ちきれないよ。準備しておいてね！', 'I practice every night. You won’t win so easily this time!', '毎晩練習しているんだ。今度は、そう簡単には勝てないぞ！', 'また将棋がさせる。その日まで、うでをみがいておこう。', { dad: 2 }),
        say(['used-to-be'], 'It used to be too noisy, you said! Which do you like better?', '前は「うるさすぎる」って言ってたのに！どっちがいいの？', 'Haha! Noisy, of course. Much, much better.', 'あははっ！もちろん、にぎやかなほうだ。ずっと、ずっといいよ。', '笑わせてくれるところは、変わっていないな。', { dad: 1 }),
        say(['dont-get-me-wrong'], 'Don’t get me wrong, I miss you, but Mrs. Carter takes very good care of me!', '誤解しないでね、会えないのはさびしいけど、カーターさんがとてもよくしてくれてるよ！', 'I know. Please thank her for me. She’s your second mother.', '分かっているよ。わたしからもお礼を伝えてくれ。二人目のお母さんだね。', '遠くに、もう一つの家族がいる。ありがたいことだ。', { helen: 1 }),
      ],
    }),
    's7-podcast': moment({
      after: '図書館の入り口の前で、Graceがイヤホンをしまった。',
      cue: [['grace', 'To tell the truth, I started listening because I always ate lunch alone in my first year.', '本当はね、1年目はいつもお昼が一人だったから、聞き始めたの。']],
      says: [
        say(['good-way-to'], 'It’s a good way to hear a friendly voice. And now you can hear ours, too!', 'やさしい声を聞くのに、いい方法だね。それに今は、わたしたちの声も聞けるよ！', 'Yes. Yours are much louder than my podcasts!', 'ええ。みんなの声は、ポッドキャストよりずっとにぎやかだわ！', '話してよかった。もう、一人のお昼じゃないのね。', { grace: 2 }),
        say(['whats-so-funny'], 'Next time you laugh alone, I’ll come and ask, “What’s so funny?” I promise.', '今度一人で笑っていたら、「何がそんなにおかしいの？」って聞きに行くよ。約束する。', 'Then I’ll laugh very loudly, so you can find me.', 'それなら、見つけてもらえるように、大きな声で笑うわ。', '来てくれる人がいるって、いいものね。', { grace: 1 }),
        say(['any-tips'], 'Do you have any tips for Leo? He can’t eat lunch without talking!', 'Leoに、何かこつを教えてあげてよ。だまってお昼を食べられないんだ！', 'He should never change! He was the first one to talk to me.', 'あのままでいいのよ！最初に話しかけてくれたのは、Leoだったの。', 'Leoのおかげだって、ちゃんと言ったことがなかったわ。', { 'leo-grace': 2 }),
      ],
    }),
    's7-upcycle': moment({
      after: 'Emmaが帰ると、ヘレンさんが、空になった箱を見てほほえんだ。',
      cue: [['helen', 'I kept those jeans for ten years. I just couldn’t say goodbye to them.', 'あのジーンズ、10年も取っておいたの。どうしても、お別れが言えなくて。']],
      says: [
        say(['would-be-a-waste'], 'It would be a waste to forget their story. Please tell me about them!', 'その思い出を忘れてしまうのは、もったいないです。ジーンズのお話を聞かせてください！', 'I wore them on my first date with Tom. We both fell in the river!', 'トムとの初めてのデートではいていたの。二人とも、川に落ちたのよ！', 'この話、だれかに聞いてほしかったのね、わたし。', { helen: 2 }),
        say(['not-only-but-also'], 'It’s not only a bag but also a piece of your life. Emma will take good care of it.', 'あれはバッグなだけでなく、ヘレンさんの人生の一部です。Emmaは大切にしますよ。', 'That’s a lovely way to see it. I feel lighter now.', 'すてきな見方ね。心が軽くなったわ。', 'お別れじゃなくて、旅立ちだったのね。', { helen: 1 }),
        say(['turn-into'], 'You can turn Noah’s old shirts into a blanket. He’ll help you, I’m sure!', 'Noahの古いシャツを、毛布に変えられますよ。きっと、手伝ってくれます！', 'Even the one with dinosaurs? I’ll ask him to choose the pieces.', '恐竜のシャツも？どれを使うか、Noahに選んでもらうわ。', 'Noahと二人で作る毛布。冬が楽しみになってきたわ。', { 'helen-noah': 2 }),
      ],
    }),
    's7-cat': moment({
      after: '日曜日の夕方。Leoが走ってもどってくると、ピクルスは、Soraのひざの上でねむっていた。',
      cue: [['leo', 'Pickles! I’m home! ... What? He won’t even look at me!', 'ピクルス！ただいま！…えっ？こっちを見てもくれないよ！']],
      says: [
        say(['how-long-away'], 'He always asked, “How long will you be away?” He slept by the door!', 'ずっと「どのくらい留守にするの？」って聞いてたよ。ドアのそばでねてたんだ！', 'He did? Oh, Pickles! I’ll never leave you again!', '本当？ああ、ピクルス！もう二度と置いていかないよ！', 'ピクルスも、さびしかったんだ。だっこしてあげなきゃ。', { leo: 2 }),
        say(['in-good-hands'], 'Pickles was in good hands. Maybe they were too good!', 'ちゃんとお世話したよ。よくしすぎちゃったかも！', 'Haha! He may ask you to be his new family!', 'あははっ！Soraの家の子になりたいって言うかもね！', 'くやしいけど、Soraにたのんで正解だった。', { leo: 1 }),
        say(['so-you-want-me-to'], 'So, you want me to wake him up, right? ... Noah! It’s dinner time!', 'つまり、起こせばいいんだね。…Noah！ごはんの時間だよ！', 'Look, he’s running to Noah! That’s my Pickles!', '見て、Noahのところへ走っていくよ！それでこそピクルスだ！', 'Noahとも、すっかり仲よしになったんだな。', { noah: 1 }),
      ],
    }),
    's7-slides': moment({
      after: '次の日の夕方。会議室から出てきたBenが、まっすぐあなたの席へ来た。',
      cue: [['ben', 'It’s over! I said, “Our new app saves time,” and they all smiled!', '終わった！「新しいアプリで時間が節約できる」と言ったら、みんな笑顔になったよ！']],
      says: [
        say(['almost-there'], 'Yesterday I said, “You’re almost there.” Today, you’re there! I’m so happy for you.', '昨日は「あと少し」と言いましたけど、今日は、着きましたね！わたしもうれしいです。', 'I heard your voice in my head the whole time. Thank you.', '頭の中で、ずっとSoraの声が聞こえていたよ。ありがとう。', '自分のことみたいに喜んでくれる。いい仲間だなあ。', { ben: 2 }),
        say(['main-point'], 'What’s your main point now? Let me guess: “I want dinner!”', '今、いちばん伝えたいことは何ですか。当てましょうか、「夕飯が食べたい！」ですね。', 'Haha! That’s right, in one sentence, on one slide!', 'あははっ！正解、1文で、1枚のスライドだ！', '緊張が、やっと全部とけた気がする。', { ben: 1 }),
        say(['might-want-to'], 'You might want to tell Mr. Grant. He’s been walking up and down the hall all day!', 'グラントさんに知らせたほうがいいかもしれません。一日中、廊下を行ったり来たりしていましたよ！', 'He has? ... Mr. Grant! It went well!', 'そうなの？…グラントさん！うまくいきました！', '口には出さないけど、心配してくれていたのか。', { 'ben-grant': 2 }),
      ],
    }),
    's7-noodles': moment({
      after: '台所で、トムさんと二人で皿を洗った。',
      cue: [['tom', 'You know, I almost told you to stop making that sound. I’m glad I asked first.', '実はね、あの音をやめなさいと言うところだったんだ。先に聞いてよかったよ。']],
      says: [
        say(['where-i-come-from'], 'Thank you for asking. Where I come from, people often just say nothing.', '聞いてくださって、ありがとうございます。わたしの国では、だまっていることが多いんです。', 'Then always ask us, too. That’s what families do.', 'それなら、Soraも、いつでも聞いてくれ。家族とは、そういうものだよ。', '聞けば分かり合える。それを、今日教わったな。', { tom: 2 }),
        say(['when-in-rome'], 'When in Rome, do as the Romans do. I’ll be very quiet at your mother’s house!', '郷に入っては郷に従え、です。お母さんのお宅では、とても静かにしますね！', 'Haha! She’d love you even with the noise.', 'あははっ！音がしても、母はSoraを気に入るよ。', '母に会わせる日が、楽しみになってきた。', { tom: 1 }),
        say(['getting-used-to'], 'It takes some getting used to, but Noah wants to try again. Will you practice with him?', '慣れるまで少しかかりますけど、Noahはまたやりたいそうです。いっしょに練習してくれますか。', 'Every Sunday! He’ll be better than me in a week.', '毎週日曜日にね！1週間で、わたしより上手になるだろうな。', 'Noahと二人の時間が、また1つ増えた。', { 'tom-noah': 2 }),
      ],
    }),
  },
  minds: {
    's7-01': mind('そうなんだよ、覚えていてくれたか。', 'この前の日曜日のことを、どうして知っているんだろう。', '静かな所に慣れているのか。それで、駅の話は？', 'そうなんだよ。あの草の上を、毎日走り回ったものだ。', '今も草原に見えるのかい。わたしには店しか見えないが。', '慣れているのはけっこうだが、昔の話をしているんだよ。'),
    's7-02': mind('両方から考えられるようになったんだなあ。', '難しいのは確かだ。もう一歩、聞いてみたいな。', 'うちの町に、プロのチームなんてあったかな。', '落ち着いた意見ですね。会議で紹介したいくらいです。', '家が好きなのは分かりました。では、仕事は？', 'にぎやかなお宅ですね。それで、ご意見は…。'),
    's7-03': mind('来る人をきらっているんじゃない。大事なちがいだ。', 'おこらせてしまったかな。', 'まちがい電話？自分の子にかけたつもりなんだが。', 'よかった…。暗い空、がんばってかいたんだ。', 'やっぱり、好きじゃないのかな。', '答えって、何の？絵の話なのに。'),
    's7-04': mind('そんなに楽しみにしてくれるのか。早起きの練習をしよう。', '無理に付き合わせるのは、悪いなあ。', '待って、切らないでくれ！', 'やったあ！どっちが速く泳げるか、競争だ！', 'あんまり、うれしくないのかな。', 'えっ、泳げないの？かぜでもひいたの？'),
    's7-05': mind('聞いてくれてよかった。一人で笑うのって、はずかしいもの。', 'Soraのことを笑ったんじゃないのに！', '何も食べてないんだけど。', 'やった、気づいてない！鏡を見たら、びっくりするぞ。', 'えー、おもしろいのに。おこっちゃった？', 'それは、ぼくがペンでかいたからだよ！'),
    's7-06': mind('好きなものの話をするとき、目がかがやくのね。', 'まあまあ、の顔には見えないけれど。', '買い物の話かしら。', 'まあ、病気じゃなくて、本だったのね。安心したわ。', '本は読むでしょうけど、それがどうしたのかしら。', '9時にねて、どうしてねむいの？'),
    's7-07': mind('分かってくれた。もっと覚えちゃおう。', 'ねてるより、ずっと楽しいのに。', '線路の上だから、迷いようがないわよ。', 'そう言ってもらえると、今夜もかきたくなりますね。', '1枚でも、けっこう大変なんですよ。', 'ベッド？これは、スケッチ帳ですが。'),
    's7-08': mind('こつなら、いくらでも教えてあげる。', '運じゃなくて、努力なのよ。', '電車の中で、だれにお金を払うの？', 'こつか。よし、秘密の深呼吸を教えよう。', 'だから、そう言っているんだがなあ。', 'お金の話じゃないんだ。大事なのは拍手だよ。'),
    's7-09': mind('聞いてくれると思った！見せたいものがあるんだ。', 'その古さがいいのに。', '今夜の予定より、このジーンズだよ！', 'よくぞ聞いてくれた。庭に、野菜の畑を作るんだ。', 'いるとも。もう計画は立ててあるんだ。', '市場では、これをもらったんだよ。見えないのかい。'),
    's7-10': mind('同じ気持ちだ！この柄、絶対に生かしたいな。', 'ごみの中でも、きれいなものはきれいだよ。', 'むだだなんて、思ってほしくなかったな。', 'みんなで分ける。それなら、ケーキも喜びますね。', '見た目は悪くても、味は自信があるんですが。', 'お時間を取らせるつもりは、なかったのですが。'),
    's7-11': mind('まあ、すてき！まだ使えるのね。', '穴から、うでが出てしまうわ。', '10年前のレシートなんて、もうないわ。', '宇宙船！ぼくが船長だ！', 'やっぱり、ただの箱か…。', '箱に、明かりのスイッチはないよ？'),
    's7-12': mind('自信がわいてきた！どんどん作っちゃおう。', 'じょうぶなだけ、かあ。', 'Soraも持ってたなんて、初耳だよ。', '理由が2つ。面接官にも伝わりますね。', 'もう1つ、理由があるとよいのですが。', 'ほかの本は、家に置いてきたのでしょうか。'),
    's7-13': mind('ちゃんと考えてくれてる。たのんでよかった。', '出かける時間より、帰る時間が大事じゃない？', '遠いけど、道の話はいいんだよ。', '日数を聞いてくれました。安心して任せられますね。', '寒いですよ。それより、水やりは…。', '川？会議の場所の近くにあったかしら。'),
    's7-14': mind('ばっちり！ちゃんと聞いててくれたんだ。', '本当に聞いてたのかな…。', 'ぼくは、ここにいないんだってば。', 'そのとおり。お願いしてよかったです。', '今、説明したばかりなのですが…。', 'わたしが、壁をぬるのですか。'),
    's7-15': mind('そうだ、窓！聞いてくれて助かった。', 'そう言われると、不安になってきた。', '何でも知ってるの？ぼくより？', 'よい心がけですね。準備運動のことを話しましょう。', 'ほかにも、何か必要だったかしら。', 'お友だちをさがしに来たのでしょうか。'),
    's7-16': mind('その言葉が聞きたかった。もう、心配いらないや。', '泣いてないってば。ちょっとだけだよ。', '何もしてないのに、拍手？', '心強いわ。安心して出かけられる。', '11歳でも、わたしには小さな子なのよ。', '手が冷たいの？具合が悪いのかしら。'),
    's7-17': mind('いっしょに見てくれるのか。助かるなあ。', '全部、直してくれるってこと？', '散歩かい。今は、それどころじゃないんだ。', '分かるまで聞くのは、よいことですよ。', 'ゆっくり話したつもりだったのだけれど。', '歩く距離の話ではないのよ。'),
    's7-18': mind('そうか、ぼくが言いたいのは、それだけだったんだ。', 'ねむくなるのか…。お客さんもそうなるな。', '点数なんて、つけていないよ。', '言いたいこと…。そっか、おばあちゃんの話だ！', '長いのは分かってるけど、どこを切ればいいの？', '指なんてさしてないよ。'),
    's7-19': mind('やさしく言ってくれるから、素直に聞ける。', '本番の前に、心が折れそうだ。', 'そんなに帰りたそうに見えたかい。', 'なるほど、夜は冷えるか。持っていくとしよう。', '命令されると、着たくなくなるなあ。', 'かぜなんてひいていないよ。元気いっぱいだ。'),
    's7-20': mind('あと少しか！そう言われると、できる気がする。', '自分でも、がっかりしているんだよ。', 'あせらせないでくれ、また忘れそうだ。', 'あと少しかあ。よーし、やっちゃおう！', 'やっぱり、まだ多いよね…。', '知ってるよ。目の前にあるもん。'),
    's7-21': mind('そうだったのか。先に聞いて、よかった。', 'うちでは、だれもしないんだがなあ。', '台所にいたのは、見ていたよ。', 'へえ、国によってちがうんだね。わたしもぬごうかな。', 'うちの床、そんなにきたない？', '歩いて来たのは、知ってるよ。'),
    's7-22': mind('知らずにしてしまうところだったわ。', 'わたしたち、何か失礼をしたのかしら。', 'もう十分なごちそうよ。', '聞いておいてよかったです。電車を降りてからにします。', 'そんなに悪いことだったのですね…。', '電話の買いかえの相談でしょうか。'),
    's7-23': mind('よし、今夜のわが家は日本だ！', '決めてもらいたかったんだがなあ。', '地理の授業かい。', 'そうこなくては！大きいほうの帽子をあげよう。', '無理にとは言わないよ…。', '今からローマ？祭りは、これからなのに。'),
    's7-24': mind('そうか、だれでも最初はこうなんだな。', 'これでも、がんばっているんだよ。', '時間なら、もうゆで終わっているよ。', 'ぼくだけじゃないんだ。もう1回やってみよう。', 'Soraには簡単でも、ぼくには難しいんだよ。', '今朝使ったの？それで、打ち方は？'),
  },
})
