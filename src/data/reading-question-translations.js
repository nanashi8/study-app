import { CORE_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-core.js'
import { CURRENT_AFFAIRS_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-current-affairs.js'
import { FIELD_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-fields.js'
import { EXAM_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-exam.js'
import { EXPANDED_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-expansion.js'
import { UNIVERSITY_READING_QUESTION_TRANSLATIONS } from './reading-question-translations-university.js'

const BASE_READING_QUESTION_TRANSLATIONS = {
  ...EXAM_READING_QUESTION_TRANSLATIONS,
  ...EXPANDED_READING_QUESTION_TRANSLATIONS,
  ...CURRENT_AFFAIRS_READING_QUESTION_TRANSLATIONS,
  ...FIELD_READING_QUESTION_TRANSLATIONS,
  ...CORE_READING_QUESTION_TRANSLATIONS,
}

// 大学入試の段は、前からある設問の和訳の後ろに、足した設問の和訳が続く（reading-questions.js と同じ並び）。
export const READING_QUESTION_TRANSLATIONS = Object.freeze(Object.fromEntries(
  Object.entries(BASE_READING_QUESTION_TRANSLATIONS).map(([passageId, items]) => [
    passageId,
    Object.freeze([...items, ...(UNIVERSITY_READING_QUESTION_TRANSLATIONS[passageId] ?? [])]),
  ]),
))

// 設問・選択肢の英語原文を人手で和訳確認した時点の fingerprint。
// 原文追加・順序変更・文言変更時に、和訳を再確認せず古い対応を流用させない。
export const READING_QUESTION_TRANSLATION_REVIEW_LEDGER = Object.freeze({
  p_pre2_green_umbrella: 'c13acee0',
  p_2_river_day_messages: '21ec6868',
  p_pre2plus_library_draft: '2f8466ef',
  p_pre2plus_homework_views: '97ce54ac',
  p_pre2_pond_comeback: 'cd5f78c5',
  p_pre2_morning_market: 'd8615d51',
  p_2_injury_free_practice: '864b0350',
  p_2_factory_museum: '0a3bbc19',
  p_pre2_school_radio: 'a3703efa',
  p_2_disaster_translators: '71bd7168',
  p_5_school_open_day: '164a7afc',
  p_4_bicycle_safety: '663caded',
  p_3_lunch_food_waste: '804bd5e8',
  p_pre2_later_school_start: '34fc106f',
  p_pre2plus_city_bird_count: 'd1ecb113',
  p_2_online_health_claims: '6a4b3976',
  p_pre1_cashless_inclusion: 'ca20f32f',
  p_1_metric_fixation: '1ad9d39c',
  p_5_weather_field_trip: 'f7cec5e5',
  p_4_emergency_map: 'd0c2b50d',
  p_3_multilingual_town_guide: '4126906a',
  p_pre2_phone_free_focus: '1fcf3f78',
  p_pre2plus_clothing_second_life: '426fae71',
  p_2_vertical_farming: 'dd2e5e4a',
  p_pre1_dark_sky_policy: '0e24b3e6',
  p_1_choice_architecture: 'c482dc75',
  p_5_hot_summer_school: 'f6cf3374',
  p_4_school_solar_roof: '4eff1db7',
  p_3_ai_class_rules: 'c047ffaf',
  p_pre2_crowded_town_tourism: '7cbdfdcb',
  p_pre2plus_rural_bus_future: 'f1d43e8f',
  p_2_space_debris: 'fa0712ee',
  p_pre1_ai_and_work: '0fc058c5',
  p_1_synthetic_media_trust: '81606deb',
  p_5_lost_notebook: '36832ee5',
  p_4_library_event: '094e3f1e',
  p_3_school_garden: '5b09770e',
  p_pre2_museum_volunteers: 'f1546335',
  p_pre2plus_repair_cafes: 'fc7026bd',
  p_2_quiet_technology: 'aebd3176',
  p_pre1_resilient_cities: '62f8fd25',
  p_1_collective_memory: '62096152',
})

export function enrichReadingQuestionWithJapanese(passageId, question, questionIndex) {
  const translated = READING_QUESTION_TRANSLATIONS[passageId]?.[questionIndex]
  const choiceTranslations = Object.fromEntries(
    question.choices.map((choice, choiceIndex) => [
      choice,
      translated?.choices?.[choiceIndex] ?? '',
    ]),
  )

  return Object.freeze({
    ...question,
    questionJa: translated?.question ?? '',
    choiceTranslations: Object.freeze(choiceTranslations),
    answerJa: choiceTranslations[question.answer] ?? '',
  })
}

export const readingChoiceTranslationFor = (question, choice) =>
  question?.choiceTranslations?.[choice] ?? ''
