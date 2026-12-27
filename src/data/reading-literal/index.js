// 英語の長文の直訳の台帳の目次（長文・作品の id → 本文の順の直訳）。形は src/lib/reading-literal.js。
import { literalUnits } from '../../lib/reading-literal.js'
import L_br2_aging_society from './br2_aging_society.js'
import L_br2_antibiotics from './br2_antibiotics.js'
import L_br2_community_bus from './br2_community_bus.js'
import L_br2_dolphins from './br2_dolphins.js'
import L_br2_false_news from './br2_false_news.js'
import L_br2_food_waste from './br2_food_waste.js'
import L_br2_four_day_week from './br2_four_day_week.js'
import L_br2_homework from './br2_homework.js'
import L_br2_renewable_energy from './br2_renewable_energy.js'
import L_br2_silk_mill from './br2_silk_mill.js'
import L_br3_basketball from './br3_basketball.js'
import L_br3_breakfast from './br3_breakfast.js'
import L_br3_christmas_australia from './br3_christmas_australia.js'
import L_br3_helen_keller from './br3_helen_keller.js'
import L_br3_homestay from './br3_homestay.js'
import L_br3_koalas from './br3_koalas.js'
import L_br3_letter_in_bag from './br3_letter_in_bag.js'
import L_br3_recycling from './br3_recycling.js'
import L_br3_river_clean_up from './br3_river_clean_up.js'
import L_br3_smartphones from './br3_smartphones.js'
import L_br4_autumn_event from './br4_autumn_event.js'
import L_br4_birthday_cake from './br4_birthday_cake.js'
import L_br4_elephants from './br4_elephants.js'
import L_br4_email_emma from './br4_email_emma.js'
import L_br4_helping_home from './br4_helping_home.js'
import L_br4_himeji_trip from './br4_himeji_trip.js'
import L_br4_my_uncle from './br4_my_uncle.js'
import L_br4_new_captain from './br4_new_captain.js'
import L_br4_piano from './br4_piano.js'
import L_br4_reading_club from './br4_reading_club.js'
import L_br5_big_game from './br5_big_game.js'
import L_br5_big_sale from './br5_big_sale.js'
import L_br5_card_for_lisa from './br5_card_for_lisa.js'
import L_br5_curry from './br5_curry.js'
import L_br5_family from './br5_family.js'
import L_br5_mr_sato from './br5_mr_sato.js'
import L_br5_penguins from './br5_penguins.js'
import L_br5_picnic_day from './br5_picnic_day.js'
import L_br5_school_day from './br5_school_day.js'
import L_br5_winter from './br5_winter.js'
import L_brp2_bees from './brp2_bees.js'
import L_brp2_community_cafe from './brp2_community_cafe.js'
import L_brp2_curry from './brp2_curry.js'
import L_brp2_online_classes from './brp2_online_classes.js'
import L_brp2_plastic from './brp2_plastic.js'
import L_brp2_robots from './brp2_robots.js'
import L_brp2_sleep from './brp2_sleep.js'
import L_brp2_tourism from './brp2_tourism.js'
import L_brp2_washi from './brp2_washi.js'
import L_brp2_work_experience from './brp2_work_experience.js'
import L_lit_en_alice_rabbit_hole from './lit_en_alice_rabbit_hole.js'
import L_lit_en_gift_of_magi_opening from './lit_en_gift_of_magi_opening.js'
import L_lit_en_ryecroft_spring from './lit_en_ryecroft_spring.js'
import L_lit_en_happy_prince_statue from './lit_en_happy_prince_statue.js'
import L_lit_en_moby_dick_water_gazers from './lit_en_moby_dick_water_gazers.js'
import L_lit_en_pride_prejudice_netherfield from './lit_en_pride_prejudice_netherfield.js'
import L_lit_en_tale_two_cities_times from './lit_en_tale_two_cities_times.js'
import L_p_1_choice_architecture from './p_1_choice_architecture.js'
import L_p_1_collective_memory from './p_1_collective_memory.js'
import L_p_1_metric_fixation from './p_1_metric_fixation.js'
import L_p_1_synthetic_media_trust from './p_1_synthetic_media_trust.js'
import L_p_2_disaster_translators from './p_2_disaster_translators.js'
import L_p_2_factory_museum from './p_2_factory_museum.js'
import L_p_2_injury_free_practice from './p_2_injury_free_practice.js'
import L_p_2_online_health_claims from './p_2_online_health_claims.js'
import L_p_2_quiet_technology from './p_2_quiet_technology.js'
import L_p_2_space_debris from './p_2_space_debris.js'
import L_p_2_vertical_farming from './p_2_vertical_farming.js'
import L_p_3_ai_class_rules from './p_3_ai_class_rules.js'
import L_p_3_lunch_food_waste from './p_3_lunch_food_waste.js'
import L_p_3_multilingual_town_guide from './p_3_multilingual_town_guide.js'
import L_p_3_school_garden from './p_3_school_garden.js'
import L_p_4_bicycle_safety from './p_4_bicycle_safety.js'
import L_p_4_emergency_map from './p_4_emergency_map.js'
import L_p_4_library_event from './p_4_library_event.js'
import L_p_4_school_solar_roof from './p_4_school_solar_roof.js'
import L_p_5_hot_summer_school from './p_5_hot_summer_school.js'
import L_p_5_lost_notebook from './p_5_lost_notebook.js'
import L_p_5_school_open_day from './p_5_school_open_day.js'
import L_p_5_weather_field_trip from './p_5_weather_field_trip.js'
import L_p_ext_1000_civic_decisions from './p_ext_1000_civic_decisions.js'
import L_p_ext_2000_customs_across_borders from './p_ext_2000_customs_across_borders.js'
import L_p_ext_3000_shared_watershed from './p_ext_3000_shared_watershed.js'
import L_p_ext_4000_generational_city from './p_ext_4000_generational_city.js'
import L_p_pre1_ai_and_work from './p_pre1_ai_and_work.js'
import L_p_pre1_cashless_inclusion from './p_pre1_cashless_inclusion.js'
import L_p_pre1_dark_sky_policy from './p_pre1_dark_sky_policy.js'
import L_p_pre1_resilient_cities from './p_pre1_resilient_cities.js'
import L_p_pre2_crowded_town_tourism from './p_pre2_crowded_town_tourism.js'
import L_p_pre2_later_school_start from './p_pre2_later_school_start.js'
import L_p_pre2_green_umbrella from './p_pre2_green_umbrella.js'
import L_p_2_river_day_messages from './p_2_river_day_messages.js'
import L_p_pre2plus_library_draft from './p_pre2plus_library_draft.js'
import L_p_pre2plus_homework_views from './p_pre2plus_homework_views.js'
import L_p_pre2_morning_market from './p_pre2_morning_market.js'
import L_p_pre2_museum_volunteers from './p_pre2_museum_volunteers.js'
import L_p_pre2_phone_free_focus from './p_pre2_phone_free_focus.js'
import L_p_pre2_pond_comeback from './p_pre2_pond_comeback.js'
import L_p_pre2_school_radio from './p_pre2_school_radio.js'
import L_p_pre2plus_city_bird_count from './p_pre2plus_city_bird_count.js'
import L_p_pre2plus_clothing_second_life from './p_pre2plus_clothing_second_life.js'
import L_p_pre2plus_repair_cafes from './p_pre2plus_repair_cafes.js'
import L_p_pre2plus_rural_bus_future from './p_pre2plus_rural_bus_future.js'

