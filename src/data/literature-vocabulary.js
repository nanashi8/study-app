// 名作本文の語彙予習。
//
// 英語は本文の全トークンを活用形ごとに解決し、同じ見出し語へまとめる。
// 共通辞書にない固有名詞・古風な語も作品専用カードにして、本文から消さない。
// 古典・漢文は共通単語カードに加え、朗読の全区切りを原文→現代語訳の
// 「本文語句」カードにすることで、本文全体を漏れなく予習できるようにする。

import { getWord } from './vocab.js'
import { getKoten } from './koten.js'
import { getKanbunVocab } from './kanbun-vocab.js'
import { resolvePassageWord } from './passage-gloss.js'
import { LITERATURE_FULL_TEXT_GLOSS } from './literature-full-text/gloss.js'
import { tokenize } from '../lib/text.js'
import { literatureSentences } from './literature-sentences.js'

export const LITERATURE_ENGLISH_GLOSS = Object.freeze({
  '8': '8ドル（金額）',
  alice: 'アリス（人名）',
  alleys: '路地・細い道（複数）',
  aloft: '高い所に・上方に',
  anything: '何か・どんなものでも',
  battery: '砲台のある岬（ニューヨーク南端の地名）',
  bennet: 'ベネット（姓）',
  bingley: 'ビングリー（姓）',
  bulldozing: '強引に押し切ること',
  burned: '焼けた・ひりひりした',
  burning: '燃えるような・ひどく熱い',
  butcher: '肉屋',
  came: '来た（comeの過去形）',
  'can’t': '〜できない（cannot）',
  cents: 'セント（貨幣単位、複数）',
  chaise: '軽い四輪馬車',
  china: '中国',
  christmas: 'クリスマス',
  circumambulate: 'ぐるりと歩いて回る',
  clinched: 'しっかり固定された・縛り付けられた',
  coenties: 'コーエンティーズ（ニューヨークの地名）',
  corlears: 'コーリアーズ（ニューヨークの地名）',
  councillors: '議員・評議員たち',
  crystal: '水晶・水晶のように澄んだもの',
  della: 'デラ（人名）',
  dreamy: '夢見るような・ぼんやりした',
  'eighty-seven': '87',
  england: 'イングランド',
  ever: 'これまでに・いつでも',
  favoured: '特に好意を受けた・恵まれた',
  feet: '足（footの複数）・フィート',
  'five-and-twentieth': '25番目の（古風な言い方）',
  france: 'フランス',
  gilded: '金箔をかぶせた・金色に飾った',
  gold: '金・黄金',
  gone: '行ってしまった・なくなった（goの過去分詞）',
  grocer: '食料品店主・食料品店',
  heard: '聞いた（hearの過去・過去分詞）',
  heaven: '天・天国',
  heralded: '到来を告げた・前触れとなった',
  howl: '大声で泣く・遠ぼえする',
  imputation: '非難・悪いことを人のせいにすること',
  incredulity: '信じようとしないこと・疑い',
  indian: 'インドの・インド人の',
  inlanders: '内陸に住む人々',
  instigates: '引き起こす・そそのかす',
  isles: '島々',
  landsmen: '陸で暮らす人々・船乗りでない人々',
  lath: '木ずり（壁下地の細い木材）',
  lee: '風下・風の当たらない側',
  lest: '〜しないように・〜するといけないので',
  let: '貸し出された',
  loaves: 'パンのかたまり（loafの複数）',
  london: 'ロンドン',
  leagues: 'リーグ（距離の単位、複数）',
  manhattoes: 'マンハッタン（古い呼び名）',
  men: '男性たち・人々（manの複数）',
  michaelmas: 'ミカエル祭（9月29日）',
  mistress: '女主人・女性の家長',
  mole: '防波堤・突堤',
  morris: 'モリス（姓）',
  mr: '〜氏・〜さん（男性の敬称）',
  mrs: '〜夫人・〜さん（既婚女性の敬称）',
  neighbourhood: '近所・地域（英国式つづり）',
  netherfield: 'ネザーフィールド（屋敷名）',
  nigh: '近くに・近い（古風な語）',
  northward: '北へ・北向きに',
  oh: 'ああ・まあ（驚きなどの声）',
  parsimony: '極端な倹約・けち',
  plaster: 'しっくい・石こう',
  pennies: 'ペニー硬貨（pennyの複数）',
  pent: '閉じ込められた',
  per: '〜につき・〜ごとに',
  'pier-heads': '桟橋の先端（複数）',
  pop: 'ぽんと飛び込む・急に入る',
  possibly: 'できる限り・ひょっとすると',
  predominating: '大部分を占める・最も目立つ',
  property: '所有物・当然自分のものにできる相手',
  prophetic: '予言の・未来を告げる',
  quite: 'まったく・かなり',
  'rabbit-hole': 'ウサギ穴',
  ran: '走った（runの過去形）',
  revelations: '啓示・明らかにされたこと（複数）',
  reveries: '空想・物思い（複数）',
  rigging: '船の帆柱を支える綱具',
  rightful: '当然の権利がある',
  sabbath: '安息日・日曜日',
  sapphires: 'サファイア（複数）',
  seaward: '海の方へ・海向きの',
  sentinels: '見張り番・歩哨（複数）',
  'seventy-five': '75',
  sight: '視界・見える範囲',
  sixty: '60',
  miles: 'マイル（距離の単位、複数）',
  sniffles: '鼻をすする泣き方・すすり泣き',
  southcott: 'サウスコット（人名）',
  spiles: '桟橋を支える杭（複数）',
  superlative: '最上級の・極端な',
  surf: '打ち寄せる波・波しぶき',
  'sword-hilt': '剣のつか',
  taken: '取られた・借りられた（takeの過去分詞）',
  thence: 'そこから（古風な語）',
  thither: 'そこへ（古風な語）',
  throne: '王座・王位',
  unpractical: '実際的でない・現実離れした',
  upon: '〜の上に・〜すると',
  avenues: '大通り（複数）',
  'waistcoat-pocket': 'チョッキのポケット',
  'water-gazers': '水面を見つめる人々',
  waterward: '水辺の方へ',
  weathercock: '風見鶏',
  went: '行った（goの過去形）',
  westminster: 'ウェストミンスター（ロンドンの地名）',
  wharves: '波止場（wharfの複数）',
  whitehall: 'ホワイトホール（ニューヨークの地名）',
  worst: '最悪の（badの最上級）',
  yonder: '向こうの・あちらに（古風な語）',
  lain: '置かれていた（lieの過去分詞）',
  bouts: '（病気の）ひとしきり（複数）',
  penholder: 'ペン軸',
  reproachfully: '責めるように・恨めしそうに',
  dust: 'ほこり',
  forefinger: '人さし指',
  tottenham: 'トテナム（ロンドンの通りの名）',
  'token': 'しるし（by the same token＝ついでに言えば）',
  'paper-weight': '文鎮',
  shilling: 'シリング（昔のイギリスの硬貨）',
  shone: '光った（shineの過去形）',
  varnish: 'ニス',
  callosity: '（皮膚の）たこ',
  necessity: '必要・やむをえないこと',
  'sick-dazzled': '疲れて目がくらくらした',
  shimmered: 'きらめいた',
  madness: '狂気・気がふれること',
  hillside: '丘の斜面',
  larches: 'カラマツ（複数）',
  skylark: 'ヒバリ',
  childhood: '子ども時代',
  youthful: '若い・若さゆえの',
  shoemaker: '靴屋',
  boots: '靴・長靴（複数）',
  unreason: '理屈の通らなさ',
  journeywork: '雇われてする手間仕事',
  purchasers: '買い手（複数）',
  fume: '腹を立てる',
  unborn: 'まだ生まれていない',
  posthumous: '死後の',
  armchair: 'ひじかけいす',
  gods: '神々',
  exquisite: 'この上なくすばらしい',
  beloved: '愛する',
  rustle: 'さらさら・かさかさいう音',
  housekeeper: '家政婦',
  'low-voiced': '声の低い',
  'light-footed': '足音の軽い・足どりの軽い',
  'breakfast-time': '朝食の時間',
  clink: 'かちゃりという音',
  crockery: '陶器の食器',
  undreamt: '夢にも思われない（undreamt of）',
  bedtime: '寝る時間',
  'self-torments': '自分で自分を苦しめること（複数）',
  freshness: 'みずみずしさ・新鮮さ',
  superfluity: '余分・ゆとり',
  intramural: '壁の内側の・家の中の',
  creak: 'きしむ',
  unkindly: '思いやりのない・意地悪な',
  draught: 'すきま風（英国式つづり）',
  'muscle-ache': '筋肉の痛み',
  trifles: 'ささいなこと（複数）',
  'wall-paper': '壁紙',
  unobtrusive: '目立たない・押しつけがましくない',
  'book-room': '本の部屋・書斎',
  homeless: '家のない・わが家のない',
  hap: '運・めぐり合わせ（古風な語）',
  nagging: 'しつこく悩ませる',
  perchance: 'ひょっとしたら（古風な語）',
  emphasis: '強調・強め',
  whilst: '〜する間（whileの古い形）',
  joyous: 'うれしい・喜びに満ちた',
  wherewithal: '必要なお金・資金',
  litany: '連祷（れんとう）（くり返して唱える祈り）',
  lodgings: '下宿・間借りの部屋',
  'boarding-houses': 'まかない付きの下宿屋（複数）',
  abode: '住まい',
  ports: '港（複数）',
  afar: '遠くに（afar off＝遠く離れて）',
  sonorous: 'よく響く',
  philosopher: '哲学者',
  cosmopolite: '世界のどこでも暮らせる人・世界人',
})

