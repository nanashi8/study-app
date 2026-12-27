// 単元別の並び替え・語法：英検2級（全26単元）。参考書の各ページで学ぶ形をそのまま問う。
import { unitFormats } from './build.js'

export const GRAMMAR_UNIT_FORMATS_2 = unitFormats('2', [
  {
    unit: 'gref_2_perfect',
    order: [
      ['未来完了は will have＋過去分詞', 'By next spring, I will have lived here for ten years.', '来年の春で、私はここに10年住んだことになります。', '未来のある時点までのつながりを表すので will have＋過去分詞にする。基準の時は by 〜 で示す。'],
      ['完了形の受動態は have been＋過去分詞', 'The old bridge has been repaired at last.', '古い橋がついに修理されました。', '完了形を受け身にするときは have / has been＋過去分詞にする。been を落とさない。'],
      ['by the time の中は現在形', 'I will have finished this task by the time you return.', 'あなたがもどるころには、私はこの作業を終えているでしょう。', '未来完了と組にする by the time のまとまりの中は、未来のことでも現在形にする。'],
    ],
    usage: [
      ['phrasal', 'やり遂げるは carry out', 'The committee has ___ out a detailed review.', ['carried', 'taken', 'made', 'put'], 'carried', '委員会は詳しい見直しをやり遂げました。', 'carry out 〜 で「（計画や調査を）やり遂げる・実行する」という決まった結び付きになる。完了形・受け身の形なので過去分詞 carried にする。', [
        'carry out で「実行する・やり遂げる」。計画や調査を最後まで行うことを表す。',
        'take out は「取り出す・持ち帰る」で、実行する意味にならない。',
        'make out は「なんとか見分ける」で、実行する意味にならない。',
        'put out は「（火などを）消す」で、実行する意味にならない。',
      ]],
      ['adjPrep', '気づいているは be aware of', 'We have been ___ of the problem since last year.', ['aware', 'known', 'clear', 'sure'], 'aware', '私たちは昨年からその問題に気づいています。', 'be aware of 〜 で「〜に気づいている」。知っている状態を表す。', [
        'be aware of 〜 で「〜に気づいている」。of のあとに気づいている中身を置く。',
        'known は be known to 〜（〜に知られている）の形で使い、of とは組にしない。',
        'be clear of 〜 は「〜がない状態だ」という別の意味になる。',
        'be sure of 〜 は「〜を確信している」で、気づいているという意味にならない。',
      ]],
      ['verbNoun', '決定を下すは make a decision', 'They have already ___ a decision about the plan.', ['made', 'done', 'given', 'kept'], 'made', '彼らはその計画についてすでに決定を下しました。', 'make a decision で「決定を下す」という決まった結び付きになる。have のあとの完了形なので過去分詞 made にする。', [
        'make a decision で「決定を下す」。決めることは make で表す。',
        'do a decision という結び付きはない。',
        'give a decision という結び付きはふつう使わない。',
        'keep a decision では「決定を守る」となり、決める意味にならない。',
      ]],
    ],
    choice: [
      ['未来の基準には未来完了', 'By next month, she ___ here for five years.', ['will have worked', 'will work', 'has worked', 'worked'], 'will have worked', '来月で、彼女はここで5年働いたことになります。', '未来のある時点までの積み重ねを表すので、will have worked と will have＋過去分詞にする。', [
        '未来の基準 by next month までの積み重ねなので will have worked にする。',
        'will work はこれからすることを表すだけで、その時までの積み重ねを表せない。',
        'has worked は今までの積み重ねで、未来の基準には合わない。',
        'worked は過去のことを表し、未来の基準には合わない。',
      ]],
      ['受動態では been を落とさない', 'The safety checks have not ___ completed yet.', ['been', 'be', 'being', 'was'], 'been', '安全点検はまだ終わっていません。', '完了形の受動態は have been＋過去分詞。have と過去分詞の間に been を置く。', [
        'have not been completed で「まだ終えられていない」となる。been を落とさない。',
        'have be という形はない。have のあとには過去分詞を置く。',
        'have being という形もない。受動態の完了形は have been＋過去分詞。',
        'was は過去形で、have と重ねて使うことはできない。',
      ]],
      ['by the time の中は現在形', 'I will have finished the report by the time you ___ back.', ['come', 'will come', 'came', 'coming'], 'come', 'あなたがもどるころには、私は報告書を終えているでしょう。', '時を表す by the time のまとまりの中は、未来のことでも現在形 come にする。', [
        '時を表すまとまりの中なので、未来のことでも現在形 come にする。',
        '時を表すまとまりの中では will を使わない。',
        'came は過去形で、これからもどる場面に合わない。',
        'coming だけではまとまりの動詞にならない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_pastperfprog',
    order: [
      ['had been＋動詞ing', 'She had been reading for an hour when I came in.', '私が入って来たとき、彼女は1時間読み続けていました。', '過去のある時まで続いていた動作なので had been＋動詞ing にする。基準の時は when のまとまりで示す。'],
      ['before で基準の時を示す', 'He had been teaching there for six years before he retired.', '彼は退職する前、そこで6年間教え続けていました。', '退職した時点までの継続なので had been＋動詞ing にする。基準は before のまとまりで示す。'],
      ['天気にも使える', 'It had been snowing all night when we woke up.', '私たちが目をさましたとき、雪は一晩中降り続いていました。', '過去のある時まで降り続いていたことを表すので had been snowing にする。天気の文でも形は同じ。'],
    ],
    usage: [
      ['verbForm', '状態を表す動詞は過去完了', 'I ___ him for years before we became partners.', ['had known', 'had been knowing', 'knew', 'was knowing'], 'had known', '私たちが組む前、私は彼を何年も前から知っていました。', 'know は状態を表す動詞なので進行形にせず、過去までの継続も had known と had＋過去分詞で表す。', [
        'know は状態を表す動詞なので、had known で過去までの継続を表す。',
        'know は状態を表す動詞なので、been knowing という進行形にはしない。',
        'knew はある時点の状態を表すだけで、それまでの継続を表せない。',
        'was knowing という進行形は使わない。know は状態を表す動詞。',
      ]],
      ['phrasal', '停電するは go out', 'The power had ___ out before we finished the work.', ['gone', 'taken', 'made', 'put'], 'gone', '私たちが仕事を終える前に停電していました。', 'go out で「（明かりや電気が）消える」という決まった結び付きになる。完了形・受け身の形なので過去分詞 gone にする。', [
        'go out で「（明かりや電気が）消える」。停電したことを表す。',
        'take out は「取り出す」で、電気が消える意味にならない。',
        'make out は「なんとか見分ける」で、電気が消える意味にならない。',
        'put out は人が「火を消す」ことを表し、停電したことを表さない。',
      ]],
      ['verbNoun', '研究をするは do research', 'She had been ___ research on the topic for years.', ['doing', 'making', 'taking', 'giving'], 'doing', '彼女は何年もそのテーマの研究をし続けていました。', 'do research で「研究をする」という決まった結び付きになる。この文は進行形なので doing の形にする。', [
        'do research で「研究をする」。調べて明らかにする活動は do で表す。',
        'make research という結び付きはふつう使わない。',
        'take research という結び付きはない。',
        'give research という結び付きもない。',
      ]],
    ],
    choice: [
      ['been のあとは動詞ing', 'Ken had been ___ for two hours when the power went out.', ['working', 'work', 'worked', 'works'], 'working', '停電したとき、ケンは2時間作業し続けていました。', '過去完了進行形は had been のあとに動詞ing を置き、had been working とする。', [
        'had been＋動詞ing の形なので working を置く。',
        'been のあとに動詞の原形 work は置けない。',
        'had been worked では「働かされてきた」と受け身の意味になる。',
        'works は3人称単数のときの現在形で、been のあとには置けない。',
      ]],
      ['基準の時は過去形で示す', 'It had been snowing for hours when we finally ___ home.', ['got', 'get', 'have got', 'will get'], 'got', '私たちがようやく家に着いたとき、雪は何時間も降り続いていました。', '過去完了進行形の基準になる時は、when のまとまりの中で過去形 got で示す。', [
        '基準になる過去の時点なので、when のまとまりの中は過去形 got にする。',
        'get は現在形で、過去の場面を表すこの文には合わない。',
        'have got は今までのつながりを表す形で、過去の基準には合わない。',
        'will get はこれから先のことを表し、過去完了進行形とは合わない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_obligation',
    order: [
      ['be supposed to で決まりを表す', 'Guests are supposed to sign their names at the desk.', '来客は受付で名前を書くことになっています。', 'be supposed to＋動詞の原形で「〜することになっている」と決まりや予定を表す。'],
      ['be not supposed to は禁止', 'Students are not supposed to eat in the library.', '生徒は図書館で食べてはいけないことになっています。', 'be supposed to の否定は be動詞のすぐ後ろに not を置き、「〜してはいけないことになっている」を表す。'],
      ['助動詞と組むときは be able to', 'You will be able to swim well after this course.', 'この講座のあとには上手に泳げるようになるでしょう。', 'can は助動詞と重ねられないので、will のあとは be able to＋原形にする。'],
    ],
    usage: [
      ['setPhrase', 'supposed のあとに to を落とさない', 'Visitors are supposed ___ show their passes.', ['to', 'for', 'of', 'with'], 'to', '訪問者は通行証を見せることになっています。', 'be supposed to＋動詞の原形で1つのまとまり。supposed のあとの to を落とさない。', [
        'be supposed to＋原形で「〜することになっている」。to を落とさない。',
        'supposed for という結び付きはない。',
        'supposed of という結び付きはない。',
        'supposed with という結び付きはなく、決まりを表せない。',
      ]],
      ['setPhrase', '許されていないは be not allowed to', 'You are not ___ to take photos in this hall.', ['allowed', 'supposed of', 'able', 'required'], 'allowed', 'このホールでは写真をとることは許されていません。', 'be allowed to＋原形で「〜してよい」。その否定で「〜してはいけない」を表す。', [
        'be not allowed to＋原形で「〜することを許されていない」を表す。',
        'supposed of という結び付きはない。be not supposed to なら使える。',
        'be not able to は「〜できない」で、許可の有無を表さない。',
        'be not required to は「〜する必要はない」で、禁止を表さない。',
      ]],
      ['setPhrase', 'will のあとは be able to', 'You will ___ swim across the river next year.', ['be able to', 'can', 'could', 'are able to'], 'be able to', '来年にはその川を泳いで渡れるようになるでしょう。', '助動詞は2つ重ねられないので、will のあとは be able to＋原形にする。', [
        'will のあとは原形なので be able to を置き、そのあとに原形 swim を続ける。',
        'will can と助動詞を2つ重ねることはできない。',
        'will could も助動詞を重ねた形で、使えない。',
        'will are という形はない。will のあとは原形 be にする。',
      ]],
    ],
  },
  {
    unit: 'gref_2_modalperf',
    order: [
      ['must have＋過去分詞で推量', 'He must have missed the last train.', '彼は終電に乗り遅れたにちがいありません。', '過去のことへの強い推量は must have＋過去分詞。must のあとは原形 have を置く。'],
      ['should have＋過去分詞で後悔', 'You should have told me about it earlier.', 'そのことをもっと早く私に言うべきだったのに。', 'should have＋過去分詞で「〜すべきだったのに（しなかった）」という後悔・非難を表す。'],
      ['cannot have＋過去分詞', 'She cannot have done it alone.', '彼女が一人でそれをしたはずがありません。', 'cannot have＋過去分詞で「〜したはずがない」と過去のことを強く打ち消す。'],
    ],
    usage: [
      ['setPhrase', 'する必要はなかったのに', 'You ___ have hurried; we had plenty of time.', ['need not', 'must not', 'cannot', 'should'], 'need not', '急ぐ必要はなかったのに。時間はたっぷりありました。', 'need not have＋過去分詞で「〜する必要はなかったのに（してしまった）」を表す。', [
        'need not have＋過去分詞で「〜する必要はなかったのに」を表す。',
        'must not have hurried は「急がなかったにちがいない」という推量になり、「必要はなかったのに」を表せない。',
        'cannot have hurried は「急いだはずがない」となり、後ろの文と合わない。',
        'should have hurried は「急ぐべきだったのに」となり、時間があったという内容と合わない。',
      ]],
      ['confusable', '忘れるは forget', 'He must have ___ our appointment.', ['forgotten', 'remembered', 'reminded', 'memorized'], 'forgotten', '彼は私たちの約束を忘れたにちがいありません。', 'forget は「忘れる」。思い出す remember、思い出させる remind と使い分ける。完了形・受け身の形なので過去分詞 forgotten にする。', [
        'forget は「忘れる」。約束が頭から抜けたことを表す。',
        'remember は「覚えている・思い出す」で、意味が逆になる。',
        'remind は「人に思い出させる」で、remind him of 〜 の形にする。',
        'memorize は「暗記する」で、忘れたという意味にならない。',
      ]],
      ['confusable', '見落とすは overlook', 'He cannot have ___ such a serious error.', ['overlooked', 'looked over', 'oversaw', 'saw over'], 'overlooked', '彼がそんな重大な誤りを見落としたはずがありません。', 'overlook は「見落とす」。似た形の look over（ざっと目を通す）と意味がちがう。完了形・受け身の形なので過去分詞 overlooked にする。', [
        'overlook は「見落とす」。気づかずに通り過ぎることを表す。',
        'look over は「ざっと目を通す」で、見落とす意味にならない。',
        'oversee は「監督する」で、見落とす意味にならない。',
        'see over という結び付きはこの意味では使わない。',
      ]],
    ],
    choice: [
      ['助動詞のあとは原形 have', 'He ___ have forgotten our appointment.', ['may', 'may to', 'may has', 'may had'], 'may', '彼は私たちの約束を忘れたのかもしれません。', 'may have＋過去分詞で「〜したかもしれない」。助動詞のあとは原形 have を置く。', [
        'may have＋過去分詞で過去への推量を表す。助動詞のあとは原形 have。',
        '助動詞のあとに to は付けない。',
        'may has という形はない。助動詞のあとは原形 have にする。',
        'may had という形もない。助動詞のあとは原形 have にする。',
      ]],
      ['have のあとは過去分詞', 'You should have ___ me about the change.', ['told', 'tell', 'telling', 'tells'], 'told', 'その変更について私に言うべきだったのに。', 'should have のあとは過去分詞。tell の過去分詞は told。', [
        'should have＋過去分詞の形なので、tell の過去分詞 told を置く。',
        'have のあとに原形 tell は置けない。',
        'telling は ing 形で、have のあとには置けない。',
        'tells は3人称単数のときの現在形で、have のあとには置けない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_perfinf',
    order: [
      ['seem to have＋過去分詞', 'She seems to have lost her train ticket.', '彼女は電車の切符をなくしてしまったようです。', '文の動詞 seems より前に起きたことを表すので、to have＋過去分詞にする。'],
      ['be believed to have＋過去分詞', 'She is believed to have written that letter.', '彼女がその手紙を書いたと信じられています。', '信じられている内容が前のことなので、to have＋過去分詞にする。'],
      ['I am sorry to have＋過去分詞', 'I am sorry to have troubled you so much.', 'たいへんご迷惑をおかけして申し訳ありません。', '謝っている今より前のことなので、to have＋過去分詞にして時の前後をはっきりさせる。'],
    ],
    usage: [
      ['setPhrase', 'be said to have＋過去分詞', 'He is said ___ the book in his twenties.', ['to have written', 'to write', 'to have wrote', 'writing'], 'to have written', '彼は20代でその本を書いたと言われています。', 'be said to have＋過去分詞で「（以前に）〜したと言われている」を表す。ここは to have written とする。', [
        '書いたのは言われている今より前なので、to have written にする。',
        'to write では今のことになり、in his twenties と合わない。',
        'have のあとは過去分詞なので、wrote ではなく written にする。',
        'writing だけでは is said のあとに続けられない。',
      ]],
      ['confusable', '姿を消すは disappear', 'The species appears to have ___ from the island.', ['disappeared', 'lost', 'missed', 'left'], 'disappeared', 'その種はその島から姿を消したようです。', 'disappear は「姿を消す・いなくなる」。目的語を置かずに使う。完了形・受け身の形なので過去分詞 disappeared にする。', [
        'disappear は「姿を消す」。後ろに目的語を置かずに使う。',
        'lose は「失う」で、目的語が必要になる。',
        'miss は「のがす」で、目的語が必要になる。',
        'leave は「去る」だが、from とは組にせず leave the island の形にする。',
      ]],
      ['setPhrase', 'お待たせしてすみませんは keep 人 waiting', 'I am sorry to have ___ you waiting so long.', ['kept', 'made', 'let', 'had'], 'kept', 'たいへんお待たせして申し訳ありません。', 'keep＋人＋waiting で「人を待たせる」という決まった結び付きになる。完了形・受け身の形なので過去分詞 kept にする。', [
        'keep you waiting で「あなたを待たせる」。状態を続けさせることを keep で表す。',
        'make you waiting という形にはしない。make のあとは原形にする。',
        'let you waiting という形もない。',
        'have you waiting はふつう使わない言い方になる。',
      ]],
    ],
    choice: [
      ['to のあとは原形 have', 'He seems to ___ been ill last week.', ['have', 'has', 'had', 'having'], 'have', '彼は先週、病気だったようです。', '不定詞なので to のあとは原形 have を置く。to has・to had とはしない。', [
        'to のあとは原形なので have を置き、to have been とする。',
        'to has という形はない。to のあとはいつも原形。',
        'to had という形もない。to のあとはいつも原形。',
        'to having という形はこの文では使わない。',
      ]],
      ['前のことなら完了不定詞', 'The species appears ___ from the island long ago.', ['to have disappeared', 'to disappear', 'disappearing', 'to be disappeared'], 'to have disappeared', 'その種はずっと前にその島から姿を消したようです。', 'long ago のことは文の動詞 appears より前なので、to have disappeared と to have＋過去分詞にする。', [
        '文の動詞より前のことなので、to have disappeared とする。',
        'to disappear では今のことになり、long ago と合わない。',
        'disappearing だけでは appears のあとに続けられない。',
        'disappear は「消える」で受け身にしないので、to be disappeared とはしない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_beto',
    order: [
      ['be to で公式の予定を表す', 'The mayor is to open the new library in May.', '市長は5月に新しい図書館を開くことになっています。', 'be動詞＋to＋動詞の原形で、決まっている公式の予定を表す。ニュースでよく使う言い方。'],
      ['be to で義務を表す', 'You are to finish this work by noon.', 'あなたは正午までにこの仕事を終えなければなりません。', 'be to＋原形は「〜しなければならない」という義務・命令も表す。'],
      ['be not to は禁止', 'No one is to enter this room without a pass.', '通行証なしにだれもこの部屋に入ってはいけません。', 'be to を打ち消すと「〜してはならない」という禁止を表す。この文は主語の No one が打ち消している。be動詞のあとに not を置く形もある。'],
    ],
    usage: [
      ['verbNoun', '式典を行うは hold a ceremony', 'The ceremony is to be ___ on Friday afternoon.', ['held', 'taken', 'made', 'done'], 'held', '式典は金曜日の午後に行われることになっています。', 'hold a ceremony で「式典を行う」という決まった結び付きになる。受け身では be held になる。', [
        'hold a ceremony で「式典を行う」。受け身にすると be held となる。',
        'take a ceremony という結び付きはふつう使わない。',
        'make a ceremony という結び付きもない。',
        'do a ceremony という結び付きもない。',
      ]],
      ['verbForm', 'visit は前置詞を置かない', 'The minister is to ___ the factory next week.', ['visit', 'go', 'come', 'arrive'], 'visit', '大臣は来週その工場を訪れることになっています。', 'visit は目的語を直接置く動詞。go・come・arrive は前置詞が必要になる。', [
        'visit the factory で「その工場を訪れる」。visit は前置詞を置かずに目的語を取る。',
        'go は go to the factory のように to が必要になる。',
        'come も come to the factory のように to が必要になる。',
        'arrive は arrive at the factory のように前置詞が必要になる。',
      ]],
      ['noun', '許可は permission', 'No one is to enter the office without ___.', ['permission', 'permit', 'permitted', 'permitting'], 'permission', '許可なくだれも事務所に入ってはいけません。', 'without のあとには名詞を置く。「許可」は permission。', [
        'without permission で「許可なく」。前置詞のあとに名詞 permission を置く。',
        'permit は「許可証」という数えられる名詞で、a permit のように冠詞が必要になる。',
        'permitted は過去分詞で、前置詞のあとには置けない。',
        'permitting は分詞で、ここでは名詞の働きをしない。',
      ]],
    ],
    choice: [
      ['be動詞のあとに to を置く', 'The board ___ announce the result on Monday.', ['is to', 'is', 'is going', 'is for'], 'is to', '理事会は月曜日に結果を発表することになっています。', 'be to＋動詞の原形で決まった予定を表す。be動詞のあとの to を落とさず is to とする。', [
        'is to＋原形で「〜することになっている」と決まった予定を表す。',
        'is announce という形はない。be動詞のあとに動詞の原形は続かない。',
        'is going announce という形はない。going のあとに to が必要。',
        'is for announce という形はない。for のあとに原形は続かない。',
      ]],
      ['to のあとは原形', 'You are to ___ this report by five.', ['submit', 'submitted', 'submitting', 'be submit'], 'submit', 'あなたは5時までにこの報告書を提出しなければなりません。', 'be to は2語で1つの助動詞のように働くので、そのあとの動詞はいつも原形 submit にする。', [
        'be to のあとは動詞の原形なので submit を置く。',
        'submitted は過去形・過去分詞で、to のあとには置けない。',
        'submitting は ing 形で、to のあとには置けない。',
        'be submit という形はない。',
      ]],
      ['be to の受動態', 'The meeting is to ___ on Monday morning.', ['be held', 'hold', 'be holding', 'held'], 'be held', '会議は月曜日の朝に開かれることになっています。', '会議は「開かれる」側なので、be to のあとを be held と be＋過去分詞にする。', [
        '会議は開かれる側なので、to のあとを be held と受け身にする。',
        'hold では「会議が開く」となり、意味が通らない。',
        'be holding では会議が自分で開いていることになってしまう。',
        'held だけでは to のあとに続けられない。be を入れる。',
      ]],
    ],
  },
  {
    unit: 'gref_2_causative',
    order: [
      ['have＋人＋原形', 'The teacher had us clean the science room.', '先生は私たちに理科室を掃除させました。', 'have＋人＋動詞の原形で「人に〜させる・してもらう」。to は付けない。'],
      ['get＋人＋to＋原形', 'I got my sister to check my English essay.', '私は姉に英作文を見てもらいました。', 'get のときだけ〈人＋to＋動詞の原形〉にする。have・make・let とは形がちがう。'],
      ['have＋物＋過去分詞', 'I had my watch fixed at the shop yesterday.', '私は昨日、店で腕時計を直してもらいました。', 'have＋物＋過去分詞で「物を〜してもらう」。腕時計は「直される」側なので過去分詞にする。'],
    ],
    usage: [
      ['verbForm', 'have＋人のあとは原形', 'I had him ___ the report before the meeting.', ['check', 'to check', 'checking', 'checked'], 'check', '私は会議の前に彼に報告書を確認してもらいました。', 'have＋人＋動詞の原形の形。人が「する」側なので原形 check を置く。', [
        'have＋人＋原形の形なので check を置く。',
        'have him to check という形にはしない。to は付けない。',
        'have him checking という形はふつう使わない。原形にする。',
        'have him checked では「彼が調べられる」という意味になってしまう。',
      ]],
      ['verbForm', 'get＋人のあとは to＋原形', 'We got Ken ___ the proposal again.', ['to revise', 'revise', 'revising', 'revised'], 'to revise', '私たちはケンに提案をもう一度見直してもらいました。', 'get のときは〈人＋to＋動詞の原形〉にして to revise とする。have との形のちがいに気をつける。', [
        'get＋人＋to＋原形の形なので to revise を置く。',
        'get Ken revise という形にはしない。get のときは to が必要。',
        'get Ken revising という形はふつう使わない。',
        'get Ken revised では「ケンが見直される」という意味になってしまう。',
      ]],
      ['verbForm', '被害を表す have＋物＋過去分詞', 'I had my bag ___ on the train yesterday.', ['stolen', 'steal', 'stealing', 'to steal'], 'stolen', '私は昨日、電車でかばんをぬすまれました。', 'have＋物＋過去分詞は「〜してもらう」だけでなく「〜される」という被害も表す。かばんは stolen と過去分詞にする。', [
        'かばんは「ぬすまれる」側なので過去分詞 stolen を置く。',
        'steal では「かばんがぬすむ」となり、意味が通らない。',
        'stealing でもかばんが行う側になってしまう。',
        'have＋物＋to do という形は使わない。物には過去分詞を置く。',
      ]],
    ],
  },
  {
    unit: 'gref_2_gerundidiom',
    order: [
      ['It is no use＋動詞ing', 'It is no use crying over the past.', '過ぎたことを嘆いてもむだです。', 'It is no use＋動詞ing で「〜してもむだだ」という決まった言い方になる。'],
      ['on＋動詞ing で「〜するとすぐに」', 'On arriving at the station, I called my mother.', '駅に着くとすぐ、私は母に電話しました。', 'on＋動詞ing で「〜するとすぐに」。前置詞 on のあとなので動名詞にする。'],
      ['be worth＋動詞ing', 'This old novel is worth reading twice.', 'この古い小説は二度読む価値があります。', 'be worth＋動詞ing で「〜する価値がある」。to＋原形は続けない。'],
    ],
    usage: [
      ['setPhrase', 'There is no＋動詞ing', 'There is no ___ that the plan has many risks.', ['denying', 'deny', 'to deny', 'denied'], 'denying', 'その計画に多くの危険があることは否定できません。', 'There is no＋動詞ing で「〜することはできない」という決まった言い方になる。ここは denying を置く。', [
        'There is no＋動詞ing の形なので denying を置く。',
        'There is no deny という形はない。動名詞にする。',
        'There is no to deny という形もない。',
        'denied は過去分詞で、この決まった言い方には入らない。',
      ]],
      ['verbForm', '動名詞の意味上の主語', 'Do you mind ___ opening the window?', ['my', 'me to', 'I', 'for me'], 'my', '私が窓を開けてもかまいませんか。', '動名詞の動作をする人を示すときは、所有格 my（または目的格）を動名詞の前に置く。', [
        '動名詞の前に所有格 my を置いて「私が開けること」を表す。',
        'mind me to open という形はない。mind のあとは動名詞にする。',
        'I は主語に使う形で、動名詞の前には置けない。',
        'for me は不定詞の動作主を示す形で、動名詞の前には置かない。',
      ]],
      ['verbForm', 'worth のあとは動名詞', 'This museum is worth ___ at least once.', ['visiting', 'to visit', 'visit', 'visited'], 'visiting', 'この博物館は少なくとも一度は訪れる価値があります。', 'be worth＋動詞ing で「〜する価値がある」。ここは visiting とし、to＋原形は使わない。', [
        'be worth のあとは動名詞なので visiting を置く。',
        'worth to visit という形にはしない。',
        'worth visit と原形を置くこともできない。',
        'visited は過去分詞で、worth のあとには置けない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_partconst',
    order: [
      ['受け身の意味は過去分詞で始める', 'Seen from the hill, the town looks peaceful.', '丘から見ると、その町は平和に見えます。', '町は「見られる」側なので、分詞構文を過去分詞 Seen で始める。Being はふつう省く。'],
      ['否定は Not を分詞の前に', 'Not having enough time, we skipped the last item.', '時間が足りなかったので、私たちは最後の項目を省きました。', '分詞構文の否定は not を分詞の前に置く。having not の語順にはしない。'],
    ],
    usage: [
      ['adjPrep', 'いっぱいだは be filled with', 'The hall was ___ with people waiting for the concert.', ['filled', 'full', 'covered', 'made'], 'filled', 'ホールはコンサートを待つ人でいっぱいでした。', 'be filled with 〜 で「〜でいっぱいだ」。形容詞 full は be full of 〜 の形になる。', [
        'be filled with 〜 で「〜でいっぱいだ」。with のあとに中身を置く。',
        'full は be full of 〜 の形で使い、with とは組にしない。',
        'be covered with 〜 は「〜でおおわれている」で、中がいっぱいという意味にならない。',
        'be made with 〜 は料理の材料を並べる言い方になる。',
      ]],
      ['verbNoun', '黙っているは keep silent', 'Not knowing what to answer, he ___ silent.', ['kept', 'held', 'made', 'took'], 'kept', '何と答えればよいか分からず、彼は黙っていました。', 'keep＋形容詞で「〜の状態を保つ」。keep silent で「黙っている」となる。過去の文なので kept にする。', [
        'keep silent で「黙っている」。状態を保つことを keep で表す。',
        'hold silent という結び付きはない。',
        'make silent では「静かにさせる」となり、目的語が必要になる。',
        'take silent という結び付きはない。',
      ]],
      ['phrasal', '書きとめるは write down', 'Having ___ down the address, he left the office.', ['written', 'spoken', 'said', 'told'], 'written', '住所を書きとめてから、彼は事務所を出ました。', 'write down 〜 で「〜を書きとめる」という決まった結び付きになる。Having のあとなので過去分詞 written にする。', [
        'write down で「書きとめる」。紙に記すことを表す。',
        'speak down という結び付きはない。',
        'say down という結び付きもない。',
        'tell down という結び付きもない。',
      ]],
    ],
    choice: [
      ['受け身なら過去分詞で始める', '___ in easy English, the book is popular with students.', ['Written', 'Writing', 'To write', 'Write'], 'Written', 'やさしい英語で書かれているので、その本は学生に人気です。', '主語が動作を受ける側のときは、分詞構文を過去分詞で始める。本は「書かれる」側なので Written になる。', [
        '本は書かれる側なので、過去分詞 Written で始める。',
        'Writing では本が自分で書いていることになってしまう。',
        'To write は「書くために」となり、この文の流れに合わない。',
        'Write と原形で始めると命令文になってしまう。',
      ]],
      ['否定は Not＋分詞', '___ knowing the answer, he stayed quiet.', ['Not', 'No', 'Don’t', 'Never to'], 'Not', '答えを知らなかったので、彼は黙っていました。', '分詞構文を打ち消すときは、not を分詞のすぐ前に置く。knowing not の語順にはしない。', [
        '分詞の前に Not を置いて「〜しないので」を表す。',
        'No は名詞の前に置く語で、分詞を打ち消す働きはない。',
        'Don’t は命令文を打ち消す語で、分詞構文には使えない。',
        'Never to knowing という形はない。',
      ]],
      ['付帯状況の with＋名詞＋分詞', 'He listened to the radio with his eyes ___.', ['closed', 'closing', 'close', 'to close'], 'closed', '彼は目を閉じたままラジオを聞いていました。', 'with＋名詞＋分詞で「〜を…した状態で」。目は「閉じられる」側なので過去分詞 closed にする。', [
        '目は閉じられる側なので、過去分詞 closed を置く。',
        'closing では目が何かを閉じていることになってしまう。',
        'close は原形・形容詞で、この形には入らない。',
        'to close は「閉じるために」となり、状態を表さない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_what',
    order: [
      ['what 節が主語になる', 'What he said at the meeting surprised everyone.', '彼が会議で言ったことは、みんなを驚かせました。', 'What he said が「彼が言ったこと」という主語のまとまりになる。動詞は単数に合わせる。'],
      ['what 節が補語になる', 'What this town needs is a larger hospital.', 'この町が必要としているのは、もっと大きな病院です。', 'What this town needs を主語のまとまりにし、is のあとに答えを置く。'],
      ['what is called で「いわゆる」', 'He is what is called a born leader.', '彼はいわゆる生まれながらの指導者です。', 'what is called 〜 で「いわゆる〜」という決まった言い方になる。'],
    ],
    usage: [
      ['setPhrase', 'AとBの関係は A is to B what C is to D', 'Exercise is to the body ___ study is to the mind.', ['what', 'that', 'as', 'which'], 'what', '運動と体の関係は、勉強と心の関係と同じです。', 'A is to B what C is to D で「AのBに対する関係は、CのDに対する関係と同じ」を表す。', [
        'A is to B what C is to D は決まった言い方で、what を使う。',
        'that ではこの決まった言い方にならない。',
        'as を使うと別の形になり、この決まった言い方にはならない。',
        'which は前に先行詞が必要で、この形には入らない。',
      ]],
      ['confusable', '解決策は solution', 'What this team needs now is a practical ___.', ['solution', 'question', 'problem', 'trouble'], 'solution', 'このチームが今必要としているのは、実際に使える解決策です。', 'solution は「解決策」。問題そのものを指す problem・trouble と使い分ける。', [
        'solution は問題を解く方法を指す。a practical solution で「実際に使える解決策」となる。',
        'question は「問い」で、解決する方法を表さない。',
        'problem は「問題」そのもので、解決策を表さない。',
        'trouble は「困りごと」で、解決策を表さない。',
      ]],
      ['setPhrase', 'いわゆるは what is called', 'She is what is ___ a born teacher.', ['called', 'said', 'told', 'spoken'], 'called', '彼女はいわゆる生まれながらの教師です。', 'what is called 〜 で「いわゆる〜」という決まった言い方になる。', [
        'what is called 〜 で「いわゆる〜」。まとまりで覚える。',
        'what is said 〜 という決まった言い方はない。',
        'what is told 〜 という言い方もない。',
        'what is spoken 〜 という言い方もない。',
      ]],
    ],
    choice: [
      ['先行詞がなければ what', '___ he said at the meeting surprised us all.', ['What', 'That', 'Which', 'The thing what'], 'What', '彼が会議で言ったことは、私たち全員を驚かせました。', '先行詞がなく「〜したこと」をまとめて主語にするときは what を使う。', [
        '先行詞がないので、先行詞をふくむ what を使って主語のまとまりを作る。',
        'That he said 〜 では say の目的語が足りず、文として成り立たない。',
        'Which は前に先行詞が必要で、文の先頭には置けない。',
        'The thing what と重ねる言い方はしない。',
      ]],
      ['what 節の動詞は単数に合わせる', 'What we need now ___ more time.', ['is', 'are', 'were', 'have'], 'is', '私たちが今必要としているのは、もっと多くの時間です。', 'what 節は1つの事がらを表すので、続く動詞は単数に合わせて is にする。', [
        'What we need now は1つの事がらなので、動詞は is にする。',
        'are は複数の主語に使う形で、what 節には合わない。',
        'were も複数の主語に使う形で、今のことにも合わない。',
        'have は「持っている」を表す動詞で、ここでは主語と答えを結べない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_whose',
    order: [
      ['whose＋名詞で持ち主を表す', 'I met a man whose car was stolen last night.', '私は昨夜、車をぬすまれた男性に会いました。', 'whose＋名詞で「その人の〜」を表す。whose のあとに冠詞のない名詞を続ける。'],
      ['物にも whose を使える', 'We visited a school whose gym was built last year.', '私たちは、体育館が昨年建てられた学校を訪ねました。', 'whose は物にも使える。whose gym で「その学校の体育館」を表す。'],
      ['whose のあとに冠詞は置かない', 'He is a painter whose works hang in this museum.', '彼は作品がこの美術館にかかっている画家です。', 'whose のすぐ後ろには冠詞を付けずに名詞を置く。whose the works とはしない。'],
    ],
    usage: [
      ['confusable', '物をぬすむは steal', 'I met a woman whose bicycle was ___ last week.', ['stolen', 'robbed', 'kept', 'held'], 'stolen', '私は先週、自転車をぬすまれた女性に会いました。', 'steal は物を目的語に取り「物をぬすむ」。rob は人や場所を目的語に取る。完了形・受け身の形なので過去分詞 stolen にする。', [
        'steal は物をぬすむことを表す。The bicycle was stolen. と受け身で使える。',
        'rob は人や場所を目的語に取り、She was robbed of her bicycle. の形になる。',
        'keep は「保つ」で、ぬすむ意味にならない。',
        'hold は「つかむ」で、ぬすむ意味にならない。',
      ]],
      ['verbNoun', 'コンテストで優勝するは win the contest', 'We met a student whose essay ___ the contest.', ['won', 'beat', 'defeated', 'fought'], 'won', '私たちは、作文がそのコンテストで優勝した生徒に会いました。', 'win は賞や試合を目的語に取る。相手を負かす beat・defeat と使い分ける。過去の文なので won にする。', [
        'win the contest で「コンテストで優勝する」。賞や試合には win を使う。',
        'beat は「（相手を）負かす」で、コンテストそのものを目的語にしない。',
        'defeat も「（相手を）打ち負かす」で、コンテストを目的語にしない。',
        'fight は「戦う」で、優勝する意味にならない。',
      ]],
      ['confusable', '本が読まれるは be read', 'She is a writer whose novels are ___ all over the world.', ['read', 'looked', 'watched', 'heard'], 'read', '彼女は小説が世界中で読まれている作家です。', '本や文章を読むことは read で表す。目で見る look・watch と使い分ける。', [
        'read は文字を読むことを表す。小説には read を使う。',
        'look は「目を向ける」で、look at 〜 の形にする。',
        'watch は動いている物をじっと見ることを表し、本には使わない。',
        'hear は「聞こえる」で、本を読む意味にならない。',
      ]],
    ],
    choice: [
      ['後ろに名詞があれば whose', 'I met a man ___ car was stolen last week.', ['whose', 'who', 'which', 'whom'], 'whose', '私は先週、車をぬすまれた男性に会いました。', 'whose のあとには名詞が続き、「その人の〜」という持ち主の関係を表す。', [
        '後ろに名詞 car が続き、「その男性の車」という関係になるので whose を使う。',
        'who のあとには動詞が続く。名詞が続くこの文には合わない。',
        'which のあとにも名詞だけを続けることはできない。',
        'whom は目的格で、後ろに名詞を続ける形にはならない。',
      ]],
      ['whose のあとに冠詞は置かない', 'She is a writer whose ___ are popular in Asia.', ['novels', 'the novels', 'a novels', 'novel’s'], 'novels', '彼女は小説がアジアで人気のある作家です。', 'whose 自体が「その人の」を表すので、後ろの名詞 novels に the や a を付けない。', [
        'whose novels で「その作家の小説」。冠詞は付けない。',
        'whose the novels とは言わない。whose がすでに「その人の」を表す。',
        'a novels は冠詞と複数形が合わず、形として成り立たない。',
        'novel’s は「小説の」を表す形で、主語としてそのまま置けない。',
      ]],
      ['人にも物にも使える whose', 'We met an engineer ___ design won the prize.', ['whose', 'which', 'that', 'what'], 'whose', '私たちは、設計が賞をとった技術者に会いました。', 'whose は先行詞が人でも物でも使える。後ろに名詞が続くのが目印になる。', [
        '後ろに名詞 design が続くので whose を使う。',
        'which のあとに名詞だけを続けることはできない。',
        'that のあとにも名詞だけを続けることはできない。',
        'what は先行詞をふくむ語なので、an engineer のあとには置けない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_relapp',
    order: [
      ['数量＋of whom', 'She has two daughters, both of whom are nurses.', '彼女には娘が2人いて、2人とも看護師です。', 'of の後ろで人を受けるので whom を使う。both of whom で1つの文としてつながる。'],
      ['数量＋of which', 'They offered four routes, none of which was safe.', '彼らは4つの道を示しましたが、どれも安全ではありませんでした。', '物を受けるので of which を使う。none of which は単数として扱い、動詞は was になる。'],
      ['most of whom で多数を表す', 'The club has forty members, most of whom are students.', 'その部には40人の部員がいて、そのほとんどは学生です。', 'most of whom で「そのほとんどの人」を表し、前の文に説明を付け足す。'],
    ],
    usage: [
      ['verbNoun', '論文を発表するは publish a paper', 'He has ___ six papers, two of which won awards.', ['published', 'announced', 'declared', 'reported'], 'published', '彼は6本の論文を発表し、そのうち2本は賞をとりました。', 'publish a paper で「論文を発表する」。本や論文を世に出すことを publish で表す。完了形・受け身の形なので過去分詞 published にする。', [
        'publish a paper で「論文を発表する」。書いたものを世に出すことを表す。',
        'announce は「（知らせを）公表する」で、論文そのものには使わない。',
        'declare は「宣言する」で、論文を世に出す意味にならない。',
        'report は「報告する」で、論文を出版する意味にならない。',
      ]],
      ['verbForm', 'attend は前置詞を置かない', 'Ten researchers ___ the meeting, three of whom came from abroad.', ['attended', 'participated', 'arrived', 'discussed'], 'attended', '10人の研究者が会議に出席し、そのうち3人は海外から来ていました。', 'attend は目的語を直接置く動詞。participate は participate in 〜 の形になる。過去の文なので attended にする。', [
        'attend the meeting で「会議に出席する」。attend は前置詞を置かずに目的語を取る。',
        'participate は participate in the meeting のように in が必要になる。',
        'arrive は arrive at the meeting のように前置詞が必要になる。',
        'discuss the meeting は「その会議について話し合う」となり、出席した意味にならない。',
      ]],
      ['verbForm', 'discuss は about を置かない', 'We ___ four plans, none of which was practical.', ['discussed', 'talked', 'spoke', 'said'], 'discussed', '私たちは4つの計画を話し合いましたが、どれも実際的ではありませんでした。', 'discuss は目的語を直接置く動詞。talk・speak は about や to が必要になる。過去の文なので discussed にする。', [
        'discuss four plans で「4つの計画を話し合う」。discuss のあとに about は置かない。',
        'talk は talk about 〜 の形にする。',
        'speak も speak about 〜 の形にする。',
        'say は言う内容を目的語に取る語で、話し合う意味にならない。',
      ]],
    ],
    choice: [
      ['them ではなく whom', 'Twelve teachers attended, four of ___ were from abroad.', ['whom', 'them', 'who', 'they'], 'whom', '12人の教師が出席し、そのうち4人は海外から来ていました。', 'コンマだけで文を2つつなぐことはできないので、them ではなく関係代名詞 whom を使う。', [
        'of の後ろで人を受けるので whom を使い、1つの文の中でつなぐ。',
        'them を使うと、つなぐ語のないまま文が2つ並んでしまう。',
        '前置詞 of の後ろに who は置けない。目的格の whom にする。',
        'they は主語に使う形で、of の後ろには置けない。',
      ]],
      ['物なら of which', 'She bought five books, two of ___ were about science.', ['which', 'them', 'whom', 'what'], 'which', '彼女は5冊の本を買い、そのうち2冊は科学についての本でした。', '物を受けるときは of which を使う。人を受ける of whom と使い分ける。', [
        '先行詞が本なので、of の後ろは which を使う。',
        'them を使うと、つなぐ語のないまま文が2つ並んでしまう。',
        'whom は人を受ける語で、books には使えない。',
        'what は先行詞をふくむ語なので、この形には入らない。',
      ]],
      ['none of which は単数扱い', 'We reviewed three plans, none of which ___ realistic.', ['was', 'being', 'be', 'to be'], 'was', '私たちは3つの計画を検討しましたが、どれも現実的ではありませんでした。', 'none of 〜 は「どれも〜ない」を表し、かたい書き言葉では単数として扱うので was にする。会話では were と複数で受けることもある。', [
        'none of which が主語なので、時制のある動詞 was を続ける。かたい書き言葉では単数として扱う。',
        'being は ing 形で、主語 none of which を受ける動詞にならない。',
        'be は原形のままでは、主語 none of which を受ける動詞にならない。',
        'to be は to＋原形で、主語 none of which を受ける動詞にならない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_subjunctive',
    order: [
      ['as if＋過去形', 'He acts as if he were the manager here.', '彼はまるでここの責任者であるかのようにふるまいます。', 'as if のあとを過去形にすると「まるで〜かのように」と事実とちがうことを表す。be動詞は were にする。'],
      ['It’s time＋過去形', 'It is time you went to bed.', 'もう寝る時間ですよ。', 'It is time のあとを過去形にすると「もう〜してよいころだ」という意味になる。'],
      ['But for＋名詞', 'But for her advice, we would have lost our way.', '彼女の助言がなかったら、私たちは道に迷っていたでしょう。', 'But for＋名詞で「〜がなかったら」を表し、後ろを would have＋過去分詞にする。'],
    ],
    usage: [
      ['confusable', '〜がなければは Without', '___ water, we could not live even a week.', ['Without', 'But', 'Except', 'Unless'], 'Without', '水がなければ、私たちは1週間も生きられないでしょう。', 'Without＋名詞で「〜がなければ」を表し、後ろを would / could＋原形にする。', [
        'Without＋名詞で「〜がなければ」を表す。But for に言いかえられる。',
        'But 1語では名詞を続けられない。But for の形にする。',
        'Except は「〜を除いて」で、仮定の条件を表さない。',
        'Unless のあとには〈主語＋動詞〉を置く。名詞だけは続けられない。',
      ]],
      ['setPhrase', '万一のときは should', 'If you ___ change your mind, please let me know.', ['should', 'would', 'could', 'might'], 'should', '万一考えが変わったら、知らせてください。', 'If＋主語＋should＋原形で「万一〜なら」と、起こりにくいことを表す。', [
        'If 〜 should＋原形で「万一〜なら」を表す。',
        'If 〜 would という形はふつう使わない。',
        'If 〜 could では「できるなら」となり、万一という意味にならない。',
        'If 〜 might という形もふつう使わない。',
      ]],
      ['setPhrase', 'まるで〜かのようには as if', 'She acts as ___ she were the owner here.', ['if', 'so', 'that', 'when'], 'if', '彼女はまるでここの持ち主であるかのようにふるまいます。', 'as if＋〈主語＋過去形〉で「まるで〜かのように」という決まった言い方になる。', [
        'as if 〜 で「まるで〜かのように」。as though にも置きかえられる。',
        'as so 〜 という言い方はない。',
        'as that 〜 という言い方もない。',
        'as when 〜 では「〜するときのように」となり、事実とちがう想像を表さない。',
      ]],
    ],
    choice: [
      ['I wish のあとの be動詞は were', 'I wish I ___ taller than my brother.', ['were', 'am', 'will be', 'have been'], 'were', '兄より背が高ければいいのに。', 'I wish のあとは今の事実とちがう想像なので、be動詞は主語に関係なく were にする。', [
        'I wish のあとは事実とちがう想像なので、be動詞は were にする。',
        'am と現在形にすると、事実とちがう想像を表す形にならない。',
        'will be はこれから先のことを表し、I wish のあとには置かない。',
        'have been は今までのつながりを表す形で、この想像には合わない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_subjpastperf',
    order: [
      ['If＋had＋過去分詞', 'If he had set off earlier, he would have caught the ferry.', 'もっと早く出発していたら、彼は船に間に合ったのに。', '過去の事実とちがう想像なので、If の中を had＋過去分詞、後ろを would have＋過去分詞にする。'],
      ['if を省くと倒置', 'Had we known about the storm, we would have stayed.', '嵐のことを知っていたら、私たちはとどまっていたのに。', 'if を省くと Had＋主語＋過去分詞 という語順になる。意味は If we had known 〜 と同じ。'],
    ],
    usage: [
      ['verbNoun', 'バスに間に合うは catch the bus', 'If he had left earlier, he would have ___ the bus.', ['caught', 'missed', 'lost', 'dropped'], 'caught', 'もっと早く出ていたら、彼はバスに間に合ったのに。', 'catch the bus で「バスに間に合う」。乗りそこなう miss と対にして覚える。完了形・受け身の形なので過去分詞 caught にする。', [
        'catch the bus で「バスに間に合う」。間に合うことを catch で表す。',
        'miss the bus は「バスに乗り遅れる」で、意味が逆になる。',
        'lose the bus という結び付きはない。',
        'drop the bus では意味が通らない。',
      ]],
      ['phrasal', '〜について知っているは know about', 'Had I known ___ the change, I would have waited.', ['about', 'to', 'for', 'with'], 'about', '変更を知っていたら、私は待っていたのに。', 'know about 〜 で「〜について知っている」。話題や事情は about で示す。', [
        'know about 〜 で「〜について知っている」。事情を about で示す。',
        'know to 〜 という結び付きはない。',
        'know for 〜 という結び付きもない。',
        'know with 〜 という結び付きもない。',
      ]],
      ['confusable', '試験に失敗するは fail', 'If I had not studied hard, I would have ___ the exam.', ['failed', 'missed', 'lost', 'dropped'], 'failed', '一生けんめい勉強していなかったら、私は試験に落ちていたでしょう。', 'fail the exam で「試験に落ちる」。受けられなかったことを表す miss と使い分ける。完了形・受け身の形なので過去分詞 failed にする。', [
        'fail the exam で「試験に落ちる」。合格できないことを fail で表す。',
        'miss the exam は「試験を受けそこなう」で、落ちた意味にならない。',
        'lose the exam という結び付きはない。',
        'drop the exam は「試験をやめる」という別の意味になる。',
      ]],
    ],
    choice: [
      ['過去の想像は had＋過去分詞', 'If I ___ the schedule, I would have arrived on time.', ['had known', 'knew', 'have known', 'would know'], 'had known', '予定を知っていたら、私は時間どおりに着いたのに。', '過去の事実とちがう想像では、If の中を had known と had＋過去分詞にする。', [
        '過去の事実とちがう想像なので、If の中は had known にする。',
        'knew は今の事実とちがう想像に使う形で、would have arrived とつり合わない。',
        'have known は今までのつながりを表す形で、この想像には合わない。',
        'If の中に would は置かない。',
      ]],
      ['帰結は would have＋過去分詞', 'If we had left earlier, we ___ the last bus.', ['would have caught', 'would catch', 'will catch', 'had caught'], 'would have caught', 'もっと早く出ていたら、私たちは最終バスに間に合ったのに。', '過去の事実とちがう想像の帰結は、would have caught と would have＋過去分詞にする。', [
        '過去の想像の帰結なので would have caught にする。',
        'would catch は今の事実とちがう想像の帰結で、had left とつり合わない。',
        'will catch は実際に起こることを表し、この想像には合わない。',
        'had caught は事実を述べる形で、想像の帰結にはならない。',
      ]],
      ['I wish＋had＋過去分詞', 'I wish I ___ harder for the exam.', ['had studied', 'studied', 'have studied', 'would study'], 'had studied', '試験のためにもっと勉強しておけばよかった。', 'I wish のあとを had studied と had＋過去分詞にすると「（過去に）〜だったらよかったのに」を表す。', [
        '過去のことを悔やんでいるので、had studied にする。',
        'studied は今の事実とちがう想像に使う形で、過去への後悔を表さない。',
        'have studied は今までのつながりを表す形で、I wish のあとには置かない。',
        'would study はこれからのことを表し、過去への後悔にならない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_nounclause',
    order: [
      ['whether 節が主語になる', 'Whether the new rule will work remains unclear.', '新しい規則がうまくいくかどうかは、はっきりしないままです。', 'whether のまとまりが主語になる。主語の位置では if を使わず whether にする。'],
      ['that 節を it で受ける', 'It is certain that he is honest.', '彼が正直なことは確かです。', '長い that 節を後ろに回し、主語の位置に形式主語 It を置く。'],
      ['疑問詞の名詞節が補語になる', 'The question is how we should measure progress.', '問題は、進み具合をどう測るかということです。', '疑問詞のまとまりが is のあとの補語になる。中は〈疑問詞＋主語＋動詞〉の順にする。'],
    ],
    usage: [
      ['confusable', '主語の位置は whether', '___ the project will continue remains undecided.', ['Whether', 'If', 'That', 'What'], 'Whether', 'その事業が続くかどうかは、まだ決まっていません。', '「〜かどうか」のまとまりを主語にするときは、if ではなく whether を使う。', [
        '主語の位置では whether を使い、「〜かどうか」を表す。',
        'if は「〜かどうか」を表せるが、主語の位置には置けない。',
        'That では「〜ということ」となり、不確かさを表せない。',
        'What は先行詞をふくむ語で、後ろの文がそろっているこの文には合わない。',
      ]],
      ['confusable', '前置詞のあとも whether', 'We talked about ___ we should postpone the event.', ['whether', 'if', 'that', 'what'], 'whether', '私たちはその行事を延期すべきかどうか話し合いました。', '前置詞の後ろで「〜かどうか」を表すときは whether を使う。if は置けない。', [
        '前置詞 about の後ろでは whether を使う。',
        'if は前置詞の後ろには置けない。',
        'that は「〜ということ」を表し、不確かさを表せない。',
        'what は後ろの文に足りない部分があるときに使う。ここではそろっている。',
      ]],
      ['verbNoun', '成功の度合いを測るは measure success', 'The question is how we should ___ success.', ['measure', 'count', 'weigh', 'number'], 'measure', '問題は、成功をどう測るかということです。', 'measure success で「成功の度合いを測る」。数や重さを数える count・weigh と使い分ける。', [
        'measure は大きさや度合いを測ることを表す。成功の度合いにも measure を使う。',
        'count は数を1つずつ数えることを表し、度合いには使わない。',
        'weigh は重さを量ることを表す。',
        'number は「番号をつける」で、度合いを測る意味にならない。',
      ]],
    ],
    choice: [
      ['名詞節の中は疑問文の語順にしない', 'I know ___ at the meeting.', ['what he said', 'what did he say', 'what said he', 'that he said'], 'what he said', '私は彼が会議で言ったことを知っています。', '疑問詞で始まる名詞節の中は〈疑問詞＋主語＋動詞〉の順にして what he said とする。did は使わない。', [
        '疑問詞のあとを〈主語＋動詞〉にして what he said とする。',
        'what did he say は疑問文の語順で、名詞節では使わない。',
        'what said he という語順はない。',
        'that he said では say の目的語が足りず、文として成り立たない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_formalobj',
    order: [
      ['find it＋補語＋to …', 'Many students find it difficult to evaluate online sources.', '多くの学生は、ネット上の情報を見きわめるのが難しいと感じています。', '本当の目的語 to＋原形が長いので、目的語の位置に it を置いて後ろに回す。'],
      ['〜することにしているは make it a rule to', 'I make it a rule to walk for thirty minutes every day.', '私は毎日30分歩くことにしています。', 'make it a rule to＋原形で「〜することにしている」という決まった言い方になる。'],
    ],
    usage: [
      ['setPhrase', '形式目的語の it を落とさない', 'I found ___ hard to follow his explanation.', ['it', 'that', 'this', 'what'], 'it', '彼の説明はついていきにくいと思いました。', 'SVOC の目的語が to＋原形で長いときは、目的語の位置に it を置いて後ろに回す。', [
        '目的語の位置に it を置き、本当の目的語 to follow 〜 を後ろに回す。',
        'that を目的語の位置に置くことはできない。',
        'this を置くと「これ」と別の物を指すことになり、後ろの to 〜 とつながらない。',
        'what は先行詞をふくむ語で、この位置には置けない。',
      ]],
      ['setPhrase', '〜しやすくするは make it easy to', 'The new map made ___ easy to find the entrance.', ['it', 'that', 'them', 'this'], 'it', '新しい地図のおかげで、入口を見つけるのが簡単になりました。', 'make＋it＋補語＋to＋原形で「〜するのを…にする」。it が後ろの to 〜 を指す。', [
        'it を目的語の位置に置き、後ろの to find 〜 を指させる。',
        'that を目的語の位置に置いて後ろの to 〜 を指すことはできない。',
        'them では複数の何かを指すことになり、後ろの to 〜 とつながらない。',
        'this も別の物を指すことになり、後ろの to 〜 を受けられない。',
      ]],
      ['setPhrase', '当然と思うは take it for granted that', 'We took ___ for granted that the train would be on time.', ['it', 'that', 'this', 'them'], 'it', '私たちは電車が時間どおりだと当然のように思っていました。', 'take it for granted that 〜 で「〜を当然のことと思う」という決まった言い方になる。', [
        'take it for granted that 〜 は決まった言い方で、it を置く。',
        'take that for granted that 〜 とは言わない。',
        'this を置くとこの決まった言い方にならない。',
        'them を置くと複数の何かを指すことになり、後ろの that 節を受けられない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_inanimate',
    order: [
      ['prevent＋人＋from＋動詞ing', 'The heavy snow prevented us from leaving the village.', '大雪のせいで、私たちはその村を出られませんでした。', '原因となる物を主語にし、prevent＋人＋from＋動詞ing で「〜のせいで…できない」を表す。'],
      ['enable＋人＋to＋原形', 'This map will enable you to find the shortest route.', 'この地図を使えば、いちばん短い道を見つけられます。', 'enable＋人＋to＋動詞の原形で「〜のおかげで…できる」を表す。'],
      ['remind＋人＋of＋名詞', 'This picture reminds me of my childhood.', 'この写真を見ると、私は子どものころを思い出します。', 'remind＋人＋of＋名詞で「〜に…を思い出させる」。物を主語にして訳は「〜を見ると思い出す」とする。'],
    ],
    usage: [
      ['verbForm', 'enable のあとは to＋原形', 'The new system will enable the staff ___ the data quickly.', ['to check', 'checking', 'check', 'for checking'], 'to check', '新しい仕組みのおかげで、職員はすばやくデータを確認できるようになります。', 'enable＋人＋to＋動詞の原形の形にして to check とする。動名詞は続けない。', [
        'enable＋人＋to＋原形の形なので to check を置く。',
        'enable the staff checking という形はない。',
        'enable the staff check と原形だけを置くこともできない。',
        'for checking という形はこの動詞では使わない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_speech',
    order: [
      ['tell＋人＋that 節', 'He told me that he was tired that day.', '彼はその日は疲れていると私に言いました。', 'tell は〈人＋内容〉の順に置く。伝える側に合わせて時制を1つ前にずらす。'],
      ['ask＋人＋if 節', 'She asked me if I was free the next day.', '彼女は私に翌日ひまかどうかたずねました。', 'Yes / No でたずねた内容は ask＋人＋if / whether＋〈主語＋動詞〉で伝える。'],
      ['tell＋人＋to＋原形', 'The teacher told us to be quiet in the library.', '先生は私たちに図書館では静かにするように言いました。', '命令の内容を伝えるときは tell＋人＋to＋動詞の原形にする。'],
    ],
    usage: [
      ['confusable', '人を続けるのは tell', 'He ___ me that he was tired.', ['told', 'said', 'spoke', 'talked'], 'told', '彼は疲れていると私に言いました。', 'tell は後ろに人を直接置けるので told me とする。say は人を直接置けず、said to me とする必要がある。', [
        'tell＋人＋that 節 の形なので told を置く。',
        'said me という形にはしない。say を使うなら said to me とする。',
        'spoke me という形はない。speak は spoke to me とする。',
        'talked me という形もない。talk は talked to me とする。',
      ]],
      ['verbForm', 'たずねた内容は if でつなぐ', 'She asked me ___ I was free on Sunday.', ['if', 'that', 'what', 'which'], 'if', '彼女は私に日曜日はひまかどうかたずねました。', 'Yes / No でたずねた内容を伝えるときは if または whether でつなぐ。that は使わない。', [
        'ask＋人＋if 〜 で「〜かどうかたずねる」を表す。',
        'that は「〜ということ」を表し、たずねた内容をつなぐ形にはならない。',
        'what は後ろの文に足りない部分があるときに使う。ここではそろっている。',
        'which も後ろに足りない部分が必要で、この文には合わない。',
      ]],
      ['verbForm', 'warn＋人＋not to＋原形', 'The guard ___ us not to enter the room.', ['warned', 'said', 'spoke', 'talked'], 'warned', '警備員は私たちにその部屋へ入らないよう警告しました。', 'warn＋人＋not to＋原形 で「人に〜しないよう警告する」。say・speak・talk は人を直接置けない。過去の文なので warned にする。', [
        'warn＋人＋not to＋原形 の形にする。warn は人を直接後ろに置ける。',
        'say は人を直接置けず、〈人＋to＋原形〉も続かない。',
        'speak は speak to us の形で使う。',
        'talk も talk to us の形で使う。',
      ]],
    ],
    choice: [
      ['伝えるときは時制を1つ前に', 'She said that she ___ tired then.', ['was', 'is', 'will be', 'has been'], 'was', '彼女はそのとき疲れていると言いました。', '間接話法では、伝える側の時に合わせて中の動詞を1つ前にずらし was にする。', [
        '文の動詞 said が過去なので、中の動詞も過去形 was にする。',
        'is は今のことを表す形で、said とは時が合わない。',
        'will be はこれから先のことを表し、then とも合わない。',
        'has been は今までのつながりを表す形で、said とは時が合わない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_emphasis',
    order: [
      ['do＋原形で動詞を強める', 'I did lock the door this morning.', '私は今朝確かにドアにかぎをかけました。', '動詞を強めるときは do / does / did＋動詞の原形にする。did のあとは原形 lock にする。'],
      ['the very＋名詞', 'This is the very reason I opposed the plan.', 'これこそ私がその計画に反対した理由です。', 'the very＋名詞で「まさにその〜」と名詞を強める。the と名詞の間に very を置く。'],
      ['名詞＋itself で強める', 'The idea itself is good enough.', 'その考え自体は十分によいものです。', '名詞のすぐ後ろに itself を置くと「それ自体」と名詞を強められる。'],
    ],
    usage: [
      ['setPhrase', '名詞を強めるのは the very', 'This is the ___ book I have been looking for.', ['very', 'much', 'more', 'so'], 'very', 'これこそ私がずっと探していた本です。', 'the very＋名詞で「まさにその〜」と名詞を強める。much や more では名詞を強められない。', [
        'the very＋名詞で「まさにその〜」と名詞を強める。',
        'the much book という言い方はない。much は数えられない名詞の量に使う。',
        'the more book という言い方もない。more は比較級を作る語。',
        'the so book という言い方はない。so は形容詞・副詞を強める語。',
      ]],
      ['setPhrase', '主語を強める再帰代名詞', 'The president ___ answered the letter.', ['himself', 'him', 'his own', 'by him'], 'himself', '社長自身がその手紙に返事を書きました。', '主語のすぐ後ろに再帰代名詞 himself を置くと「〜自身が」と主語を強められる。', [
        '主語 The president を強めるので himself を置く。',
        'him は目的格で、主語を強める働きはない。',
        'his own は名詞の前に置いて「彼自身の〜」を表す形で、ここでは合わない。',
        'by him は「彼によって」を表し、主語を強める形にはならない。',
      ]],
      ['setPhrase', 'いったいは on earth', 'What ___ earth are you doing here?', ['on', 'in', 'at', 'for'], 'on', 'あなたはいったいここで何をしているのですか。', '疑問詞のすぐ後ろに on earth を置くと「いったい」と問いを強める決まった言い方になる。', [
        'on earth で「いったい」。疑問詞のすぐ後ろに置いて問いを強める。',
        'in earth という結び付きはない。',
        'at earth という結び付きもない。',
        'for earth という結び付きもない。',
      ]],
    ],
    choice: [
      ['did のあとは原形', 'I did ___ someone leave the building.', ['see', 'saw', 'seen', 'seeing'], 'see', '私は確かにだれかが建物を出るのを見ました。', 'did＋動詞の原形で動詞を強める。did がすでに過去を表すので、動詞は原形 see にする。', [
        'did が過去を表すので、後ろの動詞は原形 see にする。',
        'did saw と過去形を重ねることはできない。',
        'seen は過去分詞で、did のあとには置けない。',
        'seeing は ing 形で、did のあとには置けない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_cleft',
    order: [
      ['It is 〜 that … で強める', 'It was in Paris that I first met her.', '私が初めて彼女に会ったのはパリでした。', '強めたい語句を It was と that の間にはさむ。場所を強めても where ではなく that を使う。'],
      ['疑問詞を強める形', 'What was it that caused the delay?', 'その遅れを引き起こしたのはいったい何ですか。', '疑問詞を強めるときは〈疑問詞＋is / was it that 〜?〉の語順にする。that のあとに残りの文を続ける。'],
    ],
    usage: [
      ['verbNoun', '怒りを招くは provoke anger', 'It was the sudden decision that ___ public anger.', ['provoked', 'solved', 'avoided', 'reduced'], 'provoked', '人々の怒りを招いたのは、その突然の決定でした。', 'provoke anger で「怒りを招く」。感情を引き起こすことを provoke で表す。過去の文なので provoked にする。', [
        'provoke anger で「怒りを招く」。強い感情を引き起こすことを表す。',
        'solve anger という結び付きはない。solve は問題を解くことを表す。',
        'avoid anger は「怒りを避ける」で、招く意味にならない。',
        'reduce anger は「怒りを減らす」で、招く意味にならない。',
      ]],
      ['confusable', '計画を変えるは change', 'It was the short message that ___ their plan.', ['changed', 'exchanged', 'turned', 'moved'], 'changed', '彼らの計画を変えたのは、その短いメッセージでした。', 'change＋名詞で「〜を変える」。取りかえる exchange と使い分ける。過去の文なので changed にする。', [
        'change their plan で「彼らの計画を変える」。中身を変えることを change で表す。',
        'exchange は「（物と物を）取りかえる」で、計画の中身を変える意味にならない。',
        'turn は「向きを変える」で、計画には使わない。',
        'move は「動かす」で、計画の中身を変える意味にならない。',
      ]],
      ['verbNoun', '原因となるは cause', 'What was it that ___ the trouble?', ['caused', 'solved', 'avoided', 'delayed'], 'caused', 'その問題を引き起こしたのはいったい何ですか。', 'cause＋名詞で「〜を引き起こす」。悪い出来事の原因になることを表す。過去の文なので caused にする。', [
        'cause the trouble で「問題を引き起こす」。原因になることを cause で表す。',
        'solve the trouble は「問題を解決する」で、引き起こす意味と逆になる。',
        'avoid the trouble は「問題を避ける」で、引き起こす意味にならない。',
        'delay the trouble では「問題を遅らせる」となり、引き起こす意味にならない。',
      ]],
    ],
    choice: [
      ['強調構文では that を使う', 'It was in Kyoto ___ I met my old friend.', ['that', 'where', 'which', 'when'], 'that', '私が旧友に会ったのは京都でした。', '強調構文では、強める語句が場所でも時でも that を使う。where や when は使わない。', [
        '強調構文は It is / was 〜 that … の形なので、that を使う。',
        '強調構文では、強めるのが場所でも where は使わない。',
        'which は名詞を説明する語で、in Kyoto という語句を受けることはできない。',
        '強調構文では、強めるのが時でも when は使わない。',
      ]],
      ['強調構文と形式主語を見分ける', 'It was the last email ___ changed their plan.', ['that', 'what', 'who', 'whose'], 'that', '彼らの計画を変えたのは、その最後のメールでした。', 'It is と that を取ってもとの文が成り立てば強調構文。強める語句が物なので that を使う。', [
        'It was と that を取ると The last email changed their plan. に戻る強調構文。',
        'what は先行詞をふくむ語で、前に the last email があるこの文には置けない。',
        'who は人を受ける語で、email には使えない。',
        'whose は後ろに名詞を続けて持ち主を表す語で、ここでは合わない。',
      ]],
      ['疑問詞の強調の語順', '___ was it that broke the window?', ['Who', 'Whose', 'Whom', 'What who'], 'Who', '窓を割ったのはいったいだれですか。', '疑問詞を強めるときは、疑問詞 Who を先頭に出して〈疑問詞＋was it that 〜?〉の語順にする。', [
        '人をたずねて強めるので、Who を先頭に置いて Who was it that 〜? とする。',
        'Whose のあとには名詞が必要で、この形には合わない。',
        'Whom は目的格で、broke の主語をたずねるこの文には合わない。',
        'What who という並べ方はない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_inversion',
    order: [
      ['So＋助動詞＋主語', 'My sister enjoys classical music, and so does my father.', '姉はクラシック音楽を楽しんでおり、父もそうです。', 'So＋助動詞＋主語 で「〜もそうだ」を表す。前の文が一般動詞なので does を使う。'],
      ['Only later＋助動詞＋主語', 'Only later did the team notice the mistake.', 'あとになって初めて、チームはその誤りに気づきました。', 'only をふくむ語句を前に出すと、後ろが〈助動詞＋主語＋動詞〉の順になる。'],
    ],
    usage: [
      ['confusable', '変化を目にするは see', 'Never have I ___ such a sudden change.', ['seen', 'looked', 'watched', 'heard'], 'seen', 'こんなに急な変化を目にしたことはありません。', '変化や出来事を目にすることは see で表す。look・watch と使い分ける。have のあとの完了形なので過去分詞 seen にする。', [
        'see は目に入ることを表す。see such a sudden change で「そんな変化を目にする」となる。',
        'look は「目を向ける」で、look at 〜 の形にする。',
        'watch は動いている物をじっと見ることを表し、変化そのものには使わない。',
        'hear は「聞こえる」で、目にする意味にならない。',
      ]],
      ['confusable', '（物価が）上がるは rise', 'Only after the war did prices ___ sharply.', ['rise', 'raise', 'arise', 'arouse'], 'rise', '戦後になって初めて、物価は急に上がりました。', 'rise は自分で上がることを表し、目的語を置かない。raise は「〜を上げる」で目的語が必要になる。', [
        'rise は「（ひとりでに）上がる」。目的語を置かずに使う。',
        'raise は「〜を上げる」で、後ろに目的語が必要になる。',
        'arise は「（問題などが）生じる」で、物価には使わない。',
        'arouse は「（感情を）かき立てる」で、目的語が必要になる。',
      ]],
      ['confusable', '横たわるは lie', 'Little did he know that danger ___ ahead.', ['lay', 'laid', 'lied', 'lain'], 'lay', '危険が前に待ち構えていることを、彼は少しも知りませんでした。', 'lie（横たわる・ある）の過去形は lay。「〜を置く」の lay（過去形 laid）と区別する。', [
        'lie の過去形は lay。danger lay ahead で「危険が前にあった」となる。',
        'laid は lay（〜を置く）の過去形で、目的語が必要になる。',
        'lied は lie（うそをつく）の過去形で、意味がちがう。',
        'lain は lie の過去分詞で、have と組にして使う。',
      ]],
    ],
    choice: [
      ['Never を前に出すと倒置', 'Never ___ seen such a beautiful garden.', ['have I', 'I have', 'did I have', 'I did'], 'have I', 'こんなに美しい庭は見たことがありません。', '否定の語句を文の先頭に出すと、後ろが〈助動詞＋主語〉の順になり have I とする。', [
        'Never を前に出したので、後ろを have I と倒置させる。',
        'Never I have という語順にはしない。否定の語句を前に出したら倒置する。',
        'did I have seen という形はない。完了形は have＋過去分詞で表す。',
        'I did のあとに seen は続けられない。',
      ]],
      ['否定に合わせるのは Neither', 'I cannot swim. — ___ can I.', ['Neither', 'So', 'Either', 'Also'], 'Neither', '私は泳げません。— 私もです。', '否定の内容に「私もそうだ」と合わせるときは Neither＋助動詞＋主語 にする。', [
        '前が否定の内容なので、Neither can I. で「私もできない」を表す。',
        'So can I. は「私もできる」となり、前の否定と合わない。',
        'Either は単独で文の先頭に置いて同意を表すことはできない。',
        'Also can I という語順はない。',
      ]],
      ['Only then のあとは助動詞＋主語', 'Only then ___ I realize my mistake.', ['did', 'do', 'was', 'had'], 'did', 'そのときになって初めて、私は自分の誤りに気づきました。', 'Only then を前に出したので、後ろを〈did＋主語＋動詞の原形〉にする。', [
        '過去のことなので did を置き、そのあとを〈主語＋原形〉にする。',
        'do は現在のことを表す形で、過去の場面には合わない。',
        'was のあとに動詞の原形 realize は続けられない。',
        'had のあとには過去分詞が必要で、原形 realize は続けられない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_partialneg',
    order: [
      ['not always で部分否定', 'Famous restaurants are not always better than small ones.', '有名な店が小さな店より必ずよいとは限りません。', 'not always で「いつも〜とは限らない」という部分否定になる。全部を打ち消すわけではない。'],
      ['Not everyone で部分否定', 'Not every student agreed with the new rule.', 'すべての生徒が新しい規則に賛成したわけではありません。', 'not と every を組にすると「すべての〜が…というわけではない」という部分否定になる。'],
      ['必ずしも〜ないは not necessarily', 'A high score does not necessarily indicate deep understanding.', '高い点数が必ずしも深い理解を示すとは限りません。', 'not necessarily で「必ずしも〜とは限らない」という部分否定を表す。'],
    ],
    usage: [
      ['confusable', '全部ではないは not all', '___ all of them agreed with the plan.', ['Not', 'No', 'None', 'Never'], 'Not', '彼ら全員がその計画に賛成したわけではありません。', 'not all で「全部が〜というわけではない」という部分否定になる。no・none は全部を打ち消す。', [
        'Not all of them で「全員が〜というわけではない」という部分否定になる。',
        'No all という言い方はない。No は名詞の前に直接置く。',
        'None of them agreed. なら「だれも賛成しなかった」という全否定になる。',
        'Never all という言い方はない。',
      ]],
      ['confusable', '全員が〜ないは None', '___ of them agreed with the plan.', ['None', 'Not', 'No', 'Neither'], 'None', '彼らのだれもその計画に賛成しませんでした。', 'none of 〜 で「〜のだれも…ない」という全否定を表す。部分否定の not all と区別する。', [
        'None of them で「だれも〜ない」という全否定になる。',
        'Not of them という言い方はない。',
        'No of them という言い方もない。No は名詞の前に直接置く。',
        'Neither は2人・2つのときに使う語で、3人以上には none を使う。',
      ]],
      ['confusable', '必ずしも〜ないは not necessarily', 'A high score does not ___ mean deep understanding.', ['necessarily', 'necessary', 'need', 'necessity'], 'necessarily', '高い点数が必ずしも深い理解を意味するとは限りません。', 'not necessarily＋動詞で「必ずしも〜とは限らない」を表す。necessarily は副詞。', [
        'necessarily は副詞で、not と組にして部分否定を作る。',
        'necessary は形容詞で、動詞 mean の前には置けない。',
        'need は動詞や助動詞で、この位置に置くと意味が通らない。',
        'necessity は名詞で、動詞の前には置けない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_conj',
    order: [
      ['in case で備えを表す', 'Take an umbrella in case it rains this afternoon.', '午後に雨が降るといけないので、かさを持っていきなさい。', 'in case＋〈主語＋動詞〉で「〜するといけないから」と備えを表す。中は未来のことでも現在形にする。'],
      ['now that で理由を表す', 'Now that you are here, let us begin the meeting.', 'あなたが来たので、会議を始めましょう。', 'now that＋〈主語＋動詞〉で「今や〜なので」と、状況が変わったことを理由にする。'],
      ['even though は事実の譲歩', 'Even though it was raining, they kept walking.', '雨が降っていたけれど、彼らは歩き続けました。', 'even though は実際にそうであることを認めたうえで「〜だけれど」を表す。'],
    ],
    usage: [
      ['confusable', 'たとえ〜でもは even if', '___ if it rains tomorrow, the game will be held.', ['Even', 'Only', 'As', 'So'], 'Even', 'たとえ明日雨が降っても、試合は行われます。', 'even if は「たとえ〜でも」と、まだ分からないことを仮に認める言い方になる。', [
        'even if で「たとえ〜でも」と、これから起こるか分からないことを仮に認める。',
        'only if は「〜の場合にかぎり」という別の意味になる。',
        'as if は「まるで〜かのように」という別の意味になる。',
        'so if という結び付きはない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_connadv',
    order: [
      ['セミコロン＋however', 'The sample was small; however, the results were consistent.', '標本は小さかったが、結果には一貫性がありました。', 'however は接続詞ではないので、2つの文をコンマだけでつながずセミコロンで区切り、後ろにコンマを置く。'],
      ['therefore で結果をつなぐ', 'The line was busy; therefore, we sent an email.', '電話が話し中だったので、私たちはメールを送りました。', 'therefore は「したがって」と結果を示す副詞。セミコロンで区切り、後ろにコンマを置く。'],
      ['moreover で付け加える', 'The plan is affordable; moreover, it can be carried out quickly.', 'その計画は費用が手ごろで、そのうえ早く実行できます。', 'moreover は「そのうえ」と内容を付け加える副詞。前の文とはセミコロンで区切る。'],
    ],
    usage: [
      ['confusable', 'したがっては therefore', 'The report was clear; ___, the board approved the budget.', ['therefore', 'however', 'otherwise', 'moreover'], 'therefore', '報告書は明快だった。したがって、理事会は予算を承認しました。', 'therefore は前の内容を受けて「したがって」と結果を示す。', [
        '報告書が明快だったことが理由になり、結果を示す therefore が合う。',
        'however は「しかし」と反対の内容を示す語で、前後がつながらない。',
        'otherwise は「そうしないと」を表し、前後の関係に合わない。',
        'moreover は「そのうえ」と内容を付け加える語で、結果を示さない。',
      ]],
      ['confusable', 'そうしないとは otherwise', 'Leave now; ___, you will miss the last bus.', ['otherwise', 'therefore', 'moreover', 'however'], 'otherwise', 'もう出発しなさい。そうしないと最終バスに乗り遅れますよ。', 'otherwise は「そうしないと」と、前の内容に従わなかった場合を示す。', [
        '前の指示に従わなかった場合を示すので otherwise が合う。',
        'therefore は結果を示す語で、「そうしないと」という意味にならない。',
        'moreover は内容を付け加える語で、ここでは前後がつながらない。',
        'however は反対の内容を示す語で、ここでは意味が通らない。',
      ]],
      ['setPhrase', '結果としては as a result', 'The road was closed; ___ a result, we took another route.', ['as', 'in', 'for', 'by'], 'as', '道路が閉鎖されていた。その結果、私たちは別の道を通りました。', 'as a result で「その結果」という決まった言い方になる。', [
        'as a result で「その結果」。前の内容を受けて結果を示す。',
        'in a result という言い方はない。',
        'for a result という言い方もない。',
        'by a result という言い方もない。',
      ]],
    ],
    choice: [
      ['コンマだけではつなげない', 'The room was small___ however, everyone found a seat.', [';', ',', ' and', ' but'], ';', '部屋は小さかったが、全員が席を見つけました。', 'however は副詞なので、2つの文をコンマだけでつなぐことはできない。セミコロン ; かピリオドで区切る。', [
        'however は副詞なので、前の文とはセミコロンで区切る。',
        'コンマだけで2つの文をつなぐことはできない。',
        'and however と重ねる言い方はしない。',
        'but however も意味が重なるので使わない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_comparison',
    order: [
      ['No other＋単数名詞で最上級を表す', 'No other river in Japan is as long as the Shinano.', '日本には信濃川ほど長い川はほかにありません。', 'No other＋単数名詞＋as 〜 as A で、最上級と同じ内容を表す。'],
      ['the＋比較級＋of the two', 'He is the taller of the two brothers.', '彼は2人の兄弟のうち背が高いほうです。', '2人のうちで比べるときは the＋比較級＋of the two にする。最上級は使わない。'],
      ['AというよりBは not so much A as B', 'He is not so much a scholar as a writer.', '彼は学者というよりむしろ作家です。', 'not so much A as B で「AというよりむしろB」を表す。'],
    ],
    usage: [
      ['confusable', '…ほど〜でないは less than', 'This problem is ___ difficult than it looks.', ['less', 'least', 'lesser', 'little'], 'less', 'この問題は見かけほど難しくありません。', 'less＋原級＋than 〜 で「…ほど〜でない」を表す。than と組にするのは比較級の less。', [
        'less difficult than 〜 で「〜ほど難しくない」を表す。',
        'least は最上級で、than とは組にならない。',
        'lesser は「重要度が低い」などを表す別の語で、この形では使わない。',
        'little は原級で、than とは組にならない。',
      ]],
      ['adjPrep', '〜に劣るは be inferior to', 'This method is not ___ to the old one in accuracy.', ['inferior', 'worse', 'lower', 'less'], 'inferior', 'この方法は正確さで古い方法に劣りません。', 'be inferior to 〜 で「〜に劣る」。比べる相手を than ではなく to で示す。', [
        'be inferior to 〜 で「〜に劣る」。比べる相手は to で示す。',
        'worse は than と組にする比較級で、to とは組にしない。',
        'lower も than と組にする比較級で、to とは組にしない。',
        'less も than と組にして使う語で、to とは組にしない。',
      ]],
      ['adjPrep', '〜に匹敵するは be equal to', 'No other student in this class is ___ to Ken in speed.', ['equal', 'same', 'similar', 'alike'], 'equal', 'このクラスでケンに速さで匹敵する生徒はほかにいません。', 'be equal to 〜 で「〜に匹敵する」。比べる相手を to で示す。', [
        'be equal to 〜 で「〜に匹敵する」。同じ程度であることを表す。',
        'same は the same as 〜 の形で使い、to とは組にしない。',
        'similar は be similar to 〜 で「似ている」を表し、匹敵する意味にはならない。',
        'alike は後ろに相手を置かず、They are alike. のように使う。',
      ]],
    ],
    choice: [
      ['No other＋単数名詞', 'No other ___ in this class is as fast as Ken.', ['student', 'students', 'a student', 'the students'], 'student', 'このクラスでケンほど足の速い生徒はほかにいません。', 'No other のあとの名詞は単数形 student にする。意味は最上級と同じになる。', [
        'No other のあとは単数形なので student を置く。',
        'No other students という複数形はこの形では使わない。',
        'No other a student という形はない。',
        'No other the students という形もない。',
      ]],
      ['2つのうちなら the＋比較級', 'She is ___ of the two sisters.', ['the taller', 'the tallest', 'taller', 'tallest'], 'the taller', '彼女は2人の姉妹のうち背が高いほうです。', '2つのうちで比べるときは the taller of the two のように the＋比較級にする。最上級にはしない。', [
        '2人のうちで比べるので the taller にする。the を付けるのを忘れない。',
        '2人のうちなので最上級 the tallest は使わない。',
        'of the two と組にするときは the を付けて the taller とする。',
        'tallest だけでは the も付かず、2人を比べる形にもならない。',
      ]],
    ],
  },
  {
    unit: 'gref_2_prep',
    order: [
      ['影響を与えるは have an effect on', 'Music has a strong effect on our mood.', '音楽は私たちの気分に強い影響を与えます。', 'have an effect on 〜 で「〜に影響を与える」。影響が及ぶ相手は on で示す。'],
      ['get over＋名詞', 'It took him a long time to get over the illness.', '彼がその病気から回復するには長い時間がかかりました。', 'get over 〜 で「〜を乗りこえる・（病気から）回復する」という決まった組み合わせになる。'],
      ['according to＋名詞', 'According to the report, the number of visitors increased.', 'その報告書によると、訪問者の数は増えました。', 'according to＋名詞で「〜によると」。出どころを示す決まった言い方になる。'],
    ],
    usage: [
      ['verbForm', '区別するは distinguish A from B', 'We must distinguish rumors ___ facts.', ['from', 'with', 'to', 'for'], 'from', '私たちはうわさと事実を区別しなければなりません。', 'distinguish A from B で「AとBを区別する」という決まった組み合わせになる。', [
        'distinguish A from B で「AをBと区別する」を表す。',
        'distinguish A with B という結び付きはない。',
        'distinguish A to B という結び付きもない。',
        'distinguish A for B という結び付きもない。',
      ]],
      ['noun', '名詞化した動詞は of でつなぐ', 'The cancellation ___ the concert disappointed many fans.', ['of', 'for', 'to', 'about'], 'of', 'コンサートの中止は多くのファンを落胆させました。', 'cancel を名詞にした cancellation は、対象を of でつなぐ。動詞のときの語順とはちがう。', [
        '名詞 cancellation は、何を中止したかを of でつなぐ。',
        'for は目的や相手を表す語で、中止した対象を示せない。',
        'to は行き先や相手を表す語で、中止した対象を示せない。',
        'about は「〜について」で、中止した対象を示す形にならない。',
      ]],
    ],
    choice: [
      ['負担をかけるは place a burden on', 'Rising prices place a heavy burden ___ families with small children.', ['on', 'at', 'from', 'by'], 'on', '物価の上昇は、小さな子どものいる家庭に重い負担をかけています。', 'place a burden on 〜 で「〜に負担をかける」。重さがのしかかる相手は on で示す。', [
        'place a burden on 〜 で「〜に負担をかける」。のしかかる相手は on で示す。',
        'burden at という組み合わせはない。',
        'burden from では負担がかかる相手を表せない。',
        'burden by では負担がかかる相手を表せない。',
      ]],
      ['悪い影響は have a bad effect on', 'Lack of sleep can have a bad effect ___ your health.', ['on', 'in', 'at', 'from'], 'on', '睡眠不足は健康に悪い影響を与えることがあります。', 'have a bad effect on 〜 で「〜に悪い影響を与える」。影響が及ぶ相手は on で示し、bad のような形容詞は effect の前に置く。', [
        'have an effect on 〜 で「〜に影響を与える」。影響が及ぶ相手は on で示す。',
        'effect in では影響が及ぶ相手を表せない。',
        'effect at という組み合わせはない。',
        'effect from は影響の出どころを表し、健康が影響を受ける意味にならない。',
      ]],
      ['〜しだいだは depend on', 'Whether we go hiking tomorrow depends ___ the weather.', ['on', 'in', 'at', 'for'], 'on', '明日ハイキングに行くかどうかは天気しだいです。', 'depend on 〜 で「〜しだいだ・〜に頼る」。何で決まるかは on で示す。', [
        'depend on 〜 で「〜しだいだ」。天気で決まることを表す。',
        'depend in という組み合わせはない。',
        'depend at という組み合わせもない。',
        'depend for という組み合わせもない。',
      ]],
      ['割合を占めるは account for', 'Young people account ___ about half of the city’s population.', ['for', 'to', 'of', 'on'], 'for', '若い人たちが市の人口のおよそ半分を占めています。', 'account for 〜 で「〜（の割合）を占める・〜を説明する」。後ろは for と決まっている。', [
        'account for 〜 で「〜の割合を占める」。人口の半分を占める意味に合う。',
        'account to という組み合わせはない。',
        'account of は名詞 account の後ろに付く形で、動詞の account には使わない。',
        'account on という組み合わせはない。',
      ]],
      ['病気から立ち直るは get over', 'She finally got ___ her cold and went back to school.', ['over', 'off', 'from', 'of'], 'over', '彼女はやっとかぜが治って、学校にもどりました。', 'get over 〜 で「〜から立ち直る・（病気が）治る」。乗りこえるイメージの over を使う。', [
        'get over 〜 で「（病気）から立ち直る」。かぜが治った意味に合う。',
        'get off は「（乗り物）から降りる」で、かぜには使わない。',
        'get from 〜 では立ち直る意味にならない。',
        'get of という組み合わせはない。',
      ]],
      ['経験するは go through', 'Many people went ___ hard times after the earthquake.', ['through', 'at', 'among', 'of'], 'through', '地震のあと、多くの人がつらい時期を経験しました。', 'go through 〜 で「（つらいこと）を経験する」。中を通りぬけるイメージの through を使う。', [
        'go through 〜 で「〜を経験する」。つらい時期を通りぬける意味に合う。',
        'go at という言い方では、つらい時期を経験する意味にならない。',
        'among は3つ以上の中に使い、つらい時期を経験する意味にならない。',
        'go of という組み合わせはない。',
      ]],
      ['〜に加えては in addition to', 'In addition ___ English, she speaks French and Chinese.', ['to', 'for', 'with', 'of'], 'to', '英語に加えて、彼女はフランス語と中国語を話します。', 'in addition to 〜 で「〜に加えて」。addition の後ろは to と決まっている。', [
        'in addition to 〜 で「〜に加えて」。後ろは to と決まっている。',
        'in addition for という言い方はしない。',
        'in addition with という言い方もしない。',
        'in addition of という言い方もしない。',
      ]],
      ['少なくともは at least', 'You should sleep ___ least seven hours a night.', ['at', 'in', 'on', 'by'], 'at', '一晩に少なくとも7時間は眠るべきです。', 'at least で「少なくとも」。least の前は at と決まっている。', [
        'at least で「少なくとも」。least の前は at と決まっている。',
        'in least という言い方はしない。',
        'on least という言い方もしない。',
        'by least という言い方もしない。',
      ]],
      ['一方ではは on the other hand', 'The plan is cheap. ___ the other hand, it will take a long time.', ['On', 'In', 'At', 'By'], 'On', 'その計画は費用が安い。一方で、長い時間がかかります。', 'On the other hand で「一方で」。前の文と反対の面を述べるときに使い、前置詞は on と決まっている。文の初めなので On と大文字にする。', [
        'on the other hand で「一方で」。反対の面を述べる言い方に合う。',
        'in the other hand という言い方はしない。',
        'at the other hand という言い方もしない。',
        'by the other hand という言い方もしない。',
      ]],
      ['〜にもかかわらずは in spite of', 'In spite ___ his injury, he finished the race.', ['of', 'from', 'to', 'with'], 'of', 'けがをしていたにもかかわらず、彼はレースを走りきりました。', 'in spite of 〜 で「〜にもかかわらず」。spite の後ろは of と決まっている。', [
        'in spite of 〜 で「〜にもかかわらず」。後ろは of と決まっている。',
        'in spite from という言い方はしない。',
        'in spite to という言い方もしない。',
        'in spite with という言い方もしない。',
      ]],
      ['〜によればは according to', 'According ___ the weather forecast, it will snow tomorrow.', ['to', 'with', 'for', 'on'], 'to', '天気予報によれば、明日は雪が降ります。', 'according to 〜 で「〜によれば」。出どころを示す決まった言い方で、後ろは to と決まっている。', [
        'according to 〜 で「〜によれば」。情報の出どころを示す。',
        'according with という言い方は、出どころを示すときには使わない。',
        'according for という言い方はしない。',
        'according on という言い方もしない。',
      ]],
      ['名詞化した動詞の目的語は of', 'The destruction ___ the forest is a serious problem for wild animals.', ['of', 'for', 'to', 'at'], 'of', '森林の破壊は、野生動物にとって深刻な問題です。', 'destroy を名詞にした destruction は、何を壊すかを of でつなぐ。the destruction of the forest で「森林の破壊」。', [
        '名詞 destruction は、壊される物を of でつなぐ。',
        'for は目的や相手を表し、壊される物を示せない。',
        'to は向かう先を表し、壊される物を示せない。',
        'at は地点を表し、壊される物を示せない。',
      ]],
      ['責任があるは be responsible for', 'Who is responsible ___ this project?', ['for', 'at', 'of', 'on'], 'for', 'この計画の責任者はだれですか。', 'be responsible for 〜 で「〜に責任がある」。責任の向かう先は for で示す。', [
        'be responsible for 〜 で「〜に責任がある」。後ろは for で示す。',
        'responsible at という組み合わせはない。',
        'responsible of という組み合わせもない。',
        'responsible on という組み合わせもない。',
      ]],
      ['〜から成るは consist of', 'The soccer team consists ___ eleven players.', ['of', 'from', 'at', 'on'], 'of', 'そのサッカーチームは11人の選手から成ります。', 'consist of 〜 で「〜から成る」。何でできているかは of で示す。', [
        'consist of 〜 で「〜から成る」。チームの中身を示す。',
        'consist from という言い方はしない。',
        'consist at という組み合わせもない。',
        'consist on という組み合わせもない。',
      ]],
      ['結果として生むは result in', 'The heavy snow resulted ___ many train delays.', ['in', 'to', 'at', 'on'], 'in', '大雪の結果、多くの電車が遅れました。', 'result in 〜 で「〜という結果になる」。原因が主語で、生じた結果を in で示す。', [
        'result in 〜 で「〜という結果になる」。大雪の結果を示す。',
        'result to という言い方はしない。',
        'result at という組み合わせもない。',
        'result on という組み合わせもない。',
      ]],
      ['貢献するは contribute to', 'Her hard work contributed ___ the team’s success.', ['to', 'for', 'at', 'on'], 'to', '彼女の努力がチームの成功に貢献しました。', 'contribute to 〜 で「〜に貢献する」。力を向ける先は to で示す。', [
        'contribute to 〜 で「〜に貢献する」。向かう先は to で示す。',
        'contribute for という言い方はしない。',
        'contribute at という組み合わせもない。',
        'contribute on という組み合わせもない。',
      ]],
      ['対処するは deal with', 'We need to deal ___ this problem quickly.', ['with', 'for', 'at', 'on'], 'with', '私たちはこの問題にすぐ対処する必要があります。', 'deal with 〜 で「〜に対処する」。取り組む相手は with で示す。', [
        'deal with 〜 で「〜に対処する」。問題に取り組む意味に合う。',
        'deal for という言い方では、問題に対処する意味にならない。',
        'deal at という組み合わせはない。',
        'deal on という組み合わせもない。',
      ]],
      ['申し込むは apply for', 'She applied ___ a job at the bank.', ['for', 'of', 'on', 'with'], 'for', '彼女は銀行の仕事に応募しました。', 'apply for 〜 で「〜を申し込む・〜に応募する」。手に入れたい物は for で示す。', [
        'apply for 〜 で「〜に応募する」。手に入れたい仕事を for で示す。',
        'apply of という組み合わせはない。',
        'apply on という言い方では、仕事に応募する意味にならない。',
        'apply with では応募する仕事を表せない。',
      ]],
    ],
  },
])
