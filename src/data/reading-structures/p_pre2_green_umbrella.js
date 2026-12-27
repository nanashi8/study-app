import { st } from './entry.js'

export default Object.freeze([
  st('[S Mina] [V missed] [O the last bus] [M {副詞節:原因| [接 because] [S she] [V had stayed] [M late] [M {前| in the music room}]}].', {
    chunks: [
      ['Mina missed the last bus', 'ミナは最終バスに乗り遅れました'],
      ['because she had stayed late', '遅くまで残っていたからです'],
      ['in the music room', '音楽室に'],
    ],
    notes: {
      'because she had stayed late': 'had stayed は過去完了で、乗り遅れた時より前のことを表します。because の後ろが理由です。',
    },
  }),
  st('[S Heavy rain] [V was falling], [接 and] [S she] [V had] [O no umbrella].', {
    chunks: [
      ['Heavy rain was falling,', '強い雨が降っていて'],
      ['and she had no umbrella', '彼女は傘を持っていませんでした'],
    ],
    notes: {
      'and she had no umbrella': 'no umbrella は「1本の傘も〜ない」。had no 〜 で「〜を持っていなかった」です。',
    },
  }),
  st('[S She] [V stood] [M {前| under the roof {前| of a small shoe shop}}] [接 and] [V waited] [M {前| for a long time}].', {
    chunks: [
      ['She stood under the roof', '彼女は屋根の下に立ち'],
      ['of a small shoe shop', '小さな靴屋の'],
      ['and waited for a long time', '長い間待ちました'],
    ],
    notes: {
      'and waited for a long time': 'waited の主語も She です。stood と waited が and で並んでいます。',
    },
  }),
  st('[S The old owner {前| of the shop}] [V opened] [O the door] [接 and] [V handed] [O1 her] [O2 a large green umbrella].', {
    chunks: [
      ['The old owner of the shop', '年を取った店の主人が'],
      ['opened the door', 'ドアを開け'],
      ['and handed her a large green umbrella', '彼女に大きな緑の傘を手渡しました'],
    ],
    notes: {
      'and handed her a large green umbrella': 'hand A B で「A に B を手渡す」。A が her、B が a large green umbrella です。',
    },
  }),
  st('[S He] [V told] [O her] [C {to:補語| [V to return] [O it] [M {前| on a sunny day}]}].', {
    chunks: [
      ['He told her to return it', '彼は、それを返すように彼女に言いました'],
      ['on a sunny day', '晴れた日に'],
    ],
    notes: {
      'He told her to return it': 'tell A to 〜 で「A に〜するように言う」。返すのは her（ミナ）です。',
    },
  }),
  st('[S The next morning] [V was] [C bright], [接 but] [S Mina] [V left] [O the umbrella] [M {前| at home}].', {
    chunks: [
      ['The next morning was bright,', '次の朝は晴れていましたが'],
      ['but Mina left the umbrella at home', 'ミナは傘を家に置いてきました'],
    ],
    notes: {
      'but Mina left the umbrella at home': 'left は leave の過去形で、ここでは「置いてくる」です。',
    },
  }),
  st('[S She] [V forgot] [O it] [M again] [M the following day].', {
    chunks: [
      ['She forgot it again', '彼女はまたそれを忘れました'],
      ['the following day', 'その次の日に'],
    ],
    notes: {
      'the following day': '前置詞なしで「その次の日に」と時を表します。',
    },
  }),
  st('[M {前| After a week}], [S she] [V felt] [M too] [C embarrassed] [M {to:副詞(程度)| [V to visit] [O the shop]}].', {
    chunks: [
      ['After a week,', '1週間たつと'],
      ['she felt too embarrassed', '彼女は気まずくなりすぎました'],
      ['to visit the shop', 'その店を訪れるには'],
    ],
    notes: {
      'she felt too embarrassed': 'too 〜 to … で「〜すぎて…できない」。気まずくて行けなかった、ということです。',
    },
  }),
  st('[S She] [M even] [V began] [O {to:名詞| [V to take] [O a longer road {前| to school}]}].', {
    chunks: [
      ['She even began', '彼女は始めさえしました'],
      ['to take a longer road to school', '学校へのもっと長い道を通ることを'],
    ],
    notes: {
      'to take a longer road to school': '靴屋の前を通らないように、遠回りをしたということです。',
    },
  }),
  st('[S The green umbrella] [V stood] [M {前| by her front door}] [接 and] [V seemed] [C {to:補語| [V to watch] [O her] [M every morning]}].', {
    chunks: [
      ['The green umbrella stood', '緑の傘は立っていて'],
      ['by her front door', '玄関のドアのそばに'],
      ['and seemed to watch her every morning', '毎朝彼女を見ているように思えました'],
    ],
    notes: {
      'and seemed to watch her every morning': 'seem to 〜 で「〜するように思える」。傘に見られていると感じるほど、返していないことが気になっていたのです。',
    },
  }),
  st('[M One evening], [S her little brother] [V asked] [O {疑問詞節| [C whose umbrella] [S it] [V was]}].', {
    chunks: [
      ['One evening,', 'ある晩'],
      ['her little brother asked', '弟が尋ねました'],
      ['whose umbrella it was', 'それはだれの傘なのかを'],
    ],
    notes: {
      'whose umbrella it was': '文の中に入った疑問文なので、it was の語順になります。',
    },
  }),
  st('[S Mina] [V told] [O1 him] [O2 the whole story], [接 and] [S he] [V looked] [C puzzled].', {
    chunks: [
      ['Mina told him the whole story,', 'ミナは彼に話の全部を伝え'],
      ['and he looked puzzled', '彼は不思議そうな顔をしました'],
    ],
    notes: {
      'and he looked puzzled': 'look＋形容詞で「〜に見える」。姉がなぜ店を避けるのか、弟には分からなかったのです。',
    },
  }),
  st('[S He] [V said] [O {that節| [接 that] [S the old man] [V was] [M probably] [C {並列| not angry | but worried {前| about her}}]}].', {
    chunks: [
      ['He said that the old man', '彼は、その年を取った人は〜と言いました'],
      ['was probably not angry', 'おそらく怒っているのではなく'],
      ['but worried about her', '彼女を心配しているのだと'],
    ],
    notes: {
      'was probably not angry': 'not A but B で「A ではなくて B」。A が angry、B が worried about her です。',
    },
  }),
  st('[S Mina] [V had] [M never] [V thought] [M {前| about the feelings {前| of the owner}}].', {
    chunks: [
      ['Mina had never thought', 'ミナは一度も考えたことがありませんでした'],
      ['about the feelings of the owner', '主人の気持ちについて'],
    ],
    notes: {
      'Mina had never thought': 'had never thought は過去完了で、「その時まで一度も考えたことがなかった」です。',
    },
  }),
  st('[S She] [V had thought] [M only] [M {前| about her own shame}].', {
    chunks: [
      ['She had thought only', '彼女は〜だけを考えていました'],
      ['about her own shame', '自分の恥ずかしさについて'],
    ],
    notes: {
      'about her own shame': 'own は「自分自身の」。前の文の the feelings of the owner と対になっています。',
    },
  }),
  st('[M {前| On Saturday}], [S she] [V carried] [O the umbrella] [M {前| to the shop}].', {
    chunks: [
      ['On Saturday,', '土曜日に'],
      ['she carried the umbrella to the shop', '彼女は傘を店へ持っていきました'],
    ],
    notes: {
      'On Saturday,': '1週間避けていた店へ、弟の言葉のあとで初めて行きます。',
    },
  }),
  st('[S A notice {前| on the door}] [V said] [O {that節| [接 that] [S the shop] [V would close] [M {前| at the end {前| of the month}}]}].', {
    chunks: [
      ['A notice on the door said', 'ドアの張り紙には書いてありました'],
      ['that the shop would close', '店は閉まると'],
      ['at the end of the month', 'その月の終わりに'],
    ],
    notes: {
      'A notice on the door said': '紙や看板が主語の say は「〜と書いてある」です。',
    },
  }),
  st('[S Her heart] [V sank], [接 but] [S the lights {形容詞>the lights| inside}] [V were] [M still] [C on].', {
    chunks: [
      ['Her heart sank,', '彼女の気持ちは沈みましたが'],
      ['but the lights inside were still on', '中の明かりはまだついていました'],
    ],
    notes: {
      'Her heart sank,': 'sank は sink の過去形。心が沈む、つまり「がっかりする」という意味です。',
      'but the lights inside were still on': 'on はここでは「（明かりが）ついて」という意味です。',
    },
  }),
  st('[S The owner] [V smiled] [M {前| with relief}] [M {副詞節:時| [接 when] [S he] [V saw] [O her]}].', {
    chunks: [
      ['The owner smiled with relief', '主人はほっとしてほほえみました'],
      ['when he saw her', '彼女を見たときに'],
    ],
    notes: {
      'The owner smiled with relief': 'relief は「安心」。怒っていなかったことが、この語から分かります。',
    },
  }),
  st('[S He] [V had hoped] [O {that節| [接 that] [S she] [V had reached] [O home] [M safely] [M that night]}].', {
    chunks: [
      ['He had hoped that she', '彼は、彼女が〜ことを願っていました'],
      ['had reached home safely that night', 'あの夜、無事に家に着いていた（ことを）'],
    ],
    notes: {
      'He had hoped that she': 'had hoped は過去完了で、ミナが店へ来る前からずっとそう願っていたことを表します。',
    },
  }),
  st('[S Mina] [V apologized] [M {前| to him}] [接 and] [V offered] [O {to:名詞| [V to carry] [O the heavy boxes {前| in the back room}]}].', {
    chunks: [
      ['Mina apologized to him', 'ミナは彼に謝り'],
      ['and offered to carry the heavy boxes', '重い箱を運ぶことを申し出ました'],
      ['in the back room', '奥の部屋の'],
    ],
    notes: {
      'and offered to carry the heavy boxes': 'offer to 〜 で「〜しようと申し出る」です。',
    },
  }),
  st('[S They] [V worked] [M together] [M {副詞節:時| [接 until] [S the sun] [V went down]}].', {
    chunks: [
      ['They worked together', '2人はいっしょに働きました'],
      ['until the sun went down', '日が沈むまで'],
    ],
    notes: {
      'until the sun went down': 'until は「〜するまでずっと」。go down は「沈む」です。',
    },
  }),
  st('[M {副詞節:時| [接 Before] [S she] [V left]}], [S the owner] [V gave] [O the umbrella] [M back] [M {前| to her}].', {
    chunks: [
      ['Before she left,', '彼女が帰る前に'],
      ['the owner gave the umbrella back to her', '主人は傘を彼女にもう一度渡しました'],
    ],
    notes: {
      'the owner gave the umbrella back to her': 'give A back to B で「A を B に戻す」。返しに来た傘を、またミナに渡したのです。',
    },
  }),
  st('[S He] [V asked] [O her] [C {to:補語| [V to lend] [O it] [M {前| to someone {関係>someone| [S who] [V needed] [O it]}}]}].', {
    chunks: [
      ['He asked her to lend it', '彼は彼女に、それを貸すように頼みました'],
      ['to someone who needed it', 'それを必要とする人に'],
    ],
    notes: {
      'He asked her to lend it': 'ask A to 〜 で「A に〜するように頼む」。貸すのは her（ミナ）です。',
    },
  }),
  st('[M Two months later], [S it] [V rained] [M hard] [M {前| after school}].', {
    chunks: [
      ['Two months later,', '2か月後'],
      ['it rained hard after school', '放課後に雨が激しく降りました'],
    ],
    notes: {
      'it rained hard after school': 'it は天気を表す主語で、訳しません。hard は「激しく」です。',
    },
  }),
  st('[S Mina] [V noticed] [O a new student {関係>a new student| [S who] [V was standing] [M alone] [M {前| at the gate}]}].', {
    chunks: [
      ['Mina noticed a new student', 'ミナは新入生に気づきました'],
      ['who was standing alone at the gate', '校門のところに一人で立っている'],
    ],
    notes: {
      'who was standing alone at the gate': '前の a new student を説明します。雨の日に一人で立つようすが、第1段落のミナと同じです。',
    },
  }),
  st('[S She] [V opened] [O the green umbrella] [接 and] [V walked] [M {前| toward him}].', {
    chunks: [
      ['She opened the green umbrella', '彼女は緑の傘を開き'],
      ['and walked toward him', '彼のほうへ歩いていきました'],
    ],
    notes: {
      'and walked toward him': 'toward は「〜のほうへ」と向かう方向を表します。',
    },
  }),
  st('[M This time], [S she] [V told] [O1 him] [O2 {that節| [接 that] [S he] [V could return] [O it] [M {前| on any day}], [M even {前| on a rainy one}]}].', {
    chunks: [
      ['This time,', '今度は'],
      ['she told him', '彼女が彼に伝えました'],
      ['that he could return it on any day,', 'どんな日にそれを返してもよいと'],
      ['even on a rainy one', '雨の日でも'],
    ],
    notes: {
      'even on a rainy one': 'one は day のくり返しを避けた語です。返しにくくて困った自分の経験から、「晴れた日に」とは言わなかったのです。',
    },
  }),
])