// 共通辞書では拾えない不規則形も、意味が同じ既存語には進捗を接続する。
// ja は本文中の表層形に合わせ、id は共通辞書の保存先を示す。
export const LITERATURE_ENGLISH_FORM_ALIASES = Object.freeze({
  anything: Object.freeze({ id: 'any', ja: '何か・どんなものでも' }),
  announcing: Object.freeze({ id: 'announce', ja: '告げること・発表すること' }),
  came: Object.freeze({ id: 'come', ja: '来た（comeの過去形）' }),
  councillors: Object.freeze({ id: 'council', ja: '議員・評議員たち' }),
  favoured: Object.freeze({ id: 'favor', ja: '特に好意を受けた・恵まれた' }),
  feet: Object.freeze({ id: 'foot', ja: '足（footの複数）' }),
  gone: Object.freeze({ id: 'go', ja: '行ってしまった・なくなった' }),
  heard: Object.freeze({ id: 'hear', ja: '聞いた（hearの過去・過去分詞）' }),
  inlanders: Object.freeze({ id: 'inland', ja: '内陸に住む人々' }),
  isles: Object.freeze({ id: 'island', ja: '島々' }),
  loaves: Object.freeze({ id: 'loaf', ja: 'パンのかたまり（複数）' }),
  men: Object.freeze({ id: 'man', ja: '男性たち・人々' }),
  northward: Object.freeze({ id: 'north', ja: '北へ・北向きに' }),
  possibly: Object.freeze({ id: 'possible', ja: 'できる限り・ひょっとすると' }),
  ran: Object.freeze({ id: 'run', ja: '走った（runの過去形）' }),
  revelations: Object.freeze({ id: 'reveal', ja: '啓示・明らかにされたこと（複数）' }),
  rightful: Object.freeze({ id: 'right', ja: '当然の権利がある' }),
  seaward: Object.freeze({ id: 'sea', ja: '海の方へ・海向きの' }),
  taken: Object.freeze({ id: 'take', ja: '取られた・借りられた' }),
  waterward: Object.freeze({ id: 'water', ja: '水辺の方へ' }),
  went: Object.freeze({ id: 'go', ja: '行った（goの過去形）' }),
  worst: Object.freeze({ id: 'bad', ja: '最悪の（badの最上級）' }),
})

