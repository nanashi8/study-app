// 並び替え問題の形と、同じカードで作れる別の正しい並び（2026-12-08）。
// 試験の形の並び替え（文法・長文の練習・英作文（文法別）の591問）は、入試の整序と同じく文の一部だけを並べる。
// 日本文つきで、文の前後は表示し、文法の要点を含む連続した5〜8語だけをカードにする。
// 文頭の語（大文字）と文末の記号はいつもカードの外に出す（大文字とピリオドで並びの両端が分かってしまうため）。
// 9語以下の文は、文頭の語と文末の記号を除いた残り全部を並べる。10語以上の文は、並べる部分を1問ずつ読んで決めた（WORD_ORDER_SPANS）。
// 並べる部分で正しい並びが1つに決まらないときは、別の正しい並びを全部正解にする（WORD_ORDER_SPAN_ALTERNATIVES）。
// テーマ別英作文は、選んだ語句を含む区切りを語句カードで並べる（WORD_ORDER_ALTERNATIVES）。
// 1問ずつの判定は docs/audits/word-order-review.json（この表と一致させる）。
// 載せたもの：副詞の位置（also・already・often・soon・again・therefore・sometimes・at last など）、
// 並べた語の順（A, B, and C の A と B、A and B の入れかえ）、場所・時・手段の句の順、compare A with B の A と B。
// 載せないもの：be動詞の前に置く強調の言い方、意味や焦点が変わる入れかえ、不自然な語順。