export const READING_LITERAL = Object.freeze({
  "br2_aging_society": L_br2_aging_society,
  "br2_antibiotics": L_br2_antibiotics,
  "br2_community_bus": L_br2_community_bus,
  "br2_dolphins": L_br2_dolphins,
  "br2_false_news": L_br2_false_news,
  "br2_food_waste": L_br2_food_waste,
  "br2_four_day_week": L_br2_four_day_week,
  "br2_homework": L_br2_homework,
  "br2_renewable_energy": L_br2_renewable_energy,
  "br2_silk_mill": L_br2_silk_mill,
  "br3_basketball": L_br3_basketball,
  "br3_breakfast": L_br3_breakfast,
  "br3_christmas_australia": L_br3_christmas_australia,
  "br3_helen_keller": L_br3_helen_keller,
  "br3_homestay": L_br3_homestay,
  "br3_koalas": L_br3_koalas,
  "br3_letter_in_bag": L_br3_letter_in_bag,
  "br3_recycling": L_br3_recycling,
  "br3_river_clean_up": L_br3_river_clean_up,
  "br3_smartphones": L_br3_smartphones,
  "br4_autumn_event": L_br4_autumn_event,
  "br4_birthday_cake": L_br4_birthday_cake,
  "br4_elephants": L_br4_elephants,
  "br4_email_emma": L_br4_email_emma,
  "br4_helping_home": L_br4_helping_home,
  "br4_himeji_trip": L_br4_himeji_trip,
  "br4_my_uncle": L_br4_my_uncle,
  "br4_new_captain": L_br4_new_captain,
  "br4_piano": L_br4_piano,
  "br4_reading_club": L_br4_reading_club,
  "br5_big_game": L_br5_big_game,
  "br5_big_sale": L_br5_big_sale,
  "br5_card_for_lisa": L_br5_card_for_lisa,
  "br5_curry": L_br5_curry,
  "br5_family": L_br5_family,
  "br5_mr_sato": L_br5_mr_sato,
  "br5_penguins": L_br5_penguins,
  "br5_picnic_day": L_br5_picnic_day,
  "br5_school_day": L_br5_school_day,
  "br5_winter": L_br5_winter,
  "brp2_bees": L_brp2_bees,
  "brp2_community_cafe": L_brp2_community_cafe,
  "brp2_curry": L_brp2_curry,
  "brp2_online_classes": L_brp2_online_classes,
  "brp2_plastic": L_brp2_plastic,
  "brp2_robots": L_brp2_robots,
  "brp2_sleep": L_brp2_sleep,
  "brp2_tourism": L_brp2_tourism,
  "brp2_washi": L_brp2_washi,
  "brp2_work_experience": L_brp2_work_experience,
  "lit_en_alice_rabbit_hole": L_lit_en_alice_rabbit_hole,
  "lit_en_gift_of_magi_opening": L_lit_en_gift_of_magi_opening,
  "lit_en_ryecroft_spring": L_lit_en_ryecroft_spring,
  "lit_en_happy_prince_statue": L_lit_en_happy_prince_statue,
  "lit_en_moby_dick_water_gazers": L_lit_en_moby_dick_water_gazers,
  "lit_en_pride_prejudice_netherfield": L_lit_en_pride_prejudice_netherfield,
  "lit_en_tale_two_cities_times": L_lit_en_tale_two_cities_times,
  "p_1_choice_architecture": L_p_1_choice_architecture,
  "p_1_collective_memory": L_p_1_collective_memory,
  "p_1_metric_fixation": L_p_1_metric_fixation,
  "p_1_synthetic_media_trust": L_p_1_synthetic_media_trust,
  "p_2_disaster_translators": L_p_2_disaster_translators,
  "p_2_factory_museum": L_p_2_factory_museum,
  "p_2_injury_free_practice": L_p_2_injury_free_practice,
  "p_2_online_health_claims": L_p_2_online_health_claims,
  "p_2_quiet_technology": L_p_2_quiet_technology,
  "p_2_space_debris": L_p_2_space_debris,
  "p_2_vertical_farming": L_p_2_vertical_farming,
  "p_3_ai_class_rules": L_p_3_ai_class_rules,
  "p_3_lunch_food_waste": L_p_3_lunch_food_waste,
  "p_3_multilingual_town_guide": L_p_3_multilingual_town_guide,
  "p_3_school_garden": L_p_3_school_garden,
  "p_4_bicycle_safety": L_p_4_bicycle_safety,
  "p_4_emergency_map": L_p_4_emergency_map,
  "p_4_library_event": L_p_4_library_event,
  "p_4_school_solar_roof": L_p_4_school_solar_roof,
  "p_5_hot_summer_school": L_p_5_hot_summer_school,
  "p_5_lost_notebook": L_p_5_lost_notebook,
  "p_5_school_open_day": L_p_5_school_open_day,
  "p_5_weather_field_trip": L_p_5_weather_field_trip,
  "p_ext_1000_civic_decisions": L_p_ext_1000_civic_decisions,
  "p_ext_2000_customs_across_borders": L_p_ext_2000_customs_across_borders,
  "p_ext_3000_shared_watershed": L_p_ext_3000_shared_watershed,
  "p_ext_4000_generational_city": L_p_ext_4000_generational_city,
  "p_pre1_ai_and_work": L_p_pre1_ai_and_work,
  "p_pre1_cashless_inclusion": L_p_pre1_cashless_inclusion,
  "p_pre1_dark_sky_policy": L_p_pre1_dark_sky_policy,
  "p_pre1_resilient_cities": L_p_pre1_resilient_cities,
  "p_pre2_crowded_town_tourism": L_p_pre2_crowded_town_tourism,
  "p_pre2_later_school_start": L_p_pre2_later_school_start,
  "p_pre2_green_umbrella": L_p_pre2_green_umbrella,
  "p_2_river_day_messages": L_p_2_river_day_messages,
  "p_pre2plus_library_draft": L_p_pre2plus_library_draft,
  "p_pre2plus_homework_views": L_p_pre2plus_homework_views,
  "p_pre2_morning_market": L_p_pre2_morning_market,
  "p_pre2_museum_volunteers": L_p_pre2_museum_volunteers,
  "p_pre2_phone_free_focus": L_p_pre2_phone_free_focus,
  "p_pre2_pond_comeback": L_p_pre2_pond_comeback,
  "p_pre2_school_radio": L_p_pre2_school_radio,
  "p_pre2plus_city_bird_count": L_p_pre2plus_city_bird_count,
  "p_pre2plus_clothing_second_life": L_p_pre2plus_clothing_second_life,
  "p_pre2plus_repair_cafes": L_p_pre2plus_repair_cafes,
  "p_pre2plus_rural_bus_future": L_p_pre2plus_rural_bus_future,
})

const CACHE = new Map()

// 長文・作品の index 番目の文の直訳を、本文から切り出した英語と直訳の並びにする。合わないときは空。
export function readingLiteralUnits(id, index, sentence) {
  const key = `${id}#${index}`
  if (CACHE.has(key)) return CACHE.get(key)
  const { units } = literalUnits(sentence, READING_LITERAL[id]?.[index])
  CACHE.set(key, units)
  return units
}