const contextGloss = (ja, id) => Object.freeze(
  id === undefined ? { ja } : { ja, id },
)

// 作品本文で使われている意味を優先する語義表。
// 共通辞書に別の品詞・語義しかない場合は id:null とし、誤った進捗へ結び付けない。
// `s文の番号:語` は、同じ作品内でも用法が変わる語にだけ使う（文の番号は literature-sentences.js の番号）。
export const LITERATURE_ENGLISH_CONTEXT_GLOSS = Object.freeze({
  lit_en_moby_dick_water_gazers: Object.freeze({
    insular: contextGloss('島のような・島にある'),
    belted: contextGloss('ぐるりと縁取られた・囲まれた'),
    round: contextGloss('ぐるりと・周囲を'),
    's10:right': contextGloss('右へ'),
    left: contextGloss('左へ'),
    's10:take': contextGloss('（通りが人を）導く'),
    extreme: contextGloss('いちばん端の'),
    downtown: contextGloss('町のいちばん南の部分', null),
    noble: contextGloss('立派な・堂々とした'),
    washed: contextGloss('波に洗われた'),
    cooled: contextGloss('風で冷やされた'),
    previous: contextGloss('それより前の'),
    land: contextGloss('陸地'),
    hook: contextGloss('フック（地名の一部）', null),
    slip: contextGloss('スリップ（船着場の地名）', null),
    posted: contextGloss('配置されて立っている'),
    like: contextGloss('〜のように'),
    fixed: contextGloss('心を奪われた・没頭した'),
    seated: contextGloss('腰を下ろした・座っている'),
    still: contextGloss('さらに・いっそう'),
    better: contextGloss('もっとよい・もっとよく', 'good'),
    days: contextGloss('平日'),
    tied: contextGloss('売り台につながれた'),
    counters: contextGloss('売り台・カウンター'),
    nailed: contextGloss('釘付けにされた'),
    benches: contextGloss('作業台・長いす'),
    pacing: contextGloss('歩きながら進む'),
    straight: contextGloss('まっすぐに'),
    bound: contextGloss('今にも〜しそうな・〜へ向かう'),
    content: contextGloss('満足させる'),
    extremest: contextGloss('いちばん端の・最果ての'),
    's25:just': contextGloss('まさに・ぎりぎり'),
    possibly: contextGloss('できる限り'),
    virtue: contextGloss('磁力・ものを引き付ける働き', null),
    needles: contextGloss('羅針盤の針'),
  }),
  lit_en_pride_prejudice_netherfield: Object.freeze({
    universally: contextGloss('世間一般に・広く'),
    single: contextGloss('独身の'),
    possession: contextGloss('所有・持っていること'),
    fortune: contextGloss('財産・資産'),
    's1:want': contextGloss('必要として・求めて'),
    's2:little': contextGloss('ほとんど〜ない'),
    's2:may': contextGloss('〜であっても・〜かもしれない', null),
    entering: contextGloss('初めて入って来ること'),
    well: contextGloss('しっかりと・深く'),
    fixed: contextGloss('固く根付いた'),
    minds: contextGloss('心・考え'),
    surrounding: contextGloss('周囲の・近隣の'),
    dear: contextGloss('あなた・親愛なる人への呼びかけ'),
    lady: contextGloss('夫人・妻'),
    park: contextGloss('パーク（屋敷名の一部）', null),
    last: contextGloss('とうとう・ついに'),
    returned: contextGloss('言い返した・返答した'),
    long: contextGloss('ロング（姓）', null),
    's6:made': contextGloss('答えをしなかった'),
    taken: contextGloss('借りられた・入居者が決まった'),
    cried: contextGloss('叫んだ・声を上げた'),
    impatiently: contextGloss('いらだって・待ちきれずに'),
    hearing: contextGloss('聞くこと'),
    invitation: contextGloss('話し始めるきっかけ'),
    why: contextGloss('ねえ・ほら（話を切り出す声）'),
    place: contextGloss('屋敷・その場所'),
    delighted: contextGloss('とても気に入った・喜んだ'),
    agreed: contextGloss('合意した・契約した'),
    's10:take': contextGloss('入居する・手に入れる'),
    sure: contextGloss('もちろん（to be sure）'),
    fine: contextGloss('すばらしい・好都合な'),
    thing: contextGloss('こと・好機'),
  }),
  lit_en_tale_two_cities_times: Object.freeze({
    best: contextGloss('最良の（goodの最上級）', 'good'),
    times: contextGloss('時代・時世'),
    before: contextGloss('前方に・待ち受けて'),
    direct: contextGloss('まっすぐに'),
    short: contextGloss('要するに（in short）'),
    far: contextGloss('それほど・その程度まで'),
    like: contextGloss('〜によく似て'),
    present: contextGloss('現在の・今の'),
    noisiest: contextGloss('最も声高な'),
    authorities: contextGloss('権威ある論者たち'),
    received: contextGloss('評価された・受け止められた'),
    fair: contextGloss('美しい'),
    clearer: contextGloss('より明らかな'),
    state: contextGloss('国家・政府'),
    preserves: contextGloss('保護区・特権として囲い込んだ領域', null),
    settled: contextGloss('安定して決着している'),
    's4:ever': contextGloss('永久に（for ever）'),
    's5:lord': contextGloss('主・キリスト'),
    conceded: contextGloss('認められていた'),
    favoured: contextGloss('恵まれたとされた'),
    attained: contextGloss('到達した・迎えた'),
    private: contextGloss('一兵卒・兵士'),
    's7:life': contextGloss('近衛騎兵隊（Life Guardsの一部）'),
    guards: contextGloss('近衛騎兵隊'),
    appearance: contextGloss('登場・到来'),
    arrangements: contextGloss('手はず・準備'),
    swallowing: contextGloss('のみ込むこと・壊滅させること'),
  }),
  lit_en_alice_rabbit_hole: Object.freeze({
    beginning: contextGloss('〜し始めている'),
    's1:get': contextGloss('〜になる'),
    tired: contextGloss('うんざりした・飽きた'),
    's1:by': contextGloss('〜のそばに'),
    's2:by': contextGloss('〜のそばに'),
    having: contextGloss('〜があること・持つこと'),
    use: contextGloss('役立つこと・用途'),
    remarkable: contextGloss('不思議な・珍しい'),
    's4:out': contextGloss('普通から外れて'),
    's4:way': contextGloss('普通・いつものあり方'),
    hear: contextGloss('聞く'),
    itself: contextGloss('自分自身に・独りで'),
    dear: contextGloss('たいへんだ・ああ'),
    watch: contextGloss('腕時計・懐中時計'),
    hurried: contextGloss('急いで先へ進んだ'),
    started: contextGloss('ぱっと立ち上がった'),
    burning: contextGloss('好奇心でいっぱいになった'),
    's6:after': contextGloss('〜を追って'),
    's6:just': contextGloss('ちょうど間に合って'),
    's6:see': contextGloss('目にする'),
    pop: contextGloss('ぽんと飛び込む'),
    's7:went': contextGloss('入って行った'),
    considering: contextGloss('考えること'),
    world: contextGloss('いったい（強調）'),
    's7:get': contextGloss('外へ出る'),
  }),
  lit_en_happy_prince_statue: Object.freeze({
    gilded: contextGloss('金箔でおおわれた'),
    's2:leaves': contextGloss('薄い葉・箔（leafの複数）', 'leaf'),
    's2:fine': contextGloss('上質な・純度の高い'),
    admired: contextGloss('ほめたたえられた'),
    remarked: contextGloss('評した・述べた'),
    wished: contextGloss('〜したがった'),
    reputation: contextGloss('評判'),
    having: contextGloss('持っていること'),
    tastes: contextGloss('趣味・鑑賞眼'),
    only: contextGloss('ただし・とはいえ'),
    's4:quite': contextGloss('完全に・まったく'),
    so: contextGloss('それほど・同じくらい'),
    added: contextGloss('付け加えて言った', 'add'),
    fearing: contextGloss('〜を恐れて'),
    lest: contextGloss('〜するといけないので'),
    should: contextGloss('〜するのではないか'),
    like: contextGloss('〜のように'),
    's5:crying': contextGloss('欲しがって泣いている'),
    's6:crying': contextGloss('欲しがって泣いている'),
    dreams: contextGloss('夢にも思う'),
    's7:as': contextGloss('〜しながら・〜するとき'),
    's8:as': contextGloss('〜しながら・〜するとき'),
    // the moon rose の rose は rise の過去形（共通辞書の「バラ」ではない。requests/2026-12-17-compound-noun-gloss.json）。
    's101:rose': contextGloss('のぼった（rise の過去形）', 'rise'),
    's133:rose': contextGloss('のぼった（rise の過去形）', 'rise'),
  }),
  lit_en_gift_of_magi_opening: Object.freeze({
    // a little singed cat の singed は singe（こがす）の過去分詞（共通辞書の sing「歌う」ではない）。
    's130:singed': contextGloss('毛をこがした（singe の過去分詞）', null),
    saved: contextGloss('貯めた・節約して残した'),
    bulldozing: contextGloss('強引に値切ること'),
    vegetable: contextGloss('野菜を売る'),
    'one’s': contextGloss('人の・自分の'),
    burned: contextGloss('熱くなった・赤くなった'),
    close: contextGloss('細かな・厳しい'),
    dealing: contextGloss('値切り・取引'),
    implied: contextGloss('暗に示した'),
    clearly: contextGloss('どう見ても・明らかに'),
    instigates: contextGloss('考えを呼び起こす'),
    moral: contextGloss('教訓めいた'),
    's10:reflection': contextGloss('考え・省察'),
    's10:made': contextGloss('〜からできている'),
    's10:up': contextGloss('構成して（made up of）'),
    predominating: contextGloss('いちばん多くを占めて'),
    mistress: contextGloss('家の女主人'),
    subsiding: contextGloss('泣き方が落ち着いていく'),
    stage: contextGloss('段階'),
    furnished: contextGloss('家具付きの'),
    flat: contextGloss('アパート'),
  }),
  lit_en_ryecroft_spring: Object.freeze({
    's4:goad': contextGloss('突き棒・追い立てるもの'),
    's4:living’s': contextGloss('生きること（の）'),
    's4:supported': contextGloss('支えられる'),
    's4:toil': contextGloss('骨折り仕事'),
    's5:earning': contextGloss('稼ぐこと'),
    's5:end': contextGloss('目的'),
    's8:gathering': contextGloss('（ほこりを）かぶりながら'),
    's8:lie': contextGloss('（物が）置かれている'),
    's8:neglected': contextGloss('顧みられないで'),
    's10:court': contextGloss('コート（通りの名の一部）', null),
    's12:end': contextGloss('端'),
    's15:loathing': contextGloss('ひどく嫌いながら'),
    's15:taken': contextGloss('手に取った（take up）'),
    's16:foul': contextGloss('汚す'),
    's17:downs': contextGloss('丘陵地（イングランド南部のなだらかな丘）', null),
    's17:flowering': contextGloss('花の咲いている'),
    's17:long': contextGloss('恋しく思う'),
    's17:singing': contextGloss('歌声・さえずり'),
    's17:table': contextGloss('机・テーブル'),
    's19:fooled': contextGloss('だました'),
    's19:live': contextGloss('（作品が）後まで残る'),
    's19:writing': contextGloss('書いたもの'),
    's21:prolonged': contextGloss('長引かせた'),
    's22:done': contextGloss('した（doの過去分詞）'),
    's22:rail': contextGloss('ののしる・悪態をつく', null),
    's23:neglect': contextGloss('顧みないこと・無視'),
    's23:nurse': contextGloss('（気持ちを）胸に抱き続ける', null),
    's25:hearing': contextGloss('聞いてもらう機会'),
    's26:broken': contextGloss('破った（breakの過去分詞）'),
    's26:faith': contextGloss('約束・信義'),
    's27:cause': contextGloss('理由'),
    's27:just': contextGloss('正当な'),
    's27:turn': contextGloss('作り出す（turn out）'),
    's28:bargained': contextGloss('取り引きした'),
    's29:lacks': contextGloss('欠く'),
    's30:high': contextGloss('高い所（on high＝天から）'),
    's31:man’s': contextGloss('人間の'),
    's31:test': contextGloss('試金石・試すもの'),
    's31:work': contextGloss('仕事・作品'),
    's37:much': contextGloss('多くのもの'),
    's37:protest': contextGloss('強く言い張る'),
    's37:sells': contextGloss('売れる'),
    's38:fashion': contextGloss('流行'),
    's38:hard': contextGloss('つらい・気の毒な'),
    's38:stall': contextGloss('露店・売り台'),
    's38:turn': contextGloss('向く・目を向ける'),
    's39:quiet': contextGloss('静けさ'),
    's40:framed': contextGloss('額に入った'),
    's40:pass': contextGloss('（時が）過ぎる'),
    's40:print': contextGloss('版画'),
    's40:ranks': contextGloss('列・並び'),
    's40:utter': contextGloss('まったくの'),
    's40:viewing': contextGloss('見つめる'),
    's41:stirs': contextGloss('動く'),
    's42:singing': contextGloss('歌声・さえずり'),
    's43:please': contextGloss('気に入る'),
    's43:profounder': contextGloss('より深い'),
    's43:quiet': contextGloss('静けさ'),
    's45:found': contextGloss('見つけた（findの過去分詞）'),
    's45:service': contextGloss('世話・奉仕'),
    's46:rises': contextGloss('起きる・起床する'),
    's47:done': contextGloss('した（doの過去分詞）'),
    's47:dressing': contextGloss('（食事の）支度'),
    's47:little': contextGloss('ほとんど〜ない（こと）'),
    's47:save': contextGloss('〜を除いて（exceptと同じ）', null),
    's48:closing': contextGloss('閉まること'),
    's50:calling': contextGloss('訪ねること'),
    's50:one’s': contextGloss('（誰かの）人の'),
    's50:remotest': contextGloss('いちばんわずかな'),
    's51:leave': contextGloss('（あとへ）延ばす・残しておく'),
    's52:save': contextGloss('〜を除いて（exceptと同じ）', null),
    's52:spirit': contextGloss('心・気持ち'),
    's54:doing': contextGloss('している'),
    's54:forms': contextGloss('形'),
    's54:leave': contextGloss('（あとへ）延ばす・残しておく'),
    's54:occasions': contextGloss('きっかけ・原因'),
    's54:toil': contextGloss('骨折り仕事'),
    's55:grudge': contextGloss('惜しむ・いやがる'),
    's55:so': contextGloss('それほど'),
    's57:domestic': contextGloss('家庭の'),
    's57:ease': contextGloss('くつろぎ'),
    's57:grace': contextGloss('美しさ・気品'),
    's57:one’s': contextGloss('（誰かの）人の'),
    's57:order': contextGloss('秩序'),
    's58:fabric': contextGloss('建物の骨組み・構造'),
    's58:sound': contextGloss('しっかりした・傷んでいない'),
    's58:tells': contextGloss('物語る・示す'),
    's58:work': contextGloss('造り・細工'),
    's59:step': contextGloss('足取り・踏むこと'),
    's60:device': contextGloss('模様・図柄'),
    's61:comfort': contextGloss('心地よさ'),
    's61:detail': contextGloss('細部'),
    's61:eye': contextGloss('（美しさを）見分ける目'),
    's61:means': contextGloss('お金・資力'),
    's61:one’s': contextGloss('（誰かの）人の'),
    's63:greater': contextGloss('大きいほうの（the greater part＝大部分）'),
    's64:makes': contextGloss('作り上げる'),
    's64:pleased': contextGloss('喜ばせた・気に入った'),
    's64:security': contextGloss('安心・安全'),
    's65:driven': contextGloss('追われた（drive forth＝追い出す）'),
    's65:evil': contextGloss('悪い'),
    's68:place': contextGloss('置く'),
    's68:stand': contextGloss('立っている'),
    's68:tremor': contextGloss('ふるえ'),
    's68:volume': contextGloss('（本の）一冊'),
    's69:score': contextGloss('20（の数）'),
    's70:so': contextGloss('それほど'),
    's71:mortals': contextGloss('人間（死すべき運命の者）'),
    's72:contrived': contextGloss('やりくりして作り出した'),
    's72:flats': contextGloss('アパート'),
    's72:like': contextGloss('（should like to で）〜したい'),
    's72:need': contextGloss('貧しさ・困窮'),
    's72:petition': contextGloss('祈りの言葉・願い'),
    's73:stoic': contextGloss('ストア派の（古代の哲学の一派）'),
    's74:one’s': contextGloss('（誰かの）人の'),
    's77:find': contextGloss('〜だと思う'),
    's77:measure': contextGloss('（詩の）韻律・調べ'),
    's77:period': contextGloss('（よく整った）文章'),
    's79:serve': contextGloss('役に立つ'),
    's80:import': contextGloss('重要さ', null),
    's80:place': contextGloss('置く'),
  }),
})

