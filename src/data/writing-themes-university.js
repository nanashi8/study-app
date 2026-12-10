// テーマ別英作文：大学入試の自由英作文から出題する課題（準2級・2級・準1級・1級）。
//
// 課題の作りは src/lib/writingBranch.js の説明のとおり。模範解答（models）はどれも、ある選び方の経路の文章と
// 一字一句同じになる（tests/writing-theme-exam.test.mjs が確かめる）。
// もとにした入試と公表された解答例は docs/audits/writing-theme-exam-basis.json（管理用。画面には出さない）。

import { node, option, theme } from './writingThemeBuild.js'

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
    rubric: ['むずかしい点を1つ示した', 'なぜむずかしいかを具体的に書いた', '最後に一言で締めた'],
    models: [
      'In my opinion, traveling slow might not be possible due to time, schedule, and money constraints. Travelers might only have the chance to travel on weekends, and cannot take extra holidays for a longer trip. Also, direct flights to certain destinations are not always available and such flights are almost certainly more expensive.',
      'I believe sustainable travel poses several challenges for typical travelers. Packing light might mean having to give up some comfort and convenience. Recycling requires actively searching for proper disposal methods or facilities, which could be especially difficult in a new environment. Also, certain disabilities or health conditions could make walking or biking impractical.',
      'I think the principle of “Stay Green” poses a challenge because greenwashing makes it tricky to identify truly eco-friendly options. Certified eco-lodging may be scarce. Staying in lodges or homestays also competes with the comfort and privacy of conventional hotels. Despite these challenges, it is important to practice sustainable principles.',
    ],
    start: 'claim',
    nodes: {
      claim: node('主張', 'どの原則のむずかしさを書く？', [
        option('[traveling slow]', 'ゆっくり旅するのは時間とお金の点でむずかしい', '{In my opinion,} [traveling slow] {might not} be possible {due to} {time, schedule,} and {money constraints.}', 'wg_due_to', 'due to A で「Aのために（原因）」。might not は「〜ではないかもしれない」と控えめに言う。', 'slow1'),
        option('[several challenges]', '普通の旅行者にはいくつも課題がある', 'I believe sustainable travel poses [several challenges] for typical travelers.', 'wg_opinion_claim', 'pose a challenge で「課題を生む」。sustainable travel は単数なので poses。', 'light1'),
        option('[“Stay Green”]', '環境に配慮した宿を選ぶのがむずかしい', 'I think the principle of [“Stay Green”] poses a challenge', 'wg_opinion_claim', 'the principle of A で「Aという原則」。主語は principle なので poses。', 'green1'),
      ]),
      slow1: node('理由1', '旅行者の事情を書こう', [
        option('[on weekends]', '週末しか旅行できず長い休みが取れない', 'Travelers {might only have} {the chance} {to travel} [on weekends], and cannot take {extra holidays} {for a longer trip.}', 'wg_and_but', 'only は「〜しか」。and で might ... と cannot ... の2つの述語を並べる。', 'slow2'),
        option('[a few days]', '休みは数日しかない人が多い', 'Many people can take only [a few days] off at a time.', 'wg_can', 'take A off で「Aの休みを取る」。at a time は「一度に」。', 'slow2'),
      ]),
      slow2: node('理由2', 'もう1つの事情を足そう', [
        option('[direct flights]', '直行便がなく、あっても高い', 'Also, [direct flights] {to certain destinations} are {not always} available and {such flights} are {almost certainly} {more expensive.}', 'wg_not_always', 'not always は「いつも〜とは限らない」（部分否定）。almost certainly は「ほぼ確実に」。', null),
        option('[trains and buses]', '鉄道やバスでは時間がかかりすぎる', 'Also, using [trains and buses] instead of planes often takes too much time.', 'wg_gerund_subject', 'using ... instead of planes が主語の動名詞。instead of A で「Aの代わりに」。', null),
      ]),
      light1: node('例1', '1つ目の例を書こう', [
        option('[Packing light]', '荷物を軽くすると快適さを手放すことになる', '[Packing light] might mean having to give up some comfort and convenience.', 'wg_gerund_subject', 'Packing light（荷物を軽くすること）が主語。mean -ing で「〜することになる」。', 'light2'),
        option('[local food]', '地元の食べ物だけ食べるのはむずかしい', 'Eating only [local food] can be hard for people with allergies.', 'wg_gerund_subject', 'Eating only local food が主語。can be で「〜なこともある」。', 'light2'),
      ]),
      light2: node('例2', '2つ目の例を書こう', [
        option('[proper disposal methods]', '慣れない土地でごみの捨て方を探すのは大変', 'Recycling requires {actively searching} for [proper disposal methods] {or facilities,} which {could be} {especially difficult} {in a new environment.}', 'wg_relative_clause', ', which が前の内容全体を受けて説明を足す。require -ing で「〜することを必要とする」。', 'light3'),
        option('[rules]', 'ごみの分け方の決まりが国ごとに違う', 'Recycling is also difficult because the [rules] are different in each country.', 'wg_because', 'because の後ろに主語と動詞。in each country は「国ごとに」。', 'light3'),
      ]),
      light3: node('例3', '最後の例を書こう', [
        option('[health conditions]', '障害や体の具合で歩いたり自転車に乗ったりできないこともある', 'Also, certain disabilities or [health conditions] could make walking or biking impractical.', 'wg_make_oc', 'make A B で「AをBにする」。impractical は「現実的でない」。', null),
        option('[older people]', 'お年寄りには歩いて回るのはむずかしい', 'Also, walking everywhere may be tiring for [older people].', 'wg_may', 'may be で「〜かもしれない」。walking everywhere が主語。', null),
      ]),
      green1: node('理由', 'なぜむずかしい？', [
        option('[greenwashing]', '見せかけの環境配慮で本当に環境によい宿が分かりにくい', 'because [greenwashing] makes it tricky to identify truly eco-friendly options.', 'wg_make_it_to', 'make it 形容詞 to do で「〜するのを…にする」。it は to identify ... を指す。', 'green2'),
        option('[more expensive]', '環境に配慮した宿は高いことが多い', 'because eco-friendly hotels are often [more expensive].', 'wg_because', 'often は be動詞の後ろ。more expensive は比較級。', 'green2'),
      ]),
      green2: node('例', '具体的な事情を書こう', [
        option('[scarce]', '認証を受けた宿が少ない', 'Certified eco-lodging may be [scarce].', 'wg_may', 'scarce は「少ない・不足している」。may be で可能性を表す。', 'green3'),
        option('[few]', '小さな町にはそうした宿がほとんどない', 'There are [few] such places in small towns.', 'wg_there_is', 'few は「ほとんどない」。a few（少しある）と区別する。', 'green3'),
      ]),
      green3: node('もう1つの例', 'もう1つの事情を足そう', [
        option('[conventional hotels]', '山小屋や民泊は普通のホテルほど快適でない', 'Staying {in lodges} {or homestays} also competes {with the comfort} {and privacy} of [conventional hotels].', 'wg_gerund_subject', 'Staying in ... が主語の動名詞。compete with A で「Aと張り合う」。', 'green4'),
        option('[less comfortable]', '民泊は快適さで劣る', 'Homestays are sometimes [less comfortable] than hotels.', 'wg_comparative_better', 'less + 形容詞 + than で「〜ほど…でない」。', 'green4'),
      ]),
      green4: node('結び', '最後の一文を選ぼう', [
        option('[Despite these challenges]', 'それでも原則を実行することは大切', '[Despite these challenges], it is important to practice sustainable principles.', 'wg_despite', 'despite は前置詞なので後ろは名詞。it is important to do で「〜することが大切だ」。', null),
        option('[small steps]', 'できることから始めればよい', 'We should still start with [small steps].', 'wg_modal_proposal', 'still は「それでも」。start with A で「Aから始める」。', null),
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
    rubric: ['提案を示した', 'その提案で何が変わるかを説明した'],
    models: [
      'I would propose that every bottle should show how many drinks it contains. Many people do not know how much alcohol they are drinking. If the number of drinks is shown clearly on the label, they can easily count and stop before they drink too much.',
    ],
    start: 'proposal',
    nodes: {
      proposal: node('提案', 'どんな指針を提案する？', [
        option('[how many drinks]', '容器に何杯分かを表示する', 'I would propose that every bottle should show [how many drinks] it contains.', 'wg_propose_that', 'propose that ... should で「〜すべきだと提案する」。how many drinks it contains は「何杯分を含むか」。', 'label'),
        option('[two alcohol-free days]', '週に2日はお酒を飲まない日にする', 'I would propose that adults should have [two alcohol-free days] every week.', 'wg_propose_that', 'If you were ... に答えるので I would propose。alcohol-free は「アルコールなしの」。', 'freeDays'),
      ]),
      label: node('理由', 'なぜ必要？', [
        option('[how much alcohol]', '自分がどれだけ飲んでいるか知らない人が多い', 'Many people do not know [how much alcohol] they are drinking.', 'wg_indirect_question', 'how much alcohol they are drinking は know の目的語。疑問文の語順にしない。', 'labelEffect'),
        option('[larger than]', '一杯が思っているより多いことがある', 'One glass is often [larger than] people think.', 'wg_comparative_better', 'larger than people think で「人が思うより大きい」。', 'labelEffect'),
      ]),
      labelEffect: node('効果', '表示するとどうなる？', [
        option('[the label]', 'ラベルで数えて飲みすぎる前にやめられる', 'If {the number of drinks} {is shown clearly} {on} [the label], they {can easily} {count and stop} before they {drink too much.}', 'wg_condition', 'is shown は受け身「示される」。If の中は現在形。before の後ろも現在形。', null),
        option('[count]', '数えられれば量を減らしやすい', 'If they can [count] {their drinks,} it {will be} easier {to drink less.}', 'wg_condition', 'it will be easier to do で「〜するのがより簡単になる」。', null),
      ]),
      freeDays: node('理由', 'なぜ休む日が必要？', [
        option('[rest]', '肝臓を休ませる時間が必要', 'Our bodies need time to [rest] after drinking.', 'wg_infinitive_purpose', 'time to rest で「休むための時間」。after drinking は「飲んだあと」。', 'freeEffect'),
        option('[a habit]', '毎日飲むと習慣になりやすい', 'Drinking every day can easily become [a habit].', 'wg_gerund_subject', 'Drinking every day が主語。become a habit で「習慣になる」。', 'freeEffect'),
      ]),
      freeEffect: node('効果', 'その結果を書こう', [
        option('[the total amount]', '週の量が自然に減る', 'If people have {days without alcohol,} [the total amount] {they drink} {each week} will naturally {go down.}', 'wg_condition', 'the total amount they drink で「彼らが飲む全体の量」。go down は「減る」。', null),
        option('[control]', '自分で量を管理できるようになる', 'Having such days helps people [control] how much they drink.', 'wg_help_do', 'help 人 動詞の原形 で「人が〜するのを助ける」。Having such days が主語。', null),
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
    models: [
      'I think care robots can help Japan recover. Japan has one of the oldest populations in the world, so there is a strong need for robots that help older people. If Japanese companies develop them first, they can sell them to other countries that will soon face the same problem.',
    ],
    start: 'tech',
    nodes: {
      tech: node('答え', 'どの技術・サービスを挙げる？', [
        option('[care robots]', '介護ロボット', 'I think [care robots] can help Japan recover.', 'wg_help_do', 'help A 動詞の原形 で「Aが〜するのを助ける」。recover は「立ち直る」。', 'robot1'),
        option('[anime streaming services]', 'アニメの配信サービス', 'I think [anime streaming services] can help Japan recover.', 'wg_help_do', 'streaming service は「配信サービス」。help Japan recover の recover は原形。', 'anime1'),
      ]),
      robot1: node('理由', 'なぜ日本に向いている？', [
        option('[the oldest populations]', '日本は世界で最も高齢化が進んだ国の1つ', 'Japan has {one of} [the oldest populations] {in the world,} so {there is} {a strong need} {for robots} that help {older people.}', 'wg_reason_result', 'one of the + 最上級 + 複数名詞 で「最も〜なものの1つ」。so の後ろが結果。', 'robot2'),
        option('[skilled engineers]', '日本には熟練した技術者が多い', 'Japan has many [skilled engineers] who {have made} robots {for factories} {for a long time.}', 'wg_relative_clause', 'who have made ... が engineers を説明する。have made は現在完了の継続。', 'robot2'),
      ]),
      robot2: node('効果', 'その結果どうなる？', [
        option('[the same problem]', 'まもなく同じ問題に直面する国へ売れる', 'If {Japanese companies} {develop them first,} they {can sell them} {to other countries} that {will soon face} [the same problem].', 'wg_condition', 'If の中は現在形 develop。that will soon face ... が countries を説明する。', null),
        option('[workers]', '働き手の不足を補える', 'They can also support [workers] {in hospitals and care homes,} where Japan {does not have} {enough staff.}', 'wg_can', 'also は can と動詞の間に置く。care home は「介護施設」。', null),
      ]),
      anime1: node('理由', 'なぜ日本に向いている？', [
        option('[all over the world]', '日本のアニメは世界中で人気がある', '{Japanese anime} is {already popular} [all over the world], but {most of the money} goes {to foreign companies.}', 'wg_and_but', 'but で「人気がある」と「お金が外国へ行く」の反対の向きをつなぐ。most of the money は単数扱い。', 'anime2'),
        option('[young fans]', '世界の若いファンが日本の文化に興味を持つ', 'Many [young fans] abroad become interested in Japanese culture and language through anime.', 'wg_simple_present', 'become interested in A で「Aに興味を持つ」。through A は「Aを通して」。', 'anime2'),
      ]),
      anime2: node('効果', 'その結果どうなる？', [
        option('[their own service]', '日本の会社が自分たちの配信サービスを持てばもうかる', 'If {Japanese companies} run [their own service], they can {earn more} and make {better works.}', 'wg_condition', 'run は「経営する」。earn more で「もっと稼ぐ」。', null),
        option('[tourists]', '観光客が増える', 'This will bring more [tourists] {to Japan} and help {other industries} {such as} {food and fashion.}', 'wg_effect', 'This が前の文全体を受ける。bring A で「Aを呼び込む」。', null),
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
    question: 'At noodle restaurants in Japan, do you think it is problematic or not to slurp your noodles when eating them next to a foreigner?',
    task: '本文の語句は使ってよいが文をそのまま写さずに、あなたの考えを70〜100語の英語の段落で書く。',
    wordRange: [70, 100],
    rubric: ['問題かどうかの立場を示した', '理由を2つ書いた', '立場をもう一度まとめた'],
    models: [
      'I do not think it is problematic to slurp noodles next to a foreigner. First, slurping is a part of Japanese food culture, and people visiting Japan can experience it as a cultural difference. Second, slurping has practical benefits that people from abroad may not know about. It cools hot noodles and makes the flavor stronger, so it is a reasonable way of eating. However, we should not make the sound too loud. In short, as long as we eat politely, slurping should be accepted in Japan.',
    ],
    start: 'stance',
    nodes: {
      stance: node('立場', '問題だと思う？思わない？', [
        option('[not think]', '問題ではない', 'I do [not think] it is problematic {to slurp noodles} {next to} {a foreigner.}', 'wg_it_to', 'it is problematic to slurp ... の it は to slurp 以下を指す。I don\'t think ... で否定の意見。', 'notFirst'),
        option('[problematic]', '問題になりうる', 'I think it {can be} [problematic] {to slurp noodles} {next to} {a foreigner.}', 'wg_it_to', 'can be で「〜になりうる」。it は to slurp 以下を指す形式主語。', 'isFirst'),
      ]),
      notFirst: node('理由1', '1つ目の理由を選ぼう', [
        option('[food culture]', 'すするのは日本の食文化で、文化の違いとして体験できる', 'First, slurping is {a part of} Japanese [food culture], and {people visiting Japan} can experience it {as a cultural difference.}', 'wg_signpost', 'First, で理由の1つ目。people visiting Japan の visiting は people を後ろから説明する。', 'notSecond'),
        option('[local customs]', '旅行者はその土地の習慣を受け入れるもの', 'First, travelers {usually accept} [local customs] when they visit {another country,} and slurping {is simply} {one of ours.}', 'wg_signpost', 'First, で理由を始める。local customs は「その土地の習慣」。', 'notSecond'),
      ]),
      notSecond: node('理由2', '2つ目の理由を選ぼう', [
        option('[practical benefits]', 'すすることには実際の利点がある', 'Second, slurping has [practical benefits] that people from abroad may not know about.', 'wg_signpost', 'Second, で2つ目。practical は「実際的な」。', 'notDetail'),
        option('[most foreigners]', '多くの外国人は気にしない', 'Second, [most foreigners] who choose a ramen shop already know this custom.', 'wg_relative_clause', 'who choose a ramen shop が foreigners を説明する。this custom は「この習慣」。', 'notDetail2'),
      ]),
      notDetail: node('くわしく', '利点をくわしく書こう', [
        option('[the flavor]', '熱い麺を冷まし、味を強く感じさせる', 'It cools {hot noodles} and makes [the flavor] stronger, so it is {a reasonable way} {of eating.}', 'wg_make_oc', 'make A B で「AをBにする」。so で「だから合理的な食べ方だ」と結ぶ。', 'notConcede'),
        option('[burns]', '口のやけどを防げる', 'It cools {the noodles} {before they enter} {the mouth,} so it {helps us} avoid [burns].', 'wg_help_do', 'help 人 動詞の原形 で「人が〜するのを助ける」。avoid は「避ける」。', 'notConcede'),
      ]),
      notDetail2: node('くわしく', 'くわしく書こう', [
        option('[a ramen shop]', 'ラーメン店に来る人はすする音も楽しみにしている', 'They often enjoy {the sound} {as part of} {the experience} {of eating} at [a ramen shop].', 'wg_simple_present', 'as part of A で「Aの一部として」。often は一般動詞の前。', 'notConcede'),
        option('[try]', '自分でもすすってみる人もいる', '{Some of them} even [try] slurping themselves because they want {to eat} {like local people.}', 'wg_simple_present', 'try -ing で「試しに〜してみる」。even は「〜さえ」。', 'notConcede'),
      ]),
      notConcede: node('ゆずる点', '気をつけることを足そう', [
        option('[too loud]', 'ただし音を大きくしすぎない', 'However, we should not make the sound [too loud].', 'wg_contrast', 'However, で反対の向きの注意を足す。make A B で「AをBにする」。', 'notEnd'),
        option('[considerate]', '周りへの心づかいは必要', 'However, we still need to be [considerate] of people around us.', 'wg_contrast', 'be considerate of A で「Aを思いやる」。still は「それでも」。', 'notEnd'),
      ]),
      notEnd: node('まとめ', '最後に立場をまとめよう', [
        option('[politely]', '行儀よく食べればすするのは認められるべき', 'In short, {as long as} we eat [politely], slurping {should be accepted} {in Japan.}', 'wg_as_long_as', 'as long as で「〜する限り」。should be accepted は受け身「受け入れられるべきだ」。', null),
        option('[enjoy]', '日本の食べ方としていっしょに楽しめばよい', 'In short, we can [enjoy] it together {as a Japanese way} {of eating.}', 'wg_conclusion', 'In short, でまとめる。as A で「Aとして」。', null),
      ]),
      isFirst: node('理由1', '1つ目の理由を選ぼう', [
        option('[bad manners]', '多くの国ではすするのは行儀が悪い', 'First, slurping {is considered} [bad manners] {in many countries,} so {the sound} {can surprise} visitors.', 'wg_passive', 'is considered A で「Aとみなされる」。in many countries は「多くの国で」。', 'isSecond'),
        option('[uncomfortable]', '音を聞いて不快に感じる人がいる', 'First, {some people} feel [uncomfortable] when they hear {the sound,} {even if} they understand {the culture.}', 'wg_when_clause', 'feel uncomfortable で「不快に感じる」。when の後ろは現在形。', 'isSecond'),
      ]),
      isSecond: node('理由2', '2つ目の理由を選ぼう', [
        option('[the number of foreign tourists]', '外国人観光客が増えている', 'Second, [the number of foreign tourists] {is increasing,} and {some shops} {are full of} {visitors from abroad.}', 'wg_number_of', 'the number of A は「Aの数」で単数扱いなので is。', 'isDetail'),
        option('[relax]', '食事の場ではみんながくつろげることが大切', 'Second, {a restaurant} {should be} {a place} where everyone can [relax] and enjoy {their meal.}', 'wg_relative_where', 'where everyone can relax が a place を説明する。', 'isDetail'),
      ]),
      isDetail: node('くわしく', 'くわしく書こう', [
        option('[a bad impression]', '日本の店に悪い印象を持つかもしれない', 'If they feel uncomfortable, they may have [a bad impression] of Japanese restaurants.', 'wg_condition', 'have a bad impression of A で「Aに悪い印象を持つ」。', 'isConcede'),
        option('[without slurping]', 'すすらなくても麺は食べられる', 'We can easily eat noodles [without slurping] {by using} {a spoon} or taking {smaller bites.}', 'wg_by_ing', 'without -ing で「〜せずに」。by using で「使うことで」。', 'isConcede'),
      ]),
      isConcede: node('ゆずる点', '反対側の考えを認めよう', [
        option('[a part of]', 'すするのは日本の文化の一部ではある', 'Of course, slurping is [a part of] our culture, and it has some benefits.', 'wg_concession', 'Of course, で相手の考えを先に認める。', 'isEnd'),
        option('[some benefits]', 'すすることに利点があるのは確か', 'It is true that slurping has [some benefits], such as cooling hot noodles.', 'wg_concession', 'It is true that ... で「確かに〜だ」と認める。', 'isEnd'),
      ]),
      isEnd: node('まとめ', '最後に立場をまとめよう', [
        option('[quietly]', 'それでも隣に外国人がいるときは静かに食べるべき', 'However, when we sit next to a foreigner, we should eat [quietly].', 'wg_contrast', 'However, で自分の立場へ戻る。quietly は「静かに」。', null),
        option('[respect]', 'それでもお互いの習慣を尊重することが大切', 'Still, we should [respect] each other\'s customs in places that everyone shares.', 'wg_modal_proposal', 'Still, は「それでも」。each other\'s で「お互いの」。', null),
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
    question: 'Do you agree or disagree with the Japanese government\'s push for more inbound tourism? State your opinion. Give examples or reasons to support your position.',
    task: '本文の語句は使ってよいが文をそのまま写さずに、70〜100語の英語で意見と理由・例を書く。',
    wordRange: [70, 100],
    rubric: ['賛成か反対かを示した', '理由と例を書いた', '条件や提案で結んだ'],
    models: [
      'I agree with the government\'s push for more inbound tourism. First, tourism brings money to local areas that are losing population. For example, many visitors stay at small inns and buy local products, which creates jobs in towns with few young people. Second, tourists can learn about Japanese culture directly by meeting local people. When they go back home, they share their experiences with their friends. However, crowded places need careful management so that local residents can live comfortably. Therefore, I believe the government should also help tourists visit less famous areas.',
    ],
    start: 'stance',
    nodes: {
      stance: node('立場', '賛成？反対？', [
        option('[I agree]', '賛成', '[I agree] with the government\'s push for more inbound tourism.', 'wg_agree_with', 'agree with A で「Aに賛成する」。push for A は「Aを推し進めること」。', 'agree1'),
        option('[I disagree]', '反対', '[I disagree] with the government\'s push for more inbound tourism.', 'wg_agree_with', 'disagree with A で「Aに反対する」。', 'disagree1'),
      ]),
      agree1: node('理由1', '1つ目の理由を選ぼう', [
        option('[local areas]', '観光は地方にお金をもたらす', 'First, tourism brings money to [local areas] that are losing population.', 'wg_signpost', 'bring A to B で「AをBにもたらす」。', 'agreeEx'),
        option('[understand]', '外国の人が日本をよく理解する', 'First, tourism helps people from other countries [understand] Japan better.', 'wg_help_do', 'help 人 動詞の原形 で「人が〜するのを助ける」。', 'agreeEx2'),
      ]),
      agreeEx: node('例', '例を書こう', [
        option('[small inns]', '小さな宿に泊まり、地元の産物を買う', 'For example, {many visitors} {stay at} [small inns] and buy {local products,} which {creates jobs} {in towns} {with few young people.}', 'wg_example', ', which が前の内容全体を受ける。few young people で「若い人がほとんどいない」。', 'agree2'),
        option('[traditional crafts]', '伝統工芸を買う人がいれば職人が仕事を続けられる', 'For example, when visitors buy [traditional crafts], local craftspeople can continue their work.', 'wg_example', 'craftspeople は「職人たち」。continue A で「Aを続ける」。', 'agree2'),
      ]),
      agree2: node('理由2', '2つ目の理由を選ぼう', [
        option('[directly]', '観光客は日本の文化を直接学べる', 'Second, tourists can learn about Japanese culture [directly] by meeting local people.', 'wg_signpost', 'directly は「直接」。learn about A で「Aについて学ぶ」。', 'agreeDetail'),
        option('[English]', '地元の人が外国語を使う機会が増える', 'Second, local people get more chances to use [English] and other languages.', 'wg_infinitive_purpose', 'chances to use で「使う機会」。to use は chances を説明する。', 'agreeDetail2'),
      ]),
      agreeDetail: node('くわしく', 'くわしく書こう', [
        option('[share]', '帰国後に友達に体験を伝える', 'When they go back home, they [share] their experiences with their friends.', 'wg_when_clause', 'When の中は現在形。share A with B で「AをBに伝える」。', 'agreeConcede'),
        option('[fans of Japan]', '日本のファンになってまた来てくれる', 'Many of them become [fans of Japan] and visit again.', 'wg_simple_present', 'Many of them は「彼らの多く」。and で become と visit を並べる。', 'agreeConcede'),
      ]),
      agreeEx2: node('例', '例を書こう', [
        option('[a temple]', 'お寺に泊まれば日本の暮らしを知れる', 'For example, staying at [a temple] shows them how {people in Japan} {have lived} {for centuries.}', 'wg_gerund_subject', 'staying at a temple が主語の動名詞。how people have lived は「どのように暮らしてきたか」。', 'agree2'),
        option('[festivals]', '地元の祭りに参加して交流できる', 'For example, they can join local [festivals] and talk {with people} {in the town.}', 'wg_example', 'join A で「Aに参加する」。and で join と talk を並べる。', 'agree2'),
      ]),
      agreeDetail2: node('くわしく', 'くわしく書こう', [
        option('[open]', '若い人がもっと世界に目を向ける', 'This experience can make young people more [open] to the world.', 'wg_make_oc', 'make A B で「AをBにする」。open to A は「Aに開かれた」。', 'agreeConcede'),
        option('[confident]', '話す自信がつく', 'As a result, they become more [confident] about speaking with foreigners.', 'wg_reason_result', 'As a result, で結果。confident about -ing で「〜することに自信がある」。', 'agreeConcede'),
      ]),
      agreeConcede: node('ゆずる点', '気をつけることを足そう', [
        option('[careful management]', '混雑する場所には管理が必要', 'However, crowded places need [careful management] so that local residents can live comfortably.', 'wg_contrast', 'However, で反対の向きの注意を足す。management は「管理」。', 'agreeEnd'),
        option('[too many tourists]', '観光客が多すぎると暮らしが乱れる', 'However, [too many tourists] can disturb local people\'s daily lives.', 'wg_contrast', 'too many で「多すぎる」。disturb は「乱す」。', 'agreeEnd'),
      ]),
      agreeEnd: node('提案', '最後の提案を選ぼう', [
        option('[less famous areas]', '有名でない地域への観光も助けるべき', 'Therefore, I believe the government should also help tourists visit [less famous areas].', 'wg_reason_result', 'help 人 動詞の原形。less famous で「あまり有名でない」。', null),
        option('[clear rules]', '観光客向けの分かりやすい決まりを作るべき', 'Therefore, the government should make [clear rules] {for tourists} and explain them {in many languages.}', 'wg_modal_proposal', 'should の後ろに make と explain を and で並べる。', null),
      ]),
      disagree1: node('理由1', '1つ目の理由を選ぼう', [
        option('[overtourism]', '観光公害が暮らしを苦しくする', 'First, [overtourism] is already making life difficult for local residents.', 'wg_make_oc', 'is making は現在進行形。make life difficult で「暮らしを苦しくする」。', 'disEx'),
        option('[the environment]', '環境への負担が大きい', 'First, more tourists put more pressure on [the environment] in popular areas.', 'wg_signpost', 'put pressure on A で「Aに負担をかける」。', 'disEx2'),
      ]),
      disEx: node('例', '例を書こう', [
        option('[crowded buses]', '京都では満員のバスに地元の人が乗れない', '{For example,} {in Kyoto,} {some residents} cannot {get on} [crowded buses] {to go to work.}', 'wg_example', 'get on A で「Aに乗る」。to go to work は目的「仕事に行くために」。', 'dis2'),
        option('[the noise]', '夜遅くの騒音に悩む人がいる', 'For example, some people suffer from [the noise] of tourists late at night.', 'wg_example', 'suffer from A で「Aに苦しむ」。late at night は「夜遅く」。', 'dis2'),
      ]),
      disEx2: node('例', '例を書こう', [
        option('[trash]', '観光地にごみが増える', 'For example, popular mountains and beaches have more [trash] than before.', 'wg_comparative_better', 'more A than before で「前より多くのA」。trash は数えない名詞。', 'dis2'),
        option('[planes]', '飛行機が多くの二酸化炭素を出す', 'For example, [planes] that bring tourists produce a lot of carbon dioxide.', 'wg_relative_clause', 'that bring tourists が planes を説明する。carbon dioxide は「二酸化炭素」。', 'dis2'),
      ]),
      dis2: node('理由2', '2つ目の理由を選ぼう', [
        option('[the money]', 'もうけの多くは大企業へ行く', 'Second, {much of} [the money] {from tourism} goes {to large companies,} not {to local people.}', 'wg_signpost', 'much of the money は単数扱いなので goes。A, not B で「BではなくA」。', 'disDetail'),
        option('[prices]', '地元の物価や家賃が上がる', 'Second, [prices] {and rents} {in popular areas} {are rising,} which hurts {local families.}', 'wg_signpost', 'are rising は現在進行形で「上がりつつある」。rent は「家賃」。', 'disDetail'),
      ]),
      disDetail: node('くわしく', 'くわしく書こう', [
        option('[move out]', '住民がその町から出ていかざるをえない', 'As a result, some residents have to [move out] of their own towns.', 'wg_reason_result', 'As a result, で結果。move out of A で「Aから出ていく」。', 'disConcede'),
        option('[benefit]', '住民は暮らしの負担だけを受ける', 'This means residents bear the costs but do not [benefit] much.', 'wg_effect', 'This means ... で「これは〜ということだ」。bear the costs で「負担を背負う」。', 'disConcede'),
      ]),
      disConcede: node('ゆずる点', '相手の考えを認めよう', [
        option('[the economy]', '観光が経済を助けるのは確か', 'It is true that tourism helps [the economy].', 'wg_concession', 'It is true that ... で「確かに〜だ」と認めてから反論へ。', 'disEnd'),
        option('[some cities]', '観光が必要な町もある', 'Of course, [some cities] need tourists to survive.', 'wg_concession', 'Of course, で先に認める。to survive は「生き残るために」。', 'disEnd'),
      ]),
      disEnd: node('提案', '最後の提案を選ぼう', [
        option('[the quality]', '数より質を高めるべき', 'However, the government should {focus on} [the quality] {of tourism} {rather than} {the number of tourists.}', 'wg_rather_than', 'A rather than B で「BよりむしろA」。focus on A で「Aに力を入れる」。', null),
        option('[residents]', 'まず住民の暮らしを守るべき', 'However, the government should protect [residents] before inviting {more visitors} {to their towns.}', 'wg_contrast', 'before -ing で「〜する前に」。protect A で「Aを守る」。', null),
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
    models: [
      'One thing that could make the world a better place is reducing food waste. First, a large amount of food is thrown away every day, while many people around the world do not have enough to eat. If rich countries waste less, more food can reach those who need it. Second, wasted food creates greenhouse gases when it rots in landfills, which speeds up climate change. Buying only what we need and using leftovers are simple steps anyone can take. Small changes in each kitchen can make a big difference for the planet.',
    ],
    start: 'claim',
    nodes: {
      claim: node('主張', '何を提案する？', [
        option('[reducing food waste]', '食品ロスを減らす', 'One thing that could make the world a better place is [reducing food waste].', 'wg_gerund_subject', 'One thing that ... が主語で is の後ろに動名詞。that could make ... が thing を説明する。', 'food1'),
        option('[every child]', 'すべての子どもに教育を', '{One thing} that could make {the world} {a better place} is giving [every child] {a chance} {to go to school.}', 'wg_give_oo', 'give 人 物 で「人に物を与える」。a chance to go で「行く機会」。', 'edu1'),
      ]),
      food1: node('裏づけ1', '1つ目の裏づけを選ぼう', [
        option('[a large amount of food]', '食べ物が大量に捨てられる一方で飢える人がいる', 'First, [a large amount of food] {is thrown away} {every day,} while {many people} {around the world} do not have {enough to eat.}', 'wg_passive', 'is thrown away は受け身「捨てられる」。while は「〜の一方で」。', 'food1b'),
        option('[money]', '捨てた食べ物にはお金も水も使われている', 'First, {wasted food} means wasted [money], water, and energy that {were used} {to produce it.}', 'wg_signpost', 'wasted は「むだにされた」。A, B, and C で3つを並べる。', 'food1c'),
      ]),
      food1b: node('くわしく', 'くわしく書こう', [
        option('[those who need it]', '豊かな国が減らせば必要な人に届く', 'If rich countries waste less, more food can reach [those who need it].', 'wg_condition', 'those who ... で「〜する人々」。If の中は現在形。', 'food2'),
        option('[share]', '余った食べ物を分け合える', 'If we [share] {extra food} {through food banks,} {fewer people} will {go hungry.}', 'wg_condition', 'food bank は「余った食べ物を集めて配る団体」。go hungry で「飢える」。', 'food2'),
      ]),
      food1c: node('くわしく', 'くわしく書こう', [
        option('[farmers]', '農家の努力もむだになる', '{The hard work} of [farmers] is also wasted when food {is thrown away.}', 'wg_passive', 'is wasted / is thrown away と受け身を2つ使う。', 'food2'),
        option('[prices]', '減らせば食べ物の値段も下がりうる', 'If we {waste less,} food [prices] may also {go down} {for poor families.}', 'wg_condition', 'go down は「下がる」。may は「〜かもしれない」。', 'food2'),
      ]),
      food2: node('裏づけ2', '2つ目の裏づけを選ぼう', [
        option('[greenhouse gases]', '捨てた食べ物は腐るとき温室効果ガスを出す', 'Second, {wasted food} creates [greenhouse gases] when it rots {in landfills,} which {speeds up} {climate change.}', 'wg_when_clause', 'rot は「腐る」。landfill は「ごみの埋め立て地」。', 'foodHow'),
        option('[land]', '食べ物を育てる土地も守れる', 'Second, if we {waste less food,} we {need less} [land] {for farming} and {can protect forests.}', 'wg_condition', 'less land で「より少ない土地」。can protect の can は need と並ぶ。', 'foodHow'),
      ]),
      foodHow: node('できること', 'だれでもできることを書こう', [
        option('[using leftovers]', '必要な分だけ買い、残り物を使う', 'Buying {only what we need} and [using leftovers] are {simple steps} {anyone can take.}', 'wg_gerund_subject', '動名詞2つが and で主語になるので are。anyone can take が steps を説明する。', 'foodEnd'),
        option('[a shopping list]', '買い物リストを作る', 'Making [a shopping list] {before going} {to the store} is {a simple step} {anyone can take.}', 'wg_gerund_subject', 'Making ... が主語なので is。before going で「行く前に」。', 'foodEnd'),
      ]),
      foodEnd: node('締め', '最後の文を選ぼう', [
        option('[a big difference]', '台所ごとの小さな変化が大きな違いを生む', 'Small changes in each kitchen can make [a big difference] for the planet.', 'wg_conclusion', 'make a difference で「違いを生む・効果がある」。', null),
        option('[a better place]', '食べ物を大切にすれば世界はよくなる', 'By valuing food, we can make the world [a better place].', 'wg_by_ing', 'By -ing で「〜することによって」。make A B で「AをBにする」。', null),
      ]),
      edu1: node('裏づけ1', '1つ目の裏づけを選ぼう', [
        option('[read and write]', '読み書きができると仕事を得られる', 'First, children who {learn to} [read and write] can find {better jobs} {in the future.}', 'wg_relative_clause', 'who learn ... が children を説明する。learn to do で「〜できるようになる」。', 'edu1b'),
        option('[health]', '教育を受けた人は健康について知っている', 'First, {educated people} know more about [health], so they can protect {their families} {from disease.}', 'wg_reason_result', 'protect A from B で「AをBから守る」。so の後ろが結果。', 'edu1c'),
      ]),
      edu1b: node('くわしく', 'くわしく書こう', [
        option('[poverty]', '家族が貧困から抜け出せる', 'This can help their families escape from [poverty] and live safer lives.', 'wg_help_do', 'help 人 動詞の原形。escape from A で「Aから抜け出す」。', 'edu2'),
        option('[their own businesses]', '自分で商売を始められる', 'Some of them may even start [their own businesses] and create jobs for others.', 'wg_may', 'even は「〜さえ」。create jobs で「仕事を生み出す」。', 'edu2'),
      ]),
      edu1c: node('くわしく', 'くわしく書こう', [
        option('[clean water]', 'きれいな水の大切さを知る', 'For example, they understand why [clean water] and hand washing are important.', 'wg_indirect_question', 'why ... are important は understand の目的語。疑問文の語順にしない。', 'edu2'),
        option('[doctors]', '早く医者に行くべきときが分かる', 'For example, they know when they should see [doctors] and {how to prevent} disease.', 'wg_indirect_question', 'when they should see ... は know の目的語。', 'edu2'),
      ]),
      edu2: node('裏づけ2', '2つ目の裏づけを選ぼう', [
        option('[different cultures]', '学校で違う文化を理解し争いが減る', 'Second, school teaches children to understand [different cultures], which can reduce conflicts.', 'wg_relative_clause', 'teach 人 to do で「人に〜することを教える」。, which が前の内容を受ける。', 'eduHow'),
        option('[solve problems]', '教育を受けた人が問題を解決する', 'Second, educated people can work together to [solve problems] such as climate change.', 'wg_infinitive_purpose', 'to solve は目的「解決するために」。such as A で「Aのような」。', 'eduHow'),
      ]),
      eduHow: node('できること', '私たちにできることを書こう', [
        option('[Supporting]', '学校を建てる団体を支えるのは簡単な一歩', '[Supporting] groups that build schools is a simple step anyone can take.', 'wg_gerund_subject', 'Supporting groups ... が主語の動名詞なので is。that build schools が groups を説明する。', 'eduEnd'),
        option('[donate]', '使わなくなった本を寄付できる', 'Even students like us can [donate] books we no longer use.', 'wg_contact_clause', 'books we no longer use で「もう使わない本」。no longer は「もはや〜ない」。', 'eduEnd'),
      ]),
      eduEnd: node('締め', '最後の文を選ぼう', [
        option('[a brighter future]', '教育はみんなの明るい未来への鍵', 'Education is the key to [a brighter future] for everyone in the world.', 'wg_conclusion', 'the key to A で「Aへの鍵」。to は前置詞なので後ろは名詞。', null),
        option('[a better place]', 'すべての子が学べば世界はよくなる', 'If every child can learn, the world will become [a better place].', 'wg_condition', 'If の中は現在形 can learn。will become で未来の結果。', null),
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
    models: [
      'I believe that the spread of artificial intelligence will make human imagination richer. First, AI can quickly turn rough ideas into pictures or music, so people without special skills can explore what they imagine. For example, a student who cannot draw well can describe a scene and see many versions of it in seconds. Second, AI takes over routine tasks, which gives us more time and energy for creative thinking. In conclusion, if we use AI as a partner rather than a replacement, it can expand our imagination.',
    ],
    start: 'claim',
    nodes: {
      claim: node('主張', 'どちらの主張を選ぶ？', [
        option('[richer]', '想像力は豊かになる', 'I believe that {the spread of} {artificial intelligence} will make {human imagination} [richer].', 'wg_make_oc', 'make A B で「AをBにする」。the spread of A で「Aの普及」。', 'rich1'),
        option('[poorer]', '想像力は乏しくなる', 'I believe that {the spread of} {artificial intelligence} will make {human imagination} [poorer].', 'wg_make_oc', 'poorer は poor の比較級で「より乏しい」。', 'poor1'),
      ]),
      rich1: node('理由1', '1つ目の理由を選ぼう', [
        option('[rough ideas]', 'AIがおおまかな考えをすぐに絵や音楽にする', 'First, AI can quickly turn [rough ideas] {into pictures or music,} so {people without special skills} can explore {what they imagine.}', 'wg_reason_result', 'turn A into B で「AをBに変える」。what they imagine で「想像すること」。', 'richEx'),
        option('[new combinations]', 'AIが思いもしない組み合わせを示す', 'First, AI suggests [new combinations] {of ideas} that we {might never} {think of} {by ourselves,} which {can inspire us.}', 'wg_relative_clause', 'that we might never think of が ideas ではなく combinations を説明する。think of の of を残す。', 'richEx2'),
      ]),
      richEx: node('例', '例を書こう', [
        option('[cannot draw well]', '絵が苦手な生徒も場面を言葉で伝えて見られる', 'For example, {a student} who [cannot draw well] can describe {a scene} and see {many versions of it} {in seconds.}', 'wg_example', 'who cannot draw well が student を説明する。in seconds は「数秒で」。', 'rich2'),
        option('[melody]', '楽器が弾けない人もメロディーを試せる', 'For example, {a person} who {cannot play} {an instrument} can {try out} a [melody] {they have} {in their head.}', 'wg_example', 'try out A で「Aを試す」。they have in their head は melody を説明する。', 'rich2'),
      ]),
      richEx2: node('例', '例を書こう', [
        option('[a story]', '物語の展開を何通りも見られる', 'For example, {a writer} {can ask} AI {for ten different endings} {to} [a story] and then {develop the most surprising one.}', 'wg_example', 'ask A for B で「AにBを求める」。the most surprising one は最上級。', 'rich2'),
        option('[designers]', 'デザイナーが新しい形のヒントを得る', 'For example, [designers] use AI {to find} {unusual shapes} and then improve them {in their own way.}', 'wg_infinitive_purpose', 'to find は目的。in their own way で「自分のやり方で」。', 'rich2'),
      ]),
      rich2: node('理由2', '2つ目の理由を選ぼう', [
        option('[routine tasks]', 'AIが決まった作業を引き受け、考える時間が増える', 'Second, AI {takes over} [routine tasks], which gives us {more time and energy} {for creative thinking.}', 'wg_relative_clause', 'take over A で「Aを引き受ける」。, which が前の内容を受ける。', 'richEnd'),
        option('[fear of failure]', '失敗をおそれずに何度も試せる', 'Second, because {trying ideas} {with AI} costs little, we can experiment {without} [fear of failure].', 'wg_because', 'cost little で「ほとんどお金や手間がかからない」。without A は「Aなしに」。', 'richEnd'),
      ]),
      richEnd: node('まとめ', '主張と論証をまとめよう', [
        option('[a partner]', 'AIを代わりではなく相棒として使えば想像力は広がる', '{In conclusion,} if we {use AI} {as} [a partner] {rather than} {a replacement,} it {can expand} {our imagination.}', 'wg_rather_than', 'A rather than B で「BではなくA」。expand は「広げる」。', null),
        option('[a tool]', 'AIは想像を形にする道具なので想像力を豊かにする', '{In conclusion,} {AI is} [a tool] that {helps us} {give shape} {to our ideas,} so it {will enrich} {our imagination.}', 'wg_conclusion', 'give shape to A で「Aに形を与える」。enrich は「豊かにする」。', null),
      ]),
      poor1: node('理由1', '1つ目の理由を選ぼう', [
        option('[ready-made answers]', 'すぐ答えが出るので自分で考えなくなる', 'First, AI gives us [ready-made answers] {so quickly} that {many of us} may stop thinking {for ourselves.}', 'wg_so_that', 'so 〜 that ... で「とても〜なので…」。for ourselves は「自分で」。', 'poorEx'),
        option('[similar works]', 'AIの作品は似たものばかりになる', 'First, AI creates [similar works] because it learns {from patterns} {in huge amounts of data} {that already exist.}', 'wg_because', 'existing data は「すでにあるデータ」。because の後ろに主語と動詞。', 'poorEx2'),
      ]),
      poorEx: node('例', '例を書こう', [
        option('[a picture book]', '子どもが自分で絵を考えずにAIの絵を使う', 'For example, {a child} making [a picture book] might use {AI images} {instead of} imagining {the characters.}', 'wg_example', 'a child making ... の making は child を説明する。instead of -ing で「〜する代わりに」。', 'poor2'),
        option('[a summer essay]', '作文の題材もAIに決めてもらう', 'For example, {some students} ask AI {to choose} {the topic of} [a summer essay] {instead of} finding one themselves.', 'wg_example', 'ask 人 to do で「人に〜するよう頼む」。', 'poor2'),
      ]),
      poorEx2: node('例', '例を書こう', [
        option('[the same style]', 'ネットの絵が同じ画風ばかりになる', 'For example, {many pictures} {on the internet} now {look like} they {were drawn} {in} [the same style].', 'wg_look_adj', 'look like 文 で「〜のように見える」。were drawn は受け身。', 'poor2'),
        option('[popular songs]', 'AIの曲は流行の曲に似る', 'For example, {songs made by AI} often {sound like} [popular songs] {from the past} {rather than} {something truly new.}', 'wg_look_adj', 'sound like A で「Aのように聞こえる」。made by AI が songs を説明する。', 'poor2'),
      ]),
      poor2: node('理由2', '2つ目の理由を選ぼう', [
        option('[struggle]', '苦労して考える時間がなくなる', 'Second, imagination grows when we [struggle] {with a blank page} {for a while,} but AI removes {that experience.}', 'wg_when_clause', 'struggle with A で「Aと格闘する」。remove は「取り除く」。', 'poorEnd'),
        option('[confidence]', '自分の考えに自信を持てなくなる', 'Second, people may lose [confidence] {in their own ideas} when they compare them {with polished AI works.}', 'wg_when_clause', 'lose confidence in A で「Aへの自信を失う」。polished は「完成度の高い」。', 'poorEnd'),
      ]),
      poorEnd: node('まとめ', '主張と論証をまとめよう', [
        option('[think first]', '自分で先に考えないと想像力は衰える', '{In conclusion,} unless we [think first] and use AI later, {our imagination} {will become} weaker {over time.}', 'wg_unless', 'unless は「〜しない限り」。if ... not と同じ意味。', null),
        option('[depend on]', 'AIに頼るほど想像力は乏しくなる', '{In conclusion,} {the more} we [depend on] AI, {the less} we will use {our own imagination.}', 'wg_the_more', 'the 比較級 ..., the 比較級 ... で「〜すればするほど…」。', null),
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
    models: [
      'I would like to introduce a rule in my club: we thank someone by name at the end of every practice. In our soccer club, older members often give orders, and younger members rarely receive any positive words. As a result, some of them lose their motivation and quit. Under the new rule, each member would say one sentence such as "Thank you, Ken, for carrying the balls today." This takes less than five minutes, but it shows that small efforts are noticed. Research shows that respect improves how people perform, and I believe it would work for students, too. Everyone would feel valued and would be more willing to help each other. In short, a small habit of politeness could make our group a warmer and stronger team.',
    ],
    start: 'rule',
    nodes: {
      rule: node('ルール', 'どんなルールを取り入れる？', [
        option('[by name]', '部活の終わりにだれかに名前を呼んでお礼を言う', 'I would like {to introduce} {a rule} {in my club:} we thank someone [by name] {at the end} {of every practice.}', 'wg_would_like', 'would like to do で「〜したい」（ていねい）。コロンの後ろでルールの中身を言う。', 'clubProblem'),
        option('[greet]', '学校で目が合った人にはだれにでもあいさつする', 'I would like {to introduce} {a rule} {in my school:} we [greet] everyone we pass {in the hallway.}', 'wg_would_like', 'everyone we pass で「すれ違う人みんな」。we pass が everyone を説明する。', 'schoolProblem'),
      ]),
      clubProblem: node('今の問題', '部活の今の問題を書こう', [
        option('[positive words]', '先輩が命令ばかりで後輩はほめられない', '{In our soccer club,} {older members} often {give orders,} and {younger members} rarely receive any [positive words].', 'wg_and_but', 'rarely は「めったに〜ない」。often と rarely を対にして差を見せる。', 'clubResult'),
        option('[mistakes]', 'ミスばかり指摘される', '{In our soccer club,} members usually {point out} {each other\'s} [mistakes], but nobody mentions {good plays.}', 'wg_and_but', 'point out A で「Aを指摘する」。nobody は単数扱い。', 'clubResult'),
      ]),
      clubResult: node('問題の結果', 'その結果どうなっている？', [
        option('[quit]', 'やる気をなくしてやめる人がいる', 'As a result, some of them lose their motivation and [quit].', 'wg_reason_result', 'As a result, で結果。quit の過去形も quit だが、ここは現在形。', 'clubHow'),
        option('[afraid]', '失敗をこわがって挑戦しなくなる', '{As a result,} {many members} are [afraid] {of failing} and stop {trying new skills.}', 'wg_reason_result', 'be afraid of -ing で「〜することをこわがる」。stop -ing で「〜するのをやめる」。', 'clubHow'),
      ]),
      clubHow: node('やり方', 'ルールの具体的なやり方を書こう', [
        option('[carrying the balls]', '一人一言「ボールを運んでくれてありがとう」と言う', '{Under the new rule,} {each member} would say {one sentence} {such as} "Thank you, Ken, {for} [carrying the balls] today."', 'wg_thank_for', 'Thank you for -ing で「〜してくれてありがとう」。would は「（ルールができたら）〜することになる」。', 'clubCost'),
        option('[a small card]', '小さなカードにお礼を書いて渡す', '{Under the new rule,} {each member} would write {a thank-you message} on [a small card] and give it {to a teammate.}', 'wg_and_but', 'and で write と give を並べる。teammate は「チームの仲間」。', 'clubCost'),
      ]),
      clubCost: node('手軽さ', 'このルールの手軽さを書こう', [
        option('[less than five minutes]', '5分もかからないが努力が見られていると伝わる', 'This takes [less than five minutes], but it shows that small efforts are noticed.', 'wg_passive', 'are noticed は受け身「気づかれる」。take は「（時間が）かかる」。', 'research'),
        option('[no money]', 'お金も道具もいらない', 'This needs [no money] or equipment, so any club can start it tomorrow.', 'wg_reason_result', 'no A or B で「AもBもない」。so の後ろが結果。', 'research'),
      ]),
      schoolProblem: node('今の問題', '学校の今の問題を書こう', [
        option('[their phones]', '廊下でスマホばかり見て話さない', '{In my school,} {many students} walk {through the hallways} looking at [their phones] {without speaking} {to anyone.}', 'wg_participle', 'looking at ... は「〜を見ながら」（分詞の付帯状況）。without -ing で「〜せずに」。', 'schoolResult'),
        option('[other grades]', 'ほかの学年の人とは話さない', '{In my school,} students seldom {talk to} people {in} [other grades] or {to the school staff.}', 'wg_and_but', 'seldom は「めったに〜ない」。staff は「職員」。', 'schoolResult'),
      ]),
      schoolResult: node('問題の結果', 'その結果どうなっている？', [
        option('[cold]', '学校の雰囲気が冷たく感じられる', '{As a result,} {the atmosphere} {of the school} feels [cold], especially {to new students.}', 'wg_reason_result', 'feel + 形容詞 で「〜に感じられる」。especially to A で「特にAにとって」。', 'schoolHow'),
        option('[help]', '困っていても助けを求めにくい', '{As a result,} students who {have problems} find it hard {to ask} for [help].', 'wg_make_it_to', 'find it hard to do で「〜するのを難しいと思う」。ask for help で「助けを求める」。', 'schoolHow'),
      ]),
      schoolHow: node('やり方', 'ルールの具体的なやり方を書こう', [
        option('[a smile]', '目が合ったら笑顔で「おはよう」', '{Under the new rule,} when {our eyes} meet, we would say {"Good morning"} {with} [a smile].', 'wg_when_clause', 'when our eyes meet で「目が合ったら」。with a smile で「笑顔で」。', 'schoolCost'),
        option('[the first week]', '最初の週は生徒会が門で手本を見せる', '{Under the new rule,} {the student council} would stand {at the gate} {during} [the first week] {to show} {an example.}', 'wg_infinitive_purpose', 'to show an example は目的「手本を見せるために」。during A は「Aの間」。', 'schoolCost'),
      ]),
      schoolCost: node('手軽さ', 'このルールの手軽さを書こう', [
        option('[one second]', '1秒しかかからないがだれかの一日を変える', '{A greeting} takes only [one second], but it can change {how someone feels} {for the whole day.}', 'wg_indirect_question', 'how someone feels で「人がどう感じるか」。take は「（時間が）かかる」。', 'research'),
        option('[shy]', '内気な生徒も参加しやすい', 'Even [shy] students can follow {this rule} because it only requires {a few words.}', 'wg_because', 'Even は「〜でさえ」。require は「必要とする」。', 'research'),
      ]),
      research: node('裏づけ', '研究とのつながりを書こう', [
        option('[respect]', '敬意が人の働きをよくするという研究がある', '{Research shows} that [respect] improves {how people perform,} and {I believe} it {would work} {for students,} too.', 'wg_indirect_question', 'how people perform は improves の目的語。would は「（取り入れたら）〜だろう」。', 'effect'),
        option('[the hospital]', '病院でうまくいったなら学校でもうまくいくはず', 'If {simple rules} worked {in} [the hospital], they should work {in a group of students} {as well.}', 'wg_condition', 'should は「〜のはずだ」という推量にも使う。as well は「〜も」。', 'effect'),
      ]),
      effect: node('効果', 'ルールの効果を書こう', [
        option('[valued]', '大切にされていると感じ、助け合うようになる', 'Everyone would feel [valued] and {would be} {more willing} {to help} {each other.}', 'wg_feeling', 'feel valued で「大切にされていると感じる」。be willing to do で「進んで〜する」。', 'end'),
        option('[talk]', '話しやすくなり、相談もしやすくなる', 'People would {find it easier} {to} [talk] {to each other} and share {their worries.}', 'wg_make_it_to', 'find it easier to do で「〜するのがより楽だと思う」。', 'end'),
      ]),
      end: node('まとめ', '最後にまとめよう', [
        option('[a warmer]', '小さな習慣で集団があたたかく強くなる', '{In short,} {a small habit} {of politeness} could make {our group} [a warmer] and {stronger team.}', 'wg_conclusion', 'a habit of A で「Aの習慣」。make A B で「AをBにする」。', null),
        option('[atmosphere]', '雰囲気は一人一人の小さな行動で決まる', '{In short,} the [atmosphere] {of a group} {depends on} {small actions} {by each member.}', 'wg_conclusion', 'depend on A で「Aしだいだ」。the atmosphere が主語なので depends。', null),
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
    models: [
      'The most interesting thing I have learned in my high school lessons is why the sky is blue. In physics, I learned that sunlight looks white but is actually a mixture of many colors. When sunlight enters the air, it hits tiny particles of gas. Blue light has a shorter wavelength than red light, so it is scattered much more in every direction. Because this scattered blue light reaches our eyes from all parts of the sky, the sky looks blue. This is interesting to me because it changed the way I see everyday things. Before the lesson, I had never asked why the sky has a color at all. Now I know that even a familiar sight can be explained by simple rules of nature.',
    ],
    start: 'topic',
    nodes: {
      topic: node('答え', '何を学んだことにする？', [
        option('[the sky is blue]', '空が青い理由（物理）', '{The most interesting thing} I {have learned} {in my high school lessons} is why [the sky is blue].', 'wg_indirect_question', 'why the sky is blue で「空がなぜ青いか」。疑問文の語順にしない。主語は thing なので is。', 'sky1'),
        option('[DNA]', '細胞の中のDNA（生物）', '{The most interesting thing} I {have learned} {in my high school lessons} is {how much} [DNA] {is packed} {into each of our cells.}', 'wg_indirect_question', 'how much DNA is packed で「どれだけのDNAが詰まっているか」。each of our cells で「細胞の一つ一つ」。', 'dna1'),
      ]),
      sky1: node('説明1', '光について説明しよう', [
        option('[a mixture of many colors]', '日光は白く見えるが多くの色が混ざっている', 'In physics, I learned that sunlight looks white but is actually [a mixture of many colors].', 'wg_look_adj', 'look white で「白く見える」。but で looks と is を並べる。', 'sky2'),
        option('[a prism]', 'プリズムに通すと虹の色に分かれる', '{In physics,} I learned that sunlight splits {into the colors} {of a rainbow} when it {passes through} [a prism].', 'wg_when_clause', 'split into A で「Aに分かれる」。pass through A で「Aを通り抜ける」。', 'sky2'),
      ]),
      sky2: node('説明2', '空気の中で何が起こる？', [
        option('[tiny particles of gas]', '日光は空気の中で気体の小さな粒に当たる', 'When sunlight enters the air, it hits [tiny particles of gas].', 'wg_when_clause', 'When の文が先なのでコンマで区切る。particle は「粒子」。', 'sky3'),
        option('[molecules]', '空気は窒素や酸素の分子でできている', '{The air} {is made of} {nitrogen and oxygen} [molecules], and sunlight hits them {on its way} {to the ground.}', 'wg_passive', 'be made of A で「Aでできている」。on its way to A で「Aへ向かう途中で」。', 'sky3'),
      ]),
      sky3: node('説明3', '青い光だけがどうなる？', [
        option('[a shorter wavelength]', '青い光は波長が短く、ずっと多く散らばる', '{Blue light} has [a shorter wavelength] than {red light,} so it {is scattered} {much more} {in every direction.}', 'wg_comparative_better', 'shorter than で比べる。is scattered は受け身「散らばる」。much は比較級を強める。', 'sky4'),
        option('[bounces]', '青い光は粒に当たって四方へはね返る', '{Compared with} {red light,} {blue light} [bounces] {off these particles} {much more easily} {in all directions.}', 'wg_participle', 'Compared with A で「Aと比べると」。bounce off A で「Aに当たってはね返る」。', 'sky4'),
      ]),
      sky4: node('結論', 'だから空は青く見える', [
        option('[all parts of the sky]', '散らばった青い光が空のあらゆる所から目に届く', 'Because {this scattered blue light} reaches {our eyes} from [all parts of the sky], {the sky} looks blue.', 'wg_because', 'Because の文を先に置くとコンマで区切る。scattered は「散らばった」。', 'skyWhy1'),
        option('[sunset]', '夕方は光の通る道が長いので赤く見える', 'At [sunset], {the light} travels {a longer way} {through the air,} so {most blue light} {is lost} and {the sky looks red.}', 'wg_reason_result', 'travel a longer way で「より長い道のりを進む」。so の後ろに2つの結果。', 'skyWhy1'),
      ]),
      dna1: node('説明1', 'DNAについて説明しよう', [
        option('[instructions]', 'DNAは体を作るための指示が書かれた長い分子', '{In biology,} {I learned} that {DNA is} {a long molecule} that carries the [instructions] {for building} {our bodies.}', 'wg_relative_clause', 'that carries ... が molecule を説明する。instructions for -ing で「〜するための指示」。', 'dna2'),
        option('[a code]', 'DNAは4種類の文字でできた暗号のようなもの', '{In biology,} I learned that DNA works like [a code] {written with} {only four kinds} {of letters.}', 'wg_participle', 'written with ... が a code を後ろから説明する。work like A で「Aのように働く」。', 'dna2'),
      ]),
      dna2: node('説明2', 'どれほどの量？', [
        option('[two meters]', '1つの細胞のDNAをのばすと約2メートル', 'If {the DNA} {in a single cell} {is stretched out,} it is about [two meters] long.', 'wg_condition', 'is stretched out は受け身「のばされる」。about A long で「約Aの長さ」。', 'dna3'),
        option('[the length]', '人間の体の全部のDNAをつなぐと太陽系をこえる長さ', '{In fact,} [the length] {of all the DNA} {in one human body} is {much greater than} {the distance} {from the earth} {to the sun.}', 'wg_comparative_better', 'much greater than で「〜よりはるかに大きい」。the distance from A to B で「AからBまでの距離」。', 'dna3'),
      ]),
      dna3: node('説明3', 'なぜ細胞に入る？', [
        option('[tightly]', '糸巻きのようにきつく巻かれている', 'It fits {inside a tiny cell} because it {is wound} [tightly] {around special proteins,} like {thread around a spool.}', 'wg_because', 'is wound は wind（巻く）の受け身。like A で「Aのように」。', 'dna4'),
        option('[folded]', 'たたまれて小さな核に収まる', 'It is [folded] {many times} {so that} it {can fit} {inside the nucleus,} which is {far smaller than} {a grain of sand.}', 'wg_so_that', 'so that ... can で「〜できるように」。, which が nucleus を説明する。', 'dna4'),
      ]),
      dna4: node('しくみ', 'その後どうなる？', [
        option('[copied]', '細胞が分かれるたびに正確に写される', 'Every time a cell divides, this long chain is [copied] almost perfectly.', 'wg_passive', 'Every time 文 で「〜するたびに」。is copied は受け身。', 'dnaWhy1'),
        option('[reads]', '必要なところだけが読み出される', '{Each cell} [reads] only {the parts} {of the DNA} that it needs {for its own job.}', 'wg_relative_clause', 'that it needs が parts を説明する。Each cell は単数なので reads。', 'dnaWhy1'),
      ]),
      skyWhy1: node('おもしろさ', 'なぜおもしろいかを書こう', [
        option('[everyday things]', 'ふだんの物の見方が変わった', 'This is interesting {to me} because it changed {the way} {I see} [everyday things].', 'wg_because', 'the way I see A で「私がAを見る見方」。interesting to me で「私にとっておもしろい」。', 'skyWhy2'),
        option('[simple]', '身近な疑問の答えが意外に単純だった', 'This is interesting {to me} because {the answer} {to such a familiar question} {turned out} {to be} {so} [simple].', 'wg_because', 'turn out to be A で「Aだと分かる」。such a familiar question で「とても身近な疑問」。', 'skyWhy2'),
      ]),
      skyWhy2: node('おもしろさ2', 'もう少しくわしく書こう', [
        option('[at all]', '授業の前はそもそも疑問に思わなかった', '{Before the lesson,} I {had never asked} why {the sky} has {a color} [at all].', 'wg_past_perfect', 'had never asked は過去完了「（授業より前に）一度も〜したことがなかった」。at all は「そもそも」。', 'skyWhy3'),
        option('[small questions]', '小さな疑問を大切にするようになった', '{Since then,} I {have started} {to pay attention} {to} [small questions] {in daily life.}', 'wg_present_perfect', 'Since then, で「それ以来」。have started は現在完了。', 'skyWhy3'),
      ]),
      skyWhy3: node('締め', '最後の一文を選ぼう', [
        option('[a familiar sight]', 'なじみのある物も自然の決まりで説明できる', 'Now I know that even [a familiar sight] {can be explained} {by simple rules} {of nature.}', 'wg_passive', 'can be explained で「説明されうる」。even は「〜でさえ」。', null),
        option('[science]', '科学で世界の見え方が変わる', 'Now I believe that [science] can make {the world around us} {look new.}', 'wg_make_oc', 'make A 動詞の原形 で「Aに〜させる」。look new で「新しく見える」。', null),
      ]),
      dnaWhy1: node('おもしろさ', 'なぜおもしろいかを書こう', [
        option('[my own body]', '自分の体のすごさが分かった', 'This is interesting {to me} because it showed me {how amazing} [my own body] is.', 'wg_indirect_question', 'show 人 how ... で「人にどれほど〜かを見せる」。疑問文の語順にしない。', 'dnaWhy2'),
        option('[too small to see]', '目に見えないほど小さな所に大きな情報がある', 'This is interesting to me because something [too small to see] holds so much information.', 'wg_too_to', 'too 〜 to do で「…するには〜すぎる」。so much で「とても多くの」。', 'dnaWhy2'),
      ]),
      dnaWhy2: node('おもしろさ2', 'もう少しくわしく書こう', [
        option('[never thought about]', '授業の前は考えたこともなかった', 'Before the lesson, I had [never thought about] what is inside my cells.', 'wg_past_perfect', 'had never thought は過去完了。what is inside ... は about の目的語。', 'dnaWhy3'),
        option('[medicine]', '医学への興味がわいた', 'Since then, I have become interested in [medicine] and genetics.', 'wg_present_perfect', 'have become は現在完了。genetics は「遺伝学」。', 'dnaWhy3'),
      ]),
      dnaWhy3: node('締め', '最後の一文を選ぼう', [
        option('[a small world]', '体の中には小さな世界が広がっている', 'Now I know that {there is} [a small world] {full of surprises} {inside each of us.}', 'wg_there_is', 'there is A で「Aがある」。full of A が world を後ろから説明する。', null),
        option('[science]', '科学で自分の見え方が変わる', 'Now I believe that [science] can make even {our own bodies} {look new.}', 'wg_make_oc', 'make A 動詞の原形 で「Aに〜させる」。even は「〜でさえ」。', null),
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
    models: [
      'The person I would like to write about is Helen Keller. She was born in Alabama in the United States in 1880. When she was less than two years old, a serious illness left her unable to see or hear. Because she could not communicate, she often became angry as a child. Her life changed when a teacher, Anne Sullivan, came to her home in 1887. Sullivan spelled words into Helen\'s hand, and one day, as water flowed over one hand, Helen understood that the letters spelled into the other meant "water." After that, she learned words quickly. She later graduated from college and spent her life working for people with disabilities. Her story teaches me that patient support and strong will can overcome barriers that seem impossible.',
    ],
    start: 'person',
    nodes: {
      person: node('人物', 'だれについて書く？', [
        option('[Helen Keller]', 'ヘレン・ケラー', 'The person I would like to write about is [Helen Keller].', 'wg_contact_clause', 'The person I would like to write about で「私が書きたい人」。about を最後に残す。', 'keller1'),
        option('[my grandmother]', '自分の祖母', 'The person I would like to write about is [my grandmother].', 'wg_contact_clause', 'I would like to write about が person を説明する。前置詞 about を落とさない。', 'grand1'),
      ]),
      keller1: node('背景', '生まれと背景を書こう', [
        option('[in 1880]', '1880年にアメリカのアラバマ州で生まれた', 'She was born in Alabama in the United States [in 1880].', 'wg_passive', 'be born で「生まれる」。場所は小さい所から大きい所へ並べる。', 'keller2'),
        option('[an American writer]', 'アメリカの作家で社会運動家', 'She was [an American writer] and activist who was born in 1880.', 'wg_relative_clause', 'who was born ... が writer and activist を説明する。', 'keller2'),
      ]),
      keller2: node('困難', 'どんな困難だった？', [
        option('[unable to see or hear]', '2歳になる前に病気で目も耳も不自由になった', 'When she was {less than} {two years old,} {a serious illness} left her [unable to see or hear].', 'wg_leave_oc', 'leave A B で「AをBの状態にする」。unable to do で「〜できない」。', 'keller3'),
        option('[her sight and hearing]', '幼いときに病気で視力と聴力を失った', '{As a baby,} she lost [her sight and hearing] {because of} {a serious illness} and {could not} understand language.', 'wg_due_to', 'because of A で「Aのために」。後ろは名詞。', 'keller3'),
      ]),
      keller3: node('困難のくわしさ', '困難をくわしく書こう', [
        option('[communicate]', '気持ちを伝えられず、よくかんしゃくを起こした', 'Because she could not [communicate], she often became angry as a child.', 'wg_because', 'Because の文を先に置くとコンマで区切る。as a child は「子どものころ」。', 'keller4'),
        option('[the world around her]', 'まわりの世界を理解できなかった', '{For years,} she had {no way} {to understand} [the world around her] or tell people {what she wanted.}', 'wg_infinitive_purpose', 'no way to do で「〜する方法がない」。For years は「何年もの間」。', 'keller4'),
      ]),
      keller4: node('転機', '転機を書こう', [
        option('[Anne Sullivan]', '1887年に先生のアン・サリバンが来た', '{Her life} changed when {a teacher,} [Anne Sullivan], came {to her home} {in 1887.}', 'wg_when_clause', 'a teacher, Anne Sullivan, の2つは同じ人（同格）。コンマではさむ。', 'keller5'),
        option('[a new teacher]', '新しい先生が来て人生が変わった', 'Everything changed {in 1887,} when [a new teacher], {Anne Sullivan,} began {to live} {with her family.}', 'wg_relative_clause', ', when ... が 1887 を説明する（非制限用法）。', 'keller5'),
      ]),
      keller5: node('乗りこえ方', 'どうやって乗りこえた？', [
        option('[water]', '片手に水を受けながら、もう一方の手のつづりが「水」だと分かった', '{Sullivan spelled words} {into Helen\'s hand,} and {one day,} {as water flowed} {over one hand,} {Helen understood} that {the letters spelled} {into the other} meant "[water]."', 'wg_participle', 'the letters spelled into the other の spelled は letters を説明する。as は「〜しているときに」。', 'keller6'),
        option('[finger spelling]', '指文字で言葉を教えた', 'Sullivan {taught her words} {through} [finger spelling], and Helen {finally understood} that {everything around her} {has a name.}', 'wg_give_oo', 'teach 人 物 で「人に物を教える」。through A は「Aを通して」。', 'keller6'),
      ]),
      keller6: node('その後', 'その後どうなった？', [
        option('[people with disabilities]', '大学を卒業し、障害のある人のために一生働いた', '{After that,} she learned words quickly. She later {graduated from college} and {spent her life} {working for} [people with disabilities].', 'wg_spend_ing', 'spend A -ing で「〜してAを過ごす」。graduate from A で「Aを卒業する」。', 'kellerLesson'),
        option('[many books]', '大学を出て多くの本を書いた', '{After that,} {she learned} {to read, write,} and {even speak.} She {went on} {to finish college} and wrote [many books] {about her life.}', 'wg_and_but', 'go on to do で「続けて〜する」。learn to do で「〜できるようになる」。', 'kellerLesson'),
      ]),
      grand1: node('背景', '祖母の背景を書こう', [
        option('[a small fishing town]', '78歳で漁師町に住んでいる', 'She is seventy-eight years old and lives in [a small fishing town] in Iwate.', 'wg_simple_present', 'and で is と lives を並べる。town in Iwate のように小さい所から大きい所へ。', 'grand2'),
        option('[a farmer]', '80歳で今も畑で働いている', 'She is {eighty years old} and still works {as} [a farmer] {in a small village} {in Nagano.}', 'wg_simple_present', 'still は一般動詞の前。work as A で「Aとして働く」。', 'grand2'),
      ]),
      grand2: node('困難', 'どんな困難だった？', [
        option('[her husband]', '60歳のときに夫を病気で亡くした', 'When she was sixty, she lost [her husband] {to a sudden illness} and {had to} {live alone.}', 'wg_have_to', 'lose A to B で「BでAを失う」。had to は have to の過去。', 'grand3'),
        option('[her house]', '台風で家を失った', 'When she was sixty, {a typhoon} destroyed [her house] and {most of the things} she {had owned} {for decades.}', 'wg_contact_clause', 'the things she owned で「彼女が持っていた物」。she owned が things を説明する。', 'grand3'),
      ]),
      grand3: node('困難のくわしさ', '困難をくわしく書こう', [
        option('[get out of bed]', '何か月もベッドから出られないほど落ちこんだ', 'For several months, she felt so sad that she could hardly [get out of bed].', 'wg_so_that', 'so 〜 that ... で「とても〜なので…」。hardly は「ほとんど〜ない」。', 'grand3b'),
        option('[start again]', '年を取ってからやり直すのは不可能に思えた', '{At her age,} it seemed impossible {to} [start again] {from nothing} and {rebuild everything.}', 'wg_it_to', 'it seemed impossible to do で「〜するのは不可能に思えた」。from nothing は「ゼロから」。', 'grand3b'),
      ]),
      grand3b: node('困難のくわしさ2', 'まわりの様子を書こう', [
        option('[her friends]', '友達に会わなくなり、ほとんど毎日、家にいた', 'She stopped meeting [her friends] and stayed at home almost every day.', 'wg_stop_ing', 'stop -ing で「〜するのをやめる」。stop to do（〜するために止まる）と区別する。', 'grand4'),
        option('[nobody to talk to]', '子どもは東京に住み、近くに話し相手がいなかった', 'Her children lived in Tokyo, so she had [nobody to talk to] nearby.', 'wg_reason_result', 'nobody to talk to で「話す相手がだれもいない」。to のあとの to を落とさない。', 'grand4'),
      ]),
      grand4: node('転機', '転機を書こう', [
        option('[a cooking class]', '近所の人に誘われて料理教室に通い始めた', 'Then {a neighbor} invited her {to join} [a cooking class] {at the community center} {near her home.}', 'wg_invite_to', 'invite 人 to do で「人を〜するよう誘う」。community center は「公民館」。', 'grand5'),
        option('[volunteers]', 'ボランティアが家の片付けを手伝ってくれた', 'Then [volunteers] {from all over Japan} came {to help her} {clean up her land} and {repair her house.}', 'wg_infinitive_purpose', 'came to help で「手伝いに来た」。help 人 動詞の原形。', 'grand5'),
      ]),
      grand5: node('乗りこえ方', 'どうやって乗りこえた？', [
        option('[teaches]', '料理が得意になり、今は子どもに教えている', '{She discovered} that {she was} {good at cooking,} and {now she} [teaches] {local children} {every weekend} {at the center.}', 'wg_and_but', 'be good at -ing で「〜するのが得意だ」。now で今の話へ移る。', 'grandLesson'),
        option('[rebuilt]', '少しずつ家を建て直し、今度はほかの被災者を手伝っている', '{Little by little,} she [rebuilt] {her life,} and now she helps {other people} who {have lost} {their homes.}', 'wg_present_perfect', 'Little by little で「少しずつ」。who have lost は現在完了。', 'grandLesson'),
      ]),
      kellerLesson: node('学んだこと', 'その人から学んだことを書こう', [
        option('[barriers]', '支えと強い意志があれば乗りこえられる', '{Her story} teaches me that {patient support} and {strong will} can overcome [barriers] that {seem impossible.}', 'wg_relative_clause', 'that seem impossible が barriers を説明する。teach 人 that ... で「人に〜と教える」。', null),
        option('[a teacher]', 'よい先生は人の人生を変えられる', '{Her story} teaches me that [a teacher] who {never gives up} can change {a person\'s whole life.}', 'wg_relative_clause', 'who never gives up が teacher を説明する。gives の s は teacher に合わせる。', null),
      ]),
      grandLesson: node('学んだこと', 'その人から学んだことを書こう', [
        option('[never too late]', 'やり直すのに遅すぎることはない', '{Her story} teaches me that {it is} [never too late] {to start} {a new chapter} {in life.}', 'wg_it_to', 'it is never too late to do で「〜するのに遅すぎることはない」。', null),
        option('[people around us]', 'まわりの人の支えで立ち直れる', '{Her story} teaches me that [people around us] can help us {stand up again} {after a great loss.}', 'wg_help_do', 'help 人 動詞の原形。stand up again で「再び立ち上がる」。', null),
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
    question: 'What is one major reason that young Japanese people tend not to be interested in politics, and what can be done to improve this situation?',
    task: '(1) 若者が政治に関心を持たない大きな理由を1つ、(2) それをふまえて若者が政治に参加するためにできることを、具体例を入れて120〜150語の英語で書く。',
    wordRange: [120, 150],
    rubric: ['大きな理由を1つ示した', '理由を具体例で説明した', '理由に合う対策を書いた', '対策の効果を書いた'],
    models: [
      'One major reason that young Japanese people are not interested in politics is that they do not see how it affects their daily lives. Politics often looks like a distant world of older politicians arguing on TV. For example, many students do not realize that decisions about school fees, bus fares, and part-time wages are all made through politics. Because this connection is invisible, voting seems meaningless to them. To improve this situation, schools should connect politics to issues students already care about. Students could research a local problem, such as the lack of safe bike lanes, and present a proposal to the city council. When they see their ideas being discussed by real decision-makers, they will understand that their voices matter. This experience would encourage them to vote and to stay involved.',
    ],
    start: 'reason',
    nodes: {
      reason: node('理由', '大きな理由を1つ選ぼう', [
        option('[their daily lives]', '政治が自分の暮らしにどう関わるか見えない', '{One major reason} that {young Japanese people} {are not interested} {in politics} {is that} they {do not see} {how it affects} [their daily lives].', 'wg_reason_is_that', 'The reason is that ... で「理由は〜ということだ」。how it affects ... は see の目的語。', 'r1'),
        option('[change anything]', '自分の一票では何も変わらないと思っている', '{One major reason} that {young Japanese people} {are not interested} {in politics} {is that} {they believe} {one vote} cannot [change anything].', 'wg_reason_is_that', 'is that 節の中に believe の that 節が入る（that は省略）。', 'v1'),
      ]),
      r1: node('理由の説明', '理由を説明しよう', [
        option('[a distant world]', '政治はテレビで年配の政治家が言い争う遠い世界に見える', 'Politics often looks like [a distant world] of older politicians arguing on TV.', 'wg_look_adj', 'look like A で「Aのように見える」。politicians arguing の arguing は politicians を説明する。', 'r2'),
        option('[difficult words]', 'ニュースは難しい言葉が多く分かりにくい', '{News about politics} is {full of} [difficult words], so it is hard {for young people} {to follow.}', 'wg_it_to', 'it is hard for 人 to do で「人が〜するのは難しい」。be full of A で「Aでいっぱいだ」。', 'r2'),
      ]),
      r2: node('具体例', '具体例を書こう', [
        option('[school fees]', '学費・運賃・時給も政治で決まると気づいていない', 'For example, {many students} {do not realize} that {decisions about} [school fees], {bus fares,} and {part-time wages} {are all made} {through politics.}', 'wg_passive', 'are made は受け身。decisions が主語なので are。', 'r3'),
        option('[the tax]', '買い物の消費税も政治で決まる', 'For example, {few students} {think about} why [the tax] {on things} {they buy} {every day} changes.', 'wg_indirect_question', 'why the tax ... changes で「なぜ税が変わるのか」。few は「ほとんどいない」。', 'r3'),
      ]),
      r3: node('理由のまとめ', '理由をまとめよう', [
        option('[meaningless]', 'つながりが見えないので投票は無意味に思える', 'Because this connection is invisible, voting seems [meaningless] to them.', 'wg_because', 'seem + 形容詞 で「〜に思える」。voting が主語の動名詞。', 'r4'),
        option('[someone else\'s problem]', '政治はほかの人の問題だと感じる', 'As a result, they feel that politics is [someone else\'s problem].', 'wg_reason_result', 'someone else\'s で「だれかほかの人の」。', 'r4'),
      ]),
      r4: node('対策', '理由に合う対策を選ぼう', [
        option('[issues students already care about]', '学校で、生徒が関心のある問題と政治を結びつける', 'To improve this situation, schools should connect politics to [issues students already care about].', 'wg_infinitive_purpose', 'To improve ... は目的。issues students care about で「生徒が気にかける問題」。', 'r5'),
        option('[explain]', '報道が若者の暮らしへの影響を説明する', '{To improve} {this situation,} {the media} should [explain] how {each policy} would change {the lives of young people.}', 'wg_infinitive_purpose', 'how each policy would change ... は explain の目的語。', 'r5b'),
      ]),
      r5: node('対策のやり方', '具体的なやり方を書こう', [
        option('[the city council]', '地域の問題を調べて市議会に提案する', 'Students could research {a local problem,} {such as} {the lack of safe bike lanes,} and present {a proposal} {to} [the city council].', 'wg_example', 'such as A で「Aのような」。and で research と present を並べる。', 'r6'),
        option('[mock elections]', '本物の候補者の公約で模擬選挙をする', 'Students could hold [mock elections] using {the real promises} {of local candidates} and then {discuss the results.}', 'wg_participle', 'using ... は「〜を使って」。mock election は「模擬選挙」。', 'r6'),
      ]),
      r5b: node('対策のやり方', '具体的なやり方を書こう', [
        option('[short videos]', '若者がよく見る短い動画で伝える', '{For instance,} they could make [short videos] {for social media,} which {young people} check {every day.}', 'wg_relative_clause', ', which が social media を説明する。For instance, は For example, と同じ。', 'r6'),
        option('[part-time workers]', 'アルバイトの人の目線で説明する', '{For instance,} they could show how {a new law} {would affect} [part-time workers] {and students.}', 'wg_indirect_question', 'how a new law would affect ... は show の目的語。', 'r6'),
      ]),
      r6: node('効果', '対策の効果を書こう', [
        option('[their voices matter]', '自分の意見が大事だと分かる', 'When they see {their ideas} {being discussed} {by real decision-makers,} they will understand that [their voices matter].', 'wg_see_ing', 'see A being discussed で「Aが話し合われているのを見る」。matter は「重要だ」という動詞。', 'r7'),
        option('[real]', '政治が身近なものに感じられる', '{Through this experience,} politics will feel [real] and {close to their lives} {instead of distant.}', 'wg_feeling', 'feel + 形容詞 で「〜に感じられる」。close to A で「Aに近い」。', 'r7'),
      ]),
      r7: node('締め', '最後の一文を選ぼう', [
        option('[stay involved]', '投票し、関わり続けるようになる', 'This experience would encourage them to vote and to [stay involved].', 'wg_encourage_to', 'encourage 人 to do で「人に〜するよう促す」。stay involved で「関わり続ける」。', null),
        option('[the first step]', '関心を持つことが参加への第一歩', 'Interest is [the first step] {toward participation,} and schools can help {young people} {take it.}', 'wg_conclusion', 'the first step toward A で「Aへの第一歩」。', null),
      ]),
      v1: node('理由の説明', '理由を説明しよう', [
        option('[older people]', '高齢者の数が多く、若者の票は少なく見える', '{In Japan,} {there are} {many more} [older people] than {young people,} so {young votes} seem small.', 'wg_there_is', 'many more A than B で「BよりずっとたくさんのA」。', 'v2'),
        option('[promises]', '選挙の約束が守られないのを見てきた', 'They {have seen} many [promises] {made during elections} and then forgotten {after the votes} {were counted.}', 'wg_present_perfect', 'promises made ... and forgotten で「されて忘れられた約束」（過去分詞が promises を説明する）。', 'v2'),
      ]),
      v2: node('具体例', '具体例を書こう', [
        option('[turnout]', '若者の投票率は高齢者の半分ほどのこともある', 'For example, {the voter} [turnout] {of people} {in their twenties} is often {far lower than} {that of people} {in their sixties.}', 'wg_that_of', 'that of A は前の名詞（turnout）のくり返しを避ける形。far は比較級を強める。', 'v3'),
        option('[pensions]', '政治家は年金の話ばかりする', 'For example, politicians often {talk about} [pensions] but rarely {about the costs} {of university} {or child care.}', 'wg_and_but', 'but rarely about ... で talk の後ろを省いて並べる。pension は「年金」。', 'v3'),
      ]),
      v3: node('理由のまとめ', '理由をまとめよう', [
        option('[a cycle]', '若者が投票しないので若者向けの政策が減る悪い循環', 'This creates [a cycle]: {young people} {do not vote,} so politicians {pay less attention} {to them.}', 'wg_reason_result', 'コロンの後ろで a cycle の中身を説明する。pay attention to A で「Aに注意を払う」。', 'v4'),
        option('[powerless]', '若者は無力だと感じている', '{As a result,} {many young people} feel [powerless] and decide {not to vote} {at all.}', 'wg_reason_result', 'feel + 形容詞。powerless は「無力な」。', 'v4'),
      ]),
      v4: node('対策', '理由に合う対策を選ぼう', [
        option('[online voting]', 'ネット投票で投票を楽にする', '{To improve} {this situation,} {the government} should introduce [online voting] {so that} voting becomes easier {for busy students.}', 'wg_so_that', 'so that ... で「〜するように」。introduce は「導入する」。', 'v5'),
        option('[real results]', '若者の声で実際に変わった例を見せる', '{To improve} {this situation,} {local governments} should show [real results] that {came from} {young people\'s opinions.}', 'wg_relative_clause', 'that came from ... が results を説明する。', 'v5'),
      ]),
      v5: node('対策のやり方', '具体的なやり方を書こう', [
        option('[a smartphone]', 'スマホで安全に投票できる仕組み', 'If students could {vote safely} {with} [a smartphone], they {would not need} {to visit} {a polling station.}', 'wg_subjunctive', 'If + 過去形, would ... は今の事実と違う仮定（仮定法過去）。polling station は「投票所」。', 'v6'),
        option('[a skate park]', '中高生の意見で公園にスケート場ができた例', 'For example, {a city} could share how {a request} {from high school students} {led to} [a skate park] {in a public park.}', 'wg_indirect_question', 'lead to A で「Aにつながる」。how ... led to は share の目的語。', 'v6'),
      ]),
      v6: node('効果', '対策の効果を書こう', [
        option('[make a difference]', '一票でも変えられると信じられる', 'Such changes would help young people believe that they can [make a difference].', 'wg_help_do', 'help 人 動詞の原形。make a difference で「変化を生む」。', 'v7'),
        option('[politicians]', '政治家も若者の声を聞くようになる', 'Then [politicians] would start listening {to young people} seriously and {making policies} {for them.}', 'wg_would', 'would は「（そうなれば）〜するだろう」。start -ing で「〜し始める」。', 'v7'),
      ]),
      v7: node('締め', '最後の一文を選ぼう', [
        option('[stay involved]', '投票し、関わり続けるようになる', 'This would encourage them to vote and to [stay involved].', 'wg_encourage_to', 'encourage 人 to do で「人に〜するよう促す」。', null),
        option('[the future]', '若者の参加が国の未来を形づくる', '{After all,} {young people} are {the ones} who {will live with} [the future] {these decisions create.}', 'wg_contact_clause', 'the future these decisions create で「これらの決定が生む未来」。After all は「結局のところ」。', null),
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
    models: [
      'If I could start an NPO, I would create one that matches elderly people living alone with university students who need cheap housing. In many Japanese cities, the number of older people living by themselves is increasing, and some of them rarely talk to anyone for days. At the same time, students who move to cities often struggle with high rents. My NPO would connect these two groups. A student would live in a spare room for a low rent and, in return, spend time with the owner, for example by eating dinner together. The NPO would carefully interview both sides and visit regularly to prevent problems. This idea solves two problems at once without large costs. In conclusion, I believe this NPO is needed because it turns loneliness and high rents into a chance for mutual support.',
    ],
    start: 'kind',
    nodes: {
      kind: node('始めるもの', '事業かNPOか、何を始める？', [
        option('[an NPO]', '一人暮らしの高齢者と学生を結ぶNPO', '{If I could start} [an NPO], {I would create one} that matches {elderly people living alone} {with university students} {who need} {cheap housing.}', 'wg_subjunctive', 'If I could ..., I would ... は仮定法過去。match A with B で「AとBを組み合わせる」。', 'npo1'),
        option('[a business]', '地元の野菜を学校給食に届ける事業', '{If I could start} [a business], {I would create} {a service} that {delivers vegetables} {from local farms} {to school kitchens.}', 'wg_subjunctive', 'If I could ..., I would ... は仮定法過去。deliver A to B で「AをBへ届ける」。', 'biz1'),
      ]),
      npo1: node('必要な理由1', '1つ目の背景を書こう', [
        option('[living by themselves]', '一人暮らしの高齢者が増え、何日もだれとも話さない人もいる', '{In many Japanese cities,} {the number of older people} [living by themselves] {is increasing,} and {some of them} rarely {talk to anyone} {for days.}', 'wg_number_of', 'the number of A は単数扱いで is increasing。living by themselves が people を説明する。', 'npo2'),
        option('[lonely]', '一人暮らしの高齢者はさびしく、助けを求めにくい', '{Many older people} who {live alone} feel [lonely] and find it hard {to ask for help.}', 'wg_make_it_to', 'find it hard to do で「〜するのを難しいと思う」。', 'npo2'),
      ]),
      npo2: node('必要な理由2', 'もう1つの背景を書こう', [
        option('[high rents]', '都会に出る学生は高い家賃に苦しむ', '{At the same time,} students who {move to cities} often {struggle with} [high rents].', 'wg_relative_clause', 'who move to cities が students を説明する。struggle with A で「Aに苦しむ」。', 'npo3'),
        option('[part-time jobs]', '学生は家賃のためにアルバイトを増やし勉強時間が減る', '{At the same time,} {many students} {work long hours} {at} [part-time jobs] {to pay their rent} and have {little time to study.}', 'wg_infinitive_purpose', 'to pay は目的。little time to study で「勉強する時間がほとんどない」。', 'npo3'),
      ]),
      npo3: node('活動', '具体的な活動を書こう', [
        option('[a spare room]', '学生が空き部屋に安く住み、代わりに家主と時間を過ごす', '{My NPO would connect these two groups.} {A student would live} {in} [a spare room] {for a low rent} and, {in return,} {spend time} {with the owner,} {for example by eating dinner together.}', 'wg_by_ing', 'in return は「お返しに」。by eating ... or helping ... で「〜することによって」。', 'npo4'),
        option('[talk partners]', '学生が週に一度話し相手になり、家賃の補助を受ける', '{My NPO would connect these two groups.} {Students would visit} {older people} {once a week} {as} [talk partners] and {receive help} {with their rent} {from the NPO in return.}', 'wg_and_but', 'as A で「Aとして」。receive help with A で「Aの援助を受ける」。', 'npo4'),
      ]),
      npo4: node('くふう', '問題を防ぐくふうを書こう', [
        option('[prevent problems]', '両方に面接し、定期的に訪ねて問題を防ぐ', 'The NPO would carefully interview both sides and visit regularly to [prevent problems].', 'wg_infinitive_purpose', 'to prevent は目的「防ぐために」。regularly は「定期的に」。', 'npo5'),
        option('[a contract]', '始める前に約束を文書で交わす', 'Before they start, both sides would sign [a contract] that lists clear rules.', 'wg_relative_clause', 'that lists ... が contract を説明する。Before の中は現在形。', 'npo5'),
      ]),
      npo5: node('よさ', 'この案のよさを書こう', [
        option('[two problems]', '大きな費用なしに2つの問題を同時に解決する', 'This idea solves [two problems] at once without large costs.', 'wg_simple_present', 'at once で「同時に」。without A で「Aなしに」。', 'npoEnd'),
        option('[empty rooms]', 'すでにある空き部屋を使える', 'It also makes good use of [empty rooms] that already exist.', 'wg_relative_clause', 'make good use of A で「Aをうまく使う」。that already exist が rooms を説明する。', 'npoEnd'),
      ]),
      npoEnd: node('結論', '結論でまとめよう', [
        option('[mutual support]', '孤独と高い家賃を支え合いの機会に変える', '{In conclusion,} I believe {this NPO} {is needed} because it turns {loneliness and high rents} {into a chance} {for} [mutual support].', 'wg_conclusion', 'turn A into B で「AをBに変える」。mutual support は「支え合い」。', null),
        option('[different generations]', '世代をつなぐNPOは社会に必要', '{In conclusion,} {an NPO} that brings [different generations] together {is needed} {in our aging society.}', 'wg_conclusion', 'bring A together で「Aを結びつける」。aging society は「高齢化社会」。', null),
      ]),
      biz1: node('必要な理由1', '1つ目の背景を書こう', [
        option('[cannot sell]', '形が悪いだけで売れない野菜が多い', '{Many farmers} [cannot sell] vegetables that are {slightly damaged} {or the wrong shape,} so {a lot of good food} {is thrown away.}', 'wg_passive', 'is thrown away は受け身。the wrong shape は「（売るには）ふさわしくない形」。', 'biz2'),
        option('[imported]', '給食の材料の多くが輸入品', '{Many school kitchens} use [imported] food because it is {cheaper and easier} {to get} {in large amounts.}', 'wg_because', 'imported は「輸入された」。easier to get で「手に入りやすい」。', 'biz2'),
      ]),
      biz2: node('必要な理由2', 'もう1つの背景を書こう', [
        option('[where their food comes from]', '子どもは食べ物がどこから来るか知らない', '{At the same time,} {many children} {do not know} [where their food comes from] or {who grows it.}', 'wg_indirect_question', 'where their food comes from で「食べ物がどこから来るか」。疑問文の語順にしない。', 'biz3'),
        option('[farmers are aging]', '農家は高齢化し、後継ぎが少ない', '{At the same time,} [farmers are aging], and {few young people} want {to take over} {their farms.}', 'wg_and_but', 'are aging は進行形「高齢化している」。take over A で「Aを引き継ぐ」。', 'biz3'),
      ]),
      biz3: node('活動', '具体的な活動を書こう', [
        option('[a fair price]', '近くの農家から適正な値段で買い、毎朝学校へ届ける', '{My company} would buy {these vegetables} {at} [a fair price] {from nearby farms} and deliver them {to schools} {every morning.}', 'wg_and_but', 'at a fair price で「適正な値段で」。and で buy と deliver を並べる。', 'biz4'),
        option('[an online system]', 'ネットの仕組みで農家と学校を直接つなぐ', '{My company} would build [an online system] that lets {farmers and school cooks} trade directly {every week.}', 'wg_let_do', 'let A 動詞の原形 で「Aに〜させる」。directly は「直接」。', 'biz4'),
      ]),
      biz4: node('くふう', '学びにつなげるくふうを書こう', [
        option('[visit classrooms]', '農家が教室を訪ね野菜の育て方を話す', 'Farmers would also [visit classrooms] {to talk about} how they grow {the vegetables} {in each season.}', 'wg_infinitive_purpose', 'to talk は目的。how they grow ... は about の目的語。', 'biz5'),
        option('[the farm\'s name]', '献立に農家の名前をのせる', '{Each school menu} would show [the farm\'s name], so children could see {who grew} {their lunch.}', 'wg_reason_result', 'so の後ろが結果。who grew their lunch は see の目的語。', 'biz5'),
      ]),
      biz5: node('よさ', 'この案のよさを書こう', [
        option('[several problems]', '費用をおさえていくつもの問題を解決する', '{This business} would solve [several problems] {at once} while {keeping costs low} {for schools and families.}', 'wg_participle', 'while keeping costs low で「費用を低くおさえながら」。at once は「同時に」。', 'bizEnd'),
        option('[earn more]', '農家の収入も増える', 'It would also help {local farmers} [earn more] {from crops} they {used to} {throw away.}', 'wg_help_do', 'help 人 動詞の原形。crops they used to throw away で「以前は捨てていた作物」。', 'bizEnd'),
      ]),
      bizEnd: node('結論', '結論でまとめよう', [
        option('[the community]', '地域全体を支える事業なので必要', '{In conclusion,} I believe {this business} {is needed} because it supports [the community] {as a whole,} {from farms to classrooms.}', 'wg_conclusion', 'as a whole で「全体として」。is needed は受け身。', null),
        option('[waste]', '食べ物のむだを学びに変える', '{In conclusion,} {this business} {is needed} because it turns food [waste] {into healthy meals} {and lessons} {for children.}', 'wg_conclusion', 'turn A into B で「AをBに変える」。', null),
      ]),
    },
  }),
]
