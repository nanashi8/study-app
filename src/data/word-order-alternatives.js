// 並び替え問題で、答えの文と同じカードを使い、同じ意味の正しい英文になる別の語順（2026-12-08）。
// 文頭の大文字・コンマ・文末の記号はカードに付いたままなので、その並びで成り立つものだけを置く。
// 全917文を1文ずつ読んだ判定は docs/audits/word-order-review.json（この表と一致させる）。
// 鍵は問題の id。テーマ別英作文は「題の id:段の id:選択肢の id」。
// 載せたもの：副詞の位置（then・also・already・often・soon・again など助動詞の前後）、
// 並べた語の順（A, B, and C の A と B、A and B の入れかえ）、場所と手段の句の順。
// 載せないもの：be動詞の前に置く強調の言い方、意味や焦点が変わる入れかえ。

export const WORD_ORDER_ALTERNATIVES = Object.freeze({
  // 文法
  gr_unit_wo_4_future_01: ['I will again call you tomorrow evening.'],
  gr_unit_wo_pre2_habit_01: ['My father often would take me fishing.'],
  gr_unit_wo_pre2_usedto_03: ['You soon will get used to the new school.'],
  gr_unit_wo_pre2_correlative_01: ['The course develops both writing and reading skills.'],

  // 長文の練習
  crp_notebook_order: ['She goes by bus to school every morning.'],
  crp_garden_order: ['The students began to understand how rain, temperature, and insects affected the vegetables.'],
  crp_museum_order: ['The museum also has changed the way it prepares labels for new displays.'],
  crp_schoolstart_order: ['Sleep researchers explain that the body clock changes often during the teenage years.'],
  crp_birdcount_order: [
    'Volunteers record each species they see, the location, the number of birds, and the time.',
    'Volunteers record the number of birds, each species they see, the location, and the time.',
    'Volunteers record the number of birds, the location, each species they see, and the time.',
    'Volunteers record the location, each species they see, the number of birds, and the time.',
    'Volunteers record the location, the number of birds, each species they see, and the time.',
  ],
  crp_cashless_order: ['Supporters cite lower handling costs, faster transactions, and reduced risk of theft for merchants.'],
  crp_fieldtrip_order: ['Everyone brings a notebook, a hat, and some water.'],
  crp_clothing_order: [
    'Producing clothing requires water, labor, energy, and transportation across long distances.',
    'Producing clothing requires energy, water, labor, and transportation across long distances.',
    'Producing clothing requires energy, labor, water, and transportation across long distances.',
    'Producing clothing requires labor, water, energy, and transportation across long distances.',
    'Producing clothing requires labor, energy, water, and transportation across long distances.',
  ],
  crp_vertical_order: ['Vertical farms grow crops inside buildings on stacked shelves rather than across wide fields.'],
  rp_ai_class_order_01: ['Teachers then can compare the draft with the finished report.'],

  // 英作文（文法別）
  wx_3_perfect_2: ['He already has finished his homework.'],
  wx_pre2_pastperf_1: ['The train already had left when I got to the station.'],
  wx_pre1_ellipsis_3: ['When young, he swam often in this river.'],
  wx_1_agreement_1: ['Each of the students has her or his own opinion.'],

  // テーマ別英作文
  'wr_4_weekend_diary:then:c': ['Then, we laughed and talked for a long time.'],
  'wr_3_festival_email:feature:a': ['You can enjoy games, music, and food from many countries.'],
  'wr_pre2_uniforms:balance:c': ['Schools also must listen to students who need special clothing.'],
  'wr_2_learning_technology:target:c': ['It also can support learners who find large classes difficult.'],
  'wr_2_learning_technology:conclusion:c': ['For these reasons, digital learning deserves support when guidance and access are guaranteed.'],
  'wr_2_environment:problem:c': ['The amount of packaging and food thrown away in our community is unsustainable.'],
  'wr_2_environment:community:b': ['This approach would share responsibility among businesses, citizens, and government.'],
  'wr_2_environment:community:c': [
    'The program also could create a cleaner and more sustainable community.',
    'The program could also create a more sustainable and cleaner community.',
    'The program also could create a more sustainable and cleaner community.',
  ],
  'wr_2_environment:conclusion:a': ['For these reasons, the town should combine incentives, information, and fair rules to reduce waste.'],
  'wr_pre1_remote_work:context:b': ['Companies are reconsidering how and where their employees should work.'],
  'wr_pre1_remote_work:claim:b': ['While flexible work should be supported, companies also must protect collaboration and employee well-being.'],
  'wr_pre1_remote_work:benefit1:c': ['Employees may achieve a healthier balance between family and professional responsibilities.'],
  'wr_pre1_remote_work:example1:c': ['Employees can use the time once spent commuting for study, exercise, or rest.'],
  'wr_pre1_remote_work:risk:a': ['However, prolonged isolation can damage informal learning, motivation, and a sense of belonging.'],
  'wr_pre1_remote_work:counter:a': ['Critics may argue that employees can solve these problems by simply communicating more often.'],
  'wr_pre1_remote_work:response:b': ['Yet communication is effective only when companies provide spaces and time for it.'],
  'wr_pre1_remote_work:policy:b': ['Companies should guarantee mental-health support, equipment, and equal promotion opportunities.'],
  'wr_pre1_remote_work:conclusion:b': ['The most sustainable policy therefore is one that combines autonomy with meaningful human connection.'],
  'wr_pre1_food_waste:context:a': ['The continued waste of edible food is both a social and an environmental failure.'],
  'wr_pre1_food_waste:claim:c': ['An effective strategy must combine regulation, education, and changes in business practice.'],
  'wr_pre1_food_waste:conclusion:a': ['On balance, lasting reductions in food waste require responsible businesses, informed consumers, and supportive regulation.'],
  'wr_pre1_food_waste:conclusion:b': ['Rather than blaming one group, society should align incentives, information, and accountability across the entire food system.'],
  'wr_1_public_ai:context:b': [
    'Governments rely increasingly on automated systems to allocate benefits, answer inquiries, and detect fraud.',
    'Governments increasingly rely on automated systems to answer inquiries, allocate benefits, and detect fraud.',
    'Governments rely increasingly on automated systems to answer inquiries, allocate benefits, and detect fraud.',
  ],
  'wr_1_public_ai:risk_fairness:c': ['An opaque error can be especially harmful when it affects health care, housing, or financial support.'],
  'wr_1_public_ai:counter:b': ['It is true that refusing automation would preserve inconsistent and slow systems; yet speed alone cannot define justice.'],
  'wr_1_public_ai:condition1:a': ['Only when data sources, decision criteria, and error rates are independently auditable should an AI system be deployed.'],
  'wr_1_public_ai:conclusion:b': ['Ultimately, legitimate public AI is not defined by sophistication, but by contestability, transparency, and equal access.'],
  'wr_1_urban_resilience:context:b': ['The growing frequency of extreme weather has exposed weaknesses in housing, infrastructure, and public health systems.'],
  'wr_1_urban_resilience:claim:a': ['Cities should invest aggressively in resilience, but only if protection is first directed toward the most vulnerable communities.'],
  'wr_1_urban_resilience:infrastructure:a': ['By upgrading power grids, drainage, and transport links, cities can prevent local hazards from becoming systemic failures.'],
  'wr_1_urban_resilience:social:a': ['Physical defenses are insufficient for residents who lack insurance, savings, or safe alternative housing.'],
  'wr_1_urban_resilience:social:b': ['People whose health, work, or mobility limits their choices need targeted evacuation and income support.'],
  'wr_1_urban_resilience:participation:b': ['Residents should help determine which routes, services, and shelters are genuinely usable.'],
  'wr_1_urban_resilience:counter:c': ['Large infrastructure programs indeed may create debt and opportunities for political favoritism.'],
  'wr_1_urban_resilience:condition1:a': ['Only when projects are independently evaluated for risk reduction, cost, and distributional impact should funding be approved.'],
  'wr_1_urban_resilience:synthesis:b': ['The strongest strategy combines trusted institutions, robust infrastructure, and the capacity of residents to act together.'],
  'wr_1_urban_resilience:synthesis:c': ['Adaptation succeeds when local knowledge and technical expertise correct each other’s blind spots.'],
  'wr_1_urban_resilience:conclusion:b': ['Only a strategy that joins fairness, prevention, and public participation can convert climate risk into shared civic responsibility.'],
  'wr_1_urban_resilience:conclusion:c': ['Resilience therefore should be judged not by the visibility of projects, but by whose lives become safer and more secure.'],
})

const EMPTY = Object.freeze([])

export const wordOrderAlternatives = (key) => WORD_ORDER_ALTERNATIVES[key] ?? EMPTY

// 選んだ答え・並べた文が正解か。並び替えでは別の正しい語順も正解にする。
export const isAcceptedAnswer = (key, answer, value) =>
  value === answer || wordOrderAlternatives(key).includes(value)

export const wordOrderKeyForWritingOption = (exerciseId, stepId, optionId) =>
  `${exerciseId}:${stepId}:${optionId}`
