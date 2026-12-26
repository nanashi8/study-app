// wt_5_important_thing の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Have you ever heard of tsukumogami?', {
    ja: '付喪神について聞いたことがありますか。',
    lit: 'Have you ever heard=あなたは今までに聞いたことがありますか / of tsukumogami?=付喪神について',
    st: '[V Have] [S you] [M ever] [V heard] [M {前| of tsukumogami}]?',
  }),
  wr('When I was a little boy, I was afraid of them.', {
    ja: '小さい子どものころ、ぼくは付喪神がこわかったです。',
    lit: 'When I was=ぼくが〜だったとき / a little boy,=小さな男の子 / I was afraid=ぼくはこわかったです / of them.=それらが',
    st: '[M {副詞節:時| [接 When] [S I] [V was] [C a little boy]}], [S I] [V was] [C afraid] [M {前| of them}].',
  }),
  wr('Now I know that they can teach us a lot, and so can my grandfather.', {
    ja: '今では、付喪神から多くのことを学べると知っていますし、祖父からも学べます。',
    lit: 'Now I know=今ではぼくは知っています / that they can teach=それらが教えてくれることを / us=ぼくたちに / a lot,=たくさんのことを / and so can=そして同じようにできます / my grandfather.=ぼくの祖父も',
    st: '[M Now] [S I] [V know] [O {that節| [接 that] [S they] [V can teach] [O1 us] [O2 a lot]}], [接 and] [M so] [V can] [S my grandfather].',
  }),
  wr('My grandfather works as a toy doctor.', {
    ja: 'ぼくの祖父は、おもちゃのドクターとして活動しています。',
    lit: 'My grandfather=ぼくの祖父は / works=働いています / as a toy doctor.=おもちゃのドクターとして',
    st: '[S My grandfather] [V works] [M {前| as a toy doctor}].',
  }),
  wr('Toy doctors are volunteers who fix broken toys for children.', {
    ja: 'おもちゃのドクターは、子どもたちのために壊れたおもちゃを直すボランティアです。',
    lit: 'Toy doctors=おもちゃのドクターは / are volunteers=ボランティアです / who fix=直す / broken toys=壊れたおもちゃを / for children.=子どもたちのために',
    st: '[S Toy doctors] [V are] [C volunteers {関係>volunteers| [S who] [V fix] [O broken toys] [M {前| for children}]}].',
  }),
  wr('He never says, “This one can’t be fixed,” and I am proud of him.', {
    ja: '祖父は「これは直せない」と決して言わないので、ぼくは祖父を誇りに思っています。',
    lit: 'He never says,=祖父は決して言いません / “This one=「これは / can’t be fixed,”=直せない」と / and I am proud=そしてぼくは誇りに思っています / of him.=祖父のことを',
    st: '[S He] [M never] [V says], [O {引用| “[S This one] [V can’t be fixed],”}] [接 and] [S I] [V am] [C proud] [M {前| of him}].',
  }),
  wr('Thanks to him, children learn to value their toys.', {
    ja: '祖父のおかげで、子どもたちは自分のおもちゃを大切にすることを学びます。',
    lit: 'Thanks to him,=祖父のおかげで / children learn=子どもたちは学びます / to value=大切にすることを / their toys.=自分のおもちゃを',
    st: '[M {前| Thanks to him}], [S children] [V learn] [O {to:名詞| [V to value] [O their toys]}].',
  }),
  wr('On my birthday, he gave me a bike and showed me how to look after it.', {
    ja: 'ぼくの誕生日に、祖父は自転車をくれて、その手入れのしかたを教えてくれました。',
    lit: 'On my birthday,=ぼくの誕生日に / he gave=祖父はくれました / me=ぼくに / a bike=自転車を / and showed=そして見せてくれました / me=ぼくに / how to look after it.=それの手入れのしかたを',
    st: '[M {前| On my birthday}], [S he] [V gave] [O1 me] [O2 a bike] [接 and] [V showed] [O1 me] [O2 {疑問詞to| [M how] [V to look after] [O it]}].',
  }),
  wr('Now I can fix it by myself, and it means more to me every year.', {
    ja: '今では自分で自転車を直せますし、年々、ぼくにとって大切なものになっています。',
    lit: 'Now I can fix=今ではぼくは直せます / it=それを / by myself,=自分で / and it means more=そしてそれはより大きな意味を持ちます / to me=ぼくにとって / every year.=毎年',
    st: '[M Now] [S I] [V can fix] [O it] [M {前| by myself}], [接 and] [S it] [V means] [O more] [M {前| to me}] [M every year].',
  }),
  wr('My grandfather often says to me, “Take care of your things, or tool ghosts will come and play tricks on you.”', {
    ja: '祖父はよくぼくに「物を大切にしなさい。さもないと、道具のおばけが来ていたずらをするよ」と言います。',
    lit: 'My grandfather often says=祖父はよく言います / to me,=ぼくに / “Take care of=「大切にしなさい / your things,=自分の物を / or tool ghosts=さもないと道具のおばけが / will come=来るよ / and play tricks=そしていたずらをするよ / on you.”=あなたに」と',
    st: '[S My grandfather] [M often] [V says] [M {前| to me}], [O {引用| “[V Take care of] [O your things], [接 or] [S tool ghosts] [V will come] [接 and] [V play] [O tricks] [M {前| on you}].”}]',
  }),
  wr('An old Japanese story tells us that things get spirits after people use them for many years.', {
    ja: '日本の古い話では、人が何年も使った物には魂が宿るとされています。',
    lit: 'An old Japanese story=日本の古い話は / tells=伝えています / us=私たちに / that things get=物が持つようになることを / spirits=魂を / after people use them=人がそれを使ったあとで / for many years.=何年も',
    st: '[S An old Japanese story] [V tells] [O1 us] [O2 {that節| [接 that] [S things] [V get] [O spirits] [M {副詞節:時| [接 after] [S people] [V use] [O them] [M {前| for many years}]}]}].',
  }),
  wr('They are called tsukumogami, and they get angry when people waste things.', {
    ja: 'それは付喪神と呼ばれ、人が物を粗末にすると怒ります。',
    lit: 'They are called=それらは呼ばれます / tsukumogami,=付喪神と / and they get angry=そしてそれらは怒ります / when people waste=人が粗末にするとき / things.=物を',
    st: '[S They] [V are called] [C tsukumogami], [接 and] [S they] [V get] [C angry] [M {副詞節:時| [接 when] [S people] [V waste] [O things]}].',
  }),
  wr('Some adults have told children this story to teach them not to waste things.', {
    ja: '物を粗末にしてはいけないと教えるために、この話を子どもたちにしてきた大人もいます。',
    lit: 'Some adults=一部の大人は / have told=話してきました / children=子どもたちに / this story=この話を / to teach them=子どもたちに教えるために / not to waste things.=物を粗末にしないことを',
    st: '[S Some adults] [V have told] [O1 children] [O2 this story] [M {to:副詞(目的)| [V to teach] [O them] [C {to:補語| [M not] [V to waste] [O things]}]}].',
  }),
  wr('I find the story interesting, and I want younger children to keep using old things, too.', {
    ja: 'ぼくはこの話をおもしろいと思いますし、年下の子どもたちにも古い物を使い続けてほしいと思っています。',
    lit: 'I find=ぼくは思います / the story=その話を / interesting,=おもしろいと / and I want=そしてぼくは望んでいます / younger children=年下の子どもたちに / to keep using=使い続けることを / old things, too.=古い物も',
    st: '[S I] [V find] [O the story] [C interesting], [接 and] [S I] [V want] [O younger children] [C {to:補語| [V to keep] [O {動名詞| [V using] [O old things]}]}], [M too].',
  }),
  wr('Please look at this slide.', {
    ja: 'このスライドを見てください。',
    lit: 'Please look at=見てください / this slide.=このスライドを',
    st: '[M Please] [V look at] [O this slide].',
  }),
  wr('It shows the points of my speech.', {
    ja: 'これはぼくのスピーチの要点です。',
    lit: 'It shows=それは示しています / the points=要点を / of my speech.=ぼくのスピーチの',
    st: '[S It] [V shows] [O the points {前| of my speech}].',
  }),
  wr('Let me finish my speech with a question.', {
    ja: '最後に、1つ質問をしてスピーチを終わります。',
    lit: 'Let me=ぼくにさせてください / finish=終えることを / my speech=ぼくのスピーチを / with a question.=質問で',
    st: '[V Let] [O me] [C {原形| [V finish] [O my speech] [M {前| with a question}]}].',
  }),
  wr('Which of your things is the most important to you?', {
    ja: 'あなたの物の中で、あなたにとっていちばん大切なのはどれですか。',
    lit: 'Which=どれが / of your things=あなたの物の中で / is the most important=いちばん大切ですか / to you?=あなたにとって',
    st: '[S Which {前| of your things}] [V is] [C the most important] [M {前| to you}]?',
  }),
  wr('Thank you for listening.', {
    ja: '聞いてくれてありがとうございました。',
    lit: 'Thank you=ありがとうございました / for listening.=聞いてくれて',
    st: '[V Thank] [O you] [M {前| for {動名詞| [V listening]}}].',
  }),
]
