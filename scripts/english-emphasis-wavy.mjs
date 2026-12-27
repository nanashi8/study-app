// 英語の長文の④文型で、強調表現・筆者の主張の文に引く波線の台帳を書き出す道具。
// 依頼: requests/2026-12-13-english-emphasis-wavy.json（2026-12-13 利用者「英語の強調表現にも、国語のように波線を付しなさい。」）
//   現代文の波線（requests/2026-12-11-gendai-discourse-marks.json、src/data/gendai/discourse-marks.js）と同じ決まりにする：
//   強調の言い方・筆者の主張の言い方がある文に、その文の始まり（文頭のつなぎの語の記号の後ろ）から文末まで波線を引く。
//   物語（小説・名作・物語の長文）の文は、筆者の主張ではないので引かない。
//
//   node scripts/english-emphasis-wavy.mjs          … 台帳を書き直す（判断はこのファイルの DEFAULTS と DECISIONS）
//   node scripts/english-emphasis-wavy.mjs --list   … 候補と、いまの判断を文ごとに出す（読み直すとき）
//
// 候補（EMPHASIS_CANDIDATES に当たった言い方）は、1か所ずつ文を読んで判断した。
// 言い方ごとのふつうの判断（DEFAULTS）に、文を読んで変えたもの（DECISIONS）を重ねる。DECISIONS の行は本文の1か所に当たる。
// 書き出すもの：
//   docs/audits/english-emphasis-wavy-ledger.json … 長文ごとの行「文番号:言い方(#その文で何個目):波(:波線の始まりの語)」「…:外:理由」
//   src/data/english-emphasis-wavy.js            … 波線を引く文（文の英字の並び → 波線の語の範囲 [始まり, 終わり]）。画面が読む
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LEDGER = fileURLToPath(new URL('../docs/audits/english-emphasis-wavy-ledger.json', import.meta.url))
const DATA = fileURLToPath(new URL('../src/data/english-emphasis-wavy.js', import.meta.url))