const literatureOnlyId = (workId, key) => (
  `litv_${workId.replace(/^lit_/, '')}_${String(key)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')}`
)

export function resolveLiteratureEnglishWord(key, context = null) {
  const workId = typeof context === 'string' ? context : context?.workId
  const sentenceNumber = typeof context === 'object' ? context?.sentenceNumber : null
  const workGlosses = workId ? LITERATURE_ENGLISH_CONTEXT_GLOSS[workId] : null
  const indexedContextual = workGlosses?.[
    Number.isInteger(sentenceNumber) ? `s${sentenceNumber}:${key}` : ''
  ]
  const alias = LITERATURE_ENGLISH_FORM_ALIASES[key]
  const shared = resolvePassageWord(key)
  // 章・短編全文では同じ語が別の意味でも現れる。文を指定した語義は優先し、
  // 作品共通の補助語義は共通辞書で解決できない語にだけ使う。
  const contextual = indexedContextual ?? (shared ? null : workGlosses?.[key])
  if (contextual || alias) {
    const hasContextId = contextual
      ? Object.prototype.hasOwnProperty.call(contextual, 'id')
      : false
    const id = hasContextId
      ? contextual.id
      : alias?.id ?? shared?.id ?? null
    return {
      ja: contextual?.ja ?? alias.ja,
      id,
      literatureOnly: !id,
    }
  }
  if (shared) return { ...shared, literatureOnly: false }
  const ja = LITERATURE_ENGLISH_GLOSS[key] ?? LITERATURE_FULL_TEXT_GLOSS[key]
  return ja ? { ja, id: null, literatureOnly: true } : null
}