// 10語以上の文で並べる部分（文の連続した語。文末の記号は含めない）。
export const WORD_ORDER_SPANS = Object.freeze({
  // 文法
  gr_format_order_2_01: 'I had known the truth, I would have',
  gr_format_order_2_05: 'been warned of the storm, the hikers',
  gr_format_order_pre1_02: 'the result may be, we will publish',
  gr_format_order_pre1_05: 'is no more a teacher than',
  gr_format_order_1_01: 'the evidence been examined earlier, the error might',
  gr_format_order_1_02: 'the policy to fail, the council would',
  gr_format_order_1_04: 'complex was the system that few users',
  gr_unit_wo_4_pronoun_01: 'so I need a new one',
  gr_unit_wo_3_perfprog_01: 'have been waiting for my friend',
  gr_unit_wo_3_sothat_01: 'soup was so hot that I burned',
  gr_unit_wo_3_sothat_02: 'ran so fast that we could not',
  gr_unit_wo_pre2_pastperf_02: 'had lived in Osaka for ten years',
  gr_unit_wo_pre2_habit_03: 'my father would read to me',
  gr_unit_wo_pre2_causative_02: 'got my brother to help me',
  gr_unit_wo_pre2_itfor_02: 'was careless of me to leave',
  gr_unit_wo_pre2_tooenough_01: 'is cool enough for the baby to eat',
  gr_unit_wo_pre2_purpose_01: 'in order to catch the first train',
  gr_unit_wo_pre2_reladv_02: 'the reason why you changed your mind',
  gr_unit_wo_pre2_nonrestrictive_01: 'uncle, who lives in New York, is',
  gr_unit_wo_pre2_nonrestrictive_03: 'bicycle, which I bought in May, was',
  gr_unit_wo_pre2_what_03: 'is very different from what it was',
  gr_unit_wo_pre2_preprel_02: 'the key with which we open',
  gr_unit_wo_pre2_preprel_03: 'the room in which the meeting was held',
  gr_unit_wo_pre2_subjunctive_01: 'I had a boat, I could sail',
  gr_unit_wo_pre2_comparison_02: 'is larger than that of Kyoto',
  gr_unit_wo_pre2_suchthat_01: 'was such a cold night that we',
  gr_unit_wo_pre2_suchthat_03: 'spoke so quickly that I could not',
  gr_unit_wo_pre2_quantity_01: 'have a few friends, so I am',
  gr_unit_wo_2_perfect_01: 'I will have lived here for ten years',
  gr_unit_wo_2_perfect_03: 'will have finished this task by the time',
  gr_unit_wo_2_pastperfprog_01: 'had been reading for an hour when',
  gr_unit_wo_2_pastperfprog_02: 'had been teaching there for six years',
  gr_unit_wo_2_pastperfprog_03: 'had been snowing all night when',
  gr_unit_wo_2_obligation_01: 'are supposed to sign their names',
  gr_unit_wo_2_obligation_03: 'will be able to swim well',
  gr_unit_wo_2_beto_01: 'is to open the new library',
  gr_unit_wo_2_beto_03: 'is to enter this room without',
  gr_unit_wo_2_whose_01: 'a man whose car was stolen',
  gr_unit_wo_2_whose_02: 'a school whose gym was built',
  gr_unit_wo_2_whose_03: 'a painter whose works hang in',
  gr_unit_wo_2_relapp_03: 'forty members, most of whom are',
  gr_unit_wo_2_subjunctive_03: 'for her advice, we would have lost',
  gr_unit_wo_2_subjpastperf_01: 'he had set off earlier, he would have',
  gr_unit_wo_2_subjpastperf_02: 'we known about the storm, we would',
  gr_unit_wo_2_formalobj_02: 'make it a rule to walk',
  gr_unit_wo_2_inanimate_02: 'map will enable you to find',
  gr_unit_wo_2_speech_02: 'asked me if I was free',
  gr_unit_wo_2_speech_03: 'told us to be quiet',
  gr_unit_wo_2_inversion_01: 'and so does my father',
  gr_unit_wo_2_conj_02: 'that you are here, let us',
  gr_unit_wo_2_connadv_03: 'moreover, it can be carried out',
  gr_unit_wo_2_comparison_01: 'other river in Japan is as long as',
  gr_unit_wo_2_comparison_03: 'is not so much a scholar as',
  gr_unit_wo_2_prep_02: 'took him a long time to get',
  gr_unit_wo_pre1_subjunctive_01: 'I noticed the error, I would have',
  gr_unit_wo_pre1_beto_01: 'is to open on the first of May',
  gr_unit_wo_pre1_beto_02: 'not a voice was to be heard',
  gr_unit_wo_pre1_beto_03: 'we are to finish on time, we must',
  gr_unit_wo_pre1_chainrel_01: 'man who I thought was honest lied',
  gr_unit_wo_pre1_chainrel_02: 'the writer whom I believe the judges will',
  gr_unit_wo_pre1_chainrel_03: 'the method that experts say is most',
  gr_unit_wo_pre1_apposition_01: 'news that the store would close upset',
  gr_unit_wo_pre1_apposition_02: 'belief that everyone deserves a second chance',
  gr_unit_wo_pre1_inversion_02: 'had the bell rung than the students',
  gr_unit_wo_pre1_emphasis_02: 'is because the roads are icy that',
  gr_unit_wo_pre1_comparison_02: 'cost no more than five thousand',
  gr_unit_wo_pre1_whale_01: 'is no more a fish than',
  gr_unit_wo_pre1_prep_03: 'changed the plan in response to',
  gr_unit_wo_1_tense_01: 'will have completed the survey',
  gr_unit_wo_1_tense_02: 'she will have been serving for',
  gr_unit_wo_1_tense_03: 'the first time the plan has been',
  gr_unit_wo_1_subjunctive_02: 'it not been for her warning, we',
  gr_unit_wo_1_emphasis_01: 'the committee objects to is the lack',
  gr_unit_wo_1_emphasis_02: 'was the sudden price rise that provoked',
  gr_unit_wo_1_relapp_01: 'extent to which the budget was cut',
  gr_unit_wo_1_relapp_02: 'books, two of which became bestsellers',
  gr_unit_wo_1_comparison_01: 'is all the more serious because',
  gr_unit_wo_1_comparison_02: 'was none the less valuable for being',
  gr_unit_wo_1_comparison_03: 'is superior to the previous model',
  gr_unit_wo_1_agreement_01: 'the teacher nor the students were',
  gr_unit_wo_1_ellipsis_02: 'office but forgot to do so',

  // 長文の練習
  crp_library_order: 'starts at ten in the morning and ends',
  crp_garden_order: 'how temperature, rain, and insects affected',
  crp_museum_order: 'has also changed the way it prepares',
  crp_repair_order: 'have started events called repair cafes',
  crp_quiet_order: 'is another concern because sensors can collect',
  crp_resilient_order: 'may reveal disagreements about which projects should',
  crp_memory_order: 'therefore requires both independence and accountability',
  crp_bicycle_order: 'because drivers may not notice them',
  crp_lunchwaste_order: 'was almost half of the earlier amount',
  crp_schoolstart_order: 'that the body clock often changes',
  crp_birdcount_order: 'record each species they see,',
  crp_healthclaims_order: 'is to treat correlation as proof',
  crp_cashless_order: 'lower handling costs, and reduced risk of theft',
  crp_metric_order: 'a simplified representation of a broader objective',
  crp_emergencymap_order: 'about places that became dangerous during storms',
  crp_townguide_order: 'gave tourists a short survey at the station',
  crp_phonefree_order: 'can interrupt study with messages that feel urgent',
  crp_clothing_order: 'requires water, energy, labor, and transportation',
  crp_vertical_order: 'rather than across wide fields',
  crp_darksky_order: 'can reduce visibility even while increasing brightness',
  crp_choicearch_order: 'the environment within which people decide',
  rp_ai_class_order_01: 'compare the draft with the finished report',
  rp_tourism_order_01: 'points and recorded the busiest hours',
  rp_rural_bus_order_01: 'call a number or use a simple app,',
  rp_space_debris_order_01: 'services all depend on satellite information',
  rp_ai_work_order_01: 'the level of tasks rather than whole occupations',
  rp_synthetic_media_order_01: 'what supports a claim rather than whether',
  rp_green_order_01: 'sank, but the lights inside were',
  rp_river_order_01: 'raised the level of the river, so',
  rp_draft_order_01: 'our town library should stay open longer',
  rp_views_order_01: 'the amount of homework matters less than',
  rp_pond_comeback_order_01: 'showed the true size of the task',
  rp_injury_practice_order_01: 'under such stress becomes vulnerable to small',
  rp_factory_museum_order_01: 'turns a quiet room into a place',
  rp_school_radio_order_01: 'has a clear role in an emergency',
  rp_disaster_translators_order_01: 'turned one urgent sentence into a polite invitation',
  erp_customs_order_01: 'long before they notice anything',
  erp_watershed_order_01: 'while water that runs off the surface',
  erp_city_order_01: 'that is built this year will be repaired,',

  // 英作文（文法別）
  wx_4_modal_2: 'has to take care of his dog',
  wx_3_sothat_1: 'box was so heavy that I could',
  wx_pre2_partc_2: 'knowing what to do, she asked',
  wx_pre2_partc_3: 'left, you will find the post office',
  wx_pre2_reladv_3: 'is the reason why he was absent',
  wx_pre2_subj_1: 'I were a bird, I would fly',
  wx_pre2_subj_2: 'I had more time, I would read',
  wx_pre2_itto_1: 'is dangerous for children to swim',
  wx_pre2_itto_2: 'is kind of him to say',
  wx_pre2_pastperf_1: 'train had already left when I got',
  wx_pre2_pastperf_2: 'said that she had seen the movie',
  wx_pre2_enough_2: 'was such an interesting book that I',
  wx_pre2_enough_3: 'question was so difficult that nobody could',
  wx_2_subjpp_1: 'I had left earlier, I could have',
  wx_2_cleft_1: 'was in this room that I found',
  wx_2_whose_3: 'a girl whose name I could not remember',
  wx_2_perfect2_2: 'had been reading for an hour when',
  wx_2_formalobj_3: 'make it a rule to get up',
  wx_pre1_inversion_2: 'until I got home did I realize',
  wx_pre1_inversion_3: 'had she entered the room when',
  wx_pre1_concession_1: 'difficult it may be, I will not',
  wx_pre1_concession_3: 'you may say, he will not change',
  wx_pre1_apposition_1: 'the news that he had passed the exam',
  wx_pre1_whale_2: 'is not so much a scholar as',
  wx_1_emphasis_1: 'should the system be introduced',
  wx_1_tense_1: 'I will have finished this work',
  wx_1_tense_2: 'before the cherry blossoms come out',
  wx_1_tense_3: 'have been thinking about this problem since',
  wx_1_agreement_1: 'of the students has his or her own',
  wx_1_agreement_3: 'number of students in the school is decreasing',
  wx_1_relative_3: 'to the meeting, which was unlike him',
  // 入試をもとにした文法の問題
  gr_nyushi_5_pronoun_05: 'sometimes sends us a big box of',
  gr_nyushi_5_wh_05: 'long does it take from here to',
  gr_nyushi_5_prep_05: 'is sleeping under the table in the kitchen',
  gr_nyushi_5_progressive_05: 'is waiting for her mother at the station',
  gr_nyushi_3_patterns_04: 'call our white cat Yuki because she',
  gr_nyushi_3_indirect_05: 'know how long he will stay',
  gr_nyushi_3_relative_05: 'that goes to the airport leaves at',
  gr_nyushi_3_comparison_04: 'is three times as tall as',
  gr_nyushi_pre2_pastperf_04: 'that I had left my wallet at',
  gr_nyushi_pre2_perfprog_04: 'has been working on this project',
  gr_nyushi_pre2_purpose_04: 'early in order to see the',
  gr_nyushi_pre2_preprel_04: 'the house in which the author',
  gr_nyushi_pre2_suchthat_04: 'such a lovely day that we',
  gr_nyushi_pre2_pronoun_04: 'one thing to know and another',
  gr_nyushi_pre2_pronoun_05: 'one is white and the other',
  gr_nyushi_2_perfect_04: 'have you been told not to do',
  gr_nyushi_2_pastperfprog_04: 'had been raining for a week before',
  gr_nyushi_2_subjunctive_05: 'I would be fine',
  gr_nyushi_2_speech_04: 'me where I had been the',
  gr_nyushi_2_conj_04: 'loudly for fear that nobody would',
  gr_nyushi_pre1_subjunctive_04: 'not been for the map, we would',
  gr_nyushi_pre1_beto_04: 'is nowhere to be seen in',
  gr_nyushi_pre1_speech_04: 'that he would leave there the',
  gr_nyushi_pre1_partconst_04: 'which way to go, she asked',
  gr_nyushi_pre1_chainrel_04: 'the book which I thought you',
  gr_nyushi_pre1_nounclause_04: 'difference to me whether he comes',
  gr_nyushi_pre1_emphasis_04: 'the price but the quality that',
  gr_nyushi_pre1_emphasis_05: 'have seen the accident with my own',
  gr_nyushi_pre1_whale_05: 'paid no less than ten',
  gr_nyushi_pre1_prep_05: 'me by the arm and led',
  gr_nyushi_pre2_pastperf_15: 'she had never seen such a large',
  gr_nyushi_pre2_habit_15: 'used to be a small bakery on',
  gr_nyushi_pre2_purpose_14: 'left the door open so that the',
  gr_nyushi_pre2_gerundidiom_14: 'had difficulty finding a hotel with',
  gr_nyushi_pre2_partconst_14: 'in the corner reading a comic',
  gr_nyushi_pre2_what_15: 'surprised me most was the price',
  gr_nyushi_pre2_comparison_14: 'is one of the oldest lakes in',
  gr_nyushi_pre2_correlative_14: 'you or I have to tell him',
  gr_nyushi_pre2_suchthat_14: 'was in such a hurry that he',
  gr_nyushi_pre2_quantity_14: 'thirds of the students come to school',
  gr_nyushi_2_pastperfprog_14: 'had been living there for only a',
  gr_nyushi_2_beto_14: 'are not to use your phone during',
  gr_nyushi_2_partconst_15: 'train leaves at six, arriving in',
  gr_nyushi_2_whose_14: 'whose grades are good can apply for',
  gr_nyushi_2_relapp_14: 'was late, as is often the case',
  gr_nyushi_2_subjpastperf_14: 'it had not been for the map, we',
  gr_nyushi_2_formalobj_14: 'must keep it in mind that time',
  gr_nyushi_2_emphasis_14: 'in the world are you doing here',
  gr_nyushi_2_partialneg_14: 'all of the members were present at',
  gr_nyushi_2_connadv_15: 'on the other hand, it could bring',
  gr_nyushi_pre1_subjunctive_14: 'would you do if you were in',
  gr_nyushi_pre1_speech_14: 'advised me not to make a decision',
  gr_nyushi_pre1_absolute_14: 'exam over, the students ran out of',
  gr_nyushi_pre1_chainrel_14: 'the person who I think will win',
  gr_nyushi_pre1_compound_14: 'I hear this song, I remember my',
  gr_nyushi_pre1_whatever_14: 'where you go, you will find',
  gr_nyushi_pre1_nounclause_14: 'fact is that we have run out',
  gr_nyushi_pre1_apposition_14: 'came to the conclusion that the story',
  gr_nyushi_pre1_whale_14: 'can no more ride a horse than',
  gr_nyushi_1_tense_14: 'had no sooner sat down than the',
  gr_nyushi_1_hedging_14: 'is little chance that the missing ring',
  gr_nyushi_1_optative_14: 'all your dreams come true in the',
  gr_nyushi_1_inversion_14: 'of the mountain lies a small',
  gr_nyushi_1_agreement_14: 'only he but also his parents are',
})

