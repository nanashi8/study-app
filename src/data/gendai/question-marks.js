// 現代文の本文で、問いの「か」に付ける◇の台帳（人が全23本・990文の「か」を1か所ずつ読んで決めた）。
// 2026-12-26 利用者「現代文で問題提起の〜だろうか。〜ないか。等も、「か」を◇図形で囲うようにしなさい。」
// 確認への答え：会話やお知らせの中のふつうの質問には付けない（筆者・語り手が読み手に投げる問いだけ）。
// requests/2026-12-26-question-diamond-mark.json
//
// GENDAI_QUESTION_MARKS … ◇を付ける「か」。[文番号（1から）, 「か」で終わる本文の語句, 働き]。働きは次の3つ。
//   raise … 問題提起。答えが後ろにある
//   claim … 問いの形の主張。「〜ないか」と控えめに言うが、筆者の考え
//   open  … 答えを書かない問い。反語（答えは反対）や、読み手に考えさせる問い
// GENDAI_QUESTION_SKIPS … 付けない「か」。[文番号, 「か」で終わる本文の語句, 理由の記号]。理由は GENDAI_QUESTION_SKIP_REASONS。
// 語句はその文に1回だけ出るように書く。候補（gendaiQuestionCandidates）に当たった「か」は、どちらかに必ず書く
// （tests/gendai-question-marks.test.mjs が止める）。

export const GENDAI_QUESTION_USES = Object.freeze({ raise: '問題提起', claim: '問いの形の主張', open: '答えを書かない問い' })

export const GENDAI_QUESTION_SKIP_REASONS = Object.freeze({
  inner: '文の中に入った「〜か」で、調べる・決める・分かるなどの中身を言うだけ。問いを投げていない',
  whether: '「〜かどうか」で、分かる・決めるなどの中身を言うだけ。問いを投げていない',
  talk: '人物のせりふ・心の中の言葉。筆者・語り手が読み手に投げる問いではない',
  quote: 'かぎかっこで示した、人が考える言葉の例。筆者が読み手に投げる問いではない',
  notice: 'お知らせの「よくある質問」。知りたいことを聞くふつうの質問で、すぐ下に答えがある',
  list: '「〜か、〜か」と並べる言い方。問いを投げていない',
  classic: '古文の引用の中の語。すぐ後の現代語の文の「か」に◇を付ける',
  soon: '「〜かと思うと」「〜かと思えば」（〜するとすぐに）。問いではない',
  choice: '見る人がその場で決める中身を並べた文。筆者が答えを求める問いではない',
  like: '「〜かのように」（まるで〜のように）。問いではない',
})

const rows = (table) => Object.freeze(Object.fromEntries(Object.entries(table).map(([id, list]) => [id, Object.freeze(list.map((row) => Object.freeze(row)))])))

export const GENDAI_QUESTION_MARKS = rows({
  gd_ib_naosu: [[5, 'どんな意味があるのだろうか', 'raise']],
  gd_ib_hougen: [[15, '使われるのだろうか', 'raise']],
  gd_waiting: [[10, '手放してしまったのではないか', 'claim']],
  gd_utsuroi: [[6, '見るものだろうか', 'open']],
  gd_kiroku: [[6, 'なぜだろうか', 'raise']],
  gd_ct_mitate: [[40, '変えるからではないだろうか', 'claim'], [55, 'どこにあるのか', 'raise']],
  gd_ct_ame: [[66, 'ふさわしいだろうか', 'open'], [67, '呼んだだろうか', 'open'], [69, '教えるだろうか', 'open']],
  gd_ct_toshokan: [[36, '開けてもらえないだろうか', 'claim']],
  gd_pv_jikan: [
    [6, '流れるものなのだろうか', 'raise'], [30, '変わったのだろうか', 'raise'], [71, 'どちらが正しい時間か', 'open'],
    [87, '手がかりがあるのではないか', 'claim'],
  ],
  gd_pv_monogatari: [
    [1, '自分とは何か', 'raise'], [9, '何なのだろうか', 'raise'], [44, '変わらないものなのだろうか', 'raise'],
    [92, 'ことなのではないだろうか', 'claim'],
  ],
  gd_pv_wakaru: [
    [22, '同じなのだろうか', 'raise'], [25, 'だれにでもあるのではないだろうか', 'claim'], [35, 'どういうことか', 'raise'],
    [61, 'どうすればよいのか', 'raise'], [86, 'おもしろさがあるのではないだろうか', 'claim'],
  ],
})

