// テーマ別英作文：大学入試の自由英作文から出題する課題（準2級・2級・準1級・1級）。
//
// 課題の作りは src/data/writingThemeBuild.js の説明のとおり。お題の最初に構成（plans）を選び、区切りごとに
// 書き出し・文法表現（exprs）→ 内容（options）を選んで、先頭のカードのあとの語句を並べる。表現は2〜3つ出す。
// 模範解答（models）はどれも、ある構成・選び方の文章と一字一句同じになる（tests/writing-theme-exam.test.mjs が確かめる）。
// もとにした入試と公表された解答例は docs/audits/writing-theme-exam-basis.json（管理用。画面には出さない）。

import { expr, node, option, plan, theme } from './writingThemeBuild.js'

// よく使う書き出し（鍵は option の segs の鍵）。
const BECAUSE = expr('because', 'because', 'because ＋文', '前の文に続けて、そのまま理由を言う', 'wg_because', ' ')
const THIS_IS_BECAUSE = expr('thisIs', 'This is because', 'This is because ＋文', '文をいったん切って、前の文の理由を言う', 'wg_because')
const REASON_IS = expr('reasonIs', 'The reason is that', 'The reason is that ＋文', '「理由は〜ということだ」と、理由をはっきり示す', 'wg_reason_is_that')
const I_THINK = expr('think', 'I think', 'I think ＋文', '「〜だと思う」と、自分の考えだと示して言う', 'wg_opinion_claim')
const I_BELIEVE = expr('believe', 'I believe', 'I believe ＋文', '「〜だと信じている」と、考えを強めに言う', 'wg_opinion_claim')
const IN_MY_OPINION = expr('opinion', 'In my opinion,', 'In my opinion, ＋文', '「私の意見では」と、意見であることを先に示す', 'wg_opinion_claim')
const FIRST = expr('first', 'First,', 'First, ＋文', '「まず」と、1つ目の点を示す', 'wg_signpost')
const FIRSTLY = expr('firstly', 'Firstly,', 'Firstly, ＋文', '「第一に」と、1つ目の点を示す', 'wg_signpost')
const TO_BEGIN = expr('begin', 'To begin with,', 'To begin with, ＋文', '「はじめに」と、1つ目の点を示す', 'wg_signpost')
const FIRST_REASON = expr('firstReason', 'The first reason is that', 'The first reason is that ＋文', '「1つ目の理由は〜ということだ」と、理由だとはっきり示す', 'wg_reason_is_that')
const SECOND = expr('second', 'Second,', 'Second, ＋文', '「2つ目に」と、次の点を示す', 'wg_signpost')
const IN_ADDITION = expr('addition', 'In addition,', 'In addition, ＋文', '「さらに」と、同じ向きの点を加える', 'wg_signpost')
const ANOTHER_REASON = expr('another', 'Another reason is that', 'Another reason is that ＋文', '「もう1つの理由は〜ということだ」と、理由を足す', 'wg_reason_is_that')
const FINALLY = expr('finally', 'Finally,', 'Finally, ＋文', '「最後に」と、最後の点を示す', 'wg_sequence')
const LASTLY = expr('lastly', 'Lastly,', 'Lastly, ＋文', '「最後に」と、並べた点の最後を示す', 'wg_sequence')
const FOR_EXAMPLE = expr('example', 'For example,', 'For example, ＋文', '「たとえば」と、具体的な例を示す', 'wg_example')
const FOR_INSTANCE = expr('instance', 'For instance,', 'For instance, ＋文', '「たとえば」と、例を示す（For example と同じ働き）', 'wg_example')
const TO_GIVE = expr('give', 'To give an example,', 'To give an example, ＋文', '「例を挙げると」と、例を示す', 'wg_example')
const HOWEVER = expr('however', 'However,', 'However, ＋文', '「しかし」と、反対の向きのことを示す', 'wg_contrast')
const OTHER_HAND = expr('otherHand', 'On the other hand,', 'On the other hand, ＋文', '「一方で」と、別の面を示す', 'wg_contrast')
const THAT_SAID = expr('thatSaid', 'That said,', 'That said, ＋文', '「とはいえ」と、言ったことに注意を加える', 'wg_contrast')
const OF_COURSE = expr('ofCourse', 'Of course,', 'Of course, ＋文', '「もちろん」と、反対の考えを先に認める', 'wg_concession')
const IT_IS_TRUE = expr('true', 'It is true that', 'It is true that ＋文', '「確かに〜だ」と、反対の考えを先に認める', 'wg_concession')
const ADMITTEDLY = expr('admittedly', 'Admittedly,', 'Admittedly, ＋文', '「確かに」と、相手の言い分を認める', 'wg_concession')
const IN_SHORT = expr('short', 'In short,', 'In short, ＋文', '「要するに」と、短くまとめる', 'wg_conclusion')
const IN_CONCLUSION = expr('conclusion', 'In conclusion,', 'In conclusion, ＋文', '「結論として」と、立場をもう一度示す', 'wg_conclusion')
const FOR_THESE = expr('these', 'For these reasons,', 'For these reasons, ＋文', '「これらの理由から」と、理由をまとめて結論へつなぐ', 'wg_conclusion')
const THEREFORE = expr('therefore', 'Therefore,', 'Therefore, ＋文', '「したがって」と、前のことから結論を導く', 'wg_reason_result')
const FOR_THIS_REASON = expr('thisReason', 'For this reason,', 'For this reason, ＋文', '「この理由から」と、前のことを理由にして結論を言う', 'wg_reason_result')
const THAT_IS_WHY = expr('thatIsWhy', 'That is why', 'That is why ＋文', '「そういうわけで」と、理由から結論へつなぐ', 'wg_reason_result')
const AS_A_RESULT = expr('result', 'As a result,', 'As a result, ＋文', '「その結果」と、結果を示す', 'wg_reason_result')
const CONSEQUENTLY = expr('consequently', 'Consequently,', 'Consequently, ＋文', '「その結果として」と、結果を示す（かための言い方）', 'wg_reason_result')
const BECAUSE_OF_THIS = expr('becauseOf', 'Because of this,', 'Because of this, ＋文', '「このために」と、前の文を原因にして結果を言う', 'wg_reason_result')
const ALSO = expr('also', 'Also,', 'Also, ＋文', '「それに」と、もう1つ言いたいことを足す', 'wg_signpost')
const MOREOVER = expr('moreover', 'Moreover,', 'Moreover, ＋文', '「そのうえ」と、前より強い点を加える', 'wg_signpost')
const BESIDES = expr('besides', 'Besides,', 'Besides, ＋文', '「そのうえ」と、別の点をつけ加える', 'wg_signpost')
const STILL = expr('still', 'Still,', 'Still, ＋文', '「それでも」と、認めたうえで自分の立場へ戻る', 'wg_concession')
const EVEN_SO = expr('evenSo', 'Even so,', 'Even so, ＋文', '「それでも」と、むずかしさを認めたうえで結ぶ', 'wg_concession')
const NEVERTHELESS = expr('nevertheless', 'Nevertheless,', 'Nevertheless, ＋文', '「それにもかかわらず」と、立場へ戻る（かための言い方）', 'wg_concession')
const THIS_MEANS = expr('means', 'This means', 'This means ＋文', '「これは〜ということだ」と、前の文の意味を言いかえる', 'wg_effect')
const IN_OTHER_WORDS = expr('otherWords', 'In other words,', 'In other words, ＋文', '「言いかえると」と、前の文をわかりやすく言い直す', 'wg_effect')
const IN_THIS_WAY = expr('way', 'In this way,', 'In this way, ＋文', '「このようにして」と、前のことから結果をまとめる', 'wg_conclusion')
const THUS = expr('thus', 'Thus,', 'Thus, ＋文', '「こうして」と、結果をまとめる（かための言い方）', 'wg_conclusion')
const IF = expr('if', 'If', 'If ＋文, ＋文', '「もし〜なら、…」と、条件と結果を1文で言う', 'wg_condition')
const WHEN = expr('when', 'When', 'When ＋文, ＋文', '「〜するとき・〜すると、…」と、場面と結果を1文で言う', 'wg_when_clause')
const IN_FACT = expr('inFact', 'In fact,', 'In fact, ＋文', '「実際に」と、事実を示して前の文を裏づける', 'wg_evidence')
const SUBJECT = (label, note, grammarId) => expr('subject', '', label, note, grammarId)

