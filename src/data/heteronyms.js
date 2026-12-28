// つづりが同じでも、品詞・意味・時制で発音が変わる英単語（人が1語ずつ決めた台帳、2026-09-16）。
//
// 単語だけを読み上げると、どちらの発音で読むかをつづりから決められず、カードとちがう発音になることがある。
// ここに載せた語は、単語だけを読み上げない（読み上げボタン・再生パネル・長文で単語をタップしたとき）。
// 単語を発音しないので、その語の暗記カードと辞書ページの例文も読み上げない（2026-09-28、利用者の指示）。
// 画面には readings を「使い方で発音が変わる語」として出す。
//
// 載せる基準: 発音辞書（CMU）で読みが品詞・意味で分かれ、次のどれかに当てはまる語。
// - カードの意味やほかの意味に、もう一方の発音の使い方が入っている（record の「記録」など）
// - もう一方の発音の使い方がよく使われる（present の動詞、addict の名詞など）
// - 発音辞書の先頭の読みが、カードの読みとちがう（project など）
// どちらの発音でもよい語（address の名詞、detail など）や、もう一方がまれな語（house の動詞など）は載せず、
// 見直した記録として HETERONYM_CANDIDATES_REVIEWED に置く。
// カードの発音記号は readings のどれかと一致させる（scripts/check-data.mjs）。
const heteronym = (readings) => Object.freeze({
  readings: Object.freeze(readings.map(([use, phonetic]) => Object.freeze({ use, phonetic }))),
})

