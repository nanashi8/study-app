// 評論文のキーセンテンス（段落の要旨・筆者の主張を述べる文）の台帳を書き出す道具。
// 依頼: requests/2026-12-13-key-sentence-red.json（2026-12-13 利用者「評論文でキーセンテンスならば、キーセンテンスの背景を赤塗りつぶしにしてみなさい。」）
//   確認への答え：英語は評論すべて（物語・お知らせ・メールを除く説明・意見の長文）、現代文の評論にも。キーセンテンスが段落にあれば
//   段落ごとに1文。見た目は薄い赤の背景で、キーセンテンスには波線も引く。英語は④文型だけに出す。
//
//   node scripts/key-sentences.mjs   … 台帳 docs/audits/key-sentences-ledger.json と画面のデータ src/data/key-sentences.js を書き直す
//
// 判断は人が全段落を1つずつ読んで決めた（ENGLISH・GENDAI）。長文1本の値は、段落ごとの「キーセンテンスの文番号（1から）」か
// 「付けない理由の記号」の並び。長文ごと評論でないものは理由の文字列。物語・お知らせ・手紙・メールの基礎長文と名作は種類で外す。
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LEDGER = fileURLToPath(new URL('../docs/audits/key-sentences-ledger.json', import.meta.url))
const DATA = fileURLToPath(new URL('../src/data/key-sentences.js', import.meta.url))

// 段落に付けない理由
const REASONS = {
  E: '外:例・体験を述べる段落で、要旨をまとめる文がない',
  N: '外:出来事や手順を順に述べる段落で、要旨をまとめる文がない',
  L: '外:事柄を並べる段落で、まとめる文がない',
  O: '外:ほかの人の考えを紹介する段落で、筆者の主張・要旨の文がない',
  I: '外:話題を出す導入（問いかけ・背景）で、要旨の文がない',
  C: '外:会話の発言で、評論の段落ではない',
  A: '外:広告・案内の文で、評論の段落ではない',
  F: '外:図表の題・行で、文の段落ではない',
  T: '外:見出し（題）で、文の段落ではない',
  Q: '外:問題の指示・問いで、評論の段落ではない',
  K: '外:古典の引用とその訳を示す段落で、要旨の文がない',
  G: '外:結びのあいさつ・問いかけで、要旨の文がない',
}
// 長文ごと評論でないもの
const STORY = '外:物語の文章で、評論ではない'
const NOTICE = '外:お知らせ・案内の文章で、評論ではない'
const LETTER = '外:手紙・メールの文章で、評論ではない'
const LIFE = '外:学校の様子を紹介する生活文で、要旨を論じる評論ではない'
const ONLY_QUESTION = '外:問題の指示と問いだけで、評論の本文がない'
const CHAT_ONLY = '外:会話と問いだけで、評論の本文がない'
// 長文ごとの理由の記号（画面のデータ KEY_SKIP_WHOLE の鍵）
const WHOLE_CODES = {
  [STORY]: 'story',
  [NOTICE]: 'notice',
  [LETTER]: 'letter',
  [LIFE]: 'life',
  [ONLY_QUESTION]: 'question',
  [CHAT_ONLY]: 'chat',
}

