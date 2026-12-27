// 長文のジャンル名（文章の種類）：受験生が読む前に、読み方を切りかえる手がかりにする。
// 依頼: requests/2026-12-18-reading-entry-genre.json（一覧のカードに、タイトルとともにジャンル名と語数を出す）。
// 長文・名作は本文を読んで決めた（物語文・説明文・論説文・案内文など）。基礎長文は、作るときに決めた種類（kind）を使う。

export const READING_GENRES = Object.freeze(['物語文', '説明文', '論説文', '案内文', '手紙', 'Eメール', '小説', '童話', '随筆'])

// 基礎長文の種類（basic-reading/index.js の BASIC_READING_KINDS の鍵）→ ジャンル名。
const BASIC_KIND_GENRES = Object.freeze({
  story: '物語文',
  notice: '案内文',
  email: 'Eメール',
  letter: '手紙',
  explanation: '説明文',
  opinion: '論説文',
})

// 級別・時事・分野・語彙強化の長文と、名作の英語。
export const PASSAGE_GENRES = Object.freeze({
  p_5_lost_notebook: '物語文',
  p_4_library_event: '案内文',
  p_3_school_garden: '説明文',
  p_pre2_museum_volunteers: '論説文',
  p_pre2plus_repair_cafes: '論説文',
  p_2_quiet_technology: '論説文',
  p_pre1_resilient_cities: '論説文',
  p_1_collective_memory: '論説文',
  p_5_school_open_day: '案内文',
  p_4_bicycle_safety: '案内文',
  p_3_lunch_food_waste: '説明文',
  p_pre2_later_school_start: '論説文',
  p_pre2plus_city_bird_count: '論説文',
  p_2_online_health_claims: '論説文',
  p_pre1_cashless_inclusion: '論説文',
  p_1_metric_fixation: '論説文',
  p_5_weather_field_trip: '案内文',
  p_4_emergency_map: '説明文',
  p_3_multilingual_town_guide: '説明文',
  p_pre2_phone_free_focus: '論説文',
  p_pre2plus_clothing_second_life: '論説文',
  p_2_vertical_farming: '論説文',
  p_pre1_dark_sky_policy: '論説文',
  p_1_choice_architecture: '論説文',
  p_5_hot_summer_school: '説明文',
  p_4_school_solar_roof: '説明文',
  p_3_ai_class_rules: '説明文',
  p_pre2_crowded_town_tourism: '説明文',
  p_pre2plus_rural_bus_future: '説明文',
  p_2_space_debris: '論説文',
  p_pre1_ai_and_work: '論説文',
  p_1_synthetic_media_trust: '論説文',
  p_pre2_pond_comeback: '説明文',
  p_pre2_green_umbrella: '物語文',
  p_2_river_day_messages: '案内文',
  p_pre2plus_library_draft: '論説文',
  p_pre2plus_homework_views: '論説文',
  p_pre2_morning_market: '説明文',
  p_2_injury_free_practice: '説明文',
  p_2_factory_museum: '説明文',
  p_pre2_school_radio: '説明文',
  p_2_disaster_translators: '論説文',
  p_ext_1000_civic_decisions: '論説文',
  p_ext_2000_customs_across_borders: '論説文',
  p_ext_3000_shared_watershed: '論説文',
  p_ext_4000_generational_city: '論説文',
  // 名作の英語
  lit_en_moby_dick_water_gazers: '小説',
  lit_en_pride_prejudice_netherfield: '小説',
  lit_en_tale_two_cities_times: '小説',
  lit_en_alice_rabbit_hole: '小説',
  lit_en_happy_prince_statue: '童話',
  lit_en_gift_of_magi_opening: '小説',
  lit_en_ryecroft_spring: '随筆',
})

/** 長文・基礎長文・名作の英語のジャンル名。基礎長文は passage（kind を持つ）を渡す。 */
export function readingGenreFor(id, passage = null) {
  if (PASSAGE_GENRES[id]) return PASSAGE_GENRES[id]
  if (passage?.kind && BASIC_KIND_GENRES[passage.kind]) return BASIC_KIND_GENRES[passage.kind]
  return null
}