export const HETERONYMS = Object.freeze({
  abuse: heteronym([['動詞', '/əˈbjuz/'], ['名詞「乱用・虐待」', '/əˈbjus/']]),
  accent: heteronym([['名詞', '/ˈækˌsɛnt/'], ['動詞「強調する」', '/əkˈsɛnt/']]),
  addict: heteronym([['動詞', '/əˈdɪkt/'], ['名詞「中毒者」', '/ˈæˌdɪkt/']]),
  advocate: heteronym([['動詞', '/ˈædvəˌkeɪt/'], ['名詞「擁護者」', '/ˈædvəkət/']]),
  affiliate: heteronym([['動詞', '/əˈfɪliˌeɪt/'], ['名詞「系列会社・支部」', '/əˈfɪliət/']]),
  alternate: heteronym([['動詞', '/ˈɔltɚˌneɪt/'], ['形容詞「代わりの・交互の」', '/ˈɔltɚnət/']]),
  arithmetic: heteronym([['名詞', '/ɚˈɪθməˌtɪk/'], ['形容詞「算数の」', '/ˌɛɹɪθˈmɛtɪk/']]),
  articulate: heteronym([['動詞', '/ɑɹˈtɪkjəˌleɪt/'], ['形容詞「話の明快な」', '/ɑɹˈtɪkjələt/']]),
  associate: heteronym([['動詞', '/əˈsoʊsiˌeɪt/'], ['名詞「仲間」・形容詞', '/əˈsoʊsiət/']]),
  attribute: heteronym([['動詞', '/əˈtɹɪbjut/'], ['名詞「特質」', '/ˈætɹəˌbjut/']]),
  bow: heteronym([['「お辞儀する・屈する」', '/ˈbaʊ/'], ['「弓・ちょう結び」', '/ˈboʊ/']]),
  bowed: heteronym([['「（重みで）曲がった・（頭を）下げた」', '/ˈbaʊd/'], ['「弓の形に反った」', '/ˈboʊd/']]),
  close: heteronym([['動詞「閉じる」', '/ˈkloʊz/'], ['形容詞「近い」', '/ˈkloʊs/']]),
  combat: heteronym([['名詞', '/ˈkɑmbæt/'], ['動詞「戦う」', '/kəmˈbæt/']]),
  combine: heteronym([['動詞', '/kəmˈbaɪn/'], ['名詞「コンバイン（刈り取り機）」', '/ˈkɑmbaɪn/']]),
  compress: heteronym([['動詞', '/kəmˈpɹɛs/'], ['名詞「湿布」', '/ˈkɑmpɹɛs/']]),
  concrete: heteronym([['名詞「コンクリート」', '/ˈkɑnkɹit/'], ['形容詞「具体的な」', '/kənˈkɹit/']]),
  conduct: heteronym([['動詞', '/kənˈdʌkt/'], ['名詞「ふるまい」', '/ˈkɑndəkt/']]),
  conflict: heteronym([['名詞', '/ˈkɑnflɪkt/'], ['動詞「対立する」', '/kənˈflɪkt/']]),
  console: heteronym([['動詞「慰める」', '/kənˈsoʊl/'], ['名詞「操作盤・ゲーム機」', '/ˈkɑnsoʊl/']]),
  content: heteronym([['名詞「中身・内容」', '/ˈkɑntɛnt/'], ['形容詞「満足して」・動詞「満足させる」', '/kənˈtɛnt/']]),
  contest: heteronym([['名詞', '/ˈkɑntɛst/'], ['動詞「争う」', '/kənˈtɛst/']]),
  contract: heteronym([['名詞', '/ˈkɑnˌtɹækt/'], ['動詞「縮小する」', '/kənˈtɹækt/']]),
  contrast: heteronym([['名詞', '/ˈkɑntɹæst/'], ['動詞「対比する」', '/kənˈtɹæst/']]),
  converse: heteronym([['動詞「会話する」', '/kənˈvɝs/'], ['形容詞「逆の」・名詞「逆」', '/ˈkɑnvɚs/']]),
  convert: heteronym([['動詞', '/kənˈvɝt/'], ['名詞「改宗者」', '/ˈkɑnvɚt/']]),
  convict: heteronym([['名詞', '/ˈkɑnvɪkt/'], ['動詞「有罪と判決する」', '/kənˈvɪkt/']]),
  coordinate: heteronym([['動詞', '/koʊˈɔɹdəˌneɪt/'], ['名詞「座標」', '/koʊˈɔɹdənət/']]),
  decrease: heteronym([['動詞', '/dɪˈkɹis/'], ['名詞「減少」', '/ˈdiˌkɹis/']]),
  degenerate: heteronym([['動詞', '/dɪˈdʒɛnɚˌeɪt/'], ['形容詞「退化した」', '/dɪˈdʒɛnɚət/']]),
  delegate: heteronym([['動詞', '/ˈdɛləˌɡeɪt/'], ['名詞「代表」', '/ˈdɛləɡət/']]),
  defect: heteronym([['名詞「欠陥・故障」', '/ˈdifɛkt/'], ['動詞「寝返る・亡命する」', '/dɪˈfɛkt/']]),
  desert: heteronym([['名詞「砂漠」', '/ˈdɛzɚt/'], ['動詞「見捨てる」', '/dɪˈzɝt/']]),
  diffuse: heteronym([['動詞', '/dɪˈfjuz/'], ['形容詞「散漫な」', '/dɪˈfjus/']]),
  digest: heteronym([['動詞', '/daɪˈdʒɛst/'], ['名詞「要約」', '/ˈdaɪdʒɛst/']]),
  discharge: heteronym([['動詞', '/dɪsˈtʃɑɹdʒ/'], ['名詞「放出・除隊」', '/ˈdɪsˌtʃɑɹdʒ/']]),
  discount: heteronym([['名詞', '/ˈdɪskaʊnt/'], ['動詞「割り引く」', '/dɪˈskaʊnt/']]),
  duplicate: heteronym([['動詞', '/ˈdupləˌkeɪt/'], ['名詞「複製」・形容詞', '/ˈdupləkət/']]),
  elaborate: heteronym([['動詞', '/ɪˈlæbɚˌeɪt/'], ['形容詞「精巧な」', '/ɪˈlæbɹət/']]),
  escort: heteronym([['動詞', '/ɛˈskɔɹt/'], ['名詞「護衛」', '/ˈɛskɔɹt/']]),
  estimate: heteronym([['動詞', '/ˈɛstəˌmeɪt/'], ['名詞「見積もり」', '/ˈɛstəmət/']]),
  excuse: heteronym([['動詞「許す」', '/ɪkˈskjuz/'], ['名詞「言い訳」', '/ɪkˈskjus/']]),
  expatriate: heteronym([['名詞・形容詞', '/ɛkˈspeɪtɹiət/'], ['動詞「国外に移り住む」', '/ɛkˈspeɪtɹiˌeɪt/']]),
  exploit: heteronym([['動詞', '/ɪkˈsplɔɪt/'], ['名詞「偉業」', '/ˈɛkˌsplɔɪt/']]),
  export: heteronym([['動詞', '/ɪkˈspɔɹt/'], ['名詞「輸出品」', '/ˈɛkspɔɹt/']]),
  extract: heteronym([['動詞', '/ɪkˈstɹækt/'], ['名詞「抽出物・抜粋」', '/ˈɛkˌstɹækt/']]),
  graduate: heteronym([['名詞', '/ˈɡɹædʒəwət/'], ['動詞「卒業する」', '/ˈɡɹædʒəˌweɪt/']]),
  impact: heteronym([['名詞', '/ˈɪmpækt/'], ['動詞「影響を与える」', '/ˌɪmˈpækt/']]),
  implant: heteronym([['動詞', '/ɪmˈplænt/'], ['名詞「移植物」', '/ˈɪmˌplænt/']]),
  import: heteronym([['動詞', '/ɪmˈpɔɹt/'], ['名詞「輸入品」', '/ˈɪmˌpɔɹt/']]),
  incense: heteronym([['動詞「激怒させる」', '/ɪnˈsɛns/'], ['名詞「香」', '/ˈɪnˌsɛns/']]),
  incline: heteronym([['動詞', '/ɪnˈklaɪn/'], ['名詞「傾斜」', '/ˈɪnklaɪn/']]),
  increase: heteronym([['動詞', '/ɪnˈkɹis/'], ['名詞「増加」', '/ˈɪnˌkɹis/']]),
  insult: heteronym([['名詞', '/ˈɪnˌsʌlt/'], ['動詞「侮辱する」', '/ˌɪnˈsʌlt/']]),
  intern: heteronym([['名詞', '/ˈɪntɚn/'], ['動詞「収容する」', '/ɪnˈtɝn/']]),
  intrigue: heteronym([['動詞', '/ɪnˈtɹiɡ/'], ['名詞「陰謀」', '/ˈɪntɹiɡ/']]),
  invalid: heteronym([['形容詞「無効な」', '/ɪnˈvæləd/'], ['名詞「病人」', '/ˈɪnvələd/']]),
  lead: heteronym([['動詞「導く」', '/ˈlid/'], ['名詞「鉛」', '/ˈlɛd/']]),
  live: heteronym([['動詞「住む・生きる」', '/ˈlɪv/'], ['形容詞「生きている・生の」', '/ˈlaɪv/']]),
  minute: heteronym([['名詞「分」', '/ˈmɪnət/'], ['形容詞「微小な」', '/maɪˈnut/']]),
  misread: heteronym([['現在形・原形', '/mɪsˈɹid/'], ['過去形・過去分詞', '/mɪsˈɹɛd/']]),
  misuse: heteronym([['動詞', '/mɪˈsjuz/'], ['名詞「誤用・悪用」', '/mɪˈsjus/']]),
  object: heteronym([['名詞', '/ˈɑbdʒɛkt/'], ['動詞「反対する」', '/əbˈdʒɛkt/']]),
  overflow: heteronym([['動詞', '/ˌoʊvɚˈfloʊ/'], ['名詞「あふれ」', '/ˈoʊvɚˌfloʊ/']]),
  perfect: heteronym([['形容詞', '/ˈpɝˌfɪkt/'], ['動詞「完成させる」', '/pɚˈfɛkt/']]),
  permit: heteronym([['動詞', '/pɚˈmɪt/'], ['名詞「許可証」', '/ˈpɝˌmɪt/']]),
  present: heteronym([['名詞・形容詞', '/ˈpɹɛzənt/'], ['動詞「贈る・示す」', '/pɹiˈzɛnt/']]),
  produce: heteronym([['動詞', '/pɹəˈdus/'], ['名詞「農産物」', '/ˈpɹoʊdus/']]),
  progress: heteronym([['名詞', '/ˈpɹɑˌɡɹɛs/'], ['動詞「進展する」', '/pɹəˈɡɹɛs/']]),
  project: heteronym([['動詞', '/pɹəˈdʒɛkt/'], ['名詞「計画」', '/ˈpɹɑdʒɛkt/']]),
  protest: heteronym([['名詞', '/ˈpɹoʊˌtɛst/'], ['動詞「抗議する」', '/pɹəˈtɛst/']]),
  read: heteronym([['現在形・原形', '/ˈɹid/'], ['過去形・過去分詞', '/ˈɹɛd/']]),
  rebel: heteronym([['動詞', '/ɹɪˈbɛl/'], ['名詞「反逆者」', '/ˈɹɛbəl/']]),
  recall: heteronym([['動詞', '/ɹɪˈkɔl/'], ['名詞「回収・記憶」', '/ˈɹiˌkɔl/']]),
  record: heteronym([['動詞', '/ɹəˈkɔɹd/'], ['名詞「記録」', '/ˈɹɛkɚd/']]),
  refill: heteronym([['動詞', '/ɹiˈfɪl/'], ['名詞「詰め替え品」', '/ˈɹifɪl/']]),
  refund: heteronym([['名詞', '/ˈɹiˌfʌnd/'], ['動詞「返金する」', '/ɹɪˈfʌnd/']]),
  resume: heteronym([['動詞「再開する」', '/ɹɪˈzum/'], ['名詞「履歴書（résumé）」', '/ˈɹɛzəˌmeɪ/']]),
  reuse: heteronym([['動詞', '/ɹiˈjuz/'], ['名詞「再利用」', '/ɹiˈjus/']]),
  row: heteronym([['「列・並び」「（舟を）こぐ」', '/ˈɹoʊ/'], ['「口論・騒ぎ」', '/ˈɹaʊ/']]),
  separate: heteronym([['動詞', '/ˈsɛpɚˌeɪt/'], ['形容詞「別々の」', '/ˈsɛpɹət/']]),
  sow: heteronym([['動詞「（種を）まく」', '/ˈsoʊ/'], ['名詞「雌豚」', '/ˈsaʊ/']]),
  subject: heteronym([['名詞・形容詞', '/ˈsʌbdʒɪkt/'], ['動詞「従わせる」', '/səbˈdʒɛkt/']]),
  subordinate: heteronym([['名詞・形容詞', '/səˈbɔɹdənət/'], ['動詞「従属させる」', '/səˈbɔɹdəˌneɪt/']]),
  supplement: heteronym([['名詞', '/ˈsʌpləmənt/'], ['動詞「補う」', '/ˌsʌpləˈmɛnt/']]),
  surcharge: heteronym([['名詞', '/ˈsɝˌtʃɑɹdʒ/'], ['動詞「追加料金を課す」', '/sɚˈtʃɑɹdʒ/']]),
  survey: heteronym([['名詞', '/ˈsɝˌveɪ/'], ['動詞「調査する」', '/sɚˈveɪ/']]),
  suspect: heteronym([['動詞', '/səˈspɛkt/'], ['名詞「容疑者」', '/ˈsʌˌspɛkt/']]),
  tear: heteronym([['「裂く・裂け目」', '/ˈtɛɹ/'], ['「涙」', '/ˈtɪɹ/']]),
  torment: heteronym([['動詞', '/tɔɹˈmɛnt/'], ['名詞「苦痛」', '/ˈtɔɹˌmɛnt/']]),
  transfer: heteronym([['動詞', '/tɹænsˈfɝ/'], ['名詞「移動・乗り換え」', '/ˈtɹænsfɚ/']]),
  transport: heteronym([['動詞', '/tɹænˈspɔɹt/'], ['名詞「輸送（機関）」', '/ˈtɹænspɔɹt/']]),
  update: heteronym([['動詞', '/ʌpˈdeɪt/'], ['名詞「最新情報」', '/ˈʌpˌdeɪt/']]),
  upgrade: heteronym([['動詞', '/ʌpˈɡɹeɪd/'], ['名詞「格上げ」', '/ˈʌpˌɡɹeɪd/']]),
  use: heteronym([['動詞', '/ˈjuz/'], ['名詞「使用」', '/ˈjus/']]),
  wind: heteronym([['名詞「風」', '/ˈwɪnd/'], ['動詞「巻く・曲がりくねる」', '/ˈwaɪnd/']]),
  wound: heteronym([['名詞「傷」・動詞「傷つける」', '/ˈwund/'], ['wind（巻く）の過去形・過去分詞', '/ˈwaʊnd/']]),
})

