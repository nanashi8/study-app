// 単語カードの代表義に入りきらない、その語のほかの意味。
//
// 大切な境界:
// - 見出し語のタプル（words*.js）が持つのは、その級で最初に出会う代表義だけ。
//   品詞が変わる意味も、同じ品詞でずっと上の級で習う意味も、ここへ置いて並べて見せる。
// - テストの答えには使わない。出題は今までどおり代表義の先頭だけを見る。
// - 級は、その意味を実際に習う級を書く。カードの級より上なら「この先の級で出てくる」と示す。
// - 由来がちがう語がたまたま同じつづりになっているだけのもの（well「上手に」と well「井戸」など）は、
//   ここへは置かず homograph-words.js の独立した見出し語にする。同じ語の意味の枝分かれだけをここに置く。
//   別の語の見出し語が持つほかの意味は、その見出し語の id（fan_2 など）で置く。
export const WORD_SENSES = Object.freeze({
  please: Object.freeze([
    Object.freeze({
      pos: '動',
      level: 'pre1',
      meaning: '喜ばせる・満足させる',
      example: Object.freeze({ en: 'He aims to please.', ja: '彼は人を喜ばせようとする。' }),
    }),
  ]),
  right: Object.freeze([
    Object.freeze({
      pos: '副',
      level: '5',
      meaning: '右へ・ちょうど',
      example: Object.freeze({ en: 'The station is right there.', ja: '駅はちょうどそこだ。' }),
    }),
    Object.freeze({
      pos: '名',
      level: '3',
      meaning: '権利',
      example: Object.freeze({ en: 'Everyone has a right to learn.', ja: '誰にでも学ぶ権利がある。' }),
    }),
  ]),
  well: Object.freeze([
    Object.freeze({
      pos: '形', level: '5', meaning: '健康な・元気な',
      example: Object.freeze({ en: 'I hope you get well soon.', ja: '早く元気になってね。' }),
    }),
  ]),
  back: Object.freeze([
    Object.freeze({
      pos: '名',
      level: '4',
      meaning: '背中・後ろ',
      example: Object.freeze({ en: 'My back hurts today.', ja: '今日は背中が痛い。' }),
    }),
    Object.freeze({
      pos: '動',
      level: 'pre1',
      meaning: '支持する',
      example: Object.freeze({ en: 'They backed the plan.', ja: '彼らはその計画を支持した。' }),
    }),
  ]),
  just: Object.freeze([
    Object.freeze({
      pos: '形',
      level: 'pre1',
      meaning: '公正な・正当な',
      example: Object.freeze({ en: 'They built a just society.', ja: '彼らは公正な社会を築いた。' }),
    }),
  ]),
  matter: Object.freeze([
    Object.freeze({
      pos: '動',
      level: 'pre1',
      meaning: '重要である',
      example: Object.freeze({ en: 'Every vote matters.', ja: '一票一票が重要だ。' }),
    }),
    Object.freeze({
      pos: '名',
      level: 'pre1',
      meaning: '物質',
      example: Object.freeze({ en: 'Water is matter in liquid form.', ja: '水は液体の物質だ。' }),
    }),
  ]),
  project: Object.freeze([
    Object.freeze({
      pos: '名',
      level: 'pre2',
      meaning: '計画・企画',
      example: Object.freeze({ en: 'They started a new project.', ja: '彼らは新しい計画を始めた。' }),
    }),
  ]),
  guard: Object.freeze([
    Object.freeze({
      pos: '動',
      level: '4',
      meaning: '守る・見張る',
      example: Object.freeze({ en: 'Two dogs guard the house.', ja: '2匹の犬が家を守っている。' }),
    }),
  ]),
  kind: Object.freeze([
    Object.freeze({
      pos: '名',
      level: '4',
      meaning: '種類',
      example: Object.freeze({ en: 'What kind of music do you like?', ja: 'どんな種類の音楽が好きですか。' }),
    }),
  ]),
  fine: Object.freeze([
    Object.freeze({
      pos: '名',
      level: 'pre2',
      meaning: '罰金',
      example: Object.freeze({ en: 'He paid a fine for parking there.', ja: '彼はそこに駐車した罰金を払った。' }),
    }),
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '罰金を科す',
      example: Object.freeze({ en: 'He was fined for parking in the wrong place.', ja: '彼は違う場所に駐車して罰金を科された。' }),
    }),
  ]),
  sound: Object.freeze([
    Object.freeze({
      pos: '動',
      level: '4',
      meaning: '〜に聞こえる・〜のようだ',
      example: Object.freeze({ en: 'That sounds interesting.', ja: 'それは面白そうですね。' }),
    }),
  ]),
  mind: Object.freeze([
    Object.freeze({
      pos: '動',
      level: '4',
      meaning: '気にする・いやだと思う',
      example: Object.freeze({ en: 'Do you mind the noise?', ja: '騒音が気になりますか。' }),
    }),
  ]),
  lie: Object.freeze([
    Object.freeze({
      pos: '動', level: '4', meaning: 'うそをつく',
      example: Object.freeze({ en: 'She lied about her age.', ja: '彼女は年齢について嘘をついた。' }),
    }),
  ]),
  land: Object.freeze([
    Object.freeze({
      pos: '名',
      level: '4',
      meaning: '陸地・土地',
      example: Object.freeze({ en: 'They finally saw land.', ja: '彼らはついに陸地を見た。' }),
    }),
  ]),
  watch: Object.freeze([
    Object.freeze({
      pos: '名',
      level: '5',
      meaning: '腕時計・懐中時計',
      example: Object.freeze({ en: 'My watch has stopped.', ja: '私の腕時計が止まった。' }),
    }),
  ]),
  still: Object.freeze([
    Object.freeze({
      pos: '副',
      level: 'pre2',
      meaning: 'さらに・いっそう',
      example: Object.freeze({ en: 'This bag is still larger.', ja: 'このかばんはさらに大きい。' }),
    }),
  ]),
  round: Object.freeze([
    Object.freeze({
      pos: '副',
      level: 'pre2',
      meaning: 'ぐるりと・周りを',
      example: Object.freeze({ en: 'They looked round the room.', ja: '彼らは部屋をぐるりと見回した。' }),
    }),
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(数を)丸める・(round up で)集める',
      example: Object.freeze({ en: 'The teacher rounded up the children.', ja: '先生は子どもたちを集めた。' }),
    }),
  ]),
  left: Object.freeze([
    Object.freeze({
      pos: '副', level: '5', meaning: '左へ',
      example: Object.freeze({ en: 'Turn left at the bank.', ja: '銀行のところで左へ曲がって。' }),
    }),
  ]),
  content: Object.freeze([
    Object.freeze({
      pos: '形',
      level: 'pre1',
      meaning: '満足して',
      example: Object.freeze({ en: 'She is content with her life.', ja: '彼女は自分の生活に満足している。' }),
    }),
    Object.freeze({
      pos: '動',
      level: 'pre1',
      meaning: '満足させる',
      example: Object.freeze({ en: 'The gift contented the child.', ja: 'その贈り物は子どもを満足させた。' }),
    }),
  ]),
  private: Object.freeze([
    Object.freeze({
      pos: '名',
      level: 'pre1',
      meaning: '兵卒・一兵卒',
      example: Object.freeze({ en: 'He served as a private.', ja: '彼は一兵卒として従軍した。' }),
    }),
  ]),
  insular: Object.freeze([
    Object.freeze({
      pos: '形',
      level: '1',
      meaning: '島の・島に囲まれた',
      example: Object.freeze({ en: 'The insular city lies in the bay.', ja: 'その島の町は湾の中にある。' }),
    }),
  ]),
  might: Object.freeze([
    Object.freeze({
      pos: '動',
      level: '3',
      meaning: '〜かもしれない（may の過去形）',
      example: Object.freeze({ en: 'It might rain this afternoon.', ja: '午後は雨が降るかもしれない。' }),
    }),
  ]),
  post: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '地位・持ち場',
      example: Object.freeze({ en: 'She left her post as manager last year.', ja: '彼女は昨年、支配人の職を離れた。' }),
    }),
  ]),
  even: Object.freeze([
    Object.freeze({
      pos: '形',
      level: 'pre2',
      meaning: '平らな・均一な',
      example: Object.freeze({ en: 'The table needs an even surface.', ja: 'そのテーブルには平らな面が必要だ。' }),
    }),
    Object.freeze({
      pos: '形',
      level: 'pre2',
      meaning: '偶数の・互角の',
      example: Object.freeze({ en: 'Two and four are even numbers.', ja: '2と4は偶数だ。' }),
    }),
    Object.freeze({
      pos: '動', level: '1', meaning: '平らにする・（even out で）ならす',
      example: Object.freeze({ en: 'Prices will even out over time.', ja: '物価は時間がたつと落ち着くだろう。' }),
    }),
  ]),
  air: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '放送する・（意見を）述べる',
      example: Object.freeze({ en: 'They aired the program last night.', ja: '彼らは昨夜その番組を放送した。' }),
    }),
  ]),
  sentence: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '判決を下す・刑を言い渡す',
      example: Object.freeze({ en: 'The court sentenced him to two years.', ja: '法廷は彼に2年の刑を言い渡した。' }),
    }),
  ]),
  sort: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '仕分ける・分類する',
      example: Object.freeze({ en: 'Please sort the mail by date.', ja: '郵便を日付で仕分けてください。' }),
    }),
  ]),
  list: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '列挙する・一覧にする',
      example: Object.freeze({ en: 'The report lists every change.', ja: 'その報告書はすべての変更を列挙している。' }),
    }),
  ]),
  snap: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: 'かみつこうとする・かみつくように言う',
      example: Object.freeze({ en: 'The dog snapped at my hand.', ja: 'その犬は私の手にかみつこうとした。' }),
    }),
    Object.freeze({
      pos: '形', level: 'pre1', meaning: 'とっさの・即座の',
      example: Object.freeze({ en: 'I had to make a snap decision.', ja: '私はとっさに決めなければならなかった。' }),
    }),
  ]),
  light: Object.freeze([
    Object.freeze({
      pos: '形', level: '5', meaning: '明るい・(色が)薄い',
      example: Object.freeze({ en: 'The room is light and warm.', ja: 'その部屋は明るくて暖かい。' }),
    }),
  ]),
  tip: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: 'チップ・心づけ',
      example: Object.freeze({ en: 'We left a tip on the table for the waiter.', ja: '私たちはウエイターのためにテーブルにチップを置いた。' }),
    }),
  ]),
  class: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '種類',
      example: Object.freeze({ en: 'Dolphins belong to the same class of animals as whales.', ja: 'イルカはクジラと同じ種類の動物に属する。' }),
    }),
    Object.freeze({
      pos: '名', level: '2', meaning: '階級',
      example: Object.freeze({ en: 'Her novel describes the life of the working class.', ja: '彼女の小説は労働者階級の暮らしを描いている。' }),
    }),
    Object.freeze({
      pos: '動', level: '1', meaning: '分類する・みなす',
      example: Object.freeze({ en: 'Tomatoes are classed as vegetables in cooking.', ja: '料理ではトマトは野菜に分類される。' }),
    }),
  ]),
  post_2: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre1', meaning: '柱・支柱',
      example: Object.freeze({ en: 'The gate hangs on a wooden post.', ja: '門は木の支柱に取り付けられている。' }),
    }),
  ]),
  fan_2: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '扇ぐ・あおる',
      example: Object.freeze({ en: 'She fanned herself with a newspaper.', ja: '彼女は新聞で自分をあおいだ。' }),
    }),
  ]),
  tap_2: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '(資源・才能などを)利用する・活用する',
      example: Object.freeze({ en: 'We need to tap new sources of energy.', ja: '私たちは新しいエネルギー源を活用する必要がある。' }),
    }),
  ]),
  // 2026-09-21、関連語・熟語の見直しで、熟語や形で使う意味がカードに無かった語に足した。
  will: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '意志・遺言',
      example: Object.freeze({ en: 'She has a strong will to win.', ja: '彼女には勝とうという強い意志がある。' }),
    }),
  ]),
  spring: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '泉・ばね',
      example: Object.freeze({ en: 'There is a hot spring near the hotel.', ja: 'ホテルの近くに温泉がある。' }),
    }),
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '跳ねる・(〜から)生じる',
      example: Object.freeze({ en: 'Many problems spring from a lack of sleep.', ja: '多くの問題は睡眠不足から生じる。' }),
    }),
  ]),
  shoulder: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(責任などを)引き受ける・背負う',
      example: Object.freeze({ en: 'She shouldered the responsibility for the project.', ja: '彼女はその計画の責任を引き受けた。' }),
    }),
  ]),
  face: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '直面する・(〜の方を)向く',
      example: Object.freeze({ en: 'We face many problems every day.', ja: '私たちは毎日多くの問題に直面している。' }),
    }),
  ]),
  present: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '贈る・提示する・発表する',
      example: Object.freeze({ en: 'The mayor presented the winner with a medal.', ja: '市長は優勝者にメダルを贈った。' }),
    }),
    Object.freeze({
      pos: '形', level: '3', meaning: '出席している・現在の',
      example: Object.freeze({ en: 'All the students were present today.', ja: '今日は生徒全員が出席していた。' }),
    }),
  ]),
  set: Object.freeze([
    Object.freeze({
      pos: '動', level: '4', meaning: '置く・設定する・(日が)沈む',
      example: Object.freeze({ en: 'The sun sets in the west.', ja: '太陽は西に沈む。' }),
    }),
    Object.freeze({
      pos: '形', level: 'pre2', meaning: '決まった・準備ができた',
      example: Object.freeze({ en: 'We are all set for the trip.', ja: '私たちは旅行の準備がすっかりできている。' }),
    }),
  ]),
  subject: Object.freeze([
    Object.freeze({
      pos: '形', level: 'pre1', meaning: '(〜を)受けやすい・(〜に)左右される',
      example: Object.freeze({ en: 'The schedule is subject to change.', ja: '予定は変更されることがある。' }),
    }),
    Object.freeze({
      pos: '動', level: '1', meaning: '(〜に)さらす・従わせる',
      example: Object.freeze({ en: 'The metal was subjected to high heat.', ja: 'その金属は高熱にさらされた。' }),
    }),
  ]),
  major: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '(major in で)専攻する',
      example: Object.freeze({ en: 'She majored in economics at college.', ja: '彼女は大学で経済学を専攻した。' }),
    }),
  ]),
  tear: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '引き裂く・破る・裂ける',
      example: Object.freeze({ en: 'Be careful not to tear the paper.', ja: '紙を破らないように気をつけて。' }),
    }),
  ]),
  desert: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '見捨てる・(持ち場から)逃げ出す',
      example: Object.freeze({ en: 'The soldier deserted his post.', ja: 'その兵士は持ち場から逃げ出した。' }),
    }),
  ]),
  defect: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(国・組織を捨てて)寝返る・亡命する',
      example: Object.freeze({ en: 'The spy defected to the other side.', ja: 'そのスパイは敵側に寝返った。' }),
    }),
  ]),
  minute: Object.freeze([
    Object.freeze({
      pos: '形', level: 'pre1', meaning: '微小な・綿密な',
      example: Object.freeze({ en: 'She described the scene in minute detail.', ja: '彼女はその場面を細部まで詳しく説明した。' }),
    }),
  ]),
  counter_2: Object.freeze([
    Object.freeze({
      pos: '副', level: '1', meaning: '反対に・逆に',
      example: Object.freeze({ en: 'His actions run counter to his words.', ja: '彼の行動は言葉と反対だ。' }),
    }),
  ]),
  converse_2: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '逆・逆のこと',
      example: Object.freeze({ en: 'The converse is also true.', ja: 'その逆もまた正しい。' }),
    }),
  ]),
  can_2: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '缶詰にする',
      example: Object.freeze({ en: 'The tomatoes were canned last summer.', ja: 'そのトマトは去年の夏に缶詰にされた。' }),
    }),
  ]),
  // 2026-09-21、熟語・構文のつながりの全件を品詞の位置で洗い直し、熟語で使う品詞の意味がカードに無かった語に足した。
  narrow: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '狭める・(narrow down で)絞り込む',
      example: Object.freeze({ en: 'We narrowed the list down to three candidates.', ja: '私たちは候補を3人に絞り込んだ。' }),
    }),
    // 2026-10-09、長文（工場の博物館）の a narrow vote（わずかな票差）で使う意味。
    Object.freeze({
      pos: '形', level: '2', meaning: '(差が)わずかな・ぎりぎりの',
      example: Object.freeze({ en: 'Our team won by a narrow margin.', ja: '私たちのチームはわずかな差で勝った。' }),
    }),
  ]),
  long: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(long for で)切望する・あこがれる',
      example: Object.freeze({ en: 'She longed for a quiet life in the country.', ja: '彼女は田舎での静かな暮らしにあこがれた。' }),
    }),
  ]),
  slow: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '遅くする・(slow down で)速度を落とす',
      example: Object.freeze({ en: 'Please slow down near the school.', ja: '学校の近くでは速度を落としてください。' }),
    }),
  ]),
  bank: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '預金する・(bank on で)当てにする',
      example: Object.freeze({ en: 'You cannot bank on good weather in June.', ja: '6月は好天を当てにできない。' }),
    }),
  ]),
  amount: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '(amount to で)総計〜になる・結局〜に等しい',
      example: Object.freeze({ en: 'The cost amounted to 5,000 yen.', ja: '費用は総計5,000円になった。' }),
    }),
  ]),
  figure: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '考える・(figure out で)理解する・解決する',
      example: Object.freeze({ en: 'I finally figured out the answer.', ja: '私はついに答えが分かった。' }),
    }),
  ]),
  bottle: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: 'びんに詰める・(bottle up で)(感情を)抑え込む',
      example: Object.freeze({ en: 'Try not to bottle up your feelings.', ja: '気持ちを抑え込まないようにしなさい。' }),
    }),
  ]),
  verge: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(verge on で)〜に近い・ほとんど〜である',
      example: Object.freeze({ en: 'His confidence verged on arrogance.', ja: '彼の自信は傲慢に近かった。' }),
    }),
  ]),
  clear: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '片づける・取り除く・(空が)晴れる',
      example: Object.freeze({ en: 'Please clear the table after dinner.', ja: '夕食の後はテーブルを片づけてください。' }),
    }),
  ]),
  care: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '気にかける・(care for で)世話をする',
      example: Object.freeze({ en: 'I do not care what other people think.', ja: '他人がどう思おうと私は気にしない。' }),
    }),
  ]),
  scale: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: 'よじ登る・(scale back で)規模を縮小する',
      example: Object.freeze({ en: 'The company scaled back its plans.', ja: 'その会社は計画の規模を縮小した。' }),
    }),
  ]),
  part: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '別れる・分ける・(part with で)手放す',
      example: Object.freeze({ en: 'She did not want to part with her old books.', ja: '彼女は古い本を手放したくなかった。' }),
    }),
  ]),
  phase: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(phase in・phase out で)段階的に導入する・段階的に廃止する',
      example: Object.freeze({ en: 'The old system will be phased out next year.', ja: '古い制度は来年段階的に廃止される。' }),
    }),
  ]),
  dawn: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '夜が明ける・(dawn on で)(考えが)分かり始める',
      example: Object.freeze({ en: 'It suddenly dawned on me that I had lost my key.', ja: '鍵をなくしたことに突然気づいた。' }),
    }),
  ]),
  zero: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(zero in on で)狙いを絞る',
      example: Object.freeze({ en: 'The police zeroed in on the suspect.', ja: '警察は容疑者に狙いを絞った。' }),
    }),
  ]),
  map: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '地図を作る・(map out で)詳しく計画する',
      example: Object.freeze({ en: 'She mapped out her plans for the summer.', ja: '彼女は夏の計画を詳しく立てた。' }),
    }),
  ]),
  size: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(size up で)見定める・評価する',
      example: Object.freeze({ en: 'He quickly sized up the situation.', ja: '彼はすばやく状況を見定めた。' }),
    }),
  ]),
  shy: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(shy away from で)尻込みする・避ける',
      example: Object.freeze({ en: 'She never shies away from hard work.', ja: '彼女はきつい仕事から決して尻込みしない。' }),
    }),
  ]),
  single: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(single out で)選び出す',
      example: Object.freeze({ en: 'The teacher singled out Ken for praise.', ja: '先生は健を選び出してほめた。' }),
    }),
  ]),
  root: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '根づく・(root out で)根絶する',
      example: Object.freeze({ en: 'The government promised to root out corruption.', ja: '政府は汚職を根絶すると約束した。' }),
    }),
  ]),
  date: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '日付を書く・(date back to で)〜にさかのぼる・デートする',
      example: Object.freeze({ en: 'This temple dates back to the 8th century.', ja: 'この寺は8世紀にさかのぼる。' }),
    }),
  ]),
  step: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '歩む・踏む・(step down で)辞任する',
      example: Object.freeze({ en: 'Be careful not to step on the flowers.', ja: '花を踏まないように気をつけて。' }),
    }),
  ]),
  beef: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(beef up で)強化する',
      example: Object.freeze({ en: 'The city beefed up security for the festival.', ja: '市は祭りに備えて警備を強化した。' }),
    }),
  ]),
  flesh: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '(flesh out で)肉付けする・具体化する',
      example: Object.freeze({ en: 'We need to flesh out the details of the plan.', ja: '私たちは計画の細部を具体化する必要がある。' }),
    }),
  ]),
  sum: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '(sum up で)要約する・まとめる',
      example: Object.freeze({ en: 'Let me sum up the main points.', ja: '要点をまとめさせてください。' }),
    }),
  ]),
  good: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '善・利益・ためになること',
      example: Object.freeze({ en: 'The new park is for the good of the whole town.', ja: '新しい公園は町全体のためになる。' }),
    }),
  ]),
  move: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '動き・行動・引っ越し',
      example: Object.freeze({ en: 'That was a smart move.', ja: 'それは賢い行動だった。' }),
    }),
  ]),
  regard: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '点・関心・配慮・(regards で)よろしくというあいさつ',
      example: Object.freeze({ en: 'Please give my regards to your family.', ja: 'ご家族によろしくお伝えください。' }),
    }),
  ]),
  return: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '帰り・返却・見返り',
      example: Object.freeze({ en: 'We look forward to your return.', ja: 'あなたの帰りを楽しみにしています。' }),
    }),
  ]),
  search: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '捜索・検索',
      example: Object.freeze({ en: 'The search for the missing boy continued all night.', ja: '行方不明の少年の捜索は一晩中続いた。' }),
    }),
  ]),
  control: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '支配・制御・管理',
      example: Object.freeze({ en: 'The driver lost control of the car.', ja: '運転手は車を制御できなくなった。' }),
    }),
  ]),
  charge: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '料金・責任・告発',
      example: Object.freeze({ en: 'There is no charge for children.', ja: '子どもは料金がかからない。' }),
    }),
  ]),
  check: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '点検・小切手・(レストランの)勘定',
      example: Object.freeze({ en: 'Can I have the check, please?', ja: 'お勘定をお願いします。' }),
    }),
  ]),
  look: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '見ること・顔つき・外見',
      example: Object.freeze({ en: 'Let me have a look at your map.', ja: 'あなたの地図をちょっと見せて。' }),
    }),
  ]),
  need: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '必要・需要・困っていること',
      example: Object.freeze({ en: 'There is no need to hurry.', ja: '急ぐ必要はない。' }),
    }),
  ]),
  love: Object.freeze([
    Object.freeze({
      pos: '名', level: '5', meaning: '愛・恋愛・大好きなもの',
      example: Object.freeze({ en: 'Their love for each other never changed.', ja: '二人の互いへの愛は決して変わらなかった。' }),
    }),
  ]),
  help: Object.freeze([
    Object.freeze({
      pos: '名', level: '5', meaning: '助け・手伝い',
      example: Object.freeze({ en: 'Thank you for your help.', ja: '手伝ってくれてありがとう。' }),
    }),
  ]),
  break: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '休憩・中断',
      example: Object.freeze({ en: 'Let us take a short break.', ja: '少し休憩しましょう。' }),
    }),
  ]),
  say: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre1', meaning: '(have a say で)発言権',
      example: Object.freeze({ en: 'Students should have a say in school rules.', ja: '生徒も校則について発言権を持つべきだ。' }),
    }),
  ]),
  stand: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '立場・台・売店',
      example: Object.freeze({ en: 'She took a firm stand against the plan.', ja: '彼女はその計画にはっきり反対の立場をとった。' }),
    }),
  ]),
  turn: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '順番・曲がり角・転換',
      example: Object.freeze({ en: 'It is your turn to sing.', ja: '次はあなたが歌う番だ。' }),
    }),
  ]),
  visit: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '訪問・見物',
      example: Object.freeze({ en: 'This is my first visit to Kyoto.', ja: 'これが私の初めての京都訪問だ。' }),
    }),
  ]),
  contrary: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre1', meaning: '(the contrary で)反対・逆',
      example: Object.freeze({ en: 'Unless I hear to the contrary, I will come on Monday.', ja: '反対の知らせがなければ、月曜日に行きます。' }),
    }),
  ]),
  own: Object.freeze([
    Object.freeze({
      pos: '形', level: '4', meaning: '自分自身の・独自の',
      example: Object.freeze({ en: 'I want my own room.', ja: '私は自分の部屋がほしい。' }),
    }),
  ]),
  latter: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '(the latter で)後者',
      example: Object.freeze({ en: 'Of the two plans, I prefer the latter.', ja: '2つの案のうち、私は後者のほうがよい。' }),
    }),
  ]),
  touch: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '接触・手触り・連絡',
      example: Object.freeze({ en: 'Let us keep in touch.', ja: '連絡を取り合いましょう。' }),
    }),
  ]),
  best: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '最善・全力',
      example: Object.freeze({ en: 'I did my best in the race.', ja: '私はレースで全力を尽くした。' }),
    }),
  ]),
  living: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '生計・暮らし',
      example: Object.freeze({ en: 'He makes a living as a writer.', ja: '彼は作家として生計を立てている。' }),
    }),
  ]),
  late: Object.freeze([
    Object.freeze({
      pos: '形', level: '5', meaning: '遅れた・遅い・故〜',
      example: Object.freeze({ en: 'I was late for school.', ja: '私は学校に遅れた。' }),
    }),
  ]),
  representative: Object.freeze([
    Object.freeze({
      pos: '形', level: 'pre1', meaning: '代表的な・典型的な',
      example: Object.freeze({ en: 'This dish is representative of Kyoto cooking.', ja: 'この料理は京料理を代表するものだ。' }),
    }),
  ]),
  home: Object.freeze([
    Object.freeze({
      pos: '副', level: '5', meaning: '家へ・家に・故郷へ',
      example: Object.freeze({ en: 'I went home early.', ja: '私は早く家に帰った。' }),
    }),
  ]),
  // 2026-10-09、長文の読解の準備に出る語を本文の文と1組ずつ読み比べ、本文の意味がカードに無かった語に足した。
  perform: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '機能する・(うまく)働く',
      example: Object.freeze({ en: 'The new engine performs well in cold weather.', ja: '新しいエンジンは寒い天候でもよく機能する。' }),
    }),
  ]),
  moderation: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '(投稿などの)管理・監視',
      example: Object.freeze({ en: 'The forum needs careful moderation of comments.', ja: 'その掲示板にはコメントの慎重な管理が必要だ。' }),
    }),
  ]),
  circulation: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '(情報などの)流通・広まり',
      example: Object.freeze({ en: 'The circulation of false news is hard to stop.', ja: '偽のニュースの広まりは止めにくい。' }),
    }),
  ]),
  deliberate: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: 'よく話し合って考える',
      example: Object.freeze({ en: 'The committee deliberated for hours before the vote.', ja: '委員会は採決の前に何時間もよく話し合って考えた。' }),
    }),
  ]),
  population: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '(生き物の)個体数・数',
      example: Object.freeze({ en: 'The bird population in the park has grown.', ja: '公園の鳥の個体数が増えた。' }),
    }),
  ]),
  heavy: Object.freeze([
    Object.freeze({
      pos: '形', level: '4', meaning: '(雨・雪などが)激しい・大量の',
      example: Object.freeze({ en: 'We had heavy rain last night.', ja: '昨夜は激しい雨が降った。' }),
    }),
  ]),
  grow: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '(しだいに)〜になる',
      example: Object.freeze({ en: 'The room grew quiet when the teacher came in.', ja: '先生が入ってくると、部屋はしだいに静かになった。' }),
    }),
  ]),
  organize: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '整理する・まとめる',
      example: Object.freeze({ en: 'I need to organize my notes before the test.', ja: 'テストの前にノートを整理する必要がある。' }),
    }),
  ]),
  judge: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '判断する・見きわめる',
      example: Object.freeze({ en: 'You should not judge a book by its cover.', ja: '表紙で本を判断してはいけない。' }),
    }),
  ]),
  track: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '(競技場の)トラック・陸上競技',
      example: Object.freeze({ en: 'She runs on the track every morning.', ja: '彼女は毎朝トラックを走る。' }),
    }),
  ]),
  script: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '文字・文字の体系',
      example: Object.freeze({ en: 'Japanese is written in three kinds of script.', ja: '日本語は3種類の文字で書かれる。' }),
    }),
  ]),
  plant: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '工場・(power plant で)発電所',
      example: Object.freeze({ en: 'The new power plant will open next year.', ja: '新しい発電所は来年動き始める。' }),
    }),
  ]),
  academic: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '大学教員・研究者',
      example: Object.freeze({ en: 'Many academics attended the conference.', ja: '多くの大学教員がその会議に出席した。' }),
    }),
  ]),
  access: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '（情報・場所に）アクセスする・利用する',
      example: Object.freeze({ en: 'You can access the website from your phone.', ja: 'そのウェブサイトには電話からアクセスできる。' }),
    }),
  ]),
  accord: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（地位・名誉などを）与える',
      example: Object.freeze({ en: 'The prize is accorded to the best student every year.', ja: 'その賞は毎年、いちばんよい生徒に与えられる。' }),
    }),
  ]),
  alarm: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '不安にさせる・驚かせる',
      example: Object.freeze({ en: 'The news of the storm alarmed the villagers.', ja: '嵐の知らせは村人たちを不安にさせた。' }),
    }),
  ]),
  archive: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（記録として）保管する',
      example: Object.freeze({ en: 'The old emails are archived on the server.', ja: '古いメールはサーバーに保管されている。' }),
    }),
  ]),
  arm: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '武装させる・（武器を）持たせる',
      example: Object.freeze({ en: 'The soldiers were armed with rifles.', ja: '兵士たちはライフルで武装していた。' }),
    }),
  ]),
  balance: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: 'バランスをとる・つり合わせる',
      example: Object.freeze({ en: 'She balanced a book on her head.', ja: '彼女は頭の上に本をのせてバランスをとった。' }),
    }),
  ]),
  basic: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '（the basics で）基本・基礎',
      example: Object.freeze({ en: 'Let\'s learn the basics of cooking first.', ja: 'まず料理の基本を学ぼう。' }),
    }),
  ]),
  bias: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '偏らせる・偏見を持たせる',
      example: Object.freeze({ en: 'The news can bias people against the plan.', ja: 'そのニュースは人々にその計画への偏見を持たせることがある。' }),
    }),
  ]),
  billion: Object.freeze([
    Object.freeze({
      pos: '名', level: '3', meaning: '10億（の数）',
      example: Object.freeze({ en: 'Billions of people use smartphones.', ja: '何十億もの人がスマートフォンを使っている。' }),
    }),
  ]),
  black: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '黒・黒色',
      example: Object.freeze({ en: 'She was dressed in black.', ja: '彼女は黒い服を着ていた。' }),
    }),
  ]),
  blank: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '空欄・空白',
      example: Object.freeze({ en: 'Fill in the blanks with the right words.', ja: '空欄に正しい語を入れなさい。' }),
    }),
  ]),
  blue: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '青・青色・（the blues で）ブルース',
      example: Object.freeze({ en: 'The sky changed from blue to orange.', ja: '空は青からオレンジ色に変わった。' }),
    }),
  ]),
  bomb: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '爆撃する',
      example: Object.freeze({ en: 'The city was bombed during the war.', ja: 'その都市は戦争中に爆撃された。' }),
    }),
  ]),
  book: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '予約する',
      example: Object.freeze({ en: 'I booked a table at the restaurant.', ja: '私はそのレストランの席を予約した。' }),
    }),
  ]),
  brand: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（悪い）決めつけをする・ブランドとして売り出す',
      example: Object.freeze({ en: 'He was branded a liar.', ja: '彼はうそつきだと決めつけられた。' }),
    }),
  ]),
  cable: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: 'ケーブルでつなぐ・電報を打つ',
      example: Object.freeze({ en: 'The office was cabled for the Internet.', ja: 'その事務所はインターネット用にケーブルでつながれた。' }),
    }),
  ]),
  campaign: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '運動をする',
      example: Object.freeze({ en: 'They campaigned for clean air.', ja: '彼らはきれいな空気を求める運動をした。' }),
    }),
  ]),
  challenge: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '異議を唱える・（人に）挑む',
      example: Object.freeze({ en: 'He challenged me to a game of chess.', ja: '彼は私にチェスの勝負を挑んできた。' }),
    }),
  ]),
  charm: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '魅了する',
      example: Object.freeze({ en: 'The singer charmed the audience.', ja: 'その歌手は観客を魅了した。' }),
    }),
  ]),
  code: Object.freeze([
    Object.freeze({
      pos: '動', level: '2', meaning: '暗号にする・プログラムを書く',
      example: Object.freeze({ en: 'He coded a simple game.', ja: '彼は簡単なゲームのプログラムを書いた。' }),
    }),
  ]),
  coin: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（新しい語を）作り出す',
      example: Object.freeze({ en: 'Who coined the word "robot"?', ja: '「robot」という語を作ったのは誰だろうか。' }),
    }),
  ]),
  comment: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '意見を述べる・論評する',
      example: Object.freeze({ en: 'She commented on my essay.', ja: '彼女は私の作文について意見を述べた。' }),
    }),
  ]),
  commission: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（仕事を）依頼する・注文する',
      example: Object.freeze({ en: 'The city commissioned a statue of the hero.', ja: '市はその英雄の像を作るよう注文した。' }),
    }),
  ]),
  common: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '共有地・公有地',
      example: Object.freeze({ en: 'The children played on the village common.', ja: '子どもたちは村の共有地で遊んだ。' }),
    }),
  ]),
  condition: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '条件づける・（体などを）整える',
      example: Object.freeze({ en: 'The dogs were conditioned to wait for food.', ja: '犬たちはえさを待つようにしつけられていた。' }),
    }),
  ]),
  conflict: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '対立する・矛盾する',
      example: Object.freeze({ en: 'His story conflicts with the facts.', ja: '彼の話は事実と矛盾している。' }),
    }),
  ]),
  conservative: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '保守的な人・保守派',
      example: Object.freeze({ en: 'The conservatives won the election.', ja: '保守派がその選挙に勝った。' }),
    }),
  ]),
  constant: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '（数学・科学の）定数・変わらないもの',
      example: Object.freeze({ en: 'In this formula, c is a constant.', ja: 'この式では、c は定数だ。' }),
    }),
  ]),
  cool: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '冷やす・冷める',
      example: Object.freeze({ en: 'Let the cake cool before you cut it.', ja: '切る前にケーキを冷ましなさい。' }),
    }),
  ]),
  correct: Object.freeze([
    Object.freeze({
      pos: '動', level: '4', meaning: '訂正する・直す',
      example: Object.freeze({ en: 'Please correct my mistakes.', ja: '私の間違いを直してください。' }),
    }),
  ]),
  couple: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '結びつける・つなぐ',
      example: Object.freeze({ en: 'Hard work, coupled with good luck, made him rich.', ja: '勤勉さに幸運が結びついて、彼は金持ちになった。' }),
    }),
  ]),
  crowd: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '群がる・詰めかける',
      example: Object.freeze({ en: 'People crowded into the hall.', ja: '人々がホールに詰めかけた。' }),
    }),
  ]),
  cycle: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '自転車に乗る・循環する',
      example: Object.freeze({ en: 'I cycle to school every day.', ja: '私は毎日自転車で学校へ行く。' }),
    }),
  ]),
  crisp: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '（イギリス英語で crisps）ポテトチップス',
      example: Object.freeze({ en: 'We ate crisps and sandwiches on the train.', ja: '私たちは電車の中でポテトチップスとサンドイッチを食べた。' }),
    }),
  ]),
  bog: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（bog down で）はまりこむ・行き詰まらせる',
      example: Object.freeze({ en: 'The talks got bogged down in small details.', ja: '話し合いは細かい点で行き詰まった。' }),
    }),
  ]),
  bracket: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '括弧に入れる・ひとまとめにする',
      example: Object.freeze({ en: 'Bracket the words you do not know.', ja: '知らない語を括弧で囲みなさい。' }),
    }),
  ]),
  buffer: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（衝撃などを）和らげる・守る',
      example: Object.freeze({ en: 'Trees buffer the town from strong winds.', ja: '木々が強い風から町を守っている。' }),
    }),
  ]),
  cramp: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（筋肉が）けいれんする・窮屈にする',
      example: Object.freeze({ en: 'My leg cramped while I was running.', ja: '走っている間に足がつった。' }),
    }),
  ]),
  debate: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '討論する・よく考える',
      example: Object.freeze({ en: 'We debated the issue for two hours.', ja: '私たちはその問題について2時間討論した。' }),
    }),
  ]),
  design: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '設計する・デザインする',
      example: Object.freeze({ en: 'She designed her own dress.', ja: '彼女は自分のドレスをデザインした。' }),
    }),
  ]),
  detail: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '詳しく述べる',
      example: Object.freeze({ en: 'The report details the causes of the accident.', ja: 'その報告書は事故の原因を詳しく述べている。' }),
    }),
  ]),
  document: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '記録する・文書にする',
      example: Object.freeze({ en: 'The scientist documented every step of the experiment.', ja: 'その科学者は実験のすべての手順を記録した。' }),
    }),
  ]),
  doom: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（悪い結果に）運命づける',
      example: Object.freeze({ en: 'The plan was doomed from the start.', ja: 'その計画は最初から失敗する運命だった。' }),
    }),
  ]),
  draft: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '下書きする・草案を作る',
      example: Object.freeze({ en: 'I drafted a letter to the mayor.', ja: '私は市長への手紙の下書きを書いた。' }),
    }),
  ]),
  dry: Object.freeze([
    Object.freeze({
      pos: '動', level: '4', meaning: '乾かす・乾く',
      example: Object.freeze({ en: 'Hang your towel outside to dry it.', ja: 'タオルを外に干して乾かしなさい。' }),
    }),
  ]),
  dynamic: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '（dynamics で）力学・原動力・（人々の間の）力関係',
      example: Object.freeze({ en: 'The dynamics of the team changed after the new coach came.', ja: '新しいコーチが来てから、チームの中の力関係が変わった。' }),
    }),
  ]),
  edit: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '編集する・手を入れる',
      example: Object.freeze({ en: 'She edited the school newspaper.', ja: '彼女は学校新聞を編集した。' }),
    }),
  ]),
  electronic: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '（electronics で）電子工学・電子機器',
      example: Object.freeze({ en: 'My brother studies electronics at college.', ja: '兄は大学で電子工学を学んでいる。' }),
    }),
  ]),
  empty: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '空にする・空になる',
      example: Object.freeze({ en: 'Please empty the trash can.', ja: 'ごみ箱を空にしてください。' }),
    }),
  ]),
  engineer: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（計画などを）巧みに仕組む・設計する',
      example: Object.freeze({ en: 'The bridge was engineered to resist earthquakes.', ja: 'その橋は地震に耐えるように設計された。' }),
    }),
  ]),
  equivalent: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre1', meaning: '同等のもの・相当するもの',
      example: Object.freeze({ en: 'There is no English equivalent for this Japanese word.', ja: 'この日本語に相当する英語はない。' }),
    }),
  ]),
  exchange: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '交換する・両替する',
      example: Object.freeze({ en: 'Can I exchange this shirt for a bigger one?', ja: 'このシャツをもっと大きいものと交換できますか。' }),
    }),
  ]),
  exercise: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '運動する・（力などを）使う',
      example: Object.freeze({ en: 'I exercise in the park every morning.', ja: '私は毎朝公園で運動する。' }),
    }),
  ]),
  experience: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '経験する',
      example: Object.freeze({ en: 'Many people experienced the earthquake.', ja: '多くの人がその地震を経験した。' }),
    }),
  ]),
  extra: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre2', meaning: '余分なもの・追加料金・（映画の）エキストラ',
      example: Object.freeze({ en: 'The hotel charges extra for breakfast.', ja: 'そのホテルは朝食に追加料金をとる。' }),
    }),
  ]),
  extreme: Object.freeze([
    Object.freeze({
      pos: '名', level: 'pre1', meaning: '極端・極度',
      example: Object.freeze({ en: 'He went from one extreme to the other.', ja: '彼は極端から極端へ走った。' }),
    }),
  ]),
  fashion: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（手で）作る・形作る',
      example: Object.freeze({ en: 'He fashioned a boat out of wood.', ja: '彼は木でボートを作った。' }),
    }),
  ]),
  feature: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '特集する・（主役として）登場させる',
      example: Object.freeze({ en: 'The magazine featured a story about young farmers.', ja: 'その雑誌は若い農家についての記事を特集した。' }),
    }),
  ]),
  fire: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '（銃を）撃つ・解雇する',
      example: Object.freeze({ en: 'The company fired three workers.', ja: 'その会社は3人の従業員を解雇した。' }),
    }),
  ]),
  fish: Object.freeze([
    Object.freeze({
      pos: '動', level: '4', meaning: '釣りをする・魚をとる',
      example: Object.freeze({ en: 'We fished in the lake all afternoon.', ja: '私たちは午後ずっと湖で釣りをした。' }),
    }),
  ]),
  fit: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '（大きさが）合う・ぴったり入る',
      example: Object.freeze({ en: 'These shoes fit me perfectly.', ja: 'この靴は私にぴったり合う。' }),
    }),
  ]),
  flag: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '印をつける・（力が）弱まる',
      example: Object.freeze({ en: 'The teacher flagged the mistakes in red.', ja: '先生は間違いに赤で印をつけた。' }),
    }),
  ]),
  flood: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '水びたしにする・殺到する',
      example: Object.freeze({ en: 'The river flooded the town.', ja: '川がその町を水びたしにした。' }),
    }),
  ]),
  fool: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: 'だます',
      example: Object.freeze({ en: 'Don\'t be fooled by his smile.', ja: '彼の笑顔にだまされてはいけない。' }),
    }),
  ]),
  format: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '書式を整える・（ディスクを）初期化する',
      example: Object.freeze({ en: 'Format the report before you print it.', ja: '印刷する前に報告書の書式を整えなさい。' }),
    }),
  ]),
  free: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre2', meaning: '自由にする・解放する',
      example: Object.freeze({ en: 'The prisoners were freed after the war.', ja: '捕虜たちは戦争のあと解放された。' }),
    }),
  ]),
  fund: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '資金を出す',
      example: Object.freeze({ en: 'The project is funded by the city.', ja: 'その計画は市が資金を出している。' }),
    }),
  ]),
  gear: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '（to と）〜に合わせる・向ける',
      example: Object.freeze({ en: 'The course is geared to beginners.', ja: 'その講座は初心者向けに作られている。' }),
    }),
  ]),
  genetic: Object.freeze([
    Object.freeze({
      pos: '名', level: '2', meaning: '（genetics で）遺伝学',
      example: Object.freeze({ en: 'She wants to study genetics at university.', ja: '彼女は大学で遺伝学を学びたいと思っている。' }),
    }),
  ]),
  head: Object.freeze([
    Object.freeze({
      pos: '動', level: '3', meaning: '（〜へ）向かう・先頭に立つ',
      example: Object.freeze({ en: 'We headed for the station after school.', ja: '私たちは放課後、駅へ向かった。' }),
    }),
  ]),
  house: Object.freeze([
    Object.freeze({
      pos: '動', level: 'pre1', meaning: '住まわせる・収容する',
      example: Object.freeze({ en: 'The museum houses many old paintings.', ja: 'その美術館には多くの古い絵が収められている。' }),
    }),
  ]),
  hundred: Object.freeze([
    Object.freeze({
      pos: '名', level: '4', meaning: '（hundreds で）何百・多数',
      example: Object.freeze({ en: 'Hundreds of people came to the festival.', ja: '何百人もの人がその祭りに来た。' }),
    }),
  ]),
  diagnostic: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '（機械・病気の）診断・（diagnostics で）診断のしかた',
      example: Object.freeze({ en: 'The mechanic ran a diagnostic on the engine.', ja: '整備士はエンジンの診断をした。' }),
    }),
  ]),
  dot: Object.freeze([
    Object.freeze({
      pos: '動', level: '1', meaning: '点を打つ・点在する',
      example: Object.freeze({ en: 'Small islands dot the sea.', ja: '小さな島々が海に点在している。' }),
    }),
  ]),
  graphic: Object.freeze([
    Object.freeze({
      pos: '名', level: '1', meaning: '（graphics で）画像・グラフィックス',
      example: Object.freeze({ en: 'The game has amazing graphics.', ja: 'そのゲームは画像がすばらしい。' }),
    }),
  ]),
})
