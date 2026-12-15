import { ls } from './entry.js'

// George Gissing, The Private Papers of Henry Ryecroft（1903）の「春」第1節・第2節。
// 本文は Project Gutenberg eBook #1463 の原文。和訳・語順訳・注は本アプリ独自（市販の訳は使わない）。
export default Object.freeze([
  // ── 春 第1節 ──
  // 1
  ls('[M {前| For {数量| more than a week}}] [S my pen] [V has lain] [C untouched].', {
    p: true,
    ja: 'もう一週間以上、私のペンは手つかずのまま置かれている。',
    chunks: [
      ['For more than a week my pen has lain untouched.', 'もう一週間以上、私のペンは手つかずのまま置かれている'],
    ],
    notes: {
      'For more than a week my pen has lain untouched.': 'has lain は lie（横たわる・置かれている）の現在完了。lie＋形容詞（untouched）で「〜の状態で置かれている」の第2文型です。',
    },
  }),
  // 2
  ls('[S I] [V have written] [O nothing] [M {前| for seven whole days}], [M not even] [O a letter].', {
    ja: '丸七日間、何も書いていない。手紙一通さえも。',
    chunks: [
      ['I have written nothing for seven whole days,', '丸七日間、私は何も書いていない'],
      ['not even a letter.', '手紙一通さえも'],
    ],
    notes: {
      'not even a letter.': 'not even A で「A さえも〜ない」。前の nothing を言い足して、「手紙一通さえ書いていない」と強めています。',
    },
  }),
  // 3
  ls('[M {前| Except {前| during {成句| one or two} bouts {前| of illness}}}], [S such a thing] [M never] [V happened] [M {前| in my life}] [M before].', {
    ja: '一、二度病気で寝込んだときを別にすれば、こんなことはこれまでの人生で一度もなかった。',
    chunks: [
      ['Except during one or two bouts of illness,', '一、二度病気で寝込んだときを別にすれば'],
      ['such a thing never happened in my life before.', 'こんなことはこれまでの人生で一度もなかった'],
    ],
    unitNotes: {
      'one or two': '「一つか二つの・一、二の」という決まった言い方です。',
    },
    notes: {
      'Except during one or two bouts of illness,': 'except は「〜を除いて」。後ろに前置詞句 during … をそのまま続けられます。bout は「（病気の）ひとしきり」。',
      'such a thing never happened in my life before.': 'such a thing は「ペンを一週間も持たないこと」を指します。',
    },
  }),
  // 4
  ls('[独 {前| In my life}]; [独 the life], [M {挿入| that is}], [独 {関係>the life| [S which] [V had to be supported] [M {前| by anxious toil}]}]; [独 the life {関係>the life| [S which] [V was not lived] [M {並列| {前| for living’s sake}, {副詞節:様態| [接 as] [S all life] [V should be]}, | but {前| under the goad {前| of fear}}}]}].', {
    fragment: true,
    ja: '私の人生では、と言った。つまり、不安な骨折り仕事で支えなければならなかった人生、本来すべての人生がそうあるべきように生きるために生きるのではなく、恐れに追い立てられて生きた人生では、ということだ。',
    chunks: [
      ['In my life;', '私の人生では'],
      ['the life, that is,', 'その人生とは、つまり'],
      ['which had to be supported by anxious toil;', '不安な骨折り仕事で支えなければならなかった人生'],
      ['the life which was not lived for living’s sake,', '生きること自体のために生きられたのではない人生'],
      ['as all life should be,', 'すべての人生がそうあるべきなのに'],
      ['but under the goad of fear.', 'そうではなく恐れに追い立てられて生きた人生'],
    ],
    marks: [
      [';', '1つ目のセミコロンで、前の文の in my life をくり返したところを区切り、その「人生」がどんなものかの言い換えへ進みます。'],
      [';', '2つ目のセミコロンで、the life which … を2つ並べ、同じ人生を別の言い方でもう一度説明します。'],
    ],
    unitNotes: {
      'that is': '「つまり・すなわち」。前の語を言い換えるときに差し込みます。',
    },
    notes: {
      'In my life;': '前の文の in my life をくり返して、「私の人生で、と言ったが」と言い直しています。動詞のない文です。',
      'the life which was not lived for living’s sake,': 'for A’s sake で「A のために」。for living’s sake は「生きること自体のために」。',
      'as all life should be,': 'as は「〜のように」。should be の後ろに lived for living’s sake が省かれています。',
      'but under the goad of fear.': 'not A but B（A ではなく B）の B です。goad は家畜を追う突き棒で、「恐れに突かれて」生きたというたとえです。',
    },
  }),
  // 5
  ls('[S The earning {前| of money}] [V should be] [C a means {前| to an end}]; [M {前| for {数量| more than thirty years}}] — {挿入文| [S I] [V began] [O {to:名詞| [V to support] [O myself]}] [M {前| at sixteen}]} — [S I] [V had to regard] [O it] [C {前| as the end itself}].', {
    ja: 'お金を稼ぐことは、目的のための手段であるべきだ。それなのに三十年以上もの間——私は十六歳で自活を始めた——私はそれを目的そのものと見なさなければならなかった。',
    chunks: [
      ['The earning of money should be a means to an end;', 'お金を稼ぐことは目的のための手段であるべきだ'],
      ['for more than thirty years —', 'それなのに三十年以上もの間——'],
      ['I began to support myself at sixteen —', '私は十六歳で自活を始めた——'],
      ['I had to regard it as the end itself.', '私はそれを目的そのものと見なさなければならなかった'],
    ],
    marks: [
      [';', 'セミコロンが、「あるべき姿」と「自分の実際」という対になる2つの文をつなぎます。'],
      ['— —', '2つのダッシュが I began to support myself at sixteen（十六歳で自活を始めた）をはさみ、三十年という年数の根拠をひと言差し込んでいます。'],
    ],
    notes: {
      'The earning of money should be a means to an end;': 'a means to an end で「目的のための手段」。means は単数でも s が付く名詞です。',
      'I began to support myself at sixteen —': 'support oneself で「自分で生計を立てる・自活する」。',
      'I had to regard it as the end itself.': 'regard A as B で「A を B と見なす」。it は the earning of money を指し、手段であるはずの金稼ぎが目的そのものになっていた、と言っています。',
    },
  }),
  // 6
  ls('[S I] [V could imagine] [O {that節| [接 that] [S my old penholder] [V feels] [M reproachfully] [M {前| towards me}]}].', {
    p: true,
    ja: '私の古いペン軸が、私を恨めしく思っているような気さえする。',
    chunks: [
      ['I could imagine that my old penholder', '私の古いペン軸が（どうしているかは次へ）と想像できる'],
      ['feels reproachfully towards me.', '私を恨めしく思っていると'],
    ],
    notes: {
      'I could imagine that my old penholder': 'could imagine は「想像できそうだ・〜という気さえする」と控えめに言う形です。penholder は「ペン軸」で、先にペン先を付けて使います。',
      'feels reproachfully towards me.': 'reproachfully は「責めるように・恨めしそうに」。ペン軸を人のように扱っています。',
    },
  }),
  // 7
  ls('[V Has] [S it] [M not] [V served] [O me] [M well]?', {
    ja: 'これまでよく私に仕えてくれたではないか。',
    chunks: [
      ['Has it not served me well?', 'それはよく私に仕えてくれたではないか'],
    ],
    notes: {
      'Has it not served me well?': '否定の疑問文で「〜ではないか」と言い返す気持ちを表します。it はペン軸。serve は「〜に仕える・役に立つ」。',
    },
  }),
  // 8
  ls('[M Why] [V do] [S I], [M {前| in my happiness}], [V let] [O it] [C {原形| [V lie] [M there] [C neglected], [M {分詞構文:付帯状況| [V gathering] [O dust]}]}]?', {
    ja: 'なぜ私は、幸せな身の上になった今、ペン軸をほうったままにして、ほこりをかぶらせておくのだろう。',
    chunks: [
      ['Why do I, in my happiness,', 'なぜ私は、幸せの中で'],
      ['let it lie there neglected, gathering dust?', 'それをほうったまま置いて、ほこりをかぶらせておくのか'],
    ],
    notes: {
      'Why do I, in my happiness,': 'in my happiness は「幸せな身の上になって」。語り手はこの時、思いがけず遺産を得て、働かずに暮らせるようになっています。',
      'let it lie there neglected, gathering dust?': 'let A do で「A に〜させておく」。lie neglected は「顧みられずに置かれている」、gathering dust は「ほこりをかぶりながら」。',
    },
  }),
  // 9
  ls('[独 The same penholder {関係>The same penholder| [S that] [V has lain] [M {前| against my forefinger}] [M {反復| day after day}], [M {前| for — how many years}]}]?', {
    fragment: true,
    ja: '来る日も来る日も、私の人さし指に当たってきた、あの同じペン軸なのだ。何年の間——何年になるだろう。',
    chunks: [
      ['The same penholder that has lain against my forefinger day after day,', '来る日も来る日も私の人さし指に当たってきた、あの同じペン軸が'],
      ['for — how many years?', '何年の間——何年になるだろうか'],
    ],
    marks: [
      ['—', 'ダッシュで、for（〜の間）と言いかけたところで言葉を止め、「何年だろう」と自分に問い直しています。'],
    ],
    notes: {
      'The same penholder that has lain against my forefinger day after day,': '動詞のない文で、前の文の it（ペン軸）を言い直しています。day after day は「来る日も来る日も」。',
      'for — how many years?': 'for how many years（何年の間）を、ダッシュで途中で切って、思い返すような調子にしています。',
    },
  }),
  // 10
  ls('[独 Twenty], [M {前| at least}]; [S I] [V remember] [O {動名詞| [V buying] [O it] [M {前| at a shop {前| in Tottenham Court Road}}]}].', {
    ja: '少なくとも二十年だ。トテナム・コート・ロードの店で買ったのを覚えている。',
    chunks: [
      ['Twenty, at least;', '少なくとも二十年だ'],
      ['I remember buying it at a shop in Tottenham Court Road.', 'トテナム・コート・ロードの店でそれを買ったのを覚えている'],
    ],
    marks: [
      [';', 'セミコロンで、前の問いへの答え（二十年）と、そのペン軸を買った思い出とをつなぎます。'],
    ],
    notes: {
      'Twenty, at least;': '前の文の how many years? への答えで、Twenty years を短く言ったものです。',
      'I remember buying it at a shop in Tottenham Court Road.': 'remember doing で「（過去に）〜したことを覚えている」。Tottenham Court Road はロンドンの通りの名前です。',
    },
  }),
  // 11
  ls('[M {前| By the same token}] [S I] [V bought] [M that day] [O a paper-weight, {関係,>a paper-weight| [S which] [V cost] [O1 me] [O2 a whole shilling]}] — [独 an extravagance {関係>an extravagance| [S which] [V made] [O me] [C {原形| [V tremble]}]}].', {
    ja: 'ついでに言えば、その日は文鎮も買った。まるまる一シリングもしたもので、その散財に私は身ぶるいしたものだ。',
    chunks: [
      ['By the same token I bought that day a paper-weight,', 'ついでに言えば、その日私は文鎮を買った'],
      ['which cost me a whole shilling —', 'それはまるまる一シリングもした——'],
      ['an extravagance which made me tremble.', '私を身ぶるいさせたぜいたくだった'],
    ],
    marks: [
      ['—', 'ダッシュの後ろの an extravagance … は、前の「文鎮に一シリング払ったこと」全体を言い換えて説明しています。'],
    ],
    notes: {
      'By the same token I bought that day a paper-weight,': 'by the same token は「同じように・ついでに言えば」。that day（その日）が目的語の前に入っています。',
      'which cost me a whole shilling —': 'cost A B で「A に B（の金額）がかかる」。shilling は当時のイギリスのお金の単位で、貧しかった語り手には大きな出費でした。',
      'an extravagance which made me tremble.': 'extravagance は「ぜいたく・浪費」。make A do で「A に〜させる」。',
    },
  }),
  // 12
  ls('[S The penholder] [V shone] [M {前| with its new varnish}], [M now] [S it] [V is] [C plain brown wood] [M {成句| from end to end}].', {
    ja: 'そのペン軸は塗りたてのニスで光っていたが、今では端から端まで、ただの茶色い木になっている。',
    chunks: [
      ['The penholder shone with its new varnish,', 'そのペン軸は新しいニスで光っていた'],
      ['now it is plain brown wood from end to end.', '今では端から端までただの茶色い木だ'],
    ],
    unitNotes: {
      'from end to end': '「端から端まで・全体が」という決まった言い方です。',
    },
    notes: {
      'The penholder shone with its new varnish,': 'shone は shine（光る）の過去形。買ったばかりのころの様子です。',
      'now it is plain brown wood from end to end.': '接続詞を使わず、コンマだけで「昔」と「今」を並べています。長年使ってニスがすっかりはげたことを表します。',
    },
  }),
  // 13
  ls('[M {前| On my forefinger}] [S it] [V has made] [O a callosity].', {
    ja: '私の人さし指には、それでたこができている。',
    chunks: [
      ['On my forefinger it has made a callosity.', '私の人さし指に、それはたこを作った'],
    ],
    notes: {
      'On my forefinger it has made a callosity.': 'callosity は「（皮膚の）たこ」。長い年月、毎日ペンを握って書き続けたしるしです。',
    },
  }),
  // 14
  ls('[独 Old companion], [接 yet] [独 old enemy]!', {
    p: true,
    fragment: true,
    ja: '古い相棒であり、古い敵でもある。',
    chunks: [
      ['Old companion, yet old enemy!', '古い相棒、それでいて古い敵よ'],
    ],
    notes: {
      'Old companion, yet old enemy!': 'ペン軸への呼びかけです。yet は「それでいて」で、生活を支えた相棒でありながら、つらい仕事を強いた敵でもあったという二つの気持ちを並べています。',
    },
  }),
  // 15
  ls('[M How many a time] [V have] [S I] [V taken] [O it] [M up], [M {分詞構文:付帯状況| [V loathing] [O the necessity]}], [M heavy {前| in {並列| head | and heart}}], [M {分詞構文:付帯状況| [S my hand] [V shaking]}], [M {分詞構文:付帯状況| [S my eyes] [V sick-dazzled]}]!', {
    ja: 'いったい何度、私はそれを手に取ったことか。そうしなければならないことを心底いやがり、頭も心も重く、手はふるえ、目は疲れてくらくらしながら。',
    chunks: [
      ['How many a time have I taken it up,', 'いったい何度、私はそれを手に取ったことか'],
      ['loathing the necessity, heavy in head and heart,', 'その必要を心底いやがり、頭も心も重く'],
      ['my hand shaking, my eyes sick-dazzled!', '手はふるえ、目は疲れてくらくらしながら'],
    ],
    notes: {
      'How many a time have I taken it up,': 'many a time は「何度も」（many a＋単数名詞は「多くの〜」という古い言い方）。How で始まる感嘆文で、後ろが疑問文の語順（have I taken）になっています。take up は「手に取る」。',
      'loathing the necessity, heavy in head and heart,': 'loathe は「ひどく嫌う」。the necessity は「書かなければならないこと」。heavy in head and heart は「頭も心も重い」。',
      'my hand shaking, my eyes sick-dazzled!': '〈名詞＋分詞〉で「手がふるえ」と様子を足す形（独立分詞構文）。2つ目は being が省かれ、sick-dazzled（くらくらして）が残っています。',
    },
  }),
  // 16
  ls('[M How] [S I] [V dreaded] [O the white page {関係省略:目的格(foul)>the white page| [S I] [V had to foul] [M {前| with ink}]}]!', {
    ja: 'インクで汚さなければならない白い紙を、私はどれほど恐れたことか。',
    chunks: [
      ['How I dreaded the white page', '私はどれほど白い紙を恐れたことか'],
      ['I had to foul with ink!', 'インクで汚さなければならない（白い紙を）'],
    ],
    notes: {
      'How I dreaded the white page': 'How＋主語＋動詞で「なんと〜したことか」。dread は「ひどく恐れる」。',
      'I had to foul with ink!': 'the white page の後ろに which が省かれ、foul の目的語になっています。foul は「汚す」で、書くことを「白い紙を汚す」と言っています。',
    },
  }),
  // 17
  ls('[M {前| Above all}], [M {前| on days {前| such as this}}], [M {副詞節:時| [接 when] [S the blue eyes {前| of Spring}] [V laughed] [M {前| from {前| between rosy clouds}}]}], [M {副詞節:時| [接 when] [S the sunlight] [V shimmered] [M {前| upon my table}] [接 and] [V made] [O me] [C {原形| [V long], [V long] [M {成句| all but} {前| to madness}], [M {前| for the scent {前| of the flowering earth}}], [M {前| for the green {前| of hillside larches}}], [M {前| for the singing {前| of the skylark {前| above the downs}}}]}]}].', {
    fragment: true,
    ja: 'とりわけ、今日のような日にはそうだった。春の青い目がばら色の雲の間から笑いかけ、日の光が私の机の上できらめいて、花咲く大地の香りを、丘の斜面のカラマツの緑を、丘陵の上で歌うヒバリの声を、私はほとんど気がふれるほどに恋しく思わされたものだった。',
    chunks: [
      ['Above all, on days such as this,', 'とりわけ、今日のような日には'],
      ['when the blue eyes of Spring laughed from between rosy clouds,', '春の青い目がばら色の雲の間から笑いかけ'],
      ['when the sunlight shimmered upon my table', '日の光が私の机の上できらめいて'],
      ['and made me long, long all but to madness,', '私に恋しがらせた、ほとんど気がふれるほどに恋しがらせた'],
      ['for the scent of the flowering earth,', '花咲く大地の香りを'],
      ['for the green of hillside larches,', '丘の斜面のカラマツの緑を'],
      ['for the singing of the skylark above the downs.', '丘陵の上で歌うヒバリの声を'],
    ],
    unitNotes: {
      'all but': '「ほとんど」。all but to madness で「ほとんど気がふれるほどに」。',
    },
    notes: {
      'Above all, on days such as this,': '前の文の「白い紙を恐れた」が、とりわけどんなときだったかを言い足す、動詞のない文です。such as this は「今日のような」。',
      'when the blue eyes of Spring laughed from between rosy clouds,': '春を人にたとえ、青空を「春の青い目」と言っています。from between A は「A の間から」。',
      'and made me long, long all but to madness,': 'long for A で「A を恋しく思う」。long を2回重ねて気持ちの強さを表しています。',
      'for the singing of the skylark above the downs.': 'the downs はイングランド南部のなだらかな丘陵地。for … が3つ並び、どれも long の相手です。',
    },
  }),
  // 18
  ls('[M There] [V was] [S a time] — {挿入文| [S it] [V seems] [C further away {副詞節:比較(省略)| [接 than] [S childhood]}]} — [M {関係>a time| [M when] [S I] [V took up] [O my pen] [M {前| with eagerness}]}]; [M {副詞節:条件| [接 if] [S my hand] [V trembled]}] [S it] [V was] [C {前| with hope}].', {
    ja: '子どものころよりも遠い昔のことに思えるが、意気込んでペンを取った時期もあった。手がふるえたとしても、それは希望のためだった。',
    chunks: [
      ['There was a time —', 'ある時期があった——'],
      ['it seems further away than childhood —', 'それは子どものころより遠く思える——'],
      ['when I took up my pen with eagerness;', '私が意気込んでペンを取った（時期が）'],
      ['if my hand trembled it was with hope.', '手がふるえたとしても、それは希望のためだった'],
    ],
    marks: [
      ['— —', '2つのダッシュが it seems further away than childhood（子どものころより遠く思える）をはさみ、a time と、それを説明する when の節の間に、今の気持ちを差し込んでいます。'],
      [';', 'セミコロンで、意気込んで書いた時期の話と、そのころ手がふるえた理由とをつなぎます。'],
    ],
    notes: {
      'There was a time —': '後ろの when I took up … が a time を説明します。間にダッシュではさんだ文が入っています。',
      'it seems further away than childhood —': 'further away は far away の比較級で「もっと遠い」。',
      'if my hand trembled it was with hope.': 'it was with hope は「（ふるえたのは）希望のためだった」。今の、いやいや書いた日の手のふるえと比べています。',
    },
  }),
  // 19
  ls('[接 But] [独 a hope {関係>a hope| [S that] [V fooled] [O me]}], [M {副詞節:理由| [接 for] [M never] [S a page {前| of my writing}] [V deserved] [O {to:名詞| [V to live]}]}].', {
    fragment: true,
    ja: 'だが、それは私をだました希望だった。私の書いたものには、残る値打ちのあるページなど一枚もなかったのだから。',
    chunks: [
      ['But a hope that fooled me,', 'だが、それは私をだました希望だった'],
      ['for never a page of my writing deserved to live.', '私の書いたもののどの一ページも、残る値打ちがなかったのだから'],
    ],
    notes: {
      'But a hope that fooled me,': '前の文の hope を受けて、「だがそれは私をだました希望だった」と言い足す、動詞のない文です。',
      'for never a page of my writing deserved to live.': 'for は「というのは〜だから」と理由を後から足す接続詞。never a page は「一ページも〜ない」。deserve to do は「〜するに値する」、live は「（作品が）後まで残る」。',
    },
  }),
  // 20
  ls('[S I] [V can say] [O that] [M now] [M {前| without bitterness}].', {
    ja: '今なら、そのことを恨みがましい気持ちなしに言える。',
    chunks: [
      ['I can say that now without bitterness.', '今ならそれを苦い気持ちなしに言える'],
    ],
    notes: {
      'I can say that now without bitterness.': 'that は前の文の「残る値打ちのあるページは一枚もなかった」ことを指します。bitterness は「苦々しさ・恨み」。',
    },
  }),
  // 21
  ls('[S It] [V was] [C youthful error], [接 and] [S only the force {前| of circumstance}] [V prolonged] [O it].', {
    ja: 'それは若さゆえの思い違いだった。そして、それを長引かせたのは、ただ境遇の力にすぎなかった。',
    chunks: [
      ['It was youthful error,', 'それは若さゆえの思い違いだった'],
      ['and only the force of circumstance prolonged it.', 'そして境遇の力だけがそれを長引かせた'],
    ],
    notes: {
      'It was youthful error,': 'It は、作品が後まで残ると信じた若いころの希望を指します。',
      'and only the force of circumstance prolonged it.': 'the force of circumstance は「境遇の力・やむをえない事情」。書くしか生きる道がなかったので、思い違いが続いた、という意味です。',
    },
  }),
  // 22
  ls('[S The world] [V has done] [O1 me] [O2 no injustice]; [V thank] [O Heaven] [M {that省略| [S I] [V have grown] [C wise enough {to:副詞(程度)| [M not] [V to rail] [M {前| at it}] [M {前| for this}]}]}]!', {
    ja: '世間は私に何の不当な仕打ちもしていない。ありがたいことに、私はそのことで世間に悪態をつかないくらいには賢くなった。',
    chunks: [
      ['The world has done me no injustice;', '世間は私に何の不当な仕打ちもしていない'],
      ['thank Heaven I have grown wise enough', 'ありがたいことに、私は十分に賢くなった'],
      ['not to rail at it for this!', 'このことで世間に悪態をつかないくらいに'],
    ],
    marks: [
      [';', 'セミコロンで、「世間は不当ではなかった」という考えと、そう思えるようになったことへの感謝とをつなぎます。'],
    ],
    notes: {
      'The world has done me no injustice;': 'do A injustice で「A を不当に扱う」。no が付いて「何も不当なことはしていない」。',
      'thank Heaven I have grown wise enough': 'thank Heaven は「ありがたいことに」。後ろに that が省かれています。grow wise は「賢くなる」。',
      'not to rail at it for this!': '形容詞＋enough to do で「〜するのに十分…」。not to do と否定が入り、「〜しないくらいには」。rail at A は「A をののしる」。',
    },
  }),
  // 23
  ls('[接 And] [M why] [V should] [S any man {関係>any man| [S who] [V writes]}], [M {副詞節:譲歩| [接 even if] [S he] [V write] [O things immortal]}], [V nurse] [O anger] [M {前| at the world’s neglect}]?', {
    ja: 'それに、ものを書く人間は、たとえ不朽の作品を書いたとしても、世間に顧みられないからといって、どうして怒りを抱いたりするのだろう。',
    chunks: [
      ['And why should any man who writes,', 'それに、ものを書く人間がなぜ'],
      ['even if he write things immortal,', 'たとえ不朽のものを書くとしても'],
      ['nurse anger at the world’s neglect?', '世間に顧みられないことに怒りを抱くのか'],
    ],
    notes: {
      'And why should any man who writes,': 'why should A do? で「なぜ A が〜しなければならないのか（その必要はない）」と、反対の答えを込めて問う形です。',
      'even if he write things immortal,': 'write に s が付かないのは、仮の話を表す古い形（仮定法現在）だからです。things immortal は形容詞が後ろに置かれた形で「不朽の作品」。',
      'nurse anger at the world’s neglect?': 'nurse anger は「怒りを胸に抱き続ける」。neglect は「顧みないこと・無視」。',
    },
  }),
  // 24
  ls('[S Who] [V asked] [O him] [C {to:補語| [V to publish]}]?', {
    ja: '誰がその人に本を出してくれと頼んだのか。',
    chunks: [
      ['Who asked him to publish?', '誰が彼に出版してくれと頼んだのか'],
    ],
    notes: {
      'Who asked him to publish?': 'ask A to do で「A に〜するよう頼む」。答えは「誰も頼んでいない」で、反対の答えを込めた問いです。',
    },
  }),
  // 25
  ls('[S Who] [V promised] [O1 him] [O2 a hearing]?', {
    ja: '誰がその人に、耳を傾けてやると約束したのか。',
    chunks: [
      ['Who promised him a hearing?', '誰が彼に聞いてもらえると約束したのか'],
    ],
    notes: {
      'Who promised him a hearing?': 'promise A B で「A に B を約束する」。a hearing は「聞いてもらう機会」で、ここでは「読んでもらえること」です。',
    },
  }),
  // 26
  ls('[S Who] [V has broken] [O faith] [M {前| with him}]?', {
    ja: '誰がその人との約束を破ったというのか。',
    chunks: [
      ['Who has broken faith with him?', '誰が彼との約束を破ったのか'],
    ],
    notes: {
      'Who has broken faith with him?': 'break faith with A で「A との約束を破る・A を裏切る」。同じ形の問いを3つ重ねて、「誰も悪くない」と言っています。',
    },
  }),
  // 27
  ls('[M {副詞節:条件| [接 If] [S my shoemaker] [V turn] [O1 me] [M out] [O2 an excellent pair {前| of boots}], [接 and] [S I], [M {前| in some mood {前| of cantankerous unreason}}], [V throw] [O them] [M back] [M {前| upon his hands}]}], [S the man] [V has] [O just cause {前| of complaint}].', {
    ja: 'もし靴屋が私に上等な靴を一足仕上げてくれたのに、私が何かひねくれた気まぐれを起こしてそれを突き返したとしたら、靴屋には文句を言うだけのもっともな理由がある。',
    chunks: [
      ['If my shoemaker turn me out an excellent pair of boots,', 'もし靴屋が私に上等な靴を一足仕上げたのに'],
      ['and I, in some mood of cantankerous unreason,', '私が、何かひねくれた気まぐれを起こして'],
      ['throw them back upon his hands,', 'それを突き返したとしたら'],
      ['the man has just cause of complaint.', 'その男には文句を言うもっともな理由がある'],
    ],
    notes: {
      'If my shoemaker turn me out an excellent pair of boots,': 'turn に s が付かないのは仮の話を表す古い形です。turn out は「（品物を）作り出す」。',
      'and I, in some mood of cantankerous unreason,': 'cantankerous は「ひねくれた・けんか腰の」、unreason は「理屈の通らなさ」。if は and の後ろにも効いています。',
      'throw them back upon his hands,': 'throw A back upon B’s hands で「A を B に突き返す」。',
      'the man has just cause of complaint.': 'just cause は「正当な理由」。注文して作らせた品なら、受け取らないと文句を言われて当然だ、というたとえです。',
    },
  }),
  // 28
  ls('[接 But] [独 your poem], [独 your novel], [S who] [V bargained] [M {前| with you}] [M {前| for it}]?', {
    ja: 'だが、あなたの詩や、あなたの小説は、いったい誰があなたと取り決めて書かせたというのか。',
    chunks: [
      ['But your poem, your novel,', 'だが、あなたの詩、あなたの小説は'],
      ['who bargained with you for it?', '誰がそれをあなたと取り決めたのか'],
    ],
    notes: {
      'But your poem, your novel,': '話題を先に出して、後ろの it で受け直す形です。ここから「あなた」と、書き手一般に語りかけています。',
      'who bargained with you for it?': 'bargain with A for B で「B について A と取り引きする」。靴と違って、詩や小説は誰に頼まれたものでもない、という対比です。',
    },
  }),
  // 29
  ls('[M {副詞節:条件| [接 If] [S it] [V is] [C honest journeywork], [接 yet] [V lacks] [O purchasers]}], [M {前| at most}] [S you] [V may call] [O yourself] [C a hapless tradesman].', {
    ja: 'それがまじめな請け負い仕事なのに買い手がつかないのなら、せいぜい自分を運の悪い商売人と呼べばいい。',
    chunks: [
      ['If it is honest journeywork, yet lacks purchasers,', 'それがまじめな請け負い仕事なのに買い手がないなら'],
      ['at most you may call yourself a hapless tradesman.', 'せいぜい自分を運の悪い商売人と呼べばいい'],
    ],
    notes: {
      'If it is honest journeywork, yet lacks purchasers,': 'journeywork は「雇われてする手間仕事」。yet は「それなのに」で、is と lacks の2つの動詞をつないでいます。',
      'at most you may call yourself a hapless tradesman.': 'at most は「せいぜい」。call A B で「A を B と呼ぶ」。hapless は「不運な」。',
    },
  }),
  // 30
  ls('[M {副詞節:条件| [接 If] [S it] [V come] [M {前| from {前| on high}}]}], [M {前| with what decency}] [V do] [S you] [V fret] [接 and] [V fume] [M {副詞節:原因| [接 because] [S it] [V is not paid for] [M {前| in heavy cash}]}]?', {
    ja: 'もしそれが天から授かったものなら、たっぷりお金を払ってもらえないからといって、いらいらと腹を立てるのは、どんな礼儀にかなうというのか。',
    chunks: [
      ['If it come from on high,', 'もしそれが天から来たものなら'],
      ['with what decency do you fret and fume', 'どんな礼儀があって、あなたはいらいらと腹を立てるのか'],
      ['because it is not paid for in heavy cash?', 'たっぷりお金を払ってもらえないからといって'],
    ],
    notes: {
      'If it come from on high,': 'come に s が付かないのは仮の話を表す古い形です。from on high は「天から」で、霊感を受けた芸術の作品のことです。',
      'with what decency do you fret and fume': 'with what decency は「どんな礼儀があって・どの面さげて」。fret and fume は「いらいらして腹を立てる」という決まった組み合わせです。',
      'because it is not paid for in heavy cash?': 'pay for A（A の代金を払う）の受け身で、A is paid for となり、for が後ろに残っています。',
    },
  }),
  // 31
  ls('[M {前| For the work {前| of man’s mind}}] [M there] [V is] [S {並列| one test, | and one alone}], [独 the judgment {前| of generations {形容詞>generations| yet unborn}}].', {
    ja: '人の心の生み出す仕事には、ただ一つの試金石しかない。まだ生まれていない世代の判断である。',
    chunks: [
      ['For the work of man’s mind there is one test,', '人の心の仕事には試金石が一つある'],
      ['and one alone,', 'ただ一つだけ'],
      ['the judgment of generations yet unborn.', 'それは、まだ生まれていない世代の判断だ'],
    ],
    notes: {
      'For the work of man’s mind there is one test,': 'the work of man’s mind は「人の心の仕事」で、文学や芸術の作品のことです。test は「試すもの・試金石」。',
      'and one alone,': 'one alone は「ただ一つだけ」。one test をくり返して強めています。',
      'the judgment of generations yet unborn.': 'one test の中身を、コンマのあとで言い換えています。yet unborn は「まだ生まれていない」で、generations を後ろから説明します。',
    },
  }),
  // 32
  ls('[M {副詞節:条件| [接 If] [S you] [V have written] [O a great book]}], [S the world {to:形容詞>the world| [V to come]}] [V will know] [M {前| of it}].', {
    ja: 'もしあなたが偉大な本を書いたのなら、後の世がそれを知ることになる。',
    chunks: [
      ['If you have written a great book,', 'もしあなたが偉大な本を書いたのなら'],
      ['the world to come will know of it.', '後の世がそれを知るだろう'],
    ],
    notes: {
      'the world to come will know of it.': 'the world to come は「来たるべき世・後の世」。know of A は「A のことを知る」。',
    },
  }),
  // 33
  ls('[接 But] [S you] [V don’t care] [M {前| for posthumous glory}].', {
    ja: 'だが、あなたは死んだあとの名声など、どうでもいいのだろう。',
    chunks: [
      ['But you don’t care for posthumous glory.', 'だがあなたは死後の名声を気にかけない'],
    ],
    notes: {
      'But you don’t care for posthumous glory.': 'care for A は「A をほしいと思う・A を好む」。posthumous は「死後の」。',
    },
  }),
  // 34
  ls('[S You] [V want] [O {to:名詞| [V to enjoy] [O fame] [M {前| in a comfortable armchair}]}].', {
    ja: '心地よいひじかけいすに座って、名声を味わいたいのだ。',
    chunks: [
      ['You want to enjoy fame in a comfortable armchair.', 'あなたは心地よいひじかけいすで名声を味わいたいのだ'],
    ],
    notes: {
      'You want to enjoy fame in a comfortable armchair.': 'in a comfortable armchair は「生きているうちに、楽な暮らしの中で」という意味を込めた言い方です。',
    },
  }),
  // 35
  ls('[独 Ah], [S that] [V is] [C quite another thing].', {
    ja: 'ああ、それならまったく別の話だ。',
    chunks: [
      ['Ah, that is quite another thing.', 'ああ、それはまったく別の話だ'],
    ],
    notes: {
      'Ah, that is quite another thing.': 'quite another thing は「まったく別のこと」。',
    },
  }),
  // 36
  ls('[V Have] [O the courage {前| of your desire}].', {
    ja: 'それなら、自分の望みを堂々と認める勇気を持ちなさい。',
    chunks: [
      ['Have the courage of your desire.', '自分の望みを認める勇気を持ちなさい'],
    ],
    notes: {
      'Have the courage of your desire.': '命令文です。have the courage of one’s convictions（信念どおりに行動する勇気を持つ）という言い方をもとにしています。',
    },
  }),
  // 37
  ls('[V Admit] [O yourself] [C a merchant], [接 and] [V protest] [M {前| to {並列| gods | and men}}] [O {that節| [接 that] [S the merchandise {関係省略:目的格(offer)>the merchandise| [S you] [V offer]}] [V is] [C {前| of better quality {副詞節:比較| [接 than] [S much {関係>much| [S which] [V sells] [M {前| for a high price}]}]}}]}].', {
    ja: '自分は商人だと認め、そのうえで、自分の売る品物は高い値で売れている多くのものより質がよいのだと、神々と人々に向かって言い張ればいい。',
    chunks: [
      ['Admit yourself a merchant,', '自分は商人だと認めなさい'],
      ['and protest to gods and men', 'そして神々と人々に言い張りなさい'],
      ['that the merchandise you offer is of better quality', '自分の差し出す品物のほうが質がよいと'],
      ['than much which sells for a high price.', '高い値で売れている多くのものより'],
    ],
    notes: {
      'Admit yourself a merchant,': 'admit A (to be) B で「A が B だと認める」。',
      'and protest to gods and men': 'protest は「強く言い張る」。gods and men は「神々と人々」で、「世界じゅうに向かって」という大げさな言い方です。',
      'that the merchandise you offer is of better quality': 'of＋名詞で形容詞の働き。of better quality は「より質がよい」。',
      'than much which sells for a high price.': 'much は「多くのもの」。sell は「売れる」の意味で、主語は売られる物です。',
    },
  }),
  // 38
  ls('[S You] [V may be] [C right], [接 and] [M indeed] [仮S it] [V is] [C hard {前| upon you}] [真S {that節| [接 that] [S Fashion] [V does not turn] [M {前| to your stall}]}].', {
    ja: 'あなたは正しいのかもしれない。そして、流行があなたの店先に目を向けてくれないのは、本当に気の毒なことだ。',
    chunks: [
      ['You may be right,', 'あなたは正しいのかもしれない'],
      ['and indeed it is hard upon you', 'そして本当に、あなたには気の毒なことだ（何がかは次へ）'],
      ['that Fashion does not turn to your stall.', '流行があなたの店先に目を向けないのは'],
    ],
    notes: {
      'and indeed it is hard upon you': 'it は形式主語で、中身は that 以下です。be hard upon A は「A にとってつらい・気の毒だ」。',
      'that Fashion does not turn to your stall.': 'Fashion（流行）を大文字にして人のように扱っています。stall は「露店・売り台」で、作品を売る商人のたとえを続けています。',
    },
  }),

  // ── 春 第2節 ──
  // 39
  ls('[独 The exquisite quiet {前| of this room}]!', {
    p: true,
    fragment: true,
    ja: 'この部屋の、なんとすばらしい静けさだろう。',
    chunks: [
      ['The exquisite quiet of this room!', 'この部屋のすばらしい静けさよ'],
    ],
    notes: {
      'The exquisite quiet of this room!': '動詞のない、名詞だけの感嘆の文です。exquisite は「この上なく美しい・すばらしい」。',
    },
  }),
  // 40
  ls('[S I] [V have been sitting] [M {前| in utter idleness}], [M {分詞構文:付帯状況| [V watching] [O the sky]}], [M {分詞構文:付帯状況| [V viewing] [O the shape {前| of golden sunlight {前| upon the carpet}}, {関係,>the shape of golden sunlight upon the carpet| [S which] [V changes] [M {副詞節:時| [接 as] [S the minutes] [V pass]}]}]}], [M {分詞構文:付帯状況| [V letting] [O my eye] [C {原形| [V wander] [M {並列| {前| from one framed print {前| to another}}, | and {前| along the ranks {前| of my beloved books}}}]}]}].', {
    ja: '私はずっと、何もせずにただ座っていた。空をながめ、じゅうたんの上の金色の日だまりの形が時がたつにつれて変わっていくのを見つめ、額に入った版画を一枚、また一枚と目で追い、愛する本の並んだ列に沿って視線をさまよわせながら。',
    chunks: [
      ['I have been sitting in utter idleness,', '私はずっと何もせずに座っていた'],
      ['watching the sky,', '空をながめ'],
      ['viewing the shape of golden sunlight upon the carpet,', 'じゅうたんの上の金色の日の光の形を見つめ'],
      ['which changes as the minutes pass,', 'それは時がたつにつれて変わっていく'],
      ['letting my eye wander from one framed print to another,', '額に入った版画から版画へと目をさまよわせ'],
      ['and along the ranks of my beloved books.', '愛する本の並んだ列に沿っても（目をさまよわせながら）'],
    ],
    notes: {
      'I have been sitting in utter idleness,': '現在完了進行形で、少し前から今までずっと座っていることを表します。utter idleness は「まったく何もしないこと」。',
      'viewing the shape of golden sunlight upon the carpet,': 'watching・viewing・letting の3つの -ing が、座っている間の様子を並べています。',
      'which changes as the minutes pass,': 'which の前のコンマは、the shape of golden sunlight を補って説明する印です。as は「〜するにつれて」。',
      'letting my eye wander from one framed print to another,': 'let A do で「A に〜させる」。from one A to another で「A から A へと次々に」。print は「版画」。',
      'and along the ranks of my beloved books.': 'along … も wander につながり、本棚に並ぶ本の列に沿って目を動かす様子です。',
    },
  }),
  // 41
  ls('[M {前| Within the house}] [S nothing] [V stirs].', {
    ja: '家の中では何ひとつ動くものがない。',
    chunks: [
      ['Within the house nothing stirs.', '家の中では何も動かない'],
    ],
    notes: {
      'Within the house nothing stirs.': 'stir は「かすかに動く」。物音ひとつしない静けさを表します。',
    },
  }),
  // 42
  ls('[M {前| In the garden}] [S I] [V can hear] [O {動名詞| [V singing] [M {前| of birds}]}], [S I] [V can hear] [O the rustle {前| of their wings}].', {
    ja: '庭では鳥のさえずりが聞こえ、羽のかすかにすれる音まで聞こえる。',
    chunks: [
      ['In the garden I can hear singing of birds,', '庭では鳥のさえずりが聞こえる'],
      ['I can hear the rustle of their wings.', '羽のすれる音も聞こえる'],
    ],
    notes: {
      'In the garden I can hear singing of birds,': 'singing of birds は「鳥のさえずり」。singing は動名詞です。',
      'I can hear the rustle of their wings.': '接続詞を使わず、コンマで I can hear をくり返して並べています。rustle は「さらさら・かさかさいう音」。',
    },
  }),
  // 43
  ls('[接 And] [M thus], [M {副詞節:条件| [接 if] [S it] [V please] [O me]}], [S I] [V may sit] [M {並列| all day long, | and {前| into the profounder quiet {前| of the night}}}].', {
    ja: 'こうして、気が向けば、一日じゅうでも、さらにもっと深い夜の静けさの中まででも、座っていてかまわないのだ。',
    chunks: [
      ['And thus, if it please me,', 'こうして、気が向けば'],
      ['I may sit all day long,', '私は一日じゅう座っていてよい'],
      ['and into the profounder quiet of the night.', 'そしてもっと深い夜の静けさの中まででも'],
    ],
    notes: {
      'And thus, if it please me,': 'if it please me は「もし私の気に入るなら・気が向けば」。please に s が付かないのは仮の話を表す古い形です。',
      'I may sit all day long,': 'may は「〜してもよい」。誰にも縛られない暮らしの自由を表しています。',
      'and into the profounder quiet of the night.': 'profounder は profound（深い）の比較級。all day long と並んで、座っている時間がどこまで続いてもよいことを表します。',
    },
  }),
  // 44
  ls('[S My house] [V is] [C perfect].', {
    p: true,
    ja: '私の家は申し分ない。',
    chunks: [
      ['My house is perfect.', '私の家は完璧だ'],
    ],
    notes: {
      'My house is perfect.': '短い文で言い切って、満ち足りた気持ちを表しています。少し後の段落でも同じ文をくり返します。',
    },
  }),
  // 45
  ls('[M {前| By great good fortune}] [S I] [V have found] [O {並列| a housekeeper {形容詞>a housekeeper| no less {前| to my mind}}, | {同格>a housekeeper| a low-voiced, light-footed woman {前| of discreet age}}, | {形容詞>a low-voiced, light-footed woman of discreet age| {並列| strong | and deft} enough {to:副詞(程度)| [V to render] [O1 me] [O2 all the service {関係省略:目的格(require)>all the service| [S I] [V require]}]}}, | and {形容詞>a low-voiced, light-footed woman of discreet age| not afraid {前| of solitude}}}].', {
    ja: 'たいへん運のよいことに、家と同じくらい気に入った家政婦も見つかった。声が低く、足音の軽い、分別のある年ごろの女性で、私の必要とする世話をすべてしてくれるだけの力と手際があり、ひとりでいることも恐れない。',
    chunks: [
      ['By great good fortune I have found a housekeeper', 'たいへん運のよいことに、私は家政婦を見つけた'],
      ['no less to my mind,', '（家と）同じくらい私の気に入る'],
      ['a low-voiced, light-footed woman of discreet age,', '声が低く足音の軽い、分別のある年ごろの女性で'],
      ['strong and deft enough to render me all the service I require,', '私の必要な世話をすべてしてくれるだけの力と手際があり'],
      ['and not afraid of solitude.', 'ひとりでいることも恐れない'],
    ],
    notes: {
      'By great good fortune I have found a housekeeper': 'by good fortune は「運よく」。housekeeper は「家事をする家政婦」。',
      'no less to my mind,': 'to one’s mind は「〜の気に入って」。no less は「（家に）劣らず」で、家と同じくらい気に入っているという意味です。',
      'a low-voiced, light-footed woman of discreet age,': 'a housekeeper を言い換えています。discreet age は「分別のある年ごろ」で、若すぎない年齢を遠回しに言っています。',
      'strong and deft enough to render me all the service I require,': '形容詞＋enough to do で「〜するのに十分…」。render A B で「A に B（世話など）をする」。the service の後ろに which が省かれています。',
      'and not afraid of solitude.': 'be afraid of A で「A を恐れる」。静かな家で働くのに向いている、ということです。',
    },
  }),
  // 46
  ls('[S She] [V rises] [M very early].', {
    ja: '彼女はとても早く起きる。',
    chunks: [
      ['She rises very early.', '彼女はとても早く起きる'],
    ],
    notes: {
      'She rises very early.': 'rise は「起きる・起床する」。',
    },
  }),
  // 47
  ls('[M {前| By my breakfast-time}] [M there] [V remains] [S little {to:形容詞>little| [V to be done]} {前| under the roof} {前| save {動名詞| [V dressing] [M {前| of meals}]}}].', {
    ja: '私が朝食をとるころには、食事の支度のほかには、家の中でするべきことはほとんど残っていない。',
    chunks: [
      ['By my breakfast-time there remains little to be done', '私の朝食の時間までには、するべきことはほとんど残らない'],
      ['under the roof save dressing of meals.', '家の中には、食事の支度のほかは'],
    ],
    notes: {
      'By my breakfast-time there remains little to be done': 'there remains A で「A が残っている」。little to be done は「されるべきことはほとんどない」。',
      'under the roof save dressing of meals.': 'under the roof は「家の中で」。save は「〜を除いて」という古い前置詞（except と同じ）。dressing of meals は「食事の支度」。',
    },
  }),
  // 48
  ls('[M Very rarely] [V do] [S I] [V hear] [O even a clink {前| of crockery}]; [独 never the closing {前| of {並列| a door | or window}}].', {
    ja: '食器のかちゃりという音さえ、聞こえることはごくまれだ。戸や窓が閉まる音など、決して聞こえない。',
    chunks: [
      ['Very rarely do I hear even a clink of crockery;', '食器のかちゃりという音さえ、聞くことはごくまれだ'],
      ['never the closing of a door or window.', '戸や窓の閉まる音は決して（聞かない）'],
    ],
    marks: [
      [';', 'セミコロンの後ろは、前の I hear を省いた言い方です。「めったに聞かない」から「決して聞かない」へ、強めて並べています。'],
    ],
    notes: {
      'Very rarely do I hear even a clink of crockery;': '否定の意味の副詞（very rarely）が文の先頭に出ると、後ろが疑問文の語順（do I hear）になります。crockery は「陶器の食器」。',
      'never the closing of a door or window.': 'never (do I hear) the closing … の省略です。the closing of A は「A が閉まること」。',
    },
  }),
  // 49
  ls('[独 Oh], [独 blessed silence]!', {
    fragment: true,
    ja: 'ああ、ありがたい静けさよ。',
    chunks: [
      ['Oh, blessed silence!', 'ああ、ありがたい静けさよ'],
    ],
    notes: {
      'Oh, blessed silence!': 'blessed は「ありがたい・恵まれた」。静けさに呼びかける感嘆の文です。',
    },
  }),
  // 50
  ls('[M There] [V is not] [S the remotest possibility {前| of {動名詞| [S any one’s] [V calling upon] [O me]}}], [接 and] [S {that節| [接 that] [S I] [V should call upon] [O any one else]}] [V is] [C a thing {過去分詞>a thing| [V undreamt of]}].', {
    p: true,
    ja: '誰かが私を訪ねてくる見込みなど、これっぽっちもない。そして、私のほうから誰かを訪ねるなど、夢にも思わないことだ。',
    chunks: [
      ['There is not the remotest possibility', 'ほんのわずかの見込みもない'],
      ['of any one’s calling upon me,', '誰かが私を訪ねてくるという'],
      ['and that I should call upon any one else', 'そして、私がほかの誰かを訪ねるということは'],
      ['is a thing undreamt of.', '夢にも思わないことだ'],
    ],
    notes: {
      'There is not the remotest possibility': 'the remotest possibility は「いちばんわずかな見込み」。not が付いて「少しの見込みもない」。',
      'of any one’s calling upon me,': 'call upon A で「A を訪ねる」。any one’s は動名詞 calling の意味の上の主語です。',
      'and that I should call upon any one else': 'that 節が文の主語になっています。should は「〜するなどということ」と、意外な気持ちを込める使い方です。',
      'is a thing undreamt of.': 'undreamt of は「夢にも思われない」。dream of A（A を夢見る）の受け身の形が、a thing を後ろから説明しています。',
    },
  }),
  // 51
  ls('[S I] [V owe] [O a letter] [M {前| to a friend}]; [M perhaps] [S I] [V shall write] [O it] [M {前| before bedtime}]; [M perhaps] [S I] [V shall leave] [O it] [M {前| till to-morrow morning}].', {
    ja: '友人に手紙を一通書く借りがある。寝る前に書くかもしれないし、あすの朝まで延ばすかもしれない。',
    chunks: [
      ['I owe a letter to a friend;', '私は友人に手紙を一通書く借りがある'],
      ['perhaps I shall write it before bedtime;', 'たぶん寝る前に書くだろう'],
      ['perhaps I shall leave it till to-morrow morning.', 'たぶんあすの朝まで延ばすだろう'],
    ],
    marks: [
      [';', '1つ目のセミコロンで、手紙の借りがあることと、それをいつ書くかの迷いとをつなぎます。'],
      [';', '2つ目のセミコロンで、perhaps で始まる2つの考えを並べ、どちらに決めてもかまわない気楽さを出しています。'],
    ],
    notes: {
      'I owe a letter to a friend;': 'owe A to B で「B に A の借りがある」。返事を書いていない手紙があるということです。',
      'perhaps I shall leave it till to-morrow morning.': 'to-morrow は tomorrow の古いつづりです。leave A till B で「A を B まで延ばす」。',
    },
  }),
  // 52
  ls('[S A letter {前| of friendship}] [V should] [M never] [V be written] [M {前| save {副詞節:時| [接 when] [S the spirit] [V prompts]}}].', {
    ja: '友情の手紙は、心が書けと促すときでなければ、決して書くべきではない。',
    chunks: [
      ['A letter of friendship should never be written', '友情の手紙は決して書かれるべきではない'],
      ['save when the spirit prompts.', '心が促すときを除いては'],
    ],
    notes: {
      'A letter of friendship should never be written': 'should never be written は「決して書かれるべきでない」。',
      'save when the spirit prompts.': 'save は「〜を除いて」。後ろに when の節が続きます。prompt は「促す・その気にさせる」。',
    },
  }),
  // 53
  ls('[S I] [V have] [M not yet] [V looked at] [O the newspaper].', {
    ja: '新聞はまだ見ていない。',
    chunks: [
      ['I have not yet looked at the newspaper.', '私はまだ新聞を見ていない'],
    ],
    notes: {
      'I have not yet looked at the newspaper.': 'have not yet done で「まだ〜していない」。',
    },
  }),
  // 54
  ls('[M Generally] [S I] [V leave] [O it] [M {副詞節:時| [接 till] [S I] [V come back] [C tired] [M {前| from my walk}]}]; [仮S it] [V amuses] [O me] [M then] [真S {to:名詞| [V to see] [O {疑問詞節| [O what] [S the noisy world] [V is doing]}], [O {疑問詞節| [O what new self-torments] [S men] [V have discovered]}], [O what new forms {前| of vain toil}], [O what new occasions {並列| {前| of peril} | and {前| of strife}}]}].', {
    ja: 'ふだんは散歩から疲れて帰るまで新聞をほうっておく。そのときになって、騒がしい世間が何をしているのか、人々がどんな新しい自分を苦しめる種を見つけたのか、どんな新しいむだ骨折りを、どんな新しい危険と争いのきっかけを見つけたのかを見るのが、おもしろいのだ。',
    chunks: [
      ['Generally I leave it till I come back tired from my walk;', 'ふだん私は散歩から疲れて帰るまでそれをほうっておく'],
      ['it amuses me then to see', 'そのとき見るのがおもしろい（何をかは次へ）'],
      ['what the noisy world is doing,', '騒がしい世間が何をしているのか'],
      ['what new self-torments men have discovered,', '人々がどんな新しい自分を苦しめる種を見つけたのか'],
      ['what new forms of vain toil,', 'どんな新しい形のむだ骨折りを'],
      ['what new occasions of peril and of strife.', 'どんな新しい危険と争いのきっかけを'],
    ],
    marks: [
      [';', 'セミコロンで、新聞を後回しにする習慣と、そのとき新聞を読む楽しみ方とをつなぎます。'],
    ],
    notes: {
      'Generally I leave it till I come back tired from my walk;': 'it は前の文の the newspaper。come back tired は「疲れて帰ってくる」で、tired は主語の様子を表します。',
      'it amuses me then to see': 'it は形式主語で、中身は to see 以下です。amuse は「おもしろがらせる」。',
      'what new self-torments men have discovered,': 'self-torment は「自分で自分を苦しめること」。世間の騒ぎを少し皮肉に見ています。',
      'what new forms of vain toil,': '後ろの men have discovered が省かれています。vain toil は「むだな骨折り」。',
      'what new occasions of peril and of strife.': 'occasion は「きっかけ・原因」。peril は「危険」、strife は「争い」。',
    },
  }),
  // 55
  ls('[S I] [V grudge] [O {to:名詞| [V to give] [O the first freshness {前| of the morning mind}] [M {前| to things {形容詞>things| so {並列| sad | and foolish}}}]}].', {
    ja: '朝の心のいちばん初めのみずみずしさを、そんなに悲しくばかげたことに与えるのは惜しい。',
    chunks: [
      ['I grudge to give the first freshness of the morning mind', '朝の心のいちばん初めのみずみずしさを与えるのは惜しい'],
      ['to things so sad and foolish.', 'そんなに悲しくばかげたことに'],
    ],
    notes: {
      'I grudge to give the first freshness of the morning mind': 'grudge to do は「〜するのを惜しむ・いやがる」。the morning mind は「朝の頭・朝の心」。',
      'to things so sad and foolish.': 'so sad and foolish が things を後ろから説明しています。新聞に書かれた世間の出来事のことです。',
    },
  }),
  // 56
  ls('[S My house] [V is] [C perfect].', {
    p: true,
    ja: '私の家は申し分ない。',
    chunks: [
      ['My house is perfect.', '私の家は完璧だ'],
    ],
    notes: {
      'My house is perfect.': '前の段落の書き出しと同じ文をくり返し、ここから家のつくりの話に入ります。',
    },
  }),
  // 57
  ls('[独 Just large enough {to:副詞(程度)| [V to allow] [O the grace {前| of order}] [M {前| in domestic circumstance}]}]; [独 just that superfluity {前| of intramural space}, {関係>that superfluity of intramural space| [S {to:名詞| [V to lack] [O which]}] [V is] [C {to:補語| [V to be] [C less] [M {副詞節:比較(省略)| [接 than] [C {前| at one’s ease}]}]}]}].', {
    fragment: true,
    ja: '暮らしの中にきちんとした秩序の美しさを持てるだけの広さが、ちょうどある。家の中のちょっとしたゆとりの空間も、ちょうどある。それがなければ、人はくつろいでいるとは言えなくなるものだ。',
    chunks: [
      ['Just large enough to allow the grace of order', '秩序の美しさを持てるだけの、ちょうどの広さがある'],
      ['in domestic circumstance;', '家の暮らしの中に'],
      ['just that superfluity of intramural space,', '家の中のちょうどあのゆとりの空間がある'],
      ['to lack which is to be less than at one’s ease.', 'それを欠くことは、くつろいでいるとは言えないことになる'],
    ],
    marks: [
      [';', 'セミコロンで、just で始まる、家の広さをほめる言葉を2つ並べています。どちらも My house is を省いた、動詞のない言い方です。'],
    ],
    notes: {
      'Just large enough to allow the grace of order': '前の文の My house is を省き、perfect の中身を説明しています。large enough to do は「〜できるだけ十分広い」。',
      'in domestic circumstance;': 'domestic circumstance は「家庭の暮らし」。',
      'just that superfluity of intramural space,': 'superfluity は「余分・ゆとり」、intramural は「壁の内側の」で、家の中のちょっと余分な広さのことです。',
      'to lack which is to be less than at one’s ease.': 'to lack which（それを欠くこと）が関係詞節の主語です。be at one’s ease は「くつろいでいる」で、less than がつくと「くつろいでいるとは言えない」。',
    },
  }),
  // 58
  ls('[S The fabric] [V is] [C sound]; [S the work {前| in {並列| wood | and plaster}}] [V tells] [M {前| of {並列| a more leisurely | and a more honest} age {副詞節:比較(省略)| [接 than] [S ours]}}].', {
    ja: '建物はしっかりしている。木の部分もしっくいの部分も、その造りは、今よりゆったりとして、今より誠実だった時代のものだとわかる。',
    chunks: [
      ['The fabric is sound;', '建物はしっかりしている'],
      ['the work in wood and plaster tells', '木としっくいの造りが語っている'],
      ['of a more leisurely and a more honest age than ours.', '今よりゆったりとして、今より誠実な時代のことを'],
    ],
    marks: [
      [';', 'セミコロンで、建物がしっかりしていることと、その理由になる造りの丁寧さとをつなぎます。'],
    ],
    notes: {
      'The fabric is sound;': 'fabric は「（建物の）骨組み・構造」。sound は「しっかりした・傷んでいない」。',
      'the work in wood and plaster tells': 'tell of A で「A のことを物語る・A を示す」。plaster は「しっくい（壁を塗る材料）」。',
      'of a more leisurely and a more honest age than ours.': 'ours は our age（私たちの時代）。急いで安く建てる今の時代と比べています。',
    },
  }),
  // 59
  ls('[S The stairs] [V do not creak] [M {前| under my step}]; [S I] [V am waylaid] [M {前| by no unkindly draught}]; [S I] [V can open] [M or] [V close] [O a window] [M {前| without muscle-ache}].', {
    ja: '階段は、私が踏んでもきしまない。いやなすきま風に待ち伏せされることもない。窓は筋肉を痛めずに開け閉めできる。',
    chunks: [
      ['The stairs do not creak under my step;', '階段は私が踏んでもきしまない'],
      ['I am waylaid by no unkindly draught;', '私はいやなすきま風に待ち伏せされることもない'],
      ['I can open or close a window without muscle-ache.', '筋肉を痛めずに窓を開け閉めできる'],
    ],
    marks: [
      [';', '1つ目のセミコロンで、家のよいところを一つずつ並べ始めます。'],
      [';', '2つ目のセミコロンで、3つ目のよいところ（窓の開け閉め）を足します。短い文を同じ調子で重ねています。'],
    ],
    notes: {
      'The stairs do not creak under my step;': 'creak は「きしむ」。under my step は「私が踏んでも」。',
      'I am waylaid by no unkindly draught;': 'waylay は「待ち伏せする」、draught は「すきま風」。by no … で「どんな…にも〜されない」。すきま風を、人を待ち伏せる悪者にたとえています。',
      'I can open or close a window without muscle-ache.': 'open or close で「開けたり閉めたり」。muscle-ache は「筋肉の痛み」。',
    },
  }),
  // 60
  ls('[M {前| As to such trifles {前| as the {並列| tint | and device} {前| of wall-paper}}}], [S I] [V confess] [O my indifference]; [V be] [S the walls] [M only] [C unobtrusive], [接 and] [S I] [V am] [C satisfied].', {
    ja: '壁紙の色合いや模様のようなささいなことについては、正直なところ気にしない。壁が目ざわりでさえなければ、それで満足だ。',
    chunks: [
      ['As to such trifles as the tint and device of wall-paper,', '壁紙の色合いや模様のようなささいなことについては'],
      ['I confess my indifference;', '正直に言えば、私は気にしない'],
      ['be the walls only unobtrusive,', '壁が目ざわりでさえなければ'],
      ['and I am satisfied.', 'それで私は満足だ'],
    ],
    marks: [
      [';', 'セミコロンで、「壁紙にはこだわらない」という考えと、壁に求める最低限のこととをつなぎます。'],
    ],
    notes: {
      'As to such trifles as the tint and device of wall-paper,': 'as to A は「A については」。such A as B は「B のような A」。trifle は「つまらないこと」、device は「模様・図柄」。',
      'I confess my indifference;': 'confess は「（言いにくいことを）認める」。indifference は「無関心」。',
      'be the walls only unobtrusive,': 'let the walls only be unobtrusive（壁が目立たないでさえあれば）の古い言い方で、「〜でさえあれば」という条件を表します。unobtrusive は「目立たない・押しつけがましくない」。',
    },
  }),
  // 61
  ls('[S The first thing {前| in one’s home}] [V is] [C comfort]; [V let] [O beauty {前| of detail}] [C {原形| [V be added]}] [M {副詞節:条件| [接 if] [S one] [V has] [O the means, the patience, the eye]}].', {
    ja: '家でいちばん大事なのは心地よさだ。細かなところの美しさは、それだけのお金と根気と目があるなら、あとから加えればよい。',
    chunks: [
      ['The first thing in one’s home is comfort;', '家でいちばん大事なのは心地よさだ'],
      ['let beauty of detail be added', '細部の美しさは加えればよい'],
      ['if one has the means, the patience, the eye.', 'お金と根気と見る目があるなら'],
    ],
    marks: [
      [';', 'セミコロンで、いちばん大事な心地よさと、その次でよい美しさという順番を並べています。'],
    ],
    notes: {
      'The first thing in one’s home is comfort;': 'one は「人（一般）」。the first thing は「いちばん大事なこと」。',
      'let beauty of detail be added': 'let A be done で「A が〜されるようにする」。',
      'if one has the means, the patience, the eye.': 'means は「お金・手段」、eye は「（美しさを）見分ける目」。and を使わずに3つを並べています。',
    },
  }),
  // 62
  ls('[M {前| To me}], [S this little book-room] [V is] [C beautiful], [接 and] [M chiefly {副詞節:理由| [接 because] [S it] [V is] [C home]}].', {
    p: true,
    ja: '私にとって、この小さな書斎は美しい。それはなによりも、ここがわが家だからだ。',
    chunks: [
      ['To me, this little book-room is beautiful,', '私にとって、この小さな書斎は美しい'],
      ['and chiefly because it is home.', 'それはおもに、ここがわが家だからだ'],
    ],
    notes: {
      'To me, this little book-room is beautiful,': 'book-room は「本の部屋・書斎」。',
      'and chiefly because it is home.': 'chiefly は「おもに・なによりも」。home に a や the が付かないのは「（自分の）家庭・わが家」という意味だからです。',
    },
  }),
  // 63
  ls('[M {前| Through the greater part {前| of life}}] [S I] [V was] [C homeless].', {
    ja: '人生の大半を、私は家のないまま過ごしてきた。',
    chunks: [
      ['Through the greater part of life I was homeless.', '人生の大半を通じて、私には家がなかった'],
    ],
    notes: {
      'Through the greater part of life I was homeless.': 'the greater part of A で「A の大部分」。homeless は、住む所がないというより「わが家と呼べる場所がない」という意味です。',
    },
  }),
  // 64
  ls('[O Many places] [V have] [S I] [V inhabited], [M {並列| {同格>Many places| some {関係>some| [O which] [S my soul] [V loathed]}}, | and {同格>Many places| some {関係>some| [S which] [V pleased] [O me] [M well]}}}]; [接 but] [M never] [M {前| till now}] [M {前| with that sense {前| of security} {関係>that sense of security| [S which] [V makes] [O a home]}}].', {
    ja: '私は多くの場所に住んできた。心底いやだった所もあれば、とても気に入った所もあった。だが、わが家というものを作るあの安心感をもって住んだことは、今まで一度もなかった。',
    chunks: [
      ['Many places have I inhabited,', '多くの場所に私は住んできた'],
      ['some which my soul loathed,', '心底いやだった所もあり'],
      ['and some which pleased me well;', 'とても気に入った所もあった'],
      ['but never till now with that sense of security', 'だが今までは一度も、あの安心感をもってではなかった'],
      ['which makes a home.', 'わが家というものを作る'],
    ],
    marks: [
      [';', 'セミコロンで、多くの場所に住んだことと、でもどこもわが家ではなかったことという、ひっくり返る2つの話をつなぎます。'],
    ],
    notes: {
      'Many places have I inhabited,': '目的語 many places が文の先頭に出て、後ろが have I inhabited の語順になっています。inhabit は「〜に住む」。',
      'some which my soul loathed,': 'some は many places のうちの「いくつか」。which my soul loathed がそれを説明します。',
      'but never till now with that sense of security': '後ろに I have inhabited them が省かれています。till now は「今まで」。sense of security は「安心感」。',
      'which makes a home.': 'make は「〜を作り上げる」。安心感があってこそ、住む所が「わが家」になる、という意味です。',
    },
  }),
  // 65
  ls('[M {前| At any moment}] [S I] [V might have been driven] [M forth] [M {前| by evil hap}], [M {前| by nagging necessity}].', {
    ja: 'いつなんどき、不運のために、しつこくつきまとう貧乏のために、追い出されてもおかしくなかった。',
    chunks: [
      ['At any moment I might have been driven forth', 'いつでも私は追い出されたかもしれない'],
      ['by evil hap, by nagging necessity.', '不運によって、しつこくつきまとう貧乏によって'],
    ],
    notes: {
      'At any moment I might have been driven forth': 'might have been done で「〜されたかもしれない」。drive forth は「追い出す」。',
      'by evil hap, by nagging necessity.': 'hap は「運・めぐり合わせ」の古い語。nagging は「しつこく悩ませる」、necessity はここでは「貧しさ・生活の苦しさ」です。',
    },
  }),
  // 66
  ls('[M {前| For all that time}] [V did] [S I] [V say] [M {前| within myself}]: [O {引用| [M Some day], [M perchance], [S I] [V shall have] [O a home]}]; [接 yet] [S the “perchance”] [V had] [O {並列| more | and more} {前| of emphasis}] [M {副詞節:比例| [接 as] [S life] [V went on]}], [接 and] [M {前| at the moment {関係>the moment| [M when] [S fate] [V was] [M secretly] [V smiling] [M {前| on me}]}}], [S I] [V had] [M {成句| all but}] [V abandoned] [O hope].', {
    ja: 'その間ずっと、私は心の中で言い続けた。「いつか、ひょっとしたら、家を持てるだろう」と。けれども、年をとるにつれて、その「ひょっとしたら」はますます強く響くようになり、運命がひそかに私にほほえみかけていたちょうどそのとき、私はほとんど望みを捨てかけていたのだった。',
    chunks: [
      ['For all that time did I say within myself:', 'その間ずっと、私は心の中で言った'],
      ['Some day, perchance, I shall have a home;', 'いつか、ひょっとしたら、私は家を持てるだろう'],
      ['yet the “perchance” had more and more of emphasis', 'けれども「ひょっとしたら」はますます強く響いた'],
      ['as life went on,', '人生が進むにつれて'],
      ['and at the moment when fate was secretly smiling on me,', 'そして運命がひそかに私にほほえんでいたそのときに'],
      ['I had all but abandoned hope.', '私は望みをほとんど捨てていた'],
    ],
    marks: [
      [':', 'コロンの後ろに、心の中で言った言葉そのものが続きます。引用符を使わずに、言葉を示しています。'],
      [';', 'セミコロンで、心の中の言葉と、その言葉がだんだん弱々しい望みに変わっていった話とをつなぎます。'],
    ],
    unitNotes: {
      'all but': '「ほとんど」。had all but abandoned で「ほとんど捨ててしまっていた」。',
    },
    notes: {
      'For all that time did I say within myself:': 'did I say は強めの did が前に出た語順で、「本当に言い続けた」。within oneself は「心の中で」。',
      'Some day, perchance, I shall have a home;': 'perchance は「ひょっとしたら」（perhaps の古い語）。',
      'yet the “perchance” had more and more of emphasis': '年をとるほど「ひょっとしたら」に力が入った、つまり、家を持てるかどうかがどんどん怪しくなった、という意味です。',
      'and at the moment when fate was secretly smiling on me,': 'smile on A は「（運が）A にほほえむ」。思いがけない遺産が入る直前のことを言っています。',
    },
  }),
  // 67
  ls('[S I] [V have] [O my home] [M {前| at last}].', {
    ja: '私はついに、わが家を持ったのだ。',
    chunks: [
      ['I have my home at last.', '私はついにわが家を持っている'],
    ],
    notes: {
      'I have my home at last.': 'at last は「ついに・とうとう」。前の文の長い苦労のあとに、短い文で言い切っています。',
    },
  }),
  // 68
  ls('[M {副詞節:時| [接 When] [S I] [V place] [O a new volume] [M {前| on my shelves}]}], [S I] [V say]: [O {引用| [V Stand] [M there] [M {副詞節:時| [接 whilst] [S I] [V have] [O eyes {to:形容詞>eyes| [V to see] [O you]}]}]}]; [接 and] [S a joyous tremor] [V thrills] [O me].', {
    ja: '新しい本を一冊、棚に置くとき、私は言う。「私に目が見えるうちは、ずっとそこに立っていておくれ」と。すると、うれしいふるえが私の体を走るのだ。',
    chunks: [
      ['When I place a new volume on my shelves,', '新しい本を一冊、棚に置くとき'],
      ['I say:', '私は言う'],
      ['Stand there whilst I have eyes to see you;', '私にお前を見る目があるうちは、そこに立っていておくれ'],
      ['and a joyous tremor thrills me.', 'するとうれしいふるえが私を走る'],
    ],
    marks: [
      [':', 'コロンの後ろに、本に向かって言う言葉そのものが続きます。'],
      [';', 'セミコロンで、本にかける言葉と、そのとき感じる喜びのふるえとをつなぎます。'],
    ],
    notes: {
      'When I place a new volume on my shelves,': 'volume は「（本の）一冊」。',
      'Stand there whilst I have eyes to see you;': '本に呼びかける命令文です。whilst は while の古い形。eyes to see you は「お前を見る目」で、「生きているうちは」という意味を込めています。',
      'and a joyous tremor thrills me.': 'tremor は「ふるえ」、thrill は「ぞくぞくさせる」。',
    },
  }),
  // 69
  ls('[S This house] [V is] [C mine] [M {前| on a lease {前| of a score {前| of years}}}].', {
    ja: 'この家は、二十年の賃貸の契約で私のものになっている。',
    chunks: [
      ['This house is mine on a lease of a score of years.', 'この家は二十年の賃貸の契約で私のものだ'],
    ],
    notes: {
      'This house is mine on a lease of a score of years.': 'lease は「（家や土地の）賃貸の契約」。a score of A で「20の A」（score は20という数の古い言い方）。',
    },
  }),
  // 70
  ls('[M So long] [S I] [M certainly] [V shall not live]; [接 but], [M {副詞節:条件| [接 if] [S I] [V did]}], [M even so long] [V should] [S I] [V have] [O the wherewithal {to:形容詞>the wherewithal| [V to pay] [O my rent] [接 and] [V buy] [O my food]}].', {
    ja: 'それほど長くは、きっと生きないだろう。だが、たとえ生きたとしても、それだけの長い間、家賃を払い、食べ物を買うだけのお金はあるはずだ。',
    chunks: [
      ['So long I certainly shall not live;', 'それほど長くは、私はきっと生きないだろう'],
      ['but, if I did,', 'だが、もし生きたとしても'],
      ['even so long should I have the wherewithal', 'それほど長い間でも、私には必要なお金があるはずだ'],
      ['to pay my rent and buy my food.', '家賃を払い食べ物を買うだけの'],
    ],
    marks: [
      [';', 'セミコロンで、「二十年は生きないだろう」という見込みと、「たとえ生きても困らない」という安心とをつなぎます。'],
    ],
    notes: {
      'So long I certainly shall not live;': 'so long（それほど長く＝二十年）が文の先頭に出て、強められています。',
      'but, if I did,': 'did は live（生きた）の代わりです。過去形で「もし〜したとしても」と、ありそうにない仮の話をしています。',
      'even so long should I have the wherewithal': 'even so long が先頭に出たので、should I have の語順になっています。wherewithal は「必要なお金・資金」。',
    },
  }),
  // 71
  ls('[S I] [V think] [M {前| with compassion}] [M {前| of the unhappy mortals {関係>the unhappy mortals| [M for whom] [S no such sun] [V will] [M ever] [V rise]}}].', {
    p: true,
    ja: 'そういう太陽が決して昇ることのない、不幸な人々のことを、私は哀れみをもって思う。',
    chunks: [
      ['I think with compassion of the unhappy mortals', '私は哀れみをもって不幸な人々のことを思う'],
      ['for whom no such sun will ever rise.', 'その人たちには、そのような太陽は決して昇らない'],
    ],
    notes: {
      'I think with compassion of the unhappy mortals': 'think of A（A のことを思う）の間に with compassion（哀れみをもって）が入っています。mortal は「（死すべき運命の）人間」。',
      'for whom no such sun will ever rise.': 'for whom は「その人たちにとって」。no such sun は「そのような太陽は一つも〜ない」で、自分に昇った幸運（わが家）のことを太陽にたとえています。',
    },
  }),
  // 72
  ls('[S I] [V should like] [O {to:名詞| [V to add] [M {前| to the Litany}] [O a new petition]}]: [独 {引用| “[M {前| For all inhabitants {前| of great towns}}], [接 and] [M especially {前| for all such {関係>all such| [S as] [V dwell] [M {前| in {並列| lodgings, | boarding-houses, | flats, | or any other sordid substitute {前| for Home} {関係>any other sordid substitute for Home| [O which] [S {並列| need | or foolishness}] [V may have contrived]}}}]}}].”}]', {
    ja: '私は、連祷（れんとう）に新しい祈りを一つ書き加えたい。「大きな町に住むすべての人々のために。とりわけ、下宿や、まかない付きの下宿屋や、アパートや、そのほか、貧しさや愚かさが作り出したかもしれない、わが家の代わりのみすぼらしいすまいに住むすべての人々のために」。',
    chunks: [
      ['I should like to add to the Litany a new petition:', '私は連祷（れんとう）に新しい祈りを書き加えたい'],
      ['“For all inhabitants of great towns,', '「大きな町に住むすべての人々のために'],
      ['and especially for all such as dwell in lodgings,', 'とりわけ、下宿に住むすべての人々のために'],
      ['boarding-houses, flats,', 'まかない付きの下宿屋や、アパートや'],
      ['or any other sordid substitute for Home', 'あるいは、わが家の代わりのほかのみすぼらしいすまいに'],
      ['which need or foolishness may have contrived.”', '貧しさや愚かさが作り出したかもしれない」'],
    ],
    marks: [
      [':', 'コロンの後ろに、書き加えたい祈りの言葉そのものが引用符の中に続きます。'],
    ],
    notes: {
      'I should like to add to the Litany a new petition:': 'should like to do は「〜したいものだ」と控えめに言う形。the Litany は英国国教会の祈りの本にある「連祷（れんとう）」で、「〜のために」と祈りの言葉を重ねていく祈りです。petition は「祈りの言葉・願い」。',
      'and especially for all such as dwell in lodgings,': 'such as は「〜するような人たち」で、as が関係代名詞の働きをしています。dwell は「住む」。lodgings は「下宿・間借りの部屋」。',
      'or any other sordid substitute for Home': 'sordid は「みすぼらしい・むさくるしい」、substitute for A は「A の代わり」。Home を大文字にして「本当のわが家」という意味を強めています。',
      'which need or foolishness may have contrived.”': 'need はここでは「貧しさ」。contrive は「やりくりして作り出す」。may have done で「〜したかもしれない」。',
    },
  }),
  // 73
  ls('[M {前| In vain}] [S I] [V have pondered] [O the Stoic virtues].', {
    p: true,
    ja: 'ストア派の徳について考えてみたが、むだだった。',
    chunks: [
      ['In vain I have pondered the Stoic virtues.', 'むなしくも私はストア派の徳について考えてきた'],
    ],
    notes: {
      'In vain I have pondered the Stoic virtues.': 'in vain は「むだに・むなしく」。ponder は「じっくり考える」。ストア派は、心を乱さず、境遇に左右されないことを説いた古代ギリシャ・ローマの哲学の一派です。',
    },
  }),
  // 74
  ls('[S I] [V know] [O {that節| [接 that] [仮S it] [V is] [C folly] [真S {to:名詞| [V to fret] [M {前| about the spot {前| of one’s abode} {前| on this little earth}}]}]}].', {
    ja: 'この小さな地球の上で、自分の住む場所のことをくよくよ気にするのは愚かなことだと、私にもわかっている。',
    chunks: [
      ['I know that it is folly', '私は、愚かなことだとわかっている（何がかは次へ）'],
      ['to fret about the spot of one’s abode on this little earth.', 'この小さな地球の上で、自分の住む場所をくよくよ気にするのは'],
    ],
    notes: {
      'I know that it is folly': 'it は形式主語で、中身は to fret 以下です。folly は「愚かなこと」。',
      'to fret about the spot of one’s abode on this little earth.': 'fret about A で「A のことでくよくよする」。abode は「住まい」。',
    },
  }),
  // 75
  ls('[S All places {関係>All places| [O that] [S the eye {前| of heaven}] [V visits]}] / [V Are] [M {前| to the wise man}] [C {並列| ports | and happy havens}].', {
    p: true,
    ja: '天の目がおとずれるところは、どこであれ、賢い人にとっては港であり、幸せな安息の地なのだ。',
    chunks: [
      ['All places that the eye of heaven visits /', '天の目がおとずれるすべての場所は'],
      ['Are to the wise man ports and happy havens.', '賢い人にとっては港であり幸せな安息の地である'],
    ],
    notes: {
      'All places that the eye of heaven visits /': 'シェイクスピアの『リチャード二世』からの引用です。斜めの線は詩の行の切れ目で、原文では2行に分けて書かれています。the eye of heaven（天の目）は太陽のこと。that the eye of heaven visits が all places を説明します。',
      'Are to the wise man ports and happy havens.': '詩の行の初めなので Are が大文字です。haven は「港・避難所」。日の当たる所ならどこでも、賢い人には安らげる場所になる、という意味です。',
    },
  }),
  // 76
  ls('[接 But] [S I] [V have] [M always] [V worshipped] [O wisdom] [M afar off].', {
    p: true,
    ja: 'だが私は、知恵というものを、いつも遠くからあがめてきただけなのだ。',
    chunks: [
      ['But I have always worshipped wisdom afar off.', 'だが私はいつも遠くから知恵をあがめてきた'],
    ],
    notes: {
      'But I have always worshipped wisdom afar off.': 'afar off は「遠く離れて」。worship は「あがめる」。あこがれるだけで、自分のものにはできなかったという意味です。',
    },
  }),
  // 77
  ls('[M {前| In the sonorous period {前| of the philosopher}}], [M {前| in the golden measure {前| of the poet}}], [S I] [V find] [O it] [C {前| of all things} lovely].', {
    ja: '哲学者のよく響く文章の中に、詩人の黄金の韻律の中に、私は知恵を、何よりも美しいものとして見いだす。',
    chunks: [
      ['In the sonorous period of the philosopher,', '哲学者のよく響く文章の中に'],
      ['in the golden measure of the poet,', '詩人の黄金の韻律の中に'],
      ['I find it of all things lovely.', '私はそれを何よりも美しいと思う'],
    ],
    notes: {
      'In the sonorous period of the philosopher,': 'sonorous は「よく響く」。period はここでは「（よく整った）文・文章」。',
      'in the golden measure of the poet,': 'measure は「（詩の）韻律・調べ」。',
      'I find it of all things lovely.': 'find A B で「A が B だと思う」。it は wisdom。of all things は「あらゆるものの中で」。',
    },
  }),
  // 78
  ls('[M {前| To its possession}] [S I] [V shall] [M never] [V attain].', {
    ja: 'だが、それを自分のものにすることは、決してできないだろう。',
    chunks: [
      ['To its possession I shall never attain.', 'それを持つことには、私は決して届かないだろう'],
    ],
    notes: {
      'To its possession I shall never attain.': 'attain to A で「A に達する」。to its possession（それを持つことに）が文の先頭に出ています。its は wisdom を指します。',
    },
  }),
  // 79
  ls('[M What] [V will] [仮S it] [V serve] [O me] [真S {to:名詞| [V to pretend] [O a virtue {関係>a virtue| [M of which] [S I] [V am] [C incapable]}]}]?', {
    ja: '自分に持てもしない徳を持っているふりをして、私に何の役に立つというのだろう。',
    chunks: [
      ['What will it serve me', 'それが私に何の役に立つだろう（何がかは次へ）'],
      ['to pretend a virtue of which I am incapable?', '自分には持てない徳を持っているふりをすることが'],
    ],
    notes: {
      'What will it serve me': 'it は形式主語で、中身は to pretend 以下です。What will it serve me? で「それが何の役に立つのか（何の役にも立たない）」。',
      'to pretend a virtue of which I am incapable?': 'pretend A で「A があるふりをする」。be incapable of A で「A ができない」。of which の of はこの言い方から来ています。',
    },
  }),
  // 80
  ls('[M {前| To me}] [S the {並列| place | and manner} {前| of my abode}] [V is] [C {前| of supreme import}]; [V let] [O it] [C {原形| [V be confessed]}], [接 and] [M there] [独 an end {前| of it}].', {
    ja: '私にとっては、住む場所と住み方こそが、何より大切なのだ。それは認めてしまおう。それで話はおしまいだ。',
    chunks: [
      ['To me the place and manner of my abode', '私にとって、住む場所と住み方は'],
      ['is of supreme import;', '何より大切だ'],
      ['let it be confessed,', 'それは認めてしまおう'],
      ['and there an end of it.', 'そして、それで終わりだ'],
    ],
    marks: [
      [';', 'セミコロンで、「住む所が何より大切だ」という本音と、それを開き直って認める言葉とをつなぎます。'],
    ],
    notes: {
      'To me the place and manner of my abode': 'place and manner（場所と住み方）を一つのこととして、後ろの is で受けています。abode は「住まい」。',
      'is of supreme import;': 'of＋名詞で形容詞の働き。of supreme import は「この上なく重要な」。',
      'let it be confessed,': 'let A be done で「A が〜されるようにする」。「白状してしまおう」という意味です。',
      'and there an end of it.': 'there is an end of it（それで終わりだ）の is が省かれた決まった言い方です。',
    },
  }),
  // 81
  ls('[S I] [V am] [C no cosmopolite].', {
    ja: '私は世界のどこでも暮らせるような人間ではない。',
    chunks: [
      ['I am no cosmopolite.', '私は世界人などではない'],
    ],
    notes: {
      'I am no cosmopolite.': 'cosmopolite は「世界のどこにいても気にしない人・世界人」。no＋名詞で「決して〜ではない」。',
    },
  }),
  // 82
  ls('[M {副詞節:条件| [V Were] [S I] [C {to:補語| [V to think] [O {that節| [接 that] [S I] [V should die] [M away {前| from England}]}]}]}], [S the thought] [V would be] [C dreadful] [M {前| to me}].', {
    ja: 'もしイングランドを離れた所で死ぬのだと考えることがあったなら、その考えは私にはたまらなく恐ろしいだろう。',
    chunks: [
      ['Were I to think that I should die away from England,', 'もし私がイングランドを離れて死ぬのだと考えるとしたら'],
      ['the thought would be dreadful to me.', 'その考えは私には恐ろしいものだろう'],
    ],
    notes: {
      'Were I to think that I should die away from England,': 'If I were to think … の if を省いて、were を前に出した形です。were to do は「もし〜するとしたら」と、ありそうにない仮の話を表します。',
      'the thought would be dreadful to me.': 'would は仮の話の結果「〜だろう」。dreadful は「恐ろしい」。',
    },
  }),
  // 83
  ls('[接 And] [M {前| in England}], [S this] [V is] [C the dwelling {前| of my choice}]; [S this] [V is] [C my home].', {
    ja: 'そして、イングランドの中で、こここそが私の選んだすまいだ。ここが私のわが家なのだ。',
    chunks: [
      ['And in England, this is the dwelling of my choice;', 'そしてイングランドの中で、ここが私の選んだすまいだ'],
      ['this is my home.', 'ここが私のわが家だ'],
    ],
    marks: [
      [';', 'セミコロンで、this is で始まる2つの文を並べ、「選んだすまい」から「わが家」へと言い直して節を結んでいます。'],
    ],
    notes: {
      'And in England, this is the dwelling of my choice;': 'dwelling は「すまい」。of one’s choice は「自分が選んだ」。',
      'this is my home.': '同じ形の文を重ね、節の最後をわが家への思いで締めくくっています。',
    },
  }),
])
