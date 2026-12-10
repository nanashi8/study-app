// スペルのテストで、文法の例文から作った構文（kind: syntax・category: grammar-example）の
// どの語を枠にするかを1件ずつ決めた台帳（2026-12-11）。
// 枠にするのは、説明に書かれた構文の形の決まった語（neither A nor B の Neither・nor など）と、
// その構文が形を決める語（空所の答え）。主語や内容の語は枠にせず、そのまま見せる。
// 値は枠にする語を文の順に空白で区切ったもの。同じ語が何度も出るときは、前の語より後ろで最初に出る語に当てる。
// 例文を書き換えたら、この台帳も読み直す（tests/spelling-quiz-data.test.mjs が抜けと当たらない語を止める）。
export const SYNTAX_SPELLING_TARGETS = Object.freeze({
  // Neither the chair nor the members were willing to compromise.
  'curr_syn_gr_more_1_agree_01': 'Neither nor were',
  // It is essential that every student be present.
  'curr_syn_gr_1_subj_2': 'essential that be',
  // Only after the war did they learn the truth.
  'curr_syn_gr_1_inv_2': 'Only after did learn',
  // Given the ambiguity, he may well have misunderstood the instruction.
  'curr_syn_gr_more_1_modal_01': 'may well have',
  // That is the very thing I wanted.
  'curr_syn_gr_1_emph_x1': 'the very',
  // By the time the merger is completed, the firms will have operated independently for decades.
  'curr_syn_gr_more_1_tense_01': 'By the time will have',
  // The second proposal is more practical than the first one.
  'curr_syn_gr_more_1_ellip_01': 'one',
  // Long live the king!
  'curr_syn_gr_1_opt_x1': 'Long live',
  // The extent to which the data were manipulated remains unclear.
  'curr_syn_gr_more_1_rel_01': 'The extent to which',
  // Few, if any, analysts anticipated the sudden reversal.
  'curr_syn_gr_more_1_quant_01': 'Few if any',
  // He is not so much a scholar as a poet.
  'curr_syn_gr_1_comp_x1': 'not so much as',
  // He spoke as though he knew everything.
  'curr_syn_gr_1_idiom_1': 'as though knew',
  // Neither the chair nor the members were willing to revise the proposal.
  'curr_syn_gr_auto_1_agreement_neither_001': 'Neither nor were',
  // The committee's decision is all the more important because action was delayed.
  'curr_syn_gr_auto_1_all_the_more_001': 'all the more because',
  // If accepted, the committee's proposal will affect the entire process.
  'curr_syn_gr_auto_1_ellipsis_001': 'If accepted',
  // The extent to which the committee revised the proposal remains unclear.
  'curr_syn_gr_auto_1_extent_to_which_001': 'The extent to which',
  // By next June, the committee will have been revising the proposal for two months.
  'curr_syn_gr_auto_1_future_perfect_progressive_001': 'By will have been revising',
  // It is high time the committee finally revised the proposal.
  'curr_syn_gr_auto_1_high_time_001': 'It is high time revised',
  // Insofar as the committee follows the evidence, its decision deserves support.
  'curr_syn_gr_auto_1_insofar_as_001': 'Insofar as',
  // The committee explained its decision carefully lest anyone should misunderstand.
  'curr_syn_gr_auto_1_lest_001': 'lest should',
  // The committee cannot have revised the proposal without consulting anyone.
  'curr_syn_gr_auto_1_modal_deduction_001': 'cannot have revised',
  // No sooner had the committee revised the proposal than the public began to respond.
  'curr_syn_gr_auto_1_no_sooner_001': 'No sooner had revised than',
  // Notwithstanding the objections, the committee revised the proposal.
  'curr_syn_gr_auto_1_notwithstanding_001': 'Notwithstanding',
  // May the committee succeed in its efforts to revise the proposal.
  'curr_syn_gr_auto_1_optative_001': 'May succeed',
  // The committee may revise the proposal provided that the evidence is disclosed.
  'curr_syn_gr_auto_1_provided_that_001': 'provided that',
  // What the committee needs is more evidence to revise the proposal.
  'curr_syn_gr_auto_1_pseudo_cleft_001': 'What is',
  // Many a promising proposal has failed because the committee lacked resources.
  'curr_syn_gr_auto_1_quantifier_001': 'Many a has',
  // So complex was the committee's proposal that the vote was delayed.
  'curr_syn_gr_auto_1_so_inversion_001': 'So was that',
  // Suffice it to say that the committee's decision was controversial.
  'curr_syn_gr_auto_1_suffice_001': 'Suffice it to say that',
  // In handling the proposal, this approach is superior to the previous one in accuracy.
  'curr_syn_gr_auto_1_superior_to_001': 'superior to',
  // Were the committee to revise the proposal unexpectedly, the consequences would be serious.
  'curr_syn_gr_auto_1_were_to_001': 'Were to',
  // The laboratory test showed the filter was useless: it removed practically nothing from the polluted water.
  'curr_syn_gr_exam_university_1_degree_adverb_001': 'practically nothing',
  // Not until then did I realize the truth.
  'curr_syn_gr_1_invc_1': 'Not until did realize',
  // The doctor suggested that he take a rest.
  'curr_syn_gr_1_subj_1': 'suggested that take',
  // More than one applicant has withdrawn from the selection process.
  'curr_syn_gr_more_1_agree_02': 'More than one has',
  // Were I to do it again, I would choose differently.
  'curr_syn_gr_1_were_1': 'Were to',
  // So absurd was the story that no one believed it.
  'curr_syn_gr_1_inv_3': 'So was that',
  // The report need not have been so lengthy; a summary would have sufficed.
  'curr_syn_gr_more_1_modal_02': 'need not have been',
  // What the committee objects to is not the cost but the lack of evidence.
  'curr_syn_gr_more_1_emph_01': 'What is',
  // This is the first time the issue has been raised publicly.
  'curr_syn_gr_more_1_tense_02': 'the first time has been',
  // If accepted, the amendment will take effect immediately.
  'curr_syn_gr_more_1_ellip_02': 'If accepted',
  // Heaven forbid that such a disaster should happen again.
  'curr_syn_gr_depth_1_opt_01': 'Heaven forbid that should',
  // She has published five papers, two of which won awards.
  'curr_syn_gr_more_1_rel_02': 'two of which',
  // Each of the alternatives has serious drawbacks.
  'curr_syn_gr_more_1_quant_02': 'Each of has',
  // The issue is all the more serious because children are affected.
  'curr_syn_gr_more_1_compare_01': 'all the more because',
  // No sooner had he sat down than the phone rang.
  'curr_syn_gr_1_idiom_2': 'No sooner had than',
  // Neither the chair nor the members were willing to verify the results.
  'curr_syn_gr_auto_1_agreement_neither_002': 'Neither nor were',
  // The committee's decision is all the more urgent because action was delayed.
  'curr_syn_gr_auto_1_all_the_more_002': 'all the more because',
  // If accepted, the research team's proposal will affect the entire process.
  'curr_syn_gr_auto_1_ellipsis_002': 'If accepted',
  // The extent to which the committee revised the proposal is still disputed.
  'curr_syn_gr_auto_1_extent_to_which_002': 'The extent to which',
  // By next June, the committee will have been revising the proposal for a year.
  'curr_syn_gr_auto_1_future_perfect_progressive_002': 'By will have been revising',
  // It is high time the committee properly revised the proposal.
  'curr_syn_gr_auto_1_high_time_002': 'It is high time revised',
  // Insofar as the committee acts transparently, its decision deserves support.
  'curr_syn_gr_auto_1_insofar_as_002': 'Insofar as',
  // The committee explained its decision carefully lest anyone should overlook a detail.
  'curr_syn_gr_auto_1_lest_002': 'lest should',
  // You are to finish this by noon.
  'curr_syn_gr_2_beto_1': 'are to',
  // I wish I were taller.
  'curr_syn_gr_2_subj_1': 'wish were',
  // If I had known, I would have helped you.
  'curr_syn_gr_2_subjpast_1': 'If had known would have helped',
  // The teacher had us clean the room.
  'curr_syn_gr_2_caus_1': 'had clean',
  // So do I.
  'curr_syn_gr_2_inv_1': 'So do I',
  // Being tired, he went to bed early.
  'curr_syn_gr_2_partc_1': 'Being',
  // He must have missed the train.
  'curr_syn_gr_2_modalp_1': 'must have missed',
  // I cannot help laughing at the joke.
  'curr_syn_gr_2_ger_3': 'cannot help laughing',
  // I’m not sure whether he will come.
  'curr_syn_gr_2_noun_1': 'whether',
  // He seems to have been ill.
  'curr_syn_gr_2_inf_3': 'seems to have been',
  // By next year, I will have worked here for ten years.
  'curr_syn_gr_2_perf_1': 'By will have worked',
  // I do want to see you.
  'curr_syn_gr_2_emph_3': 'do want',
  // It was John that broke the window.
  'curr_syn_gr_2_emph_1': 'It was that',
  // I found it hard to believe his story.
  'curr_syn_gr_2_it_1': 'found it to',
  // He is rich; however, he is not happy.
  'curr_syn_gr_2_conj_1': 'however',
  // Take an umbrella in case it rains.
  'curr_syn_gr_2_incase_1': 'in case',
  // No other student is as tall as Tom.
  'curr_syn_gr_2_comp_2': 'No other as as',
  // The heavy rain prevented us from going out.
  'curr_syn_gr_2_inanimate_1': 'prevented from going',
  // He said that he was busy then.
  'curr_syn_gr_2_speech_1': 'said that was',
  // She had been waiting for an hour when I arrived.
  'curr_syn_gr_2_tense_1': 'had been waiting when',
  // Not all of them agreed.
  'curr_syn_gr_2_partial_1': 'Not all',
  // What he said surprised us.
  'curr_syn_gr_2_what_1': 'What',
  // I met a man whose car was stolen.
  'curr_syn_gr_2_whose_1': 'whose',
  // He has two sons, both of whom are doctors.
  'curr_syn_gr_2_rel_1': 'both of whom',
  // We met several students, two of whom had revised the proposal.
  'curr_syn_gr_auto_2_advanced_relative_001': 'two of whom',
  // The committee is to revise the proposal tomorrow.
  'curr_syn_gr_auto_2_be_to_001': 'is to revise',
  // We got Ken to revise the proposal.
  'curr_syn_gr_auto_2_causative_get_001': 'got to revise',
  // It was yesterday that the committee revised the proposal.
  'curr_syn_gr_auto_2_cleft_001': 'It was that',
  // The evidence was conclusive; therefore, the board approved the budget.
  'curr_syn_gr_auto_2_conjunctive_adverb_001': 'therefore',
  // The new data made it easy to revise the proposal.
  'curr_syn_gr_auto_2_formal_object_001': 'made it to',
  // The committee will have revised the proposal by Friday.
  'curr_syn_gr_auto_2_future_perfect_001': 'will have revised by',
  // There is no denying that the committee must revise the proposal at this stage.
  'curr_syn_gr_auto_2_gerund_idiom_001': 'There is no denying',
  // The new system will enable the committee to revise the proposal more efficiently.
  'curr_syn_gr_auto_2_inanimate_subject_001': 'enable to',
  // The committee supports the change, and so does Ken.
  'curr_syn_gr_auto_2_inversion_001': 'so does',
  // The committee must have revised the proposal already.
  'curr_syn_gr_auto_2_modal_perfect_001': 'must have revised',
  // Whether the committee will revise the proposal remains unclear.
  'curr_syn_gr_auto_2_noun_clause_001': 'Whether',
  // The committee does not always revise the proposal in practice.
  'curr_syn_gr_auto_2_partial_negation_001': 'not always',
  // Having revised the proposal carefully, the committee announced its decision.
  'curr_syn_gr_auto_2_participle_clause_001': 'Having revised',
  // If the committee had revised the proposal earlier, the outcome would have been different.
  'curr_syn_gr_auto_2_past_subjunctive_001': 'If had revised would have been',
  // The committee seems to have revised the proposal.
  'curr_syn_gr_auto_2_perfect_infinitive_001': 'seems to have revised',
  // What the committee needs now is time to revise the proposal.
  'curr_syn_gr_auto_2_relative_what_001': 'What is',
  // Ken said that the committee had revised the proposal.
  'curr_syn_gr_auto_2_reported_speech_001': 'said that had revised',
  // We interviewed a student whose team had revised the proposal.
  'curr_syn_gr_auto_2_whose_001': 'whose',
  // Ken wishes the committee had more time to revise the proposal.
  'curr_syn_gr_auto_2_wish_001': 'wishes had',
  // Visitors are supposed to show their passes at the gate.
  'curr_syn_gr_exam_common_2_supposed_to_001': 'are supposed to',
  // No other building here is as tall as the city hall.
  'curr_syn_gr_exam_eiken_2_comparison_advanced_1_001': 'No other as as',
  // No other player on the team practices as seriously as Tom.
  'curr_syn_gr_exam_eiken_2_comparison_advanced_2_001': 'No other as as',
  // Since Ken forgot his umbrella, he got soaked coming home.
  'curr_syn_gr_exam_eiken_2_conjunction_advanced_1_001': 'Since',
  // As Aya left last, she locked the classroom door.
  'curr_syn_gr_exam_eiken_2_conjunction_advanced_2_001': 'As',
  // We do enjoy your class, Ms. Sato.
  'curr_syn_gr_exam_eiken_2_emphasis_1_001': 'do enjoy',
  // I know it sounds strange, but I do trust him completely.
  'curr_syn_gr_exam_eiken_2_emphasis_2_001': 'do trust',
  // Students are not supposed to run in the hallway.
  'curr_syn_gr_exam_eiken_2_modal_obligation_2_001': 'are not supposed to',
  // Ken had been working for three hours when his computer crashed.
  'curr_syn_gr_exam_eiken_2_past_perfect_progressive_1_001': 'had been working when',
  // My mother had been cooking dinner for over an hour when the guests arrived early.
  'curr_syn_gr_exam_eiken_2_past_perfect_progressive_2_001': 'had been cooking when',
  // He was so tired that he fell asleep.
  'curr_syn_gr_3_so_1': 'so that',
  // It is important to study English every day.
  'curr_syn_gr_3_inf_1': 'It is to',
  // Let’s take a break, shall we?
  'curr_syn_gr_3_tag_1': 'Let’s shall we',
  // If I were a bird, I could fly.
  'curr_syn_gr_3_subj_1': 'If were could',
  // The girl standing over there is my sister.
  'curr_syn_gr_3_part_1': 'standing',
  // Finish your report by Friday.
  'curr_syn_gr_3_prep_2': 'by',
  // My mother let me go out.
  'curr_syn_gr_3_caus_1': 'let go',
  // This book is read by many people.
  'curr_syn_gr_3_pass_1': 'is read by',
  // I stayed home because it was raining.
  'curr_syn_gr_3_conj_1': 'because',
  // He gave me a present.
  'curr_syn_gr_3_svoo_1': 'gave',
  // Health is as important as money.
  'curr_syn_gr_3_comp_1': 'as as',
  // I have lived in Tokyo for ten years.
  'curr_syn_gr_3_perf_1': 'have lived for',
  // It has been snowing for three hours.
  'curr_syn_gr_3_perfprog_1': 'has been snowing for',
  // I don’t know who he is.
  'curr_syn_gr_3_indq_1': 'who he is',
  // I have a friend who lives in Canada.
  'curr_syn_gr_3_rel_1': 'who',
  // The situation made Ken play tennis.
  'curr_syn_gr_auto_3_bare_infinitive_001': 'made play',
  // The new tower is twice as tall as the old building.
  'curr_syn_gr_auto_3_comparison_001': 'twice as as',
  // I will call you when Ken plays tennis.
  'curr_syn_gr_auto_3_future_time_clause_001': 'when plays',
  // Do you know why Ken plays tennis?
  'curr_syn_gr_auto_3_indirect_question_001': 'why plays',
  // The student playing tennis is my neighbor.
  'curr_syn_gr_auto_3_participle_001': 'playing',
  // The classroom must be cleaned every Friday.
  'curr_syn_gr_auto_3_passive_modal_001': 'must be cleaned',
  // The classroom is cleaned by the students every Friday.
  'curr_syn_gr_auto_3_passive_present_001': 'is cleaned by',
  // Ken has just played tennis.
  'curr_syn_gr_auto_3_perfect_completion_001': 'has just played',
  // Ken has lived in this town for five years.
  'curr_syn_gr_auto_3_perfect_duration_001': 'has lived for',
  // Ken has played tennis once.
  'curr_syn_gr_auto_3_perfect_experience_001': 'has played once',
  // Ken has been playing tennis for an hour.
  'curr_syn_gr_auto_3_perfect_progressive_001': 'has been playing for',
  // This is the cake that Emi made yesterday.
  'curr_syn_gr_auto_3_relative_object_001': 'that',
  // I know a student who plays tennis.
  'curr_syn_gr_auto_3_relative_subject_001': 'who',
  // Ken was so tired that he could hardly walk yesterday.
  'curr_syn_gr_auto_3_so_that_001': 'so that',
  // If Ken had more time, he could play tennis.
  'curr_syn_gr_auto_3_subjunctive_001': 'If had could',
  // Ken made the room bright.
  'curr_syn_gr_auto_3_svoc_001': 'made bright',
  // Ken gave me a useful map yesterday.
  'curr_syn_gr_auto_3_svoo_001': 'gave',
  // Our teacher told Ken to play tennis.
  'curr_syn_gr_auto_3_tell_to_001': 'told to play',
  // Have you already finished it?
  'curr_syn_gr_3_perf_2': 'Have already finished',
  // Ken must return the library book by next Monday.
  'curr_syn_gr_exam_eiken_3_preposition_1_001': 'by',
  // Ken swam across the river to reach the other side.
  'curr_syn_gr_exam_eiken_3_preposition_2_001': 'across',
  // Ken is your classmate, isn’t he?
  'curr_syn_gr_exam_eiken_3_tag_question_1_001': 'isn’t he',
  // There are many books on the desk.
  'curr_syn_gr_4_there_1': 'There are',
  // There used to be a tree here.
  'curr_syn_gr_4_used_1': 'used to be',
  // I want to be a doctor.
  'curr_syn_gr_4_inf_1': 'want to be',
  // You are from Canada, aren’t you?
  'curr_syn_gr_4_tag_1': 'aren’t you',
  // I lost my pen, so I bought a new one.
  'curr_syn_gr_4_pron_2': 'one',
  // You must finish your homework first.
  'curr_syn_gr_4_modal_1': 'must',
  // He enjoys playing soccer.
  'curr_syn_gr_4_ger_1': 'enjoys playing',
  // What a beautiful view this is!
  'curr_syn_gr_4_excl_1': 'What a',
  // Call me when you arrive.
  'curr_syn_gr_4_conj_1': 'when',
  // It will rain tomorrow.
  'curr_syn_gr_4_future_1': 'will',
  // I don’t know how to get to the station.
  'curr_syn_gr_4_howto_1': 'how to get',
  // I went to Kyoto last week.
  'curr_syn_gr_4_past_1': 'went',
  // I was watching TV at nine.
  'curr_syn_gr_4_pastprog_1': 'was watching',
  // Tom is taller than Ken.
  'curr_syn_gr_4_comp_1': 'taller than',
  // We stayed inside because it was raining heavily.
  'curr_syn_gr_auto_4_conjunction_001': 'because',
  // What an exciting adventure this is!
  'curr_syn_gr_auto_4_exclamation_001': 'What an',
  // Emi enjoys playing tennis.
  'curr_syn_gr_auto_4_gerund_object_001': 'enjoys playing',
  // Please prepare carefully before playing tennis.
  'curr_syn_gr_auto_4_gerund_preposition_001': 'before playing',
  // Ken is going to play tennis tomorrow.
  'curr_syn_gr_auto_4_going_to_001': 'is going to play',
  // We want to play tennis next week.
  'curr_syn_gr_auto_4_infinitive_plan_001': 'want to play',
  // Ken joined the tennis club to practice every week.
  'curr_syn_gr_auto_4_infinitive_purpose_001': 'to practice',
  // According to the rule, you must play tennis.
  'curr_syn_gr_auto_4_modal_001': 'must play',
  // Ken played tennis yesterday.
  'curr_syn_gr_auto_4_past_001': 'played',
  // Ken was playing tennis at that time.
  'curr_syn_gr_auto_4_past_progressive_001': 'was playing',
  // Did Ken play tennis yesterday?
  'curr_syn_gr_auto_4_past_question_001': 'Did play',
  // Please tell me how to use this machine safely.
  'curr_syn_gr_auto_4_question_infinitive_001': 'how to use',
  // This is the most interesting book of the three.
  'curr_syn_gr_4_comp_2': 'the most interesting of',
  // Ken plays tennis after school, doesn’t he?
  'curr_syn_gr_auto_4_tag_001': 'doesn’t he',
  // There were 2 boxes on the shelf yesterday.
  'curr_syn_gr_auto_4_there_001': 'There were',
  // Ken will play tennis tomorrow.
  'curr_syn_gr_auto_4_will_001': 'will play',
  // Ken is as tall as his father.
  'curr_syn_gr_4_comp_6': 'as as',
  // I have to get up early tomorrow.
  'curr_syn_gr_4_have_to_1': 'have to',
  // I burned myself while cooking dinner.
  'curr_syn_gr_exam_eiken_4_pronoun_usage_1_001': 'myself',
  // It was snowing heavily this morning.
  'curr_syn_gr_exam_eiken_4_pronoun_usage_2_001': 'It',
  // Ken used to play tennis years ago.
  'curr_syn_gr_auto_4_used_to_001': 'used to play',
  // I am a student.
  'curr_syn_gr_5_be_1': 'am',
  // He plays tennis every day.
  'curr_syn_gr_5_verb_1': 'plays',
  // I have an apple.
  'curr_syn_gr_5_art_1': 'an',
  // The cat is under the table.
  'curr_syn_gr_5_prep_1': 'under',
  // She can swim very well.
  'curr_syn_gr_5_can_1': 'can swim',
  // I have three boxes.
  'curr_syn_gr_5_plural_1': 'boxes',
  // Be quiet, please.
  'curr_syn_gr_5_imp_1': 'Be',
  // These are my books.
  'curr_syn_gr_5_this_1': 'These',
  // He is watching TV now.
  'curr_syn_gr_5_prog_1': 'is watching',
  // When is your birthday?
  'curr_syn_gr_5_wh_1': 'When',
  // Ken wants to be an artist.
  'curr_syn_gr_auto_5_article_001': 'an',
  // My parents are ready for class.
  'curr_syn_gr_auto_5_be_plural_001': 'are',
  // Ken is ready for class.
  'curr_syn_gr_auto_5_be_singular_001': 'is',
  // Ken can play tennis after school.
  'curr_syn_gr_auto_5_can_001': 'can play',
  // Do your parents work on Saturdays?
  'curr_syn_gr_more_5_neg_01': 'Do',
  // Does she play the piano?
  'curr_syn_gr_5_neg_2': 'Does play',
  // There are 2 cardboard boxes on the shelf.
  'curr_syn_gr_auto_5_plural_001': 'boxes',
  // Ken is playing tennis right now.
  'curr_syn_gr_auto_5_progressive_001': 'is playing',
  // Ken plays tennis after school.
  'curr_syn_gr_auto_5_third_present_001': 'plays',
  // Our English lesson begins at seven o’clock.
  'curr_syn_gr_auto_5_time_preposition_001': 'at',
  // Where do you practice soccer after school?
  'curr_syn_gr_auto_5_wh_001': 'Where',
  // This is my new watch here.
  'curr_syn_gr_exam_eiken_5_demonstrative_1_001': 'This',
  // Is this bag yours, Mika?
  'curr_syn_gr_exam_eiken_5_demonstrative_2_001': 'this',
  // Open the window, please.
  'curr_syn_gr_exam_eiken_5_imperative_1_001': 'Open',
  // Wash your hands before dinner.
  'curr_syn_gr_exam_eiken_5_imperative_2_001': 'Wash',
  // I had the car repaired yesterday.
  'curr_syn_gr_auto_pre2_causative_have_001': 'had repaired',
  // The manager made Ken play tennis.
  'curr_syn_gr_auto_pre2_causative_make_001': 'made play',
  // Ken can not only play tennis after school but also call Grandma in the evening.
  'curr_syn_gr_auto_pre2_correlative_001': 'not only but also',
  // Ken looks forward to playing tennis after school.
  'curr_syn_gr_auto_pre2_gerund_idiom_001': 'looks forward to playing',
  // You had better play tennis today.
  'curr_syn_gr_auto_pre2_had_better_001': 'had better play',
  // I wonder whether Ken will play tennis after school.
  'curr_syn_gr_auto_pre2_indirect_whether_001': 'wonder whether',
  // It is important for every member to vote today.
  'curr_syn_gr_auto_pre2_it_for_of_001': 'It is for to',
  // The cake, which Emi made recently, attracted attention.
  'curr_syn_gr_auto_pre2_nonrestrictive_001': 'which',
  // The student playing tennis waved to us.
  'curr_syn_gr_auto_pre2_participle_001': 'playing',
  // Walking home, Emi found a coin.
  'curr_syn_gr_auto_pre2_participle_clause_001': 'Walking',
  // Ken would often play tennis years ago.
  'curr_syn_gr_auto_pre2_past_habit_001': 'would play',
  // Ken had played tennis before the meeting began.
  'curr_syn_gr_auto_pre2_past_perfect_001': 'had played before',
  // Ken has been playing tennis since 1 o’clock.
  'curr_syn_gr_auto_pre2_perfect_progressive_001': 'has been playing since',
  // This is the park in which children play safely.
  'curr_syn_gr_auto_pre2_preposition_relative_001': 'in which',
  // Ken joined the tennis club in order to practice every week.
  'curr_syn_gr_auto_pre2_purpose_001': 'in order to practice',
  // We have only a little time today, so let’s be careful.
  'curr_syn_gr_auto_pre2_quantity_001': 'a little',
  // Ken introduced himself at the meeting.
  'curr_syn_gr_auto_pre2_reflexive_001': 'himself',
  // I clearly remember the park where children play safely.
  'curr_syn_gr_auto_pre2_relative_adverb_001': 'where',
  // Please tell me what you need to play tennis today.
  'curr_syn_gr_auto_pre2_relative_what_001': 'what',
  // She was such an interesting artist that everyone listened carefully.
  'curr_syn_gr_auto_pre2_so_such_001': 'such an that',
  // If Ken were free today, he would play tennis.
  'curr_syn_gr_auto_pre2_subjunctive_001': 'If were would',
  // The more carefully you read, the better you understand the argument.
  'curr_syn_gr_auto_pre2_the_comparative_001': 'The more the better',
  // Ken is strong enough to carry the heavy box.
  'curr_syn_gr_auto_pre2_too_enough_001': 'enough to carry',
  // While Ken was cooking dinner, Aya set the table.
  'curr_syn_gr_exam_eiken_pre2_conjunction_1_001': 'While',
  // Ken always checks his backpack before he leaves for school.
  'curr_syn_gr_exam_eiken_pre2_conjunction_2_001': 'before',
  // I had difficulty hearing the speaker in the noisy room.
  'curr_syn_gr_exam_eiken_pre2_difficulty_gerund_001': 'had difficulty hearing',
  // Despite the sudden noise outside, Ken kept reading his book.
  'curr_syn_gr_exam_eiken_pre2_preposition_1_001': 'Despite',
  // Ken must finish the project by Thursday.
  'curr_syn_gr_exam_eiken_pre2_preposition_2_001': 'by',
  // Emi’s cap is small. She wants a bigger one.
  'curr_syn_gr_exam_eiken_pre2_pronoun_usage_1_001': 'one',
  // Mika’s phone case is broken. She needs a new one.
  'curr_syn_gr_exam_eiken_pre2_pronoun_usage_2_001': 'one',
  // I am used to getting up early.
  'curr_syn_gr_pre2_ger_5': 'am used to getting',
  // Ms. Sato is used to cooking dinner for a large family.
  'curr_syn_gr_exam_eiken_pre2_used_to_contrast_2_001': 'is used to cooking',
  // You had better see a doctor.
  'curr_syn_gr_pre2_better_1': 'had better see',
  // It is hard for me to wake up early.
  'curr_syn_gr_pre2_itto_1': 'It is for to',
  // It was such a hot day that we stayed inside.
  'curr_syn_gr_pre2_such_1': 'such a that',
  // This coffee is too hot to drink.
  'curr_syn_gr_pre2_too_1': 'too to',
  // I have two cats; one is white and the other is black.
  'curr_syn_gr_pre2_pron_3': 'one the other',
  // If I were rich, I would travel.
  'curr_syn_gr_pre2_subj_1': 'If were would',
  // My mother made me wash the dishes.
  'curr_syn_gr_pre2_caus_1': 'made wash',
  // She painted the wall herself.
  'curr_syn_gr_pre2_emph_x1': 'herself',
  // Look at the sleeping baby.
  'curr_syn_gr_pre2_part_1': 'sleeping',
  // Walking down the street, I met Tom.
  'curr_syn_gr_pre2_partc_1': 'Walking',
  // Please wait until I come back.
  'curr_syn_gr_pre2_prep_3': 'until',
  // This is the house in which he lives.
  'curr_syn_gr_pre2_prep_rel_1': 'in which',
  // I feel like cooking tonight.
  'curr_syn_gr_pre2_ger_6': 'feel like cooking',
  // Unless you hurry, you’ll miss the bus.
  'curr_syn_gr_pre2_unless_1': 'Unless',
  // He has little money, so he can’t buy it.
  'curr_syn_gr_pre2_quant_1': 'little',
  // The harder you study, the better you will be.
  'curr_syn_gr_pre2_thethe_1': 'The harder the better',
  // There being no objections, the committee revised the proposal yesterday.
  'curr_syn_gr_auto_pre1_absolute_participle_001': 'There being',
  // One of the reviews is expected to help the committee revise the proposal.
  'curr_syn_gr_auto_pre1_agreement_001': 'One of is',
  // The fact that the committee may revise the proposal deserves attention.
  'curr_syn_gr_auto_pre1_appositive_that_001': 'The fact that',
  // If the committee is to revise the proposal successfully, it needs more resources.
  'curr_syn_gr_auto_pre1_be_to_001': 'If is to revise',
  // This is a student who we believe can revise the proposal.
  'curr_syn_gr_auto_pre1_chain_relative_001': 'who',
  // The proposal is not so much expensive as impractical in practice.
  'curr_syn_gr_auto_pre1_comparison_001': 'not so much as',
  // Whatever method the committee chooses, it must revise the proposal.
  'curr_syn_gr_auto_pre1_compound_relative_001': 'Whatever',
  // However carefully the committee revises the proposal, some uncertainty remains.
  'curr_syn_gr_auto_pre1_concession_001': 'However',
  // Had the committee revised the proposal earlier, the outcome would have differed.
  'curr_syn_gr_auto_pre1_conditional_inversion_001': 'Had revised would have',
  // If necessary, the committee will revise the proposal again after consultation.
  'curr_syn_gr_auto_pre1_ellipsis_001': 'If necessary',
  // The committee indeed did revise the proposal.
  'curr_syn_gr_auto_pre1_emphasis_001': 'did revise',
  // The committee ought to have revised the proposal earlier.
  'curr_syn_gr_auto_pre1_modal_001': 'ought to have revised',
  // Never has the committee revised the proposal so quickly.
  'curr_syn_gr_auto_pre1_negative_inversion_001': 'Never has',
  // Only after the final review did the committee revise the proposal.
  'curr_syn_gr_auto_pre1_only_inversion_001': 'Only after did revise',
  // Generally speaking, the committee should revise the proposal.
  'curr_syn_gr_auto_pre1_participle_idiom_001': 'Generally speaking',
  // The committee denied having revised the proposal publicly.
  'curr_syn_gr_auto_pre1_reporting_verb_001': 'denied having revised',
  // In formal reasoning, a rumor is no more evidence than a guess is.
  'curr_syn_gr_auto_pre1_whale_001': 'no more than',
  // Ken wishes the committee had revised the proposal sooner.
  'curr_syn_gr_auto_pre1_wish_past_001': 'wishes had revised',
  // With the discussion continuing, the committee revised the proposal yesterday.
  'curr_syn_gr_auto_pre1_with_001': 'With continuing',
  // Feel free to order whatever you like from the menu tonight.
  'curr_syn_gr_exam_university_pre1_compound_relative_1_001': 'whatever',
  // The guide told us to bring whatever we needed for hiking.
  'curr_syn_gr_exam_university_pre1_compound_relative_2_001': 'whatever',
  // Much as I respect her, I cannot accept this proposal.
  'curr_syn_gr_more_pre1_conc_01': 'Much as',
  // The residents demanded that the council publish the safety report.
  'curr_syn_gr_exam_university_pre1_mandative_001': 'demanded that publish',
  // The assumption that remote work increases productivity is now questioned.
  'curr_syn_gr_exam_university_pre1_noun_clause_1_001': 'that',
  // The claim that the bridge could withstand an earthquake was confirmed.
  'curr_syn_gr_exam_university_pre1_noun_clause_2_001': 'that',
  // When I woke up, not a sound was to be heard.
  'curr_syn_gr_pre1_beto_1': 'was to be heard',
  // Whatever happens, I will support you.
  'curr_syn_gr_pre1_comp_1': 'Whatever',
  // Neither explanation is convincing.
  'curr_syn_gr_more_pre1_agree_01': 'Neither is',
  // He sat there with his eyes closed.
  'curr_syn_gr_pre1_with_x1': 'with closed',
  // I wish I could speak French.
  'curr_syn_gr_pre1_subj_1': 'wish could',
  // Never have I seen such a sight.
  'curr_syn_gr_pre1_inv_1': 'Never have',
  // Having been written in haste, the report had errors.
  'curr_syn_gr_pre1_part_2': 'Having been written',
  // You ought to have consulted us before changing the plan.
  'curr_syn_gr_more_pre1_modal_01': 'ought to have consulted',
  // There is no doubt that he is guilty.
  'curr_syn_gr_pre1_app_x1': 'There is no doubt that',
  // The fact that he lied shocked us.
  'curr_syn_gr_pre1_nounclause_1': 'The fact that',
  // It was not until noon that he woke up.
  'curr_syn_gr_pre1_emph_x1': 'It was not until that',
  // The sooner we leave, the better.
  'curr_syn_gr_more_pre1_compare_01': 'The sooner the better',
  // The weather being fine, we went hiking.
  'curr_syn_gr_pre1_part_1': 'being',
  // Call me if necessary.
  'curr_syn_gr_pre1_ellip_x1': 'if necessary',
  // Wherever you go, I will follow you.
  'curr_syn_gr_pre1_comp_x1': 'Wherever',
  // He told me to be careful.
  'curr_syn_gr_pre1_speech_1': 'told to be',
  // However rich he is, he is never happy.
  'curr_syn_gr_pre1_conc_1': 'However',
  // The man who I thought was honest lied.
  'curr_syn_gr_pre1_rel_2': 'who',
  // There being no objections, the research team verified the results yesterday.
  'curr_syn_gr_auto_pre1_absolute_participle_002': 'There being',
  // One of the reviews is expected to help the research team verify the results.
  'curr_syn_gr_auto_pre1_agreement_002': 'One of is',
  // The fact that the research team may verify the results deserves attention.
  'curr_syn_gr_auto_pre1_appositive_that_002': 'The fact that',
  // If the committee is to revise the proposal by the deadline, it needs more resources.
  'curr_syn_gr_auto_pre1_be_to_002': 'If is to revise',
  // This is a student who we believe can verify the results.
  'curr_syn_gr_auto_pre1_chain_relative_002': 'who',
  // The proposal is not so much expensive as impractical under current conditions.
  'curr_syn_gr_auto_pre1_comparison_002': 'not so much as',
  // Whatever method the research team chooses, it must verify the results.
  'curr_syn_gr_auto_pre1_compound_relative_002': 'Whatever',
  // However carefully the research team verifies the results, some uncertainty remains.
  'curr_syn_gr_auto_pre1_concession_002': 'However',
  // Had the committee revised the proposal more carefully, the outcome would have differed.
  'curr_syn_gr_auto_pre1_conditional_inversion_002': 'Had revised would have',
  // If necessary, the research team will verify the results again after consultation.
  'curr_syn_gr_auto_pre1_ellipsis_002': 'If necessary',
  // A number of experts have revised the proposal already.
  'curr_syn_gr_auto_1_agreement_number_001': 'A number of have',
  // A number of experts have revised the proposal independently.
  'curr_syn_gr_auto_1_agreement_number_002': 'A number of have',
  // A whale is no more a fish than a horse is.
  'curr_syn_gr_pre1_whale_1': 'is no more than is',
})
