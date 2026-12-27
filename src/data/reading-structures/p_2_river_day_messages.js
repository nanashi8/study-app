import { st } from './entry.js'

export default Object.freeze([
  st('[S This notice] [V appeared] [M {前| on the website {前| of Hinode City}}] [M {前| in April}].', {
    chunks: [
      ['This notice appeared on the website', 'この案内はウェブサイトにのりました'],
      ['of Hinode City in April', 'ひので市の、4月に'],
    ],
    notes: {
      'This notice appeared on the website': 'appear はここでは「（記事などが）のる」です。',
    },
  }),
  st('[S River Day] [V will take place] [M {前| on the third Sunday}] [M {前| in May}].', {
    chunks: [
      ['River Day will take place', '「川の日」は行われます'],
      ['on the third Sunday in May', '5月の第3日曜日に'],
    ],
    notes: {
      'River Day will take place': 'take place で「（行事が）行われる」です。',
    },
  }),
  st('[S Volunteers] [V can choose] [O one {前| of three activities}], [接 and] [S each group] [V has] [O a leader].', {
    chunks: [
      ['Volunteers can choose one', 'ボランティアは1つを選べます'],
      ['of three activities,', '3つの活動のうちの'],
      ['and each group has a leader', 'それぞれのグループには班長がいます'],
    ],
    notes: {
      'and each group has a leader': 'each の後ろは単数形なので、動詞は has です。',
    },
  }),
  st('[S Group A] [V collects] [O trash] [M {前| along the bank}], [接 and] [S its members] [V must be] [C {数量| at least twelve years} old].', {
    chunks: [
      ['Group A collects trash along the bank,', 'グループAは岸に沿ってごみを集め'],
      ['and its members must be', '参加者は〜でなければなりません'],
      ['at least twelve years old', '少なくとも12歳'],
    ],
    notes: {
      'at least twelve years old': 'at least は「少なくとも」。12歳の人も入ります。',
    },
  }),
  st('[S Group B] [V counts] [O {並列| fish | and insects}] [M {前| in shallow water}], [接 so] [S its members] [V need] [O long boots].', {
    chunks: [
      ['Group B counts fish and insects', 'グループBは魚や虫の数を数えます'],
      ['in shallow water,', '浅い水の中で'],
      ['so its members need long boots', 'だから、参加者には長靴が必要です'],
    ],
    notes: {
      'so its members need long boots': 'so の前（水の中で数える）が理由、後ろ（長靴が必要）が結果です。',
    },
  }),
  st('[S Group C] [V prepares] [O lunch] [M {前| at the community center}], [接 and] [S anyone] [V can join] [O it].', {
    chunks: [
      ['Group C prepares lunch', 'グループCは昼食を用意します'],
      ['at the community center,', '公民館で'],
      ['and anyone can join it', 'だれでもそれに参加できます'],
    ],
    notes: {
      'and anyone can join it': 'anyone は「だれでも」。年齢の決まりがないということです。',
    },
  }),
  st('[S People {関係>People| [S who] [V want] [O {to:名詞| [V to join]}]}] [V must send] [O a form] [M {前| by the end {前| of April}}].', {
    chunks: [
      ['People who want to join', '参加したい人は'],
      ['must send a form', '申込書を送らなければなりません'],
      ['by the end of April', '4月の終わりまでに'],
    ],
    notes: {
      'by the end of April': 'by は「〜までに」という期限。until（〜までずっと）と区別します。',
    },
  }),
  st('[S Emi] [V sent] [O an email] [M {前| to her cousin Daniel}] [M {前| on the same day}].', {
    chunks: [
      ['Emi sent an email', 'エミはメールを送りました'],
      ['to her cousin Daniel', 'いとこのダニエルに'],
      ['on the same day', '同じ日に'],
    ],
    notes: {
      'on the same day': '案内がのった日と同じ日、ということです。',
    },
  }),
  st('[S She] [V explained] [O {that節| [接 that] [S she] [V had joined] [O Group A] [M last year] [接 and] [V had enjoyed] [O the work]}].', {
    chunks: [
      ['She explained that she', '彼女は、自分が〜と説明しました'],
      ['had joined Group A last year', '去年グループAに参加し'],
      ['and had enjoyed the work', 'その作業を楽しんだ（と）'],
    ],
    notes: {
      'had joined Group A last year': 'had joined と had enjoyed は、メールを書いた時より前のことを表す過去完了です。',
    },
  }),
  st('[M This year], [M however], [S she] [V wants] [O {to:名詞| [V to learn] [M {前| about the animals {関係>the animals| [S that] [V live] [M {前| in the river}]}}]}].', {
    chunks: [
      ['This year, however,', 'しかし今年は'],
      ['she wants to learn', '彼女は学びたいと思っています'],
      ['about the animals that live in the river', '川にすむ生きものについて'],
    ],
    notes: {
      'about the animals that live in the river': '川の生きものを調べるのは、案内の中のグループBです。',
    },
  }),
  st('[S Her younger brother Sota] [M also] [V hopes] [O {to:名詞| [V to come]}], [接 but] [S he] [V is] [M only] [C ten].', {
    chunks: [
      ['Her younger brother Sota also hopes to come,', '弟のソウタも来たがっています'],
      ['but he is only ten', 'しかし彼はまだ10歳です'],
    ],
    notes: {
      'but he is only ten': 'ten は ten years old のこと。グループAの「12歳以上」と照らします。',
    },
  }),
  st('[S Their mother] [V has said] [O {that節| [接 that] [S he] [V must stay] [M {前| with a family member}] [M all morning]}].', {
    chunks: [
      ['Their mother has said', '彼らの母は言っています'],
      ['that he must stay with a family member', '彼は家族のだれかといなければならないと'],
      ['all morning', '午前中ずっと'],
    ],
    notes: {
      'that he must stay with a family member': 'ソウタだけを別のグループに入れることはできない、という条件です。',
    },
  }),
  st('[S Emi] [V asked] [O1 Daniel] [O2 {疑問詞節| [S which group] [V would be] [C the best choice] [M {前| for the three {前| of them}}]}].', {
    chunks: [
      ['Emi asked Daniel', 'エミはダニエルに尋ねました'],
      ['which group would be the best choice', 'どのグループがいちばんよい選択かを'],
      ['for the three of them', '自分たち3人にとって'],
    ],
    notes: {
      'for the three of them': 'エミ、ソウタ、ダニエルの3人です。',
    },
  }),
  st('[S She] [V added] [O {that節| [接 that] [S her parents] [V could lend] [O1 him] [O2 boots] [M {副詞節:条件| [接 if] [S he] [V needed] [O them]}]}].', {
    chunks: [
      ['She added that her parents', '彼女は、自分の両親が〜と書き足しました'],
      ['could lend him boots', '彼に長靴を貸せる（と）'],
      ['if he needed them', 'もし彼がそれらを必要とするなら'],
    ],
    notes: {
      'could lend him boots': 'lend A B で「A に B を貸す」。him はダニエルです。',
    },
  }),
  st('[S Daniel] [V answered] [O her email] [M two days later].', {
    chunks: [
      ['Daniel answered her email', 'ダニエルは彼女のメールに返事をしました'],
      ['two days later', '2日後に'],
    ],
    notes: {
      'Daniel answered her email': 'answer は後ろに to を付けず、そのまま目的語をとります。',
    },
  }),
  st('[S He] [V thanked] [O her] [M {前| for the invitation}] [接 and] [V said] [O {that節| [接 that] [S he] [V would arrive] [M {前| on Saturday night}]}].', {
    chunks: [
      ['He thanked her for the invitation', '彼は招待のことで彼女に感謝し'],
      ['and said that he would arrive', '着くと言いました'],
      ['on Saturday night', '土曜日の夜に'],
    ],
    notes: {
      'He thanked her for the invitation': 'thank A for B で「B のことで A に感謝する」です。',
    },
  }),
  st('[S He] [V had read] [O the notice] [M carefully] [接 and] [V had found] [O one problem].', {
    chunks: [
      ['He had read the notice carefully', '彼は案内を注意深く読んで'],
      ['and had found one problem', '1つの問題を見つけていました'],
    ],
    notes: {
      'and had found one problem': '問題の中身は、次の文に書かれています。',
    },
  }),
  st('[S Sota] [V is] [M too] [C young] [M {前| for Group A}], [接 and] [S the smallest boots {前| at the house}] [V are] [M too] [C big] [M {前| for him}].', {
    chunks: [
      ['Sota is too young for Group A,', 'ソウタはグループAには幼すぎますし'],
      ['and the smallest boots at the house', '家にあるいちばん小さい長靴も'],
      ['are too big for him', '彼には大きすぎます'],
    ],
    notes: {
      'are too big for him': 'him はソウタ。長靴が必要なグループBにも入れないということです。',
    },
  }),
  st('[S Daniel] [M therefore] [V suggested] [O {that節| [接 that] [S all {前| of them}] [V should join] [O Group C] [M {前| in May}]}].', {
    chunks: [
      ['Daniel therefore suggested', 'そこでダニエルは提案しました'],
      ['that all of them should join Group C', '全員がグループCに入ることを'],
      ['in May', '5月に'],
    ],
    notes: {
      'Daniel therefore suggested': 'therefore の前（AにもBにも入れない）が理由、後ろが提案です。',
    },
  }),
  st('[S Lunch {前| for two hundred people}] [V requires] [O many hands], [接 and] [S children] [V can wash] [O the vegetables].', {
    chunks: [
      ['Lunch for two hundred people', '200人分の昼食は'],
      ['requires many hands,', '多くの人手を必要とし'],
      ['and children can wash the vegetables', '子どもも野菜を洗えます'],
    ],
    notes: {
      'requires many hands,': 'hands はここでは「働く人・人手」です。',
    },
  }),
  st('[S A page {前| on the website}] [M also] [V says] [O {that節| [接 that] [S Group B] [V will meet] [M again] [M {前| in August}]}].', {
    chunks: [
      ['A page on the website also says', 'ウェブサイトのあるページには、また書いてあります'],
      ['that Group B will meet again in August', 'グループBは8月にもう一度集まると'],
    ],
    notes: {
      'that Group B will meet again in August': 'エミのしたいことは、8月にかなえられるということです。',
    },
  }),
  st('[M {前| By then}], [S the family] [V can buy] [O a smaller pair {前| of boots}].', {
    chunks: [
      ['By then,', 'そのときまでに'],
      ['the family can buy a smaller pair', '家族はもっと小さいものを1足買えます'],
      ['of boots', '長靴の'],
    ],
    notes: {
      'By then,': 'then は前の文の8月を指します。',
    },
  }),
  st('[S The city] [V posted] [O another message] [M {前| on the website}] [M one week {前| before the event}].', {
    chunks: [
      ['The city posted another message', '市はもう1つのお知らせをのせました'],
      ['on the website', 'ウェブサイトに'],
      ['one week before the event', '行事の1週間前に'],
    ],
    notes: {
      'The city posted another message': '前の案内から変わった所を読み取るための知らせです。',
    },
  }),
  st('[S Heavy rain] [V had raised] [O the level {前| of the river}], [接 so] [S the plan] [V had changed].', {
    chunks: [
      ['Heavy rain had raised the level', '大雨が水位を上げていました'],
      ['of the river,', '川の'],
      ['so the plan had changed', 'それで計画が変わっていました'],
    ],
    notes: {
      'so the plan had changed': 'so の前（川の水が増えた）が理由です。変わった中身は次の文から続きます。',
    },
  }),
  st('[S Group A] [V will work] [M {前| in the park}] [M {前| instead of the bank}], [接 and] [S Group B] [V will not meet] [M {前| in May}].', {
    chunks: [
      ['Group A will work in the park', 'グループAは公園で作業し'],
      ['instead of the bank,', '岸の代わりに'],
      ['and Group B will not meet in May', 'グループBは5月には集まりません'],
    ],
    notes: {
      'instead of the bank,': 'instead of 〜 で「〜の代わりに」。実際に作業するのは公園です。',
    },
  }),
  st('[S Members {前| of Group B}] [V can move] [M {前| to another group}] [接 or] [V wait] [M {前| until August}].', {
    chunks: [
      ['Members of Group B can move', 'グループBの人は移ることができます'],
      ['to another group', 'ほかのグループに'],
      ['or wait until August', 'または8月まで待つことが'],
    ],
    notes: {
      'or wait until August': 'wait の前にも can があると考えます。move と wait が or で並んでいます。',
    },
  }),
  st('[S Group C] [V will begin] [M one hour earlier] [M {副詞節:理由| [接 because] [S more people] [V will need] [O lunch]}].', {
    chunks: [
      ['Group C will begin one hour earlier', 'グループCは1時間早く始めます'],
      ['because more people will need lunch', '昼食の必要な人が増えるからです'],
    ],
    notes: {
      'Group C will begin one hour earlier': '〜 earlier の前の one hour は、どれだけ早いかの差を表します。',
    },
  }),
  st('[S Volunteers {関係>Volunteers| [S who] [V have] [O questions]}] [V should call] [O the city office] [M {前| before Friday}].', {
    chunks: [
      ['Volunteers who have questions', '質問のあるボランティアは'],
      ['should call the city office', '市役所に電話をしてください'],
      ['before Friday', '金曜日より前に'],
    ],
    notes: {
      'should call the city office': 'should は「〜するとよい・〜してください」と、すすめる言い方です。',
    },
  }),
])
