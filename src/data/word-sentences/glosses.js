// 暗記の画面の「10語を含む文章」で、下線のない語を押したときに語の下に出す、文の中での意味
// （依頼 requests/2026-12-22-passage-word-tap.json）。人が文章ごとに決めた。
//   GLOSS_DEFAULTS … 語の形（小文字）<TAB>いちばん多い意味
//   GLOSS_LINES    … 文章id<TAB>語番号:意味|…（いちばん多い意味とちがう所だけ）<TAB>語番号,語番号:意味|…（熟語）
// 語番号は、その文章の下線の10語を除いた語を前から0,1,2…と数えたもの（src/lib/wordSentenceGlosses.js が数える）。
// 直したら node scripts/word-sentence-glosses.mjs --show <文章id> で読み、--stamp で記録を押す。
export const GLOSS_DEFAULTS = `
10-kilometer	10キロの
10th	10歳の（10番目の）
17th	17番目の
200th	200回目の
20th	20日
25th	25日
3b	3年B組
3y	3y
4th	4日
555-0123	555-0123番
a	1つの
abbot	修道院長
abc	ABC
abe	アベ（人の名前）
abel	エイベル（人の名前）
ablaze	燃え立って
able	〜できて
aboard	乗って
about	〜について
above	〜の上に
abroad	海外で
absent	欠席の
accent	なまり
accept	受け入れる
accepted	受け入れられた
accepting	受け入れること
accident	事故
accidents	事故
accused	告発された
aching	痛い
achoo	ハクション
acid	酸
across	〜を横切って
act	行為
acted	行動した
acting	ふるまって
action	行動
actor	俳優
actors	俳優
acts	行い
actually	実際に
ad	広告
ada	エイダ（人の名前）
add	加える
added	つけ加えた
adding	加えて
addition	足し算
address	住所
adel	アデル（人の名前）
admired	尊敬された
admitted	認めた
admitting	認めること
ads	広告
adult	大人
adults	大人
advice	助言
affair	浮気
affairs	私事
affected	影響した
afraid	こわがって
africa	アフリカ
after	〜の後に
afternoon	午後
afterward	後で
again	もう一度
against	〜に反対して
age	年齢
agents	代理業者
ages	長い時間
ago	〜前に
agree	同意する
agreed	同意した
agreeing	同意して
agreement	協定
ah	ああ
ahead	前方に
aim	目的
aimed	ねらっていた
aims	目的
air	空気
airplane	飛行機
airport	空港
aki	アキ（人の名前）
al	アル（人の名前）
alarm	驚き
alcohol	アルコール
alex	アレックス（人の名前）
ali	アリ（人の名前）
alike	似ていて
alive	生きて
all	すべての
allah	アッラー（神）
allow	許す
allowed	許された
allowing	許して
almost	ほとんど
alone	1人で
along	〜に沿って
aloud	声に出して
already	すでに
also	〜もまた
altar	祭壇
altered	変えられた
although	〜だけれども
always	いつも
am	〜だ
ama	アマ（村の名前）
amazed	驚かせた
amazing	おどろくべき
ambulance	救急車
america	アメリカ
american	アメリカの
ames	エイムズ（人の名前）
ami	アミ（人の名前）
ami's	アミの
amina	アミーナ（人の名前）
among	〜の間で
amount	量
amounts	量
an	1つの
ana	アナ（人の名前）
ana's	アナの
ancient	古代の
and	そして
angel	天使
angels	天使
anger	怒り
angle	角度
angrily	怒って
angry	怒った
animal	動物
animal's	動物の
animals	動物
ankles	足首
ann	アン（人の名前）
ann's	アンの
anna	アンナ（人の名前）
anniversary	記念日
announced	発表された
annoyance	いらだち
annoyed	いらだたせた
another	別の
answer	答え
answered	答えた
answering	答えて
answers	答え
ants	アリ
any	どんな〜も
anybody	だれも（がほしがるより）
anymore	もう
anyone	だれでも
anything	何も
anyway	とにかく
anywhere	どこにも
apart	ばらばらに
apollo	アポロ（宇宙船の名前）
apologies	おわび
app	アプリ
appear	出廷する
appeared	現れた
applause	拍手
apple	りんご
apples	りんご
apply	申し込む
approval	承認
april	4月
are	〜だ
area	地域
argue	議論する
argued	議論した
arguing	言い争って
arguments	口げんか
arm	腕
armies	軍隊
arms	腕
armstrong	アームストロング（人の名前）
army	軍隊
army's	軍隊の
arose	起こった
around	〜のまわりに
arranged	並べられた
arranging	並べて
arrested	逮捕された
arrive	到着する
arrived	到着した
arriving	着くこと
arrow	矢
arrows	矢印
art	芸術
article	記事
artist	芸術家
artist's	芸術家の
artists	芸術家
arts	芸術
as	〜と
ash	灰
ashamed	恥じて
ashes	灰
asia	アジア
aside	わきへ
ask	たずねる
asked	たずねた
asking	たずねて
asks	たずねる
asleep	眠って
assistant	助手
astronomer	天文学者
at	〜で
ate	食べた
atom	原子
atoms	原子
attack	攻撃
attacked	攻撃された
attacking	けなして
attacks	批判
attention	注意
attic	屋根裏部屋
audience	観客
august	8月
aunt	おば
aunt's	おばの
australia	オーストラリア
australian	オーストラリアの
autumn	秋
available	利用できる
avoid	避ける
awake	目が覚めて
away	（取り）去って
awful	ひどい
axe	おの
ay-lo	アイロ（ことば）
aya	アヤ（人の名前）
aziz	アジズ（人の名前）
b	紀元前（B.C.のB）
b9	B9（名前）
babies	赤ちゃん
baby	赤ちゃん
baby's	赤ちゃんの
bach	バッハ（人の名前）
back	もどって
backs	背中
backward	逆に
bad	悪い
badly	ひどく
bag	かばん
bags	かばん
baked	焼いた
baker	パン職人
bakers	パン職人
bakery	パン屋
baking	焼いて
balanced	つり合った
ball	ボール
balloon	風船
balloons	風船
balls	玉
bam	バン（という音）
bamboo	竹
banana	バナナ
band	バンド
bandage	包帯
bang	ドーン（という音）
bangkok	バンコク
bank	銀行
bank's	銀行の
banker	銀行家
bankers	銀行家
banks	岸
banned	禁止した
bao	バオ（人の名前）
bar	棒
barber	床屋（の人）
bare	裸の
barely	かろうじて
bark	樹皮
barked	ほえた
barn	納屋
bars	鉄格子
base	土台
base's	基地の
baseball	野球
basic	基本的な
basket	かご
basketball	バスケットボール
baskets	ゴール（の数）
bat	こん棒
bath	おふろ
bathtub	浴そう
battery	電池
battle	戦い
bay	湾
be	〜である
bea	ビー（人の名前）
beach	浜辺
bean	豆
beans	豆
bear	クマ
bear's	クマの
beard	あごひげ
bearing	耐えて
bears	クマ
beasts	獣
beat	打ち負かす
beaten	負かした
beating	なぐって
beats	拍
beautiful	美しい
beautifully	美しく
beauty	美しさ
became	〜になった
because	〜なので
beck	ベック（人の名前）
beck's	ベックの
become	〜になった
becomes	〜になる
becoming	〜になって
bed	ベッド
bedrooms	寝室
beds	ベッド
bee	ハチ
beef	牛肉
been	〜であった
beep	ピー（という音）
beer	ビール
bees	ハチ
before	〜の前に
began	始めた
begged	懇願した
begging	懇願して
begin	始める
beginners	初心者
beginning	初め
begins	始まる
begun	始まって
behave	行儀よくして
behaved	ふるまった
behavior	振る舞い
behind	〜の後ろに
beijing	北京
being	〜されること
belief	信念
beliefs	信念
believe	信じる
believed	信じた
believing	信じること
bell	鐘
bells	鐘
belly	腹
belong	（〜に）合う
belonged	（〜の）ものだった
below	〜の下に
belt	ベルト
belts	ベルト
ben	ベン（人の名前）
ben's	ベンの
bench	ベンチ
bend	曲げる
bending	曲がって
beneath	〜に値しない
benny	ベニー（人の名前）
bent	曲がった
berlin	ベルリン
beside	〜のそばに
bess	ベス（人の名前）
best	最もよい
better	よりよい
between	〜の間に
beware	気をつけて
beyond	〜をこえて
bible	聖書
bicycle	自転車
bicycles	自転車
big	大きな
bigger	もっと大きな
biggest	最も大きい
bike	自転車
bikes	自転車
bill	ビル（人の名前）
billion	10億
bills	請求書
bird	鳥
bird's	鳥の
birds	鳥
birth	生まれたとき
birthday	誕生日
birthdays	誕生日
biscuit	ビスケット
bit	かんだ
bite	ひと口
bites	ひと口（の量）
biting	かんでいて
bits	かけら
bitter	とげとげしい
black	黒い
blacked	黒くぬりつぶした
blades	羽根
blame	非難
blamed	責めた
blaming	責めて
blanket	毛布
blankets	毛布
bled	血を流した
bleeding	血を流して
blessed	祝福した
blew	吹いた
blind	目の見えない
blink	まばたき
blinked	まばたきした
block	かたまり
blocked	ふさいだ
blocking	じゃまして
blood	血
blooming	咲いて
blow	吹き飛ばす
blowing	吹く
blown	ふくらまされた
blows	吹く
blue	青い
blue-white	青白い
bo	ボー（人の名前）
bo's	ボーの
board	板
boards	板
boat	ボート
boats	ボート
bob	ボブ（人の名前）
bodies	体
body	体
body's	肉体の
boil	ふきこぼれる
boiled	煮た
boiling	（怒りで）煮えくり返って
bold	大胆な
bolder	もっと大胆な
boldly	大胆に
boldness	大胆さ
bombs	爆弾
bond	絆
bone	骨
bones	骨
book	本
book's	本の
books	本
bookshelf	本だな
bookshop	本屋
bookshops	本屋
bookworm	ブックワーム（人の名前）
boom	ドン（という音）
boot	ブーツ
boots	ブーツ
border	国境
borders	境
bore	耐えた
bored	退屈した
boredom	退屈
boring	つまらない
born	生まれた
borrowed	借りた
bose	ボース（人の名前）
boss	上司
boss's	上司の
bosses	上司
both	両方の
bottle	びん
bottled	びん入りの
bottles	びん
bottom	底
bought	買った
bow	弓
bow-wow	ワンワン
bowed	おじぎした
bowing	おじぎして
bowl	ボウル
bowls	ボウル
box	箱
boxer	ボクサー
boxers	ボクサー
boxes	箱
boy	男の子
boy's	男の子の
boys	男の子
brain	脳
brakes	ブレーキ
branch	枝
branches	枝
brand	銘柄
brandt's	ブラントの
brave	勇敢な
brazil	ブラジル
bread	パン
break	休み
breakfast	朝食
breaking	破って
breaks	破る
breath	息
breathe	呼吸する
breathed	息をした
breathing	息をして
breaths	息
bride	花嫁
bridge	橋
bridges	橋
bright	明るい
brighter	もっと明るく
brilliant	すぐれた
bring	持って来る
bringing	持って来て
brings	もたらす
britain	イギリス
british	イギリスの
broader	もっと広く
broke	こわした
broken	こわれた
bronze	青銅の
broom	ほうき
brother	弟
brother's	兄の
brothers	兄弟
brought	持って来た
brown	茶色の
brown-gold	茶色がかった金色の
brush	みがく
bubbles	泡
bubbling	あわ立って
bucket	バケツ
buckets	バケツ
buddha	仏像
budget	予算
budgets	予算
bug	虫
bugs	虫
build	建てる
builder	建築業者
builders	建築業者
building	建物
buildings	建物
builds	つくる
built	建てた
bull	雄牛
bump	ドキン（という音）
bun	丸パン
buried	うめた
burn	燃やす
burned	燃やした
burning	燃えて
burns	燃える
burst	ふき出す
bus	バス
buses	バス
bush	低木
bushes	低木
business	商売
busy	取り組んで
but	しかし
butler	執事
butter	バター
butterfly	チョウ
button	ボタン
buttons	ボタン
buy	買う
buyer	買い手
buyers	買い手
buying	買うこと
buys	買う
by	〜によって
bye-bye	バイバイ
c	C
c-a-s-t-l-e	つづりを1字ずつ言う c,a,s,t,l,e
cabbage	キャベツ
cabin	客室
cable	ケーブル
cables	ケーブル
caf	喫茶店
cafe	カフェ
cage	おり
cages	おり
cake	ケーキ
cakes	ケーキ
call	呼ぶ
called	（〜と）呼んだ
calling	呼んで
calls	呼びかける
calm	落ち着いた
calmly	落ち着いて
came	来た
camel	ラクダ
camera	カメラ
cameras	カメラ
camp	野営地
campaign	運動
camps	野営地
can	〜できる
can't	〜できない
canada	カナダ
candle	ろうそく
candles	ろうそく
candy	あめ
cannot	〜できない
cans	缶
canyon	峡谷
cap	帽子
capital	首都
capitol	国会議事堂
caps	帽子
captain	船長
captain's	船長の
captains	船長
car	車
card	カード
cards	トランプ
care	世話
cared	気にかけた
careful	注意深い
carefully	注意深く
careless	不注意な
carelessly	無造作に
cares	気にする
caring	気にかけて
carl	カール（人の名前）
carl's	カールの
carried	運んだ
carries	運ぶ
carrot	ニンジン
carrots	ニンジン
carry	運ぶ
carrying	運んで
cars	車
cart	荷車
carts	荷車
carved	彫った
carver	彫り師
carves	彫る
case	事件
cases	患者（の発生）
cash	現金
castle	城
castles	城
cat	猫
cat's	猫の
catch	つかまえる
catches	とらえる
catching	（人から人へ）うつる
cats	猫
cattle	牛
caught	つかまえられた
cause	原因
caused	引き起こした
causing	起こして
cave	洞窟
ceiling	天井
ceilings	天井
cell	細胞
cells	細胞
cent	セント
center	中心
centimeters	センチメートル
central	中心の
centuries	世紀
century	世紀
ceremony	式
certain	確かで
certificate	証明書
chain	鎖
chains	鎖
chair	椅子
chairman	議長
chairs	椅子
chalk	チョーク
champion	優勝者
champions	優勝者
chance	偶然
chancellor	首相
change	変化
changed	変えた
changes	変える
changing	変えて
channel	海峡
chapter	章
charge	責任者の立場
charged	請求した
charming	うっとりさせて
charts	図表
chased	追いかけた
chat	おしゃべり
chattering	ペチャクチャ鳴く
chatting	おしゃべりして
cheap	安い
cheaply	安く
cheat	だます
cheated	だまされる
cheating	だますこと
cheats	だます
check	点検する
check-up	検査
checked	確認した
checking	確認して
checks	確認する
cheek	ほお
cheeks	ほお
cheer	歓声
cheerful	明るい
cheese	チーズ
chef	料理長
chemicals	化学薬品
cherries	サクランボ
cherry	サクランボ
chess	チェス
chessboard	チェス盤
chest	胸
chewed	かんだ
chicken	とり肉
chief	長
chief's	署長の
child	子ども
child's	子どもの
childhood	子ども時代
childish	子どもっぽい
children	子ども
children's	子どもたちの
chin	あご
china	中国
chip	チップ
chips	チップ（電子部品）
cho	チョウ（人の名前）
chocolate	チョコレート
choice	選択
choices	選択肢
choir	聖歌隊
choose	選ぶ
choosing	選んで
chose	選んだ
chosen	選ばれた
christians	キリスト教徒
christmas	クリスマス
church	教会
church's	教会の
churches	教会
cigarette	たばこ
cinema	映画館
circle	円
circling	回って
circus	サーカス
cities	都市
citizen	市民
citizens	市民
city	都市
city's	都市の
claim	主張
claimed	主張した
clams	二枚貝
clap	手をたたく
clapped	拍手した
clapping	拍手して
clara	クララ（人の名前）
clara's	クララの
clashed	（色や音が）合わなかった
class	授業
classes	授業
classroom	教室
claws	つめ
clay	粘土
clean	きれいな
clean-up	大そうじの
cleaned	そうじした
cleaner	清掃員
cleaner's	清掃員の
cleaning	そうじして
cleans	きれいにする
clear	はっきりした
cleared	（疑いを）晴らされた
clearer	もっとはっきりした
clearing	晴らして
clearly	はっきりと
clerk	事務員
clever	利口な
cleverer	もっとかしこい
click	クリックする
cliff	崖
climate	気候
climb	登る
climbed	登った
climbers	登山者
climbing	登って
climbs	よじ登る
clinic	診療所
clinics	診療所
clink	カチン（という音）
cloak	マント
clock	時計
clock's	時計の
clocks	時計
close	閉じる
closed	閉じた
closely	じっと
closer	もっと近くに
closes	閉じる
closing	閉じること
cloth	布
clothes	服
cloud	雲
clouds	雲
cloudy	にごった
clover	クローバー
clown	道化師
club	クラブ
club's	クラブの
clue	手がかり
clues	手がかり
coach	コーチ
coal	石炭
coast	海岸
coasts	海岸
coat	コート
coats	コート
code	暗号
coffee	コーヒー
coin	硬貨
coins	硬貨
cold	冷たい
coldly	冷たく
colds	かぜ
cole	コール（人の名前）
collapsed	倒れこんだ
collars	首輪
collected	集めた
collector	収集家
college	大学
color	色
colored	色のついた
colors	色
columns	縦の列
come	来る
comes	来る
comet	彗星
comets	彗星
comfort	なぐさめ
comfortable	快適な
comics	漫画
coming	来て
comma	コンマ
command	命令
commander	指揮官
commas	コンマ
comment	意見
committed	犯した
common	よくある
companies	会社
company	会社
company's	会社の
compare	比較する
compared	比較された
comparisons	比較
complain	不平を言う
complained	不平を言った
complaining	不平を言って
complaint	苦情
complete	完全な
completely	完全に
compliments	賛辞
composer	作曲家
computer	コンピュータ
computers	コンピュータ
concert	コンサート
concerts	コンサート
conclusion	結論
conditions	状態
conductor	指揮者
confess	告白する
confessed	告白した
confidence	自信
confused	当惑した
confusion	混乱
connected	関連した
considering	考えて
constant	絶え間ない
contain	含む
container	入れ物
contest	競技
continue	続ける
continued	続けた
contract	契約
control	支配
controlled	制御された
controls	操縦装置
cook	料理人
cook's	料理人の
cookbooks	料理の本
cooked	料理した
cookie	クッキー
cookies	クッキー
cooking	料理
cooks	料理人
cool	すずしい
cooled	冷えた
copied	まねた
copies	部
copper	銅
copy	写し
copying	まねて
core	中心部
corn	トウモロコシ
corner	すみ
corners	角
correct	適切な
correcting	直して
cost	（費用が）かかる
costa	コスタ（人の名前）
costing	費用がかかって
costs	費用
costume	衣装
costumes	衣装
cotton	綿
cough	せき
coughed	せきをした
coughing	せきをして
could	〜できた
couldn't	〜できなかった
council	評議会
count	数える
counted	数えた
counter	数える仕組み
counting	数えて
countries	国
country	国
country's	国の
counts	数える
couple	夫婦
courage	勇気
course	進路
court	裁判所
courts	裁判所
cousin	いとこ
cousin's	いとこの
cousins	いとこ
cover	カバー
covered	おおった
covering	おおって
covers	覆う
cow	牛
cow's	牛の
coward	臆病者
cowards	臆病者
coworkers	同僚
cows	牛
crack	ひび
cracked	ひびが入った
cracks	ひび
crane	クレイン（人の名前）
crash	ガシャン（という音）
crashed	（機械が）停止した
crashes	衝突音
crater	噴火口
crawled	はいつくばった
crazy	気が変で
cream	クリーム
crept	忍び込んだ
crew	乗組員
crew's	乗組員の
cried	叫んだ
cries	泣く
crime	犯罪
crimes	犯罪
criminal	犯罪者
critic	批評家
critic's	批評家の
critics	批評家
crooked	曲がった
cross	横切る
crossed	横切った
crosses	横切る
crossing	横切って
crow	カラス
crowd	群衆
crowded	混んだ
crowds	群衆
crown	王冠
crows	カラス
cruel	残酷な
cruelly	残酷に
cruelty	残酷さ
crumb	パンくず
crumbs	パンくず
crushed	押しつぶした
crushing	押しつぶして
cry	泣く
crying	泣いて
cup	カップ
cups	カップ
cure	治療法
cures	治す
curled	丸まった
curls	うずまき
current	電流
curse	呪い
curses	ののしり
curtain	カーテン
curtains	カーテン
curved	曲がった
curving	曲がって
cushion	クッション
custom	習慣
customer	客
customer's	客の
customers	客
customs	習慣
cut	切った
cute	かわいい
cuts	切る
cutting	切って
dad	お父さん
dad's	お父さんの
dads	お父さん
dahl	ダール（人の名前）
daily	毎日の
dale	デール（人の名前）
damage	損害
damaged	損傷した
damp	しめった
dan	ダン（人の名前）
dan's	ダンの
dana	ダナ（人の名前）
dance	おどり
danced	踊った
dancer	ダンサー
dances	おどり
dancing	おどること
danger	危険
dangerous	危険な
dangers	危険
dare	あえて〜する
dared	あえて〜した
dark	暗い
darkness	暗やみ
data	データ
date	日付
dates	日付
daughter	娘
dawa	ダワ（人の名前）
dawn	夜明け
day	日
day's	1日の
days	日
dead	死んだ
deadline	締め切り
deadlines	締め切り
deadly	命にかかわる
deaf	耳が聞こえない
deal	取引
dealer	販売業者
dealings	やり取り
deals	取引
dealt	（カードを）配った
dean	ディーン（人の名前）
dear	親愛なる
death	死
deathbed	死の床
deaths	死
debt	借金
debtors	借金をした人の
debts	借金
december	12月
decide	決める
decided	決めた
decides	決める
deciding	決めること
decision	決定
deck	甲板
declare	宣言する
declared	宣言した
declaring	宣言して
deep	深い
deeply	深く
deer	シカ
defeat	敗北
defeats	敗北
defend	守る
defended	守った
defending	守って
degree	学位
degrees	度
delay	延期
dell	デル（人の名前）
demand	要求
demanded	要求した
denied	否定した
dentist	歯医者
deny	否定する
depends	〜による
depth	深さ
describe	描写する
desert	砂漠
deserts	砂漠
deserve	値する
deserved	値した
deserving	値して
design	設計
designs	デザイン
desk	机
desks	机
despite	〜にもかかわらず
dessert	デザート
destroyed	破壊した
destroys	破壊する
destruction	破壊
detail	細かい点
details	詳細
detective	探偵
developed	（〜に）なった
diamond	ダイヤモンド
diaries	日記
diary	日記
diaz	ディアス（人の名前）
dictionary	辞書
did	した
didn't	〜しなかった
die	死ぬ
died	死んだ
differ	異なる
difference	違い
differences	ちがい
different	ちがう
differently	ちがったふうに
difficult	難しい
dig	掘る
digging	掘って
digits	数字
ding	チリン（という音）
dining	食事（をする部屋）
dinner	夕食
dinner's	夕食の
dinners	夕食
dipped	ひたした
direct	直接的な
direction	方向
directions	方向
directly	直接に
director	監督
director's	園長の
dirt	汚れ
dirty	汚い
disagreed	意見が合わなかった
disappeared	消えた
disappearing	消えて
disappears	消える
disaster	災害
discuss	議論する
discussion	話し合い
disease	病気
disgusting	むかつく
dish	料理
dishes	皿
dishwasher	皿洗いの人
disk	ディスク
dislike	反感
disliked	きらった
distance	距離
district	地区
distrusting	信用しないで
dive	潜る
diver	潜水士
divers	潜水士
divided	分けられた
dividing	分けて
do	する
doctor	医者
doctor's	医者の
doctors	医者
does	（疑問の文を作る）
doesn't	〜しない
dog	犬
dog's	犬の
dogs	犬
doi	ドイ（人の名前）
doing	して
doll	人形
doll's	人形の
dollar	ドル
dollars	ドル
dolls	人形
dolphins	イルカ
don't	〜しない
done	した
door	ドア
doors	ドア
doorway	戸口
dot	点
dot's	ドットの
dots	点
double	二重の
doubling	2倍になって
doubt	疑い
doubted	疑った
doubts	疑い
dow	ダウ（人の名前）
down	下へ
downstairs	下の階で
downward	下に
dozen	12個（ほど）の
dr	〜博士
dragged	引きずった
dragon	竜
dragons	竜
drama	劇
drank	飲んだ
draw	描く
drawer	引き出し
drawing	絵
drawings	絵
drawn	描いた
draws	描く
dream	夢
dreamed	夢見た
dreaming	夢見て
dress	ドレス
dressed	服を着た
dresses	ドレス
dressing	着がえの
drew	描いた
dried	干した
drifted	漂った
drills	ドリル
drink	飲む
drinking	飲むこと
drinks	飲む
dripping	したたって
driven	動かされた
driver	運転手
driver's	運転手の
drivers	運転手
drives	運転する
driving	追いはらって
drop	しずく
dropped	落とした
dropping	落として
drops	しずく
drove	運転した
drown	おぼれ死ぬ
drowned	おぼれ死んだ
drug	薬
drugs	薬
drum	太鼓
drummer	太鼓をたたく人
drummers	太鼓をたたく人
drums	太鼓
drunk	酔った
dry	かわいた
drying	かわかして
duck	アヒル
ducks	アヒル
due	予定で
dug	掘った
duke	公爵
duke's	公爵の
dull	つまらない
during	〜の間
dust	ほこり
duty	義務
dye	染料
dying	死にかけて
e	E（の文字）
e-mail	Eメール
each	それぞれの
eager	熱望して
ear	耳
early	早く
earned	（努力で）得た
earning	かせいでいる
ears	耳
earth	地球
earth's	地球の
earthquake	地震
ease	楽さ
eases	やわらげる
easier	もっと楽に
easily	簡単に
east	東
easy	簡単な
eat	食べる
eaten	食べた
eating	食べて
eats	食べる
ed	エド（人の名前）
edge	端
edges	端
edition	版
editor	編集者
editors	編集者
effect	効果
effects	影響
effort	努力
egg	卵
eggs	卵
eight	8
eighteen	18の
eighth	8番目の
eighty	80の
einstein's	アインシュタインの
either	どちらの
elbow	ひじ
elders	年上の人
elected	選ばれた
election	選挙
electric	電気の
electricity	電気
electronic	電子の
elegant	上品な
element	元素
elementary	小学校の
elephant	ゾウ
elephant's	ゾウの
elephants	ゾウ
elevator	エレベーター
eleven	11
eleventh	11番目の
ella	エラ（人の名前）
ellen's	エレンの
else	ほかに
else's	ほかの人の
elsewhere	ほかの場所で
ema	エマ（人の名前）
ema's	エマの
email	Eメール
embarrassing	はずかしい
emi	エミ（人の名前）
emil	エミール（人の名前）
emma	エマ（人の名前）
emptied	空にした
empty	からの
end	終わり
ended	終わった
ending	結末
endless	果てしない
ends	端
enemies	敵
enemy	敵
enemy's	敵の
energy	エネルギー
engine	エンジン
engineer	技師
engineering	工学の
engineers	技師
engines	エンジン
england	イギリス
english	英語
enjoy	楽しむ
enjoyed	楽しんだ
enjoying	楽しんで
enough	十分に
enter	入る
entered	入った
entering	入る
enters	入る
entry	入ること
envelope	封筒
envoy	使者
equal	平等な
equations	式
equator	赤道
eri	エリ（人の名前）
error	誤り
escape	逃亡
escaped	逃げた
europe	ヨーロッパ
european	ヨーロッパの
eva	エバ（人の名前）
even	〜でさえ
evening	夕方
evenings	夜
event	行事
events	行事
ever	今までに
everest	エベレスト山
every	すべての
everybody	みんな
everybody's	みんなの
everyday	日常の
everyone	みんな
everyone's	すべての人の
everything	すべてのもの
everywhere	いたる所に
evidence	証拠
evil	邪悪な
exact	正確な
exactly	ちょうど
exam	試験
example	例
except	〜を除いて
excited	わくわくさせた
exciting	わくわくさせる
excuse	言い訳
excuses	言い訳
exercise	運動
exercises	運動
exist	存在する
existed	存在した
existence	存在
exists	存在する
exit	出口
expect	予想する
expected	予想した
expecting	期待して
expensive	高価な
expert	専門家
experts	専門家
explain	説明する
explained	説明した
explaining	説明して
explode	（怒りを）爆発させる
exploding	（怒りを）爆発させて
explosion	爆発
extra	余分の
eye	目
eyebrows	まゆ
eyes	目
f	F
face	顔
faced	直面した
faces	顔
fact	事実
factories	工場
factory	工場
facts	事実
fail	失敗する
failed	失敗した
failing	こわれかけて
failure	失敗
faint	かすかな
fainted	気を失った
fair	公平な
fairly	公平に
fairy	妖精
faith	信仰
fake	偽の
fall	落ちる
fallen	落ちた
falling	落ちて
falls	落ちる
false	うその
falsely	偽って
fame	名声
families	家族
family	家族
family's	家族の
famous	有名な
fan	ファン
fans	ファン
far	はるかに
farm	農場
farmed	農業をした
farmer	農民
farmer's	農夫の
farmers	農民
farming	農業
farms	農場
farthest	いちばん遠い
fashion	流行
fast	速く
faster	もっと速く
fastest	最も速い
fat	太った
father	お父さん
father's	父の
fathers	父
fatter	もっと太った
fault	せい
faults	欠点
favor	便宜
favorite	いちばん好きな
favorites	お気に入り
favors	えこひいき
fay	フェイ（人の名前）
fear	恐怖
feared	恐れた
fearing	恐れて
fears	恐れ
feather	羽根
feathers	羽根
fed	えさを与えた
fee	料金
feed	食べ物を与える
feeding	えさをやって
feeds	（インクを）送る
feel	感じる
feeling	感じ
feelings	感情
feels	感じる
feet	足
fell	落ちた
fellow	男
felt	感じた
female	メス
fence	さく
ferry	渡し船
festival	祭り
fever	熱
few	（〜する人は）ほとんど〜ない
fewer	もっと少ない
field	畑
fields	畑
fifteen	15歳
fifth	5番目の
fifty	50
fight	戦う
fighter	戦士
fighting	戦って
fights	けんか
figure	人影
figures	像
file	ファイル
files	ファイル
fill	満たす
filled	いっぱいにした
filling	いっぱいにして
fills	満たす
film	映画
films	映画
filthy	不潔な
final	最後の
finally	ついに
finch	フィンチ（人の名前）
find	見つける
finding	見つけること
findings	調査結果
finds	見つける
fine	すばらしい
finest	最高級の
finger	指
fingers	指
finish	終える
finished	終えた
finishing	仕上げて
finn	フィン（人の名前）
finn's	フィンの
fiona	フィオナ（人の名前）
fire	火
fired	首にされた
firefighter	消防士
fireflies	ホタル
fires	火
fireworks	花火
firing	首にして
firm	会社
firmly	きっぱりと
first	最初の
fish	魚
fisher	漁師
fisherman	漁師
fishermen	漁師
fishermen's	漁師の
fishing	釣り
fist	こぶし
fists	こぶし
fit	合う
fits	合う
fitted	合った
fitting	ぴったり合って
five	5
fix	直す
fixed	直した
fixing	直して
flag	旗
flags	旗
flames	炎
flash	（光の）ひらめき
flashed	光った
flashes	閃光
flat	平らな
fled	逃げた
flew	飛んだ
flies	飛ぶ
flo	フロー（人の名前）
floated	浮かんだ
floating	浮かんだ
floats	浮く
flock	鳥や羊の群れ
flood	洪水
flooded	水びたしになった
floods	洪水
floor	床
floors	床
flour	小麦粉
flour-bag	小麦粉袋の
flow	流れ
flower	花
flowers	花
flowing	流れて
fly	飛ぶ
flying	飛んで
fog	霧
folding	折りたたむこと
folk	民間の
follow	ついていく
followed	（あとに）続いた
following	従って
follows	〜に従う
food	食べ物
fool	ばか
foolish	愚かな
foot	足
footprint	足跡
footprints	足跡
for	〜のために
forbidden	禁じた
forbids	禁じる
force	力
forced	不自然な
forces	力
forcing	おしつけて
forehead	額
foreign	外国の
foreigners	外国人
forest	森
forests	森
forever	永遠に
forgave	許した
forget	忘れる
forgets	忘れる
forgetting	忘れて
forgive	許す
forgives	許す
forgot	忘れた
forgotten	忘れた
fork	フォーク
form	用紙
formal	正式な
formally	正式に
formed	結成した
former	前の
forms	書類
fort	砦
fortune	財産
forty	40の
forty-one	41着の
forward	前へ
fought	戦った
foul	反則
found	見つけた
four	4つの
fourteen	14の
fourth	4番目の
fox	キツネ
foxes	キツネ
fraction	分数
frame	骨組み
framed	罪を着せられた
france	フランス
francs	フラン（お金の単位）
free	自由な
freed	自由にされた
freedom	自由
freely	自由に
freezing	凍えるほど寒い
french	フランス語
fresh	新鮮な
friday	金曜日
fridays	金曜日
fried	油で揚げた
friend	友達
friend's	友達の
friendly	親しげな
friends	友達
frightened	こわがらせた
frightening	こわくて
frightens	怖がらせる
frightful	おそろしい
fritz	フリッツ（人の名前）
frog	カエル
frogs	カエル
from	〜から
front	前
frost	フロスト（人の名前）
frowned	まゆをひそめた
froze	凍った
frozen	凍った
fruit	果物
frying	油で焼いて
fuel	燃料
full	いっぱいの
fuller	もっと充実した
fully	完全に
fun	楽しいこと
funds	資金
funeral	葬式
funny	おかしな
fur	毛
furniture	家具
future	未来
future's	未来の
gained	得た
gallery	画廊
gambling	かけごと
game	ゲーム
games	ゲーム
gang	一味
gap	すき間
garbage	ごみ
garden	庭
gardener	庭師
garlic	ニンニク
gas	ガス
gasoline	ガソリン
gasped	はっと息をのんだ
gate	門
gates	門
gather	集める
gathered	集まった
gathering	集めて
gave	与えた
general	将軍
general's	将軍の
generals	将軍たち
generation	世代
generations	世代
genes	遺伝子
gentle	おだやかな
gentleness	優しさ
gently	優しく
germany's	ドイツの
germs	細菌
get	得る
gets	〜になる
getting	〜になって
ghost	幽霊
ghosts	幽霊
giant	巨人
giant's	巨人の
gift	贈り物
giggles	くすくす笑い
giggling	くすくす笑って
gina	ジーナ（人の名前）
giraffe	キリン
girl	女の子
girl's	女の子の
girls	女の子
give	与える
given	与えられた
gives	与える
giving	与えて
glad	うれしい
glance	一目
glass	ガラス
glass-bottomed	底がガラスの
glasses	めがね
globe	地球
glove	グローブ
gloves	手袋
glows	光っている
glue	のり
go	行く
goal	ゴール
goat	ヤギ
goats	ヤギ
god	神
gods	神
goes	行く
going	行って
gold	金
golden	金色の
golf	ゴルフ
gone	なくなった
good	よい
goodbye	さようなら
goodness	善
goods	商品
got	得た
goto	ゴトウ（人の名前）
gotten	入りこんだ
government	政府
government's	政府の
governments	政府
governor	知事
governor's	知事の
gown	ドレス
grabbed	ひっつかんだ
grabbing	つかんで
graceful	優雅な
grade	成績
graduates	卒業生
grain	粒
grains	粒
grammar	文法
grams	グラム
grand	豪華な
grandchild	孫
granddaughter	孫娘
grandfather	祖父
grandfather's	祖父の
grandma	おばあちゃん
grandmother	祖母
grandmother's	祖母の
grandmothers	祖母
grandpa	おじいちゃん
grandpa's	おじいさんの
grandparents	祖父母
grandson	孫（男の子）
grant	グラント（人の名前）
grape	ブドウ
grapes	ブドウ
grass	草
grave	墓
gray	灰色の
grease	油脂
great	大きな
great-aunt	大おば
great-grandfather	ひいおじいさん
great-grandparents	ひいおじいさんとひいおばあさん
great-great-grandfather	ひいひいおじいさん
greater	もっと大きな
greatest	最も大きい
greatly	大きく
greed	強欲
greedy	欲ばって
greek	ギリシャ語
greeks	ギリシャ人
green	緑色の
greeting	あいさつ
grew	（〜に）なった
grey	グレイ（人の名前）
grid	格子
groan	うめき声
ground	地面
group	集団
groups	集団
grow	育つ
growing	（〜に）なって
grown	育った
grows	大きくなる
growth	成長
grumpy	気むずかしい
guard	番人
guards	警備員
guess	推測
guessed	推測した
guesses	推測
guest	客
guests	客
guide	案内人
guide's	ガイドの
guided	導いた
guides	ガイド
guilty	有罪の
guitar	ギター
guitars	ギター
gum	ガム
gun	銃
gunfire	銃撃
guns	銃
gus	ガス（人の名前）
gym	体育館
ha	ハハ（笑い声）
haah	ハーッ（という声）
habit	習慣
habits	習慣
had	〜していた
hadn't	〜していなかった
hair	髪
hairy	毛深い
hale	ヘイル（人の名前）
half	半分
half-full	半分入った
half-moons	半月
halfway	半分まで
hall	ホール
hall's	ホールの（人の名前）
halloween	ハロウィーン
halves	半分
hammer	ハンマー
hammered	ハンマーで打たれる
hammers	ハンマー
hana	ハナ（人の名前）
hand	手
hand's	手の
handed	手渡した
handing	手渡して
handle	扱う
handled	処理した
hands	手
handwriting	手書きの字
hanging	ぶら下がって
hangs	かかっている
hans	ハンス（人の名前）
happen	起こる
happened	起こった
happening	起こって
happens	起こる
happier	もっとうれしい
happiest	いちばん幸せな
happily	幸せに
happiness	幸福
happy	幸せな
hara	ハラ（人の名前）
harbor	ハーバー（学校の名前）
hard	かたい
harder	もっと難しい
hardest	最も難しい
hardly	ほとんど〜ない
harm	害
harmed	傷つけた
harmful	有害な
harming	害して
harmless	無害な
harsh	きびしい
hart	ハート（人の名前）
haru	ハル（人の名前）
haru's	ハルの
has	持っている（〜がある）
hat	帽子
hate	憎しみ
hated	ひどくきらった
hates	憎む
hating	憎んで
hatred	憎しみ
hats	帽子
have	持っている（〜がある）
haven't	〜していない
having	〜して
hay	干し草
he	彼は
he'd	彼は〜していた
he'll	彼は〜だろう
he's	彼は〜だ
head	頭
heads	頭
heal	治る
health	健康
healthy	健康な
hear	聞く
heard	聞いた
hearing	聴力
hears	聞く
heart	心
hearts	心
heat	熱
heated	熱した
heating	暖房
heaven	天国
heavier	もっと重い
heavy	重い
height	高さ
heir	相続人
held	持った
hell	地獄
hello	こんにちは
help	助け
helped	助けた
helper	助っ人
helpers	手伝う人たち
helping	助けて
helps	助ける
hens	めんどり
her	彼女の
here	ここに
hermits	世捨て人
hero	主人公
heroes	英雄
hers	彼女のもの
herself	自分自身を
hi	やあ
hid	隠した
hidden	隠された
hide	隠す
hides	かくす
hiding	隠して
high	高い
higher	もっと高い
highest	最も高い
highly	とても
hill	丘
hills	丘
him	彼を
himself	自分自身を
hint	ヒント
hinted	ほのめかされた
hire	やとう
hired	雇った
his	彼の
historians	歴史家
history	歴史
hit	打った
hits	打つ
hitting	たたいて
ho	ホー（人の名前）
hokkaido	北海道
hold	持つ
holding	持って
holds	支える
hole	穴
holes	穴
holiday	休日
holidays	休日
holier	もっと信心深い
holiness	神聖さ
hollow	くぼんだ
holt	ホルト（人の名前）
holy	神聖な
home	家
homelands	祖国
homes	家
homework	宿題
honest	正直な
honesty	正直さ
honey	はちみつ
honor	名誉
honored	大切にされた
hood	フード
hook	フック
hooked	かぎ形に曲がった
hope	希望
hoped	望んだ
hoping	望んで
horns	角
horror	恐怖
horse	馬
horse's	馬の
horses	馬
hose	ホース
hospital	病院
hospitals	病院
host	主人
hot	熱い
hotel	ホテル
hotel's	ホテルの
hotels	ホテル
hotter	もっと激しく
hour	1時間
hours	時間
house	家
houses	家
how	どのように
however	しかしながら
hug	抱きしめる
huge	巨大な
hugh	ヒュー（人の名前）
hugo	ヒューゴ（人の名前）
hum	ブーンという音
human	人間の
humming	ハミングして
hundred	100
hundreds	何百もの数
hung	かかっていた
hunger	飢え
hungry	おなかがすいた
hunted	追われた
hunter	狩りをする動物
hunter's	狩人の
hunters	狩人
hunting	探して
hunts	狩る
hurried	急がせた
hurry	急ぎ
hurt	傷つける
hurtful	人を傷つける
hurting	傷つけて
hurts	痛む
husband	夫
hut	小屋
huts	小屋
i	私は
i'd	私は〜だろう
i'll	私は〜だろう
i'm	私は〜だ
i've	私は〜した
ice	氷
iceland's	アイスランドの
ida	アイダ（人の名前）
idea	考え
ideas	考え
if	もし〜なら
ignore	無視する
ill	病気の
illness	病気
image	画像
imagine	想像する
importance	大切さ
important	重要な
impossible	不可能な
improved	よくなった
in	〜で
inactive	不活発な
inch	1インチ（わずかな距離）
income	収入
india	インド
ines	イネス（人の名前）
infection	感染
injury	けが
ink	インク
inn	宿屋
innocent	無実の
insect	昆虫
insects	昆虫
inside	中で
instant	一瞬
instead	代わりに
instruments	楽器
insult	侮辱する
insulted	侮辱された
insulting	侮辱して
insults	侮辱
interest	興味
interested	興味を持った
internet	インターネット
interrupting	さえぎって
interview	面接
interviews	面接
into	〜の中へ
inventing	作り出して
invited	招待した
io	イオ（人の名前）
ireland	アイルランド
iron	鉄
is	〜だ
island	島
island's	島の
islanders	島の人々
islands	島
isn't	〜ではない
issued	出した
it	それは
it'd	それは〜だろう
it'll	それは〜だろう
it's	それは〜だ
itadakimasu	いただきます
italy	イタリア
itch	かゆみ
ito	イトウ（人の名前）
its	その
itself	それ自身
ivan	イワン（人の名前）
ivan's	イワンの
ivy	アイビー（人の名前）
jack	ジャック（人の名前）
jacket	上着
jail	刑務所
jammed	（機械が）つまった
jane	ジェーン（人の名前）
japan	日本
japanese	日本の
jazz	ジャズ
jealous	しっと深い
jeans	ジーンズ
jesus	イエス（キリスト）
jewels	宝石
jin	ジン（人の名前）
jo	ジョー（人の名前）
joan	ジョーン（人の名前）
job	仕事
jobs	仕事
joe	ジョー（人の名前）
joe's	ジョーの
join	加わる
joined	加わった
joining	加わって
joins	つなぐ
joint	継ぎ目
joke	冗談
joked	冗談を言った
jokes	冗談
joking	冗談を言って
joseph	ジョセフ（人の名前）
journey	旅
joy	喜び
joyful	喜びにあふれた
judge	裁判官
judge's	裁判官の
judged	判定した
judges	審査員
judging	審査すること
judgment	判断
judo	柔道
juice	ジュース
juices	（体の）液
july	7月
jump	とぶ
jumped	とんだ
jumping	とんで
jumps	とぶ
jun	ジュン（人の名前）
june	6月
jury	陪審員たち
just	ただ
kai	カイ（人の名前）
kai's	カイの
kane	ケーン（人の名前）
kangaroo	カンガルー
karl	カール（人の名前）
kate	ケイト（人の名前）
kato	カトウ（人の名前）
kay	ケイ（人の名前）
keep	保つ
keeper	番人
keepers	飼育係
keeping	保って
keeps	防ぐ
kei	ケイ（人の名前）
ken	ケン（人の名前）
ken's	ケンの
kenya	ケニア
kept	（〜のままに）しておいた
key	鍵
keyboard	けんばん
keys	鍵
kick	ける
kicked	けった
kicking	けって
kiko	キコ（人の名前）
kill	殺す
killed	殺した
killing	殺して
kills	殺す
kilogram	キログラム
kilograms	キログラム
kilometers	キロ
kilos	キロ
kim	キム（人の名前）
kim's	キムの
kimchi	キムチ
kind	種類
kindest	最も親切な
kindly	親切に
kindness	親切
kinds	種類
king	王
king's	王の
kingdom	王国
kingdoms	王国
kings	王
kiss	キス
kissed	キスをした
kisses	キス
kissing	キスして
kit	キット（人の名前）
kit's	キットの
kitchen	台所
kite	凧
kitten	子猫
knee	ひざ
knees	ひざ
knelt	ひざまずいた
knew	知っていた
knife	ナイフ
knight	騎士
knights	騎士
knitting	編むこと
knives	ナイフ
knock	トン（とたたく音）
knocked	ノックした
knocking	ノックして
knocks	ノックする
knots	結び目
knotted	結び目だらけの
know	知っている
knowing	知って
knowledge	知識
known	知られた
knows	知っている
ko	コウ（人の名前）
kofi	コフィ（人の名前）
kofi's	コフィの
korea	韓国
kwon	クウォン（人の名前）
kyoto	京都
la-la-la	ラララ
lab	実験室
label	ラベル
labels	ラベル
lace	レース
lack	不足
lacked	足りなかった
ladder	はしご
ladies	女性
lady	女の人
lady's	女の人の
laid	置いた
lake	湖
lakes	湖
lamb	子羊の肉
lamp	ランプ
lamps	明かり
land	土地
landed	着陸した
landlady's	女の大家の
lands	国
lane	レイン（人の名前）
language	言語
languages	言語
large	大きな
larger	もっと大きい
lars	ラース（人の名前）
last	最後の
lasted	続いた
lasting	続いて
late	おくれて
later	あとで
laugh	笑う
laughed	笑った
laughing	笑って
laughs	笑う
laughter	笑い
law	法律
lawful	法にかなった
laws	法律
lawyer	弁護士
lawyers	弁護士
lay	（〜に）あった
layer	層
laying	（卵を）産んで
lazy	怠惰な
lead	先頭に立つ
leader	指導者
leader's	指導者の
leaders	指導者
leading	主役の
leads	（生活を）送る
leaf	葉
league	連盟
leak	漏れ
lean	寄りかかる
leaning	寄りかかって
learn	学ぶ
learned	学んだ
learning	学んで
learns	学ぶ
least	最も〜でない
leather	革
leave	離れる
leaves	葉
leaving	残して
led	案内した
lee	リー（人の名前）
left	残した
left-right	左右の
leg	足
legal	法律の
legend	伝説
legs	足
lemon	レモン
lemons	レモン
lena	リーナ（人の名前）
lend	貸す
length	長さ
lens	レンズ
lent	貸した
leo	レオ（人の名前）
leo's	レオの
less	もっと少ない
lesson	教訓
lessons	授業
let	〜させた
let's	〜しよう
lets	〜させる
letter	手紙
letters	手紙
letting	〜させて
level	水準
li	リー（人の名前）
lia	リア（人の名前）
liar	うそつき
library	図書館
licked	なめた
lid	ふた
lie	うそ
lied	うそをついた
lies	うそ
life	人生
life's	人生の
lift	持ち上げる
lifted	持ち上げた
lifting	（肩を）すくめて
lifts	持ち上げる
light	光
lighter	もっと軽い
lightest	最も軽い
lighthouse	灯台
lightly	軽く
lights	明かり
like	〜のように
liked	好んだ
likely	ありそうな
likes	好む
liking	気に入って
lil	リル（人の名前）
lilies	ユリ
lily	リリー（人の名前）
lim	リム（人の名前）
limit	限界
limits	限界
lin	リン（人の名前）
lin's	リンの
lina	リナ（人の名前）
lina's	リナの
lind	リンド（人の名前）
line	線
lined	並んだ
lines	線
lining	並んで
link	つながり
linked	結びつけた
lion	ライオン
lion's	ライオンの
lions	ライオン
lip	唇
lips	唇
liquid	液体
lisa	リサ（人の名前）
list	リスト
listen	聞く
listened	聞いた
listeners	聞き手
listening	聞いて
listens	聞く
listing	書き並べて
lists	リスト
lit	明かりがついた
liters	リットル
little	小さな
live	住む
lived	住んでいた
lively	活発な
lives	住んでいる
living	生きている
load	荷物
loaves	（パン）〜個分のかたまり
local	地元の
lock	鍵
locked	鍵をかけた
locking	鍵をかけて
logger	木こり
logs	丸太
lola	ローラ（人の名前）
london	ロンドン
lonely	孤独な
long	長い
long-nosed	鼻の長い
longer	もっと長い
look	見る
looked	（〜に）見えた
looking	見て
looks	見える
loose	ゆるんだ
lopez	ロペス（人の名前）
lord	領主
lord's	領主の
lords	貴族たち
lose	失う
losers	敗者
loses	見失う
losing	失って
loss	損失
losses	損失
lost	失った
lottery	宝くじ
lou	ルー（人の名前）
loud	大きな（音の）
louder	もっと大きく
loudly	大声で
louis	ルイ（人の名前）
love	愛
loved	愛した
lovely	愛らしい
lover	恋人
lovers	恋人たち
loves	愛する
loving	愛して
low	低い
low's	ローの
lowe	ロウ（人の名前）
lower	もっと低い
lowered	下げた
lowering	下ろして
lowest	最も低い
lu	ルー（人の名前）
lu's	ルーの
luck	運
luckily	幸運にも
lucky	幸運な
lucy	ルーシー（人の名前）
luis	ルイス（人の名前）
lulu	ルル（人の名前）
lunch	昼食
lunchroom	食堂
lund	ルンド（人の名前）
lungs	肺
lunt	ラント（人の名前）
lying	横たわって
m	午前（a.m.のm）
machine	機械
machine's	機械の
machines	機械
mad	とんでもない
madam	奥様
madame	〜夫人（フランス語の敬称）
made	作った
magazine	雑誌
magazines	雑誌
magic	魔法
magnet	磁石
mahal	マハル（タージ・マハルの一部）
mai	マイ（人の名前）
maid	メイド
mail	郵便
mailbox	郵便箱
main	主な
make	作る
maker	製作者
maker's	製作者の
makes	作る
making	〜にして
male	雄の
man	男の人
man's	男の人の
managed	何とか（〜した）
manager	経営者
manager's	上司の
managers	管理職
manner	態度
manners	態度
many	多くの
map	地図
maps	地図
mara	マラ（人の名前）
marathon	マラソン
marble	大理石
march	3月
marched	行進した
marches	行進
marching	行進して
maria	マリア（人の名前）
mark	印
marked	書かれた
market	市場
markets	市場
marking	印をつけて
marks	成績
marriage	結婚
married	結婚した
marry	結婚する
mars	火星
marta	マルタ（人の名前）
marta's	マルタの
mary	メアリー（人の名前）
mask	仮面
masks	マスク
master	先生
match	試合
matched	合った
mate	副船長
math	数学
mathematics	数学
matter	問題
mattered	大事だった
matters	事がら
max	マックス（人の名前）
max's	マックスの
may	5月
maybe	たぶん
mayor	市長
mayor's	市長の
maze	迷路
me	私を
meal	食事
meals	食事
mean	意味する
meaning	意味
means	意味する
meant	意味した
meanwhile	その間に
measure	測る
measured	測った
measures	測る
measuring	測って
meat	肉
mechanic	整備士
medal	メダル
medals	メダル
medical	医療の
medicine	薬
meet	会う
meeting	会議
meetings	会合
meets	出会う
meg	メグ（人の名前）
mei	メイ（人の名前）
melody	メロディー
melt	とける
melted	（心を）とろけさせた
member	一員
members	一員
memory	記憶
men	男の人たち
men's	男の人たちの
mended	直した
mentioned	話に出された
meow	ニャー
merchant	商人
merci	メルシー（ありがとう）
mercy	慈悲
merely	ただ（〜する）だけで
message	伝言
messages	伝言
messy	きたない
met	会った
metal	金属
metals	金属
meter	メートル
meters	メートル
method	方法
mexico	メキシコ
mia	ミア（人の名前）
mice	ネズミ
microphone	マイク
microphones	マイク
middle	真ん中
midnight	真夜中
might	〜かもしれない
mika	ミカ（人の名前）
mika's	ミカの
mile	マイル
miles	マイル
milk	牛乳
milkmaids	牛の乳をしぼる娘
mill	製粉所
million	100万
millions	何百万もの数
mimi	ミミ（人の名前）
min	ミン（人の名前）
mina	ミナ（人の名前）
mind	心
minds	心
mine	私のもの
mine's	鉱山の
miner	鉱山で働く人
miners	鉱山で働く人たち
mining	鉱山の
minister	大臣
ministers	大臣
minute	1分
minutes	分
mio	ミオ（人の名前）
mira	ミラ（人の名前）
mirror	鏡
mirrors	鏡
misery	みじめさ
miss	見落とす
missed	見落とした
missing	なくなって
mission	任務
mistake	まちがい
mistakes	まちがい
mix	混ぜたもの
mixed	混ざって
mixes	混ぜる
mixing	混ぜて
mme	〜夫人（フランス語の敬称）
mmm	うーん（おいしい）
mo	モー（人の名前）
mobile	移動式の（携帯の）
mochi	モチ（ネコの名前）
mocking	あざけるような
model	手本
moe	モー（人の名前）
moe's	モーの
mom	お母さん
mom's	お母さんの
moment	瞬間
moms	お母さん
monastery	修道院
monday	月曜日
mondays	月曜日
money	お金
monk	修道士
monk's	修道士の
monkey	サル
monkeys	サル
monks	修道士
month	月
month's	月の
months	月
mood	気分
moon	月
moon's	月の
moral	道徳的な
more	もっと多くのこと（もの）
mori	モリ（人の名前）
mori's	モリの
morning	朝
mornings	朝
moses	モーゼス（人の名前）
moss	モス（人の名前）
most	最も
mother	お母さん
mother's	お母さんの
mothers	母
motion	動き
motives	動機
motorbike	オートバイ
mount	〜山
mountain	山
mountain's	山の
mountains	山
mouse	ネズミ
mouth	口
mouths	口
move	動く
moved	動いた
moves	動く
movie	映画
moving	動いて
mozart	モーツァルト
mr	〜さん（男性）
mrs	〜さん（結婚した女性）
ms	〜さん（女性）
mu-na-ri	ム・ナ・リ（ことば）
much	多く
mud	どろ
multiplying	かけ算をすること
mum	お母さん
murderer	人殺し
muscle	筋肉
museum	博物館
museum's	博物館の
mushrooms	キノコ
music	音楽
muslim	イスラム教徒
must	〜しなければならない
my	私の
myself	自分自身を
mystery	なぞ
nadia	ナディア（人の名前）
nail	釘
nails	釘
name	名前
named	〜という名前の
names	名前
naming	名づけて
nan	ナン（人の名前）
nana	ナナ（人の名前）
nana's	ナナの
napoleon	ナポレオン
narrow	せまい
narrower	もっと狭い
nasa	ナサ（人の名前）
nasty	ひどい
nate	ネイト（人の名前）
nation	国
nation's	国家の
national	国の
nations	国家
native	先住民の
natural	自然な
naturally	もともと
nature	自然
nature's	自然界の
navy	海軍
near	〜の近くに
nearby	近くで
nearer	もっと近くに
nearly	もう少しで
neat	きちんとした
neck	首
necklace	ネックレス
ned	ネッド（人の名前）
need	必要とする
needed	必要とした
needing	必要として
needle	針
needle's	針の
needles	針
needs	必要とする
neighbor	隣人
neighbor's	となりの人の
neighborhood	近所
neighboring	となりの
neighbors	となりの人たち
neither	どちらも〜ない
nell	ネル（人の名前）
nephew	おい
nephew's	おいの
nerves	神経
nervous	神経質な
ness	（語の一部の）〜ネス
nest	巣
nests	巣
net	網
network	ネットワーク
neutral	中立の
never	決して〜ない
new	新しい
newer	もっと新しい
newest	最も新しい
news	知らせ
newspaper	新聞
newspapers	新聞
next	次の
nice	すてきな
night	夜
night's	夜の
nights	夜
nils	ニルス（人の名前）
nina	ニナ（人の名前）
nine	9
nineteen	19
ninety	90
ninety-eight	98歳の
ninety-one	91の
ninety-six	96歳で
ninth	9階の
no	1つも〜ない
noah	ノア（人の名前）
noble	気高い
nobleman	貴族
nobody	だれも〜ない
nobody's	だれの〜もない
nod	うなずき
nodded	うなずいた
noise	物音
noises	物音
noisily	音を立てて
noisy	騒がしい
none	1つも〜ない
nonsense	無意味なこと
noodle	麺
noodles	めん
noon	正午
nor	〜も…ない
nora	ノラ（人の名前）
normal	普通の
north	北
north's	北の国の
northern	北の
norway	ノルウェー
nose	鼻
noses	鼻
not	〜ない
note	短い手紙
notebook	ノート
notebooks	ノート
noted	書きとめた
notes	メモ
nothing	何も〜ない
nothing's	何も〜ない
notice	気づく
noticed	気づいた
noticing	気づいて
novel	小説
novels	小説
november	11月
now	今
nowhere	どこにも〜ない
number	数
numbers	数
nurse	看護師
nurses	看護師
nursing	看護の仕事
nut	木の実
nuts	ナッツ
o	（文字の）o
o'clock	〜時
oak	オークの木
oats	オート麦
oba	オバ（人の名前）
obey	従う
obeyed	従った
obon	お盆
obvious	明らかな
ocean	海
october	10月
oda	オダ（人の名前）
oda's	オダの
odd	奇妙な
of	〜の
off	（スイッチなどを）切って
offer	申し出
offered	申し出た
offering	差し出して
offers	申し出
office	事務所
office's	役所の
officer	警官
officers	将校
offices	事務所
official	公式の
officials	役人
often	よく
oh	ああ
oil	油
oiled	油を差した
oily	油っぽい
ok	だいじょうぶな
oka	オカ（人の名前）
oki	オキ（村の名前）
ola	オラ（人の名前）
old	古い
older	年上の
oldest	最も年上の
olga	オルガ（人の名前）
omar	オマール（人の名前）
omar's	オマールの
on	〜の上に
ona	オナ（人の名前）
once	かつて
one	1つの
one-day	日帰りの
ones	もの
online	オンラインの
only	〜だけ
ono	オノ（人の名前）
onto	〜の上へ
open	開いた
opened	開いた
opening	開いて
openly	堂々と
opens	開く
operas	オペラ
operation	手術
operations	計算
opinion	意見
opinions	意見
opposite	正反対（のもの）
or	〜か
orange	オレンジ
oranges	オレンジ
orchestra	オーケストラ
order	命令
ordered	命じた
ordering	命じて
orders	命令
ordinary	普通の
organizers	主催者
organs	臓器
orlo	オーロ（人の名前）
orphans	親のない子どもたち
orr	オア（人の名前）
osaka	大阪
ota	オオタ（人の名前）
other	ほかの
other's	相手の
others	ほかの人たち
otherwise	ほかのように
our	私たちの
ours	私たちのもの
ourselves	自分たち自身
out	外へ
outdoors	屋外
outer	外側の
outside	外で
outsider	外部の人
outward	外側へ
oven	オーブン
over	〜の上に
overacting	大げさに演じて
overboard	船の外へ
overflowed	あふれるほどだった
overflowing	あふれて
overnight	一晩で
ow	痛い（という声）
owed	支払う義務があった
owl	フクロウ
owls	フクロウ
own	自分の
owned	所有していた
owner	持ち主
owner's	所有者の
owners	所有者
owns	所有する
ox	牛
oysters	カキ（貝）
pablo	パブロ（人の名前）
pace	速度
package	包み
packed	すし詰めの
pads	パッド（当て物）
page	ページ
pages	ページ
paid	支払った
pail	バケツ
pain	痛み
painful	痛い
paint	ペンキ
painted	かいた
painter	画家
painter's	画家の
painters	画家
painting	絵
paintings	絵
paints	塗る
pair	1組
pairs	〜足
palace	宮殿
pale	青白い
pam	パム（人の名前）
pan	フライパン
pandas	パンダ
panic	パニック
pants	ズボン
paper	紙
paper's	新聞の
papers	書類
parent	親
parents	親
paris	パリ
park	公園
park's	公園の
parked	とめた
parliament	議会
parrot	オウム
part	部分
parted	引きはなされた
parties	パーティー
partly	一部が
partner	相手
parts	部分
party	パーティー
party's	政党の
pass	通る
passed	（代々）伝えられた
passenger	乗客
passing	うつって
passports	パスポート
password	パスワード
past	〜を通りすぎて
pasta	パスタ
pat	パット（人の名前）
path	道
paths	道
patience	がまん強さ
patient	患者
patient's	患者の
patients	患者
paul	ポール（人の名前）
paul's	ポールの
paws	（動物の）足
pay	支払う
paying	支払って
payment	支払い
pays	払う
paz	パス（人の名前）
peace	平和
peaceful	平和な
peach	モモ
peaches	モモ
pear	ナシ
pears	ナシ
pedro	ペドロ（人の名前）
pell	ペル（人の名前）
pen	ペン
pencil	鉛筆
pencils	鉛筆
penny	1セント
pens	ペン
people	人々
people's	人々の
peoples	民族
pepe	ペペ（人の名前）
pepper	コショウ
per	ペール（人の名前）
percent	パーセント
perfect	完全な
perfectly	完璧に
performed	行った
perhaps	たぶん
period	終止符
permission	許可
permitted	許される
persia	ペルシャ
person	人
person's	人の
peru	ペルー
petals	花びら
pete	ピート（人の名前）
pets	ペット
phone	電話
phones	電話
photo	写真
photograph	写真
photographer	写真家
photos	写真
phrase	言い回し
phrases	言い回し
physics	物理学
pia	ピア（人の名前）
pianist	ピアニスト
piano	ピアノ
pianos	ピアノ
picasso	ピカソ
picked	だき上げた
picking	選んで
picks	選ぶ
picture	絵
pictures	絵
pie	パイ
piece	1枚
pieces	断片
pierre	ピエール（人の名前）
pierre's	ピエールの
pig	ブタ
pig's	ブタの
pigs	ブタ
pile	積み重ね
piling	積み重なって
pill	錠剤
pillow	枕
pilot	パイロット
pilot's	パイロットの
pin	ピン
pine	松
pink	ピンク色の
pinned	ピンで留めた
pip	ピップ（人の名前）
pipe	管
pipes	管
pitch	音の高さ
pity	あわれみ
pizza	ピザ
place	場所
placed	置かれた
places	場所
placing	置いて
plain	わかりやすい
plainly	はっきりと
plains	平野
plan	計画
plan's	計画の
plane	飛行機
planes	飛行機
planet	惑星
planets	惑星
planned	計画した
planning	計画して
plans	計画
plant	植物
planted	植えた
planting	植えつけること
plants	植物
plastic	プラスチック
plate	皿
plates	皿
play	遊ぶ
played	演奏した
player	選手
players	選手
playing	遊んで
plays	（楽器を）ひく
pleasant	快い
please	どうか
pleased	好んだ（とおりに）
pleasing	喜ばせること
pleasure	楽しみ
plot	（話の）筋
plots	（話の）筋
plotting	たくらんで
plow	すき（畑を耕す道具）
plows	すき
plug	プラグ
plum	梅
plumber	配管工
pocket	ポケット
pockets	ポケット
poe	ポー（人の名前）
poem	詩
poems	詩
poet	詩人
poet's	詩人の
poetry	詩
poets	詩人
point	点
pointed	指さした
pointing	指さして
points	要点
poison	毒
poisoned	毒を入れられた
pole	棒
police	警察
policeman	警官
polite	礼儀正しい
politely	ていねいに
polls	投票所
pollution	汚染
pond	池
pool	プール
poor	貧しい
poorer	もっとやせた
poorest	最も貧しい
poorly	うまく〜なく
pop	ポップ（人の名前）
pope	ローマ教皇
popular	人気のある
port	港
ports	港
portuguese	ポルトガル語
position	立場
possible	可能な
post	地位
poster	ポスター
posters	ポスター
pot	鍋
potato	じゃがいも
potatoes	じゃがいも
pots	鍋
potter	陶芸家
pounds	ポンド（お金の単位）
pour	注ぐ
poured	注いだ
pouring	あふれ出て
powder	粉
powdered	粉をふった
power	電力
powered	動かされた
powerful	強力な
powers	（列強の）大国
practice	練習
practiced	練習した
praise	ほめ言葉
praised	ほめた
praising	ほめて
pray	祈る
prayed	祈った
prayer	祈り
prayers	祈り
praying	祈って
prays	祈る
preached	説教した
preacher	説教師
preaching	説教
preferred	より好んだ
pregnancy	妊娠
pregnant	妊娠して
prepared	準備した
presence	いること
present	贈り物
presents	贈り物
president	大統領
press	報道陣
pressed	押した
pressing	押して
pressure	気圧
pretending	〜のふりをして
prettier	もっときれいな
pretty	きれいで
price	値段
priced	値段がついた
prices	値段
pride	誇り
priest	聖職者
priest's	聖職者の
priests	聖職者
primes	素数
prince	王子
prince's	王子の
princess	王女
principal	校長
principal's	校長の
print	印刷する
printed	印刷した
printer	印刷機
printing	印刷すること
prison	刑務所
prisoner	囚人
prisoners	囚人
prisons	刑務所
private	非公開の
prize	賞
probably	たぶん
problem	問題
problems	問題
produce	生産する
producer	生産者
producing	生産すること
professor	教授
professors	教授
profit	利益
profits	利益
program	プログラム
programming	プログラミング
programs	プログラム
promise	約束
promised	約束した
promises	約束
proof	証拠
proper	適切な
property	財産
protect	守る
protected	守った
protects	守る
protein	タンパク質
protest	抗議
proud	誇り高い
proudly	えらそうに
prove	証明する
proved	証明した
proving	証明して
pub	パブ
public	公の
public's	世間の
publicly	公然と
published	出した
publisher	出版社
pull	引く
pulled	引いた
pulling	引いて
pulls	引く
pump	ポンプ
pumps	ポンプ
punish	罰する
punished	罰せられた
punishment	罰
pure	まったくの
purple	紫色の
purpose	目的
push	押す
pushed	押した
pushes	押す
pushing	押して
put	置いた
puts	置く
putting	置いて
puzzle	パズル
puzzled	悩ませた
puzzles	パズル
pym	ピム（人の名前）
quack	ガーガー（という鳴き声）
quality	品質
quarrel	けんか
queen	女王
queens	女王
question	質問
questioned	取り調べた
questioning	質問して
questions	質問
quick	すばやい
quicker	もっと速い
quickly	すばやく
quiet	静かな
quietly	静かに
quit	やめる
quite	まったく
rabbit	ウサギ
rabbits	ウサギ
race	競走
races	競走
racing	競馬
racket	ラケット
radio	ラジオ
radios	ラジオ
raft	いかだ
rahul	ラフール（人の名前）
railway	鉄道
rain	雨
rainbow	虹
rained	雨が降った
raining	雨が降って
rains	雨が降る
rainy	雨の
raise	上げる
raised	上げた
raises	上げる
raising	高めて
raj	ラージ（人の名前）
ran	走った
rang	鳴った
ranger	自然保護官
rank	階級
ranked	位が（〜より）低かった
rao	ラオ（人の名前）
rapid	急速な
rare	珍しい
rat	ネズミ
rather	〜よりむしろ
rats	ネズミ
raw	生の
rays	光線
reach	着く
reached	着いた
reaching	（手を）伸ばして
reacted	反応した
read	読んだ
reader	読者
readers	読者
reading	読んで
reads	読む
ready	準備ができた
real	本当の
really	本当に
reason	理由
reasons	理由
rebels	反乱者
rebirth	復活
received	受け取った
recipe	レシピ
record	記録
recording	録音
records	レコード
red	赤い
red-brown	赤茶色の
reed	リード（人の名前）
reed's	リードの
reeds	アシ（水草）
refugees	難民
refusal	拒否
refuse	断る
refused	断った
refusing	拒んで
regret	後悔
regrets	後かい
rei	レイ（人の名前）
reign	治世
reject	拒否する
rel	レル（人の名前）
relief	ほっとすること
religion	宗教
remain	残る
remained	残った
remark	発言
remarks	発言
rembrandt	レンブラント（の絵）
remember	忘れないでいる
remembered	思い出した
remembering	思い出して
remembers	覚えて
remove	取り除く
removed	取り外された
removes	取り除く
removing	取り除いて
ren	レン（人の名前）
rent	家賃
rented	借りた
repair	修理する
repaired	修理した
repairing	修理すること
repairs	修理
repeating	くり返すこと
replies	答える
reply	返事
report	報告書
reported	報告した
reporter	記者
reporter's	記者の
reporters	記者
reports	報告
reproduce	子を作る
requires	必要とする
rescue	救助
research	研究
respect	敬意
respected	尊敬した
responsibility	責任
rest	残り
restaurant	レストラン
rested	休んだ
resting	休むこと
rests	（〜に）支えられている
result	結果
results	結果
return	帰り
returned	戻った
reused	再利用した
review	批評
reviews	批評
rex	レックス（人の名前）
rhyme	（韻をふんだ）詩
ribbon	リボン
rice	米
rich	金持ちの
rick	リック（人の名前）
ridden	乗って走った
ride	乗る
rides	乗る
riding	乗って
rie	リエ（人の名前）
rifles	ライフル銃
right	正しい
rights	権利
rika	リカ（人の名前）
rin	リン（人の名前）
rin's	リンの
rina	リナ（人の名前）
ring	指輪
rings	輪
rio	リオ（人の名前）
rise	立ち上がる
risen	上がった
rising	上がって
risky	危険な
rita	リタ（人の名前）
rita's	リタの
rival	競争相手
rival's	競争相手の
rivals	競争相手
river	川
rivers	川
road	道路
road's	道路の
roads	道路
roar	ガオー（という声）
roared	わめいた
roast	丸焼きの
roasted	あぶった
rob	強奪する
robbed	奪いつくされた
robe	ローブ（長い服）
robot	ロボット
robots	ロボット
rock	岩
rocket	ロケット
rocking	揺れて
rocks	岩
rocky	岩だらけの
rolled	転がした
rolling	転がって
roman	ローマの
rome	ローマ
roof	屋根
roofed	屋根のある
roofs	屋根
room	部屋
roommate	同じ部屋に住む人
rooms	部屋
root	根
roots	根
rope	縄
ropes	縄
rosa	ローサ（人の名前）
rosa's	ローサの
rose	上がった
roses	バラ
rosie	ロージー（人の名前）
ross	ロス（人の名前）
rossi	ロッシ（人の名前）
rotten	くさった
rough	ざらざらした
roughness	荒々しさ
round	丸い
rounder	もっと丸く
route	経路
row	列
rowe	ロウ（人の名前）
rowing	（舟を）こいで
rows	列
roy	ロイ（人の名前）
royal	王の
rub	こする
rubbed	こすった
rubber	ゴム
rubbing	こすって
rude	失礼な
rug	敷物
rui	ルイ（人の名前）
ruin	台無しにする
ruined	破滅させた
ruins	廃墟
ruiz	ルイス（人の名前）
rule	規則
ruled	支配した
ruler	支配者
ruler's	支配者の
rulers	支配者
rules	規則
ruling	支配して
rum	ラム酒
rumor	うわさ
rumors	うわさ
run	走る
runa	ルナ（人の名前）
runner	走者
running	走って
runs	走る
rush	勢い
rushing	押し寄せて
rusty	さびた
ruth	ルース（人の名前）
ryo	リョウ（人の名前）
s	s（の音）
sacred	神聖な
sad	悲しい
sadder	もっと悲しい
sadly	悲しそうに
sadness	悲しみ
safe	安全な
safety	安全
said	言った
sail	航海する
sailed	航海した
sailing	船旅
sailor	船員
sailors	船員
sails	帆
salad	サラダ
sale	売り物
sales	売り上げ
salesman	セールスマン
salt	塩
salty	塩からい
sam	サム（人の名前）
sam's	サムの
same	同じ
sana	サナ（人の名前）
sand	砂
sandwiches	サンドイッチ
sang	歌った
sank	落ちぶれた
sara	サラ（人の名前）
sat	すわった
satellites	人工衛星
sato	サトウ（人の名前）
saturday	土曜日
saturdays	土曜日
sausages	ソーセージ
save	救う
saved	救った
saves	保存する
saving	ためて
savings	貯蓄
saw	見た
say	言う
saying	言って
says	言う
scale	はかり
scare	怖がらせる
scared	怖がらせた
scarf	マフラー
scattered	ばらばらになった
scene	場面
scenes	場面
scholars	学者
school	学校
school's	学校の
schoolgirl	女子生徒
schools	学校
science	科学
scientist	科学者
scientists	科学者
scissors	はさみ
score	得点
scored	（点を）取った
scores	点数
scorn	軽蔑
scott	スコット（人の名前）
scratch	傷
scratched	かいた
scream	悲鳴を上げる
screamed	叫んだ
screaming	叫んで
screams	悲鳴
screen	画面
screens	画面
screw	ねじ
screws	ねじ
sea	海
seal	アザラシ
seals	アザラシ
search	捜索
searched	探した
searching	探して
seas	海
season	季節
season's	季節の
seat	座席
seats	座席
second	秒（間）
seconds	秒
secret	秘密の
secretary	秘書
secretly	ひそかに
secrets	秘密
section	（楽器の）部門
see	見る
seed	種
seeds	種
seeing	見て
seemed	〜のようだった
seems	〜のように思える
seen	見た
sees	見る
sell	売る
seller	売り手
seller's	売り手の
sellers	売り手
selling	売って
sells	売る
send	送る
sendai	仙台
sending	送って
sends	送る
sense	意味
sensor	センサー
sent	送った
sentence	文
sentences	文
separate	別々の
separated	引きはなされた
september	9月
serious	まじめな
seriously	真剣に
servant	召使い
servants	召使い
serve	仕える
served	（料理などを）出した
serves	提供する
service	サービス
serving	（刑に）服している
set	（ひと）組
sets	定める
setting	並べて
settle	解決する
settled	決着をつけた
settlers	入植者
settling	住みついて
seven	7
seventeen	17
seventy	70歳
several	いくつかの
sewn	縫い合わされた
sews	縫う
sex	性別
shade	日陰
shades	色合い
shadow	影
shake	ゆれる
shaken	ゆさぶった
shakes	ゆれる
shaking	ふるえて
shall	〜しようか
shame	恥
shape	形
shaped	〜の形をした
shapeless	形のない
shapes	形
share	分け合う
shared	分け合った
shares	株
sharing	分け合って
shark	サメ
sharp	とがった
sharply	するどく
shave	ひげそり
shaw	ショー（人の名前）
she	彼女は
she'd	彼女は〜した
she'll	彼女は〜だろう
she's	彼女は〜だ
sheep	ヒツジ
sheet	1枚
sheets	シーツ
shelf	棚
shell	から
shelves	棚
shepherd	羊飼い
shh	シーッ
shine	輝く
shines	輝く
shining	輝いて
shiny	ぴかぴかの
ship	船
ship's	船の
ships	船
shirt	シャツ
shirts	シャツ
sho	ショウ（人の名前）
sho's	ショウの
shock	衝撃
shocked	衝撃を受けた
shocking	ぞっとするような
shoe	靴
shoes	靴
shone	輝いた
shook	ふるえた
shoot	撃て
shooting	銃撃
shoots	射る
shop	店
shopkeeper	店の主人
shopkeepers	店の主人たち
shops	店
shore	岸
short	短い
short-short	短く2回
shorter	もっと短い
shot	注射
shots	打つ回数
should	〜すべきだ
shoulder	肩
shoulders	肩
shouldn't	〜すべきでない
shout	叫び声
shouted	叫んだ
shouting	叫んで
shouts	叫ぶ
show	ショー
show's	品評会の
showed	示した
shower	シャワー
showing	見せて
shown	見せた
shows	示す
shut	閉じた
shuts	閉める
shy	内気な
siberia	シベリア
sick	病気の
sickness	病気
side	側
sides	側
sigh	ため息
sighed	ため息をついた
sight	光景
sights	見えるもの
sign	しるし
signals	信号
signed	署名した
signing	署名すること
signs	記号
silence	沈黙
silenced	黙らせた
silences	沈黙
silencing	黙らせて
silent	だまった
silently	音もなく
silk	絹
silly	ばかばかしい
silver	銀色の
similar	似た
simon	サイモン（人の名前）
simple	単純な
simpler	もっとやさしい
simplest	最も簡単な
simply	ただ
sin	罪
since	〜以来
sing	歌う
singer	歌手
singer's	歌手の
singers	歌手
singing	歌って
single	たった1つの
sings	歌う
sink	流し台
sinking	沈んで
sinks	流し
sins	罪
sir	（男の人への）ていねいな呼びかけ
sister	妹
sister's	姉の
sisters	姉妹
sit	すわる
sits	すわっている
sitting	すわって
six	6
six-year-olds	6歳児たち
sixteen	16
sixteens	16ずつ
sixty	60
sixty-four	64歳で
sixty-year-old	60歳の
size	大きさ
skies	空
skill	技能
skilled	熟練した
skills	技能
skin	肌
skip	飛ばす
skipped	飛ばされた
skirt	スカート
sky	空
slapped	ぴしゃりと打った
slave	奴隷
slaves	奴隷
sleep	眠る
sleeping	眠って
sleeps	眠る
sleepy	眠い
sleeve	袖
sleeves	そで
slept	眠った
slice	薄切り
slices	薄切り
sliding	（〜へ）ずるずる進んで
slight	わずかな
slightly	少し
slim	ほっそりした
slip	うっかりしたまちがい
slipped	すべった
slipping	すべりこませて
slow	おそい
slower	もっとおそく
slowing	おくらせて
slowly	ゆっくりと
sly	ずるい
small	小さな
smaller	もっと小さい
smallest	最も小さい
smart	賢い
smartphones	スマートフォン
smell	におい
smelled	においがした
smelling	においをかいで
smells	においがする
smelly	くさい
smile	笑顔
smiled	ほほえんだ
smiles	笑顔
smiling	ほほえんで
smoke	煙
smoking	煙を出す
smoky	煙の多い
smooth	なめらかな
smoothly	なめらかに
snail	カタツムリ
snail's	カタツムリの
snake	ヘビ
snakes	ヘビ
snapped	どなった
sneeze	くしゃみ
snow	雪
snowed	雪が降った
snowing	雪が降って
snowy	雪の
so	とても
soap	石けん
soccer	サッカー
society	社会
sock	靴下
socks	靴下
soda	ソーダ水
sofa	ソファー
soft	やわらかい
soften	やわらげる
softening	やわらげて
softer	もっとやわらかい
softly	そっと
soil	土
sol	ソル（人の名前）
sola	ソラ（人の名前）
sold	売った
soldier	兵士
soldier's	兵士の
soldiers	兵士
solid	固体の
solve	解く
some	いくらかの
somebody	だれか
somebody's	だれかの
someone	だれか
someone's	だれかの
something	何か
sometimes	ときどき
somewhere	どこかに
son	息子
son's	息子の
song	歌
songs	歌
sons	息子
soon	すぐに
sora	ソラ（人の名前）
sorrow	悲しみ
sorry	すまなく思って
sorts	種類
soul	魂
sound	音
sounded	〜に聞こえた
sounding	〜に聞こえて
sounds	音
soup	スープ
soups	スープ
sour	酸っぱい
source	入手先
south	南
southern	南の
space	空いた場所
spaces	空白
spain	スペイン
spare	予備の
spark	火花
spat	つばを吐いた
speak	話す
speaker	話す人
speakers	話し手
speaking	話して
speaks	話す
special	特別な
speech	演説
speeches	演説
speed	速さ
spell	呪文
spend	（お金を）使う
spent	使った
spices	香辛料
spider	クモ
spider's	クモの
spies	スパイ
spinning	回っている
spirit	精神
splash	バシャン（という音）
split	割られる
splits	割る
splitting	割れて
spoiled	こわされた
spoiling	だめにして
spoke	話した
spoken	話した
spoon	スプーン
spoons	スプーン
sport	スポーツ
sports	スポーツ
spot	場所
sprang	はね返った
spray	スプレー
spread	広がった
spreading	広がって
spreads	広がる
spring	春
spun	回った
spy	スパイ
spying	スパイをすること
square	広場
squares	四角
squeezed	押し縮めた
squeezes	しめつける
ssss	シューッ（という音）
stadium	競技場
staff	職員
stage	舞台
stains	しみ
stairs	階段
stamp	切手
stamps	切手
stand	立つ
standing	立って
stands	立っている
stank	ひどくにおった
star	星
star's	スターの
stare	じっと見る目
stared	じっと見つめた
staring	じっと見つめて
stars	星
start	始める
started	始めた
starting	始めること
starts	始まる
state	国
state's	国の
statement	主張
states	州
stating	述べて
station	駅
stations	発電所
statue	像
stay	とどまる
stayed	とどまった
staying	（生きて）いること
stays	とどまる
steady	安定した
steak	ステーキ
steal	うばう
stealing	盗んで
steals	盗む
steel	鋼鉄の
steep	険しい
steered	かじを取った
steering	かじを取ること
step	1歩
stepfather	義理の父
stepped	足をふみ出した
stepping	歩み寄って
steps	手順
stew	シチュー
stick	棒
sticking	忠実に守って
sticks	棒
sticky	ねばねばした
stiff	硬い
still	まだ
stinging	ちくちく刺して
stirred	かき立てた
stirring	かき立てること
stock	株式の
stole	盗んだ
stolen	盗んだ
stomach	胃
stomachs	胃
stone	石
stones	石
stood	立っていた
stool	腰掛け
stop	止める
stopped	止まった
stopper	せん
stopping	止まって
stops	止まる
store	店
stored	しまわれた
stores	店
stories	物語
storm	嵐
storms	嵐
stormy	荒れた
story	話
stove	こんろ
straight	まっすぐに
strange	奇妙な
stranger	見知らぬ人
stranger's	見知らぬ人の
strangers	見知らぬ人
straps	革ひも
straw	わら
strawberry	イチゴ
stream	小川
street	通り
streets	通り
strength	力
stress	ストレス
stretching	広がって
strict	きびしい
strictly	きびしく
strike	決行する
strikes	ストライキ
string	ひも
strings	ひも
strip	細長い土地
strong	強い
stronger	もっと強い
strongest	最も強い
strongly	強く
struck	打ち倒した
stuck	くっついた
student	学生
students	学生
studied	研究した
studies	研究する
study	勉強する
studying	調べて
stuff	もの
stupid	おろかな
style	やり方
subject	話題
subtraction	引き算
success	成功
such	そのような
suck	吸う
sucking	吸いこむような
sudden	突然の
suddenly	突然
sued	訴えた
suffer	苦しむ
suffered	受けた
sugar	砂糖
suit	スーツ
suits	スーツ
sum	金額
summer	夏
summers	夏
sums	計算
sun	太陽
sun's	太陽の
sunday	日曜日
sundays	日曜日
sung	歌った
sunk	沈んだ
sunlight	日ざし
sunny	晴れた
supermarket	スーパーマーケット
supper	夕食
support	支持
supported	支持した
supports	支持する
sure	確信して
surely	きっと
surface	表面
surgeon	外科医
surprise	驚き
surprised	驚かせた
surprising	驚くほどの
surrounded	囲まれた
surrounding	囲んで
swallow	飲み込む
swallowed	飲み込んだ
swallowing	飲みこんで
swallows	ツバメ
swam	泳いだ
swamp	沼地
swan	白鳥
sway	揺れる
sweater	セーター
sweet	甘い
sweetly	甘く
sweets	あまいもの
swim	泳ぐ
swimming	水泳
swims	泳ぐ
swing	揺れ
swinging	揺れて
swollen	ふくれて
sword	剣
swords	剣
swore	誓った
sworn	誓って
system	制度
table	テーブル
tablecloth	テーブルクロス
tables	表
tail	尾
tailor	仕立屋
tails	（硬貨の）裏
taj	タージ・マハル（の一部）
take	取る
taken	取った
takes	取る
taking	取って
tale	話
tales	話
talk	話
talked	話した
talker	話す人
talking	話して
talks	話
tall	高い
taller	もっと高い
tamo	タモ（島の名前）
tank	タンク
tanks	タンク
tap	トン（という音）
tape	巻き尺
tapped	軽くたたいた
taps	蛇口
tara	タラ（人の名前）
taro	タロウ（人の名前）
task	仕事
tasks	課題
taste	味
tasted	味わった
tastes	味がする
taught	教えた
tax	税金
taxes	税金
tea	お茶
teach	教える
teacher	先生
teacher's	先生の
teachers	先生
teaches	教える
teaching	教えて
teachings	教え
team	チーム
team's	チームの
teams	チーム
teapot	ティーポット
tear	切り取る
tearful	涙をさそう
tearing	引きさいて
tears	涙
teenagers	10代の若者
teeth	歯
telescope	望遠鏡
television	テレビ
tell	話す
telling	話して
tells	話す
temple	寺
ten	10
ten-story	10階建ての
tennis	テニス
tent	テント
tenth	10位
tents	テント
teo	テオ（人の名前）
terms	条件
terrible	ひどい
test	テスト
tested	試した
testing	試験して
tests	検査
text	本文
th	th（の音）
than	〜よりも
thank	感謝する
thank-you	お礼の
thanked	感謝した
thanking	感謝して
thanks	ありがとう
that	〜する（もの）
that's	それは〜だ
the	その
theater	劇場
theater's	劇場の
their	彼らの
theirs	彼らのもの
them	それらを
themselves	自分自身
then	それから
theo	テオ（人の名前）
theo's	テオの
there	（〜がある・いるの文を作る）
there'll	〜があるだろう
there's	〜がある
thermometer	温度計
these	これらの
they	彼らは
they'd	彼らは〜していた
they'll	彼らは〜だろう
they're	それらは〜だ
they've	彼らは〜した
thick	厚い
thief	泥棒
thieves	泥棒
thin	うすい
thing	こと
things	もの
think	思う
thinker's	考える人の
thinking	考えて
thinks	考える
thinner	もっとうすく
third	3番目の
thirsty	のどがかわいた
thirteen	13番
thirty	30
this	この
thorn	とげ
those	人たち
though	〜だけれども
thought	思った
thoughts	考え
thousand	1000
thousands	何千もの数
thread	糸
threads	糸
threatened	脅した
threats	おどし
three	3
threw	投げた
throat	のど
throne	王座
through	〜を通って
throw	吐く
throwing	投げて
thrown	投げ捨てた
throws	投げる
thumb	親指
thumbs	親指（不器用なこと）
thunder	雷
ticket	切符
tickets	切符
ticking	カチカチという音
tide	潮
tie	ネクタイ
tied	結んだ
ties	ネクタイ
tight	固く結んだ
till	〜まで
tim	ティム（人の名前）
time	時間
time's	時間が〜だ
times	回
timetable	時刻表
tin	トタンの
tina	ティナ（人の名前）
tins	ブリキ缶
tiny	とても小さな
tio	ティオ（人の名前）
tio's	ティオズ（店の名前）
tired	つかれた
tires	タイヤ
title	肩書き
titles	肩書き
tito	ティト（人の名前）
to	〜に
toad	ヒキガエル
toast	トースト
today	今日
today's	今日の
toes	つま先
together	いっしょに
toilet	トイレ
toilets	トイレ
tokyo	東京
told	話した
tom	トム（人の名前）
tom's	トムの
tomato	トマト
tomatoes	トマト
tomo	トモ（人の名前）
tomorrow	明日
tomorrow's	明日の
tone	調子
tongue	舌
tonight	今夜
tonight's	今夜の
tons	トン
too	〜すぎる
took	取った
tool	道具
tools	道具
tooth	歯
top	いちばん上
topics	話題
tore	引きさいた
torn	破れた
total	完全な
totally	全く
touch	さわる
touched	さわった
touches	さわる
touching	さわって
tourists	観光客
tours	ツアー
toward	〜のほうへ
towels	タオル
tower	塔
towers	塔
town	町
town's	町の
towns	町
toy	おもちゃの
toys	おもちゃ
trade	貿易
traded	交換した
trader	商人
traffic	通信
train	電車
trained	訓練した
training	訓練
trains	電車
traitor	裏切り者
trap	わな
trash	ごみ
travel	旅行の
traveled	旅した
travelers	旅行者
treat	手当てする
treated	扱った
treating	扱って
treatment	治療
tree	木
trees	木
trembling	ふるえて
trial	裁判
triangle	三角形
triangles	三角形
tribe	部族
tribes	部族
trick	ごまかし
tricks	ごまかし
tried	〜しようとした
tries	〜しようとする
trip	旅行
trips	旅行
troops	兵士たち
trouble	困ったこと
troubles	困りごと
truck	トラック
trucks	トラック
true	本当の
truly	本当に
trumpet	トランペット
trust	信頼する
trusted	信頼した
trusting	信じて
truth	本当のこと
try	やってみる
trying	〜しようとして
tsukuba	つくば（山の名前）
tube	管
tubes	管
tuesday	火曜日
tunnels	トンネル
turn	回す
turned	（〜に）変わった
turning	（〜に）変わって
turns	曲がり角
turtle	カメ
turtles	カメ
tv	テレビ
tvs	テレビ
twelve	12
twenty	20
twenty-two	22歳
twice	2度
twins	ふたご
twisted	ゆがんだ
twisting	ねじって
two	2つの
two-tired	タイヤが2つの（つかれすぎの、とかけたことば）
tying	結んで
type	（文字を）打つ
typed	打ちこんだ
typing	打って
ueda	ウエダ（人の名前）
ugliest	最もみにくい
ugly	みにくい
umbrella	傘
umbrellas	傘
unable	〜できない
unarmed	武器を持たずに
uncle	おじ
uncle's	おじの
unclear	はっきりしない
uncounted	数えていない
uncovered	見つけ出した
under	〜の下に
understand	理解する
understands	理解する
understood	理解した
undid	ほどいた
undoes	元に戻す
undoing	ほどくこと
undone	やりかけのまま
uneasy	不安な
unexpected	思いがけない
unfair	不公平な
unfairly	不公平に
unhurt	無傷の
uniform	制服
uniforms	ユニフォーム
union	労働組合
unique	固有の
universe	宇宙
universities	大学
university	大学
unknown	未知の
unlike	〜とちがって
unlucky	運の悪い
unpleasant	不快な
unsafe	安全でない
unsure	自信がなくて
until	〜まで
untrue	事実でない
unusual	変わった
up	上へ
up-down	上下の
upset	動揺して
upside	上側（upside downで「上下さかさま」）
upstairs	上の階の
upward	上へ
urgent	緊急の
us	私たちを
use	使う
used	使った
useful	役立つ
useless	役に立たない
users	利用者
uses	使う
using	使って
usual	いつもの
usually	ふつう
vacation	休暇
vail	ベイル（人の名前）
vale	ベール（人の名前）
valley	谷
valleys	谷
valuable	貴重な
value	価値
valued	大切にした
van	バン
vane	ベイン（人の名前）
vanished	消えた
vase	花瓶
vast	広大な
vega	ベガ（人の名前）
vegetables	野菜
venice	ベネチア
vera	ベラ（人の名前）
verb	動作を表すことば
verse	（歌の）1番ごと
verses	詩
version	版
very	とても
vessels	血管
video	動画
view	ながめ
views	考え
village	村
village's	村の
villagers	村人たち
villages	村
violence	暴力
violet	すみれ色
violin	バイオリン
violins	バイオリン
visit	訪れる
visited	訪れた
visiting	訪ねること
visitor	訪問者
visitors	訪問者
visits	訪問
vitamin	ビタミン
vitamins	ビタミン
voice	声
voiced	声に出した
voices	声
volume	巻（1冊）
volunteers	ボランティア
voss	ボス（人の名前）
vote	投票
voted	投票した
voters	有権者
votes	票
wages	賃金
wagon	荷車
wait	待つ
waited	待った
waiter	ウェイター
waiter's	ウェイターの
waiters	ウェイター
waiting	待って
waits	待つ
wake	目を覚ます
walk	歩く
walked	歩いた
walking	歩いて
walks	歩く
wall	壁
wallet	財布
walls	壁
wandering	さまよって
want	ほしい
wanted	ほしかった
wanting	ほしがって
wants	ほしがる
war	戦争
warm	暖かい
warmed	温めた
warmer	もっと暖かい
warms	温める
warned	注意した
warning	警告
warns	知らせる
wars	戦争
was	〜だった
wash	洗う
washed	洗った
washers	洗う人たち
washes	洗う
washing	洗って
washington	ワシントン
wasn't	〜ではなかった
waste	廃棄物
wasted	無駄にした
wasting	むだにして
watch	見る
watched	見守った
watches	見る
watching	見て
watchman	警備員
water	水
waters	水をやる
wave	波
waved	（手を）ふった
waves	波
waving	（旗が）ゆれて
way	方法
ways	方法
we	私たちは
we'd	私たちは〜だろう
we'll	私たちは〜だろう
we're	私たちは〜だ
we've	私たちは〜した
weak	弱い
weaker	もっと弱い
weakly	弱々しく
weakness	弱さ
wealth	富
weapon	武器
weapons	武器
wear	着る
wearing	着て
wears	着ている
weather	天気
weave	編む
web	クモの巣
webb	ウェブ（人の名前）
website	ウェブサイト
wedding	結婚式
weddings	結婚式
week	週
week's	週の
weekly	週に1度の
weeks	週
weep	泣く
weeping	泣いて
weighing	はかりにかけて
weight	重さ
welcome	ようこそ
welcomed	歓迎された
well	うまく
went	行った
wept	泣いた
were	〜だった
weren't	〜ではなかった
west	西
wet	ぬれた
wetlands	湿地
wets	ぬらす
whale	クジラ
whales	クジラ
what	〜する（こと・もの）
what's	何が〜か
whatever	〜するものは何でも
wheat	小麦
wheel	車輪
wheelchair	車いす
wheels	車輪
when	〜するとき
whenever	〜するときはいつも
where	〜する（場所）
where's	どこにあるか
whether	〜かどうか
which	そしてそれは
while	〜している間
whisper	ささやき声
whispered	小声で言った
whistle	口笛
whistling	口笛を吹いて
white	白い
whiter	もっと白い
who	〜する（人）
who's	だれが〜か
whole	全体の
whom	〜する（相手）
whose	その〜が…する
why	なぜ
wi-fi	ワイファイ
wicked	悪い
wide	広い
wider	もっと広く
widow	夫を亡くした女性
widow's	夫を亡くした女性の
width	幅
wife	妻
wife's	妻の
wig	かつら
wild	野生の
wildest	最も手に負えない人たち
will	〜だろう
win	勝つ
wind	風
window	窓
windows	窓
winds	風
windy	風の強い
wine	ワイン
wing	翼
wings	翼
wink	ウインク
winner	勝者
winner's	勝者の
winning	勝つこと
wins	勝つ
winter	冬
wiped	ふいた
wiping	ふいて
wire	電線
wires	配線
wisdom	知恵
wise	賢い
wisest	最も賢明な
wish	願い
wished	〜したいと思った
wishing	願って
witch	魔女
with	〜で
within	〜以内に
without	〜なしで
woke	目を覚ました
wolf	オオカミ
wolves	オオカミ
woman	女の人
woman's	女性の
women	女の人たち
women's	女性の
won	勝った
won't	〜しないだろう
wonder	すばらしいもの
wondered	不思議に思った
wonderful	すばらしい
wondering	〜だろうかと考えて
wood	木
wooden	木の
woods	森
woof	ワン（という鳴き声）
wool	羊毛
word	言葉
words	言葉
wore	着ていた
work	仕事
worked	働いた
worker	働く人
workers	働く人たち
working	働いて
works	働く
workshop	作業場
world	世界
worlds	世界
worm	虫
worms	虫
worn	つけていた
worried	心配した
worries	心配ごと
worry	心配
worrying	心配すること
worse	もっと悪い
worshiped	崇拝した
worst	最悪のこと
worth	〜の価値がある
worthless	価値のない
would	〜だろう
wouldn't	〜しようとしなかった
wound	傷
wounds	傷
wrapped	包まれた
wrecks	事故でこわれた車
wrist	手首
write	書く
writer	作家
writes	書く
writing	書いて
written	書いた
wrong	まちがった
wrote	書いた
wu	ウー（人の名前）
x	エックス（文字）
y	ワイ（文字）
yacht's	ヨットの
yano	ヤノ（人の名前）
yard	庭
yawn	あくびをする
yawned	あくびをした
yawning	あくびをして
yay	やったあ
ye	あなたは（古い言い方）
year	年
year's	年の
years	年
yelled	怒鳴った
yellow	黄色い
yen	円（お金）
yes	はい
yesterday	昨日
yesterday's	昨日の
yet	しかし
yo	ヨー（人の名前）
yoga	ヨガ
yoko	ヨウコ（人の名前）
york	ニューヨーク（の一部）
you	あなたは
you'd	あなたが〜するだろう
you'll	あなたは〜しなければ
you're	あなたは〜だ
you've	あなたは〜している（まちがえている）
young	若い
younger	年下の
youngest	最も年下の
your	あなたの
yours	あなたのもの
yourself	あなた自身を
youth	若いころ
yu	ユー（人の名前）
yuki	ユキ（人の名前）
yum	おいしい
yumi	ユミ（人の名前）
yun	ユン（人の名前）
yuna	ユナ（人の名前）
yuta	ユウタ（人の名前）
yuto	ユウト（人の名前）
z	ゼット（文字）
zara	ザラ（人の名前）
zero	0
zeros	ゼロ
zoe	ゾーイ（人の名前）
zoo	動物園
`

export const GLOSS_LINES = `
1-1	6:〜するために|11:（責任を）負う|13:責任|18:悪い|19:（とても…）なので|36:〜される|37:分け合われた|39:その|40:それだけで|41:〜させた|44:ひどくきらう|48:〜を求めて|49:〜すること（を）|60:つらい|62:鍵をかけられた|63:（閉じこめて）しっかりと|72:重大な|78:〜された|83:彼に|92:いいえ|94:〜された|95:言われた|104:1人の|108:〜された|118:悪いこと	29,30:〜を信じた|64,65,66:昼も夜も|86,87:〜を求めた|109,110:とうとう
1-2	6:始まり|7:〜まで|8:終わり|12:〜と|14:〜するために|15:〜させる|19:彼に|21:（〜が）あった|30:〜に違反して|35:役人|45:〜と|51:はっきりした|54:知っていた|60:1人の|62:1人の|66:〜にいた（あった）|72:1人の|76:〜を身につけて|83:連れて行った|96:それを|104:持っていた（〜があった）|116:私たち	28,29:実際は|114,115:〜のところに泊まる
1-3	2:年をとった|13:それを|15:みんな|16:〜に|18:遺言|30:〜してもよい|32:〜について|35:続いた|37:行|42:すっかり|43:そのとき|52:〜と|61:1人の|65:正直で|76:（法廷に）呼び出す|93:〜された|94:（とどめて）おかれた|95:（〜の状態）で|98:〜される|99:された|100:〜の間|106:〜に|116:〜させる|117:彼らに|118:話す	28,29:だれも〜ない|48,49:持ち去られた
1-4	7:〜された|8:禁止された|9:どこでも|15:〜に違反して|21:国|24:それを|25:〜として|26:しっかりした|28:〜ということ|33:1人の|34:年をとった|38:〜するために|50:〜と引きかえに|55:一般の人々|65:どんな|66:（疑問の文を作る）|71:〜するための|74:〜を求めて|78:〜へ|82:〜するための|84:まちがい|86:（ある状態に）する|87:こと|88:正しく|91:裁判官たちの|95:完全な|104:〜された|111:その	72,73:〜にたよる|105,106:もう〜ない
1-5	0:1人の|2:〜された|5:〜のことで|15:彼|17:〜ということ|26:以前に|40:傷つけられた|42:扱われた|54:絞首刑|55:〜された|58:〜の間|62:姉|64:〜ということを|72:それは|82:権力|83:〜に対して|84:それ|88:するどい|92:1人の|102:（beenで）〜されて（いた）|103:書かれた|105:1人の|109:完全な|111:〜された|113:〜から（離れて）|118:家へ|119:〜に	28,29:2、3の|56,57:延期された
1-6	5:1人の|9:権力|14:愛された|24:〜に|26:1人の|28:（人の心を）つかんだ|30:〜することによって|38:もめごと|39:（怒りを）あおって|45:1人の|49:公然と|51:〜と|60:〜された|62:〜のことで|64:〜するために|65:〜させる|69:〜の中に|74:〜すること（を）|75:従う|78:ある|89:中へ|94:〜といっしょに|95:それ|106:〜された|107:頼まれた|108:〜すること（を）|110:いいえ|114:投票する	16,17:だれも〜ない|19,20:〜を捨てて|42,43,44:少しずつ|54,55:何年も|101,102:〜を手放して
1-7	8:ひそかに|20:力|24:〜すること（を）|32:〜するために|33:勝ち取る|34:〜に対して|47:それを|51:それを|55:彼女|70:〜された|71:（自由に）された|72:自由の身に|81:彼らを|82:だから|85:彼らに|90:〜で|95:全部|98:（恐れに）つけこんで|99:〜に|107:権力|111:わたって|113:〜へ|114:彼ら	14,15:〜したかった|29,30:〜を求める|46,48:取り上げた|76,77:少しの
1-8	1:始まった|2:〜に|10:〜までに|27:拒んだ|28:〜すること（を）|29:ゆずる|40:その|43:フランスの|50:〜の|51:その|53:（〜を）した|55:訪問|67:〜するための|87:〜するための|97:1人の|104:いいえ|109:もたらして|110:落ち着き|112:それ|114:始まった|116:そこに	45,46:〜の世話をした
1-9	3:燃えた|14:〜するのに|15:（火を）つける|21:祈りの言葉|30:〜するために|36:侮辱|41:1人の|45:〜するとおりに|55:〜された|56:こわされた|57:すっかり|61:追いはらわれた|62:向こうへ|67:戦い|78:全部|86:（とても…）なので|88:泣いた|91:1人の|92:年をとった|107:〜と|117:〜も	64,65:〜をさがして|89,90:〜年後に|109,110:今度は
1-10	6:貧しい人々|20:感じて|29:〜に|39:暮らしていた|40:〜に|42:5つの|58:（〜の状態）で|66:1人の|69:彼が|75:悪事|87:あなたを|92:何|96:〜するために|100:悪いこと|101:だから|108:〜の|115:〜される|118:〜した	16,17:何年も|23,24:少しも|26,27:〜を笑った|97,98:〜をつぐなう
1-11	0:神父|11:変える|23:持っていた（〜があった）|25:論争|30:〜と|32:兄弟|36:1人の|37:人|47:彼|56:愛情|65:もの|71:（〜が）あった|74:〜の|87:〜と|90:彼女を|98:ある|101:（病気に）なった|105:みんな|110:どれほど|120:（〜させてほしいと）頼んだ|121:〜すること（を）|122:おどる	40,41:〜を捨てた|66,67:〜の代わりに
1-12	0:修道士|2:（生活を）送った|4:生活|15:〜に向かって|17:〜のことで|39:（〜の状態に）なった|40:（〜で）われを忘れた|42:（怒りで）何も見えなくて|60:ある|63:（〜しているところを）見つけた|69:甘いお菓子|72:〜と|74:だから|81:（劇などを）行った|82:（見せ物を）して|89:たれた|115:彼	55,56:同時に|57,58:〜を見張って|107,108:〜を拾った|112,113:すわった
1-13	5:（次へ）伝える|11:〜ということを|19:〜と|24:わき上がった|26:彼女|32:〜に向かって|33:彼女|41:〜に|46:彼女を|52:彼女|56:彼女|59:1人の|65:離れて|67:〜との間に|69:兄弟|71:（〜が）あった|74:親しい|81:〜で|83:〜を求めて|87:研究|90:1人の|91:暮らして|101:（とても…）なので|103:つらかった|104:〜すること|114:〜に|118:持っていた（〜があった）	50,51:〜に話しかける|107,108:〜年後に
1-14	2:新聞|19:それ|24:2|42:〜に|43:彼|47:〜するために|57:〜した|59:それを|60:おばかさん|64:〜していた|65:〜に|71:それら|77:とれる量|79:10の|86:〜といっしょに|87:彼ら|89:（けいれんを）起こした|93:するどい|95:〜の|102:〜すること（を）|104:問題ない|107:それを|108:全部|109:書きとめて|110:その|111:回	36,37:まるで〜のように|72,73,74:少しずつ
1-15	1:人|14:〜に|16:前の|22:1人の|28:彼らを|31:彼ら|32:〜として|35:何人かの人|41:〜を|42:彼ら|44:上のほう|46:さし出した|51:それを|63:〜の中に|71:40人の|75:新聞|76:彼らを|78:彼らを|86:〜するように|87:見習う|99:〜するために|105:彼らに	2,3,4:自分自身の|52,53:そっぽを向いて|97,98:〜したかった
1-16	0:毎〜|6:着て|7:それを|8:身につけて|14:〜に|20:好意|21:〜するために|22:（人の心を）つかむ|29:偉大な|33:高貴な|36:彼らを|37:〜するように|41:1人の|47:〜から（だまし取って）|48:〜を（だまし取る）|61:（〜を）した|63:契約|64:〜と|70:〜を（破って）|75:〜を持って|78:〜で|83:新聞|87:〜された|96:もの|97:終わらせて|98:それを|105:最初に|118:持っていた（〜があった）	31,32:すぐに|102,103:〜を求めた|106,107:〜年後に
1-17	0:1人の|6:〜へ|9:〜へ|14:1人の|15:1人の|22:彼女を|28:彼女|32:〜すること（を）|35:時計|36:〜に|37:彼女|39:それを|45:見た|46:1人の|60:〜に向かって|68:（打ち消しの文を作る）|70:〜するために|81:盗むこと|87:〜するつもりはない|95:〜するつもりはない|98:1人の|103:〜へ|109:あなたを|113:そこに|117:その	17,18:〜がなくて|26,27:〜に話しかけて|91,92:かまわない
1-18	0:1人の|5:〜を追って|6:1人の|9:別のもの|10:〜まで|11:〜まで|12:その|18:1人の|22:〜に|24:〜であること|27:〜する|28:（話題に）出す|29:それを|34:〜で|38:（beenで）〜されて（いた）|39:見つけられた|45:新聞|48:ええと|50:〜と|51:いいえ|61:〜との|74:進み出て|76:〜するために|77:（地位に）つく|85:国|88:〜のことで|91:悪い|100:〜することによって|101:引っこすこと|107:飼っている|109:そこに|111:それらは|112:（打ち消しの文を作る）|114:読む|116:ニュース	67,68,69:まさに〜するところだった
1-19	3:暮らしていた|4:（〜の状態）で|7:〜するのに|10:もう一方|11:〜にとって|22:〜するための|25:死んだ人たち|26:1人の|36:気をつける|41:〜するとおりに|48:〜であること|61:1人の|65:もう一方の|68:中へ|69:〜を追って|70:それ|71:全員|73:〜の状態で|74:静けさ|79:私たち|80:みんな|87:人|91:だから|94:大きくなった|97:若者たち|100:〜と|109:続いた|115:習慣	103,104:それから|111,112:〜を身につけて
1-20	3:1人の|10:〜として|13:名刺|18:手口|19:〜するための|20:だます|30:文字|31:〜に|34:順番|50:激しい|54:言葉づかい|57:1人の|62:（打ち消しの文を作る）|64:似合う|65:あなたを|67:ためした|68:やさしい|70:〜するために|74:さし出した|75:彼に|84:（後に）残す|88:ほかの鳥|90:〜していた|91:鳴いて|102:それは|105:まさに|110:去った|112:（〜の状態）で|116:〜に|118:背中	37,38:〜をつきとめた|71,72:仲直りする
1-21	4:持っていた（〜があった）|5:1人の|18:少しの|21:〜に|27:みんな|29:彼女を|35:彼女が|36:〜するように|38:最初に|41:（旅行を）した|56:1人の|61:ブラシ|62:〜の間|73:〜と|74:1人の|86:すっかり|89:〜と|92:〜も|99:1人の|107:もの|112:それを|115:〜に|117:遺言|123:〜の中に	33,34:〜を待って|48,49:代金が払われた|69,70:〜に属して|87,88:くずれた|108,109,110:結局
1-22	3:1人の|10:しん（中心）|23:ふさわしい|24:〜にとって|33:（〜を）した|36:彼|42:（火を）つけた|43:それを|44:〜の状態で|55:ゆらした|62:大地|67:くずれ落ちた|69:2人の|74:〜の|78:それを|79:いいえ|80:あなただ|81:（〜の気持ち）から|83:裏切って|84:裏切って|85:人|94:主人|99:年をとった|103:〜の及ばないほど|104:救いよう|106:〜へ|118:彼	27,28:続いた|29,30:何年も|72,73:おたがい|91,92:〜を引き渡した|95,96,97:結局|119,120,121:並んで
1-23	0:年をとった|3:1人の|8:〜のままにした|14:（〜に）招いた|27:あなた|44:一滴|48:その|50:1人の|54:（beenで）〜されて（いた）|55:招待された|57:〜に|59:うしろ|63:押された|65:彼|66:〜するように|68:それを|71:〜すること（を）|74:こと|80:（〜を）した|99:〜と同じくらい|109:〜させる|116:拍手	21,22:だれも〜ない
1-24	3:〜の中に|7:私|9:1人の|13:〜の間|19:1人の|20:年をとった|27:〜に|30:やめろ|35:〜のように|45:〜と|48:なんて|51:それは|65:それを|66:1人の|68:〜を身につけて|71:人当たりのよい|78:1人の|79:いかさま師|83:変える|85:〜に|89:1人の|91:〜のある（〜を持つ）|97:推し量る|101:〜までに|104:集まった人たち|108:気楽な|110:昔からの|114:望んだ|117:〜するのを	94,95:だれも〜ない
1-25	2:〜へ|5:〜として|6:1人の|7:若者|8:未熟な|13:〜に|27:（話を）した|40:〜にとって|41:1人の|44:私|46:（疑問の文を作る）|48:貧しい人々|55:見せた|56:私に|59:（きりなどが）こい|65:〜のある|80:（〜の状態）で|83:〜と|89:〜と同じくらい|98:報告|107:それを|109:〜に|114:今回だけは|115:一度	50,51,52:次の日|102,103:でっち上げられた
1-26	0:〜夫人|1:ホール（人の名前）|4:背中|5:まっすぐな|14:持っていた（〜があった）|16:奇妙な|18:1人の|19:1人の|23:〜を身につけて|30:身につけて|38:（生活を）送った|40:生活|43:〜と|48:（ほめ言葉を）言った|49:彼女に|53:（とても…）なので|55:〜にした|57:気分の悪い|62:彼|69:1人の|75:彼女|76:〜の間|77:40|80:彼女を|89:〜のそばで|96:（とても…）なので|97:みんな|99:それを|105:〜された|106:聞かれた|110:〜すること（を）|112:彼女を|113:その|119:〜された|120:見つけられた|121:〜の中に	32,33:〜するように|73,74:〜を支えた|81,82:ある日
1-27	4:〜へ|18:どんな〜でも|26:（古い考えに）とらわれて|29:やり方|30:〜と|32:〜することが|33:変わる|36:〜を身につけて|40:（〜から）外れて|41:〜から（離れて）|46:彼女に|47:目つき|52:ごみ|54:新聞|59:〜させた|60:彼女を|69:〜で|74:続いた|75:続けて|77:続けて|82:彼女を|84:彼女を|96:3つの|97:音|103:別のもの|115:〜すること（を）	9,10,11,12:自分たちの仲間だけで固まった|15,16:家で|48,49:まるで〜のように|61,62:〜のように見える|87,88:すわった|98,99,100,101:同時に|110,111,112:1つ（1人）ずつ
1-28	10:〜に|16:〜すること（を）|22:横たわっていた|31:〜された|32:分け合われた|36:もっと多くの|37:〜に|41:〜に|43:貧しい人々|45:話し合い|50:〜で|52:1人の|54:〜のある|57:〜するための|58:〜すること（を）|61:連れて来た|75:〜していた|76:出て行って|77:〜の中に|79:ただ1つの|83:〜に対して|84:私たち|95:（〜する）つもりだった|96:〜すること（を）|99:人は|103:それ|110:（〜の状態）で|112:〜するとき	59,60:仲直りさせる|65,66:夜に
1-29	2:作られた|3:〜するために|13:〜される|19:笑い|41:空腹|46:意志|47:〜するために|55:叫び|57:かわいそうな|59:ある|67:〜の中に|74:〜といっしょに|75:彼|80:持っていた（〜があった）|89:それを|97:私に|99:〜するべき|100:〜される|101:ほめられた|105:1人の|108:もどした|112:〜の中に|117:それを	30,31:少しも|38,39,40:昼も夜も|43,44:〜をうばって
1-30	4:何でも|6:〜された|7:言われた|8:1人の|15:〜の中に|32:（外側の）カバー|36:〜と|38:〜の間|44:それを|45:〜と引きかえに|57:〜を|58:私たち|59:両方とも|61:〜のように|66:毛|73:〜に見えて|79:それを|89:〜していた|102:〜の|108:それを|112:〜と引きかえに	23,24,25:〜でできていた|41,42:それから|67,68:立ち上がって|71,72:もどって来た|74,75:まるで〜のように|80,81:少しも
1-31	1:〜を（かわいがる）|5:彼女に|10:悪いこと|11:〜の|12:彼女|14:（よく）〜した|18:〜と|20:〜の間|22:1人の|26:彼女を|27:とべ|31:とべ|34:1人の|37:〜のある|39:銀の（なめらかな）|40:（ことばの）舌|42:年をとった|55:（〜の状態）で|57:後ずさりして|58:後ろへ|72:〜された|76:たれた|77:低く|81:（心の中で）くり返し考えて|82:それを|94:彼女を|96:それ|101:それを|116:〜のあまり	24,25:以前は〜した|32,33:ある日|83,84,85:何度も|111,112,113:空中で
1-32	13:死んだ人たち|17:暮らしていた|18:〜で|28:（考えを）変えた|31:（〜だと）考えた|32:〜ということ|34:（〜が）あった|39:〜に対する|40:彼|47:おごり|48:というのは〜だから|58:（〜という）感じ|60:1人の|62:〜の|68:兄|70:〜で|85:自分自身|91:お墓|93:〜された|98:それ|99:安っぽい|106:（雨が）はげしい	71,72:〜をほしがって|73,74,75:ますます多く
1-33	0:〜に|4:持っていた（〜があった）|6:〜するための|14:なんという|16:持っていた（〜があった）|17:なんという|34:燃えるような|38:（目指す）目標|49:〜で|50:おごり|55:転落|57:（舟を）こぐ|66:鳴った|74:打ちつけた|76:保った|78:おだやかな|81:全部|83:荒れた|86:中へ|92:〜と|98:〜をつかんで|106:元気|107:〜と|115:話す|117:それ
1-34	9:人類（という種）|15:1人の|17:年をとった|20:（気持ちを）いだいた|24:感じて|27:それ|28:どこが〜か|38:〜の|43:すっかり|46:（〜という）状態で|48:〜する|54:〜された|56:〜と|58:〜で|59:音|62:ある|64:1人の|66:〜された|67:残された|68:〜に|72:〜にいた（あった）|73:（〜の状態）で|75:手元におく|76:それを|87:言って|88:彼に|95:それを|105:〜（のうち）に|114:〜から|115:彼|121:飛ぶこと	31,32:今朝|49,50,51:〜を楽しみに待つ|101,102,103,104:初めて
1-35	3:暮らしていた|4:〜にたよって|7:〜ということ|10:1人の|13:持っていた（〜があった）|15:〜に対する|25:ほかのもの|30:全部|34:眠ること|41:〜で|48:持っていた（〜があった）|53:〜するという|54:変える|56:（音楽の）音|62:〜と|67:彼女を|69:変える|70:それを|76:応じた|77:彼らを|79:いいえ|80:いいえ|88:〜のように|93:年をとった|98:〜した|101:〜している|110:〜に|114:（楽器を）ひく|116:私	22,23:〜より多く
1-36	4:まるで〜のように|5:まるで〜のように|12:私たち|45:別のもの|50:かわいらしい|57:〜していた|58:（借金に）沈んで|59:（〜の状態）で|66:心配する|73:これは|79:〜と|85:（〜の状態）で|91:〜（のうち）に|105:酒|114:さえた|118:私たちに	103,104:〜を手放した|106,107:永久に
1-37	0:〜に|4:1人の|10:十分な（量）|11:〜にとって|15:1人の|19:〜のように|31:陸地|38:〜する前に|39:試すこと|46:分け前|49:病気の人々|56:変える|63:持っていた（〜があった）|65:〜することで（に対して）|70:それ|73:〜について|77:だれが|79:どこに|80:つかれさせた|83:見た|85:〜を|87:もの|90:それを|100:するどい|101:〜のように|115:うまくいく|118:従った	36,37:あきらめた|53,54:だれも〜ない
1-38	7:残って|9:年をとった|19:人|23:ついて行った|24:彼女を|27:引かれた|33:私たちに|34:動き|48:横たわっていた|55:〜のように|59:変える|61:考え|66:スター選手|73:最初に|75:私たちに|77:給料|78:〜の|81:試合|87:〜のように|90:鳴った|93:もう一方の|117:最初に	25,26:まるで〜のように
1-39	5:全部|15:〜するのに|22:〜といっしょに|29:〜するための|42:（神）ご自身|49:〜で|50:元気|61:〜と|79:向こうへ|85:持っていた（〜があった）|87:〜に対する|93:〜以上に|95:ほかのもの|96:ある|101:彼に|105:（中に）入っていた|119:〜も	9,10:家に帰って来た|34,35,36:よくも〜できるね
1-40	1:連れて行った|2:30人の|5:〜と|7:〜することが|9:じっとして|10:〜するために|14:2人の|20:〜される|25:寒い|27:ひどくきらう|28:これを|35:言った|37:ふさわしい|38:〜に|39:1人の|44:1人の|46:〜を身につけて|61:天体|67:〜と|99:1人の|100:年をとった|109:1つの言葉|111:足りる	30,31:〜したい|32,33:家に帰る|64,65:〜のような|76,77:〜を気にする|102,103:いつものように|112,113:〜をぬいだ
1-41	2:昔の|4:1人の|7:願った|8:悪いこと|9:〜に|10:みんな|27:〜するのに|28:打つ|33:もっと|34:もっと|43:1人の|48:〜の中に|51:〜で|55:〜するために|56:会う|57:彼女を|60:行動すること|61:最初に|88:彼女に|89:1つ|90:〜の間|96:（〜の状態）で|111:だれも	72,73,74:本題からはずれて|94,95:たおれた|108,109,110:〜を気の毒に思った
1-42	2:〜に|3:6歳|7:（〜に）向けられた|13:一生けんめいに|18:休み|30:（話を）した|35:〜へ|53:（〜が）あった|59:彼女|66:〜のように|70:（心を）焼いた|76:激しい|94:黒板|98:〜で|101:激しい|106:彼女を|109:1人の|114:〜することによって|115:尋ねること|116:何か	14,15,16:来る日も来る日も|25,26:〜がなくて|41,42,43,44,45:〜を見下して|56,57,58:〜をからかった|60,61:すわる|88,89:〜を指さした
1-43	2:〜をこえて|6:曲がりくねって|32:みんな|41:峠|43:1人の|59:一度|62:〜のことで|63:自分自身のこと|70:〜すること（を）|71:料理する|79:〜するのに|80:答える|83:（打ち消しの文を作る）|94:3つの|101:見た|102:ながめて|105:（〜の状態）で|107:〜するとき|110:彼女に|114:それ|117:すっかり|119:〜するのに|121:〜するとおりに	21,22:〜をこわがる|23,24:自分自身の|26,27:〜したかった|28,29:引き返す|56,57:いつものように|60,61:あやまって|85,86:〜したい
1-44	3:1人の|11:そこに|14:一生|17:1人の|22:〜に|25:（〜の状態に）なった|35:しみ|39:〜させた|48:（離れて）さっと|50:これを|51:（ぬって）つけて|74:あなたを|90:〜するのに|91:導く|92:〜していた|110:かがんだ|112:〜と	15,16:ある日|45,46:みんな|62,63:2、3の
1-45	3:隠れて|6:〜の中に|17:なぞ|24:1人の|26:〜のある|27:人あたりのよい|29:〜と|33:〜するために|35:それを|36:ご主人さま|54:1人の|56:〜のある|67:（文の）行|85:〜に（あきて）|86:見ること|91:〜の|93:礼儀|102:感じて|120:〜していた	71,72:〜を見る|78,80:（正体を）ばらした|105,106:少しも
1-46	0:2人の|5:持っていた（〜があった）|7:見方|10:ひねくれた|21:〜ということを|22:こと|29:1人の|30:読書家|35:十分な（量）|48:（愛を）あふれさせて|49:あふれるように|51:〜に|56:劇|59:〜させた|68:残って|73:立ち上がった|75:（話を）した|80:〜の|90:もっと多くの|101:（喜びで）われを忘れた	24,25:〜という結果になる|87,88,89:〜を生み出す
1-47	0:年をとった|2:持っていた（〜があった）|9:〜すること|19:1人の|36:1人の|49:〜するのに|54:それ|58:（頭が）にぶい|60:にぶい|79:ころんだ|83:立ち上がった|90:感情|91:何が〜しても|94:1人の|98:全部|108:2|114:まるで〜のように|115:まるで〜のように|118:〜していた	23,24:すぐに|28,29:〜に文句を言って
1-48	5:暑さ|6:〜にした|8:のろい|15:〜ということを|18:（まちがって）いく|19:うまくいかない（で）|22:見せた|24:（〜という）状態で|34:〜に|42:傷つけた|44:〜すること|45:読む|48:置き去りにされた|49:〜するままに|53:鉱山|57:（横を）向く|58:離れて|67:続けて|69:新聞|75:〜に|82:それを|89:（とても…）なので|92:気分の悪い|94:持っていた（〜があった）|99:〜する（ように）|100:願う|102:〜に|103:あなた|105:それほどの|114:（〜が）あった|122:激しい|123:〜までに|129:それを	59,60,61,62:〜を見て|108,109:〜から遠い
1-49	10:〜の間|15:それを|18:〜に|19:それ|34:いなくなった|44:見られた|45:〜の中に|53:彼|58:〜すること（を）|81:残って|82:1人の|86:〜する（ように）|92:〜を持って|96:温かい|100:それを|110:おだやかな	20,21,22:昼も夜も|51,52:〜の半分|54,55:〜したかった|59,60:あきらめる|116,117:そのような
1-50	8:私たちに|13:率いられた|15:1人の|28:それを|29:〜に|40:〜された|41:扱われた|46:（〜の状態）で|50:〜までに|56:〜するのに|57:向ける|60:〜に|68:〜するための|80:そこに|82:〜された|83:（外へ）出された|85:〜から|89:送られた|90:家へ|96:〜のある（〜を持つ）|101:部品|112:それを|114:私|117:〜しようと（しなかった）|119:受け取る	4,5:〜がなくて|35,36:〜の大部分|43,44:〜よりよい
1-51	3:生きた|10:入れて|11:それを|22:入る|26:兄|33:〜するように|37:国王|39:〜された|44:〜の状態にした|48:〜と|57:思想|63:それを|70:（とても…）なので|77:〜で|80:1人の|82:1人の|84:持った|97:〜まで|109:引き渡された|110:（相手に）わたして	6,7:〜したかった|19,20,21:〜させられた|30,31:〜に求めて|40,41:連れ去られた|87,89:次へわたした|103,104:あきらめた
1-52	9:黒っぽい|14:しるし|20:始まったばかりで|23:〜していた|34:それを|38:焼くように痛めた|53:できた|67:〜させた|68:それを|69:味がする|77:それを|79:〜から|89:〜にわたって|92:それ|99:くず|101:見た|106:粉|115:〜と	25,26:少し|63,64,65:ますます多く|86,87:〜に変わった
1-53	8:彼女を|13:〜の中に|14:宇宙|19:じっとして|39:それ|47:集まること|59:〜すること（を）|60:1つになって|64:全部|65:その|78:1人の|81:内側へ|82:〜に|85:（〜を）した|91:傷つけた|92:彼女を|94:その|100:〜（のうち）に|112:泣いた|114:1人の	9,10:何年も|22,23:〜がなくて|26,27:少しも|96,97,98,99:初めて|108,109:生まれた
1-54	1:井戸|7:〜と|16:どろりとした|19:〜のように|23:それ|34:病気の人々|35:持っていた（〜があった）|37:こと|39:（〜が）あった|41:そこに|42:1人の|46:（正気を）失って|47:〜から|63:働く|66:1人の|69:〜を持って|73:〜するための|74:治す|80:持っていた（〜があった）|84:焼くように痛めた|87:人々|89:飲んだ|90:それを|98:〜するのに|99:気にかける|103:〜したことがある（か）|104:だれか|105:ためした|106:沸かすこと|109:〜までに|117:作って	77,78:地球上の
1-55	4:一面に|7:〜のように|18:名づける|23:ぞっとさせた|28:〜の中に|31:（〜の状態）で|37:〜に|45:動くこと|52:やせた|58:使うこと|62:〜された|63:試された|66:〜にいた（あった）|67:〜の状態で|69:（疑問の文を作る）|72:うまくいく|88:登ること|90:〜へ|92:（時間や力が）かかった|93:2|99:生活|101:〜に|111:〜と|116:あたりに|117:〜するために	46,47:少しも|104,105:一日中
1-56	8:知ること|15:〜ごとに|20:皮|21:〜と|28:〜のように|33:〜の中に|40:〜していた|41:（手が）閉じかけて|42:〜のまわりを|43:それを|49:どんなもの|52:知っていた|54:薬物|69:拒んだ|70:〜すること（を）|71:答える|87:それを|88:だから|96:〜の間|104:閉まった|109:消し去って|110:それを|111:すっかり|113:（時間や力が）かかった|118:鳴らした	36,37:まるで〜のように|94,95:毎日|99,100,101:結局|114,115:もう1つの
1-57	4:1人の|8:あちこちに|17:〜された|18:残された|29:〜するのに|38:いいえ|44:〜と|46:〜に|50:もっと多くの|53:だから|60:以前に|63:〜のある|64:削減|68:〜と|69:暖房|71:（落ちこんで）へった|75:〜のように|78:（〜が）あった|93:〜するための|96:1人の|97:年をとった	58,59:〜より少ない|84,85:〜より多く
1-58	9:〜（のうち）に|16:考えた|19:〜するのに|38:それを|42:（お金に）けちな|45:（とても…）なので|54:彼に|57:決まった|59:支払われた|64:支払うこと|70:〜に|74:〜された|84:受け取る|99:〜と|101:それは|109:〜するための|113:一生けんめいに|114:〜するために|117:（勝って）取り返して|119:全部	14,15:もう〜ない|35,36:だれも〜ない|50,51:手を貸した|60,61:毎年
1-59	0:〜に|5:〜にいた（あった）|6:〜に|10:所|13:いつか|14:届く|17:育って|23:9つの|26:〜と|28:ほかの会社|29:〜するために|30:〜になる|31:1つ|38:〜の中に|41:ほかの会社|43:それを|44:〜として|49:導く|55:〜までに|69:〜と|72:社長|73:親切な|82:いちばん|87:持っていた（〜があった）|95:もの|101:もの|114:看板	62,63:〜の大部分|107,108:手で
1-60	4:1人の|8:〜する|11:病気の人々|23:持っていた（〜があった）|25:〜との|42:〜された|43:作られた|48:部品|57:のっていた|61:（about toで）今にも〜しそうで|62:〜しそうな|64:〜に|70:〜された|76:十分な（量）|78:彼女|79:1人|83:焼いて|91:〜を身につけて|98:1人の|101:〜の|103:後ろの|115:彼女に	0,1:昼に|33,34:〜がなくて
1-61	1:ロウ（人の名前）|9:判断する|10:1つ|14:1人の|16:〜のある|19:〜の中に|22:（〜するように）頼んだ|23:彼に|24:〜するように|30:〜された|31:持って来られた|43:だれでも|45:〜した|48:ロウ（人の名前）|49:それを|50:〜と|53:もの|62:持っていた（〜があった）|68:色合い|80:〜された|81:かかれた|86:（beenで）〜されて（いた）|87:決められた|93:たずねられた|95:それ|98:おちいった|102:（意味を）なした|109:〜する前に|110:それ|111:始まった|114:〜していた|116:〜に	11,12,13:ひと目で|26,27:夜に|35,36:〜するように|37,38:だれも〜ない|57,58,59:並んで
1-62	3:1人の|6:9つの|15:国|16:〜と|17:時代|20:おおわれた|21:〜に|24:〜と|27:〜のある|28:3つの|40:使われなくなった|41:〜の間|48:私に|55:話し方|62:一度|65:いいよ|68:それを|69:〜だと|71:〜ということ|74:寒い|87:（とても…）なので|90:〜する（ように）|99:まねる|100:それを|103:ためした|109:〜について（の）|118:かっこいい	79,80:夜に
1-63	12:教えること|15:専門の科目|24:〜で|26:教え|34:〜すること（を）|37:〜することによって|40:深く|41:〜に|49:〜させて|52:1人の|58:それを|65:広間|72:〜を表す|73:彼|81:〜を表す|87:（〜するために）言われた|88:〜すること（を）|92:〜ということ|97:（〜をもとに）組み立てられた|110:何が|111:〜させる	27,28:だれも〜ない|30,31:〜を求めた|59,60,61:何度も|101,102:ある日|115,116:〜を置いた
1-64	0:1人の|5:〜を持って|14:そこに|17:望んだ|19:〜すること（を）|20:読む|23:（とむらいの）あいさつ|30:最初に|31:〜するのに|33:一生|35:それを|37:5つの|42:1人の|49:使われる|60:〜するために|61:起きる|64:守った|65:それを|68:1人の|69:生きて|73:〜と|82:1人の|84:そこに|88:説明書き|89:書き加えられた|92:いちばん|96:〜について|110:〜へ|112:〜の代わりに|113:彼|116:その	120,121:だれも〜ない
1-65	10:〜と|20:〜で|22:使われる|32:〜のある（〜を持つ）|37:本人|39:行|47:劇|58:持っていた（〜があった）|61:かみついた|63:文体|68:〜のように|74:借りていた|75:〜された|76:塗られた|77:〜のある|80:〜に|98:〜に向かって|101:もの|102:ある|105:静かにさせる|118:〜にした	12,13:〜がなくて|109,110:〜を作り上げた
1-66	2:知られている|3:〜で|5:キツネ（人の名前）|15:1人の|17:（話を）した|22:〜の間|28:おおげさな|31:ふくらませて|41:〜と|43:（とても…）なので|46:気分の悪い|55:立ち上がった|59:なんて|68:1人の|69:年をとった|72:それを|76:〜に対する|91:それを|92:キツネ（人の名前）|93:本人|97:多くのこと|100:少ない|108:ちょうど|109:ぴったりと|114:シーツ|117:キツネ（人の名前）	111,112:〜を取り外した
1-67	2:〜していた|3:〜に|8:それ|24:読む|26:たずねられた|29:その|31:（in a senseで）ある意味で|33:（ある）意味|35:そう|40:〜の間|44:それを|50:〜について|61:〜するために|62:（give inで）ゆずる|63:（give inで）降参する|69:姉|70:立ち上がった|75:十分に|78:それら|86:全部|95:〜される|96:否定された|104:それを|109:見せること|114:〜された|115:救われた	9,10:少し|11,12:毎年|45,46,47:何度も何度も|59,60:〜したかった|76,77:〜からはなれて|82,83,84:一歩ずつ|87,88:だれも〜ない
1-68	2:（〜のままに）なっていた|3:その|5:休んでいて|6:（〜という）状態で|8:植えられて|20:それ|23:見た|24:〜を|25:私たち|30:〜で|33:〜された|36:（〜の方を）向いた|41:（〜する）つもりだった|42:〜すること（を）|44:裁判|45:〜させて|46:それを|53:行動して|54:〜する前に|59:〜するために|73:〜ということ|83:全部|89:〜された|90:短くされた|95:時|96:〜した|99:かかれた|106:だんだんと|107:その|112:〜と|118:彼	47,48:長引く|49,50:何年も|81,82:取り消して|93,94:1日
1-69	0:生活|7:〜と|11:心地よい|19:教えた|20:私たちに|23:〜していた|30:最悪の|32:〜に|41:〜するために|42:喜ばせる|47:役に立つこと|49:自分たちを|50:（準備を）して|52:〜への|54:戦い|59:〜のある（〜を持つ）|61:〜するために|62:おさえる|63:それを|83:それを|94:（下がらないように）保った|99:（文の）行|104:〜について|110:〜へ|111:私たち|115:〜に|120:みんな|121:（〜が）あった|122:そこに	79,80:〜しなければならなかった
1-70	3:〜として|4:1人の|10:〜で|12:陸地|14:〜された|17:それらは|19:〜に向かって|20:私|24:1人の|28:〜された|33:〜のように|34:〜の中に|49:〜する（ように）|50:悪いこと|51:警告して|52:〜を|55:〜することになって|64:痛んだ|66:1人の|71:クラス|73:それを|84:それを|86:〜ずつ|90:〜すること（を）|94:自由の身に|101:銀|105:それらは|111:1つ|112:〜にとって|113:私	58,59:一晩中|95,96:とうとう
1-71	1:持っていた（〜があった）|4:〜に対する|6:感じて|9:彼ら|12:始まり|15:持っていた（〜があった）|18:するどい|20:〜に対する|23:もうかる|27:〜への|29:激しく燃えて|32:〜の状態にした|33:彼らを|37:（よく）〜した|40:むだにする|47:それを|50:早い|58:それ|72:彼らを|73:〜のように|83:それを|93:（心に）呼び出して|97:それを|99:〜から|106:〜するために|108:言った	7,8:〜の近くに|46,48:引き起こして|55,56,57:〜を生み出して|96,98:呼び出して|102,103:まるで〜のように|111,112:〜を見直して
1-72	3:言った|8:〜した|11:〜に|26:彼に|31:〜の|49:いっしょにされた|50:〜と|54:酒|58:もの|65:作られた|69:（いすに）沈みこんだ|78:あなたを|84:所|86:何より（いちばん）|99:ある|101:1人の|104:〜のそばに|105:彼	19,20:だれも〜ない
1-73	6:滞在|14:〜に|18:横たわっていた|19:〜に|27:それらは|53:持っていた（〜があった）|59:（とても…）なので|62:うんざりして|63:〜に（あきて）|64:それら|70:（〜が）あった|72:どれも|76:持っていた（〜があった）|84:1羽の|86:〜させた|87:彼女を|92:歩き方|95:ある|102:ついて行った|105:家へ|113:〜していた|124:〜の間	32,33:〜より多く|37,38:一晩中|39,40:毎朝|106,107:歩いて|115,116:〜をさがして
1-74	14:〜するために|16:それを|19:〜すること|22:不可能なこと|25:はっきりした|33:（打ち消しの文を作る）|51:〜と|53:〜の|57:（〜が）あった|60:こい色|61:〜へ|62:うすい色|70:とぎれた|71:とれて|76:文字|96:ある|98:裏返した|101:ひっくり返して|102:〜に|104:うら側|108:筆跡|114:望む|118:A（いちばんよい成績）	42,43,44:本当のことを言った|63,64,65:一歩ずつ
1-75	3:〜された|4:（〜と）呼ばれた|14:船で行った|19:乗せた|20:1匹|34:〜のことで|54:ある|66:走って|69:〜へ|75:〜と|77:秩序|79:（〜が）あった|102:太い|106:全員|109:〜のほかは	40,41:少しも|45,46,47:〜で有名だった|121,122:外を見た
1-76	3:転換の|5:〜に|20:〜のように|30:年をとった|36:全部|44:〜するのに|54:（〜が）ある|70:〜の中に|81:〜について|82:1人の|88:〜することによって|89:歩くこと|102:（静かに）なった|103:静かな|109:〜と|114:それを	10,11:〜を呼びにやった|98,99:すぐに|106,107,108:〜に値した
1-77	2:その|8:毎〜|10:1人の|12:〜のある|16:連れて行った|18:（〜を）通りぬけて|20:（〜を）した|22:（納得させる）主張|23:〜することで（に対して）|24:待つこと|34:それらは|35:（心に）ささった|38:中心|40:物事|41:何|46:何が|51:（〜が）あった|60:別のもの|64:〜と|67:時|71:続けて|76:それを|83:それらは|85:変わる|91:〜する前に|94:それを|104:1|105:秒|112:（〜が）ある|115:〜を表す|116:それ|121:（帆を）張った|123:帆	47,48:目立つ|58,59:〜につながって
1-78	9:しげった|15:年をとった|17:〜のある|19:〜と同じくらい|29:静かな|33:〜ということ|34:悪いこと|35:〜にいた（あった）|36:近い|38:1人の|40:1人の|42:〜していた|46:それを|50:〜を通して|53:1人の|59:そこに|65:〜のある|74:〜で|77:〜と|81:趣味|84:はでな|86:にせの|95:この前の|110:（正気を）失って|111:〜から|116:所有する	26,27,28:一列に|47,48,49:昼も夜も|56,57:〜したかった|122,123,124:いっせいに
1-79	6:〜するのに|7:〜される|10:（〜だと）思った|11:たいていの|21:〜に|24:〜までに|25:1時|30:〜のように|35:〜も|55:〜の中に|60:（とても…）なので|65:英雄|66:（散歩を）した|68:散歩|72:あちこちに|81:〜するのに|86:それに|88:見ること|94:関心|97:〜すること（を）|98:切る|99:3つの|102:〜された|104:必要とされた|112:〜の中に|122:（明かりなどが）ついて	15,16:〜がなくて|43,44:ある日|73,74:〜がなくて
1-80	3:のびていた|11:〜の|15:1人の|17:1人の|19:〜のある|20:6つの|23:道|51:（〜を）した|56:（とても…）なので|74:その|83:それを|89:しまっておく|91:紙の|93:〜と|100:〜に|102:うら側|107:印刷された|118:それを	41,42:〜しなければならなかった|80,81:もう〜ない
1-81	11:心配|21:〜で|22:それ|27:生き物|40:〜しようと（しなかった）|74:偶然|77:それ|81:井戸|86:頭の上を|89:〜ということ|91:こと|96:持っていた（〜があった）|100:もたらした|101:彼に|105:よいこと|108:（〜が）あった|114:反論する	2,3:出発した|46,47:夜に|65,66:すわった|67,68:永久に|103,104:たくさんの|111,112:だれも〜ない
1-82	6:話|7:〜していた|12:〜する（人を）|25:もの|34:〜に不利な|35:彼|37:細い|38:〜のように|42:たずねられた|48:〜される|49:取られた|51:意味|58:（病気に）なった|60:〜のそばに|64:検査|66:〜ということを|77:たった今|79:〜していた|80:流して|83:それ|94:それを|100:〜と|102:いっぱいにされた|106:〜までに|118:〜するために	13,14:だれも〜ない|116,117:もどって来た
1-83	9:痛んだ|33:〜を身につけて|36:身につけていた|37:それを|40:〜まで|43:ぐるぐると|48:（とても…）なので|53:それら|60:〜の|61:それ|66:〜について|77:1人の|80:〜を身につけて|85:〜に|93:〜すること（を）|94:彼女を|99:力|101:打った|105:審判|107:（味方に）ついて|109:味方|113:感情	5,6:〜するように|51,52:〜を見通す|56,57:〜がなくて|69,70,71,72,73:〜と何の関係もなかった
1-84	2:（生活を）送った|4:生活|9:〜と|14:1人の|20:間に合う|29:〜する（ように）|31:すっかり|36:ついて行った|38:どこでも|40:航海士|51:つかれさせた|55:みんな|56:1人の|57:年をとった|67:ねじれた|78:こと|79:〜する前に|80:それらは|89:その|92:（〜を）した|104:〜の中に|106:落ちていく|112:ちょうど	96,97:〜するつもりで|113,114:間に合って
1-85	2:持っていた（〜があった）|7:見分ける|8:10の|12:区別して|16:1人の|18:恐れられた|20:尊敬された|35:ただよった|44:みな|47:少し|49:それぞれ|61:（機械が）止まった|63:必要|70:少しの間|79:それを|80:よく|94:2つ|103:〜と同じくらい|116:あふれるように|117:〜にわたって	36,37,38:空中で
1-86	4:ふさわしい|5:〜にとって|6:1人の|8:〜のある|11:1人の|22:1人の|28:終わる|36:1人の|45:彼女に|55:切られた|59:引っこした|60:〜へ|65:これは|69:彼女に|75:いっしょに|82:〜するのに|87:消えて|88:〜から|95:〜だと|99:まさに|101:ある|105:〜に|115:（〜が）ある|117:（空いた）場所|119:2	70,71:〜だけ|84,85,86:見えない所に
1-87	6:まちがい|7:〜（のうち）に|18:もっと多くのもの|35:〜するとおりに|37:願う|45:口のうまい|49:1人の|55:〜と|64:いやしい|65:（とても…）なので|77:心の中で|81:（about toで）今にも〜しそうで|82:〜しそうな|84:あふれて|86:（〜を）した|88:行動|91:だれ（よりも）|95:（スープを）空けた|114:〜させる|116:変える|118:考え
1-88	5:〜するのに|23:〜させた|28:なんという|29:なんという|33:宮廷|39:〜と|40:競技|55:がまんする|57:〜の間|62:1人の|66:中へ|69:あなた|73:〜に|76:横たわっていた|84:〜の中に|87:〜に|89:横（に）|102:これを|111:食べた|117:〜の中に	6,7:〜を身につける|60,61:ある日
1-89	1:指示|3:曲がって|15:〜するための|31:1人の|44:彼|46:なくした|54:ちょうど|55:〜と同じくらい|62:彼に|65:する|70:〜すること（を）|75:もの|77:〜の下の|86:2つ|89:〜に|92:ちょうど|95:とき|97:ちょうどよい|108:〜も|112:変える|113:〜するために|114:合わせる|120:ばらばらに	7,8:だれも〜ない
1-90	1:鉱山|6:みすぼらしい|7:〜と|14:自分自身|19:彼のもの|20:〜するべき|32:〜された|37:送られた|39:〜へ|41:最悪の|46:〜の疑いで|47:（ほかの人と）寝ること|48:〜といっしょに|52:〜された|53:（とどめて）おかれた|62:された|63:〜で|66:〜以外の|68:〜の間に|86:離れた|93:（トランプを）した|95:〜といっしょに|107:こと|108:〜された|110:〜にされた	90,91:家に帰って来た|105,106:そのあと|112,113,114:1つ（1人）ずつ
1-91	5:それを|14:一度|15:〜につき|40:もの|42:40人の|43:あばれ回る|45:引っこしてきた|46:中へ|59:彼らを|60:注意して|61:彼らを|65:1人の|68:ビー（人の名前）|70:年をとった|73:〜のある（〜を持つ）|75:〜と|79:開いて|89:鳴らした|91:鳴らした|105:〜される|106:越えられた|107:〜をこえて|112:〜に|119:何が|121:具合の悪い	92,93,94:少しずつ|117,118:おたがいに
1-92	5:国|6:1人の|8:〜のある|10:権力|16:〜に|24:2つ|25:（打ち消しの文を作る）|27:（go togetherで）合う|33:〜に対して|43:〜するのに|47:〜と引きかえに|49:〜された|50:知られている|52:みんな|55:（強い）国|57:〜すること（を）|59:国|60:ゆさぶって|61:それを|75:年をとった|79:それほど|88:〜すること（を）|97:逃げ去った|98:離れて|99:彼|102:〜からはじかれて|115:それ|116:全部|128:少し	111,112,113,114:〜とは何の関係も（ない）
1-93	6:〜に|9:〜を身につけて|16:1人の|25:〜のある|26:10の|28:〜の|37:すっかり|39:〜と|47:もっと長く|49:だれも|51:覚えている|55:見つけられる|56:そこに|57:（〜が）あった|68:連れ去られた|70:強制された|71:〜すること（を）|72:働く|73:いったん|81:立ち上がった|86:それらの|91:そこに|100:1人の|104:〜するために|107:見せた|108:彼に|110:〜していた	118,119:〜ごと
1-94	0:〜（のうち）に|1:それらの|3:おだやかな|16:広めた|24:〜するための|25:破滅させる|29:動かした|32:1人の|34:〜された|35:頼まれた|36:〜すること（を）|37:聞いて|44:（打ち消しの文を作る）|47:〜になる|48:少しも|57:作って|60:作った|69:〜の|72:〜させて|79:写真|85:動かした|89:〜された|90:（自由に）された|91:自由に|98:〜を求めて|100:軽い|107:決して|115:もう1つの	75,76,77:時代おくれの
1-95	18:〜の|22:〜へ|26:姉|28:〜のある|45:彼|51:暑い|54:〜と|55:暑い|59:なんという|68:ひりひりさせて|71:〜と|78:お客さま（ていねいな呼びかけ）|88:だれも|93:あなたを|113:おいしい|114:〜するのに|121:もっと多くの	118,119:〜を求めた
1-96	4:ベル|6:〜と|11:1人の|15:（まじないを）かけた|17:〜に|25:（〜が）あった|28:〜にいた（あった）|29:〜の状態で|32:みんな|34:〜するとおりに|54:単調な|59:下がって|62:下がって|68:〜に向かって|71:本人|78:〜するための|79:破る|85:2人|94:感動させられて|97:その|102:広間|104:それを|114:叫び|115:（声が）か細い	8,9,10:いっせいに|26,27:だれも〜ない
1-97	13:〜と|23:〜から守るように|28:〜するための|29:（入らないように）防ぐ|30:それを|34:1人の|39:学び|43:〜と|57:〜に向かって|58:みんな|63:曲げた|78:見た|81:それを|86:写し|87:遠く（に）|89:広く|102:さかさに|108:それらは|111:必要|112:〜する前に|113:それ|120:読んでいる|121:そこに|122:〜の中に
1-98	0:〜するにつれて|30:だれのもの|33:1人の|35:無作法な|37:難しい|38:〜するのに|39:喜ばせる|42:それを|44:彼女|47:〜のことで|48:それ|59:〜される|64:3つの|67:それ|68:全部|69:のびて|77:主張|92:そこに|95:〜に|104:〜で|109:もう一方の|111:それは	5,6:毎晩|12,13:〜より多く|102,103:〜を後に残した|113,114:だれも〜ない
1-99	9:最初に|16:設定して|17:それを|18:（組み立てて）すっかり|23:考えた|27:1（数字）|28:〜と|31:写真|46:それを|47:（数や量が）へって|48:〜へ|56:8つの|59:大切だった|61:（中に）入れていた|64:〜の間|73:（プログラムの）コード|76:変えた|77:それを|78:〜に|83:実行する|87:つないで|89:はし|91:はし|97:文字|101:（キーボードの）キー|106:もの|112:遠回りの|113:道|114:ぐるりと|123:持っていた（〜があった）|125:写真	1,2:〜したかった|11,12:〜しなければならなかった|19,20,21:1つずつ
1-100	9:仕組み|10:中へ|20:こと|31:〜と|45:変えた|51:別のもの|55:もの|57:（携帯）電話|59:止まった|66:ぐるぐると|69:酔っぱらい|73:力|76:〜するための|82:持っていた（〜があった）|85:〜に|92:見せた|101:（ゲームの）盤|109:〜するために|111:〜に|114:動きだした|115:（〜自身の力）で|121:だれも	21,22,23,24:同時に|78,79:何百万もの|107,108:すわった
1-101	5:〜を通して|7:研究|12:始まった|19:受け入れられる|22:生き物|33:まだ|34:証明された|38:文字|42:〜と|44:〜と|50:変わる|52:私に|58:例|63:1人の|65:〜の|70:〜の中に|76:打たれた|81:宇宙|84:寒い|89:〜のように|93:見た|94:〜を通して|98:（〜が）あった|106:呼んだ|110:（打ち消しの文を作る）|112:叫ぶ|116:〜と|118:〜に向かって	39,40:〜のような
1-102	3:弱い|6:私たち|10:灰色|36:（let outで）もらした|39:連発|42:〜と|49:ひどくきらう|53:それ|56:〜していた|57:下がって|63:6つの|72:（動かないように）支えた|74:しっかりと|88:暗やみ|100:必ずしも（〜ない）|104:〜するのに|118:〜までに	4,5:まわりじゅうに|114,115:〜をさがして
1-103	9:作品|14:〜に|16:裏|19:行|20:〜するために|21:〜させる|24:それを|33:〜に|37:〜に|39:始まり|42:もの|45:もう一方|48:持っていた（〜があった）|52:もの|53:〜の|57:それ|65:〜にいた（あった）|66:〜に|67:順番|68:A（文字）|69:最初に|71:最後に|78:作品|80:〜にとって|81:私|101:文字|104:全部|110:それらは|121:ふり向いた|122:ぐるりと	17,18:2、3の|108,109:とうとう
1-104	2:長|5:〜にいた（あった）|6:〜の状態で|14:はずれて|15:（音の）高さ|17:新聞|19:（beenで）〜されて（いた）|28:〜ということを|29:1人の|36:分け合われる|38:（beenで）〜されて（いた）|45:（疑いが）晴れた|50:彼女に|53:〜へ|60:1人の|61:1人の|64:〜するために|65:おさめる|67:争い|71:文書|74:はっきりと|77:〜にいた（あった）|78:〜に|80:味方|84:〜にいた（あった）|85:〜に|87:それ|92:〜してもよい|93:読む|94:それを|96:〜された|97:言われた|104:好きだ|105:それ|108:それを|111:1つ|118:〜と|121:両方とも	46,47:とうとう|58,59:呼び入れた
1-105	0:2人の|8:〜と|17:〜の|21:1人の|26:（〜が）あった|34:（打ち消しの文を作る）|39:何|42:何|43:（疑問の文を作る）|58:〜のいる|59:1人の|76:〜を|77:それ|78:〜する前に|79:それ|82:〜のままにした|85:別々に|90:〜の中に|95:（病気で）寝ていた|102:彼女|105:へたに|106:〜を通して|108:〜と同じくらい|109:軽い|112:〜のように|121:〜していた|123:いっしょに	45,46:〜を信じる|86,87:何年も|103,104:一晩中
1-106	11:〜した|16:5人の|22:中へ|25:廊下|33:〜すること（を）|35:それを|37:〜された|38:（〜と）呼ばれた|42:人といっしょにいること|43:1人の|45:1人の|56:（とても…）なので|58:〜された|62:〜された|63:盗まれた|64:〜と|67:1人の|69:もの|70:名指しした|72:〜として|75:人|86:言い争って|88:それ|93:〜させた|100:それを|106:5人|119:〜といっしょに|120:私|121:〜に	89,90,91:〜の数|99,101:理解する|103,104:〜の中の1人|107,108:立ち上がった|123,124,125:次の日
1-107	14:残って|16:〜の間|33:私は〜（を持って）いる|41:残って|45:90の|54:（話を）した|59:使い古された|69:〜するために|71:なくした|76:まちがい|79:〜に|81:そこに|89:〜に|95:1人の|98:中へ|99:（疑問の文を作る）|102:〜される|104:入ってよくて|107:いいえ|123:〜も	43,44:〜しなければならなかった|50,51:順番どおりに|61,62:いつもと|73,74:〜のつぐないをして|112,113:〜を置いた
1-108	3:すっかり|7:空を飛ぶ|19:2人の|25:装置|31:初期の|32:試し|34:大好きだった|39:〜に|41:〜と|44:大好きだった|50:1人が|53:もう一方|54:持っていた（〜があった）|56:作った|58:〜するための|59:〜にする|68:〜するのに|83:1人の|88:（心を）焼いた|91:これは|98:作品|99:それら|102:みんな|103:〜として|104:偉大な|105:その|108:鳴った|110:1人の|111:年をとった|116:各地の|118:それを	12,13:だれも〜ない|69,70:〜を見る|75,76,77:〜でできた
1-109	9:〜するために|14:見せた|15:私たちに|21:使われる|27:〜の間|29:〜に|35:生命|39:〜になる|40:1つ|51:生命|58:切れ目|62:彼女を|64:ひどい|66:こと|70:その|75:ふつう|76:彼女は〜していた|77:（病気に）かかった|83:発作|85:それ|87:〜していた|93:（both 〜 andで）〜も…も|96:〜に|101:それを|105:あとに|119:上がった	94,95:同時に|115,116:今度は
1-110	4:〜と|5:いなくなった|12:〜で|16:1通|19:さもないと|23:秘密|26:いいえ|36:成り立った|41:〜までに|47:〜するための|48:知る|54:もたらした|55:彼に|59:〜するべき|65:（〜が）あった|68:〜に|83:自分で|87:読む|89:騒ぎ|105:別のもの|112:読み方の	14,15:それから|49,50:どれくらい|92,93,94:結果として|103,104:〜を引き起こす|109,110,111:〜に申しこんだ
1-111	2:〜に|4:〜の|14:別のもの|19:組み立てた|21:部品|27:〜された|28:位置して|29:ちょうど|35:〜と|46:〜を|47:それ|50:〜すること（を）|59:合格|63:落第|69:（元気に）あふれて|70:あふれて|73:〜と|75:1人の|77:〜と同じくらい|89:〜している|96:〜のある（〜を持つ）|100:寒い|103:働く	8,9:〜しなければならなかった|23,24:一日中|30,31,32,33:〜の真ん中で
1-112	3:もの|6:〜について|7:以前に|26:約|36:（〜という）状態で|50:作り上げていた|51:それを|52:（made upで）作り上げて|58:（害を）あたえて|59:それに|70:〜ということ|77:〜と|78:彼女|86:（打ち消しの文を作る）|88:だから|90:〜すること（を）|94:見つけて|104:それ|111:ふつう|112:〜に|118:くずれ落ちた|121:〜にいた（あった）|123:それ	16,17:同時に|28,29,30:だいたい|38,39:抜かされた|109,110:〜より多く
1-113	1:年をとった|3:生きた|7:〜にいた（あった）|8:〜に|17:いつか|22:彼|26:〜と|29:〜の中に|31:玄関|32:ある|34:〜に|36:時刻|39:4時|49:それを|55:鳴き声|59:とてもよく|60:〜に似た|61:それ|64:（鼻に）つんときた|68:消防の|69:6人の|71:〜のある（〜を持つ）|75:押し入った|76:中へ|78:〜にいた（あった）|79:〜の中に|94:それらは|95:味がする|98:偉大な|103:ペテン|104:（いたずらを）した|105:〜に|106:私たち|107:みんな|108:〜の間|109:40|121:私たちに	40,41,42:朝に|86,87:〜より多く|116,117:すわった
1-114	5:〜に|9:それを|15:〜の中に|35:文字|50:〜の中に|58:動く|62:それを|68:だから|75:動く|91:〜にいた（あった）|92:〜に|94:〜ずつ|98:使われる|99:〜として|101:〜するための|102:分ける|105:〜していた|110:いちばん下|114:教えた|115:私に|116:どこに|119:それを	36,37:〜のように見えた|85,86:〜をさがす
1-115	1:政党|4:1人の|6:〜と|9:発言|10:〜していた|11:大きくなって|13:仲間|19:遠く（に）|24:1人の|26:受けとった|33:〜として|41:〜にいた（あった）|42:〜の中に|55:それを|63:〜のある|65:権利|66:〜する|67:投票する|72:持っていた（〜があった）|74:〜するべき|75:従う|82:〜された|84:ちょうど|85:〜のように|86:それらは|95:政党|96:1人の|99:彼女に|101:〜するための|102:なくす|107:それを|121:〜された|127:みんな	69,70:列に並んで
1-116	1:広間|8:スター|11:〜と同じくらい|17:〜で|29:説いて|39:〜すること（を）|45:〜で|49:（〜だと）思った|50:それを|54:泣いた|59:〜した|63:1人の|65:〜の|67:前の|69:においをかいだ|72:いやな|73:（とても…）なので|91:〜をつかんで|96:検査|97:〜するための|102:具合の悪い|103:〜に|104:彼|106:彼女を|110:彼女に|119:自分で	31,32:それから|84,85,86:空中で|98,99:〜をつきとめる|120,121:ありがとう
1-117	1:勉強した|10:論文|13:博士の|22:〜のある|27:つないで|32:〜に|45:説明書き|46:〜するための|47:助ける|52:叫び|53:〜の中に|58:（〜という）意味で|62:上（に書いたこと）|66:〜する（ように）|73:ある|76:それを|79:文字|86:〜に|93:倒れて|101:こと|107:〜で|120:泣いた|123:それを|124:書きとめて	37,38,39:〜と同じ長さの|69,70:〜がなくて
1-118	2:鉱山|3:閉まった|5:〜にいた（あった）|6:〜を受けて|17:アパート|23:〜で|33:終わる|34:〜にいた（あった）|35:近い|39:（本が）出て|50:彼らを|58:〜と|60:〜と|66:国|75:正しい|80:それ|82:最初に|84:〜まで|85:最後|88:3つの|90:〜と引きかえに|91:それぞれ|94:彼に|97:お札|99:5つの|106:もの|108:だれか|110:〜した|116:彼に|125:生活（のための仕事）	62,63,64:あちこちで
1-119	4:〜に対する|8:〜することによって|9:投げること|20:（beenで）〜されて（いた）|22:そこに|36:彼ら|39:彼らに|43:〜された|44:割れた|45:〜で|51:年をとった|57:曲がる|62:ある|66:〜すること（を）|67:（put outで）追い出す|74:〜と|76:その|79:族長の|82:道に迷った|83:〜の中に|88:見込み|92:だれか|102:1人の|108:たいていの人|114:家へ|123:〜の中に|127:下げられた	32,33:だれも〜ない|34,35:〜に話しかけた|48,49:少しも|98,99:少しも|106,107:〜より上手に
1-120	4:たった今|13:40|15:それら|16:全部|21:〜することになって|24:自然のままの|28:それを|32:それを|34:〜が|35:みんな|36:〜するように|38:考える|41:損害|48:〜と|55:〜した|57:彼らを|58:6人の|59:年をとった|61:〜と|78:傷つけた|88:〜から|100:群れ|103:こわして|106:見えるもの|107:なんという|113:〜について|117:変わる|120:〜すること（を）|121:投票する	29,30:人前で
1-121	3:1人の|6:考えた|7:〜について|21:（楽器の）弓|26:〜（のうち）に|30:〜の|33:酒場|36:さし出した|37:彼に|39:すんだ|41:飲み物|55:なんて|59:（〜が）あった|63:〜と|81:1人の|82:偉大な|91:（とても…）なので|94:受け取る|95:それを|99:消えた|102:転んだ|116:その|119:〜のある|122:表紙|124:〜した|126:6つの|127:〜冊	10,11,12:昼も夜も|69,70:おたがい|71,72:何年も|77,78:まるで〜のように
1-122	1:押し入った|10:〜された|11:動かされた|14:クリック|19:持っていた（〜があった）|24:（〜が）あった|26:どれも|32:描かれた|33:〜に|35:〜と|37:役に立った|40:のびていた|42:左|43:〜へ|44:右|56:見られて|59:外側|65:動いた|72:〜と|74:〜と|85:〜の間|90:出した|98:〜と|106:それを|110:もどった|112:〜へ|115:〜まで|125:おかわり	6,7:夜に|15,16:〜がなくて|46,47:〜につながった|81,82:〜がなくて|123,124:〜を求めた
1-123	3:〜のそばに|9:行く|11:〜していた|17:燃やす|22:その|26:（beenで）〜されて（いた）|28:〜のことで|39:出される|42:1人の|45:〜を身につけて|48:〜するために|53:（〜に）見える|63:やめる|75:〜することによって|76:呼ぶこと|88:手間|93:その|100:〜された|108:彼らを|109:去る|113:彼らに|117:10の|118:ぜいたくな|119:料理|120:ちょうど|121:そこに|122:〜に|124:うしろ	85,86,87:たくさんの
1-124	11:持っていた（〜があった）|17:〜された|19:〜すること（を）|25:1人の|27:人|32:率いる|35:1人の|41:（〜させてほしいと）頼んだ|42:〜すること（を）|49:いいえ|57:〜するための|64:りっぱな|66:にせの|68:1人の|76:（〜だと）思った|77:それを|78:全部|81:（とても…）なので|84:気分の悪い|90:〜するための|94:（規則を）破った|106:〜の間|107:2|119:〜した	15,16:だれも〜ない|50,51:立ち去る|86,87:〜を求めた|102,103:立ち上がった|122,123:それ以来ずっと
1-125	2:新聞|3:のせた|11:年をとった|16:1人の|21:〜として|28:持っていた（〜があった）|32:〜するために|34:だれが|40:投票権|44:（〜という）意味で|46:だから|48:その|56:（either wayで）どちらにも|57:〜すること|62:新聞|64:みんな|65:する|68:〜すること|69:1人の|71:〜のある（〜を持つ）|76:2つ|82:頭|84:分別|87:〜の中に|88:それ|98:〜にする|99:それを|100:少しも|113:〜の中に|120:カード|121:1枚|125:〜の	89,90:少しも|107,108:亡くなった
1-126	1:論文|11:〜のそばに|22:増え方|24:2|25:4|32:確認する|47:どれほど|48:どれほど遠く（に）|49:はなれて|50:それらは|56:それを|57:ためして|58:それを|59:〜の中で|68:〜で|77:3つの|81:〜と|84:上のほう|85:それらは|95:それらに|103:作られた|105:別のもの|108:見た|109:〜を通して|123:（名前を）あげる|124:1つ|126:私	44,45,46:昼も夜も|112,113,114,115:長い間|121,122:とうとう
1-127	4:〜するために|12:〜するように|22:大量に殺すこと|24:1人の|26:民族|28:〜として|29:1人の|35:（guinea pigで）モルモット|36:〜の|43:それを|46:ためして|47:こと|48:〜するために|54:私たちに|56:麻薬|60:〜を|66:〜にとって|77:〜ということを|79:民族|88:（〜と）いっしょに|89:それは|95:ねじ曲げられた|96:（〜から）外れて|97:〜から|109:1人の|116:50の	2,3:立ち上がった|86,87:生まれた|100,101:〜をかかげた
1-128	8:そう|10:1人の|14:〜した|17:もの|23:持っていた（〜があった）|25:〜に|31:持っていた（〜があった）|45:〜として|47:見つけて|48:10の|54:（時間や力が）かかった|57:〜と|58:多くの|59:手間|63:（明かりが）消えた|77:別のもの|81:（〜だと）思った|82:それを|86:それが|87:痛んだ|104:〜するように|108:私たちに|116:〜と同じくらい|119:1人の	55,56:一日中|93,94:もどって来る
2-1	2:1人の|15:〜するための|16:助ける|20:〜していた|22:1人の|23:1人の|28:生後〜の|29:（〜が）ある|38:1人の|47:〜と|64:具合の悪い|66:〜された|67:引き起こされた|72:もの|75:〜するのに|80:1人の|84:（病気が）うつる|85:それを|87:彼女|97:（病気に）かかる|98:それを|99:というのは〜だから|101:持っていた（〜があった）|102:それを|103:一度|111:細い|120:折れ目|121:〜の	25,26:2、3の|42,43:〜を見た|60,61:〜をつきとめて|115,116:〜を見た
2-2	2:つらい|3:〜にとって|9:〜させる|11:くしゃみをする|16:細かい|27:〜と|31:（〜に）なる|35:それを|42:〜にする|51:（throw upで）はく|52:ある|55:（〜が）あった|71:（疑問の文を作る）|84:〜させないでおく|85:あなたを|91:〜の|100:それを|108:（散歩を）した|110:散歩|111:そこに|115:〜で|117:〜のある|121:〜と	5,6:〜のために|12,13:一日中|36,37:少しも|44,45:まるで〜のように|47,48,49:まさに〜するところだ|73,74,75:手を洗う|77,78:とうとう|87,88:病気になって|103,104:〜のしかた
2-3	2:（指を）当てた|5:〜に|8:〜するための|9:（脈を）測る|12:鼓動|15:心臓|17:速い|22:中へ|24:（外へ）出す|25:それを|26:全部|27:外に|29:〜させる|33:ぐるりと|35:ぐるりと|41:〜で|46:（とても…）なので|51:〜の間|63:〜と|68:（〜が）ある|70:〜の|71:あなた|78:もの|80:あまりに少ない|82:別のもの|89:変える|95:体内の|97:〜の中に|102:〜も|104:入れた|111:私|112:〜（のうち）に|122:〜で|123:元気	116,117:もどって来た
2-4	7:〜と|9:道|10:家へ|13:〜にいた（あった）|22:〜するための|25:（〜の状態に）なった|38:1人の|44:生きる|45:〜をかかえて|48:彼女に|51:〜を（こわがって）|58:（〜が）あった|62:育って|63:〜の中に|64:私|75:〜するために|76:取り出す|77:それを|90:きれいにする|95:1つ|102:だれが|104:それを|118:〜ということ	33,34:消える|55,56:病気になった|85,86:〜の中の1つ
2-5	0:年をとった|2:持っていた（〜があった）|8:〜の間|14:（薬を）飲んだ|19:（丸い）1枚|35:〜するべき|36:飲む|38:（〜する）たび|44:〜倍|46:なんという|49:これは|61:年をとった|67:傷つけられた|70:1人の|74:（とても…）なので|81:これは|86:それ|110:無料の|111:講習|112:〜について（の）|117:〜する前に|118:それ	11,12:毎朝|33,34:どれくらい|92,93:たおれた|96,97:何をすればよいか|113,114:〜のしかた
2-6	0:1人の|2:知られている|5:〜の|7:国|8:〜にいた（あった）|9:〜に|14:〜に向かって|16:〜といっしょに|17:60人の|29:1人の|31:ころんだ|33:ぶつかった|46:ひねって|47:それを|49:反対の|50:方向|53:〜していた|84:そこに|92:休み|99:〜のそばに|100:彼|107:残って|112:皮|114:〜と|115:わずかな|122:〜に	24,25,26:上下に|27,28:ある日|79,80:〜の一部|104,105:〜がなくて
2-7	2:倒れた|12:発作|13:〜の|17:それ|19:（〜が）あった|20:〜の|22:左の|28:それを|35:具合の悪い|36:（時間が）かかった|37:2|43:もの|45:〜にする|50:中へ|56:兄|63:〜のことで|67:〜に|71:彼女を|72:〜に|79:〜するために|80:〜にする|82:（体が）よくなった|85:〜にとって|99:（〜という）状態で|101:〜の中に|102:それ|108:その|109:〜と|120:この前の|123:打ち負かした|126:カード	5,6:体じゅう|86,87:〜の半分
2-8	2:〜の|8:〜のある|9:30の|11:1人の|15:産む|16:1人の|18:〜（のうち）に|21:〜された|22:持って来られた|23:中へ|34:傷つけられた|37:多くの|50:それを|51:全部|61:（〜に）変えて|62:それを|72:切り傷|76:それらは|78:清らかな|84:それを|92:（きりなどが）こい|99:彼らを|109:彼女を|111:〜に|113:背中|118:〜された|120:〜するのに|125:（〜が）あった|126:3つ|128:彼ら	89,90:夜に|121,122:家に帰る
2-9	0:〜に|4:〜へ|14:〜を通りぬけて|25:〜の中に|29:〜された|30:おそわれた|31:最初に|34:1人の|40:死体|47:〜に|52:〜の外で|55:1人の|59:持っていた（〜があった）|65:彼女を|70:〜へ|72:〜を持って|77:〜にとって|82:〜と|86:効いた|93:（〜するように）頼んだ|96:〜するように|100:〜にする|101:それを|106:病気の人々|116:〜も|118:生きた|119:〜まで|121:1|124:1	32,33:毎朝|36,37:〜を拾った|90,91:毎週|103,104:〜するように|112,113,114:〜で知られていた
2-10	2:〜にいた（あった）|3:〜の状態で|5:時代|25:〜かもしれない|26:引き起こす|31:〜する（もの）|36:広がる|43:（とても…）なので|47:見まちがえる|49:（打ち消しの文を作る）|64:〜へ|69:それ|79:生きる|81:それら|85:〜として|93:〜するのに|109:〜にする|113:だから|123:〜した	44,45:だれも〜ない|57,58:〜がなくて|88,89,90:〜の代わりに|126,127:それ以来ずっと
2-11	5:入れた|7:〜の中に|21:〜された|24:受け入れる|29:それを|38:〜の中に|40:コップ|49:〜された|50:残された|57:かけら|58:〜にいる（ある）|63:次に|70:それを|72:〜の中に|74:暗やみ|82:最後に|88:〜を下って|95:毎〜|96:秒|101:（とても…）なので|105:それを	12,13,14:少しずつ|107,108:〜を通りぬけた
2-12	0:1人の|4:〜と|12:持っていた（〜があった）|24:作られた|25:〜で（できた）|30:むしばまれた|43:〜するための|45:それを|52:もの|56:別のもの|60:生きる|67:〜で|70:〜するために|78:（写真や記録を）とった|79:写真|88:失われた|94:変わった|97:〜まで|99:10分の1|100:〜に|101:開演|103:（天気を表して）|112:1人の|113:年をとった|115:（眠りに）落ちた	89,90:どれくらい|107,108:〜をぬいだ
2-13	6:彼女を|14:これは|17:〜するための|31:起こして|34:全部|52:（とても…）なので|59:〜していた|62:それを|64:〜に|73:（丸い）1枚|78:明かり|85:〜まで|87:〜と|96:次のもの|106:〜に似た|107:それ|109:のばした|122:彼女	18,19:〜をつきとめる|21,22:だれも〜ない|68,69:〜をかかげた|120,121:〜を見た
2-14	5:生きている|6:〜することによって|7:殺すこと|18:1頭の|23:〜で|25:続けた|26:つけて行って|29:2|42:〜といっしょに|47:とてもよく|48:〜に似た|49:1人の|60:毛|63:少し|64:〜するための|65:調べる|70:もの|71:〜の中に|94:〜の中に|98:〜にした|99:それを|100:気分の悪い|101:その|105:〜へ|115:〜していた	61,62:少し|76,77:〜を分解する
2-15	0:〜に|12:横たわっていた|24:落ちた|25:〜に|39:〜で|45:細い|48:折れた|53:中へ|56:中へ|60:（take inで）取り入れる|61:中へ|76:私|80:バラ|84:細い|91:持っていた（〜があった）|97:切る|113:〜するのに|114:（〜の）ままでいる|117:それ	13,14:見上げて|64,65:〜を出す|72,73,74:〜でできている|103,104:〜の中の1つ|107,108:〜の一部|118,119:まるで〜のように
2-16	10:〜を身につけて|21:（beenで）〜されて（いた）|25:流れていた|32:〜をこえて|40:〜まで|44:近くに|48:太い|60:作られた|64:何|69:何|71:（break outで）急に起こる|73:〜から|74:それ|76:持っていた（〜があった）|80:ハエ|81:もの|85:（〜と）いっしょに|86:〜に|93:〜と|114:〜した|116:それを|117:〜（のうち）に|127:じっとして	0,1:毎日|22,23:切りたおされた|83,84:生まれた
2-17	4:〜と|6:〜のような|7:私たち|10:深く|15:1ぴきの|19:〜するための|20:調べる|21:そこで|22:（〜が）あった|23:つらい|27:（時間や力が）かかった|33:〜で|35:（〜し）続けて|36:続いて|40:ある|45:〜させた|46:彼女を|57:手つかずの|62:〜のように|67:持っていた（〜があった）|71:〜に|77:何|80:何|85:（held outで）さし出した|91:それを|96:（〜が）あった|98:そこに|106:論文|111:ほかのもの	37,38,39:来る日も来る日も|52,53,54:空中で|93,94:まるで〜のように|108,109:〜よりよい
2-18	7:〜の|13:作られた|20:〜の中に|24:一面に|32:〜の|37:それらは|48:〜するために|58:1人の|63:〜させる|67:〜になる|68:1つ|75:〜と同じくらい|81:考えた|102:広げた|115:〜に	44,45:〜がなくて|88,89:〜にたよる|90,91:おたがい
2-19	6:〜にいた（あった）|7:〜に|12:温かい|20:〜の|24:入れた|25:中へ|31:〜させる|33:ふくらむ|35:〜と|39:変わって|51:（〜の）ままでいた|54:持っていた（〜があった）|61:試す|66:寒い|68:〜した後で|69:見ること|70:〜の間|73:（打ち消しの文を作る）|77:実験|99:部品|110:近い|120:ふくらんだ	3,4:まるで〜のように|91,92,93:空中で|96,97:〜を見て|100,101,102:1つ（1人）ずつ
2-20	0:1人の|1:年をとった|3:〜のある|7:〜まで|11:〜へ|17:早い|23:それを|28:それを|34:〜された|36:中へ|38:持っていた（〜があった）|44:〜の中に|49:変わった|51:（〜する）たび|53:もの|55:〜させる|66:〜と|71:同じように|74:もう一方|78:基準|79:〜することで（に対して）|90:急な|93:前方への|103:考えた|110:〜と|121:年をとった|125:それ|126:〜も	24,25:間に合って
2-21	5:力|6:〜の中に|20:それ|27:底|31:〜される|32:建てられた|35:これは|43:それ|44:〜と|50:反対の|51:方向|56:もの|60:〜と|78:道|84:〜するための|87:さわって調べて|89:〜を求めて|91:〜された|98:（come clearで）はっきりした|99:はっきりして|111:〜の中に|116:明かりがともった	21,22:船に乗って|71,72:それから|93,94,95:少しずつ|105,106:できてから〜年の
2-22	6:売ること|8:ありうる|17:〜と|23:持っていた（〜があった）|26:（〜が）あった|31:〜の中に|46:〜と|63:〜するための|64:（入らないように）防ぐ|67:離れて|68:1人の|71:それを|77:よいこと|79:もたらす|82:眠り|84:入れた|85:中へ|88:〜として|90:〜と期待して|96:〜の間|109:1人の|113:人|114:もらう|117:〜に	103,104:毎月
2-23	11:それを|13:それは|19:〜するために|25:持っていた（〜があった）|30:兄|31:〜するために|32:〜される|33:返される|34:〜までに|39:（上へ）上がった|40:上がって|48:〜することで（に対して）|49:使うこと|61:帳簿|62:それでも|64:（〜が）あった|66:もっと多くの|71:中へ|85:私たち|90:（〜に）なった|92:持っていた（〜があった）|95:残って|100:〜の間	41,42:毎週|55,56:〜の代金を払った|80,81:〜の一部|101,102:1日|110,111:〜しなければならなかった
2-24	0:〜（のうち）に|7:大きくなった|10:（〜に）なった|16:〜で|19:〜と|20:上品な|30:私たちに|31:みんな|38:へった|40:（〜の）ままでいた|46:中へ|47:〜された|48:減らされた|51:広がり|63:〜と|66:どれほど|71:貧しい人々|73:大きくなった|77:〜するために|83:〜の中に|85:帳簿|90:（beenで）〜されて（いた）|91:（お金が）使われた|92:〜された|99:〜するのに|108:どこに|113:社長|114:（〜に）なった|115:青ざめた|117:（〜が）あった	49,50:半分に
2-25	3:〜してもよい|4:所有する|8:（〜に）なる|10:年をとった|12:ベル（人の名前）|20:もの|26:持っていた（〜があった）|31:〜の|33:国|36:それを|40:（税を）かけた|42:〜に|43:それ|46:〜について（の）|51:その|58:苦しんだ|60:ベル（人の名前）|63:〜にいた（あった）|64:〜の中に|66:〜と|76:持っていた（〜があった）|80:〜するための|90:〜に|94:それを|95:中へ|96:〜するために|98:もっと多く|100:持っていた（〜があった）|102:〜に（対する）|103:それ|105:〜するために|116:もの|123:経営する	28,29:だれも〜ない|48,49:外国から|78,79:だれも〜ない
2-26	4:変わった|9:〜で|14:持ち歩いた|22:〜で|32:〜に|36:問題ない|40:一つ一つの|45:売ること|47:（〜を）通りぬけて|55:（外へ）出た|63:〜へ|64:それ|69:持っていた（〜があった）|76:〜するために|77:（〜し）続ける|78:手に入れること|79:それを|83:何か|84:〜された|96:もの|110:お札|111:〜のある|114:〜に|115:それら|119:〜と引きかえに	18,19:〜の代金を払って|74,75:毎月|85,86:（値段から）引かれた
2-27	3:〜の|8:それを|11:（生計を）立てて|13:生計|15:交易|20:だれも（数えられないほど）|31:それを|35:動かない|38:〜の中に|43:大きな|47:〜に|58:〜と引きかえに|63:それを|67:それを|69:私たち|72:ただ1つの|73:もの|75:〜された|80:〜で|85:〜について（の）|87:〜と|93:それ|95:考えた|101:〜にいた（あった）|102:〜の中に|109:〜として|111:〜するための|112:（入らないように）防ぐ|114:寒さ	18,19:〜より多く|91,92:〜を見た
2-28	5:1人の|10:〜するように|13:それ|16:取ること|18:それ|19:〜の間に|27:〜ということを|30:残された|31:〜に|37:にせの|51:持っていた（〜があった）|54:〜で|59:いいえ|66:彼|72:〜するのに|73:重要である|75:12人の|78:〜すること（を）|83:そう|84:〜も|92:だれに|93:（疑問の文を作る）|96:属する|97:1人の|98:年をとった|102:刑期|103:〜の中に|110:それを|114:〜に|120:〜のそばに	11,12:〜を調べる|123,124:〜を見る
2-29	2:以前は〜した|3:（usedといっしょに）以前は〜した|8:〜の中に|11:〜するとき|16:1人の|22:〜の中に|30:〜ということ|33:（金を）もうけた|37:持っていた（〜があった）|40:まだ|55:〜すること（を）|58:1人の|65:〜させる|68:〜された|72:彼|79:それを|87:〜と|93:〜で|101:それを|103:へたに|115:あなた（愛する人への呼びかけ）	26,27:一晩中|69,70:うばわれた|104,105,106,107:〜の真ん中で
2-30	0:1人の|2:〜にいた（あった）|3:〜の状態で|8:1人の|19:書かれた|24:1人の|28:所有する|37:正しい|44:国|56:〜するための|69:〜すること（を）|71:免れた|73:支払うこと|74:それを|78:それを|88:1人の|105:〜するための|106:〜させる|119:悪い	9,10:〜の中の1人|64,65:〜を求めた
2-31	4:ただ1つの|12:（〜に）わたった|14:彼女|21:最終的な|24:〜ということ|29:書類|39:法律|44:〜させて|45:彼女たちに|56:それを|58:みんな|59:〜ということ|61:〜することになる|68:おさえた|69:それを|72:1人の|73:1人の|75:〜に|77:味方|78:〜の|80:戦い|82:1人の|88:〜される|89:作られた|90:〜の間|94:（〜するように）頼んだ|95:彼らに|96:〜するように|98:法律|103:それ|108:〜された|109:（さかさに）された|111:さかさに|118:前の|122:中へ	8,9:〜の全部|100,101,102:〜を廃止する|104,105:とうとう
2-32	0:3人の|29:1人|33:〜のある（〜を持つ）|38:署名された|41:彼らに|46:〜するために|47:うばう|53:陸地|63:〜していた|75:それ|76:〜を求めて|80:それを|82:〜させる|90:〜される|93:〜から|95:国|98:いちばん下の子|99:1人の|101:泣いた|106:彼らを|107:手放して|114:彼|117:料理する	58,59,60:〜を担当している|73,74:〜に求めて|91,92:追い出される|108,109:永久に|112,113:〜を見た
2-33	2:1人の|15:きびしい|21:〜について|33:〜に|34:1つ|36:〜される|47:権利|49:それ|55:〜することによって|57:〜ということ|64:〜に対して|77:続けた|78:続けて|85:それ|88:〜に|99:力|101:それ|102:〜に|116:前の|119:最初に	8,9:一日中|25,26,27:自分自身の|50,51:だれも〜ない|83,84:〜を気にして|86,87:少しも|111,112,113,114:初めて|120,121:列に並んで
2-34	7:〜された|11:持っていた（〜があった）|16:〜のある（〜を持つ）|32:〜の|40:さわること|46:〜に|52:あいている|54:（〜が）あった|55:90の|56:みんな|58:〜すること（を）|59:手に入れる|60:それを|63:募集|64:〜を求めて|65:1人の|76:扱う|77:〜と|80:どんな|81:（疑問の文を作る）|86:どんな|96:店長の|103:（〜が）ある|105:（〜と）呼ばれた|110:〜するために|116:持ち歩く	41,42:ある日
2-35	16:経営した|19:（打ち消しの文を作る）|21:愛する|22:彼女を|26:〜を（見守って）|33:持っていた（〜があった）|34:1人の|35:1人の|38:受けた|41:彼女|42:〜と|45:親切な|46:〜で|49:階|53:〜された|54:断られた|58:（段を）上がって|59:〜へ|63:だから|68:〜している|69:やめて|87:〜に|92:1人の|93:〜のある|94:30の|98:彼女|103:呼んだ|108:2番目の|110:1人の|116:彼女に|119:経営する	96,97:〜のために働いて
2-36	8:〜する（ための）|12:1人の|15:〜の点で|16:全部|19:〜に|23:1人の|24:〜のある|34:もの|48:（料理を）出して|49:それを|54:頼んで|58:1人の|67:〜のある|69:〜の中に|70:それ|72:〜へ|77:最初に|78:〜に|88:こと|89:〜するための|93:1人|96:〜になる|100:別の人|103:中へ|111:〜の間|117:彼ら	6,7:生まれた|27,28,29:自分自身の|83,84:〜を見て|90,91:〜について話す|108,109:だれも〜ない|115,116:〜の全部
2-37	2:（〜するように）頼んだ|4:〜するように|5:〜と|6:言う|15:1人の|27:始まった|31:（市）役所|35:動かしていた|36:こと|38:始まり|41:もっとあとの|59:（〜が）あった|61:〜する|62:〜される|63:手に入れられた|73:1人の|75:競争相手の|76:1人の|78:〜のある（〜を持つ）|83:彼女|86:彼女を|88:A（文字）|89:〜まで|96:〜の|108:とうとう|109:引っこす|110:中へ|114:〜の上の	65,66:〜の代金を払った|67,68,69:〜の場合に備えて|81,82:〜を笑った|91,92,93:結局
2-38	1:持っていた|4:権力|5:〜の中に|13:動かしていた|15:貧しい人々|17:彼らを|18:（おさえて）下に|23:〜していた|26:（とても…）なので|29:気分の悪い|30:1人の|36:〜することによって|37:まねること|40:歩き方|42:〜された|43:送られた|44:向こうへ|48:家へ|50:彼|55:〜のいる|56:1人の|58:〜と|68:反抗して立ち上がって|72:〜すること（を）|79:引っぱり出す|86:〜された|87:撃たれた|95:みんな|99:歩き方|103:その|107:〜された	64,65:とうとう|75,76:〜したかった|101,102:逃げた|109,110:とうとう|114,115:家に帰って来た|116,117:電車で
2-39	3:〜にいた（あった）|4:〜の状態で|8:どちらも|10:持っていた（〜があった）|11:治めること|14:国民の|16:〜に|20:みんな|23:1人の|25:1人の|26:1人の|33:もっと多くの|45:最初に|47:1人の|51:〜された|54:入れた|57:候補として|65:〜と|79:〜の差で|80:3つの|83:持って行った|94:（争う）一方|95:保った|98:権利|99:〜する|100:支配する|105:それを|107:それを|114:〜していた|115:けんかして	6,7:何年も|110,111:家に帰った
2-40	2:横たわっていた|6:〜と|7:それを|14:（〜が）あった|15:そこに|16:〜の間|22:〜と|24:ほかの町|37:12人の|40:〜するために|41:治める|48:1人の|55:1人の|65:〜のほうへ|73:2|76:〜するように|77:署名する|78:それを|79:1人の|80:1人の|92:みんな|98:〜と（戦って）|107:のこぎり|108:〜までに|117:可決された	30,31:〜に属する|104,105:〜を拾った|119,120:〜年後に
2-41	10:命|14:始まった|25:〜にした|26:それを|32:与党の|46:人民の|51:そう|55:〜した|58:私たち|60:（〜が）あった|62:〜のある|64:割られて|67:燃えた|73:〜すること（を）|74:立候補する|75:〜になろうと|78:彼に|81:〜するための|82:（〜のままに）しておく|83:静かに|86:〜へ|90:友好的な|98:一生|100:しまっておいた|103:お札|104:〜の中に|107:〜に|113:〜するために|114:覚えておく	7,8:〜より多く|56,57:〜にそむいた|93,94:〜を求めた
2-42	7:〜のそばに|12:〜のある|17:持っていた（〜があった）|20:決まった|21:イメージ|29:判断すること|30:〜する前に|31:知っていること|33:始まった|35:押すこと|36:笑うこと|37:〜と|38:盗まれた|41:彼女を|46:クラス|50:（熱く）ほてった|57:持っていた（〜があった）|60:〜するための|62:（〜と）いっしょに|65:深く|70:中に|74:（beenで）〜されて（いた）|79:傷つけられた|80:〜のことで|85:全部|87:一部の人たち|89:多くのもの|95:中へ|117:そこに	42,43,44:〜の前で|58,59:だれも〜ない|75,76:何年も
2-43	4:離れた|12:〜として|13:1人の|15:移って|17:国|18:〜へ|19:国|30:〜の間|39:1人の|41:〜を身につけて|47:〜にいた（あった）|48:〜の中に|49:それ|64:〜と|70:彼に|78:純粋な|81:〜が|83:〜すること（を）|88:（賞を）取った|90:すばらしい|107:別のもの|114:置いている|115:彼のもの	10,11:生まれた|26,27:〜を見た
2-44	0:〜に|15:離れて|16:それを|21:1人の|37:そこに|38:見せた|39:彼に|40:どの|42:〜するべき|50:持っていた（〜があった）|51:12の|53:〜のある|56:この前の|59:開いた|80:いなかの|89:おどり|90:1人の|91:年をとった|98:1人の|108:〜の中に|112:〜した|115:私たちに|116:〜と引きかえに|119:もの	17,18:永久に|102,103:少し
2-45	10:〜のそばに|18:終わらされた|25:〜であること|26:（〜自身の力）で|27:（by himselfで）1人で|28:（〜という）状態で|31:近くに|33:持っていた（〜があった）|34:1ぴきの|37:〜するのに|38:かみつく|39:〜と|45:知ること|48:（〜という）意味で|50:人間|56:近くに|74:そこに|79:1人の|82:1人の|84:〜していた|87:通りすぎて|92:40人の|95:〜のそばに|99:〜にたよって|100:彼|104:〜した|105:生きた|107:彼|112:彼ら|116:彼ら|117:1人の|118:対等な人|124:こんなに|126:〜の点で|128:一生	29,30:だれも〜ない|51,52:地球上の|88,89:〜を求めた|114,115:〜の中の1人
2-46	0:2人の|3:〜にいた（あった）|4:〜に|6:〜について|8:井戸|13:それを|15:〜する前に|20:（〜が）あった|21:毎〜|25:〜と|27:年をとった|42:〜ということを|44:持っていた（〜があった）|49:酒|53:そこに|57:〜すること（が）|58:わたす|61:先へ|75:井戸|81:彼女に|90:彼|94:問題|99:正しいこと|107:（争う）一方|114:〜された|121:2人|124:そこに	17,18:生まれた|97,98:〜の中の1つ|103,104:〜を考え出した|108,109:〜を手放した|110,111:少し|117,118:永久に
2-47	2:運営していた|5:〜の中に|7:（市）役所|8:〜のある|11:〜と|17:（地位や力を）持っていた|21:彼女|22:去った|23:（〜の状態）で|28:彼|35:ためた|43:にせの|49:別のもの|50:それらは|53:1人の|57:6つの|66:役に立った|69:〜の間|73:〜することになって|74:〜される|75:売られた|77:彼|79:（〜が）あった|83:（声を）上げた|87:それ|88:これは|98:〜に|107:休む|120:そこに	25,26,27:〜をはずかしく思った|45,46,47:次々に
2-48	9:みんな|18:開いた|21:10の|29:分け合われた|33:年をとった|36:広間|39:それを|42:それを|46:6つの|48:育てて|49:彼らを|52:1人|64:〜がいて|65:2|68:〜の中に|77:まさに|78:〜のように|86:土|87:〜では|89:ことば|92:（〜の状態）で|97:彼|99:（〜が）ある|102:〜を表す|106:何|107:（疑問の文を作る）|110:それでは|121:彼に	43,44:毎晩|74,75:〜を求めた
2-49	1:勉強した|3:技術|5:設計すること|17:（打ち消しの文を作る）|19:動く|20:〜の|32:（〜が）あった|33:段|44:中へ|52:〜と|55:〜していた|59:汚水|63:流れた|70:〜のある|73:〜と|76:〜にいた（あった）|79:〜していた|80:建てていて|81:それを|87:（中に）入る|88:中へ|90:（費用が）かかる|95:だから|100:〜するように|105:〜の間|110:〜された|111:変えられた|112:〜に|114:次のもの	12,13:〜のために|39,40,41:ますます多く|106,107:1日
2-50	0:〜した|1:つないだ|8:〜かもしれない|10:6つの|12:1人の|30:暑い|33:〜のある|36:給料|41:そこに|45:つらい|46:状態|47:〜させた|48:彼女を|51:新聞|52:それらの|54:たいていの|60:それを|64:（〜という）意味で|67:（〜が）あった|69:多くの|70:〜にたよって|77:生きる|79:それ|80:だから|84:見せる|85:私たちに|101:生活|104:新聞|105:〜と|107:インターネット|116:経営する	4,5:〜するように|16,17:はっきり意見を言った|82,83:〜を求めた|94,95:〜するように|98,99:〜を調べる|109,110:とうとう|111,112:〜の中の1人
2-51	1:降った|6:列|9:待っている|16:少数の人々|20:持っていた（〜があった）|22:必要|23:〜すること（を）|25:そこに|29:〜ごとに|31:〜と|34:1人|35:〜のうち|36:3つ|48:〜された|60:私たち|65:警告して|69:1人の|75:〜の|82:中へ|85:あなたたち|92:これは|95:それは|100:（行動を）起こした|102:みな|104:〜として|116:多くの人々|118:1つ|119:〜までに|122:列	83,84:〜の全部
2-52	0:1人の|8:〜へ|17:そこに|32:（自分たちより）下の|34:私たち|40:彼ら|53:始まった|54:〜について|60:〜するのに|67:いなくなった|69:1人の|74:〜された|75:置かれた|76:〜に|81:それを|84:（打ち消しの文を作る）|95:2|99:率いた|111:井戸|114:〜された|115:（きびしく）言われた|116:〜の前で|118:〜ということ|122:悪いこと|125:もらった	93,94:ありがとう
2-53	3:1人の|5:1人の|10:〜と|18:〜といっしょに|24:〜へ|28:1人の|40:〜の|45:秘密|52:〜すること（を）|53:（約束を）守る|56:もの|57:〜にとって|60:〜と|68:〜される|69:売られた|70:〜までに|79:〜へ|82:戦い|85:〜された|88:〜しようと（しなかった）|92:彼|93:昔からの|99:〜するために|100:離れている|101:離れて|103:（市）役所|105:答えない（で）|113:〜へ|120:（〜が）ある|122:そこに	90,91:〜に話しかける|108,109:少しも
2-54	8:〜に|14:もの|16:（何も）残さない|20:それ|21:扱うこと|23:もっと悪く|26:人種|28:性|34:（beenで）〜されて（いた）|40:〜と|43:新聞|45:一般の人々|46:〜させて|47:彼らを|50:こと|52:彼女|59:それを|72:〜する|74:だれが|78:1人の|83:子|92:きつい|98:だれが|99:傷つけた|100:あなたを|102:泣いた|103:〜の間|106:その|109:経営する|116:中へ|118:〜に（自信がある）|119:自分自身|122:写真	11,12:〜したかった|24,25:〜のために|61,62,63:〜の前で|70,71:まるで〜のように|76,77:ある日|86,87,88:来る日も来る日も|94,95:それから|112,113:毎朝
2-55	7:（考えに）ふけった|8:（〜の状態）で|13:〜にとって|20:〜させる|32:もの|35:いっぱいになった|40:〜をこえて|48:流れる|49:（離れて）さっと|54:〜すること（を）|56:（変な顔を）して|57:変な顔|58:〜するために|65:〜にした|67:ひねくれた|73:みんな|75:1人の|81:〜すること（を）|84:年をとった|91:〜のある|94:輪|97:はし|111:〜も|118:その|120:〜と|122:次のもの	15,16:だれも〜ない|28,29,30:〜をこわがった
2-56	3:持っていた（〜があった）|21:それを|22:〜と同じくらい|27:（〜と）鳴る|31:彼女を|40:持っていた（〜があった）|43:〜を求めて|53:〜すること（を）|55:1人の|58:〜を求めて|59:それ|65:これを|69:〜だけに|71:彼女に|72:〜として|74:秘密|77:彼女を|81:全部|84:うまくいって|86:持っていた（〜があった）|88:〜に対する|93:彼女を|94:〜として|96:自分の子|99:〜も|103:持っていた（〜があった）|109:一度|111:〜について|119:〜の間	17,18:（音を）大きくした|112,113:あきらめて|125,126:〜をつける
2-57	3:〜の中に|11:知る|13:〜にいた（あった）|14:〜の中に|15:それ|20:それを|26:ある|28:〜で|32:止まること|33:〜するために|34:考える|36:（むりに）こわした|48:下がった|53:〜になって（いた）|55:それら|59:やめる|66:もの|68:〜に|79:（意味を）なす|83:それ|90:（〜に）着く|95:それ|103:死にそうな|104:〜を求めて|111:（fly into a rageで）急に怒りだした|120:泣いた	9,10:〜しなければならなかった|21,22:もどって来て|118,119:それから
2-58	7:もの|10:動く|12:（〜が）あった|13:〜に|16:みんな|32:彼|33:用意して|34:それを|35:（組み立てて）すっかり|39:最初に|43:それを|46:インターネット|53:もの|56:2番目の|57:だから|61:記憶装置|65:もの|69:動かなくなった|70:それを|74:（スイッチを）操作する|75:それを|76:（切れて）止まって|78:（スイッチが）入って|86:それ|90:（〜に）感じられた|92:ある|101:1人の|103:〜の	4,5:一日中|41,42:〜しなければならなかった|80,81,82:少しずつ|88,89:もう〜ない
2-59	1:運営していた|9:みんな|12:〜の中に|16:約|20:全部|37:あちこちに|40:目標|43:〜するために|49:ある|54:矢印|59:〜すること（を）|61:（〜自身の力）で|66:システム|67:〜と|68:押し入った|69:中へ|79:それを|90:持っていた（〜があった）|93:もう1つの|95:しまっておいた|100:〜までに|104:それを|105:全部|107:それを|110:〜へ|112:ネットワーク|114:（〜が）あった	21,22:順番どおりに|38,39:〜がなくて|71,72:遠くに|85,86,87:1つ（1人）ずつ
2-60	2:1人の|3:1人の|16:彼女を|18:後ろ|26:〜するために|33:（道に迷って）いなくなった|44:〜の中に|57:もの|59:〜のある|64:それ|67:〜する（べき）|73:ある|76:見せた|79:〜で|82:〜の間|89:〜を求めて|95:欠陥|96:〜の|99:通りぬけた|106:ネット|107:いいえ|109:設定|111:もの|112:使われる|116:それを|122:紀元前（B.C.のC）|124:考えた|125:〜について	12,13:まるで〜のように|34,35:海で|51,52:もどって来た|70,71,72:昼も夜も
2-61	1:勉強した|8:（〜自身の力）で|12:1人の|13:訓練を受けた|14:〜するために|23:そこの|24:（〜が）あった|25:よくない|30:〜にした|38:こと|44:作った|50:〜と|57:つないで|58:それを|61:〜の中に|62:それ|68:頭脳|71:コンピューター|72:置いて|73:それを|74:深く|75:中に|78:洗うこと|79:だから|81:人間|85:それを|92:巻かれた|98:腕時計|103:（〜倍）同じだけ|111:きれいにした|112:それらの|121:かかれた|122:〜に|124:側面	54,55:〜がなくて|82,83:〜しなければならなかった|114,115:手で
2-62	0:2人の|6:持っていた（〜があった）|14:〜として|25:部品|28:それらは|45:部品|46:中の|48:〜させた|49:それを|54:輪ゴム|59:それを|61:〜にわたって|63:フィート（長さの単位）|64:〜で|69:〜と|71:作って|77:もの|88:持っていた（〜があった）|92:難しい|93:〜するのに|94:つなぐ|96:ネット|97:だから|112:（put to useで）使われた|113:〜するために|117:そこに|118:受け取った|120:もの
2-63	1:〜していた|4:〜の中に|10:〜するために|19:通りぬける|20:通りぬけて|22:回した|26:（動かないように）支えた|40:〜するために|45:きれいにした|48:さえぎる|49:中に入れずに|68:1人の|71:〜して|72:いじわるな|74:彼女|78:〜と|82:〜の中に|89:〜するための|90:流れる|92:方向|98:言った|109:その|116:それを	75,76,77:何度も何度も
2-64	7:〜で|11:〜と|15:取り除く|16:それを|18:1人の|24:うまくいく|26:〜のある（〜を持つ）|30:細かく|32:倒れた|39:〜から（離して）|47:太い|50:（動かないように）支えた|64:〜された|65:注がれた|66:どろりとした|71:〜と同じくらい|76:〜にした|77:それを|80:年をとった|83:〜に|90:指さす|92:〜するために|97:〜（のうち）に|102:それを|105:〜された|106:終わった|109:人|110:〜する|112:〜を下って	61,62:できてから〜年の
2-65	0:〜に|4:みんな|6:1|7:〜と|10:持ち続けた|22:〜の|25:動いて|29:（beenで）〜されて（いた）|35:読む|36:それを|43:〜へ|47:かぜ（病気）|55:止まった|60:暑い|66:くっついて|73:店員|75:〜と|84:入れて|85:それを|86:中へ|91:持っていた（〜があった）|95:〜ということ|98:具合の悪い|108:おそった|114:その	31,32:〜するように
2-66	1:〜島（ロングアイランド）|2:持っていた（〜があった）|5:〜するための|8:〜で|9:電報|12:〜と|15:それ|16:育っていた|28:〜のある（〜を持つ）|35:時代|37:そこに|39:それを|49:それを|56:みんな|62:〜のように|63:人が|67:死んだ人|69:年をとった|74:交わって|81:底|88:〜に|90:ます目|96:それを|98:彼女|103:各地の|109:〜として|115:〜の中で|117:ます目|120:〜している	32,33:〜より先に|86,87:手で
2-67	1:〜の状態にした|9:（beenで）〜されて（いた）|10:切り倒された|18:〜で|24:〜だと|33:袋|34:〜と|39:それ|41:（〜が）あった|51:〜の中に|58:〜するのに|65:使われる|66:一度|67:〜と|74:（〜に）もどる|80:へらした|84:〜と|90:〜（のうち）に|96:もっと多く|104:この前の|110:〜（のうち）に	30,31:永久に|37,38:まわりじゅうに|63,64:学校で|68,69:捨てられた|102,103:〜を持ち去った|106,107,108,109:初めて
2-68	15:近くに|16:（near byで）近くに|19:〜のほかは|21:ある|35:60の|48:あふれて|55:井戸|58:（〜が）あった|61:残って|62:〜の中に|63:それ|73:〜するために|77:それ|84:6つの|85:もう|87:〜するために|92:〜と|94:〜と|103:暮らして|108:かがんだ|109:横に|111:つみ取った|115:（打ち消しの文を作る）|118:それを|120:見せた|121:それを	52,53:何年も|74,75,76:〜を取り除く
2-69	9:〜すること（を）|21:〜を通りぬけて|26:〜と|32:だから|35:〜された|36:作られた|38:〜のある|41:〜に|45:横たわっている|46:〜に|52:ずっと|58:極（北極や南極）|62:〜した|85:2|89:高く|93:2人の|100:〜に対する|112:短い手紙|113:〜と|114:いたずら|118:われた|123:〜の間	59,60:だれも〜ない
2-70	2:行った|8:道|13:つらい|15:〜といっしょに|16:30人の|20:〜に|29:〜と|40:〜するために|41:つなぐ|45:通りすぎた|59:〜のある|60:陸地|61:〜に|62:3つの|70:〜で|72:〜するために|75:（写真や記録を）とった|77:〜について（の）|80:〜と|84:暑い|87:〜のある|95:（病気に）なった|99:（〜するように）言った|100:彼女に|101:〜するように|102:彼ら|103:〜するために|105:彼らを|106:そこに|108:進む|109:先へ|112:〜と|122:〜のある|125:十分な（量）	18,19:出発する|32,33:〜を通りぬけた|91,92:〜の半分
2-71	2:〜に|5:すぐ|6:〜の外で|15:2|17:〜へ|18:職場|19:〜と|20:2|22:帰りに|29:〜と|31:（空いた）場所|32:〜するための|39:交わる|53:（乗り物に）乗った|59:もの|61:（〜へ）通っていた|66:その|69:（〜の状態）で|70:〜で|72:途中|75:〜へ|79:後ろ|83:彼|86:〜と|99:停留所|100:1人の|101:年をとった|103:〜していた|108:3つ|110:電話をかけた|115:（行事を）開く|118:市（いち）|120:〜に一度|124:運営する|125:それを	10,11:毎日|13,14:〜しなければならなかった|46,47,48:何度も何度も|121,122:毎年
2-72	4:つめこまれた|7:だから|10:（〜を）した|13:遠回りの|14:道|15:ぐるりと|27:シャープ（人の名前）|29:〜に|32:〜で|46:それを|47:〜に|48:私たち|50:歌うこと|56:ぶつかった|59:〜の中に|68:引かれた|73:けがをして|77:だいじょうぶな|79:置かれた|87:動かなくなった|89:年をとった|92:〜すること（を）|101:〜された|102:結ばれた|109:止めておいた|112:静かな	37,38:〜よりよい|122,123,124:ずっと
2-73	3:こわした|12:通りぬける|13:通りぬけて|16:1人の|27:〜される|28:結ばれた|29:しっかりと|35:だから|37:作った|41:〜と|43:1人の|44:年をとった|47:ちょうど|57:2番目で|60:機長|72:案内する|73:それを|75:持っていた（〜があった）|77:〜するための|78:つかまる|86:うばった|94:〜と|101:彼らを|104:後ろ|107:通りすぎて|112:岸に着く|117:（〜が）あった|122:年をとった
2-74	15:（〜が）あった|16:10人|18:彼ら|22:私たち|37:フィート（長さの単位）|46:〜された|47:残された|54:〜された|55:呼び集められた|56:〜するために|60:近くへ|61:〜へ|66:〜のある（〜を持つ）|68:〜と同じくらい|76:隊長|78:〜するために|79:守る|81:〜するために|82:攻撃する|84:（〜が）あった|85:〜の間|89:〜対|91:〜に|93:10日目|98:全部|100:持っていた（〜があった）|104:〜を持って|109:1人の|111:〜を身につけて|113:もう一方の|115:〜していた|121:撃った	20,21:〜のそれぞれ
2-75	0:〜の中に|11:（とがった）先|26:平原|33:〜のある|34:12の|36:燃えた|47:〜と|49:それを|51:守っていた|55:基地|56:〜のある|63:（火を）つけた|67:〜するために|70:1人の|75:〜された|76:とらえられた|77:〜として|78:1人の|81:自由にする|84:〜と引きかえに|86:（〜の状態）で|87:2|89:閉じこめられて|90:〜の中に|97:食べ物を与えて|98:それを|105:彼に|108:〜のことで|109:〜することで（に対して）|110:〜であること|112:（〜の状態）で|114:戦い|118:持ち続けた	68,69:〜のように見える
2-76	1:（学校を）やめた|3:〜に|9:手仕事|11:1人の|12:年をとった|15:（授業を）受けた|21:訓練する|22:あなたを|26:〜に|32:〜へ|35:（学業の）成績|57:〜する前に|65:〜するために|66:〜される|67:教えられた|76:〜の|77:その|89:その|95:〜に|103:（案内して）見せる|106:ぐるりと|107:みんな|111:1人の|117:1人の|119:〜するために	17,18:夜に|29,30:〜したかった
2-77	2:〜より多くの|3:60の|5:〜へ|8:〜するために|10:〜すること（を）|11:読む|16:彼らを|23:それを|24:全部|25:中へ|26:〜（のうち）に|37:それを|38:書きとめて|59:それ|63:1人|68:〜の中に|71:〜に|73:1人の|78:〜するために|79:試す|80:彼らを|81:みんな|92:〜ということ|95:合格する|99:ずっと|100:〜まで|103:文字|108:彼に|116:〜している|121:それを	40,41:〜したかった|112,113:すわる
2-78	0:どれほど|5:〜の中に|12:（計測を）した|16:定規|21:それを|22:（〜を）して|28:大きく|32:しわざ|37:むしばんだ|45:それを|52:中へ|55:はげしく|65:中へ|66:〜に対する|72:1|73:〜に|77:2|82:近い|85:沈む|93:1人|94:〜の|101:それ|104:どれほど|109:持っていた（〜があった）|114:〜の|117:〜すること|119:1人の|122:うめた|129:持ちこたえた	102,103:とうとう
2-79	10:〜すること（が）|20:〜するために|21:（〜と）くらべる|23:あとの|25:〜とくらべて|29:約|57:毛|68:回|75:〜するために|76:判断する|82:1|83:秒|84:含んでいた|90:それは|110:きつい|123:〜された|125:見られた	43,44:だれも〜ない
2-80	2:持っていた（〜があった）|19:1人の|22:〜と|29:だから|31:それを|40:〜するための|41:ひっくり返す|45:ひっくり返して|51:〜のある（〜を持つ）|53:後ろの|68:引きぬいた|77:〜するための|82:（動物を）飼っていた|84:〜と|90:だれが|91:あなたを|93:1人の|98:どこに|99:（疑問の文を作る）|102:〜へ|115:毎〜|117:〜するための|120:それら	13,14:一日中|16,17:〜したかった|69,70:手で|105,106:〜を指さした|110,111:メモを取った
2-81	0:1人の|3:1人の|5:暮らしていた|6:〜の状態で|13:〜すること（を）|22:行い|31:決して（〜ない）|32:終わる|37:彼に|39:〜するための|54:〜することで（に対して）|55:建てること|56:〜と|64:きちんと|75:彼|80:〜になる|82:いつ|85:到達する|87:全部|101:（疑問の文を作る）|109:〜される|112:いいえ	15,16:〜の代金を払って|66,67:過ぎた|116,117:それから
2-82	1:昔の|8:横たわっていた|10:〜された|11:見つけられた|12:〜の中に|22:〜することになる|38:〜で|45:〜に|49:1人の|50:1人の|61:1人の|64:ついて行った|66:〜と|69:そばに|71:〜していた|77:行為|78:〜に|81:順番|84:〜された|85:考えられた|86:1人の|94:見せた|96:〜として|97:1人の|104:求めて|109:（打ち消しの文を作る）|111:ひどくきらう|113:〜のことで	88,89:地球上の
2-83	2:（beenで）〜されて（いた）|6:（〜するように）言った|7:〜すること（を）|17:持っていた（〜があった）|20:〜するための|24:〜に|35:細かい|41:煮えて|45:弱い|51:〜のある|52:10の|58:中へ|62:〜と|66:かき混ぜて|70:軽い|71:回ること|77:〜のある|80:持ち手|82:給仕した|87:〜を求めて|94:まだ|95:ある|97:1人の|100:それを|101:どんな|103:これは|106:どんな|108:（料理の）様式|110:料理のしかた|118:校長	11,12:もどって来る|26,27:家で|31,32:手で
2-84	0:1人の|4:9つの|15:〜の|18:それら|23:作品|27:〜で|29:〜と|33:〜について|39:〜を求めて|41:杯|42:〜でできた|46:（〜の状態）で|49:〜と|58:味がした|61:ある|63:1人の|68:持っていた（〜があった）|73:〜の中に|82:〜にする|84:気分の悪い|86:それを|93:それを|99:それを|107:もの|113:〜へ	16,17:〜の全部|122,123:家に帰って来る
2-85	0:2人の|6:それぞれ|12:表紙|18:〜のある|20:〜と|29:（〜が）あった|32:〜のある|34:〜と|36:魔法の|39:（文の）行|41:〜に|44:〜と|47:国|57:うしろ|61:追加の|63:加えられた|71:雑誌|72:もの|83:点|89:〜と同じくらい|101:（とても…）なので|102:人は|109:それを|120:読む
2-86	0:何|4:8人の|7:〜を食べながら|10:（疑問の文を作る）|12:生きる|19:人|22:〜の中に|29:つぼ|32:人|35:起こる|36:起こって|37:〜の中に|42:（疑問の文を作る）|47:行動する|63:もの|65:別のもの|71:〜すること（が）|85:最後の人|87:実験|101:中へ|102:だれが|117:答える	26,27:〜をさがす|55,56:地球上の|74,75:見上げる
2-87	4:いなかの|6:〜のそばに|10:空いた|15:それを|17:それを|22:〜ということ|25:〜される|26:された|30:それらは|31:見せる|32:それを|50:私|61:〜ということ|64:働く|73:それを|80:それを|82:置いた|88:四角|89:〜ずつ|90:四角|92:かけた|96:照らした|97:明るく|122:〜の|126:それを	13,14:〜したかった|33,34:確かに|45,46:意味が通る|48,49:〜を抜かした|104,105:〜を見た|109,110:〜がなくて
2-88	3:〜すること（を）|5:建てて|6:それを|7:（組み立てて）すっかり|8:〜へ|32:それ|33:のびていた|36:輪|40:〜するための|41:（入らないように）防ぐ|43:中に入れずに|48:（〜が）あった|50:落ちること|53:（とても…）なので|64:〜に|69:かざりけのない|85:〜で|91:立った|106:前に|107:前に|112:日暮れ|115:〜された|117:仕上げられた|119:（〜が）ある|123:それぞれ|124:〜のある	54,55:だれも〜ない
2-89	0:だれが|6:（〜という）意味で|10:そこに|13:1人の|21:新聞|36:私たちは〜しよう|37:それを|46:読む|47:それを|51:文字|64:それを|83:それらは|87:その|90:（〜が）あった|96:彼女|98:上映|119:彼のもの|122:（〜するように）頼んだ|125:〜するように|126:助ける	65,66:目立つ|72,73:配られた
2-90	0:〜に|3:時代|7:〜と|17:〜された|18:燃やされた|19:〜として|20:1人の|22:そう|28:〜に|30:ネット|34:それを|41:作った|45:集めた|46:〜に|48:表|50:文書|52:〜に|53:その|54:時代|61:知らせる|65:だれが（by whom で「だれによって」）|68:〜された|69:作られた|77:文書|78:〜される|79:保たれた|88:〜すること（を）|99:止めた|103:〜に|105:〜の中に|115:投稿|119:〜された|120:読まれた|122:4
2-91	0:〜の中に|5:作られた|7:だれも（〜できない）|13:〜のある|25:もの|26:作られた|36:それを|39:〜を材料に|40:〜で（作って）|42:土|46:発見|47:もの|49:みんな|51:覚えている|52:1人の|57:国|62:〜に|74:部品|75:〜された|76:（いっしょに）された|89:〜の|96:その|97:まさに|104:〜と|113:〜に当てて|115:色をぬった|116:もの	30,31:ずっと昔に|58,59:〜の代金を払った|92,93:〜年後に|107,108:ずっと昔に
2-92	4:9つの|10:失われた|11:〜の中に|14:1人の|22:それを|24:〜するとおりに|44:（文の）行|45:〜ずつ|46:（文の）行|58:どれほど|64:判断する|65:それを|78:それを|80:私|87:年をとった|92:温かい|99:音|101:（よく）合った|102:よく|103:〜と|111:（とても…）なので|112:みんな|120:〜になる	18,19:〜に取り組んだ|66,67:少しも|68,69:とうとう
2-93	2:持っていた（〜があった）|8:開いた|9:1回|14:〜に|19:暑い|22:寒い|24:その|39:はし|40:〜まで|41:はし|58:毎〜|65:（about toで）今にも〜しそうで|66:〜しそうな|67:打とうとして|68:あなたを|69:へった|78:それを|89:年をとった|95:〜に|96:3人の|107:〜倍|108:（〜倍）同じだけ|112:〜された|116:優勝カップ|121:それ|123:〜の中に	10,11:毎年|99,100,101:一度に|113,114:〜を中止した
2-94	1:持っていた（〜があった）|6:〜だけが|7:持っていた（〜があった）|15:ヒル（学校の名前）|17:もの|18:〜に対して|20:もう一方|24:持っていた（〜があった）|27:〜のある|29:〜と|30:1人の|33:持っていた（〜があった）|41:〜するために|43:それを|47:作られた|53:〜と|76:はげしく|77:〜にぶつかるように|78:彼|80:進んだ|81:前へ|87:〜に|89:まさに|101:同点|107:沈んだ|112:中へ
2-95	10:のびていた|12:それ|18:だれも|36:（〜が）あった|37:低く|41:〜の|46:1人の|49:中へ|58:〜するために|61:結婚式の|71:きず|73:それ|78:たとえ（そうでも）|79:そう|82:彼に|90:〜と|92:次のもの|102:育てて|106:注意|108:それらは|115:〜の|118:〜と|120:止まる|121:〜するために	14,15:〜を持ち去った|22,23:少しも|38,39:〜とくらべて|44,45:ある日|110,111,112:〜の前で
2-96	9:合図|10:〜するための|12:（舞台へ）出て|30:〜と|38:〜と|44:もの|50:こわして|51:全部|53:ふれた|57:焼いた|68:それを|69:〜の中に|80:彼|85:書かれた|94:秒|97:おそくに|109:〜していた|119:（舞台へ）出て	18,19:こんばんは|76,77:〜より多く
2-97	0:2つ|2:2つ|4:4|7:年をとった|9:それは|14:3つの|17:続けた|18:続けて|19:それは|21:これらは|35:〜するために|36:見せる|38:左の|44:右|65:〜も|69:自分自身|74:かわいそうな|81:土|85:〜すること（を）|86:引き起こす|88:〜にした|89:彼女を|99:変わった|100:〜（のうち）に|105:彼女を|119:それ	41,42:ちょうど〜のように|71,72:〜を見た|77,78:まるで〜のように|94,95:〜のやり方|96,97:〜を見て|101,102:1日
2-98	3:隠れた|19:兄|25:何でも|34:〜と|35:行動して|36:最初に|41:ベル（人の名前）|42:（高く）評価していた|49:高く（思って）|51:彼女|54:〜のことで|66:それを|74:勇気|75:1人の|81:人|83:〜させた|84:彼女を|88:〜に|95:先頭を走った|97:〜で|101:〜と|104:ころんだ|108:曲がり角|118:最後に	31,32:〜がなくて|85,86:〜したい|119,120,121:手をつないで
2-99	0:2人の|10:〜される|11:とかされて|12:それぞれ|13:持っていた（〜があった）|15:〜するための|16:（シャベルで）投げ入れる|17:中へ|22:1人の|27:〜と|28:1人の|35:1人の|36:いいえ|43:〜ということを|45:気にかける|47:〜を（気にかける）|58:それを|62:それを|65:〜に対する|68:〜のように|69:〜に対する|74:持っていた（〜があった）|76:才能|78:感じ|82:考えること|89:（took inで）取り入れた|90:中へ|92:問題ない|93:その|100:秒|104:倒れた|106:（疑問の文を作る）|108:分かる
2-100	11:5人|13:私たち|18:持っていた（〜があった）|21:（〜に）なった|23:〜に|43:うそをつく|47:持っていた（〜があった）|49:〜に対する|51:〜も|56:何（よりも）|58:1人の|68:責めた|70:（〜の気持ち）から|71:〜から|82:彼女|85:がまんする|86:〜すること（を）|87:〜にいる（ある）|88:近くに|89:〜（のうち）に|95:叫び|100:〜の中に|110:それを|115:〜するのに|117:そう|119:さらに|123:彼に|126:1切れ	54,55:〜より多く|61,62:だれも〜ない|74,75:〜より上手に
2-101	6:〜のそばに|8:前の|14:1人の|18:ある|22:（catch fireで）火がついた|28:〜される|29:結ばれた|30:〜と|40:1人の|44:〜の中に|60:11人の|62:なんという|74:もの|78:〜の気持ちで|86:さし出した|87:彼女に|94:〜した|96:それを|98:〜を求めた|100:〜を求めて|108:〜であること|110:〜に|113:持っていた（〜があった）|115:持っていた（〜があった）|117:〜に対する|120:それを	48,49:逃げた|65,66:終わった|80,81:〜したかった|83,84:ありがとう|121,122:とても
2-102	8:（とても…）なので|18:別のもの|24:入れた|26:〜に|29:〜することで（に対して）|30:保存すること|41:持っていた（〜があった）|47:目覚めさせた|87:（文の）行|101:〜も|105:〜すること（を）|106:働く|107:〜といっしょに|108:彼|118:ひっくり返す|119:それを|120:ひっくり返して|121:〜に|123:うら側	2,3:〜のために働いた|12,13:一日中|37,38,39:何度も|61,62,63:行ったり来たり|111,112:〜を見て
2-103	8:〜すること（を）|10:1人の|14:持っていた（〜があった）|16:すぐれた|20:難しい|22:〜に|23:4歳|25:（took inで）取り入れた|26:中へ|31:におい|44:1人の|48:（〜に）する|67:〜させる|71:持っていた（〜があった）|74:まちがった|78:（〜だと）考えた|79:〜として|81:〜ということ|96:中の|99:それは|105:彼女を|108:もの|109:〜とともに|110:育っていく|112:〜していた|113:〜し始めて|114:〜すること（を）|127:それ	86,87:ある日
2-104	8:〜させる|16:（とても…）なので|25:〜で|26:情熱|28:それ|31:〜も|40:〜にした|41:彼女を|43:〜について|52:呼び覚ました|54:〜の|55:私|58:〜するのに|59:好きだ|60:彼女|62:その|63:（that wayで）そちらの方|68:ある|71:（〜が）あった|73:ノック|74:（〜で）われを忘れた|81:いなくなって|84:〜を持って|87:〜と|90:〜の中に|96:持っていた（〜があった）|97:1人の|102:（打ち消しの文を作る）|107:彼|109:（〜が）あった|111:〜の|116:感情|122:弟の|124:教えた|125:私たちに	46,47:ずっと昔に|66,67:だれも〜ない
2-105	3:1人の|6:離れた|17:話す|18:〜の|28:かっこいい|30:（no wayで）とんでもない|31:〜と|35:私に|42:〜と|44:〜するべき|47:1人の|52:〜される|55:それは|61:言い習わし|63:〜で|76:〜と|78:もっと|79:もの|81:細い|85:おおげさな|87:作られた|88:〜するために|89:（人の心を）つかむ|91:味方に|92:生活|96:2つ|97:似た|108:まさに|116:〜ということ|121:〜すること（を）|125:私に	8,9:永久に|99,100,101:並んで
2-106	6:論文|10:これ|19:何|24:中へ|25:置かれた|26:〜に|40:話す|49:多くのこと|60:（〜を）した|67:それを|68:〜と|74:うしろ|77:難しい|83:〜を身につけて|84:〜で（書いて）|86:書きこみ|89:そば|92:（反論を）した|98:だから|100:入れた|101:〜に|109:〜と|114:それ	35,36:たとえば|42,43:くわしく
2-107	7:〜と|9:2人の|10:年をとった|23:〜と|32:続けて|34:続けて|35:〜の間|37:ほとんど〜ない|41:された|61:〜のある（〜を持つ）|66:持っていた（〜があった）|69:（声が）低い|80:正しく|81:一度|86:（まちがって）受け取った|96:〜するとき|98:（夜などが）おりた|100:（〜を）した|107:ちょう結び|110:彼に|114:〜した|116:結婚して|118:〜の間	18,19:家で|74,75:〜の大部分|102,103:〜を求めて|126,127:共通して
2-108	0:〜に|3:1人の|4:年をとった|13:〜の|22:〜と|23:背中|24:持っていた（〜があった）|35:知らせ|37:最初に|41:〜にいた（あった）|42:〜（のうち）に|52:（〜が）あった|60:寒さ|69:ただ1つの|71:〜するために|72:（〜のままに）しておく|73:彼らを|85:年をとった|87:持っていた（〜があった）|99:〜と|101:作って|103:〜を材料に|104:〜で（作って）|106:袋|110:離れて|111:〜に|113:1人の|115:〜を身につけて|120:彼に|122:注文|124:2	8,9:手で|47,48:〜を待って|94,95:一晩中
2-109	9:それらは|13:そこに|14:それらは|15:隠れた|16:〜に|19:列|33:〜で|34:陸地|36:〜していた|37:枯れかけて|46:（〜が）あった|60:〜された|61:必要とされた|67:〜するための|68:助ける|78:だから|81:（〜を）した|84:ただ1つの|85:もの|88:その|95:〜するために|100:〜とともに|101:その|106:〜とともに	5,6:家で|43,44:毎年|96,97:〜を見る
2-110	15:〜された|16:（おさえ）つけられた|17:（おさえて）下に|20:〜と|28:〜に対して|40:たとえ（そうでも）|41:そう|49:1人の|59:それを|65:やり返して|66:仕返しに|67:〜のことで|69:〜された|70:された|71:いいえ|76:〜の中に|95:〜の|100:〜までに|105:開ける|106:それを	36,37:〜の大部分|45,46:少し|47,48:ある日|60,61:わざと|63,64:〜したかった|86,87,88:〜の前で|91,92,93:次の日|112,113:それから
2-111	5:もの|10:何|12:宇宙|15:そこに|16:〜のまわりを|19:ぐるりと|21:ぐるりと|24:フォックス（人の名前）|26:（意味を）なす|31:年をとった|36:〜で|37:元気|53:もの|69:置かれて|70:〜の|72:順番|74:そう|77:それらは|83:〜に|94:それを|103:〜ということ|107:それを|111:〜した|115:見た|117:見た|118:ふり返って	7,8:だれも〜ない|29,30:少しも|96,97:〜より多く
2-112	18:〜の中に|20:コップ|24:流れた|29:それを|32:〜するための|33:〜にする|34:それを|39:かけら|42:もの|44:十分な（量）|46:作られた|47:〜で（できた）|48:2|50:もっと多くの|52:結びついた|58:〜の中に|60:森|76:〜にいた（あった）|77:〜の中に|84:（〜が）あった|85:全部|87:〜された|88:必要とされた|91:偉大な|94:それを|100:支持する|101:これを|114:ほとんど|115:目が見えなくなりかけて|127:〜（のうち）に	97,98:人前で|117,118:見上げた|123,124,125,126:初めて
2-113	0:作文の|7:受ける|8:それを|14:少ない|18:〜のように|24:つながれた|27:次のもの|29:最初に|30:論文|34:進んだ|39:（文の）行|46:別のもの|49:ふさわしい|50:〜にとって|54:〜すること（を）|63:うまくいく|64:〜（のうち）に|65:2|80:それを|105:兄|107:いなくなった|110:それを|114:（打ち消しの文を作る）|116:点をつける|117:それを|120:つけた|123:〜に	5,6:〜しなければならなかった
2-114	0:1人の|5:〜じゅうで|7:〜するために|10:〜のある|13:甲羅|14:〜と|16:歩き方|23:もの|27:〜するために|35:いいえ|46:〜の中に|52:うばった|55:（はっとして）取られて|61:上品な|62:趣味|63:（〜する）人|81:うまくいく|85:連れて行く|86:彼女を|87:〜の間|104:もの|116:彼女を|120:別のもの
2-115	15:持っていた（〜があった）|31:それ|41:もの|52:段階|58:（left outで）もらした|60:抜かして|69:〜で|73:ためした|75:採点|78:〜するとおりに|85:〜に|97:吐きそうな|99:〜していた|104:ふき出した|112:〜の中に|114:暗やみ|124:（turned offで）消した|128:〜するための	13,14:夜に|20,21,22:自分自身の|29,30:〜の一部|81,82:〜がなくて|94,95:〜したかった|108,109:〜をかかげた
2-116	2:その|5:（〜が）あった|7:少ししか〜ない|11:知らせ|18:1人の|23:〜するための|27:〜していた|32:分け前|36:報告|43:かざりけのない|49:〜するのに|50:重要である|60:年をとった|67:十分な（量）|68:〜にとって|73:少ししか（〜ない）|80:最小|81:可能な限り|83:ついて行った|84:彼女を|85:〜に|88:〜していた|90:それを|92:〜ずつ|98:〜のそばで|102:その|109:手間|112:彼に	12,13:ある日|16,17:なくなる|24,25:〜をつきとめる|29,30:〜より多く|39,40:〜の大部分|65,66:〜より多く
2-117	8:こと|21:そう|24:（〜が）あった|33:〜にとって|36:ちょうど|38:ぴったりの|50:見つけられた|51:どこでも|53:見た|57:守った|68:（とても…）なので|87:持っていた（〜があった）|95:作られた|96:〜に|99:時代|112:〜された|113:署名されて|117:彼らに|119:額に入れた	41,42:〜のそばに立っていた|80,81,82:何度も何度も
2-118	4:宇宙|6:（〜という）意味で|10:全部|13:検査|24:好きだ|28:〜すること（を）|29:〜になる|30:その1人|31:〜にいた（あった）|33:40|39:（打ち消しの文を作る）|41:歓迎する|42:みんな|45:〜ということ|46:年をとった|51:（考えが）持たれた|53:ほとんどの人|58:（疑問の文を作る）|62:彼女を|63:〜すること（を）|65:1人の|66:年をとった|71:〜に|72:彼女|74:受け取った|79:〜へ|88:〜される|89:された|95:〜するのに|98:直すこと|109:〜の間|110:40|113:写真|115:そこに|116:（親指を）立てて見せる	96,97:〜なしですます
2-119	1:ドット（人の名前）|4:〜のような|7:（〜の状態）で|13:〜に|15:残された|37:出会って|40:それ|43:すぐ|50:〜の間|51:7つの|63:それを|70:人物|71:〜の|78:それ|81:（〜だと）思った|82:彼女を|84:〜の|86:ひきつけた|89:〜していた|95:語られた|96:〜について|97:〜の|100:〜に|106:〜といっしょに|107:彼女|120:〜した|123:こんなに	20,21:ずっと昔に|32,33,34:並んで|38,39:〜につながった|44,45:となりに（の）|53,54,55:次々に|90,91:〜を待って
2-120	3:時代|4:荒々しい|7:〜で|11:荒れた|17:しかた|22:以前に|23:〜の間|25:10の|28:1人の|38:〜と同じくらい|48:前線|51:（心を）引きさいた|61:武器|63:彼|66:1人の|68:そのとき|70:〜を通して|72:ひびの入った|78:番兵|79:持っていた（〜があった）|83:〜するのに|84:攻撃する|90:送られた|94:彼らを|95:みんな|100:書記|103:それを|104:声に出して|112:〜を（見た）|116:書いてある|118:言った|120:番兵	54,55:とうとう|59,60:（考え・武器）を取り上げた|106,107:〜を見た|121,122:家に帰る
2-121	0:〜に|8:広まった|16:出る|23:〜のように|28:一生|35:（なぐり）倒す|41:難しい|42:〜するのに|46:視力|73:〜していた|74:作って|77:〜を材料に|78:〜で（作って）|82:（called outで）求めて呼びかけた|83:声を上げて|85:〜までに|88:〜にいた（あった）|89:〜で|94:ころぶ|101:〜の中に|106:作った|110:それら|111:〜の|125:それぞれ	49,50:前よりも|55,56:少しも|70,71:となりに（の）
2-122	14:土|22:彼|30:すんだ|31:〜のように|36:だれも|49:〜で|51:全部|56:（よく）〜した|58:それぞれ|61:欠点|64:1人の|69:持っていた（〜があった）|76:それを|79:〜を身につけて|86:〜へ|87:彼女|89:かがんだ|101:生き生きした|102:（とても…）なので|109:それを|112:みな|113:その|116:それを|121:〜に	20,21:〜のとなりに|62,63:ある日
2-123	6:だれも|12:（〜という）状態で|14:〜の中に|19:われた|20:〜と|25:流れた|37:確かな|38:もの|39:まだ|47:（catch fireで）火がついた|49:〜の間|50:1|59:全部|73:彼女|74:〜（のうち）に|80:あとに|86:持っていた（〜があった）|91:離れた|100:それ|101:全部|108:料理する|113:置いておく|118:〜のそばに	63,64:同時に|96,97,98,99:〜の終わりに
2-124	10:部品|11:（部品が）動く|14:20人の|17:〜を（見守って）|27:〜と|31:人|52:〜の中に|53:それら|55:後ろの|64:入っていた|65:（危険な）もの|75:〜するための|79:とてもよく|81:別のもの|82:やめて|87:選んだ|90:もの|94:〜された|101:〜の間|103:〜（のうち）に|113:1人の	25,26:ありがとう|95,96:捨てられた
2-125	0:組|5:あばれ回る|8:〜に|9:うしろ|12:（〜を）させる|18:〜させた|26:こと|28:考えること|32:言った|47:〜に（自信がある）|48:自分自身|49:〜と|52:変える|55:〜（のうち）に|57:少しの間|62:授業|67:劇|69:最初に|70:試み|75:分かる|81:見せる|82:それを|93:もの|95:手伝った|98:もっとよく|100:持っていた（〜があった）|101:それほどの|107:感情|112:〜と|117:彼に	59,60:〜を捨てた|64,65:（劇・展示を）行った|72,73:だれも〜ない
2-126	4:読書をして|8:〜から|11:持っていた（〜があった）|16:生活|26:それ|30:ゆでること|38:それを|46:1人の|48:1人の|52:彼に|58:寒い|59:きびしい|62:〜するのに|64:〜の中に|68:〜で|70:〜と|71:におい|74:（とても…）なので|81:〜と|84:1人の|86:〜すること|89:そんなふうに|95:しばらくの間|96:〜する前に|102:私たちに|104:持っていた（〜があった）|106:才能|107:〜に対する|108:それ|109:もの|112:持っていた（〜があった）|115:30人の|121:ゆでる|126:30人の
2-127	4:心臓|6:〜の|8:国|9:最初に|11:彼ら|12:みんな|25:（敬って呼ぶ）敬意|28:それに|30:すばらしい|31:〜の点で|38:〜するのに|39:見せる|44:彼女を|50:持っていた（〜があった）|52:1人の|63:信頼|67:それを|70:もう一方|72:40|78:（〜という）状態で|80:残って|81:〜に|82:彼女|85:心臓|99:それを|100:〜の中に|103:〜の間|108:続いた（鼓動した）|122:（足もとを）洗った|125:〜に	47,48:少しも|55,56:〜の近くに|115,116:とうとう
2-128	0:2人の|11:曲げること|26:ロウ（人の名前）|30:それを|43:全部|45:終わる|46:悪く|55:もの|61:（とても…）なので|65:それを|67:（〜が）あった|70:〜の中に|71:それ|73:語られた|88:たいした|92:持っていた（〜があった）|94:〜の中に|95:それ|97:1人の	2,3:〜しなければならなかった|39,40:〜を見た|108,109:〜をぬいだ|115,116,117,118:長い間
2-129	1:もたらした|4:〜にとって|7:〜の点で|9:点|11:（〜が）あった|13:〜の|16:〜にわたって|24:止まる|25:〜の間|26:1|28:これは|31:終わる|33:〜おじさん|38:きびしい|39:こと|40:率直に|41:はっきりと|47:〜ということ|51:こわれる|63:（思い切った手段を）とる|65:手段|78:〜にいた（あった）|79:〜に|83:（上へ）上がった|85:（〜という）状態で|88:それを|93:〜を通って|96:それらは|103:〜と|111:〜される|113:（〜と）呼ばれた|120:無料で	59,60:〜を信じる|122,123:毎年
2-130	1:（〜が）あった|7:（〜という）状態で|9:〜の中に|10:それ|27:〜と|33:〜すること（が）|35:それを|36:よく|39:〜も|41:〜をして|43:見張り|44:〜に備えて|47:（記録を）つけた|53:〜の中に|54:それら|55:ある|61:〜のように|73:そこに|74:難しい|75:〜するのに|86:彼女|92:形|93:作られた|94:〜するために|104:呼んだ|114:それを|115:〜の中に|121:それを|122:書きとめて|123:〜も	14,15:〜したかった|22,23:〜を求めて
2-131	3:だれにも|4:〜の|7:〜の中に|17:ゆれた|22:それ|28:さえぎるもの|29:〜から守るように|34:〜している|38:はっきりした|39:（とても…）なので|41:痛める|45:それを|48:〜にする|50:意見|55:〜する|74:その|84:〜の中に|91:（とても…）なので|94:難しい|95:〜するのに|100:くずれ落ちた|101:〜に|107:手前で|108:〜の（手前で）|109:それ|115:〜していた|117:〜に|121:〜しようと（しなかった）	26,27:〜がなくて|56,57:〜と（関係する）|82,83:だれも〜ない
2-132	6:番号|8:〜と|16:（閉じこめて）しっかりと|24:だめになった|32:〜することは何でも|36:〜にいた（あった）|37:〜に|43:〜と|51:まさに|61:〜へ|71:〜をこえて|75:それ|83:（まちがって）受け取った|84:それを|93:雑な|96:作られた|102:〜される|103:作られた|104:もっと広い|114:〜の中で|119:呼ぶ|120:彼女を	46,47:毎日|63,64:〜がなくて
2-133	10:その1人|11:注文|22:〜にたよって|23:それ|27:生きる|29:それ|34:1人の|36:1人の|38:もの|39:年をとった|48:部品|49:〜するための|50:知る|54:もの|56:どれほど|58:〜と|59:どれほど|62:〜させた|66:〜するために|68:確かめて|69:それらは|78:〜することになって|80:〜ということ|84:くずれる|85:〜に|88:支えた|89:それを|98:〜に|101:倒れた|102:すぐ|103:〜した後で|105:（外へ）出た|114:〜に対する|115:彼女|116:〜している|119:長く続く|122:一生	4,5:〜がなくて|45,46:〜を見て
2-134	1:9人の|11:〜の|15:〜を（よいと思う）|20:それを|24:さらに|29:もの|35:それを|38:1人の|45:袋|54:〜を求めて|60:枯れた|63:細い|70:それを|71:これは|75:スイレン|81:（beenで）〜されて（いた）|91:リリー（川の名前）|92:〜しましょうか|96:（国や団体の）長|101:それ|104:9つの|106:上がった|108:〜に|120:〜の間	6,7:〜しなければならなかった|17,18:だれも〜ない|64,65:〜の一部|99,100:〜について考える
2-135	0:9人の|2:横たわっていた|3:〜に|8:〜のある（〜を持つ）|11:というのは〜だから|19:〜しようと|21:彼らを|22:みんな|23:ためして|27:力|34:ともっていた|43:決まった|44:分け前|56:それらは|57:（山を）作った|66:〜することによって|67:すること|74:克服する|75:それを|76:〜することによって|77:乗ること|81:〜された|82:つながれて|88:〜するための|91:〜と|95:目標|96:〜に|98:10日目の|101:9つの|107:9人の|108:年をとった|111:彼女を|115:1人	35,36:一晩中|50,51,52:1つ（1人）ずつ|69,70:〜しなければならなかった|102,103:家に帰った|105,106:〜年後に
2-136	0:遠く（に）|2:〜に|10:〜のある（〜を持つ）|12:〜と|14:〜の中に|16:水たまり|18:1ぴきの|21:〜のある（〜を持つ）|24:〜に|26:背中|27:〜するための|29:（〜と）いっしょに|30:1人の|31:石油|51:それ|52:どこでも|55:1人の|63:2人の|64:昔からの|72:〜と|87:それ|102:全部|104:静かな|105:その|109:〜のそばに|111:池|115:通りすぎて|123:それ	48,49:はっきり意見を言って|61,62:少し|67,68,69:並んで|83,84,85,86:〜を終わらせた|88,89:とうとう|116,117:それから
2-137	6:（〜が）あった|7:（空いた）場所|11:その|14:（中に）入れた|21:それぞれ|23:彼らに|25:〜するべき|27:1人の|29:彼女を|32:彼女に|35:〜を|42:自分で|47:それ|48:全員|53:〜の中に|55:名簿|59:持っていた（〜があった）|65:そこに|72:登ること|73:通行証|75:（〜の状態に）なった|93:火をつけた|101:はし|111:やっと|113:〜すること（が）|115:それを|117:〜していた|118:手をふって|119:1つ|120:〜も	76,77,78:時代おくれの
2-138	10:〜された|11:〜に|13:もの|17:〜される|18:支払われた|25:持っていた（〜があった）|28:〜するように|29:切る|35:ほとんどの|38:言うこと|39:いいえ|43:〜も|45:それを|46:〜に|47:みんな|49:年をとった|51:持っていた（〜があった）|55:（〜に）変わる|57:〜に|66:〜に|75:〜に|82:それを|93:拾い上げた|94:1つ|97:それを|100:それ|110:暑い|114:（〜が）あった|116:〜に|120:切れ端|128:彼女に|129:彼のもの	15,16:〜しなければならなかった|59,60:毎晩|98,99:〜を見て|106,107:見上げた
2-139	4:上がって|5:1|9:次のもの|10:1人の|12:〜を身につけて|15:〜として|16:1人の|18:〜するように|24:取りしきった|41:それを|54:彼らを|55:〜させて|56:彼らを|69:それらは|77:（〜に）して|78:彼女を|82:〜すること（が）|85:〜で|89:電話をかけた|90:中へ|95:どの|96:はし|102:最初に|106:〜（のうち）に|112:〜するために|113:こと	19,20:だれも〜ない|79,80:少し|100,101:起きる|110,111:終わった
2-140	4:年をとった|11:（〜を）して|14:（よく）〜した|15:〜を|18:〜の間|26:通りすぎた|27:彼は（よく）〜した|32:見ること|36:〜へ|37:それ|50:〜の中に|58:それを|59:しっかりと|64:中へ|65:運ばれた|69:（〜という）状態で|73:〜を下って|90:〜（のうち）に|94:1人の|99:私たち|101:それを|102:〜として|104:物語|108:1人の|121:みんな|125:持っていた（〜があった）|127:もう一方の	60,61:ある日|119,120:〜するように
2-141	14:クラス|15:〜と|30:動かして|38:光った|39:明るく|42:〜の|43:彼女|46:マッチの火|52:言った|62:（近くへ）寄って|66:〜される|69:もどされた|71:〜へ|72:命|76:〜に向かって|77:彼|79:それを|80:強く|81:〜にぶつかるように|95:部品|100:彼らに|109:ほかのもの|121:それを|127:お願いします	16,17,18:道に迷った|33,34,35:行ったり来たり
2-142	8:〜を（見守って）|15:彼女を|16:指名して|17:彼女を|37:〜された|38:毎日|44:ある|50:〜のある|52:具合の悪い|53:〜の中に|54:それ|57:番号|73:書類|77:〜された|78:試された|85:これは|91:だれも|101:それを|110:〜の間|111:1|118:その|124:それら	26,27:〜のいくつか|34,35:だれも〜ない|62,63,64:一歩ずつ|82,83:もう〜ない|106,107:〜を見た|116,117:家に帰って来た|122,123:〜の中の1つ
2-143	0:1人の|4:〜させて|8:彼|20:〜された|24:細長い切れ|28:〜された|32:閉じこめられた|33:中へ|36:（外へ）出された|42:（切り）離して|51:去る|53:国|56:戻って来る|62:かき立てて|66:始まった|70:反抗して立ち上がって|83:1人の|90:ひと切り|109:だから|112:〜するために|120:泣いた	6,7:〜を笑う|16,17:少しも
2-144	8:速い|12:心臓|13:〜するとき|21:年をとった|25:〜に|26:9歳|29:〜に|39:〜していた|45:命|54:亡くしたこと|62:〜することが|65:〜すること（を）|67:それを|81:〜の中に|98:〜すること（を）|100:作品|115:〜の間	5,6:最初は|18,19,20:少しずつ|34,35:〜からはなれて|118,119:立ち上がった
2-145	5:（音楽の）音|6:自分で|9:（競技や音楽を）する|11:だから|13:それを|16:それを|22:それを|23:書きとめて|24:〜の間|27:それを|29:それを|35:〜ということ|43:約束|48:〜すること（を）|57:〜するための|60:〜と|63:中へ|69:〜することによって|71:〜に向かって|81:おさえて|82:それを|84:中に|87:審査員|88:続ける|89:続けて|102:それ|113:それら|114:〜するように|115:〜される|116:作られた|118:1つ|121:〜した|125:それ以来	31,32,33:少しずつ|111,112:〜を求めた
2-146	7:〜につき|9:ある|22:2人の|26:持っていた（〜があった）|32:それを|34:それを|35:いいえ|39:それを|53:話|56:1人|60:もう一方|71:そこに|74:操作していた|90:それを|91:〜させて|92:それを|93:動く|97:もの|98:中の|100:それを|106:〜の中に|111:袋|114:それを|116:彼女	3,4:〜を生産して|54,55:おたがい|85,86:ある日
2-147	5:〜しよう|8:育てること|10:〜の中に|15:それを|16:〜の間|20:それを|21:よく（考えて）|24:実験|25:自分で|26:やりとげて|27:それを|28:実行して|34:〜すること（を）|38:知る|39:それを|44:生きる|45:〜に|53:それ|54:あちこちを|56:入れた|57:それを|58:〜の中に|67:それを|70:それを|71:そこに|77:それを|82:育って|87:それを|91:〜することによって|96:食べること|106:〜するために|108:1つ|113:もの|114:持っていた（〜があった）|118:〜の中に|119:それ	29,30,31:日ごとに|40,41:確かに|51,52:〜をさがして|72,73:だれも〜ない|109,110:毎月
2-148	3:〜のある（〜を持つ）|11:〜へ|16:一度|17:〜に|21:〜として|24:する|25:1人の|30:それを|32:入れる|33:それを|34:〜の中に|39:（打ち消しの文を作る）|41:それ|48:それを|50:ためして|55:もの|59:打つ|61:じっとして|62:〜の中に|66:ジョイ（人の名前）|71:彼らを|77:見張り|79:それを|80:続けて|92:それを|98:1人の|104:広げた|109:〜と|112:それらは	28,29:〜したかった|57,58:〜したかった|72,73:何をすればよいか|81,82,83:昼も夜も
2-149	11:1人の|12:年をとった|18:1人の|22:とらえられた|24:鉄条網|25:〜の間|32:その|36:それを|37:全部|39:（疑問の文を作る）|41:何か|42:（〜が）ある|46:願う|48:〜しなかったら（よかったのに）|51:年をとった|55:〜ということ|58:私に|60:続けた|61:続けて|63:〜するつもりはない|64:受け入れる|65:いいえ|66:（疑問の文を作る）|68:〜ということ|71:〜している|74:それを|76:言うこと|77:それを|79:それを|85:（時間が）かかった|88:〜するための|89:彼女を|91:〜させる|92:彼女を|102:彼女に|105:その|108:（大切に）思った|109:それを|110:大切に|111:〜の中に|116:〜したかった|118:〜すること（を）|122:それを|126:彼に|127:もっと多くの
2-150	0:2人の|14:〜していた|18:〜すること|19:撮影する|23:（時計の）針|29:指して|32:これは|42:それ|47:何（よりも）|51:〜することになって|52:知る|55:燃えた|65:それを|68:（たばこの）パイプ|69:それ|75:1人の|77:〜しようと（しなかった）|82:（go along withで）合わせる|83:（go along withで）合わせる|84:（go along withで）合わせる|86:ほかの人たち|98:1人の|100:〜と|102:マッチ|104:（疑問の文を作る）|109:彼に|110:〜と引きかえに|114:毎〜|116:〜の間|117:2|121:作った	40,41:〜の一部|45,46:〜より多く|48,49:だれも〜ない
2-151	12:〜を求めて|16:〜するために|18:それを|26:何もない所|28:持っていた（〜があった）|31:〜するための|33:続けて|36:走ること|38:（〜が）あった|41:〜を避けて|42:それ|46:それら|55:あなたを|63:試合に出る|72:組み合わせて|73:それを|75:〜（のうち）に|81:〜の中に|94:〜にした|95:それを|97:2|103:それを|105:取り入れた|106:それを|107:〜として|111:（〜が）ある|120:最後|122:おおわれた	21,22:すぐに|87,88:とうとう|98,99:〜年後に
2-152	4:〜することになって|5:〜される|6:結びつけられた|8:1つ|11:〜された|27:井戸|29:それを|31:彼ら|32:1人の|35:〜すること（を）|39:〜になる|42:それ|46:（集会の）建物|47:〜にいた（あった）|48:（〜の状態）で|52:〜ごとに|57:〜と|61:両方とも|72:話|74:それ|81:わかりやすい|82:（とても…）なので|83:みんな|87:それを|88:〜の間|97:割って入って|105:井戸|106:さもないと|109:〜してはならない|113:（〜が）ある|116:〜と|117:1つ|120:列|121:〜に	49,50:くずれて|63,64,65,66:同時に|107,108:だれも〜ない
2-153	4:受けた|5:（6時間）〜の間ずっと|14:彼女を|21:〜すること（を）|28:力|31:〜ということ|35:おどる|36:それは|39:最終的な|45:〜しそこねて|46:〜すること（を）|48:それを|51:〜で|56:〜するための|58:それを|59:〜させた|60:それを|65:（ダンスの）ステップ|70:もの|74:元気な|90:新聞|92:〜した|94:それを|105:〜の|107:後ろの|116:（〜のままに）しておいた|119:（明かりなどが）ついて	22,23:体を起こす|95,96,97,98:〜の終わりに
2-154	6:まるで|7:〜に似た|8:1つ|10:〜された|11:〜に|14:お金をもらって|15:〜するために|16:そうじする|23:やめる|24:働くこと|32:それを|33:（考えて）作り出して|34:〜（のうち）に|43:〜させる|44:それを|50:学ぶこと|52:それを|62:それを|63:強く|66:彼女に|73:〜と|77:みんな|80:〜に|84:〜された|86:実行に移された|91:開店の（夜）|93:〜された|94:頼まれた|95:〜すること（を）|101:そこに|114:着ぐるみ	25,26:永久に|45,46:〜の一部|75,76:〜するように|110,111:〜を身につけた|116,117:すわった
2-155	1:2人の|5:（beenで）〜されて（いた）|20:それ|21:酒|25:それを|32:舌（口のきき方）|34:（舌を）おさえる|35:それを|36:おさえて|40:（よく）〜した|57:（打ち消しの文を作る）|59:くずれ落ちる|67:姿|68:〜の中に|69:彼女|75:〜される|76:見られた|77:〜に|80:〜に|91:（賛成して）証明した|96:兄弟|101:〜するように|107:もう一方|108:〜の点で|113:もう一方の|116:よりよく	83,84:毎晩|104,105:〜の代わりに|119,120:とうとう
2-156	2:大好きだった|3:〜すること（を）|13:〜で|22:中へ|25:〜を持って|28:〜の中に|36:回して|40:ぐるりと|42:ぐるりと|55:〜おじさん|57:〜として|59:ある|72:（外へ）出す|77:全部|84:そう|93:はがして|97:それを|98:離れて|106:それ	34,35:毎晩
2-157	3:〜と|6:すぐ|7:〜の外の|17:いっぱいになった|21:〜された|22:〜と|23:連れて行かれた|28:2|31:〜された|35:〜するための|38:〜へ|47:〜と|50:〜から落ちて|55:（下に）下りる|57:1人の|59:〜を|60:彼女|68:けれども|69:1人の|74:〜していた|82:以前は〜した|83:（usedといっしょに）以前は〜した|86:〜といっしょに|90:どこへでも|93:2|100:だんだんと|102:〜した|108:数（年）	32,33:〜がなくて|52,53,54:何度も|78,79,80:空中で|103,104:それ以来|105,106:もどって来て|119,120:〜をさがす
2-158	2:〜の中に|6:〜すること|10:強く|13:ブラシ|15:落として|24:（よく）〜した|41:それを|44:それを|59:約束する|62:これは|81:〜していた|83:それを|84:〜するとき|86:去った|95:それ|97:私|98:〜も|109:入れた|110:それを|111:〜の中に|116:これ|126:3つの	114,115:〜の半分|122,123:もどって来た
2-159	9:折れて|12:するどい|16:糸|17:〜の中に|21:交差した|23:どの|24:方向|29:私|30:とどまって|31:〜に|46:年をとった|48:〜する（傾向がある）|51:〜するとおりに|52:それらは|56:もの|61:〜と|66:〜していた|67:〜を|69:命|70:（かけを）して|72:危険（を承知でやってみること）|83:〜の間|89:私|102:もう一方の|108:私|115:（下へ）下りた|118:持っていた（〜があった）|121:〜の中に|125:〜していた	34,35,36:空中で|40,41,42:上下に|43,44,45:上下に|87,88:〜を見た
2-160	2:交差させて|8:（よく）〜した|11:ぐるぐると|13:ぐるりと|20:3歳|28:〜しようと（しなかった）|30:（let goで）放そうと|31:（let goで）放す|35:そらして|39:私たち|42:〜された|44:〜するために|45:こと|48:さらに|52:〜された|53:〜と|63:〜に|64:40|67:〜すること（を）|70:たどって|81:見知らぬ|84:どの|85:道|87:どの|98:1つ|99:重なって|103:もう一方|106:その|111:それを|113:それを|114:くり返して|120:私|121:〜に|122:（in caseで）念のため	37,38:〜からはなれて|76,77:〜しなければならなかった
2-161	1:〜に|6:中へ|9:招かれて|11:新聞|12:彼女を|14:ひどい|16:話|19:〜に|25:〜された|32:〜に|36:彼らを|49:彼らを|53:連れて行く|54:彼らを|59:新聞|60:彼女を|65:全部|67:ためした|70:新聞|71:ある|84:〜にいた（あった）|85:〜の状態で|88:車で走った|89:そこに|98:それらに|111:消えた|114:日の|116:持っていた（〜があった）	26,27:もう〜ない|104,105:とうとう
2-162	0:〜させる|14:それを|15:〜と同じくらい|23:それを|24:〜と同じくらい|38:それでは|40:それを|42:〜された|47:〜と|52:〜に|57:そこに|58:〜していた|61:若い人たち|73:2人の|74:年をとった|79:だれか|80:〜していた|87:1人|89:〜にする|90:生活|100:だれが|104:持っていた（〜があった）|108:〜と|110:ひまな	5,6:〜を見直して
2-163	2:スター|3:持っていた（〜があった）|7:グランド（ホテルの名前）|9:5つの|11:つながれた|14:暮らしていた|15:（〜の状態）で|21:1人の|23:連れて行った|24:彼女を|25:〜に|29:速い|31:ある|42:〜のように|46:取れて|53:見えた|56:落として|67:彼女に|70:そろった|76:〜と|79:〜のある（〜を持つ）|90:輪|105:ゆったりした|110:スター|111:（乗り物に）乗った|120:彼女	34,35:〜をぬいだ|99,100:〜を身につけた|118,119:〜を見た
2-164	6:太い|8:〜することで（に対して）|14:仕上げられた|23:掛けぶとん|31:〜の|37:〜と|39:彼女を|41:（引き止めて）おさえた|42:彼女を|43:引き止めて|46:四角|50:丈夫な|64:はし|80:どろりとした|86:それを|90:洗剤|97:〜で|105:それを|106:中へ|111:結婚式の|116:〜の中に|119:〜の	122,123:〜の中の1つ
2-165	0:〜に|5:（太陽が）しずんだ|10:まだ|19:細い|21:〜のある|23:糸|25:それ|31:（疑問の文を作る）|33:つける|35:それ|36:〜するために|43:横たわっていた|44:〜に|53:〜のそばに|63:〜に|70:（〜が）あった|76:作られた|77:〜で（できた）|79:〜の間|80:40|87:1ぴきの|88:年をとった|90:その|93:つかまえた|94:それを|96:それを|100:〜まで|112:切る部分|121:釣り糸|122:何	84,85:あきらめて|103,104:〜を取り出した
2-166	0:1人の|1:1人の|5:〜の|6:昔の|25:書いた字|27:分厚い|34:〜するために|36:〜に|50:〜することで（に対して）|51:持つこと|56:〜された|57:閉じられた|59:とかした|66:その|69:それを|70:〜で|81:〜のある|83:〜の中に|85:側面|89:ぶつかった|90:それを|97:1人の|103:〜の中に|108:年をとった|111:それを|118:見せた	17,18:手で|73,74:とうとう|112,113:最初は
2-167	5:〜するための|6:取ってくる|15:〜に|21:〜の中に|25:（〜が）あった|32:もの|36:別のもの|61:その|75:持っていた（〜があった）|87:どれほど|94:親切な|106:それを|110:細い|111:穴|118:何を
2-168	4:ただ1つの|5:もの|7:持っていた（〜があった）|25:〜をこめて|30:1人の|34:革の|36:〜に|38:背中|39:持っていた（〜があった）|46:（ゾウの）きば|47:ある|50:当てた|70:〜に|100:〜にいた（あった）|101:〜の中に|104:〜を身につけて|114:〜の中に|123:しっかりと|124:はるかに|125:よい	21,22:〜を見た|26,27:まるで〜のように|56,57:〜を手放した|74,75:〜を見て|92,93:ある日
2-169	0:〜の間|1:9つの|4:〜へ|12:持っていた|14:井戸|16:1人の|21:それ|23:権利|24:〜する|26:中へ|29:それを|34:〜と|36:それは|39:両方|43:〜すること|44:（〜の）ままでいる|54:大事だ|56:〜と|62:〜と|66:別のもの|74:答える|75:〜のことで|76:それ|88:それを|89:全部|95:（時間や力が）かかった|103:正しいこと|109:〜された|110:全部|112:持っていた（〜があった）|116:井戸	6,7,8:何度も何度も|18,19:〜を求めた|63,64:おたがい|106,107:だれも〜ない
2-170	5:〜される|6:見られた|16:育った|20:（〜が）あった|22:議論して|32:それ（の上に）|33:全部|34:〜される|35:建てられた|39:なんという|44:命|45:両方|62:〜にいた（あった）|63:〜に|67:試験|68:（範囲に）ふくんだ|74:〜まで|75:沸騰するほど|79:持っていた（〜があった）|82:そこに|86:彼女|91:〜の中に|99:まとめて|102:1つ|106:（〜が）あった|107:みんな	17,18:夜に|23,24:何年も|57,58:〜の中の1つ|103,104:とうとう
2-171	10:柱|16:そこの|17:（〜が）あった|31:〜の中に|44:〜とともに|67:〜ということを|68:みんな|73:（〜に）かかっていた|74:〜にたよって|78:受けとられた|79:〜として|83:始まり|93:権利|94:〜する|95:運営する|98:地域|103:〜すること（を）|104:達成する|112:〜と	11,12:〜を支えて|57,58:〜のために働く|90,91:〜を求めた|117,118:〜を見る
2-172	0:最初に|5:〜の間|6:2|12:〜のことで|13:不足|24:年をとった|26:〜の|30:支配された|32:〜の向こう|37:持っていた（〜があった）|46:（閉じこめて）しっかりと|48:（〜が）あった|50:〜に対する|59:それ|60:1人の|62:1人の|65:まだ|66:1人の|73:彼|78:つらい|79:〜するのに|80:がまんする|91:全部|97:〜にいた（あった）|105:それら|110:〜と|111:去った|119:〜へ|121:〜される|122:言われている|123:〜だと|124:〜した|126:〜に|127:その	41,42:〜より多く|103,104:〜を見た
2-173	11:横切る|22:持っていた（〜があった）|27:ひどい|28:こと|30:彼|34:1人の|35:1人の|40:ある|62:明かり|65:〜を求めて|68:追いはらう|70:向こうへ|72:連れて行った|75:〜へ|83:11人の|86:そこに|87:飲んで|93:与えた|97:〜するための|98:隠れる|104:それは|111:彼|122:〜も	89,90:何年も|109,110:〜を後に残した
2-174	7:1人の|11:たった今|15:きびしい|16:起きて|17:〜に|18:4時|27:（〜だと）考えた|28:〜だと|36:〜で|37:力|44:〜された|45:必要とされた|52:何|55:〜について（の）|60:どこに|61:（疑問の文を作る）|66:持っていた（〜があった）|69:置かれた|77:自然のままの|80:〜で|81:元気|102:〜に|105:（〜が）あった|115:彼に|122:それを	42,43:〜より多く|47,48:〜を切りたおした|70,71,72:並んで|98,99:〜を置いた
2-175	0:〜に|9:〜される|10:試された|36:〜の中に|41:においをかぐ|46:彼のもの|49:それを|51:〜ということ|58:〜すること|61:〜すること|88:名前を言う|92:（〜が）あった|110:においに気づいた|120:試験官|123:それを|124:自分たちで	21,22:何年も|98,99:少しも
2-176	9:〜された|10:（〜と）呼ばれた|21:切れ端|30:しかた|31:それらは|32:〜された|43:（ものの）面|45:それ|56:（〜が）あった|59:〜にとって|75:〜された|76:された|79:〜について（の）|84:それら|85:〜なので|86:それらは|87:持っていた（〜があった）|95:〜に向かって|101:これ|103:必要とした|106:3つの|108:組み合わせた|114:〜と|115:1人の	66,67,68:〜に近づかなかった|117,118,119:朝に
2-177	3:1人の|15:その|17:分野|21:それほどの|26:どれほど|29:割れる|36:（たがいに）会って|45:欠いていた|51:別のもの|53:持っていた（〜があった）|58:〜にした|59:それを|60:もっと大変な|61:〜にとって|62:彼|64:持っていた（〜があった）|68:〜ごとに|72:変更|73:〜のほうへ|78:〜のそばで|88:彼|103:彼らに|105:中心|111:〜ということ|125:（let goで）放す|126:それを|127:放す	39,40:〜しなければならなかった|86,87:まわりじゅうに
2-178	0:1人の|1:人|7:書きとめて|22:（〜が）あった|41:持っていた（〜があった）|46:〜するために|49:そこに|50:みんな|51:〜された|52:保たれた|53:（〜の状態）で|65:どれほど|69:こわれる|74:〜するために|75:〜してもらう|77:事がら|82:〜に|96:彼女|100:（beenで）〜されて（いた）|103:その|106:鳴らした|110:〜までに|116:〜までに	28,29:毎日|71,72:〜を求めた|78,79:〜を調べた|94,95:ちょうど〜のように|101,102:笑われた|119,120:〜に属した
2-179	10:彼女を|14:持っていた（〜があった）|47:〜するために|48:〜にする|59:何|66:私たち|74:〜ということ|86:それら|87:1人の|94:彼女|96:持っていた（〜があった）|105:中へ|107:〜ということ|111:〜に|112:開店の（夜）|117:〜に|128:〜していた	7,8:だれも〜ない|37,38,39:1つの|62,63,64,65:〜と関係がある|75,76:だれも〜ない
2-180	9:研究|10:〜と|15:（took partで）参加した|16:（take partで）参加|17:持っていた（〜があった）|25:決まった|33:最初に|40:それを|42:〜にした|43:彼らを|49:ぶつかり合って|50:〜にぶつかるように|53:〜のことで|55:〜までに|61:〜ごとに|69:ただ1つの|70:役割|71:〜の中に|74:〜すること|85:長|86:1人の|87:年をとった|93:中へ|94:〜を持って|103:〜と|105:温かい|108:みんな|110:（〜が）あった|118:書類	51,52:おたがい|79,80:だれも〜ない|114,115:〜しなければならなかった|123,124:少し
2-181	9:年をとった|11:〜と|33:育てること|41:大尉の|45:持っていた|50:1人の|54:1人の|55:訪問中の|58:〜すること（を）|62:彼らを|63:上品な|67:〜について|73:なんという|74:1人の|75:言い習わし|80:別のもの|84:人間の|85:〜に対して|87:力|88:〜するための|89:支配する|92:ただ1つの|95:〜するための|108:〜によりかかって|109:彼	20,21:少しも|82,83:〜を信じた|100,101,102:朝に|114,115:地球上の
2-182	5:〜で|8:〜と|12:遊んだ|13:そこに|20:〜するほど|21:〜にする|29:もの|32:うしろ|40:〜で|45:1つ|46:すっかり|49:〜の中に|53:（〜が）あった|58:〜（のうち）に|63:消えた|69:年をとった|74:持っていた（〜があった）|76:〜の間|82:〜の|89:彼女|94:ゆれる|101:私は〜してしまった|103:道に迷って|104:〜の|114:かなり|115:好きだ|116:それ|125:毎〜|127:〜を持って	77,78:毎年
2-183	2:見本市|4:持っていた（〜があった）|8:おおわれた|19:1つ|29:うしろ|34:〜と|37:持っていた（〜があった）|40:行|45:持っていた（〜があった）|56:彼女|60:〜について|68:（ものの）面|79:〜へ|81:決めて|83:多くの|84:考えること|89:線路|91:止めた|94:みんな|99:けがをして|100:〜として|114:（beenで）〜されて（いた）|116:〜に|126:〜される	15,16:〜のいくつか|96,97:だれも〜ない|102,103:〜のために
2-184	1:年をとった|4:1人の|10:越えた|16:〜と|19:〜にいた（あった）|20:〜に|28:それ|39:すぐれた|44:1頭の|47:〜で|51:彼に|59:考えた|63:〜へ|73:〜するために|74:〜させる|78:向こうへ|80:持っていた（〜があった）|92:年をとった|94:言った|97:（〜が）ある|100:〜のための|101:私|108:番をする|111:〜に|114:もらう|118:支払われる|121:年をとった	116,117:少し|122,123:毎月
2-185	0:1人の|3:〜へ|7:みんな|13:〜する（ように）|16:言った|17:彼に|19:〜される|21:書かれた|24:〜について（の）|28:〜するのに|37:入った|39:それら|44:〜も|45:（病気に）かかって|47:もの|57:方向|71:その|78:〜する|81:それ|87:もの|91:〜される|92:された|93:毎〜|100:1人の|101:背の高い|105:あなたを|106:押しつぶして|111:缶|118:こんなに|119:休まった	79,80:〜と（関係する）|98,99:学校で
2-186	0:〜するために|4:ことば|7:〜の中に|8:それ|10:中へ|11:深く|12:〜のように|17:9つの|23:それ|27:年をとった|29:圧力|30:〜に|31:彼女|32:〜するように|33:（離れるように）去る|36:権力|42:心をつかんだ|43:彼らを|49:〜で|51:全部|55:〜の下に|61:1人の|65:〜する（ように）|66:それを|67:取り入れて|68:それを|78:11人|84:勝って|85:〜に対して|95:彼女を|96:〜のことで|97:それ|101:〜の中に|107:〜を表す|117:それを|118:作り上げて|120:〜するために|121:喜ばせる|122:彼女を	21,22:〜の全部|24,25:最初は|59,60:〜に属する|72,73,74:〜の数|80,81:毎年
2-187	4:1人の|6:〜を身につけて|9:出会って|15:心臓|16:〜させて|18:打つ|20:〜と|24:あなたは〜した|29:それを|33:何|37:私に|38:もっと多くの|40:それ|45:けがをして|47:走ること|52:それを|58:おさえて|59:それを|60:おさえて|63:その|67:彼に|70:〜と|80:彼らに|81:あなたは〜にいる|85:〜して（うれしいなど）|86:あなたを|89:というのは〜だから|92:〜を求めて|93:もっと多くの|98:〜していた|104:彼女|107:彼女に|112:〜するように|122:持っていた
2-188	5:最初に|6:〜されて|7:歌われた|8:そこに|14:のびて|19:それ|23:〜すること（を）|45:それを|48:下|49:〜するために|51:番兵|53:向ける|56:（目を）そらして|57:40人の|60:〜すること（を）|64:眠り|66:もたらした|67:それを|68:引き起こして|69:1人の|78:中へ|85:難しい|87:〜するのに|98:〜すること（を）|101:〜に|105:それを|107:彼|115:受け入れる|116:いいえ|118:〜された	15,16,17:ずっと|36,37:〜を通りぬける
2-189	3:1人の|5:操作していた|10:〜のある（〜を持つ）|16:〜の|23:〜について|30:それを|32:知っていること|42:支払うこと|46:けがをして|56:2人の|65:持っていた（〜があった）|69:先のことを|73:〜にして|81:〜のそばに|84:その|94:（動かないように）支えた|95:それを|96:おさえて|98:〜するために|105:それを|106:なんという|112:もの|121:〜ということ|124:〜した	100,101:ありがとう
2-190	4:ゆくえ不明の|7:画像|8:〜に|12:持っていた（〜があった）|22:四角い|26:（疑問の文を作る）|29:いいえ|35:〜に|38:〜するために|39:案内する|48:毎〜|49:秒|54:どれほど|56:感じられた|69:続いた|71:持っていた（〜があった）|75:〜するための|81:どれほど|82:寒い|88:うばった|95:もの|98:作られた|105:それ|112:押す|123:〜と	17,18:〜を見た|73,74:少しも
2-191	0:〜すること|2:切る|3:一度|5:〜すること|7:どれほど|24:もの|25:見分ける|26:どの|28:どれ|29:何が|32:何が|33:〜にする|34:それを|35:いす|37:（よく）〜した|39:それを|42:〜を|45:それを|47:それを|49:〜の中に|59:たとえば|60:何|61:（疑問の文を作る）|65:それを|70:〜ということ|79:（違いを）生む|86:すっかり|92:その|95:〜に対して|96:それ|105:それを|116:ひっくり返した|117:それを|118:ひっくり返して|121:それ	66,67:すわる|90,91:〜しなければならなかった|106,107:とうとう
2-192	0:5人の|2:持っていた（〜があった）|5:〜するための|31:回る|32:〜を中心に|41:だから|48:〜へ|49:あなた|59:〜と|69:切られた|73:〜のある|74:6つの|75:四角い|76:面|77:〜の中に|78:それ|79:すきとおって|80:〜のように|91:年をとった|92:ギリシャの|97:文字|99:すべて|100:それは|103:〜するべき|106:（写真や記録を）とった|114:〜された|115:見つけられた|121:5人|122:入る	12,13:〜したかった|26,27:〜を指さした
2-193	6:交わる|17:はり出された|22:〜に|24:うら側|28:〜すること（を）|44:休み|54:〜される|55:読まれた|59:〜させた|65:〜と|67:何|68:（疑問の文を作る）|76:別のもの|87:組み合わせた|89:全部|92:30の|96:順番|98:A（文字）|99:〜まで|102:売れた|111:その|113:だれが|123:権利|124:〜する|126:それを	31,32:ある日|34,35:〜を抜かした|103,104:〜より多く
2-194	1:年をとった|5:6つの|9:〜のある|13:〜まで|21:一面に|29:1人の|38:それ|40:飲み物|48:〜にする|51:だから|54:（競走の）終わり|57:（手をふって）断った|58:（追いはらうように）向こうへ|63:〜で|72:飲み物|75:もの|77:〜の状態にしておく|82:〜にとって|83:彼|84:〜も|85:競走|87:いったん|92:やめる|94:もう|98:その|101:（トランプを）した|104:持っていた（〜があった）|105:3枚の|106:キング|112:トランプの札|113:〜のある|118:それ|120:もう	35,36,37:〜をほこりに思った|66,67:〜を求めた|108,109:〜を置いた
2-195	1:電話をかけた|3:警察署|4:おそくに|12:（録音）テープ|13:〜の中に|21:〜に|23:〜のある|25:パンクした|29:〜していた|30:（床を）みがいて|41:〜と引きかえに|42:それ|46:だれが|52:〜のある|61:1人の|64:全部|71:そこに|72:どこででも|80:おおわれた|84:〜と|96:（たとえ〜でも）|100:1人の|104:そこに|107:テープ|113:1人の|124:〜するように	5,6:夜に|33,34:（電話）に出た
2-196	1:（競技を）した|3:競技|8:〜と|20:木の実|23:〜に|28:〜も|31:持っていた（〜があった）|33:〜のある|36:（音楽の）音|38:何より（いちばん）|43:ラッパ|45:2人の|47:1人の|49:奏者|59:切れた|61:（〜が）あった|68:〜にする|72:〜していた|73:煙を出して|80:残った|92:〜のある|94:押し入った|95:〜を通りぬけて|102:〜に対して|105:（held outで）さし出した|111:1人の|116:彼女を|117:横になった|118:横に
2-197	6:〜と|20:〜の間|23:その|26:干上がらせた|27:すっかり|29:井戸|30:〜の|36:ちょうど|37:〜のように|42:〜を求めて|48:飲み物|63:それが|64:〜するつもりだ|65:〜すること（を）|66:従う|72:〜するために|73:助ける|85:そこに|91:それ|93:（〜するように）言った|94:私たちに|95:〜するように|96:やめる|101:（薬を）かけた|106:〜するとすぐ|115:育った|118:〜で|123:（天気を表す）|125:〜の間	89,90:〜を求める|109,110:（考え・武器）を取り上げた|121,122:少しも
2-198	8:〜するために|9:しまっておく|11:中へ|12:〜の中に|18:〜と|21:コンピューター|23:〜と|27:〜のある|29:〜と|32:（〜が）あった|35:1人の|37:手引き|55:持っていた（〜があった）|57:〜と|60:もの|62:2つ|65:いっしょに働く|70:それ|71:〜で|79:こと|97:数字|100:〜まで|108:そこに|115:〜のある（〜を持つ）|120:それらは|121:置いてある|124:すぐ|125:〜のそばに|130:働く	91,92:〜を見る|109,110:一日中
2-199	1:車で走った|2:〜に沿って|11:〜の中に|19:2|28:1人の|31:中古の|35:よくない|56:〜すること（を）|57:〜を通りぬけて|61:〜ずつ|70:1人の|72:1人の|74:〜していた|75:出して|80:〜することで（に対して）|81:つるすこと|84:〜のそばに|90:持って行く|91:それを|95:向けた|96:それを|97:〜するように|100:〜に面していた|105:持っていた（〜があった）|115:〜で|124:過ごした	113,114:家に帰った
2-200	6:〜の|13:〜のある|21:〜に|26:1人の|28:（食事を）とって|29:6つの|33:ある|36:（倒して）落とした|37:たおして|39:飲み物|41:〜で|47:〜のある|49:〜と|54:のびて|57:〜へ|63:それ|66:考えた|70:もの|72:（まわりを）回る|76:進んだ|80:気体|82:何より（いちばん）|83:〜にいた（あった）|84:〜の中に|87:（外へ）出る|96:どの|97:秒|101:失われた|106:けがをして|109:横たわっていた|114:〜と|115:軽い|116:〜のように|124:〜と|125:彼女	61,62:〜を見た|94,95:爆発する|103,104:だれも〜ない
2-201	5:〜のある|8:〜と|11:〜の間|15:〜と|20:それを|23:（落書きを）した|24:〜に|32:〜へ|41:悪い人たち|46:〜おじさん|49:1人の|53:1人の|56:気にする|58:言った|59:私に|60:〜するように|74:〜のための|84:背中|87:〜と同じくらい|88:軽い|93:中へ|95:1人の|97:〜のある（〜を持つ）|101:自転車の|105:それを|112:彼に|117:最初に	67,68:〜を身につけた|120,121:それから
3-1	4:暑い|5:この前の|12:持っていた（〜があった）|15:〜も|27:痛んだ|31:だから|33:連れて行った|45:開ける|49:さし出す|54:私|56:1人の|58:ころんだ|59:〜に|64:痛めた|68:持っていた（〜があった）|73:すぐ|88:だから	1,2:目を覚ました|21,22:〜のために|52,53:〜のとなりに
3-2	2:3つの|3:〜切れ|6:この前の|11:持っていた（〜があった）|14:〜していた|17:（〜という）状態で|29:〜していた|36:（〜が）あった|41:ぶつかった|47:1人の|49:持っていた（〜があった）|51:切り傷|52:〜に|54:すぐ|60:〜していた|74:〜（のうち）に|79:連れて行った	8,9:それから|15,16:ベッドで|42,43:おたがい|68,69:〜を求めた
3-3	2:つらい|3:〜にとって|4:私|10:〜につき|16:だから|21:それらは|22:開く|26:（〜に）変わる|34:〜に|37:それらは|40:（とても…）なので|53:〜も|62:〜へ|68:この前の|69:回|88:考える|89:そう	18,19,20:何度も何度も|30,31:〜のように見える|42,43:〜したい|46,47:一日中|79,80:今度は
3-4	7:施設|13:4|17:持っていた（〜があった）|19:この前の|27:取り出した|30:もの|32:〜から|40:それ|45:だから|52:あちこち|53:（〜の状態）で|56:何が|67:（とても…）なので|71:それを|72:いいえ|78:（病気に）うつる|79:それを|83:傷つけた|85:〜も|86:だから
3-5	3:1人の|40:〜するために|42:それを|47:（打ち消しの文を作る）|50:〜に|51:私たち|54:〜にいる（ある）|55:〜の中に|59:最初に|65:〜と|75:〜にする|80:だから|81:それらは|83:折れる	13,14:〜を見る|22,23:〜の一部|31,32:〜したい|87,88:毎日
3-6	31:回る|32:〜に|46:回った|48:回った|51:〜（のうち）に|52:1|55:（ぐるぐる）回った|56:ぐるりと|58:ぐるりと|77:私に|81:飲む	9,10:少しも|13,14:〜がなくて|41,42:〜がなくて|64,65:〜しそうで
3-7	1:〜で|3:（時間や力が）かかった|8:〜へ|9:（New Yorkで）ニューヨーク|12:持っていた（〜があった）|21:〜と|31:広まった|33:1人の|36:別の人|38:10人の|46:だから|49:（〜という）状態で|52:〜するための|60:〜で|65:〜と|85:持っていた（〜があった）|86:〜も	16,17:〜がなくて|44,45:ベッドで|50,51:だれも〜ない|53,54:〜と話す|80,81:〜にほほえみかけた
3-8	26:〜と|34:〜に|44:切り傷|53:当たった|55:〜に|60:心臓|68:生きた|69:〜の間|70:50の|71:もう|81:もう一方の|88:あなたを|92:受け入れる	0,1:〜を見る|10,11:〜がなくて|16,17:少しも
3-9	3:1人の|36:止まる|40:（〜の）途中まで|44:開ける|51:次に|53:それを|54:強く|65:〜に|69:それ|72:それは|77:（とても…）なので|82:やめる|88:強い|92:戦い|93:〜での	48,49:〜を見る
3-10	3:寒い|8:家へ|31:身につけて|38:1人の|40:〜している|43:（〜が）ある|44:1人の|55:身につけて|57:だき上げる|62:〜の中に|70:それを|72:彼|77:〜と|82:寒い	19,20,21:一度に|52,53:〜がなくて
3-11	1:料理する|9:年をとった|32:皮|43:入れる|45:〜の中に|50:〜の間|61:ぐるぐると|63:ぐるりと	27,28:〜を取り外す
3-12	2:1人の|17:私たち|24:〜から|28:それを|35:それを|43:私たち|45:外側|48:（とても…）なので|50:割れる|56:それを|57:〜に|73:（〜が）ある|77:〜のある（〜を持つ）|84:〜のある|87:背中|89:とった|91:自分で|100:〜も	29,30:今朝|41,42:〜のそれぞれ
3-13	0:〜に|3:〜まで|13:〜のある（〜を持つ）|15:テーブル|25:〜のある|37:もの|43:〜される|44:作られた|54:好きだ|63:（打ち消しの文を作る）|67:だから|69:食べる|72:作られた|77:〜の入った|80:中に|83:最後|85:食べる|87:〜される|88:作られた|94:〜と同じくらい|102:すばらしい|103:〜に|105:暑い
3-14	4:〜へ|6:〜するために|11:〜するための|24:それを|30:どんな|39:食べてみる|40:いくらか|42:いいえ|46:（味が）こい|48:ごめん|56:だから|65:（〜が）ある|72:〜と|78:それを|82:開ける|87:6つの	28,29:上に|58,59:〜をさがす|75,76:だれも〜ない|79,80:何年も
3-15	5:（〜が）あった|8:〜の中に|15:〜へ|18:〜のある|20:〜の中に|26:家へ|31:〜の中に|34:〜と|43:それほど|45:そのとき|46:だから|55:1つ|56:それを|57:（水が）止まって|65:私に|83:コップ|88:それを|90:途中まで	11,12:毎朝|69,70:終わる
3-16	4:〜のある|5:30の|15:〜と|25:〜に|30:〜の中に|33:〜と|44:（〜が）ある|46:〜と|49:（〜に）なる|55:〜に|59:それらは|60:咲く|67:引き抜く|68:1つ|78:〜にいた（あった）|85:連れて行く|89:〜の|95:おどる	11,12:〜のような|82,83:夜に
3-17	0:〜の間|1:この|2:2|7:〜した|10:暑い|12:はく|13:だから|22:そで|24:電動の|25:回る|40:〜と|42:何|44:これは|56:離れて|57:それを|62:それを|63:〜の間|70:置いていく|80:入れる|81:それを|82:〜の中に|84:〜にある|88:する|89:それを|98:その	20,21:〜がなくて
3-18	11:〜される|12:こわれて|14:それを|19:〜と同じくらい|30:〜の|39:打つ|48:中へ|61:〜と|63:〜と|66:それ|68:〜ずつ|76:〜から|79:最初に|83:私たち|84:（疑問の文を作る）|86:2人は|88:（there といっしょに）中で|89:そこに	71,72:〜しなければならない|81,82:〜を見る
3-19	1:兄|14:最初に|24:（どうしても）〜しない|27:次に|33:もの|34:〜と|40:入れる|46:動く|51:それを|55:入れた|56:それを|57:〜の中に|61:それを|64:ぐるりと|69:〜と|74:それを|82:（〜に）着く|86:〜で|88:〜に|94:おそくに	11,12,13:朝に|25,26:外れる|37,38:〜を通りぬける|48,49:〜したい
3-20	0:〜に|3:手伝う|5:〜を|15:それらは|29:しまう|31:向こうへ|34:きれいにする|42:はずして|43:〜した後で|47:それを|50:〜に|65:私|79:〜のある|89:それを	22,23:半分に|25,26:半分に|53,54,55:夕方に
3-21	9:背もたれ|14:私|19:細い|23:6つの|25:だから|38:（上まで）しめて|45:寒い|47:開いて|59:最初に|63:（〜に）なる|64:けがをして|74:〜と|85:だから|90:私|95:1人の	7,8:〜がなくて|61,62:〜してはいけない|68,69:〜を身につける|93,94:〜のように見える
3-22	1:姉|2:〜している|3:行くところで|4:〜へ|7:〜のある|10:〜と|24:〜と|27:だから|36:〜のある|39:〜と|60:〜についた|72:（〜が）ある|75:〜の中に|76:それ|77:だから|81:（値段を）引いて|82:券|84:〜から|98:その	14,15:〜を身につける|25,26:少しの|52,53:〜を見る
3-23	3:〜にいる（ある）|4:〜に|12:それを|16:〜と|19:置く|22:〜の中に|29:20の|37:〜と|38:きれいにする|46:しまっておく|54:紙|55:〜と同じくらい|63:それを|73:〜の中に|76:（疑問の文を作る）|90:それを|93:これ	82,83:〜より多く
3-24	1:大好きだ|2:生活|8:〜の中に|13:〜にいる（ある）|14:〜に|27:〜に|28:すぐ|39:〜のある（〜を持つ）|51:〜と|56:〜の中の|58:高く|59:〜の中に|68:（〜が）ある|70:〜の中に|77:〜のそばを|80:〜と|90:1人の	22,23:一晩中|25,26:起きる|88,89:〜のように見える
3-25	14:〜のある|18:しま|20:〜の中に|26:〜を通りぬけて|32:自由に動き回る|33:どこでも|35:好きだ|47:高く|49:〜から|52:〜の中に|59:〜へ|61:〜するために|67:10の|68:ほかの鳥|72:〜の中に|87:それを|89:持っていた（〜があった）|96:1つ|101:始まった|105:5ひき	2,3:〜を見た|24,25:外を見た|30,31:〜したい|102,103:雨が降ること
3-26	4:〜している|5:変わって|7:毎〜|10:もっと暑い|26:生む|32:〜にとって|33:私たち|44:やめる|45:燃やすこと|51:〜も|55:袋|57:それらは|68:〜される|69:残って|70:〜に|73:何|83:陸地|85:私たち	66,67:2、3の
3-27	0:〜に|4:〜へ|32:〜の|54:それ|55:動かした|58:中心|67:〜につき|73:もっと速い	9,10,11,12:世界中で|19,20,21:たくさんの|37,38:電車で|40,41:〜しなければならなかった|79,80,81:〜から出て来た|84,85:それから
3-28	1:好きだ|5:何（で）|14:〜するための|15:確かめる|16:〜かどうか|22:入れる|26:〜の中に|28:〜と|35:その|40:それを|41:〜するために|42:生きる|45:それを|46:中へ|52:フォックス（人の名前）|61:〜まで|68:玉|71:〜で|78:ぶつかる|80:つぼ|85:土|88:〜するために|94:つぼ|95:〜の上をすべって|102:〜に|110:（there といっしょに）中で|111:そこに	7,8,9:〜でできている|74,75,76:上下に
3-29	2:1人の|5:〜に|8:〜と|11:宇宙|13:〜している|17:どれほど|28:〜と|30:〜の中に|31:それ|36:（〜が）ある|39:どんなに〜でも|40:遠く（に）|45:（〜が）ある|46:〜も|51:速い|54:向きを変える|57:〜するための|59:さもないと|60:それらは|62:ぶつかる|63:彼女を|67:着陸する|68:〜に|85:〜に|87:もう一方の|90:（〜が）ある|94:そこに|97:それを	64,65:ある日|74,75:〜がなくて
3-30	2:〜に|7:〜と|14:もの|15:以前に|17:〜の|23:〜すること（を）|24:〜をこえて|30:（上へ）上がった|32:1|34:〜（のうち）に|47:〜まで|48:〜まで|53:おそった|63:（リーンと）鳴る|64:（リーンと）鳴る|65:これは|73:行動する|80:始まった|82:みんな|83:出た|89:〜へ
3-31	17:3つの|19:〜された|23:そこに|24:〜として|25:1人の|26:〜するために|34:〜と|42:全部|58:ある|60:1人の|63:〜すること（を）|70:〜の中に|71:それ|74:ほかの人の|85:（時を）過ごした	27,28:〜のために働く|93,94:もどって来た
3-32	2:1人の|9:1人の|10:年をとった|12:〜を身につけて|16:〜にいた（あった）|17:〜の中に|29:それを|37:そう|40:1人の|46:よく|55:〜された|56:送られた|57:〜へ|58:〜の間|64:〜に|82:1人の|91:〜のことで|92:彼|98:その	5,6,7:〜の前で|51,52,53:結局|96,97:家に帰った
3-33	2:1人の|4:デザインする|8:1人の|10:〜のある（〜を持つ）|16:彼女を|20:（試験を）受ける|22:〜のある|23:50の|25:1人の|37:それは|41:みんな|42:従う|51:1人の|54:（絵を）かくこと|72:〜で|84:これは|89:〜に違反して	18,19:〜しなければならなかった|28,29:〜を見た|64,65:毎月|66,67:ある日|76,77:〜のように見えた
3-34	1:働く|6:〜のある（〜を持つ）|9:6人の|12:開く|13:〜に|14:10時|20:1人の|22:中へ|23:〜するために|31:私に|37:（疑問の文を作る）|52:持っていた（〜があった）|58:〜の中に|63:袋|64:〜の入った|66:個|67:〜の中に|74:〜と|79:無料で|96:親切な|100:だから|113:〜足（2つで1組）	15,16,17:朝に|18,19:ある日
3-35	17:中へ|22:〜につき|30:〜と|40:〜に|47:〜と|51:〜も|52:だから|56:残った|57:〜に|58:彼|66:一生けんめいに|70:速い|82:〜のある|86:〜と|87:3つの|91:無料の|97:〜の	7,8:去年|9,10:最初は|33,34:〜しなければならなかった|45,46:毎月|77,78:たくさん
3-36	1:ヒル（人の名前）|3:1人の|7:計画する|12:出発する|14:〜に|15:9時|18:（時間が）かかる|35:速い|40:（出口に）進む|42:〜に|44:左|51:（〜が）ある|52:そこに|55:それを|56:〜の間|60:返す|61:それを|65:8人の|70:（乗り物に）乗る|72:〜のある|73:10の|81:（値段を）引いて|94:見せる|99:〜のある（〜を持つ）	21,22,23:空中で
3-37	2:好きだ|13:〜で|27:この前の|30:持っていた（〜があった）|32:〜するための|35:〜のある|38:〜と|42:（〜が）あった|47:だから|49:ただ1つの|51:移動|55:〜のある|63:それを|69:〜のある|77:私たち|95:〜と|97:弟の|98:おなか	82,83:〜がなくて|85,86:少しも|87,88:夜に
3-38	2:1人の|5:〜で|12:〜と|19:〜と|25:出発する|26:〜に|27:2時|37:〜される|45:〜を過ぎて|46:1時|52:どの|55:左|57:右|65:そこに|70:もの|72:もっと|79:信号|82:だから|90:〜と|97:私たち|98:（中に）入る|99:中へ	21,22,23:ずっと|50,51:降りる|94,95,96:〜の前で
3-39	8:全部|23:〜を求めて|28:さがす|29:あちこちを|34:知る|35:何を|44:それを|63:ベイ（人の名前）|86:3つの|93:〜にいる（ある）	32,33:〜したい|46,47:こちらへ|57,58:〜の中の1つ|65,66:〜のしかた
3-40	3:〜まで|6:〜している|7:勉強して|17:文字|21:（〜が）ある|48:もの|58:いちばん多く|62:（疑問の文を作る）|64:それを|71:（〜が）ある|74:〜にあたる|75:それ|77:ちょうど（それ）|78:もの|86:〜のことで	28,29:ずっと昔に|43,44:毎日|84,85:ありがとう
3-41	2:1人の|17:約|24:文字|35:1人の|37:〜の|45:働く|49:そこに|50:40|55:教えること|65:1人の|72:そこに|73:〜に|76:（〜が）あった|82:1人の|87:〜かどうか|99:彼女|100:〜といっしょに|101:彼
3-42	3:〜に|14:（〜が）あった|23:〜と|27:それ|52:（〜が）あった|57:その|65:〜の中の|72:兄|73:それを|77:もの|83:〜を使って|85:だれでも使える	43,44:〜を見た
3-43	1:〜にいる（ある）|2:〜の中に|6:〜のある|12:〜で|15:たたく|22:40人の|30:（とても…）なので|34:それを|53:〜の|58:〜と|61:もう|73:けがをした|75:もう一方|81:〜に|84:（ぎりぎりの）時|88:（明かりが）消える|89:（明かりが）消えて|93:〜の中に|95:暗やみ	35,36:家で|56,57:立ち上がる
3-44	10:1人の|18:〜へ|22:〜のある|25:〜と|29:そこに|33:こと|37:（ひざを）ついた|46:〜を求めて|50:引きぬいた|54:〜から|63:その|68:〜してもよい|70:それを|77:1人の|78:〜を身につけて|84:それ|85:〜といっしょに|100:彼らを|101:〜しますように	58,59:〜を切り落とした|66,67:だれも〜ない
3-45	0:2|13:〜を求めて|22:〜のある（〜を持つ）|34:左|35:右|36:左|37:右|51:〜するための|65:持っていた（〜があった）|86:その|89:それを|93:〜と	15,16:〜したい|38,39:とうとう
3-46	5:開く|8:〜のある|9:16の|14:（会議を）する|20:それ|21:だれが|25:だれが|37:〜にする|38:それを|40:2|55:1人の|58:〜が|74:番号|75:1つ|77:みんな|87:（〜が）ある|95:〜するのに	27,28:立ち上がる|30,31:〜に話す|45,46,47:〜しませんか|69,70:去年
3-47	4:私たちに|12:考える|13:〜について|23:〜の間|32:〜のある|33:10の|37:4人|39:私たち|55:最初に|58:〜と同じくらい|67:1位の|68:（first placeで）1位|76:〜へ|86:（サーフィンの）ボード|89:〜に|91:日なた|98:一面に|99:一面に	20,21:毎朝|41,42,43:次々に
3-48	3:1人の|9:以前に|11:作品|12:仕上げた|17:1人の|20:〜のある（〜を持つ）|22:〜と|26:だから|31:考える|33:1人の|35:何|38:〜かける|54:それを|55:（〜自身の力）で|81:〜に向かって|82:彼|94:（とても…）なので	49,50:すぐに|56,57:〜がなくて
3-49	10:最も偉大な|13:時代|27:話す|28:〜と|30:〜の|32:〜（のうち）に|41:〜で|46:使い道|49:〜の|51:生活|52:〜している|53:大きくなって|62:もの|66:〜の|69:〜にいる（ある）|73:それは|90:〜を（かける）	3,4,5,6:世界中で|67,68:去年|87,88:〜しなければならない
3-50	1:泊まった|2:〜に|8:〜の中に|14:においに気づいた|16:〜と|23:〜のある|26:〜の中に|27:それ|28:〜にいた（あった）|29:〜の状態で|36:〜するための|38:1|39:1|46:（打ち消しの文を作る）|48:開く|53:（疑問の文を作る）|55:〜に|57:とき|58:〜の|69:〜の中に|80:それ|90:錠|94:〜のある|96:〜と	11,12:夜に|32,33:〜を取り出した|83,84,85:次の日
3-51	1:（〜が）ある|4:〜の|15:せき止めている|23:流れ落ちる|31:十分な（量）|32:〜にとって|33:1人の|41:〜と|49:〜と|50:石油|58:そこに|63:だから|65:文字|71:別のもの|73:入れる|76:〜の中に|80:それを|81:だから|84:開ける|85:それを|95:それを|97:（Oh noで）大変だ|102:どこに|103:（疑問の文を作る）	37,38:〜をつける|46,47:〜よりよい|52,53:〜したい|87,88,89:〜から出て来る
3-52	0:ある|7:〜するために|12:〜された|13:いっぱいにされた|18:〜するために|29:（〜が）あった|30:〜の中に|35:ぐるりと|42:中へ|44:（〜に）見える|55:〜するための|61:それらの|68:それを|72:〜と同じくらい|80:（とても…）なので|92:（〜自身の力）で|99:私	3,4:〜を身につける|47,48:去年|84,85:〜を見る|93,94:〜がなくて|97,98:〜を笑った
3-53	6:みんな|11:それを|14:〜のそばに|25:（とても…）なので|42:私|49:彼|52:〜へ|53:彼|74:よく|85:覚えている|90:〜と	2,3:〜がなくて|19,20:一日中|39,40,41:〜を気の毒に思う|46,47,48:〜を尊敬した|78,79,80:うそをついた
3-54	4:〜へ|7:〜するために|17:あなたを|18:〜するように|21:1人の|27:それは|36:持っていた（〜があった）|43:〜にいた（あった）|44:〜の状態で|49:1人の|51:〜にいた（あった）|52:そこに|65:持っていた（〜があった）|68:〜の中に|71:助ける|101:〜の中に|104:その|107:食べた|111:〜で|113:〜と	30,31:〜したかった|57,58:少しも|90,91:〜を見る
3-55	3:閉鎖された|4:〜と|13:〜の間|20:〜にとって|24:（〜が）あった|25:〜の中に|29:それらは|30:流れた|31:〜をつたって|40:（打ち消しの文を作る）|45:〜にたよって|56:それ|58:去った|62:〜の中に|78:考えること|90:こと|93:〜に|101:働く|102:そこに|103:〜も	42,43:消える|67,68:〜しなければならなかった
3-56	2:〜へ|4:手品の|14:心臓|15:打つ|20:〜を通りぬけて|26:（疑問の文を作る）|29:それ|34:〜と|38:指さす|39:〜に向かって|40:私|45:動かして|64:〜と|73:それを|76:だれが|86:〜ということ|104:あなた	48,49,50:上下に
3-57	11:何|16:〜に出て|18:〜の|33:（〜が）あった|43:〜で|45:指輪|46:〜と|49:1人の|52:〜していた|55:それ|56:〜も|66:それを|71:1人の|74:2人|79:〜に|90:〜へ|96:それを|101:あなたを|104:なんという	14,15:ある日|21,22:〜から遠い|53,54:〜をさがして|93,94:もちろん
3-58	10:5人の|11:みんな|16:〜を通りぬけて|20:彼らを|22:うれしい|23:〜して（うれしいなど）|25:あなたを|30:おじぎで曲げる|34:1人の|38:する|39:それを|40:〜も|43:ぶつける|52:最初に|54:彼ら|58:私たち|64:生活|65:〜のある|69:〜と|72:キスする|73:〜に|82:〜の中に|94:する|95:それを|105:1人の	55,56:それから|62,63:〜のやり方|78,79:〜をぬいで
3-59	2:2|6:1人の|9:〜のある（〜を持つ）|13:〜に|16:持っていた（〜があった）|23:〜と引きかえに|32:彼らを|35:彼らを|36:1人の|40:1人の|41:〜の|48:〜を持つ|54:〜させる|59:〜をついて|71:〜に|78:みんな|109:彼ら	21,22:一日中|56,57:家に帰る|82,83:おたがい|90,91:今度は|98,99:とうとう|107,108:〜の全部
3-60	8:1つ|10:それ|11:以前に|16:〜のある|18:〜の|19:50の|27:〜と|31:給料|36:2倍|37:（〜倍）同じだけ|39:〜に対して|43:だから|51:〜するために|52:（〜を求めて）戦う|53:〜を求めて|55:給料|57:〜ということを|68:それを|76:〜も|95:彼らを|99:1人の|100:愛された|102:1人の|104:スター|106:持っていた（〜があった）	69,70,71:何度も何度も|109,110,111:インターネットで
3-61	3:見本市|4:〜といっしょに|14:（〜が）ある|17:内側|21:ほかのもの|24:〜をこえて|29:〜される|30:作られた|33:約|36:どんな|38:〜にいる（ある）|39:〜の中に|40:それ|45:1人の|55:始まった|62:（いろいろな人が）混ざった|70:〜の中に|71:それ|76:1人は|79:〜で|82:〜と|83:もう1人|92:〜される|95:だから|97:中へ|100:あなた	77,78:成長した|89,90:〜を信じる|93,94:仲間外れにされる|98,99:〜の全部
3-62	8:階|9:すぐ|12:3階|16:〜に|19:もう|22:（〜が）ある|33:番号|37:（〜が）ある|51:次のもの|52:すぐ|56:〜のある|60:〜に|67:もの|69:それ|78:そこに|87:歩くこと|92:始まり|93:〜まで	79,80:〜より多く
3-63	5:1回|6:〜につき|9:それが|10:始まった|16:道|26:始まり|29:（競走の）終わり|32:つまり|37:より多い量|38:〜と|40:（〜より）少ない量|44:はし|45:〜まで|46:はし|49:2|51:だから|54:みんな|61:〜といっしょに|67:私|71:通りかかる|79:12人|85:追いこす|86:1人|87:もう|88:だから|92:〜にいる（ある）|93:そこに|95:10の|96:歩|97:〜するために	57,58:去年|64,65,66:〜の前で|99,100:それから|103,104:外れる
3-64	12:それを|13:〜するために|14:〜にする|15:それを|17:この前の|26:クラス|27:10の|34:それ|39:〜枚|45:つまり|49:〜と同じくらい|55:それは|61:〜するほど|73:〜までに|76:1|77:〜へ|78:2|79:だから|86:〜と|87:うしろ|96:回	2,3:〜を捨てる|4,5,6:たくさんの|10,11:〜したい|66,67:毎年|68,69,70:ますます多く
3-65	1:〜している|5:〜の中に|8:それは|12:〜にとって|17:そこに|20:1ぴき|21:2|27:〜のある|33:それ|40:〜にとって|65:知らせる|104:〜と	53,54,55:〜から出て来る
3-66	8:それを|10:彼女|18:〜まで|19:〜まで|22:〜と|28:（〜自身の力）で|29:（〜という）状態で|32:〜するための|33:助ける|34:あなたを|38:〜まで|42:2|44:遠い|46:遠い|47:〜にとって|48:あなた|50:その|61:〜も|64:それらの|81:〜に|84:〜するように|101:1人の	11,12:毎朝|14,15:〜を身につける|30,31:だれも〜ない|59,60:雨が降ることに（なりそうで）|62,63:〜を見る
3-67	1:横たわっていた|6:〜の中に|10:〜から|12:日なた|25:大きく|32:ストロー|39:〜するために|52:ころぶ|60:〜と|68:助けて|84:だから|87:中へ	82,83:遠くに
3-68	1:（〜が）あった|4:〜のある（〜を持つ）|8:それ|14:そこに|17:それ|19:1人の|21:〜に|30:〜するための|42:それを|48:それ|53:〜のある|64:〜ということに|67:それを|75:私に|89:（打ち消しの文を作る）|92:それ	6,7:まわりじゅうに|38,39:だれも〜ない|58,59:少しも|78,79:少しの|83,84:見上げる
3-69	4:グレー（人の名前）|11:こわす|26:私|29:読む|34:下の|41:（話し合いを）する|49:もう一方の|51:いいえ|55:これ|58:皮|68:話す|72:〜と|79:それを|81:それを|82:取って|92:それを|94:それ|100:彼女に	24,25:〜を聞く|62,63:〜よりよい|95,96:とうとう
3-70	1:持っていた（〜があった）|3:〜の点で|8:難しい|9:〜にとって|10:私|14:私に|16:何を|23:姉|26:最初に|27:読む|45:知る|50:見せた|51:私に|59:（話し合いを）した|65:それ|66:〜の間|69:何|72:何|73:（疑問の文を作る）|81:それを|86:親切な|96:背中|97:だから|99:（打ち消しの文を作る）|101:やめる	30,31:〜をさがす|38,39,40:たくさんの|43,44:〜したい|55,56,57:一歩ずつ|63,64:〜について話した
3-71	0:2人の|8:〜のある|19:何|24:2|27:それらは|37:〜すること|45:だから|50:持っていた（〜があった）|57:〜といっしょに|76:一生けんめいに|93:わかる|107:〜のことで|108:彼	13,14,15:並んで|77,78:毎晩|96,97,98:ずっと
3-72	10:そこの|13:〜のある|16:〜と|25:それを|26:より上手に|33:〜の|40:これは|43:すばらしい|45:機会|49:一度|51:〜ということ|54:〜へ|62:〜すること|66:（入学の）席|72:答える|82:始まり|83:〜まで|84:終わり|86:それを|96:〜に|97:5時|100:4時	1,2:〜したい|19,20:〜したい|63,64:〜を求める|77,78:〜しなければならない
3-73	7:〜といっしょに|10:〜に|11:3時|20:〜の間|24:〜に|25:2時|27:（眠りに）落ちる|29:だから|33:〜にいる（ある）|35:そこに|49:〜ということ|53:あまりに少ない|54:この前の|65:眠り|68:〜にとって|72:〜の中に|80:それを|87:これを|93:それを|94:以前に|96:眠り|99:〜と|105:2	13,14:〜を見る|59,60,61:次の日|84,85:よくなる|89,90:ずっと昔に
3-74	8:それ|10:〜の間|18:それ|21:（文の）行|22:だから|48:〜の中に|55:（とても…）なので|58:読む|76:〜の中に|85:（打ち消しの文を作る）|96:〜と|99:〜と	0,1:毎晩|6,7:〜を見る|34,35:それから
3-75	1:私たちに|13:〜のある|16:〜の中に|20:もの|24:全部|32:人|33:〜の前の|35:人|37:それを|47:（〜に）変わる|51:〜に|57:（〜が）あった|60:〜の間|64:（〜が）あった|72:（打ち消しの文を作る）|79:2|81:〜につき|89:〜させる|93:これは|97:（打ち消しの文を作る）|99:彼女を|100:以前に|107:彼女|110:それを	75,76:いくつの|84,85,86,87:世界中で
3-76	4:10人|8:美術|10:電話をした|11:この前の|13:〜するために|14:取っておく|16:席|17:1人の|18:〜を身につけて|23:そこに|50:〜に|53:だから|59:（〜が）ある|67:どの|68:もの|69:（疑問の文を作る）|71:どの|75:〜するのに|80:もの|87:見せる|88:それを|97:〜の中に|98:それ|101:すばらしい|104:（目を）そらす|107:（目を）そらして	93,94:〜を見る
3-77	6:ちょうど|11:（〜が）ある|15:〜のある|24:それを|28:道|30:それ|40:私たちに|52:どちら|53:（疑問の文を作る）|55:どちら|56:（疑問の文を作る）|58:好きだ|59:もっと|65:劇|69:〜のある|79:もの|82:これ|88:〜と|91:それ|92:〜の間|99:（眠りに）落ちる|112:すばらしい	33,34:〜の一部|42,43:ずっと昔に|89,90:〜をさがす|105,106:もちろん
3-78	6:〜で|22:〜に|24:次のもの|30:それを|36:以前に|40:そのとき|46:それを|51:（とても…）なので|55:やめる|63:みんな|65:〜に|70:輪|73:〜の中に|74:それ|81:〜に|86:（〜が）ある|88:5つの|90:行|94:愛する|105:〜にいる（ある）|106:〜といっしょに	76,77:〜のように見える
3-79	5:〜と|17:〜と|24:〜のある|27:〜と|28:ほとんど〜ない|35:〜の中に|36:それ|38:約|45:（New Yorkで）ニューヨーク|48:私たちに|52:〜へ|61:寒さ|64:つらい|65:〜にとって|66:たいていの|80:〜の|84:（〜が）あった|87:落ちること|99:命	9,10:〜について学ぶ|31,32,33:〜の数|93,94:〜に近い
3-80	0:〜に|15:〜と|22:〜された|23:残された|27:1人の|29:そのとき|32:（腕を）まわした|36:彼女|37:〜するために|38:彼女を|53:〜に|58:出会う|61:そこの|67:〜へ|70:警官|72:助ける|73:あなたを|75:1人の|77:どこに|80:どこに|84:それを|85:〜に|93:中へ|96:生きのびた	48,49:〜がなくて|62,63,64:〜でできていた
3-81	10:1人の|17:跡|23:〜に|26:だから|31:（〜が）あった|33:出口|48:（とがった）先|63:あきあきした|64:〜に|77:年をとった|81:彼|83:〜させる|95:（〜を）した|98:どちらも|103:それ|107:（〜が）あった|110:これ以上の	3,4:何年も|5,6:ある日|36,37:〜を置いた|70,71:〜したい|79,80:〜を見た|85,86:家に帰る|104,105:とうとう|108,109:〜がなくて
3-82	3:持っていた（〜があった）|8:こと|29:そこに|32:だから|35:〜へ|42:役|43:〜に|44:これ|46:〜すること|53:彼に|57:〜として|61:する|64:〜も|81:はなれた所に|82:10の|83:もう|85:〜（のうち）に|99:（賞を）取った	9,10:一日中|67,68:よくできた|79,80:少し
3-83	8:それを|21:だから|25:（たとえ〜でも）|26:だれで|31:（〜が）ある|42:2|44:〜と|49:働く|57:〜と|63:（〜が）あった|65:1人の|67:ころんだ|69:折った|72:だから|73:1人の|79:教える|80:彼らに|81:いつ|82:〜するべき|83:止まる|84:働くこと|92:得る|98:2|103:〜（のうち）に|104:1	60,61:去年|96,97:〜を拾った
3-84	7:〜の中に|15:〜にいる（ある）|21:〜している|29:何|34:〜すること（を）|41:それ（船長）|44:（役を）演じる|45:それ（船長）|48:最初に|52:あなたを|54:叫ぶ|60:〜と同じくらい|70:大変な|80:（明かりが）消える|81:（明かりが）消えて|82:何|88:それを|92:暗やみ|99:道|102:明かり|104:（明かりが）ついて|107:〜した|109:（〜が）ある	74,75:あきらめる
3-85	6:〜へ|12:私たち|15:それを|40:だれが|45:見せる|46:彼女に|48:道|49:ぐるりと|56:〜する（ための）|58:彼女に|61:もの|64:彼女を|65:〜で|72:3つの|74:行|76:それを|80:ヒル（人の名前）|85:〜（のうち）に	10,11:〜に話す
3-86	1:見せた|10:1人の|20:もの|26:〜するための|39:いいえ|40:いいえ|41:いいえ|44:それを|48:1人の|50:なんという|56:別の人|59:〜の点で|68:それを|69:（〜自身の力）で|70:自分で|72:1人の|79:それを|87:私に	24,25:上に|80,81:どれくらい|88,89:〜より多く
3-87	6:すっかり|7:（〜自身の力）で|14:つまり|17:それぞれ|19:5つの|22:もの|28:〜の|30:〜と|34:部品|35:（部品が）動く|39:1人の|46:〜へ|48:それらは|59:〜すること（が）|63:〜へ|65:〜（のうち）に|66:1|71:それを|77:1つ|79:もの|81:好きだ|86:乗ること|99:読む|100:それを	8,9:〜がなくて|42,43:同時に|83,84:すわる|91,92:少しも|97,98:〜したい
3-88	1:〜にいる（ある）|2:〜に|5:階|6:〜といっしょに|7:6人の|17:ほかの家|27:〜にとって|33:左|36:文字|43:それを|45:〜にする|46:それを|55:〜するために|58:〜する前に|59:それらは|77:一度|78:〜（のうち）に|83:〜される|84:見られた|95:柱|100:自由に|101:〜を下って	14,15:ちょうど〜のように|38,39:ずっと昔に|41,42:〜したかった|52,53:〜したかった|64,65,66:たくさんの|87,88:毎日
3-89	9:それら|10:〜に出て|14:ほしい|17:〜するために|26:2|28:〜するのに|31:どんな|32:（疑問の文を作る）|34:好きだ|35:どんな|41:もの|42:〜にいる（ある）|43:〜に|54:あなたを|55:〜するように|57:それを|66:（圧力を）かける|67:〜に|68:私|77:1つ|88:助ける|89:帽子たち|101:それを|103:1つ|105:2|114:持っている|115:残って|117:1人の	83,84:家で|86,87:〜したい|98,99:〜のしかた
3-90	2:〜すること|3:（楽器を）ひく|6:〜で|12:〜について|13:それ|16:〜に|18:眠り|20:〜のような|21:それ|26:〜のある|28:弦|32:1人の|36:演奏者|37:〜の|41:持っていた（〜があった）|44:〜に|45:私|50:これは|60:それを|62:私|75:〜すること（が）|76:（楽器を）ひく|82:それを|83:この前の|98:1人の	14,15:毎晩|22,23,24:〜でできている|67,68:よくなった|69,70,71:少しずつ|88,89,90:〜の前で|104,105,106:次の日
3-91	1:〜した|2:勉強した|4:〜といっしょに|8:〜の間|19:それ|21:1つ|23:〜かける|28:次に|33:それを|36:どれほど|45:2|53:もの|65:もの|72:（打ち消しの文を作る）|75:よく|79:書くこと|80:（疑問の文を作る）|85:もの|87:〜している|97:〜にとって|98:あなた
3-92	0:2人の|3:〜と|13:もう一方|24:〜と|30:（〜という）状態で|49:何|53:あの|56:何|57:〜にいる（ある）|58:〜の中に|59:それ|74:それを|86:〜まで|95:なんという	7,8:〜したい|10,11:〜よりよい|18,19:テレビで|45,46:〜より多く|80,81,82:結局|93,94:一晩中
3-93	2:1人の|7:〜に対する|8:だれも|16:〜で|21:こと|25:（とても…）なので|34:ある|37:（打ち消しの文を作る）|40:何|42:〜へ|49:（とても…）なので|55:それ|62:いいえ|64:1人の|65:年をとった|69:〜に対する|75:変わる|85:泣いた|88:こと|92:見せる|102:生きて|105:〜の中に	0,1:ずっと昔に|4,5:〜がなくて|50,51:だれも〜ない|53,54:〜を見る|95,96:〜年後に|100,101:もう〜ない
3-94	0:2人の|2:〜で|13:それを|16:マッチ|18:（火を）つける|27:〜で|28:元気|29:〜のある|32:〜と|40:1人が|42:1つ|45:もう1人|47:1つ|50:あなたを|61:ようす|62:こと|71:何|77:それ|84:こと|87:話す|88:それは|97:〜にいる（ある）|106:変わる|110:結婚して	7,8:〜について話して
3-95	0:毎〜|10:逃す|11:それを|13:〜にいる（ある）|14:〜に|19:〜の|36:2人の|39:クラス|42:それを|43:〜に|46:持っていた（〜があった）|50:（打ち消しの文を作る）|52:やめる|53:つい|54:この前の|62:〜の中に|65:（〜が）ある|68:1人の|71:（打ち消しの文を作る）|75:守る|76:それを|80:その|89:持っていた（〜があった）|91:〜すること|94:〜すること|95:おどる|104:より上手に（なって）	31,32:最初は|73,74:〜しなければならない|97,98:〜を置いた|110,111:とても
3-96	1:（was bornで）生まれた|2:〜に|16:作って|25:空飛ぶ|30:〜される|31:された|34:持っていた（〜があった）|40:すっかり|42:それ|58:1人の|63:彼らに|67:彼女に|68:1つ|73:（would likeで）〜したい|74:〜すること（を）|75:働く|78:持っていた（〜があった）|81:もう|83:〜するための|85:1人の|87:〜の|97:2つ|98:いっしょになった|99:〜と|106:みんな|108:〜に|109:それ
3-97	12:きれいにする|13:きれいに|17:わかった|24:それを|39:（〜が）ある|47:そうじする|49:最初に|54:〜のある|63:〜にいる（ある）|64:〜に|68:（〜が）ある|74:私|80:最初に|81:これ|84:あれ|87:姉|99:〜をこえて|100:それ|104:それを|106:〜すること（を）|107:終わる|108:〜に|109:2時|112:大変な|116:それを	45,46:〜しなければならない|51,52:〜を見る|77,78,79:一度に|82,83:それから|91,92:〜を見る
3-98	2:研究|6:〜した|9:それ|10:〜の間|23:〜につき|30:〜へ|38:〜に|45:〜と|48:（〜が）ある|54:〜にとって|55:みんな|56:この前の|61:倒れた|62:〜と|65:だから|73:その|74:あの|81:1人の|83:1人の|97:だから|99:動く|106:缶|109:〜するために	7,8:〜に取り組んだ|111,112:ありがとう
3-99	2:持っていた（〜があった）|7:何でも|14:国|15:〜に|18:〜にした|26:〜にする|27:それを|30:〜にとって|41:取引する|42:もっと|44:（〜が）あった|56:それ|60:（疑問の文を作る）|65:1つ|68:みんな|69:〜の中に|76:道|81:〜と|82:彼ら|85:働く|88:彼らに|95:もっと多く|100:〜で|102:〜について	54,55:〜より多く|57,58:いくつの|105,106:これから来る
3-100	3:〜に|8:〜すること（を）|9:（〜に）変わる|10:明るい|18:持っていた（〜があった）|19:〜の間|27:〜につき|32:左|34:右|35:〜の中に|40:〜に|42:時|48:出会う|51:当たった|63:（〜が）あった|66:ぶつかった|68:柱|84:けがをして|86:回|91:（乗り物に）乗る	1,2:起きた|38,39:〜より多く|81,82:だれも〜ない
3-101	2:うしろ|7:〜で|10:（〜が）ある|25:〜に|33:〜のある|36:おどって|41:〜される|42:えがかれて|45:（とても…）なので|47:立ち止まる|48:〜するために|50:2人の|51:年をとった|53:（競技やゲームを）する|59:〜と|62:読む|78:〜と|80:食べる|82:〜といっしょに|90:〜に|91:4時|94:5人|97:〜と	75,76:〜を取り出す
3-102	3:長|7:（競技を）した|9:〜といっしょに|10:私たち|20:（競技を）した|22:打ちそこなった|36:〜の中に|41:（〜が）ある|42:〜の中に|43:それ|44:だから|48:それを|55:〜と|57:マッチ|60:その|64:〜にとって|65:あなた|72:それを|74:〜（のうち）に|88:どこに|90:もう片方の|100:持っていた（〜があった）|101:それを	28,29:終わった|31,32:すわった|52,53:〜を取り出した
3-103	0:〜に|10:〜に|12:いなか|18:兄弟|20:姉妹|35:〜の中に|47:〜から|61:それら|66:残って|67:〜の中に|76:あるとき|97:〜するために|99:それを|103:（〜に）なった|105:その	16,17:〜がなくて|41,42:夜に|63,64:〜がなくて|87,88:少しも
3-104	3:〜に|6:この前の|8:2|11:最初に|13:（〜が）あった|21:〜の中に|25:（〜に）なった|31:〜のある|33:〜の中に|37:持っていた（〜があった）|52:それ|55:持っていた（〜があった）|69:1人の|75:〜で|88:（〜を）した|91:それ|96:私に|98:〜も|99:何|100:（疑問の文を作る）|107:あなた	85,86:家で|102,103:〜のように見える|108,109,110:朝に
3-105	0:あなたを|4:1人の|6:1人の|9:〜を身につけて|29:（髪を）切った|30:それを|32:〜した|33:〜にいた（あった）|34:（〜の状態）で|36:〜の間|37:2|43:手伝う|50:〜といっしょに|64:〜するための|69:（〜が）ある|77:〜した|79:それを|84:一面に|89:（競技やゲームを）する|96:〜のある|97:1|99:6つの|102:負ける	75,76:だれも〜ない|104,105:〜しなければならない
3-106	3:物語|6:〜と|8:1人の|19:〜に|20:高く|36:〜のある|55:寒い|59:時期|61:泣いた|62:（〜の状態）で|65:1人の|72:すぐ|75:背中|81:〜から|87:（〜を）した|90:それ|94:それを|99:〜の中に|100:それ	33,34:ある日|84,85:去年
4-1	0:（食器を）並べる|2:もう|3:席|12:〜と|16:〜と|19:〜に|21:〜に|23:〜と|33:〜と|34:〜している|36:〜も|37:〜に|38:6時|44:10人|46:私たち|53:開ける|57:味見する|68:もう	58,59:少し
4-2	2:7つ|8:〜している|9:作って|10:料理する|26:手伝う|27:〜も|37:〜として|41:〜の中に|45:飲む|49:それを|53:〜と|54:オレンジ色の|58:〜に	3,4,5:朝に|24,25:〜したい|66,67:〜したい|68,69:少しの|76,77:少しも
4-3	1:1人の|3:〜を身につけて|4:1人の|8:料理する|11:クラス|12:最初に|19:〜と|21:〜に|33:〜させる|39:よく切れる|41:それを|45:次に|56:1つ|59:〜と|66:みんな
4-4	4:〜に|16:〜と|19:そこに|20:それらは|21:（〜に）なる|29:〜と|31:〜と|34:〜と|36:〜に|50:〜にいる（ある）|53:2|60:3つの|64:1|66:（疑問の文を作る）|69:〜も|74:1人の|76:いいえ|78:大好きだ	7,8:〜のとなりに|23,24:毎日
4-5	3:ベル（人の名前）|7:〜と|10:そこに|11:〜するために|23:〜に|33:（〜が）ある|36:列|44:そこに|52:〜も|60:〜に|61:10時|65:ベル（人の名前）|66:〜と|70:〜へ|74:すわる	56,57:〜のとなりに|62,63:夜に|78,79,80:〜の前で
4-6	3:〜と|5:〜している|8:だから|10:そうじする|19:〜と|25:入れる|27:〜の中に|41:捨てる|70:〜の中に|71:それ|75:一面に|78:だから|80:かわかす	14,15:〜を拾う|34,35:〜したい|55,56:〜のとなりに
4-7	33:〜のある|45:出発する|46:〜（のうち）に|52:〜へ|61:〜で|68:乗ること|74:私たちに|78:1つ|79:何	4,5:すわる|18,19:〜がなくて|22,23:〜より多く|55,56,57:手を洗う
4-8	2:〜といっしょに|10:（乗り物に）乗る|21:6つの|25:彼女に|31:〜と|34:〜のある（〜を持つ）|35:5つの|48:寒い|54:買う|55:〜するための|56:切る|58:〜と|59:〜するための|60:くっつける|61:それを|68:〜のある|78:彼女|84:あなた|92:〜のある（〜を持つ）|96:それ
4-9	4:（〜が）ある|13:年をとった|16:そこに|20:そこに|22:1人|41:（〜が）ある|51:中へ|52:（疑問の文を作る）|56:〜のある|64:〜に|68:（〜が）ある|80:もの|83:〜される|88:それを
4-10	17:〜のそばに|23:〜のある|27:それ|36:とる|37:3つの|40:それを|44:ほほえむ|53:する|62:文字|65:筆|66:〜と|73:毎〜|93:〜も	8,9:週末に|25,26:まわりじゅうに|45,46:一日中|80,81:〜がなくて|83,84:少しも
4-11	4:1人の|16:1人の|18:〜を身につけて|24:彼女に|29:だから|32:〜の中に|35:〜で|37:途中|45:何|55:切られた|72:見る|73:中を|80:〜のある|86:〜と|88:（〜が）ある|89:そこに|97:それを	1,2:〜したい|67,68:〜したい
4-12	0:〜に|1:〜に|19:〜に|20:3時|41:（疑問の文を作る）|46:〜が書いた|50:物語|58:そこに|59:すみません|67:もの|68:だから|72:〜のある|77:もの|88:〜で|93:〜にいる（ある）|97:〜（のうち）に|98:2	17,18:起きる|25,26:手で|37,38:となりに（の）|80,81:毎月
4-13	6:〜の|8:2|12:入れた|13:それを|14:〜の中に|19:それを|24:それを|26:彼女|28:どこに|33:〜すること（を）|37:そこに|40:1人の|41:〜を身につけて|45:（疑問の文を作る）|48:その|50:〜のある（〜を持つ）|51:20の|52:階|54:（〜が）ある|56:〜に|59:階|62:預ける|65:次に|70:〜のある|80:〜にいる（ある）|82:2|87:（〜が）ある|88:そこに|89:〜も|92:〜に	22,23:〜したい|83,84:ありがとう|95,96:一日中
4-14	2:〜のそばに|12:〜に|13:2時|14:〜の|21:私|22:ごめんなさい|42:私に|46:もの|49:〜（のうち）に|50:1|53:（〜が）ある|55:〜といっしょに|56:それ|60:彼女|70:〜と|72:〜の中に|76:それを|80:置く|81:それを|82:〜に	4,5,6:〜の前で|28,29:遠くに|61,62,63:〜の前で
4-15	12:〜で|17:文字|20:いくらか|25:〜へ|28:もの|32:（〜が）ある|35:〜の|44:〜の間|47:だから|50:〜へ|56:〜に|60:〜へ|62:〜のある|69:そこに|70:1人の|72:〜の|89:〜といっしょに|95:それ
4-16	4:〜と|6:〜している|11:物語|12:1人の|13:〜と|16:〜に|18:〜のある|28:だから|31:〜へ|40:60人の|45:〜と|53:（〜が）ある|55:（空いた）場所|57:彼ら|58:みんな|59:何|80:〜と同じくらい|85:〜と|86:鳴らす	24,25:〜したい|49,50:何千もの
4-17	2:1人の|4:〜に|12:〜の|17:彼|27:〜するために|28:それを|31:始まった|33:〜の間|34:1人の|42:持っていた（〜があった）|45:〜卿（きょう）|48:1人の|64:持っていた（〜があった）|67:〜の|72:血が出た|79:横になる|80:横に|83:その	0,1:ずっと昔に|15,16:〜のために働いた|18,19:ある日|61,62:とうとう|90,91:家に帰った
4-18	2:私たちに|8:隠れる|12:昔|13:1人の|14:〜を身につけて|23:持っていた（〜があった）|25:〜のある|26:3つの|28:〜と|31:1人の|32:ぬすんだ|41:それを|43:彼女|44:だれが|48:1人の|50:1人の|52:〜のある（〜を持つ）|61:あなたを|68:彼女|79:持っていた（〜があった）|90:それを	4,5:夜に
4-19	11:それらは|14:〜の中に|25:その|26:もの|29:〜を通りぬけて|35:（〜が）ある|36:1つ|38:1人の|39:1人の|41:〜と同じくらい|59:1人の|70:これ|71:〜に|72:〜に|77:〜に|89:1人の	22,23:一日中|51,52:海で|92,93:〜をぬぐ
4-20	8:劇|11:1人の|16:1人の|27:明かり|36:望む|41:彼|47:作られた|48:〜で（できた）|50:〜に|59:1人の|61:それを|64:3つの|82:作品|83:〜の中に	76,77:ある日|85,86:〜のとなりに
4-21	1:姉|3:1人の|6:〜にいる（ある）|8:〜の中に|11:ある|19:〜のある|20:7つの|26:高く|32:〜にいた（あった）|33:〜の中に|43:（写真や記録を）とった|46:それ|48:1人の|51:電話をかけた|52:彼女を|56:それを|57:〜で|60:〜にいる（ある）|61:〜で|63:毎〜|65:〜に|66:8時|69:それを|86:1人の|93:5つの	73,74:〜したい
4-22	0:〜に|6:1人の|8:持っていた（〜があった）|10:〜に|18:話すこと|23:〜のある|33:〜の間|56:好きだ|65:何でも|66:〜にとって|84:力|89:明かり|90:（明かりが）消える|91:（明かりが）消えて|95:電話する|96:だれも	41,42,43:インターネットで|49,50:〜を聞く
4-23	9:〜と|14:彼女|22:みんな|41:A（文字）|42:〜まで|48:〜の|51:1つ|59:それ|63:〜された|64:作られた|67:覚えて|68:それを|71:〜の中に|73:帳面|89:〜のある（〜を持つ）|93:〜と	12,13:〜のために働く|15,16:毎朝|27,28:〜を見る
4-24	8:〜と|11:〜するために|14:どんな|15:（疑問の文を作る）|19:（〜が）ある|26:もの|38:（費用が）かかる|52:〜すること|61:大変な|64:（〜が）ある|69:20の|75:だから|80:それら|83:1|86:1|90:それを	66,67:〜のそれぞれ|71,72:〜の半分|78,79:〜の全部
4-25	3:（〜が）あった|4:1人の|7:〜のある（〜を持つ）|8:10の|12:〜すること（を）|15:〜に|25:〜のある|28:〜の中に|29:それ|31:（費用が）かかった|50:別のもの|52:運んだ|61:運んだ|67:運んだ|68:石油|82:〜につき|84:それは	0,1:ずっと昔に|87,88,89:当時は
4-26	5:〜じゅうを|7:〜で|26:次に|38:〜へ|69:〜のある|74:〜の中に	53,54,55,56:世界中で
4-27	14:〜に|21:〜へ|27:〜と|35:6歳|36:〜まで|37:12歳|38:この前の|41:連れて行った|48:それ|49:〜の中に|51:暗やみ|55:〜の間|60:〜に|68:〜に|69:5時|72:〜に|88:始まった	46,47:〜しなければならなかった|52,53,54:一歩ずつ
4-28	3:〜にいる（ある）|4:〜に|17:〜と|24:〜の中に|30:〜対|35:（とても…）なので|42:番号|47:〜（のうち）に|61:番号（ナンバー）|62:1番|68:〜と|79:（オリンピックの）競技大会|80:〜といっしょに|86:姉|88:（〜が）ある|89:そこに|93:〜と同じくらい|94:速い	38,39:すわる|69,70,71:たくさんの
4-29	0:〜に|16:それ|19:その|21:だれが|41:（〜が）ある|61:おどる|69:人|70:もらう|77:すばらしい|78:〜の中に|86:〜のある|90:彼女を	4,5:〜に変わる|10,11:〜を身につける|38,39:今朝
4-30	5:〜される|6:折れた|18:もの|20:あなた|23:それを|29:もちろん|34:もの|43:だから|47:〜も|52:〜と|60:〜のある|65:次に|72:〜と|77:〜から|79:9つ	13,14:〜のとなりに|61,62,63:たくさんの|69,70:〜について学ぶ|84,85:〜について学ぶ|89,90:ずっと昔に|96,97:〜を見る
4-31	11:またはそれ以上|21:〜のある（〜を持つ）|27:読む|37:読む|38:それを|41:回目|49:私たちに|55:どこに|56:（疑問の文を作る）|62:〜に|74:A（いちばんよい成績）|75:これは|80:〜の|82:クラス	22,23,24:たくさんの|43,44,45:次の日|68,69:〜がなくて
4-32	7:（打ち消しの文を作る）|28:〜の|32:中心の|34:〜から|39:看板|40:だから|43:中へ|45:〜にいた（あった）|46:そこに|47:〜の間|54:〜まで|66:（医者に）かかる|67:1人の|75:〜と|86:〜まで|89:クラス|91:2	4,5:去年|12,13:少しも|16,17:家で|21,22:たくさん|56,57,58:少しずつ
4-33	3:30の|5:話す|10:それを|12:これ以上の|57:（とても…）なので|62:連れて行く|66:〜といっしょに|70:〜の|72:1人の|73:〜を身につけて|79:彼|80:（薬を）飲む|84:〜につき	6,7,8,9:同時に|77,78:〜を見る
4-34	5:〜している|17:〜の中に|31:痛む|41:ポン（という音）|43:それ|46:〜へ|48:〜するために|53:（〜が）ある|54:そこに|57:具合の悪い|60:〜と同じくらい|69:1人の|76:〜かもしれない|92:あなた	33,34:〜しなければならない|90,91:ちょうど〜のように
4-35	3:1人の|15:この前の|27:流れた|28:〜をつたって|33:（take careで）世話をする|36:彼|44:（耳を）つけた|59:私たちに|61:心臓|74:やめる|75:動いて	13,14:ベッドで|39,40,41:昼も夜も
4-36	3:だから|5:（〜が）ある|18:（New Yearで）新年|20:〜の間|33:あなた|39:〜のあとについて|40:彼女|45:兄|50:それを|51:〜（のうち）に|52:1|59:何|61:それ|65:その|69:〜にいる（ある）|76:開ける|77:それを|83:（〜が）ある|85:何か|86:〜する（べき）|91:もう	27,28:手で|31,32:〜の全部
4-37	2:5人|13:1人の|14:〜する（人）|16:私たちに|28:5人|30:私たち|46:最初に|51:おどる|61:（疑問の文を作る）|63:みんな|70:そう|71:〜も|72:（〜が）ある|74:何か|78:いいえ|85:（それで）全部|93:〜に	17,18:何をすればよいか|23,24:〜を見る|37,38:〜と話す|80,81:〜したい|82,83:楽しむ
4-38	3:〜に|6:〜のある|8:50の|13:1人の|15:育てる|45:そこに|68:〜で|70:〜と|73:みんな|74:考える|75:〜について|76:あなた|86:〜のあまり	1,2:生まれた|51,52:夜に|53,54:ある日|90,91:一日中
4-39	6:暑い|9:〜のある|22:〜へ|66:〜のそばに|70:（〜が）ある|85:〜の中に|91:出発する	12,13:見上げる|59,60:〜がなくて|88,89:夜に
4-40	11:ぐるりと|21:〜のある|22:8つの|30:〜と|34:ハエ|36:（外へ）出る|38:〜から|39:それ|43:とまる|59:もう一方|65:それ|66:軽い|67:〜のように|71:それを|72:〜の中に|82:〜にいる（ある）|86:だから|94:私
4-41	3:1人の|13:連れて行く|22:〜のある（〜を持つ）|28:足もと|31:（打ち消しの文を作る）|33:その|69:つける|70:それを|71:（スイッチが）入って|74:（動き）始める|75:〜すること（を）|76:動く|81:だから|90:〜の中に|96:〜にとって	49,50,51:〜から出て来る|63,64:〜を見る|78,79,80:〜でできている
4-42	1:2|2:1つ|13:それ|18:（とても…）なので|20:（手を）当てた|34:〜（のうち）に|35:2|40:〜へ|44:（〜が）ある|46:何か|47:そこに|59:〜のある|68:〜の中に|69:それ|76:だから|78:（〜が）ある|84:寒い|86:大好きだ|95:〜と	72,73:〜から遠い|88,89,90:自分自身の
4-43	2:〜で|5:〜と|6:暮らす|12:長|17:心配そうな|25:〜している|29:〜と|35:もっと強く|36:〜と|37:もっと強く|44:側面|52:全部|62:（〜が）ある|65:〜と|71:暑い	7,8:海で|83,84:〜をぬぐ
4-44	2:〜にいる（ある）|3:〜に|20:（とても…）なので|24:〜をこえて|25:それ|38:それ|45:4|47:〜につき|49:〜といっしょに|65:私|66:〜に|68:左|75:〜へ|79:（〜が）ある|82:そこに|83:〜と|86:〜の中に	69,70,71:結局
4-45	1:（乗り物に）乗る|21:〜にする|28:〜へ|33:〜に|34:3時|47:〜と|51:回る|52:ぐるりと|60:〜の中に|64:（〜が）ある|67:〜の|73:中へ|82:〜まで|88:（〜が）ある|91:そこに|92:〜に	8,9:〜を通りぬける|35,36:時間どおりに|38,39:降りる|40,41,42:次の日|74,75,76:1つ（1人）ずつ
4-46	3:1人の|7:切られた|17:〜に|18:8時|23:それを|27:中へ|28:〜から|32:正面の|37:（〜が）ある|50:4|59:まだ|60:だから|64:〜へ|67:階|80:もう一方|86:（〜が）ある	44,45:見上げる|77,78:それから|81,82:〜のとなりに|92,93:〜したい
4-47	3:当たる|8:（〜が）ある|13:だれが|14:（疑問の文を作る）|15:これを|19:それを|30:それを|33:〜すること（を）|36:助ける|46:それを|59:〜に向かって|61:〜に|62:8時|68:〜といっしょに|69:私たち|76:だから|79:彼に|83:〜のある（〜を持つ）|88:〜の中に|91:〜の中に|95:入れる	9,10:〜のいたる所に|27,28:〜したい|57,58:〜しなければならない|70,71,72:次の日|98,99:ありがとう
4-48	7:遠く（に）|8:〜するのに|18:（〜が）ある|26:〜と|36:〜のある（〜を持つ）|44:持っていた（〜があった）|47:〜の中に|51:（打ち消しの文を作る）|57:ちょうど|66:〜すること（を）|68:それ|75:（〜が）ある|81:〜のある|82:場所|91:けがをして|92:そこに	19,20,21:たくさんの|22,23,24:朝に|31,32:ある日|58,59:間に合って|88,89:だれも〜ない
4-49	3:1人の|8:高く|9:〜の中に|17:〜の間|18:2|21:（〜が）ある|23:〜の中に|27:それ|37:1人の|61:クマ（複数）|66:1頭|70:回|76:（〜が）ある|83:私たち|91:〜している	33,34:歩いて|48,49,50:ずっと|80,81,82:〜の前で
4-50	2:（〜が）ある|5:〜の中に|8:一度|9:〜につき|13:〜と|16:〜に|18:前の|22:〜に|29:中へ|32:券|37:〜のある|45:そこに|48:最初に|55:1人の|56:〜のある|65:〜と|66:回る|72:1人の|76:〜の中で|84:すばらしい|87:持っていた（〜があった）|89:レッスン	27,28:だれも〜ない|51,52:それから|78,79:一日中
4-51	3:1人の|4:持っていた（〜があった）|8:〜の中に|25:時期|32:1人の|40:1人の|41:書いた|44:〜の中に|53:こと|75:泣いた|80:〜と|84:それを|86:等しい|88:1つ|89:〜にとって	29,30:〜で死んだ|64,65,66:うそをつく
4-52	11:（〜が）ある|13:〜を通って|20:〜と|24:長|36:〜して（うれしいなど）|37:会う|38:あなたを|41:1人の|48:列|51:最初に|59:連れて行く|61:〜に|69:〜へ|76:（for exampleで）たとえば|81:〜の中に|90:〜のある	28,29:立ち上がる|95,96:〜したい
4-53	2:1人の|7:〜を持って|18:さもないと|24:兄|25:2|29:1人の|31:ある|41:持っていた（〜があった）|47:持っていた（〜があった）|52:彼女|57:それを|64:家へ|65:（〜という）状態で|72:入れた|74:〜の中に|88:〜と	0,1:ずっと昔に|10,11:毎日|13,14:〜しなければならなかった|50,51:〜のとなりに|59,60:〜を置いた
4-54	12:〜のような|14:ほかの日|20:だから|23:私に|25:〜に|28:おめでとう|39:〜して（うれしいなど）|47:それ|50:（〜が）ある|56:開ける|57:それを|67:入れた|70:〜の中に|74:（〜が）ある|76:そこに|77:2|84:おどる|85:〜じゅうを	18,19:遠くに
4-55	4:好きだ|5:いちばん|9:（〜に）変わる|17:〜の|28:〜に|33:〜といっしょに|34:12人の|41:〜のある（〜を持つ）|45:作られた|48:それを|66:2人の|75:〜すること（を）|77:打つ|82:やめる|85:それぞれ	11,12:放課後|58,59:少しの|80,81:おたがい
4-56	2:〜の中に|8:〜と|16:（火を）おこす|25:それは|31:それを|32:すみません|36:それ|44:（疑問の文を作る）|53:雨が降る|54:いいえ|58:1つ|62:（〜に）なる|75:〜にとって|76:2
4-57	3:（〜が）ある|10:〜のそばに|13:つかむ|14:それを|15:〜に|19:それを|20:強く|28:ジャンプ|53:それを|63:だから|74:〜の中に|80:それを|84:そばを通って|85:〜と|88:〜すること（を）|89:それを|94:つかまえる|95:それを|96:なんという|98:すばらしい|101:それを	24,25,26:行ったり来たり|36,37:学校で
4-58	1:〜している|3:〜へ|8:手伝う|19:3人の|24:それ|26:それを|28:その|36:それを|49:中へ|50:〜と|63:（時間を）かける|77:毎〜|78:（〜する）たび|82:（中に）入る|83:〜の中に|88:（打ち消しの文を作る）|91:〜に|95:もの|98:〜に|103:ふり返って	75,76:ありがとう|79,80:とうとう|99,100:毎日
4-59	15:ぬすんだ|20:〜すること（を）|37:（腕を）まわした|41:彼女|53:太い|58:それ|63:かいた|70:ハート|73:（もようを）つけた|76:それ|86:（〜が）ある|88:もの|90:それ|91:〜の
4-60	12:毎〜|14:2|15:〜まで|18:〜へ|22:（大声で）呼んだ|25:2|42:（上へ）上がった|44:〜と|51:〜の中に|54:それは|56:すばらしい|77:がまんする|85:〜を身につけて|92:いいえ|96:あなたを	94,95:〜したかった
4-61	6:何でも|26:デザイン|36:それ|37:〜の間|50:〜だ|51:〜される|53:だれが|54:（疑問の文を作る）|55:それを|57:私に|68:それは|72:（〜が）ある|78:（〜に）変わる|82:1人の|87:〜の中に|94:〜するための|104:もの|107:〜を（ほこりに思う）|109:2|114:（手を）にぎる	12,13:〜したい|34,35:〜に取り組む|43,44:〜がなくて|47,48,49:次の日
4-62	5:全部の|12:何|16:（疑問の文を作る）|19:それを|22:〜するために|23:助ける|34:よりよく|37:走ること|44:〜（のうち）に|49:それを|53:それを|65:〜に|68:〜に|71:〜に|74:〜している|76:もっと速い|80:それを|83:もっと多くの|84:力|92:それを|95:〜に|99:（競走の）終わり|101:〜（のうち）に	1,2:〜したい|57,58:〜を見る
4-63	5:〜に|8:持っていた（〜があった）|13:〜するために|26:1人の|27:もう|35:〜のある|37:〜と|47:（〜に）なった|61:より上手な|63:兄|64:〜に|67:持っていた（〜があった）|69:〜に|80:すばらしい|93:その|99:それを	39,40:放課後|44,45:最初は|55,56:毎日|84,85:一晩中
4-64	4:〜へ|9:だから|11:手伝う|28:何を|35:〜と|39:左|41:右|43:1つ|50:もの|53:もの|57:彼に|61:3つ|62:〜の中に|65:（疑問の文を作る）|76:それは|83:〜にいる（ある）|84:〜に|87:番号	1,2:〜しなければならない|72,73:〜しなければならなかった
4-65	3:（行事を）する|8:だから|33:〜に|35:〜のある|47:5つの|57:〜と|70:よく|75:〜に|79:かける|81:〜に|82:それら|83:〜するために|87:寒さ	41,42:となりに（の）|54,55,56:朝に|59,60:夜に|65,66:毎日
4-66	2:理科|14:〜と|16:どれほど|24:つける|25:それを|40:落とす|41:それを|43:2|54:止める|58:おそくに|60:やめる|62:それを|64:もう|65:回|70:それを|84:もの|85:〜の中に|90:〜と|94:（〜が）ある	5,6:〜しなければならない|47,48:〜を見る
4-67	12:それらは|13:〜にちがいない|15:〜の中に|19:どこに|22:（疑問の文を作る）|24:何か|28:（疑問の文を作る）|32:いいえ|39:それらは|40:〜にいる（ある）|41:〜の中に|45:（疑問の文を作る）|46:それ|53:（疑問の文を作る）|54:それらは|56:〜から|61:そこに|72:〜の中に|76:（〜が）あった|78:そこに|79:以前に|81:〜にいる（ある）|90:〜にいる（ある）|98:それらは|106:（下がらないように）保った	1,2:〜をさがす|92,93,94:1つの
4-68	2:〜にいる（ある）|7:2つに|8:2|17:〜される|18:〜に沿って|26:するどい|44:ふさわしい|45:もの|46:〜にとって|53:〜のある（〜を持つ）|55:〜と|59:それを|62:最初に|63:きれいにする|64:それを|65:2番目に|66:かわかす|67:それを|68:3番目に|69:合わせる|70:それを|73:（〜が）ある|76:細い|79:それ|82:まっすぐな|91:〜にいる（ある）|92:〜に|98:はるかに	22,23:〜を拾う|101,102:去年
4-69	1:〜の|3:クラス|36:〜に|37:5時|41:散歩する|50:〜にとって|51:あなた|55:ちょうど|60:好きだ|67:生活|74:〜では|76:それは|81:それは|101:それを	5,6:〜のしかた|18,19:〜歳の|26,27:あきらめる|34,35:起きる|38,39:毎日|72,73:毎日
4-70	0:〜に|3:約|9:1人の|12:持っていた（〜があった）|15:〜と|21:大好きだった|23:絵をかいた|32:〜へ|41:出発した|44:〜する前に|47:その|50:しずんだ|63:（打ち消しの文を作る）|69:〜するための|70:生きる|73:その|83:以前に|86:（〜が）ある|90:彼|91:〜と|98:彼のもの|106:青|107:〜の|110:それらは	24,25:毎晩|26,27:ある日|29,30:〜したかった
4-71	0:なんという|6:きれいにする|10:（〜が）ある|13:〜と|16:そこらじゅうに|17:〜の中に|24:そうじ|25:〜している|42:何|47:（〜が）ある|56:〜と|63:それを|64:取れて|66:（〜が）ある|74:寒い|75:〜の中に|76:その|84:〜のある|86:だから|94:彼	22,23:〜したい|28,29:少しも|32,33:〜を見る|92,93:〜を見る
4-72	9:〜に|11:〜のある|15:する|19:〜を通りぬけて|21:輪|26:〜に|27:彼女|42:（〜が）ある|45:それ|50:えさをやる|51:彼女を|65:〜に|66:9時|69:〜の間|83:回|87:それを|89:2番目の|90:回|93:〜を通りぬけて|95:輪
4-73	4:〜へ|33:〜に|39:おにぎり|49:（〜が）ある|64:それを|72:それ|85:それを|89:これは|92:あなた	11,12:ありがとう|79,80:〜をぬぐ
4-74	7:〜のある（〜を持つ）|12:彼女を|57:ぐるりと|59:ぐるりと|66:置いていった|67:それを|71:それを|75:だから|81:階|85:〜の中に	13,14,15,16:初めて|41,42:〜のように見える|44,45:〜を見る
5-1	13:〜すること（を）|18:〜の|21:〜に|31:だから|35:ひまな|40:〜と|43:1人の|48:〜といっしょに|49:私たち|51:（打ち消しの文を作る）|53:（乗り物に）乗る|62:（〜が）ある|65:そこに	57,58:歩いて
5-2	2:1人の|9:〜に|19:〜の中に|21:〜のそばに|39:〜の中に|44:〜のある（〜を持つ）|53:それを|57:最初に|66:それらは|75:それを	37,38:毎日
5-3	2:7時|3:〜に|7:〜にいる（ある）|8:〜に|14:〜の中に|21:中へ|25:寒い|31:1人の|41:だから|43:（打ち消しの文を作る）|45:それを|61:〜へ	48,49:〜したい|70,71:一日中
5-4	1:ヒル（人の名前）|11:1人の|16:親切な|18:〜の|20:クラス|25:〜に|31:何|40:それを|47:〜に|64:食べる|65:〜のある（〜を持つ）|71:〜と	4,5:学校で|72,73,74:1杯の
5-5	9:〜から|12:その|17:〜と同じくらい|25:そこに|48:〜と同じくらい|53:もの|59:あの|60:もの|67:それらは|68:〜にする|72:それら	1,2:終わる|7,8:外を見る|73,74:とても
5-6	0:〜に|19:だから|39:それを|44:中へ|50:〜のある|57:中へ|65:それ|66:〜の中に|71:そこに	72,73:一晩中
5-7	9:オレンジ色の|10:〜と|18:彼女|24:2|32:置く|33:それを|34:〜の中に|41:彼女|47:〜と同じくらい|66:それ|70:だから|80:それに	16,17:〜のとなりに
5-8	0:それ|5:見せる|6:私に|10:〜のそばに|14:（〜が）ある|18:〜と同じくらい|29:こわす|34:〜のある|42:向こうへ|43:〜といっしょに|54:それらは|55:みんな|61:〜の中に	38,39:逃げる
5-9	0:〜で|22:私たちに|33:私たちに|45:〜すること（を）|47:〜の中に|73:〜を追って|74:それ	36,37:毎朝
5-10	4:（〜が）ある|12:1人の|13:1人の|18:1人の|19:1人の|24:2人の|34:（〜が）ある|40:〜と|45:何|63:〜にいる（ある）|64:〜の中に|65:それ|68:それを|73:すわる|75:それ	76,77:まちがって
5-11	3:〜にいる（ある）|4:〜に|11:点|13:向こうに|14:あそこに|15:（〜が）ある|27:いいえ|40:（〜が）ある|42:〜の中に|43:それ|46:〜も|53:彼女に|55:おにぎり|56:〜と|70:〜も	21,22:〜を見る|31,32:〜したい
5-12	4:だから|6:持っていた（〜があった）|12:働く|17:晩|21:持っていた（〜があった）|29:おそくに|30:〜に|41:〜へ|49:だから|53:遊ぶ|54:〜といっしょに|55:私たち|59:だから	10,11:〜しなければならなかった|13,14:一日中|27,28:家に帰って来た
5-13	7:暑い|18:〜と|21:向こうへ|25:年をとった|30:1人の|31:約|34:それを|37:取ってくる|38:それを|40:あなた|49:〜を通って|57:〜の中に	26,27:〜をこえて行く|53,54:もどって来る|60,61:ありがとう
5-14	3:〜のある（〜を持つ）|6:〜と|11:遊ぶ|13:それ|18:なんて|22:ある|26:〜の中に|50:それ|53:（〜が）ある|58:そこに|62:最初に|64:〜の中に|66:〜といっしょに|74:（打ち消しの文を作る）	14,15:毎晩|31,32:見上げる|48,49:〜のとなりに|80,81:目を覚ます
5-15	3:〜にいる（ある）|4:〜に|8:どの|9:（疑問の文を作る）|11:好きだ|15:好きだ|17:もの|20:桜|29:〜まで|36:〜といっしょに|59:〜にとって|63:〜している|65:だから|69:〜も|74:もの|80:作られて|81:〜で|93:彼女に|98:〜と|106:買う|110:〜のように|112:〜と	85,87:着る
5-16	0:〜に|3:（行事を）する|11:兄|16:10の|23:（ピアノの）鍵盤|25:姉|30:ポップス|41:演奏する|45:だから|47:おどる|50:〜を身につけて|56:〜のついた|62:みんな|63:（〜に）見える|68:それ|73:いなくなった|78:（番組が）始まって|81:雨が降る	8,9:家で|39,40:〜したい
5-17	0:〜の中に|9:彼|26:（home runで）ホームラン|27:（home runで）ホームラン|37:〜で|38:〜で|43:2人の|45:大好きだ|46:それを|48:両方とも|51:（競技や音楽を）する|59:輪|62:（競技や音楽を）する|75:（競技や音楽を）する|79:〜と	7,8:〜のとなりに|32,33:家で
5-18	3:だから|5:（行事を）する|10:〜を持って|12:〜と|19:4|22:（たこを）あげる|25:高く|29:2人の|31:（競技や音楽を）する|33:打つ|40:（競技や音楽を）する|43:バット|44:〜と|53:それを|58:（競技や音楽を）する|68:（〜が）ある|73:それ|77:近くへ|80:それ|82:両方	20,21:〜歳の|50,51:〜について話す
5-19	5:中へ|6:〜を通って|10:これは|16:〜の中に|20:それ|22:（〜が）ある|24:〜のある|27:だから|31:そこに|44:〜に|52:（鐘が）鳴る|53:〜に|54:7時|61:〜の中に|64:（疑問の文を作る）|69:（写真を）とる|71:写真|79:あなた	77,78:〜を待つ
5-20	3:する|14:〜の中に|21:最初に|23:開ける|30:私|32:とかす|40:〜も|41:だから|43:開ける|47:においをかぐ|54:入れる|56:左|57:〜の中に|60:〜と|62:右の|63:〜の中に|67:（包帯を）巻く	0,1:毎朝|73,74:〜のとなりに
5-21	1:〜にいる（ある）|10:〜へ|20:〜に|25:寒い|28:私に|34:〜を持って|40:（〜が）ある|46:〜と|53:それ|55:（〜が）ある|58:〜も|59:〜と|68:それぞれ|69:それらは|78:ほほえむ	2,3:ベッドで|65,66:少し
5-22	7:〜を持って|9:最初に|11:飲む|14:〜に|50:〜のある（〜を持つ）|51:10の|54:それ|56:（〜が）ある|59:〜のある|64:〜と|73:いちばん|77:〜の中に
5-23	4:〜の中に|8:ぬる|16:のせる|22:〜と|28:それら|34:料理する|36:〜の中に|41:3つの|43:おにぎり|46:（打ち消しの文を作る）|61:〜のある|63:〜に	23,24,25:1つの
5-24	4:〜へ|9:つかまえる|19:〜にいた（あった）|20:〜に|29:料理する|30:それを|37:〜の中に|40:〜も|54:作られて|64:〜のある|66:皮|68:つける|73:それ
5-25	0:〜に|5:外で|10:もの|12:愛する|15:食べる|18:回す|33:食べる|34:〜と|35:ごはん|39:からい|40:（とても…）なので|43:3つの|44:コップ|48:食べる|52:もの|53:作られた|55:3つの|61:それ|68:私に
5-26	4:買う|11:買う|13:〜のある|20:買う|27:買う|29:〜の中に|48:〜にとって|49:私|60:買う|62:20の|68:買う|84:もの|88:ください	36,37:〜を見る|79,80:アイスクリーム
5-27	2:〜で|8:1人の|9:〜のある|16:1人の|22:1人の|23:年をとった|25:〜と|26:ほほえむ|33:開ける|37:見る|40:あちこちに|41:1人の|43:〜を身につけて|56:〜にいた（あった）|57:〜に|59:（バスの）停留所|65:それを	63,64:ありがとう|67,68:家に帰る
5-28	2:〜のそばに|5:〜と|10:そこに|18:〜で|21:2|24:前の|25:回る|26:ぐるぐると|28:ぐるぐると|30:鳴らす|34:〜で|45:止まる|56:8つの|57:車両|65:〜といっしょに|66:1人の|68:〜の中に|69:それ|77:〜と同じくらい|82:〜を乗せて|83:1人の	11,12:毎日
5-29	4:〜に|9:〜の|11:クラス|21:ふるさと|25:（打ち消しの文を作る）|37:ふるさと|42:近い|46:2|48:〜の中に|63:そこに|76:大好きだ|84:（New Yorkで）ニューヨーク|86:〜の|88:みんな
5-30	10:もの|25:（授業が）ある|36:1人の|60:もの|65:〜すること（が）|70:1人の|78:それ	16,17:おはよう|66,67,68:うそをつく|76,77:〜について考える
5-31	3:〜すること（を）|6:好きだ|7:〜すること（を）|9:（〜が）ある|10:30人の|16:開く|17:それを|24:（競技や音楽を）する|36:3つの|40:（〜が）ある|42:〜の|43:5人の|45:〜と|46:5人の|62:みんな	64,65,66:上下に
5-32	13:（〜が）ある|16:〜にいる（ある）|17:〜に|23:寒い|30:〜に|39:（太陽が）しずむ|41:〜に|48:〜に|58:助ける|63:（疑問の文を作る）|73:そこに	35,36,37:夕方に|69,70:ありがとう
5-33	1:（〜が）ある|3:〜の|7:2|17:寒い|19:〜に|21:もう一方の|38:点|47:〜で|50:〜の間|63:〜と|68:物語	5,6:〜より多く|39,40,41:朝に|60,61:夜に|69,70,71,72:ずっと昔
5-34	0:（リーンと）鳴る|1:（リーンと）鳴る|6:〜にいる（ある）|7:〜に|10:だから|12:（電話に）出る|13:それを|17:そこに|18:これは|23:彼女に|29:〜に|30:6時|32:7時|34:（打ち消しの文を作る）|42:お願いします|48:それを|49:書きとめて
5-35	4:〜に|5:2時|17:静かに|41:（〜が）ある|44:〜するための|45:そうじする|46:だれが|68:私に	42,43:たくさん|66,67:〜したい
5-36	0:〜に|4:起きて|5:〜に|6:5時|8:えさをやる|18:〜に|19:10分|20:（〜時の）前|21:8時|24:〜に乗ろうと|35:2|50:〜ということ|62:それらは|65:〜をこえて|76:切る|77:あなたを	16,17:起きる|57,58:少し
5-37	5:1|12:9つの|17:だから|21:〜の間|22:長い間|25:頭（の働き）|29:答える|30:〜（のうち）に|31:1|33:毎〜|37:（下に）しずむ|41:私たちに|47:〜で|50:（年齢）で|51:12歳|59:痛んだ|68:泣いた|80:〜してほしい|83:〜すること（を）	45,46:〜しなければならなかった|76,77:一晩中
5-38	4:〜している|10:〜に|13:〜のある（〜を持つ）|14:〜の中に|61:いいえ|63:もの|64:〜に|73:そこに	36,37:〜をさがす|46,47:一日中|49,50:〜しなければならない
5-39	1:〜にとって|2:私たち|5:生きる|10:飲み物|14:〜も|16:（take inで）取り入れる|17:それを|18:中へ|23:それら|25:（〜が）ある|33:投げ捨てる|38:それは|40:〜と|45:それを|46:何|64:そうじする	51,52:〜を拾う|54,55:放課後|65,66:〜の全部
5-40	16:兄|17:いいえ|26:〜といっしょに|27:彼|37:回|50:いなくなった|54:泣いた|55:1人の|60:彼女を|69:〜を連れて|73:これは	10,11:〜を見る|28,29:毎晩|33,34:家で|38,39:ある日|46,47:逃げた
5-41	3:回|4:〜に乗って|15:〜に|21:1人の|23:〜を身につけて|32:だから|37:〜と|43:（変な顔を）する|44:変な顔|54:食べる|60:それ|63:（〜が）ある|68:これは|75:〜にいる（ある）|77:そこに|78:そんなに	81,82:〜したい
5-42	13:1人|14:〜につき|23:1人の|26:〜にいる（ある）|27:〜に|32:〜まで|34:〜に|44:彼|48:〜と|54:1人の|64:1人の|65:〜も|66:〜に|69:持って行く|75:あなたを	49,50:〜にほほえみかける
5-43	1:（〜が）ある|19:1人の|28:1|34:それは|43:もの|44:それは|50:もの|71:買う|74:もの|77:あの|78:もの	58,59:〜を見る
5-44	3:私|5:〜コーチ|9:向こうに|12:〜のある|20:近い|23:私たち|26:打つ|29:それ|33:〜の中に|37:打つ|49:もの|53:それは|55:〜に|57:10回目の|58:試み|64:それは|67:打つこと（一打）|68:番号|69:1番|77:それ|79:2人|81:3人	1,2:〜のとなりに
5-45	1:（音が）する|3:〜のように|17:（〜が）ある|18:そこに|19:〜（のうち）に|20:2|45:おそくに|46:1|48:2|50:〜につき|60:〜していた|61:おどって|62:この前の|68:においをかぐ	26,27:ベッドで
5-46	2:12の|7:〜される|8:（〜と）呼ばれる|10:〜に|14:最初のもの|18:（New Yearで）新年|19:新年の|23:〜のある|27:〜に|35:〜に|43:桜|46:こどもの（日）|48:〜に|50:5日|51:〜に|57:だから|60:家に|64:テスト|65:どの|69:〜にとって|70:私|75:もの|82:暑い|85:寒い	55,56:毎日
5-47	4:〜に|5:〜に|10:暑い|18:〜に|32:暑い|33:だから|43:投げる|44:ボール|45:〜に|49:それ|50:〜と|53:（〜に）変わる|55:〜に|57:（〜が）ある|59:〜と|62:終わる|64:（授業が）ある|67:〜の間|68:2|69:〜の間	24,25:〜を見る
5-48	8:〜へ|12:いつ|13:いいえ|14:それは|23:もっと多くの|31:（習い事が）ある|33:そのとき|34:それは|41:ある|44:〜に|46:だから|49:〜に|53:〜と|55:〜と|59:〜と|63:それは|64:（〜に）なる|65:〜を入れて|76:6つの|78:だから|80:（乗り物に）乗る
5-49	5:年をとった|7:〜の|9:施設|10:〜のある|11:おめでとう|13:〜に|14:それら|15:〜に|17:1|24:〜に|26:2|29:6つ|32:次に|40:〜かける|43:4|44:〜かける|45:4|46:〜に|54:それ|56:〜に|59:2|60:〜かける|62:〜に|68:2|69:〜かける|80:それを|81:全部	21,22:〜より多く|35,36:〜より多く|52,53:〜より多く
5-50	5:マラソン大会|7:走りだす|16:大変な|18:1|20:〜している|24:〜した|30:（〜が）ある|31:10人|54:（〜が）ある|55:1人|59:だれが|64:1人の|74:〜のことで|75:彼女	42,43:〜の半分|61,62,63:結局
5-51	4:大好きだ|8:〜に|21:もう一方の|24:7つの|39:〜している|41:心臓|42:（心臓が）打つ|52:もう|54:（〜が）ある|58:姉|65:中へ	17,18:少しも
5-52	4:1人の|13:〜に|16:〜と|33:（〜と）呼ばれた|48:それを|64:最初に|68:いいえ|73:はね上がる|76:〜と	1,2:〜したい|7,8:家に帰って来る|17,18:〜をつける|46,47:〜したい
5-53	1:〜と|4:（結婚）した|14:もっと|21:5人|23:私たち|34:何でも|36:好きだ|43:〜の中に|47:（〜が）ある|53:それを|58:（〜が）ある|69:（〜が）ある|72:〜の中に|73:それ|76:もの|81:愛する|82:あなたを|86:愛する
5-54	11:〜より下の|12:12歳|15:だから|18:〜へ|20:競技場|24:どの|33:私に|37:〜に|42:それを|45:右の|54:当たる|55:1人の|57:〜に|64:〜に	62,63:それから|66,67:〜のとなりに
5-55	0:〜に|11:〜へ|15:（〜が）ある|23:〜を下って|33:それら|42:〜と|49:〜に|53:それらは|57:寒さ|58:〜に|62:〜へ|66:〜と|72:〜と|73:料理する|74:〜で|81:（〜に）なる	16,17,18:たくさんの|35,36:〜を身につける
5-56	0:これは|12:それを|17:もの|18:〜にいる（ある）|19:〜に|23:何の|27:始まる|28:〜に|29:3時|34:〜を身につけて|58:1人の|60:〜と|67:それら|70:〜と|73:えさをやる	7,8,9,10:世界中で
5-57	14:もの|30:（〜が）ある|31:1人の|36:〜を持って|48:そこに|52:〜に|61:（〜が）ある|66:〜の中に|69:〜のある|72:〜と|80:みんな	0,1:〜を見る|25,26:遠くに
5-58	3:1人の|4:年をとった|12:キング（人の名前）|18:〜と|23:（〜が）ある|45:A（文字）|59:その|62:〜にいる（ある）|71:1つ|73:それ|74:いいえ|85:それを	0,1:おはよう|34,35:〜を見る|86,87:まちがって
5-59	3:〜歳の|20:姉|24:それを|25:〜の間|30:彼に|36:〜に|42:〜に|44:2番目の|49:〜に|55:2|61:ぶつかる|78:〜から|82:〜を通って|86:これが	6,7:〜したい|32,33:毎日|34,35:放課後|73,74:遠くに
5-60	1:あの|13:話す|18:それを|26:〜にいる（ある）|32:開ける|37:（〜が）ある|46:〜に|51:それを|53:それは|58:だから|61:それを|63:〜と|67:それに|75:〜と|78:〜を|79:彼ら|84:〜で|87:ほほえむ	76,77:見上げる
5-61	2:これは|8:昔からの|11:〜の|14:クラス|24:〜の|27:そのとき|28:そのとおり|32:〜に|35:〜と|37:〜の間|38:10の|39:もう|41:〜した|45:いいえ|49:（would likeで）〜したい|50:〜すること（を）|54:（〜が）ある|59:好きだ|60:いいえ|66:（〜が）ある|71:あなたに|73:もう|76:1人の	68,69:〜したい
5-62	12:食べてみる|31:〜の中に|33:右の|35:〜に|37:もの|45:それを|46:〜と|48:流れる|49:〜をつたって|52:〜と|57:置く|66:〜に|68:もう一方の|73:（〜が）ある|81:そこに
5-63	10:〜と|12:〜に|15:〜と|19:すっかり|32:入れる|34:〜の中に|43:さもないと|47:彼女を|50:それを|56:1歳|60:彼女を|82:1人の	39,40:〜してはいけない|58,59:〜しなければならない
5-64	15:1人の|29:私たち|34:〜に|44:〜の|48:彼に|54:〜の中に|55:それ|59:一生けんめいに|62:〜へ|71:（手を）ふる	19,20:毎日|26,27,28:〜の前で|32,33:家に帰る
pre2-1	5:背中|6:〜された|7:運ばれた|8:中へ|12:〜された|13:撃たれた|23:袋|25:（take inで）取り入れる|26:（take inで）中へ|29:〜される|30:切られた|31:〜も|38:右|45:よく切れる|49:それ|50:どれほど|51:どれほど長く|53:続いた|54:続けて|59:それ|67:〜するのに|70:（中に）入る|71:中へ|77:それを|96:〜にする|97:それを|99:より軽く|114:1人の|120:人|121:元気な	9,10:夜に|19,20:〜の中の1つ|126,127:一日中
pre2-2	1:（〜が）あった|3:〜の|20:1人|21:〜へ|23:次の人|31:持っていた（〜があった）|32:それを|40:痛んだ|49:しるし|54:持っていた（〜があった）|62:それでも|65:〜することに|66:助ける|71:〜するのを|76:それを|79:もの|92:回って|96:高く|98:私たち|99:1人の|101:〜の|105:わかす|110:〜（のうち）に|120:元気な|124:〜にいる（ある）|125:〜に	6,7,8:いっせいに|11,12:病気になった|41,42:たくさん|113,114:〜の全部
pre2-3	0:2人の|2:〜していた|7:いちばん|13:持っていた（〜があった）|15:多くの|17:〜の中に|23:気をつける|40:〜された|41:折れた|43:持っていた（〜があった）|47:〜のほかに|49:2人|51:彼ら|62:持っていた（〜があった）|65:〜で|67:もの|68:〜の|76:最初に|79:食べること|85:持っていた（〜があった）|88:（打ち消しの文を作る）|93:だから|99:（〜を）した|107:1つ|108:〜も|111:それを|115:（時間や力が）かかった|125:〜させる	21,22:〜しなければならなかった|25,26:どれくらい|45,46:だれも〜ない|90,91:〜したい|118,119:よくなって|120,121,122:日ごとに
pre2-4	2:持っていた（〜があった）|14:1人の|15:年をとった|20:〜するために|22:1ぴきの|25:〜のある|36:〜へ|50:背中|51:曲げられた|55:彼に|57:〜するために|58:〜にする|60:（体が）よくなった|73:彼に|74:（take inで）取り入れる|77:中へ|78:（外へ）出す|79:それを|87:〜を欠かして|88:1|90:ある|95:〜にした|102:何|106:何|112:彼女|113:いいえ|116:年をとった|121:〜に	18,19:毎日|66,67:少し|68,69,70:一度に|107,108,109:〜するつもりだった
pre2-5	1:持っていた（〜があった）|7:〜の中に|9:（打ち消しの文を作る）|11:うまくいく|12:正しく|14:〜の中に|15:それ|18:部品|26:1人の|27:1人の|32:彼女に|37:（よく）〜した|40:眠り|41:（音を）出して|62:とても|64:1人の|67:〜して|73:なんという|77:なんて|82:彼女を|85:それを|86:〜に|91:はるかに|92:もっと速い|94:だれが|95:考えた|102:〜していた|104:元気な|115:（疑問の文を作る）	33,34:〜のいくつか|58,59:〜したかった|120,121:毎日
pre2-6	4:持っていた（〜があった）|10:こと|14:順番|16:見た|22:やさしい|48:それを|49:（疑問の文を作る）|62:〜の中に|66:〜の間|71:言った|75:動くこと|78:〜にとって|79:彼|83:〜の中に|88:〜の中に|92:〜と|97:生きる|99:それら|114:そこに|117:〜に	0,1:毎朝|52,53:毎日|54,55,56,57:同じ時間に
pre2-7	2:持っていた（〜があった）|3:1人の|5:〜の|12:（試合を）する|17:1人の|32:〜のある|36:〜と|40:〜も|42:〜のように|47:始まった|51:〜と同じくらい|56:〜の間|59:道のり|65:持っていた（〜があった）|69:続けて|71:続けて|73:〜になること|83:押さえて|88:〜も|91:彼に|104:というのは〜だから|106:負けた|108:6人の|120:〜のための	13,14:おたがい|28,29:〜しなければならなかった|61,62:おくれた|111,112,113:次の日|118,119:ただで
pre2-8	6:みんな|7:従う|11:始め|13:宇宙|16:試合|21:始まった|44:どれほど|45:どれほど遠く（に）|66:回った|69:動き|70:ぴったり|71:正しく|79:〜の|81:背中|85:止まる|89:〜の間|98:ジャンプ|102:終える|103:それを|110:〜と|120:彼女に|121:点|123:みんな|125:（そう）すること	4,5:確かめる|57,58:過ぎた|75,76:もどって来た|91,92,93:〜から離されて|106,107:〜を見た|111,112:何百万もの
pre2-9	7:〜と|15:〜へ|16:それ|21:彼らを|22:中へ|34:（とても…）なので|46:〜も|53:〜の中に|62:かけら|70:かけた|72:それ|75:やけどさせる|80:〜を求めて|82:何|85:そのとき|93:〜にする|95:気分の悪い|96:いいえ|106:それに|112:〜した|115:それ以来|116:〜と	24,25:遠くに|66,67,68:〜でできている
pre2-10	5:〜のある|6:文字|7:〜と|15:力|17:〜に|25:紙|30:あった|38:考えた|39:〜について|42:もの|46:〜すること（を）|54:〜と|58:〜の中に|65:下の|69:それ|74:それを|78:（〜を）して|86:それを|88:（〜が）あった|90:〜の|93:もの|98:〜した|102:〜した|111:〜された|112:救われた|118:〜にいる（ある）|119:〜に|122:そこに	2,3:〜に取り組んだ|67,68:〜の全部|81,82:少しも
pre2-11	0:（おおうように）広がっていた|5:（〜が）あった|14:〜すること（を）|15:ゆれて|19:速い|22:（音楽の）音|24:〜を通って|28:道|34:それを|36:それを|45:〜したい|49:（とても…）なので|52:やめる|57:〜と|58:それ|60:（音楽の）音|75:〜と|79:混ざった|81:1つ|101:〜していた|102:鳴って|103:（〜自身の力）で|107:それを|110:〜するための|117:いいえ|120:鳴る|122:1人の	8,9:少しも|16,17:少し|38,39,40:何度も何度も|84,85:いくつの|113,114:テレビで|124,125,126:一度に
pre2-12	6:寒い|8:〜（のうち）に|20:〜するために|22:私に|25:（動けなく）なった|26:はまりこんだ|27:〜の中に|32:〜に|34:遠く（に）|46:〜するのに|51:（〜が）あった|68:〜に|74:中へ|76:細い|85:細い|86:割れ目|87:〜の中に|107:（じゃまなものが）ない|112:どこに	14,15:〜に変わった|23,24:家で|36,37:〜からはなれて|43,44:少し|48,49:毎朝|81,82:〜を通りぬけた|109,110:すわった
pre2-13	4:〜のある|7:〜と|8:はげしい|13:暑い|16:切りさいた|26:〜すること（を）|33:彼女を|46:〜するのに|47:見分ける|50:ほかのもの|57:〜のある（〜を持つ）|59:それ|64:育つ|69:（中へ）入った|70:〜の中に|75:開ける|76:それを|82:言って|83:私たちに|92:知る|94:とても|99:そこに|100:あった|104:もの|109:〜していた|110:演奏して|120:〜した|122:鳴った	84,85:何をすればよいか|90,91:〜したかった
pre2-14	0:〜で|3:すぐ|4:〜のそばに|11:1人の|13:1人の|18:〜に|22:持っていた（〜があった）|29:〜と|42:（よく）〜した|45:寒さ|53:そこに|57:彼|63:〜するために|64:彼らを|69:〜している|74:〜のある|88:だから|96:〜へ|106:〜を追って|107:彼|113:みんな	54,55,56:〜をこわがった|58,59:ある日|79,80:爆発して|85,86:だれも〜ない|100,101:遠くに|111,112:それから
pre2-15	1:〜していた|5:〜のある|9:おそった|12:地域|16:〜に|20:（〜が）あった|30:〜するための|39:〜と|41:〜で|43:〜と|45:〜に|64:1人の|66:〜といっしょに|67:6人の|69:受け入れた|70:中へ|71:40|73:私たち|77:私たちに|79:〜するために|85:〜の間|100:見た|105:全部|110:変わった|112:（〜が）あった|118:それを|119:〜で|123:秋|126:彼女に
pre2-16	6:自由に|11:土地|21:暑い|30:〜の中に|35:〜にいた（あった）|40:（〜という）状態で|42:〜だけ|52:（とても…）なので|59:〜のそばに|66:もの|67:〜のある|68:6つの|70:〜と|75:持っていた（〜があった）|76:それを|77:何|80:どこに|81:（疑問の文を作る）|82:それを|85:ついて行った|86:それを|93:持っていた（〜があった）|102:みな|104:もの|109:彼女|113:書きとめて|117:もの|119:研究された	16,17:一年中|48,49:〜から遠い|62,63:毎晩|91,92:だれも〜ない|107,108:〜を見た
pre2-17	8:〜をこえて|9:それ|13:〜のある（〜を持つ）|24:（打ち消しの文を作る）|27:（〜まで）下に|35:〜にとって|38:〜するには|47:もの|59:彼女は〜しようと|61:〜するために|62:1つ|63:〜するために|65:それを|73:研究|75:生命|83:変わる|84:〜の間に|89:〜に|91:時代|92:遠く（に）|93:遠く（に）|94:ずっと昔に|97:みんな|99:それ|101:言った|105:見た|118:（かたづけて）向こうへ	57,58:少しも|121,122:家に帰った
pre2-18	0:年をとった|4:育てた|6:〜するために|16:〜の|18:国|22:〜と|28:細い|29:〜のように|31:毛|43:〜も|48:それを|55:それを|58:もどった|67:それを|70:〜につき|77:暮らして|78:一面に|79:〜じゅうに|80:それ|82:（よく）〜した|84:低い声で|86:自分自身|97:たった|105:止まっていた|106:〜の中に|107:それ|108:〜といっしょに|109:30人の|117:〜するための|119:〜の上で|124:（〜が）ある|125:ちょうど|126:十分な	8,9,10:ますます多く|61,62:〜と話す|68,69:何度も
pre2-19	9:玉|14:回った|15:ぐるりと|17:ぐるりと|23:〜に|28:（星が）出て|30:（光を）放った|35:弱い|36:明かり|51:流れる|52:〜を通して|53:それ|55:〜の間|56:40|65:それを|71:〜にいた（あった）|72:（〜の状態）で|83:部品|85:みんな|87:問題ない|95:〜の中に|99:〜のそばに|109:眠ること|110:同じように	11,12:一日中|78,79:〜を見た|88,89:とうとう
pre2-20	2:〜した（完了）|8:〜にとって|15:それを|17:〜するために|23:空間|31:〜も|33:多くのこと|35:少しの|46:全部|47:（うまく）いった|52:それを|58:〜する前に|60:出発した|61:〜に|65:こわれた|69:滞在|71:それを|76:〜の間|82:別のもの|87:〜の中に|91:1人の|93:かけた|100:うまくいった|103:論文|104:書かれた|108:研究する|110:こと|122:最初に	24,25:〜がなくて|27,28:少しも|53,54:何度も
pre2-21	3:〜された|4:割れた|5:これは|9:された|10:〜するために|13:こわす|16:1人の|26:何か|29:示す|33:ただ1つの|43:こわすこと|48:重大な|50:〜に違反して|59:〜ということを|62:それを|64:見せた|68:〜の|76:所|79:つながる|87:玉|107:1つ|112:つないだ|113:それを|121:〜の中に|126:温かい	19,20:〜をさがす|24,25:〜をさがした|41,42:となりに（の）|88,89:〜がなくて|91,92:少しも|94,95:〜を見た|108,109:まるで〜のように
pre2-22	5:〜すること（が）|8:9時|11:（打ち消しの文を作る）|14:それを|18:（禁止を）出した|20:〜に対する|21:それ|27:これを|30:〜すること（を）|32:作って|41:（〜する）たび|43:（規則を）破った|47:（〜が）あった|57:年をとった|60:1人の|62:〜の中に|66:1人の|71:彼女を|82:悪い|87:それを|90:〜ということ|99:そう|108:うしろ|110:〜すること（を）|111:鼻歌を歌う|114:彼ら|117:何|127:〜も	50,51:〜しなければならなかった|112,113:〜の全部
pre2-23	1:年をとった|5:（土地の）1区画|10:（とても…）なので|25:彼|27:ただ1つの|29:人|33:それを|34:全部|36:彼|38:1人の|42:1人の|55:策略|56:〜に違反して|62:〜の|68:1人の|71:破った|74:以前に|77:持っていた（〜があった）|78:1人の|81:1人の|85:彼女|86:忠実な|89:いちばん|96:彼女を|97:〜を|102:彼女を|117:あちこちに|119:上のほう|123:助ける	11,12:だれも〜ない|21,22:だれも〜ない|105,106:毎日|111,112:〜を切り落として|113,114:少し
pre2-24	3:〜することになって|4:1人の|8:1人|12:ベル（人の名前）|14:1人の|26:もの|28:持っていた（〜があった）|29:以前に|30:〜にいた（あった）|31:〜に|44:〜することで（に対して）|45:すること|53:〜について|58:1人の|62:送られた|63:〜するために|69:〜に|75:〜される|76:作られる|79:それを|90:従う|97:1人の|100:〜を通って|107:彼に|113:〜に|117:〜して|119:それを|123:一生	15,16:〜の中の1人|93,94:だれも〜ない
pre2-25	0:〜の間|6:国|7:〜のいる|8:1人の|12:変わった|26:〜の間|36:〜するために|37:追い出す|38:あなたを|57:1人の|58:〜するための|61:彼|72:〜の中に|73:別のもの|80:召集した|91:〜までに|94:持っていた（〜があった）|103:もう|126:〜の|128:国
pre2-26	0:1人の|3:引っこした|4:〜へ|7:いちばんの|13:持っていた（〜があった）|18:変化|25:〜にとって|26:金持ちの人々|28:貧しい人々|31:〜も|32:〜すること|34:自由に|35:〜するのに|50:〜へ|59:（〜が）あった|61:そこに|69:貧しい人々|77:これは|83:もの|84:〜にとって|89:〜の|97:それを|98:だから|101:それを|102:〜に|104:裏|108:もの|116:40|122:読む|124:もの	15,16:〜を求めて|55,56:〜がなくて|87,88:だれも〜ない|120,121:〜しなければならなかった
pre2-27	3:〜で|6:〜に|13:1つ|20:持っていた（〜があった）|23:〜の間|34:もう一方の|35:（争う）一方|36:持っていた（〜があった）|43:〜も|49:（手を）上げる|56:いいえ|61:道|65:1人の|68:（〜が）あった|69:〜の中に|78:ただ1つの|80:（離して）よせつけなかった|85:彼ら|94:（相手に）わたして|100:（〜と）いっしょに|101:〜で|105:〜のある|118:〜で|125:それ	47,48:あきらめる|83,84:〜からはなれて|113,114:もどって来た|120,121:だれも〜ない
pre2-28	1:年をとった|5:〜に|11:（地位や力を）持っていた|23:1人の|29:1人の|41:分野|51:ふむ|53:それ|76:1人の|84:〜の状態にした|85:それを|89:〜と|100:〜するための|102:あなたを|108:〜に|119:して|121:〜の|123:野原|124:その|125:もの	8,9:ずっと昔に|47,48:爆発する
pre2-29	6:並べられた|8:（〜する人を表して）〜が|10:〜するために|13:スター|16:1人の|20:〜に|28:1人の|39:ちょうど|46:〜（のうち）に|47:時|48:約|54:ぬすんだ|70:所有された|79:（〜が）あった|81:そこに|85:〜のある|87:〜と|91:立てた|95:〜のそばに|101:作られた|102:〜するために|105:死んだ人たち|106:〜のための|111:〜すること（が）|122:（〜が）あった|123:11の|124:カード	2,3:（劇・展示を）行った|76,77:毎年|118,119,120:次の日|125,126:それから
pre2-30	2:1人の|6:〜の間|10:少しの|11:給料|17:彼女を|18:〜にいた（あった）|19:〜に|27:1人の|31:ただ1つの|35:彼女|37:1人の|43:長|52:（〜が）あった|54:1人の|59:1人の|66:経営する|73:導く|77:へたな|81:（国や団体の）長|86:やめる|90:巻いた|91:しっかりと|98:それを|113:持っていた（〜があった）|114:1つ|118:彼女を|122:彼女に|126:〜と	25,26:〜の一部|61,62:〜の中の1人|106,107:それから|119,120:すぐに
pre2-31	2:持っていた（〜があった）|7:直接|23:みんな|28:彼女に|46:わずかな|49:手元に残した|52:もの|59:開店した|69:〜された|70:（半分に）された|73:なんという|79:〜（の値段）で|81:少しのお金|85:こわれた|87:メイ（人の名前）|96:それを|101:知っていた|104:年をとった|119:〜するために|124:彼女	37,38,39:一度に|71,72:半分に|97,98:ただで|109,110:何年も
pre2-32	0:年をとった|7:ただ1つの|8:もの|13:持っていた（〜があった）|18:帆|27:それを|30:〜に|36:〜される|37:作られた|43:それを|44:望んだ|47:1人の|53:〜と|55:置かれる|57:〜する（ことになっていた）|61:そこに|64:引っこして|77:最初に|80:〜すること（を）|86:40|89:大変な|94:〜にいた（あった）|95:〜に|96:その|99:持っていた（〜があった）|100:1人の|101:残って|102:1人の|114:〜するために|117:彼|124:（まわりを）回る|126:それ	10,11:〜に取り組んだ|22,23:だれも〜ない|105,106:〜の代金を払った|109,110,111:次の日|115,116:〜をさがす
pre2-33	2:勉強した|5:〜される|6:使われた|11:（〜という）状態で|13:〜する（べき）|14:恐れる|25:1人の|26:年をとった|35:ふるまった|37:1人の|40:持っていた（〜があった）|43:〜の|51:国|57:何|60:彼は（よく）〜した|79:それを|80:もう|83:持っていた（〜があった）|88:それ|91:やめた|104:年をとった|116:〜に対して	15,16:毎朝|52,53:もう〜ない|62,63:どれくらい|69,70:ある日|128,129:毎年
pre2-34	2:持っていた（〜があった）|5:（〜が）なかった|6:十分な（量）|10:〜に|15:〜するための|28:（数や量が）へって|29:〜まで|32:それを|34:言った|38:約束する|39:完全な|43:それ|46:（時間を）かける|51:いいえ|61:持っていた（〜があった）|76:飲み物|81:持っていた（〜があった）|86:〜と同じくらい|98:もどした|102:（損も得もない）同じ数|103:〜に|112:全部|116:（時間が）かかった|119:4|121:〜するために|123:それを|126:6つの	41,42:〜の全部|65,66:毎週|79,80:となりに（の）
pre2-35	3:11人の|12:それを|13:中へ|20:それを|28:〜にした|29:彼らを|35:彼女を|43:〜すること|54:大好きだった|57:〜にとって|65:〜するための|74:1人の|81:〜するために|82:〜ということ|91:〜について|92:それ|93:ある|97:（船を）うばった|104:〜に|111:失われた|112:それでは|115:11の|116:さらに	70,71:毎月|76,77,78:〜の場合に備えて|89,90:確かめる|102,103:家に帰って来た
pre2-36	7:（話を）した|12:〜への|14:クラス|18:寒い|20:〜するほど|25:〜（のうち）に|28:4|34:それを|35:覚えて|40:それは|43:みな|45:こと|51:1人の|52:1人の|61:中へ|71:クラス|83:それを|89:年をとった|97:〜した|98:多くのこと|104:始めた|106:〜すること（を）|112:それ|118:親切な|125:それを	32,33:〜しなければならなかった|38,39:暗記して|47,48:〜しなければならなかった|57,58:となりに（の）|62,63:まちがって|64,65,66,67:〜の終わりに|72,73:終わった|85,86:2、3の|92,93,94,95:長い間
pre2-37	7:3人|11:みんな|12:〜していた|13:〜の点で|14:眠り|18:十分な（量）|25:持っていた（〜があった）|47:〜するために|48:書き込む|49:中へ|51:ホール（人の名前）|53:1人の|56:〜で|60:彼らに|62:20の|79:出た|82:もの|87:〜に|100:（〜が）あった|101:3つの|104:90人の|107:〜といっしょに|110:〜と|114:秋	21,22:一日中|23,24:それから|28,29:〜のしかた|36,37:〜しなければならなかった|39,40:家で|116,117:〜しなければならなかった
pre2-38	5:番組|7:それを|15:軽い|17:〜するために|18:〜させる|25:もの|27:これ|29:年をとった|30:司会者|33:〜していた|42:1人の|45:〜と|54:新聞|63:番組|65:きびしい|68:〜ということを|78:一般の人々|80:それ|83:〜に|90:その|93:司会者|99:ゆれ|100:〜の中に|110:〜で|112:〜のある（〜を持つ）|116:〜に|124:私たちに|126:もう	58,59:毎月|104,105:外を見た
pre2-39	2:1人の|5:〜が|6:（絵を）かくこと|8:（絵を）かくこと|31:それを|37:それを|38:〜に|47:2|51:それを|57:作品|59:すべて|60:1人の|63:それを|64:〜するために|66:〜するために|67:手伝う|69:それを|71:〜にした|72:それを|80:〜で|85:だれが|87:これを|99:缶|100:〜の|109:（〜に）見える	19,20:それから|32,33:〜するように|41,42,43:インターネットで|104,105:〜を身につけた
pre2-40	0:〜の中に|8:切られた|9:〜を材料に|10:〜で（作って）|17:1人の|26:自分で|36:作って|39:〜にいた（あった）|40:〜に|46:された|51:それを|57:愛された|59:みんな|60:あった|62:それ|64:大好きだった|65:偉大な|67:〜と|78:〜にとって|82:閉じられた|84:彼女|87:だから|90:これを|107:〜の|109:劇|112:〜していた|121:中へ
pre2-41	1:50人の|8:〜の間|16:泣いた|20:それを|22:〜の|27:持っていた（〜があった）|29:〜と|30:1人の|37:〜も|49:以前に|61:続いた|62:続けて|64:続けて|68:痛んで|70:立つこと|76:〜と|81:（明かりが）消えた|82:（明かりが）消えて|86:読む|88:音符|96:続いた|97:続けて|98:〜を|105:〜を通して|112:みんな|114:中へ|116:（〜が）あった|128:最初に	83,84:だれも〜ない|108,109:一年中|123,124:だれも〜ない|125,126:〜したかった
pre2-42	3:1人の|22:〜の|28:1人の|34:持っていた（〜があった）|51:〜のある|54:祖先|55:〜と|58:傷つけた|60:もう一方|65:1人の|81:そこに|85:〜と|93:彼に|98:〜に|106:悪いこと|109:〜するために|111:彼女を|113:〜していた|121:彼女は〜している|122:〜していた|125:あなた	14,15:〜の一部|25,26:となりに（の）|76,77:毎朝|123,124:〜を待って
pre2-43	9:〜するために|11:〜に|20:彼女|24:時代|26:ほとんど〜ない|28:ほとんど〜ない|35:〜するために|41:（疑問の文を作る）|43:切りぬけて|44:（〜を）通りぬけて|45:それ|46:全部|48:1人の|67:（〜が）あった|69:〜の点で|80:彼らを|81:全部|89:〜と|98:〜として|99:1人の|100:1人の|103:〜のような|112:〜に|116:〜された|117:書かれた|126:センター	31,32:〜しなければならなかった|59,60:〜より多く
pre2-44	2:1人の|10:ただ1つの|13:どこへでも|14:〜といっしょに|15:彼|21:（〜が）あった|25:彼ら|40:2人の|42:以前は〜した|43:（usedといっしょに）以前は〜した|47:彼|57:それを|68:〜で|73:言った|79:〜から|80:それ|84:（catch fireで）火がついた|89:実験|92:〜と|94:〜といっしょに|96:2人の|104:鳴いた|105:〜に向かって|116:離れて|119:そば	45,46:〜を笑って|50,51:ある日
pre2-45	3:鉱山|5:人|19:彼女を|22:彼女を|26:〜したかった|27:〜すること|29:彼らを|33:勉強した|42:〜するための|44:〜ということを|50:それを|59:2|66:続いた|67:続けて|68:〜にわたって|78:1人の|80:（ほめ言葉を）言った|81:彼女に|83:なんという|93:鉱山|99:給料|102:彼らに|112:静かな|119:別のもの	16,17:何年も|37,38:夜に|51,52,53:〜の前で|73,74:〜がなくて|87,88:ありがとう|103,104:いくつの|114,115:〜を拾った
pre2-46	3:〜のある|4:60の|7:1人の|9:〜のある|18:年をとった|24:彼|26:1人の|28:人|29:みんな|31:尊敬する|34:〜のことで|41:〜するための|42:守る|47:給料|49:それを|56:貧しい人々|58:持っていた（〜があった）|62:働く|65:〜と|76:〜と|83:（〜の状態）で|85:〜のある|88:〜の中に|93:（〜が）あった|104:そこに|105:〜を持って|109:〜するために|112:〜のことで|122:年をとった|125:〜していた	63,64:一日中|78,79:だれも〜ない|110,111:あなたに感謝する|119,120:〜を見た|126,127:〜を見て
pre2-47	2:1人の|7:〜する|9:そこに|20:それ|29:それらは|35:〜に|39:だれも|41:彼女を|45:1人の|49:〜の中に|59:〜にいた（あった）|64:昔の|68:いなかの|75:〜も|84:（〜が）あった|87:その|92:〜へ|93:命|100:〜へ|104:〜といっしょに|107:その|109:〜するとき|121:それらは|123:〜する（ように）	13,14:だれも〜ない|47,48:〜歳の|81,82:〜年後に|90,91:もどって来た|118,119,120:一列に
pre2-48	11:（beenで）〜されて（いた）|12:作られた|13:〜するために|14:〜といっしょに|19:こと|24:〜するための|25:従う|35:もの|41:そこに|42:〜された|43:（〜と）呼ばれた|46:〜された|50:〜と|52:〜に|53:それ|69:それを|84:〜にした|85:彼らを|100:最初に|115:それは|124:〜すること|126:1人の	54,55,56:昼も夜も|61,62:〜がなくて|92,93,94:並んで
pre2-49	4:〜で|10:〜と|15:一方|16:持っていた（〜があった）|18:〜と|20:もう一方の|26:〜と|29:もの|38:働く|42:〜と同じくらい|49:持っていた（〜があった）|60:話す|66:1人の|70:与えること|71:それを|73:考えること|81:〜するために|82:彼女を|84:〜させる|87:（〜に）なる|95:受けとり方|98:彼女を|99:その|103:くずれた|114:彼女|123:〜へ|127:私に	0,1:ずっと昔に|36,37:〜しなければならなかった|61,62:ある日|112,113:〜を見る|115,116:〜するように|117,118:だれも〜ない
pre2-50	9:そこに|17:2人の|23:引っぱられた|24:強く|32:持っていた（〜があった）|66:（明かりが）消えた|67:（明かりが）消えて|68:〜の中に|70:暗やみ|73:〜すること（を）|81:2番目の|82:（後の）部分|83:〜までに|88:もたれて|97:私は〜していた|99:〜（のうち）に|103:〜してもらう|104:それを|105:直して|110:まだ	10,11:まるで〜のように|41,42:おたがい
pre2-51	19:ためした|21:ためした|24:うまくいった|28:〜にとって|31:〜も|38:1人の|51:持っていた（〜があった）|53:才能|58:知る|64:さえぎった|65:中へ|68:〜していた|77:持っていた（〜があった）|80:〜の中に|83:〜のことで|86:（音楽の）音|98:面|102:彼に|112:〜で|113:それら|117:それに|126:それを|128:彼女	9,10:一日中|14,15:あきらめた|42,43:〜したい|56,57:〜したかった
pre2-52	4:〜の中に|11:〜と|22:それでも|24:持っていた（〜があった）|26:〜に対する|33:教えられた|34:1人の|40:ある|53:それ|63:〜の中に|68:つかまった|69:しっかり|77:〜すること（が）|78:考える|82:彼|88:ちょうど|89:〜と同じくらい|94:何|99:それを|104:〜に|114:〜した|116:〜のあまり|122:おさえた|124:おさえて|126:〜にいた（あった）|127:〜に|129:背中	20,21:少しも|108,109:〜を聞いた
pre2-53	5:〜まで|8:遠く（に）|9:遠く（に）|14:力|16:〜の中に|19:〜と|21:くじけて|28:飛びこみ|30:それを|31:〜の中に|41:彼女を|42:〜させて|43:彼女を|44:とび上がる|48:〜するために|49:あなたを|51:あなたを|62:それを|64:（下へ）下がった|66:〜に|67:40|75:〜に|82:それを|91:（〜が）ある|94:そこに|108:〜の中に|112:（疑問の文を作る）|114:やめる|117:やめる|122:〜へ	1,2,3:〜するつもりだった|24,25:毎晩|92,93:本当には〜ない
pre2-54	8:だれで|25:流れた|29:持っていた（〜があった）|30:1人の|34:彼女を|40:彼ら|50:気の毒に思って|51:〜のことで|52:彼|66:こと|81:みんな|85:親切な|88:それを|97:その|101:彼らに|106:〜にいた（あった）|107:〜に|110:〜の|113:〜のある|117:それ|120:それを|121:（疑問の文を作る）|123:好きだ	35,36:毎晩|38,39:〜を見た|43,44:〜に近い|61,62:〜を取り去る|82,83:〜したい
pre2-55	2:〜のある|10:（〜が）あった|14:停留所|16:持っていた（〜があった）|20:それ|25:〜に|27:決まった|29:2人の|30:年をとった|33:そこに|35:〜の点で|42:1人|43:持っていた（〜があった）|45:〜に対する|49:それを|50:もっと|52:もう一方の|65:言い争った|66:（〜という）状態で|72:〜と同じくらい|81:（〜に）なった|95:もう一方の|114:（疑問の文を作る）|117:それを|126:もう一方	53,54:〜を見た|57,58:まるで〜のように|82,83:少し|88,89:ある日|99,100,101:次の日|104,105:もどって来た|127,128:すわる
pre2-56	16:彼女を|20:彼|22:近くに|32:〜にした|35:その|38:出て行く|43:人|45:持っていた（〜があった）|50:（打ち消しの文を作る）|60:部分|62:彼女|76:彼女を|77:〜といっしょに|78:私|79:ある|82:（〜が）あった|83:（きりなどが）こい|100:向きを変えた|117:〜と	0,1:海で|5,6,7:〜をこわがった|52,53:〜したい|105,106:〜より多く|107,108:〜したくて|110,111:ありがとう|122,123:まるで〜のように
pre2-57	5:背中|8:見た|9:〜を|10:私たち|20:だれ（よりも）|23:〜も|37:彼|43:〜ということ|46:家へ|51:ある|54:ついて行った|57:道|59:通った|80:〜のある（〜を持つ）|85:道に迷った|86:いいえ|92:知る|96:それを|104:連れて行った|110:（〜が）あった|113:〜と|116:〜と|117:4人の	26,27:〜したかった|60,61:毎日|72,73:すぐに|90,91:〜したかった
pre2-58	10:〜にいた（あった）|11:（明かりなどが）ついて|13:だきしめた|18:〜と同じくらい|19:強く|25:〜すること（を）|32:〜にいた（あった）|33:〜に|34:2時|40:〜するための|43:静かに|51:〜するのに|52:聞こえる|59:もの|60:〜のある|62:〜するために|64:中へ|72:燃やす|77:こわれた|79:〜しようと（しなかった）|81:止まる|96:傷つけられた|101:防いだ|103:寒さ|104:向こうへ|105:1人の|106:年をとった|109:私たちに|113:私たちに|114:〜させて|117:元気に|119:どれほど長く|126:〜にいる（ある）	35,36,37:朝に|93,94:だれも〜ない
pre2-59	2:〜へ向かう|5:〜で|7:途中|8:そこに|9:（was to で）〜する予定だった|10:〜することになって|11:〜に|12:9時|13:出発する|28:40|60:育てた|79:1人の|88:道|92:廃止された|101:それを|114:去った|115:〜に|116:9時|117:ちょうど	29,30:〜年たった|37,38:毎日|42,43:時間どおりに|118,119:時間どおりに
pre2-60	11:（〜が）あった|13:〜の中に|14:彼|16:〜の|22:（音を）立てた|30:錠|32:それを|33:全部|54:いいえ|58:（手動に）切りかえた|62:動かす|70:働くこと|74:〜させた|75:それを|76:動き出す|79:部品|81:〜させる|83:回る|89:〜と|94:1人の|95:年をとった|98:それ|100:〜すること（を）|102:〜として|103:1人の|108:彼|116:〜のそばに|117:彼|120:彼に	7,8:〜を待つ|52,53:〜年たった|64,65:手で|68,69:〜のやり方|109,110:毎日|112,113:降りた|114,115:すわった
pre2-61	3:〜に|6:もの|8:〜にいた（あった）|10:〜の中に|20:作品|21:〜についての|26:従う|34:（〜に）見える|35:〜に|38:5つの|52:返事として|53:変更|54:〜するために|55:〜にする|56:それを|59:（〜に）なった|60:暑い|65:だから|72:もの|75:〜するために|76:開ける|77:それを|80:輪|81:〜のある|83:〜された|89:後ろの|90:（金属の）板|99:〜も|101:（電気の）線|112:それを|114:これは|118:だから	14,15:〜しなければならなかった|44,45:2、3の|67,68:〜を取り出した|86,87:〜しなければならなかった|91,92:〜するように
pre2-62	0:〜の中に|15:一面に|17:〜と|20:毎〜|23:つかまえた|26:だれが|29:だれが|38:中へ|46:雑音|48:（打ち消しの文を作る）|52:それを|53:合わせる|54:それを|65:すること|66:それを|73:それを|74:〜すること（を）|76:もっとよく|80:それ|84:回した|85:それを|88:〜と同じくらい|94:1人の|95:年をとった|97:〜していた|104:それを|109:それを|123:2番目の|124:（後の）部分	50,51:〜したい|63,64:〜のやり方|116,117,118,119:初めて
pre2-63	7:〜するために|8:休む|11:〜まで|12:〜まで|18:そこに|20:切られた|24:〜していた|31:その|40:〜と|50:うまくいく|53:〜すること（が）|57:中へ|69:部分|71:それ|76:作られた|77:〜で（できた）|79:〜のある|85:〜の中に|86:それ|88:入れた|91:〜の|93:それぞれ|94:〜の中に|101:それ|111:中へ
pre2-64	2:遠く（に）|4:〜に|6:いなか|7:暮らしていた|9:育てて|11:〜で|15:土|17:何か|20:〜の中に|21:それ|23:（動物を）飼っていた|27:〜と|29:〜と|30:1頭の|31:年をとった|33:〜の中に|42:育てられた|48:その|51:時期|52:〜するための|53:切る|56:それを|61:〜と|65:（〜が）あった|68:十分な（量）|69:〜に|72:もの|76:ほかの日|77:1人の|83:〜すること|90:何|94:〜を|95:それ|99:休む|114:日暮れ|119:〜していた|125:（後ろの動詞を強める）|127:それを	43,44:〜がなくて|66,67:〜より多く|102,103:〜を見る|107,108:すわる|115,116,117:朝に
pre2-65	16:近い|23:彼らを|33:1人の|36:〜で|39:じっとして|44:〜に|50:さらに|53:中へ|56:〜するための|57:〜にする|58:それを|59:からい|62:それに|68:1人の|75:〜された|78:1人の|81:〜に|94:（少しずつ）食べた|100:〜するために|101:〜にする|102:それを|103:長く続く|109:もっと多くの|115:その|119:〜した|124:続く|125:続いて	2,3:夜に|73,74:だれも〜ない|76,77:仲間外れにされた|121,122:それ以来
pre2-66	1:引っこした|5:〜のある|8:（空いた）場所|12:〜に|15:階|23:〜と|25:〜にされた|30:（〜が）あった|40:〜の|53:泣き声|55:さわった|75:〜するのに|79:持って行った|84:それを|88:少しの|91:持っていた（〜があった）|98:以前は〜した|99:（usedといっしょに）以前は〜した|103:航海して|109:泣いた|111:〜も|116:毎〜|121:彼女|124:泣きやむ	6,7:たくさんの|125,126:すぐに
pre2-67	0:1人の|1:年をとった|4:〜に|18:始まった|39:（〜が）あった|41:（空いた）場所|42:〜するための|44:ある|51:〜するつもりだった|52:〜するつもり|53:30人の|56:中へ|57:〜と|62:もの|63:〜された|64:ふさがった|68:驚いた|69:（とても…）なので|74:流れた|91:〜を通って|116:切れた	22,23:〜から遠い|31,32:ずっと昔に|33,34,35:当時は|75,76:〜のいたる所に|85,86:何をすればよいか|99,100:〜をつけた|105,106,107:〜の準備ができていた
pre2-68	11:〜にいた（あった）|12:〜の状態で|14:（〜が）あった|20:以前は〜した|21:（usedといっしょに）以前は〜した|23:石油|24:そこに|26:（threw awayで）捨てた|27:それを|31:受け取った（〜と考えた）|32:それを|37:それ|45:1つに|51:（〜を）した|57:もの|59:作られた|66:それ|71:それを|79:1|85:それ|92:〜と|113:それらは|118:（〜が）ある|119:60の|124:どの|125:もの	16,17:毎年|29,30:だれも〜ない|60,61:手で|83,84:〜より少ない|96,97:なくなる|100,101:〜しなければならなかった
pre2-69	6:（ほかの言葉に）置きかえた|7:それを|16:ことば|17:〜のある|19:それらは|23:持っていた（〜があった）|31:それ|33:（〜が）あった|36:〜するための|37:それを|39:まさに|47:1つ|51:過去|53:形|56:いつ|62:持っていた（〜があった）|66:1人の|69:それを|71:それを|78:〜のある|81:いなかの|85:話すこと|89:それを|99:〜といっしょに|100:私|107:それを|118:（〜のままに）しておいた|121:あなた|126:空いた所|127:〜に	45,46:〜より多く|83,84:〜のやり方
pre2-70	12:1人の|18:〜することになって|21:（〜が）ある|26:（〜する人を表して）〜が|27:あなた|28:〜するために|30:それを|32:読む|33:それを|35:私|41:まだ|44:もの|46:それを|49:変わった|50:それを|51:〜するために|52:〜にする|53:それを|57:それを|61:クラス|63:話す|68:〜に|77:彼らに|82:待つこと|83:〜として|85:口で言う|93:彼女に|97:〜へ|103:〜について|106:〜について（の）|108:テープ|111:〜も|129:自分で	90,91:〜しなければならなかった|116,117,118:次の日
pre2-71	2:劇|3:持っていた（〜があった）|10:1人の|14:劇|25:それ|33:ようす|47:〜に|50:1人の|53:彼に|57:〜のある（〜を持つ）|58:10の|60:〜するために|61:答える|62:（疑問の文を作る）|70:1人の|82:泣いた|83:何|87:それ|88:どんな|90:導いた|92:そこに|99:〜と|101:次の晩|108:何|109:〜された|110:（〜する）はずだった|111:〜すること|114:演じる|118:〜の|120:2番目の|121:（劇の）幕	43,44:〜よりよい
pre2-72	1:1人の|19:〜を身につけて|22:〜と|26:1人の|33:そこに|34:横たわっていた|37:〜と同じくらい|48:はし|51:もう一方|53:40|57:生きた|58:〜の間|65:〜ということ|68:〜された|69:折れた|73:それを|78:どれほど|79:どれほど遠く（に）|81:広がった|87:中へ|89:〜で|91:〜と|97:〜と|100:糸|102:（時間が）かかった|103:彼らを|120:〜にいた（あった）|121:〜に	15,16:〜より多く|17,18:少し|104,105:一晩中|106,107,108:朝に
pre2-73	2:9人の|10:〜ばかり|11:皮|12:〜と|18:〜された|19:送られた|20:〜するために|23:〜すること|24:持って行く|43:約|47:1本の|48:定規|59:（〜に）着く|60:そこに|88:待つこと|90:少しの間|94:〜の間|99:いちばん下の子|100:泣いた|112:もの|115:もの	44,45,46:〜と同じ長さの|53,54:〜より多く|66,67:疑いがないこと|68,69:とうとう|76,77,78:〜するつもりだった|104,105,106:次の日|118,119:たくさん
pre2-74	3:時代|8:〜と|14:（〜が）あった|20:〜にとって|21:みんな|33:自分自身|35:（声明を）出した|45:悪い|46:1人の|49:すっかり|52:〜された|53:頼まれた|54:〜すること（を）|60:私たちに|67:最悪の|72:こと|73:〜かもしれない|79:〜の|89:確かな|97:〜するための|98:望む|99:〜を求めて|114:ためた|115:〜の間|119:みんな|121:それを|122:その|124:〜の中に	38,39:〜に話しかけた|101,102:〜をかかげた
pre2-75	8:じっとして|11:持っていた（〜があった）|13:〜するための|18:それ|23:〜と|27:強く|28:〜にぶつかるように|29:別のもの|31:〜にした|32:それを|37:〜に|39:外側|46:私たちは〜していた|47:持っていた（〜があった）|55:出て行った|57:持っていた（〜があった）|59:〜に対して|60:テーブル|63:悪く|65:それら|68:もっともな|75:知っていた|76:それを|79:一生|82:もの|83:ぶつかること|84:別のもの|89:それを|90:向こうへ|97:3人の|105:その|106:方向|113:それを|115:電話をかけた|121:1人|122:〜に	102,103:おたがい|110,111:〜しなければならなかった
pre2-76	6:ほとんど終わって|11:進んで|12:先へ|20:それを|25:（〜が）あった|33:年をとった|37:与えた|48:いいえ|52:そこに|57:〜するために|64:最初に|73:もの|88:〜するために|89:〜にする|90:それを|93:それで|101:曲がり|102:〜の中に|103:それ|105:（まわりを）回る|111:〜の|122:曲がり	3,4:〜に近い|13,14,15:一歩ずつ|29,30:何をすればよいか|85,86:少しの
pre2-77	0:2人の|5:もの|9:もう一方|13:それらは|15:こわれる|24:だれ（よりも）|27:〜へ|31:手に入れた|46:勉強した|60:使い道|79:（元に）もどした|80:それを|82:1つに|91:（〜させずに）おいた|92:彼女を|94:忘れること|105:〜された|107:〜も|111:ちょうど|116:（beenで）〜されて（いた）|117:結ばれた|121:もの	6,7:ちょうど〜のように|22,23:〜より上手に|47,48:〜のしかた|57,58:〜に変わった|71,72:過ぎた|73,74:ある日|123,124:だれも〜ない
pre2-78	0:〜に|5:持っていた（〜があった）|10:〜へ|12:〜のそばに|22:〜で|24:〜と|26:〜のある|30:乗り物|31:〜と|38:〜と同じくらい|44:1人の|45:年をとった|61:（〜が）ある|65:私たちに|67:〜するために|68:助ける|73:〜していた|74:それらは|75:〜させた|78:回る|84:考える|85:それを|86:すっかり|91:考えた|92:〜の間|108:それを|116:年をとった|120:入れた|121:彼のもの|122:〜の中に|129:それ	87,88,89:一歩ずつ|109,110:すぐに
pre2-79	4:〜のそばに|13:かざりけのない|15:外側|17:それ|18:〜の中に|32:それ|47:〜についての|48:1|54:〜にいた（あった）|55:〜に|62:文字|64:2|69:それを|70:中へ|71:そこに|72:（〜が）あった|76:書類|78:〜された|79:署名されて|81:1人の|95:それを|104:〜の中に|105:それ|121:彼は〜している|125:私	29,30:〜を取り外す|41,42:毎日|59,60,61:〜の代わりに|106,107:毎日|116,117:〜を考え出した|123,124:〜を待って
pre2-80	2:うしろ|7:しまっておいた|11:持っていた（〜があった）|17:分けた|27:もの|45:〜にいた（あった）|46:〜に|55:2つ|57:それら|60:それらは|62:〜させた|63:彼女を|64:ほほえむ|74:持っていた（〜があった）|76:〜するために|79:彼ら|81:1人の|85:彼女に|100:それ|106:深く|109:1人の|110:迷子の|112:〜された|113:見つけられた|118:1つ|122:作られた	48,49,50:次々に|51,52:順番どおりに|69,70:だれも〜ない|77,78:〜と（関係する）
pre2-81	0:〜するために|8:合格して|9:3つの|10:難しい|11:テスト|19:それを|29:届く|32:3つの|34:足りない|49:隊長|50:〜の途中で|52:登ること|56:〜に|58:（人の）通り道|67:（時間を）かける|70:それを|71:離れて|75:ためした|78:最初に|79:これ|81:それ|86:うまくいった|90:〜された|91:見られた|93:それ|101:ちょうど|102:〜に|104:ぴったりの|107:（went throughで）やりとげた|108:（go throughで）最後までやって|115:〜させた|116:それを|119:〜することによって|120:〜であること|121:背の低い	6,7:〜しなければならなかった|16,17:〜しなければならなかった|117,118:実現する
pre2-82	2:1人の|6:〜する|8:〜と|11:〜する|15:持っていた（〜があった）|19:（put her behindで）おくれさせた|20:彼女を|28:1人の|33:（〜に）なる|34:少しも|44:いいえ|48:1人の|56:（〜が）あった|59:1人の|64:どうやって|67:それを|69:私たちに|74:（〜を）した|81:消した|89:〜で|92:10人の|102:（踊りの）足の動き|111:これは|114:才能|115:1つ|116:〜（のうち）に|121:聞こえる	53,54:ある日
pre2-83	0:〜に|12:（中へ）入った|13:中へ|25:（くだけて）われた|33:〜すること（を）|37:叫び|41:持っていた（〜があった）|44:残って|47:〜のそばに|52:かけら|60:そこに|63:それを|64:すっかり|69:〜のある（〜を持つ）|78:（光を）当てた|84:最初に|86:〜と|88:流れた|103:洗い落とした|104:落ちて|113:以前に|115:〜の状態にした|116:それを|118:それ|121:〜にいる（ある）|122:〜に	55,56:〜のいたる所に|111,112:〜よりよい
pre2-84	1:ベル（人の名前）|14:（〜が）あった|18:それ|23:切る|24:残す|25:だれが|26:（疑問の文を作る）|29:だれのもの|37:〜された|38:見つけられた|55:それ|64:もの|71:（〜に）する|78:変わった|79:〜の間に|97:1人の|99:そこの|100:持っていた（〜があった）|107:〜の中に|111:（were bornで）生まれた|112:みんな|115:その	57,58,59:〜できた|81,82:何千もの|87,88:少し
pre2-85	1:持っていた（〜があった）|3:〜のそばに|13:〜していた|18:〜の中に|20:暗やみ|28:それ|31:（よく）〜した|47:起こす|48:それを|49:目を覚まして|52:だから|58:〜させた|59:それを|60:回る|61:ぐるりと|64:つけた|68:それ|69:そこに|74:そこに|76:〜のように|83:ぐるりと|85:ぐるりと|95:それらは|96:持っていた（〜があった）|101:〜へ|104:〜に|119:もの	26,27:〜で死ぬ|33,34:毎晩
pre2-86	4:〜すること（を）|19:それ|20:〜として|22:全体|26:それを|32:始まり|33:全部|34:（うまく）いった|41:それ|49:1人の|51:〜の中に|55:彼に|66:それらの|67:どちらも|68:持っていた（〜があった）|76:私に|87:〜するべき|91:1つ|94:もう一方|100:〜の中に|104:そばを通って|105:その|106:道|113:国|115:そこに|118:十分な（量）	17,18:〜を見て|96,97:家に帰った
pre2-87	1:2人の|2:年をとった|4:持っていた（〜があった）|6:〜するほど|7:暮らす|8:〜にたよって|17:かわいい|18:（とても…）なので|22:ほほえむ|30:中へ|32:5つ|33:〜（のうち）に|39:看板|40:〜にする|41:それを|44:メイ（人の名前）|46:それで|51:その|52:間|55:〜すること（を）|60:それを|63:〜するのに|64:〜にする|65:それを|68:（〜を）した|72:入れられた|73:中へ|88:それを|98:それ|102:列|103:〜を通って|117:〜の|119:列	20,21:〜しなければならなかった|61,62:少し|84,85:だれも〜ない|91,92:〜の中の1つ|114,115:〜を聞く|120,121:もちろん
pre2-88	6:人|11:私|12:〜すること|18:持っていた（〜があった）|31:それを|32:全部|34:むだにすること|42:〜するために|49:私に|52:〜を（こわがって）|56:話すこと|63:それを|66:私に|74:〜と|77:食べる|80:どの|82:〜された|83:書かれた|85:それ|95:つけた|98:〜の中に|99:それ|100:彼は〜した|102:私に|103:1つ|118:立ち止まった|119:〜するために|121:私に	0,1,2:〜するつもりだった|8,9,10:〜を産んだ|19,20:たくさんの|104,105:毎日|106,107:それ以来|109,110,111,112:初めて
pre2-89	7:長|9:彼ら|10:みんな|12:1人の|19:選んだ|20:彼女を|35:彼ら|40:破った|41:それを|46:私たちは〜しよう|54:これ|56:〜された|57:見つけられた|58:そこに|61:〜に|65:それを|66:出した|71:（〜が）あった|92:〜の|104:（beenで）〜されて（いた）|106:しっかりと|108:切れた|109:枝|117:〜した|126:そこに	27,28:〜のそばに立った|52,53:〜の代金を払う|74,75,76:たくさんの
pre2-90	13:（金属の）板|14:〜に|19:それを|20:〜させた|21:それを|22:（〜に）見える|30:痛んだ|31:〜すると|33:それを|41:（〜を）痛める|42:それを|48:持って行く|49:それを|50:全部|55:時期|63:飼育係|66:（〜が）あった|74:兄|80:うばった|83:命|87:知っていた|90:1人の|91:年をとった|94:彼に|98:入れる|99:中へ|104:皮|111:それ|117:そこに|121:〜までに|123:両方|125:彼ら|127:元気に	9,10:〜の中の1つ|118,119:一晩中
pre2-91	1:2人の|3:した|5:争い|6:〜と同じくらい|13:いちばん|15:もの|24:〜に|25:私|32:静かな|44:（とても…）なので|51:こちらへ|53:（held outで）さし出した|57:なんという|59:持っていた（〜があった）|70:〜にとって|71:あなた|79:〜で|81:望んだ|83:〜するように|89:ふんだ|90:〜に|93:4|99:気づいた|101:持っていた（〜があった）|103:〜に対する|104:その|106:それを|107:喜ばせた|109:それは|116:ふむ	27,28:少し|34,35,36:いつも|62,63:少しも|68,69:よい|84,85:あきらめる|120,121:〜するように
pre2-92	26:中へ|27:〜するために|38:〜していた|42:1人の|45:〜の中に|55:（let goで）放そうと|56:（let goで）放す|68:1人の|73:中へ|75:入れた|76:それを|89:〜するのに|92:〜しようと|97:彼女|100:それを|105:（外へ）出た|111:倒れた|112:全部|114:〜された|115:残された|118:その	2,3,4:〜から出て来た|15,16,17:〜するつもりだった|18,19:たおれる|78,79:だれも〜ない
pre2-93	2:大変な|8:それを|9:〜すること|13:〜させる|14:それを|18:1人の|20:〜の中に|32:（〜に）達した|34:それ|40:それ|50:1人の|57:腕前|79:1人の|84:それ|91:〜に|105:最初に|106:どの|107:もの|112:〜にとって|118:彼女|126:彼女を	35,36:だれも〜ない|41,42:どれくらい|116,117:〜のほうを向いた
pre2-94	0:1人の|1:年をとった|4:ころんだ|5:〜につまずいて|18:おもしろい|24:1人の|27:電話をした|41:（would likeで）〜してほしい|42:あなた|43:〜すること（を）|44:1人の|47:ころぶ|48:演じる|50:役|52:1つ|58:〜にする|59:それを|60:さらに|64:〜すること（を）|68:〜させる|71:高く（思って）|73:彼ら|76:親切な|81:いいえ|86:もの|90:それを|92:重み|98:ころぶこと|104:もの|107:ころんだ|115:〜へ|120:ころぶ|125:それは	29,30:〜したかった|83,84:〜したい|109,110:〜を身につけた
pre2-95	2:〜へ|6:〜するための|7:〜しようとする|8:〜すること（を）|10:〜に対して|18:（took partで）参加した|19:（take partで）参加|28:何より（いちばん）|35:持っていた（〜があった）|37:力|38:残って|47:こと|50:〜すること（を）|51:〜につまずいて|56:つまずいた|57:〜に|58:それら|61:それを|62:〜にする|63:それを|65:〜するのに|66:分かる|71:（文の）行|82:審査員|84:（疑問の文を作る）|86:それを|87:何|89:それを|92:あなた|95:黙って|96:〜の間|98:しばらくの時間|102:それ|109:それを|111:私たち|117:審査員|125:それ	14,15:〜の中の1人|22,23:学校で|118,119:〜をぬいだ
pre2-96	3:〜された|4:作られた|5:〜するために|9:全部|11:〜された|12:言われた|14:私に|26:いっしょに|28:それ|34:中へ|37:〜を|38:それ|43:（一目）見た|46:見ること|57:〜すること（を）|59:もの|60:（take holdで）つかむ|61:つかむこと|63:それ|69:いなくなった|71:それを|72:〜を下って|75:追いかけた|76:〜を追って|77:それ|79:〜をこえて|83:高く|87:〜と同じくらい|93:そこに|94:〜の間|103:家へ|104:〜をついて|109:折れた|111:私に|116:いいえ|125:こんなに	29,30:ある日|49,50:何をすればよいか|97,98:〜がなくて|100,101:夜に
pre2-97	3:たった今|8:（あくびを）した|13:（〜に）なった|14:大きく|23:〜にした|33:彼女を|34:〜の間|37:〜させる|38:彼女を|42:〜すること（を）|45:吹き鳴らす|46:それを|58:それを|67:動いた|84:それを|85:強く|86:〜の中に|91:泣いた|92:同じように|99:〜で|103:強く|117:言った|118:私に	25,26,27:〜と同じくらい長く|31,32:〜しなければならなかった|68,69,70:上下に|71,72,73:上下に|75,76:〜を見た|95,96:とうとう|124,125:家に帰って来た
pre2-98	0:隊長|2:（〜するように）言った|3:私たちに|4:〜するように|15:取りつける|16:それを|17:上に|18:そこに|19:その|22:それを|23:強く|27:〜を（つかんで）|28:それ|31:にぎる力|48:〜された|54:というのは〜だから|56:（〜が）あった|59:〜の|63:彼女を|67:（〜のままに）しておく|68:彼女を|69:（〜の状態）で|70:安らぎ|72:（〜が）あった|81:（動かないように）支えた|82:それを|83:そこに|86:針金|92:開く|96:それを|99:そう|104:〜させた|109:それを|110:〜するために|111:きれいにする|114:〜する（川）|118:（〜に）した|120:〜までに|124:覚えている	42,43:〜からはなれて|49,50:延期された|106,107:〜したい
pre2-99	7:閉店する|9:〜のある|10:上品な|12:〜と|15:歩き方|21:やせた|26:〜すること（に）|28:中へ|35:止まる|36:〜と|37:（立ち止まって）不思議に思う|43:〜するために|44:試着する|45:身につけて|54:もっと|58:どれほど|59:どれほど（多く）|67:合わせて|71:それを|75:それ|76:私たちは〜したものだ|79:争う|80:〜と|84:それを|85:ある|89:それを|97:彼女を|99:その|105:〜で|106:元気|110:（〜が）あった|111:40人の|118:彼女に	4,5,6:〜するつもりだった|16,17:もう〜ない|32,33:〜したい|77,78:一晩中
pre2-100	0:2人の|2:持っていた（〜があった）|10:一生けんめいに|30:きびしい|34:寒さ|45:（〜に）なった|50:2|56:こがした|73:泣いた|79:（外へ）出た|81:〜から|87:〜して|88:働く|89:〜と|96:もの|98:ひとかけら|104:本気で言う|105:それを|109:行って|110:〜するために|113:見張る|127:2倍|128:（〜倍）同じだけ	15,16,17:〜で知られていた|63,64:〜のために|74,75,76,77:初めて
pre2-101	3:1人の|17:彼は（よく）〜した|19:はく|29:〜と|32:みな|38:前の（日）|41:彼に|43:心臓|49:十分な（量）|57:それを|62:ふさわしい|63:〜にとって|64:私|68:散歩|69:1つ|78:〜を身につけて|84:〜するのに|86:〜を着て|92:〜していた|93:演奏して|95:左の|98:すっかり|99:（〜自身の力）で|103:右|107:そこに|108:〜に|110:〜といっしょに|111:40人の|114:彼|115:みんな|118:（ダンスの）ステップ|125:散歩	54,55:〜してはいけない|70,71,72:時々
pre2-102	7:寒い|12:安い|19:〜の間|23:1つ|24:〜するための|25:手元におく|43:働く|46:〜に|48:時刻|58:〜について|62:言った|63:私たちに|71:明かり|72:下に|74:（〜が）ある|75:〜にとって|80:それを|85:〜に対する|86:それら|89:持っていた（〜があった）|93:育てた|95:〜の中に|102:〜と|104:もの|111:1つ|117:持っていた（〜があった）	66,67:疑いがないこと|68,69:少しも|121,122:何年も
pre2-103	9:彼は〜するつもりだ|11:変える|13:考え|24:〜に|26:味方|34:1人の|35:大人の|39:〜も|44:全部|45:終わる|50:言った|56:そこに|58:待つこと|80:それら|86:心の広い|89:ほかの人の|90:やり方|96:〜に|100:彼らを|102:それぞれ|103:持っていた（〜があった）|107:身につけて	76,77:〜しなければならない|78,79:〜をさがす|92,93:〜をさがした|113,114:〜したくて
pre2-104	8:（〜だと）考えた|9:〜だと|43:私たちに|47:〜するのに|51:〜ということ|55:それ|60:〜かどうか|64:〜すること|65:うそをつく|72:その|91:〜にいた（あった）|97:〜の中に|109:もう一方の|110:（the other wayで）反対に|112:〜していた|114:それを|118:（指を）当てた	20,21:〜のために働いた|37,38:作り上げられた|115,116:何年も|127,128:少し
pre2-105	6:どの|8:どの|10:持っていた（〜があった）|20:もの|25:私|33:金持ちの人たち|36:いいえ|41:ふさわしい|42:〜にとって|43:1人の|45:〜の中に|49:もの|50:〜の中に|63:空間|68:〜のある|73:〜と|75:そこに|76:〜に|85:された|95:それぞれ|96:〜された|97:書かれた|101:〜と|105:それは|113:入れた|117:そこに	3,4:だれも〜ない|59,60:〜につながった|89,90:〜がなくて|92,93:少しも|122,123:もどって来た
pre2-106	0:〜の中に|10:1人の|15:〜させた|18:（〜に）なる|21:持っていた（〜があった）|26:もの|35:それ|37:〜していた|38:（ネクタイを）しめて|44:持っていた（〜があった）|55:〜のような|62:〜と同じくらい|67:〜について|74:持っていた（〜があった）|76:3つの|91:〜するのに|102:生活|105:私に|109:去った|110:〜に|127:しっかりと	27,28:ある日|32,33,34:〜の準備ができていた|92,93:〜を聞く
pre2-107	5:こと|10:〜も|13:〜すること（を）|16:私に|19:すぐ|21:彼女は（よく）〜した|24:報告|29:それ|40:点数|51:彼女に|56:〜するのに|63:最初に|70:中心の|72:裏返す|73:これを|74:ひっくり返して|80:（時間や力が）かかった|89:それを|94:〜すること（を）|99:（〜するように）なること|100:〜する（ように）|101:知る|102:こと|107:〜する前に|111:回す|114:ひっくり返して	27,28:〜のいくつか
pre2-108	3:すばらしい|8:〜する|10:それを|11:〜（のうち）に|14:それ|19:命|21:切られた|23:〜させる|25:生きる|26:さらに|29:それを|30:〜にした|31:それを|32:もっと短く|41:それを|44:実験|46:この前の|53:点|56:それを|61:（大声で）呼んだ|62:下ろす|63:それを|67:鉱山|77:〜にした|87:最初に|90:寒い|92:静かな|93:下に|94:そこに|105:〜と同じくらい|108:〜に|112:それらは|117:亡くなった|118:そこに	15,16:だれも〜ない|97,98:もどって来た|119,120:ずっと昔に
pre2-109	2:重要な事がら|6:長|10:これは|17:費用|22:上がった|26:終わる|33:（〜の状態）にした|40:（〜が）あった|47:もの|55:した|59:続いた|60:続けて|61:〜の間|62:4|68:それ|72:〜までに|73:秋|75:〜された|76:育ちきった|77:1|83:〜するために|93:〜の中に|94:それ|100:持っていた（〜があった）|104:（打ち消しの文を作る）|110:〜の|117:1つ|119:1人の|121:〜の中に|122:それ	14,15:〜のために|36,37:〜がなくて|97,98:それ以来|106,107:消える
pre2-110	6:それを|7:〜の間|25:捨てる|28:向こうへ|29:彼は（よく）〜した|36:みんな|43:とっておく|48:（よく）〜した|50:部分|53:使い道|55:それ|57:（〜を）した|77:傷つける|81:それを|83:それを|84:すっかり|94:〜にいた（あった）|95:〜に|97:〜の差で|104:〜の中に|107:袋|113:9位で|115:袋|116:〜にいる（ある）|117:〜に	18,19:〜しなければならなかった|64,65,66:何度も何度も|67,68:〜をさがして
pre2-111	0:ドット（人の名前）|1:持っていた（〜があった）|2:1人の|7:〜の中に|12:1人の|16:〜のある|22:それは|28:それを|32:姉|38:〜にいた（あった）|39:〜の中に|42:〜のある|45:それらは|46:（よく）合った|49:〜に|56:変わった|62:もの|63:ある|67:気をつける|68:（watch outで）気をつけて|73:〜で|74:力|77:（外へ）出る|89:倒れた|97:姉|103:もの|104:まさに|105:ちょうどよい|106:〜にとって|107:それ|112:もう1つの	24,25:だれも〜ない|52,53:毎晩|58,59:〜と話す|93,94,95:次の日|114,115,116:朝に
pre2-112	21:〜のそばに|25:もの|26:〜と|33:〜にいた（あった）|34:〜の中に|35:それ|37:持っていた（〜があった）|41:（まちがって）いった|42:うまくいかない（で）|46:（〜から）外れて|52:（〜が）あった|56:〜と|58:〜と|61:後のほう|64:2|70:すっかり|72:それ|76:フランスの|78:ほとんど|79:〜と同じくらい|84:全部|92:置いた|94:それ|98:〜の中に|104:〜の|109:1人の|115:閉まる（時間）|123:私に|126:けれども	7,8:2、3の|14,15:とても|17,18:〜を求めた|49,50:何年も|88,89:〜にたよる
pre2-113	6:それを|7:前へ|19:彼ら|22:〜された|23:切られた|26:〜にとって|27:それぞれ|36:方向|38:あちらへ|40:1人の|42:年をとった|47:たくわえ|49:それら|52:（〜が）あった|56:それ|59:暗やみ|60:〜にとって|61:私たち|62:〜にした|63:それを|69:どれほど|95:〜された|96:それらは|97:上がった|101:乗せた|103:中へ|106:〜の中に|122:もの|123:終わる	1,2:〜しなければならなかった|11,12:一晩中|17,18:〜の全部|77,78:とうとう|82,83:〜を見た|109,110:〜を見て
pre2-114	1:大事である|9:やめる|10:とること|11:それを|13:バン（人の名前）|15:1人の|19:それを|24:〜にとって|25:彼|27:持っていた（〜があった）|28:2|31:〜の|35:その|41:脂肪|43:（散歩を）する|44:散歩|51:〜するために|55:取り出す|58:取れて|59:それを|68:くらい|77:（threw awayで）捨てた|79:向こうへ|90:だれ|94:〜の単位で|100:〜するために|108:〜した|110:持っている|117:ただ1つの|118:人|122:それを|125:〜と|126:火をつけた	39,40:〜がなくて|74,75,76:1つ（1人）ずつ|87,88:〜より多く
pre2-115	8:ひどい|9:こと|10:〜する|11:彼女|13:持っていた（〜があった）|24:〜に（気づいて）|25:それ|29:それ|36:〜するのに|37:助ける|38:彼女を|43:〜していた|53:（〜に）なる|54:うまくいかない（で）|60:〜に|80:強く|81:（とても…）なので|85:その|94:持っていた（〜があった）|98:見た|100:（辞書などで）調べて|101:〜の中に|114:もの|117:あなたは〜だろう|119:それを	19,20:2、3の|39,40:まるで〜のように|67,68:あきらめた|88,89:〜を書きとめた|121,122,123:結局
pre2-116	9:矢|15:最初に|21:倒れる|32:彼女を|37:彼女に|50:はし|56:トランプの|57:トランプの札|60:（茶色い）葉|61:〜のある|69:進んだ|73:彼女を|76:いっしょに|77:〜といっしょに|78:彼女|86:（let goで）放した|87:（let goで）放す|90:強い|91:打撃|97:それ|102:（離れて）さっと|104:外れた|108:（頭などを）ふった|116:もの	3,4,5:〜でできていた|16,17:〜のしかた|43,44,45:1つの
pre2-117	4:中へ|6:無料の|7:〜に|8:その|9:とき|11:あなたを|12:〜すること（を）|21:それ|27:〜まで|28:10の|32:それ|40:（中へ）入った|41:中へ|42:〜として|64:〜と|74:〜するように|76:それを|93:それを|95:〜するために|97:ひっくり返して|98:（硬貨の）表|107:働く|113:〜の間|121:それを	23,24,25:〜の数|30,31:〜より多く
pre2-118	2:〜にいた（あった）|3:（〜の状態）で|5:ぐるりと|17:そう|25:電話|31:〜すること（を）|38:（〜を）した|40:点検|52:どれほど|61:取り出す|62:1つ|65:もう一方|72:軽い|82:開く|84:だれも|87:（leave outで）のけ者にする|89:抜かして|95:1人の|96:もう|100:〜の中に|119:その	42,43:〜を見た|50,51:〜を見積もった|78,79:〜するように
pre2-119	3:1人の|5:〜するように|7:じっとして|12:年をとった|14:〜を|16:見た|19:一生けんめいに|26:ほとんど|28:何|36:〜される|37:切られた|44:〜する（ように）|48:あなたを|53:筆|57:〜することによって|58:運転すること|70:これを|78:（壁に）ぶつかった|85:大声で|86:その|93:彼らに|94:みんな|96:1人の|111:それ|117:〜のある（〜を持つ）|120:〜に	50,51:〜を置いた|61,62,63,64:つまり|101,102:だれも〜ない|109,110:ちょうど〜のように
pre2-120	3:〜していた|5:細い|15:〜にした|17:前ほど〜でなく|23:長|32:それを|34:〜させる|36:（はなれずに）もつ|40:もの|41:変える|42:それを|55:それを|56:こわす|57:それを|64:負担|65:〜にする|66:それを|80:わかった|81:だから|84:それを|86:それら|90:土|91:〜と|94:〜された|100:もの|108:（後ろの動詞を強める）|113:それを|116:もの|117:〜された|118:失われた|119:その|124:その	43,44:少し|61,62:〜したかった|88,89:〜を置いた
pre2-121	1:年をとった|4:〜に対して|7:〜していた|8:絶えかけて|9:だれが|11:それを|12:全部|13:手に入れる|14:それを|16:私|19:〜すること|20:〜すること|21:支配する|23:国|33:大好きだ|40:それらは|42:彼のもの|45:1つ|49:2番目の|53:一生|54:追いかけた|55:〜を追って|56:それ|62:それ|75:ゆらした|88:どこに|89:〜している|92:〜へ|95:〜のそばに|98:彼らは〜だ|104:彼ら|105:与えた|106:彼らを|111:年をとった|119:それ|126:〜を追って|127:彼	29,30:〜を手放す|117,118:〜を求める
pre2-122	4:〜すること（を）|6:（〜に）なった|9:〜へ|17:（注意を）はらった|24:（〜に）なった|26:〜と|32:同じように|37:1人の|43:続ける|44:続けて|47:彼女に|50:（手間を）かける|52:手間|54:手品|60:私に|68:〜するのに|78:（目を）そらして|85:〜させた|86:それを|92:それ|97:どれほど|98:（疑問の文を作る）|101:それ|114:それを|115:以前に|119:取ってくる	69,70:あきらめる
pre2-123	2:〜に|9:〜のある（〜を持つ）|13:〜に|15:とき|16:以前に|20:2|21:1人の|26:工事|27:〜の（仕事を）|31:そこに|32:止めた|33:それを|34:〜の間|36:しばらくの時間|38:〜するつもりだった|39:〜すること（を）|40:〜に|49:〜する|53:見せる|54:それを|62:〜させた|72:取りもどす|94:それ|95:どれほど|96:深刻な|110:〜も|114:〜される|115:決まった|116:すっかり|118:言った|119:私たちに|120:〜がいる|123:そこに|126:彼は〜している|128:〜を使って|129:それ	45,46:〜したかった|64,65:立ち去る|66,67:永久に
pre2-124	10:自然のままの|13:〜から（できていた）|14:9つの|17:全部|28:それら|29:（疑問の文を作る）|31:バラ|35:そこに|36:（〜が）あった|38:どれも|45:それ|49:力|58:土|62:それを|63:中へ|76:取りもどす|77:それを|79:ある|82:（〜が）あった|90:〜させた|91:それを|92:始まる|93:それらは|94:舞い上がった|106:その|108:4|118:作られた|120:それら|124:おどる	54,55:まわりじゅうに
pre2-125	2:〜へ|11:死んだ人たち|15:すばらしい|16:〜するための|23:誇りに思って|24:〜に|33:はげしい|35:〜される|46:持っていた（〜があった）|49:とっておかれた|52:彼らが〜する（とき）|53:〜される|54:必要とされた|58:（〜の状態）で|60:全部|61:用意されて|62:〜のそばに|66:〜の中に|71:（〜と）鳴った|72:（切れて）止まって|77:（時間が）終わって|85:それを|87:（〜が）あった|90:〜と|93:難しい|101:置く|104:〜の中に|106:代わり|113:（〜が）あった|114:そこに|117:雨が降る|121:〜で|128:泣いた	30,31:だれも〜ない|110,111:まるで〜のように
pre2-126	10:それを|14:〜が（できる）|15:壊すこと|21:それを|27:戦い|34:戦場|36:〜に対して|37:それ|41:した|45:〜に|56:それを|60:〜に|61:彼|69:〜した|70:こわした|71:それを|81:〜に向かって|84:保たれた|86:彼|93:〜するように|100:いいえ|107:〜と|108:うめた|109:それを|112:通りぬける|113:通りすぎて|123:〜ごしに	102,103:すわった
pre2-127	3:私たち|6:そこに|7:持っていた（〜があった）|14:〜するための|16:それを|18:権利|26:持っていた（〜があった）|29:1つ|36:郵便|37:局|40:持って行く|41:それを|49:もの|51:〜にする|52:生活|61:鳴る|65:だれが|71:心配になった|72:〜とともに|75:1人の|84:もの|95:どれほど|96:どれほど遠く（に）|97:それらは|102:〜する（ように）|109:〜と|111:もう|115:そこに|126:（なくて）さびしく思う|127:それ	1,2:〜の全部|21,22:2、3の|38,39:〜したかった|56,57,58:時々
pre2-128	7:受け取った|8:それを|11:ヒル（人の名前）|12:〜するとき|15:それを|17:（〜が）あった|24:〜に|28:（ちらっと）見た|34:〜の間|37:〜で|44:印刷|45:だから|51:1つ|53:持っていた（〜があった）|54:それほどの|57:愛する|58:彼女を|63:〜するための|65:彼女を|68:それを|76:それを|77:（〜に）させた|79:動き出して|82:返事として|84:（〜を）した|96:例|106:（〜する人を表して）〜が|107:彼女|108:〜すること（を）	102,103:〜を求めた|122,123:〜を見る
pre2-129	2:〜にいた（あった）|3:〜に|7:〜を追って|8:それ|13:道|19:作られた|20:〜するために|22:彼らを|25:1人の|32:続けて|35:（〜が）あった|37:そこに|44:（〜が）あった|48:こと|49:ぶつかること|51:持っていた（〜があった）|54:もの|58:〜も|59:（薬を）飲む|70:〜に|75:〜にいた（あった）|77:そこに|79:横たわっていた|85:〜であること|99:それを|100:〜を通して|113:（〜が）ある|118:そこに	80,81:ベッドで|83,84:〜について考えた
pre2-130	3:彼のもの|6:〜について（の）|9:〜の間|14:有効な|15:〜の間|16:その|23:〜していた|24:終わりかけて|33:いいえ|41:もの|50:もの|54:それ|65:それ|67:それを|68:私は（よく）〜した|72:親切な|74:それ|75:その|89:〜するための|92:〜にする|93:それを|94:〜と同じくらい|101:持っていた（〜があった）|104:〜と|105:別のもの|109:それを|111:〜していた|113:〜するつもりで|114:〜する（つもり）|117:これ|119:持っていた（〜があった）|122:〜も|125:そこに	47,48:それから|52,53:〜の半分|63,64:〜の世話をした|115,116:〜をがまんする
pre2-131	4:〜される|5:〜にされた|16:廊下|17:〜にする|18:それを|21:〜へ|23:端|30:方向|32:言った|39:〜を（備えて）|43:入れた|44:中に|46:〜された|47:必要とされた|52:それ|54:それを|56:平らに|57:全部|60:（〜という）状態で|69:〜の中に|76:それを|77:〜の中に|82:もの|83:〜に包まれた|88:〜すること（を）|91:開ける|92:それを|108:ためした|109:それを|110:その|117:もう1つの|121:答えて	2,3:〜しなければならなかった|13,14:〜したかった|72,73:〜を取り外した
pre2-132	10:それを|13:〜された|14:判断された|15:〜するのに|20:私は〜したい|21:（would likeで）〜したい|22:〜すること（を）|26:それ|31:〜として|32:（もう）終わりで|36:どれほど|39:〜について|40:彼|43:こと|50:そこに|59:〜が|62:〜すること|63:好きになる|64:彼女|65:そんなに|70:それを|74:番号|76:持ち続けた|77:それを|82:それらは|87:1人の|91:〜から|93:速い|102:近くへ|104:横たわった|105:横に|108:（got onで）乗った|109:乗って|113:苦労|117:最後に|122:最初に	51,52:ただで|55,56:〜したかった|85,86:ある日|96,97,98:〜の前で
pre2-133	1:年をとった|9:落ちて|11:〜にとって|15:〜にとって|20:2つ|22:1つ|24:終わって|26:〜の間に|35:〜と|43:〜すること（を）|44:（〜に）なる|51:（beenで）〜されて（いた）|58:〜すること（を）|59:気にかける|61:着た|74:（get ridで）取りのぞく|75:〜を（取り除く）|78:せりふ|79:（〜から）自由な|81:それ|83:続ける|94:〜に|98:それを|100:そこに|107:彼|111:おさえる|113:おさえて|117:彼のもの|120:2人|122:彼ら|125:〜から|127:前の	29,30:昼に|67,68:〜するように|102,103:〜をぬいだ|115,116:〜をぬいだ
pre2-134	5:〜と|8:静かな|10:（〜が）あった|15:年をとった|16:〜教授|28:読む|29:それを|44:〜のある|46:〜と|64:それ|65:〜と|67:もう|71:それに|73:0点|76:続いた|77:続けて|84:1つ|87:40|91:年をとった|98:〜するために|99:助ける|100:〜するために|101:読む|102:1人の|115:それらは|118:（〜が）なかった|124:〜の中に|125:それら	13,14:少しも|30,31:〜するように|48,49:〜を取り出す|85,86:毎日|88,89:〜年後に|105,106:毎日
pre2-135	8:〜に|19:持っていた（〜があった）|32:出た|33:家に|34:〜するための|35:暮らす|36:〜で|37:ほとんど〜ない|41:秘密|43:言った|44:私たちに|54:〜に|65:私たち|76:（set upで）作った|77:設けて|82:〜のある（〜を持つ）|90:〜のある|92:文字|95:空飛ぶ|97:どこに|100:1人の|103:〜を身につけて|109:それ	46,47:少しも|70,71:ある日|84,85:まわりじゅうに|110,111:〜を見て|115,116,117:〜から出て来た
pre2-136	2:（記録を）つけた|5:帳簿|12:（いちばん上の）長|17:〜していた|27:（〜の状態）で|35:なくなった|40:〜にいた（あった）|41:〜に|43:新聞|46:わきへ寄った|50:（人の）通り道|61:それを|66:（took apartで）ばらばらにした|80:持っていた（〜があった）|90:〜と引きかえに|94:動かす|109:（〜が）あった|112:下に|113:そこに|115:叫び声	19,20,21:いつも|106,107:外を見る
pre2-137	2:持っていた（〜があった）|3:9人の|8:〜に|10:いなか|24:〜に|25:秋|27:（〜が）あった|32:中へ|33:全部|38:中心の|43:育てた|44:〜するために|48:全部|54:〜していた|56:それを|66:かくれた|70:それ|80:〜すること（を）|86:〜まで|87:〜まで|91:倒れた|92:たおれて|95:背中|102:年をとった|103:年をとった|107:（トウモロコシの）穂|111:持って行った|112:それを|116:〜に|118:もう一方の|123:1つ	22,23:夜に
pre2-138	10:速い|14:（よく）〜した|15:通りすぎる|18:1人の|21:ジョイ（人の名前）|25:何か|54:（強調を）置いた|55:〜に|56:その|59:それを|60:もっと|61:大きな声で|70:私たち|74:生活|83:〜していた|86:多くの|90:そこに|93:（〜する人を表して）〜が|95:〜する|100:（明かりが）消えた|101:（明かりが）消えて|108:〜の中に	22,23:立ち上がった|29,30:〜を見る
pre2-139	0:1人の|4:過去|9:1人の|28:〜するために|38:長|42:〜に|45:1人の|46:1人の|51:止めた|52:彼らを|53:みんな|57:撃つ|61:〜させた|72:（〜が）あった|79:〜された|80:とられた|83:〜された|89:11人の|91:〜していた|92:（わき腹を）かかえて|94:わき腹|95:〜に|101:（手を）ふって|104:持っていた（〜があった）|119:彼|122:1人の	29,30,31:本当のことを言う|113,114:とうとう|117,118:〜について話す
pre2-140	9:会えなくてさびしく思った|19:〜したかった|20:〜すること（を）|21:会う|22:彼女を|25:何（よりも）|32:止めること|33:どこかに|36:それを|38:こがした|44:味がした|48:〜した|51:何|52:（疑問の文を作る）|57:入れた|58:中へ|63:〜と同じくらい|75:すばらしい|84:それを|85:全部|89:〜する（こと）|93:あなたが〜してくれるなら|94:（楽器を）ひく|96:私|107:（とても…）なので|109:両方とも|110:泣いた|128:人生	23,24:〜より多く|77,78:〜よりよい|98,99:〜を取り出した|111,112:それから|115,116:となりに（の）
pre2-141	5:〜が（足りない）|7:（〜が）あった|9:残って|10:〜するための|11:燃やされる|12:〜で|24:（とても…）なので|27:がまんする|28:それを|41:食べた|42:それを|45:〜と|48:〜していた|50:（雪などが）はげしく|55:止まる|59:それ|85:〜へ|88:それを|89:転がった|92:〜に|95:60の|100:1人の|106:演奏する|110:（楽器を）ひく|113:〜を持って|120:私たちは〜してきた|122:そこに	3,4:なくなった|70,71:〜したい|72,73:家に帰る|97,98,99:一列に|123,124:それ以来ずっと
pre1-1	7:〜ということ|9:割れた|19:機会|20:本気で言って|34:輝く|36:〜と|38:ふるえる|43:それを|47:別のもの|52:費用|54:（とても…）なので|57:〜された|58:見落とされた|72:1人の|79:〜していた|87:ゆらした|90:動かして|91:それを|100:（足りなく）なった|101:足りない|105:〜すること（を）|115:彼女を	16,17:〜を求めた|83,84:続けた|92,93,94:上下に|106,107:あきらめる
pre1-2	4:足りない|5:〜が（足りない）|19:それでも|25:〜倍|29:〜に|34:局長|38:開館|43:〜につき|48:残した|57:それら|63:会って|64:彼らを|68:何人か|69:受け入れた|71:給料|80:変わった|81:〜とともに|84:だから|91:もっと|92:〜に|94:〜と|96:〜に|99:（turned offで）消した|104:減らして|107:（電気の）料金|109:へった|110:〜だけ|118:（〜から）ずっと|121:むだにする	16,17:〜を求めて|35,36:〜しなければならなかった|59,60:〜に話しかけた|65,66,67:1つ（1人）ずつ|73,74,75:その間ずっと|76,77,78:〜の数|87,88,89:〜の数
pre1-3	3:〜するために|4:働く|5:〜に|6:8時|7:〜（のうち）に|13:一度|16:ある|30:（会議を）開いた|42:何人か|55:〜ということを|60:それを|61:〜として|68:〜した|69:隠した|86:（キーボードの）キー|92:〜にする|98:人|99:〜にする|100:それを|105:休む|118:保った	48,49:（裏切って）売りわたした|62,63:〜の一部|72,73:〜を求めた|87,88:まちがって
pre1-4	4:〜された|5:作られた|12:〜される|14:〜すること（を）|16:それを|21:約|26:合計|31:記録|32:（〜に）変えて|41:読む|46:だれも|47:押すこと|52:心臓|59:1|75:ふれること|76:はなれた所に|85:〜した|90:もっと速い|98:それを|99:〜の差で|102:〜まで|108:（〜から）自由な|109:〜から（離れて）|115:〜される|116:使われた	9,10:だれも〜ない|77,78:最初は|88,89:少し|91,92:毎月
pre1-5	0:2人の|2:経営した|5:〜といっしょに|6:1人の|15:それは|24:1人の|28:〜すること（を）|29:手に入れる|33:自分自身|38:前の|43:そこに|44:〜として|45:1人の|50:持っていた（〜があった）|60:手をたたいて|61:〜と|62:注文して|63:10の|70:〜のあまり|72:その|82:〜された|83:残された|87:それを|88:というのは〜だから|93:〜も|99:〜の中に|104:傷つけた|105:彼らを|106:というのは〜だから	13,14:少なくとも|20,21:実際は|53,54:ある日|109,110:〜にそむいた
pre1-6	12:1人の|21:（beenで）〜されて（いた）|23:〜に|34:そう|43:〜するように|46:一度も|48:それを|49:書きとめて|52:〜すること（を）|56:〜を身につけて|65:この前の|66:回|73:知っていた|74:十分な（量）|75:〜するほど|76:答える|81:勉強した|82:〜と同じくらい|91:3つの|100:〜に	15,16:〜を聞いた|77,78:今度は|95,96:〜を求めた
pre1-7	3:負けた|6:試合|15:（競技を）した|23:キャプテンの|32:（速さを）落として|33:〜に|34:（half timeで）半分の|35:ハーフタイム|57:変わる|62:いちばん|66:競技|70:〜していた|77:正確に|80:2番目の|83:（競技を）した|100:試合	73,74:だれも〜ない|102,103:疑いがないこと|112,113:一晩中
pre1-8	4:〜（のうち）に|11:たいていの|14:〜すること（を）|16:残して|21:〜の間|29:暮らした|33:〜と|34:20人の|38:運行した|40:〜に|41:9時|43:〜に|50:1人の|51:年をとった|58:上げて|63:それを|82:どれも|93:〜すること（を）|110:（空腹に）なった	17,18:〜の半分|22,23,24:次の日|64,65,66:何度も何度も
pre1-9	3:見本市|7:引きよせて|8:もっと多くの|16:（とても…）なので|24:別のもの|25:〜された|26:作られた|31:部品|35:塗られた|43:呼んだ|48:〜する前に|55:押しつけた|60:はねて|78:〜した後で|80:それを|86:増える|88:10の|90:〜につき|97:（〜し）続ける|103:〜した|105:〜に	10,11:毎年|18,19:〜のように見えた|28,29:何千もの|73,74:〜より多く|101,102:だれも〜ない
pre1-10	3:〜と|7:〜と|11:〜であること|14:1つ|19:〜につき|24:〜すること（を）|25:行動する|26:みな|39:彼らを|42:〜された|43:分け合われた|50:〜と|53:1時間|54:それらの|65:だから|68:分けた|86:〜と|87:生活|90:〜なので|92:移動|94:（時間や力が）かかった|95:2|98:（時間が）かかる|99:1時間|110:1人の	28,29:〜の代わりに|31,32:2、3の|44,45:最初は|61,62:〜より多く
pre1-11	0:1人の|1:年をとった|22:やむこと|29:亡くしたこと|36:〜の中に|42:彼女|43:〜の間|45:〜と|49:望んだ|51:〜すること（を）|52:引っこす|56:いいえ|70:（とても…）なので|81:毎〜|86:ある|94:（とても…）なので|107:もっと|110:だれ（よりも）|114:〜すること（を）|116:〜の間|121:一生	8,9:〜の近くに|24,25:夜に|40,41:〜について話す|59,60:すぐに|76,77:一晩中|84,85:毎日
pre1-12	9:負けた|18:それを|20:痛んだ|27:問題ない|33:〜で|40:〜しようと（しなかった）|44:笑う|51:おそい|54:調べた|62:〜の|64:表|70:〜と|72:〜よりも|74:〜（のうち）に|91:それを|98:〜ということを|103:（打ち消しの文を作る）	59,60,61:1つ（1人）ずつ|92,93:すぐに
pre1-13	3:〜した|4:大きくなった|6:50人の|12:〜した|14:上がって|21:始まった|22:〜として|28:〜の中に|34:申しこむ|35:申しこんで|46:〜された|47:数えられた|49:3人の|54:〜と|60:それを|61:〜の中に|72:いくつかの|77:求めて|80:〜と引きかえに|82:コップ1杯|87:〜にいた（あった）|88:〜の状態で|91:もっと多くの|96:入って来る|97:中へ|101:もっとよく|107:しっかりした	23,24:2、3の|36,37:少なくとも|43,44:去年|67,68:いくつの
pre1-14	0:修道士|3:1人の|9:〜につき|14:大好きだった|20:料理する|21:絵をかく|25:〜として|26:1人の|38:〜していた|43:記録して|50:持っていた（〜があった）|64:鳴る|71:さわること|77:（電気の）ショック|80:交差した|87:1人の|97:（お金を）かせぐ|105:無料の|114:私たち	36,37:だれも〜ない|47,48:ある日|54,55:だれも〜ない|58,59:思いついた|81,82:おたがい|90,91:すぐに|92,93:どれくらい|112,113:〜の全部
pre1-15	1:ヒル（人の名前）|2:1人の|16:持っていた（〜があった）|18:親切な|26:〜するように|41:（記録を）つけて|42:記録|44:計画すること|46:〜された|47:された|49:1人の|51:1人の|65:社長|73:〜した|79:ヒル（人の名前）|87:よいこと|88:〜にとって|92:話し合い|106:〜と同じくらい|109:30の|111:（サッカー）場	5,6:〜の半分|39,40:〜のような|98,99,100:結局|119,120:〜について話す
pre1-16	4:1人の|6:1人の|12:負けた|19:金持ちの人々|22:貧しい人々|35:〜するために|55:2|57:先で|60:〜すること（が）|63:（〜が）あった|67:1人の|68:年をとった|80:彼女|83:彼女に|94:裁判|95:（〜に）かかっていた|96:〜に|97:それら|99:社長|100:〜された|101:（責任を）負わされた|105:答える|106:〜のことで	41,42:提出した|103,104:〜しなければならなかった
pre1-17	1:前の|19:私たち|20:（〜の状態に）なった|23:（〜に）なった|25:〜のことで|26:こと|31:〜の中に|40:〜すること（を）|41:鍵をかける|43:金庫|51:（とても…）なので|71:〜と|75:中へ|80:面|89:じかに|106:以前は〜した|107:（usedといっしょに）以前は〜した|116:〜と同じくらい	17,18:〜の半分|27,28:〜のような
pre1-18	3:〜に|11:持っていた（〜があった）|18:もの|19:〜にとって|21:50の|23:2人の|26:そこに|29:報告書|33:もの|34:〜の|36:〜と|38:もう一方の|39:〜の|44:というのは〜だから|52:〜に|64:乏しい|71:〜するのに|77:大きくなって|81:〜するために|83:これを|86:1人の|89:（打ち消しの文を作る）|93:〜と|105:税をかける|112:それ|113:〜の間	46,47:〜を示した|55,56:〜より少ない|57,58:〜の半分|79,80:毎月|90,91:本当には〜ない|99,100:〜の代わりに
pre1-19	0:〜に|2:寒い|12:（眠りに）落ちて|16:年をとった|29:歩|30:つかまって|31:〜に|36:雰囲気|38:というのは〜だから|39:2人の|43:その|49:もの|51:〜させた|53:ため息をつく|62:吹き飛ばした|65:それら|66:向こうへ|77:〜の間|86:2人の|98:〜に向かって|101:〜の	9,10:一日中|14,15:仕事中に|23,24:だれも〜ない|99,100:おたがい
pre1-20	16:割れた|19:はがれ落ちて|26:だから|40:もっと|43:1人の|51:（通りの）かど|56:〜まで|58:1人の|60:広めた|63:〜するために|68:1人の|71:（〜するように）頼んだ|73:〜するように|74:植える|79:持っていた（〜があった）|87:（時間や力が）かかった|95:ただ1つの|103:〜と同じくらい|108:人間|112:それを|115:開園	105,106:まるで〜のように
pre1-21	4:〜と|5:軽い|6:〜のように|7:1人の|25:（とても…）なので|38:（took upで）（場所を）とった|39:（場所や時間を）とって|47:〜に|48:時|51:出始めて|69:〜につき|77:〜すること（を）|78:〜にいる（ある）|80:彼|81:〜する前に|82:引っこすこと|84:（〜を）した|89:一つ一つの|91:〜に|99:（〜の）ままでいた|103:おだやかな|106:ただ1つの|116:〜（のうち）に	31,32:同時に|52,53:一日中
pre1-22	10:〜された|18:流した|32:〜にいた（あった）|33:（〜の状態）で|35:状態|37:やせた|39:おおわれた|44:電話をかけた|52:1人の|56:〜しようと（しなかった）|63:〜の間|68:もっと|81:彼女|82:〜を切りぬけて|88:書かれた|92:一流の|95:彼女を|99:〜（のうち）に|111:最高のもの|112:〜の	23,24:夜に|25,26:それから|58,59,60:〜を手放す|104,105:もどって来た
pre1-23	0:〜にとって|10:〜するのに|14:〜にいた（あった）|15:（〜の状態）で|16:困っていること|20:〜の中に|23:〜と|27:（生活を）送った|29:生活|30:買って|33:（打ち消しの文を作る）|37:勉強|43:〜と|45:〜の間|50:眠り|53:学ぶこと|55:一部|58:〜される|64:少ししか（〜ない）|68:傷つけた|69:（both 〜 andで）〜も…も|72:〜と|76:〜のままだった|77:すりぬけて|78:だんだんと|80:（〜する）たび|82:手をのばした|83:〜を求めて|84:それ|89:彼に|93:〜するのに|99:考える|101:（メモを）とった|104:20の|106:〜に|111:〜が|116:難しい|118:〜（のうち）に	17,18:〜がなくて|41,42:ある日|59,60:取り去られる
pre1-24	5:〜より多くの|6:2|15:〜と同じくらい|21:初めの|34:学ぶこと|35:〜すること（を）|36:絵をかく|40:払わせた|41:彼女に|45:〜と|46:大変な|51:続いて|52:続けて|63:〜すること（が）|65:というのは〜だから|69:もたらした|74:持っていた（〜があった）|75:1人の|80:作品|94:投げられた|109:（目を）そらして|111:1人の|113:開いた|117:彼女|121:〜と	53,54,55:来る日も来る日も|59,60:最初は|92,93:まるで〜のように|98,99:実際は
pre1-25	9:もう1つの|10:考え直すこと|16:〜するほど|20:年をとった|25:作った|27:そこに|32:〜の間|33:40|42:〜しようと（しなかった）|44:変える|46:考え|47:何を〜しても|48:だれが（〜しても）|54:1人の|57:それを|69:まる（〜の間）の|71:〜された|72:必要とされた|81:〜する前に|82:署名する|83:それを|87:〜の点で|90:勉強した|91:〜と|93:それを|100:〜した後で|101:読むこと|102:それを|108:〜と|109:彼女|114:〜した|123:（手放さずに）持つ	35,36:〜を求めた|94,95:何年も
pre1-26	1:前の|18:買って|22:飛び回って|23:1等の|24:（飛行機の）等級|26:たずねられた|38:答えること|40:（〜を）した|43:〜するための|48:立ち止まること|49:〜するために|50:考える|52:〜の間|68:1人の|70:〜のある（〜を持つ）|72:太い|74:〜と|79:電話をかけて|80:1人の|81:離れていった|93:彼女|101:話し合い|103:生み出して|110:（〜する）たび|116:社長|118:彼女を	11,12:〜の一部|32,33:〜について話して|36,37:〜の代わりに|61,62:〜の半分|87,88:もどって来た|119,120,121:〜の前で
pre1-27	10:経営する|30:正確に|34:〜といっしょに|46:傷つけられた|55:〜に備えて|63:〜によって|69:〜に|78:推し量る|79:何を|85:〜を求めて|87:石油|91:10の|93:〜と|96:だから|108:石油|119:〜するのに|121:中に	41,42:〜するように|43,44:だれも〜ない|49,50:夜に|71,72:去年|105,106,107:〜の代わりに
pre1-28	2:1人の|6:〜と|8:それを|13:眠り|25:けれども|30:〜と|40:1つ|42:〜の中に|44:本来の|48:（〜に）見える|54:それらは|59:見分ける|61:もの|64:ほかのもの|70:テストする|79:だから|86:（〜のままに）された|88:1人の|97:（打ち消しの文を作る）|103:たいていの|105:（〜だと）思う|112:それ|127:〜まで	9,10:〜より多く|113,114:まるで〜のように
pre1-29	0:〜の間|1:11の|25:それを|31:点検|33:〜を通して|36:〜の間|41:（〜するように）頼んだ|42:彼らに|43:〜を求めて|48:いいえ|53:中へ|63:大変な|64:〜するのに|71:〜と|87:（とても…）なので|90:見落とすところだった|91:それを|99:続いた|100:続けて|102:続けて|103:〜の中に|105:1人の|115:〜していた|118:過ごした|122:〜で|124:〜と|125:温かい	3,4,5:次々に|15,16:となりに（の）|21,22:だれも〜ない|49,50:家に帰る|73,74:〜のいたる所に|108,109:少しも
pre1-30	5:〜と|8:1|19:〜と|27:〜していた|29:短い手紙|30:書かれた|32:〜するために|33:〜させる|36:それらは|38:2つ|39:〜（のうち）に|40:1|45:〜の間|48:ある|54:〜させた|65:1人の|86:（beenで）〜されて（いた）|87:置かれた|88:〜に|92:もの|96:選んだ|98:その|101:書いた人|109:だから|114:それは|117:もっと多くの|119:〜された|120:必要とされた|125:本人	21,22:外れた|42,43:それから|69,70:〜の世話をした
pre1-31	2:〜された|4:最悪の|5:クラス|7:それを|11:〜に|23:〜すること（を）|35:1人の|41:〜ということを|44:〜していた|45:うそをついて|47:過去|49:聞くこと|51:それ|52:もたらした|60:1人の|67:〜と|79:背中|87:話|89:それ|94:〜すること（を）|104:〜することは何でも|113:〜について（の）|116:もの|118:みんな|119:ほかのもの	95,96:家に帰る|107,108:〜年後に|121,122:〜にたよる
pre1-32	27:おおう|32:〜された|37:番号|39:それ|44:叫び声|46:〜させなかった|49:眠ること|50:（〜の状態）で|51:安らぎ|54:けれども|59:〜の間|71:言った|72:彼に|74:（そう）するように|85:列|91:はし|97:もう一方の|107:〜に|112:彼に|114:感謝|117:長く続く|122:生きる	25,26:〜しなければならなかった|40,41:夜に|82,83:〜を見て|104,105:〜がなくて|118,119,120:〜する限り
pre1-33	4:これは|7:まさに|19:言った|22:（打ち消しの文を作る）|24:（そこに）ふさわしい|25:〜に|28:1人の|30:（規則を）破った|42:試合|50:ちょうど|55:審判|58:〜のままだった|66:その|69:（音楽を）流した|81:1|88:集中した|89:〜に|93:〜までに|96:持っていた（〜があった）|97:あやつること|103:それ	51,52,53:〜の前で|79,80:〜を求めた
pre1-34	3:高く|10:ある|22:線路|27:はげしい|29:〜と|33:〜に逆らって|34:彼|36:〜していた|39:〜させないで|42:動くこと|43:〜するとおりに|44:それらは|51:線路|59:〜すること（を）|67:だきしめた|70:1人の|71:年をとった|76:感情|95:〜ということ|98:短くされた|111:〜ということを|114:〜にとって|117:〜であること|118:1人の|123:（〜の）ままでいる	15,16:〜を見て|19,20:〜の代わりに|77,78:少しも|125,126:夜に
pre1-35	7:（とても…）なので|15:それを|17:〜ということ|26:それ|30:〜ということを|37:作られた|38:〜するために|39:（〜に）見える|50:（either wayで）どちらにも|59:〜と|66:というのは〜だから|71:〜していた|73:さらに悪いことに|74:1人の|87:（〜し）続けた|89:裁判|96:1人の|98:〜のある（〜を持つ）|102:ぎらぎらした|105:中へ|106:〜を求めて|113:1人の|115:信頼された	21,22:地球上の|24,25:〜の近くに|90,91:〜を求めて
pre1-36	3:80人の|5:〜の|9:40|16:〜で|18:移動|25:変わった|32:〜していた|42:それらは|44:問題ない|45:1人の|48:1人の|54:〜を食べながら|58:新聞|63:〜させた|71:塗った|73:路線|78:（目を）ひいた|85:それ|90:みな|92:〜を身につけて|93:くすんだ|94:灰色|97:〜している|98:移動|100:それを|103:〜にとって|110:明かりのついた|120:（とても…）なので|122:やめる|123:歩くこと	26,27:少しも|82,83:遠くに|107,108:夜に
pre1-37	4:〜と|8:傷つけられた|11:2人|16:〜と|21:どこへでも|34:1つ|38:けれども|41:〜に|45:〜に|55:考えること|56:〜について|61:（broke outで）急に起こった|62:急に始まって|66:1人の|70:それを|72:30の|80:一度|81:〜（のうち）に|94:だれも|97:〜だと|104:〜の|117:それを|122:〜の間	52,53:夜に|88,89:まるで〜のように|95,96:〜という結果になった
pre1-38	9:試合|10:〜の間|16:（時間を）かけて|19:大変な|20:きつい|26:〜と|37:言った|43:（打ち消しの文を作る）|45:重要である|52:投げ捨てる|55:〜に向かって|56:彼|58:6つの|64:負けた|71:1人の|74:〜していた|77:（〜し）続けた|82:試合|84:もう一方の|85:（争う）一方|89:うしろへ|95:すばらしい|103:〜に|104:3人の|115:得点|117:〜の状態にした	27,28:少しの|40,41:まるで〜のように|50,51:〜したかった|90,91,92:何度も何度も|99,100:いつものように
pre1-39	2:〜していた|19:とても（〜ない）|23:（音を）出した|28:〜の状態にした|52:明らかに|57:2|67:〜を|73:（数や量が）へって|74:〜まで|76:3分の1|78:この前の|83:可能性|85:1つ|86:〜（のうち）に|103:（話を）した|107:〜で|108:元気|109:〜と|110:情熱|112:みんな	15,16:〜より多く|38,39,40,41:私たちのじゃまになって|54,55:〜について考えた|113,114:起きた
pre1-40	4:（〜に）ある|6:平原|10:〜した|17:〜するほど|22:そこに|23:1人の|33:平方の|36:別のもの|51:〜にいた（あった）|52:〜の中に|53:それ|58:光景|62:死体|63:引きさかれた|66:それら|70:〜と|83:（とても…）なので|88:（〜を）した|91:〜ということ|95:〜までに|104:〜と同じくらい|107:以前に|110:へらした|112:ごみ	37,38:順番どおりに|46,47:だれも〜ない|59,60:何百もの|117,118:〜の半分
pre1-41	1:キャプテンの|2:試合ぶり|6:〜の|10:〜される|12:〜と|13:彼女|18:持っていた（〜があった）|21:〜の|32:少しの|44:終わらせる|47:〜の|59:ためした|65:（手を）上げた|69:（〜の状態）で|75:彼|78:ハエ|79:〜の中に|84:リズム|87:彼女|88:〜と|92:（〜自身の力）で|94:〜するにつれて|97:続いた|98:続けて|101:〜になって|102:もっと激しく|110:折れた|113:〜を通りぬけて|116:それでも|121:競技	4,5:だれも〜ない|25,26:消えた|27,28:それから|29,30:もどって来た|103,104:毎日
pre1-42	9:堂々とした|10:（とても…）なので|12:小さくする|18:〜に|21:見た|27:結婚式の|46:そこに|48:〜（のうち）に|51:それらは|57:〜から|66:〜の間|67:70|74:1人の|77:（よく）〜した|90:私たち|106:引き起こされた|108:混じった|125:夢に見る|126:〜について|127:それ	64,65:毎日|82,83:ある日|102,103:だれも〜ない|121,122:〜年後に
pre1-43	7:待遇|11:〜と|15:だれ（よりも）|26:持っていた（〜があった）|40:〜された|41:むかえられた|45:〜と|52:〜しようと（しなかった）|59:1人の|60:死にかけた|62:検査|68:はるかに|81:点検|86:持っていた（〜があった）|89:〜した後で|90:見ること|91:それを|93:みんな|95:彼女を|96:〜すること|102:たばこを吸うこと|105:石油|115:痛めた|129:信頼	35,36:〜に話しかけた|77,78:〜を求めた|82,83,84:何度も何度も
pre1-44	0:2人の|25:人|26:〜と|35:（打ち消しの文を作る）|43:見た|44:見下して|46:彼女|49:彼女を|57:深く|67:人|73:彼女|77:年をとった|81:〜のことで|88:〜することによって|97:彼|101:人|103:（〜が）ある|105:役に立つこと|115:別々に|126:おどって|127:〜の中に	71,72:〜からはなれて|107,108:一晩中|121,122:とうとう
pre1-45	4:（〜が）ある|8:大好きだ|9:もっと|19:（まちがって）いく|20:うまくいかない（で）|37:その|40:〜させる|43:気分の悪い|63:たたいた|71:みんな|86:〜された|91:招いた|96:〜の間|99:〜について|104:〜することが|115:1人の|118:もの|119:見つけられた|120:〜に|123:見える	5,6:だれも〜ない|31,32:どれくらい|87,88:まるで〜のように|100,101:何をすればよいか
pre1-46	18:〜すること（を）|23:ゆがんで|26:1人の|31:彼|37:ごみ|41:それは|57:〜にした|58:それを|62:〜すること（を）|63:（競技や音楽を）する|68:それを|71:何（よりも）|72:〜の|79:〜と|87:力|92:（〜の状態）で|114:消えかけた|123:流れて|124:〜をつたって	13,14:もどって来る|29,30:〜を見た|33,34:まるで〜のように|69,70:〜より多く|75,76:毎朝|88,89,90:夕方に
pre1-47	0:〜に|4:〜として|5:1人の|10:〜することが|20:彼女を|28:彼女を|29:〜と|34:落ち着き|37:〜すること（を）|38:ふるえる|42:歌詞|43:〜と|46:彼女を|50:隠れる|54:（〜の状態）で|56:〜の間|72:感じて|75:〜として|90:自分自身を|98:〜ということ|99:偉大な|103:それらの|105:彼女を|107:彼女に|115:〜の間	48,49:〜したかった|60,61:家で|63,64:〜を見直して|68,69,70:何度も何度も|82,83:〜したくて|86,87:〜したくて
pre1-48	0:〜として|1:1人の|6:〜に対する|10:〜すること（を）|12:もっと早く|17:〜としては|25:〜に|35:〜で|45:（〜が）あった|49:〜と|58:〜と|62:だれか|66:保った|77:帆|78:〜を材料に|79:〜で（作って）|82:（〜が）あった|85:〜するための|93:〜と（戦って）|94:それ|102:〜に対する|106:〜と|110:生きた|111:〜の間|114:〜と	28,29:出発する|42,43:最初は|95,96:夜に|125,126:あきらめた
pre1-49	2:ほった|3:細い|7:（金属の）板|9:持っていた（〜があった）|17:〜させた|28:最初に|32:〜に|34:うしろ|39:1人の|42:逃げる|46:〜としては|49:1人の|58:〜の中に|65:安らぎ|68:持っていた（〜があった）|74:燃えていた|75:〜の中に|76:彼|77:〜すること（を）|84:いなくなった|88:〜すること（を）|91:すばらしい|94:一つ一つの|96:〜の間|97:2|104:すごした|109:〜について|111:昔の|114:きざんだ|118:銀|128:〜される|129:忘れられた	22,23:〜のために|99,100:とうとう|123,124:〜するように
pre1-50	3:1人の|6:40|9:だれか|11:〜ということ|25:あなた|26:だから|34:〜ということ|40:最悪なこと|42:何より（いちばん）|48:（打ち消しの文を作る）|50:気にかける|52:持っていた（〜があった）|54:〜するための|69:（声を）荒らげて|73:それ|75:持っていた（〜があった）|76:すばらしい|79:まさに|83:〜と|85:〜するべき|100:こわれた|106:というのは〜だから|116:明るく|124:（beenで）〜されて（いた）|125:いっぱいにされた	61,62:毎日|80,81:何をすればよいか|119,120:まるで〜のように
pre1-51	2:1人の|5:〜ということを|10:〜される|11:建てられた|15:むかえた|24:うまくいく|32:まかせる|36:あなた|46:1|60:された|63:考えること|67:1人の|75:（心が）沈んだ|90:〜に向かって|97:〜ということ|102:〜に|105:1人の|107:（〜の状態に）なった|109:〜で|110:生放送の|115:みんな|123:彼女を|125:彼女に	61,62:〜がなくて|127,128:毎晩
pre1-52	1:（〜が）あった|15:1人の|18:〜していた|23:というのは〜だから|32:〜すること（を）|34:よいこと|35:〜としては|41:〜のように|46:〜で|55:燃えるような|59:（踊りの）ステップ|67:彼女|71:感じて|74:彼女|89:〜のような|90:これ|96:〜にいた（あった）|97:（〜の状態）で|100:（とても…）なので|109:（明かりが）消えた|114:もっと多くの|121:ふり返って	8,9,10:上下に|25,26:〜を求めた|122,123,124:何度も何度も|126,127:家に帰った
pre1-53	0:〜として|1:1人の|4:持っていた（〜があった）|12:1つ|13:〜の間|15:〜として|16:1人の|17:建てる人|23:〜する前に|24:それらは|29:持っていた（〜があった）|31:〜という|38:持っていた（〜があった）|43:感じ（勘）|55:広めた|59:（〜の気持ち）から|60:〜から|74:あなたに|77:（〜の状態）で|78:うんざりした|79:〜に（あきて）|89:くずれ落ちた|90:〜と|100:ふり返って|102:みんな|104:〜ということを|124:最も幸せな	10,11:〜を見る|26,27:ある日|64,65:〜したかった|68,69:いくつの|111,112:〜の代金を払った
pre1-54	2:経営した|6:みんな|8:灰色（の服）|9:だから|11:（〜が）あった|21:読書|22:〜された|23:された|40:〜に|43:みんな|47:作品|58:1人の|61:これを|63:〜された|64:いっぱいにされた|77:〜の間|80:秒|83:絵をかく|84:〜といっしょに|85:私|88:（〜を）した|91:残って|92:〜の中に|98:〜の中に|103:（〜という）状態で|111:売れた|117:1人の|123:年をとった|127:大きく	13,14:だれも〜ない|44,45:〜を笑った|53,54:〜したかった|55,56:〜で死ぬ|95,96:何年も
pre1-55	4:（〜の状態）で|9:〜と|25:〜で|27:もの|33:前の（もの）|36:眠り|37:もたらした|42:〜をめぐって|49:感じて|57:（beenで）〜されて（いた）|58:言われた|59:〜について|63:（とても…）なので|75:1人の|82:彼|84:従った|87:持っていた（〜があった）|89:〜と|91:3つの|93:〜に|114:長い間|117:〜として|119:最悪のもの|120:〜の|122:国	15,16:〜に話しかけた|38,39:〜するように|69,70:〜より少ない|80,81:〜のほうを向いた
pre1-56	0:2人の|11:（〜が）あった|16:〜と|23:1人の|28:〜と|32:1人の|35:〜にいた（あった）|44:忘れられた|45:（〜の状態）で|50:覚えている|53:傷つけた|54:というのは〜だから|64:持っていた（〜があった）|68:〜のある（〜を持つ）|73:（let goで）放した|74:（let goで）放す|85:自分で|91:持っていた（〜があった）|94:〜するための|98:〜させなかった|102:それを|108:その|118:（〜の状態）で	8,9:最初は|79,80:〜を待った|95,96:起きる
pre1-57	2:大きくなった|10:写真|16:引きつけた|17:彼女を|21:上司|26:（〜が）あった|29:泣いた|32:ある|36:1人の|37:年をとった|40:倒れた|46:〜について|54:年をとった|77:〜すること（を）|78:そうじする|83:感動させた|85:というのは〜だから|89:（〜するように）頼んだ|90:彼女に|91:〜するように|93:それを|106:そこに|112:ぬいで|113:〜と|117:安らいで|124:彼|127:私に	11,12:毎朝|67,68,69,70,71:また立てるようになって|86,87:だれも〜ない
pre1-58	8:自分自身|13:（とても…）なので|15:隠れた|22:〜への|32:〜について|36:兄|37:1人の|52:〜と同じくらい|56:願う|61:おさえて|69:閉店した|71:（〜が）あった|91:無料の|95:1人の|99:だました|100:彼女を|103:というのは〜だから|108:それを|112:（うらみを）いだいた|120:過去	82,83:だれも〜ない|109,110:少しも|116,117,118:〜を手放す
pre1-59	2:〜の状態にした|15:（〜の状態に）なった|26:マーク（人の名前）|29:〜で|31:〜のあちこちを|37:じっとして|40:〜にたよって|41:1人の|44:大きくなった|50:〜される|51:された|58:（約束を）守った|62:マーク（人の名）|65:気分の悪い|67:〜の中に|69:おなか|85:ある|88:〜された|89:打たれた|93:〜と|105:〜していた|107:マーク（人の名前）|110:持っていた（〜があった）|112:〜するための|127:〜まで	18,19:ベッドで|20,21:一日中|72,73:握手した|78,79:〜の一部|96,97:目を覚ました|120,121:実現した
pre1-60	2:決勝|7:〜するために|8:節約する|11:それは|31:試合|32:1人の|34:（規則を）破った|38:〜された|43:（競技や音楽を）する|44:〜の間|57:（〜の気持ち）から|58:〜から|61:〜すること（を）|71:キャプテン|73:もっと|84:〜に対する|85:彼|88:〜について|91:最初に|97:〜へ|99:〜という|106:それを|111:みんな|124:（〜が）あった	28,29:〜からはなれて
pre1-61	6:〜の|11:彼女を|37:〜すること（を）|49:〜していた|52:やめた|53:働くこと|62:〜させる|70:彼女に|72:追加された|88:〜で|89:情熱|96:攻めた|103:〜（のうち）に|104:2	4,5:だれも〜ない|29,30:〜に話しかけて|73,74,75:〜に加えて|112,113,114,115:同時に
pre1-62	0:〜に|17:1人の|20:中へ|26:彼女を|37:人|39:〜のための|40:その|44:1人の|47:これは|52:〜にいた（あった）|54:最初に|56:年をとった|61:こちらへ|69:全部|72:〜としては|73:生まれつきの性質|82:助ける|93:止めた|103:叫び|105:響いた|106:〜の中に|110:〜のように|111:1人の|113:（腕を）まわした|117:彼女|118:〜と	65,66,67,68:〜の真ん中で|80,81:〜したくて
pre1-63	3:暑い|7:〜で|17:〜するのに|24:前の|28:（打ち消しの文を作る）|35:言った|40:それらは|44:（〜が）あった|47:〜の|50:〜に|54:問題ない|56:〜に|58:それらは|64:みんな|71:いくらか|74:（〜に）なった|76:〜に|80:1人の|85:（とても…）なので|87:隠れた|92:1人の|96:中へ|97:1人の|99:〜のある（〜を持つ）|102:笑い|103:〜と|113:難しい	66,67:〜を心配して
pre1-64	5:役|11:〜ならいいのにと思った|12:〜ということ|14:持っていた（〜があった）|15:それを|24:毎〜|25:（〜する）たび|28:（beenで）〜されて（いた）|29:ほめられた|30:〜よりも|31:彼|37:（backといっしょに）仕返しする|39:（payといっしょに）仕返しして|40:〜することによって|41:隠すこと|50:どれほど|58:〜も|63:尋ねること|70:〜を|79:1人の|81:その|82:ふうに|84:変わった|87:手伝って|91:せりふ|95:〜だと分かった|96:守って|98:秘密|101:彼に|102:〜に|113:両方とも|117:感じて	21,22:何年も|92,93:毎日|115,116:家に帰った|121,122:一晩中
pre1-65	0:〜に|7:〜で|11:〜のそばに|16:考えこんで|17:（〜の状態）で|19:考え|20:その|30:（とても…）なので|35:それを|37:彼女を|38:〜のことで|43:（beenで）〜されて（いた）|69:〜へ|72:〜するとき|76:（散歩を）した|78:散歩|79:〜のそばに|90:〜の状態にした|102:彼女を|112:〜すること（を）	31,32:だれも〜ない|44,45,46:〜の前で|82,83:〜がなくて|85,86:少しも|104,105,106:本当のことを言って
pre1-66	3:1人の|9:みんな|17:〜と|30:持っていた（〜があった）|35:見分ける|47:やさしい|50:〜と|53:次のもの|61:〜にする|66:演奏|69:それ|76:（〜が）あった|87:〜ということ|89:〜の中に|97:見せた|98:彼女に|101:最初に|108:親切な|114:〜するための|115:続ける|116:続けて	13,14:〜についての話|48,49:ある日|67,68:〜を笑って|70,71:まるで〜のように|78,79,80:次々に|81,82:毎週
pre1-67	0:年をとった|3:1人の|13:3つの|15:〜につき|18:十分な（量）|19:〜にとって|20:彼|24:折った|41:〜に向かって|43:〜のことで|56:1人の|58:入れた|64:〜するために|72:〜するのに|76:だれにも|78:1人の|81:ジョイ（人の名前）|83:〜すること（を）|90:〜の|100:〜で|105:彼らを|106:〜することによって|107:とぶこと|119:階|122:声に出して|123:声に出して	102,103:ある日|124,125,126,127:初めて
pre1-68	11:〜で|17:〜と|29:1人の|38:（とても…）なので|50:（打ち消しの文を作る）|53:それを|61:1人の|70:1人|77:最初に|83:彼|85:持っていた（〜があった）|91:もの|93:（意味を）なした|98:じっとして|101:（むりに）こわした|106:彼らを|107:みんな|114:〜すること（を）|115:おさえる|116:それを|124:最も激しい	54,55:少しも
pre1-69	5:もの|10:見る|11:〜の中に|25:する|26:それを|32:〜に向かって|40:1人の|43:〜と|53:話をする|56:姉|60:〜ということ|63:終わる|66:（手を）つなぐ|71:（ただで）人に|80:（病気に）なった|84:〜していた|87:1|89:〜と|92:次のもの|104:一度|105:離れた|107:そば|120:（とても…）なので|124:私たち|125:持っていた（〜があった）|126:ぬれた（目）	77,78:去年|110,111:家に帰って来た|122,123:〜の中の1人
pre1-70	11:ある|13:1人の|23:〜と|25:〜することが|33:こわれた|38:さわること|48:〜ならいいのにと思った|53:彼女を|67:〜の間|79:これ|81:1人の|94:味を感じる|99:〜するために|101:どれほど|113:彼女に|123:とぶこと|125:1人の	20,21,22:行ったり来たり|65,66:ベッドで
pre1-71	3:〜のそばに|21:そこに|26:過去|27:〜と|35:〜として|36:1人の|45:〜と|47:〜までに|50:持っていた（〜があった）|58:〜すること|60:〜を一周して|70:〜された|84:いいえ|88:というのは〜だから|92:〜を求めて|100:〜するのに|103:彼|106:（打ち消しの文を作る）|116:（〜の）ままでいる|122:〜と	10,11:〜より多く|42,43,44:朝に|56,57:実現する|96,97:何年も|101,102:〜と話す|108,109,110:そうする気になる
pre1-72	10:ある|12:1人の|15:〜へ|22:（とても…）なので|26:彼|33:腕時計|36:聞こえなくて|43:考え|45:彼女に|46:〜するように|58:だから|60:（中に）入れた|62:中へ|68:つきぬけた|69:〜を通りぬけて|80:そこに|86:〜を（好きで）|98:土|99:〜していた|108:考え|126:〜された|127:残された	30,31:〜を見て|89,90:〜にほほえみかけて|124,125:疑いがないこと
pre1-73	14:〜するために|19:人|32:彼女|33:広めて|39:〜へ|41:1人の|45:〜について|46:たくらみ|47:〜するために|48:手に入れる|52:それを|56:指輪|60:（〜する人を表して）〜が|61:みんな|62:〜するように|68:〜として|72:彼女を|83:それ|86:〜に|88:生活|90:1人|91:これは|95:関係のあること|102:どれほど|121:〜に	74,75:家に帰る|81,82:〜を笑って
pre1-74	8:彼らを|9:〜すること（を）|13:〜と|16:〜に対して|21:彼らに|23:〜と引きかえに|29:望んだ|30:彼らを|31:〜すること（を）|37:〜と|44:石油|45:〜された|46:見つけられた|49:〜にした|60:〜すること（を）|61:会うこと|65:おどり|70:1人の|75:彼女を|80:〜するように|81:別れる|85:彼女を|90:これを|92:私たち|104:離れて|116:彼らを|117:〜と|119:彼らを	0,1:何年も|32,33:〜を手放して|39,40:ちょうど〜のように|66,67:週末に|111,112:〜するように|113,114:だれも〜ない
pre1-75	0:1人の|12:言った|14:〜するように|16:なぐること|17:彼らを|20:彼らに|26:若者たち|27:導いて|28:彼らを|29:〜に沿って|34:〜と|35:権力|37:（〜に）変えて|38:1人の|44:人|49:（beenで）〜されて（いた）|50:仲のよい|61:彼らを|62:〜として|74:〜された|89:〜すること（を）|93:もの|94:1人の|97:おびえた|100:彼らを|102:〜した後で|120:道	53,54:もう〜ない|69,70:生まれた
pre1-76	1:年をとった|9:家系|12:さかのぼって|16:ただ1つの|23:〜に|34:どの|35:民族|50:というのは〜だから|54:育てた|55:彼女を|62:（打ち消しの文を作る）|68:貴族の|72:どの|74:〜するための|76:最初に|79:持っていた（〜があった）|85:1人の|89:〜された|91:知られている|92:〜のことで|94:〜に|95:8時|97:（〜するように）言った|101:遺言|107:選ばれて|110:注意|111:〜に対して|113:悪いこと|119:これは|124:〜するための	3,4,5:〜をほこりに思った|37,38:〜に属した|70,71:〜のような|83,84:〜を笑う|125,126:〜の代金を払う
pre1-77	19:〜と|37:〜で|50:（〜の）ままで|53:彼女|54:〜の間|64:〜と|69:1人の|73:〜ということ|86:検査|89:疑問|96:人|103:彼|108:〜といっしょに|110:年をとった|114:そこに|115:〜に|117:そば|119:十分な（量）	8,9:人前で|23,24:〜を求めた|43,44:家で|101,102:〜にそむいた
pre1-78	3:始まった|5:（〜が）あった|11:みんな|12:去って|16:大変な|17:〜するために|19:〜に|26:〜と|36:到着して|37:〜（のうち）に|38:1|52:彼ら|57:彼に|77:ある|79:2人の|87:〜の間|88:3つの|90:始まった|91:〜すること（を）|97:（〜が）あった|106:はなれた所に|112:歩み出た|114:彼ら|116:（けがを）した|117:けがをして|120:もたらした|122:年をとった	8,9:何千もの|13,14:同時に|47,48:最初は|85,86:おたがい|124,125:握手した
pre1-79	3:持っていた（〜があった）|8:〜すること（を）|11:もう一方|15:〜のことで|19:狩られた|22:〜へ|34:〜した後で|37:倒れた|52:1人の|56:年をとった|76:〜へ|79:その|88:〜と|90:共同の|92:〜によって|93:緊密な|103:大きくなった|117:1人	27,28,29:〜で知られていた|43,44:〜のような|63,64:だれも〜ない|95,96,97:並んで|109,110:おたがい
pre1-80	6:（とても…）なので|11:3つの|12:文字|30:大きくなった|42:〜すること（を）|43:切る|46:〜のように|47:命令された|50:期待した|52:下げた|54:〜と|61:開いた|65:プラカード|75:起こした|91:〜について|92:そのこと|97:〜の間|109:〜へ|112:〜の間|116:失敗（without failで「必ず」）|120:（生徒）会	69,70:2、3の|121,122:生まれた
pre1-81	6:2人|7:持っていた（〜があった）|14:マーク（人の名前）|15:〜された|20:〜された|21:決められた|22:〜に|26:（打ち消しの文を作る）|35:言った|39:（打ち消しの文を作る）|58:それらは|64:〜していた|65:（ひそかに）会って|66:彼女を|71:〜に|74:マーク（人の名前）|77:それ|78:痛んだ|80:〜された|82:〜することで（に対して）|88:見た|89:〜を|96:招待されて|97:〜（のうち）に|99:昔の|102:破られた|104:もたらした|110:〜の間|111:一生|113:持っていた（〜があった）|120:がまんする|126:（〜と）別れた	41,42:〜したい|83,84,85:本当のことを言って|94,95:もう〜ない|123,124:とうとう
pre1-82	2:1人の|9:暮らして|10:〜に|26:出し物|30:まねる|34:歩き方|42:（〜が）あった|47:望んだ|55:〜と|58:焼きついた|59:〜の中に|70:〜していた|86:ゆらした|91:〜について|93:民族の|96:〜と|99:（beenで）〜されて（いた）|100:取られた|102:彼ら|106:（〜の状態）で	21,22,23,24:初めて|39,40:最初は|62,63:実際は|71,72:〜を笑って|116,117:毎日
pre1-83	2:1人の|4:〜（のうち）に|13:暮らしていた|14:（〜の状態）で|21:1人の|22:ジム|28:〜を求めて|35:生活|42:（take partで）参加する|43:（take partで）参加|47:戦い|52:〜するために|55:〜していた|59:〜するために|64:傷つけた|67:〜のあまり|76:各地の|80:1人の|87:〜するように|91:〜ということ|99:1人の|100:〜するための|102:彼に|110:うんざりした|111:〜に（あきて）|117:奥深くに|118:〜の中に	8,9:毎週|10,11:何年も|19,20:ある日|89,90:テレビで|107,108,109:結局|121,122:〜から遠い
pre1-84	4:司会者|5:保った|11:エックス（人の名前）|14:1人の|17:〜の|20:〜するための|28:その|31:〜によって|37:〜することは何でも|47:〜と|57:〜するための|58:だます|66:〜された|67:（上映を）禁止された|68:〜のことで|69:〜なので|90:ある|98:エックス（人の名前）|105:2人の|119:そこに|122:その|124:ほられた	0,1:何年も|41,42,43:〜で有名だった|44,45:〜を配って
pre1-85	9:〜と|12:養った|16:〜のように|20:〜の間|32:ひっくり返して|37:さかさに|38:1人の|46:3人の|48:〜するために|49:うばう|60:（ゲームの）こま|61:動かされる|66:〜によって|69:〜させた|73:まさに|76:望んだ|78:撃った|79:〜に向かって|82:〜として|85:〜すること（を）|86:〜にする|91:〜するほど|96:（味方に）ついて|98:（争う）一方|103:（powersと）大国|105:（打ち消しの文を作る）|107:ふみこむ|118:〜の|119:権力	120,121:〜しなければならなかった
pre1-86	3:〜といっしょに|4:1人の|9:いた|10:そこに|11:ずっと|13:だれか|27:〜するために|38:〜と|45:（〜の）ままでいた|55:共通の|58:正しいこと|60:悪いこと|66:1人の|69:考えた|74:〜された|77:小さいころの|82:〜という|84:自然に|88:そこに|99:〜していた|102:2|112:終わらせて|113:それを|120:上がって|126:次のもの|128:続けた	18,19:成長した|24,25,26:ますます多く|92,93:仲間外れにされた|94,95:母国で|104,105:〜を求めた
pre1-87	4:1人の|5:〜で|14:2|22:港の|25:〜された|26:断られた|28:〜してもよい|31:中へ|40:1人の|54:〜に|57:国|65:習慣|84:（とても…）なので|91:記事|106:越える|107:〜させなかった|108:彼らを|110:去ること|116:〜と|128:彼らに	45,46:〜からはなれて|92,93:〜のような|111,112:とうとう|114,115:家に帰った|123,124:もどって来る|125,126:外国から
pre1-88	5:〜に|7:横|8:〜と|10:〜に|19:持っていた（〜があった）|22:〜の中に|23:それ|27:〜していた|35:それを|44:〜するように|56:彼女を|69:もの|75:1人の|77:これは|85:それを|91:持っていた（〜があった）|96:〜にとって|104:見せた|107:もの|109:もたらした|111:〜に|115:1人の|124:〜で|126:育ちざかりの	16,17,18:ひと目見たところ|31,32:だれも〜ない|45,46,47:〜に近づかない|50,51:〜を求めた|99,100:とうとう
pre1-89	0:大尉|3:1人の|6:輝く|8:〜と|11:〜を身につけて|23:〜するために|25:1人の|34:〜された|35:知られている|38:〜と|44:増えた|46:〜倍|47:〜（のうち）に|51:歓迎|58:〜と|62:一度も|65:それ|75:持っていた（〜があった）|83:1人|85:〜ということを|93:〜ということを|94:それらは|99:〜するために|105:だから|110:届いて|113:〜の|115:国|120:〜される|121:扱われる	63,64:〜の代金を払った
pre1-90	2:〜として|3:1人の|4:（〜語に）訳して|5:日本語の|18:〜の間|22:そこに|24:年をとった|26:〜された|27:敬われた|39:荒い|41:〜と|42:少ない|44:1人の|48:見た|55:握る|68:たった今|71:なんて|79:（〜という）意味で|84:（笑い声を）立てた|86:笑い|95:年をとった|96:印刷業者|106:〜も|117:（努力して）得た	87,88:まるで〜のように
pre1-91	3:経験していた|6:毎〜|12:もの|13:以前に|20:（範囲に）ふくんだ|22:2つ|25:9つの|31:〜させて|34:〜ということを|35:全部|39:（〜だと）思った|46:それ|50:〜すること（を）|51:手伝う|55:上司|59:さもないと|66:新聞|68:〜された|70:〜として|75:命|85:〜ということ|106:傷つけた|107:彼らを|109:〜するつもりで|110:〜すること（を）|117:それを	42,43:はっきり意見を言った|94,95,96:〜をからかった
pre1-92	5:ほとんど〜ない|26:保った|33:〜だけ|34:1人の|36:撮影班|38:〜するために|45:口先のうまい|53:（めがねを）かけていた|59:〜の|63:その|66:番組|71:〜として|75:〜のように|77:番組|82:というのは〜だから|84:持っていた（〜があった）|86:機会|87:〜するための|88:答える|89:1人の|92:〜を身につけて|98:（〜から）外れて|99:〜から|100:流行|107:作られた|113:それ|125:〜のことを|127:〜と	29,30:〜に属した
pre1-93	4:〜すること（を）|8:それを|9:〜から（守って）|18:〜にした|20:無料で|21:〜にとって|26:土地の|38:分け前|40:それを|43:行|47:3つ目|48:役人|52:1人の|57:（takeといっしょに）取り上げて|60:1人の|67:〜すること（を）|69:法律|72:持っていた（〜があった）|81:〜すること（を）|84:〜させて|87:報いを受ける|94:感じられた|102:〜に|107:（〜が）あった|113:〜と|121:（行事を）守った	12,13:すぐに|31,32:2、3の|34,35:〜より多く|75,76:少しも|122,123:毎年
pre1-94	7:〜するように|9:〜に|17:〜だと|18:〜した|25:起こした|27:訴え|28:〜に不利な|29:彼|36:深刻な|54:連れ去って|65:（beenで）〜されて（いた）|66:見られた|68:1人の|76:〜ということ|78:〜にいた（あった）|81:その|97:〜ということ|103:〜することによって|104:捜すこと|113:〜された|114:見つけられた|115:〜といっしょに|116:1人の|119:〜された|120:自由に	79,80:仕事中に|88,89,90:1つ（1人）ずつ|121,122:とうとう
pre1-95	7:それを|10:それを|15:2|17:〜に|20:歌うこと|33:3人の|35:会って|37:ひそかに|38:〜するために|42:〜するために|45:〜することによって|49:〜をよけて|50:それ|54:（〜に）向けられた|58:〜の|66:それ|67:全部|73:1人の|75:（証言を）した|86:奏者|87:〜も|89:〜ということ|93:（take partで）参加|95:3人|102:手放して|103:〜として|108:持っていた（〜があった）|111:〜された|112:送られた|114:〜へ	23,24:もう〜ない|64,65:思いついた|96,97:〜しなければならなかった
pre1-96	4:〜のある|8:〜と|15:〜の|20:6時|25:文章|26:〜ということ|34:（打ち消しの文を作る）|41:それを|42:持ち去って|45:それを|46:（閉じこめて）しっかりと|53:〜された|54:（わきに）取っておかれた|55:わきに|59:無料の|63:みんな|67:乗ること|73:〜する（ように）|76:〜させて|78:（〜に）見える|81:取ること|88:〜ということ|90:持っていた（〜があった）|92:権力|100:それ|111:彼に	61,62:〜するように|97,98,99:〜を手放して|103,104:〜年後に
pre1-97	2:1人の|4:暮らしていた|5:〜することによって|7:年をとった|12:〜すること|14:彼らに|17:（打ち消しの文を作る）|25:〜された|35:いなくなった|40:というのは〜だから|49:〜された|51:起訴された|67:連れ去ること|75:〜については|77:にせの|81:（〜が）あった|84:〜された|85:（有罪と）された|88:刑|93:過ごした|97:〜の中に|99:独房|103:完全な	20,21:ある日|37,38:〜のように見えた
pre1-98	2:1人の|5:〜された|7:〜することで（に対して）|8:〜であること|9:親切な|11:1人の|17:そこに|21:（beenで）〜されて（いた）|22:（とどめて）おかれた|23:（〜の状態）で|25:〜の中に|35:〜を相手に|38:求めて|41:〜するように|47:〜すること|69:決められた|70:〜に|80:彼らを|81:話す|89:〜について（の）|94:戦い|98:〜するための|108:〜された|114:〜と	29,30,31:昼も夜も|82,83,84:結局|99,100,101:〜をうめ合わせる
pre1-99	11:（〜が）あった|12:〜することになって|24:それを|28:持っていた（〜があった）|36:すりぬけた|44:というのは〜だから|46:10人の|47:警官|50:〜ということを|55:教えた|65:新聞|83:〜した|84:（法を）破った|95:〜を求めて|101:〜するように|104:1人の|110:〜された|111:（〜から）遠ざけられた|115:〜の間|122:考え	17,18:だれも〜ない|48,49:確かめた
pre1-100	8:〜の外の|13:投票権|25:〜に|29:3つの|31:始まって|36:権利|41:〜と|48:それ|57:よくも（〜できるね）|65:彼ら|68:高等の|74:報告|75:〜させて|76:それを|79:みんな|82:〜ということを|91:与えた|92:彼らに|94:権利|95:〜する|97:そう|103:〜するために|108:青ざめた|113:〜と|114:裁判官|118:（しっかり）立っていた|119:しっかりと	15,16:〜を求めた|85,86:〜を聞いた|104,105,106:本当のことを言う
pre1-101	1:（賞を）取った|4:〜として|8:〜の|15:1人の|18:破った|21:〜することによって|33:作品|35:求めること|38:（争う）一方|40:望んだ|42:罰せられる（ことを）|44:〜の間|45:2|49:自由に|50:〜の状態で|55:〜するように|70:うばう|71:〜と|73:送られた|75:〜から|81:〜ということ|107:〜するための|125:権利	59,60:家で|95,96:〜するように|108,109,110:〜をうめ合わせる
pre1-102	5:3人の|8:開ける|9:それを|12:〜ということを|19:はなれた所に|25:考え|35:実行して|36:やりとげて|40:その|44:年をとった|46:〜から（だまし取って）|47:〜を（だまし取る）|60:（打ち消しの文を作る）|62:認める|65:（set upで）作られた|66:設けて|67:〜するために|68:制御する|70:取引|80:〜の中に|85:押し入った|90:1人の|95:〜された|99:〜の|101:国|102:たずねられた|103:だれが|114:〜される|115:非難される	37,38,39:次々に
pre1-103	8:（〜に）なること|9:元気な|13:請求|19:（beenで）〜されて（いた）|20:（決定が）下された|21:まだ|24:〜へ|29:倒れた|31:だから|46:検査|51:受ける|52:それを|57:（打ち消しの文を作る）|60:（そう）すること|64:〜すること（を）|68:それを|70:〜するのに|71:がまんする|75:だから|78:彼女に|81:〜と|89:苦い|90:飲み物|92:〜だと	49,50:〜しなければならなかった|102,103:まるで〜のように
pre1-104	2:速い|6:〜へ|13:彼らを|16:〜するのに|21:〜するために|26:〜と|34:〜するように|38:〜する前に|39:それ|45:こと|51:倒れた|52:〜に|56:〜していた|57:（息を）すって|63:流れて|64:〜をつたって|73:〜と|81:心臓|87:彼に|90:〜するための|91:それを|93:それを|98:生きのびた|104:最初に	105,106:列に並んで
pre1-105	14:あと|15:〜に|34:それを|39:〜を|45:ほとんど|52:〜するために|53:守る|55:〜から守るように|65:〜するのに|76:はさまった|77:〜の中に|87:（打ち消しの文を作る）|89:十分な（量）|91:（胃の）液|98:（〜自身の力）で|100:だから|106:中へ|111:1人の	24,25:〜するように|58,59:ベッドで|72,73,74:1つの|109,110:とうとう
pre1-106	1:サン（人の名前）|2:（血を）採った|7:見えた|16:〜（のうち）に|18:少しの間|20:変わって|23:〜へ|29:〜された|44:〜にとって|55:〜の中に|56:彼女|58:（養分を）取った|59:〜を（えさに）|60:彼女|74:〜にいた（あった）|75:〜の状態で|77:〜の中に|82:育つ|92:だから|94:（〜の）ままでいた|102:〜と|111:〜にとって|114:〜に|116:1人の	99,100:〜のような|119,120:生まれた
pre1-107	1:ベル（人の名前）|9:ほとんど〜ない|13:〜される|14:作られる|18:試合|25:残って|28:1人の|34:〜するために|36:（throw upで）はく|37:別のもの|38:〜していた|42:40|50:〜と|52:具合の悪いこと|55:だから|60:〜といっしょに|61:1人の|66:彼|67:〜の間|75:持っていた（〜があった）|84:〜について|88:〜と|93:1人の|95:〜するために|102:休み|111:効く|112:〜に対して	22,23:〜がなくて|26,27:少しも|47,48:〜のような|57,58:〜を求めた|64,65:〜と話す|77,78:〜より少ない|85,86,87:手を洗う|91,92:毎日
pre1-108	0:〜に|13:ためした|14:以前に|22:それを|29:そのとき|32:経験していた|38:（とても…）なので|41:〜の|45:1人|46:〜の|47:4人|53:〜するための|54:おさえる|68:つらい|85:〜させた|89:〜するとき|92:〜に|99:持っていた（〜があった）|102:〜する一方で|109:治療した|110:両方	9,10:だれも〜ない|57,58:〜より多く|63,64:少しの|81,82,83:昼も夜も
pre1-109	3:〜の間|8:〜すること（を）|12:〜のせいにした|14:働くこと|24:ひどく|25:（とても…）なので|31:ある|35:（〜の状態）で|41:〜していた|42:止めて|46:（〜の状態に）なった|49:（打ち消しの文を作る）|52:〜の間|53:2|55:1人の|57:たたいた|60:〜するための|61:試す|64:けること|68:考えること|73:（〜が）あった|75:〜と同じくらい|80:〜に|84:〜していた|85:のしかかって|86:〜を|89:列|92:〜に沿って|94:背中|101:〜と|108:1人の|113:軽い|115:（軽い）刺激|118:〜するための|119:目覚めさせる|122:〜に|126:家へ	5,6:〜がなくて|38,39:まるで〜のように|106,107:毎日
pre1-110	0:〜で|6:（〜が）あった|9:だから|10:始まった|14:1人|15:〜を通して|20:心臓|21:病気|24:30の|31:持っていた（〜があった）|37:〜じゅうを|48:1人の|57:〜に|61:〜の|77:できもの|87:する|101:最初に|109:それを|117:（〜が）あった|119:1人の	12,13:〜と話す|28,29:毎年|41,42:〜に苦しんだ|64,65:〜の中の1つ|110,111:少し|114,115:去年
pre1-111	9:〜と|18:そこに|20:そこにいる|22:その|25:〜と|30:1人の|32:〜のある（〜を持つ）|36:〜と|41:本人|43:〜と|48:1人の|63:見えて|85:院長|92:ぜいたくな|95:1人の|99:〜にした|100:どの〜も|102:洗われた|103:煮沸された|104:〜と|105:（〜が）なくて|106:〜から（離れて）|108:〜（のうち）に
pre1-112	4:（動きが）おそくなって|5:（数や量が）へって|8:持っていた（〜があった）|10:心臓|17:それ|27:つき刺した|36:〜していた|37:回って|39:彼|47:読む|51:彼|59:袋|65:（〜の状態に）なる|67:（打ち消しの文を作る）|69:答える|72:1人の|75:大好きだった|79:調べた|85:1人の|87:教えた|88:彼女に|95:強く|97:両方とも|103:〜の間|107:〜にいた（あった）|108:（〜の状態）で|114:〜の|119:〜するために	6,7:毎年|14,15:生まれた|18,19,20:空中で|32,33:まるで〜のように|89,90:何をすればよいか
pre1-113	0:〜するにつれて|4:もっと細く|16:それを|21:〜（のうち）に|37:〜と同じくらい|54:それ|56:左|58:右|60:休み|62:受けとって|63:それを|64:〜として|68:〜ということ|77:〜と|81:〜するにつれて|83:変わった|84:同じように|87:もう一方|91:〜すること（を）|93:実験|95:それを|105:〜された|108:判断した|109:それを|110:そう	5,6:毎晩|18,19:〜に変わって|112,113:〜年後に
pre1-114	0:〜で|7:とけた|15:粉|17:1つ|18:〜へ|19:別のもの|20:〜に|28:（〜が）ある|32:（打ち消しの文を作る）|47:〜と|56:〜ずつ|58:〜を通りぬけて|72:すべって|73:ある|76:吹き飛ばした|79:向こうへ|80:〜（のうち）に|115:〜する（ように）|118:私	51,52:〜に変わって|87,88,89:空中で|104,105:もどって来て|106,107,108:何度も何度も|116,117:〜を笑う
pre1-115	3:2人の|6:〜すること（を）|15:暮らす|16:〜といっしょに|20:ニワトリ|21:最初に|30:もの|37:50の|42:〜の間|47:持っていた（〜があった）|50:（血を）吸った|51:〜を（えさに）|55:治療された|58:変わって|62:〜と|67:作った|72:軽い|75:使われる|77:飲み物|85:掘り出された|87:〜から|94:少しの|96:〜のわりに|100:流した|105:十分な（量）|108:〜するための|112:〜を通りぬけて|114:針金|124:はるかに	11,12:〜するように|23,24:〜しなければならなかった
pre1-116	1:追った|5:〜の|6:宇宙|14:通る|19:（〜が）あった|23:それること|27:予想された|29:〜の中に|32:くっつける|38:〜の|40:（power plantsで）発電所|60:〜していた|62:それを|68:それらは|76:難しい|79:〜される|80:入れられる|91:〜された|92:必要とされた|93:だから|94:3つの|103:（〜が）あった|109:出発の|110:地点|111:みんな|115:生命|116:そこの|121:1人|124:〜するために|125:合わせる	24,25:〜からはなれて|54,55:〜に変わった|69,70:もう〜ない|72,73:おたがい
pre1-117	2:（乱れた空気に）入った|5:荒れた|6:（とても…）なので|24:（〜が）あった|27:そこに|39:私|49:まねる|51:見た目|55:もの|63:それらは|64:産む|65:子|66:（時間が）かかる|71:見せた|72:私に|75:作られた|83:〜の中に|87:（〜が）あった|91:〜になって|98:曲げられて|99:二重に|107:〜について（の）|120:（明かりが）消えた|123:（〜に）なって	25,26:本当には〜ない|37,38:〜のとなりに|92,93:少し|103,104:すぐに
pre1-118	3:〜された|4:つるされた|10:すんだ|16:印|22:しわざ|26:する|29:〜の間に|35:〜された|36:打たれた|42:（〜の状態）で|52:横|53:〜へ|54:横|58:いったん|61:続いた|62:続けて|64:〜なので|66:動いている|67:もの|68:続ける|72:とどいた|75:〜（の範囲）内に|78:2|84:〜の|89:ただよって|90:〜として|101:それらは|103:（take inで）取り入れる|104:中へ|110:そこに|111:（〜の状態）で|112:〜といっしょに|117:もう一方|119:広がること|122:〜まで|124:（色を）変えた	39,40:遠くに|92,93,94:空中で
pre1-119	7:横たわっていた|11:太い|18:見せた|29:心臓|30:〜（のうち）に|34:つかまえた|35:それを|36:〜するために|37:読む|40:全部の|44:一生|46:〜に|53:〜の中に|68:広がる|76:均一な|79:運ばれて|87:冷たい（水）|89:検査|92:どれほど|95:通った|96:〜を通りぬけて|97:それ|99:（〜が）あった|102:使い道|111:それら|113:救う|115:〜のある（〜を持つ）	5,6:夜に|104,105:〜より多く|109,110:〜の中の1つ
pre1-120	1:基地|11:引力|14:だから|15:1人の|19:〜をこえて|24:〜される|25:混ぜて作られる|28:〜にされた|40:味がした|54:検査|61:物質|78:それを|80:基地|83:彼ら|94:〜に|98:〜について|105:回って|109:順番|113:2|117:2|120:暗やみ	31,32:たくさんの|34,35:ある日|55,56:〜を見て|91,92:〜がなくて|110,111,112:何度も何度も
pre1-121	0:2人の|1:年をとった|27:（とがった）先|28:〜と同じくらい|31:割れた|46:保った|48:もう一方の|53:生きぬいて|54:〜の間ずっと|55:寒さ|57:〜と|62:それら|66:泳いで|85:まっすぐな|100:〜させた|107:年をとった|113:（打ち消しの文を作る）|122:それ	8,9:手で|10,11:何年も|60,61:〜のいくつか|73,74:最初は|104,105:ある日|116,117:少しも
pre1-122	0:〜で|6:〜すること（を）|9:（風を）受けて|14:それを|25:回った|35:動いた|42:暮らしていた|43:〜で|56:50の|65:それを|77:作って|79:もう1つの|84:最初のもの|87:説明書き|89:それを|92:いちばん|97:盗む|110:〜すること（を）|112:（〜に）変えて|120:それを|121:〜（のうち）に	26,27,28:空中で|36,37,38,39:初めて|66,67,68:少しずつ
pre1-123	2:作った|6:型|7:作られた|9:〜のための|10:試すこと|15:走った|19:〜で|24:〜で|35:持っていた（〜があった）|39:〜の間|52:〜に|61:中に入れずに|62:〜から|84:〜するための|86:それを|90:だから|110:30の|111:枚（の紙）|117:〜（のうち）に|118:2	73,74:すぐに
pre1-124	14:持っていた（〜があった）|16:〜するための|17:切ること|22:〜させなかった|26:閉まること|38:〜につき|49:された|54:次に|58:〜と|61:動いた|62:（〜自身の力）で|88:こわれた|106:〜された|107:切られた|108:切り離されて|111:〜の中に|113:暗やみ|117:作られた|121:味がした	4,5:〜のような|27,28:ある日|118,119:手で
pre1-125	11:〜の中に|19:大変な|30:搭乗口|31:〜に|39:動いた|47:1人の|58:出なかった（返事をした）|62:1人の|67:部品|69:（beenで）〜されて（いた）|71:同じように|72:（〜されて）いた|85:消した|108:動いた|111:〜された|112:証明された|117:はげしい|118:使用|121:動く	13,16,17:実際に動かすこと|27,28:〜から遠い|64,65:〜を見た|73,74:だれも〜ない
pre1-126	0:1人の|2:1人の|5:もたらした|9:すること|10:こと|19:それを|21:字|25:歩いている|33:洗う|35:（〜させてほしいと）頼んだ|36:〜すること（を）|41:〜するための|46:部品|48:作った|51:図面|52:見せた|59:それを|67:だから|68:1人の|71:〜するために|73:〜ということ|81:そこに|82:〜のための|84:それを|88:ある|93:彼に|94:〜ということ|97:具合の悪い|99:〜していた|103:機能しなくなった|113:それを|119:それを|120:〜と同じくらい|123:できる限り|124:（〜だけ時間が）かかった|127:一生	7,8:〜のやり方|22,23:〜のように見えた|85,86,87:昼も夜も|109,110:流れ出る
pre1-127	17:（下へ）下がった|21:〜と|25:〜にした|29:軽い|31:（〜に）いた|32:そこに|33:〜するために|34:研究する|38:〜倍|42:毛|44:続けた|54:持っていた（〜があった）|58:（弱い）部分|77:ぐるりと回る|81:〜の通りに進む|85:（機械が）止まった|88:回った|97:横|109:〜された|120:組|121:1組|122:〜にとって	36,37:何千もの|49,50:一晩中|60,61:だれも〜ない
pre1-128	1:心臓|4:一度|18:心臓|20:脂肪|23:それを|37:〜の|40:〜された|41:計画された|45:切る|46:動かされた|59:彼女|60:（とても…）なので|78:うまくいく|81:（〜が）あった|84:故障|87:（明かりが）ついた|88:（スイッチが）入って|90:（電気が）消えて|96:（beenで）〜されて（いた）|99:もう1つの|101:しまっておいた|105:うまくいった|109:育って|115:〜と|119:〜している|123:〜で	24,25:〜するように|107,108:家で|110,111:少し|113,114:毎週
pre1-129	4:（beenで）〜されて（いた）|7:経営されて|10:（とても…）なので|27:1人の|33:〜すること（を）|36:それを|40:形|41:最初に|43:〜してもらった|55:6つの|58:まとめて|61:1つ|63:〜させた|67:費用|73:〜の|80:始まって|84:前のもの|90:決まった|92:〜するために|93:たどりつく|97:どの|100:最初に|102:（〜が）あった|117:（〜という）状態で	5,6:何年も|25,26:〜歳の|49,50:どれくらい|70,71,72:1つ（1人）ずつ
pre1-130	19:評価して|21:もの|30:動かして|31:彼らを|33:〜へ|52:（〜倍）同じだけ|55:〜につき|58:〜された|59:必要とされた|60:〜すること（を）|63:製品の種類|65:それを|68:〜するために|69:始まる|75:された|95:〜する一方で|108:（相手に）わたして|109:〜するために|110:〜される|111:売られた|112:〜までに|119:〜される|125:〜につき	4,5:〜に近い|117,118:〜しなければならなかった
pre1-131	5:手に職|7:1人の|8:年をとった|17:〜された|18:保管された|31:〜と|33:〜の中に|34:それ|42:知らせる|47:〜するべき|50:年をとった|52:持っていた（〜があった）|58:〜にした|68:1人の|97:〜と|101:決めた|107:それ|109:ほかのもの|110:〜される|111:測られた|115:もっと|122:（〜の）ままでいた	45,46:どれくらい|80,81:〜したかった
pre1-132	0:〜（のうち）に|2:時代|11:暮らす|12:はなれて|15:1人の|19:〜へ|21:〜を持って|29:会場|41:〜させる|42:みんな|46:みんな|57:終わらせて|58:それを|66:1人の|68:手配する|81:彼に|86:（記録を）残した|90:教えた|91:彼に|95:〜と|102:不十分な|103:少ない|117:注文|118:傷つけた|120:それでも|123:とどいた	9,10:〜しなければならなかった|26,27:〜を求めた|59,60,61,62:〜の真ん中で|92,93:何をすればよいか|96,97:何をすればよいか|114,115:〜の半分
pre1-133	0:年をとった|4:作ること|9:してきた|10:それを|11:〜の間|44:〜によって|56:もの|66:〜と|69:始まった|75:〜された|76:作られた|77:〜（のうち）に|82:ぐるりと|95:それ|96:（病気に）なった|115:止めた|122:自分で	16,17:〜のような|27,28:〜を生産した|92,93,94:〜を担当している|118,119:〜の代金を払った
pre1-134	2:動かして|18:2|21:〜と|33:貸す|35:彼ら|40:修理して|41:それを|57:〜のそばに|64:それらは|65:〜された|66:必要とされた|71:探し出すこと|73:買って|75:（時間や力が）かかった|83:どの|85:持っていた|89:1人の|92:〜していた|104:持っていた（〜があった）|117:その	79,80:だれも〜ない|100,101:まちがって
pre1-135	0:〜に|7:40|15:途方に暮れた|19:設立した|24:〜すること（を）|25:研究する|43:（beenで）〜されて（いた）|44:保管された|46:それを|47:〜になる|52:工芸|61:〜される|62:された|65:（先に）始めた|67:行動すること|68:最初に|71:頼まれた|73:（〜が）あった|80:1人の|89:1人の|99:一生|107:〜に|118:2人の|124:どちらか一方	95,96:手で|122,123:〜より多く
pre1-136	3:共同経営者|8:〜の点で|11:1人の|16:だます|17:彼女を|23:〜に|29:持っていた（〜があった）|35:そこに|44:作られた|54:〜の中に|60:〜の|62:もの|67:売れた|68:〜（のうち）に|73:注文|77:個|81:（地位や力を）持っていた|87:60人の|93:〜した後で|94:失うこと|96:注文|108:給料|112:〜している|118:〜と|121:みんな	13,14:だれも〜ない|89,90:〜を笑った
pre1-137	4:ある|5:寒い|7:民族|11:そこに|14:それを|15:〜として|23:うばって|24:それを|29:権利|31:それ|41:彼|46:力|47:〜の中に|61:それを|64:〜と|68:〜された|70:食べ物を与えられた|83:立ち上がった|87:追い出して|90:〜から|101:ガシャンという音|107:（自由に）して|108:彼らを|109:みんな|110:自由の身に|112:〜に対して|117:〜に|119:いちばん上の席	27,28:〜がなくて|56,57:〜したかった|80,81:とうとう
pre1-138	12:それぞれ|17:もう一方|18:〜された|22:増やした|23:ふやして|29:〜と|30:戦車|34:〜について（の）|35:旅行|42:印|50:そこに|53:〜された|54:送られた|55:家へ|58:9人の|61:〜するために|73:始まった|74:（〜が…する）状態で|80:〜された|81:読まれた|96:いなくなった|98:〜された|99:戻された|100:〜へ|103:〜で|110:彼ら	25,26:何千もの|36,37:だれも〜ない|51,52:何年も|108,109:〜の中の1人
pre1-139	5:1人の|31:その（紙）|33:印をつけた|39:最後に|42:〜の差で|43:9つの|52:〜される|53:作られた|55:政党|56:持っていた（〜があった）|63:〜の|64:権力|68:〜することを意味する|69:治めること|73:〜と|75:1人の|85:返すこと|89:（beenで）〜されて（いた）|90:盗まれた|97:〜と|105:（〜が）あった|111:〜であること	2,3:〜したかった|6,7:〜の中の1人|82,83:〜を求めた|122,123:〜に属する
pre1-140	0:9つの|4:〜するために|5:作る|10:9つの|11:地方の|16:州|19:（地位や力を）持っていた|20:〜に対して|24:彼らを|25:〜のように|26:1人の|27:主人|28:支配する|31:その|32:時代|40:〜された|41:なぐられた|42:〜することで（に対して）|43:使うこと|62:賛成|75:（町の）議会|77:いいえ|81:それを|86:〜するために|87:（〜のままに）しておく|88:それを|92:1人の|100:〜された|101:出された|106:認めた|111:彼らを|113:〜へ|119:〜するための|123:彼らに|129:〜してもよい	54,55:〜の一部|84,85:〜を求めた|125,126:〜しなければならない
pre1-141	8:〜ということを|13:みんな|14:ほかの国|23:〜に|24:8時|30:みんな|33:〜にいる（ある）|34:〜の中に|39:1人の|43:国|48:それ|50:昔からの|53:1人の|54:離れて|56:（争う）一方|62:（〜に）向かった|65:〜すること（を）|66:〜される|67:投票で選ばれる|69:権力|72:〜について|80:1つ|87:〜の間|93:〜について（の）|104:〜として|107:裁判官|110:持っていた（〜があった）|113:数えること|116:段階|117:〜するための|118:（〜のままに）しておく|119:それを|121:〜に	25,26:毎晩|31,32:〜しなければならなかった|76,77:〜の半分|97,98:〜するように
pre1-142	14:1つ|23:もう一方|30:止めた|34:彼ら|37:（〜の）ままでいた|41:（争う）一方|43:組織|57:5人の|68:（〜が）あった|70:2人|72:彼ら|73:（打ち消しの文を作る）|77:1人の|82:きびしい|83:こと|86:だれも|95:〜するために|102:〜になって|106:最初に	6,7:〜を信じて|62,63:〜の一部|103,104,105:一歩ずつ
pre1-143	1:年をとった|12:疑う|13:それを|19:それを|21:〜の中に|24:〜するにつれて|33:（〜倍）同じだけ|40:彼らを|41:（〜という）状態で|57:もの|60:代わり|61:〜に|72:支配する|78:〜される|79:開かれる|80:引きついだ|81:引きついで|101:〜された|102:署名されて|107:（思い上がって）得意で|116:勢いよく出て|118:〜から	9,10:だれも〜ない|51,52:外国から
pre1-144	3:持っていた（〜があった）|8:（〜が）あった|15:明かり|16:暖房|17:〜と|32:給料|34:それを|35:差し引いて|36:〜する前に|39:それを|54:帳簿|55:（文の）行|56:〜ずつ|57:（文の）行|58:〜と|65:私たちに|69:〜すること（を）|73:それを|82:〜と引きかえに|94:〜と|98:一部|111:それを|114:活気	13,14:〜のような|26,27:〜しなければならなかった
pre1-145	10:20の|12:〜につき|22:〜にする|23:計画すること|32:私たち|34:自分のものにする|45:袋|48:弟の|55:彼ら|57:叫ぶこと|58:〜に|77:続けた|78:下がって|81:〜するために|86:割れて|91:（打ち消しの文を作る）|97:彼らを|101:（〜が）ある|105:〜と|109:〜に	17,18,19:上下に|40,41:〜を信じる|49,50:〜を捨てて|62,63:〜の代金を払った|68,69:少し|70,71:毎月
pre1-146	3:（〜の状態に）なった|8:育った|11:（〜という）状態で|12:1人の|14:〜の|15:3人|16:（〜が）なくて|17:〜から|28:列になって|29:〜するために|30:取り出す|37:持っていた（〜があった）|40:2|43:〜と|46:〜するための|48:それを|56:〜まで|58:〜にした|62:暮らしていた|63:〜にたよって|67:1人の|84:1人の|90:〜と引きかえに|97:〜に|100:〜にした|102:中心の|121:〜で	93,94:少しの|104,105:〜のように見える
pre1-147	8:ちょうど|11:〜するための|12:（〜の）ままでいる|17:彼に|32:1人の|38:〜するための|40:それを|48:それを|52:〜と|58:中へ|78:その|83:それを|86:（〜が）あった|90:1人の|97:〜に|99:時代|103:〜と|108:（打ち消しの文を作る）|116:お札|121:お札|122:記された	1,2:成長した|24,25:毎月|59,60:外国から|75,76:〜を求めた|111,112:毎年
pre1-148	3:（〜が）あった|7:〜の中に|16:それを|25:前の|34:借りがあった|38:〜していた|54:〜の間|58:〜につき|66:〜（の値段）で|73:彼女を|79:〜が|84:〜と|87:わかった|88:〜ということを|110:〜すること（が）|113:請求書|118:彼女に|119:もどして	11,12:〜しなければならなかった|20,21,22:〜と引きかえに|81,82:〜のような
pre1-149	10:それ|16:1人の|18:1人の|19:年をとった|21:〜ということ|41:生きる|47:燃えるような|49:〜にいる（ある）|50:近い|51:これは|56:〜のことで|64:（とても…）なので|68:1人の|76:〜するために|77:〜のことで|79:悪いこと|84:ゆれ|85:〜になって|87:毎〜|95:〜まで|105:向けた|111:救われた|112:〜に|115:（ぎりぎりの）時	11,12:毎朝|13,14:まるで〜のように|29,30:毎週|39,40:〜すべきだ|66,67:逃げた
pre1-150	0:毎〜|5:〜に|13:〜のある（〜を持つ）|15:10の|23:賛美|32:学問|35:〜と|37:〜と|52:難しい|64:〜のある（〜を持つ）|68:〜の中に|69:それ|72:迷子の|74:みんな|80:〜と|82:〜に|85:年をとった|94:〜の中に|105:〜を求めて|112:願った|113:彼らに|115:〜と|119:生きること|123:〜であること|124:親切な	102,103:〜に求めて
pre1-151	3:物語|11:もたらした|14:みんな|28:〜ということ|31:焼かれる|34:1人の|50:（打ち消しの文を作る）|55:考えられた|56:高く（思って）|57:〜のことを|73:まるで〜のように|74:まるで〜のように|97:持ち上げて|101:それ|111:〜して（うれしいなど）|112:〜される|113:愛された|123:〜の中に|124:それ|125:（名前を）持っている	38,39,40:〜で知られていた|47,48:毎日|52,53:〜を気にする|65,66:〜を見た|120,121:〜がなくて
pre1-152	11:下げて|13:（言葉を）置きかえた|23:持ち物|36:1人の|37:背の高い|59:〜に|62:告げた|66:1人の|72:〜するとき|93:〜するのに|98:〜のことで|99:全部|104:（ひざを）ついた|111:失われて|116:親切な|119:それらは	32,33:〜に変わる|43,44:〜を気にして|52,53:〜を信じた|108,109:だれも〜ない
pre1-153	9:〜をこえて|17:年をとった|20:1人の|24:経験していた|28:旅|39:おごり|43:1人の|44:悪いこと|45:〜に違反して|50:彼に|51:〜するために|55:（〜の下に）置いて|56:彼らを|64:彼らを|74:〜するために|75:〜にする|76:それを|84:そこに|87:〜すること（を）|92:〜から|94:戦い|98:〜の中を|103:彼ら|104:〜するために|105:（〜のままに）しておく|106:彼らを|108:その	4,5:だれも〜ない|115,116:まるで〜のように
pre1-154	4:〜することによって|5:送ること|6:中へ|9:〜として|18:それを|24:焼いて|40:〜すること（を）|41:それを|44:1人の|47:年をとった|48:隊長|55:〜の中に|58:名簿|60:彼らを|65:彼らを|66:〜に|68:列|74:〜であること|76:〜と|77:もっと速い|79:彼らを|93:（休戦を）決めた|96:〜すること（を）|97:やめる|98:戦い|99:〜の間|101:しばらくの間|102:〜（のうち）に|103:その|117:始まった	69,70:夜に|80,81:〜をうばって
pre1-155	0:〜に|9:守っていた|23:10の|25:〜と|38:配置すること|46:（時間や力が）かかった|56:〜といっしょに|60:〜するために|62:彼らに|67:爆発させて|78:別のもの|81:〜された|88:捕まえていた|89:彼女を|91:彼女に|95:彼に|104:泣いた|114:始まった|117:（静かに）なった|120:（争う）一方	61,63:仕返しする
pre1-156	0:3つの|1:政党|9:支配する|11:目標|31:それ|36:戦車|37:〜と|41:負けだ|43:望んだ|49:続いて|50:続けて|51:ちょうど|52:〜のように|53:以前に|54:〜していた|55:減って|57:少ない|72:〜の中に|75:〜に|76:18歳|79:〜について|85:中へ|87:〜の間に|93:〜に対して|99:速い|107:家へ|109:ただ1つの|113:（took downで）下ろした|119:賛成と	4,5:〜するように|16,17:〜を手放す
pre1-157	1:基地|2:持っていた（〜があった）|7:〜の中に|9:港|19:それを|22:〜と|33:（通りの）かど|38:流した|43:〜させる|45:行進する|46:ある|50:（立ち）上がった|67:〜に|75:初め|81:兄|84:立ち向かった|86:〜に対して|87:20人の|93:逃げる|101:〜と|106:（話を）した|110:〜のように|113:ほほえむ|118:やめた|120:〜までに|124:いなくなった	13,14:〜したかった|34,35:一日中|58,59:〜を除いて|89,90:〜するように|94,95,96:朝に
pre1-158	26:〜と|33:減った|39:生命|41:生きていた|44:（〜が）あった|61:降った|62:〜の間|65:〜と|70:〜した後で|71:読むこと|72:その|77:続ける|78:続けて|81:1人の|83:〜するために|94:（だんだん）育てた|114:それを|115:ちょうど|116:〜のように	29,30:〜に変わった
pre1-159	2:覚えていた|14:茂った|15:（とても…）なので|18:とどいた|28:彼ら|32:のみこんだ|36:〜ごとに|39:〜にした|41:土|43:〜と|54:続いた|55:続けて|64:土|66:〜と|69:生命|77:〜について|78:終わらせること|80:使うこと|83:〜と|84:石油|85:〜として|86:〜するために|87:〜にする|100:何|105:〜に向かって|108:取ること	50,51:〜より多く
pre1-160	19:毎〜|27:そこに|31:〜をこえて|36:広々とした|43:〜を求めて|44:石油|47:いったん|48:使われた|61:静かな|70:それを|76:（胃をむかむか）させた|92:〜される|93:使われた|96:〜の間|101:発電所|107:落ちる|109:〜と|110:この前の|115:戻って来た	4,5:〜がなくて|32,33:何千もの|66,67:だれも〜ない|79,80:何百もの
pre1-161	6:深く|7:〜の中に|11:1人の|13:ほる|22:言われた|26:一生|29:〜まで|43:〜を防ぐために|45:高まる|52:〜にした|59:だから|64:もの|71:〜される|78:それらは|82:〜の中に|87:（文の）行|93:文字|94:深く|97:よく切れる|104:作品|111:それを|115:彼女|117:イメージ|120:〜の中に	33,34:〜を信じた|56,57:〜の代わりに|65,66,67:何度も何度も|68,69:〜するように|72,73:捨てられる|79,80:〜に変わった
pre1-162	4:2|8:〜に|13:作品|21:ほられた|25:印刷された|37:1切れ|38:塗られた|56:ハエ|57:止まった|59:それ|64:というのは〜だから|70:それ|75:始めた|76:〜することによって|77:（絵を）かくこと|83:〜するために|84:助ける|108:追う|110:1人の|121:続いた|122:続けて|123:〜の間	14,15:目立った|112,113,114,115:〜の終わりに
pre1-163	0:〜として|1:1人の|7:芸|8:〜と引きかえに|10:ある|25:〜と|30:〜された|32:〜を身につけて|38:完璧な|39:選ばれて|46:〜と|56:〜するほど|57:痛ませる|60:〜に|79:正確に|87:とりこにした|88:彼らを|89:みんな|94:（音楽の）音|100:（とても…）なので|103:〜する（ように）|115:写真|117:自分自身|120:1つ|121:〜といっしょに|122:彼	104,105:〜に属する|118,119:〜を求めた
pre1-164	8:（賞を）取った|19:クラス|21:みんな|34:〜の間|38:彼女を|42:よくない|52:最初に|53:彼女を|58:彼女を|64:それを|65:よく|67:〜の中に|68:彼女|75:〜ということ|79:〜までに|84:持っていた（〜があった）|93:持っていた（〜があった）|94:完全な|102:だから|105:書類|109:〜された|111:どこでも|115:投げ上げる	3,4:〜の代金を払う|35,36:毎週|45,46:〜の半分|72,73,74:少しずつ
pre1-165	16:1人の|23:〜と|26:6人の|30:〜（のうち）に|31:1|34:〜された|35:加えられた|39:毎〜|49:ちょっとした|53:〜ということを|54:年をとった|68:〜で|70:〜と|82:大好きだ|86:〜に|91:〜に|96:もう一方|97:〜するように|98:みんな|101:彼女を|102:〜までに|107:〜すること（が）|108:読む|116:年をとった	4,5:〜の半分
pre1-166	8:そこに|9:たいていの人|12:読む|20:3つの|24:次に|26:名前を言って|28:もの|38:どれほど|42:〜ということ|48:純粋な|59:難しい|60:〜にとって|61:彼ら|63:1人の|74:（〜するように）頼んだ|75:彼らに|76:〜するように|79:偶数の|83:和（合計）|89:〜すること（を）|93:まとめて|97:全体|105:変わった|111:それを|112:まちがった|117:〜の中に|121:全部|122:合計された|123:合わせて	29,30,31:1つ（1人）ずつ|52,53:だれも〜ない
pre1-167	2:〜させる|4:生きる|5:もっと長く|6:1人の|8:〜のいる|11:〜と|13:集まった|14:〜するために|18:全部|19:〜に|41:離れて|53:（打ち消しの文を作る）|56:〜ということ|59:〜させる|61:もう一方の|65:分けて|72:配置した|74:〜の|89:毎〜|90:（〜する）たび|96:それを|107:何より（いちばん）|115:3つ目	79,80:おたがい
pre1-168	3:〜ということ|10:よくない|13:（〜へ）引っこした|14:〜へ|17:1人の|21:〜していた|22:（どしゃ降りに）降って|24:〜と|27:受け取った|28:それを|30:〜に対して|35:〜を求めて|39:こと|40:受け取って|45:（〜する）たび|50:両方|60:さらに（別の）こと|66:もの|71:その|77:2|92:言い返して|93:（言い）返して|96:きつく|105:何人か|106:〜かもしれない|111:その|119:それを|120:〜することに|121:（足で）ふむこと|126:悲鳴（のような鳴き声）	33,34:〜を調べた|94,95:すぐに
pre1-169	3:1人の|13:〜された|16:1人の|18:〜の|25:〜と|46:足りる|55:（文の）行|59:最初に|62:使われる|88:（とても…）なので|94:なんという|105:反対の	8,9:生まれる|66,67:ある日
pre1-170	13:ほる|18:〜として|19:1人の|23:〜のそばに|24:1人の|25:1人の|26:年をとった|33:〜のそばに|40:〜で|46:〜と|49:〜の中に|50:それ|53:〜される|59:1人の|80:〜と|84:〜に|109:視界|112:作品|116:〜について|117:それ	4,5,6:自分自身の|31,32:毎晩|92,93:〜を表す|118,119:まるで〜のように|122,123:〜の中の1人
pre1-171	13:それを|14:〜の棚に|19:出来事|27:〜と|29:〜の中に|30:それ|35:〜と|37:別のもの|39:純粋な|59:1つ|68:2|70:取られた|77:短くされた|82:売れた|83:悪く|87:もの|88:（〜という）状態で|90:取り除かれた|94:それを|106:〜で|110:それを|111:〜として|113:1人の|117:〜の間|118:2	7,8,9:自分自身の|32,33:〜を表した|40,41,42:〜をからかって|45,46:〜するように
pre1-172	5:〜の間|13:（とがった）先|17:〜として|19:目印|43:それ|46:〜していた|52:それ|59:内側|65:報道機関|71:〜ということを|76:〜に面している|84:それ|88:新聞|92:1人の|93:年をとった|102:自分で|103:取られた|109:しまっておいた|114:〜までに|119:それを	30,31:〜を支えた|50,51:〜したかった|62,63:〜と話す|85,86,87:朝に|89,90,91:次の日
pre1-173	6:〜の|9:〜と|11:〜の中に|18:ゆれた|22:それでも|28:10の|31:持っていた（〜があった）|40:（時間や力が）かかった|48:中へ|56:新しい|62:中へ|63:〜を通りぬけて|81:1人の|85:家へ|89:〜に|95:広めて|96:それを|107:それ|109:報道陣の|120:彼らを	86,87:外国から
pre1-174	7:〜で|13:1人の|16:報道|33:〜（のうち）に|41:〜について|42:それ|43:毎〜|46:〜に|53:はり紙|55:そこに|63:だれも|68:1人の|76:伝えること|80:彼女を|86:〜と|95:1人の|99:〜すること|100:判断する|104:それに|105:5つの|108:〜している|116:〜する（こと）|118:（打ち消しの文を作る）|120:以前に	49,50:立ち去る|71,72:〜を信じた
pre1-175	0:〜に|17:〜するために|20:道|23:16歳|29:〜と|32:（予定が）つまった|40:〜ということを|45:だから|52:彼女を|55:〜まで|63:〜するために|64:示す|68:（綱から）外れた|69:外れて|72:おそった|78:うなる|86:通りぬける|87:通りぬけて|89:〜させた|92:向きを変えて|93:それを|97:左|98:すぐ|110:体重|111:〜に|115:陸地|119:彼女を
pre1-176	25:〜で|27:〜と|36:それを|37:（削って）なくして|38:〜の間|59:すぐ|68:（船に）乗った|73:中へ|79:〜の|85:〜に|89:いちばん|90:うしろ|94:ただよった|97:流れ|103:（夜などが）おりた|106:歌声|112:望んだ|115:〜するのを	11,12:それから|60,61:〜のとなりに
pre1-177	5:それは|8:ただ1つの|9:題材|11:持っていた（〜があった）|12:これを|26:陸地|30:〜に|31:3つの|37:下の|43:どれほど|44:どれほど遠く（に）|50:〜された|51:書かれた|52:〜の中に|56:〜にいた（あった）|57:〜に|62:照りつける|71:〜に沿って進んだ|76:かいて|83:2|85:歩く距離|93:土|94:約|95:〜と同じくらい|100:〜するとき|108:〜と|109:1|115:〜にいた（あった）|117:そこに	38,39:〜の半分|63,64:一年中
pre1-178	8:文字|9:〜と|11:育った|22:〜の間|26:始まった|31:時代|35:領主たち|44:奉仕|48:〜に|53:〜のある（〜を持つ）|56:それ|58:〜にいた（あった）|59:（〜の状態）で|72:（勢力を）伸ばして|74:〜するために|75:支配する|80:それ|82:住みついた|85:持って行った|102:〜される|104:感じられた|106:〜の中に|109:1人の|120:（疑問の文を作る）	40,41,42:〜と引きかえに|61,62:〜に属した|112,113:〜を見た
pre1-179	0:〜の間|19:枯れかけて|26:集めた|32:前の|38:〜にとって|48:どんよりした|54:（立ち）上がった|56:おそった|60:荒れた|74:〜と|91:〜までに|96:寒い|97:（とても…）なので|103:〜の中の|108:残った|109:〜の間	117,118:立ち上がった
pre1-180	2:忙しい|3:〜で|19:ふん|20:〜するために|21:養分をやる|36:〜と|44:野原|48:それらは|53:姉|54:〜にいる（ある）|62:どの|65:産む|70:それらは|72:何でも|78:台無しにした|82:大きらいだ|88:だから|97:作って|102:それ|103:というのは〜だから|105:追いはらう|107:向こうへ|108:〜に|114:それを|115:（切り）倒して|118:それを|119:家へ	28,29:〜を切り落として|50,51:一日中|55,56,57:〜を担当している|93,94:まわりじゅうに|98,99,100:ますます多く|120,121:それから
pre1-181	0:2人の|4:知る|5:どれほど|16:〜される|17:（言葉に）表す|23:気持ち|26:難しい|33:だから|37:〜として|40:もの|44:別のもの|46:正しく測った|51:どれほど|56:横|57:〜へ|58:横|66:値（数）|73:（時間や力が）かかった|79:加えること|82:検定|83:〜について（の）|84:2|88:〜ということを|94:（〜倍）同じだけ|98:（〜倍）同じだけ|99:多くの|104:〜と|109:それらは|114:まちがった|121:分ける|122:それを	2,3:〜したかった|42,43:〜を表す|62,63,64:一度に|67,68:〜のような
pre1-182	0:1人の|7:待たれた|8:〜のそばで|11:〜の|15:そこの|16:（〜が）あった|23:植えられた|26:〜された|27:開かれた|28:〜に一度|30:2|33:これは|38:〜に|48:〜すること（を）|49:消える|54:〜の上に|56:立ち上がった|59:叫び|65:それら|66:〜に|79:きば|86:〜にいた（あった）|87:〜の中に|93:生後〜の|98:〜を過ぎて|100:（life expectancyで）寿命|108:それら|111:持っていた（〜があった）|125:泣いた	3,4,5,6:世界中で|17,18:もどって来て|19,20:毎年|63,64:〜の1羽|90,91:2、3の|106,107:〜の大部分|115,116:〜より多く
pre1-183	1:1人の|4:生んだ|6:ヒット曲|8:〜に|18:痛めて|25:（肉の）部位|29:背中|36:（音を）出して|42:それ|45:じかに|56:〜するために|58:それを|60:1人の|61:年をとった|64:〜すること（を）|65:演奏する|72:（作り話を）して|73:それを|74:（その場で）作って|75:〜するとき|80:（音楽の）音|81:〜の中に|86:〜の中に|102:〜までに|104:3度目の|105:回目|111:みんな	93,94:もどって来た
pre1-184	6:ちょうど|7:〜のように|23:〜の間|27:その|30:ためした|31:それを|46:〜と|48:演奏された|50:最初に|57:（とても…）なので|64:どろりとした|74:何|83:知る|108:それを|114:〜するために|118:というのは〜だから|123:3つの	21,22:毎日|68,69:〜の大部分|72,73:取り出された|81,82:〜したくて|96,97:〜よりよい|119,120:家で
pre1-185	5:〜がいて|8:〜に|13:した|24:〜で|27:1人|33:それらは|42:もう一方の|51:〜だけ|54:（果物の）種|55:〜の|58:1人の|59:年をとった|61:〜のある（〜を持つ）|63:〜させた|64:彼らを|65:両方とも|70:一言|84:〜するのに|89:もの|91:〜と同じくらい|103:傷つける|108:〜した|114:それらは|115:〜かもしれない|116:直面する|117:消えること	35,36:〜のいたる所に|72,73:〜をかかげた|76,77:〜を見た|104,105:だれも〜ない|111,112:毎年|121,122:永久に
pre1-186	2:1人の|3:〜に|7:〜に|16:〜に沿って|18:レーン|23:打って|25:グローブ|28:リング|32:彼女に|36:1人の|43:人|47:〜を求めて|50:倒れた|52:（打ち消しの文を作る）|57:入れた|59:〜の|67:〜された|77:人|81:それを|84:だれが|89:〜するのに|96:暗黙の|100:ジム|106:〜された|111:持っていた（〜があった）|113:権利|114:〜する|123:国|127:それを	21,22:〜したかった|33,34:毎日|73,74:〜をさがした|107,108:追い出された
pre1-187	10:〜が|15:くり返して|20:これは|23:もう|34:彼|46:休み時間|48:1|51:2|61:一度|63:足りる|71:（〜の状態）で|76:大きくなって|81:〜ということ|84:具合の悪い|87:〜するように|96:〜の後ろ|98:〜していた|99:食べ物を与えて|102:1人の|104:年をとった|106:〜の|113:〜と	0,1:最初は|39,40:もう〜ない|92,93:まるで〜のように
pre1-188	11:貴族の|14:彼|21:1人の|27:（言い）返して|31:〜するために|32:〜にする|33:こと|48:それを|50:彼|54:ほとんど|63:彼|64:ある|66:1人の|73:1人の|75:〜によって|79:〜された|80:終わらされた|82:持っていた（〜があった）|84:〜するために|87:感情|89:それ|91:1人の|93:目覚めた|94:〜の中に|95:彼|98:彼女に|101:〜で|112:彼|113:〜と|125:〜にした|126:彼女を	2,3,4:〜をほこりに思った|61,62:〜を笑った|122,123:何年も
pre1-189	4:私立の|6:〜のある（〜を持つ）|21:大好きだった|23:（above allで）何よりも|24:何より（いちばん）|27:物語|31:フランスの|35:（〜語に）訳して|47:1人の|49:〜の|53:〜の|55:〜と|56:1人の|60:〜ということを|69:彼女を|70:〜するように|85:もう一方|89:〜された|95:〜と|99:それ|100:〜も|103:1人の|108:〜を|109:2|117:〜にとって|123:変わった	18,19:毎晩|41,42,43:賞を取った|92,93:〜に変わった|101,102:とうとう
pre1-190	17:〜と同じくらい|22:持っていた（〜があった）|27:（火を）吐き出す|30:〜に|32:とき|36:〜ということを|41:形|47:〜させた|48:それを|54:作られた|66:〜された|67:確認された|74:証明された|77:〜するために|78:示す|79:〜ということを|83:（beenで）〜されて（いた）|84:変えられた|85:写真|95:ただ1つの|99:もの|101:〜の|110:編集長の|117:〜と同じくらい	5,6:一晩中|55,56:わざと|106,107:少しも
pre1-191	7:それを|9:40人の|17:（打ち消しの文を作る）|19:終わらせる|20:それを|25:〜するための|27:彼らを|29:1人の|33:そこに|37:〜ということ|45:それを|52:それを|53:〜にする|55:気分の悪い|57:（〜するように）頼んだ|59:〜するように|67:〜（のうち）に|68:2|83:もっと多くの|85:〜ということを|93:〜ということ|103:〜すること（を）|105:そう|116:〜と	74,75,76:日ごとに|89,90:とうとう
pre1-192	14:持っていた（〜があった）|16:それを|22:起きていること|25:〜することによって|26:言うこと|29:くびにする|30:彼らを|35:それを|40:1人の|46:それを|47:（考えて）作り出して|51:乗ること|53:正確に|57:何|58:〜と|59:いつ|69:〜に|78:抜かして|85:引きよせて|88:〜から|98:それを|103:〜に|106:（賞を）取った|113:〜に	5,6:毎週|23,24:一晩中
pre1-193	3:3つの|5:〜と|10:全部|11:〜の中に|14:1人の|15:年をとった|17:〜ということ|29:10の|33:〜（のうち）に|40:落ちて|48:カモ|56:彼らを|57:（送り）出して|74:20人の|80:1人の|84:〜ということ|87:〜される|88:された|90:それを|91:まちがった|95:置いた|100:叫び|102:それを|105:〜するほど|107:ある|111:それを|114:カモ	18,19:ある日|36,37,38:〜の数
pre1-194	1:（天気が）〜だろう|10:年をとった|20:〜していた|26:低く|27:小さな（声の）|35:一生けんめいに|46:〜を通して|48:レンズ|50:〜ということ|54:（向きが）変わる|55:〜に|59:持っていた（〜があった）|70:それを|71:〜の中に|78:みんな|79:〜するように|86:まさに|95:〜することによって|96:とぶこと|100:左|102:右|104:一度も|105:（疑問の文を作る）|114:1時|120:6人の|122:家へ	12,13:だれも〜ない|42,43:〜を見て|115,116,117:朝に
pre1-195	0:1人の|7:〜する前に|10:ふり向く|12:2人の|15:彼らを|16:強く|18:〜から|20:（人の）通り道|25:1人の|28:それを|35:隠れた|36:〜に|47:暗やみ|50:ほとんど|53:〜すること（を）|58:彼|62:横|63:〜へ|64:横|71:（〜の状態）で|76:ふるえ|77:流れた|78:〜を通りぬけて|89:内側へ|92:（〜の状態）で|109:1人の|110:年をとった|117:〜された|120:それを|125:返した	69,70:まるで〜のように
pre1-196	8:〜するのに|10:1人の|14:（やる気を）かき立てて|15:かき立てて|22:武器|32:〜の中へ|36:年をとった|43:〜の中に|46:1人の|54:それを|55:〜にする|56:それを|57:正しく|62:〜すること（を）|66:聞くこと|68:彼女に|70:〜するように|72:それを|80:〜にもとづいて|81:それら|83:まさに|91:ひとけり|95:〜するために|104:〜した後で|105:戦うこと|106:それを|107:〜の間|114:〜に|118:それを|119:〜として	20,21:（考え・武器）を取り上げた|96,97:家に帰る
pre1-197	9:一生けんめいに|14:焼けつくような|18:1人の|30:〜すること（を）|37:やさしい|39:〜と|47:〜ということ|50:具合の悪い|53:叫び|55:それを|57:〜の奥へ|67:〜と|70:ぶつけて|71:それを|74:ガシャンという音|81:秘密|83:全部|86:（beenで）〜されて（いた）|100:その|106:〜した|113:彼に|116:（打ち消しの文を作る）|118:それを|119:〜に	16,17:ある日
pre1-198	5:〜するのに|10:（put outで）消した|11:それを|21:新聞|25:作って|26:それを|27:（組み立てて）すっかり|30:〜ということ|33:（set upで）設けた|34:それを|41:置く|42:それを|50:それを|52:〜にとって|54:もう|65:落ち着く|66:（落ち着いて）しずまって|74:〜ということを|78:1人の|82:7つの|96:新聞|97:（新聞に）のせて|98:それを|103:最初に|121:それ|124:彼女	67,68:だれも〜ない|122,123:〜を見る
pre1-199	2:〜された|7:中へ|21:それを|22:〜の中に|33:〜ずつ|41:その|52:それを|61:〜するために|64:〜させて|65:それを|72:自分で|75:彼女を|77:彼女を|91:中心の|94:〜された|95:残って|103:持っていた|104:控え|105:〜と|107:〜された|108:ぎりぎり|116:〜すること（を）|118:〜するとおりに	53,54,55:何度も何度も|78,79:〜がなくて|109,110:間に合って
pre1-200	0:年をとった|13:（明かりが）消えた|14:（明かりが）消えて|16:（〜の状態）で|20:（よく）〜した|28:背中|34:〜に|36:まっすぐな|38:〜した後で|40:去った|41:それらは|42:〜された|93:〜すること（を）|108:組み合わせた|110:それらの|116:（〜のままに）しておいた|118:その|119:状態	7,8:毎日|60,61:〜について話して|65,66:ある日|104,105,106:〜など
pre1-201	0:〜に|1:初演の（夜）|4:〜された|13:〜に|17:（リードをとる）中心の|25:（とても…）なので|39:こわれた|41:彼女を|44:〜まで|48:せりふ|49:彼女を|51:手をのばした|52:〜を求めて|53:それ|62:始めて|65:自分自身|69:大きく|71:1人の|75:なんという|83:（〜に）なった|87:〜させた|90:〜を通りぬけて|92:後ろの|95:2人の|101:新聞|107:（物事が）進んだ|108:うまく|113:〜の中に|118:広間|119:（〜に）なった|120:大さわぎの	31,32:まるで〜のように
pre1-202	2:年をとった|5:〜の向こうに|11:暑さ|12:〜と|18:それを|27:曲げて|28:それを|37:打ちつけて|38:それを|39:強く|44:飼育係|45:〜を|53:（下に）曲がった|60:〜へ|67:〜するために|76:彼女を|81:彼女に|82:全部|86:知る|90:（電気が）止まった|97:それを|103:〜すること（を）|104:続ける|105:続けて|107:持っていた（〜があった）|111:選んだ|112:その|113:もの|120:〜と|126:生きのびた	20,21:毎年|40,41,42:何度も何度も|84,85:〜しなければならなかった|95,96:〜したかった|114,115:〜がなくて
pre1-203	8:〜の間に|12:〜へ|17:〜の中に|21:それは|27:〜にたよって|30:（生きて）いて|39:あたりに|45:〜する（ように）|53:〜していた|59:地区|63:〜と|65:ある|72:あおむけに|73:〜するために|78:1人の|79:年をとった|83:〜してもよい|84:〜といっしょに|85:私|100:それ|111:〜と|112:やさしい|119:（〜自身の力）で|120:（by himselfで）1人で|124:刑期	32,33:昼に|40,41:〜がなくて|49,50:少しも|74,75:〜を見る|97,98:意味が通る
pre1-204	0:1人の|9:（とても…）なので|10:ほかの鳥|19:（音を）出して|25:その|33:（火を）起こして|44:それを|45:まるごと|51:〜から|53:暗やみ|55:〜と|60:（危険に）さらして|62:命|70:それを|71:さらに|77:〜を上って|84:（鳥の）呼び声|97:（for certainで）確かに|98:（for certainで）はっきりと|109:〜の中に|110:すんだ	63,64:危険にさらされて|95,96:〜をつきとめて
pre1-205	44:〜と|51:〜であること|57:コップ|58:〜にぶつかるように|64:それ|69:かんで|70:それを|73:奥の|77:全部|84:〜すること（を）|85:彼女を|88:〜と|92:1人の|96:〜で|100:〜していた|102:殺された	19,20:〜より多く|59,60:おたがい
pre1-206	4:〜するように|6:アパート|8:それを|10:〜までに|14:そこに|15:〜の間|21:ただ1つの|26:毎日|27:電話をかけて|31:彼女を|32:（〜の状態）で|33:安らぎ|36:〜すること（を）|37:彼らを|38:〜することによって|39:申し出ること|40:もっと多くの|43:しずめる|52:〜するのに|57:私|58:〜していた|60:傾いて|61:その|62:方向|65:〜に|77:〜から|83:〜と|89:〜ごしに|96:隠れた|103:〜された|104:止められた|106:1人の|107:年をとった|109:〜のある（〜を持つ）|113:毎〜|115:上の|116:そこに|118:それを	53,54:〜を手放す|55,56:〜の一部
pre1-207	5:それを|7:〜することが|12:左|15:はるかに|19:もう一方|20:1人の|31:1人の|35:〜へ|36:眠り|43:1人の|55:〜に|68:〜するために|71:満たして|76:2人の|79:〜すること（を）|90:年をとった|92:落ち着き|99:それ|103:〜に|112:〜と|117:〜の下で|118:それを	41,42:一晩中|48,49,50:何度も何度も|80,81:おたがい|83,84:〜したくて|113,114:毎年
pre1-208	3:〜するために|8:〜の間|9:40|12:背の高い|13:姉|18:歩|20:寒さ|31:近くに|37:〜と|45:私たち|47:ゆるく|50:ぴんと張った|59:左|61:右|66:かがんで|67:低く|68:つかんだ|77:〜のように|78:人が|85:その先の|86:生き物|88:（〜が）あった|90:〜と|95:決めた|105:それを|108:代わり|109:〜の中に	1,2:出発する|40,41:おくれた|48,49:〜の代わりに
pre1-209	15:〜のそばに|24:〜と|28:手放して|42:それら|45:失われた|47:それらは|55:〜ということ|64:組み立てた|67:〜するための|91:彼女を|92:ささえて|93:彼女を|103:彼らを|104:全部|111:倒れた|113:〜していた	18,19:遠くに|34,35,36:少しずつ|40,41:〜の全部|48,49,50,51:〜と関係があった|83,84:〜の半分|98,99,100:結局
pre1-210	3:驚かせる|6:〜に|15:彼女を|17:〜させた|18:彼女を|20:最初に|24:入れて|25:中へ|27:〜倍|35:〜の中に|40:隠れて|57:歩|64:それを|70:〜の中に|75:方向|77:あちら|78:〜するために|79:（〜に）なる|80:自由の身に|86:〜のように|90:〜すること（を）|92:その|95:家へ|96:〜を通りぬけて|105:追いかけた|106:〜を追って|107:私|113:それを|114:以前に|118:それを	1,2:〜したかった|12,13:〜の代わりに|48,49:すぐに|84,85:少し
pre1-211	3:〜に|6:破滅|16:1人の|18:〜の間|27:放たれて|28:〜するのに|37:〜される|38:聞かれた|39:すぐ|40:〜の外で|50:〜していた|51:狩りをして|58:隠れた|65:保存された|68:時|69:〜するために|70:（時を）すごす|78:それ|80:それを|81:強く|84:文字|99:もっと|100:〜される|101:必要とされた|105:というのは〜だから|118:横になった|119:横に
pre1-212	16:真剣な|23:やめた|31:1人の|38:（打ち消しの文を作る）|45:〜にもとづいて|61:注意深い|74:燃える|76:（忠誠を）つくす義務があった|82:〜すること（を）|84:忠実な|86:それ|96:のがれる|106:〜と|109:（しっかり）立っていた|110:しっかりと|119:〜であること|122:〜であること	24,25:〜を気にして|53,54:だれも〜ない|62,63:〜を見て
pre1-213	7:（とても…）なので|11:それを|12:始まる|15:増やした|30:〜するための|32:向こうへ|35:〜に|45:（catch fireで）火がついた|52:2|61:〜と|67:〜された|68:感じられた|76:1人の|80:〜に（あきて）|81:書くこと|84:別のもの|85:〜にとって|88:立候補した|89:〜になろうと|95:〜について|112:だれも	8,9:だれも〜ない|18,19,20:ますます多く|62,63:だれも〜ない|64,65:抑えて|69,70:遠くに|71,72:〜年後に|97,98:〜のために働いた|110,111:〜より多く
pre1-214	0:〜に|5:〜に|8:すぐ|10:それ|13:〜にいた（あった）|14:（〜の状態）で|17:難しい|18:立場|22:逃げ道|24:1人の|25:〜の|44:（〜が）あった|47:（〜が）あった|50:叫ぶこと|59:もの|67:まさに|70:〜された|72:〜に|78:（〜が）あった|84:もの|90:もの|92:〜された|96:考え|98:それ|100:貧しい人々|103:〜も|104:それらの|107:私たちに|112:〜するように|125:それ|126:泣いた	19,20:〜がなくて|93,94:書きとめられた
pre1-215	0:1人の|19:〜の間|20:一生|27:1人の|30:願った|32:いなくなった|35:〜について|42:正しく|44:1つ|55:（took placeで）起こった|56:（take placeで）起こること|57:ある|61:鳴った|62:（〜自身の力）で|67:（〜が）あった|70:彼|71:30人の|73:立ち上がった|76:それ|77:1人の|81:どれほど|82:よく|88:〜することによって|103:見分ける|106:はなれて|112:受け入れられて|113:中へ|114:〜として|117:彼ら	4,5:手で|89,90:〜を求めて|100,101:だれも〜ない|115,116:〜の中の1人
pre1-216	14:しっかりした|18:〜すること（を）|19:たどりつく|22:〜に|28:評価|41:（〜に）した|47:忍耐|49:持っていた|56:〜の中に|58:袋|60:（時間や力が）かかった|67:（〜が）あった|71:〜と|73:最初に|74:もの|77:もう一方|87:変わった|88:〜するために|94:こえた|105:〜にとって|106:彼|118:たどりつくこと|119:それを	78,79,80:何度も|101,102,103:〜できた|115,116,117:〜をほこりに思った
pre1-217	5:集められた|6:〜の間に|9:〜された|10:閉じられた|13:一般の人々|24:〜の|28:それを|43:〜ということ|50:〜にいた（あった）|51:〜の状態で|54:だれか|57:それを|60:館長の|65:私たちに|66:（意味を）なした|75:彼女を|82:それを|85:最初から|91:みな|101:入れて|102:それぞれ|115:1人の|119:それを	34,35:わざと|37,38:まちがって
pre1-218	2:〜された|8:決められた|23:〜される|24:保たれた|27:〜してもよい|29:1人の|35:その|40:それ|45:〜することによって|46:振ること|50:（背を）向けて|52:背中|61:〜の中に|72:教えた|73:私たちに|74:どんな|87:それ|89:〜ということ|92:そこに|93:〜のことで|110:完全な|113:それを|125:〜すること|126:植える	21,22:〜しなければならなかった|31,32:〜を求めた|37,38,39:〜を取り除いて|84,85:〜を考え出した|99,100:〜より上手に|104,105,106:賞を取った
pre1-219	0:1人の|3:持っていた（〜があった）|5:ひらめき|24:（時間や力が）かかった|42:〜で|45:〜と|56:心配させた|63:〜のように|64:人が|66:1人の|67:年をとった|72:道|80:彼のもの|81:それは|91:持っていた（〜があった）|94:〜と同時に|102:〜された	54,55:毎月|88,89:〜を作り上げた
pre1-220	2:1人の|5:大好きだった|12:〜するための|13:間に合う|14:1つ|15:急いで|17:見ること|19:ころんだ|21:痛めた|31:彼|32:〜と|35:というのは〜だから|44:〜について|67:尋ねること|74:役に立つこと|85:上のほう|86:ちょうど|97:〜で|100:〜の|107:もの|109:それを|110:くわしく|122:〜の中に|124:おなか|125:〜と	7,8:〜より多く|39,40:一日中|47,48,49:〜できて|53,54:家に帰る|58,59:〜がなくて|61,62:少しも
pre1-221	5:（〜が）あった|7:〜の|23:経営する|26:以前に|33:具合の悪い|36:（〜が）あった|42:〜する一方で|46:いいえ|52:〜で|53:〜が|55:〜と|65:止めた|68:〜の間|69:2|77:歓迎|85:取っておいた|93:以前に|104:〜するのに|105:重要である|118:覚えている	17,18:〜を心配した|29,30:まるで〜のように|82,83:毎日
pre1-222	5:〜した状態で|22:驚き|25:送られた|26:〜するために|35:〜に対して|38:〜する前に|43:1人|49:もの|53:前の|54:退屈させた|59:もたらした|65:あちこちに|76:もっと多くの|79:みんな|84:〜を|87:1人の|89:はさまった|104:〜される|105:見られた|110:（〜するように）頼んだ|113:〜を|122:続ける|123:続けて	12,13:海で|50,51:ちょうど〜のように|118,119:〜するように|124,125:何年も
pre1-223	0:1人の|4:〜へ|22:かたまり|23:〜と同じくらい|41:1人の|44:作って|55:〜と同じくらい|61:（〜に）変えた|67:〜の中に|73:経験していた|76:〜と|78:亡くしたこと|82:（疑問の文を作る）|86:言った|87:私たちに|93:あまりに少ない|108:〜の間|114:ある|118:いなくなった	36,37:まるで〜のように
pre1-224	4:痛めた|9:叫び声|23:（音を）出した|28:〜していた|33:〜に|38:私|39:それほどの|40:1人の|50:〜ということ|52:ひどくきらう|59:1人|61:私に|65:離れた|69:すばらしい|80:〜するために|81:合わせる|85:何|89:持っていること|90:ちょうど|91:〜と同じくらい|112:〜の|121:もの
pre1-225	1:持っていた（〜があった）|7:〜（のうち）に|16:絵をかく|17:料理する|24:待つこと|27:それを|33:大切にしている|35:もの|47:それほどの|53:3つ|54:〜される|55:残って|56:〜に|65:〜と|66:番号|67:〜の中に|69:正式の|70:名簿|71:〜として|73:〜から守るように|77:それを|78:〜の中に|90:別のもの|93:（くだけて）われた|103:彼女を|105:歩|112:つないだ|119:さらに|120:もっと	10,11,12:〜で知られていた|86,87,88:次々に
pre1-226	1:年をとった|6:〜のほかは|12:〜と|17:（〜という）意味で|18:だれであれ〜する人|20:それを|27:入る|33:〜のそばに|39:静かな|42:1人の|44:〜していた|53:確かな|60:〜した|62:それを|67:（〜が）ある|71:道|72:〜するための|73:（〜に）着く|74:そこに|81:〜ということを|90:〜ということ|103:（代わりを）つとめて|105:代わり|107:人|110:去った|119:休み|122:〜と	94,95:同時に|111,112:とうとう
pre1-227	2:1人の|10:〜よりも|14:うまくいく|15:〜の中に|17:生活|24:（〜という）状態で|27:〜の中に|28:それ|31:〜として|33:〜するために|36:〜する前に|37:それ|40:置いていた|42:もう1つの|56:分野|63:手順|64:1つ|65:手順|66:2|67:手順|75:（物事が）進んだ|78:（〜に）なった|79:悪く|85:おかげで|96:（時間や力が）かかった|97:1|105:ふり返って|106:〜を|107:それ|111:呼ぶ|112:その	4,5:少し|29,30:少しも|49,50:〜に苦しむ|83,84:爆発した|88,89,90:〜の準備ができていて
pre1-228	8:いっぱいに|9:〜まで|12:ある|14:1人の|16:（むりに）こわした|23:ささった|33:焼くように痛めた|37:（〜の状態に）なった|46:（とても…）なので|48:〜された|50:気づかれた|53:それを|58:全部|59:〜にいた（あった）|60:〜に|64:彼ら|74:〜させた|81:（〜が）あった|84:だから|88:使われる|89:〜の中に|91:代わり|98:（馬を）走らせる|109:〜することで（に対して）|111:それを|114:その|117:〜に|118:ちょうど|120:ぴったりの|122:〜と|125:上品な
pre1-229	0:〜に|5:（太陽が）しずんだ|11:1人の|13:〜を身につけて|23:〜へ|35:道|47:〜するとおりに|51:去った|55:倒れた|68:道|69:〜を通りぬけて|80:役に立つこと|90:覚えていた|91:それを|92:全部|94:〜していた|98:離れた|105:銀の|118:〜に|124:いなくなった|129:彼女	36,37:海で|39,40,41:〜で有名だった|43,44:だれも〜ない|52,53:すぐに|81,82:〜のような|83,84:いくつの
pre1-230	1:（夜などが）おりた|10:呼吸|17:2|24:〜にいた（あった）|25:〜に|28:それを|38:〜するために|41:別のもの|43:（beenで）〜されて（いた）|47:もの|49:〜に対して|68:〜で|70:〜と|90:（〜が）あった|97:2人の|101:身につけていた|105:〜するのに|111:それを|117:（打ち消しの文を作る）|120:それを	5,6:まるで〜のように|36,37:でっち上げられた|75,76:〜を信じた|81,82:〜よりよい
pre1-231	12:〜の中に|18:〜のように|34:2つ|36:それら|45:持っていた（〜があった）|48:〜していた|71:〜された|89:〜された|92:〜の間|96:（打ち消しの文を作る）|118:ほほえんでいる	7,8:くずれて|42,43:まるで〜のように|46,47:一日中|63,64:だれも〜ない|85,86:〜のところに泊まった|98,99:〜しなければならない|106,107:〜を見た
pre1-232	2:ほめられた|6:新聞|10:〜ということ|15:持っていた（〜があった）|20:だから|23:持って行く|24:それを|25:どこへでも|30:まさに|32:もの|33:〜を通って|37:（〜が）あった|41:開いた|42:〜に一度|44:2|53:（とても…）なので|59:その|64:〜された|65:〜の中に|72:見た|74:（文の）行|75:持っていた（〜があった）|82:最初のもの|87:（〜が）あった|89:（文の）行|95:もの|97:〜といっしょに|101:それを|103:2|119:新聞	69,70:だれも〜ない|83,84,85:〜など
pre1-233	3:1人の|15:〜で|24:〜していた|28:〜に|29:彼|35:私たちに|42:コース|44:2人の|48:そこに|50:視界|51:〜された|59:私たち|69:それを|70:率直に|75:横切った|87:その|92:費用|97:〜していた|100:（とても…）なので|103:倒れた|104:たおれて|107:2番目に|115:〜にとって|116:彼|119:彼|120:その	8,9:海で|56,57,58:〜の前で|89,90:すぐに
pre1-234	12:ばらばらに|13:巻かれて|14:〜に|17:作られた|28:ゆれた|30:横|31:〜へ|32:横|33:〜するために|34:読む|35:それを|37:〜していた|41:知る|59:〜と同じくらい|62:〜に|66:それらは|72:経験していた|74:〜だけ|85:焼いた|86:それを|88:殺人|96:〜に|103:もの|106:洗うこと|120:〜すること（を）	39,40:〜しなければならなかった|47,48,49,50:〜の真ん中で|80,81:だれも〜ない|94,95:少しも|114,115:〜を拾った
pre1-235	3:〜された|13:細い|22:〜のために|33:（平和を）もたらす|36:5つの|38:（〜という）状態で|48:彼|52:歩き方|57:だから|63:分かる|64:だれが|85:もっと多くの|86:戦い|95:がまんする|96:それを|98:もう|111:〜までに|116:いなくなった	31,32:〜しなければならなかった|40,41:共通して|46,47:〜を見た|101,102:〜をぬいだ
pre1-236	6:それは|11:1人の|13:経営した|14:それを|19:〜の|29:2人の|33:背の高い|43:（〜が）あった|45:どれも|46:ある|52:〜するのに|58:（走り）去って|62:射殺する|65:1人の|74:〜にとって|76:難しい|78:〜と|80:もの|83:思いやり|84:〜に対する|96:見た|98:それらは|103:それらは|113:〜すること（を）|119:横になった|120:横に	16,17:だれも〜ない|81,82:〜がなくて
pre1-237	2:〜された|3:移された|9:〜（のうち）に|13:もの|14:すぐ|15:以前に|24:私たちに|28:別のもの|32:（道を）通る|34:道|35:〜を通りぬけて|36:3つの|48:20人の|53:暑さ|57:だれも|59:がまんする|69:（live withで）がまんする|70:〜といっしょに|71:それら|73:楽団|74:〜された|82:（かたづけて）おいた|83:それを|89:ゆれ|91:みんな|93:それを|95:それ|97:（〜が）あった|103:〜ということ|106:〜していた|111:続けて	30,31:〜しなければならなかった|38,39:〜の代わりに|55,56:〜より多く|100,101:だれも〜ない|113,114:目を覚ました
pre1-238	0:1人の|2:背の低い|4:（はばの）広い|6:太い|9:〜に|25:そこに|30:〜に|32:左|34:〜に|36:右|42:〜で|52:〜するほど|53:（決まりを）満たす|56:全部|58:持っていた（〜があった）|65:（むりに）こわした|73:〜するつもりだった|74:〜すること（を）|76:それを|79:一撃|85:雄大な|86:（とても…）なので|88:うばった|91:（はっとして）取られて|104:（make upで）決める|105:（心を）決めて|115:そこに|117:2	12,13:〜から遠い|20,21:何年も|108,109,110:結局
pre1-239	2:（〜を）した|9:理解された|15:もう一方|24:彼女|30:しっかりした|32:（重みで）こわれた|38:試み|46:寒さ|48:つらい|52:つらい|53:〜するのに|54:たえる|70:新聞|86:それでも|92:修理|95:〜のままだった|104:〜で|111:〜する|114:それ|121:見せた|125:彼のもの	18,19:だれも〜ない|41,42:〜しなければならなかった|43,44:引き返す|96,97:何年も|98,99:〜がなくて|112,113:〜と（関係する）
pre1-240	9:〜するための|23:くすんだ|33:もう一方|34:だから|36:（left forで）〜へ出かけた|37:〜へ向かって|42:きれいな|54:作られた|55:〜で（できた）|56:加工していない|59:〜のように|62:1人の|63:年をとった|66:私に|67:〜すること（を）|69:かご|76:壊すこと|83:確実に|84:（とても…）なので|90:〜も|101:その|109:もの	105,106:〜を指さして|123,124:くずれた
pre1-241	9:もの|17:ベル（人の名前）|19:1人の|22:〜するのに|37:かざりけのない|40:つらい|41:〜するのに|46:石油|58:上がって|59:〜に|61:（数や量が）へって|62:〜に|66:続いて|67:続けて|73:止めた|85:1人の|96:それを|97:（切って）放して|106:ベル（人の名前）|119:すわる	42,43:〜を見る|53,54:毎月|68,69,70,71:同時に|91,92:〜の一部|107,108:〜を見た|112,113,114,115:長い間|116,117:それから
pre1-242	5:作られた|7:最初に|8:文字|17:（〜が）大好きだった|19:こと|30:文章|31:〜された|32:失われて|37:それを|44:それ|45:全部|47:報告書|52:うめた|55:〜と|61:列|63:彼ら|66:私たち|68:（〜が）あった|78:「逃げろ」|80:これは|90:1人の|93:12歳|97:それを|98:全部|101:だれ（よりも）|109:生の|110:〜で|115:〜していた|117:〜するとき|123:命	15,16:毎月|33,34:だれも〜ない|99,100:〜より上手に
pre1-243	3:1人の|6:持っていた（〜があった）|9:〜と|11:親切な|14:みんな|20:作られた|21:〜に|23:一度|25:（売り）切れて|26:〜までに|27:9時|32:〜すること（を）|34:それを|38:〜と引きかえに|42:色をつける|43:それを|46:作られた|55:（打ち消しの文を作る）|57:好きだ|58:それ|64:1人の|70:〜ということ|71:1人の|86:それを|88:1人の|93:〜に|110:〜の|111:困っていること|120:無料の
pre1-244	5:そう|8:看板|15:彼女を|18:だれ（よりも）|19:どれほど|22:（〜に）させる|24:〜するために|26:それを|32:中へ|34:見ること|37:1人の|40:そこに|44:1人の|48:深く|57:私たち|58:両方とも|67:〜に|73:続けて|75:続けて|78:止まること|83:〜するのに|84:聞きもらさずとらえる|88:（〜が）あった|92:〜にした|93:それを|94:いっそう|95:もっと大変な|98:出た|102:両方とも|104:私たち|107:〜すること（を）|109:それを|114:〜していた	16,17:〜より多く|120,121,122:〜でできていた
pre1-245	0:初期の|25:引いた|34:（〜が）あった|35:叫ぶこと|36:盗み|38:秩序|45:戦い|59:〜される|60:閉ざされる|77:貧しい人々|81:みんな|82:関わって|90:（〜に）した|97:（once moreで）もう|98:（once moreで）もう一度|102:〜と|103:命|108:貧しい人々|110:〜に|112:列|113:手渡して|114:袋|119:〜へ	31,32:なくなった|39,40:少しも|61,62:永久に|104,105:危険にさらされて
pre1-246	0:〜に|19:運行|21:それを|26:〜の中に|28:暗やみ|29:2人の|32:勉強した|35:〜の中に|37:〜と|39:作った|45:実験|58:うまくいった|61:（とても…）なので|63:明かりをともした|68:持っていた（〜があった）|71:（〜が）あった|74:〜の|83:動かした|84:それを|90:〜される|91:使われた|100:〜すること（が）|105:彼らに|110:〜するための|111:願う|112:〜を求めて|117:〜に向かって	22,23:永久に|94,95,96,97:世界中で
pre1-247	5:過去|19:〜を通りぬけて|20:それ|27:〜と|36:〜と|39:大きくなった|41:2人の|46:もう一方の|49:〜の間に|60:いなくなって|61:〜と|64:代理を務めた|67:代わり|70:〜するように|77:こわして|78:それを|80:〜になるまで|88:〜にとって|98:〜について|99:それ|100:というのは〜だから|103:持っていた（〜があった）|111:1人の|112:年をとった|114:〜に|119:いなくなった|123:もう一方	2,3:〜を見る|16,17:〜しなければならなかった|54,55:〜に変わって
pre1-248	0:1人の|10:〜に|14:持っていた（〜があった）|21:どれも|26:（〜させてほしいと）頼んだ|27:〜すること（を）|28:〜といっしょに|29:私たち|40:あちこちに|43:〜のことで|48:彼女を|49:〜のことで|59:左|60:〜へ|61:右|67:示す|69:〜と|85:〜の代わりに|89:私たちに|99:貝がら|100:〜の中に|107:〜をつたって|110:これは	92,93:外国から
5-65	0:〜に|9:〜といっしょに|11:そこは|24:それらは|26:丈夫な|30:はく|35:好きだ|43:これらは|48:それらは|54:のせる|60:見て|76:試しにはく|79:〜を身につけて|82:〜に|85:それらは|100:にこにこする|104:家へ	22,23:〜したい|32,33:毎日|49,50:入ってきた|51,52:今週|72,73:たくさん|86,87:似合う|101,102,103:ずっと
5-66	8:もう1人の|33:〜がある|49:のせる|50:それを|57:これは|58:〜のための|59:私|63:おどろいた|66:言う|88:にっこりする|89:〜の間ずっと|90:晩	25,26:〜したい|46,47:家で|72,73:たくさん
4-75	9:生徒|10:〜に|12:12時|13:〜まで|14:1時|16:練習する|21:〜のための|35:けんばん|37:演奏する|39:速い|46:だから|63:〜に|66:演奏する|67:〜の上で|80:立つこと|87:大変な|91:発表|95:彼女に|97:〜に	81,82,83:〜の前に
4-76	3:持っていた（〜があった）|5:発表会|11:〜させた|18:からっぽの|24:〜に|41:〜の中の|52:カード|57:発表|66:〜の|71:私たち（の声）を|74:年下の|86:彼女に|92:それを|93:〜の中に|102:彼に|104:〜に|115:〜も	14,15,16:〜から出てくる|109,110:〜のとなりに
4-77	9:物|13:（時刻を表す文を作る）|17:〜に|20:私たち|24:かけた|26:〜のそばに|32:それを|33:〜まで|48:〜を着た|53:〜するために|64:〜をしていた|69:（天気を表す文を作る）|74:持っていた|76:だから|83:いくらか|89:だから|102:（dentist's で）歯科医院|107:〜へ|111:痛む|116:〜の中に|118:〜の内側に	0,1:昨夜|15,16:12時|80,82:取った|91,92:全部で
4-78	2:大好きだ|16:〜を持って|17:1冊|45:なんて|75:1切れ|86:いいえ|93:〜のそばに|100:（とても…）なので	11,12:昨夜|78,79,80,81:〜するつもり（か）|104:もっと
4-79	1:帰って来た|11:いる|15:いる|19:〜の中に|22:すると|30:〜の上で|37:部屋（へ）|44:いた|45:そこに|50:あった|54:〜で書いた|72:（文字の）p|73:〜の中に|76:カード（に）|77:持っていた（〜があった）|79:〜の中に|80:それ（の）|81:とても…なので|84:ただ〜だけ|88:通る|92:それを|96:物|98:くっつく|101:その|109:〜歳の|112:〜を浮かべて|116:これは
3-107	15:話す|16:〜で|26:番組|27:毎|31:〜へ|33:〜するために|34:研究する|40:〜のための|58:〜のための|59:旅行|60:〜へ|65:〜の中に|69:だから|73:乗り遅れる|84:〜に|85:4時|88:少し|89:ある|98:〜に|99:どの〜も|104:たった|107:約|115:〜するための|116:知る	8,9,10:世話をする|82,83:起きた|96,97:目を覚ました
3-108	0:この前の|7:〜するために|11:劇|12:〜のある|17:〜のある|29:〜にあった|34:約|38:だから|51:だれが|53:それを|68:さがした|69:〜の中を|76:それを|81:〜にあった|82:〜の中に|89:〜に（すわっている）|99:最終の|100:列車|103:だから|105:（打ち消しの文を作る）|107:乗り遅れる|108:それに	18,19,20:たくさんの|77,78,79:最後に|109,110:もちろん|116,117,118:〜までずっと
3-109	0:〜に|1:たいていの|5:料理する|10:私|15:〜にいる|16:〜に|20:〜すること（を）|21:料理する|30:〜するための|32:だから|36:〜だけで|60:〜のある|67:のせた|81:（ことが）進んだ|95:一部|99:しかた|101:暮らす|102:毎|111:〜に	85,86:少しも|90,91:少し
3-110	2:大好きだ|3:〜すること（が）|4:話す|9:〜としての|19:大好きだった|22:生徒|24:彼に|27:ゼロ|34:ある|41:〜のための|48:〜を使った|54:（〜が）あった|63:それを|67:割れた|70:（打ち消しの文を作る）|73:彼に|79:難しい|80:〜すること（が）|85:無事な|101:その|109:晩|111:〜と同じくらい	59,60:だれも〜ない|91,92,93:〜の世話をした
3-111	9:〜へ入って|17:そこの|19:彼に|39:1つも|40:残って|62:1日|68:1羽|70:それらの|73:人が|81:会いに|82:それに|84:晩|88:料理している|92:火事|93:火事|94:さけんだ|100:〜と同じくらい|102:〜のように|114:みんな	13,14:ある日|37,38:持っていない|57,58:一日じゅう|64,65,66:毎日
3-112	1:ヒル（人の名前）|6:〜の|15:クラス|16:何|28:使われる|47:〜に|49:（紙の）何枚か|55:〜からはなして|56:次に|58:見せた|59:私たちに|65:のせる|67:〜に|72:それを|81:〜と同じくらい|82:細かい|83:〜のように|85:かかった|98:〜に|102:あちこち|103:〜で|105:外の|108:ヒル（人の名前）|109:〜になった|115:道|117:〜への	9,10:ある日|29,30,31:〜の代わりに|86,87:〜の体じゅうに
3-113	1:乗った|2:1機の|4:〜の上を|7:〜の間|10:〜するために|11:会う|24:〜か|43:〜で|44:〜に乗って|55:幅の広い|68:笛|71:吹く|78:ゆっくりした|80:やさしい|87:見た|93:眠り|98:その|101:出た	17,18,19:〜について彼を助けた|63,64:取り出した
3-114	3:〜で|12:〜にある|15:〜のある|26:〜のある|32:あった（店に）|44:〜のある|48:それに|49:（〜と）書いてあった|69:〜の上を|79:〜の所で|88:〜するために|91:1切れ|102:〜するための|112:〜の代金として	18,19:〜のまわり全部に|21,22:ある日|55,56,57,58:くるくる回って|93,94:にげる
3-115	3:ある|7:（土地の）1区画|21:それを|25:〜について（向かって）|28:作られた|43:とても…なので|44:（…なので）〜する|47:見ること（が）|51:それ（に）|55:私に|60:〜のある|62:四角い形|63:〜を付けて|66:それ（の）|72:〜を上へ|75:〜をのせて|80:背中|83:それに|113:〜といっしょに
3-116	1:（〜が）いる|8:〜に|19:作ること|21:番組|29:その|30:〜からの|35:手に取った|42:金色の|45:たたいた|49:物|50:〜のある|52:辺|58:どこに|59:あった|61:〜するための|68:〜を持った|72:それを|74:撮った|77:写真|84:（顔を）した|91:彼（を）|95:（〜が）あった|96:あった|99:授業|101:単語|109:それ（の）|114:単語	24,25:〜しなければならなかった|62,63:（明かりを）つける|89,90:〜を笑った
3-117	1:ヒル（人の名前）|3:車を運転して|6:地方|10:（天気などを表す文の主語）|17:こわれた|25:それ（の）|28:からの（中に何もない）|29:〜もまた|30:〜がなくて|34:それ（の中に）|37:〜へ|43:〜の所に（いる）|47:〜なしで（〜がなくて）|58:（〜しましょう）か|60:助ける|61:あなたを|63:ヒル（人の名前）|76:〜するために|88:飲み物|89:作られた|99:好む|103:彼の|106:出る（答える）	13,14:一年じゅう|22,23:出て行った|67,68:取り出した|92,93:もどって来なさい|100,101:家で|109,110:〜を笑った
3-118	1:クラス|5:毎〜（〜ごとに）|7:〜に|8:3時|10:週（に）|12:グリーン（人の名前）|14:それぞれ|16:私たち（の）|23:それ（の上に）|24:（書いて）あった|33:それ（の中で）|45:それは|58:グリーン（人の名前）|62:まず最初に|67:それ（のあとで）|68:読んで聞かせる|69:それを|79:クラス|84:それを|86:私（より）|94:〜ということ|95:（〜）だった|105:入れる|107:〜の中に|111:〜の付いた|113:棒|116:彼に	52,53:書きなさい|63,64,65:それを書きとめる
pre2-142	5:予約する|9:〜で|15:〜の上を|18:速い|28:語|29:〜のための|31:検索|41:〜のある|48:もっと多くの|52:時刻|61:かかった|64:〜するのに|65:開く|76:回った|77:ぐるりと|78:これは|85:〜にとって|87:忙しい|93:注文|96:それを|97:〜する前に|98:払うこと|110:返事|118:試す|120:〜に	0,1:先週|3,4:〜しようとした|36,37:求めた|49,50:〜のような|90,91:〜することに決めた|115,116:実際の生活
pre2-143	8:〜を持った|12:〜への|15:〜の間に|22:誕生|23:〜まで|34:私たちに|49:うばった|50:それを|57:うばう|59:命|66:それを|69:止まること|80:それらが|82:〜にとって|83:彼|87:遠い|92:〜にとって|96:難しい|97:〜するのが|98:たどり着く|100:そこは|106:楽しい|107:声|109:笑顔の|115:別れ|123:横たわる	28,29:何千もの|46,47:入ってきた
pre2-144	14:地面|15:ある|18:こい|39:〜された|40:見つけられた|41:死んで|42:〜の中で|44:建てられた|46:完成した|50:前に|53:〜ということを|54:1人|55:〜のうちの|68:調べた|71:〜に|73:外側|83:変わった|102:別れ|106:〜に|112:横たわっていた|116:にくむこと	126,127,128:意味が通らない
pre2-145	5:〜のための|16:〜するために|22:〜にする|23:彼らを|24:一員|28:〜の間|33:〜から|35:〜かける（倍）|36:4|39:1人の|54:それぞれ|55:〜に|58:まっすぐな|97:生活|106:〜した（ことがある）|111:〜ということを|116:〜すること|118:〜だけで|123:よい|127:もっと
pre2-146	1:ベル（人の名前）|7:導く|12:とても大きい|22:もの|23:〜の中で|24:すべて|34:〜だと|37:受け取った|42:それに|53:〜するための|54:示す|55:〜だと|64:〜という|65:彼が|71:そう|75:集会|80:（とても…）なので|83:立ち去った|87:なぐった|95:その|99:（祈りを）ささげた|101:たのんで|103:〜するように|104:助ける|118:彼に|121:カード|124:あなたを	5,6:〜したいと思っていた|113,114,115,116:家から家へ
pre2-147	5:〜を使って|15:（詩の）行|23:自分の|24:（詩の）行|34:言い方|47:それを|56:やり方|61:〜させてください|63:見せる|64:あなたに|71:〜に対して|72:読むこと|73:〜で|80:〜とともに|89:（詩の）行|90:作られた|103:そこの|110:これは|111:〜かもしれない|125:〜に|126:どの〜も	7,8:一日じゅう|10,11:夜に|41,42:少し|69,70:お金をもらった|76,77:ある夜
pre2-148	26:〜より|27:だれ（よりも）|30:〜において|31:書くこと|33:〜への|36:〜が（する）|37:従う|54:〜へ|56:A（という成績）|59:それを|70:（とても…）なので|72:ほかの|76:〜に|77:ちょうど|78:〜したときに|81:（時計が）打った|85:長|89:呼んだ|91:中へ|97:彼女に|99:〜として|105:悪いこと|110:〜の間|112:か月|117:〜にする|124:（とても…）なので	16,17:〜のような|38,39:ある夜|41,42:〜に入りこんだ|93,94:〜しなければならなかった|127,128:中に入る
pre2-149	1:（〜し）たかった|10:建てられた|37:話す|39:そのように|40:だから|48:行|57:（〜に）あう|60:ひどいことをする|73:彼らを|95:相手|99:〜に	23,24,25:恋に落ちた|42,43:〜しなければならなかった|61,62:〜のために|105,106,107:〜を見返して
pre2-150	5:（〜し）たかった|15:毎〜|18:見た|28:見える|29:近くに|44:（〜が）あった|87:感じる（ことが）|96:（お年寄りの）男の人|99:演奏して|101:〜で|109:彼（の）|117:（〜した）ことがあった	9,10:さぐり出すこと|33,34:たった50|35,36,37,38,39:〜離れて|78,79:けがをする
pre2-151	8:〜へ|10:〜に|12:〜するとき（ころ）|23:毎〜|32:〜から降ろして|39:〜までに|43:（〜し）たかった|50:〜を持った|69:（たばこを）やめる|70:だから|72:そうした|87:そこに|90:ふえる|100:ある|103:走る（競走の）|108:〜になる|111:彼らに|119:物|123:物	26,27:〜しなければならなかった|56,57:一日じゅう|64,65,66:少しも|75,76,77:お金を入れた|105,106,107:彼に〜するように頼んだ
pre2-152	2:働いている|13:〜すること|28:（空気が）動いた|29:中へ|40:見る|41:〜の中を|59:（事が）進んだ|63:〜に|66:ちょうどその|72:（〜し）たかった|74:〜してはいけない|84:休み|103:（〜が）ある|110:〜を浮かべて|115:かむ|117:〜するつもりだ|120:〜（の時間）で	7,8:ある日|11,12:入って来た|54,55:取り出す|61,62:目をさますこと|122,123:ほんの少しの
2-202	14:作業|16:置くこと|20:かかった|33:答える|34:〜に|39:細い|49:同じくらい|50:細い|60:〜を持った|66:学ぶ|82:講座|100:〜を持った|111:講座|116:〜だが	7,8:先月|18,19:決まった場所に|62,63:電気を帯びていること|76,77:〜が初めての|79,80:〜がある|91,92,93:猛勉強する（決まった言い方）|119,120:〜のおかげで
2-203	0:この前の|3:クラス|6:宇宙|10:してくれた|11:私たちに|22:高い所に|24:私たち|31:上のほうに|32:そこに|33:〜にある|35:気体|49:生きる|51:それ|52:〜の中に|59:1滴|65:流れる|68:〜に|71:（〜が）あった|80:答える|81:それに|93:答える|96:細い|105:〜に|116:〜された|117:書かれた|119:やさしい|123:〜された|127:作られた
2-204	7:〜の間|13:持っていた（〜があった）|15:（受け入れる）場所|16:〜のための|17:彼女|19:（仕事に）ついた|22:〜の|26:〜するための|27:〜させる|37:〜の入った|40:〜のある|42:すっとした|43:さわやかな|50:〜にある|55:第一に|56:だから|59:残って|60:〜に|67:毎|77:〜のための|79:ある|89:〜の中に|94:〜を持った|100:大好きになった|101:それを|109:彼女|114:〜のある|120:やめた	29,30:〜したい|65,66:夜に|70,71:送り出した|116,117,118:1日も休まず毎日
2-205	5:問いかけた|6:何|12:生きる|14:ただ1つの|15:すべて|27:〜に|32:〜のある|35:表紙|38:読む|43:それを|49:もっとやさしい|66:注|67:〜の中に|75:兄弟|85:確かめた|90:それを|91:〜へ|94:〜といっしょに|98:〜のための|99:売ること|100:それを|104:〜のための|109:〜より|115:はい（という返事）|119:〜を|121:背中	52,53:〜を見る|60,61:疑問符
2-206	2:〜に|3:研究すること|10:〜するために|11:休む|17:〜へ|27:残って|28:〜の中に|29:それ|30:〜するための|32:だから|39:〜のための|51:はった|55:切り傷|58:彼に|68:それ|82:グラス|98:彼女|105:完璧な|112:連れて行った|113:彼女を|114:〜へ|126:横たわっていた	24,25:〜があった|94,95:一日じゅう|99,100:〜がある（か）
2-207	4:恋|13:見せた|14:それを|26:晩|34:それを|41:行|68:〜に|70:〜では|77:〜のある|80:残された|84:〜では|87:もの|91:彼に|94:〜するための|102:〜に|110:〜のあとを|120:これ以上|121:もう	52,53:〜を笑って|55,56:〜のために|60:ベン（人の名前）|61,62:赤くなった|95,96:返す|99,100:置く|108:そして
2-208	1:クラス|11:暮らしている|14:〜の中で|25:横たわっている|32:〜のある|87:〜するために|88:それを|89:始めて|97:あった|125:つぼ	18,19:さがしている|34,35:直角|41,42:〜しなければならなかった|59,60,61:それの電源を切った|63:それから|64:入れた|74,75,76,77:全部の得点をもどす|78:〜に|91:〜から
2-209	9:〜の後ろの|12:（〜）だった|23:兄|32:1人の|41:私は|45:その|55:だから|61:作品|65:演奏者|79:瞬間（に）|84:〜に|95:レコード|98:どの〜も|105:かけた|106:それを|109:〜が聞こえて|113:左|116:右|118:泣いた	36,37,38:家で見ている|43,44:忘れられない|51,52:少しの音|53,54:一日じゅう|67,68:〜しなければならなかった|73,74:〜しなければならなかった
2-210	2:投票（選挙）|12:（これから）〜する|21:〜にある|32:（それまでに）〜していた|37:〜の間|50:相手の|56:ただの|64:その人たちの|67:〜する（ための）|69:（〜すること）だった|71:広めること|77:使われる|79:こわがらせる（ため）|85:なぐること|87:殺すこと|93:見方	6,7,8:次々と|33,34:さがした|42,43:今すぐ|62,63:実現する|115,116,117:最後には
2-211	2:カートを|3:〜の中をあちこち|10:それ（の中へ）|14:〜に（〜として）|18:料理の皿|22:料理|30:（全部）売ってしまった|31:それを|42:プラスチックの|43:〜のまわりの|44:それ（の）|49:つまんで|81:吸う|83:持っている|87:〜もまた|90:たった|95:それを|101:（〜し）ようとした|105:〜の代わりに|106:それ（に）|107:今では|110:〜の中に|116:しまっておく|118:物	39,40:はずした|59,60,61:それをもどした|64,65:〜するように|69,70:上に
2-212	1:書く（習慣）|3:〜を使って|9:キー|11:打つ|19:キー|20:〜の|29:だから|61:（時間が）かかる|62:私に|82:たてる（出す）|83:毎〜|85:〜ではない（か）|92:（〜し）たいと思う|109:表|111:裏|117:それ（の上に）	35,36,37:一回残らず|39,40:さがす|54,55:少しも（〜ない）|58,59,60:どんなものでも|86,87:（私は）それは|103,104:〜のために|118,119:夕食のとき
2-213	28:だから|35:〜の中で|40:〜に|46:たった|64:何の〜も|70:〜の画面に|83:〜させなさい|86:見える|90:写真|95:〜を使って|98:（ちょうど）〜した|100:それを|103:ちょうど|104:〜とおりに|112:〜で	14:驚くべきもの|50,51:雨のために|73,74:もう1つの|76,77:〜のとなりの
2-214	5:行われる|6:毎〜（〜ごとに）|9:〜に|11:1日|14:〜ように|16:（ずっと）〜してきた|18:〜の間|25:つける|31:守られて|34:〜してよい|35:破る|36:それを|38:着る|41:作られた|47:たいていの|52:言う|63:〜ということ|65:（〜）だった|66:おかしい|77:（それまでに）〜していた|81:その|82:やり方（で）|87:〜させてください|91:それを|95:それ（に）|96:〜というのは…だから|98:（ずっと）〜してきた|100:もっと熱心に|108:ほかの|109:〜の中の|112:遠くに|113:離れて|117:どの〜も|119:〜の中の|124:私は〜するつもりだ	68,69,70:〜がこわい|105,106:〜するつもりだった|125,126:帰って来る
2-215	7:こと|14:（仕事が）多い|24:1枚|29:〜ということ|34:（〜の）それ（ちがい）|43:ずっと|48:だから|56:粉|60:照明|102:物（生き物）|104:〜にする|111:（それまでに）〜していた|112:（爆弾を）しかけた|114:〜の中に|116:かくれた|121:粉|122:〜させた|124:くしゃみをする	16,17:〜しなければならない|21,22:〜を見て|89,90,91:それをしぼって|92,93,94:1滴ずつ
pre1-249	9:〜すること|11:彼女を|18:法廷|26:持っていた|27:少しも〜ない|30:〜の中の|33:〜するための|35:だれか|39:行った|42:口で述べた|43:述べたこと|44:〜のもとで|47:〜するという|61:主張した|62:〜ということ|68:そこを|69:〜なので|72:認めた|73:それを|79:〜しないように|80:それらは|98:置いておいた|99:彼女を|109:〜のうち|112:事件|113:終わる|123:もの|126:最初のもの	3,4:〜の罪に問われた|5,6:〜しようとすること|10,12:連れ去る|13,14:力ずくで|22,23:裁判にかけられて|65,66:自由に〜してよい|83,84,85,86,87:〜のじゃまをする|114,115:そのように
pre1-250	5:教えること|7:受け持った|9:講座|12:一歩|13:〜のための|21:持っていた|24:点|25:一部の|38:生徒|57:〜ということ|60:それを|63:〜では|66:考えられる|72:生徒|78:それほど|87:言った|88:私に|89:何を|93:置いていった|99:それらは|101:私に|102:〜すること|103:考える|109:〜へ|117:もっと	31,32:行われる|61,62:わざと|73,74:すぐに|90,91:すべきか|104,105,106:一歩ずつ
pre1-251	2:開く|10:野原|20:1枚の|22:紙|23:〜ののった|25:演目|31:育てられた|32:〜で|40:中心の|59:観客|61:それを|62:〜の代わりに|63:彼女|68:もの|69:動いている|71:私たち|79:知らせた|82:〜のある|84:決まった|85:時刻|86:〜するための|91:（〜だと）言った|92:それを|94:どうかしている|95:〜するのは|102:去った|110:持っている|113:〜するために|119:姉|122:将来の|124:そこで	16,17:配る|26,27:〜のほとんど|37,38:今年|55,56,57:みんなが驚いたことに|107,108:まるで〜かのように
pre1-252	7:ただ1人の|11:働き始めた|12:その|19:まだ|22:（打ち消しの文を作る）|24:開く|29:泊まる|33:（〜が）いた|36:〜に対して|41:持っていた（〜があった）|45:しかた|47:考えること|50:時代|51:眠ること|57:それを|68:3人|79:一度|88:〜ということを|95:〜にしては|107:大好きだった|108:会うこと|119:〜も|123:持っていた（〜があった）|125:さらに	59,60:よく〜したものだ|96,97:そんな
pre1-253	12:彼に|20:信仰|23:これは|28:〜した（ことがある）|37:〜を持って|45:〜への|49:ふえた|52:〜まで|70:それを|71:ある|78:〜を持った|80:〜に|93:考える|99:持っていた（〜があった）|101:見込み|102:〜のうちで|107:〜の中で|110:寒い|113:ただ|114:1人の|117:〜ということを|120:悪い|121:〜に反して|122:すべてのもの|126:〜すること	0,1:ずっと昔|16,17:〜を守った|59,60:立ち上がった
pre1-254	2:見せた|3:人々に|5:仕かけ|19:一方|27:（とても…）なので|30:それを|43:以前に|48:ほんの|55:〜すること（を）|56:1人の|65:〜された|66:見せられた|67:〜で|69:〜の中の|75:〜で|83:出した|90:〜された|91:計画された|95:〜に|104:それらは|107:もっと|114:得意になって|115:少しも〜ない|116:それ以上|119:適切な	31,32:すぐに|33,34:最初は|49,50:少し|59,60:〜のことを考えた
pre1-255	8:列|11:〜するための|13:石油|20:もうけて|22:毎〜|32:こわれる|34:毒でよごす|39:お金をはらった|40:〜に対して|46:〜するための|52:争い|53:〜を求める|62:長|69:した|73:〜に（…するように）|79:みな|84:〜の|86:国|99:〜を持って|111:〜について|119:消えた|123:〜する（所）	2,3:〜したかった|28,29:いつか|47,48,49:人々を味方につける|80,81,82:少数を除いて|89,90,91,92,93:2、3週間ごとに|126,127,128:あるはずだった
pre1-256	5:求めた|11:欠点|17:一見|33:何も（〜ない）|43:やせた|45:やせた|46:（とても…）なので|47:（〜するのが）|48:苦しめた|49:彼女を|50:〜すること（が）|54:泣いてさけんだ|57:（とても…）なので|67:〜へ|71:〜の|76:ほかの人なしで|80:〜して|85:ずっと|88:〜するには|104:〜ということ|108:元気な|109:〜までに|118:気分よく|125:〜のある	24,25,26:まるで〜を通したように|35,36,37,38:やってもむだだ|60,61:〜をかわいそうに思って|63,64:ついに|89,90:あきらめる|119,120:ある日
pre1-257	10:〜を持つ|16:いくつか|18:問いかけて|19:何|26:ほかのもの|33:〜するために|34:示す|42:〜についての|46:〜に聞こえる|50:（疑問の文を作る）|61:求めた|62:彼に|63:〜を|72:それを|91:〜からの|103:傷|106:〜への|109:残った|121:〜で	28,29,30:〜をからかう|53,54:たおれる|67,68:1つの|94,95:もう少しで死なせるところだった|99,100:よくなった
pre1-258	1:持っていた|8:〜の|16:自宅|30:（打ち消しの文を作る）|32:見える|36:請求書|37:〜されて|38:（beenで）〜されて（いた）|39:送られた|62:警官|67:持って行った|71:衝撃をあたえた|75:その|79:知っていた|80:〜ということを|104:〜すること|108:泣きながら言った|114:あった|115:もっともな|124:（とても…）なので	17,18:何百もの〜|23,24:ある日|64,65:おし入った|89,90:わざと|91,92,93:何年も何年も
pre1-259	3:見せ物|8:〜に|11:目玉|15:残された|18:時代|22:〜のある|24:直角の|29:〜を持つ|30:腕のよい|34:文字|41:〜の|50:それぞれの人が|67:館長|72:動かして|75:〜へ|82:〜の途中の|85:ゆっくりした|86:歩くこと|107:〜へ|109:様子|114:警備員|115:いいえ|118:館長|119:置く|121:〜のそばに	51,52,53:順番にする|56,57:ある朝|68,69:〜しなければならなかった
pre1-260	2:（お金を）かせいだ|3:とても…なので|4:たくさんの|6:（…なので）〜する|7:（〜が）できた|8:あった|11:2つ目の|18:〜のための|21:上映|44:〜と（同じ）|56:いちばん上の|57:階|58:そこで|62:笑い声|63:1つ（の笑い声）|76:うしろへ|80:左|83:開ける|86:1つ（のドア）|90:1つ（のドア）|97:道を失った（終わりの）|99:（だれ）である|107:いる|108:そこに|112:〜を持った|118:〜に（…なことに）|119:みんなの	51,52,53:1段ずつ|100,101:出て来なさい|122:（〜）だった
pre1-261	25:少し|26:もっと多く|27:毎〜|40:かかっていた|49:〜にすること|68:〜を通して|70:試験|71:〜ということ|74:効く|80:感じ|87:〜するための|88:むだにする|91:〜ということ|94:〜ということ|98:それ（死）を|108:（それまでに）〜していた|109:頼んだ|110:彼らに|113:苦しんだ|114:〜もまた|115:〜がいなくて|119:話す|120:〜と|121:だから|124:電話をした|125:彼らに|126:毎〜|127:晩	10,11,12,13:人から人へ|29,30:止まることなく|37,38,39:5人に1人|45,46:〜しなければならなかった|106,107:だれも〜ない
pre1-262	4:（〜の）持ち主で|12:（それまでに）〜していた|26:〜で|44:求めて|49:それを|74:（それまでに）〜していた|77:悪いこと|81:（選択を）した|89:〜するための|92:信用|97:もっと多く|99:〜して|101:そう|102:〜として|113:1杯|114:〜といっしょに|115:彼ら（と）|126:彼女は|128:〜の代金を	56,57,58,59:彼らの見方では|90,91:取りもどす|105,106:〜を表して
1-129	6:1つ|16:それを|20:ほかのもの|23:〜すること|25:まとまり|26:ずらして|28:行|32:〜へ|34:右|37:持っていた|40:端数のない|50:回|51:足した|54:1|56:決まった|58:上がり幅|62:〜させてくれた|63:私たちに|64:作業する|69:見ること|76:1回の|77:押すこと|80:キー|81:〜することがあった|82:こわす|87:〜のための|88:探すこと|91:プログラムの文|93:私たちに|97:動いた|104:たどり着いた|109:番地|117:運びこむ|125:順に並べた	15,17:見分けた|29,30:いくつかの|42,43:〜のような|72,73:すぐに|110,111:〜の代わりに
1-130	4:持っていた|8:悪い|11:よく〜したものだ|18:洗い流して|24:〜の間|28:〜を持った|33:加えられた|35:〜にした|36:事態|38:〜では|42:混ざったもの|48:大人の|55:〜のある|59:持っていた|64:〜ということ|83:〜の代わりに|84:どの〜も|86:一部の|90:話し方|91:ふさわしい|92:〜に|114:町の議会|115:出した|126:水道管	13,14:〜から外へ|44,45:〜できる|73,74:だれも〜ない|105,107:引き止めた|111,112:授業中|120,121,122,123:当面の間
1-131	2:火事|6:〜すること|12:〜の間|17:あまりに|18:混乱した|19:（あまりに…なので）〜|23:それらに|24:次に|25:出た|29:文書|38:新聞|47:それを|48:〜で|49:〜のことで|53:傷つけた|55:評判|65:〜しやすい|66:〜するのに|69:正当な|74:どんな〜もない|79:〜のための|80:それ|88:最高の人|89:〜することがある|94:かせいだ|102:やり方|105:係の人|111:法廷|115:いた|116:近くに|118:けんか|123:そこに|124:〜するために|126:それ|128:起こること	31,33:（〜を…の罪に）問うた|77,78:なされる|119,120:起こる|125,127:（〜が…しないように）防ぐ
1-132	1:年配の|3:持っていた|9:仕事をすること|13:彼|14:〜だけ|29:〜することが|37:印をつけた|38:どの〜も|40:まずく|42:語|52:〜するのに十分|53:〜するのに|54:読む|63:〜のある|66:気持ち|67:あるとき|68:〜として|69:ただ|70:〜として|76:書き手|78:請求書|79:〜の|83:書き手|84:（〜だと）思った|87:あまりに〜すぎて|89:〜するには|90:受け取る|91:まじめに|93:額に入れた|94:それを|97:書きこみ|99:届いた|110:〜において|117:〜だっただろう	119,120:取っていた
1-133	2:証明|4:進む|6:1つ1つの|7:場合|8:〜へ|10:一般的な|11:決まり|15:それを|27:もう一方|28:一部の|29:問い|33:〜のある|35:ただ1つの|36:決まった|38:どんな〜も…ない|46:どんな〜も…ない|49:すぐれた|50:すぐれた|53:まさにその|54:性質|56:決まり|60:（insofar as で）〜する限り|66:それが|71:成り立つ|72:〜に|73:だれが|75:それを|76:〜であろうと|79:あるいは|84:とび|85:〜の中の|88:〜かもしれない|90:〜を|95:〜という|103:睡眠|107:あり方|111:結びついた|113:上がること|114:〜の|116:生徒|127:ねらい	23,24:それぞれ|43,44:それ自体として|62,63,64,65:〜する程度に|97,98:うまくいかなかった|121,122:副作用
1-134	7:〜に|9:どの〜も…ない|12:届く|13:そこに|14:商売|16:親しい|21:近所の人たち|25:ある|35:試みた|37:峠|41:地点|45:出会う|48:こわれた|51:持っていた|59:〜から離して|68:たれこめていた|69:低く|75:（嵐が）起こる|78:〜の（歳の）|96:〜に|98:〜を使って|107:外れて|109:それを|112:強く|113:その|117:おごった|120:グラス1杯|123:軽い	0,1,2:そのころ|64,65:〜するようだった|72,73,74:今にも〜しそうだった|83,84:下りてきた|101,102,103,104:その2人
1-135	1:年老いた|3:〜への|8:〜を求める|9:それ|20:言い張った|41:正気|46:あまりに|48:（あまりに…なので）〜|50:〜させた|61:つるして|62:それを|65:〜として|69:2人の|71:装った|72:〜を着て|73:まったく|80:彼女|86:呼び名|87:〜に対する|106:宮廷|107:罰した|108:彼女を|109:〜のことで|110:そのこと|118:〜を|119:彼女|121:〜があって|122:もっともな	10,11:〜を招いた|21,22:〜であると|26,27,28,29:祈りをささげられる|56,57:あえて〜した|63,64:上下さかさまに|91,92:〜するための|111,112:〜もまた
1-136	3:会社|4:持っていた（〜があった）|10:ふさいだ|17:入れる|22:文字|30:持っていた（〜があった）|35:〜のための|36:1人の|44:〜として|48:もっと速い|52:巨大なもの|59:〜の中の|63:それらは|64:〜された|65:つながれた|78:作られた|80:〜で（できた）|81:数字|84:〜まで|86:ある|91:〜すること（を）|94:入れて|101:古いもの|106:記録|114:作られた|118:〜の中の|126:まさに|128:〜の中で|129:すべてのもの	72,73:〜の代わりに|97,98,99:〜の上に
1-137	2:大好きだった|6:数えること|8:見せた|9:私たちに|21:現在|26:〜のための|27:書くこと|37:最初に|40:それを|45:私たちに|53:思い出す|61:並んで|62:〜に|70:〜と|75:〜だけ（差を表す）|81:それを|95:できた|99:〜された|100:印刷された|102:（〜が）あった|109:〜された|123:そうした|127:私に	15,16:〜を表す|38,39:〜を思いついた|110,111:抜かされた|120,121:〜したかった
1-138	4:党|8:文書|10:伝えた|11:人々に|22:持っていた（〜があった）|27:もっと多く（のもの）|33:持っていた（〜があった）|42:というのは〜だから|58:いいかげんな|60:新聞|65:変える|73:（〜が）あった|77:〜の中に|81:気持ち|87:〜にある|88:〜に|89:あなた|97:〜すること|99:それを|102:日にち|105:話す|107:変える|108:それを|117:大昔の|119:〜を表す|120:いいえ|121:〜に|125:議席	40,41:名前の上で|127,128:〜さえ…ない
1-139	8:それに|9:求めて|10:2倍|21:走った|26:〜で|31:使った|41:標識|42:向きを変えられた|51:道|52:〜の間|60:思うように動かすこと|61:〜の間|62:たった|68:というのは〜だから|70:（〜が）あった|76:中に入れていた|87:〜したか|95:それを|100:それを|102:〜にあった|103:〜の中に|107:部品|110:というのは〜だから|117:つけている	78,79:〜のような
1-140	10:ささげた|16:育てた|20:〜のある|36:ある|39:船|50:〜のための|51:こぐこと|59:それを|64:〜のままでいた|65:というのは〜だから|67:〜しようと（しなかった）|69:言う|70:彼女に|71:だれ|75:持っていた|89:一体のもの|90:〜と|92:〜を通して|99:洗うこと|104:考えること|111:暮らし|116:以前|117:ある|122:いなくなった	40,41:入ってきた|60,61,62:形がくずれて|97,98:〜のような
1-141	10:生活|12:暮らし|23:（とても…）なので|25:近所の人|44:まさに|48:けんかした|55:優しい|59:彼女|64:彼|66:9番目の|68:9番目の|69:曲|75:曲|76:〜のための|78:演奏者|79:〜を持った|85:形|92:会場|97:それを|98:〜に（分けて）|99:2つ|102:もの|114:というのは〜だから|115:すべての人|120:〜の上の|126:作品|127:〜も
1-142	1:作った|4:〜の形の|15:〜するほどに|24:考えること|30:（指の）つめ|36:それに|41:コード|46:分けて|47:それを|48:〜に|49:主語|63:軽い|65:〜するのに|67:〜に入れて|75:（紙の）何枚か|76:できたての|79:プリンター|80:よくできた|88:される|98:コード|101:所有された|103:私たち|104:だけで|113:それは|114:（疑問の文を作る）|118:それを|123:去った|128:無料で	26,27,28:〜と同じ大きさしかない|55,56:〜のような|89,90,91,92:安い費用で|125,126,127:それをあげた
1-143	4:学問|6:どう|18:〜と同じくらい|20:〜のように|26:〜がある状態で|30:物|31:〜するための|33:〜に入れて|38:明らかにした|43:それらの|46:ふえて|48:これが|49:得る|65:〜の|85:中身|90:〜だから|93:それを|94:もっと|95:〜より|96:温かい|99:思いこんで|103:〜だと|106:〜していた|109:彼女	73,74:洗い流して|100,101,102:理由もなく|107,108:〜を笑って|111,112,113:ある夏の朝
1-144	4:切り分けた|7:〜に|14:みな|18:（〜に）なった|35:〜に|37:それは（こう）|42:下に|48:（〜と）書いてあった|52:書いた人|57:1人|59:〜する人たち|60:立てて|63:〜に対する|66:それとも|73:たくらみ|74:〜するための|75:だます|80:段階|84:〜での|86:（時間が）かかった|92:した|96:〜にした|113:焼けた|115:よみがえった|124:〜の中から	23,24,25:〜の責任を持つ|26,27,28:郵便局|45,46,47:最後に|53,54,55:〜のようだった|104,105,106,107:ほかの何よりも|110,111:何年もあとに
1-145	0:（位の高い男の人の名前につける）〜卿|21:〜の|23:〜では|34:4打|36:打った|37:11打|42:打つこと|46:それた|47:〜の差で|58:考えること|59:〜だと|60:何もかもが|74:教えた|75:彼に|80:中に|83:〜に乗った|88:おされる|92:引き上げた|96:感じた|99:〜に|100:それ|102:〜する（こと）|106:いやがる|109:それを|116:本当らしく|126:〜するために|127:〜させる	8,9:まるで〜かのように|62,63,64,65:自分をねらっている|103,104:ほかのだれでも|123,124,125:話し方
1-146	2:ささげた|4:一生|7:学問|9:どう|12:始まった|15:何でも|19:〜まで|37:すばらしい|71:論文|72:〜に反対する|77:争うこと|78:〜をめぐって|80:ごく小さな|87:（〜だと）思う|96:2人|98:親切な|105:彼女を|110:2冊目の|112:〜しているとき|117:（〜ページ）目で	47,48,49,50:太陽のまわりを回る|53,54,55,56,57:いちばん初めの行に|68,69:止まっている
1-147	11:昔|12:〜させる|20:だから|26:〜による|32:投票する|38:（たずねる文を作る）|46:1人|51:〜の間|61:冷静な|62:理性|69:それを|80:負けた|81:〜の差で|84:〜対|85:1|92:〜をして|110:決まった|111:分	8,9:〜にあこがれて|67,68:〜しなければならなかった|70,71:取り消して
1-148	1:ストーン（人の名前）|9:〜することで|10:割ること|28:進む|55:実験|59:行った|72:〜に|76:動いた|78:止まって|82:〜として|84:置いておいた|92:もの|93:こわれる|96:工場|98:毒でよごした|103:（〜し）たかった|105:それを|108:合った|116:（打ち消しの文を作る）|125:だから	42,43,44:向かい合わせの|48,49,50:何度も|52,53:そのたびに|88,89:〜の場合に備えて
1-149	4:もの|8:〜の中で|12:それを|35:（とても…）なので|42:だから|61:経営した|67:〜にまで|74:新聞|75:1通|77:別の1通|78:伝えた|79:〜について|84:くるった|95:〜のある|101:1年に|109:それを|110:〜に|126:〜するための|127:遊び|129:休み	44,45:〜しなければならなかった|66:ふえた
1-150	6:公演|8:〜した（ことがある）|11:何か|16:持っていた|33:動かして|36:〜の上で|38:弦|45:ゆっくりとした|52:〜させた|78:命|81:来て|82:〜として|87:少数の人|90:通った|93:回|98:〜に向かって|108:〜に向かって|118:〜で	26,27,28:いつでも|63,64:〜を思い出させられた|69,70:（それまで）〜だった|95,96:よく〜したものだ
1-151	14:〜を着た|18:〜と同じくらい|20:たたく|21:〜を|24:〜する（か）|31:どんな|39:〜である（古い言い方）|46:彼（を）|50:やり方（で）|54:持ってくる|59:渡して|60:それを|68:とても…なので|70:（…なので）〜する|74:じっと見る|83:注意する|89:それ（の上を）|91:その|92:ちょうどその|103:〜を付けて|106:上げて|116:（今までに）〜したことがある|125:それ（を）	44,45:〜を指さして|87,88:〜を踏む|96:（〜に）変わる|108,109:飛んで行く|114,115:だれも〜ない|123,124:〜をさがして
1-152	2:率いた|10:とても…なので|12:（…なので）〜する|18:大好きだった|27:〜の中の|31:これが|34:父（なる神）|35:子（イエス）|38:（聖）霊|45:（それまでに）〜していた|46:去った|52:1人|56:（〜）だった|61:愛する|64:書き送った|74:家（を）|75:〜という意味で|82:〜として|98:だから|106:〜のある|107:ずっと|108:もっと多くの	71:〜という意味で|91,92:〜を願った|94,95,96,97:心の全部で|100,101:返事を書いた|119,120:帰って来なさい
1-153	1:ホール（人の名前）|6:問う|7:何を|15:順番|23:〜ということ|27:つけ加えられる|39:〜である|40:ほとんど|51:書かれた|55:電話（の）|56:通話|60:単語|61:まさに|62:〜とおりに|63:話された|69:見た（正しくは saw）|71:だから|75:それ（のあとに）|78:〜ということ|87:とても…なので|89:（…なので）〜する|97:研究|103:〜にある|107:〜ということ|110:（それまでに）〜していた|112:それを|115:これを|123:分野	12,13:〜を見る|76,77:示すために|92,93,94:それを読み取る
1-154	2:〜に向かって|6:〜のある|12:（まちがいが）あった|19:順番|24:（まちがいが）あった|26:1つ（のまちがい）|27:〜もまた|29:順番|43:使われる|45:〜回|49:1つ（のプログラム）|55:1つ（の数字）|56:数字|64:示して|69:一覧|71:値|74:（それまでに）〜していた|76:何（であるか）|82:キー|83:〜する（ために）|85:明かり|86:つけて|88:消して|90:つけて|93:その|96:システム|97:（それまで）ずっと|98:〜だった|103:それ（を使って）|105:今では|110:注文|111:それが|117:2倍|118:〜と同じくらい|120:これは〜だ
1-155	7:黒板|15:ふれる|16:それ（に）|28:〜のある|35:左の|40:〜と（同じ）|42:右の|54:〜を持った|60:偶数の|68:集まり|69:〜の中の|76:ギリシャの|77:文字|79:（〜という）意味である|80:たす|86:（分散が）あった|94:それは|95:（答えが）出てくる|99:とても…なので|101:（…なので）〜する|105:それを|113:学ぶ（ことが）|114:それを|120:クラス	24:一部|48,49:2分の1|108,109:少なくとも|115,116,117:実際には
1-156	8:（〜で）いっぱいの|11:熱せられた|22:ごみ|23:残された|26:熱すること|28:1枚（の板）|31:従う|34:書類|35:示して|49:曲がる|54:板|56:置かれた|68:傷|83:あった|89:急な|90:上昇|92:あった|95:〜もまた|96:〜がなくて|98:ばい菌|101:〜のための|106:（部屋は）〜だった|115:〜する（とき）|120:止められた	18,19:取りのぞいた|29,30:〜しなければならなかった|50,51,52:形がくずれて|57,58:立って|59,60:〜ではなく|61,62:横になって|63,64:ある日|74,75:支えていた|99,100:まったく
1-157	1:ロンドンの|9:それ（銀行）が|11:所有する|19:使われる|36:取られる|45:とても…なので|46:厳しい|47:（…なので）〜する|52:罰金|53:だから|60:切りつめて|62:〜だけ|71:〜される|72:する（ことができる）|77:ただ〜だけ|79:ただ〜だけ|81:いちばんよい人たち|85:集まり|94:会社|103:約束する|104:あなたに|105:〜ということ|112:それを|113:その	56,57:〜しなければならなかった
1-158	4:割った|12:起きた|15:1つ（の火事）|22:〜の|23:次に|27:残された|28:〜の中に|35:それを|38:害|39:された|56:（〜が）あった|57:あった|61:（それまでに）〜していた|64:やせた|66:〜のそばに|77:かくして|84:物事|111:つかまえた|113:〜するとき	32,33:だれも〜ない|40,41:わざと|69,70:夜に|74,75:見回して|86,87,88:人の見ていない所で|97,98:まったく|99,100,101:最後には|104,105:こわれて動かなくなった
1-159	4:〜するために|8:まず最初に|17:水（の中を）|33:〜のそばに|45:その|62:（それまで）ずっと|64:〜だった|67:（それまでに）〜したことがあった|72:それ（に）|79:さけび声|84:（それまでに）〜していた|85:つかまえた|95:家へ|103:車の流れ|118:細い|121:〜を持った	10,11:〜しなければならなかった|18,19:〜まで|30,31,32:息が苦しくて|65,66:だれも〜ない|69,70,71:〜を見た
1-160	15:それは|22:（レコードの）針|40:おどる|43:（それまでに）〜していた|44:頼んだ|45:彼らに|46:〜する（ように）|62:それ（を使って）|72:それらは|83:（〜のままに）しておいた|85:〜だった|91:〜と（同じ）|92:前（と）|113:どの〜も|115:そこの	17,18,19:ぐるぐると|28,29,30:〜をからかって
1-161	1:ベル（人の名前）|5:病気の人たち|22:（胃を）むかむかさせて|25:1人の|28:〜を感じて|30:〜の間|42:だから|45:短い手紙|48:外側|57:〜のことを|60:〜ということ|64:気がおかしい|68:まだ|70:試した|75:効いた|87:毎〜|97:（〜で）いっぱいの|101:（本当に）〜した|105:泣いた|108:とっておいた|115:それを|122:温かい	2,3:世話をした|12,13:最初は|19,20:（以前は）〜したものだ|34,35:もう〜ない|53,54:夜に|62,63:〜になりそうだった|80,81,82,83:その日からずっと
1-162	4:〜である（こと）|5:ひいきして|12:〜を持った|15:ありうる|24:どの〜も|31:どの〜も|43:〜を持たない|45:〜するための|51:あった|53:仕組み|60:払った|73:〜を持った|74:少しの〜も（ない）|77:それ（の裏に）|83:満足した|84:〜に|90:〜するために|93:裁判|96:実際に〜した|97:話す（こと）|112:〜する（もの）|115:〜と同じくらい	2,3:〜しなければならなかった|28,29:つまり|54,55,56,57:その方法で|81,82:あまりにも|123,124,125:それを全部払った
1-163	7:動かした|12:（〜を正しいと）信じて|14:〜という考え|15:〜という|18:所有する|21:何人かの|25:〜ということ|32:女の人たち|46:（助言を）それを|48:（それまでに）〜していた|64:（〜して）ほしいと思った|66:〜する（こと）|67:立ち去る|70:〜の点での|71:給料|73:（〜が）あった|74:あった|79:それ（の）|80:だから|85:〜についての|89:（まさに）その|98:（その人に）〜する|106:手（をたたいた）|111:受け入れられて	35,36,37:〜を見下して|50,51:〜を求めた|52,53:帰りなさい|61,62:まるで〜のように|92,93:たった1人の|102,103:〜にたよる
1-164	2:（店を）開いていた|7:取り付けた|9:看板|13:〜を使って|18:〜の付いた|28:〜のある|31:〜する（所）|39:それ（の）|41:〜を巻いた|44:巻かれた|46:それ（のまわりに）|47:（〜が）ある|48:あった|53:〜のための|60:（〜が）あった|63:回した|64:〜するために|65:手に入れる|73:覚え書き|74:〜を使って|76:印|85:閉じられた|90:あるとき|101:それを|102:平らに|106:心配する|110:こと|113:大切である|120:〜を着て|121:ちょうど	34,35:出てくる|37,38:〜のとなりに|77,78:〜の代わりに|93,94:すわりこんだ|99,100:〜してしまった|104,105:（以前は）〜したものだ|126,127:戸じまりをした
1-165	2:〜の出身の|5:とても…なので|7:（…なので）〜する|9:（家が）あった|18:印刷された|25:毎〜|31:それを|32:並べて|34:文字|51:町の|62:よく分からなくて|82:趣味|86:受けていた|91:〜と（2人だけで）|94:〜する（か）|99:先生は|108:〜さえ|113:新聞	22,23,24:少しずつ|29,30:（以前は）よく〜した|35,36:正しい場所に|55,56,57:〜について何でも
1-166	10:だれが|12:いつ|16:たった|20:始まり|22:終わり|24:起きた|30:主役|31:折った|43:ぴったりの|46:役|51:選ぶこと|53:いちばん若い人|61:聞くこと|64:せりふ|75:1人の|79:〜の点で|83:〜する（こと）|84:（数が）少しの人しか〜ない|97:それ（の）|98:動く|100:すすめた|101:彼に|103:役|116:劇|117:（それまで）ずっと|118:感じられた|120:〜の側が|121:片方の	65,66,67:何度も何度も|111,112:すぐに|113,114:そのときまで
1-167	2:（〜が）あった|6:とぶこと|11:別の（飛行機）|19:〜される|20:殺される|25:〜になる|50:〜の|54:変えられた|55:型|61:見つかる|62:〜（の顔）に|69:飲み物|75:〜と引きかえに|81:〜ということ|85:望まれる|86:〜に（よって）|87:だれ（にも）|92:（〜が）ある|93:ある|97:それ（の裏に）|107:（〜し）たかった|113:〜の間|121:〜の代金を|122:全部のもの|123:自分で	26,27:〜することができる|67,68:（以前は）〜したものだ|102,103:〜がこわい|110,111,112:それを先へのばして|115,116,117:最後には
1-168	3:持っていた|8:過ごした|11:〜をして|12:こと|13:〜する（こと）|31:〜に話した|36:オス|40:（〜が）いる|41:いた|48:もっと多く|50:もっと少なく|56:〜ということ|60:分け合われる|61:だから|64:魚をつる|65:そこで|67:看板|72:〜の全部|74:どの〜も|75:1匹|81:あなた|91:順番|95:それを|98:親切な|99:もっと（ずっと）|107:出て行った|114:私たちに|115:いつ（か）|120:（それまで）ずっと|122:歌っていた|123:とても…なので|125:（…なので）〜する|128:〜するために	19,25:取りのぞいた|46,47:少し|79,80:〜のものである|104,105:ある夏
`
