// 英作文の教材データ（テーマ別）。
//
// テーマ別は、実際の高校入試・大学入試の自由英作文を出題する。1つの課題は選ぶところ（node）の網で、
// 候補の語句を選ぶと、その語句を含む区切りの語句カードを並べ替え、次の候補はそれまでの選択で変わる
// （src/lib/writingBranch.js）。課題は writing-themes-high-school.js（5級〜3級）と
// writing-themes-university.js（準2級〜1級）。並べ終えた区切りごとに文法カード（WRITING_GRAMMAR）を見せる。

import { WRITING_STEP_TRANSLATIONS } from './writing-theme-translations.js'
import { HIGH_SCHOOL_THEME_EXAMS } from './writing-theme-exams-high-school.js'
import { UNIVERSITY_THEME_EXAMS } from './writing-theme-exams-university.js'
import { HIGH_SCHOOL_WRITING_THEMES } from './writing-themes-high-school.js'
import { UNIVERSITY_WRITING_THEMES } from './writing-themes-university.js'
import { MORE_WRITING_GRAMMAR } from './writing-grammar-more.js'

export const WRITING_LEVEL_ORDER = ['5', '4', '3', 'pre2', '2', 'pre1', '1']

// 級ごとの目標。語数は、その級の課題のもとにした入試の語数の条件。
export const WRITING_LEVEL_PROFILES = {
  5: {
    goal: '質問に、答えと理由を短い文でそろえて答える',
    target: '高校入試の 10〜20語以上',
    wordRange: [10, 40],
    skills: ['答えを一文で', 'because で理由', 'can で「できること」'],
    color: '#10b981',
  },
  4: {
    goal: '2つから1つを選び、理由を2つ並べて伝える',
    target: '高校入試の 15〜35語',
    wordRange: [15, 40],
    skills: ['どちらかを選ぶ', 'Also で理由を足す', '相手への一言'],
    color: '#14b8a6',
  },
  3: {
    goal: '場面の情報を使い、選んだ案のよさを理由と結果で説明する',
    target: '高校入試の 20語以上',
    wordRange: [20, 40],
    skills: ['比較級で選ぶ', 'if と because', '動名詞の主語'],
    color: '#0ea5e9',
  },
  pre2: {
    goal: '読んだ記事をもとに、自分の考えを短い段落で述べる',
    target: '大学入試の 50〜60語以内',
    wordRange: [30, 60],
    skills: ['主張を一文で', '具体的な事情', '提案と効果'],
    color: '#6366f1',
  },
  2: {
    goal: '立場を決め、理由・例・ゆずる点・まとめで一段落を組み立てる',
    target: '大学入試の 70〜100語',
    wordRange: [70, 100],
    skills: ['First / Second', 'For example', 'However でゆずる'],
    color: '#8b5cf6',
  },
  pre1: {
    goal: '主張を論証し、説明やルールの提案をくわしく書く',
    target: '大学入試の 80〜150語',
    wordRange: [80, 150],
    skills: ['主張と論証', '因果の説明', 'まとめの文'],
    color: '#d946ef',
  },
  1: {
    goal: '背景・原因・対策・効果を筋道立てて120〜150語で論じる',
    target: '大学入試の 120〜150語',
    wordRange: [120, 150],
    skills: ['原因と対策', '仮定法で構想', '結論で統合'],
    color: '#f43f5e',
  },
}

