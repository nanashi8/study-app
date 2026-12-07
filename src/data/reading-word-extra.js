// 英語の長文の①の段で、辞書と長文の語義で意味が引けない語の意味（人の名前・地名・ハイフンでつないだ語など）。
// 全98本・全2,753文の全単語に当てて、引けなかった語を1語ずつ読んで書いた（数字だけの語は発音だけを出す）。
// 確かめるのは tests/reading-layered-views.test.mjs。

export const READING_WORD_EXTRA = Object.freeze({
  // 人の名前
  alexander: 'アレクサンダー（人の名前）',
  anne: 'アン（人の名前）',
  aya: 'アヤ（人の名前）',
  daiki: 'ダイキ（人の名前）',
  emi: 'エミ（人の名前）',
  emma: 'エマ（人の名前）',
  fleming: 'フレミング（人の名前。ペニシリンを見つけた科学者）',
  frisch: 'フリッシュ（人の名前。ミツバチのダンスを調べた科学者）',
  haruto: 'ハルト（人の名前）',
  hayashi: '林（人の名字）',
  helen: 'ヘレン（人の名前）',
  kaito: 'カイト（人の名前）',
  karl: 'カール（人の名前）',
  keller: 'ケラー（人の名字）',
  kenta: 'ケンタ（人の名前）',
  lisa: 'リサ（人の名前）',
  mai: 'マイ（人の名前）',
  mei: 'メイ（人の名前）',
  mika: 'ミカ（人の名前）',
  mike: 'マイク（人の名前）',
  millers: 'ミラー家の人たち（the Millers）',
  naismith: 'ネイスミス（人の名前。バスケットボールを考えた人）',
  nana: 'ナナ（人の名前）',
  riku: 'リク（人の名前）',
  saki: 'サキ（人の名前）',
  santa: 'サンタ（サンタクロース）',
  sato: '佐藤（人の名字）',
  shiro: 'シロ（犬などの名前）',
  sora: 'ソラ（人の名前）',
  sullivan: 'サリバン（人の名字）',
  taku: 'タク（人の名前）',
  taro: 'タロウ（人の名前）',
  yamada: '山田（人の名字）',
  yui: 'ユイ（人の名前）',
  yuki: 'ユキ（人の名前）',
  yuta: 'ユウタ（人の名前）',
  von: 'フォン（ドイツ語の名前の一部）',
  // 地名・学校・団体などの名前
  aoba: '青葉（病院の名前の一部）',
  britain: 'イギリス',
  europe: 'ヨーロッパ',
  gunma: '群馬（県の名前）',
  higashi: '東（チームの名前）',
  himeji: '姫路（市の名前）',
  kyoto: '京都',
  massachusetts: 'マサチューセッツ（アメリカの州の名前）',
  midori: 'みどり（市と川の名前）',
  minami: '南（学校の名前の一部）',
  nobel: 'ノーベル（ノーベル賞の名前）',
  osaka: '大阪',
  sakura: 'さくら（保育園の名前の一部）',
  sydney: 'シドニー（オーストラリアの都市）',
  tokyo: '東京',
  tomioka: '富岡（地名。富岡製糸場がある）',
  unesco: 'ユネスコ（国連教育科学文化機関）',
  vancouver: 'バンクーバー（カナダの都市）',
  western: '西の（Western Australia＝西オーストラリア州）',
  // 国・人々を表す語
  african: 'アフリカの',
  australian: 'オーストラリアの',
  australians: 'オーストラリアの人々',
  british: 'イギリスの',
  french: 'フランスの',
  indian: 'インドの',
  // ふだんの語・ハイフンでつないだ語
  eve: '前夜（Christmas Eve＝クリスマスイブ）',
  "i'm": '私は〜です（I am を縮めた形）',
  penicillin: 'ペニシリン（最初の抗生物質）',
  washi: '和紙（日本の手すきの紙）',
  'eighteen-year-old': '18歳の',
  'first-year': '1年生の',
  'four-day': '4日間の',
  'long-lived': '長生きの',
  'long-term': '長期の',
  'ninety-nine': '99',
  'perfect-looking': '見た目が完ぺきな',
  'second-year': '2年生の',
  'sell-by': '販売期限の（sell-by date＝販売期限）',
  'six-month': '6か月の',
  'well-lit': '明るく照らされた',
  'well-planned': 'よく計画された',
})

// 2語で1つの略語になるもの（a.m.・p.m. の a と m などを1つにして出す）。[長文・作品の id, 文の番号（1から）, 語の番号（0から）, 見出し, 意味]
export const READING_SPAN_EXTRA = Object.freeze([
  ['br2_community_bus', 4, [10, 11], 'a.m.', '午前'],
  ['br2_community_bus', 4, [15, 16], 'p.m.', '午後'],
])

/** 辞書と長文の語義で引けなかった語の意味（Daiki's のような 's は外して引く）。 */
export function readingWordExtra(key) {
  const word = String(key ?? '').toLowerCase().replace(/’/g, "'")
  const ja = READING_WORD_EXTRA[word] ?? READING_WORD_EXTRA[word.replace(/'s$/, '')]
  return ja ? { ja, id: null } : null
}
