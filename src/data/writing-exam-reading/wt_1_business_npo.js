// wt_1_business_npo の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic and write 120-150 words in English.', {
    ja: '課題を読んで、120〜150語の英語を書きなさい。',
    lit: 'Read=読みなさい / the topic=課題を / and write=そして書きなさい / 120-150 words=120〜150語を / in English.=英語で',
    st: '[V Read] [O the topic] [接 and] [V write] [O 120-150 words] [M {前| in English}].',
  }),
  wr('If you could start a business or an NPO (non-profit organization), which would you start, and what would it do?', {
    ja: 'もし事業かNPO（非営利団体）を始められるとしたら、どちらを始め、それは何をしますか。',
    lit: 'If you could start=もしあなたが始められるなら / a business or an NPO=事業かNPOを / (non-profit organization),=（非営利団体） / which=どちらを / would you start,=あなたは始めますか / and what=そして何を / would it do?=それはしますか',
    st: '[M {副詞節:条件| [接 If] [S you] [V could start] [O {並列| a business | or an NPO {同格>an NPO| (non-profit organization)}}]}], [O which] [V would] [S you] [V start], [接 and] [O what] [V would] [S it] [V do]?',
  }),
  wr('Explain why people need it.', {
    ja: 'なぜ人々がそれを必要としているのかを説明しなさい。',
    lit: 'Explain=説明しなさい / why people need it.=なぜ人々がそれを必要としているのかを',
    st: '[V Explain] [O {疑問詞節| [M why] [S people] [V need] [O it]}].',
  }),
  wr('Choose only one of the two, a business or an NPO, and do not write about both.', {
    ja: '事業かNPOのどちらか1つだけを選び、両方について書いてはいけません。',
    lit: 'Choose=選びなさい / only one=1つだけを / of the two,=2つのうちの / a business or an NPO,=事業かNPO / and do not write=そして書いてはいけません / about both.=両方について',
    st: '[V Choose] [O only one {前| of the two}, {同格>only one| {並列| a business | or an NPO}}], [接 and] [V do not write] [M {前| about both}].',
  }),
]
