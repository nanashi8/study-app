// wt_pre1_interesting_lesson の問題文の和訳・直訳・構造（並びは src/lib/writingExamText.js の writingExamUnits）。
import { wr } from './entry.js'

export default [
  wr('Read the topic and write 120-150 words in English.', {
    ja: '課題を読んで、120〜150語の英語を書きなさい。',
    lit: 'Read=読みなさい / the topic=課題を / and write=そして書きなさい / 120-150 words=120〜150語を / in English.=英語で',
    st: '[V Read] [O the topic] [接 and] [V write] [O 120-150 words] [M {前| in English}].',
  }),
  wr('Think about the subjects you have studied in high school.', {
    ja: '高校で学んできた教科について考えなさい。',
    lit: 'Think=考えなさい / about the subjects=教科について / you have studied=あなたが学んできた / in high school.=高校で',
    st: '[V Think] [M {前| about the subjects {関係省略:目的格>the subjects| [S you] [V have studied] [M {前| in high school}]}}].',
  }),
  wr('Which lesson taught you something really interesting?', {
    ja: 'どの授業が、本当におもしろいことを教えてくれましたか。',
    lit: 'Which lesson=どの授業が / taught=教えてくれましたか / you=あなたに / something really interesting?=本当におもしろいことを',
    st: '[S Which lesson] [V taught] [O1 you] [O2 something {形容詞>something| really interesting}]?',
  }),
  wr('Explain what you learned and why it interested you.', {
    ja: '何を学んだか、それになぜ興味を持ったかを説明しなさい。',
    lit: 'Explain=説明しなさい / what you learned=あなたが何を学んだかを / and why it interested you.=そしてなぜそれがあなたに興味を持たせたかを',
    st: '[V Explain] [O {並列| {疑問詞節| [O what] [S you] [V learned]} | and {疑問詞節| [M why] [S it] [V interested] [O you]}}].',
  }),
  wr('Choose something from your classes, not from your club.', {
    ja: '部活ではなく、授業の中から選びなさい。',
    lit: 'Choose=選びなさい / something=何かを / from your classes,=授業の中から / not from your club.=部活からではなく',
    st: '[V Choose] [O something] [M {前| from your classes}], [M not {前| from your club}].',
  }),
  wr('Write clearly so that people who have never studied the subject can understand you.', {
    ja: 'その教科を学んだことのない人にも分かるように、はっきり書きなさい。',
    lit: 'Write clearly=はっきり書きなさい / so that people=人々が〜するように / who have never studied=学んだことのない / the subject=その教科を / can understand you.=あなたの言うことを理解できる',
    st: '[V Write] [M clearly] [M {副詞節:目的| [接 so that] [S people {関係>people| [S who] [V have never studied] [O the subject]}] [V can understand] [O you]}].',
  }),
]