function englishVocabulary(work) {
  const groups = new Map()
  const missingOccurrences = []
  let totalOccurrences = 0

  // 文ごとに引く（同じ作品でも文によって意味が変わる語は、文の番号つきの語義を使う）。
  for (const sentence of literatureSentences(work)) {
    for (const token of tokenize(sentence.text).filter((item) => item.word)) {
      totalOccurrences += 1
      const resolved = resolveLiteratureEnglishWord(token.key, {
        workId: work.id,
        sentenceNumber: sentence.number,
      })
      if (!resolved) {
        missingOccurrences.push({
          key: token.key,
          word: token.word,
          sentence: sentence.number,
        })
        continue
      }

      const id = resolved.id ?? literatureOnlyId('en', token.key)
      const group = groups.get(id) ?? {
        id,
        dictionaryId: resolved.id,
        literatureOnly: !resolved.id,
        word: resolved.id ? getWord(resolved.id)?.word ?? token.word : token.word,
        forms: new Set(),
        contextMeanings: new Set(),
        paragraphNumbers: new Set(),
        occurrences: 0,
        firstSentence: sentence,
      }
      group.forms.add(token.word)
      group.contextMeanings.add(resolved.ja)
      group.paragraphNumbers.add(sentence.paragraphIndex + 1)
      group.occurrences += 1
      groups.set(id, group)
    }
  }

  const entries = [...groups.values()].map((group) => {
    const shared = group.dictionaryId ? getWord(group.dictionaryId) : null
    const contextMeanings = [...group.contextMeanings]
    return {
      ...(shared ?? {}),
      id: group.id,
      dictionaryId: group.dictionaryId,
      word: group.word,
      meanings: contextMeanings,
      meaning: contextMeanings.join('・'),
      contextMeanings,
      sourceForms: [...group.forms],
      paragraphNumbers: [...group.paragraphNumbers],
      occurrences: group.occurrences,
      firstSentenceOriginal: group.firstSentence.text,
      firstSentenceTranslation: group.firstSentence.ja,
      example: shared?.example ?? {
        en: group.firstSentence.text,
        ja: group.firstSentence.ja,
      },
      pos: shared?.pos ?? '本文語',
      level: shared?.level ?? work.level,
      lang: work.language || 'en-US',
      speech: group.word,
      literatureOnly: group.literatureOnly,
      reviewDomain: 'vocab',
      reviewSkill: 'reading',
      entryType: 'word',
    }
  })

  entries.sort((a, b) => {
    const firstParagraph = Math.min(...a.paragraphNumbers) - Math.min(...b.paragraphNumbers)
    if (firstParagraph !== 0) return firstParagraph
    return a.word.localeCompare(b.word, 'en')
  })

  const sharedIds = entries
    .map((entry) => entry.dictionaryId)
    .filter(Boolean)

  return {
    entries,
    sharedEntries: entries.filter((entry) => !entry.literatureOnly),
    contextEntries: [],
    sharedIds,
    totalOccurrences,
    coveredOccurrences: totalOccurrences - missingOccurrences.length,
    uniqueForms: new Set(
      literatureSentences(work).flatMap((sentence) => tokenize(sentence.text)
        .filter((item) => item.word)
        .map((item) => item.key)),
    ).size,
    missingOccurrences,
    coverageUnitLabel: '語',
  }
}

