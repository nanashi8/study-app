// wt_pre2_alcohol_guideline の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Is Any Amount of Alcohol Good for Us?', {
    ja: 'お酒は少しでも体によいのか？',
    lit: 'Is Any Amount=どんな量でも〜か / of Alcohol=お酒の / Good=よい / for Us?=私たちにとって',
    st: '[V Is] [S Any Amount {前| of Alcohol}] [C Good] [M {前| for Us}]?',
  }),
  wr('For many years, people heard that a glass of wine a day might be good for the heart.', {
    ja: '長い間、1日にグラス1杯のワインは心臓によいかもしれないと言われてきました。',
    lit: 'For many years,=長い間 / people heard=人々は聞いてきました / that a glass of wine=グラス1杯のワインが / a day=1日に / might be good=よいかもしれないと / for the heart.=心臓に',
    st: '[M {前| For many years}], [S people] [V heard] [O {that節| [接 that] [S a glass {前| of wine}] [M a day] [V might be] [C good] [M {前| for the heart}]}].',
  }),
  wr('More and more scientists now say that this idea was wrong.', {
    ja: '今では、この考えはまちがいだったと言う科学者がどんどん増えています。',
    lit: 'More and more scientists=ますます多くの科学者が / now say=今では言っています / that this idea was wrong.=この考えがまちがいだったと',
    st: '[S More and more scientists] [M now] [V say] [O {that節| [接 that] [S this idea] [V was] [C wrong]}].',
  }),
  wr('Drinking alcohol raises the risk of several serious diseases, including some kinds of cancer, liver disease, and high blood pressure, and the risk grows with every drink.', {
    ja: 'お酒を飲むと、ある種のがん・肝臓の病気・高血圧など、いくつかの重い病気にかかる危険が高まり、その危険は1杯飲むごとに大きくなります。',
    lit: 'Drinking alcohol=お酒を飲むことは / raises=高めます / the risk=危険を / of several serious diseases,=いくつかの重い病気の / including=〜を含めて / some kinds of cancer,=ある種のがん / liver disease,=肝臓の病気 / and high blood pressure,=そして高血圧 / and the risk grows=そして危険は大きくなります / with every drink.=1杯ごとに',
    st: '[S {動名詞| [V Drinking] [O alcohol]}] [V raises] [O the risk {前| of several serious diseases, {前| including {並列| some kinds {前| of cancer}, | liver disease, | and high blood pressure}}}], [接 and] [S the risk] [V grows] [M {前| with every drink}].',
  }),
  wr('Why did people believe that a little alcohol was healthy?', {
    ja: 'なぜ人々は、少しのお酒は健康によいと信じていたのでしょうか。',
    lit: 'Why did people believe=なぜ人々は信じたのでしょうか / that a little alcohol=少しのお酒が / was healthy?=健康によいと',
    st: '[M Why] [V did] [S people] [V believe] [O {that節| [接 that] [S a little alcohol] [V was] [C healthy]}]?',
  }),
  wr('Researchers point out that many of the older studies were flawed.', {
    ja: '研究者たちは、以前の研究の多くには欠陥があったと指摘しています。',
    lit: 'Researchers point out=研究者たちは指摘しています / that many=多くが / of the older studies=以前の研究の / were flawed.=欠陥があったと',
    st: '[S Researchers] [V point out] [O {that節| [接 that] [S many {前| of the older studies}] [V were] [C flawed]}].',
  }),
  wr('Some compared drinkers with non-drinkers without asking why the non-drinkers did not drink.', {
    ja: 'お酒を飲まない人がなぜ飲まないのかをたずねずに、飲む人と飲まない人を比べた研究もありました。',
    lit: 'Some compared=いくつかは比べました / drinkers=お酒を飲む人を / with non-drinkers=飲まない人と / without asking=たずねずに / why the non-drinkers=なぜ飲まない人が / did not drink.=飲まないのかを',
    st: '[S Some] [V compared] [O drinkers] [M {前| with non-drinkers}] [M {前| without {動名詞| [V asking] [O {疑問詞節| [M why] [S the non-drinkers] [V did not drink]}]}}].',
  }),
  wr('In fact, many people stop drinking because they are already sick, so the non-drinkers looked less healthy than they really were.', {
    ja: '実際には、すでに病気だからお酒をやめる人が多いので、飲まない人は本当よりも不健康に見えていたのです。',
    lit: 'In fact,=実際には / many people stop=多くの人がやめます / drinking=飲むことを / because they are already sick,=彼らがすでに病気なので / so the non-drinkers looked=だから飲まない人は見えました / less healthy=より健康でないように / than they really were.=本当の彼らより',
    st: '[M {前| In fact}], [S many people] [V stop] [O {動名詞| [V drinking]}] [M {副詞節:理由| [接 because] [S they] [V are] [M already] [C sick]}], [接 so] [S the non-drinkers] [V looked] [C less healthy] [M {副詞節:比較| [接 than] [S they] [M really] [V were]}].',
  }),
  wr('Other studies mostly followed older people, who had already lived through the years when drinking does the most harm.', {
    ja: 'ほかの研究は、おもにお年寄りを追いかけて調べましたが、その人たちはお酒がいちばん害になる年代をすでに過ぎていました。',
    lit: 'Other studies=ほかの研究は / mostly followed=おもに追いかけました / older people,=お年寄りを / who had already lived through=その人たちはすでに過ごしていました / the years=年代を / when drinking does=飲むことがもたらす / the most harm.=いちばん大きな害を',
    st: '[S Other studies] [M mostly] [V followed] [O older people], [M {関係,>older people| [S who] [V had] [M already] [V lived through] [O the years {関係>the years| [M when] [S drinking] [V does] [O the most harm]}]}].',
  }),
  wr('When these problems are corrected, the benefits of moderate drinking mostly disappear.', {
    ja: 'こうした問題を正すと、ほどほどに飲むことのよい点はほとんど消えてしまいます。',
    lit: 'When these problems=これらの問題が / are corrected,=正されると / the benefits=よい点は / of moderate drinking=ほどほどに飲むことの / mostly disappear.=ほとんど消えます',
    st: '[M {副詞節:条件| [接 When] [S these problems] [V are corrected]}], [S the benefits {前| of moderate drinking}] [M mostly] [V disappear].',
  }),
  wr('Advice about drinking differs from country to country.', {
    ja: 'お酒の飲み方についての助言は、国によってちがいます。',
    lit: 'Advice=助言は / about drinking=飲むことについての / differs=ちがいます / from country to country.=国によって',
    st: '[S Advice {前| about {動名詞| [V drinking]}}] [V differs] [M {反復| from country to country}].',
  }),
  wr('In the United States, the national guideline says that men should have no more than two drinks a day and women no more than one.', {
    ja: 'アメリカでは、国の指針で、男性は1日2杯まで、女性は1杯までとされています。',
    lit: 'In the United States,=アメリカでは / the national guideline says=国の指針は言っています / that men should have=男性は飲むべきだと / no more than two drinks=2杯までを / a day=1日に / and women=そして女性は / no more than one.=1杯までと',
    st: '[M {前| In the United States}], [S the national guideline] [V says] [O {that節| [接 that] [S men] [V should have] [O no {数量| more than two} drinks] [M a day] [接 and] [S women] [O no {数量| more than one}]}].',
  }),
  wr('In 2020, a group of experts advising the government suggested lowering the limit for men to one drink a day, but the final guideline did not include this change.', {
    ja: '2020年に、政府に助言する専門家の集まりが男性の上限を1日1杯に下げることを勧めましたが、最終的な指針にはこの変更は入りませんでした。',
    lit: 'In 2020,=2020年に / a group of experts=専門家の集まりが / advising the government=政府に助言する / suggested=勧めました / lowering the limit=上限を下げることを / for men=男性の / to one drink a day,=1日1杯に / but the final guideline=しかし最終的な指針は / did not include=入れませんでした / this change.=この変更を',
    st: '[M {前| In 2020}], [S a group {前| of experts {現在分詞>experts| [V advising] [O the government]}}] [V suggested] [O {動名詞| [V lowering] [O the limit {前| for men}] [M {前| to one drink}] [M a day]}], [接 but] [S the final guideline] [V did not include] [O this change].',
  }),
  wr('Canada, on the other hand, now tells people that drinking no more than two drinks a week keeps the risk low.', {
    ja: '一方カナダでは、今は、1週間に2杯までなら危険は低いままだと伝えています。',
    lit: 'Canada,=カナダは / on the other hand,=一方 / now tells=今は伝えています / people=人々に / that drinking=飲むことが / no more than two drinks=2杯までを / a week=1週間に / keeps the risk low.=危険を低いままにすると',
    st: '[S Canada], [M {前| on the other hand}], [M now] [V tells] [O1 people] [O2 {that節| [接 that] [S {動名詞| [V drinking] [O no {数量| more than two} drinks] [M a week]}] [V keeps] [O the risk] [C low]}].',
  }),
  wr('Part of the problem is that people often do not know how much they are drinking.', {
    ja: '問題の1つは、人々が自分がどれだけ飲んでいるかをわかっていないことが多い点です。',
    lit: 'Part=一部は / of the problem=問題の / is that people often do not know=人々がよくわかっていないことです / how much they are drinking.=自分がどれだけ飲んでいるかを',
    st: '[S Part {前| of the problem}] [V is] [C {that節| [接 that] [S people] [M often] [V do not know] [O {疑問詞節| [O how much] [S they] [V are drinking]}]}].',
  }),
  wr('In the United States, “one drink” means about 14 grams of pure alcohol.', {
    ja: 'アメリカでは、「1杯」は純粋なアルコールで約14グラムのことです。',
    lit: 'In the United States,=アメリカでは / “one drink”=「1杯」は / means=意味します / about 14 grams=約14グラムを / of pure alcohol.=純粋なアルコールの',
    st: '[M {前| In the United States}], [S “one drink”] [V means] [O about 14 grams {前| of pure alcohol}].',
  }),
  wr('That is a small can of beer, a small glass of wine, or a tiny glass of hard alcohol.', {
    ja: 'それは、ビールなら小さな缶1本、ワインなら小さなグラス1杯、強いお酒ならとても小さなグラス1杯にあたります。',
    lit: 'That is=それは〜です / a small can=小さな缶 / of beer,=ビールの / a small glass=小さなグラス / of wine,=ワインの / or a tiny glass=またはとても小さなグラス / of hard alcohol.=強いお酒の',
    st: '[S That] [V is] [C {並列| a small can {前| of beer}, | a small glass {前| of wine}, | or a tiny glass {前| of hard alcohol}}].',
  }),
  wr('Many glasses that people use at home or in restaurants hold much more than that, so one glass may really be two drinks.', {
    ja: '家やレストランで使うグラスの多くはそれよりずっと多く入るので、グラス1杯が実は2杯分になっていることもあります。',
    lit: 'Many glasses=多くのグラスは / that people use=人々が使う / at home or in restaurants=家やレストランで / hold=入れます / much more than that,=それよりずっと多くを / so one glass=だからグラス1杯が / may really be=実は〜かもしれません / two drinks.=2杯分',
    st: '[S Many glasses {関係>Many glasses| [O that] [S people] [V use] [M {並列| {前| at home} | or {前| in restaurants}}]}] [V hold] [O much more {前| than that}], [接 so] [S one glass] [V may] [M really] [V be] [C two drinks].',
  }),
  wr('Experts agree on one simple message: when it comes to alcohol, less is better, and none is best for health.', {
    ja: '専門家の考えは1つの単純なことで一致しています。お酒については、少ないほどよく、まったく飲まないのが健康にいちばんよいということです。',
    lit: 'Experts agree=専門家は一致しています / on one simple message:=1つの単純な考えで / when it comes to alcohol,=お酒のことになると / less is better,=少ないほうがよく / and none is best=そしてまったくないのがいちばんよい / for health.=健康にとって',
    st: '[S Experts] [V agree] [M {前| on one simple message}]: [M {副詞節:時| [接 when] [S it] [V comes] [M {前| to alcohol}]}], [S less] [V is] [C better], [接 and] [S none] [V is] [C best] [M {前| for health}].',
  }),
  wr('Write a response to the following question within 50 words.', {
    ja: '次の問いに対する答えを50語以内で書きなさい。',
    lit: 'Write=書きなさい / a response=答えを / to the following question=次の問いに対する / within 50 words.=50語以内で',
    st: '[V Write] [O a response {前| to the following question}] [M {前| within 50 words}].',
  }),
  wr('Be sure not to copy directly from the text.', {
    ja: '本文からそのまま写さないようにしなさい。',
    lit: 'Be sure=必ず〜しなさい / not to copy=写さないように / directly=そのまま / from the text.=本文から',
    st: '[V Be] [C sure] [M {to:副詞(形容詞)| [M not] [V to copy] [M directly] [M {前| from the text}]}].',
  }),
  wr('This question is testing your skills to think and express your ideas using English.', {
    ja: 'この問いは、英語を使って考え、自分の考えを表す力を試すものです。',
    lit: 'This question=この問いは / is testing=試しています / your skills=あなたの力を / to think=考える / and express=そして表す / your ideas=自分の考えを / using English.=英語を使って',
    st: '[S This question] [V is testing] [O your skills {to:形容詞>your skills| [V to think] [接 and] [V express] [O your ideas] [M {分詞構文:付帯状況| [V using] [O English]}]}].',
  }),
  wr('If you were a member of the alcohol advisory committee, what guideline(s) would you propose to limit alcohol intake?', {
    ja: 'もしあなたがお酒についての助言をする委員会の一員なら、お酒を飲む量を制限するために、どんな指針を提案しますか。',
    lit: 'If you were a member=もしあなたが一員なら / of the alcohol advisory committee,=お酒についての助言の委員会の / what guideline(s)=どんな指針を / would you propose=あなたは提案しますか / to limit=制限するために / alcohol intake?=お酒を飲む量を',
    st: '[M {副詞節:条件| [接 If] [S you] [V were] [C a member {前| of the alcohol advisory committee}]}], [O what guideline(s)] [V would] [S you] [V propose] [M {to:副詞(目的)| [V to limit] [O alcohol intake]}]?',
  }),
  wr('Propose one or more idea(s) and explain.', {
    ja: '1つ以上の考えを提案し、説明しなさい。',
    lit: 'Propose=提案しなさい / one or more idea(s)=1つ以上の考えを / and explain.=そして説明しなさい',
    st: '[V Propose] [O {並列| one | or more} idea(s)] [接 and] [V explain].',
  }),
]
