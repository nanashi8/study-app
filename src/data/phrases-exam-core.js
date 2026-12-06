import { splitMeanings } from './compact.js'

// 大学入試で定番なのにアプリになかった熟語・構文（2026-12-06 に足した、requests/2026-12-06-phrase-exam-levels.json）。見出しは英字順（localeCompare の base：大文字小文字・記号を区別しない）。
// 列：見出し・級・意味・例文（英）・例文（和）・種類・注意書き・成り立ち。
// 注意書きと成り立ちは行ごとにその表現だけの文を書く（種類ごとの決まり文句で埋めない）。
// id は級を含めない（級を見直しても学習記録のキーが変わらないように）。
const CATEGORIES = new Set(['phrasal-verb', 'collocation', 'preposition', 'structure', 'discourse', 'conversation', 'idiom'])

const slug = (value) => value
  .toLowerCase()
  .replace(/one['’]s/g, 'ones')
  .replace(/~|\.\.\./g, 'blank')
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_|_$/g, '')

const parseRows = (source) => source.trim().split('\n').map((line) => line.trim()).filter(Boolean).map((line, index) => {
  const [phrase, level, meaning, en, ja, category, note, origin, ...rest] = line.split('\t')
  if (!phrase || !level || !meaning || !en || !ja || !CATEGORIES.has(category) || !note || !origin || rest.length) {
    throw new Error(`入試の定番熟語 ${index + 1}行目: 必須列（注意書き・成り立ちを含む）またはcategoryが不正`)
  }
  return {
    id: `exc_idm_${slug(phrase)}`,
    kind: 'idiom',
    level,
    phrase,
    meaning,
    meanings: splitMeanings(meaning),
    example: { en, ja },
    origin,
    note,
    category,
  }
})

export const EXAM_CORE_PHRASES = Object.freeze(parseRows(String.raw`
appear to do	pre2	〜するように見える・〜らしい	She appears to be happy with the result.	彼女は結果に満足しているように見える。	structure	seem to do とほぼ同じ意味で、少しかたい言い方。It appears that ~ に言いかえられる。	appear(見える)＋to do(〜すること)。〜しているように見えることから。
at a glance	2	一目で	I knew at a glance that something was wrong.	何かがおかしいと、私は一目で分かった。	idiom	at first glance は「一見したところ」で、意味が違う。	at(〜で)＋a glance(ちらっと見ること)。一度ちらっと見ただけでということから「一目で」。
at the cost of	2	〜を犠牲にして	He finished the job at the cost of his health.	彼は健康を犠牲にしてその仕事を仕上げた。	preposition	at the expense of とほぼ同じ意味。of の後ろには失ったものを置く。	at(〜で)＋the cost(代価)＋of(〜という)。〜という代価を払ってということから「〜を犠牲にして」。
at the latest	2	遅くとも	Please hand in the report by Friday at the latest.	遅くとも金曜日までにレポートを出してください。	idiom	反対は at the earliest（早くても）。時を表す語の後ろに置く。	at(〜で)＋the latest(いちばん遅い時)。いちばん遅くてもということから「遅くとも」。
at the risk of	2	〜の危険を冒して	He saved the child at the risk of his own life.	彼は自分の命の危険を冒してその子どもを救った。	preposition	at the risk of doing（〜するかもしれないが）の形もある（at the risk of being late）。	at(〜で)＋the risk(危険)＋of(〜の)。〜という危険を負った上でということから「〜の危険を冒して」。
be at home in	2	〜に精通している	She is at home in both English and French.	彼女は英語にもフランス語にも精通している。	collocation	be at home with ~ とも言う。feel at home（くつろぐ）とは意味が違う。	at home(自分の家にいる)＋in(〜の中で)。〜の中で家にいるように慣れていることから「〜に精通している」。
be attached to	2	〜に愛着がある・〜に付いている	The boy is very attached to his old teddy bear.	その男の子は古いくまのぬいぐるみに強い愛着がある。	collocation	気持ちの意味では very・deeply などで強める。物が「〜に取り付けられている」の意味もある。	attach(くっつける)の受け身＋to(〜に)。〜にくっついて離れないことから、心がくっつく「愛着がある」。
be badly off	2	暮らし向きが悪い	The family was badly off after the factory closed.	工場が閉まったあと、その家族は暮らし向きが悪かった。	collocation	反対は be well off（暮らし向きがよい）。比べるときは worse off にする。	badly(悪く)＋off(〜の状態で)。悪い状態に置かれていることから「暮らし向きが悪い」。
be busy doing	3	〜するのに忙しい	My mother is busy cooking dinner.	母は夕食を作るのに忙しい。	structure	busy の後ろは動名詞（×busy to cook）。名詞なら be busy with ~ にする。	busy(忙しい)＋doing(〜すること)。〜することで忙しいことから。
be caught in	pre2	（雨・渋滞など）にあう	We were caught in a shower on the way home.	私たちは帰る途中でにわか雨にあった。	collocation	不意に悪い状況に巻き込まれるときに使う（be caught in a traffic jam）。	catch(つかまえる)の受け身＋in(〜の中で)。〜の中でつかまってしまうことから「〜にあう」。
be cut out for	2	〜に向いている	I don't think I'm cut out for teaching.	私は教えることに向いていないと思う。	collocation	否定文でよく使う。be cut out to be ~ の形もある。	cut out(切り抜く)の受け身＋for(〜のために)。〜のために切り抜いて作られたようだということから「〜に向いている」。
be devoted to	2	〜に打ち込んでいる・〜に専念している	She is devoted to her research on climate change.	彼女は気候変動の研究に打ち込んでいる。	collocation	to の後ろは名詞か動名詞（devoted to helping others）。devote oneself to ~ とも言う。	devote(ささげる)の受け身＋to(〜に)。自分の時間や力を〜にささげていることから「〜に打ち込んでいる」。
be fond of	pre2	〜が好きだ	My grandmother is fond of gardening.	祖母は庭仕事が好きだ。	collocation	like より長く続く好みを表すことが多い。of の後ろは名詞か動名詞。	fond(好んでいる)＋of(〜を)。〜に心が向いていることから「〜が好きだ」。
be in the habit of doing	2	〜する習慣がある	He is in the habit of reading before bed.	彼は寝る前に読書をする習慣がある。	structure	make it a rule to do とほぼ同じ意味。of の後ろは動名詞。	in(〜の中に)＋the habit(習慣)＋of doing(〜すること)。〜するという習慣の中にいることから。
be on the point of doing	2	まさに〜しようとしている	I was on the point of leaving when the phone rang.	電話が鳴ったとき、私はまさに出かけようとしていた。	structure	be about to do とほぼ同じ意味。of の後ろは動名詞。	on(〜の上に)＋the point(その時点)＋of doing(〜すること)。〜するその瞬間に立っていることから「まさに〜しようとしている」。
be sure to	3	必ず〜する・きっと〜する	Be sure to lock the door when you leave.	出かけるときは必ずドアにかぎをかけなさい。	structure	命令文の Be sure to ~ は「必ず〜しなさい」。He is sure to win.（彼はきっと勝つ）は話し手の確信を表す。	sure(確かな)＋to do(〜すること)。〜することが確かだということから「必ず〜する・きっと〜する」。
behind schedule	2	予定より遅れて	The train is ten minutes behind schedule.	列車は予定より10分遅れている。	preposition	反対は ahead of schedule（予定より早く）。予定どおりは on schedule。	behind(〜の後ろに)＋schedule(予定)。予定の後ろにいることから「予定より遅れて」。
by turns	2	かわるがわる・交互に	The two boys carried the heavy bag by turns.	二人の男の子は、かわるがわる重いかばんを運んだ。	idiom	in turn とほぼ同じ意味。take turns doing（交代で〜する）も近い。	by(〜によって)＋turns(順番)。順番によってということから「かわるがわる」。
call at	2	（場所）を訪ねる	I called at his office on my way home.	私は帰りに彼の事務所を訪ねた。	phrasal-verb	at の後ろは場所。人を訪ねるときは call on を使う。	call(立ち寄る)＋at(〜という地点に)。ある場所にちょっと立ち寄ることから「（場所）を訪ねる」。
cannot but do	2	〜せずにはいられない	I could not but laugh at his joke.	私は彼の冗談に笑わずにはいられなかった。	structure	cannot help doing とほぼ同じ意味で、少しかたい言い方。but の後ろは動詞のもとの形。	cannot(できない)＋but(〜以外は)＋do。〜する以外のことはできないことから「〜せずにはいられない」。
compared with	pre2	〜と比べると	Compared with last year, prices have gone up a lot.	去年と比べると、物の値段がずいぶん上がった。	preposition	compared to とも言う。文の初めに置き、カンマで区切ることが多い。	compared(比べられて)＋with(〜と)。〜と比べられた場合ということから「〜と比べると」。
cut down on	2	〜を減らす	My father is trying to cut down on sugar.	父は砂糖を減らそうとしている。	phrasal-verb	食べ物・お金・時間などの量を減らすときに使う。cut back on もほぼ同じ意味。	cut(切る)＋down(下へ)＋on(〜について)。〜の量を切り下げることから「〜を減らす」。
do A harm	2	Aに害を与える	Too much sun can do your skin harm.	日光を浴びすぎると、肌に害を与えることがある。	structure	do harm to A とも言う。反対は do A good（Aのためになる）。	do(与える)＋A(人・物)＋harm(害)。Aに害を与えることから。
drop by	pre2	ちょっと立ち寄る	Please drop by when you're in town.	こちらに来たら、ちょっと立ち寄ってください。	phrasal-verb	drop in とほぼ同じ意味。drop by the shop（店に立ち寄る）のように場所を後ろに置ける。	drop(ひょいと行く)＋by(そばを)。そばを通るついでにひょいと寄ることから「ちょっと立ち寄る」。
engage in	2	〜に参加する・〜に従事する	More young people engage in volunteer work these days.	最近はボランティア活動に参加する若者が増えている。	phrasal-verb	be engaged in（〜に従事している）の形も多い。in の後ろは名詞か動名詞。	engage(かかわらせる)＋in(〜の中に)。活動の中に自分をかかわらせることから「〜に参加する」。
except for	pre2	〜を除けば	The room was empty except for a small desk.	小さな机を除けば、その部屋は空っぽだった。	preposition	全体の話に対して、違う一部を挙げるときに使う。文の初めに置くときは except ではなく except for にする。	except(〜を除いて)＋for(〜について)。〜については別にしてということから「〜を除けば」。
fail to do	pre2	〜しない・〜できない	The bus failed to arrive on time.	バスは時間どおりに着くことができなかった。	structure	「〜しそこなう」の意味。never fail to do は「必ず〜する」。	fail(しくじる)＋to do(〜すること)。〜することにしくじることから「〜しない・〜できない」。
feel at home	pre2	くつろぐ	I always feel at home at my aunt's house.	おばの家ではいつもくつろげる。	collocation	客に「どうぞお楽に」と言うときは Make yourself at home. を使う。	feel(感じる)＋at home(自分の家にいる)。自分の家にいるように感じることから「くつろぐ」。
for the moment	2	今のところは・さしあたり	For the moment, everything is going well.	今のところは、すべてうまくいっている。	idiom	for the time being・for now とほぼ同じ意味。	for(〜の間)＋the moment(今この時)。今この時の間はということから「今のところは」。
free of charge	2	無料で	You can use this service free of charge.	このサービスは無料で使える。	idiom	for free・for nothing とほぼ同じ意味。charge は「料金」。	free(〜がない)＋of charge(料金の)。料金がないことから「無料で」。
get on with	2	〜と仲よくやる・〜を続ける	She gets on well with her classmates.	彼女はクラスメートと仲よくやっている。	phrasal-verb	get along with とほぼ同じ意味。Get on with your work.（仕事を続けなさい）の意味もある。	get on(うまく進む)＋with(〜と一緒に)。〜と一緒にうまく進むことから「〜と仲よくやる」。
get used to	pre2	〜に慣れる	I soon got used to the cold weather.	私はすぐに寒い天気に慣れた。	structure	to の後ろは名詞か動名詞（get used to getting up early）。be used to ~ は「慣れている」状態。used to do（よく〜したものだ）とは別。	get(〜になる)＋used(慣れた)＋to(〜に)。〜に慣れた状態になることから。
go without	2	〜なしで済ませる	Many people had to go without food during the war.	戦争中、多くの人が食べ物なしで済ませなければならなかった。	phrasal-verb	do without とほぼ同じ意味。It goes without saying that ~ は「〜は言うまでもない」。	go(過ごす)＋without(〜なしで)。〜がないまま過ごすことから「〜なしで済ませる」。
have trouble doing	2	〜するのに苦労する	I had trouble finding his house.	私は彼の家を見つけるのに苦労した。	structure	have difficulty doing とほぼ同じ意味。trouble の後ろは動名詞。	have(持つ)＋trouble(苦労)＋doing(〜すること)。〜するのに苦労を持つことから。
hesitate to do	pre2	〜するのをためらう	Don't hesitate to ask me if you have any questions.	質問があれば、ためらわずに私に聞いてください。	structure	Don't hesitate to do（遠慮なく〜してください）の形でよく使う。	hesitate(ためらう)＋to do(〜すること)。〜することをためらうことから。
hold good	2	有効である・当てはまる	This rule still holds good today.	この規則は今でも有効である。	idiom	hold true もほぼ同じ意味。good は「有効な」の意味。	hold(保つ)＋good(有効な)。有効な状態を保つことから「有効である」。
in brief	2	手短に言えば・要するに	In brief, the plan was a success.	手短に言えば、その計画は成功だった。	discourse	in short とほぼ同じ意味。話のまとめの前に置く。	in(〜の形で)＋brief(短い)。短い形で言えばということから「手短に言えば」。
in conclusion	pre2	最後に・結論として	In conclusion, I would like to thank everyone.	最後に、皆さんにお礼を申し上げたいと思います。	discourse	スピーチや作文の最後のまとめに使う。英作文の結論の段落の書き出しにも使える。	in(〜の形で)＋conclusion(結び・結論)。話を結ぶ形でということから「最後に・結論として」。
in no time	2	すぐに・あっという間に	The children finished their lunch in no time.	子どもたちはあっという間に昼食を食べ終えた。	idiom	very soon とほぼ同じ意味。	in(〜のうちに)＋no time(時間がまったくない)。時間がまったくかからないうちにということから「すぐに」。
in private	2	人のいないところで・内密に	May I talk to you in private?	人のいないところでお話ししてもいいですか。	idiom	反対は in public（人前で）。privately とほぼ同じ意味。	in(〜の状態で)＋private(個人的な・内々の)。ほかの人を入れない状態でということから「人のいないところで」。
in short supply	2	不足して	Fresh water is in short supply in this area.	この地域では真水が不足している。	idiom	物が手に入りにくい状態を表す。	in(〜の状態で)＋short supply(足りない供給)。供給が足りない状態でということから「不足して」。
in the hope of	2	〜を望んで・〜を期待して	He went to Tokyo in the hope of finding a job.	彼は仕事を見つけることを望んで東京へ行った。	preposition	of の後ろは名詞か動名詞。節を続けるときは in the hope that ~ にする。	in(〜の中で)＋the hope(望み)＋of(〜という)。〜という望みを持ってということから「〜を望んで」。
in vain	2	むだに・むなしく	He ran to catch the train, but in vain.	彼は電車に間に合おうと走ったが、むだに終わった。	idiom	努力が実らなかったことを表す。to no avail もほぼ同じ意味。文の終わりに置くことが多い。	in(〜の状態で)＋vain(からっぽの・むだな)。中身のない、むだな状態でということから「むだに」。
in view of	2	〜を考慮して・〜を考えると	In view of the weather, the game was put off.	天気を考慮して、試合は延期された。	preposition	理由や判断の材料を表す。in light of・considering とほぼ同じ意味。	in(〜の中で)＋view(視野)＋of(〜の)。〜を視野に入れてということから「〜を考慮して」。
it is up to	2	〜しだいだ・〜の責任だ	It's up to you to decide.	決めるのはあなたしだいだ。	structure	to の後ろの人が決めることを表す。It's up to you. だけでも使う。	up to(〜に任されて)。判断が〜のところまで来ていることから「〜しだいだ」。
it seems that	pre2	〜のようだ・〜らしい	It seems that he is busy today.	今日、彼は忙しいようだ。	structure	He seems to be busy today. に言いかえられる。	it(that 以下を指す)＋seems(〜に見える)＋that ~。that 以下のことがそう見えることから「〜のようだ」。
lay aside	2	〜を蓄える・〜をわきに置く	She laid aside some money for her trip.	彼女は旅行のためにお金を少し蓄えた。	phrasal-verb	put aside・set aside とほぼ同じ意味。考えや仕事を「一時やめる」の意味もある。	lay(置く)＋aside(わきへ)。わきへ置いておくことから「〜をわきに置く・蓄える」。
lend A a hand	2	Aに手を貸す	Could you lend me a hand with these boxes?	これらの箱を運ぶのに手を貸してくれませんか。	collocation	give A a hand とほぼ同じ意味。with の後ろに手伝う内容を置く。	lend(貸す)＋A(人)＋a hand(手)。人に自分の手を貸すことから「Aに手を貸す」。
lose sight of	2	〜を見失う	We lost sight of the boat in the fog.	私たちは霧の中でその船を見失った。	collocation	目標や大切なことを「見失う」にも使う。反対は catch sight of（〜を見つける）。	lose(失う)＋sight(見えている範囲)＋of(〜の)。〜を見えている範囲から失うことから「〜を見失う」。
make allowances for	2	〜を考慮に入れる・〜を大目に見る	We should make allowances for his age.	私たちは彼の年齢を考慮に入れるべきだ。	collocation	人を後ろに置くと「〜を大目に見る」になる（make allowances for him）。allowances と複数形にする。	make(作る)＋allowances(ゆとり・手加減)＋for(〜のために)。〜のために手加減を作ることから「〜を考慮に入れる」。
make it a rule to do	2	〜することにしている	I make it a rule to walk for an hour every day.	私は毎日1時間、歩くことにしている。	structure	it は後ろの to do を指す。make a point of doing もほぼ同じ意味。	make(〜にする)＋it(to do を指す)＋a rule(決まり)。〜することを自分の決まりにすることから。
make oneself at home	pre2	くつろぐ	Please come in and make yourself at home.	どうぞ入って、くつろいでください。	conversation	客を迎えるときの言い方。oneself は相手に合わせて yourself にする。	make oneself(自分を〜にする)＋at home(自分の家にいる)。自分の家にいる状態にすることから「くつろぐ」。
make room for	2	〜のために場所を空ける	Please move your bag to make room for the new student.	新しい生徒のために場所を空けられるよう、かばんを動かしてください。	collocation	room はここでは「空いた場所・余地」で、a を付けない。考えなどの「余地を作る」にも使う。	make(作る)＋room(空いた場所)＋for(〜のために)。〜のために空いた場所を作ることから「〜のために場所を空ける」。
make sense of	2	〜の意味を理解する	I couldn't make sense of his strange letter.	私は彼の奇妙な手紙の意味を理解できなかった。	collocation	否定文や疑問文でよく使う。make sense（意味が通じる）とは形も意味も違う。	make(作る)＋sense(意味)＋of(〜の)。〜から意味を作り出すことから「〜の意味を理解する」。
may as well do	2	〜したほうがよい・〜してもよい	It's raining, so we may as well stay home.	雨が降っているから、家にいたほうがよい。	structure	ほかによい方法がないので「〜したほうがよい」という控えめな勧めになる。might as well もほぼ同じ意味。	may(〜してよい)＋as well(同じくらいよく)。ほかのことをするのと同じくらいよいということから「〜してもよい」。
no less than	2	〜もの・〜も	No less than 500 people came to the concert.	そのコンサートには500人もの人が来た。	structure	as many as・as much as とほぼ同じで、多いことを強める。not less than は「少なくとも〜」。	no(少しも〜ない)＋less than(〜より少ない)。〜より少しも少なくないことから、多さを強めて「〜も」。
no more than	2	たった〜・〜にすぎない	The trip took no more than an hour.	その旅はたった1時間しかかからなかった。	structure	only と同じ気持ちで、少ないことを強める。not more than は「多くても〜」で、気持ちが違う。	no(少しも〜ない)＋more than(〜より多い)。〜より少しも多くないことから、少なさを強めて「たった〜」。
not less than	2	少なくとも〜	You should sleep not less than seven hours a night.	一晩に少なくとも7時間は眠るべきだ。	structure	at least と同じ意味。no less than（〜も）とは気持ちが違う。	not(〜ない)＋less than(〜より少ない)。〜より少なくはないことから、下の限りを示して「少なくとも〜」。
not more than	2	多くても〜・せいぜい〜	Not more than ten people can enter the room at a time.	一度にその部屋に入れるのは、多くても10人だ。	structure	at most と同じ意味。no more than（たった〜）とは気持ちが違う。	not(〜ない)＋more than(〜より多い)。〜より多くはないことから、上の限りを示して「多くても〜」。
not to speak of	2	〜は言うまでもなく	He speaks French, not to speak of English.	彼は英語は言うまでもなく、フランス語も話す。	structure	not to mention・to say nothing of とほぼ同じ意味。of の後ろには当然のほうを置く。	not to speak of(〜について話さないとしても)。話すまでもないことから「〜は言うまでもなく」。
off duty	2	非番で・勤務時間外で	The nurse is off duty today.	その看護師は今日は非番だ。	idiom	反対は on duty（勤務中で）。	off(離れて)＋duty(勤務)。勤務から離れていることから「非番で」。
on and off	2	断続的に・ときどき	It rained on and off all day.	一日中、雨が断続的に降った。	idiom	off and on とも言う。続いたりやんだりする様子を表す。	on(続いている)＋and＋off(止まっている)。続いたり止まったりすることから「断続的に」。
on doing	2	〜するとすぐに	On hearing the news, she began to cry.	その知らせを聞くとすぐに、彼女は泣き出した。	structure	as soon as ~ に言いかえられる（As soon as she heard the news）。on の後ろは動名詞。	on(〜に接して)＋doing(〜すること)。〜することに続けてすぐ次のことが起こることから「〜するとすぐに」。
on hand	2	手元に・その場に居合わせて	Keep some cash on hand for emergencies.	緊急のときのために、現金を少し手元に置いておきなさい。	idiom	人について使うと「その場に居て、すぐ手伝える」の意味になる。at hand は「すぐ近くに」。	on(〜の上に)＋hand(手)。手の上にあることから「手元に」。
on one's own	pre2	ひとりで・独力で	She finished the puzzle on her own.	彼女はひとりでそのパズルを仕上げた。	idiom	one's は主語に合わせる（on my own）。by oneself とほぼ同じ意味。	on(〜に頼って)＋one's own(自分自身のもの)。自分自身だけに頼ってということから「ひとりで・独力で」。
on the rise	2	上昇して・増加して	Food prices are on the rise.	食料品の値段が上昇している。	idiom	on the increase とほぼ同じ意味。反対は on the decline（減少して）。	on(〜の途中で)＋the rise(上昇)。上がっている途中であることから「上昇して」。
out of place	2	場違いで	I felt out of place at the formal party.	私は改まったパーティーで場違いな気がした。	idiom	物が「いつもの場所にない」の意味もある。反対は in place。	out of(〜から外れて)＋place(ふさわしい場所)。ふさわしい場所から外れていることから「場違いで」。
play a part in	2	〜で役割を果たす	Exercise plays a part in staying healthy.	運動は健康でいるために役割を果たしている。	collocation	play a role in とほぼ同じ意味。part の前に important・big などを入れることが多い。	play(演じる)＋a part(役)＋in(〜で)。〜で一つの役を演じることから「〜で役割を果たす」。
put an end to	2	〜を終わらせる	The government tried to put an end to the long war.	政府は長い戦争を終わらせようとした。	collocation	悪い状態や習慣をやめさせるときによく使う。come to an end は「終わる」で、終わるものが主語になる。	put(置く)＋an end(終わり)＋to(〜に)。〜に終わりを置くことから「〜を終わらせる」。
run short of	2	〜が足りなくなる	We are running short of water.	私たちは水が足りなくなってきている。	collocation	run out of（〜を使い果たす）の一歩手前の状態。進行形でよく使う。	run(〜の状態になる)＋short(足りない)＋of(〜が)。〜が足りない状態になることから。
see to it that	2	必ず〜するようにする	Please see to it that the door is locked.	必ずドアにかぎがかかっているようにしてください。	structure	that の後ろは、これからのことでも現在形で書く。make sure that ~ とほぼ同じ意味。	see to(〜に気を配る)＋it(that 以下を指す)＋that ~。that 以下のことに気を配ることから「必ず〜するようにする」。
so long as	2	〜する限りは・〜しさえすれば	You can stay here so long as you keep quiet.	静かにしている限りは、ここにいてよい。	structure	as long as とほぼ同じ意味で、条件を表す。	so long(それほど長く)＋as(〜する間)。〜する間はずっとということから、条件の「〜する限りは」。
speak ill of	2	〜の悪口を言う	You shouldn't speak ill of others behind their backs.	陰で人の悪口を言うべきではない。	collocation	反対は speak well of（〜をほめる）。受け身は be spoken ill of。	speak(話す)＋ill(悪く)＋of(〜について)。〜について悪く言うことから「〜の悪口を言う」。
speak well of	2	〜をほめる	Everyone speaks well of the new teacher.	みんなが新しい先生をほめている。	collocation	反対は speak ill of（〜の悪口を言う）。受け身は be well spoken of。	speak(話す)＋well(よく)＋of(〜について)。〜についてよく言うことから「〜をほめる」。
stop A from doing	pre2	Aが〜するのを止める・Aに〜させない	The heavy rain stopped us from playing outside.	大雨のせいで、私たちは外で遊ぶのを止められた。	structure	prevent A from doing・keep A from doing と同じ形。from の後ろは動名詞。	stop(止める)＋A＋from doing(〜することから)。Aを〜することから引き離して止めることから「Aが〜するのを止める」。
strange to say	2	奇妙なことに	Strange to say, nobody heard the loud noise.	奇妙なことに、その大きな音をだれも聞いていなかった。	discourse	文の初めに置き、カンマで区切る。needless to say（言うまでもなく）と同じ形。	strange(奇妙な)＋to say(言うと)。言うのも奇妙なことだがということから「奇妙なことに」。
take the place of	2	〜の代わりをする	Online lessons cannot completely take the place of real classes.	オンライン授業は、実際の授業の代わりを完全にすることはできない。	collocation	replace とほぼ同じ意味。take one's place とも言う（take his place）。	take(取る)＋the place(場所)＋of(〜の)。〜がいた場所を取ることから「〜の代わりをする」。
talk A out of doing	2	Aを説得して〜するのをやめさせる	My friends talked me out of quitting the team.	友人たちは私を説得して、チームをやめるのをやめさせた。	structure	反対は talk A into doing（Aを説得して〜させる）。	talk(話す)＋A＋out of doing(〜することから外へ)。話して〜することから外へ出させることから。
there is no point in doing	2	〜しても意味がない	There is no point in worrying about the past.	過去のことを心配しても意味がない。	structure	It is no use doing とほぼ同じ意味。in の後ろは動名詞。	there is no point(意味がない)＋in doing(〜することに)。〜することに意味がないことから「〜しても意味がない」。
think better of	2	〜を考え直してやめる	He was going to quit, but he thought better of it.	彼はやめるつもりだったが、考え直してやめた。	idiom	think better of it の形が多い。「〜を見直す」の意味もある。	think better(もっとよく考える)＋of(〜について)。〜についてもっとよく考えて思いとどまることから。
to a certain extent	2	ある程度は	I agree with you to a certain extent.	私はある程度はあなたに賛成だ。	idiom	to some extent とほぼ同じ意味。全部ではないことを表し、but の文が続くことが多い。	to(〜まで)＋a certain extent(ある程度の範囲)。ある範囲まではということから「ある程度は」。
to be honest	pre2	正直に言うと	To be honest, I didn't like the movie.	正直に言うと、私はその映画が好きではなかった。	discourse	言いにくいことを言う前に置く。frankly speaking とほぼ同じ意味。	to be honest(正直であるとすれば)。正直になって言うならということから「正直に言うと」。
to begin with	pre2	まず第一に・はじめに	To begin with, we need more money.	まず第一に、私たちにはもっとお金が必要だ。	discourse	理由や話の順番を挙げるときの最初に置く。first of all とほぼ同じ意味。	to begin(始めるには)＋with(〜で)。話を始めるのにまずこれでということから「まず第一に」。
to sum up	2	まとめると・要約すると	To sum up, exercise is good for both body and mind.	まとめると、運動は体にも心にもよい。	discourse	話の終わりで要点をまとめるときに使う。in short・in brief も近い意味。	to sum up(合計するには)。sum は「合計」で、全部を足し合わせて言えばということから「まとめると」。
wait on	2	〜に給仕する・〜の世話をする	The staff waited on the guests at the party.	パーティーでは、係の人が客に給仕した。	phrasal-verb	wait for（〜を待つ）とは意味が違う。店で客の応対をするときにも使う。	wait(控えて待つ)＋on(〜のそばで)。人のそばに控えて用を待つことから「〜に給仕する」。
watch out	3	気をつける	Watch out! A car is coming.	気をつけて！車が来るよ。	conversation	危ないことを知らせる命令文でよく使う。watch out for ~（〜に気をつける）の形もある。	watch(見張る)＋out(外を)。外をよく見張ることから「気をつける」。
what is called	2	いわゆる	She is what is called a bookworm.	彼女はいわゆる本の虫だ。	structure	what we call・what you call とも言う。後ろには世間でよく使う呼び名を置く。	what(〜するもの)＋is called(呼ばれている)。〜と呼ばれているものということから「いわゆる」。
whether or not	2	〜であろうとなかろうと・〜かどうか	Whether or not you agree, we will start tomorrow.	あなたが賛成であろうとなかろうと、私たちは明日始める。	structure	名詞の働きなら「〜かどうか」、副詞の働きなら「〜であろうとなかろうと」。or not は文の最後に置いてもよい。	whether(〜か)＋or not(そうでないか)。どちらであるかを問わないことから。
within reach	2	手の届くところに	Keep your phone within reach.	携帯電話を手の届くところに置いておきなさい。	preposition	反対は out of reach（手の届かないところに）。within reach of ~ の形もある。	within(〜の内側に)＋reach(手を伸ばして届く範囲)。手が届く範囲の内側にあることから。
`))
