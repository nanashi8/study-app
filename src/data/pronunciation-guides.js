// 発音のしくみ（強勢・消える音・読まない文字）の解説。人が1語ずつ書いた台帳（2026-12-16 に試作、12-28 に公開）。
//
// 英単語のカード（暗記カードと辞書ページ。どちらも WordStudyCard）の開いた面に「発音のしくみ」として出す。
// 型ごとに数語ずつ、39語だけを載せている（全見出し語ではない）。
//
// 型（PRONUNCIATION_GUIDE_TYPES）ごとに、何が起きるか・なぜ起きるか・聞き取りと書き取りのコツを書き、
// 語（PRONUNCIATION_GUIDES、鍵は見出し語の id）ごとに次を書く。
// - marked: つづり。言わない文字を [ ] で囲む（[ ] を外すとつづりに戻る）
// - beats: ふつうに言うときの音節。[音節, 強さ]。強さは 1＝いちばん強い・2＝少し強い・0＝弱い
//   （beats をつなぐと、marked から [ ] の中を消した文字になる）
// - spoken: 辞書の発音記号とふつうの言い方がちがうときの、ふつうの言い方（なければ書かない）
// - note: その語だけの説明
// - forms: 品詞で強勢が変わる型の、名詞と動詞の [品詞, 意味, 音節]。見出しの品詞のほうの音節は beats と同じ
// - pair: 強勢を比べる相手の語の id（強勢の移動の型）
// 決まりは tests/pronunciation-guides.test.mjs が確かめる。

export const PRONUNCIATION_GUIDE_TYPES = Object.freeze({
  shift: Object.freeze({
    label: '語尾で強勢が動く',
    what: '同じ仲間の語でも、語尾がつくと強く言う音節が動きます。-ic はすぐ前の音節が、-graphy・-grapher・-y で終わる長い語は後ろから3つ目の音節が強くなりやすい型です。',
    why: '強く言わない音節の母音は、口をあまり開けない弱い「ア」（/ə/）に変わります。そのため同じつづりでも、仲間の語どうしで音がちがって聞こえます。',
    tip: '語尾を見て強勢の位置を予想すると、初めて聞く仲間の語も聞き取れます。',
  }),
  nounVerb: Object.freeze({
    label: '品詞で強勢が変わる',
    what: '同じつづりで、名詞は前の音節を、動詞は後ろの音節を強く言う語があります。これを名前動後（めいぜんどうご）と言います。',
    why: '強く言わない側の母音は弱くなりやすいので、強勢だけでなく母音の音まで変わることがあります。',
    tip: '強勢の位置が聞き取れれば、文の中で名詞か動詞かが分かります。',
  }),
  katakana: Object.freeze({
    label: 'カタカナ語と強勢がちがう',
    what: '日本語のカタカナ語と、英語で強く言う音節がちがう語です。',
    why: 'カタカナ語は高さで言い分け、英語は強さと長さで言い分けます。カタカナ語のつもりで言うと、強く言う場所がずれて伝わりにくくなります。',
    tip: '強く言う音節を長めにはっきり言い、ほかの音節は短く弱く言います。',
  }),
  dropSyllable: Object.freeze({
    label: '書いてあるのに言わない音節',
    what: 'つづりにある母音を言わず、つづりより少ない音節で言う語です。',
    why: '強く言った音節のすぐあとは息が弱くなり、弱い母音は短くなって消えやすくなります。',
    tip: '聞こえないからといって、書き取りでその文字を落とさないこと。つづりは変わりません。',
  }),
  silent: Object.freeze({
    label: '読まない文字',
    what: 'つづりにはあっても、ふつうは読まない文字がある語です。',
    why: '多くは、昔は読んでいた音が、言いやすさのために言われなくなり、つづりだけが残ったものです。',
    tip: '読まない文字の型（-sten・-stle の t など）で覚えると、書き取りで落としません。',
  }),
  dropConsonant: Object.freeze({
    label: '子音が続くと落ちやすい',
    what: '子音がいくつも続くところで、間の子音（t・d・n など）がふつうは言われなくなる語です。',
    why: '子音を続けて言うと口の動きが多くなるので、間の音を省いて言いやすくします。',
    tip: '辞書の発音記号にある音が聞こえなくても、つづりの文字は落とさずに書きます。',
  }),
})

const g = (type, marked, beats, extra = {}) => Object.freeze({
  type,
  marked,
  beats: Object.freeze(beats.map((beat) => Object.freeze(beat))),
  ...extra,
})