function sharedJapaneseEntries(work) {
  if (work.kind === 'classical') {
    return (work.kotenWordIds ?? []).map(getKoten).filter(Boolean).map((item) => ({
      ...item,
      dictionaryId: item.id,
      word: item.word,
      speech: item.kana,
      contextMeanings: item.meanings,
      sourceForms: [item.word],
      paragraphNumbers: [],
      occurrences: null,
      pos: '古典単語',
      lang: 'ja-JP',
      literatureOnly: false,
      reviewDomain: 'koten',
      reviewSkill: 'koten_reading',
      entryType: 'dictionary',
    }))
  }
  if (work.kind === 'kanbun') {
    return (work.kanbunVocabIds ?? []).map(getKanbunVocab).filter(Boolean).map((item) => ({
      id: item.id,
      dictionaryId: item.id,
      word: item.title,
      speech: item.reading,
      meanings: [item.answer],
      meaning: item.answer,
      contextMeanings: [item.answer],
      sourceForms: [item.title],
      paragraphNumbers: [],
      occurrences: null,
      example: item.original
        ? { en: item.original, ja: item.translation ?? item.answer }
        : null,
      pos: '漢文語彙',
      level: item.level,
      lang: 'ja-JP',
      literatureOnly: false,
      reviewDomain: 'kanbun',
      reviewSkill: 'kanbun',
      entryType: 'dictionary',
    }))
  }
  return []
}