// 強調表現・筆者の主張の言い方の候補（小文字にした文の、語を空白でつないだ文字列に当てる）。
//   主張：must・should・ought to・have to・need to・It is important など、I think など、the point is など
//   強調：It is … that の強調構文・What … is・do＋動詞・indeed・in fact・above all・certainly など・never・the very・not … but・only
export const EMPHASIS_CANDIDATES = Object.freeze([
  ['must', /\bmust\b/g],
  ['should', /\bshould\b/g],
  ['ought to', /\bought to\b/g],
  ['have to', /\b(?:have|has|had) to\b/g],
  ['need to', /\bneeds? to\b/g],
  ['it is important', /\bit(?: is|['’]s| was| will be| would be| becomes| became)(?: (?:very|really|also|especially|so|more|most|equally|absolutely|still))? (?:important|essential|necessary|vital|crucial|clear|true|worth|time)\b/g],
  ['it is … that', /\bit (?:is|was) (?!(?:not |also |still )?(?:important|essential|necessary|vital|crucial|clear|true|possible|impossible|likely|unlikely|easy|hard|difficult|natural|said|thought|believed|known|worth|time|a good idea|no wonder|surprising|strange|common|rare|helpful|useful|better|best)\b)[^,;.!?]{1,60}? (?:that|who)\b/g],
  ['what … is', /^[“"]?what\b[^,;.!?]*? (?:is|was|are|were)\b/g],
  ['do＋動詞', null],
  ['indeed', /\bindeed\b/g],
  ['in fact', /\bin fact\b/g],
  ['above all', /\babove all\b/g],
  ['most importantly', /\b(?:most|more) importantly\b/g],
  ['certainly', /\b(?:certainly|surely|clearly|obviously|undoubtedly|truly)\b/g],
  ['no doubt', /\bno doubt\b/g],
  ['of course', /\bof course\b/g],
  ['really', /\breally\b/g],
  ['I think', /\b(?:i|we) (?:strongly |really |firmly |also |still )?(?:believe|think|argue|insist|suggest|recommend)\b/g],
  ['the point is', /\bthe (?:(?:main|real|key|important|central|basic|whole|first|second|final|true) )?(?:point|key|truth|lesson|answer|problem|question|issue|goal|aim|secret|reason) (?:is|was)\b/g],
  ['matters', /\bmatters?\b/g],
  ['never', /\bnever\b/g],
  ['the very', /\bthe very\b/g],
  ['not … but', /\bnot\b(?:(?!\bbut\b)[^.;!?]){1,80}?\bbut\b/g],
  ['only', /\bonly\b/g],
])

const norm = (t) => `${t}`.toLowerCase().replace(/[^a-z']/g, '')
export const letterKey = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')

// 1文の候補。[{ text（言い方の名前）, nth（その文で同じ言い方の何個目。1から）, word（始まりの語の番号） }]
//   words は discourseMarks(markup).words（構造台帳の語の並び）、roles は語ごとのいちばん内側の役割の節点
export function emphasisCandidates(words, roles = []) {
  const joined = words.map((word) => word.text.toLowerCase()).join(' ')
  const starts = []
  let at = 0
  for (const word of words) {
    starts.push(at)
    at += word.text.length + 1
  }
  const wordAt = (offset) => {
    let index = 0
    while (index + 1 < starts.length && starts[index + 1] <= offset) index += 1
    return index
  }
  const found = []
  for (const [name, re] of EMPHASIS_CANDIDATES) {
    if (name === 'do＋動詞') {
      // 強調の do：V の要素が do・does・did で始まり、後ろに動詞が続く（do not・did you などは入らない）
      words.forEach((word, index) => {
        const role = roles[index]
        if (!role || role.role !== 'V' || role.first !== index || role.last === index) return
        if (!/^(?:do|does|did)$/.test(norm(word.text))) return
        if (/^(?:not|n't|never)$/.test(norm(words[index + 1]?.text ?? ''))) return
        found.push({ text: name, word: index })
      })
      continue
    }
    for (const match of joined.matchAll(re)) found.push({ text: name, word: wordAt(match.index + (match[0].match(/^\W*/)?.[0].length ?? 0)) })
  }
  found.sort((a, b) => a.word - b.word || a.text.localeCompare(b.text))
  const seen = new Map()
  return found.map((item) => {
    const nth = (seen.get(item.text) ?? 0) + 1
    seen.set(item.text, nth)
    return { ...item, nth }
  })
}

// 物語の文章（筆者の主張ではない）。名作の英語・基礎長文の物語・物語の受験長文。
const STORY = '外:物語の文で、筆者の主張ではない'
const QUESTION = '外:問いかけの文で、言い切った強調・主張ではない'
export function isStoryText(text) {
  if (text.kind === 'literature') return true
  if (text.kind === 'basic') return text.passage.kind === 'story'
  if (text.kind === 'passage') return /物語/.test(text.passage.theme ?? '')
  return false
}

const DEFAULTS = {
  'must': '波', 'should': '波', 'ought to': '波', 'have to': '波', 'need to': '波', 'it is important': '波',
  'it is … that': '波', 'what … is': '波', 'do＋動詞': '波', 'indeed': '波', 'in fact': '波', 'above all': '波',
  'most importantly': '波', 'certainly': '波', 'no doubt': '波', 'of course': '波', 'really': '波', 'I think': '波',
  'the point is': '波', 'matters': '波', 'never': '波', 'the very': '波', 'not … but': '波', 'only': '波',
}

// 付けない理由（文を読んで、言い方の働きで分けた）
const NOTICE = '外:お知らせ・案内・決まりの中身を伝える言い方で、筆者の主張ではない'
const FACT = '外:事実・場面の説明（〜しなければならない事情・必要の事実）で、筆者の主張ではない'
const LIMIT = '外:範囲を限る only（〜だけ）で、強調・主張ではない'
const OTHERS = '外:ほかの人の考え・言ったことの紹介（argue・say など）で、筆者の主張ではない'
const BUT_CLAUSE = '外:not の文と逆接の but の文が並ぶだけで、not A but B の強調の形ではない'
const NOT_ONLY = '外:not only A but (also) B など、2つを並べる言い方で、強調・主張ではない'
const MANNER = '外:様子を言う副詞（はっきりと・目立って など）で、強調ではない'
const IN_QUESTION = '外:問い・疑問詞の節（whether・which・how・who など）の中の言い方で、言い切った主張ではない'
const EXPLAIN = '外:理由・問題の中身を説明する文（The reason is・Part of the problem is）で、強調・主張ではない'
const NOT_CLEFT = '外:It is … that の強調構文ではない（it が前の語句を指す・形式主語・関係詞の that）'
const CONCESSION = '外:譲歩（後の but で打ち消す前置き）で、強調・主張ではない'
const FACT_NEVER = '外:事実を言う否定（never＝一度も〜ない）で、強調・主張ではない'
const THE_VERY = '外:the very（まさにその・まったく同じ・とても）で語を強めるだけの言い方で、筆者の主張の強調ではない'
const DEGREE = '外:very … indeed（とても）と様子の度合いを強めるだけで、筆者の主張ではない'
const NOUN_MATTER = '外:名詞の matter（ことがら・問題）で、「大切だ」の matter ではない'
const NO_MATTER = '外:no matter（どんな〜でも）の matter で、「大切だ」の matter ではない'
const WORD_INTENSIFIER = '外:語の意味を強める副詞（本当に・とても）で、文の強調・主張の印ではない'
const IN_FACT_EVIDENCE = '外:裏づけの事実を出す in fact（実際）で、筆者の主張ではない'
const GUESS = '外:推し量り（〜だろうと思う）の I think で、筆者の主張ではない'
const INSTRUCTION = '外:問題の指示（答え方の決まり）で、筆者の主張ではない'
// 2026-12-13「その表現が筆者の主張やキーセンテンスでなければ、ただの並びとして波線は付与しない」（requests/2026-12-13-key-sentence-red.json）
const CHAT = '外:会話の発言で、文章の筆者の主張ではない'

// 文を読んで、ふつうの判断から変えたもの。「長文id 文番号:言い方(#何個目)」→ 波（:波線の始まりの語）・外:理由
const DECISIONS = {
  // 2026-12-27 に足した級別の長文4本（requests/2026-12-27-university-exam-gaps.json）
  'p_pre2_green_umbrella 13:not … but': STORY,
  'p_pre2_green_umbrella 14:never': STORY,
  'p_pre2_green_umbrella 15:only': STORY,
  'p_2_river_day_messages 4:must': NOTICE,
  'p_2_river_day_messages 7:must': NOTICE,
  'p_2_river_day_messages 11:only': LIMIT,
  'p_2_river_day_messages 12:must': OTHERS,
  'p_2_river_day_messages 19:should': OTHERS,
  'p_2_river_day_messages 28:should': NOTICE,
  'p_pre2plus_library_draft 9:have to': FACT,
  'p_pre2plus_library_draft 17:only': LIMIT,
  'p_pre2plus_homework_views 1:should': IN_QUESTION,
  'p_pre2plus_homework_views 8:really': WORD_INTENSIFIER,
  'p_pre2plus_homework_views 14:must': OTHERS,
  'p_pre2plus_homework_views 16:matters': OTHERS,
  'p_pre2plus_homework_views 23:should': IN_QUESTION,
  'wt_3_tour_choice 4:it is important': CHAT,
  'wt_3_packages 47:should': CHAT,
  'p_4_library_event 7:need to': NOTICE,
  'p_4_library_event 8:should': NOTICE,
  'p_4_library_event 10:not … but': BUT_CLAUSE,
  'p_4_library_event 10:have to': NOTICE,
  'p_4_library_event 10:should': NOTICE,
  'p_3_school_garden 3:have to': FACT,
  'p_pre2_museum_volunteers 6:must': FACT,
  'p_pre2plus_repair_cafes 2:only': LIMIT,
  'p_pre2plus_repair_cafes 16:only': LIMIT,
  'p_pre2plus_repair_cafes 19:must': FACT,
  'p_pre2plus_repair_cafes 21:should': OTHERS,
  'p_2_quiet_technology 5:not … but': BUT_CLAUSE,
  'p_2_quiet_technology 11:must': '波:cities',
  'p_2_quiet_technology 13:certainly': MANNER,
  'p_2_quiet_technology 15:only': LIMIT,
  'p_pre1_resilient_cities 1:have to': FACT,
  'p_pre1_resilient_cities 13:not … but': NOT_ONLY,
  'p_pre1_resilient_cities 13:only': NOT_ONLY,
  'p_pre1_resilient_cities 16:should': IN_QUESTION,
  'p_pre1_resilient_cities 25:only': LIMIT,
  'p_1_collective_memory 4:the point is': EXPLAIN,
  'p_1_collective_memory 4:not … but': NOT_ONLY,
  'p_1_collective_memory 4:only': NOT_ONLY,
  'p_1_collective_memory 20:must': '外:理由の説明（since の節）の中で、どの記録館にも起きる必要の事実を言う must で、筆者の主張ではない',
  'p_1_collective_memory 43:only': LIMIT,
  'p_4_bicycle_safety 4:should': NOTICE,
  'p_4_bicycle_safety 6:must': NOTICE,
  'p_4_bicycle_safety 12:should': NOTICE,
  'p_3_lunch_food_waste 2:have to': FACT,
  'p_3_lunch_food_waste 12:have to': FACT,
  'p_pre2_later_school_start 3:must': FACT,
  'p_2_online_health_claims 19:not … but': BUT_CLAUSE,
  'p_2_online_health_claims 19:should': '波:readers',
  'p_pre1_cashless_inclusion 14:only': LIMIT,
  'p_pre1_cashless_inclusion 18:not … but': BUT_CLAUSE,
  'p_pre1_cashless_inclusion 20:must': OTHERS,
  'p_pre1_cashless_inclusion 22:certainly': MANNER,
  'p_pre1_cashless_inclusion 23:only': NOT_ONLY,
  'p_1_metric_fixation 15:should': OTHERS,
  'p_1_metric_fixation 30:not … but': NOT_ONLY,
  'p_1_metric_fixation 30:only': NOT_ONLY,
  'p_1_metric_fixation 43:it is … that': NOT_CLEFT,
  'p_3_multilingual_town_guide 14:only': LIMIT,
  'p_pre2_phone_free_focus 10:only': LIMIT,
  'p_pre2plus_clothing_second_life 9:need to': FACT,
  'p_pre2plus_clothing_second_life 13:certainly': MANNER,
  'p_pre2plus_clothing_second_life 14:certainly': IN_QUESTION,
  'p_pre2plus_clothing_second_life 19:have to': FACT,
  'p_pre2plus_clothing_second_life 24:only': LIMIT,
  'p_2_vertical_farming 14:must': FACT,
  'p_2_vertical_farming 17:must': FACT,
  'p_pre1_dark_sky_policy 13:should': IN_QUESTION,
  'p_pre1_dark_sky_policy 14:should': IN_QUESTION,
  'p_pre1_dark_sky_policy 14:should#2': IN_QUESTION,
  'p_pre1_dark_sky_policy 23:certainly': MANNER,
  'p_pre1_dark_sky_policy 29:only': LIMIT,
  'p_1_choice_architecture 1:only': LIMIT,
  'p_1_choice_architecture 4:must': FACT,
  'p_1_choice_architecture 6:must': FACT,
  'p_1_choice_architecture 15:should': IN_QUESTION,
  'p_1_choice_architecture 20:must': FACT,
  'p_1_choice_architecture 20:must#2': FACT,
  'p_1_choice_architecture 21:should': OTHERS,
  'p_1_choice_architecture 25:matters': CONCESSION,
  'p_1_choice_architecture 35:must': '波:evaluation',
  'p_1_choice_architecture 35:only': LIMIT,
  'p_1_choice_architecture 42:not … but': BUT_CLAUSE,
  'p_1_choice_architecture 42:should': '波:they',
  'p_1_choice_architecture 44:not … but': NOT_ONLY,
  'p_1_choice_architecture 44:only': NOT_ONLY,
  'p_3_ai_class_rules 17:must': NOTICE,
  'p_3_ai_class_rules 18:must': NOTICE,
  'p_pre2_crowded_town_tourism 8:certainly': MANNER,
  'p_pre2_crowded_town_tourism 13:only': LIMIT,
  'p_pre2_crowded_town_tourism 24:must': OTHERS,
  'p_pre2plus_rural_bus_future 1:only': LIMIT,
  'p_pre2plus_rural_bus_future 6:have to': FACT,
  'p_pre2plus_rural_bus_future 13:only': LIMIT,
  'p_2_space_debris 9:must': FACT,
  'p_2_space_debris 16:should': OTHERS,
  'p_pre1_ai_and_work 11:only': LIMIT,
  'p_pre1_ai_and_work 31:only': LIMIT,
  'p_1_synthetic_media_trust 13:never': FACT_NEVER,
  'p_1_synthetic_media_trust 38:must': IN_QUESTION,
  'p_ext_1000_civic_decisions 2:only': LIMIT,
  'p_ext_1000_civic_decisions 10:certainly': MANNER,
  'p_ext_1000_civic_decisions 18:must': NOTICE,
  'p_ext_1000_civic_decisions 24:not … but': NOT_ONLY,
  'p_ext_1000_civic_decisions 24:only': NOT_ONLY,
  'p_ext_1000_civic_decisions 24:must': IN_QUESTION,
  'p_ext_1000_civic_decisions 45:matters': CONCESSION,
  'p_ext_1000_civic_decisions 56:never': FACT_NEVER,
  'p_ext_2000_customs_across_borders 2:must': IN_QUESTION,
  'p_ext_2000_customs_across_borders 17:it is … that': NOT_CLEFT,
  'p_ext_2000_customs_across_borders 23:never': FACT_NEVER,
  'p_ext_2000_customs_across_borders 30:certainly': MANNER,
  'p_ext_2000_customs_across_borders 53:never': FACT_NEVER,
  'p_ext_2000_customs_across_borders 58:the very': THE_VERY,
  'p_ext_2000_customs_across_borders 64:certainly': MANNER,
  'p_ext_2000_customs_across_borders 68:should': IN_QUESTION,
  'p_ext_2000_customs_across_borders 70:have to': FACT,
  'p_ext_2000_customs_across_borders 77:only': LIMIT,
  'p_ext_2000_customs_across_borders 80:the very': THE_VERY,
  'p_ext_2000_customs_across_borders 98:have to': IN_QUESTION,
  'p_ext_2000_customs_across_borders 104:it is … that': NOT_CLEFT,
  'p_ext_2000_customs_across_borders 107:it is … that': NOT_CLEFT,
  'p_ext_3000_shared_watershed 19:only': LIMIT,
  'p_ext_3000_shared_watershed 19:must': FACT,
  'p_ext_3000_shared_watershed 26:only': LIMIT,
  'p_ext_3000_shared_watershed 32:only': LIMIT,
  'p_ext_3000_shared_watershed 42:have to': IN_QUESTION,
  'p_ext_3000_shared_watershed 50:the very': THE_VERY,
  'p_ext_3000_shared_watershed 52:certainly': MANNER,
  'p_ext_3000_shared_watershed 52:the very': THE_VERY,
  'p_ext_3000_shared_watershed 56:never': FACT_NEVER,
  'p_ext_3000_shared_watershed 57:never': FACT_NEVER,
  'p_ext_3000_shared_watershed 58:do＋動詞': '波:it',
  'p_ext_3000_shared_watershed 65:certainly': MANNER,
  'p_ext_3000_shared_watershed 78:only': LIMIT,
  'p_ext_3000_shared_watershed 78:never': FACT_NEVER,
  'p_ext_3000_shared_watershed 88:it is … that': NOT_CLEFT,
  'p_ext_3000_shared_watershed 96:the very': THE_VERY,
  'p_ext_3000_shared_watershed 98:it is … that': NOT_CLEFT,
  'p_ext_3000_shared_watershed 98:only': LIMIT,
  'p_ext_3000_shared_watershed 114:the very': THE_VERY,
  'p_ext_3000_shared_watershed 116:only': LIMIT,
  'p_ext_3000_shared_watershed 126:only': LIMIT,
  'p_ext_3000_shared_watershed 127:it is … that': NOT_CLEFT,
  'p_ext_3000_shared_watershed 127:only': LIMIT,
  'p_ext_3000_shared_watershed 134:only': LIMIT,
  'p_ext_3000_shared_watershed 135:have to': IN_QUESTION,
  'p_ext_3000_shared_watershed 136:the very': THE_VERY,
  'p_ext_3000_shared_watershed 136:only': LIMIT,
  'p_ext_3000_shared_watershed 139:have to': FACT,
  'p_ext_3000_shared_watershed 147:only': LIMIT,
  'p_ext_3000_shared_watershed 148:only': LIMIT,
  'p_ext_3000_shared_watershed 156:only': LIMIT,
  'p_ext_4000_generational_city 6:indeed': DEGREE,
  'p_ext_4000_generational_city 8:the very': THE_VERY,
  'p_ext_4000_generational_city 11:only': LIMIT,
  'p_ext_4000_generational_city 14:should': FACT,
  'p_ext_4000_generational_city 14:only': LIMIT,
  'p_ext_4000_generational_city 15:the very': THE_VERY,
  'p_ext_4000_generational_city 19:not … but': BUT_CLAUSE,
  'p_ext_4000_generational_city 19:do＋動詞': '波:it',
  'p_ext_4000_generational_city 34:have to': FACT,
  'p_ext_4000_generational_city 36:have to': FACT,
  'p_ext_4000_generational_city 42:only': LIMIT,
  'p_ext_4000_generational_city 45:it is … that': NOT_CLEFT,
  'p_ext_4000_generational_city 47:only': LIMIT,
  'p_ext_4000_generational_city 52:should': '波:it',
  'p_ext_4000_generational_city 56:certainly': IN_QUESTION,
  'p_ext_4000_generational_city 58:only': LIMIT,
  'p_ext_4000_generational_city 59:the very': THE_VERY,
  'p_ext_4000_generational_city 61:the very': THE_VERY,
  'p_ext_4000_generational_city 75:never': FACT_NEVER,
  'p_ext_4000_generational_city 78:have to': FACT,
  'p_ext_4000_generational_city 81:it is … that': NOT_CLEFT,
  'p_ext_4000_generational_city 81:the very': THE_VERY,
  'p_ext_4000_generational_city 81:have to': FACT,
  'p_ext_4000_generational_city 82:indeed': DEGREE,
  'p_ext_4000_generational_city 83:only': LIMIT,
  'p_ext_4000_generational_city 86:it is … that': NOT_CLEFT,
  'p_ext_4000_generational_city 92:the very': THE_VERY,
  'p_ext_4000_generational_city 95:indeed': DEGREE,
  'p_ext_4000_generational_city 120:matters': NOUN_MATTER,
  'p_ext_4000_generational_city 131:only': LIMIT,
  'p_ext_4000_generational_city 132:not … but': BUT_CLAUSE,
  'p_ext_4000_generational_city 139:never': FACT_NEVER,
  'p_ext_4000_generational_city 143:the very': THE_VERY,
  'p_ext_4000_generational_city 149:the very': THE_VERY,
  'p_ext_4000_generational_city 149:the very#2': THE_VERY,
  'p_ext_4000_generational_city 150:never': FACT_NEVER,
  'p_ext_4000_generational_city 155:only': LIMIT,
  'p_ext_4000_generational_city 156:only': LIMIT,
  'p_ext_4000_generational_city 160:never': FACT_NEVER,
  'p_ext_4000_generational_city 160:only': LIMIT,
  'p_ext_4000_generational_city 176:matters': NOUN_MATTER,
  'p_ext_4000_generational_city 183:never': FACT_NEVER,
  'p_ext_4000_generational_city 189:certainly': MANNER,
  'p_ext_4000_generational_city 194:only': LIMIT,
  'br5_big_sale 4:only': NOTICE,
  'br4_email_emma 6:should': IN_QUESTION,
  'br4_reading_club 9:must': NOTICE,
  'br4_my_uncle 7:really': WORD_INTENSIFIER,
  'br3_river_clean_up 8:have to': NOTICE,
  'br3_river_clean_up 10:must': NOTICE,
  'br3_koalas 1:only': LIMIT,
  'br3_koalas 4:only': LIMIT,
  'br3_koalas 7:need to': FACT,
  'br3_recycling 2:really': OTHERS,
  'br3_basketball 7:only': LIMIT,
  'br3_basketball 8:have to': FACT,
  'br3_basketball 12:it is … that': NOT_CLEFT,
  'brp2_work_experience 9:must': NOTICE,
  'brp2_robots 1:only': LIMIT,
  'brp2_sleep 13:in fact': IN_FACT_EVIDENCE,
  'brp2_bees 10:not … but': BUT_CLAUSE,
  'brp2_curry 14:it is … that': NOT_CLEFT,
  'brp2_online_classes 2:should': OTHERS,
  'br2_renewable_energy 4:never': FACT_NEVER,
  'br2_renewable_energy 8:must': FACT,
  'br2_antibiotics 11:only': LIMIT,
  'br2_false_news 5:should': OTHERS,
  'br2_false_news 14:only': LIMIT,
  'br2_homework 3:really': IN_QUESTION,
  'br2_homework 6:should': '波:I',
  'br2_homework 12:not … but': BUT_CLAUSE,
  'br2_homework 12:it is important': '波:it',
  'br2_aging_society 6:must': FACT,
  'br2_aging_society 14:only': NOT_ONLY,
  'br2_four_day_week 11:need to': FACT,
  'br2_four_day_week 13:matters': NO_MATTER,
  'br2_food_waste 6:only': NOT_ONLY,
  'br2_food_waste 10:only': LIMIT,
  'br2_food_waste 14:not … but': NOT_ONLY,
  'br2_food_waste 14:only': NOT_ONLY,
  'wt_5_important_thing 6:never': FACT_NEVER,
  'wt_5_local_food 6:only': LIMIT,
  'wt_5_local_food 8:it is important': '外:it is true（それは本当だった）と事実を確かめる言い方で、強調・主張ではない',
  'wt_5_local_food 23:have to': FACT,
  'wt_5_local_food 25:only': LIMIT,
  'wt_4_festival_ad 2:it is … that': NOT_CLEFT,
  'wt_4_festival_ad 6:really': WORD_INTENSIFIER,
  'wt_4_festival_ad 13:really': WORD_INTENSIFIER,
  'wt_3_tour_choice 6:need to': NOTICE,
  'wt_3_tour_choice 18:only': LIMIT,
  'wt_3_tour_choice 37:need to': CHAT,
  'wt_3_washi 8:must': '波:we',
  'wt_3_packages 15:have to': FACT,
  'wt_3_packages 18:I think': GUESS,
  'wt_3_packages 29:only': LIMIT,
  'wt_3_packages 29:need to': FACT,
  'wt_3_packages 29:I think': GUESS,
  'wt_3_packages 46:must': FACT,
  'wt_3_packages 49:should': IN_QUESTION,
  'wt_pre2_sustainable_travel 11:must': FACT,
  'wt_pre2_sustainable_travel 18:only': LIMIT,
  'wt_pre2_alcohol_guideline 8:in fact': IN_FACT_EVIDENCE,
  'wt_pre2_alcohol_guideline 8:really': WORD_INTENSIFIER,
  'wt_pre2_alcohol_guideline 12:should': OTHERS,
  'wt_pre2_alcohol_guideline 15:the point is': EXPLAIN,
  'wt_pre2_alcohol_guideline 18:really': WORD_INTENSIFIER,
  'wt_pre1_interesting_lesson 6:certainly': INSTRUCTION,
  'wt_pre1_interesting_lesson 6:never': FACT_NEVER,
  'wt_1_young_politics 2:have to': FACT,
  'wt_1_business_npo 4:only': INSTRUCTION,
  'wt_pre2_technology_japan 11:only': LIMIT,
  'wt_pre2_technology_japan 12:certainly': MANNER,
}

// 波線の範囲を、文を読んで縮めたもの（「長文id 文番号」→「始まりの語~終わりの語」。空ならふつうの始まり・文末）。
// 2026-12-13 の確認への答え「並びの部分は外す」：主張・キーセンテンスの文の中でも、調べる・問う中身として whether（〜かどうか）や
// 疑問詞の節（how・what・who など）を並べるだけの部分には引かない（requests/2026-12-13-key-sentence-red.json）。
// 疑問詞の節そのものが主張の中身のとき（It is where light is needed, …・not by how …, but by whether …）は縮めない。
const RANGES = {
  'p_2_quiet_technology 11': '~consider',
  'p_2_quiet_technology 13': '~clearly',
  'p_2_quiet_technology 16': '~ask',
  'p_pre1_resilient_cities 13': '~examine',
  'p_2_online_health_claims 3': '~show',
  'p_2_online_health_claims 4': '~asks',
  'p_2_online_health_claims 7': '~examine',
  'p_2_online_health_claims 19': 'readers~check',
  'p_1_collective_memory 19': '~ask',
  'p_1_collective_memory 29': '~learn',
  'p_1_metric_fixation 28': '~examine',
  'p_1_metric_fixation 46': '~reveal',
  'p_pre1_dark_sky_policy 20': '~learn',
  'p_1_choice_architecture 22': '~settle',
  'p_pre1_ai_and_work 42': '~ask',
  'br2_false_news 8': '~check',
  'p_ext_2000_customs_across_borders 54': '~asking',
  'p_ext_4000_generational_city 44': '~name',
  'p_ext_4000_generational_city 52': '~asking',
  'p_ext_4000_generational_city 108': '~knowing',
  'p_ext_3000_shared_watershed 157': '~see',
  'wt_3_tour_choice 32': '~understand',
  'p_pre2plus_rural_bus_future 25': 'will~',
}

export async function buildLedger() {
  const { discourseMarks, parseMarkup, flattenWords, innermostRole } = await import('../src/lib/discourse-markers.js')
  const { englishReadingTextsWithAnalyses } = await import('./lib/english-reading-sentences.mjs')
  const texts = await englishReadingTextsWithAnalyses()
  const { ENGLISH_KEY_SENTENCES } = await import(`../src/data/key-sentences.js?${Date.now()}`)
  const findWord = (words, spec, key) => {
    const [word, nth = '1'] = spec.split('#')
    let seen = 0
    const at = words.findIndex((item) => norm(item.text) === norm(word) && ++seen === Number(nth))
    if (at < 0) throw new Error(`${key} の波線の範囲の語 ${spec} が文にない`)
    return at
  }
  const usedRanges = new Set()
  let keyWaves = 0
  const ledger = {}
  const wavy = {}
  const used = new Set()
  const listing = []
  let candidates = 0
  for (const text of texts) {
    const rows = []
    text.sentences.forEach((sentence, index) => {
      const markup = sentence.analysis?.structure?.markup
      if (!markup) return
      const { words, marks } = discourseMarks(markup, { wavy: false })
      const roles = flattenWords(parseMarkup(markup).root).map(innermostRole)
      const found = emphasisCandidates(words, roles)
      let range = null
      for (const candidate of found) {
        candidates += 1
        const word = `${candidate.text}${candidate.nth > 1 ? `#${candidate.nth}` : ''}`
        const key = `${text.id} ${index + 1}:${word}`
        let value = DECISIONS[key]
        if (value) used.add(key)
        else if (isStoryText(text)) value = STORY
        else if (/\?[”"’]?$/.test(words.at(-1)?.text ?? '')) value = QUESTION
        else value = DEFAULTS[candidate.text]
        rows.push(`${index + 1}:${word}:${value}`)
        listing.push(`${key}\t${value}\t${words.map((item) => item.text).join(' ')}\t${sentence.ja ?? ''}`)
        if (!value.startsWith('波')) continue
        // 波線は、始まりの語（書いていなければ、文頭のつなぎの語の記号の後ろ）から文末まで
        const from = value.slice(2)
        let a = 0
        if (from) {
          const [fromWord, fromNth = '1'] = from.split('#')
          let seen = 0
          a = words.findIndex((item) => norm(item.text) === norm(fromWord) && ++seen === Number(fromNth))
          if (a < 0) throw new Error(`${key} の波線の始まりの語 ${from} が文にない`)
        } else {
          const head = marks.find((mark) => mark.a === 0 && mark.kind !== 'example')
          if (head) a = head.b + 1
        }
        const b = words.length - 1
        range = range ? [Math.min(range[0], a), b] : [a, b]
      }
      // キーセンテンスには波線も引く（赤の背景と両方。2026-12-13 の確認への答え）
      if (ENGLISH_KEY_SENTENCES.has(letterKey(sentence.en))) {
        keyWaves += 1
        const head = marks.find((mark) => mark.a === 0 && mark.kind !== 'example')
        const a = head ? head.b + 1 : 0
        range = range ? [Math.min(range[0], a), words.length - 1] : [a, words.length - 1]
      }
      const rangeKey = `${text.id} ${index + 1}`
      if (range && RANGES[rangeKey]) {
        usedRanges.add(rangeKey)
        const [from, to] = RANGES[rangeKey].split('~')
        range = [from ? findWord(words, from, rangeKey) : range[0], to ? findWord(words, to, rangeKey) : range[1]]
      }
      if (range) {
        const sentenceKey = letterKey(words.map((item) => item.text).join(''))
        if (wavy[sentenceKey] && wavy[sentenceKey].join() !== range.join()) throw new Error(`${text.id} ${index + 1} と同じ文に別の波線がある`)
        wavy[sentenceKey] = range
      }
    })
    if (rows.length) ledger[text.id] = rows
  }
  const unused = Object.keys(DECISIONS).filter((key) => !used.has(key))
  if (unused.length) throw new Error(`本文に当たらない判断: ${unused.join(' / ')}`)
  const unusedRanges = Object.keys(RANGES).filter((key) => !usedRanges.has(key))
  if (unusedRanges.length) throw new Error(`波線のない文の範囲の直し: ${unusedRanges.join(' / ')}`)
  return { ledger, wavy, listing, candidates, keyWaves, ranges: RANGES }
}

export function ledgerJson(ledger) {
  return `${JSON.stringify({
    description: '英語の長文の④文型の強調表現・筆者の主張の波線を、候補の言い方ごとに1か所ずつ文を読んで決めた台帳。行は「文番号:言い方(#その文で何個目):波(:波線の始まりの語)」か「…:外:付けない理由」。書き出しの道具は node scripts/english-emphasis-wavy.mjs（requests/2026-12-13-english-emphasis-wavy.json）',
    texts: ledger,
  }, null, 2)}\n`
}

export function wavyModule(wavy) {
  const body = Object.entries(wavy).map(([key, [a, b]]) => `  ${JSON.stringify(key)}: [${a}, ${b}],`).join('\n')
  return `// 英語の長文の④文型で、強調表現・筆者の主張の波線を引く文（人が1か所ずつ読んだ台帳 docs/audits/english-emphasis-wavy-ledger.json から書き出した）。
// 依頼: requests/2026-12-13-english-emphasis-wavy.json。書き出しの道具: node scripts/english-emphasis-wavy.mjs
// 鍵は文の英字と数字だけを小文字で並べたもの、値は波線を引く語の範囲 [始まり, 終わり]（構造台帳の語の番号。0から）。
export const ENGLISH_EMPHASIS_WAVY = Object.freeze({
${body}
})
`
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const { ledger, wavy, listing, candidates } = await buildLedger()
  if (process.argv.includes('--list')) {
    console.log(listing.join('\n'))
  } else {
    writeFileSync(LEDGER, ledgerJson(ledger))
    writeFileSync(DATA, wavyModule(wavy))
    const marked = Object.values(ledger).flat().filter((row) => row.split(':')[2] === '波').length
    console.log(`台帳を書き直しました（長文 ${Object.keys(ledger).length}本・候補 ${candidates}か所・波 ${marked}・波線の文 ${Object.keys(wavy).length}）`)
  }
}

export function readWavyLedger() {
  return JSON.parse(readFileSync(LEDGER, 'utf8'))
}
