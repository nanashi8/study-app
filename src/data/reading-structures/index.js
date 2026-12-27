// 長文の一文ごとの構造台帳。本文を1文ずつ読んで、主節の要素と、節・句の中の要素を
// 入れ子で書いた正解。画面の「文の要素」「構造図」「文型」「節・句の解説」はここから作る。
// 配列の順番は本文の文の順番と一致させる（検査で照合する）。

import p_5_lost_notebook from './p_5_lost_notebook.js'
import p_4_library_event from './p_4_library_event.js'
import p_3_school_garden from './p_3_school_garden.js'
import p_pre2_museum_volunteers from './p_pre2_museum_volunteers.js'
import p_pre2plus_repair_cafes from './p_pre2plus_repair_cafes.js'
import p_2_quiet_technology from './p_2_quiet_technology.js'
import p_pre1_resilient_cities from './p_pre1_resilient_cities.js'
import p_1_collective_memory from './p_1_collective_memory.js'
import p_5_school_open_day from './p_5_school_open_day.js'
import p_4_bicycle_safety from './p_4_bicycle_safety.js'
import p_3_lunch_food_waste from './p_3_lunch_food_waste.js'
import p_pre2_later_school_start from './p_pre2_later_school_start.js'
import p_pre2plus_city_bird_count from './p_pre2plus_city_bird_count.js'
import p_2_online_health_claims from './p_2_online_health_claims.js'
import p_pre1_cashless_inclusion from './p_pre1_cashless_inclusion.js'
import p_1_metric_fixation from './p_1_metric_fixation.js'
import p_5_weather_field_trip from './p_5_weather_field_trip.js'
import p_4_emergency_map from './p_4_emergency_map.js'
import p_3_multilingual_town_guide from './p_3_multilingual_town_guide.js'
import p_pre2_phone_free_focus from './p_pre2_phone_free_focus.js'
import p_pre2plus_clothing_second_life from './p_pre2plus_clothing_second_life.js'
import p_2_vertical_farming from './p_2_vertical_farming.js'
import p_pre1_dark_sky_policy from './p_pre1_dark_sky_policy.js'
import p_1_choice_architecture from './p_1_choice_architecture.js'
import p_5_hot_summer_school from './p_5_hot_summer_school.js'
import p_4_school_solar_roof from './p_4_school_solar_roof.js'
import p_3_ai_class_rules from './p_3_ai_class_rules.js'
import p_pre2_crowded_town_tourism from './p_pre2_crowded_town_tourism.js'
import p_pre2plus_rural_bus_future from './p_pre2plus_rural_bus_future.js'
import p_2_space_debris from './p_2_space_debris.js'
import p_pre1_ai_and_work from './p_pre1_ai_and_work.js'
import p_1_synthetic_media_trust from './p_1_synthetic_media_trust.js'
import p_pre2_pond_comeback from './p_pre2_pond_comeback.js'
import p_pre2_green_umbrella from './p_pre2_green_umbrella.js'
import p_2_river_day_messages from './p_2_river_day_messages.js'
import p_pre2plus_library_draft from './p_pre2plus_library_draft.js'
import p_pre2plus_homework_views from './p_pre2plus_homework_views.js'
import p_pre2_morning_market from './p_pre2_morning_market.js'
import p_2_injury_free_practice from './p_2_injury_free_practice.js'
import p_2_factory_museum from './p_2_factory_museum.js'
import p_pre2_school_radio from './p_pre2_school_radio.js'
import p_2_disaster_translators from './p_2_disaster_translators.js'
import p_ext_4000_generational_city from './p_ext_4000_generational_city.js'
import p_ext_3000_shared_watershed from './p_ext_3000_shared_watershed.js'
import p_ext_2000_customs_across_borders from './p_ext_2000_customs_across_borders.js'
import p_ext_1000_civic_decisions from './p_ext_1000_civic_decisions.js'

const PASSAGE_STRUCTURES = Object.freeze({
  p_5_lost_notebook,
  p_4_library_event,
  p_3_school_garden,
  p_pre2_museum_volunteers,
  p_pre2plus_repair_cafes,
  p_2_quiet_technology,
  p_pre1_resilient_cities,
  p_1_collective_memory,
  p_5_school_open_day,
  p_4_bicycle_safety,
  p_3_lunch_food_waste,
  p_pre2_later_school_start,
  p_pre2plus_city_bird_count,
  p_2_online_health_claims,
  p_pre1_cashless_inclusion,
  p_1_metric_fixation,
  p_5_weather_field_trip,
  p_4_emergency_map,
  p_3_multilingual_town_guide,
  p_pre2_phone_free_focus,
  p_pre2plus_clothing_second_life,
  p_2_vertical_farming,
  p_pre1_dark_sky_policy,
  p_1_choice_architecture,
  p_5_hot_summer_school,
  p_4_school_solar_roof,
  p_3_ai_class_rules,
  p_pre2_crowded_town_tourism,
  p_pre2plus_rural_bus_future,
  p_2_space_debris,
  p_pre1_ai_and_work,
  p_1_synthetic_media_trust,
  p_pre2_pond_comeback,
  p_pre2_green_umbrella,
  p_2_river_day_messages,
  p_pre2plus_library_draft,
  p_pre2plus_homework_views,
  p_pre2_morning_market,
  p_2_injury_free_practice,
  p_2_factory_museum,
  p_pre2_school_radio,
  p_2_disaster_translators,
  p_ext_4000_generational_city,
  p_ext_3000_shared_watershed,
  p_ext_2000_customs_across_borders,
  p_ext_1000_civic_decisions,
})

export const READING_SENTENCE_STRUCTURES = PASSAGE_STRUCTURES

export function readingSentenceStructureEntry(reviewId = '') {
  const [passageId, number] = `${reviewId}`.split('#')
  const entries = PASSAGE_STRUCTURES[passageId]
  if (!entries) return null
  return entries[Number(number) - 1] ?? null
}