const BASE_WRITING_GRAMMAR = [
  {
    id: 'wg_be_intro',
    level: '5',
    title: 'be動詞で自己紹介',
    pattern: 'I am ... / My name is ...',
    explanation: 'am / is は、主語と「どんな人・何であるか」をイコールで結びます。I には am、my name には is を使います。',
    example: { en: 'I am a junior high school student.', ja: '私は中学生です。' },
  },
  {
    id: 'wg_simple_present',
    level: '5',
    title: '現在形でいつものこと',
    pattern: 'I + 動詞 ...',
    explanation: '現在形は、習慣・好み・ふだんの状態を表します。主語が I のとき、動詞に s は付けません。',
    example: { en: 'I play soccer after school.', ja: '私は放課後にサッカーをします。' },
  },
  {
    id: 'wg_like_ing',
    level: '5',
    title: 'like / love ＋ -ing',
    pattern: 'I like playing ...',
    explanation: '「〜することが好き」は like / love の後ろに動詞の -ing 形を置けます。動作全体を一つの「こと」として扱う形です。',
    example: { en: 'I like reading books.', ja: '私は本を読むことが好きです。' },
  },
  {
    id: 'wg_to_purpose',
    level: '5',
    title: 'want / hope to ＋ 動詞',
    pattern: 'I want to make ...',
    explanation: 'to の後ろは動詞の原形です。want to は「〜したい」、hope to は「〜できたらと思う」を表します。',
    example: { en: 'I want to make new friends.', ja: '私は新しい友達を作りたいです。' },
  },
  {
    id: 'wg_lets',
    level: '5',
    title: "Let's で呼びかける",
    pattern: "Let's + 動詞の原形",
    explanation: "Let's は let us の短い形で、「いっしょに〜しよう」と相手へ明るく呼びかけます。",
    example: { en: "Let's have fun together!", ja: 'いっしょに楽しみましょう！' },
  },
  {
    id: 'wg_past_time',
    level: '4',
    title: '過去を示す時の表現',
    pattern: 'Last Sunday, I went ...',
    explanation: 'yesterday や last Sunday がある文では、動詞を過去形にします。go は不規則に went へ変わります。',
    example: { en: 'Last Sunday, I went to the park.', ja: '先週の日曜日、私は公園へ行きました。' },
  },
  {
    id: 'wg_sequence',
    level: '4',
    title: '順序を示す副詞',
    pattern: 'First, ... / Then, ... / After that, ...',
    explanation: 'First、Then、After that を文頭に置くと、出来事の順番が読み手にはっきり伝わります。後ろのコンマも忘れません。',
    example: { en: 'Then, we took many pictures.', ja: 'それから、私たちは写真をたくさん撮りました。' },
  },
  {
    id: 'wg_and_but',
    level: '4',
    title: 'and / but で文をつなぐ',
    pattern: 'A, and B. / A, but B.',
    explanation: 'and は同じ方向の情報を追加し、but は反対・意外な情報へ向きを変えます。',
    example: { en: 'It was cold, but we had fun.', ja: '寒かったですが、私たちは楽しみました。' },
  },
  {
    id: 'wg_feeling',
    level: '4',
    title: 'It was ＋ 形容詞',
    pattern: 'It was exciting.',
    explanation: '出来事全体の感想は It was ... でまとめられます。人の気持ちは I was happy のように人を主語にします。',
    example: { en: 'It was a wonderful day.', ja: 'すばらしい一日でした。' },
  },
  {
    id: 'wg_future_plan',
    level: '4',
    title: '次の予定・希望',
    pattern: 'I will ... / I want to ...',
    explanation: 'will はその場の意志や未来の見通し、want to は自分の希望を表します。どちらも後ろは動詞の原形です。',
    example: { en: 'I will visit the museum again.', ja: '私はまたその博物館を訪れます。' },
  },
  {
    id: 'wg_email_opening',
    level: '3',
    title: 'メールの書き出し',
    pattern: 'Hi ..., / Dear ...,',
    explanation: '親しい相手には Hi、少し改まった相手には Dear を使えます。名前の後ろにはコンマを置きます。',
    example: { en: 'Hi Emi,', ja: 'エミへ、' },
  },
  {
    id: 'wg_thank_for',
    level: '3',
    title: 'thank you for ＋ -ing',
    pattern: 'Thank you for helping me.',
    explanation: 'for は前置詞なので、後ろの動詞は -ing 形にします。「〜してくれてありがとう」の定番表現です。',
    example: { en: 'Thank you for inviting me.', ja: '招待してくれてありがとう。' },
  },
  {
    id: 'wg_invitation',
    level: '3',
    title: 'ていねいな誘い・依頼',
    pattern: 'Would you like to ...? / Could you ...?',
    explanation: 'Would you like to ...? は「〜しませんか」、Could you ...? は「〜してもらえますか」という柔らかな表現です。',
    example: { en: 'Would you like to join us?', ja: '私たちといっしょに参加しませんか。' },
  },
  {
    id: 'wg_because',
    level: '3',
    title: 'because で理由を示す',
    pattern: '..., because S + V.',
    explanation: 'because の後ろには主語＋動詞のそろった文を置きます。自分の提案や意見の理由が明確になります。',
    example: { en: 'You will enjoy it because the festival is exciting.', ja: 'その祭りはわくわくするので、楽しめるでしょう。' },
  },
  {
    id: 'wg_wh_question',
    level: '3',
    title: '疑問詞で必要な情報を聞く',
    pattern: 'What / When / Which + 疑問文?',
    explanation: 'yes / no では答えられない情報を聞くときは、疑問詞を文頭に置き、その後ろを疑問文の語順にします。',
    example: { en: 'What time can you come?', ja: '何時に来られますか。' },
  },
  {
    id: 'wg_email_closing',
    level: '3',
    title: '相手を意識した結び',
    pattern: 'I hope ... / See you ...',
    explanation: 'メールの最後に期待や再会の表現を置くと、目的が伝わり、自然に文章を閉じられます。',
    example: { en: 'I hope you can come.', ja: '来られるといいなと思います。' },
  },
  {
    id: 'wg_opinion_claim',
    level: 'pre2',
    title: '意見を最初に明示する',
    pattern: 'I think that ... / In my opinion, ...',
    explanation: '段落の最初に立場を一文で示すと、その後の理由が何を支えるのか明確になります。that は省略もできます。',
    example: { en: 'I think that school uniforms are useful.', ja: '私は学校の制服は役に立つと思います。' },
  },
  {
    id: 'wg_signpost',
    level: 'pre2',
    title: '理由の道しるべ',
    pattern: 'First, ... / Another reason is that ...',
    explanation: 'First や Another reason is that を使うと、理由の数と順序を読み手に予告できます。',
    example: { en: 'First, uniforms save students time.', ja: '第一に、制服は生徒の時間を節約します。' },
  },
  {
    id: 'wg_example',
    level: 'pre2',
    title: '具体例を加える',
    pattern: 'For example, S + V.',
    explanation: 'For example の後ろに具体的な場面を置くと、抽象的な理由を読み手が想像しやすくなります。',
    example: { en: 'For example, students can prepare quickly in the morning.', ja: '例えば、生徒は朝すぐに支度できます。' },
  },
  {
    id: 'wg_reason_result',
    level: 'pre2',
    title: '原因から結果へつなぐ',
    pattern: 'Therefore, ... / As a result, ...',
    explanation: 'Therefore と As a result は、前の内容を原因として、その結果や判断を続けるつなぎ語です。',
    example: { en: 'As a result, more people can join the activity.', ja: 'その結果、より多くの人が活動に参加できます。' },
  },
  {
    id: 'wg_conclusion',
    level: 'pre2',
    title: '結論で主張を言い直す',
    pattern: 'For these reasons, ...',
    explanation: '最後は新しい話を増やさず、理由を受けて最初の意見を別の言い方で確認します。',
    example: { en: 'For these reasons, I support the plan.', ja: 'これらの理由から、私はその計画に賛成です。' },
  },
  {
    id: 'wg_modal_proposal',
    level: '2',
    title: 'should / can で提案する',
    pattern: 'Schools should ... / This can ...',
    explanation: 'should は必要性のある提案、can は可能性や効果を表します。断定の強さを目的に合わせて選びます。',
    example: { en: 'Schools should use technology carefully.', ja: '学校は技術を注意深く使うべきです。' },
  },
  {
    id: 'wg_contrast',
    level: '2',
    title: '対比して論点を深める',
    pattern: 'However, ... / While A, B.',
    explanation: 'However は文と文を対比し、While A, B は一文の中で二つの側面を並べます。',
    example: { en: 'However, technology cannot replace good teachers.', ja: 'しかし、技術はよい教師の代わりにはなれません。' },
  },
  {
    id: 'wg_relative_clause',
    level: '2',
    title: '関係詞で名詞を説明する',
    pattern: 'students who ... / tools that ...',
    explanation: 'who は人、that / which は物を後ろから説明します。別々の二文を一文にまとめる働きがあります。',
    example: { en: 'Students who need extra help can study at home.', ja: '追加の助けが必要な生徒は家で学べます。' },
  },
  {
    id: 'wg_condition',
    level: '2',
    title: 'if で条件を示す',
    pattern: 'If S + 現在形, S + will / can ...',
    explanation: '未来の条件でも if 節の中は現在形にします。条件と、そのときに起こる結果を組にします。',
    example: { en: 'If schools set clear rules, students can use it safely.', ja: '学校が明確な規則を設ければ、生徒は安全に使えます。' },
  },
  {
    id: 'wg_effect',
    level: '2',
    title: '効果を名詞化して述べる',
    pattern: 'This will lead to ... / This will help ...',
    explanation: 'This で直前の提案全体を受けると、同じ語を繰り返さず、その効果を論理的に続けられます。',
    example: { en: 'This will lead to better access to education.', ja: 'これは教育へのよりよいアクセスにつながります。' },
  },
  {
    id: 'wg_concession',
    level: 'pre1',
    title: '譲歩してから主張する',
    pattern: 'Although A, B. / Admittedly, A; however, B.',
    explanation: '反対側の事実を先に認め、その限界を示して自分の主張へ戻ると、議論が一面的になりません。',
    example: { en: 'Although remote work is convenient, it can weaken teamwork.', ja: '在宅勤務は便利ですが、チームワークを弱めることがあります。' },
  },
  {
    id: 'wg_evidence',
    level: 'pre1',
    title: '根拠と具体的影響を結ぶ',
    pattern: 'For instance, ... / This is especially true when ...',
    explanation: '根拠は主張と直接関係する具体例にします。especially true when で、影響が強く出る条件を絞れます。',
    example: { en: 'This is especially true when employees live far from cities.', ja: 'これは従業員が都市から遠くに住む場合に特に当てはまります。' },
  },
  {
    id: 'wg_causal',
    level: 'pre1',
    title: '因果を一文に圧縮する',
    pattern: 'By -ing, S can ... / ..., thereby -ing ...',
    explanation: 'By -ing は手段、thereby -ing は前の行為が生む結果を表し、因果関係を簡潔にまとめます。',
    example: { en: 'By reducing travel, companies can lower emissions.', ja: '移動を減らすことで、企業は排出量を下げられます。' },
  },
  {
    id: 'wg_counterresponse',
    level: 'pre1',
    title: '反論を受けて条件を示す',
    pattern: 'Critics may argue that ...; nevertheless, ...',
    explanation: '予想される反論を公平に示した後、nevertheless で、それでも成り立つ自分の応答を続けます。',
    example: { en: 'Critics may question the cost; nevertheless, long-term benefits are substantial.', ja: '批判する人は費用を疑問視するかもしれませんが、長期的な利益は大きいです。' },
  },
  {
    id: 'wg_hedged_conclusion',
    level: 'pre1',
    title: '強さを調整した結論',
    pattern: 'On balance, ... provided that ...',
    explanation: 'On balance は両面を検討した結論を示します。provided that で、賛成が成り立つ条件を限定できます。',
    example: { en: 'On balance, the policy is beneficial provided that support is available.', ja: '総合的には、支援が利用できるならその政策は有益です。' },
  },
  {
    id: 'wg_qualified_claim',
    level: '1',
    title: '限定を備えた主張',
    pattern: 'X should be adopted, but only if ...',
    explanation: '高度な議論では全面的な賛否だけでなく、主張が成り立つ範囲や条件を同じ文で明示します。',
    example: { en: 'AI should be adopted, but only if public oversight is guaranteed.', ja: 'AIは導入すべきですが、公的監督が保証される場合に限ります。' },
  },
  {
    id: 'wg_nominalization',
    level: '1',
    title: '名詞化で論点をまとめる',
    pattern: 'the expansion of ... / the protection of ...',
    explanation: '動作を名詞化すると、複雑な出来事を一つの論点として文の主語や目的語に置けます。ただし重ねすぎには注意します。',
    example: { en: 'The expansion of automated services may improve efficiency.', ja: '自動化サービスの拡大は効率を改善する可能性があります。' },
  },
  {
    id: 'wg_advanced_counter',
    level: '1',
    title: '反論の前提を評価する',
    pattern: 'This objection is valid insofar as ...; yet ...',
    explanation: 'insofar as で反論が妥当な範囲を認め、yet でその反論だけでは決まらない点を示します。',
    example: { en: 'This objection is valid insofar as data are biased; yet bias can be audited.', ja: 'データに偏りがある限りその反論は妥当ですが、偏りは監査できます。' },
  },
  {
    id: 'wg_policy_condition',
    level: '1',
    title: '政策条件を列挙する',
    pattern: 'Only when A, B, and C are in place should ...',
    explanation: 'Only when を文頭に置くと、主節は should + 主語 + 動詞の倒置になります。不可欠な条件を強調する形です。',
    example: { en: 'Only when safeguards are in place should the system be deployed.', ja: '安全策が整って初めて、そのシステムを導入すべきです。' },
  },
  {
    id: 'wg_synthesis',
    level: '1',
    title: '複数の価値を統合する',
    pattern: 'Rather than choosing between A and B, ...',
    explanation: '二者択一を退け、両方の価値を満たす第三の方針を示すと、結論が議論全体を統合します。',
    example: { en: 'Rather than choosing between efficiency and privacy, governments must protect both.', ja: '効率とプライバシーのどちらかを選ぶのではなく、政府は両方を守らなければなりません。' },
  },
]

