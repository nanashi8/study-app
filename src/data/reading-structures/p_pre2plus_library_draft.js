import { st } from './entry.js'

export default Object.freeze([
  st('[S Kenta] [V wrote] [O this draft] [M {前| for his English class}], [接 and] [S his teacher] [V added] [O four comments] [M {前| at the end}].', {
    chunks: [
      ['Kenta wrote this draft', 'ケンタはこの下書きを書き'],
      ['for his English class,', '彼の英語の授業のために'],
      ['and his teacher added four comments', '先生が4つの助言を書き加えました'],
      ['at the end', '最後に'],
    ],
    notes: {
      'and his teacher added four comments': '下書き（第2〜5段落）と助言（第6段落）を行き来しながら読む文章です。',
    },
  }),
  st('[S Many public libraries {前| in small towns}] [V close] [M {前| at five}] [接 and] [V do not open] [M {前| on Sundays}].', {
    chunks: [
      ['Many public libraries in small towns', '小さな町の多くの公立図書館は'],
      ['close at five', '5時に閉まり'],
      ['and do not open on Sundays', '日曜日は開きません'],
    ],
    notes: {
      'and do not open on Sundays': 'close と do not open が and で並び、主語は同じ libraries です。',
    },
  }),
  st('[S This schedule] [V is] [C inconvenient] [M {並列| {前| for students} | and {前| for adults}} {関係>adults| [S who] [V work] [M {前| during the week}]}].', {
    chunks: [
      ['This schedule is inconvenient for students', 'この予定は学生にとって不便です'],
      ['and for adults who work during the week', '平日に働く大人にとっても'],
    ],
    notes: {
      'This schedule is inconvenient for students': 'This schedule は、前の文の「5時に閉まり日曜日は開かない」ことです。',
    },
  }),
  st('[M {前| On Sundays}], [S children] [V have] [O no place {to:形容詞>no place| [V to read] [M together]}].', {
    chunks: [
      ['On Sundays,', '日曜日には'],
      ['children have no place to read together', '子どもたちにはいっしょに読む場所がありません'],
    ],
    notes: {
      'children have no place to read together': 'to read together は no place を後ろから説明して「いっしょに読むための場所」です。',
    },
  }),
  st('[S I] [V believe] [O {that節| [接 that] [S our town library] [V should stay] [C open] [M longer] [M {前| on weekends}] [M {前| for three reasons}]}].', {
    chunks: [
      ['I believe that our town library', '私は、町の図書館は〜と思います'],
      ['should stay open longer on weekends', '週末にもっと長く開いているべきだ（と）'],
      ['for three reasons', '3つの理由で'],
    ],
    notes: {
      'should stay open longer on weekends': 'この下書き全体の主張です。for three reasons で、理由が3つ続くと予告しています。',
    },
  }),
  st('[M First], [S longer hours] [V would give] [O1 students] [O2 a quiet place {to:形容詞>a quiet place| [V to study]}].', {
    chunks: [
      ['First, longer hours would give students', '第一に、より長い開館時間は学生に与えるでしょう'],
      ['a quiet place to study', '勉強するための静かな場所を'],
    ],
    notes: {
      'First, longer hours would give students': 'give A B で「A に B を与える」。hours はここでは「開いている時間」です。',
    },
  }),
  st('[S Some {前| of my classmates}] [V share] [O a small room] [M {前| with {並列| brothers | and sisters}}].', {
    chunks: [
      ['Some of my classmates share a small room', '同級生の何人かは小さな部屋をいっしょに使っています'],
      ['with brothers and sisters', 'きょうだいと'],
    ],
    notes: {
      'Some of my classmates share a small room': 'share A with B で「A を B といっしょに使う」です。',
    },
  }),
  st('[S They] [V cannot concentrate] [M {前| at home}], [接 and] [S cafes] [V are] [M too] [C expensive] [M {前| for them}].', {
    chunks: [
      ['They cannot concentrate at home,', '彼らは家では集中できず'],
      ['and cafes are too expensive for them', '喫茶店は彼らには高すぎます'],
    ],
    notes: {
      'They cannot concentrate at home,': 'They は前の文の Some of my classmates です。',
    },
  }),
  st('[S The library] [V has] [O {並列| wide desks | and fast internet}], [接 and] [S nobody] [V has to buy] [O a drink].', {
    chunks: [
      ['The library has wide desks and fast internet,', '図書館には広い机と速いインターネットがあり'],
      ['and nobody has to buy a drink', 'だれも飲み物を買わなくてよいのです'],
    ],
    notes: {
      'and nobody has to buy a drink': 'nobody has to 〜 で「だれも〜しなくてよい」。喫茶店との違いを示しています。',
    },
  }),
  st('[M Second], [S many elderly people] [V are] [C regular visitors {前| to the library}].', {
    chunks: [
      ['Second, many elderly people are regular visitors', '第二に、多くのお年寄りがいつも来ています'],
      ['to the library', '図書館に'],
    ],
    notes: {
      'Second, many elderly people are regular visitors': '事実を述べているだけで、「長く開くべき理由」にはまだなっていません。助言(2)がこの文を取り上げます。',
    },
  }),
  st('[S My grandmother] [V lives] [M alone], [接 and] [S she] [V talks] [M {前| with her friends}] [M there] [M {前| on Saturdays}].', {
    chunks: [
      ['My grandmother lives alone,', '私の祖母は一人で暮らし'],
      ['and she talks with her friends there', 'そこで友達と話します'],
      ['on Saturdays', '土曜日に'],
    ],
    notes: {
      'and she talks with her friends there': 'there は「図書館で」です。',
    },
  }),
  st('[S She] [V says] [O {that節| [接 that] [S a day {前| without conversation}] [V feels] [M very] [C long]}].', {
    chunks: [
      ['She says that a day without conversation', '彼女は、会話のない一日は〜と言います'],
      ['feels very long', 'とても長く感じられる（と）'],
    ],
    notes: {
      'feels very long': 'feel＋形容詞で、物が主語なら「〜と感じられる」です。',
    },
  }),
  st('[M {副詞節:条件| [接 If] [S the building] [V closed] [M later]}], [S more people {前| like her}] [V would find] [O company].', {
    chunks: [
      ['If the building closed later,', 'もし建物がもっと遅く閉まるなら'],
      ['more people like her would find company', '彼女のような人がもっと多く、過ごす相手を見つけるでしょう'],
    ],
    notes: {
      'If the building closed later,': 'If＋過去形、would 〜 の形で、今とはちがう場合を想像しています（仮定法過去）。',
      'more people like her would find company': 'company はここでは「会社」ではなく「いっしょにいる人」です。',
    },
  }),
  st('[M Third], [S longer hours] [V need not cost] [O much money].', {
    chunks: [
      ['Third, longer hours need not cost much money', '第三に、より長い開館時間に多くのお金がかかる必要はありません'],
    ],
    notes: {
      'Third, longer hours need not cost much money': 'need not 〜 で「〜する必要はない」。need は助動詞なので、後ろは動詞のもとの形です。',
    },
  }),
  st('[S The library {前| in the next town}] [V asks] [O trained volunteers] [C {to:補語| [V to manage] [O the evening desk]}].', {
    chunks: [
      ['The library in the next town', '隣の町の図書館は'],
      ['asks trained volunteers', '訓練を受けたボランティアに頼んでいます'],
      ['to manage the evening desk', '夜の受付を受け持つように'],
    ],
    notes: {
      'asks trained volunteers': 'trained は過去分詞で「訓練を受けた」と volunteers を説明します。',
    },
  }),
  st('[S It] [M also] [V turns off] [O the lights] [M {前| in rooms} {関係>rooms| [O that] [S nobody] [V is using]}].', {
    chunks: [
      ['It also turns off the lights', 'それはまた明かりを消しています'],
      ['in rooms that nobody is using', 'だれも使っていない部屋の'],
    ],
    notes: {
      'in rooms that nobody is using': 'that は using の目的語にあたる語で、rooms を説明しています。',
    },
  }),
  st('[S Its total costs] [V rose] [M {前| by only three percent}].', {
    chunks: [
      ['Its total costs rose', 'その全体の費用は上がりました'],
      ['by only three percent', '3パーセントだけ'],
    ],
    notes: {
      'by only three percent': 'by は増えた量の差を表します。',
    },
  }),
  st('[S The number {前| of visitors}] [V increased] [M {前| by thirty percent}].', {
    chunks: [
      ['The number of visitors increased', '来館者の数は増えました'],
      ['by thirty percent', '30パーセント'],
    ],
    notes: {
      'The number of visitors increased': '前の文の「費用は3パーセントだけ」と比べる内容ですが、つなぐ言葉がありません。助言(3)がここを取り上げます。',
    },
  }),
  st('[M {前| In conclusion}], [S our town library] [V should change] [O its weekend hours].', {
    chunks: [
      ['In conclusion, our town library', '結論として、私たちの町の図書館は'],
      ['should change its weekend hours', '週末の開館時間を変えるべきです'],
    ],
    notes: {
      'In conclusion, our town library': 'In conclusion は、まとめに入る合図です。助言(4)がこの文を取り上げます。',
    },
  }),
  st('[S The teacher] [V praised] [O the clear order {前| of the reasons}], [接 and] [M then] [S she] [V gave] [O her advice].', {
    chunks: [
      ['The teacher praised the clear order', '先生は分かりやすい順番をほめ'],
      ['of the reasons,', '理由の'],
      ['and then she gave her advice', 'それから助言をしました'],
    ],
    notes: {
      'The teacher praised the clear order': 'よい所を先に述べてから、直す所を4つ挙げます。',
    },
  }),
  st('[S Comment 1] [V says] [O {that節| [接 that] [S the first reason] [V moves] [M {前| from crowded homes}] [M {前| to the library}] [M too quickly]}].', {
    chunks: [
      ['Comment 1 says that the first reason', '助言1は、第一の理由は〜と言っています'],
      ['moves from crowded homes to the library', '混み合った家から図書館へ移る（と）'],
      ['too quickly', '急すぎるほどに'],
    ],
    notes: {
      'moves from crowded homes to the library': '第3段落の「家で集中できない」と「図書館には広い机がある」の間に、つなぐ1文が足りないということです。',
    },
  }),
  st('[M {前| According to comment 2}], [S the opening sentence {前| about elderly people}] [V describes] [O a fact] [接 but] [V does not give] [O a reason].', {
    chunks: [
      ['According to comment 2,', '助言2によると'],
      ['the opening sentence about elderly people', 'お年寄りについての最初の文は'],
      ['describes a fact', '事実を述べています'],
      ['but does not give a reason', 'しかし理由を示していません'],
    ],
    notes: {
      'but does not give a reason': '段落の最初の文には、「長く開くと何がよいのか」を書く必要があります。',
    },
  }),
  st('[S Comment 3] [V is] [C a request {前| for a connecting expression}] [M {前| between the two sentences}] [M {前| about {並列| costs | and visitors}}].', {
    chunks: [
      ['Comment 3 is a request', '助言3は求めです'],
      ['for a connecting expression', 'つなぐ言葉を入れてほしいという'],
      ['between the two sentences', '2つの文の間に'],
      ['about costs and visitors', '費用と来館者についての'],
    ],
    notes: {
      'for a connecting expression': 'connecting expression は however や therefore のように、文と文の関係を示す言葉です。',
    },
  }),
  st('[S Comment 4] [V points out] [O {that節| [接 that] [S the last paragraph] [V repeats] [O the opinion] [接 but] [V leaves out] [O the three reasons]}].', {
    chunks: [
      ['Comment 4 points out that the last paragraph', '助言4は、最後の段落は〜と指摘しています'],
      ['repeats the opinion', '意見をくり返している'],
      ['but leaves out the three reasons', 'しかし3つの理由を抜かしている（と）'],
    ],
    notes: {
      'but leaves out the three reasons': 'leave out は「抜かす・省く」です。',
    },
  }),
  st('[S A strong ending] [V helps] [O readers] [C {原形| [V remember] [O the evidence {関係省略:目的格>the evidence| [S they] [V have] [M just] [V read]}]}].', {
    chunks: [
      ['A strong ending helps readers', '力強い結びは読み手を助けます'],
      ['remember the evidence they have just read', '読んだばかりの根拠を思い出すのを'],
    ],
    notes: {
      'remember the evidence they have just read': 'help A 〜 で「A が〜するのを助ける」。the evidence の後ろには関係代名詞が省かれています。',
    },
  }),
  st('[S Kenta] [V plans] [O {to:名詞| [V to correct] [O the draft] [接 and] [V send] [O it] [M {前| to the town newspaper}]}].', {
    chunks: [
      ['Kenta plans to correct the draft', 'ケンタは下書きを直して'],
      ['and send it to the town newspaper', '町の新聞に送るつもりです'],
    ],
    notes: {
      'and send it to the town newspaper': 'send の前にも to があると考えます。to correct と (to) send が並んでいます。',
    },
  }),
])
