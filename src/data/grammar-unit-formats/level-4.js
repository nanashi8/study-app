// 単元別の並び替え・語法：英検4級（全15単元）。参考書の各ページで学ぶ形をそのまま問う。
import { unitFormats } from './build.js'

export const GRAMMAR_UNIT_FORMATS_4 = unitFormats('4', [
  {
    unit: 'gref_4_past',
    order: [
      ['不規則動詞は形ごと変わる', 'My father bought a new camera last month.', '父は先月、新しいカメラを買いました。', 'buy の過去形は ed を付けず bought になる。過去を表す last month があるので、動詞を過去形にして置く。'],
      ['Did の疑問文では動詞は原形', 'Did you finish your report yesterday?', 'あなたは昨日レポートを終えましたか。', '過去の疑問文は Did で始める。Did が過去を表すので、そのあとの動詞は原形 finish に戻す。'],
    ],
    usage: [
      ['phrasal', '参加するは take part in', 'We ___ part in the school festival last year.', ['took', 'did', 'made', 'got'], 'took', '私たちは昨年、学校の祭りに参加しました。', 'take part in 〜 で「〜に参加する」という決まった結び付きになる。過去の文なので take を過去形 took にする。', [
        'take part in 〜 で「〜に参加する」。過去の文なので took にする。',
        'do part in 〜 という結び付きはない。参加するは take part in で表す。',
        'make part in 〜 という結び付きはない。make は「作る」を表す動詞。',
        'got part in 〜 という結び付きはない。get は「手に入れる・着く」を表す動詞。',
      ]],
    ],
  },
  {
    unit: 'gref_4_pastprog',
    order: [
      ['複数の主語には were', 'The students were cleaning the classroom then.', '生徒たちはそのとき教室をそうじしていました。', '過去進行形は was / were ＋動詞ing。主語 The students は複数なので were を使い、そのあとに cleaning を置く。'],
      ['否定は was / were のすぐ後ろに not', 'I was not sleeping at eleven.', '私は11時には眠っていませんでした。', '過去進行形の否定文は was / were のすぐ後ろに not を置き、そのあとに動詞ing を続ける。'],
      ['疑問文は was / were を主語の前へ', 'What were you doing yesterday afternoon?', 'あなたは昨日の午後、何をしていましたか。', '疑問詞を文の先頭に置き、そのあとを were＋主語＋動詞ing の語順にする。'],
    ],
    usage: [
      ['setPhrase', 'そのときは at that time', 'Ken was studying ___ that time.', ['at', 'in', 'on', 'by'], 'at', 'ケンはそのとき勉強していました。', 'at that time で「そのとき」と過去の一点を指す。過去進行形と組にしてよく使う。', [
        'at that time で「そのとき」。時の一点を指すときは at を使う。',
        'in that time という結び付きはふつう使わない。時の一点は at で表す。',
        'on that time という結び付きはない。on は曜日や日付に使う。',
        'by that time は「そのときまでには」と期限を表し、その瞬間の様子を表さない。',
      ]],
      ['verbForm', 'know は過去進行形にしない', 'I ___ his name then.', ['knew', 'was knowing', 'know', 'am knowing'], 'knew', '私はそのとき彼の名前を知っていました。', 'know は状態を表す動詞なので、過去のことでも進行形にせず過去形 knew にする。', [
        'know は状態を表す動詞なので、過去のことは過去形 knew で表す。',
        'know は状態を表す動詞なので、was knowing という進行形にはしない。',
        'know は現在形で、過去を表す then のある文には合わない。',
        'am knowing は現在の進行形で、状態を表す know は進行形にしないうえ、過去の文にも合わない。',
      ]],
      ['confusable', '〜している間には while＋主語＋動詞', '___ I was cooking, the phone rang.', ['While', 'During', 'Between', 'For'], 'While', '私が料理をしている間に、電話が鳴りました。', 'while のあとには〈主語＋動詞〉のまとまりを続ける。名詞だけを続ける during と使い分ける。', [
        'while のあとには I was cooking のような〈主語＋動詞〉のまとまりを続ける。',
        'during のあとには the summer のような名詞だけを置く。〈主語＋動詞〉は続けられない。',
        'between は2つのものの間を表す語で、〈主語＋動詞〉を続けることはできない。',
        'for は for two hours のように長さを表す語で、〈主語＋動詞〉を続けることはできない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_future',
    order: [
      ['will のあとは動詞の原形', 'I will call you again tomorrow evening.', '私は明日の夕方にまた電話します。', 'will のあとの動詞はいつも原形。will call のまとまりを作り、目的語と時を表す語句を続ける。'],
      ['be going to の否定は be動詞＋not', 'She is not going to come today.', '彼女は今日は来ない予定です。', 'be going to の否定文は be動詞のすぐ後ろに not を置く。going to のあとは動詞の原形 come のままにする。'],
    ],
    usage: [
      ['phrasal', '出かけるは go out', 'We will ___ out for dinner tonight.', ['go', 'take', 'make', 'put'], 'go', '私たちは今夜、夕食に出かけます。', 'go out で「出かける」という決まった結び付きになる。out と組にしてまとまりで覚える。', [
        'go out で「出かける」。out と組にして1つの意味になる。',
        'take out は「持ち帰る・取り出す」で、出かける意味にならない。',
        'make out は「なんとか見分ける」で、出かける意味にならない。',
        'put out は「（火などを）消す」で、出かける意味にならない。',
      ]],
      ['verbNoun', '家にいるは stay home', 'If it snows tomorrow, I will ___ home.', ['stay', 'keep', 'live', 'sit'], 'stay', '明日雪が降ったら、私は家にいます。', 'stay home で「家にいる」という決まった結び付きになる。', [
        'stay home で「家にいる」。外出しないで同じ場所にとどまることを表す。',
        'keep home という結び付きはない。keep は状態を保つことを表す。',
        'live home という結び付きはない。live は「住む」で、live at home の形にする。',
        'sit home という言い方はふつう使わない。',
      ]],
    ],
    choice: [
      ['be going to は be動詞を忘れない', 'I ___ going to visit my uncle next week.', ['am', 'will', 'do', 'have'], 'am', '私は来週おじを訪ねる予定です。', 'be going to は be動詞＋going to の形。主語 I には am を置き、そのあとに going to＋原形を続ける。', [
        '主語 I に合わせて am を置き、am going to visit の形にする。',
        'will going to という重ね方はしない。will を使うなら will visit とする。',
        'do going to という結び付きはない。do は否定文・疑問文を作る語。',
        'have going to という結び付きはない。have は「持っている」などを表す動詞。',
      ]],
      ['その場で決めた申し出は I’ll', 'Your bag looks heavy. ___ carry it for you.', ['I’ll', 'I’m', 'I do', 'I have'], 'I’ll', 'かばんが重そうですね。私が運びましょう。', 'その場で決めた「〜しましょう」は will（I’ll）で表す。前から決めていた予定の be going to と使い分ける。', [
        'I’ll は I will を縮めた形。その場で決めた申し出は will で表す。',
        'I’m carry という形はない。be動詞のあとに動詞の原形は続けられない。',
        'I do carry it は「ふだん運んでいる」と現在のことを強めて言う形で、これからの申し出にならない。',
        'I have carry という形はない。have のあとに動詞の原形は続けられない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_modal',
    order: [
      ['must のあとは動詞の原形', 'You must wear a helmet here.', 'ここではヘルメットをかぶらなければなりません。', 'must は助動詞なので、そのあとの動詞は原形 wear にする。must に s や to は付けない。'],
      ['don’t have to は「必要はない」', 'You don’t have to bring your lunch.', 'あなたはお弁当を持ってくる必要はありません。', 'don’t have to＋原形は「〜する必要はない」。「〜してはいけない」の must not とは意味がちがう。'],
      ['should は「〜したほうがよい」', 'You should take a rest today.', '今日は休んだほうがいいですよ。', 'should＋動詞の原形で「〜すべきだ・〜したほうがよい」と助言を表す。'],
    ],
    usage: [
      ['setPhrase', '許可を求める May I 〜?', '___ I use your pen? Sure.', ['May', 'Do', 'Am', 'Have'], 'May', 'あなたのペンを使ってもよいですか。いいですよ。', 'May I 〜? は「〜してもよいですか」とていねいに許可を求める言い方。Sure. などで答える。', [
        'May I 〜? で「〜してもよいですか」と許可を求める。Can I 〜? よりていねいな言い方になる。',
        'Do I use your pen? は「私はあなたのペンを使いますか」と事実をたずねる文で、許可を求める意味にならない。',
        'Am I use 〜? という形はない。be動詞のあとに動詞の原形は続けられない。',
        'Have I use 〜? という形はない。have のあとに動詞の原形は続けられない。',
      ]],
      ['setPhrase', '申し出る Shall I 〜?', '___ I carry your bag? Yes, please.', ['Shall', 'Will', 'Do', 'Am'], 'Shall', 'かばんをお持ちしましょうか。はい、お願いします。', 'Shall I 〜? は「（私が）〜しましょうか」と申し出る言い方。Yes, please. などで答える。', [
        'Shall I 〜? で「〜しましょうか」と申し出る。答えは Yes, please. / No, thank you. となる。',
        'Will I 〜? は「私は〜することになりますか」と自分の先のことをたずねる形で、申し出にならない。',
        'Do I carry your bag? は「私はふだんかばんを持ちますか」と事実をたずねる文になる。',
        'Am I carry 〜? という形はない。be動詞のあとに動詞の原形は続けられない。',
      ]],
      ['verbNoun', '医者にみてもらうは see a doctor', 'You should ___ a doctor about that cough.', ['see', 'look', 'watch', 'hear'], 'see', 'そのせきについては医者にみてもらったほうがいいですよ。', 'see a doctor で「医者にみてもらう」という決まった結び付きになる。', [
        'see a doctor で「医者にみてもらう」。診察を受けることを表す決まった言い方。',
        'look は「目を向ける」で、後ろに a doctor を直接置けない。',
        'watch は動いている物をじっと見ることを表し、診察を受ける意味にならない。',
        'hear a doctor では「医者の声が聞こえる」となり、診察を受ける意味にならない。',
      ]],
    ],
    choice: [
      ['3人称単数の主語には has to', 'Ken ___ to finish his homework before dinner.', ['has', 'have', 'having', 'be'], 'has', 'ケンは夕食前に宿題を終えなければなりません。', 'have to は主語が3人称単数のとき has to に形を変える。must は形が変わらない点とちがう。', [
        '主語 Ken は3人称単数なので has to にする。そのあとは動詞の原形 finish を置く。',
        'have to は主語が I・you・複数のときの形。3人称単数の Ken には has to を使う。',
        'having to だけでは文の動詞にならない。主語のすぐ後ろには has to を置く。',
        'be to finish という形はここでは使わない。「〜しなければならない」は has to で表す。',
      ]],
    ],
  },
  {
    unit: 'gref_4_conj',
    order: [
      ['so は結果をつなぐ', 'I was very tired, so I went home early.', '私はとても疲れていたので、早く家に帰りました。', 'so は前の文を受けて「だから〜」と結果をつなぐ。理由の文を先に置き、そのあとに so＋結果の文を続ける。'],
      ['because は理由を付け加える', 'We stayed inside because it was raining.', '雨が降っていたので、私たちは中にいました。', 'because のあとには〈主語＋動詞〉のまとまりを続け、前の文に理由を付け加える。'],
      ['if のまとまりを前に置く', 'If you are free, let’s go shopping.', 'もしひまなら、買い物に行きましょう。', 'if のまとまりを文の前に置くときは、その終わりにコンマを打ち、そのあとに言いたい内容の文を続ける。'],
    ],
    usage: [
      ['verbNoun', '乗り遅れるは miss the bus', 'Hurry up, or you will ___ the bus.', ['miss', 'lose', 'drop', 'fall'], 'miss', '急がないとバスに乗り遅れますよ。', 'miss the bus で「バスに乗り遅れる」という決まった結び付きになる。', [
        'miss the bus で「バスに乗り遅れる」。間に合わないことを miss で表す。',
        'lose the bus では「バスをなくす」となり、乗り遅れる意味にならない。',
        'drop the bus では「バスを落とす」となり、意味が通らない。',
        'fall the bus という結び付きはない。',
      ]],
      ['verbNoun', '風邪をひくは catch a cold', 'Wear a coat, or you will ___ a cold.', ['catch', 'drink', 'eat', 'make'], 'catch', 'コートを着ないと風邪をひきますよ。', 'catch a cold で「風邪をひく」という決まった結び付きになる。', [
        'catch a cold で「風邪をひく」。病気になることを catch で表す。',
        'drink a cold という結び付きはない。',
        'eat a cold という結び付きもない。',
        'make a cold では「風邪を作る」となり、意味が通らない。',
      ]],
      ['verbNoun', '道路をわたるは cross the street', 'Look both ways when you ___ the street.', ['cross', 'wear', 'wash', 'write'], 'cross', '道路をわたるときは左右をよく見なさい。', 'cross the street で「道路をわたる」という決まった結び付きになる。', [
        'cross the street で「道路をわたる」。横切ることを cross で表す。',
        'wear the street では意味が通らない。',
        'wash the street は「道路を洗う」で、わたる意味にならない。',
        'write the street では意味が通らない。',
      ]],
    ],
    choice: [
      ['when の中は未来でも現在形', 'Please call me when you ___ at the airport.', ['arrive', 'will arrive', 'arrived', 'arriving'], 'arrive', '空港に着いたら電話してください。', 'when のまとまりの中は、これから先のことでも will を使わず現在形 arrive で表す。', [
        'when のまとまりの中は、これから先のことでも現在形 arrive にする。',
        'when のまとまりの中では will を使わない。未来のことも現在形で表す。',
        'arrived は過去形で、これから空港に着く場面には合わない。',
        'arriving だけではまとまりの動詞にならない。主語 you に続けるなら arrive にする。',
      ]],
      ['「〜だと思う」は think that', 'I think ___ her idea is good.', ['that', 'what', 'which', 'if'], 'that', '私は彼女の考えがよいと思います。', 'think のあとに〈主語＋動詞〉の文を続けるときは that でつなぐ。この that は省くこともできる。', [
        'think that＋文 で「〜だと思う」。that のあとは her idea is good という完全な文になる。',
        'what は「〜なこと」を表し、後ろに足りない部分のある文を続ける。ここでは文がそろっているので合わない。',
        'which は「どちらの」とたずねたり、名詞を説明したりする語で、think の後ろの文をつなぐ働きはない。',
        'if は「〜かどうか」を表し、I think if 〜 の形では使わない。',
      ]],
      ['though のあとに but は置かない', '___ it was cold, I went out.', ['Though', 'But', 'So', 'And'], 'Though', '寒かったけれど、私は外出しました。', 'though（although）のまとまりで「〜だけれども」を表す。日本語につられて後ろの文に but を重ねない。', [
        'Though＋〈主語＋動詞〉で「〜だけれども」となり、後ろの文とつながる。',
        'But は文と文を対等につなぐ語で、文の先頭に置いて前半のまとまりを作ることはできない。',
        'So は「だから」と結果をつなぐ語で、ここでは前半と後半の関係が合わない。',
        'And は「そして」と内容を並べる語で、逆の内容をつなぐ働きはない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_there',
    order: [
      ['過去で複数なら There were', 'There were two chairs in the room.', '部屋にはいすが2きゃくありました。', 'There is / are の be動詞は後ろの名詞に合わせる。two chairs は複数で過去のことなので were を使う。'],
      ['疑問文は Is there で始める', 'Is there a bank near your house?', 'あなたの家の近くに銀行はありますか。', 'There is 〜. の疑問文は be動詞を there の前に出して Is there 〜? とする。'],
    ],
    usage: [
      ['preposition', 'この近くには near here', 'Is there a bank ___ here?', ['near', 'on', 'under', 'to'], 'near', 'この近くに銀行はありますか。', 'near here で「この近くに」。少し離れた近い場所を表すときは near を使う。', [
        'near here で「この近くに」。近い場所を表すときは near を使う。',
        'on here という言い方はない。on は「〜の上に」を表す。',
        'under here では「ここの下に」となり、近くを表す言い方にならない。',
        'to here では行き先を表し、場所があることを言う文に合わない。',
      ]],
      ['noun', 'パンは a loaf of で数える', 'There is a ___ of bread on the table.', ['loaf', 'pair', 'sheet', 'glass'], 'loaf', 'テーブルの上にパンが1かたまりあります。', 'bread は数えられない名詞なので、a loaf of bread のようにかたまりで数える。', [
        'a loaf of bread で「1かたまりのパン」。焼いたパンのかたまりを数える言い方。',
        'a pair of 〜 は靴や手袋のように2つで1組の物に使う。',
        'a sheet of 〜 は紙のように薄く平らな物を数える言い方。',
        'a glass of 〜 は冷たい飲み物を数える言い方で、パンには使わない。',
      ]],
      ['verbNoun', '席につくは take a seat', 'There are many seats. Please ___ a seat.', ['take', 'make', 'do', 'put'], 'take', '席はたくさんあります。どうぞおかけください。', 'take a seat で「席につく」という決まった結び付きになる。', [
        'take a seat で「席につく」。すわるようすすめるときの決まった言い方。',
        'make a seat では「席を作る」となり、すわる意味にならない。',
        'do a seat という結び付きはない。',
        'put a seat では「席を置く」となり、すわる意味にならない。',
      ]],
    ],
    choice: [
      ['否定文では any を使う', 'There ___ any eggs in the fridge.', ['aren’t', 'isn’t', 'doesn’t', 'wasn’t'], 'aren’t', '冷蔵庫には卵が1つもありません。', 'There の文の be動詞は後ろの名詞に合わせる。eggs は複数なので aren’t になり、否定文では some ではなく any を使う。', [
        '後ろの eggs が複数なので aren’t を使う。否定文なので any が続く。',
        'isn’t は後ろが1つのときの形。eggs は複数なので合わない。',
        'doesn’t は一般動詞の否定に使う語で、There の文では be動詞を使う。',
        'wasn’t は過去で1つのときの形。複数の eggs にも、今のことにも合わない。',
      ]],
      ['数をたずねる How many 〜 are there', 'How many students ___ there in your class?', ['are', 'is', 'do', 'have'], 'are', 'あなたのクラスには何人の生徒がいますか。', '数をたずねるときは〈How many＋複数形＋are there 〜?〉の語順にする。', [
        'students は複数なので are there の語順にする。',
        'is は1つのときの形で、複数の students には合わない。',
        'do は一般動詞の疑問文に使う語で、There の文では be動詞を使う。',
        'have は「持っている」を表す動詞で、There の文の疑問形にはならない。',
      ]],
      ['どれか決まっている物は It is で言う', 'Where is my bag? ___ on the desk.', ['It is', 'There is', 'It has', 'There has'], 'It is', '私のかばんはどこですか。机の上にあります。', 'There is 〜. は初めて話に出す物に使う。どれかが決まっている my bag の場所は It is 〜. で答える。', [
        'すでに話に出ている my bag を受けるので、It is＋場所 で答える。',
        'There is は相手がまだ知らない物を初めて伝えるときの形で、決まっている物の場所には使わない。',
        'It has 〜 は「それは〜を持っている」で、場所を答える文にならない。',
        'There has という形はない。There のあとには be動詞を置く。',
      ]],
    ],
  },
  {
    unit: 'gref_4_inf',
    order: [
      ['「〜すること」は動詞の目的語になる', 'My sister hopes to study in Canada.', '姉はカナダで勉強したいと思っています。', 'hope のあとに「〜すること」を置くときは to＋動詞の原形にする。hope to study のまとまりを作る。'],
      ['「〜するための」は名詞を後ろから説明する', 'I need something cold to drink.', '私は何か冷たい飲み物が必要です。', 'something を説明する語は後ろに置く。〈something＋形容詞＋to＋原形〉の順で「何か冷たい飲み物」となる。'],
      ['「〜するために」は目的を表す', 'Emi got up early to catch the first train.', 'エミは始発列車に乗るために早く起きました。', '動作の目的は to＋動詞の原形で表し、文の後ろに置く。「早く起きた目的＝始発に乗るため」となる。'],
    ],
    usage: [
      ['adjPrep', '〜してうれしいは be glad to', 'I am glad ___ see you again.', ['to', 'for', 'of', 'at'], 'to', 'また会えてうれしいです。', 'be glad to＋動詞の原形で「〜してうれしい」と気持ちの理由を表す。', [
        'glad のあとに理由となる動作を置くときは to＋動詞の原形にする。',
        'for のあとには名詞や動名詞を置く。動詞の原形 see を続けることはできない。',
        'of のあとには名詞や動名詞を置く。be glad of 〜 でも動詞の原形は続かない。',
        'at のあとには名詞を置く。動詞の原形 see を続けることはできない。',
      ]],
      ['verbForm', '「何か飲む物」は something to drink', 'I need something ___ in this heat.', ['to drink', 'drinking', 'drink', 'for drink'], 'to drink', 'この暑さの中で、私は何か飲む物が必要です。', 'something のような代名詞を後ろから説明するときは to＋動詞の原形を置き、something to drink とする。', [
        'something to drink で「何か飲む物」。to＋原形が前の something を後ろから説明する。',
        'drinking を置くと「飲んでいる何か」となり、これから飲む物を表す言い方にならない。',
        'something drink と原形を並べても、前の語を説明する形にはならない。',
        'for drink という言い方はふつう使わない。説明は to＋原形で付ける。',
      ]],
    ],
  },
  {
    unit: 'gref_4_ger',
    order: [
      ['enjoy のあとは動名詞', 'My brother enjoys playing the drums.', '兄はドラムをたたくのを楽しんでいます。', 'enjoy のあとに「〜すること」を置くときは動詞ing にする。to＋原形は続けられない。'],
      ['動名詞は主語にもなる', 'Walking in the morning is good exercise.', '朝に歩くことはよい運動です。', '動詞ing が「〜すること」という主語になる。主語のまとまりは1つと数えるので、動詞は is にする。'],
      ['前置詞のあとは動名詞', 'Thank you for helping me yesterday.', '昨日は手伝ってくれてありがとう。', '前置詞 for のあとに動作を置くときは動詞ing にする。動詞の原形は続けられない。'],
    ],
    usage: [
      ['adjPrep', '得意だは be good at＋動名詞', 'My sister is good ___ making sweets.', ['at', 'in', 'on', 'to'], 'at', '姉はお菓子を作るのが得意です。', 'be good at＋動名詞で「〜するのが得意だ」という決まった結び付きになる。', [
        'be good at 〜ing で「〜するのが得意だ」。at のあとは動名詞になる。',
        'good in 〜 は得意であることを表す言い方ではない。',
        'good on 〜 という結び付きはなく、得意であることは表せない。',
        'good to 〜 は「〜に親切だ」という別の意味になる。',
      ]],
      ['setPhrase', 'How about のあとは動名詞', 'How about ___ to the zoo tomorrow?', ['going', 'go', 'to go', 'went'], 'going', '明日、動物園へ行くのはどうですか。', 'How about 〜? の about は前置詞なので、後ろの動作を going と動詞ing にする。', [
        'about は前置詞なので、後ろの動作は going と動名詞にする。',
        '前置詞 about のあとに動詞の原形 go は置けない。',
        'How about to go という言い方はしない。about のあとは動名詞にする。',
        'went は過去形で、前置詞のあとにも、これからの誘いにも合わない。',
      ]],
      ['verbForm', 'finish のあとは動名詞', 'I finished ___ the book last night.', ['reading', 'to read', 'read', 'reads'], 'reading', '私は昨夜その本を読み終えました。', 'finish のあとに「〜すること」を置くときは動詞ing にして finish reading とする。to＋原形は続けられない。', [
        'finish のあとは動名詞。finish reading で「読み終える」となる。',
        'finish のあとに to＋原形は置けない。to＋原形を続けるのは want（〜したい）や hope（〜を望む）など。',
        'finished read と過去形と原形を並べることはできない。',
        'reads は3人称単数のときの現在形で、finished のあとに続けることはできない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_whto',
    order: [
      ['show＋人＋where to の順', 'Please show me where to buy the ticket.', '切符をどこで買えばよいか教えてください。', 'show のあとは〈人＋内容〉の順。内容は where to buy the ticket というひとまとまりにして置く。'],
      ['what to は「何を〜すべきか」', 'I don’t know what to do next.', '私は次に何をすべきか分かりません。', '疑問詞＋to＋動詞の原形で1つの名詞のまとまりになる。know の目的語として what to do next を置く。'],
    ],
    usage: [
      ['verbForm', 'tell のあとは〈人＋内容〉の順', 'Please tell ___ how to use it.', ['me', 'to me', 'for me', 'my'], 'me', 'それの使い方を私に教えてください。', 'tell は〈tell＋人＋内容〉の順に置く。人は目的格 me にし、その前に to を付けない。', [
        'tell のすぐ後ろに人を置くので、目的格 me を使う。',
        'tell to me という形はしない。tell は人を直接後ろに置く。',
        'tell for me は「私のために話す」となり、「私に教える」という意味にならない。',
        'my は名詞の前に置いて「私の」を表す形で、tell の後ろには置けない。',
      ]],
      ['verbNoun', '切符を買うは buy a ticket', 'He told me where to ___ the ticket.', ['buy', 'take', 'make', 'do'], 'buy', '彼はどこで切符を買えばよいか教えてくれました。', 'buy a ticket で「切符を買う」という決まった結び付きになる。', [
        'buy a ticket で「切符を買う」。お金を払って手に入れることを buy で表す。',
        'take a ticket は「切符を取る」で、お金を払って買う意味にならない。',
        'make a ticket では「切符を作る」となり、買う意味にならない。',
        'do a ticket という結び付きはない。',
      ]],
      ['verbNoun', '機械を使うは use', 'My grandfather knows how to ___ this camera.', ['use', 'make', 'do', 'play'], 'use', '祖父はこのカメラの使い方を知っています。', 'use は道具や機械を「使う」ことを表す。play や do では機械をあつかう意味にならない。', [
        'use this camera で「このカメラを使う」。道具や機械には use を使う。',
        'make this camera は「このカメラを作る」で、使う意味にならない。',
        'do this camera という結び付きはない。',
        'play は遊びやスポーツ・楽器に使う語で、カメラには使わない。',
      ]],
    ],
    choice: [
      ['how to＋動詞の原形', 'My grandfather knows how ___ the computer.', ['to use', 'use', 'using', 'used'], 'to use', '祖父はコンピューターの使い方を知っています。', 'how to＋動詞の原形で「〜のしかた」を表す。ここは how to use として、to のあとを原形にする。', [
        'how to use で「使い方」。疑問詞のあとは to＋動詞の原形にする。',
        'how use という並べ方はしない。how のあとには to を置く。',
        'how using という言い方はしない。まとまりは to＋原形で作る。',
        'how used では過去形になり、「〜のしかた」を表すまとまりにならない。',
      ]],
      ['which＋名詞＋to＋原形', 'I can’t decide which book ___.', ['to read', 'reading', 'read', 'to reading'], 'to read', '私はどの本を読めばよいか決められません。', 'which のあとに名詞を置き、そのあとを to＋動詞の原形にする。which book to read で「どの本を読むべきか」となる。', [
        'which book to read で「どの本を読むべきか」。名詞のあとを to＋原形にする。',
        'which book reading では、読むべき本を表すまとまりにならない。',
        'which book read と原形だけを並べても、まとまりにはならない。',
        'to のあとは動詞の原形なので、to reading という形にはしない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_comparison',
    order: [
      ['比較級＋than で2つを比べる', 'This box is heavier than that one.', 'この箱はあの箱より重いです。', 'heavy は〈子音＋y〉で終わるので、y を i に変えて er を付け heavier にする。比べる相手は than のあとに置く。'],
      ['the＋最上級＋in＋集団', 'Emi is the tallest girl in our class.', 'エミは私たちのクラスでいちばん背の高い女の子です。', '「いちばん〜」は the＋最上級。範囲が集団や場所のときは in を使い、in our class とする。'],
    ],
    usage: [
      ['confusable', '好みを比べるのは like A better than B', 'I like tea ___ than coffee.', ['better', 'more good', 'best', 'well'], 'better', '私はコーヒーより紅茶のほうが好きです。', 'like A better than B で「BよりAのほうが好きだ」。good・well の比較級は better になる。', [
        'like 〜 better than … で好みを比べる。well の比較級は better。',
        'more good という形はない。good・well の比較級は better の1語。',
        'best は最上級で、than と組にはならない。like 〜 the best of … の形で使う。',
        'well は比べていない形なので、than と組にして使うことはできない。',
      ]],
      ['confusable', '値段が高いは expensive', 'This bag is more ___ than that one.', ['expensive', 'high', 'much', 'heavy'], 'expensive', 'このかばんはあのかばんより値段が高いです。', '値段が高いことは expensive で表す。物の位置が高いことを表す high は値段には使わない。', [
        '値段が高いことは expensive で表す。more expensive than 〜 で比べる。',
        'high は山や建物の位置が高いことを表し、値段には使わない。',
        'much は量を表す語で、値段の高さを表す形容詞にはならない。',
        'heavy は重さを表す語で、値段の高さを表さない。',
      ]],
      ['confusable', '年上は older', 'My brother is two years ___ than I am.', ['older', 'elder', 'more old', 'oldest'], 'older', '兄は私より2歳年上です。', '年齢を比べるときは old の比較級 older を使う。than と組にして「〜より年上」を表す。', [
        'old の比較級は older。than と組にして年齢を比べる。',
        'elder は my elder brother のように名詞の前に置く形で、than とは組にしない。',
        'more old という形はない。短い語は er を付けて比較級にする。',
        'oldest は最上級で、than とは組にならない。',
      ]],
    ],
    choice: [
      ['同じくらいは as＋原級＋as', 'My bag is ___ light as yours.', ['as', 'more', 'than', 'the'], 'as', '私のかばんはあなたのかばんと同じくらい軽いです。', 'as＋原級＋as 〜 で「〜と同じくらい…」。間に入る形容詞は比較級にせず原級のまま置く。', [
        'as light as 〜 で「〜と同じくらい軽い」。前後を as ではさむ。',
        'more light as という言い方はない。light を比べるなら lighter than にする。',
        'than は比較級と組にして使う語で、後ろの as と組にはならない。',
        'the は最上級と組にして使う語で、as 〜 as の形には入らない。',
      ]],
      ['仲間の数が範囲なら of', 'She is the youngest ___ the three.', ['of', 'in', 'on', 'at'], 'of', '彼女は3人の中でいちばん年下です。', '最上級の範囲が「3人の中で」のように数や仲間のときは of を使う。場所や集団のときは in を使う。', [
        'of the three で「3人の中で」。数や仲間を範囲にするときは of を使う。',
        'in は in our class のように場所や集団を範囲にするときに使う。',
        'on は上にあることを表す前置詞で、範囲を表す言い方にはならない。',
        'at は時や地点を表す前置詞で、最上級の範囲には使わない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_pronoun',
    order: [
      ['one は同じ種類の別の1つ', 'My cup is broken, so I need a new one.', '私のカップは割れているので、新しいのが必要です。', 'すでに出た名詞と同じ種類の別の1つは one で受ける。前に形容詞を置いて a new one とする。'],
      ['2つのうち残りは the other', 'One is white, and the other is black.', '1匹は白くて、もう1匹は黒いです。', '2つのうち1つを one、残りの1つを the other で表す。残りが決まっているので the を付ける。'],
      ['主語と同じ人が目的語なら再帰代名詞', 'The children enjoyed themselves at the zoo.', '子どもたちは動物園で楽しく過ごしました。', 'enjoy oneself で「楽しく過ごす」。主語 The children と同じ人を指すので themselves にする。'],
      ['own は「〜の」を表す語の後ろ', 'She made this cake with her own hands.', '彼女は自分の手でこのケーキを作りました。', 'own は her のような「〜の」を表す語のすぐ後ろに置き、「自分自身の」と強める。後ろには名詞を続ける。'],
    ],
    usage: [
      ['setPhrase', '自由に取っては help yourself to', 'Please help ___ to the cookies.', ['yourself', 'you', 'your', 'yours'], 'yourself', 'クッキーを自由に取って食べてください。', 'help oneself to 〜 で「〜を自由に取って食べる」という決まった言い方になる。相手1人には yourself を使う。', [
        'help yourself to 〜 で「〜を自由に取って食べる」。相手1人には yourself を使う。',
        'help you では「あなたを手伝う」となり、自由に取ってという意味にならない。',
        'your は名詞の前に置いて「あなたの」を表す形で、help の後ろには置けない。',
        'yours は「あなたのもの」を表す語で、この決まった言い方には入らない。',
      ]],
      ['confusable', 'each のあとは単数の名詞', '___ student has a tablet.', ['Each', 'All', 'Both', 'Many'], 'Each', '生徒はそれぞれタブレットを持っています。', 'each は「それぞれの」を表し、後ろに単数の名詞を置いて1人ずつを指す。動詞も単数に合わせる。', [
        'Each student で「それぞれの生徒」。後ろは単数の名詞になり、動詞も has になる。',
        'All のあとは複数の名詞にする。All students have 〜. の形になる。',
        'Both は2つ・2人のときに使い、後ろは複数の名詞にする。',
        'Many のあとは複数の名詞にする。Many students have 〜. の形になる。',
      ]],
      ['confusable', '同じ種類の別の1つは one', 'I lost my eraser, so I bought a new ___.', ['one', 'it', 'thing', 'some'], 'one', '消しゴムをなくしたので、新しいのを買いました。', '前に出た名詞と同じ種類の別の1つは one で受ける。その物そのものを指す it と使い分ける。', [
        '同じ種類の別の消しゴムを指すので one を使う。a new one で「新しいの」となる。',
        'it はなくした消しゴムそのものを指すので、新しく買った物を表せない。',
        'a new thing では「新しい物」と漠然とした言い方になり、消しゴムを指さない。',
        'some は「いくつか」を表す語で、a new のあとには置けない。',
      ]],
      ['confusable', 'own の前には my などを置く', 'I share a room with my sister, but I want ___ own room.', ['my', 'an', 'the', 'me'], 'my', '私は妹と部屋をいっしょに使っていますが、自分の部屋がほしいです。', 'own は my・your などの「〜の」を表す語のすぐ後ろに置き、「自分自身の」と強める。a・an・the のすぐ後ろには置かない。', [
        'my own room で「自分の部屋」。own の前には「〜の」を表す語を置く。',
        'an own room という形はない。a を使うなら a room of my own とする。',
        'the own room という形はない。own の前にはだれのものかを表す語が必要。',
        'me は動詞や前置詞の後ろに置く形で、名詞の前で「私の」を表すことはできない。',
      ]],
      ['setPhrase', '自分の〜を1つは a 〜 of my own', 'My brother has a computer of his ___.', ['own', 'self', 'him', 'one'], 'own', '兄は自分のコンピューターを持っています。', 'a と own はいっしょに名詞の前に置けないので、a ＋ 名詞 ＋ of his own の形で「自分の〜」と表す。', [
        'a computer of his own で「自分のコンピューター」。own は of his の後ろに置く。',
        'self は himself のように1語にして使う語で、of his の後ろには置かない。',
        'him は目的語の形で、of his の後ろに重ねて置くことはできない。',
        'one は同じ種類の別の1つを指す語で、of his one という形は「自分の」を表さない。',
      ]],
    ],
    choice: [
      ['everyone は1人として扱う', 'Everyone ___ his name.', ['knows', 'know', 'are knowing', 'have known'], 'knows', 'みんなが彼の名前を知っています。', 'everyone・someone などは、意味は多くの人でも文の上では1人として扱う。現在の文では動詞に s を付けて knows にする。', [
        'everyone は1人として扱うので、現在の文では動詞に s を付けて knows にする。',
        'know は主語が I・you・複数のときの形で、everyone には合わない。',
        'know は状態を表す動詞なので進行形にしないうえ、are も everyone には合わない。',
        'have known は主語が複数のときの形。everyone には has known を使う。',
      ]],
    ],
  },
  {
    unit: 'gref_4_prep',
    order: [
      ['look after は「世話をする」', 'My aunt looks after our dog sometimes.', 'おばはときどき私たちの犬の世話をしてくれます。', 'look after 〜 で「〜の世話をする」。look と after を組にして1つの動詞のように使う。'],
      ['wait for は「〜を待つ」', 'They waited for the train in the rain.', '彼らは雨の中で電車を待ちました。', 'wait は目的語の前に for が必要で、wait for 〜 で「〜を待つ」となる。'],
      ['by は「〜までに」', 'Please finish this report by five.', 'このレポートを5時までに仕上げてください。', 'by は締め切りを表し「〜までに」となる。その時までずっと続く until と使い分ける。'],
    ],
    usage: [
      ['phrasal', '到着するは arrive at', 'We arrived ___ the airport early.', ['at', 'to', 'for', 'on'], 'at', '私たちは早く空港に着きました。', 'arrive は目的語の前に前置詞が必要で、地点には at、広い場所には in を使う。to は使わない。', [
        'arrive at 〜 で「〜に着く」。駅や空港のような地点には at を使う。',
        'arrive to 〜 という言い方はしない。to を使うなら get to 〜 とする。',
        'arrive for 〜 では到着した場所を表せない。for は目的や相手を表す。',
        'arrive on 〜 では上にのる意味になり、着いた場所を表す言い方にならない。',
      ]],
      ['confusable', '音楽を聞くは listen to', 'We ___ to music every night.', ['listen', 'hear', 'sound', 'look'], 'listen', '私たちは毎晩音楽を聞きます。', 'listen to 〜 で「〜に耳をかたむけて聞く」。意識して聞くときは listen、自然に聞こえるときは hear を使う。', [
        'listen to 〜 で「〜を聞く」。意識して耳をかたむけるときに使う。',
        'hear は「自然に聞こえる」で、to を付けずに hear music とする。',
        'sound は「〜に聞こえる」で、to music と続けて「音楽を聞く」意味にはならない。',
        'look は「見る」で、音を聞く意味にはならない。',
      ]],
    ],
    choice: [
      ['探すは look for', 'I can’t find my key. Can you help me look ___ it?', ['for', 'on', 'of', 'by'], 'for', '鍵が見つかりません。探すのを手伝ってくれますか。', 'look for 〜 で「〜を探す」。見つからない物を探すときは look と for を組にして使う。', [
        'look for 〜 で「〜を探す」。見つからない鍵を探す場面に合う。',
        'look on は「そばで見ている」で、後ろに探す物を置けない。',
        'look of という組み合わせはなく、文にならない。',
        'look by という組み合わせもなく、探す意味にならない。',
      ]],
      ['見るは look at', 'Look ___ this photo of my dog. Isn’t he cute?', ['at', 'of', 'from', 'with'], 'at', '私の犬のこの写真を見て。かわいいでしょう。', 'look at 〜 で「〜を見る」。写真や絵など、目を向ける相手は at で示す。', [
        'look at 〜 で「〜を見る」。写真に目を向ける場面に合う。',
        'look of という組み合わせはなく、文にならない。',
        'look from は「〜から見る」で、後ろに見る物の写真を置けない。',
        'look with は「〜を使って見る」で、写真を見る意味にならない。',
      ]],
      ['世話をするは look after', 'When my parents are at work, my grandmother looks ___ my little sister.', ['after', 'of', 'from', 'with'], 'after', '両親が仕事に出ているとき、祖母が妹の世話をしてくれます。', 'look after 〜 で「〜の世話をする」。after を使うと、相手の面倒を見る意味になる。', [
        'look after 〜 で「〜の世話をする」。妹の面倒を見る場面に合う。',
        'look of という組み合わせはなく、文にならない。',
        'look from 〜 では、妹の世話をする意味にならない。',
        'look with 〜 では、妹の世話をする意味にならない。',
      ]],
      ['楽しみに待つは look forward to', 'I’m looking forward ___ your visit next week.', ['to', 'for', 'at', 'in'], 'to', '来週あなたが来るのを楽しみにしています。', 'look forward to 〜 で「〜を楽しみに待つ」。forward の後ろは to と決まっている。', [
        'look forward to 〜 で「〜を楽しみに待つ」。後ろは to と決まっている。',
        'look forward for という言い方はしない。for は使わない。',
        'look forward at という言い方もしない。',
        'look forward in という言い方もしない。',
      ]],
      ['待つは wait for', 'We waited ___ the bus at the corner for twenty minutes.', ['for', 'to', 'of', 'from'], 'for', '私たちは角で20分間バスを待ちました。', 'wait for 〜 で「〜を待つ」。wait の後ろに待つ物を置くときは for が必要。', [
        'wait for 〜 で「〜を待つ」。バスを待つ場面に合う。',
        'wait to のあとには動詞の原形が来る。the bus は置けない。',
        'wait of という組み合わせはなく、文にならない。',
        'wait from という組み合わせもなく、待つ物を表せない。',
      ]],
      ['人の話を聞くは listen to', 'Please listen ___ me carefully. This is important.', ['to', 'at', 'of', 'on'], 'to', '私の話をよく聞いてください。これは大事なことです。', 'listen to 〜 で「〜（の話）を聞く」。聞く相手は to で示す。', [
        'listen to 〜 で「〜の話を聞く」。聞く相手は to で示す。',
        'listen at という組み合わせはなく、聞く相手を表せない。',
        'listen of という組み合わせもない。',
        'listen on という組み合わせもない。',
      ]],
      ['広い場所に着くは arrive in', 'They arrived ___ Tokyo late last night.', ['in', 'to', 'on', 'for'], 'in', '彼らは昨夜おそく東京に着きました。', 'arrive in 〜 で「（町や国など広い場所）に着く」。Tokyo のような都市には in を使う。', [
        'Tokyo のような都市に着くときは arrive in を使う。',
        'arrive to という言い方はしない。to を使うなら get to 〜 とする。',
        'arrive on は「（日にち）に着く」で、場所の Tokyo には使わない。',
        'arrive for では着いた場所を表せない。',
      ]],
      ['着く・行くは get to', 'How can I get ___ the museum from here?', ['to', 'at', 'of', 'for'], 'to', 'ここから博物館にはどうやって行けますか。', 'get to 〜 で「〜に着く・行く」。get の後ろに行き先を置くときは to が必要。', [
        'get to 〜 で「〜に着く・行く」。行き先は to で示す。',
        'get at は「（届きにくい物）に手が届く」で、行き先へ行く意味にはならない。',
        'get of という組み合わせはなく、文にならない。',
        'get for では行き先を表せない。',
      ]],
      ['人と話すは talk to', 'Can I talk ___ you after class?', ['to', 'by', 'on', 'in'], 'to', '授業のあと、あなたと話してもいいですか。', 'talk to 〜 で「〜と話す」。話す相手は to（または with）で示す。', [
        'talk to 〜 で「〜と話す」。話す相手は to で示す。',
        'talk by では話す相手を表せない。',
        'talk on は「（話題）について話す」で、you を置くと意味が通らない。',
        'talk in では話す相手を表せない。',
      ]],
      ['世話をするは take care of', 'Please take care ___ my cat while I am away.', ['of', 'at', 'from', 'to'], 'of', '私が留守の間、ネコの世話をしてください。', 'take care of 〜 で「〜の世話をする」。care の後ろは of と決まっている。', [
        'take care of 〜 で「〜の世話をする」。care の後ろは of と決まっている。',
        'take care at という組み合わせはない。',
        'take care from という組み合わせもない。',
        'take care to のあとには動詞の原形が来る。my cat は置けない。',
      ]],
      ['決まった期間の間に during', 'I visited my grandparents in Kyoto ___ the spring vacation.', ['during', 'while', 'between', 'among'], 'during', '春休みの間に京都の祖父母を訪ねました。', 'during は「（決まった期間）の間に」。the spring vacation のような期間の名前の前に置く。', [
        'during＋期間の名前で「〜の間に」。春休みという決まった期間に合う。',
        'while は接続詞で、後ろに主語と動詞が必要。名詞だけは置けない。',
        'between は「2つの間」で、1つの期間には使わない。',
        'among は「3つ以上の中で」で、期間には使わない。',
      ]],
      ['長さを表す for', 'We stayed at the hotel ___ three days.', ['for', 'during', 'while', 'by'], 'for', '私たちはそのホテルに3日間泊まりました。', 'for＋長さで「〜の間」。three days のように、どれだけ続いたかを表すときは for を使う。', [
        'for＋長さで「〜の間」。3日間という長さに合う。',
        'during は決まった期間の名前の前に置く。three days のような長さには for を使う。',
        'while は接続詞で、後ろに主語と動詞が必要。',
        'by は「〜までに」と期限を表し、泊まった長さを表せない。',
      ]],
      ['ずっと続くは until', 'We played soccer in the park ___ five o’clock.', ['until', 'by', 'for', 'during'], 'until', '私たちは5時まで公園でサッカーをしました。', 'until は「〜までずっと」。5時まで続けてサッカーをしたので until を使う。', [
        'until は「〜までずっと」。5時まで続けた動作に合う。',
        'by は「〜までに（終える）」で、続けた動作には使わない。',
        'for の後ろには長さが来る。five o’clock のような時刻には使わない。',
        'during の後ろには期間が来る。時刻には使わない。',
      ]],
      ['期限を表す by', 'You must come home ___ six o’clock.', ['by', 'until', 'for', 'during'], 'by', 'あなたは6時までに家に帰らなければなりません。', 'by は「〜までに」と期限を表す。帰ってくるのは1回で終わる動作なので by を使う。', [
        'by は「〜までに」と期限を表す。帰宅という1回の動作に合う。',
        'until は「〜までずっと」で、続く動作に使う。帰ってくる動作には合わない。',
        'for の後ろには長さが来る。時刻には使わない。',
        'during の後ろには期間が来る。時刻には使わない。',
      ]],
      ['2つの間は between', 'Ken sat ___ Emi and Yuki at lunch.', ['between', 'among', 'across', 'along'], 'between', 'ケンは昼食のときエミとユキの間に座りました。', 'between A and B で「AとBの間に」。2人の間なので between を使う。', [
        'between A and B で「AとBの間に」。2人の間に合う。',
        'among は3つ以上の中に使い、A and B の形にはしない。',
        'across は「〜を横切って」で、座った場所を表せない。',
        'along は「〜に沿って」で、座った場所を表せない。',
      ]],
      ['3つ以上の中は among', 'This song is popular ___ young people in Japan.', ['among', 'between', 'across', 'along'], 'among', 'この歌は日本の若い人たちの間で人気があります。', 'among は「（3つ以上）の中で・間で」。たくさんの若い人たちの中なので among を使う。', [
        'among は3つ以上の人や物の中で使う。たくさんの若い人たちに合う。',
        'between は2つの間に使う。たくさんの人には among を使う。',
        'across は「〜を横切って」で、人気がある相手を表せない。',
        'along は「〜に沿って」で、人気がある相手を表せない。',
      ]],
      ['横切るは across', 'He swam ___ the river to the other side.', ['across', 'among', 'between', 'during'], 'across', '彼は川を泳いで向こう岸まで渡りました。', 'across は「〜を横切って」。川のこちら側から向こう側へ渡るので across を使う。', [
        'across は「〜を横切って」。向こう岸まで渡る動きに合う。',
        'among は3つ以上の中に使い、川には使わない。',
        'between は2つの間に使い、川を渡る動きを表せない。',
        'during は期間の前に置く語で、場所には使わない。',
      ]],
      ['沿っては along', 'We walked ___ the river and saw many birds.', ['along', 'among', 'between', 'during'], 'along', '私たちは川に沿って歩き、たくさんの鳥を見ました。', 'along は「〜に沿って」。川の流れと同じ向きに歩くので along を使う。', [
        'along は「〜に沿って」。川べりを歩く場面に合う。',
        'among は3つ以上の中に使い、川には使わない。',
        'between は2つの間に使い、川に沿う動きを表せない。',
        'during は期間の前に置く語で、場所には使わない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_tag',
    order: [
      ['一般動詞の文には doesn’t he', 'Your sister plays the violin, doesn’t she?', 'あなたのお姉さんはバイオリンをひきますよね。', 'ふつうの文には否定の短い疑問を付ける。一般動詞の3人称単数の文なので doesn’t を使い、主語は代名詞 she にする。'],
      ['否定文には肯定の形を付ける', 'Tom doesn’t eat meat, does he?', 'トムは肉を食べませんよね。', '否定文の後ろには肯定の形を付ける。doesn’t の文なので does he? を続ける。'],
      ['Let’s の文には shall we', 'Let’s go home now, shall we?', 'もう家に帰りましょうよ。', 'Let’s 〜. の文に付ける短い疑問は shall we? と決まっている。'],
    ],
    usage: [
      ['verbNoun', 'テニスをするは play tennis', 'Ken ___ tennis every Sunday, doesn’t he?', ['plays', 'does', 'makes', 'takes'], 'plays', 'ケンは毎週日曜日にテニスをしますよね。', 'play tennis で「テニスをする」。スポーツや楽器には play を使う。主語が3人称単数なので plays にする。', [
        'play tennis で「テニスをする」。スポーツには play を使う。',
        'do tennis という結び付きはない。do は do my homework のように課された事に使う。',
        'make tennis では「テニスを作る」となり、意味が通らない。',
        'take tennis という結び付きはない。',
      ]],
      ['phrasal', '家に帰るは go home', 'Let’s ___ home early, shall we?', ['go', 'put', 'make', 'hold'], 'go', '早めに家に帰りましょうよ。', 'go home で「家に帰る」。home は副詞なので前に to を置かない。', [
        'go home で「家に帰る」。home の前に to は付けない。',
        'put home という結び付きはない。',
        'make home という結び付きもない。',
        'hold home という結び付きもない。',
      ]],
      ['verbNoun', 'ドアを開けるは open the door', 'Please ___ the door, will you?', ['open', 'cut', 'wash', 'wear'], 'open', 'ドアを開けてくれませんか。', 'open the door で「ドアを開ける」という決まった結び付きになる。', [
        'open the door で「ドアを開ける」。閉じている物を開くことを open で表す。',
        'cut the door は「ドアを切る」で、開ける意味にならない。',
        'wash the door は「ドアを洗う」で、開ける意味にならない。',
        'wear the door では意味が通らない。',
      ]],
    ],
    choice: [
      ['be動詞の文には aren’t you', 'You are from Australia, ___ you?', ['aren’t', 'don’t', 'isn’t', 'won’t'], 'aren’t', 'あなたはオーストラリア出身ですよね。', '付加疑問は前の文と同じ種類の語を使う。be動詞 are の文なので aren’t you? を付ける。', [
        'are の文なので、否定の短縮形 aren’t を使って aren’t you? とする。',
        'don’t は一般動詞の文に付ける形で、be動詞 are の文には合わない。',
        'isn’t は主語が he・she・it などのときの形。主語 You には aren’t を使う。',
        'won’t は will の否定で、これから先のことを言う文に付ける形。',
      ]],
      ['付加疑問の主語は代名詞にする', 'Ken is kind, isn’t ___?', ['he', 'Ken', 'him', 'his'], 'he', 'ケンは親切ですよね。', '付加疑問の主語は、前の文の主語を代名詞に置きかえて置く。Ken は he になる。', [
        '前の文の主語 Ken を代名詞に置きかえて he にする。',
        '付加疑問では名前をくり返さず、代名詞に置きかえる。',
        'him は動詞や前置詞の後ろに置く目的格で、付加疑問の主語にはならない。',
        'his は「彼の」を表す形で、主語にはならない。',
      ]],
      ['命令文には will you', 'Open the door, ___ you?', ['will', 'do', 'are', 'shall'], 'will', 'ドアを開けてくれませんか。', '命令文の後ろに付ける短い疑問は will you? にする。Let’s の文に付ける shall we? と使い分ける。', [
        '命令文には will you? を付けて、やわらかい頼み方にする。',
        'do you? は一般動詞のふつうの文に付ける形で、命令文には付けない。',
        'are you? は be動詞の文に付ける形で、命令文には付けない。',
        'shall we? は Let’s 〜. の文に付ける形で、命令文には付けない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_exclamation',
    order: [
      ['What＋a＋形容詞＋名詞', 'What a kind boy he is!', '彼はなんて親切な男の子なのでしょう。', '名詞を中心に驚きを言うときは What で始める。数えられる名詞1つには a を付け、そのあとに〈主語＋動詞〉を続ける。'],
      ['How＋形容詞＋主語＋動詞', 'How beautiful this flower is!', 'この花はなんて美しいのでしょう。', '形容詞だけを強めるときは How で始め、そのあとは〈主語＋動詞〉の語順にする。疑問文の語順にはしない。'],
      ['複数の名詞には a を付けない', 'What tall buildings those are!', 'あれらはなんて高い建物なのでしょう。', 'What の後ろの名詞が複数のときは a・an を付けない。〈What＋形容詞＋複数名詞＋主語＋動詞〉の順になる。'],
    ],
    usage: [
      ['verbNoun', '景色は view', 'What a wonderful ___ this is!', ['view', 'face', 'voice', 'sound'], 'view', 'これはなんてすばらしい景色なのでしょう。', '高い所などから見わたす景色は view で表す。顔や声を表す face・voice とは指す物がちがう。', [
        'view は高い所などから見わたした景色を表す語。a wonderful view で「すばらしい景色」となる。',
        'face は「顔」で、景色を表さない。',
        'voice は「声」で、目に見える景色を表さない。',
        'sound は「音」で、目に見える景色を表さない。',
      ]],
      ['confusable', '速さは fast', 'How ___ that boy runs!', ['fast', 'tall', 'long', 'high'], 'fast', 'あの男の子はなんて速く走るのでしょう。', '走る速さは fast で表す。fast は形容詞も副詞も同じ形で使う。', [
        'run fast で「速く走る」。速さを表す語は fast。',
        'tall は背の高さを表す語で、走る速さを表さない。',
        'long は長さを表す語で、走る速さを表さない。',
        'high は位置の高さを表す語で、走る速さを表さない。',
      ]],
      ['verbNoun', 'よい天気の日は a nice day', 'What a nice ___ we are having today!', ['day', 'hour', 'week', 'month'], 'day', '今日はなんてよい天気なのでしょう。', 'その日の天気のよさは a nice day で表す。時間の単位を表す hour・week・month とは指す物がちがう。', [
        'a nice day で「よい天気の日」。have a nice day の形でその日の天気を言う。',
        'a nice hour という言い方はふつう使わない。',
        'a nice week では「よい1週間」となり、今日の天気を言う文に合わない。',
        'a nice month では「よい1か月」となり、今日の天気を言う文に合わない。',
      ]],
    ],
    choice: [
      ['名詞があれば What', '___ a nice day it is today!', ['What', 'How', 'Very', 'So'], 'What', '今日はなんてよい日なのでしょう。', '後ろに名詞（day）があるので What で始める。形容詞・副詞だけを強めるときは How を使う。', [
        '後ろに a nice day という名詞のまとまりがあるので What で始める。',
        'How のあとには形容詞・副詞だけを置く。名詞 day が続くこの文には合わない。',
        'Very は形容詞を強める語で、文全体を感嘆文にする働きはない。',
        'So は「とても」と強める語だが、a nice day を続けて感嘆文を作ることはできない。',
      ]],
      ['形容詞・副詞だけなら How', '___ fast she swims!', ['How', 'What', 'What a', 'Very'], 'How', '彼女はなんて速く泳ぐのでしょう。', '後ろが副詞 fast だけなので How で始める。名詞があるときの What と使い分ける。', [
        '後ろが副詞 fast だけなので How fast 〜! の形にする。',
        'What のあとには名詞のまとまりを置く。fast だけが続くこの文には合わない。',
        'What a のあとには〈形容詞＋名詞〉を置く。名詞がないので使えない。',
        'Very は感嘆文を作る語ではなく、文の先頭に置いて驚きを表すことはできない。',
      ]],
      ['感嘆文の終わりは〈主語＋動詞〉', 'How kind ___!', ['she is', 'is she', 'she', 'is'], 'she is', '彼女はなんて親切なのでしょう。', '感嘆文の終わりは〈主語＋動詞〉の順に置いて she is とする。疑問文のように動詞を前に出さない。', [
        'How＋形容詞のあとは〈主語＋動詞〉の順なので she is とする。',
        'is she は疑問文の語順で、感嘆文にはしない。',
        'she だけでは動詞がなく、文の形が整わない。',
        'is だけでは主語がなく、だれのことか分からない。',
      ]],
    ],
  },
  {
    unit: 'gref_4_usedto',
    order: [
      ['used to＋原形で昔の習慣', 'My father used to live in Osaka.', '父は以前、大阪に住んでいました。', 'used to＋動詞の原形で「以前は〜だった（今はちがう）」を表す。to のあとは原形 live のまま置く。'],
      ['否定は didn’t use to', 'I didn’t use to like carrots.', '私は以前はニンジンが好きではありませんでした。', '否定文では did が過去を表すので、used ではなく use to に戻して didn’t use to＋原形とする。'],
      ['There used to be で昔あった物を言う', 'There used to be a post office here.', '以前はここに郵便局がありました。', 'There used to be 〜 で「以前は〜があった」。There is 〜. の be動詞の前に used to を置いた形になる。'],
    ],
    usage: [
      ['setPhrase', 'used to のあとは動詞の原形', 'Ken used to ___ tennis every weekend.', ['play', 'plays', 'playing', 'played'], 'play', 'ケンは以前、毎週末にテニスをしていました。', 'used to のあとの動詞はいつも原形にして play とする。used が過去を表すので、後ろの動詞は過去形にしない。', [
        'used to のあとは動詞の原形なので play を置く。',
        'plays は3人称単数のときの現在形で、to のあとには置けない。',
        'playing は to のあとに置けない。used to＋原形の形で覚える。',
        'played と過去形にすると過去を二重に表すことになる。used が過去を表している。',
      ]],
      ['setPhrase', '以前あった物は There used to be', 'There used ___ be a big tree here.', ['to', 'for', 'of', 'at'], 'to', '以前はここに大きな木がありました。', 'used to は2語で1つのまとまり。「以前は〜があった」は There used to be 〜 とする。', [
        'used to be で「以前は〜だった」。used のあとには必ず to を置く。',
        'used for 〜 は「〜のために使われる」という別の意味になる。',
        'used of 〜 という結び付きはない。',
        'used at 〜 という結び付きはなく、以前の状態を表せない。',
      ]],
      ['verbNoun', '歩いて通うは walk to', 'My grandfather used to ___ to school every day.', ['walk', 'wear', 'wash', 'write'], 'walk', '祖父は毎日歩いて学校へ通っていました。', 'walk to 〜 で「歩いて〜へ行く」。交通手段を使わずに行くことを表す。', [
        'walk to school で「歩いて学校へ通う」。歩いて行くことを walk で表す。',
        'wear to 〜 という結び付きはない。wear は身に着けることを表す。',
        'wash to 〜 という結び付きはない。',
        'write to 〜 は「〜に手紙を書く」で、学校へ通う意味にならない。',
      ]],
    ],
    choice: [
      ['疑問文では use to に戻す', 'Did you ___ to live near the sea?', ['use', 'used', 'using', 'uses'], 'use', '以前は海の近くに住んでいましたか。', 'Did の疑問文では Did が過去を表すので、そのあとは use to に戻す。', [
        'Did のあとなので、過去を表す d を落として use to にする。',
        'used to のままにすると、Did と重ねて過去を二重に表すことになる。',
        'using to という形はない。疑問文では use to にする。',
        'uses は3人称単数のときの現在形で、Did の疑問文には合わない。',
      ]],
    ],
  },
])