export const GENDAI_QUESTION_SKIPS = rows({
  gd_ib_kanna: [[7, '作り直すか', 'whether'], [20, '陽太か', 'talk'], [25, '笑われるか', 'list'], [25, 'しかられるか', 'list']],
  gd_ib_bansou: [[33, '合わせればいいか', 'talk'], [50, 'そうだったのか', 'talk']],
  gd_ib_naosu: [
    [17, 'それを直したか', 'inner'], [31, '仕組みでできているか', 'inner'], [32, '動かしているか', 'inner'], [33, '組まれているか', 'inner'],
    [34, '引いているのか', 'inner'], [42, '直せないだろうか', 'quote'],
  ],
  gd_ib_hougen: [[14, '言葉が通じるか', 'whether'], [14, 'だれと話しているか', 'inner']],
  gd_waiting: [[2, '何を考えているか', 'inner']],
  gd_kotoba_map: [[1, '虹は何色か', 'inner'], [4, '名前をつけるか', 'inner']],
  gd_failure: [[3, 'うまくいったのか', 'inner'], [4, '無理があったのか', 'inner']],
  gd_utsuroi: [[5, '見るものか', 'classic']],
  gd_ct_mitate: [
    [7, '波と見るか', 'choice'], [7, '小さな岩と見るか', 'choice'], [24, '「完成」と考えるか', 'inner'], [56, '見立てるか', 'inner'],
    [59, '中で育ったか', 'inner'],
  ],
  gd_ct_kaku: [
    [5, '何を指すのか', 'inner'], [10, '伝わったか', 'whether'], [23, '何であるか', 'inner'], [30, '分かるだろうか', 'quote'],
    [54, '付いているか', 'whether'], [62, '引き受けたのか', 'inner'],
  ],
  gd_ct_tokei: [[6, '詰めてくれるか', 'talk']],
  gd_ct_ame: [
    [3, 'やまないか', 'inner'], [17, '日が差したか', 'soon'], [24, '傘を持つか', 'whether'], [25, 'ぬれるか', 'list'], [25, 'ぬれないか', 'list'],
    [25, '電車が遅れるか', 'list'], [25, '遅れないか', 'list'],
  ],
  gd_ct_toshokan: [[11, '何時ごろに来ているか', 'inner'], [47, '変わってきたのか', 'inner']],
  gd_ct_gomi: [
    [16, '住んでいるか', 'inner'], [43, '出せますか', 'notice'], [47, '汚れですか', 'notice'], [50, 'いけませんか', 'notice'],
    [57, 'どうすればよいですか', 'notice'],
  ],
  gd_pv_jikan: [[36, '何が起こるか', 'inner'], [59, '消えたか', 'soon']],
  gd_pv_monogatari: [
    [13, '通って帰ったか', 'inner'], [30, '物語の中に置くか', 'inner'], [34, '出来事をつなげるか', 'inner'], [38, 'どうつなぐか', 'inner'],
    [70, 'そうか', 'talk'], [70, '感じていたのか', 'talk'], [84, '道筋の中に置くか', 'inner'],
  ],
  gd_pv_wakaru: [
    [28, '理解したか', 'like'], [38, '答えられるか', 'whether'], [38, '理解しているか', 'whether'], [42, '持ち運べるか', 'inner'],
    [53, '切り落とされたのか', 'inner'], [64, '欠けているのか', 'inner'], [71, '何を問うべきか', 'inner'], [77, '切り落としているか', 'inner'],
  ],
})

// 候補：助詞の「か」（「しか」「なぜか」などの語の一部、「〜かもしれない」、「何人か」「だれか」、「〜とか」を除く）。
const WORD_ENDS = /(?:[なほ]か|静か|わずか|いつか|だれか|誰か|(?<!とは)何か|どこか|なぜか|いくつか|たしか|豊か|確か|細か|明らか|はるか|どちらか|いずれか|しか|おおまか|何人か|(?<!こ)とか|どうか|なめらか|あざやか|いつのまにか)$/u
export function gendaiQuestionCandidates(text) {
  return [...`${text}`.matchAll(/か(?=[。、？」』）]|$|と|を|に(?!限)|は|が(?!み)|も(?!し|の)|の|で|さえ|どうか)/gu)]
    .map((match) => match.index)
    .filter((at) => !WORD_ENDS.test(text.slice(0, at + 1)))
}
/** 台帳の語句の「か」の位置。語句がその文にちょうど1回でなければ -1。 */
export function gendaiQuestionAt(text, phrase) {
  const start = `${text}`.indexOf(phrase)
  return start >= 0 && text.indexOf(phrase, start + 1) < 0 && phrase.endsWith('か') ? start + phrase.length - 1 : -1
}