export const ENGLISH = {
  // ---- 基礎長文（説明22本・意見8本）
  br5_mr_sato: [1, 4, 8],
  br5_penguins: [1, 3, 6],
  br5_winter: ['O', 5, 10],
  br4_helping_home: [1, 'E', 10],
  br4_my_uncle: ['I', 'E', 6],
  br4_elephants: [1, 3, 5],
  br3_helen_keller: ['N', 'N', 15],
  br3_christmas_australia: [2, 4, 14],
  br3_koalas: ['O', 7, 8, 10],
  br3_recycling: ['O', 3, 10],
  br3_basketball: [1, 5, 12],
  br3_breakfast: [1, 4, 9],
  br3_smartphones: ['I', 3, 5],
  brp2_plastic: [2, 3, 7, 16],
  brp2_robots: [1, 'E', 8, 14],
  brp2_sleep: [2, 3, 6, 8, 14],
  brp2_washi: [1, 6, 14],
  brp2_bees: [2, 5, 7, 16],
  brp2_curry: [2, 3, 8, 14],
  brp2_tourism: ['I', 3, 6],
  brp2_online_classes: ['O', 3, 7, 10, 13],
  br2_renewable_energy: [2, 3, 6, 12],
  br2_antibiotics: [1, 5, 8, 11],
  br2_false_news: [2, 3, 'O', 7],
  br2_homework: ['O', 'O', 6, 15],
  br2_aging_society: [1, 4, 7, 14],
  br2_four_day_week: [2, 5, 8, 12],
  br2_silk_mill: [2, 3, 7],
  br2_dolphins: [1, 3, 6, 11, 14],
  br2_food_waste: [1, 'E', 6, 14],
  // ---- 受験長文
  p_5_lost_notebook: STORY,
  p_4_library_event: NOTICE,
  p_3_school_garden: [2, 6, 10, 15, 16],
  p_pre2_museum_volunteers: [2, 'N', 9, 'E', 13, 19],
  p_pre2plus_repair_cafes: [4, 6, 12, 23],
  p_2_quiet_technology: [2, 'E', 'E', 10, 11, 16, 18, 21],
  p_pre1_resilient_cities: [3, 4, 13, 14, 25, 27, 30],
  p_1_collective_memory: [2, 14, 18, 27, 28, 35, 39, 41, 45],
  p_5_school_open_day: NOTICE,
  p_4_bicycle_safety: NOTICE,
  p_3_lunch_food_waste: [1, 7, 8, 11, 14],
  p_pre2_later_school_start: [2, 5, 8, 14, 18],
  p_pre2plus_city_bird_count: [2, 5, 8, 12, 18],
  p_2_online_health_claims: [3, 4, 8, 12, 18, 24],
  p_pre1_cashless_inclusion: [1, 4, 8, 13, 18, 19, 23, 29],
  p_1_metric_fixation: [3, 5, 14, 19, 20, 25, 28, 32, 40, 41, 45],
  p_5_weather_field_trip: NOTICE,
  p_4_emergency_map: [2, 'E', 8, 12],
  p_3_multilingual_town_guide: [3, 8, 'N', 16, 20],
  p_pre2_phone_free_focus: [3, 'N', 12, 14, 20, 24],
  p_pre2plus_clothing_second_life: [2, 5, 10, 15, 19, 26],
  p_2_vertical_farming: [1, 'L', 7, 12, 18, 19, 26],
  p_pre1_dark_sky_policy: [4, 'L', 12, 14, 18, 22, 27, 35],
  p_1_choice_architecture: [3, 5, 9, 14, 22, 23, 28, 32, 36, 41, 48],
  p_5_hot_summer_school: LIFE,
  p_4_school_solar_roof: [2, 7, 8, 12],
  p_3_ai_class_rules: [1, 6, 13, 16, 25],
  p_pre2_crowded_town_tourism: [1, 6, 10, 15, 20],
  p_pre2plus_rural_bus_future: [2, 5, 10, 13, 17, 23, 25],
  p_2_space_debris: [4, 6, 12, 15, 20, 25, 30],
  p_pre1_ai_and_work: [4, 5, 10, 15, 19, 24, 30, 39, 42],
  p_1_synthetic_media_trust: [3, 6, 10, 14, 25, 26, 31, 36, 41, 46, 49, 56],
  p_pre2_pond_comeback: [3, 7, 14, 18, 24],
  p_pre2_morning_market: [4, 9, 12, 18, 29],
  p_2_injury_free_practice: [4, 7, 13, 18, 26, 36],
  p_2_factory_museum: [5, 6, 11, 16, 21, 31, 32],
  p_pre2_school_radio: [1, 4, 10, 15, 22, 27],
  p_2_disaster_translators: [4, 9, 17, 18, 23, 32, 38],
  p_pre2_green_umbrella: STORY,
  p_2_river_day_messages: NOTICE,
  p_pre2plus_library_draft: ['I', 5, 6, 13, 14, 19, 'L'],
  p_pre2plus_homework_views: ['I', 'O', 'O', 'O', 21],
  // ---- ロングリーディング
  p_ext_1000_civic_decisions: [3, 6, 7, 12, 13, 19, 21, 23, 27, 30, 32, 36, 38, 42, 45, 48, 49, 54, 55, 60],
  p_ext_2000_customs_across_borders: [1, 6, 10, 11, 18, 20, 25, 29, 33, 34, 37, 42, 43, 46, 49, 54, 55, 58, 63, 64, 68, 70, 74, 76, 81, 82, 87, 90, 91, 94, 99, 101, 104, 107],
  p_ext_3000_shared_watershed: [3, 7, 11, 13, 20, 21, 27, 31, 35, 40, 41, 44, 48, 54, 58, 63, 67, 71, 76, 77, 84, 88, 89, 95, 98, 101, 105, 112, 116, 120, 123, 124, 131, 133, 138, 143, 147, 150, 155, 160],
  p_ext_4000_generational_city: [1, 7, 11, 16, 19, 24, 28, 32, 36, 37, 44, 45, 52, 53, 60, 62, 68, 69, 75, 78, 83, 87, 92, 95, 99, 102, 108, 112, 115, 119, 123, 128, 131, 136, 140, 141, 148, 151, 156, 159, 161, 167, 171, 176, 178, 184, 185, 189, 194, 200],
  // ---- 英作文の問題文（段落は問題文のまとまり）
  wt_5_important_thing: [3, 7, 14, 'G'],
  wt_5_best_season: CHAT_ONLY,
  wt_5_local_food: [4, 7, 19, 25, 27, 'F', 'F', 'F', 'F', 'F', 'F', 54],
  wt_4_movies: ONLY_QUESTION,
  wt_4_photo_place: ONLY_QUESTION,
  wt_4_festival_ad: [3, 'N', 10, 15, 'G'],
  wt_3_tour_choice: ['C', 'C', 'T', 'A', 'T', 'A', 'E', 'E', 20, 23, 24, 32, 33, 'C', 'C', 'C'],
  wt_3_washi: ['T', 'A', 'A', 'A', 9, 11, 14, 17, 'T', 21, 'I', 'L', 'E', 33, 'C', 'C', 'C', 'C'],
  wt_3_packages: ['I', 5, 7, 'C', 'C', 'C', 15, 'C', 'C', 'C', 'T', 'A', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
  wt_pre2_sustainable_travel: ['T', 5, 7, 11, 14, 17, 23, 25, 28, 31, 33, 'Q', 'Q'],
  wt_pre2_alcohol_guideline: ['T', 3, 6, 11, 15, 19, 'Q', 'Q'],
  wt_pre2_technology_japan: ['T', 2, 6, 7, 12, 14, 'Q', 'Q'],
  wt_2_slurping_noodles: ['Q', 2, 10, 11, 19, 'Q', 'Q'],
  wt_2_inbound_tourism: ['Q', 5, 6, 13, 20, 'Q', 'Q'],
  wt_2_better_world: ONLY_QUESTION,
  wt_pre1_politeness_rule: ONLY_QUESTION,
  wt_pre1_interesting_lesson: ONLY_QUESTION,
  wt_1_challenge_person: ONLY_QUESTION,
  wt_1_young_politics: ONLY_QUESTION,
  wt_1_business_npo: ONLY_QUESTION,
}

// 現代文の評論（kind が criticism の本文）
export const GENDAI = {
  gd_ib_naosu: [5, 7, 'E', 25, 30, 35, 38, 42],
  gd_ib_hougen: [5, 9, 14, 17, 21, 29, 33, 34, 39],
  gd_waiting: [3, 7, 10, 14],
  gd_yohaku: [3, 7, 10, 12],
  gd_kotoba_map: [4, 7, 12],
  gd_failure: [5, 9, 14],
  gd_utsuroi: [1, 7, 10, 12],
  gd_mayou: [3, 4, 'E', 10, 14, 16],
  gd_kiroku: [1, 4, 9, 12, 15],
  gd_toi: [2, 3, 7],
  gd_ct_mitate: [5, 13, 21, 24, 34, 40, 44, 49, 56, 66],
  gd_ct_kaku: [1, 9, 15, 21, 29, 37, 39, 43, 50, 56, 61, 66],
  gd_pv_jikan: [6, 11, 23, 28, 32, 34, 48, 51, 'K', 61, 73, 78, 84, 88],
  gd_pv_monogatari: [10, 14, 20, 30, 39, 48, 57, 58, 71, 76, 80, 89],
  gd_pv_wakaru: [5, 13, 14, 23, 26, 36, 43, 58, 62, 74, 77, 81],
  gd_ct_aji: ['E', 18, 28, 35, 'E', 'E', 62, 68, 77],
  gd_pv_dougu: [7, 15, 18, 25, 41, 52, 56, 68, 75, 78, 91, 97],
  gd_pv_kuji: ['I', 18, 21, 34, 40, 52, 59, 60, 72, 85, 93, 96],
}

// 基礎長文の種類で外すもの
const BASIC_KIND = { story: STORY, notice: NOTICE, letter: LETTER, email: LETTER }

const letterKey = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')

// 英語の長文の段落（文番号の範囲）。英作文の問題文は、問題文のまとまり（where）を段落にする。
export async function englishParagraphs() {
  const { englishReadingTextsWithAnalyses } = await import('./lib/english-reading-sentences.mjs')
  const { writingExamReading } = await import('../src/lib/writingExamLayers.js')
  const out = []
  for (const text of await englishReadingTextsWithAnalyses()) {
    const units = text.kind === 'writing' ? writingExamReading(text.id) : null
    const source = text.passage.sentences
    const paragraphs = []
    text.sentences.forEach((sentence, index) => {
      const start = units
        ? index === 0 || units[index].where !== units[index - 1].where
        : index === 0 || source?.[index]?.paragraphStart
      if (start) paragraphs.push([])
      paragraphs.at(-1).push(index)
    })
    out.push({ text, paragraphs })
  }
  return out
}

export async function buildKeySentences() {
  const ledger = { english: {}, gendai: {} }
  const englishKeys = {}
  // 長文ごとの段落の判断（①準備の記号の見方が、段落ごとの中心文と付けない理由を出す。2026-12-17 requests/2026-12-17-prep-mark-guide.json）
  const englishParagraphKeys = {}
  const problems = []
  for (const { text, paragraphs } of await englishParagraphs()) {
    let decision = ENGLISH[text.id]
    if (decision === undefined) {
      if (text.kind === 'literature') decision = STORY
      else if (text.kind === 'basic') decision = BASIC_KIND[text.passage.kind]
    }
    if (decision === undefined) {
      problems.push(`${text.id}：キーセンテンスの判断がない（全段落を読んで ENGLISH に書く）`)
      continue
    }
    if (typeof decision === 'string') {
      ledger.english[text.id] = decision
      englishParagraphKeys[text.id] = WHOLE_CODES[decision]
      continue
    }
    if (decision.length !== paragraphs.length) {
      problems.push(`${text.id}：段落 ${paragraphs.length} に判断が ${decision.length}（段落が変わったら読み直す）`)
      continue
    }
    englishParagraphKeys[text.id] = decision.map((item) => (typeof item === 'string' ? item : item - 1))
    ledger.english[text.id] = decision.map((item, p) => {
      if (typeof item === 'string') return `¶${p + 1}:${REASONS[item]}`
      const index = item - 1
      if (!paragraphs[p].includes(index)) problems.push(`${text.id} ¶${p + 1}：文 ${item} はこの段落にない`)
      const sentence = text.sentences[index]
      if (!sentence?.analysis?.structure?.markup) problems.push(`${text.id} 文 ${item}：④の構造がない`)
      englishKeys[letterKey(sentence.en)] = 1
      return `¶${p + 1}:${item}:${sentence.en}`
    })
  }
  const { GENDAI_PASSAGES } = await import('../src/data/gendai/index.js')
  const gendaiKeys = {}
  for (const passage of GENDAI_PASSAGES.filter((item) => item.kind === 'criticism')) {
    const decision = GENDAI[passage.id]
    const paragraphs = []
    passage.sentences.forEach((sentence, index) => {
      if (index === 0 || sentence.paragraphStart) paragraphs.push([])
      paragraphs.at(-1).push(index)
    })
    if (!decision) {
      problems.push(`${passage.id}：キーセンテンスの判断がない（全段落を読んで GENDAI に書く）`)
      continue
    }
    if (decision.length !== paragraphs.length) {
      problems.push(`${passage.id}：段落 ${paragraphs.length} に判断が ${decision.length}`)
      continue
    }
    gendaiKeys[passage.id] = []
    ledger.gendai[passage.id] = decision.map((item, p) => {
      if (typeof item === 'string') return `¶${p + 1}:${REASONS[item]}`
      if (!paragraphs[p].includes(item - 1)) problems.push(`${passage.id} ¶${p + 1}：文 ${item} はこの段落にない`)
      gendaiKeys[passage.id].push(item - 1)
      return `¶${p + 1}:${item}:${passage.sentences[item - 1].text}`
    })
  }
  for (const id of Object.keys(ENGLISH)) if (!ledger.english[id] && !problems.some((line) => line.startsWith(id))) problems.push(`${id}：長文にない判断`)
  return { ledger, englishKeys, gendaiKeys, englishParagraphKeys, problems }
}

export function ledgerJson(ledger) {
  return `${JSON.stringify({
    description: '評論文のキーセンテンス（段落の要旨・筆者の主張を述べる文）を、全段落を1つずつ読んで決めた台帳。行は「¶段落:文番号:文」か「¶段落:外:付けない理由」。長文ごと評論でないものは理由の文字列。書き出しの道具は node scripts/key-sentences.mjs（requests/2026-12-13-key-sentence-red.json）',
    english: ledger.english,
    gendai: ledger.gendai,
  }, null, 2)}\n`
}

const reasonText = (text) => text.replace(/^外:/, '')

export function keyModule(englishKeys, gendaiKeys, englishParagraphKeys = {}) {
  return `// 評論文のキーセンテンス（人が全段落を読んで決めた台帳 docs/audits/key-sentences-ledger.json から書き出した）。
// 依頼: requests/2026-12-13-key-sentence-red.json。書き出しの道具: node scripts/key-sentences.mjs
// ENGLISH_KEY_SENTENCES … 英語の長文の文の英字と数字だけを小文字で並べたもの（④文型でその文の背景を薄い赤で塗り、波線を引く）
// GENDAI_KEY_SENTENCES  … 現代文の本文 id → キーセンテンスの文の番号（0から）
export const ENGLISH_KEY_SENTENCES = Object.freeze(new Set([
${Object.keys(englishKeys).map((key) => `  ${JSON.stringify(key)},`).join('\n')}
]))
export const GENDAI_KEY_SENTENCES = Object.freeze({
${Object.entries(gendaiKeys).map(([id, list]) => `  ${id}: Object.freeze([${list.join(', ')}]),`).join('\n')}
})
// ENGLISH_KEY_PARAGRAPHS … 英語の長文 id → 段落ごとのキーセンテンスの文の番号（0から）か、付けない理由の記号（KEY_SKIP_REASONS）。
//   長文ごと評論でないものは、理由の記号1つ（KEY_SKIP_WHOLE）
export const KEY_SKIP_REASONS = Object.freeze({
${Object.entries(REASONS).map(([code, text]) => `  ${code}: ${JSON.stringify(reasonText(text))},`).join('\n')}
})
export const KEY_SKIP_WHOLE = Object.freeze({
${Object.entries(WHOLE_CODES).map(([text, code]) => `  ${code}: ${JSON.stringify(reasonText(text))},`).join('\n')}
})
export const ENGLISH_KEY_PARAGRAPHS = Object.freeze({
${Object.entries(englishParagraphKeys).map(([id, value]) => `  ${id}: ${typeof value === 'string' ? JSON.stringify(value) : `Object.freeze([${value.map((item) => JSON.stringify(item)).join(', ')}])`},`).join('\n')}
})
`
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const { ledger, englishKeys, gendaiKeys, englishParagraphKeys, problems } = await buildKeySentences()
  if (problems.length) {
    console.log(problems.join('\n'))
    process.exitCode = 1
  } else {
    writeFileSync(LEDGER, ledgerJson(ledger))
    writeFileSync(DATA, keyModule(englishKeys, gendaiKeys, englishParagraphKeys))
    console.log(`台帳を書き直しました（英語のキーセンテンス ${Object.keys(englishKeys).length}文・現代文 ${Object.values(gendaiKeys).flat().length}文）`)
  }
}