export const WRITING_GRAMMAR = [...BASE_WRITING_GRAMMAR, ...MORE_WRITING_GRAMMAR]

export const WRITING_GRAMMAR_BY_ID = Object.fromEntries(
  WRITING_GRAMMAR.map((item) => [item.id, item]),
)

const levelRank = (level) => WRITING_LEVEL_ORDER.indexOf(level)

export const WRITING_EXERCISES = [...HIGH_SCHOOL_WRITING_THEMES, ...UNIVERSITY_WRITING_THEMES]
  .map((item, index) => ({ item, index }))
  .sort((a, b) => levelRank(a.item.level) - levelRank(b.item.level) || a.index - b.index)
  .map(({ item }) => item)

export const WRITING_EXERCISES_BY_ID = Object.fromEntries(
  WRITING_EXERCISES.map((item) => [item.id, item]),
)

export const writingExercisesByLevel = (level) =>
  WRITING_EXERCISES.filter((item) => item.level === level)

export const getWritingExercise = (id) => WRITING_EXERCISES_BY_ID[id]

export const getWritingGrammar = (id) => WRITING_GRAMMAR_BY_ID[id]

// 区切りの文（内容 × 表現）の和訳。
export const getWritingStepTranslation = (exerciseId, optionId, exprKey) =>
  WRITING_STEP_TRANSLATIONS[`${exerciseId}:${optionId}~${exprKey}`] ?? null

// テーマ別の問題文（もとにした入試の問題冊子のとおりの並び。requests/2026-12-12-writing-real-exam.json）。
export const WRITING_THEME_EXAMS = Object.freeze({ ...HIGH_SCHOOL_THEME_EXAMS, ...UNIVERSITY_THEME_EXAMS })
export const getWritingThemeExam = (exerciseId) => WRITING_THEME_EXAMS[exerciseId] ?? null