// 並べる部分で、同じカードで作れる同じ意味の正しい並び。
export const WORD_ORDER_SPAN_ALTERNATIVES = Object.freeze({
  // 文法
  gr_format_order_3_01: ['have lived for five years in this town'],
  gr_unit_wo_5_imperative_03: ['go together to the library'],
  gr_unit_wo_4_future_01: ['will again call you tomorrow evening'],
  gr_unit_wo_4_prep_01: ['aunt sometimes looks after our dog'],
  gr_unit_wo_4_prep_02: ['waited in the rain for the train'],
  gr_unit_wo_pre2_pastperf_02: ['had lived for ten years in Osaka'],
  gr_unit_wo_pre2_habit_01: ['father often would take me fishing'],
  gr_unit_wo_pre2_usedto_03: ['soon will get used to the new school'],
  gr_unit_wo_pre2_correlative_01: ['course develops both writing and reading skills'],
  gr_unit_wo_pre2_reflexive_02: ['herself painted the whole wall'],
  gr_unit_wo_pre2_reflexive_03: ['grandfather lives in the country by himself'],
  gr_unit_wo_2_perfect_02: ['old bridge has at last been repaired'],
  gr_unit_wo_pre1_with_02: ['sat with his arms crossed in silence'],

  // 長文の練習
  crp_notebook_order: ['goes by bus to school every morning'],
  crp_garden_order: ['how rain, temperature, and insects affected'],
  crp_museum_order: ['also has changed the way it prepares'],
  crp_memory_order: ['therefore requires both accountability and independence'],
  crp_schoolstart_order: ['that the body clock changes often'],
  crp_fieldtrip_order: ['brings a notebook, a hat, and some water'],
  crp_clothing_order: [
    'requires water, labor, energy, and transportation',
    'requires energy, water, labor, and transportation',
    'requires energy, labor, water, and transportation',
    'requires labor, water, energy, and transportation',
    'requires labor, energy, water, and transportation',
  ],
  rp_ai_class_order_01: ['compare the finished report with the draft'],
  erp_civic_order_01: ['therefore is a practice rather than a title'],

  // 英作文（文法別）
  wx_5_verb_1: ['gets up every morning at six'],
  wx_3_perfect_1: ['have lived for three years in this town'],
  wx_3_perfect_2: ['already has finished his homework'],
  wx_pre2_pastperf_1: ['train already had left when I got'],
  wx_pre1_ellipsis_3: ['young, he swam often in this river'],
  wx_1_agreement_1: ['of the students has her or his own'],
  // 入試をもとにした文法の問題
  gr_nyushi_5_verb_05: ['uncle has a dog and two cats'],
  gr_nyushi_5_pronoun_06: ['this bike your brother’s or yours'],
  gr_nyushi_5_prep_05: ['is sleeping in the kitchen under the table'],
  gr_nyushi_5_prep_06: ['plays tennis on Sundays with her friends'],
  gr_nyushi_5_progressive_05: ['is waiting at the station for her mother'],
  gr_nyushi_4_pastprog_05: ['were waiting in the rain for the bus'],
  gr_nyushi_4_ger_06: ['stopped raining suddenly before noon'],
  gr_nyushi_4_usedto_05: ['used to play after school in that park'],
  gr_nyushi_pre2_usedto_05: ['will get used to living alone soon'],
  gr_nyushi_pre2_causative_04: ['saw an old man slowly crossing the street'],
  gr_nyushi_pre2_causative_05: ['made her children clean the room up'],
  gr_nyushi_pre2_correlative_05: ['book is both easy to read and interesting'],
  gr_nyushi_2_perfinf_05: ['happened to have once met her before'],
  gr_nyushi_pre2_hadbetter_14: ['had better start preparing today for the test'],
  gr_nyushi_pre2_what_15: ['most surprised me was the price'],
  gr_nyushi_pre2_preprel_14: ['company which she works for is famous worldwide'],
  gr_nyushi_pre2_indirect_15: ['me to what kind of music you listen'],
  gr_nyushi_pre2_correlative_14: ['I or you have to tell him'],
  gr_nyushi_2_perfect_15: ['have never before been spoken to like that'],
  gr_nyushi_2_pastperfprog_14: ['had only been living there for a'],
  gr_nyushi_1_subjunctive_14: ['spoke as though he himself had seen it', 'spoke as though he had himself seen it'],
  gr_nyushi_1_optative_14: ['your dreams all come true in the'],
})