// 発音辞書では読みが分かれる（scripts/heteronym-candidates.mjs が拾う）が、読み分けの注意は出さないと決めた語。
// どちらの発音でもよい語、もう一方の使い方がまれな語、発音辞書の読みの揺れ（英米差など）。
export const HETERONYM_CANDIDATES_REVIEWED = Object.freeze([
  'abstract', 'address', 'adequate', 'adult', 'adverse', 'advertisement', 'ally', 'amenable',
  'appropriate', 'approximate', 'cavalier', 'cerebral', 'compact', 'comparable', 'complex',
  'compound', 'concert', 'concomitant', 'confound', 'construct', 'contrary', 'correlate', 'costume',
  'cyclical', 'decade', 'decreased', 'deliberate', 'derisive', 'desolate', 'detach',
  'detail', 'detour', 'devise', 'dictate', 'dictator', 'disabuse', 'disparate', 'dispatcher',
  'effect', 'effective', 'effectively', 'eighteen', 'eleven', 'eleventh', 'emerge', 'emergence',
  'emergency', 'emotion', 'emotional', 'engine', 'epicurean', 'epoch', 'era', 'erode', 'erupt',
  'espouse', 'essay', 'evacuation', 'excerpt', 'excess', 'fertile', 'fifteen', 'finance', 'fine',
  'formidable', 'fourteen', 'get', 'grandiose', 'haphazardly', 'hostile', 'impasse', 'impress',
  'improvise', 'impulse', 'inadequate', 'increased', 'inequality', 'information', 'inherent',
  'inhospitable', 'insert', 'inside', 'insubordinate', 'intimate', 'into', 'kilometer', 'leisure',
  'lever', 'levy', 'moderate', 'morass', 'museum', 'navigation', 'nominate', 'obsolete', 'offset',
  'outlast', 'overt', 'penalize', 'plethora', 'postulate', 'protract', 'radiate', 'recap', 'recess',
  'redress', 'refuse', 'reject', 'research', 'route', 'simulate', 'sixteen', 'sometimes',
  'submarine', 'transform', 'umbrella', 'underestimate', 'unfair', 'upright', 'uprising', 'upset',
  'vehement', 'versatile', 'versus', 'when', 'windy', 'yourself', 'zealot',
  // 2026-12-18 英和辞書の抜けを埋めた語（requests/2026-12-18-dictionary-basic-word-gaps.json）。発音辞書の読みの揺れで、意味は変わらない。
  'akin', 'automobile', 'cannot',
  // 2026-12-19、英和辞書の抜けを見出し語にした（d〜h）。発音辞書の読みの差は強勢の置き方だけで、品詞や意味では変わらない。
  'effectiveness', 'emotionally',
  // 2026-12-28、同じ依頼で i〜l を足した。id は、カードで教える身分証明書の ID（アイディー）だけを読む。発音辞書のもう1つの読み（イド）は
  // 心理学の用語で、カードにない意味。inherently の読みの差は母音の揺れだけで、品詞や意味では変わらない。
  'id', 'inherently',
  // 2026-12-28 q〜r（reading の町の名前・reset などのアクセントのゆれで、学ぶ意味では1つの読み）
  'reading', 'reset', 'rewrite', 'romance',
  // 2026-12-28 s〜z（segment・sophisticate・syndicate は名詞の読み、winded は「息を切らした」の読みで、学ぶ品詞・意味では1つの読み）
  'segment', 'sophisticate', 'syndicate', 'unreadable', 'winded', 'yourselves',
])