export const UNIVERSITY_WRITING_THEMES = [
  // ───────────────── 準2級 ─────────────────
  theme({
    id: 'wt_pre2_sustainable_travel',
    level: 'pre2',
    genre: '意見を述べる',
    title: '環境にやさしい旅行のむずかしさ',
    emoji: '🧳',
    scene: '環境への負担を減らす旅行の原則（ゆっくり旅する・荷物を軽くする・ごみを分ける・環境に配慮した宿に泊まる など）を紹介する記事を読みました。',
    question: 'In your opinion, what might be challenging about implementing sustainable tourism principles when you travel?',
    task: '本文をそのまま写さずに、旅行で原則を実行するときのむずかしさについて、あなたの考えを60語以内の英語で書く。',
    wordRange: [35, 60],
    rubric: ['むずかしい点を1つ示した', 'なぜむずかしいかを具体的に書いた'],
    plans: [
      plan('主張→事情→もう1つの事情', 'むずかしい原則を1つ挙げ、旅行者の事情を2つ重ねる', ['claim', 'point1', 'point2'], [
        'In my opinion, traveling slow might not be possible due to time, schedule, and money constraints. Travelers might only have the chance to travel on weekends, and cannot take extra holidays for a longer trip. Also, direct flights to certain destinations are not always available and such flights are almost certainly more expensive.',
        'I think traveling slow might not be possible due to time, schedule, and money constraints. This is because many people can take only a few days off at a time. Moreover, using trains and buses instead of planes often takes too much time.',
        'I believe sustainable travel poses several challenges for typical travelers. For example, packing light might mean having to give up some comfort and convenience. In addition, recycling requires actively searching for proper disposal methods or facilities, which could be especially difficult in a new environment.',
      ]),
      plan('主張→例→例→例', 'いくつもの課題があると言い、例を3つ並べる', ['claim', 'point1', 'point2', 'point3'], [
        'I believe sustainable travel poses several challenges for typical travelers. Packing light might mean having to give up some comfort and convenience. Recycling requires actively searching for proper disposal methods or facilities, which could be especially difficult in a new environment. Also, certain disabilities or health conditions could make walking or biking impractical.',
        'I think sustainable travel poses several challenges for typical travelers. First, eating only local food can be hard for people with allergies. Second, recycling can be difficult because the rules for sorting trash are different in each country. Finally, walking everywhere may be tiring for older people.',
        'I believe the principle of “Stay Green” poses a challenge. This is because greenwashing makes it tricky to identify truly eco-friendly options. For example, certified eco-lodging may be scarce. Moreover, staying in lodges or homestays also competes with the comfort and privacy of conventional hotels.',
      ]),
      plan('主張→理由→例→例→結び', '理由と例2つのあとに、「それでも大切だ」と結ぶ', ['claim', 'point1', 'point2', 'point3', 'close'], [
        'I think the principle of “Stay Green” poses a challenge because greenwashing makes it tricky to identify truly eco-friendly options. Certified eco-lodging may be scarce. Staying in lodges or homestays also competes with the comfort and privacy of conventional hotels. Despite these challenges, it is important to practice sustainable principles.',
        'In my opinion, the principle of “Stay Green” poses a challenge. The problem is that eco-friendly hotels are often more expensive than ordinary hotels. In fact, there are few such places in small towns. Besides, homestays are sometimes less comfortable than hotels, especially for families with children. Even so, we should start with small steps.',
        'I believe recycling is the hardest principle to follow. This is because the rules for sorting trash are different in each city. For example, some cities ask people to wash bottles before recycling them. Moreover, travelers have to carry their trash for a long time. Despite these challenges, we should start with small steps.',
      ]),
    ],
    start: 'claim',
    nodes: {
      claim: node('claim', '主張', '主張をどう書き出す？', 'どのむずかしさを書く？', [IN_MY_OPINION, I_BELIEVE, I_THINK], [
        option('[traveling slow]', 'ゆっくり旅するのは時間とお金の点でむずかしい', 'due to A で「Aのために（原因）」。might not は「〜ではないかもしれない」と控えめに言う。', {
          opinion: '[traveling slow] {might not} be possible {due to} {time, schedule,} and {money constraints}',
          believe: '[traveling slow] {might not} be possible {due to} {time, schedule,} and {money constraints}',
          think: '[traveling slow] {might not} be possible {due to} {time, schedule,} and {money constraints}',
        }, 'slow1', [1]),
        option('[several challenges]', '普通の旅行者にはいくつも課題がある', 'pose a challenge で「課題を生む」。sustainable travel は単数なので poses。', {
          opinion: 'sustainable travel poses [several challenges] for typical travelers',
          believe: 'sustainable travel poses [several challenges] for typical travelers',
          think: 'sustainable travel poses [several challenges] for typical travelers',
        }, 'light1', [1, 2]),
        option('[“Stay Green”]', '環境に配慮した宿を選ぶのがむずかしい', 'the principle of A で「Aという原則」。主語は principle なので poses。', {
          opinion: 'the principle of [“Stay Green”] poses a challenge',
          believe: 'the principle of [“Stay Green”] poses a challenge',
          think: 'the principle of [“Stay Green”] poses a challenge',
        }, 'green1', [2, 3]),
        option('[recycling]', 'ごみを分けるのがいちばんむずかしい', 'the hardest は hard の最上級。to follow が principle を後ろから説明する。', {
          opinion: '[recycling] is the hardest principle to follow',
          believe: '[recycling] is the hardest principle to follow',
          think: '[recycling] is the hardest principle to follow',
        }, 'recycle1', [3]),
      ]),
      slow1: node('point1', '事情', '事情をどう書き出す？', '旅行者の事情を選ぼう', [
        SUBJECT('〈人〉 might ... / can ...（主語から書き出す）', '旅行者を主語にして、事情をそのまま言う', 'wg_simple_present'),
        FOR_EXAMPLE,
        THIS_IS_BECAUSE,
      ], [
        option('[on weekends]', '週末しか旅行できず長い休みが取れない', 'only は「〜しか」。and で might ... と cannot ... の2つの述語を並べる。', {
          subject: '{Travelers} {might only have} {the chance} {to travel} [on weekends], and cannot take {extra holidays} {for a longer trip}',
          example: '{travelers} {might only have} {the chance} {to travel} [on weekends], and cannot take {extra holidays} {for a longer trip}',
          thisIs: '{travelers} {might only have} {the chance} {to travel} [on weekends], and cannot take {extra holidays} {for a longer trip}',
        }, 'slow2'),
        option('[a few days]', '休みは数日しかない人が多い', 'take A off で「Aの休みを取る」。at a time は「一度に」。', {
          subject: ['Many people can take only [a few days] off at a time', 'Many people can only take [a few days] off at a time'],
          example: ['many people can take only [a few days] off at a time', 'many people can only take [a few days] off at a time'],
          thisIs: ['many people can take only [a few days] off at a time', 'many people can only take [a few days] off at a time'],
        }, 'slow2'),
      ]),
      slow2: node('point2', 'もう1つの事情', 'もう1つの事情をどう書き出す？', 'もう1つの事情を選ぼう', [ALSO, IN_ADDITION, MOREOVER], [
        option('[direct flights]', '直行便がなく、あっても高い', 'not always は「いつも〜とは限らない」（部分否定）。almost certainly は「ほぼ確実に」。', {
          also: '[direct flights] {to certain destinations} are {not always} available and {such flights} are {almost certainly} {more expensive}',
          addition: '[direct flights] {to certain destinations} are {not always} available and {such flights} are {almost certainly} {more expensive}',
          moreover: '[direct flights] {to certain destinations} are {not always} available and {such flights} are {almost certainly} {more expensive}',
        }, null, null, 'wg_not_always'),
        option('[trains and buses]', '鉄道やバスでは時間がかかりすぎる', 'using ... instead of planes が主語の動名詞。instead of A で「Aの代わりに」。', {
          also: 'using [trains and buses] instead of planes often takes too much time',
          addition: 'using [trains and buses] instead of planes often takes too much time',
          moreover: 'using [trains and buses] instead of planes often takes too much time',
        }),
      ]),
      light1: node('point1', '例1', '1つ目の例をどう書き出す？', '1つ目の例を選ぼう', [
        SUBJECT('〈すること〉 might ...（主語から書き出す）', '「〜すること」を主語にして、むずかしさをそのまま言う', 'wg_gerund_subject'),
        FOR_EXAMPLE,
        FIRST,
      ], [
        option('[packing light]', '荷物を軽くすると快適さを手放すことになる', 'packing light（荷物を軽くすること）が主語。mean -ing で「〜することになる」。', {
          subject: ['[Packing light] might mean having to give up some comfort and convenience', '[Packing light] might mean having to give up some convenience and comfort'],
          example: ['[packing light] might mean having to give up some comfort and convenience', '[packing light] might mean having to give up some convenience and comfort'],
          first: ['[packing light] might mean having to give up some comfort and convenience', '[packing light] might mean having to give up some convenience and comfort'],
        }, 'light2'),
        option('[local food]', '地元の食べ物だけ食べるのはむずかしい', 'eating only local food が主語。can be で「〜なこともある」。', {
          subject: 'Eating only [local food] can be hard for people with allergies',
          example: 'eating only [local food] can be hard for people with allergies',
          first: 'eating only [local food] can be hard for people with allergies',
        }, 'light2'),
      ]),
      light2: node('point2', '例2', '2つ目の例をどう書き出す？', '2つ目の例を選ぼう', [
        SUBJECT('Recycling ...（主語から書き出す）', 'ごみを分けること（recycling）を主語にして、そのまま言う', 'wg_simple_present'),
        IN_ADDITION,
        SECOND,
      ], [
        option('[proper disposal methods]', '慣れない土地でごみの捨て方を探すのは大変', ', which が前の内容全体を受けて説明を足す。require -ing で「〜することを必要とする」。', {
          subject: '{Recycling requires} {actively searching} for [proper disposal methods] {or facilities,} which {could be} {especially difficult} {in a new environment}',
          addition: '{recycling requires} {actively searching} for [proper disposal methods] {or facilities,} which {could be} {especially difficult} {in a new environment}',
          second: '{recycling requires} {actively searching} for [proper disposal methods] {or facilities,} which {could be} {especially difficult} {in a new environment}',
        }, 'light3'),
        option('[rules]', 'ごみの分け方の決まりが国ごとに違う', 'because の後ろに主語と動詞。in each country は「国ごとに」。', {
          subject: 'Recycling {can be difficult} because the [rules] {for sorting trash} {are different} {in each country}',
          addition: 'recycling {can be difficult} because the [rules] {for sorting trash} {are different} {in each country}',
          second: 'recycling {can be difficult} because the [rules] {for sorting trash} {are different} {in each country}',
        }, 'light3'),
      ]),
      light3: node('point3', '例3', '最後の例をどう書き出す？', '最後の例を選ぼう', [ALSO, MOREOVER, FINALLY], [
        option('[health conditions]', '障害や体の具合で歩いたり自転車に乗ったりできないこともある', 'make A B で「AをBにする」。impractical は「現実的でない」。', {
          also: ['certain disabilities or [health conditions] could make walking or biking impractical', 'certain [health conditions] or disabilities could make walking or biking impractical', 'certain disabilities or [health conditions] could make biking or walking impractical', 'certain [health conditions] or disabilities could make biking or walking impractical'],
          moreover: ['certain disabilities or [health conditions] could make walking or biking impractical', 'certain [health conditions] or disabilities could make walking or biking impractical', 'certain disabilities or [health conditions] could make biking or walking impractical', 'certain [health conditions] or disabilities could make biking or walking impractical'],
          finally: ['certain disabilities or [health conditions] could make walking or biking impractical', 'certain [health conditions] or disabilities could make walking or biking impractical', 'certain disabilities or [health conditions] could make biking or walking impractical', 'certain [health conditions] or disabilities could make biking or walking impractical'],
        }),
        option('[older people]', 'お年寄りには歩いて回るのはむずかしい', 'may be で「〜かもしれない」。walking everywhere が主語。', {
          also: 'walking everywhere may be tiring for [older people]',
          moreover: 'walking everywhere may be tiring for [older people]',
          finally: 'walking everywhere may be tiring for [older people]',
        }),
      ]),
      green1: node('point1', '理由', '理由をどう書き出す？', 'なぜむずかしいかを選ぼう', [
        BECAUSE,
        THIS_IS_BECAUSE,
        expr('problem', 'The problem is that', 'The problem is that ＋文', '「問題は〜ということだ」と、むずかしさの中身を示す', 'wg_reason_is_that'),
      ], [
        option('[greenwashing]', '見せかけの環境配慮で本当に環境によい宿が分かりにくい', 'make it 形容詞 to do で「〜するのを…にする」。it は to identify ... を指す。', {
          because: '[greenwashing] makes it tricky to identify truly eco-friendly options',
          thisIs: '[greenwashing] makes it tricky to identify truly eco-friendly options',
          problem: '[greenwashing] makes it tricky to identify truly eco-friendly options',
        }, 'green2'),
        option('[more expensive]', '環境に配慮した宿は高いことが多い', 'often は be動詞の後ろ。more expensive は比較級。', {
          because: 'eco-friendly hotels are often [more expensive] than ordinary hotels',
          thisIs: 'eco-friendly hotels are often [more expensive] than ordinary hotels',
          problem: 'eco-friendly hotels are often [more expensive] than ordinary hotels',
        }, 'green2'),
      ]),
      green2: node('point2', '例', '例をどう書き出す？', '具体的な事情を選ぼう', [
        SUBJECT('〈宿・場所〉 ...（主語から書き出す）', '宿や場所のことを主語にして、事情をそのまま言う', 'wg_simple_present'),
        FOR_EXAMPLE,
        IN_FACT,
      ], [
        option('[scarce]', '認証を受けた宿が少ない', 'scarce は「少ない・不足している」。may be で可能性を表す。', {
          subject: 'Certified eco-lodging may be [scarce]',
          example: 'certified eco-lodging may be [scarce]',
          inFact: 'certified eco-lodging may be [scarce]',
        }, 'green3'),
        option('[few]', '小さな町にはそうした宿がほとんどない', 'few は「ほとんどない」。a few（少しある）と区別する。', {
          subject: 'There are [few] such places in small towns',
          example: 'there are [few] such places in small towns',
          inFact: 'there are [few] such places in small towns',
        }, 'green3'),
      ]),
      green3: node('point3', 'もう1つの例', 'もう1つの例をどう書き出す？', 'もう1つの事情を選ぼう', [
        SUBJECT('〈泊まること・宿〉 ...（主語から書き出す）', '泊まることや宿を主語にして、事情をそのまま言う', 'wg_gerund_subject'),
        MOREOVER,
        BESIDES,
      ], [
        option('[conventional hotels]', '山小屋や民泊は普通のホテルほど快適でない', 'Staying in ... が主語の動名詞。compete with A で「Aと張り合う」。', {
          subject: '{Staying} {in lodges} {or homestays} also competes {with the comfort} {and privacy} of [conventional hotels]',
          moreover: '{staying} {in lodges} {or homestays} also competes {with the comfort} {and privacy} of [conventional hotels]',
          besides: '{staying} {in lodges} {or homestays} also competes {with the comfort} {and privacy} of [conventional hotels]',
        }, 'close'),
        option('[less comfortable]', '民泊は快適さで劣る', 'less + 形容詞 + than で「〜ほど…でない」。', {
          subject: 'Homestays are sometimes [less comfortable] than hotels, especially for families with children',
          moreover: 'homestays are sometimes [less comfortable] than hotels, especially for families with children',
          besides: 'homestays are sometimes [less comfortable] than hotels, especially for families with children',
        }, 'close'),
      ]),
      recycle1: node('point1', '理由', '理由をどう書き出す？', 'なぜむずかしいかを選ぼう', [
        BECAUSE,
        THIS_IS_BECAUSE,
        expr('problem', 'The problem is that', 'The problem is that ＋文', '「問題は〜ということだ」と、むずかしさの中身を示す', 'wg_reason_is_that'),
      ], [
        option('[rules]', 'ごみを分ける決まりが町ごとに違う', 'the rules for A で「Aの決まり」。sort は「分ける」。', {
          because: 'the [rules] for sorting trash are different in each city',
          thisIs: 'the [rules] for sorting trash are different in each city',
          problem: 'the [rules] for sorting trash are different in each city',
        }, 'recycle2'),
        option('[trash cans]', '道にごみ箱がほとんどない', 'few は「ほとんどない」。on the streets は「通りに」。', {
          because: 'there are few [trash cans] on the streets in Japan',
          thisIs: 'there are few [trash cans] on the streets in Japan',
          problem: 'there are few [trash cans] on the streets in Japan',
        }, 'recycle2'),
      ]),
      recycle2: node('point2', '例', '例をどう書き出す？', '具体的な事情を選ぼう', [
        SUBJECT('〈町・看板〉 ...（主語から書き出す）', '町や看板を主語にして、事情をそのまま言う', 'wg_simple_present'),
        FOR_EXAMPLE,
        IN_FACT,
      ], [
        option('[bottles]', 'びんを洗ってから出す町がある', 'ask 人 to do で「人に〜するよう頼む」。before -ing で「〜する前に」。', {
          subject: 'Some cities ask people to wash [bottles] before recycling them',
          example: 'some cities ask people to wash [bottles] before recycling them',
          inFact: 'some cities ask people to wash [bottles] before recycling them',
        }, 'recycle3'),
        option('[signs]', 'ごみの案内が日本語だけのことが多い', 'are written は受け身「書かれている」。only は in Japanese の前に置く。', {
          subject: ['Many [signs] about recycling are written only in Japanese', 'Many [signs] about recycling are only written in Japanese'],
          example: ['many [signs] about recycling are written only in Japanese', 'many [signs] about recycling are only written in Japanese'],
          inFact: ['many [signs] about recycling are written only in Japanese', 'many [signs] about recycling are only written in Japanese'],
        }, 'recycle3'),
      ]),
      recycle3: node('point3', 'もう1つの例', 'もう1つの例をどう書き出す？', 'もう1つの事情を選ぼう', [ALSO, MOREOVER, IN_ADDITION], [
        option('[carry]', '捨てる所が見つかるまでごみを持ち歩く', 'have to do で「〜しなければならない」。for a long time は「長い間」。', {
          also: 'travelers have to [carry] their trash for a long time',
          moreover: 'travelers have to [carry] their trash for a long time',
          addition: 'travelers have to [carry] their trash for a long time',
        }, 'close'),
        option('[time]', '短い旅では決まりを覚える時間がない', 'learning the rules が主語の動名詞。take time で「時間がかかる」。', {
          also: 'learning the rules takes [time] on a short trip',
          moreover: 'learning the rules takes [time] on a short trip',
          addition: 'learning the rules takes [time] on a short trip',
        }, 'close'),
      ]),
      close: node('close', '結び', '結びをどう書き出す？', '最後の一文を選ぼう', [
        expr('despite', 'Despite these challenges,', 'Despite these challenges, ＋文', 'despite ＋名詞で「〜にもかかわらず」と、それでも大事なことを言う', 'wg_despite'),
        expr('evenSo', 'Even so,', 'Even so, ＋文', '「それでも」と、むずかしさを認めたうえで結ぶ', 'wg_concession'),
      ], [
        option('[sustainable principles]', 'それでも原則を実行することは大切', 'it is important to do で「〜することが大切だ」。it は to practice ... を指す。', {
          despite: 'it is important to practice [sustainable principles]',
          evenSo: 'it is important to practice [sustainable principles]',
        }),
        option('[small steps]', 'できることから始めればよい', 'start with A で「Aから始める」。should は「〜すべきだ」。', {
          despite: 'we should start with [small steps]',
          evenSo: 'we should start with [small steps]',
        }),
      ]),
    },
  }),

  theme({
    id: 'wt_pre2_alcohol_guideline',
    level: 'pre2',
    genre: '提案する',
    title: 'お酒の飲みすぎを防ぐ指針を提案する',
    emoji: '🍶',
    scene: 'お酒を飲む量と健康の関係を調べた研究の記事を読みました。あなたが、お酒の飲み方の指針を決める委員だとします。',
    question: 'If you were a member of the alcohol advisory committee, what guideline(s) would you propose to limit alcohol intake? Propose one or more idea(s) and explain.',
    task: '本文をそのまま写さずに、50語以内の英語で提案と説明を書く。',
    wordRange: [30, 50],
    rubric: ['提案を示した', 'その提案が必要な理由を書いた', 'その提案で何が変わるかを説明した'],
    plans: [
      plan('提案→理由→効果', '提案が必要な理由を先に書き、最後に提案の効果を示す', ['proposal', 'reason', 'effect'], [
        'I would propose that every bottle should show how many drinks it contains. Many people do not know how much alcohol they are drinking. If the number of drinks is shown clearly on the label, people can easily count and stop before they drink too much.',
        'The committee should require every bottle to show how many drinks it contains. This is necessary because one glass is often larger than people think. Once people can count their drinks, it will be easier to drink less.',
        'I would propose that adults should have two alcohol-free days every week. Our bodies need time to rest after drinking. If people have days without alcohol, the total amount they drink each week will naturally go down.',
      ]),
      plan('提案→効果→理由', '提案の効果を先に示し、最後に「これが必要なのは〜だからだ」と理由で結ぶ', ['proposal', 'effect', 'reason'], [
        'I would propose that every bottle should show how many drinks it contains. If the number of drinks is shown clearly on the label, people can easily count and stop before they drink too much. This is necessary because many people do not know how much alcohol they are drinking.',
        'The committee should require every bottle to show how many drinks it contains. Once people can count their drinks, it will be easier to drink less. This is necessary because one glass is often larger than people think.',
        'I would propose that adults should have two alcohol-free days every week. If people have days without alcohol, the total amount they drink each week will naturally go down. This is necessary because our bodies need time to rest after drinking.',
      ]),
    ],
    start: 'proposal',
    nodes: {
      proposal: node('proposal', '提案', '提案をどう書き出す？', 'どんな指針を提案する？', [
        expr('propose', 'I would propose that', 'I would propose that ＋文（should）', 'If you were ... に答えて、「〜すべきだと提案する」と言う', 'wg_propose_that'),
        expr('committee', 'The committee should', 'The committee should ＋動詞', '委員会を主語にして、「委員会は〜すべきだ」と言う', 'wg_should_advice'),
      ], [
        option('[how many drinks]', '容器に何杯分かを表示する', 'how many drinks it contains は「何杯分を含むか」。疑問文の語順にしない。', {
          propose: 'every bottle should show [how many drinks] it contains',
          committee: 'require every bottle to show [how many drinks] it contains',
        }, { reason: 'label', effect: 'labelEffect' }),
        option('[two alcohol-free days]', '週に2日はお酒を飲まない日にする', 'alcohol-free は「アルコールなしの」。every week は「毎週」。', {
          propose: 'adults should have [two alcohol-free days] every week',
          committee: 'tell adults to have [two alcohol-free days] every week',
        }, { reason: 'freeReason', effect: 'freeEffect' }),
      ]),
      label: node('reason', '理由', '理由をどう書き出す？', 'なぜ必要かを選ぼう', [
        SUBJECT('〈人・量〉 ...（主語から書き出す）', '事実をそのまま書いて、提案が必要なわけを示す', 'wg_simple_present'),
        expr('necessary', 'This is necessary because', 'This is necessary because ＋文', '「これが必要なのは〜だからだ」と、提案と理由を結ぶ', 'wg_because'),
      ], [
        option('[how much alcohol]', '自分がどれだけ飲んでいるか知らない人が多い', 'how much alcohol they are drinking は know の目的語。疑問文の語順にしない。', {
          subject: 'Many people do not know [how much alcohol] they are drinking',
          necessary: 'many people do not know [how much alcohol] they are drinking',
        }, { effect: 'labelEffect' }),
        option('[larger than]', '一杯が思っているより多いことがある', 'larger than people think で「人が思うより大きい」。', {
          subject: 'One glass is often [larger than] people think',
          necessary: 'one glass is often [larger than] people think',
        }, { effect: 'labelEffect' }),
      ]),
      labelEffect: node('effect', '効果', '効果をどう書き出す？', '表示するとどうなるかを選ぼう', [
        expr('if', 'If', 'If ＋文, ＋文', '「もし〜なら、…」と、条件と効果を1文で言う', 'wg_condition'),
        expr('once', 'Once', 'Once ＋文, ＋文', '「いったん〜すれば、…」と、条件と効果を1文で言う', 'wg_condition'),
      ], [
        option('[the label]', 'ラベルで数えて飲みすぎる前にやめられる', 'is shown は受け身「示される」。before の後ろも現在形。', {
          if: '{the number of drinks} {is shown clearly} {on} [the label], people {can easily} {count and stop} before they {drink too much}',
          once: '{the number of drinks} {is shown clearly} {on} [the label], people {can easily} {count and stop} before they {drink too much}',
        }, { reason: 'label' }),
        option('[count]', '数えられれば量を減らしやすい', 'it will be easier to do で「〜するのがより簡単になる」。it は to drink less を指す。', {
          if: 'people can [count] {their drinks,} it {will be} easier {to drink less}',
          once: 'people can [count] {their drinks,} it {will be} easier {to drink less}',
        }, { reason: 'label' }),
      ]),
      freeReason: node('reason', '理由', '理由をどう書き出す？', 'なぜ休む日が必要かを選ぼう', [
        SUBJECT('〈体・飲むこと〉 ...（主語から書き出す）', '事実をそのまま書いて、提案が必要なわけを示す', 'wg_simple_present'),
        expr('necessary', 'This is necessary because', 'This is necessary because ＋文', '「これが必要なのは〜だからだ」と、提案と理由を結ぶ', 'wg_because'),
      ], [
        option('[rest]', '飲んだあとは体を休ませる時間が要る', 'time to rest で「休むための時間」。after drinking は「飲んだあと」。', {
          subject: 'Our bodies need time to [rest] after drinking',
          necessary: 'our bodies need time to [rest] after drinking',
        }, { effect: 'freeEffect' }),
        option('[a habit]', '毎日飲むと習慣になりやすい', 'drinking every day が主語の動名詞。become a habit で「習慣になる」。', {
          subject: 'Drinking every day can easily become [a habit]',
          necessary: 'drinking every day can easily become [a habit]',
        }, { effect: 'freeEffect' }),
      ]),
      freeEffect: node('effect', '効果', '効果をどう書き出す？', 'その結果を選ぼう', [
        expr('if', 'If', 'If ＋文, ＋文', '「もし〜なら、…」と、条件と効果を1文で言う', 'wg_condition'),
        expr('once', 'Once', 'Once ＋文, ＋文', '「いったん〜すれば、…」と、条件と効果を1文で言う', 'wg_condition'),
      ], [
        option('[the total amount]', '週の量が自然に減る', 'the total amount they drink で「彼らが飲む全体の量」。go down は「減る」。', {
          if: 'people have {days without alcohol,} [the total amount] {they drink} {each week} will naturally {go down}',
          once: 'people have {days without alcohol,} [the total amount] {they drink} {each week} will naturally {go down}',
        }, { reason: 'freeReason' }),
        option('[control]', '自分で量を管理しやすくなる', 'find it easier to do で「〜するのがより簡単だと分かる」。how much they drink は control の目的語。', {
          if: '{people take} {a break} {from drinking,} {they will} {find it easier} to [control] {how much} {they drink}',
          once: '{people take} {a break} {from drinking,} {they will} {find it easier} to [control] {how much} {they drink}',
        }, { reason: 'freeReason' }),
      ]),
    },
  }),

  theme({
    id: 'wt_pre2_technology_japan',
    level: 'pre2',
    genre: '意見を述べる',
    title: '日本の力を取り戻す技術は？',
    emoji: '🤖',
    scene: 'かつて世界をリードした日本の技術が、ほかの国に追いつかれているという記事を読みました。',
    question: 'As a young person, which technological product or service do you think can help Japan recover as a leading global competitor?',
    task: '本文をそのまま写さずに、日本の力を取り戻せる技術・サービスについて、あなたの考えを60語以内の英語で書く。',
    wordRange: [35, 60],
    rubric: ['技術・サービスを1つ挙げた', 'それが日本に向いている理由を書いた', 'それで何が起きるかを書いた'],
    plans: [
      plan('答え→理由→効果', '日本に向いている理由を書き、それで何が起きるかで結ぶ', ['answer', 'reason', 'effect'], [
        'I think care robots can help Japan recover. Japan has one of the oldest populations in the world, so there is a strong need for robots that help older people. If Japanese companies develop them first, they can sell them to other countries that will soon face the same problem.',
        'I believe care robots can help Japan recover. The reason is that Japan has many skilled engineers who have made robots for factories for a long time. Once hospitals use them widely, the robots can support workers in care homes as well.',
        'In my opinion, anime streaming services can help Japan recover. This is because Japanese anime is already popular all over the world, but most of the money goes to foreign companies. If Japanese companies run their own service, they can earn more and make better works.',
      ]),
      plan('答え→理由→まとめ', '理由のあとに、「これらの理由から〜」と答えの先にある未来をまとめる', ['answer', 'reason', 'close'], [
        'I think care robots can help Japan recover. Japan has one of the oldest populations in the world, so there is a strong need for robots that help older people. For these reasons, robots will make life easier for older people and their families.',
        'I believe care robots can help Japan recover. The reason is that Japan has many skilled engineers who have made robots for factories for a long time. That is why Japanese robots could be used all over the world in the future.',
        'In my opinion, anime streaming services can help Japan recover. This is because Japanese anime is already popular all over the world, but most of the money goes to foreign companies. For these reasons, Japanese companies should build their own services for fans around the world.',
      ]),
    ],
    start: 'tech',
    nodes: {
      tech: node('answer', '答え', '答えをどう書き出す？', 'どの技術・サービスを挙げる？', [I_THINK, IN_MY_OPINION, I_BELIEVE], [
        option('[care robots]', '介護ロボット', 'help A 動詞の原形 で「Aが〜するのを助ける」。recover は「立ち直る」。', {
          think: '[care robots] can help Japan recover',
          opinion: '[care robots] can help Japan recover',
          believe: '[care robots] can help Japan recover',
        }, 'robot1'),
        option('[anime streaming services]', 'アニメの配信サービス', 'streaming service は「配信サービス」。help Japan recover の recover は原形。', {
          think: '[anime streaming services] can help Japan recover',
          opinion: '[anime streaming services] can help Japan recover',
          believe: '[anime streaming services] can help Japan recover',
        }, 'anime1'),
      ]),
      robot1: node('reason', '理由', '理由をどう書き出す？', 'なぜ日本に向いているかを選ぼう', [
        SUBJECT('Japan has ...（主語から書き出す）', '日本を主語にして、事実をそのまま言う', 'wg_simple_present'),
        THIS_IS_BECAUSE,
        REASON_IS,
      ], [
        option('[the oldest populations]', '日本は世界で最も高齢化が進んだ国の1つ', 'one of the + 最上級 + 複数名詞 で「最も〜なものの1つ」。so の後ろが結果。', {
          subject: 'Japan has {one of} [the oldest populations] {in the world,} so {there is} {a strong need} {for robots} {that help} {older people}',
          thisIs: 'Japan has {one of} [the oldest populations] {in the world,} so {there is} {a strong need} {for robots} {that help} {older people}',
          reasonIs: 'Japan has {one of} [the oldest populations] {in the world,} so {there is} {a strong need} {for robots} {that help} {older people}',
        }, { effect: 'robot2', close: 'robotClose' }),
        option('[skilled engineers]', '日本には熟練した技術者が多い', 'who have made ... が engineers を説明する。have made は現在完了の継続。', {
          subject: 'Japan has many [skilled engineers] who {have made} robots {for factories} {for a long time}',
          thisIs: 'Japan has many [skilled engineers] who {have made} robots {for factories} {for a long time}',
          reasonIs: 'Japan has many [skilled engineers] who {have made} robots {for factories} {for a long time}',
        }, { effect: 'robot2', close: 'robotClose' }),
      ]),
      robot2: node('effect', '効果', '効果をどう書き出す？', 'その結果どうなるかを選ぼう', [
        expr('if', 'If', 'If ＋文, ＋文', '「もし〜すれば、…」と、条件と結果を1文で言う', 'wg_condition'),
        expr('once', 'Once', 'Once ＋文, ＋文', '「いったん〜すれば、…」と、条件と結果を1文で言う', 'wg_condition'),
      ], [
        option('[the same problem]', 'まもなく同じ問題に直面する国へ売れる', 'If の中は現在形 develop。that will soon face ... が countries を説明する。', {
          if: '{Japanese companies} {develop them first,} they {can sell them} {to other countries} that {will soon face} [the same problem]',
          once: '{Japanese companies} {develop them first,} they {can sell them} {to other countries} that {will soon face} [the same problem]',
        }),
        option('[workers]', '病院や介護施設の働き手を助けられる', 'support は「支える」。care home は「介護施設」。', {
          if: '{hospitals} {use them widely,} {the robots} {can support} [workers] {in care homes} {as well}',
          once: '{hospitals} {use them widely,} {the robots} {can support} [workers] {in care homes} {as well}',
        }),
      ]),
      anime1: node('reason', '理由', '理由をどう書き出す？', 'なぜ日本に向いているかを選ぼう', [
        SUBJECT('〈アニメ・ファン〉 ...（主語から書き出す）', 'アニメやファンを主語にして、事実をそのまま言う', 'wg_simple_present'),
        THIS_IS_BECAUSE,
        REASON_IS,
      ], [
        option('[all over the world]', '日本のアニメは世界中で人気がある', 'but で「人気がある」と「お金が外国へ行く」の反対の向きをつなぐ。most of the money は単数扱い。', {
          subject: '{Japanese anime} is {already popular} [all over the world], but {most of the money} goes {to foreign companies}',
          thisIs: '{Japanese anime} is {already popular} [all over the world], but {most of the money} goes {to foreign companies}',
          reasonIs: '{Japanese anime} is {already popular} [all over the world], but {most of the money} goes {to foreign companies}',
        }, { effect: 'anime2', close: 'animeClose' }),
        option('[young fans]', '世界の若いファンが日本の文化に興味を持つ', 'become interested in A で「Aに興味を持つ」。through A は「Aを通して」。', {
          subject: ['Many [young fans] abroad {become interested in} Japanese culture and language {through anime}', 'Many [young fans] abroad {become interested in} Japanese language and culture {through anime}'],
          thisIs: ['many [young fans] abroad {become interested in} Japanese culture and language {through anime}', 'many [young fans] abroad {become interested in} Japanese language and culture {through anime}'],
          reasonIs: ['many [young fans] abroad {become interested in} Japanese culture and language {through anime}', 'many [young fans] abroad {become interested in} Japanese language and culture {through anime}'],
        }, { effect: 'anime2', close: 'animeClose' }),
      ]),
      anime2: node('effect', '効果', '効果をどう書き出す？', 'その結果どうなるかを選ぼう', [
        expr('if', 'If', 'If ＋文, ＋文', '「もし〜すれば、…」と、条件と結果を1文で言う', 'wg_condition'),
        expr('once', 'Once', 'Once ＋文, ＋文', '「いったん〜すれば、…」と、条件と結果を1文で言う', 'wg_condition'),
      ], [
        option('[their own service]', '日本の会社が自分たちの配信サービスを持てばもうかる', 'run は「経営する」。earn more で「もっと稼ぐ」。', {
          if: '{Japanese companies} run [their own service], they can {earn more} and make {better works}',
          once: '{Japanese companies} run [their own service], they can {earn more} and make {better works}',
        }),
        option('[tourists]', 'アニメの舞台を訪ねる観光客が増える', 'to visit は「訪ねるために」と目的を表す。more A で「もっと多くのA」。', {
          if: '{fans watch} {anime on} {Japanese services,} more [tourists] {will come} {to visit} {anime spots}',
          once: '{fans watch} {anime on} {Japanese services,} more [tourists] {will come} {to visit} {anime spots}',
        }),
      ]),
      robotClose: node('close', 'まとめ', 'まとめをどう書き出す？', '最後にまとめることを選ぼう', [
        expr('forThese', 'For these reasons,', 'For these reasons, ＋文', '「これらの理由から」と、答えの先にあることをまとめる', 'wg_conclusion'),
        expr('thatIsWhy', 'That is why', 'That is why ＋文', '「そういうわけで」と、理由から結論へつなぐ', 'wg_reason_result'),
      ], [
        option('[older people]', 'お年寄りとその家族の暮らしが楽になる', 'make life easier for 人 で「人の暮らしを楽にする」。easier は easy の比較級。', {
          forThese: 'robots will make life easier for [older people] and their families',
          thatIsWhy: 'robots will make life easier for [older people] and their families',
        }),
        option('[all over the world]', '日本のロボットが世界中で使われる', 'could は「〜するかもしれない」と可能性を言う。in the future は「将来」。', {
          forThese: 'Japanese robots could be used [all over the world] in the future',
          thatIsWhy: 'Japanese robots could be used [all over the world] in the future',
        }),
      ]),
      animeClose: node('close', 'まとめ', 'まとめをどう書き出す？', '最後にまとめることを選ぼう', [
        expr('forThese', 'For these reasons,', 'For these reasons, ＋文', '「これらの理由から」と、答えの先にあることをまとめる', 'wg_conclusion'),
        expr('thatIsWhy', 'That is why', 'That is why ＋文', '「そういうわけで」と、理由から結論へつなぐ', 'wg_reason_result'),
      ], [
        option('[their own services]', '日本の会社が世界のファン向けに自分たちの配信を作るべき', 'should は「〜すべきだ」。for fans around the world は「世界中のファンのための」。', {
          forThese: 'Japanese companies should build [their own services] for fans around the world',
          thatIsWhy: 'Japanese companies should build [their own services] for fans around the world',
        }),
        option('[a new industry]', 'アニメの配信が日本を支える新しい産業になる', 'that supports ... が a new industry を後ろから説明する。', {
          forThese: '{anime streaming} {could become} [a new industry] that supports {Japan\'s economy} {for many years}',
          thatIsWhy: '{anime streaming} {could become} [a new industry] that supports {Japan\'s economy} {for many years}',
        }),
      ]),
    },
  }),

  // ───────────────── 2級 ─────────────────
  theme({
    id: 'wt_2_slurping_noodles',
    level: '2',
    genre: '立場を選んで論じる',
    title: '外国人の隣で麺をすするのは問題？',
    emoji: '🍜',
    scene: '「ヌーハラ（麺をすする音が人を不快にさせる）」という言葉についての記事を読みました。記事には、すするのは日本の食文化で、香りを感じやすくなり熱い麺を冷ませるといった利点もあると書かれています。',
    question: 'Considering the article you have read, at noodle restaurants in Japan (e.g. ramen shops, soba shops, udon shops), do you think it is problematic or not to slurp your noodles when eating them next to a foreigner?',
    task: '本文の語句は使ってよいが文をそのまま写さずに、あなたの考えを70〜100語の英語の段落で書く。',
    wordRange: [70, 100],
    rubric: ['問題かどうかの立場を示した', '理由を2つ書いた', '立場をもう一度まとめた'],
    plans: [
      plan('立場→理由1→理由2→くわしく→ゆずる点→まとめ', '理由を2つ書き、反対側の考えにもふれてから立場をまとめる', ['claim', 'reason1', 'reason2', 'detail', 'concede', 'close'], [
        'I do not think it is problematic to slurp noodles next to a foreigner. First, slurping is a part of Japanese food culture, and people visiting Japan can experience it as a cultural difference. Second, slurping has practical benefits that people from abroad may not know about. It cools hot noodles and makes the flavor stronger, so it is a reasonable way of eating. However, we should not make the sound too loud. In short, as long as we eat politely, slurping should be accepted in Japan.',
        'Slurping noodles next to a foreigner is not a problem. To begin with, travelers usually accept local customs when they visit another country, and slurping is simply one of ours. In addition, most foreigners who choose a ramen shop already know this custom. In fact, they often enjoy the sound as part of the experience of eating at a ramen shop. That said, we still need to be considerate of people around us. For these reasons, we can enjoy it together as a Japanese way of eating.',
        'In my opinion, it can be problematic to slurp noodles next to a foreigner. First, slurping is considered bad manners in many countries, so the sound can surprise visitors. Second, the number of foreign tourists is increasing, and some shops are full of visitors from abroad. If they feel uncomfortable, they may have a bad impression of Japanese restaurants. It is true that slurping is a part of our culture, and it has some benefits. However, when we sit next to a foreigner, we should eat quietly.',
      ]),
      plan('立場→理由1→理由2→くわしく→体験→まとめ', '反対側にふれる代わりに、自分が見た・した体験を入れて立場をまとめる', ['claim', 'reason1', 'reason2', 'detail', 'story', 'close'], [
        'I do not think it is problematic to slurp noodles next to a foreigner. First, slurping is a part of Japanese food culture, and people visiting Japan can experience it as a cultural difference. Second, slurping has practical benefits that people from abroad may not know about. It cools hot noodles and makes the flavor stronger, so it is a reasonable way of eating. Last year, a friend from Canada tried slurping with me and said it was fun. In short, as long as we eat politely, slurping should be accepted in Japan.',
        'Slurping noodles next to a foreigner is not a problem. To begin with, travelers usually accept local customs when they visit another country, and slurping is simply one of ours. In addition, most foreigners who choose a ramen shop already know this custom. In fact, they often enjoy the sound as part of the experience of eating at a ramen shop. Once, I saw a tourist who was slurping happily at a ramen shop. For these reasons, we can enjoy it together as a Japanese way of eating.',
        'In my opinion, it can be problematic to slurp noodles next to a foreigner. First, slurping is considered bad manners in many countries, so the sound can surprise visitors. Second, the number of foreign tourists is increasing, and some shops are full of visitors from abroad. If they feel uncomfortable, they may have a bad impression of Japanese restaurants. Last year, my American friend looked surprised when people around us slurped loudly. For these reasons, when we sit next to a foreigner, we should eat quietly.',
      ]),
    ],
    start: 'stance',
    nodes: {
      stance: node('claim', '立場', '立場をどう書き出す？', '問題だと思う？思わない？', [
        expr('plain', 'I', 'I (do not) think ＋文', '「〜だと思う・思わない」と、立場をそのまま言う', 'wg_opinion_claim'),
        IN_MY_OPINION,
        expr('gerund', 'Slurping noodles', 'Slurping noodles ＋ is ...（動名詞を主語に）', '「麺をすすること」を主語にして言い切る', 'wg_gerund_subject'),
      ], [
        option('[not problematic]', '問題ではない', 'it is problematic to slurp ... の it は to slurp 以下を指す。next to A で「Aの隣で」。', {
          plain: 'do [not think] it is problematic {to slurp noodles} {next to} {a foreigner}',
          opinion: 'it is [not problematic] {to slurp noodles} {next to} {a foreigner}',
          gerund: '{next to} {a foreigner} is [not a problem]',
        }, 'notFirst', null, 'wg_it_to'),
        option('[problematic]', '問題になりうる', 'can be で「〜になりうる」。next to A で「Aの隣で」。', {
          plain: 'think it {can be} [problematic] {to slurp noodles} {next to} {a foreigner}',
          opinion: 'it {can be} [problematic] {to slurp noodles} {next to} {a foreigner}',
          gerund: '{next to} {a foreigner} {can be} [a problem]',
        }, 'isFirst', null, 'wg_it_to'),
      ]),
      notFirst: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        FIRST,
        TO_BEGIN,
      ], [
        option('[food culture]', 'すするのは日本の食文化で、文化の違いとして体験できる', 'people visiting Japan の visiting は people を後ろから説明する。as A で「Aとして」。', {
          first: 'slurping is {a part of} Japanese [food culture], and {people visiting Japan} can experience it {as a cultural difference}',
          begin: 'slurping is {a part of} Japanese [food culture], and {people visiting Japan} can experience it {as a cultural difference}',
        }, 'notSecond', null, 'wg_signpost'),
        option('[local customs]', '旅行者はその土地の習慣を受け入れるもの', 'local customs は「その土地の習慣」。one of ours は「私たちの習慣の1つ」。', {
          first: 'travelers {usually accept} [local customs] when they visit {another country,} and slurping {is simply} {one of ours}',
          begin: 'travelers {usually accept} [local customs] when they visit {another country,} and slurping {is simply} {one of ours}',
        }, 'notSecond', null, 'wg_signpost'),
      ]),
      notSecond: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[practical benefits]', 'すすることには実際の利点がある', 'practical は「実際的な」。that people ... may not know about が benefits を説明する。', {
          second: 'slurping has [practical benefits] that people from abroad may not know about',
          addition: 'slurping has [practical benefits] that people from abroad may not know about',
        }, 'notDetail', null, 'wg_signpost'),
        option('[most foreigners]', '多くの外国人は気にしない', 'who choose a ramen shop が foreigners を説明する。this custom は「この習慣」。', {
          second: '[most foreigners] who choose a ramen shop already know this custom',
          addition: '[most foreigners] who choose a ramen shop already know this custom',
        }, 'notDetail2', null, 'wg_relative_clause'),
      ]),
      notDetail: node('detail', 'くわしく', 'くわしくをどう書き出す？', '利点をくわしく書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_make_oc'),
        IN_FACT,
      ], [
        option('[the flavor]', '熱い麺を冷まし、味を強く感じさせる', 'make A B で「AをBにする」。so で「だから合理的な食べ方だ」と結ぶ。', {
          subject: 'It cools {hot noodles} and makes [the flavor] stronger, {so it is} {a reasonable way} {of eating}',
          inFact: 'it cools {hot noodles} and makes [the flavor] stronger, {so it is} {a reasonable way} {of eating}',
        }, { concede: 'notConcede', story: 'notStory' }, null, 'wg_make_oc'),
        option('[burns]', '口のやけどを防げる', 'help 人 動詞の原形 で「人が〜するのを助ける」。avoid は「避ける」。', {
          subject: 'It cools {the noodles} {before they enter} {the mouth,} so it {helps us} avoid [burns]',
          inFact: 'it cools {the noodles} {before they enter} {the mouth,} so it {helps us} avoid [burns]',
        }, { concede: 'notConcede', story: 'notStory' }, null, 'wg_help_do'),
      ]),
      notDetail2: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_simple_present'),
        IN_FACT,
      ], [
        option('[a ramen shop]', 'ラーメン店に来る人はすする音も楽しみにしている', 'as part of A で「Aの一部として」。often は一般動詞の前。', {
          subject: 'They often enjoy {the sound} {as part of} {the experience} {of eating} at [a ramen shop]',
          inFact: 'they often enjoy {the sound} {as part of} {the experience} {of eating} at [a ramen shop]',
        }, { concede: 'notConcede', story: 'notStory' }, null, 'wg_simple_present'),
        option('[try]', '自分でもすすってみる人もいる', 'try -ing で「試しに〜してみる」。even は「〜さえ」。', {
          subject: '{Some of them} even [try] slurping themselves because they want {to eat} {like local people}',
          inFact: '{some of them} even [try] slurping themselves because they want {to eat} {like local people}',
        }, { concede: 'notConcede', story: 'notStory' }, null, 'wg_simple_present'),
      ]),
      notConcede: node('concede', 'ゆずる点', 'ゆずる点をどう書き出す？', '気をつけることを足そう', [
        HOWEVER,
        OTHER_HAND,
        THAT_SAID,
      ], [
        option('[too loud]', 'ただし音を大きくしすぎない', 'make A B で「AをBにする」。too loud は「大きすぎる」。', {
          however: 'we should not make the sound [too loud]',
          otherHand: 'we should not make the sound [too loud]',
          thatSaid: 'we should not make the sound [too loud]',
        }, 'notEnd', null, 'wg_contrast'),
        option('[considerate]', '周りへの心づかいは必要', 'be considerate of A で「Aを思いやる」。still は「それでも」。', {
          however: 'we still need to be [considerate] of people around us',
          otherHand: 'we still need to be [considerate] of people around us',
          thatSaid: 'we still need to be [considerate] of people around us',
        }, 'notEnd', null, 'wg_contrast'),
      ]),
      notStory: node('story', '体験', '体験をどう書き出す？', '自分が見た・した体験を選ぼう', [
        expr('lastYear', 'Last year,', 'Last year, ＋過去の文', '「去年」と、自分の体験を過去形で書く', 'wg_past_time'),
        expr('once', 'Once,', 'Once, ＋過去の文', '「以前に一度」と、自分の体験を書き出す', 'wg_past_time'),
      ], [
        option('[a friend from Canada]', 'カナダの友達もすすって楽しんだ', 'try -ing で「試しに〜してみる」。said の後ろの was は said に合わせた過去形。', {
          lastYear: '[a friend from Canada] tried slurping with me and said it was fun',
          once: '[a friend from Canada] tried slurping with me and said it was fun',
        }, 'notEnd', null, 'wg_past_time'),
        option('[a tourist]', 'すすって楽しむ観光客を見た', 'who was slurping ... が a tourist を後ろから説明する。happily は「楽しそうに」。', {
          lastYear: ['I saw [a tourist] who was slurping happily at a ramen shop', 'I saw [a tourist] who was happily slurping at a ramen shop'],
          once: ['I saw [a tourist] who was slurping happily at a ramen shop', 'I saw [a tourist] who was happily slurping at a ramen shop'],
        }, 'notEnd', null, 'wg_relative_clause'),
      ]),
      notEnd: node('close', 'まとめ', 'まとめをどう書き出す？', '最後に立場をまとめよう', [
        IN_SHORT,
        IN_CONCLUSION,
        FOR_THESE,
      ], [
        option('[politely]', '行儀よく食べればすするのは認められるべき', 'as long as で「〜する限り」。should be accepted は受け身「受け入れられるべきだ」。', {
          short: '{as long as} we eat [politely], slurping {should be accepted} {in Japan}',
          conclusion: '{as long as} we eat [politely], slurping {should be accepted} {in Japan}',
          these: '{as long as} we eat [politely], slurping {should be accepted} {in Japan}',
        }, null, null, 'wg_as_long_as'),
        option('[enjoy]', '日本の食べ方としていっしょに楽しめばよい', 'as A で「Aとして」。together は「いっしょに」。', {
          short: 'we can [enjoy] it together {as a Japanese way} {of eating}',
          conclusion: 'we can [enjoy] it together {as a Japanese way} {of eating}',
          these: 'we can [enjoy] it together {as a Japanese way} {of eating}',
        }, null, null, 'wg_conclusion'),
      ]),
      isFirst: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        FIRST,
        TO_BEGIN,
      ], [
        option('[bad manners]', '多くの国ではすするのは行儀が悪い', 'is considered A で「Aとみなされる」。in many countries は「多くの国で」。', {
          first: 'slurping {is considered} [bad manners] {in many countries,} so {the sound} {can surprise} visitors',
          begin: 'slurping {is considered} [bad manners] {in many countries,} so {the sound} {can surprise} visitors',
        }, 'isSecond', null, 'wg_passive'),
        option('[uncomfortable]', '音を聞いて不快に感じる人がいる', 'feel uncomfortable で「不快に感じる」。when の後ろは現在形。', {
          first: '{some people} feel [uncomfortable] when they hear {the sound,} {even if} they understand {the culture}',
          begin: '{some people} feel [uncomfortable] when they hear {the sound,} {even if} they understand {the culture}',
        }, 'isSecond', null, 'wg_when_clause'),
      ]),
      isSecond: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[the number of foreign tourists]', '外国人観光客が増えている', 'the number of A は「Aの数」で単数扱いなので is。', {
          second: '[the number of foreign tourists] {is increasing,} and {some shops} {are full of} {visitors from abroad}',
          addition: '[the number of foreign tourists] {is increasing,} and {some shops} {are full of} {visitors from abroad}',
        }, 'isDetail', null, 'wg_number_of'),
        option('[relax]', '食事の場ではみんながくつろげることが大切', 'where everyone can relax が a place を説明する。', {
          second: '{a restaurant} {should be} {a place} where everyone can [relax] and enjoy {their meal}',
          addition: '{a restaurant} {should be} {a place} where everyone can [relax] and enjoy {their meal}',
        }, 'isDetail', null, 'wg_relative_where'),
      ]),
      isDetail: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [IF, WHEN], [
        option('[a bad impression]', '日本の店に悪い印象を持つかもしれない', 'have a bad impression of A で「Aに悪い印象を持つ」。may は「〜かもしれない」。', {
          if: 'they feel uncomfortable, they may have [a bad impression] of Japanese restaurants',
          when: 'they feel uncomfortable, they may have [a bad impression] of Japanese restaurants',
        }, { concede: 'isConcede', story: 'isStory' }, null, 'wg_condition'),
        option('[without slurping]', 'すすらなくても麺は食べられる', 'without -ing で「〜せずに」。or で use と take を並べる。', {
          if: 'we use {a spoon} or take {smaller bites,} {we can easily} eat noodles [without slurping]',
          when: 'we use {a spoon} or take {smaller bites,} {we can easily} eat noodles [without slurping]',
        }, { concede: 'isConcede', story: 'isStory' }, null, 'wg_by_ing'),
      ]),
      isConcede: node('concede', 'ゆずる点', 'ゆずる点をどう書き出す？', '反対側の考えを認めよう', [
        OF_COURSE,
        IT_IS_TRUE,
        ADMITTEDLY,
      ], [
        option('[a part of]', 'すするのは日本の文化の一部ではある', 'a part of A で「Aの一部」。and で2つのことを並べる。', {
          ofCourse: 'slurping is [a part of] our culture, and it has some benefits',
          true: 'slurping is [a part of] our culture, and it has some benefits',
          admittedly: 'slurping is [a part of] our culture, and it has some benefits',
        }, 'isEnd', null, 'wg_concession'),
        option('[some benefits]', 'すすることに利点があるのは確か', 'such as A で「たとえばAのような」。cooling は動名詞。', {
          ofCourse: 'slurping has [some benefits], such as cooling hot noodles',
          true: 'slurping has [some benefits], such as cooling hot noodles',
          admittedly: 'slurping has [some benefits], such as cooling hot noodles',
        }, 'isEnd', null, 'wg_concession'),
      ]),
      isStory: node('story', '体験', '体験をどう書き出す？', '自分が見た・した体験を選ぼう', [
        expr('lastYear', 'Last year,', 'Last year, ＋過去の文', '「去年」と、自分の体験を過去形で書く', 'wg_past_time'),
        expr('once', 'Once,', 'Once, ＋過去の文', '「以前に一度」と、自分の体験を書き出す', 'wg_past_time'),
      ], [
        option('[surprised]', 'アメリカの友達がすする音に驚いた', 'look ＋形容詞で「〜に見える」。around us は「私たちのまわりの」。', {
          lastYear: 'my American friend looked [surprised] when people around us slurped loudly',
          once: 'my American friend looked [surprised] when people around us slurped loudly',
        }, 'isEnd', null, 'wg_look_adj'),
        option('[stopped eating]', '隣の観光客が音で食べるのをやめた', 'stop -ing で「〜するのをやめる」。because of A で「Aのために」。', {
          lastYear: 'a tourist next to me [stopped eating] because of the loud sound',
          once: 'a tourist next to me [stopped eating] because of the loud sound',
        }, 'isEnd', null, 'wg_stop_ing'),
      ]),
      isEnd: node('close', 'まとめ', 'まとめをどう書き出す？', '最後に立場をまとめよう', [
        expr('however', 'However,', 'However, ＋文', '認めた点から「しかし」と自分の立場へ戻る', 'wg_contrast', '', ['ofCourse', 'true', 'admittedly']),
        expr('still', 'Still,', 'Still, ＋文', '「それでも」と、認めたうえで自分の立場へ戻る', 'wg_concession', '', ['ofCourse', 'true', 'admittedly']),
        expr('these', 'For these reasons,', 'For these reasons, ＋文', '「これらの理由から」と、理由をまとめて立場を示す', 'wg_conclusion', '', ['if', 'when', 'example', 'lastYear', 'once']),
        expr('conclusion', 'In conclusion,', 'In conclusion, ＋文', '「結論として」と、立場をもう一度示す', 'wg_conclusion', '', ['if', 'when', 'example', 'lastYear', 'once']),
      ], [
        option('[quietly]', '隣に外国人がいるときは静かに食べるべき', 'when we sit ... で「〜に座るときは」。quietly は「静かに」。', {
          however: 'when we sit next to a foreigner, we should eat [quietly]',
          still: 'when we sit next to a foreigner, we should eat [quietly]',
          these: 'when we sit next to a foreigner, we should eat [quietly]',
          conclusion: 'when we sit next to a foreigner, we should eat [quietly]',
        }, null, null, 'wg_when_clause'),
        option('[respect]', 'お互いの習慣を尊重することが大切', 'each other\'s で「お互いの」。that everyone shares が places を説明する。', {
          however: 'we should [respect] each other\'s customs in places that everyone shares',
          still: 'we should [respect] each other\'s customs in places that everyone shares',
          these: 'we should [respect] each other\'s customs in places that everyone shares',
          conclusion: 'we should [respect] each other\'s customs in places that everyone shares',
        }, null, null, 'wg_modal_proposal'),
      ]),
    },
  }),

  theme({
    id: 'wt_2_inbound_tourism',
    level: '2',
    genre: '賛成・反対を論じる',
    title: '外国人観光客を増やす政策に賛成？',
    emoji: '✈️',
    scene: '日本政府が外国人観光客を増やそうとしているという記事を読みました。観光は経済を元気にする一方で、混雑など地元の暮らしへの影響も指摘されています。',
    question: 'Do you agree or disagree with the Japanese government\'s push for more inbound tourism? In 70-100 words, state your opinion. Give examples or reasons to support your position.',
    task: '本文の語句は使ってよいが文をそのまま写さずに、70〜100語の英語で意見と理由・例を書く。',
    wordRange: [70, 100],
    rubric: ['賛成か反対かを示した', '理由と例を書いた', '条件や提案で結んだ'],
    plans: [
      plan('立場→理由1→例→理由2→くわしく→ゆずる点→提案', '理由と例を重ね、気をつける点を認めてから提案で結ぶ', ['claim', 'reason1', 'example', 'reason2', 'detail', 'concede', 'close'], [
        'I agree with the government\'s push for more inbound tourism. First, tourism brings money to local areas that are losing population. For example, many visitors stay at small inns and buy local products, which creates jobs in towns with few young people. Second, tourists can learn about Japanese culture directly by meeting local people. When they go back home, they share their experiences with their friends. However, crowded places need careful management so that local residents can live comfortably. Therefore, I believe the government should also help tourists visit less famous areas.',
        'I think Japan should welcome more tourists from abroad. Firstly, tourism helps people from other countries understand Japan better. For instance, staying at a temple shows them how people in Japan have lived for centuries. In addition, local people get more chances to use English and other languages. In this way, this experience can make young people more open to the world. That said, too many tourists can disturb local people\'s daily lives. So the government should make clear rules for tourists and explain them in many languages.',
        'I disagree with the government\'s push for more inbound tourism. First, overtourism is already making life difficult for local residents. For example, in Kyoto, some residents cannot get on crowded buses to go to work. Second, much of the money from tourism goes to large companies, not to local people. As a result, some residents have to move out of their own towns. It is true that tourism helps the economy. However, the government should focus on the quality of tourism rather than the number of tourists.',
      ]),
      plan('立場→理由1→例→理由2→くわしく→体験→提案', '気をつける点の代わりに、自分の体験を入れて提案で結ぶ', ['claim', 'reason1', 'example', 'reason2', 'detail', 'story', 'close'], [
        'I agree with the government\'s push for more inbound tourism. First, tourism brings money to local areas that are losing population. For example, many visitors stay at small inns and buy local products, which creates jobs in towns with few young people. Second, tourists can learn about Japanese culture directly by meeting local people. When they go back home, they share their experiences with their friends. Last year, a tourist asked me the way in Kyoto, and we talked about our countries. Therefore, I believe the government should also help tourists visit less famous areas.',
        'I think Japan should welcome more tourists from abroad. Firstly, tourism helps people from other countries understand Japan better. For instance, staying at a temple shows them how people in Japan have lived for centuries. In addition, local people get more chances to use English and other languages. In this way, this experience can make young people more open to the world. Once, tourists joined the festival in my town and danced with local people. Therefore, I believe the government should also help tourists visit less famous areas.',
        'I disagree with the government\'s push for more inbound tourism. First, overtourism is already making life difficult for local residents. For example, in Kyoto, some residents cannot get on crowded buses to go to work. Second, much of the money from tourism goes to large companies, not to local people. As a result, some residents have to move out of their own towns. Last year, I waited an hour for a bus at a popular tourist spot. Therefore, the government should focus on the quality of tourism rather than the number of tourists.',
      ]),
    ],
    start: 'stance',
    nodes: {
      stance: node('claim', '立場', '立場をどう書き出す？', '賛成？反対？', [
        expr('agree', 'I', 'I agree / disagree with ＋〈意見〉', 'agree with / disagree with で、立場をそのまま言う', 'wg_agree_with'),
        I_THINK,
      ], [
        option('[agree]', '賛成', 'push for A は「Aを推し進めること」。inbound tourism は「外国から来る観光」。', {
          agree: '[agree] with the government\'s push for more inbound tourism',
          think: 'Japan should [welcome] more tourists from abroad',
        }, 'agree1', null, 'wg_agree_with'),
        option('[disagree]', '反対', 'disagree with A で「Aに反対する」。should not で「〜すべきでない」。', {
          agree: '[disagree] with the government\'s push for more inbound tourism',
          think: 'Japan should [not invite] more tourists from abroad',
        }, 'disagree1', null, 'wg_agree_with'),
      ]),
      agree1: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        FIRST,
        FIRSTLY,
      ], [
        option('[local areas]', '観光は地方にお金をもたらす', 'bring A to B で「AをBにもたらす」。', {
          first: 'tourism brings money to [local areas] that are losing population',
          firstly: 'tourism brings money to [local areas] that are losing population',
        }, 'agreeEx', null, 'wg_signpost'),
        option('[understand]', '外国の人が日本をよく理解する', 'help 人 動詞の原形 で「人が〜するのを助ける」。', {
          first: 'tourism helps people from other countries [understand] Japan better',
          firstly: 'tourism helps people from other countries [understand] Japan better',
        }, 'agreeEx2', null, 'wg_help_do'),
      ]),
      agreeEx: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[small inns]', '小さな宿に泊まり、地元の産物を買う', ', which が前の内容全体を受ける。few young people で「若い人がほとんどいない」。', {
          example: '{many visitors} {stay at} [small inns] and buy {local products,} which {creates jobs} {in towns} {with few young people}',
          instance: '{many visitors} {stay at} [small inns] and buy {local products,} which {creates jobs} {in towns} {with few young people}',
        }, 'agree2', null, 'wg_example'),
        option('[traditional crafts]', '伝統工芸を買う人がいれば職人が仕事を続けられる', 'craftspeople は「職人たち」。continue A で「Aを続ける」。', {
          example: 'when visitors buy [traditional crafts], local craftspeople can continue their work',
          instance: 'when visitors buy [traditional crafts], local craftspeople can continue their work',
        }, 'agree2', null, 'wg_example'),
      ]),
      agree2: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[directly]', '観光客は日本の文化を直接学べる', 'directly は「直接」。learn about A で「Aについて学ぶ」。', {
          second: ['tourists can learn about Japanese culture [directly] by meeting local people', 'tourists can learn [directly] about Japanese culture by meeting local people', 'tourists can [directly] learn about Japanese culture by meeting local people'],
          addition: ['tourists can learn about Japanese culture [directly] by meeting local people', 'tourists can learn [directly] about Japanese culture by meeting local people', 'tourists can [directly] learn about Japanese culture by meeting local people'],
        }, 'agreeDetail', null, 'wg_signpost'),
        option('[English]', '地元の人が外国語を使う機会が増える', 'chances to use で「使う機会」。to use は chances を説明する。', {
          second: 'local people get more chances to use [English] and other languages',
          addition: 'local people get more chances to use [English] and other languages',
        }, 'agreeDetail2', null, 'wg_infinitive_purpose'),
      ]),
      agreeDetail: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        expr('home', 'When they go back home,', 'When they go back home, ＋文', '「国に帰ると」と、場面を先に言ってから文を続ける', 'wg_when_clause'),
        AS_A_RESULT,
      ], [
        option('[share]', '帰国後に友達に体験を伝える', 'share A with B で「AをBに伝える」。experience は「体験」。', {
          home: 'they [share] their experiences with their friends',
          result: 'they [share] their experiences with their friends at home',
        }, { concede: 'agreeConcede', story: 'agreeStory' }),
        option('[fans of Japan]', '日本のファンになってまた来てくれる', 'many of them は「彼らの多く」。and で become と visit を並べる。', {
          home: 'many of them become [fans of Japan]',
          result: 'many of them become [fans of Japan] and visit again',
        }, { concede: 'agreeConcede', story: 'agreeStory' }),
      ]),
      agreeEx2: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[a temple]', 'お寺に泊まれば日本の暮らしを知れる', 'staying at a temple が主語の動名詞。how people have lived は「どのように暮らしてきたか」。', {
          example: 'staying at [a temple] shows them how {people in Japan} {have lived} {for centuries}',
          instance: 'staying at [a temple] shows them how {people in Japan} {have lived} {for centuries}',
        }, 'agree2', null, 'wg_gerund_subject'),
        option('[festivals]', '地元の祭りに参加して交流できる', 'join A で「Aに参加する」。and で join と talk を並べる。', {
          example: 'they can join local [festivals] and talk {with people} {in the town}',
          instance: 'they can join local [festivals] and talk {with people} {in the town}',
        }, 'agree2', null, 'wg_example'),
      ]),
      agreeDetail2: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [AS_A_RESULT, IN_THIS_WAY], [
        option('[open]', '若い人がもっと世界に目を向ける', 'make A B で「AをBにする」。open to A は「Aに開かれた」。', {
          result: 'this experience can make young people more [open] to the world',
          way: 'this experience can make young people more [open] to the world',
        }, { concede: 'agreeConcede', story: 'agreeStory' }, null, 'wg_make_oc'),
        option('[confident]', '話す自信がつく', 'confident about -ing で「〜することに自信がある」。', {
          result: 'they become more [confident] about speaking with foreigners',
          way: 'they become more [confident] about speaking with foreigners',
        }, { concede: 'agreeConcede', story: 'agreeStory' }),
      ]),
      agreeConcede: node('concede', 'ゆずる点', 'ゆずる点をどう書き出す？', '気をつけることを足そう', [
        HOWEVER,
        THAT_SAID,
      ], [
        option('[careful management]', '混雑する場所には管理が必要', 'management は「管理」。so that S can で「Sが〜できるように」。', {
          however: 'crowded places need [careful management] so that local residents can live comfortably',
          thatSaid: 'crowded places need [careful management] so that local residents can live comfortably',
        }, 'agreeEnd', null, 'wg_contrast'),
        option('[too many tourists]', '観光客が多すぎると暮らしが乱れる', 'too many で「多すぎる」。disturb は「乱す」。', {
          however: '[too many tourists] can disturb local people\'s daily lives',
          thatSaid: '[too many tourists] can disturb local people\'s daily lives',
        }, 'agreeEnd', null, 'wg_contrast'),
      ]),
      agreeStory: node('story', '体験', '体験をどう書き出す？', '自分の体験を選ぼう', [
        expr('lastYear', 'Last year,', 'Last year, ＋過去の文', '「去年」と、自分の体験を過去形で書く', 'wg_past_time'),
        expr('once', 'Once,', 'Once, ＋過去の文', '「以前に一度」と、自分の体験を書き出す', 'wg_past_time'),
      ], [
        option('[Kyoto]', '京都で観光客に道を聞かれ、国のことを話した', 'ask 人 the way で「人に道をたずねる」。and で2つのできごとを並べる。', {
          lastYear: '{a tourist} {asked me} {the way} in [Kyoto], and {we talked} {about our countries}',
          once: '{a tourist} {asked me} {the way} in [Kyoto], and {we talked} {about our countries}',
        }, 'agreeEnd', null, 'wg_and_but'),
        option('[my town]', '町の祭りに観光客が加わり、地元の人と踊った', 'join A で「Aに加わる」。and で joined と danced を並べる。', {
          lastYear: 'tourists joined the festival in [my town] and danced with local people',
          once: 'tourists joined the festival in [my town] and danced with local people',
        }, 'agreeEnd', null, 'wg_and_but'),
      ]),
      agreeEnd: node('close', '提案', '提案をどう書き出す？', '最後の提案を選ぼう', [
        THEREFORE,
        expr('so', 'So', 'So ＋文', '「だから」と、前のことから提案を言う', 'wg_reason_result'),
      ], [
        option('[less famous areas]', '有名でない地域への観光も助けるべき', 'help 人 動詞の原形。less famous で「あまり有名でない」。', {
          therefore: 'I believe the government should also help tourists visit [less famous areas]',
          so: 'I believe the government should also help tourists visit [less famous areas]',
        }, null, null, 'wg_reason_result'),
        option('[clear rules]', '観光客向けの分かりやすい決まりを作るべき', 'should の後ろに make と explain を and で並べる。', {
          therefore: 'the government should make [clear rules] {for tourists} and explain them {in many languages}',
          so: 'the government should make [clear rules] {for tourists} and explain them {in many languages}',
        }, null, null, 'wg_modal_proposal'),
      ]),
      disagree1: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        FIRST,
        FIRSTLY,
      ], [
        option('[overtourism]', '観光公害が暮らしを苦しくする', 'is making は現在進行形。make life difficult で「暮らしを苦しくする」。', {
          first: '[overtourism] is already making life difficult for local residents',
          firstly: '[overtourism] is already making life difficult for local residents',
        }, 'disEx', null, 'wg_make_oc'),
        option('[the environment]', '環境への負担が大きい', 'put pressure on A で「Aに負担をかける」。', {
          first: 'more tourists put more pressure on [the environment] in popular areas',
          firstly: 'more tourists put more pressure on [the environment] in popular areas',
        }, 'disEx2', null, 'wg_signpost'),
      ]),
      disEx: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[crowded buses]', '京都では満員のバスに地元の人が乗れない', 'get on A で「Aに乗る」。to go to work は目的「仕事に行くために」。', {
          example: '{in Kyoto,} {some residents} cannot {get on} [crowded buses] {to go to work}',
          instance: '{in Kyoto,} {some residents} cannot {get on} [crowded buses] {to go to work}',
        }, 'dis2', null, 'wg_example'),
        option('[the noise]', '夜遅くの騒音に悩む人がいる', 'suffer from A で「Aに苦しむ」。late at night は「夜遅く」。', {
          example: 'some people suffer from [the noise] of tourists late at night',
          instance: 'some people suffer from [the noise] of tourists late at night',
        }, 'dis2', null, 'wg_example'),
      ]),
      disEx2: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[trash]', '観光地にごみが増える', 'more A than before で「前より多くのA」。trash は数えない名詞。', {
          example: ['popular mountains and beaches have more [trash] than before', 'popular beaches and mountains have more [trash] than before'],
          instance: ['popular mountains and beaches have more [trash] than before', 'popular beaches and mountains have more [trash] than before'],
        }, 'dis2', null, 'wg_comparative_better'),
        option('[planes]', '飛行機が多くの二酸化炭素を出す', 'that bring tourists が planes を説明する。carbon dioxide は「二酸化炭素」。', {
          example: '[planes] that bring tourists produce a lot of carbon dioxide',
          instance: '[planes] that bring tourists produce a lot of carbon dioxide',
        }, 'dis2', null, 'wg_relative_clause'),
      ]),
      dis2: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[the money]', 'もうけの多くは大企業へ行く', 'much of the money は単数扱いなので goes。A, not B で「BではなくA」。', {
          second: '{much of} [the money] {from tourism} goes {to large companies,} not {to local people}',
          addition: '{much of} [the money] {from tourism} goes {to large companies,} not {to local people}',
        }, 'disDetail', null, 'wg_signpost'),
        option('[prices]', '地元の物価や家賃が上がる', 'are rising は現在進行形で「上がりつつある」。rent は「家賃」。', {
          second: '[prices] {and rents} {in popular areas} {are rising,} which hurts {local families}',
          addition: '[prices] {and rents} {in popular areas} {are rising,} which hurts {local families}',
        }, 'disDetail', null, 'wg_signpost'),
      ]),
      disDetail: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [AS_A_RESULT, CONSEQUENTLY], [
        option('[move out]', '住民がその町から出ていかざるをえない', 'have to do で「〜しなければならない」。move out of A で「Aから出ていく」。', {
          result: 'some residents have to [move out] of their own towns',
          consequently: 'some residents have to [move out] of their own towns',
        }, { concede: 'disConcede', story: 'disStory' }),
        option('[benefit]', '住民は暮らしの負担だけを受ける', 'bear the costs で「負担を背負う」。but で反対の向きをつなぐ。', {
          result: 'residents bear the costs but do not [benefit] much',
          consequently: 'residents bear the costs but do not [benefit] much',
        }, { concede: 'disConcede', story: 'disStory' }),
      ]),
      disConcede: node('concede', 'ゆずる点', 'ゆずる点をどう書き出す？', '相手の考えを認めよう', [
        OF_COURSE,
        IT_IS_TRUE,
        ADMITTEDLY,
      ], [
        option('[the economy]', '観光が経済を助けるのは確か', 'help A で「Aを助ける」。the economy は「経済」。', {
          ofCourse: 'tourism helps [the economy]',
          true: 'tourism helps [the economy]',
          admittedly: 'tourism helps [the economy]',
        }, 'disEnd', null, 'wg_concession'),
        option('[some cities]', '観光が必要な町もある', 'to survive は「生き残るために」。need A to do で「〜するためにAが必要だ」。', {
          ofCourse: '[some cities] need tourists to survive',
          true: '[some cities] need tourists to survive',
          admittedly: '[some cities] need tourists to survive',
        }, 'disEnd', null, 'wg_concession'),
      ]),
      disStory: node('story', '体験', '体験をどう書き出す？', '自分の体験を選ぼう', [
        expr('lastYear', 'Last year,', 'Last year, ＋過去の文', '「去年」と、自分の体験を過去形で書く', 'wg_past_time'),
        expr('once', 'Once,', 'Once, ＋過去の文', '「以前に一度」と、自分の体験を書き出す', 'wg_past_time'),
      ], [
        option('[an hour]', '人気の観光地でバスを1時間待った', 'wait for A で「Aを待つ」。waited は過去形。', {
          lastYear: 'I waited [an hour] for a bus at a popular tourist spot',
          once: 'I waited [an hour] for a bus at a popular tourist spot',
        }, 'disEnd', null, 'wg_past_time'),
        option('[my grandmother\'s]', '祖母のアパートの家賃が観光のせいで上がった', 'go up で「上がる」。because of A で「Aのために」。', {
          lastYear: 'the rent for [my grandmother\'s] apartment went up because of tourism',
          once: 'the rent for [my grandmother\'s] apartment went up because of tourism',
        }, 'disEnd', null, 'wg_due_to'),
      ]),
      disEnd: node('close', '提案', '提案をどう書き出す？', '最後の提案を選ぼう', [
        expr('however', 'However,', 'However, ＋文', '認めた点から「しかし」と自分の提案へ戻る', 'wg_contrast', '', ['ofCourse', 'true', 'admittedly']),
        expr('still', 'Still,', 'Still, ＋文', '「それでも」と、認めたうえで自分の提案へ戻る', 'wg_concession', '', ['ofCourse', 'true', 'admittedly']),
        expr('therefore', 'Therefore,', 'Therefore, ＋文', '「したがって」と、前のことから提案を導く', 'wg_reason_result', '', ['result', 'consequently', 'example', 'lastYear', 'once']),
        expr('so', 'So', 'So ＋文', '「だから」と、前のことから提案を言う', 'wg_reason_result', '', ['result', 'consequently', 'example', 'lastYear', 'once']),
      ], [
        option('[the quality]', '数より質を高めるべき', 'A rather than B で「BよりむしろA」。focus on A で「Aに力を入れる」。', {
          however: 'the government should {focus on} [the quality] {of tourism} {rather than} {the number of tourists}',
          still: 'the government should {focus on} [the quality] {of tourism} {rather than} {the number of tourists}',
          therefore: 'the government should {focus on} [the quality] {of tourism} {rather than} {the number of tourists}',
          so: 'the government should {focus on} [the quality] {of tourism} {rather than} {the number of tourists}',
        }, null, null, 'wg_rather_than'),
        option('[residents]', 'まず住民の暮らしを守るべき', 'before -ing で「〜する前に」。protect A で「Aを守る」。', {
          however: 'the government should protect [residents] before inviting {more visitors} {to their towns}',
          still: 'the government should protect [residents] before inviting {more visitors} {to their towns}',
          therefore: 'the government should protect [residents] before inviting {more visitors} {to their towns}',
          so: 'the government should protect [residents] before inviting {more visitors} {to their towns}',
        }, null, null, 'wg_contrast'),
      ]),
    },
  }),

  theme({
    id: 'wt_2_better_world',
    level: '2',
    genre: '提案を論じる',
    title: '世界をよりよい場所にするためにできること',
    emoji: '🌏',
    scene: '世界を住みよい場所にするためにできることを1つ挙げ、主張をまとめた文で始め、裏づけを述べ、最後の一文で締める段落を書きます。',
    question: 'In English, write a paragraph explaining one thing that could be done to make the world a better place to live in.',
    task: '主張をまとめた文で始め、裏づけを述べ、最後の文で締める。80語以上100語以内の英語で書く。',
    wordRange: [80, 100],
    rubric: ['主張をまとめた文で始めた', '裏づけを2つ書いた', '最後の文で締めた'],
    plans: [
      plan('主張→裏づけ1→くわしく→裏づけ2→できること→締め', '裏づけを2つ書き、だれでもできることを示してから締める', ['claim', 'support1', 'detail', 'support2', 'action', 'close'], [
        'One thing that could make the world a better place is reducing food waste. First, a large amount of food is thrown away every day, while many people around the world do not have enough to eat. If rich countries waste less, more food can reach those who need it. Second, wasted food creates greenhouse gases when it rots in landfills, which speeds up climate change. Buying only what we need and using leftovers are simple steps anyone can take. Small changes in each kitchen can make a big difference for the planet.',
        'I believe one thing that could make the world a better place is reducing food waste. Firstly, wasted food means wasted money, water, and energy that were used to produce it. In fact, the hard work of farmers is also wasted when food is thrown away. In addition, if we waste less food, we need less land for farming and can protect forests. Anyone can make a shopping list before going to the store and follow it. In conclusion, by valuing food, we can make the world a better place.',
        'One thing that could make the world a better place is giving every child a chance to go to school. First, children who learn to read and write can find better jobs in the future. This can help their families escape from poverty and live safer lives. Second, school teaches children to understand different cultures, which can reduce conflicts. Supporting groups that build schools is a simple step anyone can take. Education is the key to a brighter future for everyone in the world.',
      ]),
      plan('主張→裏づけ1→くわしく→裏づけ2→身近な取り組み→締め', 'だれでもできることの代わりに、家や学校での取り組みを書いて締める', ['claim', 'support1', 'detail', 'support2', 'mine', 'close'], [
        'One thing that could make the world a better place is reducing food waste. First, a large amount of food is thrown away every day, while many people around the world do not have enough to eat. If rich countries waste less, more food can reach those who need it. Second, wasted food creates greenhouse gases when it rots in landfills, which speeds up climate change. At home, we make new dishes from leftovers instead of throwing them away. Small changes in each kitchen can make a big difference for the planet.',
        'I believe one thing that could make the world a better place is reducing food waste. Firstly, wasted food means wasted money, water, and energy that were used to produce it. In fact, the hard work of farmers is also wasted when food is thrown away. In addition, if we waste less food, we need less land for farming and can protect forests. For example, we write a shopping list so that we do not buy too much food. In conclusion, by valuing food, we can make the world a better place.',
        'One thing that could make the world a better place is giving every child a chance to go to school. First, children who learn to read and write can find better jobs in the future. This can help their families escape from poverty and live safer lives. Second, school teaches children to understand different cultures, which can reduce conflicts. In my town, we collect old textbooks and send them to schools in other countries. Education is the key to a brighter future for everyone in the world.',
      ]),
    ],
    start: 'claim',
    nodes: {
      claim: node('claim', '主張', '主張をどう書き出す？', '何を提案する？', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_gerund_subject'),
        I_BELIEVE,
      ], [
        option('[reducing food waste]', '食品ロスを減らす', 'One thing that ... が主語で is の後ろに動名詞。that could make ... が thing を説明する。', {
          subject: '{One thing} that could make {the world} {a better place} is [reducing food waste]',
          believe: '{one thing} that could make {the world} {a better place} is [reducing food waste]',
        }, 'food1', null, 'wg_gerund_subject'),
        option('[every child]', 'すべての子どもに教育を', 'give 人 物 で「人に物を与える」。a chance to go で「行く機会」。', {
          subject: '{One thing} that could make {the world} {a better place} is giving [every child] {a chance} {to go to school}',
          believe: '{one thing} that could make {the world} {a better place} is giving [every child] {a chance} {to go to school}',
        }, 'edu1', null, 'wg_give_oo'),
      ]),
      food1: node('support1', '裏づけ1', '裏づけ1をどう書き出す？', '1つ目の裏づけを選ぼう', [
        FIRST,
        FIRSTLY,
      ], [
        option('[a large amount of food]', '食べ物が大量に捨てられる一方で飢える人がいる', 'is thrown away は受け身「捨てられる」。while は「〜の一方で」。', {
          first: '[a large amount of food] {is thrown away} {every day,} while {many people} {around the world} do not have {enough to eat}',
          firstly: '[a large amount of food] {is thrown away} {every day,} while {many people} {around the world} do not have {enough to eat}',
        }, 'food1b', null, 'wg_passive'),
        option('[money]', '捨てた食べ物にはお金も水も使われている', 'wasted は「むだにされた」。A, B, and C で3つを並べる。', {
          first: ['{wasted food} means wasted [money], water, and energy that {were used} {to produce it}', '{wasted food} means wasted water, [money], and energy that {were used} {to produce it}'],
          firstly: ['{wasted food} means wasted [money], water, and energy that {were used} {to produce it}', '{wasted food} means wasted water, [money], and energy that {were used} {to produce it}'],
        }, 'food1c', null, 'wg_signpost'),
      ]),
      food1b: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        IF,
        WHEN,
      ], [
        option('[those who need it]', '豊かな国が減らせば必要な人に届く', 'those who ... で「〜する人々」。If の中は現在形。', {
          if: 'rich countries waste less, more food can reach [those who need it]',
          when: 'rich countries waste less, more food can reach [those who need it]',
        }, 'food2', null, 'wg_condition'),
        option('[share]', '余った食べ物を分け合える', 'food bank は「余った食べ物を集めて配る団体」。go hungry で「飢える」。', {
          if: 'we [share] {extra food} {through food banks,} {fewer people} will {go hungry}',
          when: 'we [share] {extra food} {through food banks,} {fewer people} will {go hungry}',
        }, 'food2', null, 'wg_condition'),
      ]),
      food1c: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、もう1つの面を言う', 'wg_passive'),
        IN_FACT,
      ], [
        option('[farmers]', '農家の努力もむだになる', 'is wasted / is thrown away と受け身を2つ使う。', {
          subject: '{The hard work} of [farmers] is also wasted when food {is thrown away}',
          inFact: '{the hard work} of [farmers] is also wasted when food {is thrown away}',
        }, 'food2', null, 'wg_passive'),
        option('[prices]', '減らせば食べ物の値段も下がりうる', 'go down は「下がる」。may は「〜かもしれない」。if の中は現在形。', {
          subject: 'Food [prices] may also {go down} {for poor families} if we {waste less}',
          inFact: 'food [prices] may also {go down} {for poor families} if we {waste less}',
        }, 'food2', null, 'wg_condition'),
      ]),
      food2: node('support2', '裏づけ2', '裏づけ2をどう書き出す？', '2つ目の裏づけを選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[greenhouse gases]', '捨てた食べ物は腐るとき温室効果ガスを出す', 'rot は「腐る」。landfill は「ごみの埋め立て地」。', {
          second: '{wasted food} creates [greenhouse gases] when it rots {in landfills,} which {speeds up} {climate change}',
          addition: '{wasted food} creates [greenhouse gases] when it rots {in landfills,} which {speeds up} {climate change}',
        }, { action: 'foodHow', mine: 'foodMine' }, null, 'wg_when_clause'),
        option('[land]', '食べ物を育てる土地も守れる', 'less land で「より少ない土地」。can protect の can は need と並ぶ。', {
          second: 'if we {waste less food,} we {need less} [land] {for farming} and {can protect forests}',
          addition: 'if we {waste less food,} we {need less} [land] {for farming} and {can protect forests}',
        }, { action: 'foodHow', mine: 'foodMine' }, null, 'wg_condition'),
      ]),
      foodHow: node('action', 'できること', 'できることをどう書き出す？', 'だれでもできることを書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_gerund_subject'),
        expr('anyone', 'Anyone can', 'Anyone can ＋動詞', '「だれでも〜できる」と、できることを動詞で言う', 'wg_can'),
      ], [
        option('[using leftovers]', '必要な分だけ買い、残り物を使う', '動名詞2つが and で主語になるので are。anyone can take が steps を説明する。', {
          subject: 'Buying {only what we need} and [using leftovers] are {simple steps} {anyone can take}',
          anyone: 'buy {only what they need} and [use leftovers] {for other meals}',
        }, 'foodEnd', null, 'wg_gerund_subject'),
        option('[a shopping list]', '買い物リストを作る', 'Making ... が主語なので is。before going で「行く前に」。', {
          subject: 'Making [a shopping list] {before going} {to the store} is {a simple step} {anyone can take}',
          anyone: 'make [a shopping list] {before going} {to the store} {and follow it}',
        }, 'foodEnd', null, 'wg_gerund_subject'),
      ]),
      foodMine: node('mine', '身近な取り組み', '身近な取り組みをどう書き出す？', '家での取り組みを選ぼう', [
        expr('home', 'At home,', 'At home, ＋文', '「家では」と、身近な取り組みを書き出す', 'wg_simple_present'),
        FOR_EXAMPLE,
      ], [
        option('[leftovers]', '残り物で新しい料理を作る', 'instead of -ing で「〜する代わりに」。them は leftovers を指す。', {
          home: 'we make new dishes from [leftovers] instead of throwing them away',
          example: 'we make new dishes from [leftovers] instead of throwing them away',
        }, 'foodEnd'),
        option('[too much food]', '買い物リストを作って買いすぎない', 'so that S V で「SがVするように」。too much は「多すぎる」。', {
          home: 'we write {a shopping list} {so that} we do not buy [too much food]',
          example: 'we write {a shopping list} {so that} we do not buy [too much food]',
        }, 'foodEnd', null, 'wg_so_that'),
      ]),
      foodEnd: node('close', '締め', '締めをどう書き出す？', '最後の文を選ぼう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_conclusion'),
        IN_CONCLUSION,
      ], [
        option('[a big difference]', '台所ごとの小さな変化が大きな違いを生む', 'make a difference で「違いを生む・効果がある」。', {
          subject: 'Small changes in each kitchen can make [a big difference] for the planet',
          conclusion: 'small changes in each kitchen can make [a big difference] for the planet',
        }, null, null, 'wg_conclusion'),
        option('[a better place]', '食べ物を大切にすれば世界はよくなる', 'By -ing で「〜することによって」。make A B で「AをBにする」。', {
          subject: 'By valuing food, we can make the world [a better place]',
          conclusion: 'by valuing food, we can make the world [a better place]',
        }, null, null, 'wg_by_ing'),
      ]),
      edu1: node('support1', '裏づけ1', '裏づけ1をどう書き出す？', '1つ目の裏づけを選ぼう', [
        FIRST,
        FIRSTLY,
      ], [
        option('[read and write]', '読み書きができると仕事を得られる', 'who learn ... が children を説明する。learn to do で「〜できるようになる」。', {
          first: 'children who {learn to} [read and write] can find {better jobs} {in the future}',
          firstly: 'children who {learn to} [read and write] can find {better jobs} {in the future}',
        }, 'edu1b', null, 'wg_relative_clause'),
        option('[health]', '教育を受けた人は健康について知っている', 'protect A from B で「AをBから守る」。so の後ろが結果。', {
          first: '{educated people} know more about [health], so they can protect {their families} {from disease}',
          firstly: '{educated people} know more about [health], so they can protect {their families} {from disease}',
        }, 'edu1c', null, 'wg_reason_result'),
      ]),
      edu1b: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_help_do'),
        IN_FACT,
      ], [
        option('[poverty]', '家族が貧困から抜け出せる', 'help 人 動詞の原形。escape from A で「Aから抜け出す」。', {
          subject: 'This can help {their families} {escape from} [poverty] and live {safer lives}',
          inFact: 'this can help {their families} {escape from} [poverty] and live {safer lives}',
        }, 'edu2', null, 'wg_help_do'),
        option('[their own businesses]', '自分で商売を始められる', 'even は「〜さえ」。create jobs で「仕事を生み出す」。', {
          subject: 'Some of them may even start [their own businesses] and {create jobs} {for others}',
          inFact: 'some of them may even start [their own businesses] and {create jobs} {for others}',
        }, 'edu2', null, 'wg_may'),
      ]),
      edu1c: node('detail', 'くわしく', 'くわしくをどう書き出す？', 'くわしく書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[clean water]', 'きれいな水の大切さを知る', 'why ... are important は understand の目的語。疑問文の語順にしない。', {
          example: ['they understand why [clean water] and hand washing are important', 'they understand why hand washing and [clean water] are important'],
          instance: ['they understand why [clean water] and hand washing are important', 'they understand why hand washing and [clean water] are important'],
        }, 'edu2', null, 'wg_indirect_question'),
        option('[doctors]', '早く医者に行くべきときが分かる', 'when they should see ... は know の目的語。', {
          example: 'they know when they should see [doctors] and {how to prevent} disease',
          instance: 'they know when they should see [doctors] and {how to prevent} disease',
        }, 'edu2', null, 'wg_indirect_question'),
      ]),
      edu2: node('support2', '裏づけ2', '裏づけ2をどう書き出す？', '2つ目の裏づけを選ぼう', [
        SECOND,
        IN_ADDITION,
      ], [
        option('[different cultures]', '学校で違う文化を理解し争いが減る', 'teach 人 to do で「人に〜することを教える」。, which が前の内容を受ける。', {
          second: 'school teaches children to understand [different cultures], which can reduce conflicts',
          addition: 'school teaches children to understand [different cultures], which can reduce conflicts',
        }, { action: 'eduHow', mine: 'eduMine' }, null, 'wg_relative_clause'),
        option('[solve problems]', '教育を受けた人が問題を解決する', 'to solve は目的「解決するために」。such as A で「Aのような」。', {
          second: 'educated people can work together to [solve problems] such as climate change',
          addition: 'educated people can work together to [solve problems] such as climate change',
        }, { action: 'eduHow', mine: 'eduMine' }, null, 'wg_infinitive_purpose'),
      ]),
      eduHow: node('action', 'できること', 'できることをどう書き出す？', '私たちにできることを書こう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、そのまま言う', 'wg_gerund_subject'),
        expr('anyone', 'Anyone can', 'Anyone can ＋動詞', '「だれでも〜できる」と、できることを動詞で言う', 'wg_can'),
      ], [
        option('[Supporting]', '学校を建てる団体を支えるのは簡単な一歩', 'Supporting groups ... が主語の動名詞なので is。that build schools が groups を説明する。', {
          subject: '[Supporting] groups that build schools is a simple step anyone can take',
          anyone: '[support] groups that build schools {in poor areas}',
        }, 'eduEnd', null, 'wg_gerund_subject'),
        option('[donate]', '使わなくなった本を寄付できる', 'books we no longer use で「もう使わない本」。no longer は「もはや〜ない」。', {
          subject: 'Even students like us can [donate] books we no longer use',
          anyone: '[donate] books they no longer use {to libraries abroad}',
        }, 'eduEnd', null, 'wg_contact_clause'),
      ]),
      eduMine: node('mine', '身近な取り組み', '身近な取り組みをどう書き出す？', '学校や町での取り組みを選ぼう', [
        expr('school', 'At my school,', 'At my school, ＋文', '「私の学校では」と、身近な取り組みを書き出す', 'wg_simple_present'),
        expr('town', 'In my town,', 'In my town, ＋文', '「私の町では」と、身近な取り組みを書き出す', 'wg_simple_present'),
        FOR_EXAMPLE,
      ], [
        option('[old textbooks]', '古い教科書を集めて外国の学校へ送る', 'collect A and send them で「Aを集めて送る」。them は textbooks を指す。', {
          school: 'we collect [old textbooks] and send them to schools in other countries',
          town: 'we collect [old textbooks] and send them to schools in other countries',
          example: 'we collect [old textbooks] and send them to schools in other countries',
        }, 'eduEnd'),
        option('[volunteers]', 'ボランティアが放課後に無料で勉強を教える', 'teach 人 で「人に教える」。for free は「無料で」。', {
          school: '[volunteers] teach children from poor families after school for free',
          town: '[volunteers] teach children from poor families after school for free',
          example: '[volunteers] teach children from poor families after school for free',
        }, 'eduEnd'),
      ]),
      eduEnd: node('close', '締め', '締めをどう書き出す？', '最後の文を選ぼう', [
        SUBJECT('〈主語〉 ...（主語から書き出す）', '主語から書き出して、最後の一文で締める', 'wg_conclusion'),
        IN_CONCLUSION,
      ], [
        option('[a brighter future]', '教育はみんなの明るい未来への鍵', 'the key to A で「Aへの鍵」。to は前置詞なので後ろは名詞。', {
          subject: 'Education is the key to [a brighter future] for everyone in the world',
          conclusion: 'education is the key to [a brighter future] for everyone in the world',
        }),
        option('[a better place]', 'すべての子が学べば世界はよくなる', 'if の中は現在形の can learn。will become で未来の結果。', {
          subject: 'The world will become [a better place] if every child can learn',
          conclusion: 'the world will become [a better place] if every child can learn',
        }, null, null, 'wg_condition'),
      ]),
    },
  }),

  // ───────────────── 準1級 ─────────────────
  theme({
    id: 'wt_pre1_ai_imagination',
    level: 'pre1',
    genre: '主張を選んで論証する',
    title: 'AIの普及で人間の想像力は豊かになる？乏しくなる？',
    emoji: '💡',
    scene: '「人間の想像力は人工知能の普及によって豊かになる」と「人間の想像力は人工知能の普及によって乏しくなる」のどちらかの主張を選んで論証します。',
    question: 'Choose one of the two claims and write an English paragraph supporting it.',
    task: '選んだ主張を示す文、理由や例で主張が妥当だと論証する文、それまでの主張と論証をまとめる文を必ず含め、80語以上100語以内の英語で書く。',
    wordRange: [80, 100],
    rubric: ['選んだ主張を示した', '理由と例で論証した', '主張と論証をまとめた'],
    plans: [
      plan('主張→理由1→例→理由2→まとめ', '理由を2つ挙げ、1つ目に例をそえて立場をまとめる', ['claim', 'reason1', 'example', 'reason2', 'close'], [
        'I believe that the spread of artificial intelligence will make human imagination richer. First, AI can quickly turn rough ideas into pictures or music, so people without special skills can explore what they imagine. For example, a student who cannot draw well can describe a scene and see many versions of it in seconds. Second, AI takes over routine tasks, which gives us more time and energy for creative thinking. In conclusion, if we use AI as a partner rather than a replacement, it can expand our imagination.',
        'In my opinion, the spread of artificial intelligence will make human imagination richer. To begin with, AI suggests new combinations of ideas that we might never think of by ourselves, which can inspire us. For instance, a writer can ask AI for ten different endings to a story and then develop the most surprising one. Moreover, because trying ideas with AI costs little, we can experiment without fear of failure. For these reasons, AI is a tool that helps us give shape to our ideas, so it will enrich our imagination.',
        'I think that the spread of artificial intelligence will make human imagination poorer. First, AI gives us ready-made answers so quickly that many of us may stop thinking for ourselves. For example, a child making a picture book might use AI images instead of imagining the characters. In addition, imagination grows when we struggle with a blank page for a while, but AI removes that experience. In short, unless we think first and use AI later, our imagination will become weaker over time.',
      ]),
      plan('主張→反対の考え→理由→例→まとめ', '反対の考えを先に認めてから、理由と例で自分の立場を示す', ['claim', 'concede', 'reason1', 'example', 'close'], [
        'I believe that the spread of artificial intelligence will make human imagination richer. Some people worry that AI will make us lazy because it does so much work for us. However, AI can quickly turn rough ideas into pictures or music, so people without special skills can explore what they imagine. For example, a student who cannot draw well can describe a scene and see many versions of it in seconds. In conclusion, if we use AI as a partner rather than a replacement, it can expand our imagination.',
        'In my opinion, the spread of artificial intelligence will make human imagination richer. It is true that AI may replace some human artists in many fields in the future. Even so, AI suggests new combinations of ideas that we might never think of by ourselves, which can inspire us. For instance, a writer can ask AI for ten different endings to a story and then develop the most surprising one. For these reasons, AI is a tool that helps us give shape to our ideas, so it will enrich our imagination.',
        'I think that the spread of artificial intelligence will make human imagination poorer. Some people say that AI is convenient because it gives quick answers to almost any question in seconds. However, AI gives us ready-made answers so quickly that many of us may stop thinking for ourselves. For example, a child making a picture book might use AI images instead of imagining the characters. In short, unless we think first and use AI later, our imagination will become weaker over time.',
      ]),
    ],
    start: 'claim',
    nodes: {
      claim: node('claim', '主張', '主張をどう書き出す？', 'どちらの主張を選ぶ？', [
        I_BELIEVE,
        I_THINK,
        IN_MY_OPINION,
      ], [
        option('[richer]', '想像力は豊かになる', 'make A B で「AをBにする」。the spread of A で「Aの普及」。', {
          believe: 'that {the spread of} {artificial intelligence} will make {human imagination} [richer]',
          think: 'that {the spread of} {artificial intelligence} will make {human imagination} [richer]',
          opinion: '{the spread of} {artificial intelligence} will make {human imagination} [richer]',
        }, { reason1: 'rich1', concede: 'richConcede' }, null, 'wg_make_oc'),
        option('[poorer]', '想像力は乏しくなる', 'poorer は poor の比較級で「より乏しい」。', {
          believe: 'that {the spread of} {artificial intelligence} will make {human imagination} [poorer]',
          think: 'that {the spread of} {artificial intelligence} will make {human imagination} [poorer]',
          opinion: '{the spread of} {artificial intelligence} will make {human imagination} [poorer]',
        }, { reason1: 'poor1', concede: 'poorConcede' }, null, 'wg_make_oc'),
      ]),
      richConcede: node('concede', '反対の考え', '反対の考えをどう書き出す？', '先に認める反対の考えを選ぼう', [
        expr('some', 'Some people', 'Some people ＋動詞', '「〜と言う人もいる」と、反対の考えを先に示す', 'wg_concession'),
        IT_IS_TRUE,
      ], [
        option('[lazy]', 'AIで人がなまけると心配する人もいる', 'make A B で「AをBにする」。because の後ろに主語と動詞。', {
          some: '{worry that} {AI will make us} [lazy] {because it does} {so much work} {for us}',
          true: '{AI could make} {some of us} [lazy] {because it does} {so much work} {for us}',
        }, 'rich1', null, 'wg_concession'),
        option('[replace]', 'AIが芸術家に取って代わると言う人もいる', 'replace は「取って代わる」。in many fields は「多くの分野で」。', {
          some: '{say that} {AI will} [replace] {human artists} {in many fields} {in the future}',
          true: '{AI may} [replace] {some human artists} {in many fields} {in the future}',
        }, 'rich1', null, 'wg_concession'),
      ]),
      poorConcede: node('concede', '反対の考え', '反対の考えをどう書き出す？', '先に認める反対の考えを選ぼう', [
        expr('some', 'Some people', 'Some people ＋動詞', '「〜と言う人もいる」と、反対の考えを先に示す', 'wg_concession'),
        IT_IS_TRUE,
      ], [
        option('[convenient]', 'AIは便利だと言う人もいる', 'because の後ろに主語と動詞。quick answers は「すばやい答え」。', {
          some: '{say that} {AI is} [convenient] {because it} {gives quick answers} {to almost any question} {in seconds}',
          true: '{AI is} [convenient] {because it} {gives quick answers} {to almost any question} {in seconds}',
        }, 'poor1', null, 'wg_concession'),
        option('[new ideas]', 'AIが新しい考えをくれると信じる人もいる', 'that we could not find alone が ideas を後ろから説明する。', {
          some: '{believe that} {AI gives us} [new ideas] {that we could never} {find on our own}',
          true: '{AI can give us} [new ideas] {that we could never} {find on our own}',
        }, 'poor1', null, 'wg_concession'),
      ]),
      rich1: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        expr('first', 'First,', 'First, ＋文', '「まず」と、1つ目の理由を示す', 'wg_signpost', '', ['believe', 'think', 'opinion']),
        expr('begin', 'To begin with,', 'To begin with, ＋文', '「はじめに」と、1つ目の理由を示す', 'wg_signpost', '', ['believe', 'think', 'opinion']),
        expr('however', 'However,', 'However, ＋文', '認めた考えから「しかし」と自分の理由へ戻る', 'wg_contrast', '', ['some', 'true']),
        expr('evenSo', 'Even so,', 'Even so, ＋文', '「それでも」と、認めた考えから自分の理由へ戻る', 'wg_concession', '', ['some', 'true']),
      ], [
        option('[rough ideas]', 'AIがおおまかな考えをすぐに絵や音楽にする', 'so で「だから」と結果をつなぐ。people without special skills は「特別な技能のない人」。', {
          first: 'AI can quickly turn [rough ideas] {into pictures or music,} so {people without special skills} can explore {what they imagine}',
          begin: 'AI can quickly turn [rough ideas] {into pictures or music,} so {people without special skills} can explore {what they imagine}',
          however: 'AI can quickly turn [rough ideas] {into pictures or music,} so {people without special skills} can explore {what they imagine}',
          evenSo: 'AI can quickly turn [rough ideas] {into pictures or music,} so {people without special skills} can explore {what they imagine}',
        }, 'richEx', null, 'wg_reason_result'),
        option('[new combinations]', 'AIが思いもしない組み合わせを示す', ', which が前の内容全体を受けて説明を足す。by ourselves は「自分たちだけで」。', {
          first: 'AI suggests [new combinations] {of ideas} that we {might never} {think of} {by ourselves,} which {can inspire us}',
          begin: 'AI suggests [new combinations] {of ideas} that we {might never} {think of} {by ourselves,} which {can inspire us}',
          however: 'AI suggests [new combinations] {of ideas} that we {might never} {think of} {by ourselves,} which {can inspire us}',
          evenSo: 'AI suggests [new combinations] {of ideas} that we {might never} {think of} {by ourselves,} which {can inspire us}',
        }, 'richEx2', null, 'wg_relative_clause'),
      ]),
      richEx: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[cannot draw well]', '絵が苦手な生徒も場面を言葉で伝えて見られる', 'who cannot draw well が student を説明する。in seconds は「数秒で」。', {
          example: '{a student} who [cannot draw well] can describe {a scene} and see {many versions of it} {in seconds}',
          instance: '{a student} who [cannot draw well] can describe {a scene} and see {many versions of it} {in seconds}',
        }, { reason2: 'rich2', close: 'richEnd' }, null, 'wg_example'),
        option('[melody]', '楽器が弾けない人もメロディーを試せる', 'try out A で「Aを試す」。they have in their head は melody を説明する。', {
          example: '{a person} who {cannot play} {an instrument} can {try out} a [melody] {they have} {in their head}',
          instance: '{a person} who {cannot play} {an instrument} can {try out} a [melody] {they have} {in their head}',
        }, { reason2: 'rich2', close: 'richEnd' }, null, 'wg_example'),
      ]),
      richEx2: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[a story]', '物語の展開を何通りも見られる', 'ask A for B で「AにBを求める」。the most surprising one は最上級。', {
          example: '{a writer} {can ask} AI {for ten different endings} {to} [a story] and then {develop the most surprising one}',
          instance: '{a writer} {can ask} AI {for ten different endings} {to} [a story] and then {develop the most surprising one}',
        }, { reason2: 'rich2', close: 'richEnd' }, null, 'wg_example'),
        option('[designers]', 'デザイナーが新しい形のヒントを得る', 'to find は目的。in their own way で「自分のやり方で」。', {
          example: '[designers] use AI {to find} {unusual shapes} and then improve them {in their own way}',
          instance: '[designers] use AI {to find} {unusual shapes} and then improve them {in their own way}',
        }, { reason2: 'rich2', close: 'richEnd' }, null, 'wg_infinitive_purpose'),
      ]),
      rich2: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
        MOREOVER,
      ], [
        option('[routine tasks]', 'AIが決まった作業を引き受け、考える時間が増える', ', which が前の内容全体を受ける。routine tasks は「決まりきった作業」。', {
          second: 'AI {takes over} [routine tasks], which gives us {more time and energy} {for creative thinking}',
          addition: 'AI {takes over} [routine tasks], which gives us {more time and energy} {for creative thinking}',
          moreover: 'AI {takes over} [routine tasks], which gives us {more time and energy} {for creative thinking}',
        }, 'richEnd', null, 'wg_relative_clause'),
        option('[fear of failure]', '失敗をおそれずに何度も試せる', 'without fear of A で「Aをおそれずに」。costs little は「お金がほとんどかからない」。', {
          second: 'because {trying ideas} {with AI} costs little, we can experiment {without} [fear of failure]',
          addition: 'because {trying ideas} {with AI} costs little, we can experiment {without} [fear of failure]',
          moreover: 'because {trying ideas} {with AI} costs little, we can experiment {without} [fear of failure]',
        }, 'richEnd', null, 'wg_because'),
      ]),
      richEnd: node('close', 'まとめ', 'まとめをどう書き出す？', '主張と論証をまとめよう', [
        IN_CONCLUSION,
        IN_SHORT,
        FOR_THESE,
      ], [
        option('[a partner]', 'AIを代わりではなく相棒として使えば想像力は広がる', 'A rather than B で「BではなくA」。expand は「広げる」。', {
          conclusion: 'if we {use AI} {as} [a partner] {rather than} {a replacement,} it {can expand} {our imagination}',
          short: 'if we {use AI} {as} [a partner] {rather than} {a replacement,} it {can expand} {our imagination}',
          these: 'if we {use AI} {as} [a partner] {rather than} {a replacement,} it {can expand} {our imagination}',
        }, null, null, 'wg_rather_than'),
        option('[a tool]', 'AIは想像を形にする道具なので想像力を豊かにする', 'give shape to A で「Aに形を与える」。enrich は「豊かにする」。', {
          conclusion: '{AI is} [a tool] that {helps us} {give shape} {to our ideas,} so it {will enrich} {our imagination}',
          short: '{AI is} [a tool] that {helps us} {give shape} {to our ideas,} so it {will enrich} {our imagination}',
          these: '{AI is} [a tool] that {helps us} {give shape} {to our ideas,} so it {will enrich} {our imagination}',
        }, null, null, 'wg_conclusion'),
      ]),
      poor1: node('reason1', '理由1', '理由1をどう書き出す？', '1つ目の理由を選ぼう', [
        expr('first', 'First,', 'First, ＋文', '「まず」と、1つ目の理由を示す', 'wg_signpost', '', ['believe', 'think', 'opinion']),
        expr('begin', 'To begin with,', 'To begin with, ＋文', '「はじめに」と、1つ目の理由を示す', 'wg_signpost', '', ['believe', 'think', 'opinion']),
        expr('however', 'However,', 'However, ＋文', '認めた考えから「しかし」と自分の理由へ戻る', 'wg_contrast', '', ['some', 'true']),
        expr('evenSo', 'Even so,', 'Even so, ＋文', '「それでも」と、認めた考えから自分の理由へ戻る', 'wg_concession', '', ['some', 'true']),
      ], [
        option('[ready-made answers]', 'すぐ答えが出るので自分で考えなくなる', 'so ... that ~ で「とても…なので~」。for ourselves は「自分で」。', {
          first: 'AI gives us [ready-made answers] {so quickly} that {many of us} may stop thinking {for ourselves}',
          begin: 'AI gives us [ready-made answers] {so quickly} that {many of us} may stop thinking {for ourselves}',
          however: 'AI gives us [ready-made answers] {so quickly} that {many of us} may stop thinking {for ourselves}',
          evenSo: 'AI gives us [ready-made answers] {so quickly} that {many of us} may stop thinking {for ourselves}',
        }, 'poorEx', null, 'wg_so_that'),
        option('[similar works]', 'AIの作品は似たものばかりになる', 'because の後ろに主語と動詞。patterns は「型・パターン」。', {
          first: 'AI creates [similar works] because it learns {from patterns} {in huge amounts of data} {that already exist}',
          begin: 'AI creates [similar works] because it learns {from patterns} {in huge amounts of data} {that already exist}',
          however: 'AI creates [similar works] because it learns {from patterns} {in huge amounts of data} {that already exist}',
          evenSo: 'AI creates [similar works] because it learns {from patterns} {in huge amounts of data} {that already exist}',
        }, 'poorEx2', null, 'wg_because'),
      ]),
      poorEx: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[a picture book]', '子どもが自分で絵を考えずにAIの絵を使う', 'a child making ... の making は child を説明する。instead of -ing で「〜する代わりに」。', {
          example: '{a child} making [a picture book] might use {AI images} {instead of} imagining {the characters}',
          instance: '{a child} making [a picture book] might use {AI images} {instead of} imagining {the characters}',
        }, { reason2: 'poor2', close: 'poorEnd' }, null, 'wg_example'),
        option('[a summer essay]', '作文の題材もAIに決めてもらう', 'ask 人 to do で「人に〜するよう頼む」。', {
          example: '{some students} ask AI {to choose} {the topic of} [a summer essay] {instead of} finding one themselves',
          instance: '{some students} ask AI {to choose} {the topic of} [a summer essay] {instead of} finding one themselves',
        }, { reason2: 'poor2', close: 'poorEnd' }, null, 'wg_example'),
      ]),
      poorEx2: node('example', '例', '例をどう書き出す？', '例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[the same style]', 'ネットの絵が同じ画風ばかりになる', 'look like 文 で「〜のように見える」。were drawn は受け身。', {
          example: '{many pictures} {on the internet} now {look like} they {were drawn} {in} [the same style]',
          instance: '{many pictures} {on the internet} now {look like} they {were drawn} {in} [the same style]',
        }, { reason2: 'poor2', close: 'poorEnd' }, null, 'wg_look_adj'),
        option('[popular songs]', 'AIの曲は流行の曲に似る', 'sound like A で「Aのように聞こえる」。made by AI が songs を説明する。', {
          example: '{songs made by AI} often {sound like} [popular songs] {from the past} {rather than} {something truly new}',
          instance: '{songs made by AI} often {sound like} [popular songs] {from the past} {rather than} {something truly new}',
        }, { reason2: 'poor2', close: 'poorEnd' }, null, 'wg_look_adj'),
      ]),
      poor2: node('reason2', '理由2', '理由2をどう書き出す？', '2つ目の理由を選ぼう', [
        SECOND,
        IN_ADDITION,
        MOREOVER,
      ], [
        option('[struggle]', '苦労して考える時間がなくなる', 'struggle with A で「Aと格闘する」。but で反対の向きをつなぐ。', {
          second: 'imagination grows when we [struggle] {with a blank page} {for a while,} but AI removes {that experience}',
          addition: 'imagination grows when we [struggle] {with a blank page} {for a while,} but AI removes {that experience}',
          moreover: 'imagination grows when we [struggle] {with a blank page} {for a while,} but AI removes {that experience}',
        }, 'poorEnd', null, 'wg_when_clause'),
        option('[confidence]', '自分の考えに自信を持てなくなる', 'compare A with B で「AをBと比べる」。polished は「よく仕上がった」。', {
          second: 'people may lose [confidence] {in their own ideas} when they compare them {with polished AI works}',
          addition: 'people may lose [confidence] {in their own ideas} when they compare them {with polished AI works}',
          moreover: 'people may lose [confidence] {in their own ideas} when they compare them {with polished AI works}',
        }, 'poorEnd', null, 'wg_when_clause'),
      ]),
      poorEnd: node('close', 'まとめ', 'まとめをどう書き出す？', '主張と論証をまとめよう', [
        IN_CONCLUSION,
        IN_SHORT,
        FOR_THESE,
      ], [
        option('[think first]', '自分で先に考えないと想像力は衰える', 'unless は「〜しない限り」。if ... not と同じ意味。', {
          conclusion: 'unless we [think first] and use AI later, {our imagination} {will become} weaker {over time}',
          short: 'unless we [think first] and use AI later, {our imagination} {will become} weaker {over time}',
          these: 'unless we [think first] and use AI later, {our imagination} {will become} weaker {over time}',
        }, null, null, 'wg_unless'),
        option('[depend on]', 'AIに頼るほど想像力は乏しくなる', 'the 比較級 ..., the 比較級 ... で「〜すればするほど…」。', {
          conclusion: '{the more} we [depend on] AI, {the less} we will use {our own imagination}',
          short: '{the more} we [depend on] AI, {the less} we will use {our own imagination}',
          these: '{the more} we [depend on] AI, {the less} we will use {our own imagination}',
        }, null, null, 'wg_the_more'),
      ]),
    },
  }),

  theme({
    id: 'wt_pre1_politeness_rule',
    level: 'pre1',
    genre: '提案を説明する',
    title: '学校や部活の雰囲気をよくする礼儀のルール',
    emoji: '🤝',
    scene: 'アメリカの病院で「3メートル手前で目を合わせて笑顔」「1.5メートル手前であいさつ」という2つの簡単なルールを始めたら、患者の満足度が上がりました。礼儀と敬意が組織をよくするという研究とも合います。',
    question: 'Explain in detail what rule or rules connected to politeness and respect you would like to introduce in your school or club in order to improve its atmosphere.',
    task: '学校か部活に取り入れたい礼儀・敬意のルールを、120〜150語の英語でくわしく説明する。',
    wordRange: [120, 150],
    rubric: ['取り入れたいルールを示した', 'なぜ必要かを書いた', '具体的なやり方と効果を書いた', 'まとめた'],
    plans: [
      plan('ルール→今の問題→問題の結果→やり方→手軽さ→裏づけ→効果→まとめ', '今の問題から書き始め、ルールが必要なわけを示してからやり方を書く', ['rule', 'problem', 'result', 'how', 'cost', 'research', 'effect', 'close'], [
        'I would like to introduce a rule in my club: we thank someone by name at the end of every practice. In our soccer club, older members often give orders, and younger members rarely receive any positive words. As a result, some of them lose their motivation and quit. Under the new rule, each member would say one sentence such as “Thank you, Ken, for carrying the balls today.” The rule takes less than five minutes, but it shows that small efforts are noticed. Research shows that respect improves how people perform, and I believe it would work for students, too. Then everyone would feel valued and would be more willing to help each other. In short, a small habit of politeness could make our group a warmer and stronger team.',
        'I would suggest a new rule for my club: we thank someone by name at the end of every practice. At the moment, members usually point out each other\'s mistakes, but nobody mentions good plays. Because of this, many members are afraid of failing and stop trying new skills. For example, each member would write a thank-you message on a small card and give it to a teammate. Best of all, the rule needs no money or equipment, so any club can start it tomorrow. In fact, if simple rules worked in the hospital, they should work in a group of students as well. Over time, people would find it easier to talk to each other and share their worries. After all, the atmosphere of a group depends on small actions by each member.',
        'I would like to introduce a rule in my school: we greet everyone we pass in the hallway. In my school, many students walk through the hallways looking at their phones without speaking to anyone. As a result, the atmosphere of the school feels cold, especially to new students. Under the new rule, when our eyes meet, we would say “Good morning” with a smile. A greeting takes only one second, but it can change how someone feels for the whole day. If simple rules worked in the hospital, they should work in a group of students as well. Then people would find it easier to talk to each other and share their worries. In conclusion, a small habit of politeness could make our group a warmer and stronger team.',
      ]),
      plan('ルール→やり方→今の問題→問題の結果→手軽さ→裏づけ→効果→まとめ', 'ルールのやり方を先に具体的に示し、そのあとで今の問題とルールのよさを書く', ['rule', 'how', 'problem', 'result', 'cost', 'research', 'effect', 'close'], [
        'I would like to introduce a rule in my club: we thank someone by name at the end of every practice. Under the new rule, each member would say one sentence such as “Thank you, Ken, for carrying the balls today.” In our soccer club, older members often give orders, and younger members rarely receive any positive words. As a result, some of them lose their motivation and quit. The rule takes less than five minutes, but it shows that small efforts are noticed. Research shows that respect improves how people perform, and I believe it would work for students, too. Then everyone would feel valued and would be more willing to help each other. In short, a small habit of politeness could make our group a warmer and stronger team.',
        'I would suggest a new rule for my club: we thank someone by name at the end of every practice. For example, each member would write a thank-you message on a small card and give it to a teammate. At the moment, members usually point out each other\'s mistakes, but nobody mentions good plays. Because of this, many members are afraid of failing and stop trying new skills. Best of all, the rule needs no money or equipment, so any club can start it tomorrow. In fact, if simple rules worked in the hospital, they should work in a group of students as well. Over time, people would find it easier to talk to each other and share their worries. After all, the atmosphere of a group depends on small actions by each member.',
        'I would like to introduce a rule in my school: we greet everyone we pass in the hallway. Under the new rule, when our eyes meet, we would say “Good morning” with a smile. In my school, many students walk through the hallways looking at their phones without speaking to anyone. As a result, the atmosphere of the school feels cold, especially to new students. A greeting takes only one second, but it can change how someone feels for the whole day. If simple rules worked in the hospital, they should work in a group of students as well. Then people would find it easier to talk to each other and share their worries. In conclusion, a small habit of politeness could make our group a warmer and stronger team.',
      ]),
    ],
    start: 'rule',
    nodes: {
      rule: node('rule', 'ルール', 'ルールをどう書き出す？', 'どんなルールを取り入れる？', [
        expr('like', 'I would like', 'I would like to ＋動詞', '「〜したい」と、ていねいに提案を書き出す', 'wg_would_like'),
        expr('suggest', 'I would suggest', 'I would suggest ＋名詞', '「〜を提案する」と、提案をそのまま示す', 'wg_propose_that'),
      ], [
        option('[by name]', '部活の終わりにだれかに名前を呼んでお礼を言う', 'would like to do で「〜したい」（ていねい）。コロンの後ろでルールの中身を言う。', {
          like: '{to introduce} {a rule} {in my club:} we thank someone [by name] {at the end} {of every practice}',
          suggest: '{a new rule} {for my club:} we thank someone [by name] {at the end} {of every practice}',
        }, { problem: 'clubProblem', how: 'clubHow' }, null, 'wg_would_like'),
        option('[greet]', '学校で目が合った人にはだれにでもあいさつする', 'everyone we pass で「すれ違う人みんな」。we pass が everyone を説明する。', {
          like: '{to introduce} {a rule} {in my school:} we [greet] everyone we pass {in the hallway}',
          suggest: '{a new rule} {for my school:} we [greet] everyone we pass {in the hallway}',
        }, { problem: 'schoolProblem', how: 'schoolHow' }, null, 'wg_would_like'),
      ]),
      clubProblem: node('problem', '今の問題', '今の問題をどう書き出す？', '部活の今の問題を書こう', [
        expr('club', 'In our soccer club,', 'In our soccer club, ＋文', '「私たちのサッカー部では」と、場面を先に示す', 'wg_simple_present'),
        expr('now', 'At the moment,', 'At the moment, ＋文', '「今のところ」と、今の問題を示す', 'wg_simple_present'),
      ], [
        option('[positive words]', '先輩が命令ばかりで後輩はほめられない', 'rarely は「めったに〜ない」。often と rarely を対にして差を見せる。', {
          club: '{older members} often {give orders,} and {younger members} rarely receive any [positive words]',
          now: '{older members} often {give orders,} and {younger members} rarely receive any [positive words]',
        }, 'clubResult', null, 'wg_and_but'),
        option('[mistakes]', 'ミスばかり指摘される', 'point out A で「Aを指摘する」。nobody は単数扱い。', {
          club: 'members usually {point out} {each other\'s} [mistakes], but nobody mentions {good plays}',
          now: 'members usually {point out} {each other\'s} [mistakes], but nobody mentions {good plays}',
        }, 'clubResult', null, 'wg_and_but'),
      ]),
      clubResult: node('result', '問題の結果', '問題の結果をどう書き出す？', 'その結果どうなっている？', [
        AS_A_RESULT,
        BECAUSE_OF_THIS,
      ], [
        option('[quit]', 'やる気をなくしてやめる人がいる', 'As a result, で結果。quit の過去形も quit だが、ここは現在形。', {
          result: 'some of them lose their motivation and [quit]',
          becauseOf: 'some of them lose their motivation and [quit]',
        }, { how: 'clubHow', cost: 'clubCost' }, null, 'wg_reason_result'),
        option('[afraid]', '失敗をこわがって挑戦しなくなる', 'be afraid of -ing で「〜することをこわがる」。stop -ing で「〜するのをやめる」。', {
          result: '{many members} are [afraid] {of failing} and stop {trying new skills}',
          becauseOf: '{many members} are [afraid] {of failing} and stop {trying new skills}',
        }, { how: 'clubHow', cost: 'clubCost' }, null, 'wg_reason_result'),
      ]),
      clubHow: node('how', 'やり方', 'やり方をどう書き出す？', 'ルールの具体的なやり方を書こう', [
        expr('under', 'Under the new rule,', 'Under the new rule, ＋文', '「新しいルールでは」と、ルールの中身を示す', 'wg_would'),
        FOR_EXAMPLE,
      ], [
        option('[carrying the balls]', '一人一言「ボールを運んでくれてありがとう」と言う', 'Thank you for -ing で「〜してくれてありがとう」。would は「（ルールができたら）〜することになる」。', {
          under: '{each member} would say {one sentence} {such as} “Thank you, Ken, {for} [carrying the balls] today.”',
          example: '{each member} would say {one sentence} {such as} “Thank you, Ken, {for} [carrying the balls] today.”',
        }, { cost: 'clubCost', problem: 'clubProblem' }, null, 'wg_thank_for'),
        option('[a small card]', '小さなカードにお礼を書いて渡す', 'and で write と give を並べる。teammate は「チームの仲間」。', {
          under: '{each member} would write {a thank-you message} on [a small card] and give it {to a teammate}',
          example: '{each member} would write {a thank-you message} on [a small card] and give it {to a teammate}',
        }, { cost: 'clubCost', problem: 'clubProblem' }, null, 'wg_and_but'),
      ]),
      clubCost: node('cost', '手軽さ', '手軽さをどう書き出す？', 'このルールの手軽さを書こう', [
        SUBJECT('〈ルール〉 ...（主語から書き出す）', 'ルールを主語にして、手軽さをそのまま言う', 'wg_simple_present'),
        expr('best', 'Best of all,', 'Best of all, ＋文', '「何よりよいのは」と、いちばんのよさを示す', 'wg_signpost'),
      ], [
        option('[less than five minutes]', '5分もかからないが努力が見られていると伝わる', 'are noticed は受け身「気づかれる」。take は「（時間が）かかる」。', {
          subject: '{The rule} takes [less than five minutes], but {it shows} that {small efforts} {are noticed}',
          best: '{the rule} takes [less than five minutes], but {it shows} that {small efforts} {are noticed}',
        }, 'research', null, 'wg_passive'),
        option('[no money]', 'お金も道具もいらない', 'no A or B で「AもBもない」。so の後ろが結果。', {
          subject: '{The rule} needs [no money] {or equipment,} so {any club} {can start it} tomorrow',
          best: '{the rule} needs [no money] {or equipment,} so {any club} {can start it} tomorrow',
        }, 'research', null, 'wg_reason_result'),
      ]),
      schoolProblem: node('problem', '今の問題', '今の問題をどう書き出す？', '学校の今の問題を書こう', [
        expr('school', 'In my school,', 'In my school, ＋文', '「私の学校では」と、場面を先に示す', 'wg_simple_present'),
        expr('now', 'At the moment,', 'At the moment, ＋文', '「今のところ」と、今の問題を示す', 'wg_simple_present'),
      ], [
        option('[their phones]', '廊下でスマホばかり見て話さない', 'looking at ... は「〜を見ながら」（分詞の付帯状況）。without -ing で「〜せずに」。', {
          school: '{many students} walk {through the hallways} looking at [their phones] {without speaking} {to anyone}',
          now: '{many students} walk {through the hallways} looking at [their phones] {without speaking} {to anyone}',
        }, 'schoolResult', null, 'wg_participle'),
        option('[other grades]', 'ほかの学年の人とは話さない', 'seldom は「めったに〜ない」。staff は「職員」。', {
          school: 'students seldom {talk to} people {in} [other grades] or {to the school staff}',
          now: 'students seldom {talk to} people {in} [other grades] or {to the school staff}',
        }, 'schoolResult', null, 'wg_and_but'),
      ]),
      schoolResult: node('result', '問題の結果', '問題の結果をどう書き出す？', 'その結果どうなっている？', [
        AS_A_RESULT,
        BECAUSE_OF_THIS,
      ], [
        option('[cold]', '学校の雰囲気が冷たく感じられる', 'feel + 形容詞 で「〜に感じられる」。especially to A で「特にAにとって」。', {
          result: '{the atmosphere} {of the school} feels [cold], especially {to new students}',
          becauseOf: '{the atmosphere} {of the school} feels [cold], especially {to new students}',
        }, { how: 'schoolHow', cost: 'schoolCost' }, null, 'wg_reason_result'),
        option('[help]', '困っていても助けを求めにくい', 'find it hard to do で「〜するのを難しいと思う」。ask for help で「助けを求める」。', {
          result: 'students who {have problems} find it hard {to ask} for [help]',
          becauseOf: 'students who {have problems} find it hard {to ask} for [help]',
        }, { how: 'schoolHow', cost: 'schoolCost' }, null, 'wg_make_it_to'),
      ]),
      schoolHow: node('how', 'やり方', 'やり方をどう書き出す？', 'ルールの具体的なやり方を書こう', [
        expr('under', 'Under the new rule,', 'Under the new rule, ＋文', '「新しいルールでは」と、ルールの中身を示す', 'wg_would'),
        FOR_EXAMPLE,
      ], [
        option('[a smile]', '目が合ったら笑顔で「おはよう」', 'when our eyes meet で「目が合ったら」。with a smile で「笑顔で」。', {
          under: 'when {our eyes} meet, we would say {“Good morning”} {with} [a smile]',
          example: 'when {our eyes} meet, we would say {“Good morning”} {with} [a smile]',
        }, { cost: 'schoolCost', problem: 'schoolProblem' }, null, 'wg_when_clause'),
        option('[the first week]', '最初の週は生徒会が門で手本を見せる', 'to show an example は目的「手本を見せるために」。during A は「Aの間」。', {
          under: '{the student council} would stand {at the gate} {during} [the first week] {to show} {an example}',
          example: '{the student council} would stand {at the gate} {during} [the first week] {to show} {an example}',
        }, { cost: 'schoolCost', problem: 'schoolProblem' }, null, 'wg_infinitive_purpose'),
      ]),
      schoolCost: node('cost', '手軽さ', '手軽さをどう書き出す？', 'このルールの手軽さを書こう', [
        SUBJECT('〈あいさつ・生徒〉 ...（主語から書き出す）', 'あいさつや生徒を主語にして、手軽さをそのまま言う', 'wg_simple_present'),
        expr('best', 'Best of all,', 'Best of all, ＋文', '「何よりよいのは」と、いちばんのよさを示す', 'wg_signpost'),
      ], [
        option('[one second]', '1秒しかかからないがだれかの一日を変える', 'how someone feels で「人がどう感じるか」。take は「（時間が）かかる」。', {
          subject: '{A greeting} takes only [one second], but it can change {how someone feels} {for the whole day}',
          best: '{a greeting} takes only [one second], but it can change {how someone feels} {for the whole day}',
        }, 'research', null, 'wg_indirect_question'),
        option('[shy]', '内気な生徒も参加しやすい', 'Even は「〜でさえ」。require は「必要とする」。', {
          subject: ['Even [shy] students can follow {this rule} because it only requires {a few words}', 'Even [shy] students can follow {this rule} because it requires only {a few words}'],
          best: ['even [shy] students can follow {this rule} because it only requires {a few words}', 'even [shy] students can follow {this rule} because it requires only {a few words}'],
        }, 'research', null, 'wg_because'),
      ]),
      research: node('research', '裏づけ', '裏づけをどう書き出す？', '研究とのつながりを書こう', [
        SUBJECT('〈研究・ルール〉 ...（主語から書き出す）', '研究やルールを主語にして、裏づけをそのまま言う', 'wg_evidence'),
        IN_FACT,
      ], [
        option('[respect]', '敬意が人の働きをよくするという研究がある', 'how people perform は improves の目的語。would は「（取り入れたら）〜だろう」。', {
          subject: '{Research shows} that [respect] improves {how people perform,} and {I believe} it {would work} {for students,} too',
          inFact: '{research shows} that [respect] improves {how people perform,} and {I believe} it {would work} {for students,} too',
        }, 'effect', null, 'wg_indirect_question'),
        option('[the hospital]', '病院でうまくいったなら学校でもうまくいくはず', 'should は「〜のはずだ」という推量にも使う。as well は「〜も」。', {
          subject: 'If {simple rules} worked {in} [the hospital], they should work {in a group of students} {as well}',
          inFact: 'if {simple rules} worked {in} [the hospital], they should work {in a group of students} {as well}',
        }, 'effect', null, 'wg_condition'),
      ]),
      effect: node('effect', '効果', '効果をどう書き出す？', 'ルールの効果を書こう', [
        expr('then', 'Then', 'Then ＋文', '「そうすれば」と、ルールの先にある効果を言う', 'wg_would'),
        expr('overTime', 'Over time,', 'Over time, ＋文', '「時間がたつにつれて」と、ルールの先にある効果を言う', 'wg_would'),
      ], [
        option('[valued]', '大切にされていると感じ、助け合うようになる', 'feel valued で「大切にされていると感じる」。be willing to do で「進んで〜する」。', {
          then: 'everyone would feel [valued] and {would be} {more willing} {to help} {each other}',
          overTime: 'everyone would feel [valued] and {would be} {more willing} {to help} {each other}',
        }, 'end', null, 'wg_feeling'),
        option('[talk]', '話しやすくなり、相談もしやすくなる', 'find it easier to do で「〜するのがより楽だと思う」。', {
          then: 'people would {find it easier} {to} [talk] {to each other} and share {their worries}',
          overTime: 'people would {find it easier} {to} [talk] {to each other} and share {their worries}',
        }, 'end', null, 'wg_make_it_to'),
      ]),
      end: node('close', 'まとめ', 'まとめをどう書き出す？', '最後にまとめよう', [
        IN_SHORT,
        IN_CONCLUSION,
        expr('afterAll', 'After all,', 'After all, ＋文', '「結局のところ」と、いちばん言いたいことで締める', 'wg_conclusion'),
      ], [
        option('[a warmer]', '小さな習慣で集団があたたかく強くなる', 'a habit of A で「Aの習慣」。make A B で「AをBにする」。', {
          short: '{a small habit} {of politeness} could make {our group} [a warmer] and {stronger team}',
          conclusion: '{a small habit} {of politeness} could make {our group} [a warmer] and {stronger team}',
          afterAll: '{a small habit} {of politeness} could make {our group} [a warmer] and {stronger team}',
        }, null, null, 'wg_conclusion'),
        option('[atmosphere]', '雰囲気は一人一人の小さな行動で決まる', 'depend on A で「Aしだいだ」。the atmosphere が主語なので depends。', {
          short: 'the [atmosphere] {of a group} {depends on} {small actions} {by each member}',
          conclusion: 'the [atmosphere] {of a group} {depends on} {small actions} {by each member}',
          afterAll: 'the [atmosphere] {of a group} {depends on} {small actions} {by each member}',
        }, null, null, 'wg_conclusion'),
      ]),
    },
  }),

  theme({
    id: 'wt_pre1_interesting_lesson',
    level: 'pre1',
    genre: '説明する',
    title: '高校の授業で学んだいちばんおもしろいこと',
    emoji: '🔬',
    scene: '高校の授業（部活ではなく教科）で学んだことのうち、いちばんおもしろいことを、その分野を学んだことのない人にも分かるように説明します。',
    question: 'What is the single most interesting thing you have learned in your high school lessons? Clearly explain what it is you learned and why it is so interesting for you.',
    task: '何を学んだか、なぜおもしろいかを、学んだことのない人にも分かるように120〜150語の英語で書く。',
    wordRange: [120, 150],
    rubric: ['学んだことを1つ挙げた', '知らない人にも分かるように説明した', 'なぜおもしろいかを書いた'],
    plans: [
      plan('答え→説明1→説明2→説明3→結論→おもしろさ→おもしろさ2→締め', 'しくみを順に説明してから、なぜ面白いかを書く', ['answer', 'exp1', 'exp2', 'exp3', 'result', 'why1', 'why2', 'close'], [
        'The most interesting thing I have learned in my high school lessons is why the sky is blue. In physics, I learned that sunlight looks white but is actually a mixture of many colors. When sunlight enters the air, it hits countless tiny particles of gas. Blue light has a shorter wavelength than red light, so it is scattered much more in every direction. This scattered blue light reaches our eyes from all parts of the sky, so the sky looks blue. This is interesting to me because it changed the way I see everyday things. Before the lesson, I had never asked why the sky has a color at all. Now I know that even a familiar sight can be explained by simple rules of nature.',
        'Of all my lessons, the most interesting thing I have learned in high school is why the sky is blue. Our physics teacher explained that sunlight splits into the colors of a rainbow when it passes through a prism. First, the air is made of nitrogen and oxygen molecules, and sunlight hits them on its way to the ground. Importantly, compared with red light, blue light bounces off these particles much more easily in all directions. Thus, at sunset, the light travels farther through the air, so most blue light is lost and the sky looks red. I find it interesting because the answer to such a familiar question was so simple. In fact, since then, I have started to pay attention to small questions in daily life. Today, I believe that science can make the world around us look new.',
        'The most interesting thing I have learned in my high school lessons is how much DNA is packed into each of our cells. In biology, I learned that DNA is a long molecule that carries the instructions for building our bodies. Surprisingly, if the DNA in a single cell is stretched out, it is about two meters long. It fits inside a tiny cell because it is wound tightly around special proteins, like thread around a spool. Every time a cell divides, this long chain is copied almost perfectly. This is interesting to me because it showed me how amazing my own body is. Before the lesson, I had never thought about what is inside my cells. Now I know that there is a small world full of surprises inside each of us.',
      ]),
      plan('答え→おもしろさ→説明1→説明2→説明3→結論→おもしろさ2→締め', 'なぜ面白いかを先に書いて読み手を引きつけ、そのあとでしくみを説明する', ['answer', 'why1', 'exp1', 'exp2', 'exp3', 'result', 'why2', 'close'], [
        'The most interesting thing I have learned in my high school lessons is why the sky is blue. This is interesting to me because it changed the way I see everyday things. In physics, I learned that sunlight looks white but is actually a mixture of many colors. When sunlight enters the air, it hits countless tiny particles of gas. Blue light has a shorter wavelength than red light, so it is scattered much more in every direction. This scattered blue light reaches our eyes from all parts of the sky, so the sky looks blue. Before the lesson, I had never asked why the sky has a color at all. Now I know that even a familiar sight can be explained by simple rules of nature.',
        'Of all my lessons, the most interesting thing I have learned in high school is why the sky is blue. I find it interesting because the answer to such a familiar question was so simple. Our physics teacher explained that sunlight splits into the colors of a rainbow when it passes through a prism. First, the air is made of nitrogen and oxygen molecules, and sunlight hits them on its way to the ground. Importantly, compared with red light, blue light bounces off these particles much more easily in all directions. Thus, at sunset, the light travels farther through the air, so most blue light is lost and the sky looks red. In fact, since then, I have started to pay attention to small questions in daily life. Today, I believe that science can make the world around us look new.',
        'The most interesting thing I have learned in my high school lessons is how much DNA is packed into each of our cells. This is interesting to me because it showed me how amazing my own body is. In biology, I learned that DNA is a long molecule that carries the instructions for building our bodies. Surprisingly, if the DNA in a single cell is stretched out, it is about two meters long. It fits inside a tiny cell because it is wound tightly around special proteins, like thread around a spool. Every time a cell divides, this long chain is copied almost perfectly. Before the lesson, I had never thought about what is inside my cells. Now I know that there is a small world full of surprises inside each of us.',
      ]),
    ],
    start: 'topic',
    nodes: {
      topic: node('answer', '答え', '答えをどう書き出す？', '何を学んだことにする？', [
        SUBJECT('The most interesting thing ...（主語から書き出す）', '「いちばん面白いことは」と、答えから書き出す', 'wg_present_perfect'),
        expr('lessons', 'Of all my lessons,', 'Of all my lessons, ＋文', '「すべての授業の中で」と、範囲を先に示す', 'wg_superlative'),
      ], [
        option('[the sky is blue]', '空が青い理由（物理）', 'why the sky is blue で「空がなぜ青いか」。疑問文の語順にしない。主語は thing なので is。', {
          subject: '{The most interesting thing} I {have learned} {in my high school lessons} is why [the sky is blue]',
          lessons: '{the most interesting thing} I {have learned} {in high school} is why [the sky is blue]',
        }, { exp1: 'sky1', why1: 'skyWhy1' }, null, 'wg_indirect_question'),
        option('[DNA]', '細胞の中のDNA（生物）', 'how much DNA is packed で「どれだけのDNAが詰まっているか」。each of our cells で「細胞の一つ一つ」。', {
          subject: '{The most interesting thing} I {have learned} {in my high school lessons} is {how much} [DNA] {is packed} {into each of our cells}',
          lessons: '{the most interesting thing} I {have learned} {in high school} is {how much} [DNA] {is packed} {into each of our cells}',
        }, { exp1: 'dna1', why1: 'dnaWhy1' }, null, 'wg_indirect_question'),
      ]),
      sky1: node('exp1', '説明1', '説明1をどう書き出す？', '光について説明しよう', [
        expr('physics', 'In physics,', 'In physics, ＋文', '「物理の授業で」と、どの授業かを先に示す', 'wg_past_time'),
        expr('teacher', 'Our physics teacher explained', 'Our physics teacher explained ＋that 文', '先生を主語にして、「〜と説明してくれた」と書く', 'wg_past_time'),
      ], [
        option('[a mixture of many colors]', '日光は白く見えるが多くの色が混ざっている', 'look white で「白く見える」。but で looks と is を並べる。', {
          physics: ['I learned that sunlight looks white but is actually [a mixture of many colors]', 'I learned that sunlight looks white but actually is [a mixture of many colors]'],
          teacher: ['that sunlight looks white but is actually [a mixture of many colors]', 'that sunlight looks white but actually is [a mixture of many colors]'],
        }, 'sky2', null, 'wg_look_adj'),
        option('[a prism]', 'プリズムに通すと虹の色に分かれる', 'split into A で「Aに分かれる」。pass through A で「Aを通り抜ける」。', {
          physics: 'I learned that sunlight splits {into the colors} {of a rainbow} when it {passes through} [a prism]',
          teacher: 'that sunlight splits {into the colors} {of a rainbow} when it {passes through} [a prism]',
        }, 'sky2', null, 'wg_when_clause'),
      ]),
      sky2: node('exp2', '説明2', '説明2をどう書き出す？', '空気の中で何が起こる？', [
        SUBJECT('〈光・空気〉 ...（主語から書き出す）', '光や空気を主語にして、しくみをそのまま言う', 'wg_simple_present'),
        FIRST,
      ], [
        option('[tiny particles of gas]', '日光は空気の中で気体の小さな粒に当たる', 'When の文が先なのでコンマで区切る。particle は「粒子」。', {
          subject: 'When sunlight enters the air, it hits [countless tiny particles] of gas',
          first: 'when sunlight enters the air, it hits [countless tiny particles] of gas',
        }, 'sky3', null, 'wg_when_clause'),
        option('[molecules]', '空気は窒素や酸素の分子でできている', 'be made of A で「Aでできている」。on its way to A で「Aへ向かう途中で」。', {
          subject: '{The air} {is made of} {nitrogen and oxygen} [molecules], and sunlight hits them {on its way} {to the ground}',
          first: '{the air} {is made of} {nitrogen and oxygen} [molecules], and sunlight hits them {on its way} {to the ground}',
        }, 'sky3', null, 'wg_passive'),
      ]),
      sky3: node('exp3', '説明3', '説明3をどう書き出す？', '青い光だけがどうなる？', [
        SUBJECT('〈青い光〉 ...（主語から書き出す）', '青い光を主語にして、しくみをそのまま言う', 'wg_comparative_better'),
        expr('important', 'Importantly,', 'Importantly, ＋文', '「大事なのは」と、要点を示す', 'wg_signpost'),
      ], [
        option('[a shorter wavelength]', '青い光は波長が短く、ずっと多く散らばる', 'shorter than で比べる。is scattered は受け身「散らばる」。much は比較級を強める。', {
          subject: '{Blue light} has [a shorter wavelength] than {red light,} so it {is scattered} {much more} {in every direction}',
          important: '{blue light} has [a shorter wavelength] than {red light,} so it {is scattered} {much more} {in every direction}',
        }, 'sky4', null, 'wg_comparative_better'),
        option('[bounces]', '青い光は粒に当たって四方へはね返る', 'Compared with A で「Aと比べると」。bounce off A で「Aに当たってはね返る」。', {
          subject: '{Compared with} {red light,} {blue light} [bounces] {off these particles} {much more easily} {in all directions}',
          important: '{compared with} {red light,} {blue light} [bounces] {off these particles} {much more easily} {in all directions}',
        }, 'sky4', null, 'wg_participle'),
      ]),
      sky4: node('result', '結論', '結論をどう書き出す？', 'だから空は青く見える', [
        SUBJECT('〈光・時〉 ...（そのまま書き出す）', 'しくみから分かる結論を、そのまま言う', 'wg_reason_result'),
        THUS,
      ], [
        option('[the sky looks blue]', '散らばった青い光が空のあらゆる所から目に届くので青く見える', 'this scattered blue light が主語。so で「だから」と結果をつなぐ。', {
          subject: '{This scattered} {blue light} {reaches our eyes} {from all parts} {of the sky,} so [the sky looks blue]',
          thus: '{this scattered} {blue light} {reaches our eyes} {from all parts} {of the sky,} so [the sky looks blue]',
        }, { why1: 'skyWhy1', why2: 'skyWhy2' }, null, 'wg_because'),
        option('[sunset]', '夕方は光の通る道が長いので赤く見える', 'travel farther で「より遠くまで進む」。is lost は受け身「失われる」。', {
          subject: 'At [sunset], the light {travels farther} {through the air,} so {most blue light} {is lost} and {the sky looks red}',
          thus: 'at [sunset], the light {travels farther} {through the air,} so {most blue light} {is lost} and {the sky looks red}',
        }, { why1: 'skyWhy1', why2: 'skyWhy2' }, null, 'wg_reason_result'),
      ]),
      dna1: node('exp1', '説明1', '説明1をどう書き出す？', 'DNAについて説明しよう', [
        expr('biology', 'In biology,', 'In biology, ＋文', '「生物の授業で」と、どの授業かを先に示す', 'wg_past_time'),
        expr('teacher', 'Our biology teacher explained', 'Our biology teacher explained ＋that 文', '先生を主語にして、「〜と説明してくれた」と書く', 'wg_past_time'),
      ], [
        option('[instructions]', 'DNAは体を作るための指示が書かれた長い分子', 'that carries ... が molecule を説明する。instructions for -ing で「〜するための指示」。', {
          biology: '{I learned} that {DNA is} {a long molecule} that carries the [instructions] {for building} {our bodies}',
          teacher: 'that {DNA is} {a long molecule} that carries the [instructions] {for building} {our bodies}',
        }, 'dna2', null, 'wg_relative_clause'),
        option('[a code]', 'DNAは4種類の文字でできた暗号のようなもの', 'written with ... が a code を後ろから説明する。work like A で「Aのように働く」。', {
          biology: 'I learned that DNA works like [a code] {written with} {only four kinds} {of letters}',
          teacher: 'that DNA works like [a code] {written with} {only four kinds} {of letters}',
        }, 'dna2', null, 'wg_participle'),
      ]),
      dna2: node('exp2', '説明2', '説明2をどう書き出す？', 'どれほどの量？', [
        expr('surprisingly', 'Surprisingly,', 'Surprisingly, ＋文', '「驚くことに」と、意外な事実を示す', 'wg_evidence'),
        expr('amazingly', 'Amazingly,', 'Amazingly, ＋文', '「おどろいたことに」と、意外な事実を示す', 'wg_evidence'),
      ], [
        option('[two meters]', '1つの細胞のDNAをのばすと約2メートル', 'is stretched out は受け身「のばされる」。about A long で「約Aの長さ」。', {
          surprisingly: 'if {the DNA} {in a single cell} {is stretched out,} it is about [two meters] long',
          amazingly: 'if {the DNA} {in a single cell} {is stretched out,} it is about [two meters] long',
        }, 'dna3', null, 'wg_condition'),
        option('[longer]', '人の体のDNAを全部つなぐと、地球から太陽までより長い', 'longer than A で「Aより長い」。from A to B で「AからBまで」。', {
          surprisingly: '{all the DNA} {in one human body} is [longer] than {the distance} {from the earth} {to the sun}',
          amazingly: '{all the DNA} {in one human body} is [longer] than {the distance} {from the earth} {to the sun}',
        }, 'dna3', null, 'wg_comparative_better'),
      ]),
      dna3: node('exp3', '説明3', '説明3をどう書き出す？', 'なぜ細胞に入る？', [
        SUBJECT('It ...（主語から書き出す）', '前に出た DNA を It で受けて、しくみを言う', 'wg_simple_present'),
        expr('yet', 'Yet', 'Yet ＋文', '「それなのに」と、意外なことを続ける', 'wg_contrast'),
      ], [
        option('[tightly]', '糸巻きのようにきつく巻かれている', 'is wound は wind（巻く）の受け身。like A で「Aのように」。', {
          subject: 'It fits {inside a tiny cell} because it {is wound} [tightly] {around special proteins,} like {thread around a spool}',
          yet: 'it fits {inside a tiny cell} because it {is wound} [tightly] {around special proteins,} like {thread around a spool}',
        }, 'dna4', null, 'wg_because'),
        option('[folded]', 'たたまれて小さな核に収まる', 'so that ... can で「〜できるように」。, which が nucleus を説明する。', {
          subject: 'It is [folded] {many times} {so that} {it can fit} {inside the nucleus,} which is {far smaller than} {a grain of sand}',
          yet: 'it is [folded] {many times} {so that} {it can fit} {inside the nucleus,} which is {far smaller than} {a grain of sand}',
        }, 'dna4', null, 'wg_so_that'),
      ]),
      dna4: node('result', 'しくみ', 'しくみをどう書き出す？', 'その後どうなる？', [
        SUBJECT('〈細胞〉 ...（主語から書き出す）', '細胞を主語にして、しくみをそのまま言う', 'wg_simple_present'),
        MOREOVER,
      ], [
        option('[copied]', '細胞が分かれるたびに正確に写される', 'Every time 文 で「〜するたびに」。is copied は受け身。', {
          subject: '{Every time} {a cell divides,} {this long chain} is [copied] {almost perfectly}',
          moreover: '{every time} {a cell divides,} {this long chain} is [copied] {almost perfectly}',
        }, { why1: 'dnaWhy1', why2: 'dnaWhy2' }, null, 'wg_passive'),
        option('[reads]', '必要なところだけが読み出される', 'that it needs が parts を説明する。Each cell は単数なので reads。', {
          subject: ['{Each cell} [reads] only {the parts} {of the DNA} that it needs {for its own job}', '{Each cell} only [reads] {the parts} {of the DNA} that it needs {for its own job}'],
          moreover: ['{each cell} [reads] only {the parts} {of the DNA} that it needs {for its own job}', '{each cell} only [reads] {the parts} {of the DNA} that it needs {for its own job}'],
        }, { why1: 'dnaWhy1', why2: 'dnaWhy2' }, null, 'wg_relative_clause'),
      ]),
      skyWhy1: node('why1', 'おもしろさ', 'おもしろさをどう書き出す？', 'なぜおもしろいかを書こう', [
        expr('interesting', 'This is interesting to me because', 'This is interesting to me because ＋文', '「これが面白いのは〜だからだ」と理由を示す', 'wg_because'),
        expr('find', 'I find it interesting because', 'I find it interesting because ＋文', 'find it ＋形容詞で「〜だと感じる」と、理由を示す', 'wg_make_it_to'),
      ], [
        option('[everyday things]', 'ふだんの物の見方が変わった', 'the way I see A で「私がAを見る見方」。interesting to me で「私にとっておもしろい」。', {
          interesting: 'it changed {the way} {I see} [everyday things]',
          find: 'it changed {the way} {I see} [everyday things]',
        }, { why2: 'skyWhy2', exp1: 'sky1' }, null, 'wg_because'),
        option('[simple]', '身近な疑問の答えが意外に単純だった', 'such a ＋形容詞＋名詞 で「それほど〜な…」。so simple は「とても単純」。', {
          interesting: '{the answer} {to such a familiar question} was {so} [simple]',
          find: '{the answer} {to such a familiar question} was {so} [simple]',
        }, { why2: 'skyWhy2', exp1: 'sky1' }, null, 'wg_because'),
      ]),
      skyWhy2: node('why2', 'おもしろさ2', 'おもしろさ2をどう書き出す？', 'もう少しくわしく書こう', [
        SUBJECT('〈時〉 ...（そのまま書き出す）', '授業の前やあとの自分のことを、そのまま書く', 'wg_past_perfect'),
        IN_FACT,
      ], [
        option('[at all]', '授業の前はそもそも疑問に思わなかった', 'had never asked は過去完了「（授業より前に）一度も〜したことがなかった」。at all は「そもそも」。', {
          subject: '{Before the lesson,} I {had never asked} why {the sky} has {a color} [at all]',
          inFact: '{before the lesson,} I {had never asked} why {the sky} has {a color} [at all]',
        }, 'skyWhy3', null, 'wg_past_perfect'),
        option('[small questions]', '小さな疑問を大切にするようになった', 'Since then, で「それ以来」。have started は現在完了。', {
          subject: '{Since then,} I {have started} {to pay attention} {to} [small questions] {in daily life}',
          inFact: '{since then,} I {have started} {to pay attention} {to} [small questions] {in daily life}',
        }, 'skyWhy3', null, 'wg_present_perfect'),
      ]),
      skyWhy3: node('close', '締め', '締めをどう書き出す？', '最後の一文を選ぼう', [
        expr('now', 'Now', 'Now ＋文', '「今では」と、学んだあとの変化で締める', 'wg_conclusion'),
        expr('today', 'Today,', 'Today, ＋文', '「今では」と、学んだあとの自分で締める', 'wg_conclusion'),
      ], [
        option('[a familiar sight]', 'なじみのある物も自然の決まりで説明できる', 'can be explained で「説明されうる」。even は「〜でさえ」。', {
          now: 'I know that even [a familiar sight] {can be explained} {by simple rules} {of nature}',
          today: 'I know that even [a familiar sight] {can be explained} {by simple rules} {of nature}',
        }, null, null, 'wg_passive'),
        option('[science]', '科学で世界の見え方が変わる', 'make A 動詞の原形 で「Aに〜させる」。look new で「新しく見える」。', {
          now: 'I believe that [science] can make {the world around us} {look new}',
          today: 'I believe that [science] can make {the world around us} {look new}',
        }, null, null, 'wg_make_oc'),
      ]),
      dnaWhy1: node('why1', 'おもしろさ', 'おもしろさをどう書き出す？', 'なぜおもしろいかを書こう', [
        expr('interesting', 'This is interesting to me because', 'This is interesting to me because ＋文', '「これが面白いのは〜だからだ」と理由を示す', 'wg_because'),
        expr('find', 'I find it interesting because', 'I find it interesting because ＋文', 'find it ＋形容詞で「〜だと感じる」と、理由を示す', 'wg_make_it_to'),
      ], [
        option('[my own body]', '自分の体のすごさが分かった', 'show 人 how ... で「人にどれほど〜かを見せる」。疑問文の語順にしない。', {
          interesting: 'it showed me {how amazing} [my own body] is',
          find: 'it showed me {how amazing} [my own body] is',
        }, { why2: 'dnaWhy2', exp1: 'dna1' }, null, 'wg_indirect_question'),
        option('[too small to see]', '目に見えないほど小さな所に大きな情報がある', 'too 〜 to do で「…するには〜すぎる」。so much で「とても多くの」。', {
          interesting: 'something [too small to see] holds so much information',
          find: 'something [too small to see] holds so much information',
        }, { why2: 'dnaWhy2', exp1: 'dna1' }, null, 'wg_too_to'),
      ]),
      dnaWhy2: node('why2', 'おもしろさ2', 'おもしろさ2をどう書き出す？', 'もう少しくわしく書こう', [
        SUBJECT('〈時〉 ...（そのまま書き出す）', '授業の前やあとの自分のことを、そのまま書く', 'wg_past_perfect'),
        IN_FACT,
      ], [
        option('[never thought about]', '授業の前は考えたこともなかった', 'had never thought は過去完了。what is inside ... は about の目的語。', {
          subject: 'Before the lesson, I had [never thought about] what is inside my cells',
          inFact: 'before the lesson, I had [never thought about] what is inside my cells',
        }, 'dnaWhy3', null, 'wg_past_perfect'),
        option('[medicine]', '医学への興味がわいた', 'have become は現在完了。genetics は「遺伝学」。', {
          subject: 'Since then, I have become interested in [medicine] and genetics',
          inFact: 'since then, I have become interested in [medicine] and genetics',
        }, 'dnaWhy3', null, 'wg_present_perfect'),
      ]),
      dnaWhy3: node('close', '締め', '締めをどう書き出す？', '最後の一文を選ぼう', [
        expr('now', 'Now', 'Now ＋文', '「今では」と、学んだあとの変化で締める', 'wg_conclusion'),
        expr('today', 'Today,', 'Today, ＋文', '「今では」と、学んだあとの自分で締める', 'wg_conclusion'),
      ], [
        option('[a small world]', '体の中には小さな世界が広がっている', 'there is A で「Aがある」。full of A が world を後ろから説明する。', {
          now: 'I know that {there is} [a small world] {full of surprises} {inside each of us}',
          today: 'I know that {there is} [a small world] {full of surprises} {inside each of us}',
        }, null, null, 'wg_there_is'),
        option('[science]', '科学で自分の見え方が変わる', 'make A 動詞の原形 で「Aに〜させる」。even は「〜でさえ」。', {
          now: 'I believe that [science] can make even {our own bodies} {look new}',
          today: 'I believe that [science] can make even {our own bodies} {look new}',
        }, null, null, 'wg_make_oc'),
      ]),
    },
  }),

  // ───────────────── 1級 ─────────────────
  theme({
    id: 'wt_1_challenge_person',
    level: '1',
    genre: '人物を紹介する',
    title: '大きな困難を乗りこえた人',
    emoji: '🧗',
    scene: '自分以外で、人生で大きな困難を経験した人について書きます。今も生きている人か亡くなった人か、日本人か外国人か、有名か身近な人かは問いません。',
    question: 'Write about a person who experienced significant challenge in their life — someone other than yourself.',
    task: 'まずその人の背景（年齢・住む所など）を簡単に書き、次にどんな困難をどう乗りこえたかをくわしく、120〜150語の英語で書く。',
    wordRange: [120, 150],
    rubric: ['その人の背景を書いた', 'どんな困難だったかを書いた', 'どう乗りこえたかをくわしく書いた', 'その人から学んだことで結んだ'],
    plans: [
      plan('人物→背景→困難→困難のくわしさ→転機→乗りこえ方→その後→学んだこと', '出来事を時間の順に書き、最後に学んだことで締める', ['person', 's2', 's3', 's4', 's5', 's6', 's7', 'lesson'], [
        'The person I would like to write about is Helen Keller. She was born in Alabama in the United States in 1880. When she was less than two years old, a serious illness left her unable to see or hear. She often became angry as a child because she could not communicate. Her life changed when a teacher, Anne Sullivan, came to her home in 1887. Sullivan spelled words into Helen\'s hand, and one day, as water flowed over one hand, Helen understood that the letters spelled into the other meant “water.” After that, she learned words quickly. She later graduated from college and spent her life working for people with disabilities. Her story teaches me that patient support and strong will can overcome barriers that seem impossible.',
        'I deeply admire Helen Keller, who overcame great difficulties with courage. First, she was an American writer and activist who was born in 1880. Sadly, as a baby, she lost her sight and hearing because of a serious illness and could not understand language. Even worse, for years, she had no way to understand the world around her or tell people what she wanted. However, everything changed in 1887, when a new teacher, Anne Sullivan, began to live with her family. Patiently, Sullivan taught her words through finger spelling, and Helen finally understood that everything around her has a name. From then on, she learned to read, write, and even speak. She went on to finish college and wrote many books about her life. From her life, I learned that a teacher who never gives up can change a person\'s whole life.',
        'The person I would like to write about is my grandmother. She is seventy-eight years old and lives in a small fishing town in Iwate. When she was sixty, she lost her husband to a sudden illness and had to live alone. For several months, she felt so sad that she could hardly get out of bed. She stopped meeting her friends and stayed at home almost every day. Then a neighbor invited her to join a cooking class at the community center near her home. She discovered that she was good at cooking, and now she teaches local children every weekend at the center. Her story teaches me that it is never too late to start a new chapter in life.',
      ]),
      plan('人物→学んだこと→背景→困難→困難のくわしさ→転機→乗りこえ方→その後', '学んだことを先に示してから、それが分かる出来事を時間の順に書く', ['person', 'lesson', 's2', 's3', 's4', 's5', 's6', 's7'], [
        'The person I would like to write about is Helen Keller. Her story teaches me that patient support and strong will can overcome barriers that seem impossible. She was born in Alabama in the United States in 1880. When she was less than two years old, a serious illness left her unable to see or hear. She often became angry as a child because she could not communicate. Her life changed when a teacher, Anne Sullivan, came to her home in 1887. Sullivan spelled words into Helen\'s hand, and one day, as water flowed over one hand, Helen understood that the letters spelled into the other meant “water.” After that, she learned words quickly. She later graduated from college and spent her life working for people with disabilities.',
        'I deeply admire Helen Keller, who overcame great difficulties with courage. From her life, I learned that a teacher who never gives up can change a person\'s whole life. First, she was an American writer and activist who was born in 1880. Sadly, as a baby, she lost her sight and hearing because of a serious illness and could not understand language. Even worse, for years, she had no way to understand the world around her or tell people what she wanted. However, everything changed in 1887, when a new teacher, Anne Sullivan, began to live with her family. Patiently, Sullivan taught her words through finger spelling, and Helen finally understood that everything around her has a name. From then on, she learned to read, write, and even speak. She went on to finish college and wrote many books about her life.',
        'The person I would like to write about is my grandmother. Her story teaches me that it is never too late to start a new chapter in life. She is seventy-eight years old and lives in a small fishing town in Iwate. When she was sixty, she lost her husband to a sudden illness and had to live alone. For several months, she felt so sad that she could hardly get out of bed. She stopped meeting her friends and stayed at home almost every day. Then a neighbor invited her to join a cooking class at the community center near her home. She discovered that she was good at cooking, and now she teaches local children every weekend at the center.',
      ]),
    ],
    start: 'person',
    nodes: {
      person: node('person', '人物', '人物をどう書き出す？', 'だれについて書く？', [
        SUBJECT('The person I would like to write about is ...（主語から書き出す）', '「書きたい人は〜だ」と、人物から書き出す', 'wg_contact_clause'),
        expr('admire', 'I deeply admire', 'I deeply admire ＋人', '「〜を心から尊敬している」と、人物を紹介する', 'wg_simple_present'),
      ], [
        option('[Helen Keller]', 'ヘレン・ケラー', 'The person I would like to write about で「私が書きたい人」。about を最後に残す。', {
          subject: 'The person I would like to write about is [Helen Keller]',
          admire: '[Helen Keller], {who overcame} {great difficulties} {with courage}',
        }, { s2: 'keller1', lesson: 'kellerLesson' }, null, 'wg_contact_clause'),
        option('[my grandmother]', '自分の祖母', 'I would like to write about が person を説明する。前置詞 about を落とさない。', {
          subject: 'The person I would like to write about is [my grandmother]',
          admire: '[my grandmother], {who overcame} {great difficulties} {with courage}',
        }, { s2: 'grand1', lesson: 'grandLesson' }, null, 'wg_contact_clause'),
      ]),
      keller1: node('s2', '背景', '背景をどう書き出す？', '生まれと背景を書こう', [
        SUBJECT('She was ...（主語から書き出す）', '人物を She で受けて、背景をそのまま書く', 'wg_past_time'),
        FIRST,
      ], [
        option('[in 1880]', '1880年にアメリカのアラバマ州で生まれた', 'be born で「生まれる」。場所は小さい所から大きい所へ並べる。', {
          subject: 'She was born in Alabama in the United States [in 1880]',
          first: 'she was born in Alabama in the United States [in 1880]',
        }, 'keller2', null, 'wg_passive'),
        option('[an American writer]', 'アメリカの作家で社会運動家', 'who was born ... が writer and activist を説明する。', {
          subject: 'She was [an American writer] and activist who was born in 1880',
          first: 'she was [an American writer] and activist who was born in 1880',
        }, 'keller2', null, 'wg_relative_clause'),
      ]),
      keller2: node('s3', '困難', '困難をどう書き出す？', 'どんな困難だった？', [
        SUBJECT('〈時〉 ...（そのまま書き出す）', 'いつのことかを先に言って、困難を書く', 'wg_when_clause'),
        expr('sadly', 'Sadly,', 'Sadly, ＋文', '「悲しいことに」と、気持ちをそえて出来事を書く', 'wg_past_time'),
      ], [
        option('[unable to see or hear]', '2歳になる前に病気で目も耳も不自由になった', 'leave A B で「AをBの状態にする」。unable to do で「〜できない」。', {
          subject: 'When she was {less than} {two years old,} {a serious illness} left her [unable to see or hear]',
          sadly: 'when she was {less than} {two years old,} {a serious illness} left her [unable to see or hear]',
        }, 'keller3', null, 'wg_leave_oc'),
        option('[her sight and hearing]', '幼いときに病気で視力と聴力を失った', 'because of A で「Aのために」。後ろは名詞。', {
          subject: '{As a baby,} she lost [her sight and hearing] {because of} {a serious illness} and {could not} understand language',
          sadly: '{as a baby,} she lost [her sight and hearing] {because of} {a serious illness} and {could not} understand language',
        }, 'keller3', null, 'wg_due_to'),
      ]),
      keller3: node('s4', '困難のくわしさ', '困難のくわしさをどう書き出す？', '困難をくわしく書こう', [
        SUBJECT('She ...（主語から書き出す）', '人物を主語にして、困難のくわしさを書く', 'wg_because'),
        expr('worse', 'Even worse,', 'Even worse, ＋文', '「さらに悪いことに」と、困難を重ねる', 'wg_contrast'),
      ], [
        option('[communicate]', '気持ちを伝えられず、よくかんしゃくを起こした', 'because の後ろに主語と動詞。communicate は「意思を伝え合う」。', {
          subject: '{She often} {became angry} {as a child} because {she could not} [communicate]',
          worse: '{she often} {became angry} {as a child} because {she could not} [communicate]',
        }, 'keller4', null, 'wg_because'),
        option('[the world around her]', 'まわりの世界を理解できなかった', 'no way to do で「〜する方法がない」。For years は「何年もの間」。', {
          subject: '{For years,} she had {no way} {to understand} [the world around her] or tell people {what she wanted}',
          worse: '{for years,} she had {no way} {to understand} [the world around her] or tell people {what she wanted}',
        }, 'keller4', null, 'wg_infinitive_purpose'),
      ]),
      keller4: node('s5', '転機', '転機をどう書き出す？', '転機を書こう', [
        SUBJECT('〈人生・すべて〉 changed ...（主語から書き出す）', '「人生が変わった」と、転機をそのまま書く', 'wg_when_clause'),
        HOWEVER,
      ], [
        option('[Anne Sullivan]', '1887年に先生のアン・サリバンが来た', 'a teacher, Anne Sullivan, の2つは同じ人（同格）。コンマではさむ。', {
          subject: '{Her life} changed when {a teacher,} [Anne Sullivan], came {to her home} {in 1887}',
          however: '{her life} changed when {a teacher,} [Anne Sullivan], came {to her home} {in 1887}',
        }, 'keller5', null, 'wg_when_clause'),
        option('[a new teacher]', '新しい先生が来て人生が変わった', ', when ... が 1887 を説明する（非制限用法）。', {
          subject: 'Everything changed {in 1887,} when [a new teacher], {Anne Sullivan,} began {to live} {with her family}',
          however: 'everything changed {in 1887,} when [a new teacher], {Anne Sullivan,} began {to live} {with her family}',
        }, 'keller5', null, 'wg_relative_clause'),
      ]),
      keller5: node('s6', '乗りこえ方', '乗りこえ方をどう書き出す？', 'どうやって乗りこえた？', [
        SUBJECT('Sullivan ...（主語から書き出す）', '先生を主語にして、乗りこえ方を書く', 'wg_and_but'),
        expr('patiently', 'Patiently,', 'Patiently, ＋文', '「根気強く」と、教え方の様子をそえる', 'wg_past_time'),
      ], [
        option('[water]', '片手に水を受けながら、もう一方の手のつづりが「水」だと分かった', 'the letters spelled into the other の spelled は letters を説明する。as は「〜しているときに」。', {
          subject: '{Sullivan spelled words} {into Helen\'s hand,} and {one day,} {as water flowed} {over one hand,} {Helen understood} {that the letters spelled} {into the other} meant “[water].”',
          patiently: '{Sullivan spelled words} {into Helen\'s hand,} and {one day,} {as water flowed} {over one hand,} {Helen understood} {that the letters spelled} {into the other} meant “[water].”',
        }, 'keller6', null, 'wg_participle'),
        option('[finger spelling]', '指文字で言葉を教えた', 'teach 人 物 で「人に物を教える」。through A は「Aを通して」。', {
          subject: 'Sullivan {taught her words} {through} [finger spelling], and Helen {finally understood} that {everything around her} {has a name}',
          patiently: 'Sullivan {taught her words} {through} [finger spelling], and Helen {finally understood} that {everything around her} {has a name}',
        }, 'keller6', null, 'wg_give_oo'),
      ]),
      keller6: node('s7', 'その後', 'その後をどう書き出す？', 'その後どうなった？', [
        expr('afterThat', 'After that,', 'After that, ＋文', '「そのあと」と、次の出来事へ進む', 'wg_sequence'),
        expr('fromThen', 'From then on,', 'From then on, ＋文', '「それからは」と、その後のことを書く', 'wg_sequence'),
      ], [
        option('[people with disabilities]', '大学を卒業し、障害のある人のために一生働いた', 'spend A -ing で「〜してAを過ごす」。graduate from A で「Aを卒業する」。', {
          afterThat: 'she learned words quickly. She later {graduated from college} and {spent her life} {working for} [people with disabilities]',
          fromThen: 'she learned words quickly. She later {graduated from college} and {spent her life} {working for} [people with disabilities]',
        }, { lesson: 'kellerLesson' }, null, 'wg_spend_ing'),
        option('[many books]', '大学を出て多くの本を書いた', 'go on to do で「続けて〜する」。learn to do で「〜できるようになる」。', {
          afterThat: '{she learned} {to read, write,} and {even speak.} She {went on} {to finish college} and wrote [many books] {about her life}',
          fromThen: '{she learned} {to read, write,} and {even speak.} She {went on} {to finish college} and wrote [many books] {about her life}',
        }, { lesson: 'kellerLesson' }, null, 'wg_and_but'),
      ]),
      grand1: node('s2', '背景', '背景をどう書き出す？', '祖母の背景を書こう', [
        SUBJECT('She is ...（主語から書き出す）', '人物を She で受けて、背景をそのまま書く', 'wg_simple_present'),
        FIRST,
      ], [
        option('[a small fishing town]', '78歳で漁師町に住んでいる', 'and で is と lives を並べる。town in Iwate のように小さい所から大きい所へ。', {
          subject: 'She is seventy-eight years old and lives in [a small fishing town] in Iwate',
          first: 'she is seventy-eight years old and lives in [a small fishing town] in Iwate',
        }, 'grand2', null, 'wg_simple_present'),
        option('[a farmer]', '80歳で今も畑で働いている', 'still は一般動詞の前。work as A で「Aとして働く」。', {
          subject: 'She is {eighty years old} and still works {as} [a farmer] {in a small village} {in Nagano}',
          first: 'she is {eighty years old} and still works {as} [a farmer] {in a small village} {in Nagano}',
        }, 'grand2', null, 'wg_simple_present'),
      ]),
      grand2: node('s3', '困難', '困難をどう書き出す？', 'どんな困難だった？', [
        SUBJECT('When she was ...（そのまま書き出す）', 'いつのことかを先に言って、困難を書く', 'wg_when_clause'),
        expr('sadly', 'Sadly,', 'Sadly, ＋文', '「悲しいことに」と、気持ちをそえて出来事を書く', 'wg_past_time'),
      ], [
        option('[her husband]', '60歳のときに夫を病気で亡くした', 'lose A to B で「BでAを失う」。had to は have to の過去。', {
          subject: 'When she was sixty, she lost [her husband] {to a sudden illness} and {had to} {live alone}',
          sadly: 'when she was sixty, she lost [her husband] {to a sudden illness} and {had to} {live alone}',
        }, 'grand3', null, 'wg_have_to'),
        option('[her house]', '台風で家を失った', 'the things she owned で「彼女が持っていた物」。she owned が things を説明する。', {
          subject: 'When she was sixty, {a typhoon destroyed} [her house] and {most of the things} {she had owned} {for decades}',
          sadly: 'when she was sixty, {a typhoon destroyed} [her house] and {most of the things} {she had owned} {for decades}',
        }, 'grand3', null, 'wg_contact_clause'),
      ]),
      grand3: node('s4', '困難のくわしさ', '困難のくわしさをどう書き出す？', '困難をくわしく書こう', [
        SUBJECT('〈時・年齢〉 ...（そのまま書き出す）', '困難のくわしさを、そのまま書く', 'wg_so_that'),
        AS_A_RESULT,
      ], [
        option('[get out of bed]', '何か月もベッドから出られないほど落ちこんだ', 'so 〜 that ... で「とても〜なので…」。hardly は「ほとんど〜ない」。', {
          subject: '{For several months,} {she felt} {so sad} that {she could hardly} [get out of bed]',
          result: '{for several months,} {she felt} {so sad} that {she could hardly} [get out of bed]',
        }, 'grand3b', null, 'wg_so_that'),
        option('[start again]', '年を取ってからやり直すのは不可能に思えた', 'it seemed impossible to do で「〜するのは不可能に思えた」。from nothing は「ゼロから」。', {
          subject: '{At her age,} it seemed impossible {to} [start again] {from nothing} and {rebuild everything}',
          result: '{at her age,} it seemed impossible {to} [start again] {from nothing} and {rebuild everything}',
        }, 'grand3b', null, 'wg_it_to'),
      ]),
      grand3b: node('s5', '困難のくわしさ2', '困難のくわしさ2をどう書き出す？', 'まわりの様子を書こう', [
        SUBJECT('〈人〉 ...（主語から書き出す）', '人を主語にして、困難のくわしさをもう1つ書く', 'wg_past_time'),
        MOREOVER,
      ], [
        option('[her friends]', '友達に会わなくなり、ほとんど毎日、家にいた', 'stop -ing で「〜するのをやめる」。stop to do（〜するために止まる）と区別する。', {
          subject: 'She stopped meeting [her friends] and stayed at home almost every day',
          moreover: 'she stopped meeting [her friends] and stayed at home almost every day',
        }, 'grand4', null, 'wg_stop_ing'),
        option('[nobody to talk to]', '子どもは東京に住み、近くに話し相手がいなかった', 'nobody to talk to で「話す相手がだれもいない」。to のあとの to を落とさない。', {
          subject: 'Her children lived in Tokyo, so she had [nobody to talk to] nearby',
          moreover: 'her children lived in Tokyo, so she had [nobody to talk to] nearby',
        }, 'grand4', null, 'wg_reason_result'),
      ]),
      grand4: node('s6', '転機', '転機をどう書き出す？', '転機を書こう', [
        expr('then', 'Then', 'Then ＋文', '「そのとき」と、転機を書く', 'wg_sequence'),
        expr('oneDay', 'One day,', 'One day, ＋文', '「ある日」と、転機を書く', 'wg_past_time'),
      ], [
        option('[a cooking class]', '近所の人に誘われて料理教室に通い始めた', 'invite 人 to do で「人を〜するよう誘う」。community center は「公民館」。', {
          then: '{a neighbor} invited her {to join} [a cooking class] {at the community center} {near her home}',
          oneDay: '{a neighbor} invited her {to join} [a cooking class] {at the community center} {near her home}',
        }, 'grand5', null, 'wg_invite_to'),
        option('[volunteers]', 'ボランティアが家の片付けを手伝ってくれた', 'came to help で「手伝いに来た」。help 人 動詞の原形。', {
          then: '[volunteers] {from all over Japan} came {to help her} {clean up her land} and {repair her house}',
          oneDay: '[volunteers] {from all over Japan} came {to help her} {clean up her land} and {repair her house}',
        }, 'grand5', null, 'wg_infinitive_purpose'),
      ]),
      grand5: node('s7', '乗りこえ方', '乗りこえ方をどう書き出す？', 'どうやって乗りこえた？', [
        SUBJECT('She ...（主語から書き出す）', '人物を主語にして、乗りこえ方を書く', 'wg_and_but'),
        expr('beforeLong', 'Before long,', 'Before long, ＋文', '「まもなく」と、立ち直っていく様子を書く', 'wg_past_time'),
      ], [
        option('[teaches]', '料理が得意になり、今は子どもに教えている', 'be good at -ing で「〜するのが得意だ」。now で今の話へ移る。', {
          subject: '{She discovered} that {she was} {good at cooking,} and {now she} [teaches] {local children} {every weekend} {at the center}',
          beforeLong: '{she discovered} that {she was} {good at cooking,} and {now she} [teaches] {local children} {every weekend} {at the center}',
        }, { lesson: 'grandLesson' }, null, 'wg_and_but'),
        option('[rebuilt]', '少しずつ家を建て直し、今度はほかの被災者を手伝っている', 'little by little は「少しずつ」。who have lost their homes が people を説明する。', {
          subject: 'She [rebuilt] {her life} {little by little,} and {now she helps} {other people} {who have lost} {their homes}',
          beforeLong: 'she [rebuilt] {her life} {little by little,} and {now she helps} {other people} {who have lost} {their homes}',
        }, { lesson: 'grandLesson' }, null, 'wg_present_perfect'),
      ]),
      kellerLesson: node('lesson', '学んだこと', '学んだことをどう書き出す？', 'その人から学んだことを書こう', [
        expr('teaches', 'Her story teaches me', 'Her story teaches me ＋that 文', '「彼女の話は〜ということを教えてくれる」と、学んだことを示す', 'wg_give_oo'),
        expr('learned', 'From her life, I learned', 'From her life, I learned ＋that 文', '「彼女の人生から〜と学んだ」と、学んだことを示す', 'wg_past_time'),
      ], [
        option('[barriers]', '支えと強い意志があれば乗りこえられる', 'that seem impossible が barriers を説明する。teach 人 that ... で「人に〜と教える」。', {
          teaches: ['that {patient support} and {strong will} can overcome [barriers] that {seem impossible}', 'that {strong will} and {patient support} can overcome [barriers] that {seem impossible}'],
          learned: ['that {patient support} and {strong will} can overcome [barriers] that {seem impossible}', 'that {strong will} and {patient support} can overcome [barriers] that {seem impossible}'],
        }, { s2: 'keller1' }, null, 'wg_relative_clause'),
        option('[a teacher]', 'よい先生は人の人生を変えられる', 'who never gives up が teacher を説明する。gives の s は teacher に合わせる。', {
          teaches: 'that [a teacher] who {never gives up} can change {a person\'s whole life}',
          learned: 'that [a teacher] who {never gives up} can change {a person\'s whole life}',
        }, { s2: 'keller1' }, null, 'wg_relative_clause'),
      ]),
      grandLesson: node('lesson', '学んだこと', '学んだことをどう書き出す？', 'その人から学んだことを書こう', [
        expr('teaches', 'Her story teaches me', 'Her story teaches me ＋that 文', '「彼女の話は〜ということを教えてくれる」と、学んだことを示す', 'wg_give_oo'),
        expr('learned', 'From her life, I learned', 'From her life, I learned ＋that 文', '「彼女の人生から〜と学んだ」と、学んだことを示す', 'wg_past_time'),
      ], [
        option('[never too late]', 'やり直すのに遅すぎることはない', 'it is never too late to do で「〜するのに遅すぎることはない」。', {
          teaches: 'that {it is} [never too late] {to start} {a new chapter} {in life}',
          learned: 'that {it is} [never too late] {to start} {a new chapter} {in life}',
        }, { s2: 'grand1' }, null, 'wg_it_to'),
        option('[people around us]', 'まわりの人の支えで立ち直れる', 'help 人 動詞の原形。stand up again で「再び立ち上がる」。', {
          teaches: 'that [people around us] can help us {stand up again} {after a great loss}',
          learned: 'that [people around us] can help us {stand up again} {after a great loss}',
        }, { s2: 'grand1' }, null, 'wg_help_do'),
      ]),
    },
  }),

  theme({
    id: 'wt_1_young_politics',
    level: '1',
    genre: '原因と解決策を論じる',
    title: '若者が政治に関心を持たない理由と対策',
    emoji: '🗳️',
    scene: '政治は地域・学校・会社・政府などでの集団の意思決定で、暮らしに深く関わります。それでも日本の若者の多くは、政治を退屈で重いと感じたり、政府を信頼できなかったりして、関心を持たないと言われます。',
    question: 'What is one major reason for this, and what can be done to improve this situation?',
    task: '(1) 若者が政治に関心を持たない大きな理由を1つ、(2) それをふまえて若者が政治に参加するためにできることを、具体例を入れて120〜150語の英語で書く。',
    wordRange: [120, 150],
    rubric: ['大きな理由を1つ示した', '理由を具体例で説明した', '理由に合う対策を書いた', '対策の効果を書いた'],
    plans: [
      plan('理由→理由の説明→具体例→理由のまとめ→対策→対策のやり方→効果→締め', '理由を説明してから例で裏づけ、対策と効果で結ぶ', ['reason', 'explain', 'example', 'summary', 'measure', 'how', 'effect', 'close'], [
        'One major reason that young Japanese people are not interested in politics is that they do not see how it affects their daily lives. Politics often looks like a distant world of older politicians arguing on TV. For example, many students do not realize that decisions about school fees, bus fares, and part-time wages are all made through politics. As a result, voting seems meaningless to them because this connection is invisible. To improve this situation, schools should connect politics to issues students already care about. Students could research a local problem, such as the lack of safe bike lanes, and present a proposal to the city council. When they see their ideas being discussed by real decision-makers, they will understand that their voices matter. This experience would encourage them to vote and to stay involved.',
        'The main reason why young Japanese people are not interested in politics is that they do not see how it affects their daily lives. Indeed, news about politics is full of difficult words, so it is hard for young people to follow. For instance, few students think about why the tax on things they buy every day changes. In short, they feel that politics is someone else\'s problem. To solve this problem, the media should explain how each policy would change the lives of young people. For example, they could make short videos for social media, which young people check every day. Hopefully, through this experience, politics will feel real and close to their lives instead of distant. This experience would encourage them to vote and to stay involved.',
        'One major reason that young Japanese people are not interested in politics is that they believe one vote cannot change anything. In Japan, there are many more older people than young people, so young votes seem small. For example, the voter turnout of people in their twenties is often far lower than that of people in their sixties. This creates a cycle: young people do not vote, so politicians pay less attention to them. To improve this situation, the government should introduce online voting so that voting becomes easier for busy students. For example, if students could vote safely with a smartphone, they would not need to visit a polling station. As a result, such changes would help young people believe that they can make a difference. This would encourage them to vote and to stay involved.',
      ]),
      plan('理由→具体例→理由の説明→理由のまとめ→対策→対策のやり方→効果→締め', '具体例を先に出して読み手を引きつけ、そのあとで理由を説明する', ['reason', 'example', 'explain', 'summary', 'measure', 'how', 'effect', 'close'], [
        'One major reason that young Japanese people are not interested in politics is that they do not see how it affects their daily lives. For example, many students do not realize that decisions about school fees, bus fares, and part-time wages are all made through politics. Politics often looks like a distant world of older politicians arguing on TV. As a result, voting seems meaningless to them because this connection is invisible. To improve this situation, schools should connect politics to issues students already care about. Students could research a local problem, such as the lack of safe bike lanes, and present a proposal to the city council. When they see their ideas being discussed by real decision-makers, they will understand that their voices matter. This experience would encourage them to vote and to stay involved.',
        'The main reason why young Japanese people are not interested in politics is that they do not see how it affects their daily lives. For instance, few students think about why the tax on things they buy every day changes. Indeed, news about politics is full of difficult words, so it is hard for young people to follow. In short, they feel that politics is someone else\'s problem. To solve this problem, the media should explain how each policy would change the lives of young people. For example, they could make short videos for social media, which young people check every day. Hopefully, through this experience, politics will feel real and close to their lives instead of distant. This experience would encourage them to vote and to stay involved.',
        'One major reason that young Japanese people are not interested in politics is that they believe one vote cannot change anything. For example, the voter turnout of people in their twenties is often far lower than that of people in their sixties. In Japan, there are many more older people than young people, so young votes seem small. This creates a cycle: young people do not vote, so politicians pay less attention to them. To improve this situation, the government should introduce online voting so that voting becomes easier for busy students. For example, if students could vote safely with a smartphone, they would not need to visit a polling station. As a result, such changes would help young people believe that they can make a difference. This would encourage them to vote and to stay involved.',
      ]),
    ],
    start: 'reason',
    nodes: {
      reason: node('reason', '理由', '理由をどう書き出す？', '大きな理由を1つ選ぼう', [
        SUBJECT('One major reason ...（主語から書き出す）', '「大きな理由の1つは」と、理由から書き出す', 'wg_reason_is_that'),
        expr('main', 'The main reason why', 'The main reason why ＋文 is that ＋文', '「〜のいちばんの理由は」と、理由から書き出す', 'wg_reason_is_that'),
      ], [
        option('[their daily lives]', '政治が自分の暮らしにどう関わるか見えない', 'The reason is that ... で「理由は〜ということだ」。how it affects ... は see の目的語。', {
          subject: '{One major reason} that {young Japanese people} {are not interested} {in politics} {is that} they {do not see} {how it affects} [their daily lives]',
          main: '{young Japanese people} {are not interested} {in politics} {is that} they {do not see} {how it affects} [their daily lives]',
        }, { explain: 'r1', example: 'r2' }, null, 'wg_reason_is_that'),
        option('[change anything]', '自分の一票では何も変わらないと思っている', 'is that 節の中に believe の that 節が入る（that は省略）。', {
          subject: '{One major reason} that {young Japanese people} {are not interested} {in politics} {is that} {they believe} {one vote} cannot [change anything]',
          main: '{young Japanese people} {are not interested} {in politics} {is that} {they believe} {one vote} cannot [change anything]',
        }, { explain: 'v1', example: 'v2' }, null, 'wg_reason_is_that'),
      ]),
      r1: node('explain', '理由の説明', '理由の説明をどう書き出す？', '理由を説明しよう', [
        SUBJECT('〈政治・ニュース〉 ...（主語から書き出す）', '政治やニュースを主語にして、理由をくわしく言う', 'wg_simple_present'),
        expr('indeed', 'Indeed,', 'Indeed, ＋文', '「実際」と、前の文を裏づける', 'wg_evidence'),
      ], [
        option('[a distant world]', '政治はテレビで年配の政治家が言い争う遠い世界に見える', 'look like A で「Aのように見える」。politicians arguing の arguing は politicians を説明する。', {
          subject: 'Politics often looks like [a distant world] of older politicians arguing on TV',
          indeed: 'politics often looks like [a distant world] of older politicians arguing on TV',
        }, { example: 'r2', summary: 'r3' }, null, 'wg_look_adj'),
        option('[difficult words]', 'ニュースは難しい言葉が多く分かりにくい', 'it is hard for 人 to do で「人が〜するのは難しい」。be full of A で「Aでいっぱいだ」。', {
          subject: '{News about politics} is {full of} [difficult words], so it is hard {for young people} {to follow}',
          indeed: '{news about politics} is {full of} [difficult words], so it is hard {for young people} {to follow}',
        }, { example: 'r2', summary: 'r3' }, null, 'wg_it_to'),
      ]),
      r2: node('example', '具体例', '具体例をどう書き出す？', '具体例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[school fees]', '学費・運賃・時給も政治で決まると気づいていない', 'are made は受け身。decisions が主語なので are。', {
          example: ['{many students} {do not realize} that {decisions about} [school fees], {bus fares,} and {part-time wages} {are all made} {through politics}', '{many students} {do not realize} that {decisions about} {bus fares,} [school fees], and {part-time wages} {are all made} {through politics}'],
          instance: ['{many students} {do not realize} that {decisions about} [school fees], {bus fares,} and {part-time wages} {are all made} {through politics}', '{many students} {do not realize} that {decisions about} {bus fares,} [school fees], and {part-time wages} {are all made} {through politics}'],
        }, { summary: 'r3', explain: 'r1' }, null, 'wg_passive'),
        option('[the tax]', '買い物の消費税も政治で決まる', 'why the tax ... changes で「なぜ税が変わるのか」。few は「ほとんどいない」。', {
          example: '{few students} {think about} why [the tax] {on things} {they buy} {every day} changes',
          instance: '{few students} {think about} why [the tax] {on things} {they buy} {every day} changes',
        }, { summary: 'r3', explain: 'r1' }, null, 'wg_indirect_question'),
      ]),
      r3: node('summary', '理由のまとめ', '理由のまとめをどう書き出す？', '理由をまとめよう', [
        AS_A_RESULT,
        IN_SHORT,
      ], [
        option('[meaningless]', 'つながりが見えないので投票は無意味に思える', 'because の後ろに主語と動詞。invisible は「目に見えない」。', {
          result: '{voting} seems [meaningless] {to them} because {this connection} {is invisible}',
          short: '{voting} seems [meaningless] {to them} because {this connection} {is invisible}',
        }, 'r4', null, 'wg_because'),
        option('[someone else\'s problem]', '政治はほかの人の問題だと感じる', 'someone else\'s で「だれかほかの人の」。', {
          result: 'they feel that politics is [someone else\'s problem]',
          short: 'they feel that politics is [someone else\'s problem]',
        }, 'r4', null, 'wg_reason_result'),
      ]),
      r4: node('measure', '対策', '対策をどう書き出す？', '理由に合う対策を選ぼう', [
        expr('improve', 'To improve this situation,', 'To improve this situation, ＋文', '「この状況をよくするために」と、対策を書き出す', 'wg_infinitive_purpose'),
        expr('solve', 'To solve this problem,', 'To solve this problem, ＋文', '「この問題を解決するために」と、対策を書き出す', 'wg_infinitive_purpose'),
      ], [
        option('[issues students already care about]', '学校で、生徒が関心のある問題と政治を結びつける', 'To improve ... は目的。issues students care about で「生徒が気にかける問題」。', {
          improve: 'schools should connect politics to [issues students already care about]',
          solve: 'schools should connect politics to [issues students already care about]',
        }, 'r5', null, 'wg_infinitive_purpose'),
        option('[explain]', '報道が若者の暮らしへの影響を説明する', 'how each policy would change ... は explain の目的語。', {
          improve: '{the media} should [explain] how {each policy} would change {the lives of young people}',
          solve: '{the media} should [explain] how {each policy} would change {the lives of young people}',
        }, 'r5b', null, 'wg_infinitive_purpose'),
      ]),
      r5: node('how', '対策のやり方', '対策のやり方をどう書き出す？', '具体的なやり方を書こう', [
        SUBJECT('Students could ...（主語から書き出す）', '生徒を主語にして、could で「〜できるだろう」とやり方を言う', 'wg_would'),
        expr('specifically', 'Specifically,', 'Specifically, ＋文', '「具体的には」と、やり方の中身を示す', 'wg_would'),
      ], [
        option('[the city council]', '地域の問題を調べて市議会に提案する', 'such as A で「Aのような」。and で research と present を並べる。', {
          subject: 'Students could research {a local problem,} {such as} {the lack of safe bike lanes,} and present {a proposal} {to} [the city council]',
          specifically: 'students could research {a local problem,} {such as} {the lack of safe bike lanes,} and present {a proposal} {to} [the city council]',
        }, 'r6', null, 'wg_example'),
        option('[mock elections]', '本物の候補者の公約で模擬選挙をする', 'using ... は「〜を使って」。mock election は「模擬選挙」。', {
          subject: 'Students could hold [mock elections] using {the real promises} {of local candidates} and then {discuss the results}',
          specifically: 'students could hold [mock elections] using {the real promises} {of local candidates} and then {discuss the results}',
        }, 'r6', null, 'wg_participle'),
      ]),
      r5b: node('how', '対策のやり方', '対策のやり方をどう書き出す？', '具体的なやり方を書こう', [
        FOR_INSTANCE,
        FOR_EXAMPLE,
      ], [
        option('[short videos]', '若者がよく見る短い動画で伝える', ', which が social media を説明する。For instance, は For example, と同じ。', {
          instance: 'they could make [short videos] {for social media,} which {young people} check {every day}',
          example: 'they could make [short videos] {for social media,} which {young people} check {every day}',
        }, 'r6', null, 'wg_relative_clause'),
        option('[part-time workers]', 'アルバイトの人の目線で説明する', 'how a new law would affect ... は show の目的語。', {
          instance: 'they could show how {a new law} {would affect} [part-time workers] {and students}',
          example: 'they could show how {a new law} {would affect} [part-time workers] {and students}',
        }, 'r6', null, 'wg_indirect_question'),
      ]),
      r6: node('effect', '効果', '効果をどう書き出す？', '対策の効果を書こう', [
        SUBJECT('〈時・経験〉 ...（そのまま書き出す）', 'やり方の先にある効果を、そのまま書く', 'wg_when_clause'),
        expr('hopefully', 'Hopefully,', 'Hopefully, ＋文', '「うまくいけば」と、期待する効果を言う', 'wg_future_plan'),
      ], [
        option('[their voices matter]', '自分の意見が大事だと分かる', 'see A being discussed で「Aが話し合われているのを見る」。matter は「重要だ」という動詞。', {
          subject: 'When they see {their ideas} {being discussed} {by real decision-makers,} they will understand that [their voices matter]',
          hopefully: 'when they see {their ideas} {being discussed} {by real decision-makers,} they will understand that [their voices matter]',
        }, 'r7', null, 'wg_see_ing'),
        option('[real]', '政治が身近なものに感じられる', 'feel + 形容詞 で「〜に感じられる」。close to A で「Aに近い」。', {
          subject: '{Through this experience,} politics will feel [real] and {close to their lives} {instead of distant}',
          hopefully: '{through this experience,} politics will feel [real] and {close to their lives} {instead of distant}',
        }, 'r7', null, 'wg_feeling'),
      ]),
      r7: node('close', '締め', '締めをどう書き出す？', '最後の一文を選ぼう', [
        SUBJECT('〈経験・関心〉 ...（主語から書き出す）', '最後の一文を、そのまま書いて締める', 'wg_conclusion'),
        THUS,
      ], [
        option('[stay involved]', '投票し、関わり続けるようになる', 'encourage 人 to do で「人に〜するよう促す」。stay involved で「関わり続ける」。', {
          subject: 'This experience would encourage them to vote and to [stay involved]',
          thus: 'this experience would encourage them to vote and to [stay involved]',
        }, null, null, 'wg_encourage_to'),
        option('[the first step]', '関心を持つことが参加への第一歩', 'the first step toward A で「Aへの第一歩」。', {
          subject: 'Interest is [the first step] {toward participation,} and schools can help {young people} {take it}',
          thus: 'interest is [the first step] {toward participation,} and schools can help {young people} {take it}',
        }, null, null, 'wg_conclusion'),
      ]),
      v1: node('explain', '理由の説明', '理由の説明をどう書き出す？', '理由を説明しよう', [
        SUBJECT('〈場所・人〉 ...（そのまま書き出す）', '日本の事情を、そのまま書いて理由をくわしく言う', 'wg_simple_present'),
        IN_FACT,
      ], [
        option('[older people]', '高齢者の数が多く、若者の票は少なく見える', 'many more A than B で「BよりずっとたくさんのA」。', {
          subject: '{In Japan,} {there are} {many more} [older people] than {young people,} so {young votes} seem small',
          inFact: '{In Japan,} {there are} {many more} [older people] than {young people,} so {young votes} seem small',
        }, { example: 'v2', summary: 'v3' }, null, 'wg_there_is'),
        option('[promises]', '選挙の約束が守られないのを見てきた', 'promises made ... and forgotten で「されて忘れられた約束」（過去分詞が promises を説明する）。', {
          subject: 'They {have seen} many [promises] {made during elections} and then forgotten {after the votes} {were counted}',
          inFact: 'they {have seen} many [promises] {made during elections} and then forgotten {after the votes} {were counted}',
        }, { example: 'v2', summary: 'v3' }, null, 'wg_present_perfect'),
      ]),
      v2: node('example', '具体例', '具体例をどう書き出す？', '具体例を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[turnout]', '若者の投票率は高齢者の半分ほどのこともある', 'that of A は前の名詞（turnout）のくり返しを避ける形。far は比較級を強める。', {
          example: '{the voter} [turnout] {of people} {in their twenties} is often {far lower than} {that of people} {in their sixties}',
          instance: '{the voter} [turnout] {of people} {in their twenties} is often {far lower than} {that of people} {in their sixties}',
        }, { summary: 'v3', explain: 'v1' }, null, 'wg_that_of'),
        option('[pensions]', '政治家は年金の話ばかりする', 'but rarely about ... で talk の後ろを省いて並べる。pension は「年金」。', {
          example: 'politicians often {talk about} [pensions] but rarely {about the costs} {of university} {or child care}',
          instance: 'politicians often {talk about} [pensions] but rarely {about the costs} {of university} {or child care}',
        }, { summary: 'v3', explain: 'v1' }, null, 'wg_and_but'),
      ]),
      v3: node('summary', '理由のまとめ', '理由のまとめをどう書き出す？', '理由をまとめよう', [
        SUBJECT('〈こと・人〉 ...（主語から書き出す）', '前のことのまとめを、そのまま書く', 'wg_reason_result'),
        IN_SHORT,
      ], [
        option('[a cycle]', '若者が投票しないので若者向けの政策が減る悪い循環', 'コロンの後ろで a cycle の中身を説明する。pay attention to A で「Aに注意を払う」。', {
          subject: 'This creates [a cycle]: {young people} {do not vote,} so politicians {pay less attention} {to them}',
          short: 'this creates [a cycle]: {young people} {do not vote,} so politicians {pay less attention} {to them}',
        }, 'v4', null, 'wg_reason_result'),
        option('[powerless]', '若者は無力だと感じている', 'feel + 形容詞。powerless は「無力な」。', {
          subject: '{Many young people} feel [powerless] and decide {not to vote} {at all}',
          short: '{many young people} feel [powerless] and decide {not to vote} {at all}',
        }, 'v4', null, 'wg_reason_result'),
      ]),
      v4: node('measure', '対策', '対策をどう書き出す？', '理由に合う対策を選ぼう', [
        expr('improve', 'To improve this situation,', 'To improve this situation, ＋文', '「この状況をよくするために」と、対策を書き出す', 'wg_infinitive_purpose'),
        expr('solve', 'To solve this problem,', 'To solve this problem, ＋文', '「この問題を解決するために」と、対策を書き出す', 'wg_infinitive_purpose'),
      ], [
        option('[online voting]', 'ネット投票で投票を楽にする', 'so that ... で「〜するように」。introduce は「導入する」。', {
          improve: '{the government} should introduce [online voting] {so that} voting becomes easier {for busy students}',
          solve: '{the government} should introduce [online voting] {so that} voting becomes easier {for busy students}',
        }, 'v5', null, 'wg_so_that'),
        option('[real results]', '若者の声で実際に変わった例を見せる', 'that came from ... が results を説明する。', {
          improve: '{local governments} should show [real results] that {came from} {young people\'s opinions}',
          solve: '{local governments} should show [real results] that {came from} {young people\'s opinions}',
        }, 'v5', null, 'wg_relative_clause'),
      ]),
      v5: node('how', '対策のやり方', '対策のやり方をどう書き出す？', '具体的なやり方を書こう', [
        FOR_EXAMPLE,
        FOR_INSTANCE,
      ], [
        option('[a smartphone]', 'スマホで安全に投票できる仕組み', 'If + 過去形, would ... は今の事実と違う仮定（仮定法過去）。polling station は「投票所」。', {
          example: 'if students could {vote safely} {with} [a smartphone], they {would not need} {to visit} {a polling station}',
          instance: 'if students could {vote safely} {with} [a smartphone], they {would not need} {to visit} {a polling station}',
        }, 'v6', null, 'wg_subjunctive'),
        option('[a skate park]', '中高生の意見で公園にスケート場ができた例', 'lead to A で「Aにつながる」。how ... led to は share の目的語。', {
          example: '{a city} could share how {a request} {from high school students} {led to} [a skate park] {in a public park}',
          instance: '{a city} could share how {a request} {from high school students} {led to} [a skate park] {in a public park}',
        }, 'v6', null, 'wg_indirect_question'),
      ]),
      v6: node('effect', '効果', '効果をどう書き出す？', '対策の効果を書こう', [
        AS_A_RESULT,
        expr('inTime', 'In time,', 'In time, ＋文', '「やがて」と、時間がたってからの効果を言う', 'wg_would'),
      ], [
        option('[make a difference]', '一票でも変えられると信じられる', 'help 人 動詞の原形。make a difference で「変化を生む」。', {
          result: 'such changes would help young people believe that they can [make a difference]',
          inTime: 'such changes would help young people believe that they can [make a difference]',
        }, 'v7', null, 'wg_help_do'),
        option('[politicians]', '政治家も若者の声を聞くようになる', 'would は「（そうなれば）〜するだろう」。start -ing で「〜し始める」。', {
          result: ['[politicians] would start listening {to young people} seriously and {making policies} {for them}', '[politicians] would start listening seriously {to young people} and {making policies} {for them}'],
          inTime: ['[politicians] would start listening {to young people} seriously and {making policies} {for them}', '[politicians] would start listening seriously {to young people} and {making policies} {for them}'],
        }, 'v7', null, 'wg_would'),
      ]),
      v7: node('close', '締め', '締めをどう書き出す？', '最後の一文を選ぼう', [
        SUBJECT('〈こと・人〉 ...（主語から書き出す）', '最後の一文を、そのまま書いて締める', 'wg_conclusion'),
        IN_CONCLUSION,
      ], [
        option('[stay involved]', '投票し、関わり続けるようになる', 'encourage 人 to do で「人に〜するよう促す」。', {
          subject: 'This would encourage them to vote and to [stay involved]',
          conclusion: 'this would encourage them to vote and to [stay involved]',
        }, null, null, 'wg_encourage_to'),
        option('[the future]', '若者の参加が国の未来を形づくる', 'the future these decisions create で「これらの決定が生む未来」。After all は「結局のところ」。', {
          subject: '{Young people} are {the ones} who {will live with} [the future] {these decisions create}',
          conclusion: '{young people} are {the ones} who {will live with} [the future] {these decisions create}',
        }, null, null, 'wg_contact_clause'),
      ]),
    },
  }),

  theme({
    id: 'wt_1_business_npo',
    level: '1',
    genre: '構想を説明する',
    title: '始めたい事業かNPO',
    emoji: '🌱',
    scene: '事業かNPO（非営利団体）を始めるとしたら、何を始めたいか、なぜそれが必要だと思うかを書きます。事業かNPOのどちらか一方だけについて書きます。',
    question: 'Imagine you are to start a business or an NPO (non-profit organization). What do you want to start? Why do you think there is a need to start this business or NPO?',
    task: '事業かNPOのどちらか一方だけについて、何を始めたいか、なぜ必要かを、導入・本論・結論のある120〜150語の英語で書く。',
    wordRange: [120, 150],
    rubric: ['事業かNPOかと中身を示した', 'なぜ必要かを説明した', '具体的な活動と例を書いた', '結論でまとめた'],
    plans: [
      plan('始めるもの→必要な理由1→必要な理由2→活動→くふう→よさ→結論', '必要な理由と活動を書き、問題を防ぐくふうのあとによさを示して結ぶ', ['kind', 'need1', 'need2', 'activity', 'idea', 'merit', 'close'], [
        'If I could start an NPO, I would create one that matches elderly people living alone with university students who need cheap housing. In many Japanese cities, the number of older people living by themselves is increasing, and some of them rarely talk to anyone for days. At the same time, students who move to cities often struggle with high rents and living costs. My NPO would connect these two groups. A student would live in a spare room for a low rent and, in return, spend time with the owner by eating dinner together. The NPO would carefully interview both sides and visit regularly to prevent problems. This idea solves two problems at once without large costs for local governments. In conclusion, I believe this NPO is needed because it turns loneliness and high rents into a chance for mutual support.',
        'Suppose I could start an NPO, I would create one that matches elderly people living alone with university students who need cheap housing. First, many older people who live alone feel lonely and find it hard to ask for help. Meanwhile, many students work at part-time jobs to pay their rent and have little time to study. Specifically, my NPO would connect these two groups. Students would visit older people once a week as talk partners and receive help with their rent from the NPO in return. Also, before they start, both sides would sign a contract that lists clear rules. It makes good use of empty rooms that already exist. In short, an NPO that brings different generations together is needed in our aging society.',
        'If I could start a business, I would create a service that delivers vegetables from local farms to school kitchens. Many farmers cannot sell vegetables that are slightly damaged or the wrong shape, so a lot of good food is thrown away. At the same time, many children do not know where their food comes from or who grows it. My company would buy these vegetables at a fair price from nearby farms and deliver them to schools every morning. Farmers would also visit classrooms to talk about how they grow the vegetables in each season. This business would solve several problems at once while keeping costs low for schools and families. In conclusion, I believe this business is needed because it supports the community as a whole, from farms to classrooms.',
      ]),
      plan('始めるもの→必要な理由1→必要な理由2→活動→よさ→くふう→結論', '活動のよさを先に示し、最後に問題を防ぐくふうを書いてから結ぶ', ['kind', 'need1', 'need2', 'activity', 'merit', 'idea', 'close'], [
        'If I could start an NPO, I would create one that matches elderly people living alone with university students who need cheap housing. In many Japanese cities, the number of older people living by themselves is increasing, and some of them rarely talk to anyone for days. At the same time, students who move to cities often struggle with high rents and living costs. My NPO would connect these two groups. A student would live in a spare room for a low rent and, in return, spend time with the owner by eating dinner together. This idea solves two problems at once without large costs for local governments. The NPO would carefully interview both sides and visit regularly to prevent problems. In conclusion, I believe this NPO is needed because it turns loneliness and high rents into a chance for mutual support.',
        'Suppose I could start an NPO, I would create one that matches elderly people living alone with university students who need cheap housing. First, many older people who live alone feel lonely and find it hard to ask for help. Meanwhile, many students work at part-time jobs to pay their rent and have little time to study. Specifically, my NPO would connect these two groups. Students would visit older people once a week as talk partners and receive help with their rent from the NPO in return. Also, it makes good use of empty rooms that already exist. Before they start, both sides would sign a contract that lists clear rules. In short, an NPO that brings different generations together is needed in our aging society.',
        'If I could start a business, I would create a service that delivers vegetables from local farms to school kitchens. Many farmers cannot sell vegetables that are slightly damaged or the wrong shape, so a lot of good food is thrown away. At the same time, many children do not know where their food comes from or who grows it. My company would buy these vegetables at a fair price from nearby farms and deliver them to schools every morning. This business would solve several problems at once while keeping costs low for schools and families. Farmers would also visit classrooms to talk about how they grow the vegetables in each season. In conclusion, I believe this business is needed because it supports the community as a whole, from farms to classrooms.',
      ]),
    ],
    start: 'kind',
    nodes: {
      kind: node('kind', '始めるもの', '始めるものをどう書き出す？', '事業かNPOか、何を始める？', [
        expr('could', 'If I could start', 'If I could start ＋名詞, I would ...', '「もし〜を始められるなら」と、仮定から書き出す', 'wg_subjunctive'),
        expr('suppose', 'Suppose I could start', 'Suppose I could start ＋名詞, I would ...', '「〜を始められるとしたら」と、仮定から書き出す', 'wg_subjunctive'),
      ], [
        option('[an NPO]', '一人暮らしの高齢者と学生を結ぶNPO', 'If I could ..., I would ... は仮定法過去。match A with B で「AとBを組み合わせる」。', {
          could: '[an NPO], {I would create one} that matches {elderly people living alone} {with university students} {who need} {cheap housing}',
          suppose: '[an NPO], {I would create one} that matches {elderly people living alone} {with university students} {who need} {cheap housing}',
        }, 'npo1', null, 'wg_subjunctive'),
        option('[a business]', '地元の野菜を学校給食に届ける事業', 'If I could ..., I would ... は仮定法過去。deliver A to B で「AをBへ届ける」。', {
          could: '[a business], {I would create} {a service} that {delivers vegetables} {from local farms} {to school kitchens}',
          suppose: '[a business], {I would create} {a service} that {delivers vegetables} {from local farms} {to school kitchens}',
        }, 'biz1', null, 'wg_subjunctive'),
      ]),
      npo1: node('need1', '必要な理由1', '必要な理由1をどう書き出す？', '1つ目の背景を書こう', [
        SUBJECT('〈町・人〉 ...（そのまま書き出す）', '今の事情を、そのまま書いて必要な理由を示す', 'wg_number_of'),
        FIRST,
      ], [
        option('[living by themselves]', '一人暮らしの高齢者が増え、何日もだれとも話さない人もいる', 'the number of A は単数扱いで is increasing。living by themselves が people を説明する。', {
          subject: '{In many Japanese cities,} {the number of older people} [living by themselves] {is increasing,} and {some of them} rarely {talk to anyone} {for days}',
          first: '{in many Japanese cities,} {the number of older people} [living by themselves] {is increasing,} and {some of them} rarely {talk to anyone} {for days}',
        }, 'npo2', null, 'wg_number_of'),
        option('[lonely]', '一人暮らしの高齢者はさびしく、助けを求めにくい', 'find it hard to do で「〜するのを難しいと思う」。', {
          subject: '{Many older people} who {live alone} feel [lonely] and find it hard {to ask for help}',
          first: '{many older people} who {live alone} feel [lonely] and find it hard {to ask for help}',
        }, 'npo2', null, 'wg_make_it_to'),
      ]),
      npo2: node('need2', '必要な理由2', '必要な理由2をどう書き出す？', 'もう1つの背景を書こう', [
        expr('same', 'At the same time,', 'At the same time, ＋文', '「同時に」と、もう1つの事情を並べる', 'wg_contrast'),
        expr('meanwhile', 'Meanwhile,', 'Meanwhile, ＋文', '「一方で」と、別の人たちの事情を並べる', 'wg_contrast'),
      ], [
        option('[high rents]', '都会に出る学生は高い家賃に苦しむ', 'who move to cities が students を説明する。struggle with A で「Aに苦しむ」。', {
          same: 'students who {move to cities} often {struggle with} [high rents] {and living costs}',
          meanwhile: 'students who {move to cities} often {struggle with} [high rents] {and living costs}',
        }, 'npo3', null, 'wg_relative_clause'),
        option('[part-time jobs]', '学生は家賃のためにアルバイトを増やし勉強時間が減る', 'to pay は目的。little time to study で「勉強する時間がほとんどない」。', {
          same: '{many students} {work} {at} [part-time jobs] {to pay their rent} and have {little time to study}',
          meanwhile: '{many students} {work} {at} [part-time jobs] {to pay their rent} and have {little time to study}',
        }, 'npo3', null, 'wg_infinitive_purpose'),
      ]),
      npo3: node('activity', '活動', '活動をどう書き出す？', '具体的な活動を書こう', [
        SUBJECT('My NPO would ...（主語から書き出す）', '自分の団体を主語にして、would で活動を言う', 'wg_would'),
        expr('specifically', 'Specifically,', 'Specifically, ＋文', '「具体的には」と、活動の中身を示す', 'wg_would'),
      ], [
        option('[a spare room]', '学生が空き部屋に安く住み、代わりに家主と時間を過ごす', 'in return は「お返しに」。by eating ... or helping ... で「〜することによって」。', {
          subject: '{My NPO would connect these two groups.} {A student would live} {in} [a spare room] {for a low rent} and, {in return,} {spend time} {with the owner} {by eating dinner together}',
          specifically: '{my NPO would connect these two groups.} {A student would live} {in} [a spare room] {for a low rent} and, {in return,} {spend time} {with the owner} {by eating dinner together}',
        }, { idea: 'npo4', merit: 'npo5' }, null, 'wg_by_ing'),
        option('[talk partners]', '学生が週に一度話し相手になり、家賃の補助を受ける', 'as A で「Aとして」。receive help with A で「Aの援助を受ける」。', {
          subject: '{My NPO would connect these two groups.} {Students would visit} {older people} {once a week} {as} [talk partners] and {receive help} {with their rent} {from the NPO in return}',
          specifically: '{my NPO would connect these two groups.} {Students would visit} {older people} {once a week} {as} [talk partners] and {receive help} {with their rent} {from the NPO in return}',
        }, { idea: 'npo4', merit: 'npo5' }, null, 'wg_and_but'),
      ]),
      npo4: node('idea', 'くふう', 'くふうをどう書き出す？', '問題を防ぐくふうを書こう', [
        SUBJECT('〈団体・両者〉 ...（主語から書き出す）', '問題を防ぐくふうを、そのまま書く', 'wg_would'),
        ALSO,
      ], [
        option('[prevent problems]', '両方に面接し、定期的に訪ねて問題を防ぐ', 'to prevent は目的「防ぐために」。regularly は「定期的に」。', {
          subject: ['The NPO would carefully interview {both sides} and {visit regularly} to [prevent problems]', 'The NPO would interview {both sides} carefully and {visit regularly} to [prevent problems]'],
          also: ['the NPO would carefully interview {both sides} and {visit regularly} to [prevent problems]', 'the NPO would interview {both sides} carefully and {visit regularly} to [prevent problems]'],
        }, { merit: 'npo5', close: 'npoEnd' }, null, 'wg_infinitive_purpose'),
        option('[a contract]', '始める前に約束を文書で交わす', 'that lists ... が contract を説明する。Before の中は現在形。', {
          subject: '{Before they start,} {both sides} would sign [a contract] that {lists clear rules}',
          also: '{before they start,} {both sides} would sign [a contract] that {lists clear rules}',
        }, { merit: 'npo5', close: 'npoEnd' }, null, 'wg_relative_clause'),
      ]),
      npo5: node('merit', 'よさ', 'よさをどう書き出す？', 'この案のよさを書こう', [
        SUBJECT('〈考え・それ〉 ...（主語から書き出す）', 'この活動のよさを、そのまま書く', 'wg_simple_present'),
        ALSO,
      ], [
        option('[two problems]', '大きな費用なしに2つの問題を同時に解決する', 'at once で「同時に」。without A で「Aなしに」。', {
          subject: 'This idea solves [two problems] at once without large costs {for local governments}',
          also: 'this idea solves [two problems] at once without large costs {for local governments}',
        }, { close: 'npoEnd', idea: 'npo4' }, null, 'wg_simple_present'),
        option('[empty rooms]', 'すでにある空き部屋を使える', 'make good use of A で「Aをうまく使う」。that already exist が rooms を説明する。', {
          subject: 'It makes {good use} of [empty rooms] that {already exist}',
          also: 'it makes {good use} of [empty rooms] that {already exist}',
        }, { close: 'npoEnd', idea: 'npo4' }, null, 'wg_relative_clause'),
      ]),
      npoEnd: node('close', '結論', '結論をどう書き出す？', '結論でまとめよう', [
        IN_CONCLUSION,
        IN_SHORT,
      ], [
        option('[mutual support]', '孤独と高い家賃を支え合いの機会に変える', 'turn A into B で「AをBに変える」。mutual support は「支え合い」。', {
          conclusion: 'I believe {this NPO} {is needed} because it turns {loneliness and high rents} {into a chance} {for} [mutual support]',
          short: 'I believe {this NPO} {is needed} because it turns {loneliness and high rents} {into a chance} {for} [mutual support]',
        }, null, null, 'wg_conclusion'),
        option('[different generations]', '世代をつなぐNPOは社会に必要', 'bring A together で「Aを結びつける」。aging society は「高齢化社会」。', {
          conclusion: '{an NPO} that brings [different generations] together {is needed} {in our aging society}',
          short: '{an NPO} that brings [different generations] together {is needed} {in our aging society}',
        }, null, null, 'wg_conclusion'),
      ]),
      biz1: node('need1', '必要な理由1', '必要な理由1をどう書き出す？', '1つ目の背景を書こう', [
        SUBJECT('〈農家・給食室〉 ...（主語から書き出す）', '今の事情を、そのまま書いて必要な理由を示す', 'wg_reason_result'),
        FIRST,
      ], [
        option('[cannot sell]', '形が悪いだけで売れない野菜が多い', 'is thrown away は受け身。the wrong shape は「（売るには）ふさわしくない形」。', {
          subject: '{Many farmers} [cannot sell] vegetables that are {slightly damaged} {or the wrong shape,} so {a lot of good food} {is thrown away}',
          first: '{many farmers} [cannot sell] vegetables that are {slightly damaged} {or the wrong shape,} so {a lot of good food} {is thrown away}',
        }, 'biz2', null, 'wg_passive'),
        option('[imported]', '給食の材料の多くが輸入品', 'imported は「輸入された」。easier to get で「手に入りやすい」。', {
          subject: '{Many school kitchens} use [imported] food because it is {cheaper and easier} {to get} {in large amounts}',
          first: '{many school kitchens} use [imported] food because it is {cheaper and easier} {to get} {in large amounts}',
        }, 'biz2', null, 'wg_because'),
      ]),
      biz2: node('need2', '必要な理由2', '必要な理由2をどう書き出す？', 'もう1つの背景を書こう', [
        expr('same', 'At the same time,', 'At the same time, ＋文', '「同時に」と、もう1つの事情を並べる', 'wg_contrast'),
        expr('meanwhile', 'Meanwhile,', 'Meanwhile, ＋文', '「一方で」と、別の人たちの事情を並べる', 'wg_contrast'),
      ], [
        option('[where their food comes from]', '子どもは食べ物がどこから来るか知らない', 'where their food comes from で「食べ物がどこから来るか」。疑問文の語順にしない。', {
          same: '{many children} {do not know} [where their food comes from] or {who grows it}',
          meanwhile: '{many children} {do not know} [where their food comes from] or {who grows it}',
        }, 'biz3', null, 'wg_indirect_question'),
        option('[farmers are aging]', '農家は高齢化し、後継ぎが少ない', 'are aging は進行形「高齢化している」。take over A で「Aを引き継ぐ」。', {
          same: '[farmers are aging], and {few young people} want {to take over} {their farms} {in the future}',
          meanwhile: '[farmers are aging], and {few young people} want {to take over} {their farms} {in the future}',
        }, 'biz3', null, 'wg_and_but'),
      ]),
      biz3: node('activity', '活動', '活動をどう書き出す？', '具体的な活動を書こう', [
        SUBJECT('My company would ...（主語から書き出す）', '自分の会社を主語にして、would で活動を言う', 'wg_would'),
        expr('specifically', 'Specifically,', 'Specifically, ＋文', '「具体的には」と、活動の中身を示す', 'wg_would'),
      ], [
        option('[a fair price]', '近くの農家から適正な値段で買い、毎朝学校へ届ける', 'at a fair price で「適正な値段で」。and で buy と deliver を並べる。', {
          subject: ['{My company} would buy {these vegetables} {at} [a fair price] {from nearby farms} and {deliver them} {to schools} {every morning}', '{My company} would buy {these vegetables} {from nearby farms} {at} [a fair price] and {deliver them} {to schools} {every morning}'],
          specifically: ['{my company} would buy {these vegetables} {at} [a fair price] {from nearby farms} and {deliver them} {to schools} {every morning}', '{my company} would buy {these vegetables} {from nearby farms} {at} [a fair price] and {deliver them} {to schools} {every morning}'],
        }, { idea: 'biz4', merit: 'biz5' }, null, 'wg_and_but'),
        option('[an online system]', 'ネットの仕組みで農家と学校を直接つなぐ', 'let A 動詞の原形 で「Aに〜させる」。directly は「直接」。', {
          subject: '{My company} would build [an online system] that lets {farmers and school cooks} {trade directly} {with each other} {every week}',
          specifically: '{my company} would build [an online system] that lets {farmers and school cooks} {trade directly} {with each other} {every week}',
        }, { idea: 'biz4', merit: 'biz5' }, null, 'wg_let_do'),
      ]),
      biz4: node('idea', 'くふう', 'くふうをどう書き出す？', '学びにつなげるくふうを書こう', [
        SUBJECT('〈農家・献立〉 ...（主語から書き出す）', 'くふうを、そのまま書く', 'wg_would'),
        expr('partOf', 'As part of the service,', 'As part of the service, ＋文', '「サービスの一部として」と、くふうを書き出す', 'wg_would'),
      ], [
        option('[visit classrooms]', '農家が教室を訪ね野菜の育て方を話す', 'to talk は目的。how they grow ... は about の目的語。', {
          subject: 'Farmers would also [visit classrooms] {to talk about} how they grow {the vegetables} {in each season}',
          partOf: 'farmers would also [visit classrooms] {to talk about} how they grow {the vegetables} {in each season}',
        }, { merit: 'biz5', close: 'bizEnd' }, null, 'wg_infinitive_purpose'),
        option('[the farm\'s name]', '献立に農家の名前をのせる', 'so の後ろが結果。who grew their lunch は see の目的語。', {
          subject: '{Each school menu} would show [the farm\'s name], so children could see {who grew} {their lunch}',
          partOf: '{each school menu} would show [the farm\'s name], so children could see {who grew} {their lunch}',
        }, { merit: 'biz5', close: 'bizEnd' }, null, 'wg_reason_result'),
      ]),
      biz5: node('merit', 'よさ', 'よさをどう書き出す？', 'この案のよさを書こう', [
        SUBJECT('〈事業・それ〉 ...（主語から書き出す）', 'この事業のよさを、そのまま書く', 'wg_would'),
        expr('best', 'Best of all,', 'Best of all, ＋文', '「何よりよいのは」と、いちばんのよさを示す', 'wg_signpost'),
      ], [
        option('[several problems]', '費用をおさえていくつもの問題を解決する', 'while keeping costs low で「費用を低くおさえながら」。at once は「同時に」。', {
          subject: '{This business} would solve [several problems] {at once} while {keeping costs low} {for schools and families}',
          best: '{this business} would solve [several problems] {at once} while {keeping costs low} {for schools and families}',
        }, { close: 'bizEnd', idea: 'biz4' }, null, 'wg_participle'),
        option('[earn more]', '農家の収入も増える', 'help 人 動詞の原形。crops they used to throw away で「以前は捨てていた作物」。', {
          subject: 'It would help {local farmers} [earn more] {every year} {from crops} they {used to} {throw away}',
          best: 'it would help {local farmers} [earn more] {every year} {from crops} they {used to} {throw away}',
        }, { close: 'bizEnd', idea: 'biz4' }, null, 'wg_help_do'),
      ]),
      bizEnd: node('close', '結論', '結論をどう書き出す？', '結論でまとめよう', [
        IN_CONCLUSION,
        FOR_THESE,
      ], [
        option('[the community]', '地域全体を支える事業なので必要', 'as a whole で「全体として」。is needed は受け身。', {
          conclusion: 'I believe {this business} {is needed} because it supports [the community] {as a whole,} {from farms to classrooms}',
          these: 'I believe {this business} {is needed} because it supports [the community] {as a whole,} {from farms to classrooms}',
        }, null, null, 'wg_conclusion'),
        option('[waste]', '食べ物のむだを学びに変える', 'turn A into B で「AをBに変える」。', {
          conclusion: '{this business} {is needed} because it turns food [waste] {into healthy meals} {and lessons} {for children}',
          these: '{this business} {is needed} because it turns food [waste] {into healthy meals} {and lessons} {for children}',
        }, null, null, 'wg_conclusion'),
      ]),
    },
  }),

]