// テーマ別英作文の区切りの別の正しい並びは、2026-12-12 から課題のデータ（writing-themes-*.js の segs）に
// 書き出し・表現ごとに書く（requests/2026-12-12-writing-compose-choices.json）。
export const WORD_ORDER_ALTERNATIVES = Object.freeze({})

const EMPTY = Object.freeze([])
const FINAL_MARK = /[.?!]$/

const tokensOf = (text) => String(text ?? '').trim().split(/\s+/).filter(Boolean)

/**
 * 試験の形の並び替えの、表示する前後と並べる部分。
 * before と after は表示だけの部分で、target を並べる。alternatives は target の別の正しい並び。
 * 表に並べる部分がない問題（9語以下）は、文頭の語と文末の記号を除いた残り全部を並べる。
 */
export function wordOrderFrame(key, sentence) {
  const words = tokensOf(sentence)
  if (words.length < 2) return null
  const last = words.at(-1)
  const mark = last.match(FINAL_MARK)?.[0] ?? ''
  const body = [...words.slice(0, -1), mark ? last.slice(0, -1) : last]
  const spanText = WORD_ORDER_SPANS[key]
  let start = 1
  let end = body.length
  if (spanText) {
    const span = tokensOf(spanText)
    start = body.findIndex((_, index) => span.every((word, offset) => body[index + offset] === word))
    if (start < 1) return null
    end = start + span.length
  }
  return Object.freeze({
    before: body.slice(0, start).join(' '),
    target: body.slice(start, end).join(' '),
    after: [...body.slice(end)].join(' ') + mark,
    alternatives: WORD_ORDER_SPAN_ALTERNATIVES[key] ?? EMPTY,
  })
}

