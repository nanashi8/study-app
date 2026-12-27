import { st } from './entry.js'

export default Object.freeze([
  st('[S A high school] [V asked] [O1 three people] [O2 {whether節| [接 whether] [S homework] [V should be] [C optional]}].', {
    chunks: [
      ['A high school asked three people', 'ある高校が3人に尋ねました'],
      ['whether homework should be optional', '宿題は自由に選べるようにすべきかどうかを'],
    ],
    notes: {
      'whether homework should be optional': 'whether 〜 は「〜かどうか」。optional は「してもしなくてもよい」です。',
    },
  }),
  st('[S Their answers] [V appeared] [M {前| in the school newspaper}] [M last month].', {
    chunks: [
      ['Their answers appeared', '彼らの答えはのりました'],
      ['in the school newspaper last month', '先月、学校新聞に'],
    ],
    notes: {
      'Their answers appeared': 'このあと段落ごとに、1人ずつの意見が続きます。',
    },
  }),
  st('[S Haruka, {同格>Haruka| a second-year student}], [V supports] [O the change].', {
    chunks: [
      ['Haruka, a second-year student,', '2年生のハルカは'],
      ['supports the change', 'その変更に賛成です'],
    ],
    notes: {
      'supports the change': 'the change は、宿題を自由に選べるようにすることです。',
    },
  }),
  st('[S She] [V practices] [O the piano] [M {前| for two hours}] [M a day], [接 and] [S she] [M often] [V finishes] [O her homework] [M {前| after midnight}].', {
    chunks: [
      ['She practices the piano', '彼女はピアノを練習し'],
      ['for two hours a day,', '1日に2時間'],
      ['and she often finishes her homework after midnight', '夜中の12時過ぎに宿題を終えることがよくあります'],
    ],
    notes: {
      'for two hours a day,': 'a day の a は「〜につき」で、「1日につき2時間」です。',
    },
  }),
  st('[S She] [V argues] [O {that節| [接 that] [S tired students] [V copy] [O answers] [M {前| instead of {動名詞| [V thinking]}}]}].', {
    chunks: [
      ['She argues that tired students', '彼女は、疲れた生徒は〜と主張しています'],
      ['copy answers instead of thinking', '考える代わりに答えを写す（と）'],
    ],
    notes: {
      'copy answers instead of thinking': 'instead of 〜ing で「〜する代わりに・〜しないで」です。',
    },
  }),
  st('[S {並列| Club activities | and music lessons}] [M already] [V fill] [O their evenings].', {
    chunks: [
      ['Club activities and music lessons', '部活動や音楽の習い事が'],
      ['already fill their evenings', 'すでに彼らの夕方をいっぱいにしています'],
    ],
    notes: {
      'already fill their evenings': 'fill は「いっぱいにする」。their は前の文の tired students を受けます。',
    },
  }),
  st('[M {前| In a survey}] [M {前| by the student council}], [S sixty percent {前| of the students}] [V reported] [O {数量| less than six hours} {前| of sleep}].', {
    chunks: [
      ['In a survey by the student council,', '生徒会の調査では'],
      ['sixty percent of the students', '生徒の60パーセントが'],
      ['reported less than six hours of sleep', '6時間より少ない睡眠だと答えました'],
    ],
    notes: {
      'reported less than six hours of sleep': 'less than 〜 は「〜より少ない」。6時間ちょうどは入りません。',
    },
  }),
  st('[M {副詞節:条件| [接 If] [S homework] [V were] [C optional]}], [S students] [V could choose] [O the tasks {関係>the tasks| [O that] [S they] [M really] [V need]}].', {
    chunks: [
      ['If homework were optional,', 'もし宿題が自由に選べるなら'],
      ['students could choose the tasks', '生徒は課題を選べるでしょう'],
      ['that they really need', '自分に本当に必要な'],
    ],
    notes: {
      'If homework were optional,': 'If＋過去形、could 〜 の形で、今とはちがう場合を想像しています（仮定法過去）。',
    },
  }),
  st('[S Mr. Okada {関係,>Mr. Okada| , [S who] [V teaches] [O mathematics]}], [V disagrees] [M {前| with her}].', {
    chunks: [
      ['Mr. Okada, who teaches mathematics,', '数学を教えるオカダ先生は'],
      ['disagrees with her', '彼女に反対です'],
    ],
    notes: {
      'Mr. Okada, who teaches mathematics,': 'コンマにはさまれた who の節が、オカダ先生について説明を加えています。',
    },
  }),
  st('[S He] [V admits] [O {that節| [接 that] [S too much homework] [V is] [C harmful]}], [接 but] [S he] [V doubts] [O {that節| [接 that] [S students] [M always] [V know] [O their own weak points]}].', {
    chunks: [
      ['He admits that too much homework is harmful,', '彼は、多すぎる宿題は害になると認めます'],
      ['but he doubts that students', 'しかし、生徒が〜ということを疑っています'],
      ['always know their own weak points', 'いつも自分の弱点を知っている（ということを）'],
    ],
    notes: {
      'He admits that too much homework is harmful,': '相手の言い分を先に認めて、but の後ろで自分の意見を出す形です。',
      'but he doubts that students': 'doubt that 〜 は「〜ではないだろうと思う」です。',
    },
  }),
  st('[M Last spring], [S he] [V made] [O half {前| of his homework}] [C optional] [M {前| as a test}].', {
    chunks: [
      ['Last spring, he made half of his homework', '去年の春、彼は宿題の半分を〜にしました'],
      ['optional as a test', '試しに、自由に選べるように'],
    ],
    notes: {
      'Last spring, he made half of his homework': 'make A B で「A を B にする」。A が half of his homework、B が optional です。',
    },
  }),
  st('[S Strong students] [V continued] [O {to:名詞| [V to do] [O it]}], [M {副詞節:対比| [接 while] [S many {前| of those} {関係>those| [S who] [V needed] [O practice]}] [V stopped]}].', {
    chunks: [
      ['Strong students continued to do it,', 'よくできる生徒はそれをし続け'],
      ['while many of those who needed practice', '一方で、練習が必要な生徒の多くは'],
      ['stopped', 'やめました'],
    ],
    notes: {
      'while many of those who needed practice': 'while はここでは「一方で」と2つを比べます。those who 〜 は「〜する人たち」です。',
    },
  }),
  st('[S The gap {前| between the two groups}] [V had grown] [M {前| by the summer}].', {
    chunks: [
      ['The gap between the two groups', '2つの集まりの差は'],
      ['had grown by the summer', '夏までに大きくなっていました'],
    ],
    notes: {
      'had grown by the summer': 'by the summer（夏までに）という時までに終わったことなので、過去完了です。',
    },
  }),
  st('[S He] [M therefore] [V wants] [O {to:名詞| [V to keep] [O short homework {関係>short homework| [O that] [S everyone] [V must do]}]}].', {
    chunks: [
      ['He therefore wants to keep short homework', 'だから彼は短い宿題を残したいと考えています'],
      ['that everyone must do', '全員がしなければならない'],
    ],
    notes: {
      'He therefore wants to keep short homework': '春の試しの結果（差が大きくなった）が理由です。',
    },
  }),
  st('[S Dr. Lee, {同格>Dr. Lee| a researcher {関係>a researcher| [S who] [V studies] [O sleep]}}], [V looks] [M {前| at the question}] [M {前| from another angle}].', {
    chunks: [
      ['Dr. Lee, a researcher who studies sleep,', '睡眠を研究するリー博士は'],
      ['looks at the question', 'その問題を見ています'],
      ['from another angle', '別の角度から'],
    ],
    notes: {
      'from another angle': '賛成か反対かではなく、別の点に目を向けるという合図です。',
    },
  }),
  st('[S She] [V points out] [O {that節| [接 that] [S the amount {前| of homework}] [V matters] [M less] [M {前| than its timing}]}].', {
    chunks: [
      ['She points out that the amount of homework', '彼女は、宿題の量は〜と指摘しています'],
      ['matters less than its timing', 'その時期ほど重要ではない（と）'],
    ],
    notes: {
      'matters less than its timing': 'matter は動詞で「重要である」。A matters less than B は「A は B ほど重要でない」です。',
    },
  }),
  st('[S Her team] [V followed] [O three hundred students {前| at four schools}] [M {前| for a year}].', {
    chunks: [
      ['Her team followed three hundred students', '彼女のチームは300人の生徒を追って調べました'],
      ['at four schools for a year', '4つの学校で、1年間'],
    ],
    notes: {
      'Her team followed three hundred students': 'follow はここでは「（ようすを）追って調べる」です。',
    },
  }),
  st('[S Students {関係>Students| [S who] [V had] [O two days {前| for each task}]}] [V slept] [M longer] [接 and] [V made] [O fewer mistakes].', {
    chunks: [
      ['Students who had two days for each task', 'それぞれの課題に2日あった生徒は'],
      ['slept longer and made fewer mistakes', 'より長く眠り、まちがいがより少なくなりました'],
    ],
    notes: {
      'slept longer and made fewer mistakes': '主語は Students で、who had two days for each task はその説明です。',
    },
  }),
  st('[M {副詞節:時| [接 When] [S several deadlines] [V came] [M together]}], [S even careful students] [V lost] [O sleep].', {
    chunks: [
      ['When several deadlines came together,', 'いくつかの締め切りが重なると'],
      ['even careful students lost sleep', '注意深い生徒でさえ睡眠を失いました'],
    ],
    notes: {
      'even careful students lost sleep': 'even は「〜でさえ」。計画的な生徒でも避けられなかった、という強調です。',
    },
  }),
  st('[S She] [V recommends] [O a shared calendar {関係>a shared calendar| [S that] [V prevents] [O heavy tasks] [M {前| from {動名詞| [V falling] [M {前| on the same night}]}}]}].', {
    chunks: [
      ['She recommends a shared calendar', '彼女は共有の予定表をすすめています'],
      ['that prevents heavy tasks', '重い課題を防ぐ'],
      ['from falling on the same night', '同じ夜に重なることから'],
    ],
    notes: {
      'from falling on the same night': 'prevent A from 〜ing で「A が〜するのを防ぐ」です。',
    },
  }),
  st('[S The three writers] [V seem] [C divided], [接 yet] [S they] [V share] [O some ideas].', {
    chunks: [
      ['The three writers seem divided,', '3人の書き手は分かれているように見えますが'],
      ['yet they share some ideas', 'いくつかの同じ考えを持っています'],
    ],
    notes: {
      'yet they share some ideas': 'yet は「しかし」。ここから、3人の同じ点と違う点をまとめます。',
    },
  }),
  st('[S None {前| of them}] [V defends] [O long homework {関係>long homework| [S that] [V keeps] [O students] [C awake]}].', {
    chunks: [
      ['None of them defends long homework', '彼らのだれも長い宿題を支持していません'],
      ['that keeps students awake', '生徒を起きたままにしておくような'],
    ],
    notes: {
      'None of them defends long homework': 'none of 〜 は「〜のだれも…ない」。3人に共通する考えです。',
    },
  }),
  st('[S {並列| Haruka | and Mr. Okada}] [V disagree] [M {前| about {疑問詞節| [S who] [V should choose] [O the tasks]}}].', {
    chunks: [
      ['Haruka and Mr. Okada disagree', 'ハルカとオカダ先生は意見が違います'],
      ['about who should choose the tasks', 'だれが課題を選ぶべきかについて'],
    ],
    notes: {
      'about who should choose the tasks': '2人の違いは宿題の量ではなく、選ぶのが生徒か先生か、という点です。',
    },
  }),
  st('[S Dr. Lee] [V offers] [O a plan {関係>a plan| [S that] [V could satisfy] [O both {前| of them}]}].', {
    chunks: [
      ['Dr. Lee offers a plan', 'リー博士は案を出しています'],
      ['that could satisfy both of them', '2人とも満足させられそうな'],
    ],
    notes: {
      'that could satisfy both of them': 'both of them はハルカとオカダ先生です。',
    },
  }),
  st('[S The calendar] [V costs] [O nothing], [接 and] [S teachers] [V can begin] [O {to:名詞| [V to use] [O it]}] [M {前| at once}].', {
    chunks: [
      ['The calendar costs nothing,', 'その予定表はお金がかからず'],
      ['and teachers can begin to use it', '先生たちはそれを使い始められます'],
      ['at once', 'すぐに'],
    ],
    notes: {
      'The calendar costs nothing,': 'cost nothing で「お金がまったくかからない」です。',
    },
  }),
  st('[S The school] [V has decided] [O {to:名詞| [V to try] [O the calendar] [M next term]}].', {
    chunks: [
      ['The school has decided to try the calendar', '学校はその予定表を試すことに決めました'],
      ['next term', '来学期に'],
    ],
    notes: {
      'The school has decided to try the calendar': 'the calendar は、リー博士がすすめた共有の予定表です。',
    },
  }),
  st('[S It] [V will compare] [O the {並列| sleep | and test scores} {前| of the students}] [M {副詞節:時| [接 before] [S it] [V makes] [O a final rule]}].', {
    chunks: [
      ['It will compare the sleep and test scores', '学校は睡眠とテストの点を比べます'],
      ['of the students', '生徒の'],
      ['before it makes a final rule', '最終の決まりを作る前に'],
    ],
    notes: {
      'before it makes a final rule': '時を表す before の中では、これからのことでも現在形（makes）を使います。',
    },
  }),
])
