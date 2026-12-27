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
  p_pre2_green_umbrella: '4bd479c3',
  p_2_river_day_messages: '4a3565d4',
  p_pre2plus_library_draft: '4dc7b07e',
  p_pre2plus_homework_views: 'fdd9e70d',
  p_pre2_pond_comeback: 'a4cec214',
  p_pre2_morning_market: 'be0e4d32',
  p_2_injury_free_practice: '53d3525e',
  p_2_factory_museum: '2d7e5df3',
  p_pre2_school_radio: 'a3703efa',
  p_2_disaster_translators: 'c9fee4e7',
  p_5_school_open_day: 'e17458f9',
  p_4_bicycle_safety: '372f7e7f',
  p_3_lunch_food_waste: '804bd5e8',
  p_pre2_later_school_start: '82a58c10',
  p_pre2plus_city_bird_count: '3d290308',
  p_2_online_health_claims: 'b537af73',
  p_pre1_cashless_inclusion: '43c120f0',
  p_1_metric_fixation: '8fa1ecbe',
  p_5_weather_field_trip: '15032ea5',
  p_4_emergency_map: 'd0c2b50d',
  p_3_multilingual_town_guide: '4126906a',
  p_pre2_phone_free_focus: 'b8a531f1',
  p_pre2plus_clothing_second_life: 'c3344db7',
  p_2_vertical_farming: 'dd2e5e4a',
  p_pre1_dark_sky_policy: '59c8561c',
  p_1_choice_architecture: '52d15ab2',
  p_5_hot_summer_school: '0b2dafa9',
  p_4_school_solar_roof: '9eb20bf8',
  p_3_ai_class_rules: '52d9ecec',
  p_pre2_crowded_town_tourism: '79135df2',
  p_pre2plus_rural_bus_future: '2092c173',
  p_2_space_debris: 'd1c9288f',
  p_pre1_ai_and_work: '2aa4c97d',
  p_1_synthetic_media_trust: 'f98c790c',
  p_5_lost_notebook: '8593e091',
  p_4_library_event: '834132f8',
  p_3_school_garden: '2dd1dccf',
  p_pre2_museum_volunteers: '5bb127c2',
  p_pre2plus_repair_cafes: '4ea3e24c',
  p_2_quiet_technology: '93573f83',
  p_pre1_resilient_cities: 'e7109bab',
  p_1_collective_memory: '44238554',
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