const joinFrame = (before, middle, after) =>
  [before, middle, after].filter(Boolean).join(' ').replace(/\s+([.?!])/g, '$1')

/** 並べ終えた部分を、前後をつけた文にする。 */
export const wordOrderSentence = (frame, arranged) =>
  joinFrame(frame.before, arranged, frame.after)

/** 文全体の別の正しい英文。試験の形は並べる部分の別解から、テーマ別英作文は表から。 */
export function wordOrderAlternatives(key, sentence) {
  if (WORD_ORDER_ALTERNATIVES[key]) return WORD_ORDER_ALTERNATIVES[key]
  if (!WORD_ORDER_SPAN_ALTERNATIVES[key] || !sentence) return EMPTY
  const frame = wordOrderFrame(key, sentence)
  return frame ? frame.alternatives.map((text) => wordOrderSentence(frame, text)) : EMPTY
}

// 選んだ答え・並べた文が正解か。並び替えでは別の正しい並びも正解にする。
export const isAcceptedAnswer = (key, answer, value) =>
  value === answer || wordOrderAlternatives(key, answer).includes(value)

export const wordOrderKeyForWritingOption = (exerciseId, optionId, exprKey) => `${exerciseId}:${optionId}~${exprKey}`

/** 試験の形の並び替えで、並べる部品（WordOrderExercise）へ渡すもの。 */
export function wordOrderExerciseProps(key, sentence) {
  const frame = wordOrderFrame(key, sentence)
  if (!frame) return { targetText: sentence, alternatives: wordOrderAlternatives(key, sentence) }
  return {
    targetText: frame.target,
    alternatives: frame.alternatives,
    frame: { before: frame.before, after: frame.after },
  }
}