function japaneseVocabulary(work) {
  const sharedEntries = sharedJapaneseEntries(work)
  const contextEntries = []
  const missingOccurrences = []
  // 朗読の区切りがどの段落の文に入るか（読む画面の段落の番号で示す）。
  const paragraphOf = new Map()
  for (const sentence of literatureSentences(work)) {
    for (const segment of sentence.segments) {
      paragraphOf.set(`${segment.sceneIndex}:${segment.segmentIndex}`, sentence.paragraphIndex + 1)
    }
  }

  for (const [sceneIndex, scene] of work.scenes.entries()) {
    const segments = scene.narrationSegments?.length
      ? scene.narrationSegments
      : [scene]
    for (const [segmentIndex, segment] of segments.entries()) {
      if (!segment.original?.trim() || !segment.translation?.trim()) {
        missingOccurrences.push({
          scene: sceneIndex + 1,
          segment: segmentIndex + 1,
        })
        continue
      }
      const paragraph = paragraphOf.get(`${sceneIndex}:${segmentIndex}`)
      contextEntries.push({
        id: literatureOnlyId(
          work.id,
          `${sceneIndex + 1}_${segmentIndex + 1}`,
        ),
        dictionaryId: null,
        word: segment.original,
        speech: segment.speech || scene.speech || segment.original,
        meanings: [segment.translation],
        meaning: segment.translation,
        contextMeanings: [segment.translation],
        sourceForms: [segment.original],
        paragraphNumbers: paragraph ? [paragraph] : [],
        occurrences: 1,
        pos: work.kind === 'kanbun' ? '漢文語句' : '古文語句',
        level: work.level,
        lang: 'ja-JP',
        literatureOnly: true,
        reviewDomain: 'literature',
        reviewSkill: work.kind === 'kanbun' ? 'kanbun' : 'koten_reading',
        entryType: 'phrase',
      })
    }
  }

  return {
    entries: [...sharedEntries, ...contextEntries],
    sharedEntries,
    contextEntries,
    sharedIds: sharedEntries.map((entry) => entry.id),
    totalOccurrences: contextEntries.length + missingOccurrences.length,
    coveredOccurrences: contextEntries.length,
    uniqueForms: contextEntries.length,
    missingOccurrences,
    coverageUnitLabel: '語句',
  }
}

export function buildLiteratureVocabulary(work) {
  if (!work?.scenes?.length) {
    return {
      entries: [],
      sharedEntries: [],
      contextEntries: [],
      sharedIds: [],
      totalOccurrences: 0,
      coveredOccurrences: 0,
      uniqueForms: 0,
      missingOccurrences: [],
      coverageUnitLabel: '語句',
    }
  }
  return work.kind === 'english'
    ? englishVocabulary(work)
    : japaneseVocabulary(work)
}

export function englishLiteratureWordIds(work) {
  return englishVocabulary(work).sharedIds
}

// 英文の単語を押したときの意味（文の番号つきの語義があれば、それを使う）。
export function resolveLiteratureSentenceWord(work, sentence, key) {
  return resolveLiteratureEnglishWord(key, { workId: work?.id, sentenceNumber: sentence?.number })
}
