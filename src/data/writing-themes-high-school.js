// テーマ別英作文：高校入試の自由英作文から出題する課題（5級・4級・3級）。
//
// 課題の作りは src/lib/writingBranch.js の説明のとおり。node の候補を選ぶと、その候補の語句（key）を
// 含む区切り（seg）を並べ替え、next の node へ進む。模範解答（models）はどれも、ある選び方の経路の文章と
// 一字一句同じになる（tests/writing-theme-exam.test.mjs が確かめる）。
// もとにした入試と公表された正答例は docs/audits/writing-theme-exam-basis.json（管理用。画面には出さない）。

import { node, option, theme } from './writingThemeBuild.js'

export const HIGH_SCHOOL_WRITING_THEMES = [
  // ───────────────── 5級 ─────────────────
  theme({
    id: 'wt_5_important_thing',
    level: '5',
    genre: '質問に答える',
    title: 'あなたにとって大切なものは？',
    emoji: '🎒',
    scene: '中学生が「物を大切に使う」ことについて英語で発表し、最後に聞き手へ質問しました。',
    question: 'What is an important thing to you?',
    task: '質問に対するあなたの答えと、その理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['大切なものを1つ答えた', 'because で理由を書いた', 'その物とのこれからを書いた'],
    models: [
      'My pencil case is very important to me because it was a present from my friends for my birthday. I want to use it for a long time.',
    ],
    start: 'thing',
    nodes: {
      thing: node('答え', '大切なものを選ぼう', [
        option('[My pencil case]', '筆箱がとても大切', '[My pencil case] is very important to me', 'wg_important_to', 'be important to me で「私にとって大切だ」。主語の My pencil case は1つなので is。', 'whyCase'),
        option('[My bike]', '自転車がとても大切', '[My bike] is very important to me', 'wg_important_to', 'bike は bicycle の話し言葉。My bike が主語なので is を使う。', 'whyBike'),
        option('[My dictionary]', '辞書がとても大切', '[My dictionary] is very important to me', 'wg_important_to', 'very は important を強める。to me は「私にとって」。', 'whyDictionary'),
      ]),
      whyCase: node('理由', 'なぜ大切なのか、理由を選ぼう', [
        option('[a present]', '友達からの誕生日プレゼントだから', 'because it was [a present] from my friends for my birthday.', 'wg_because', 'because の後ろは it was ... と主語と動詞のある文。「誕生日に」は for my birthday。', 'wishCase'),
        option('[my mother]', '母が買ってくれたから', 'because [my mother] bought it for me.', 'wg_because', 'buy A for B で「BにAを買う」。buy の過去形は bought。', 'wishCase'),
      ]),
      wishCase: node('これから', 'これからのことを書こう', [
        option('[for a long time]', '長く使いたい', 'I want to use it [for a long time].', 'wg_to_purpose', 'want to の後ろは動詞の原形 use。for a long time は「長い間」。', null),
        option('[every day]', '毎日学校へ持っていく', 'I take it to school [every day].', 'wg_simple_present', 'take A to B で「AをBへ持っていく」。毎日のことなので現在形。', null),
      ]),
      whyBike: node('理由', 'なぜ大切なのか、理由を選ぼう', [
        option('[to school]', '毎日それで学校へ行くから', 'because I ride it [to school] every day.', 'wg_because', 'ride は自転車や馬に「乗る」。every day があるので現在形。', 'wishBike'),
        option('[my grandfather]', '祖父がくれたから', 'because [my grandfather] gave it to me.', 'wg_because', 'give A to B で「BにAをあげる」。give の過去形は gave。', 'wishBike'),
      ]),
      wishBike: node('これから', 'これからのことを書こう', [
        option('[many places]', 'それでいろいろな所へ行ける', 'I can go to [many places] with it.', 'wg_can', 'can の後ろは動詞の原形 go。with it は「それを使って」。', null),
        option('[take care of]', '週末ごとに手入れをする', 'I [take care of] it every weekend.', 'wg_simple_present', 'take care of で「〜の世話をする・手入れをする」。of の後ろに it を置く。', null),
      ]),
      whyDictionary: node('理由', 'なぜ大切なのか、理由を選ぼう', [
        option('[study English]', '英語の勉強を助けてくれるから', 'because it helps me [study English] every day.', 'wg_help_do', 'help 人 動詞の原形 で「人が〜するのを手伝う」。helps の s は主語 it に合わせる。', 'wishDictionary'),
        option('[my sister]', '姉がくれたから', 'because [my sister] gave it to me last year.', 'wg_because', 'last year があるので過去形 gave。give A to B で「BにAをあげる」。', 'wishDictionary'),
      ]),
      wishDictionary: node('これから', 'これからのことを書こう', [
        option('[for a long time]', '長く使いたい', 'I want to use it [for a long time].', 'wg_to_purpose', 'want to の後ろは動詞の原形。it は辞書を指す。', null),
        option('[new words]', 'それで新しい単語を学ぶ', 'I learn [new words] with it.', 'wg_simple_present', 'learn は「学んで身につける」。with it で「それを使って」。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_5_best_season',
    level: '5',
    genre: '友達の質問に答える',
    title: '日本に来るならどの季節？',
    emoji: '🌸',
    scene: 'オーストラリアの家族が日本へ遊びに来ます。友達のルーシーに、日本に来るならいちばんよい季節を聞かれました。',
    question: 'Which is the best season to come to Japan? I want to know your opinion and the reason.',
    task: 'あなたの考えと理由を15語以上の英語で書く。',
    wordRange: [15, 35],
    rubric: ['いちばんよい季節を答えた', 'その季節にできることを書いた', 'もう一言そえた'],
    models: [
      'I think spring is the best season. They can see beautiful cherry blossoms in many parks. It is not too hot or too cold.',
    ],
    start: 'season',
    nodes: {
      season: node('答え', 'いちばんよい季節を選ぼう', [
        option('[spring]', '春がいちばん', 'I think [spring] is the best season.', 'wg_opinion_claim', 'I think の後ろに「春がいちばんよい季節だ」という文を続ける。best の前に the。', 'spring'),
        option('[summer]', '夏がいちばん', 'I think [summer] is the best season.', 'wg_opinion_claim', '季節の名前は小文字で書く。the best season で「いちばんよい季節」。', 'summer'),
        option('[autumn]', '秋がいちばん', 'I think [autumn] is the best season.', 'wg_opinion_claim', '秋はアメリカでは fall とも言う。the best は good の最上級。', 'autumn'),
        option('[winter]', '冬がいちばん', 'I think [winter] is the best season.', 'wg_opinion_claim', 'I think (that) の that は書かなくてよい。', 'winter'),
      ]),
      spring: node('できること', '春にできることを選ぼう', [
        option('[cherry blossoms]', '多くの公園で桜が見られる', 'They can see beautiful [cherry blossoms] in many parks.', 'wg_can', 'They は来る家族。can の後ろは原形 see。桜の花は cherry blossoms。', 'springMore'),
        option('[school year]', '日本の学校の1年が始まる季節', 'The new [school year] starts in April in Japan.', 'wg_simple_present', '主語 The new school year は単数なので starts。in April で「4月に」。', 'springMore'),
      ]),
      springMore: node('もう一言', 'もう一言そえよう', [
        option('[not too hot]', '暑すぎも寒すぎもしない', 'It is [not too hot] or too cold.', 'wg_feeling', '天気や気温の文は It を主語にする。not too A or too B で「AすぎずBすぎない」。', null),
        option('[walk]', '桜の下を歩いて楽しめる', 'They can enjoy a [walk] under the trees.', 'wg_can', 'enjoy a walk で「散歩を楽しむ」。under the trees は「木の下で」。', null),
      ]),
      summer: node('できること', '夏にできることを選ぼう', [
        option('[summer festivals]', '夏祭りと花火を楽しめる', 'They can enjoy [summer festivals] and fireworks.', 'wg_can', 'enjoy の後ろに楽しむもの。and で2つを並べる。', 'summerMore'),
        option('[swim]', 'いっしょに海で泳げる', 'They can [swim] in the sea with us.', 'wg_can', 'can の後ろは原形 swim。with us で「私たちと」。', 'summerMore'),
      ]),
      summerMore: node('もう一言', 'もう一言そえよう', [
        option('[a hat]', '暑いので帽子を持ってくるとよい', 'It is very hot, so they should bring [a hat].', 'wg_reason_result', 'so の前が理由、後ろが結果。should は「〜したほうがよい」。', null),
        option('[watch]', 'いっしょに花火を見たい', 'I want to [watch] fireworks with them.', 'wg_to_purpose', 'want to の後ろは原形 watch。with them は「その家族と」。', null),
      ]),
      autumn: node('できること', '秋にできることを選ぼう', [
        option('[red and yellow leaves]', '山で赤や黄色の葉が見られる', 'They can see [red and yellow leaves] in the mountains.', 'wg_can', '紅葉は red and yellow leaves で言える。in the mountains で「山で」。', 'autumnMore'),
        option('[fruit]', '秋の果物がおいしい', 'Japanese [fruit] like grapes and apples is delicious in autumn.', 'wg_simple_present', 'fruit はひとまとまりで数えないので is。like は「〜のような」。', 'autumnMore'),
      ]),
      autumnMore: node('もう一言', 'もう一言そえよう', [
        option('[not too hot]', '暑すぎも寒すぎもしない', 'It is [not too hot] or too cold.', 'wg_feeling', '気温の文は It を主語にする。not too A or too B で「AすぎずBすぎない」。', null),
        option('[travel]', '旅行しやすい季節', 'It is a good season to [travel] around Japan.', 'wg_it_to', 'a good season to travel で「旅行するのによい季節」。to の後ろは原形。', null),
      ]),
      winter: node('できること', '冬にできることを選ぼう', [
        option('[ski]', '北海道や長野でスキーができる', 'They can [ski] in Hokkaido or Nagano.', 'wg_can', 'ski は「スキーをする」という動詞。can の後ろなので原形。', 'winterMore'),
        option('[snow]', '日本の雪を楽しめる', 'They can enjoy the [snow] in Japan.', 'wg_can', 'snow は数えない名詞。the snow in Japan で「日本の雪」。', 'winterMore'),
      ]),
      winterMore: node('もう一言', 'もう一言そえよう', [
        option('[summer in Australia]', 'そのころオーストラリアは夏なので雪が特別', 'It is [summer in Australia] then, so snow will be special for them.', 'wg_reason_result', '南半球のオーストラリアは12月ごろが夏。then は「そのころ」。', null),
        option('[hot springs]', '温泉も楽しめる', 'They can also enjoy [hot springs].', 'wg_can', '温泉は hot spring(s)。also は can と動詞の間に置く。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_5_local_food',
    level: '5',
    genre: '意見に賛成・反対',
    title: '地元の食べ物を買うのはよいこと？',
    emoji: '🥬',
    scene: '知美（ともみ）さんが「地元でつくられた食べ物を買うと、運ぶ燃料が少なくて環境によい」と発表しました。健太さんは「地元の食べ物を買うのは、環境のためだけでなく私たちのためにもよい」と感想を言いました。',
    question: 'I think it is good to buy the food produced in our local area not only for the environment but also for us.',
    task: '健太さんの意見について、あなたの考えとその理由を10語以上の英語で書く。知美さんが話したこと（燃料・環境）とは違う内容にする。',
    wordRange: [10, 30],
    rubric: ['賛成か反対かを書いた', '知美さんと違う理由を書いた'],
    models: [
      'I agree with Kenta because we can get fresh vegetables in season.',
    ],
    start: 'stance',
    nodes: {
      stance: node('立場', '健太さんの意見に賛成？反対？', [
        option('[I agree]', '賛成', '[I agree] with Kenta', 'wg_agree_with', 'agree with 人 で「人に賛成する」。理由は because で続ける。', 'agreeWhy'),
        option('[I don\'t agree]', '反対', '[I don\'t agree] with Kenta', 'wg_agree_with', '反対は don\'t agree with 人。disagree with 人 とも言える。', 'disagreeWhy'),
      ]),
      agreeWhy: node('理由', '賛成の理由を選ぼう', [
        option('[fresh vegetables]', '旬の新鮮な野菜が手に入る', 'because we can get [fresh vegetables] in season.', 'wg_because', 'in season は「旬の」。get は「手に入れる」。', null),
        option('[the farmers]', '育てた農家の人と話せる', 'because we can talk with [the farmers] who grow the food.', 'wg_relative_clause', 'who grow the food が the farmers を後ろから説明する。', 'agreeMore'),
        option('[safe]', 'だれが作ったか分かり安心', 'because we feel [safe] when we know who grows it.', 'wg_because', 'feel safe で「安心する」。who grows it は know の目的語。', 'agreeMore'),
      ]),
      agreeMore: node('もう一言', 'もう一言そえよう', [
        option('[the market]', '近くの市場へ行きたい', 'I want to go to [the market] near my house.', 'wg_to_purpose', 'want to の後ろは原形 go。near my house が the market を説明する。', null),
        option('[delicious]', '地元の食べ物はおいしい', 'Local food is also [delicious].', 'wg_feeling', 'also は be動詞の後ろに置く。local food は「地元の食べ物」。', null),
      ]),
      disagreeWhy: node('理由', '反対の理由を選ぼう', [
        option('[more expensive]', '地元の食べ物は高いことがある', 'because local food is sometimes [more expensive].', 'wg_because', 'sometimes は be動詞の後ろ。more expensive は expensive の比較級。', 'disagreeMore'),
        option('[bananas]', '地元ではバナナなどが作れない', 'because we cannot grow [bananas] in our area.', 'wg_because', 'cannot の後ろは原形 grow。in our area は「私たちの地域で」。', 'disagreeMore'),
      ]),
      disagreeMore: node('もう一言', 'もう一言そえよう', [
        option('[other countries]', 'ほかの国の食べ物も必要', 'We also need food from [other countries].', 'wg_simple_present', 'also は一般動詞 need の前に置く。from other countries で「ほかの国からの」。', null),
        option('[choose]', '自分で選べばよい', 'We should [choose] food for ourselves.', 'wg_modal_proposal', 'should の後ろは原形。for ourselves は「自分で」。', null),
      ]),
    },
  }),

  // ───────────────── 4級 ─────────────────
  theme({
    id: 'wt_4_movies',
    level: '4',
    genre: '先生の問いかけに答える',
    title: '映画は家で見る？映画館で見る？',
    emoji: '🎬',
    scene: '英語のジョーンズ先生が、映画の見方についてクラスに問いかけました。',
    question: 'I like watching movies at home, but my friend likes watching movies in a theater. How about you?',
    task: 'あなた自身の考えとその理由を20語以上35語以内の英語で書く。',
    wordRange: [20, 35],
    rubric: ['どちらが好きかを書いた', '理由を2つ書いた'],
    models: [
      'I like watching movies in a theater. When I go to the theater, I can enjoy the latest movie. Also, I can enjoy the powerful sound there.',
      'I like watching movies at home. I can watch my favorite movies on the internet in my free time. Also, watching movies at home is cheaper.',
    ],
    start: 'place',
    nodes: {
      place: node('答え', 'どちらで見るのが好き？', [
        option('[in a theater]', '映画館で見るのが好き', 'I like watching movies [in a theater].', 'wg_like_ing', 'like の後ろに watching（動名詞）。in a theater で「映画館で」。', 'theater1'),
        option('[at home]', '家で見るのが好き', 'I like watching movies [at home].', 'wg_like_ing', 'like watching で「見ることが好き」。at home は「家で」。', 'home1'),
      ]),
      theater1: node('理由1', '映画館のよいところを選ぼう', [
        option('[the latest movie]', '最新の映画が見られる', 'When I go to the theater, I can enjoy [the latest movie].', 'wg_when_clause', 'When I go ... が「行くとき」。文の前に置くとコンマで区切る。latest は「最新の」。', 'theater2'),
        option('[big screen]', '大きな画面でわくわくする', 'The [big screen] makes movies more exciting.', 'wg_make_oc', 'make A B で「AをBにする」。more exciting は exciting の比較級。', 'theater2'),
      ]),
      theater2: node('理由2', 'もう1つのよいところを選ぼう', [
        option('[the powerful sound]', '迫力のある音を楽しめる', 'Also, I can enjoy [the powerful sound] there.', 'wg_signpost', 'Also, で理由を足す。there は「そこで（映画館で）」。', null),
        option('[my friends]', '友達と同じ時間を楽しめる', 'Also, I can share the exciting time with [my friends].', 'wg_signpost', 'share A with B で「AをBと分かち合う」。', null),
      ]),
      home1: node('理由1', '家で見るよいところを選ぼう', [
        option('[on the internet]', '好きな映画を空いた時間にネットで見られる', 'I can watch my favorite movies [on the internet] in my free time.', 'wg_can', 'on the internet で「インターネットで」。in my free time は「空いた時間に」。', 'home2'),
        option('[stop]', '見たいときに止められる', 'I can [stop] the movie when I want to.', 'wg_when_clause', 'when I want to の後ろの stop は省いてよい（to で止める）。', 'home2'),
      ]),
      home2: node('理由2', 'もう1つのよいところを選ぼう', [
        option('[cheaper]', '家で見るほうが安い', 'Also, watching movies at home is [cheaper].', 'wg_gerund_subject', 'watching movies at home が主語の動名詞。1つのことなので is。cheaper は cheap の比較級。', null),
        option('[my own snacks]', '自分のお菓子を食べられる', 'Also, I can eat [my own snacks] there.', 'wg_signpost', 'my own で「自分自身の」。there は「そこで（家で）」。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_4_photo_place',
    level: '4',
    genre: '相手に助言する',
    title: '写真家の友達をどこへ案内する？',
    emoji: '📷',
    scene: '英語のグリーン先生の友達（アメリカの写真家）が春に滋賀県へ来ます。写真をとるのによい場所を先生に聞かれました。',
    question: 'I want to take her to a nice place in Shiga to take pictures, but I don\'t know where to go. Could you give me good advice?',
    task: 'あなた自身の考えとその理由を15語以上35語以内の英語で書く。',
    wordRange: [15, 35],
    rubric: ['連れて行く場所を勧めた', 'そこで見られるものを書いた', '相手へ一言で結んだ'],
    models: [
      'You should take your friend to Omihachiman. You can see old houses along the streets and enjoy a boat tour. I am sure that she can take nice pictures.',
    ],
    start: 'place',
    nodes: {
      place: node('勧める場所', 'どこを勧める？', [
        option('[Omihachiman]', '近江八幡（おうみはちまん）', 'You should take your friend to [Omihachiman].', 'wg_should_advice', 'should で「〜するとよい」と勧める。take A to B で「AをBへ連れて行く」。', 'omi'),
        option('[Hikone Castle]', '彦根城（ひこねじょう）', 'You should take your friend to [Hikone Castle].', 'wg_should_advice', '城の名前は大文字で書き始める。take A to B は「AをBへ連れて行く」。', 'hikone'),
        option('[Lake Biwa]', '琵琶湖（びわこ）', 'You should take your friend to [Lake Biwa].', 'wg_should_advice', '湖の名前は Lake のあとに名前を続ける。', 'biwa'),
      ]),
      omi: node('見られるもの', '近江八幡（おうみはちまん）で見られるものを選ぼう', [
        option('[old houses]', '通りに古い家が並び、舟めぐりができる', 'You can see [old houses] along the streets and enjoy a boat tour.', 'wg_can', 'along the streets で「通りに沿って」。and で see と enjoy を並べる。', 'end'),
        option('[the boats]', '古い運河の舟をとれる', 'She can take pictures of [the boats] on the old canal.', 'wg_can', 'take pictures of A で「Aの写真をとる」。canal は「運河」。', 'end'),
      ]),
      hikone: node('見られるもの', '彦根城（ひこねじょう）で見られるものを選ぼう', [
        option('[cherry blossoms]', '春は城のまわりに桜が咲く', 'She can see [cherry blossoms] around the castle in spring.', 'wg_can', 'around the castle で「城のまわりに」。in spring は「春に」。', 'end'),
        option('[400 years old]', '城は400年以上前のもの', 'The castle is more than [400 years old].', 'wg_simple_present', '〜 years old で建物の古さも言える。more than は「〜より多い」。', 'end'),
      ]),
      biwa: node('見られるもの', '琵琶湖（びわこ）で見られるものを選ぼう', [
        option('[the largest lake]', '日本でいちばん大きな湖', 'It is [the largest lake] in Japan.', 'wg_superlative', 'the largest は large の最上級。in Japan で範囲を示す。', 'end'),
        option('[the sunset]', '湖に沈む夕日が見られる', 'She can see [the sunset] over the lake.', 'wg_can', 'over the lake で「湖の上に」。the sunset は「夕日」。', 'end'),
      ]),
      end: node('結び', '最後の一文を選ぼう', [
        option('[nice pictures]', 'きっとよい写真がとれる', 'I am sure that she can take [nice pictures].', 'wg_im_sure', 'I am sure that ... で「きっと〜だと思う」。that の後ろは文。', null),
        option('[her visit]', '滞在を楽しんでほしい', 'I hope she will enjoy [her visit] to Shiga.', 'wg_email_closing', 'I hope の後ろに文。her visit to Shiga で「滋賀への訪問」。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_4_festival_ad',
    level: '4',
    genre: '2つの案から選ぶ',
    title: 'お祭りを知らせるならポスター？動画？',
    emoji: '🪁',
    scene: '鈴さんが地元の大凧（おおだこ）合戦を発表し、「多くの人にお祭りを紹介したい。紙のポスターを描くか、お祭りの動画を作るか、どちらがよいと思う？」と問いかけました。',
    question: 'I have two ideas to do so – drawing paper posters or making festival videos. Can you tell me your opinion?',
    task: '2つのアイデアのどちらかを選び、あなたの考えとその理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['どちらのアイデアかを書いた', 'それで人に伝わる理由を書いた'],
    models: [
      'I think drawing paper posters is better. We can put the posters in stations and shops. People who visit there can see them easily.',
    ],
    start: 'idea',
    nodes: {
      idea: node('答え', 'どちらのアイデアを選ぶ？', [
        option('[drawing paper posters]', '紙のポスターを描くのがよい', 'I think [drawing paper posters] is better.', 'wg_gerund_subject', 'drawing paper posters（ポスターを描くこと）が主語。1つのことなので is。', 'poster1'),
        option('[making festival videos]', 'お祭りの動画を作るのがよい', 'I think [making festival videos] is better.', 'wg_gerund_subject', 'making festival videos が主語の動名詞。better は good の比較級。', 'video1'),
      ]),
      poster1: node('理由1', 'ポスターのよいところを選ぼう', [
        option('[stations]', '駅や店に貼れる', 'We can put the posters in [stations] and shops.', 'wg_can', 'put A in B で「AをBに置く・貼る」。', 'poster2'),
        option('[the big kites]', '大きな凧（たこ）の絵をかける', 'We can draw [the big kites] on the posters.', 'wg_can', 'draw は「絵をかく」。on the posters で「ポスターに」。', 'poster3'),
      ]),
      poster2: node('理由2', '貼ったあとの様子を選ぼう', [
        option('[easily]', '訪れた人が簡単に見られる', 'People who visit there can see them [easily].', 'wg_relative_clause', 'who visit there が People を後ろから説明する。easily は「簡単に」。', null),
        option('[every day]', '毎日たくさんの人が通る', 'Many people walk past them [every day].', 'wg_simple_present', 'walk past で「そばを通り過ぎる」。毎日のことなので現在形。', null),
      ]),
      poster3: node('理由2', '絵のよさを選ぼう', [
        option('[understand]', '英語が読めない人にも分かる', 'People who cannot read Japanese can [understand] them, too.', 'wg_relative_clause', 'who cannot read Japanese が People を説明する。too は文の最後に。', null),
        option('[exciting]', '絵でお祭りの楽しさが伝わる', 'Pictures can show how [exciting] the festival is.', 'wg_indirect_question', 'how exciting the festival is で「お祭りがどれほどわくわくするか」。疑問文の語順にしない。', null),
      ]),
      video1: node('理由1', '動画のよいところを選ぼう', [
        option('[moving]', '凧（たこ）が動く様子を見せられる', 'People can see the big kites [moving] in the videos.', 'wg_see_ing', 'see A moving で「Aが動いているのを見る」。', 'video2'),
        option('[on the internet]', 'インターネットに載せられる', 'We can put the videos [on the internet].', 'wg_can', 'put A on the internet で「Aをインターネットに載せる」。', 'video3'),
      ]),
      video2: node('理由2', '見た人の様子を選ぼう', [
        option('[want to]', 'お祭りに来たくなる', 'They will [want to] visit the festival.', 'wg_future_plan', 'will の後ろは原形 want。want to の後ろも原形 visit。', null),
        option('[the sound]', '綱引きの音も伝わる', 'They can also hear [the sound] of the tug-of-war.', 'wg_can', 'also は can と動詞の間に置く。tug-of-war は「綱引き」。', null),
      ]),
      video3: node('理由2', '見る人のことを選ぼう', [
        option('[all over the world]', '世界中の人がいつでも見られる', 'People [all over the world] can watch them at any time.', 'wg_can', 'all over the world で「世界中の」。at any time は「いつでも」。', null),
        option('[share]', '見た人が友達に広められる', 'People who watch them can [share] them with their friends.', 'wg_relative_clause', 'who watch them が People を説明する。share A with B で「AをBと共有する」。', null),
      ]),
    },
  }),

  // ───────────────── 3級 ─────────────────
  theme({
    id: 'wt_3_tour_choice',
    level: '3',
    genre: '2つの案から選ぶ',
    title: '留学生と参加するならどちらのツアー？',
    emoji: '🚌',
    scene: 'オーストラリアの生徒が町に来ます。案内に英語の説明がないお寺をめぐる「市内バスツアー」と、農家の人とジャム作りをする「農場ツアー」のどちらにいっしょに参加するか、話し合っています。',
    question: 'Which tour is better to join, the City Bus Tour or the Farm Tour?',
    task: '2つのツアーからどちらか1つを選び、選んだツアーとその理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['どちらのツアーかを書いた', '留学生にとってのよさを理由にした'],
    models: [
      'The City Bus Tour is better. If we explain the temple\'s history to them in English, they will understand it and feel happy.',
      'The Farm Tour looks more exciting because the Australian students will enjoy learning how to cook jam by communicating with local farmers and us.',
    ],
    start: 'tour',
    nodes: {
      tour: node('答え', 'どちらのツアーを選ぶ？', [
        option('[The City Bus Tour]', '市内バスツアーがよい', '[The City Bus Tour] is better.', 'wg_comparative_better', 'better は good の比較級。「（もう一方より）よい」を一語で表す。', 'bus1'),
        option('[The Farm Tour]', '農場ツアーのほうがおもしろそう', '[The Farm Tour] looks more exciting', 'wg_look_adj', 'look ＋形容詞で「〜に見える」。exciting の比較級は more exciting。', 'farm1'),
      ]),
      bus1: node('理由', 'バスツアーを選ぶ理由を選ぼう', [
        option('[the temple\'s history]', 'お寺の歴史を英語で説明できる', 'If we explain [the temple\'s history] to them in English,', 'wg_condition', 'If の文の中は未来のことでも現在形 explain。explain A to 人 で「人にAを説明する」。', 'bus2'),
        option('[our city]', '自分たちの町を見せられる', 'We can show them [our city] from the bus.', 'wg_give_oo', 'show 人 物 で「人に物を見せる」。from the bus は「バスから」。', 'bus3'),
      ]),
      bus2: node('結果', '説明するとどうなる？', [
        option('[feel happy]', '分かってうれしく思う', 'they will understand it and [feel happy].', 'wg_future_plan', 'will の後ろに understand と feel の2つの原形を and で並べる。', null),
        option('[Japanese culture]', '日本の文化を学べる', 'they can learn about [Japanese culture].', 'wg_can', 'learn about A で「Aについて学ぶ」。', null),
      ]),
      bus3: node('結果', '見せるとどうなる？', [
        option('[good memories]', '町でよい思い出ができる', 'They will make [good memories] in our city.', 'wg_future_plan', 'make memories で「思い出をつくる」。will の後ろは原形。', null),
        option('[study English]', '案内のために英語を勉強できる', 'We can also [study English] to guide them.', 'wg_infinitive_purpose', 'to guide them は「彼らを案内するために」と目的を表す。', null),
      ]),
      farm1: node('理由', '農場ツアーを選ぶ理由を選ぼう', [
        option('[learning]', 'ジャムの作り方を学ぶのを楽しむ', 'because the Australian students will enjoy [learning] how to cook jam', 'wg_enjoy_ing', 'enjoy の後ろは動名詞 learning。how to cook で「作り方」。', 'farm2'),
        option('[fresh fruit]', '新鮮な果物を食べられる', 'because they can eat [fresh fruit] at the farm', 'wg_because', 'because の後ろに主語 they と動詞のある文。at the farm は「農場で」。', 'farm3'),
      ]),
      farm2: node('学び方', 'どうやって学ぶ？', [
        option('[communicating]', '農家の人や私たちと話しながら', 'by [communicating] with local farmers and us.', 'wg_by_ing', 'by の後ろは動名詞 communicating。「〜することによって」。', null),
        option('[together]', '私たちといっしょに作りながら', 'by making it [together] with us.', 'wg_by_ing', 'by making で「作ることによって」。together with us は「私たちといっしょに」。', null),
      ]),
      farm3: node('もう一言', 'もう一言そえよう', [
        option('[talk]', '農家の人と話すこともできる', 'and [talk] with the farmers there.', 'wg_and_but', 'and で can eat と talk を並べる。talk の前の can は省ける。', null),
        option('[different]', 'オーストラリアの果物と違うかもしれない', 'and it may be [different] from fruit in Australia.', 'wg_may', 'may は「〜かもしれない」。different from A で「Aと違う」。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_3_washi',
    level: '3',
    genre: '2つの案から選ぶ',
    title: '和紙の体験はどちらにする？',
    emoji: '📜',
    scene: 'フランスから来る生徒と和紙を使う体験をします。亜希（あき）さんは「和紙のブックカバー作り」、俊（しゅん）さんは「和紙に書道」を提案しました。',
    question: 'Your ideas are good. Which is better to do?',
    task: '2つのアイデアからどちらか1つを選び、選んだアイデアとその理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['どちらのアイデアかを書いた', '和紙のよさに結びつく理由を書いた'],
    models: [
      'Making washi book jackets is better because we can use them for a long time and make them with our favorite color of washi.',
      'I think trying shodo on washi is better. We can enjoy the unique texture of washi by writing letters on it with a writing brush.',
    ],
    start: 'idea',
    nodes: {
      idea: node('答え', 'どちらのアイデアを選ぶ？', [
        option('[Making washi book jackets]', 'ブックカバー作りがよい', '[Making washi book jackets] is better', 'wg_gerund_subject', '主語は動名詞の Making washi book jackets。1つの活動なので is。', 'jacket1'),
        option('[trying shodo on washi]', '和紙に書道がよい', 'I think [trying shodo on washi] is better.', 'wg_gerund_subject', 'trying shodo on washi（和紙に書道をすること）が that 節の主語。', 'shodo1'),
      ]),
      jacket1: node('理由', 'ブックカバーを選ぶ理由を選ぼう', [
        option('[for a long time]', '長く使える', 'because we can use them [for a long time]', 'wg_because', 'them は book jackets。for a long time で「長い間」。', 'jacket2'),
        option('[take home]', '作ったものを持って帰れる', 'because the students can [take home] what they make', 'wg_what_relative', 'what they make で「彼らが作るもの」。take home は「持ち帰る」。', 'jacket3'),
      ]),
      jacket2: node('もう1つの理由', 'もう1つの理由を足そう', [
        option('[our favorite color]', '好きな色の和紙で作れる', 'and make them with [our favorite color] of washi.', 'wg_and_but', 'and で use と make を並べる。with A で「Aを使って」。', null),
        option('[every day]', '本を読むときに毎日使える', 'and use them [every day] when they read books.', 'wg_when_clause', 'when they read books で「本を読むとき」。', null),
      ]),
      jacket3: node('もう1つの理由', 'もう1つの理由を足そう', [
        option('[remember]', '見るたびに日本を思い出せる', 'and [remember] Japan when they see them.', 'wg_when_clause', 'remember は「思い出す」。when they see them で「それを見るとき」。', null),
        option('[light]', '和紙は軽くて丈夫', 'and washi is [light] but strong.', 'wg_and_but', 'but で light と strong の反対向きの性質を並べる。', null),
      ]),
      shodo1: node('理由', '書道を選ぶ理由を選ぼう', [
        option('[the unique texture]', '筆で書いて和紙の質感を楽しめる', 'We can enjoy [the unique texture] of washi', 'wg_can', 'texture は「手ざわり・質感」。unique は「独特の」。', 'shodo2'),
        option('[kanji]', '自分の好きな漢字を書ける', 'The students can write [kanji] they like', 'wg_contact_clause', 'kanji they like で「好きな漢字」。they like が前の名詞を説明する。', 'shodo3'),
      ]),
      shodo2: node('どうやって', 'どうやって楽しむ？', [
        option('[a writing brush]', '筆で文字を書くことで', 'by writing letters on it with [a writing brush].', 'wg_by_ing', 'by writing で「書くことで」。with a writing brush は「筆で」。', null),
        option('[ink]', '墨がにじむのを見ることで', 'by watching the [ink] spread on it.', 'wg_see_ing', 'watch A spread で「Aが広がるのを見る」。', null),
      ]),
      shodo3: node('もう一言', 'もう一言そえよう', [
        option('[France]', 'フランスに持って帰れる', 'and take their works back to [France].', 'wg_and_but', 'take A back to B で「AをBへ持ち帰る」。works は「作品」。', null),
        option('[culture]', '日本の文化を体で感じられる', 'and feel Japanese [culture] with their hands.', 'wg_and_but', 'feel A で「Aを感じる」。with their hands は「手で」。', null),
      ]),
    },
  }),

  theme({
    id: 'wt_3_packages',
    level: '3',
    genre: '自分の考えを書く',
    title: '宅配便を受け取るよい方法は？',
    emoji: '📦',
    scene: '授業で、宅配便の再配達が多くて運転手の仕事が大変なことを学びました。再配達の予定を運転手に伝える方法や、駅やスーパーの宅配ロッカーで受け取る方法があります。',
    question: 'We learned a lot of things about using the re-delivery system through these classes.',
    task: '荷物の受け取り方についてのあなたの考えと、その理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['よいと思う受け取り方を書いた', 'その方法で何がよくなるかを書いた'],
    models: [
      'I think using the re-delivery system is a good way to get packages. If we tell our re-delivery plan to delivery drivers, we can make re-deliveries less.',
    ],
    start: 'way',
    nodes: {
      way: node('考え', 'よいと思う受け取り方を選ぼう', [
        option('[the re-delivery system]', '再配達の仕組みを使う', 'I think using [the re-delivery system] is a good way to get packages.', 'wg_gerund_subject', 'using the re-delivery system が that 節の主語。a good way to get で「受け取るよい方法」。', 'redelivery'),
        option('[delivery lockers]', '宅配ロッカーを使う', 'I think using [delivery lockers] is a good way to get packages.', 'wg_gerund_subject', '動名詞の主語は1つのことなので is。to get は way を説明する。', 'locker'),
      ]),
      redelivery: node('理由', 'どうすればよくなる？', [
        option('[our re-delivery plan]', '再配達の予定を運転手に伝える', 'If we tell [our re-delivery plan] to delivery drivers,', 'wg_condition', 'tell A to 人 で「人にAを伝える」。If の文はコンマで区切る。', 'redeliveryResult'),
        option('[the time]', '家にいる時間を選ぶ', 'If we choose [the time] when we are at home,', 'wg_condition', 'the time when ... で「〜する時間」。If の中は現在形。', 'redeliveryResult'),
      ]),
      redeliveryResult: node('結果', 'その結果を選ぼう', [
        option('[less]', '再配達を減らせる', 'we can make re-deliveries [less].', 'wg_make_oc', 'make A less で「Aを少なくする」。', null),
        option('[only once]', '運転手は1回来るだけでよい', 'delivery drivers have to come [only once].', 'wg_have_to', 'have to の後ろは原形。only once は「一度だけ」。', null),
      ]),
      locker: node('理由', 'ロッカーのよいところを選ぼう', [
        option('[when we are free]', '空いている時に取りに行ける', 'We can go there [when we are free]', 'wg_when_clause', 'when we are free で「時間があるときに」。', 'lockerMore'),
        option('[just visit]', '運転手はロッカーに行くだけでよい', 'Delivery drivers [just visit] the lockers,', 'wg_simple_present', 'just は「〜だけ」。動詞 visit の前に置く。', 'lockerMore2'),
      ]),
      lockerMore: node('もう一言', 'もう一言そえよう', [
        option('[at home]', '家で待たなくてよい', 'and we don\'t have to wait [at home].', 'wg_have_to', 'don\'t have to で「〜しなくてよい」。', null),
        option('[stations]', '駅や店で受け取れる', 'and get our packages at [stations] or supermarkets.', 'wg_and_but', 'and で go と get を並べる。at A or B で「AかBで」。', null),
      ]),
      lockerMore2: node('もう一言', 'もう一言そえよう', [
        option('[easier]', '運転手の仕事が楽になる', 'so their job will be [easier].', 'wg_reason_result', 'so の前が理由、後ろが結果。easier は easy の比較級。', null),
        option('[many times]', '同じ家に何度も行かなくてよい', 'so they do not have to visit the same house [many times].', 'wg_have_to', 'do not have to で「〜しなくてよい」。many times は「何度も」。', null),
      ]),
    },
  }),
]
