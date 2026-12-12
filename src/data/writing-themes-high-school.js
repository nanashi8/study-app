// テーマ別英作文：高校入試の自由英作文から出題する課題（5級・4級・3級）。
//
// 課題の作りは src/data/writingThemeBuild.js の説明のとおり。お題の最初に構成（plans）を選び、区切りごとに
// 書き出し・文法表現（exprs）→ 内容（options）を選んで、先頭のカードのあとの語句を並べる。
// 5級・4級は表現を2つ、3級は2〜3つ出す。模範解答（models）はどれも、ある構成・選び方の文章と
// 一字一句同じになる（tests/writing-theme-exam.test.mjs が確かめる）。
// もとにした入試と公表された正答例は docs/audits/writing-theme-exam-basis.json（管理用。画面には出さない）。

import { expr, node, option, plan, theme } from './writingThemeBuild.js'

// よく使う書き出し。
const BECAUSE = expr('because', 'because', 'because ＋文', '前の文に続けて、そのまま理由を言う', 'wg_because', ' ')
const THIS_IS_BECAUSE = expr('thisIs', 'This is because', 'This is because ＋文', '文をいったん切って、前の文の理由を言う', 'wg_because')
const REASON_IS = expr('reasonIs', 'The reason is that', 'The reason is that ＋文', '「理由は〜ということだ」と、理由をはっきり示す', 'wg_reason_is_that')
const I_THINK = expr('think', 'I think', 'I think ＋文', '「〜だと思う」と、自分の考えだと示して言う', 'wg_opinion_claim')
const ALSO = expr('also', 'Also,', 'Also, ＋文', '「それに」と、もう1つ言いたいことを足す', 'wg_signpost')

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
    rubric: ['大切なものを1つ答えた', '理由を書いた', 'その物とのこれからを書いた'],
    plans: [
      plan('答え→理由→これから', '大切な理由を言い、最後にこれからのことを書く', ['answer', 'reason', 'future'], [
        'My pencil case is very important to me because it was a present from my friends for my birthday. I want to use it for a long time.',
        'I have a very important pencil case. This is because my mother bought it for me. I will take it to school every day.',
        'My bike is very important to me because I ride it to school every day. I want to go to many places with it.',
      ]),
      plan('答え→理由→様子→これから', '理由のあとに、その物の様子を足してくわしく書く', ['answer', 'reason', 'detail', 'future'], [
        'My pencil case is very important to me because it was a present from my friends for my birthday. It has a picture of a flower on it. I want to use it for a long time.',
        'I have a very important pencil case. This is because my mother bought it for me. There is a picture of a cat on it. I will take it to school every day.',
        'My bike is very important to me because I ride it to school every day. It has a big basket on it. I want to go to many places with it.',
      ]),
    ],
    start: 'thing',
    nodes: {
      thing: node('answer', '答え', '答えをどう書き出す？', '大切なものを選ぼう', [
        expr('is', 'My', 'My 〈物〉 is important to me', '自分の物を主語にして、大切だと言い切る', 'wg_important_to'),
        expr('have', 'I have', 'I have a very important 〈物〉', '「とても大切な〜を持っている」と、持ち物として紹介する', 'wg_simple_present'),
      ], [
        option('[pencil case]', '筆箱', '筆箱は pencil case。important は「大切な」で、very で強める。', {
          is: '[pencil case] is very important to me',
          have: 'a very important [pencil case]',
        }, 'whyCase'),
        option('[bike]', '自転車', 'bike は bicycle の話し言葉。important は「大切な」で、very で強める。', {
          is: '[bike] is very important to me',
          have: 'a very important [bike]',
        }, 'whyBike'),
        option('[dictionary]', '辞書', 'dictionary は「辞書」。important は「大切な」で、very で強める。', {
          is: '[dictionary] is very important to me',
          have: 'a very important [dictionary]',
        }, 'whyDictionary'),
      ]),
      whyCase: node('reason', '理由', '理由をどう書き出す？', 'なぜ大切なのか、理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE], [
        option('[a present]', '友達からの誕生日プレゼントだから', 'present は「プレゼント」。from my friends は「友達からの」、for my birthday は「誕生日に」。',
          { because: 'it was [a present] from my friends for my birthday', thisIs: 'it was [a present] from my friends for my birthday' },
          { detail: 'caseLook', future: 'wishCase' }),
        option('[my mother]', '母が買ってくれたから', 'buy A for 人 で「人にAを買う」。buy の過去形は bought。',
          { because: '[my mother] bought it for me', thisIs: '[my mother] bought it for me' },
          { detail: 'caseLook', future: 'wishCase' }),
      ]),
      caseLook: node('detail', '様子', '様子をどう書き出す？', 'どんな筆箱か選ぼう', [
        expr('has', 'It has', 'It has ＋〈ついているもの〉', '前に出た物を It で受けて、「〜がついている」と言う', 'wg_simple_present'),
        expr('there', 'There is', 'There is ＋〈ついているもの〉', 'There is で「〜がある」と、物の様子を言う', 'wg_there_is'),
      ], [
        option('[a flower]', '花の絵がついている', 'a picture of A で「Aの絵」。on it は「それに（筆箱に）」。', { has: 'a picture of [a flower] on it', there: 'a picture of [a flower] on it' }, 'wishCase'),
        option('[a cat]', 'ねこの絵がついている', 'a picture of A で「Aの絵」。cat は「ねこ」で、1ぴきなので a をつける。', { has: 'a picture of [a cat] on it', there: 'a picture of [a cat] on it' }, 'wishCase'),
      ]),
      wishCase: node('future', 'これから', 'これからのことをどう書き出す？', 'これからのことを選ぼう', [
        expr('want', 'I want to', 'I want to ＋動詞', '「〜したい」と、これからの希望を言う', 'wg_to_purpose'),
        expr('will', 'I will', 'I will ＋動詞', '「〜するつもりだ」と、決めていることを言う', 'wg_future_plan'),
      ], [
        option('[for a long time]', '長く使う', 'for a long time は「長い間」。it は筆箱を指す。', { want: 'use it [for a long time]', will: 'use it [for a long time]' }),
        option('[every day]', '毎日学校へ持っていく', 'take A to B で「AをBへ持っていく」。every day は「毎日」。', { want: 'take it to school [every day]', will: 'take it to school [every day]' }),
      ]),
      whyBike: node('reason', '理由', '理由をどう書き出す？', 'なぜ大切なのか、理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE], [
        option('[to school]', '毎日それで学校へ行くから', 'ride は自転車や馬に「乗る」。every day は「毎日」。',
          { because: 'I ride it [to school] every day', thisIs: 'I ride it [to school] every day' },
          { detail: 'bikeLook', future: 'wishBike' }),
        option('[my grandfather]', '祖父がくれたから', 'give A to 人 で「人にAをあげる」。give の過去形は gave。',
          { because: '[my grandfather] gave it to me', thisIs: '[my grandfather] gave it to me' },
          { detail: 'bikeLook', future: 'wishBike' }),
      ]),
      bikeLook: node('detail', '様子', '様子をどう書き出す？', 'どんな自転車か選ぼう', [
        expr('has', 'It has', 'It has ＋〈ついているもの〉', '前に出た物を It で受けて、「〜がついている」と言う', 'wg_simple_present'),
        expr('there', 'There is', 'There is ＋〈ついているもの〉', 'There is で「〜がある」と、物の様子を言う', 'wg_there_is'),
      ], [
        option('[basket]', '大きなかごがついている', 'basket は「かご」。on it は「それに（自転車に）」。', { has: 'a big [basket] on it', there: 'a big [basket] on it' }, 'wishBike'),
        option('[bell]', '小さなベルがついている', 'bell は「ベル」。small は「小さい」で、名詞の前に置く。', { has: 'a small [bell] on it', there: 'a small [bell] on it' }, 'wishBike'),
      ]),
      wishBike: node('future', 'これから', 'これからのことをどう書き出す？', 'これからのことを選ぼう', [
        expr('want', 'I want to', 'I want to ＋動詞', '「〜したい」と、これからの希望を言う', 'wg_to_purpose'),
        expr('will', 'I will', 'I will ＋動詞', '「〜するつもりだ」と、決めていることを言う', 'wg_future_plan'),
      ], [
        option('[many places]', 'それでいろいろな所へ行く', 'go to A で「Aへ行く」。with it は「それに乗って」。', { want: 'go to [many places] with it', will: 'go to [many places] with it' }),
        option('[take care of]', '週末ごとに手入れをする', 'take care of で「〜の世話をする・手入れをする」。of の後ろに it を置く。', { want: '[take care of] it every weekend', will: '[take care of] it every weekend' }),
      ]),
      whyDictionary: node('reason', '理由', '理由をどう書き出す？', 'なぜ大切なのか、理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE], [
        option('[study English]', '英語の勉強を助けてくれるから', 'help 人 動詞の原形 で「人が〜するのを手伝う」。helps の s は主語 it に合わせる。',
          { because: 'it helps me [study English] every day', thisIs: 'it helps me [study English] every day' },
          { detail: 'dictionaryLook', future: 'wishDictionary' }),
        option('[my sister]', '姉がくれたから', 'last year があるので過去形 gave。give A to 人 で「人にAをあげる」。',
          { because: '[my sister] gave it to me last year', thisIs: '[my sister] gave it to me last year' },
          { detail: 'dictionaryLook', future: 'wishDictionary' }),
      ]),
      dictionaryLook: node('detail', '様子', '様子をどう書き出す？', 'どんな辞書か選ぼう', [
        expr('has', 'It has', 'It has ＋〈のっているもの〉', '前に出た物を It で受けて、「〜がのっている」と言う', 'wg_simple_present'),
        expr('there', 'There are', 'There are ＋〈のっているもの〉', '複数のものは There are で「〜がある」と言う', 'wg_there_is'),
      ], [
        option('[many pictures]', '絵がたくさんのっている', 'many の後ろの名詞は複数の形 pictures。in it は「その中に」。', { has: '[many pictures] in it', there: '[many pictures] in it' }, 'wishDictionary'),
        option('[a lot of words]', 'たくさんの単語がのっている', 'a lot of で「たくさんの」。後ろの名詞は複数の形 words。', { has: '[a lot of words] in it', there: '[a lot of words] in it' }, 'wishDictionary'),
      ]),
      wishDictionary: node('future', 'これから', 'これからのことをどう書き出す？', 'これからのことを選ぼう', [
        expr('want', 'I want to', 'I want to ＋動詞', '「〜したい」と、これからの希望を言う', 'wg_to_purpose'),
        expr('will', 'I will', 'I will ＋動詞', '「〜するつもりだ」と、決めていることを言う', 'wg_future_plan'),
      ], [
        option('[for a long time]', '長く使う', 'for a long time は「長い間」。it は辞書を指す。', { want: 'use it [for a long time]', will: 'use it [for a long time]' }),
        option('[new words]', 'それで新しい単語を学ぶ', 'learn は「学んで身につける」。with it で「それを使って」。', { want: 'learn [new words] with it', will: 'learn [new words] with it' }),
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
    rubric: ['いちばんよい季節を答えた', 'その季節にできることを書いた', '天気のことをそえた'],
    plans: [
      plan('答え→できること→天気', 'その季節にできることを先に書き、最後に天気をそえる', ['answer', 'activity', 'weather'], [
        'I think spring is the best season. They can see beautiful cherry blossoms in many parks. It is not too hot or too cold.',
        'Your family should come to Japan in spring. They will enjoy a picnic under the cherry trees. The weather is warm and nice.',
        'I think summer is the best season. They can go to summer festivals and see fireworks. It is very hot, so they should bring a hat.',
      ]),
      plan('答え→天気→できること', '天気を先に書き、最後にその季節にできることで結ぶ', ['answer', 'weather', 'activity'], [
        'I think spring is the best season. It is not too hot or too cold. They can see beautiful cherry blossoms in many parks.',
        'Your family should come to Japan in spring. The weather is warm and nice. They will enjoy a picnic under the cherry trees.',
        'I think summer is the best season. It is very hot, so they should bring a hat. They can go to summer festivals and see fireworks.',
      ]),
    ],
    start: 'season',
    nodes: {
      season: node('answer', '答え', '答えをどう書き出す？', 'いちばんよい季節を選ぼう', [
        I_THINK,
        expr('should', 'Your family should', 'Your family should ＋動詞', '「〜するとよい」と、家族に勧める形で答える', 'wg_should_advice'),
      ], [
        option('[spring]', '春がいちばん', '季節の名前は小文字で書く。the best season で「いちばんよい季節」。', { think: '[spring] is the best season', should: 'come to Japan in [spring]' }, { activity: 'spring', weather: 'springWeather' }),
        option('[summer]', '夏がいちばん', '季節の名前は小文字で書く。the best は good の最上級。', { think: '[summer] is the best season', should: 'come to Japan in [summer]' }, { activity: 'summer', weather: 'summerWeather' }),
        option('[autumn]', '秋がいちばん', '秋はアメリカでは fall とも言う。季節の名前は小文字で書く。', { think: '[autumn] is the best season', should: 'come to Japan in [autumn]' }, { activity: 'autumn', weather: 'autumnWeather' }),
        option('[winter]', '冬がいちばん', '季節の名前は小文字で書く。「〜に」は in winter のように in を使う。', { think: '[winter] is the best season', should: 'come to Japan in [winter]' }, { activity: 'winter', weather: 'winterWeather' }),
      ]),
      spring: node('activity', 'できること', 'できることをどう書き出す？', '春にできることを選ぼう', [
        expr('can', 'They can', 'They can ＋動詞', '来る家族を They で受けて、「〜できる」と言う', 'wg_can'),
        expr('enjoy', 'They will enjoy', 'They will enjoy ＋名詞・-ing', 'enjoy の後ろに、楽しめるものを名詞や -ing で置く', 'wg_enjoy_ing'),
      ], [
        option('[cherry blossoms]', '多くの公園で桜が見られる', '桜の花は cherry blossoms。in many parks は「多くの公園で」。', { can: 'see beautiful [cherry blossoms] in many parks', enjoy: 'beautiful [cherry blossoms] in many parks' }, 'springWeather'),
        option('[a picnic]', '桜の木の下でお花見ができる', 'have a picnic で「ピクニックをする」。under the trees は「木の下で」。', { can: 'have [a picnic] under the cherry trees', enjoy: '[a picnic] under the cherry trees' }, 'springWeather'),
      ]),
      springWeather: node('weather', '天気', '天気をどう書き出す？', '春の天気を選ぼう', [
        expr('it', 'It is', 'It is ＋〈天気〉', '天気や暑さ寒さは It を主語にして言う', 'wg_feeling'),
        expr('weather', 'The weather is', 'The weather is ＋〈天気〉', '「天気は〜だ」と、weather を主語にして言う', 'wg_simple_present'),
      ], [
        option('[not too hot]', '暑すぎも寒すぎもしない', 'not too A or too B で「AすぎずBすぎない」。', { it: '[not too hot] or too cold', weather: '[not too hot] or too cold' }, 'spring'),
        option('[warm]', '暖かくて過ごしやすい', 'warm は「暖かい」。nice は「気持ちのよい」。and で2つを並べる。', { it: '[warm] and nice', weather: '[warm] and nice' }, 'spring'),
      ]),
      summer: node('activity', 'できること', 'できることをどう書き出す？', '夏にできることを選ぼう', [
        expr('can', 'They can', 'They can ＋動詞', '来る家族を They で受けて、「〜できる」と言う', 'wg_can'),
        expr('enjoy', 'They will enjoy', 'They will enjoy ＋名詞・-ing', 'enjoy の後ろに、楽しめるものを名詞や -ing で置く', 'wg_enjoy_ing'),
      ], [
        option('[summer festivals]', '夏祭りと花火を楽しめる', 'summer festivals は「夏祭り」。and で2つを並べる。', { can: 'go to [summer festivals] and see fireworks', enjoy: '[summer festivals] and fireworks' }, 'summerWeather'),
        option('[swim]', 'いっしょに海で泳げる', 'swim は「泳ぐ」。enjoy の後ろでは swimming の形にする。with us は「私たちと」。', { can: '[swim] in the sea with us', enjoy: '[swimming] in the sea with us' }, 'summerWeather'),
      ]),
      summerWeather: node('weather', '天気', '天気をどう書き出す？', '夏の天気を選ぼう', [
        expr('it', 'It is', 'It is ＋〈天気〉', '天気や暑さ寒さは It を主語にして言う', 'wg_feeling'),
        expr('weather', 'The weather is', 'The weather is ＋〈天気〉', '「天気は〜だ」と、weather を主語にして言う', 'wg_simple_present'),
      ], [
        option('[very hot]', 'とても暑いので帽子を持ってくるとよい', 'so の前が理由、後ろが結果。should は「〜したほうがよい」。', { it: '[very hot], so they should bring a hat', weather: '[very hot], so they should bring a hat' }, 'summer'),
        option('[sunny]', '晴れの日が多い', 'sunny は「晴れた」。on most days で「たいていの日に」。', { it: '[sunny] on most days', weather: '[sunny] on most days' }, 'summer'),
      ]),
      autumn: node('activity', 'できること', 'できることをどう書き出す？', '秋にできることを選ぼう', [
        expr('can', 'They can', 'They can ＋動詞', '来る家族を They で受けて、「〜できる」と言う', 'wg_can'),
        expr('enjoy', 'They will enjoy', 'They will enjoy ＋名詞・-ing', 'enjoy の後ろに、楽しめるものを名詞や -ing で置く', 'wg_enjoy_ing'),
      ], [
        option('[red and yellow leaves]', '山で赤や黄色の葉が見られる', '紅葉は red and yellow leaves で言える。in the mountains で「山で」。', { can: 'see [red and yellow leaves] in the mountains', enjoy: 'the [red and yellow leaves] in the mountains' }, 'autumnWeather'),
        option('[fruit]', '秋のおいしい果物が食べられる', 'like は「〜のような」。fruit はひとまとまりで数えないので s を付けない。', {
          can: ['eat delicious [fruit] like grapes and apples', 'eat delicious [fruit] like apples and grapes'],
          enjoy: ['delicious [fruit] like grapes and apples', 'delicious [fruit] like apples and grapes'],
        }, 'autumnWeather'),
      ]),
      autumnWeather: node('weather', '天気', '天気をどう書き出す？', '秋の天気を選ぼう', [
        expr('it', 'It is', 'It is ＋〈天気〉', '天気や暑さ寒さは It を主語にして言う', 'wg_feeling'),
        expr('weather', 'The weather is', 'The weather is ＋〈天気〉', '「天気は〜だ」と、weather を主語にして言う', 'wg_simple_present'),
      ], [
        option('[not too hot]', '暑すぎも寒すぎもしない', 'not too A or too B で「AすぎずBすぎない」。秋は夏の暑さがやわらぐ。', { it: '[not too hot] or too cold', weather: '[not too hot] or too cold' }, 'autumn'),
        option('[cool]', 'すずしくて旅行しやすい', 'a good season to travel で「旅行するのによい季節」。to の後ろは動詞の原形。', { it: '[cool], so it is a good season to travel', weather: '[cool], so it is a good season to travel' }, 'autumn'),
      ]),
      winter: node('activity', 'できること', 'できることをどう書き出す？', '冬にできることを選ぼう', [
        expr('can', 'They can', 'They can ＋動詞', '来る家族を They で受けて、「〜できる」と言う', 'wg_can'),
        expr('enjoy', 'They will enjoy', 'They will enjoy ＋名詞・-ing', 'enjoy の後ろに、楽しめるものを名詞や -ing で置く', 'wg_enjoy_ing'),
      ], [
        option('[ski]', '北海道や長野でスキーができる', 'ski は「スキーをする」という動詞。enjoy の後ろでは skiing の形にする。', {
          can: ['[ski] in Hokkaido or Nagano', '[ski] in Nagano or Hokkaido'],
          enjoy: ['[skiing] in Hokkaido or Nagano', '[skiing] in Nagano or Hokkaido'],
        }, 'winterWeather'),
        option('[hot springs]', '雪の中で温泉に入れる', '温泉は hot spring(s)。in the snow は「雪の中で」。', { can: 'go to [hot springs] in the snow', enjoy: '[hot springs] in the snow' }, 'winterWeather'),
      ]),
      winterWeather: node('weather', '天気', '天気をどう書き出す？', '冬の天気を選ぼう', [
        expr('it', 'It is', 'It is ＋〈天気〉', '天気や暑さ寒さは It を主語にして言う', 'wg_feeling'),
        expr('weather', 'The weather is', 'The weather is ＋〈天気〉', '「天気は〜だ」と、weather を主語にして言う', 'wg_simple_present'),
      ], [
        option('[cold]', '寒いが雪がきれい', 'but で「寒い」と「きれい」の反対向きのことをつなぐ。', { it: '[cold], but the snow is beautiful', weather: '[cold], but the snow is beautiful' }, 'winter'),
        option('[very cold]', 'とても寒いので暖かい服を持ってくるとよい', 'so の前が理由、後ろが結果。warm clothes は「暖かい服」。', { it: '[very cold], so they should bring warm clothes', weather: '[very cold], so they should bring warm clothes' }, 'winter'),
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
    plans: [
      plan('立場→理由', '賛成か反対かと、その理由だけを短く書く', ['stance', 'reason'], [
        'I agree with Kenta because we can get fresh vegetables in season.',
        'I agree with this idea. This is because we can talk with the farmers who grow the food.',
        'I disagree with Kenta because local food is sometimes more expensive.',
      ]),
      plan('立場→理由→もう一言', '理由のあとに、もう1つ言いたいことを足す', ['stance', 'reason', 'more'], [
        'I agree with Kenta because we can get fresh vegetables in season. Also, shopping at the market is fun.',
        'I agree with this idea. This is because we can talk with the farmers who grow the food. Also, local food is delicious.',
        'I disagree with Kenta because local food is sometimes more expensive. Also, we need food from other countries.',
      ]),
    ],
    start: 'stance',
    nodes: {
      stance: node('stance', '立場', '立場をどう書き出す？', '健太さんの意見に賛成？反対？', [
        expr('agree', 'I', 'I agree / disagree with 〈人〉', 'agree with 人 で「人に賛成する」、disagree with 人 で「人に反対する」と立場を言う', 'wg_agree_with'),
        expr('idea', 'I', 'I agree / disagree with this idea', 'with の後ろに考え（this idea）を置いて、その考えに賛成か反対かを言う', 'wg_agree_with'),
      ], [
        option('[agree]', '賛成', 'agree with 人・考え で「〜に賛成する」。書き出しは I agree か I disagree と決まっている。', { agree: '[agree] with Kenta', idea: '[agree] with this idea' }, { reason: 'agreeWhy' }),
        option('[disagree]', '反対', '反対は disagree with 人・考え。dis- が「〜しない」の意味を足す。', { agree: '[disagree] with Kenta', idea: '[disagree] with this idea' }, { reason: 'disagreeWhy' }),
      ]),
      agreeWhy: node('reason', '理由', '理由をどう書き出す？', '賛成の理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE], [
        option('[fresh vegetables]', '旬の新鮮な野菜が手に入る', 'in season は「旬の」。get は「手に入れる」。', { because: 'we can get [fresh vegetables] in season', thisIs: 'we can get [fresh vegetables] in season' }, 'agreeMore'),
        option('[the farmers]', '育てた農家の人と話せる', 'who grow the food が the farmers を後ろから説明する。', { because: 'we can talk with [the farmers] who grow the food', thisIs: 'we can talk with [the farmers] who grow the food' }, 'agreeMore'),
        option('[safe]', 'だれが作ったか分かり安心', 'feel safe で「安心する」。who grows it は know の目的語。', { because: 'we feel [safe] when we know who grows it', thisIs: 'we feel [safe] when we know who grows it' }, 'agreeMore'),
      ]),
      agreeMore: node('more', 'もう一言', 'もう一言をどう書き出す？', 'もう一言を選ぼう', [ALSO, I_THINK], [
        option('[the market]', '地元の市場で買うのは楽しい', 'shopping at the market（市場で買い物をすること）が主語。1つのことなので is。', { also: 'shopping at [the market] is fun', think: 'shopping at [the market] is fun' }),
        option('[delicious]', '地元の食べ物はおいしい', 'local food は「地元の食べ物」。delicious は「おいしい」。', { also: 'local food is [delicious]', think: 'local food is [delicious]' }),
      ]),
      disagreeWhy: node('reason', '理由', '理由をどう書き出す？', '反対の理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE], [
        option('[more expensive]', '地元の食べ物は高いことがある', 'sometimes は be動詞の後ろ。more expensive は expensive の比較級。', { because: 'local food is sometimes [more expensive]', thisIs: 'local food is sometimes [more expensive]' }, 'disagreeMore'),
        option('[bananas]', '地元ではバナナなどが作れない', 'cannot の後ろは原形 grow。in our area は「私たちの地域で」。', { because: 'we cannot grow [bananas] in our area', thisIs: 'we cannot grow [bananas] in our area' }, 'disagreeMore'),
      ]),
      disagreeMore: node('more', 'もう一言', 'もう一言をどう書き出す？', 'もう一言を選ぼう', [ALSO, I_THINK], [
        option('[other countries]', 'ほかの国の食べ物も必要', 'from other countries で「ほかの国からの」。need は「必要とする」。', { also: 'we need food from [other countries]', think: 'we need food from [other countries]' }),
        option('[choose]', '自分で選べばよい', 'should の後ろは原形。for ourselves は「自分で」。', { also: 'we should [choose] food for ourselves', think: 'we should [choose] food for ourselves' }),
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
    rubric: ['どちらが好きかを書いた', '理由を書いた'],
    plans: [
      plan('答え→理由1→理由2', 'よいところを2つ書いて、好きな理由を重ねる', ['answer', 'reason1', 'reason2'], [
        'I like watching movies in a theater. When I go to the theater, I can enjoy the latest movie. Also, I can enjoy the powerful sound there.',
        'I like watching movies at home. I can watch my favorite movies on the internet in my free time. Also, watching movies at home is cheaper.',
        'Watching movies in a theater is more fun for me. When I go to the theater, the big screen makes movies more exciting. Also, I can share the exciting time with my friends.',
      ]),
      plan('答え→理由→まとめ', 'よいところを1つ書き、最後に「だから〜」とまとめる', ['answer', 'reason1', 'close'], [
        'I like watching movies in a theater. When I go to the theater, I can enjoy the latest movie. So I go to the theater every month.',
        'Watching movies in a theater is more fun for me. When I go to the theater, the big screen makes movies more exciting. That is why I often go to the theater with my family.',
        'I like watching movies at home. I can watch my favorite movies on the internet in my free time. So I watch movies at home every weekend.',
      ]),
    ],
    start: 'place',
    nodes: {
      place: node('answer', '答え', '答えをどう書き出す？', 'どちらで見るのが好き？', [
        expr('like', 'I like', 'I like watching movies ＋〈場所〉', 'like の後ろに watching（-ing）を置いて「見ることが好き」と言う', 'wg_like_ing'),
        expr('gerund', 'Watching movies', 'Watching movies ＋〈場所〉 is more fun', '「映画を見ること」を主語にして、比べて言う', 'wg_gerund_subject'),
      ], [
        option('[in a theater]', '映画館で見るのが好き', 'in a theater で「映画館で」。', { like: 'watching movies [in a theater]', gerund: '[in a theater] is more fun for me' }, { reason1: 'theater1' }),
        option('[at home]', '家で見るのが好き', 'at home は「家で」。', { like: 'watching movies [at home]', gerund: '[at home] is more fun for me' }, { reason1: 'home1' }),
      ]),
      theater1: node('reason1', '理由1', 'よいところをどう書き出す？', '映画館のよいところを選ぼう', [
        expr('when', 'When I go to the theater,', 'When I go to the theater, ＋文', '「映画館に行くと」と、場面を先に言ってから文を続ける', 'wg_when_clause'),
        expr('first', 'First,', 'First, ＋文', '「まず」と、1つ目のよいところを示す', 'wg_signpost'),
      ], [
        option('[the latest movie]', '最新の映画が見られる', 'latest は「最新の」。enjoy は「楽しむ」。', {
          when: 'I can enjoy [the latest movie]',
          first: 'I can enjoy [the latest movie] there',
        }, { reason2: 'theater2', close: 'theaterClose' }),
        option('[big screen]', '大きな画面でわくわくする', 'make A B で「AをBにする」。more exciting は exciting の比較級。', {
          when: 'the [big screen] makes movies more exciting',
          first: 'the [big screen] makes movies more exciting',
        }, { reason2: 'theater2', close: 'theaterClose' }),
      ]),
      theater2: node('reason2', '理由2', 'もう1つのよいところをどう書き出す？', 'もう1つのよいところを選ぼう', [
        ALSO,
        expr('canAlso', 'I can also', 'I can also ＋動詞', 'also を can と動詞の間に置いて、「〜もできる」と足す', 'wg_can'),
      ], [
        option('[the powerful sound]', '迫力のある音を楽しめる', 'powerful は「力強い」。there は「そこで（映画館で）」。', {
          also: 'I can enjoy [the powerful sound] there',
          canAlso: 'enjoy [the powerful sound] there',
        }),
        option('[my friends]', '友達と同じ時間を楽しめる', 'share A with B で「AをBと分かち合う」。', {
          also: 'I can share the exciting time with [my friends]',
          canAlso: 'share the exciting time with [my friends]',
        }),
      ]),
      theaterClose: node('close', 'まとめ', 'まとめをどう書き出す？', '最後に書くことを選ぼう', [
        expr('so', 'So', 'So ＋文', '前に書いた理由を受けて、「だから〜」と言う', 'wg_reason_result'),
        expr('thatIsWhy', 'That is why', 'That is why ＋文', '「そういうわけで〜」と、理由から結論へつなぐ', 'wg_reason_result'),
      ], [
        option('[every month]', '毎月映画館へ行く', 'every month は「毎月」。いつものことなので現在形。', { so: 'I go to the theater [every month]', thatIsWhy: 'I go to the theater [every month]' }),
        option('[my family]', '家族とよく映画館へ行く', 'often は「よく」で、一般動詞 go の前に置く。', { so: 'I often go to the theater with [my family]', thatIsWhy: 'I often go to the theater with [my family]' }),
      ]),
      home1: node('reason1', '理由1', 'よいところをどう書き出す？', '家で見るよいところを選ぼう', [
        expr('can', 'I can', 'I can ＋動詞', '「〜できる」と、家で見るよいところを言う', 'wg_can'),
        expr('first', 'First,', 'First, ＋文', '「まず」と、1つ目のよいところを示す', 'wg_signpost'),
      ], [
        option('[on the internet]', '好きな映画を空いた時間にネットで見られる', 'on the internet で「インターネットで」。in my free time は「空いた時間に」。', {
          can: 'watch my favorite movies [on the internet] in my free time',
          first: 'I can watch my favorite movies [on the internet] in my free time',
        }, { reason2: 'home2', close: 'homeClose' }),
        option('[stop]', '見たいときに止められる', 'when I want to の後ろの stop は言わなくてよい（to で止める）。', {
          can: '[stop] the movie when I want to',
          first: 'I can [stop] the movie when I want to',
        }, { reason2: 'home2', close: 'homeClose' }),
      ]),
      home2: node('reason2', '理由2', 'もう1つのよいところをどう書き出す？', 'もう1つのよいところを選ぼう', [
        ALSO,
        expr('second', 'Second,', 'Second, ＋文', '「2つ目に」と、よいところをもう1つ足す', 'wg_signpost'),
      ], [
        option('[cheaper]', '家で見るほうが安い', 'watching movies at home が主語の動名詞。1つのことなので is。cheaper は cheap の比較級。', {
          also: 'watching movies at home is [cheaper]',
          second: 'watching movies at home is [cheaper]',
        }),
        option('[my own snacks]', '自分のお菓子を食べられる', 'my own で「自分自身の」。there は「そこで（家で）」。', {
          also: 'I can eat [my own snacks] there',
          second: 'I can eat [my own snacks] there',
        }),
      ]),
      homeClose: node('close', 'まとめ', 'まとめをどう書き出す？', '最後に書くことを選ぼう', [
        expr('so', 'So', 'So ＋文', '前に書いた理由を受けて、「だから〜」と言う', 'wg_reason_result'),
        expr('thatIsWhy', 'That is why', 'That is why ＋文', '「そういうわけで〜」と、理由から結論へつなぐ', 'wg_reason_result'),
      ], [
        option('[every weekend]', '毎週末に家で映画を見る', 'every weekend は「毎週末」。いつものことなので現在形。', { so: 'I watch movies at home [every weekend]', thatIsWhy: 'I watch movies at home [every weekend]' }),
        option('[a big TV]', '部屋に大きなテレビがほしい', 'want の後ろにほしい物を置く。for my room は「自分の部屋用に」。', { so: 'I want [a big TV] for my room', thatIsWhy: 'I want [a big TV] for my room' }),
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
    rubric: ['連れて行く場所を勧めた', 'そこで見られるものを書いた', '一言をそえた'],
    plans: [
      plan('勧める場所→見られるもの→結び', '見られるものを書き、最後に相手への一言で結ぶ', ['place', 'see', 'end'], [
        'You should take your friend to Omihachiman. You can see old houses along the streets and enjoy a boat tour. I am sure that she can take nice pictures.',
        'I think Omihachiman is a good place to take pictures. She can take pictures of the boats on the old canal. I hope she will enjoy her visit to Shiga.',
        'You should take your friend to Hikone Castle. You can see cherry blossoms around the castle in spring. I am sure that she will enjoy her visit to Shiga.',
      ]),
      plan('勧める場所→見られるもの→アドバイス', '見られるものを書き、最後にいつ行くとよいかを助言する', ['place', 'see', 'tip'], [
        'You should take your friend to Omihachiman. You can see old houses along the streets and enjoy a boat tour. She should go there early in the morning.',
        'I think Omihachiman is a good place to take pictures. She can take pictures of the boats on the old canal. It is a good idea to go there on a sunny day.',
        'You should take your friend to Hikone Castle. You can see cherry blossoms around the castle in spring. She should go there on a sunny day.',
      ]),
    ],
    start: 'place',
    nodes: {
      place: node('place', '勧める場所', '勧め方をどう書き出す？', 'どこを勧める？', [
        expr('should', 'You should', 'You should ＋動詞', 'should で「〜するとよい」と相手に勧める', 'wg_should_advice'),
        I_THINK,
      ], [
        option('[Omihachiman]', '近江八幡（おうみはちまん）', 'take A to B で「AをBへ連れて行く」。a good place to take pictures で「写真をとるのによい場所」。', {
          should: 'take your friend to [Omihachiman]',
          think: '[Omihachiman] is a good place to take pictures',
        }, 'omi'),
        option('[Hikone Castle]', '彦根城（ひこねじょう）', '城の名前は大文字で書き始める。take A to B で「AをBへ連れて行く」。', {
          should: 'take your friend to [Hikone Castle]',
          think: '[Hikone Castle] is a good place to take pictures',
        }, 'hikone'),
        option('[Lake Biwa]', '琵琶湖（びわこ）', '湖の名前は Lake のあとに名前を続ける。', {
          should: 'take your friend to [Lake Biwa]',
          think: '[Lake Biwa] is a good place to take pictures',
        }, 'biwa'),
      ]),
      omi: node('see', '見られるもの', '見られるものをどう書き出す？', '近江八幡（おうみはちまん）で見られるものを選ぼう', [
        expr('you', 'You can', 'You can ＋動詞', '相手（先生）を主語にして、そこでできることを言う', 'wg_can'),
        expr('she', 'She can', 'She can ＋動詞', '写真家の友達を主語にして、そこでできることを言う', 'wg_can'),
      ], [
        option('[old houses]', '通りに古い家が並び、舟めぐりができる', 'along the streets で「通りに沿って」。and で see と enjoy を並べる。', {
          you: 'see [old houses] along the streets and enjoy a boat tour',
          she: 'see [old houses] along the streets and enjoy a boat tour',
        }, { end: 'end', tip: 'tip' }),
        option('[the boats]', '古い運河の舟の写真がとれる', 'take pictures of A で「Aの写真をとる」。canal は「運河」。', {
          you: 'take pictures of [the boats] on the old canal',
          she: 'take pictures of [the boats] on the old canal',
        }, { end: 'end', tip: 'tip' }),
      ]),
      hikone: node('see', '見られるもの', '見られるものをどう書き出す？', '彦根城（ひこねじょう）で見られるものを選ぼう', [
        expr('you', 'You can', 'You can ＋動詞', '相手（先生）を主語にして、そこでできることを言う', 'wg_can'),
        expr('she', 'She can', 'She can ＋動詞', '写真家の友達を主語にして、そこでできることを言う', 'wg_can'),
      ], [
        option('[cherry blossoms]', '春は城のまわりに桜が咲く', 'around the castle で「城のまわりに」。in spring は「春に」。', {
          you: 'see [cherry blossoms] around the castle in spring',
          she: 'see [cherry blossoms] around the castle in spring',
        }, { end: 'end', tip: 'tip' }),
        option('[400 years old]', '400年以上前の城が見られる', 'that is ... が a castle を後ろから説明する。more than は「〜より多い」。', {
          you: 'see a castle that is more than [400 years old]',
          she: 'see a castle that is more than [400 years old]',
        }, { end: 'end', tip: 'tip' }),
      ]),
      biwa: node('see', '見られるもの', '見られるものをどう書き出す？', '琵琶湖（びわこ）で見られるものを選ぼう', [
        expr('you', 'You can', 'You can ＋動詞', '相手（先生）を主語にして、そこでできることを言う', 'wg_can'),
        expr('she', 'She can', 'She can ＋動詞', '写真家の友達を主語にして、そこでできることを言う', 'wg_can'),
      ], [
        option('[the largest lake]', '日本でいちばん大きな湖が見られる', 'the largest は large の最上級。in Japan で範囲を示す。', {
          you: 'see [the largest lake] in Japan',
          she: 'see [the largest lake] in Japan',
        }, { end: 'end', tip: 'tip' }),
        option('[the sunset]', '湖に沈む夕日が見られる', 'over the lake で「湖の上に」。the sunset は「夕日」。', {
          you: 'see [the sunset] over the lake',
          she: 'see [the sunset] over the lake',
        }, { end: 'end', tip: 'tip' }),
      ]),
      end: node('end', '結び', '結びをどう書き出す？', '最後の一文を選ぼう', [
        expr('sure', 'I am sure that', 'I am sure that ＋文', '「きっと〜だと思う」と、自信をもって言う', 'wg_im_sure'),
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と、相手への願いを言う', 'wg_email_closing'),
      ], [
        option('[nice pictures]', 'よい写真がとれる', 'take pictures で「写真をとる」。nice は「すてきな」。', { sure: 'she can take [nice pictures]', hope: 'she can take [nice pictures]' }),
        option('[her visit]', '滞在を楽しむ', 'her visit to Shiga で「滋賀への訪問」。enjoy は「楽しむ」。', { sure: 'she will enjoy [her visit] to Shiga', hope: 'she will enjoy [her visit] to Shiga' }),
      ]),
      tip: node('tip', 'アドバイス', 'アドバイスをどう書き出す？', 'いつ行くとよいか選ぼう', [
        expr('should', 'She should', 'She should ＋動詞', 'should で「〜するとよい」と助言する', 'wg_should_advice'),
        expr('goodIdea', 'It is a good idea to', 'It is a good idea to ＋動詞', 'It is ... to ～ で「～するのはよい考えだ」と助言する', 'wg_it_to'),
      ], [
        option('[early in the morning]', '朝早く行くとよい', 'early in the morning で「朝早く」。there は「そこへ」。', { should: 'go there [early in the morning]', goodIdea: 'go there [early in the morning]' }),
        option('[a sunny day]', '晴れた日に行くとよい', 'on a sunny day で「晴れた日に」。日の前は on を使う。', { should: 'go there on [a sunny day]', goodIdea: 'go there on [a sunny day]' }),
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
    question: 'I have two ideas to do so – drawing paper posters or making festival videos. I don\'t know which idea is better. Can you tell me your opinion?',
    task: '2つのアイデアのどちらかを選び、あなたの考えとその理由を20語以上の英語で書く。',
    wordRange: [20, 40],
    rubric: ['どちらのアイデアかを書いた', 'それで人に伝わる理由を書いた'],
    plans: [
      plan('答え→理由→見る人', 'よいところを書き、見る人がどうなるかで結ぶ', ['idea', 'reason1', 'reason2'], [
        'I think drawing paper posters is better. We can put the posters in stations and shops. People who visit there can see them easily.',
        'We should draw paper posters for the festival. It is easy to draw the big kites on the posters. So people who cannot read Japanese can understand them, too.',
        'I think making festival videos is better. We can show the big kites moving in the videos. People who watch them will want to visit the festival.',
      ]),
      plan('答え→理由→見る人→結び', '見る人のことのあとに、お祭りへの願いを足す', ['idea', 'reason1', 'reason2', 'close'], [
        'I think drawing paper posters is better. We can put the posters in stations and shops. People who visit there can see them easily. I hope many people will come to the festival.',
        'We should draw paper posters for the festival. It is easy to draw the big kites on the posters. So people who cannot read Japanese can understand them, too. Then more people will know about it.',
        'I think making festival videos is better. We can show the big kites moving in the videos. People who watch them will want to visit the festival. I hope more people will know about it.',
      ]),
    ],
    start: 'idea',
    nodes: {
      idea: node('idea', '答え', '答えをどう書き出す？', 'どちらのアイデアを選ぶ？', [
        I_THINK,
        expr('should', 'We should', 'We should ＋動詞', 'should で「〜するとよい」と、自分たちの行動として勧める', 'wg_should_advice'),
      ], [
        option('[drawing paper posters]', '紙のポスターを描くのがよい', 'drawing paper posters（ポスターを描くこと）は1つのことなので is。better は good の比較級。', {
          think: '[drawing paper posters] is better',
          should: '[draw paper posters] for the festival',
        }, 'poster1'),
        option('[making festival videos]', 'お祭りの動画を作るのがよい', 'making festival videos（動画を作ること）は1つのことなので is。better は good の比較級。', {
          think: '[making festival videos] is better',
          should: '[make festival videos] for the festival',
        }, 'video1'),
      ]),
      poster1: node('reason1', 'よいところ', 'よいところをどう書き出す？', 'ポスターのよいところを選ぼう', [
        expr('can', 'We can', 'We can ＋動詞', '「〜できる」と、自分たちにできることを言う', 'wg_can'),
        expr('easy', 'It is easy to', 'It is easy to ＋動詞', 'It is ... to ～ で「～するのは簡単だ」と言う', 'wg_it_to'),
      ], [
        option('[stations]', '駅や店に貼れる', 'put A in B で「AをBに置く・貼る」。', {
          can: ['put the posters in [stations] and shops', 'put the posters in shops and [stations]'],
          easy: ['put the posters in [stations] and shops', 'put the posters in shops and [stations]'],
        }, 'poster2'),
        option('[the big kites]', '大きな凧（たこ）の絵をかける', 'draw は「絵をかく」。on the posters で「ポスターに」。', {
          can: 'draw [the big kites] on the posters',
          easy: 'draw [the big kites] on the posters',
        }, 'poster3'),
      ]),
      poster2: node('reason2', '見る人', '見る人のことをどう書き出す？', '貼ったあとの様子を選ぼう', [
        expr('people', 'People', 'People ＋動詞', '見る人を主語にして、どうなるかを言う', 'wg_relative_clause'),
        expr('so', 'So', 'So ＋文', '前の文を受けて、「だから〜」と結果を言う', 'wg_reason_result'),
      ], [
        option('[easily]', '訪れた人が簡単に見られる', 'who visit there が人を後ろから説明する。easily は「簡単に」。', {
          people: 'who visit there can see them [easily]',
          so: 'people who visit there can see them [easily]',
        }, { close: 'close' }),
        option('[every day]', '毎日たくさんの人が通る', 'walk past で「そばを通り過ぎる」。毎日のことなので現在形。', {
          people: 'walk past them [every day]',
          so: 'many people walk past them [every day]',
        }, { close: 'close' }),
      ]),
      poster3: node('reason2', '見る人', '見る人のことをどう書き出す？', '絵のよさを選ぼう', [
        expr('people', 'People', 'People ＋動詞', '見る人を主語にして、どうなるかを言う', 'wg_relative_clause'),
        expr('so', 'So', 'So ＋文', '前の文を受けて、「だから〜」と結果を言う', 'wg_reason_result'),
      ], [
        option('[understand]', '日本語が読めない人にも分かる', 'who cannot read Japanese が人を説明する。too は文の最後に。', {
          people: 'who cannot read Japanese can [understand] them, too',
          so: 'people who cannot read Japanese can [understand] them, too',
        }, { close: 'close' }),
        option('[exciting]', '絵でお祭りの楽しさが伝わる', 'how exciting the festival is で「お祭りがどれほどわくわくするか」。疑問文の語順にしない。', {
          people: 'can see how [exciting] the festival is',
          so: 'people can see how [exciting] the festival is',
        }, { close: 'close' }),
      ]),
      video1: node('reason1', 'よいところ', 'よいところをどう書き出す？', '動画のよいところを選ぼう', [
        expr('can', 'We can', 'We can ＋動詞', '「〜できる」と、自分たちにできることを言う', 'wg_can'),
        expr('easy', 'It is easy to', 'It is easy to ＋動詞', 'It is ... to ～ で「～するのは簡単だ」と言う', 'wg_it_to'),
      ], [
        option('[moving]', '凧（たこ）が動く様子を見せられる', 'show A moving で「Aが動いているところを見せる」。', {
          can: 'show the big kites [moving] in the videos',
          easy: 'show the big kites [moving] in the videos',
        }, 'video2'),
        option('[on the internet]', 'インターネットに載せられる', 'put A on the internet で「Aをインターネットに載せる」。', {
          can: 'put the videos [on the internet]',
          easy: 'put the videos [on the internet]',
        }, 'video3'),
      ]),
      video2: node('reason2', '見る人', '見る人のことをどう書き出す？', '見た人の様子を選ぼう', [
        expr('people', 'People', 'People ＋動詞', '見る人を主語にして、どうなるかを言う', 'wg_relative_clause'),
        expr('so', 'So', 'So ＋文', '前の文を受けて、「だから〜」と結果を言う', 'wg_reason_result'),
      ], [
        option('[want to]', 'お祭りに来たくなる', 'who watch them が人を説明する。want to の後ろは原形 visit。', {
          people: 'who watch them will [want to] visit the festival',
          so: 'people who watch them will [want to] visit the festival',
        }, { close: 'close' }),
        option('[the sound]', '綱引きの音も伝わる', 'also は can と動詞の間に置く。tug-of-war は「綱引き」。', {
          people: 'can also hear [the sound] of the tug-of-war',
          so: 'people can also hear [the sound] of the tug-of-war',
        }, { close: 'close' }),
      ]),
      video3: node('reason2', '見る人', '見る人のことをどう書き出す？', '見る人のことを選ぼう', [
        expr('people', 'People', 'People ＋動詞', '見る人を主語にして、どうなるかを言う', 'wg_relative_clause'),
        expr('so', 'So', 'So ＋文', '前の文を受けて、「だから〜」と結果を言う', 'wg_reason_result'),
      ], [
        option('[all over the world]', '世界中の人がいつでも見られる', 'all over the world で「世界中の」。at any time は「いつでも」。', {
          people: '[all over the world] can watch them at any time',
          so: 'people [all over the world] can watch them at any time',
        }, { close: 'close' }),
        option('[share]', '見た人が友達に広められる', 'who watch them が人を説明する。share A with B で「AをBと共有する」。', {
          people: 'who watch them can [share] them with their friends',
          so: 'people who watch them can [share] them with their friends',
        }, { close: 'close' }),
      ]),
      close: node('close', '結び', '結びをどう書き出す？', 'お祭りへの願いを選ぼう', [
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と願いを言う', 'wg_email_closing'),
        expr('then', 'Then', 'Then ＋文', '「そうすれば」と、その先のことを言う', 'wg_future_plan'),
      ], [
        option('[come]', 'たくさんの人がお祭りに来る', 'will の後ろは原形 come。to the festival で「お祭りに」。', { hope: 'many people will [come] to the festival', then: 'many people will [come] to the festival' }),
        option('[know]', 'たくさんの人がお祭りを知る', 'know about A で「Aについて知る」。', { hope: 'more people will [know] about it', then: 'more people will [know] about it' }),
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
    plans: [
      plan('答え→理由→くわしく', '理由のあとに、留学生がどう楽しめるかをくわしく足す', ['claim', 'reason', 'more'], [
        'The City Bus Tour is better. If we explain the temple\'s history to them in English, they will understand it and feel happy.',
        'The Farm Tour looks more exciting because the Australian students will enjoy learning how to cook jam by communicating with local farmers and us.',
        'I think the City Bus Tour is better than the Farm Tour. This is because we can show them our city from the bus. So they will make good memories here.',
      ]),
      plan('答え→理由→呼びかけ', '理由のあとに、「いっしょに〜しよう」と呼びかけて結ぶ', ['claim', 'reason', 'close'], [
        'The City Bus Tour is better because we can explain the temple\'s history to them in English. Let\'s be a good guide for them.',
        'I want to join the City Bus Tour with them. If we show them our city from the bus, we will have a great time together.',
        'I think the Farm Tour is better than the City Bus Tour. This is because the Australian students will enjoy learning how to cook jam. Let\'s make delicious jam with them.',
      ]),
    ],
    start: 'tour',
    nodes: {
      tour: node('claim', '答え', '答えをどう書き出す？', 'どちらのツアーを選ぶ？', [
        expr('the', 'The', 'The 〈ツアー〉 is better / looks ...', 'ツアーを主語にして、そのまま言い切る', 'wg_comparative_better'),
        I_THINK,
        expr('want', 'I want to', 'I want to join the 〈ツアー〉', '「〜に参加したい」と、自分の希望として言う', 'wg_to_purpose'),
      ], [
        option('[City Bus Tour]', '市内バスツアーがよい', 'better は good の比較級。「（もう一方より）よい」を一語で表す。', {
          the: '[City Bus Tour] is better',
          think: 'the [City Bus Tour] is better than the Farm Tour',
          want: 'join the [City Bus Tour] with them',
        }, 'bus1'),
        option('[Farm Tour]', '農場ツアーのほうがおもしろそう', 'look ＋形容詞で「〜に見える」。exciting の比較級は more exciting。', {
          the: '[Farm Tour] looks more exciting',
          think: 'the [Farm Tour] is better than the City Bus Tour',
          want: 'join the [Farm Tour] with them',
        }, 'farm1'),
      ]),
      bus1: node('reason', '理由', '理由をどう書き出す？', 'バスツアーを選ぶ理由を選ぼう', [
        BECAUSE,
        THIS_IS_BECAUSE,
        expr('if', 'If', 'If ＋文, ＋文', '「もし〜すれば、…」と、条件と結果を1文で言う', 'wg_condition'),
      ], [
        option('[the temple\'s history]', 'お寺の歴史を英語で説明できる', 'explain A to 人 で「人にAを説明する」。If の文の中は未来のことでも現在形。', {
          because: ['{we can explain} [the temple\'s history] {to them} {in English}', '{we can explain} {to them} [the temple\'s history] {in English}'],
          thisIs: ['{we can explain} [the temple\'s history] {to them} {in English}', '{we can explain} {to them} [the temple\'s history] {in English}'],
          if: ['{we explain} [the temple\'s history] {to them} {in English}', '{we explain} {to them} [the temple\'s history] {in English}'],
        }, { more: 'busHistory', close: 'busClose' }),
        option('[our city]', '自分たちの町を見せられる', 'show 人 物 で「人に物を見せる」。from the bus は「バスから」。', {
          because: 'we can show them [our city] from the bus',
          thisIs: 'we can show them [our city] from the bus',
          if: 'we show them [our city] from the bus',
        }, { more: 'busCity', close: 'busClose' }),
      ]),
      busHistory: node('more', 'くわしく', 'くわしくをどう書き出す？', '説明すると留学生がどうなるかを選ぼう', [
        expr('willIf', 'they will', ', they will ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜するだろう」と結果を言う', 'wg_condition', ', ', ['if']),
        expr('canIf', 'they can', ', they can ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜できる」と結果を言う', 'wg_condition', ', ', ['if']),
        expr('so', 'So', 'So ＋文', '前に書いた理由から、「だから〜」と結果を言う', 'wg_reason_result', '', ['because', 'thisIs']),
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と、留学生への願いを足す', 'wg_email_closing', '', ['because', 'thisIs']),
      ], [
        option('[feel happy]', '分かってうれしく思う', 'will の後ろに understand と feel の2つの原形を and で並べる。', {
          willIf: 'understand it and [feel happy]',
          canIf: 'understand it and [feel happy]',
          so: 'they will understand it and [feel happy]',
          hope: 'they will understand it and [feel happy]',
        }),
        option('[Japanese culture]', '日本の文化をもっと知る', 'learn about A で「Aについて学ぶ」。more は「もっと」。', {
          willIf: 'learn more about [Japanese culture]',
          canIf: 'learn more about [Japanese culture]',
          so: 'they will learn more about [Japanese culture]',
          hope: 'they will learn more about [Japanese culture]',
        }),
      ]),
      busCity: node('more', 'くわしく', 'くわしくをどう書き出す？', '見せると留学生がどうなるかを選ぼう', [
        expr('willIf', 'they will', ', they will ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜するだろう」と結果を言う', 'wg_condition', ', ', ['if']),
        expr('canIf', 'they can', ', they can ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜できる」と結果を言う', 'wg_condition', ', ', ['if']),
        expr('so', 'So', 'So ＋文', '前に書いた理由から、「だから〜」と結果を言う', 'wg_reason_result', '', ['because', 'thisIs']),
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と、留学生への願いを足す', 'wg_email_closing', '', ['because', 'thisIs']),
      ], [
        option('[good memories]', 'よい思い出ができる', 'make memories で「思い出をつくる」。here は「ここで」。', {
          willIf: 'make [good memories] here',
          canIf: 'make [good memories] here',
          so: 'they will make [good memories] here',
          hope: 'they will make [good memories] here',
        }),
        option('[their families]', '家族に町のことを話す', 'tell 人 about A で「人にAのことを話す」。', {
          willIf: 'tell [their families] about our city',
          canIf: 'tell [their families] about our city',
          so: 'they will tell [their families] about our city',
          hope: 'they will tell [their families] about our city',
        }),
      ]),
      busClose: node('close', '呼びかけ', '呼びかけをどう書き出す？', '最後に呼びかけることを選ぼう', [
        expr('lets', 'Let\'s', 'Let\'s ＋動詞', '「いっしょに〜しよう」と、みんなに呼びかける', 'wg_lets', '', ['because', 'thisIs']),
        expr('want', 'I want to', 'I want to ＋動詞', '「〜したい」と、自分のしたいことで結ぶ', 'wg_to_purpose', '', ['because', 'thisIs']),
        expr('weCan', 'we can', ', we can ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜できる」と結ぶ', 'wg_condition', ', ', ['if']),
        expr('weWill', 'we will', ', we will ＋動詞（If の文に続ける）', 'If ～ の文にコンマで続けて、「そうすれば〜するだろう」と結ぶ', 'wg_condition', ', ', ['if']),
      ], [
        option('[a good guide]', '留学生のよい案内役になる', 'a good guide で「よい案内役」。for them は「彼らのために」。', { lets: 'be [a good guide] for them', want: 'be [a good guide] for them', weCan: 'be [a good guide] for them', weWill: 'be [a good guide] for them' }),
        option('[together]', 'いっしょに楽しい時間を過ごす', 'have a great time で「とても楽しく過ごす」。together は「いっしょに」。', { lets: 'have a great time [together]', want: 'have a great time [together]', weCan: 'have a great time [together]', weWill: 'have a great time [together]' }),
      ]),
      farm1: node('reason', '理由', '理由をどう書き出す？', '農場ツアーを選ぶ理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE, REASON_IS], [
        option('[learning]', 'ジャムの作り方を学ぶのを楽しむ', 'enjoy の後ろは動名詞 learning。how to cook で「作り方」。', {
          because: 'the Australian students will enjoy [learning] how to cook jam',
          thisIs: 'the Australian students will enjoy [learning] how to cook jam',
          reasonIs: 'the Australian students will enjoy [learning] how to cook jam',
        }, { more: 'farmHow', close: 'farmClose' }),
        option('[fresh fruit]', '新鮮な果物を食べられる', 'at the farm は「農場で」。fresh は「新鮮な」。', {
          because: ['they can eat [fresh fruit] at the farm', 'at the farm they can eat [fresh fruit]'],
          thisIs: ['they can eat [fresh fruit] at the farm', 'at the farm they can eat [fresh fruit]'],
          reasonIs: ['they can eat [fresh fruit] at the farm', 'at the farm they can eat [fresh fruit]'],
        }, { more: 'farmMore', close: 'farmClose' }),
      ]),
      farmHow: node('more', 'くわしく', 'くわしくをどう書き出す？', 'どうやって学ぶかを選ぼう', [
        expr('by', 'by', 'by ＋ -ing（前の文に続ける）', '前の文に続けて、「〜することで」とやり方を言う', 'wg_by_ing', ' '),
        expr('can', 'They can', 'They can ＋動詞', '文を分けて、留学生にできることを言う', 'wg_can'),
      ], [
        option('[communicating]', '農家の人や私たちと話しながら', 'communicate with A で「Aと話をする・やりとりする」。', {
          by: ['[communicating] with local farmers and us', '[communicating] with us and local farmers'],
          can: ['learn it by [communicating] with local farmers and us', 'learn it by [communicating] with us and local farmers'],
        }),
        option('[together]', '私たちといっしょに作りながら', 'together with us は「私たちといっしょに」。it はジャムを指す。', {
          by: 'making it [together] with us',
          can: 'make it [together] with us',
        }),
      ]),
      farmMore: node('more', 'くわしく', 'くわしくをどう書き出す？', 'もう一言を選ぼう', [
        expr('and', 'and', 'and ＋文（前の文に続ける）', '前の文に続けて、もう1つのことを並べる', 'wg_and_but', ' '),
        ALSO,
      ], [
        option('[talk]', '農家の人と話すこともできる', 'talk with A で「Aと話す」。there は「そこで（農場で）」。', {
          and: 'they can [talk] with the farmers there',
          also: 'they can [talk] with the farmers there',
        }),
        option('[different]', 'オーストラリアの果物と違うかもしれない', 'may は「〜かもしれない」。different from A で「Aと違う」。', {
          and: 'it may be [different] from fruit in Australia',
          also: 'it may be [different] from fruit in Australia',
        }),
      ]),
      farmClose: node('close', '呼びかけ', '呼びかけをどう書き出す？', '最後に呼びかけることを選ぼう', [
        expr('lets', 'Let\'s', 'Let\'s ＋動詞', '「いっしょに〜しよう」と、みんなに呼びかける', 'wg_lets'),
        expr('want', 'I want to', 'I want to ＋動詞', '「〜したい」と、自分のしたいことで結ぶ', 'wg_to_purpose'),
      ], [
        option('[jam]', 'いっしょにおいしいジャムを作る', 'make A with 人 で「人といっしょにAを作る」。', { lets: 'make delicious [jam] with them', want: 'make delicious [jam] with them' }),
        option('[the farmers]', '農家の人にお礼を言う', 'thank 人 for A で「人にAのお礼を言う」。', { lets: 'thank [the farmers] for their help', want: 'thank [the farmers] for their help' }),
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
    plans: [
      plan('答え→理由→くわしく', '理由のあとに、そのよさをくわしく足す', ['claim', 'reason', 'more'], [
        'Making washi book jackets is better because we can use them for a long time and make them with our favorite color of washi.',
        'I think trying shodo on washi is better. We can enjoy the unique texture of washi by writing letters on it with a writing brush.',
        'I think making washi book jackets is better. This is because the students can take home what they make and remember Japan when they see them.',
      ]),
      plan('答え→理由→結び', '理由のあとに、フランスの生徒にとってどうなるかで結ぶ', ['claim', 'reason', 'close'], [
        'Making washi book jackets is better because we can use them for a long time. I am sure that the students from France will enjoy it.',
        'We should make washi book jackets with them. The reason is that the students can take home what they make. So it will be a good memory for them.',
        'I think trying shodo on washi is better because we can enjoy the unique texture of washi. I hope the students from France will enjoy it.',
      ]),
    ],
    start: 'idea',
    nodes: {
      idea: node('claim', '答え', '答えをどう書き出す？', 'どちらのアイデアを選ぶ？', [
        expr('subject', '', '〈アイデア〉 is better（アイデアから書き出す）', '「〜することは」と、動名詞を主語にして言い切る', 'wg_gerund_subject'),
        I_THINK,
        expr('should', 'We should', 'We should ＋動詞', 'should で「〜するとよい」と、みんなの行動として勧める', 'wg_should_advice'),
      ], [
        option('[making washi book jackets]', 'ブックカバー作りがよい', '動名詞の making washi book jackets は1つの活動なので is。', {
          subject: '[Making washi book jackets] is better',
          think: '[making washi book jackets] is better',
          should: '[make washi book jackets] with them',
        }, 'jacket1'),
        option('[trying shodo on washi]', '和紙に書道がよい', '動名詞の trying shodo on washi（和紙に書道をすること）は1つの活動なので is。', {
          subject: '[Trying shodo on washi] is better',
          think: '[trying shodo on washi] is better',
          should: '[try shodo on washi] with them',
        }, 'shodo1'),
      ]),
      jacket1: node('reason', '理由', '理由をどう書き出す？', 'ブックカバーを選ぶ理由を選ぼう', [BECAUSE, THIS_IS_BECAUSE, REASON_IS], [
        option('[for a long time]', '長く使える', 'them は book jackets。for a long time で「長い間」。', {
          because: 'we can use them [for a long time]',
          thisIs: 'we can use them [for a long time]',
          reasonIs: 'we can use them [for a long time]',
        }, { more: 'jacket2', close: 'close' }),
        option('[take home]', '作ったものを持って帰れる', 'what they make で「彼らが作るもの」。take home は「持ち帰る」。', {
          because: 'the students can [take home] what they make',
          thisIs: 'the students can [take home] what they make',
          reasonIs: 'the students can [take home] what they make',
        }, { more: 'jacket3', close: 'close' }, null, 'wg_what_relative'),
      ]),
      jacket2: node('more', 'くわしく', 'くわしくをどう書き出す？', 'もう1つのよさを選ぼう', [
        expr('and', 'and', 'and ＋動詞（前の文に続ける）', '前の文の can に続けて、もう1つできることを並べる', 'wg_and_but', ' '),
        ALSO,
      ], [
        option('[our favorite color]', '好きな色の和紙で作れる', 'with A で「Aを使って」。favorite は「いちばん好きな」。', {
          and: 'make them with [our favorite color] of washi',
          also: 'we can make them with [our favorite color] of washi',
        }),
        option('[every day]', '本を読むときに毎日使える', 'when they read books で「本を読むとき」。every day は「毎日」。', {
          and: 'use them [every day] when we read books',
          also: 'we can use them [every day] when we read books',
        }),
      ]),
      jacket3: node('more', 'くわしく', 'くわしくをどう書き出す？', 'もう1つのよさを選ぼう', [
        expr('and', 'and', 'and ＋動詞（前の文に続ける）', '前の文の can に続けて、もう1つできることを並べる', 'wg_and_but', ' '),
        ALSO,
      ], [
        option('[remember]', '見るたびに日本を思い出せる', 'remember は「思い出す」。when they see them で「それを見るとき」。', {
          and: '[remember] Japan when they see them',
          also: 'they can [remember] Japan when they see them',
        }),
        option('[books]', 'フランスでも本に使える', 'use A for B で「AをBに使う」。in France は「フランスで」。', {
          and: 'use them for their [books] in France',
          also: 'they can use them for their [books] in France',
        }),
      ]),
      shodo1: node('reason', '理由', '理由をどう書き出す？', '書道を選ぶ理由を選ぼう', [
        expr('weCan', 'We can', 'We can ＋動詞', '理由を「〜できる」という文で、そのまま言う', 'wg_can'),
        BECAUSE,
        THIS_IS_BECAUSE,
      ], [
        option('[the unique texture]', '和紙の質感を楽しめる', 'texture は「手ざわり・質感」。unique は「独特の」。', {
          weCan: 'enjoy [the unique texture] of washi',
          because: 'we can enjoy [the unique texture] of washi',
          thisIs: 'we can enjoy [the unique texture] of washi',
        }, { more: 'shodo2', close: 'close' }),
        option('[kanji]', '好きな漢字を書ける', 'kanji we like で「好きな漢字」。we like が前の名詞を説明する。', {
          weCan: 'write [kanji] we like',
          because: 'we can write [kanji] we like',
          thisIs: 'we can write [kanji] we like',
        }, { more: 'shodo3', close: 'close' }),
      ]),
      shodo2: node('more', 'くわしく', 'くわしくをどう書き出す？', 'どうやって楽しむかを選ぼう', [
        expr('by', 'by', 'by ＋ -ing（前の文に続ける）', '前の文に続けて、「〜することで」とやり方を言う', 'wg_by_ing', ' '),
        ALSO,
      ], [
        option('[a writing brush]', '筆で文字を書いて', 'with a writing brush は「筆で」。on it は「それ（和紙）に」。', {
          by: 'writing letters on it with [a writing brush]',
          also: 'we can write letters on it with [a writing brush]',
        }),
        option('[ink]', '墨がにじむのを見て', 'watch A spread で「Aが広がるのを見る」。', {
          by: 'watching the [ink] spread on it',
          also: 'we can watch the [ink] spread on it',
        }),
      ]),
      shodo3: node('more', 'くわしく', 'くわしくをどう書き出す？', 'もう1つのよさを選ぼう', [
        expr('and', 'and', 'and ＋文（前の文に続ける）', '前の文に続けて、もう1つのことを並べる', 'wg_and_but', ' '),
        ALSO,
      ], [
        option('[France]', '作品をフランスに持ち帰れる', 'take A back to B で「AをBへ持ち帰る」。works は「作品」。', {
          and: ['the students can take their works back to [France]', 'the students can take back their works to [France]'],
          also: ['the students can take their works back to [France]', 'the students can take back their works to [France]'],
        }),
        option('[culture]', '日本の文化を体で感じられる', 'feel A で「Aを感じる」。with our hands は「手で」。', {
          and: 'we can feel Japanese [culture] with our hands',
          also: 'we can feel Japanese [culture] with our hands',
        }),
      ]),
      close: node('close', '結び', '結びをどう書き出す？', 'フランスの生徒にとってどうなるかを選ぼう', [
        expr('sure', 'I am sure that', 'I am sure that ＋文', '「きっと〜だと思う」と、自信をもって結ぶ', 'wg_im_sure'),
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と、願いで結ぶ', 'wg_email_closing'),
        expr('so', 'So', 'So ＋文', '前に書いた理由から、「だから〜」と結ぶ', 'wg_reason_result'),
      ], [
        option('[enjoy]', 'フランスの生徒が楽しめる', 'from France は「フランスから来た」。enjoy の後ろの it は体験を指す。', {
          sure: 'the students from France will [enjoy] it',
          hope: 'the students from France will [enjoy] it',
          so: 'the students from France will [enjoy] it',
        }),
        option('[a good memory]', 'よい思い出になる', 'a good memory で「よい思い出」。for them は「彼らにとって」。', {
          sure: 'it will be [a good memory] for them',
          hope: 'it will be [a good memory] for them',
          so: 'it will be [a good memory] for them',
        }),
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
    plans: [
      plan('考え→やり方→結果', 'やり方を書き、それで何がよくなるかで結ぶ', ['claim', 'reason', 'result'], [
        'I think using the re-delivery system is a good way to get packages. If we tell our re-delivery plan to delivery drivers, we can make re-deliveries less.',
        'We should use the re-delivery system in a better way. When we choose the time when we are at home, we can let drivers come only once.',
        'I think using delivery lockers is a good way to get packages. We can go there when we are free and we don\'t have to wait at home.',
      ]),
      plan('考え→やり方→結果→まとめ', '結果のあとに、だれのためになるかをまとめる', ['claim', 'reason', 'result', 'close'], [
        'I think using the re-delivery system is a good way to get packages. If we tell our re-delivery plan to delivery drivers, we can make re-deliveries less. This will help both drivers and us.',
        'We should use the re-delivery system in a better way. When we choose the time when we are at home, we can let drivers come only once. I hope this will be good for the environment, too.',
        'I think using delivery lockers is a good way to get packages. We can go there when we are free and we don\'t have to wait at home. This will be good for the environment, too.',
      ]),
    ],
    start: 'way',
    nodes: {
      way: node('claim', '考え', '考えをどう書き出す？', 'よいと思う受け取り方を選ぼう', [
        I_THINK,
        expr('should', 'We should', 'We should ＋動詞', 'should で「〜するとよい」と、みんなの行動として勧める', 'wg_should_advice'),
      ], [
        option('[the re-delivery system]', '再配達の仕組みを使う', 'using the re-delivery system（再配達の仕組みを使うこと）が主語。a good way to get で「受け取るよい方法」。', {
          think: 'using [the re-delivery system] is a good way to get packages',
          should: 'use [the re-delivery system] in a better way',
        }, 'redelivery'),
        option('[delivery lockers]', '宅配ロッカーを使う', 'using delivery lockers（宅配ロッカーを使うこと）が主語。to get は way を後ろから説明する。', {
          think: 'using [delivery lockers] is a good way to get packages',
          should: 'use [delivery lockers] to get packages',
        }, 'locker'),
      ]),
      redelivery: node('reason', 'やり方', 'やり方をどう書き出す？', 'どうすればよくなる？', [
        expr('if', 'If', 'If ＋文,（もし〜すれば）', '「もし〜すれば」と、条件を先に言う。次に結果を続ける', 'wg_condition'),
        expr('when', 'When', 'When ＋文,（〜するとき）', '「〜するとき」と、場面を先に言う。次に結果を続ける', 'wg_when_clause'),
      ], [
        option('[our re-delivery plan]', '再配達の予定を運転手に伝える', 'tell A to 人 で「人にAを伝える」。If や When の文の中は現在形。', {
          if: 'we tell [our re-delivery plan] to delivery drivers',
          when: 'we tell [our re-delivery plan] to delivery drivers',
        }, 'redeliveryResult'),
        option('[the time]', '家にいる時間を選ぶ', 'the time when ... で「〜する時間」。If や When の文の中は現在形。', {
          if: 'we choose [the time] when we are at home',
          when: 'we choose [the time] when we are at home',
        }, 'redeliveryResult'),
      ]),
      redeliveryResult: node('result', '結果', '結果をどう書き出す？', 'その結果を選ぼう', [
        expr('weCan', 'we can', ', we can ＋動詞', '前の If・When の文にコンマで続けて、「〜できる」と結果を言う', 'wg_condition', ', '),
        expr('itWill', 'it will', ', it will ＋動詞', '前の文のことを it で受けて、「それが〜する」と結果を言う', 'wg_condition', ', '),
      ], [
        option('[less]', '再配達を減らせる', 'make A less で「Aを少なくする」。', { weCan: 'make re-deliveries [less]', itWill: 'make re-deliveries [less]' }, { close: 'close' }),
        option('[only once]', '運転手は1回来るだけでよい', 'let 人 動詞の原形 で「人に〜させてあげる」。only once は「一度だけ」。', {
          weCan: 'let drivers come [only once]',
          itWill: 'let drivers come [only once]',
        }, { close: 'close' }),
      ]),
      locker: node('reason', 'やり方', 'よいところをどう書き出す？', 'ロッカーのよいところを選ぼう', [
        expr('weCan', 'We can', 'We can ＋動詞', 'ロッカーでできることを、「〜できる」とそのまま言う', 'wg_can'),
        BECAUSE,
      ], [
        option('[when we are free]', '空いている時に取りに行ける', 'when we are free で「時間があるときに」。there は「そこへ」。', {
          weCan: 'go there [when we are free]',
          because: 'we can go there [when we are free]',
        }, 'lockerMore'),
        option('[stations]', '駅やスーパーにある', 'find A at B で「AをBで見つける」。them はロッカーを指す。', {
          weCan: ['find them at [stations] and supermarkets', 'find them at supermarkets and [stations]'],
          because: ['we can find them at [stations] and supermarkets', 'we can find them at supermarkets and [stations]'],
        }, 'lockerMore'),
      ]),
      lockerMore: node('result', '結果', '結果をどう書き出す？', 'その結果を選ぼう', [
        expr('and', 'and', 'and ＋文（前の文に続ける）', '前の文に続けて、そのよさを並べる', 'wg_and_but', ' '),
        expr('so', 'So', 'So ＋文', '前の文から、「だから〜」と結果を言う', 'wg_reason_result'),
      ], [
        option('[at home]', '家で待たなくてよい', 'don\'t have to で「〜しなくてよい」。', { and: 'we don\'t have to wait [at home]', so: 'we don\'t have to wait [at home]' }, { close: 'close' }),
        option('[easier]', '運転手の仕事が楽になる', 'the drivers\' job で「運転手の仕事」。easier は easy の比較級。', { and: 'the drivers\' job will be [easier]', so: 'the drivers\' job will be [easier]' }, { close: 'close' }),
      ]),
      close: node('close', 'まとめ', 'まとめをどう書き出す？', 'だれのためになるかを選ぼう', [
        expr('this', 'This will', 'This will ＋動詞', '前に書いたことを This で受けて、「これは〜する」とまとめる', 'wg_effect'),
        expr('hope', 'I hope', 'I hope ＋文', '「〜だといいな」と、願いでまとめる', 'wg_email_closing'),
      ], [
        option('[drivers]', '運転手と私たちの両方を助ける', 'both A and B で「AとBの両方」。', { this: 'help both [drivers] and us', hope: 'this will help both [drivers] and us' }),
        option('[the environment]', '環境にもよい', 'be good for A で「Aによい」。too は文の最後に置く。', { this: 'be good for [the environment], too', hope: 'this will be good for [the environment], too' }),
      ]),
    },
  }),
]