export const PRONUNCIATION_GUIDES = Object.freeze({
  // 語尾で強勢が動く
  photograph: g('shift', 'photograph', [['pho', 1], ['to', 0], ['graph', 2]], {
    pair: 'photographer',
    note: 'photographer になると tog が強くなり、pho は弱い /fə/ に変わります。',
  }),
  photographer: g('shift', 'photographer', [['pho', 0], ['tog', 1], ['ra', 0], ['pher', 0]], {
    pair: 'photograph',
    note: 'photograph では pho が強く、to の母音は弱い /ə/ です。強く言う音節が入れかわります。',
  }),
  economy: g('shift', 'economy', [['e', 0], ['con', 1], ['o', 0], ['my', 0]], {
    pair: 'economic',
    note: 'economic になると nom が強くなり、con の母音は弱くなります。',
  }),
  economic: g('shift', 'economic', [['ec', 2], ['o', 0], ['nom', 1], ['ic', 0]], {
    pair: 'economy',
    note: '-ic のすぐ前の nom が強い音節です。economy では con が強くなります。',
  }),
  history: g('shift', 'history', [['his', 1], ['to', 0], ['ry', 0]], {
    pair: 'historic',
    note: 'historic になると tor が強くなり、his は短く弱くなります。会話では his と ry の2音節に縮むこともあります。',
  }),
  historic: g('shift', 'historic', [['his', 0], ['tor', 1], ['ic', 0]], {
    pair: 'history',
    note: '-ic のすぐ前の tor が強い音節です。history では his が強くなります。',
  }),

  // 品詞で強勢が変わる
  record: g('nounVerb', 'record', [['re', 0], ['cord', 1]], {
    forms: [['名詞', '記録', [['rec', 1], ['ord', 0]]], ['動詞', '記録する', [['re', 0], ['cord', 1]]]],
    note: '動詞「記録する」は cord が強い /rɪˈkɔːrd/。名詞「記録」は rec が強い /ˈrekərd/ です。',
  }),
  present: g('nounVerb', 'present', [['pres', 1], ['ent', 0]], {
    forms: [['名詞', '贈り物', [['pres', 1], ['ent', 0]]], ['動詞', '贈る', [['pre', 0], ['sent', 1]]]],
    note: '名詞「贈り物」は pres が強い /ˈprezənt/。動詞「贈る・示す」は sent が強い /prɪˈzent/ です。',
  }),
  object: g('nounVerb', 'object', [['ob', 1], ['ject', 2]], {
    forms: [['名詞', '物', [['ob', 1], ['ject', 2]]], ['動詞', '反対する', [['ob', 0], ['ject', 1]]]],
    note: '名詞「物・目的」は ob が強い /ˈɑːbdʒekt/。動詞「反対する」は ject が強い /əbˈdʒekt/ です。',
  }),
  increase: g('nounVerb', 'increase', [['in', 0], ['crease', 1]], {
    forms: [['名詞', '増加', [['in', 1], ['crease', 2]]], ['動詞', '増える', [['in', 0], ['crease', 1]]]],
    note: '動詞「増える」は crease が強い /ɪnˈkriːs/。名詞「増加」は in が強い /ˈɪnkriːs/ です。',
  }),
  export: g('nounVerb', 'export', [['ex', 0], ['port', 1]], {
    forms: [['名詞', '輸出', [['ex', 1], ['port', 2]]], ['動詞', '輸出する', [['ex', 0], ['port', 1]]]],
    note: '動詞「輸出する」は port が強い /ɪkˈspɔːrt/。名詞「輸出」は ex が強い /ˈekspɔːrt/ です。',
  }),

  // カタカナ語と強勢がちがう
  event: g('katakana', 'event', [['e', 0], ['vent', 1]], {
    note: '「イベント」はどの音も同じくらいの強さで言いますが、英語は vent だけが強く、e は短く弱い「イ」です。',
  }),
  volunteer: g('katakana', 'volunteer', [['vol', 2], ['un', 0], ['teer', 1]], {
    note: '「ボランティア」はどの音も同じくらいの強さで言いますが、英語はいちばん後ろの teer を強く言います。',
  }),
  career: g('katakana', 'career', [['ca', 0], ['reer', 1]], {
    note: '「キャリア」は前が強く聞こえますが、英語は reer が強い音節です。前を強く言うと carrier（運ぶ人・会社）に聞こえやすくなります。',
  }),
  hotel: g('katakana', 'hotel', [['ho', 0], ['tel', 1]], {
    note: '「ホテル」は「ホ」が高くなりますが、英語は tel が強い音節です。',
  }),
  idea: g('katakana', 'idea', [['i', 0], ['de', 1], ['a', 0]], {
    note: '「アイデア」はどの音も同じくらいの長さで言いますが、英語は de が強く、/aɪˈdiːə/ と「ディー」をのばします。',
  }),

  // 書いてあるのに言わない音節
  comfortable: g('dropSyllable', 'comf[or]table', [['comf', 1], ['ta', 0], ['ble', 0]], {
    spoken: '/ˈkʌmftɚbəl/',
    note: 'つづりは4音節に見えますが、ふつうは comf-ta-ble の3音節で言い、for の or を言いません。',
  }),
  vegetable: g('dropSyllable', 'veg[e]table', [['veg', 1], ['ta', 0], ['ble', 0]], {
    note: 'veg のあとの e を言わず、3音節で言います。',
  }),
  interesting: g('dropSyllable', 'int[e]resting', [['in', 1], ['tres', 0], ['ting', 0]], {
    note: 't のあとの e を言わず、in-tres-ting の3音節で言います。',
  }),
  chocolate: g('dropSyllable', 'choc[o]late', [['choc', 1], ['late', 0]], {
    note: '真ん中の o を言わず、2音節で言います。late は「レイト」ではなく弱い /lət/ です。',
  }),
  different: g('dropSyllable', 'diff[e]rent', [['diff', 1], ['rent', 0]], {
    spoken: '/ˈdɪfrənt/',
    note: 'ff のあとの e を言わず、2音節で言います。',
  }),
  family: g('dropSyllable', 'fam[i]ly', [['fam', 1], ['ly', 0]], {
    spoken: '/ˈfæmli/',
    note: '真ん中の i を言わず、2音節で言うことが多い語です。',
  }),
  camera: g('dropSyllable', 'cam[e]ra', [['cam', 1], ['ra', 0]], {
    spoken: '/ˈkæmrə/',
    note: '「カメラ」の「メ」にあたる e を言わず、2音節で言うことが多い語です。',
  }),
  every: g('dropSyllable', 'ev[e]ry', [['ev', 1], ['ry', 0]], {
    spoken: '/ˈevri/',
    note: '真ん中の e を言わず、2音節で言います。',
  }),
  evening: g('dropSyllable', 'ev[e]ning', [['ev', 1], ['ning', 0]], {
    note: 'v のあとの e を言わず、2音節で言います。',
  }),
  temperature: g('dropSyllable', 'temp[e]rature', [['tem', 1], ['pra', 0], ['ture', 0]], {
    note: 'p のあとの e を言わず、tem-pra-ture の3音節で言います。',
  }),
  business: g('dropSyllable', 'bus[i]ness', [['bus', 1], ['ness', 0]], {
    note: 'u を短い「イ」（/ɪ/）で言い、s のあとの i は言いません。2音節です。',
  }),
  restaurant: g('dropSyllable', 'rest[au]rant', [['res', 1], ['trant', 0]], {
    spoken: '/ˈrestrɑːnt/',
    note: 'au を言わず、res-trant の2音節で言うことが多い語です。',
  }),

  // 読まない文字
  listen: g('silent', 'lis[t]en', [['lis', 1], ['en', 0]], {
    note: 's のあとの t は読みません。listening・listener でも読みません。',
  }),
  castle: g('silent', 'cas[t]le', [['cas', 1], ['le', 0]], {
    note: '-stle の t は読みません。',
  }),
  whistle: g('silent', 'whis[t]le', [['whis', 1], ['le', 0]], {
    note: '-stle の t は読みません。',
  }),
  christmas: g('silent', 'Chris[t]mas', [['Chris', 1], ['mas', 0]], {
    note: 's と m の間の t は読みません。',
  }),
  fasten: g('silent', 'fas[t]en', [['fas', 1], ['en', 0]], {
    note: '-sten の t は読みません。',
  }),
  often: g('silent', 'of[t]en', [['of', 1], ['en', 0]], {
    note: 't を読まない言い方がふつうですが、t を読む人もいます。どちらも正しい発音です。',
  }),
  wednesday: g('silent', 'We[d]n[e]sday', [['Wens', 1], ['day', 0]], {
    note: '最初の d と、n のあとの e を読みません。Wens-day の2音節です。',
  }),

  // 子音が続くと落ちやすい
  government: g('dropConsonant', 'gover[n]ment', [['gov', 1], ['er', 0], ['ment', 0]], {
    note: 'r・n・m と子音が続くので、n はふつう言われません。',
  }),
  environment: g('dropConsonant', 'enviro[n]ment', [['en', 0], ['vi', 1], ['ro', 0], ['ment', 0]], {
    spoken: '/ɪnˈvaɪrəmənt/',
    note: 'n と m が続くので、1つ目の n はふつう言われません。辞書の発音記号には n があります。',
  }),
  exactly: g('dropConsonant', 'exac[t]ly', [['ex', 0], ['ac', 1], ['ly', 0]], {
    spoken: '/ɪɡˈzækli/',
    note: 'k・t・l と子音が続くので、t はふつう言われません。',
  }),
  kindness: g('dropConsonant', 'kin[d]ness', [['kin', 1], ['ness', 0]], {
    spoken: '/ˈkaɪnnəs/',
    note: 'n・d・n と子音が続くので、d はふつう言われません。',
  }),
})

export function pronunciationGuideFor(word) {
  if (!word || word.custom) return null
  const guide = PRONUNCIATION_GUIDES[word.id]
  if (!guide) return null
  return { ...guide, typeInfo: PRONUNCIATION_GUIDE_TYPES[guide.type] }
}

/** 同じ型の語の id（自分は除く）。 */
export function sameTypeGuideIds(wordId) {
  const guide = PRONUNCIATION_GUIDES[wordId]
  if (!guide) return []
  return Object.entries(PRONUNCIATION_GUIDES)
    .filter(([id, other]) => id !== wordId && other.type === guide.type)
    .map(([id]) => id)
}
