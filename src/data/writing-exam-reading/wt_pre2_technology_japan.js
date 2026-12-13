// wt_pre2_technology_japan の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Who Leads the World in Technology?', {
    ja: '技術で世界をリードするのはだれか？',
    lit: 'Who Leads=だれがリードしているか / the World=世界を / in Technology?=技術で',
    st: '[S Who] [V Leads] [O the World] [M {前| in Technology}]?',
  }),
  wr('For decades, people around the world looked to the United States and Japan as the leaders of high technology.', {
    ja: '何十年もの間、世界中の人々はアメリカと日本を、高度な技術の先頭に立つ国だと見ていました。',
    lit: 'For decades,=何十年もの間 / people=人々は / around the world=世界中の / looked to=目を向けました / the United States and Japan=アメリカと日本に / as the leaders=先頭に立つものとして / of high technology.=高度な技術の',
    st: '[M {前| For decades}], [S people {前| around the world}] [V looked to] [O {並列| the United States | and Japan}] [M {前| as the leaders {前| of high technology}}].',
  }),
  wr('In the 1980s, Japanese companies were famous for cars, cameras, and electronics, and researchers began to use the phrase “the next Japan” for any country that seemed ready to become the next great maker and seller of high-tech products.', {
    ja: '1980年代、日本の会社は車やカメラ、電子機器で有名で、研究者たちは、高度な技術の製品を作って売る次の大国になりそうな国を「次の日本」と呼ぶようになりました。',
    lit: 'In the 1980s,=1980年代に / Japanese companies=日本の会社は / were famous=有名でした / for cars, cameras, and electronics,=車、カメラ、電子機器で / and researchers began=そして研究者たちは始めました / to use the phrase=その言い方を使うことを / “the next Japan”=「次の日本」という / for any country=どんな国にも / that seemed ready=用意ができているように見える / to become=なる / the next great maker and seller=次の大きな作り手と売り手に / of high-tech products.=高度な技術の製品の',
    st: '[M {前| In the 1980s}], [S Japanese companies] [V were] [C famous] [M {前| for {並列| cars, | cameras, | and electronics}}], [接 and] [S researchers] [V began] [O {to:名詞| [V to use] [O the phrase {同格>the phrase| “the next Japan”}] [M {前| for any country {関係>any country| [S that] [V seemed] [C ready {to:副詞(形容詞)| [V to become] [C the next great {並列| maker | and seller} {前| of high-tech products}]}]}}]}].',
  }),
  wr('In 2008, a team at the Georgia Institute of Technology published a study that surprised many readers.', {
    ja: '2008年、ジョージア工科大学のチームが、多くの読者をおどろかせる研究を発表しました。',
    lit: 'In 2008,=2008年に / a team=チームが / at the Georgia Institute of Technology=ジョージア工科大学の / published=発表しました / a study=研究を / that surprised=おどろかせた / many readers.=多くの読者を',
    st: '[M {前| In 2008}], [S a team {前| at the Georgia Institute {前| of Technology}}] [V published] [O a study {関係>a study| [S that] [V surprised] [O many readers]}].',
  }),
  wr('The team had followed 33 countries for many years, using data such as their national plans for technology, their infrastructure for research, their factories, and the number of their scientists and engineers.', {
    ja: 'そのチームは、技術についての国の計画、研究の基盤、工場、科学者と技術者の数などのデータを使って、33か国を長年追いかけていました。',
    lit: 'The team had followed=そのチームは追いかけてきていました / 33 countries=33か国を / for many years,=長年 / using data=データを使って / such as their national plans=その国々の計画のような / for technology,=技術についての / their infrastructure=その国々の基盤 / for research,=研究の / their factories,=その国々の工場 / and the number=そして数 / of their scientists and engineers.=科学者と技術者の',
    st: '[S The team] [V had followed] [O 33 countries] [M {前| for many years}], [M {分詞構文:付帯状況| [V using] [O data {前| such as {並列| their national plans {前| for technology}, | their infrastructure {前| for research}, | their factories, | and the number {前| of their {並列| scientists | and engineers}}}}]}].',
  }),
  wr('Its conclusion was that China’s technological standing had moved past that of the United States.', {
    ja: 'その結論は、中国の技術の地位がアメリカの地位を追いこしたというものでした。',
    lit: 'Its conclusion was=その結論は〜でした / that China’s technological standing=中国の技術の地位が / had moved past=追いこしたということ / that of the United States.=アメリカのそれを',
    st: '[S Its conclusion] [V was] [C {that節| [接 that] [S China’s technological standing] [V had moved past] [O that {前| of the United States}]}].',
  }),
  wr('China’s rise had been fast.', {
    ja: '中国の伸びは速いものでした。',
    lit: 'China’s rise=中国の伸びは / had been fast.=速かったのです',
    st: '[S China’s rise] [V had been] [C fast].',
  }),
  wr('About fifteen years earlier, it was far from the top of the list.', {
    ja: 'その約15年前には、中国は一覧の上位からはほど遠い位置にいました。',
    lit: 'About fifteen years earlier,=約15年前には / it was far=それは遠くにいました / from the top=上位から / of the list.=一覧の',
    st: '[M About fifteen years earlier], [S it] [V was] [C far] [M {前| from the top {前| of the list}}].',
  }),
  wr('Then the country spent heavily on education, built new factories, and became a major exporter of high-tech goods.', {
    ja: 'その後、中国は教育に多くのお金を使い、新しい工場を建て、高度な技術の製品の大きな輸出国になりました。',
    lit: 'Then the country spent=その後その国は使いました / heavily=たくさん / on education,=教育に / built=建てました / new factories,=新しい工場を / and became=そしてなりました / a major exporter=大きな輸出国に / of high-tech goods.=高度な技術の製品の',
    st: '[M Then] [S the country] [V spent] [M heavily] [M {前| on education}], [V built] [O new factories], [接 and] [V became] [C a major exporter {前| of high-tech goods}].',
  }),
  wr('Researchers also noted that Chinese scientists were publishing a growing number of papers in new fields such as nanotechnology.', {
    ja: '研究者たちは、中国の科学者がナノテクノロジーのような新しい分野で、ますます多くの論文を出していることにも注目しました。',
    lit: 'Researchers also noted=研究者たちはまた注目しました / that Chinese scientists=中国の科学者が / were publishing=出していることに / a growing number=ふえていく数の / of papers=論文を / in new fields=新しい分野で / such as nanotechnology.=ナノテクノロジーのような',
    st: '[S Researchers] [M also] [V noted] [O {that節| [接 that] [S Chinese scientists] [V were publishing] [O a growing number {前| of papers}] [M {前| in new fields {前| such as nanotechnology}}]}].',
  }),
  wr('Meanwhile, the positions of most other industrialized countries changed only a little.', {
    ja: 'その間、ほかのほとんどの先進工業国の位置は、少ししか変わりませんでした。',
    lit: 'Meanwhile,=その間 / the positions=位置は / of most other industrialized countries=ほかのほとんどの先進工業国の / changed=変わりました / only a little.=少しだけ',
    st: '[M Meanwhile], [S the positions {前| of most other industrialized countries}] [V changed] [M only a little].',
  }),
  wr('Japan stayed strong in many areas, but it no longer stood clearly at the front.', {
    ja: '日本は多くの分野で強いままでしたが、もうはっきりと先頭に立ってはいませんでした。',
    lit: 'Japan stayed strong=日本は強いままでした / in many areas,=多くの分野で / but it no longer stood=しかしそれはもう立っていませんでした / clearly=はっきりと / at the front.=先頭に',
    st: '[S Japan] [V stayed] [C strong] [M {前| in many areas}], [接 but] [S it] [M no longer] [V stood] [M clearly] [M {前| at the front}].',
  }),
  wr('One member of the team warned that the United States would find it hard to train scientists and engineers much better than it already did, but very easy to fall behind.', {
    ja: 'チームの1人は、アメリカにとって、科学者や技術者を今よりずっとよく育てるのは難しいが、遅れをとるのはとても簡単だと警告しました。',
    lit: 'One member=1人は / of the team=チームの / warned=警告しました / that the United States would find it hard=アメリカが難しいと思うだろうと / to train=育てることを / scientists and engineers=科学者と技術者を / much better=ずっとよく / than it already did,=すでにしていたより / but very easy=しかしとても簡単だと / to fall behind.=遅れをとることは',
    st: '[S One member {前| of the team}] [V warned] [O {that節| [接 that] [S the United States] [V would find] [仮O it] [C hard] [真O {to:名詞| [V to train] [O {並列| scientists | and engineers}] [M much better] [M {副詞節:比較| [接 than] [S it] [M already] [V did]}]}], [接 but] [C very easy] [真O {to:名詞| [V to fall behind]}]}].',
  }),
  wr('The study showed that technological leadership is never permanent.', {
    ja: 'この研究は、技術で先頭に立つことはいつまでも続くものではないことを示しました。',
    lit: 'The study showed=その研究は示しました / that technological leadership=技術での先頭の地位が / is never permanent.=決してずっと続くものではないことを',
    st: '[S The study] [V showed] [O {that節| [接 that] [S technological leadership] [V is] [M never] [C permanent]}].',
  }),
  wr('Countries that want to stay at the top must keep investing in people, research, and new ideas, and they must find products and services that the rest of the world needs.', {
    ja: '上位にいつづけたい国は、人や研究、新しいアイデアにお金を使いつづけ、世界のほかの国々が必要とする製品やサービスを見つけなければなりません。',
    lit: 'Countries=国は / that want=望む / to stay at the top=上位にいつづけることを / must keep investing=投資しつづけなければなりません / in people, research, and new ideas,=人、研究、新しいアイデアに / and they must find=そして見つけなければなりません / products and services=製品やサービスを / that the rest of the world=世界のほかの国々が / needs.=必要とする',
    st: '[S Countries {関係>Countries| [S that] [V want] [O {to:名詞| [V to stay] [M {前| at the top}]}]}] [V must keep] [O {動名詞| [V investing] [M {前| in {並列| people, | research, | and new ideas}}]}], [接 and] [S they] [V must find] [O {並列| products | and services} {関係>services| [O that] [S the rest {前| of the world}] [V needs]}].',
  }),
  wr('Write a response to the following question within 60 words.', {
    ja: '次の問いに対する答えを60語以内で書きなさい。',
    lit: 'Write=書きなさい / a response=答えを / to the following question=次の問いに対する / within 60 words.=60語以内で',
    st: '[V Write] [O a response {前| to the following question}] [M {前| within 60 words}].',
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
  wr('As a young person, which technological product or service do you think can help Japan recover as a leading global competitor?', {
    ja: '若い人として、どんな技術の製品やサービスが、日本が世界をリードする競争相手として立ち直る助けになると思いますか。',
    lit: 'As a young person,=若い人として / which technological product or service=どの技術の製品やサービスが / do you think=あなたは思いますか / can help=助けることができると / Japan recover=日本が立ち直るのを / as a leading global competitor?=世界をリードする競争相手として',
    st: '[M {前| As a young person}], [S which technological {並列| product | or service}] [V do] [S you] [V think] [V can help] [O Japan] [C {原形| [V recover] [M {前| as a leading global competitor}]}]?',
  }),
]
