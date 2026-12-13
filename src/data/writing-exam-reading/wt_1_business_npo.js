// wt_1_business_npo の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the following carefully.', {
    ja: '次のものをよく読みなさい。',
    lit: 'Read=読みなさい / the following=次のものを / carefully.=注意して',
    st: '[V Read] [O the following] [M carefully].',
  }),
  wr('Write your answer in English in 120-150 words.', {
    ja: '答えを英語で、120〜150語で書きなさい。',
    lit: 'Write=書きなさい / your answer=あなたの答えを / in English=英語で / in 120-150 words.=120〜150語で',
    st: '[V Write] [O your answer] [M {前| in English}] [M {前| in 120-150 words}].',
  }),
  wr('Imagine you are to start a business or an NPO (non-profit organization).', {
    ja: 'あなたが事業かNPO（非営利団体）を始めることになったと想像してください。',
    lit: 'Imagine=想像しなさい / you are to start=あなたが始めることになったと / a business or an NPO=事業かNPOを / (non-profit organization).=（非営利団体）',
    st: '[V Imagine] [O {that省略| [S you] [V are to start] [O {並列| a business | or an NPO {同格>an NPO| (non-profit organization)}}]}].',
  }),
  wr('What do you want to start?', {
    ja: '何を始めたいですか。',
    lit: 'What do you want=あなたは何を望みますか / to start?=始めることを',
    st: '[O What] [V do] [S you] [V want to start]?',
  }),
  wr('Why do you think there is a need to start this business or NPO?', {
    ja: 'なぜその事業やNPOを始める必要があると思いますか。',
    lit: 'Why do you think=なぜあなたは思いますか / there is a need=必要があると / to start=始める / this business or NPO?=その事業やNPOを',
    st: '[M Why] [V do] [S you] [V think] [O {that省略| [M there] [V is] [S a need {to:形容詞>a need| [V to start] [O this {並列| business | or NPO}]}]}]?',
  }),
  wr('Please make sure that you only talk about a business or an NPO, not both.', {
    ja: '事業かNPOのどちらか一方だけについて書き、両方は書かないようにしてください。',
    lit: 'Please make sure=必ず〜にしてください / that you only talk=あなたが話すのは〜だけになるように / about a business or an NPO,=事業かNPOについて / not both.=両方ではなく',
    st: '[M Please] [V make] [C sure] [M {that節| [接 that] [S you] [M only] [V talk] [M {前| about {並列| a business | or an NPO}}], [M not both]}].',
  }),
]
