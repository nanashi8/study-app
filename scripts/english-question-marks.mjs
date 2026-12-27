// 英語の長文の④文型で、問題提起・問いかけに付ける◇の台帳を書き出す道具。
// 依頼: requests/2026-12-26-question-diamond-mark.json（2026-12-26 利用者「「か」を◇図形で囲うようにしなさい。
//   また、英語長文の同様の表現も同じようにマークするようにしなさい。」）
// 確認への答え：◇は文末の「?」だけに付ける。文の中に入った問い（The question is whether …）は、筆者が問いを立てている文だけ
//   問いの語（whether・who・what など）に付ける。会話・お知らせ・試験の設問の中のふつうの質問には付けない。
//
//   node scripts/english-question-marks.mjs          … 台帳を書き直す（判断はこのファイルの MARKS と SKIPS）
//   node scripts/english-question-marks.mjs --list   … 候補と、いまの判断を文ごとに出す（読み直すとき）
//
// 候補は、「?」のある文の全部と、問い・尋ねる・決めるなどの語（ASK）の後ろに問いの語（WH）が続く文の全部。
// 候補の1文ずつに MARKS（付ける）か SKIPS（付けない理由）のどちらかが必ずある。書き出すもの：
//   docs/audits/english-question-marks-ledger.json … 長文ごとの行「文番号:?:◇」「文番号:問いの語(#何個目):◇」「文番号:外:理由」
//   src/data/english-question-marks.js            … 文の英字の並び → [[語の番号, '?' か問いの語], …]。画面が読む
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { flattenWords, parseMarkup } from '../src/lib/discourse-markers.js'
import { englishReadingTextsWithAnalyses } from './lib/english-reading-sentences.mjs'

const LEDGER = fileURLToPath(new URL('../docs/audits/english-question-marks-ledger.json', import.meta.url))
const DATA = fileURLToPath(new URL('../src/data/english-question-marks.js', import.meta.url))

const ASK = /\b(questions?|questioned|questioning|asks?|asked|asking|wonder\w*|puzzl\w+|doubt\w*|unclear|unknown|uncertain|debat\w+|issues?|challenges?|problems?|myster\w+|matters?|remains|decide|dispute\w*|disagree\w*)\b/i
const WH = /\b(who|whose|whom|what|which|where|when|why|how|whether|if)\b/i
const letterKey = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')

export function isQuestionCandidate(en) {
  if (en.includes('?')) return true
  const ask = en.match(ASK)
  return Boolean(ask) && WH.test(en.slice(ask.index + ask[0].length))
}

// ◇を付ける文。値が '?' なら文の「?」、語の並びなら問いの語（#2 はその文で2つ目）。
const ends = (id, ...numbers) => numbers.map((number) => [`${id} ${number}`, ['?']])
export const MARKS = Object.freeze(Object.fromEntries([
  // 基礎長文：書き出しで読み手に投げる問い
  ...ends('br5_winter', 1), ...ends('br4_my_uncle', 1), ...ends('br3_basketball', 2), ...ends('br3_breakfast', 2), ...ends('br3_smartphones', 10),
  // 英作文の問題文：文章の筆者が読み手に投げる問い
  ...ends('wt_5_important_thing', 1, 18), ...ends('wt_5_local_food', 2, 3, 28), ...ends('wt_4_festival_ad', 1), ...ends('wt_3_washi', 1),
  ...ends('wt_3_packages', 1, 6), ...ends('wt_pre2_alcohol_guideline', 1, 5), ...ends('wt_pre2_technology_japan', 1),
  // 名作：語り手が読み手に投げる問い
  ...ends('lit_en_moby_dick_water_gazers', 15, 18, 19, 20, 29, 39, 43, 44, 45, 46, 47, 48, 49, 69, 70, 71, 72, 79),
  ...ends('lit_en_alice_rabbit_hole', 30), ...ends('lit_en_happy_prince_statue', 38), ...ends('lit_en_gift_of_magi_opening', 115),
  ...ends('lit_en_ryecroft_spring', 7, 8, 9, 23, 24, 25, 26, 28, 30, 79),
  // 文の中に入った問い（筆者が問いを立てている文）
  ['p_2_quiet_technology 16', ['where', 'who']],
  ['p_2_online_health_claims 4', ['who', 'what']],
  ['p_1_metric_fixation 37', ['who']],
  ['p_2_vertical_farming 21', ['who']],
  ['p_pre1_dark_sky_policy 13', ['whether']],
  ['p_pre1_dark_sky_policy 14', ['where', 'how', 'what', 'when']],
  ['p_pre1_ai_and_work 40', ['whether']],
  ['p_pre1_ai_and_work 42', ['who', 'who#2']],
  ['p_1_synthetic_media_trust 48', ['who', 'what']],
  ['p_1_synthetic_media_trust 53', ['what', 'whether']],
  ['p_ext_1000_civic_decisions 1', ['whose']],
  ['p_ext_1000_civic_decisions 24', ['what', 'who']],
  ['p_ext_2000_customs_across_borders 51', ['whether']],
  ['p_ext_2000_customs_across_borders 54', ['who', 'who#2', 'who#3']],
  ['p_ext_2000_customs_across_borders 98', ['what']],
  ['p_ext_3000_shared_watershed 40', ['whether', 'which']],
  ['p_ext_3000_shared_watershed 135', ['what']],
  ['p_ext_4000_generational_city 52', ['what']],
  ['p_ext_4000_generational_city 80', ['which']],
  ['p_ext_4000_generational_city 100', ['which']],
  ['br2_homework 3', ['whether']],
  ['br2_dolphins 12', ['whether']],
]))

export const SKIP_REASONS = Object.freeze({
  talk: '人物どうしの会話・人物の心の中の言葉で、筆者・語り手が読み手に投げる問いではない',
  notice: 'お知らせ・手紙の中のふつうの質問で、問題提起ではない',
  task: '試験の設問・答え方の指示で、文章の筆者の問いではない',
  asks: '人が人に尋ねた・調べたことを伝える文で、筆者が問いを立てていない',
  decides: '決める・調べる・分かるなどの中身を言う文で、問いを立てていない',
  relative: '疑問詞の形の語が関係詞・接続詞（〜する人・〜するとき など）で、問いではない',
})
const skip = (reason, table) => Object.entries(table).flatMap(([id, numbers]) => numbers.map((number) => [`${id} ${number}`, reason]))
export const SKIPS = Object.freeze(Object.fromEntries([
  ...skip('notice', { br5_big_sale: [6], br4_email_emma: [7], br4_reading_club: [2], p_5_school_open_day: [9] }),
  ...skip('talk', {
    wt_5_best_season: [2], wt_4_movies: [2], wt_4_photo_place: [3], wt_4_festival_ad: [19], wt_3_tour_choice: [1, 35, 40],
    wt_3_washi: [38, 40, 42], wt_3_packages: [10, 20, 23, 36, 42, 51], lit_en_alice_rabbit_hole: [25, 27], lit_en_happy_prince_statue: [79],
  }),
  ...skip('task', {
    wt_pre2_sustainable_travel: [19, 37], wt_pre2_alcohol_guideline: [23], wt_pre2_technology_japan: [18], wt_2_slurping_noodles: [23],
    wt_2_inbound_tourism: [25], wt_pre1_interesting_lesson: [3], wt_1_young_politics: [6], wt_1_business_npo: [2],
    wt_2_better_world: [1], wt_pre1_politeness_rule: [6],
  }),
  ...skip('asks', {
    p_pre2_museum_volunteers: [18], p_1_collective_memory: [19], p_3_multilingual_town_guide: [7], p_pre2plus_clothing_second_life: [18],
    p_1_synthetic_media_trust: [26], p_2_factory_museum: [37], p_ext_1000_civic_decisions: [40], wt_3_washi: [24], wt_pre2_alcohol_guideline: [7],
    brp2_community_cafe: [6], p_pre2_green_umbrella: [11], p_2_river_day_messages: [13], p_pre2plus_homework_views: [1],
  }),
  ...skip('decides', {
    p_2_quiet_technology: [21], p_pre1_resilient_cities: [16], p_1_collective_memory: [20], p_pre2_later_school_start: [19],
    p_pre2plus_clothing_second_life: [25], p_1_choice_architecture: [20], p_pre1_ai_and_work: [29], p_ext_1000_civic_decisions: [45],
    p_ext_2000_customs_across_borders: [6], p_ext_3000_shared_watershed: [93], p_ext_4000_generational_city: [5], br3_smartphones: [8],
    br2_false_news: [6], br2_four_day_week: [13], p_pre2plus_homework_views: [23], wt_3_tour_choice: [32], wt_pre2_alcohol_guideline: [15],
    lit_en_alice_rabbit_hole: [9, 47], lit_en_happy_prince_statue: [46, 201],
  }),
  ...skip('relative', {
    p_1_collective_memory: [17, 23], p_pre2plus_city_bird_count: [14], p_2_online_health_claims: [24], p_ext_4000_generational_city: [23, 156],
    br3_helen_keller: [12], br2_aging_society: [14], p_pre2_green_umbrella: [24], lit_en_gift_of_magi_opening: [144],
  }),
]))
// 「?」が全部、人物の会話・心の中の言葉の作品（MARKS の文のほか）。全文を読んで確かめた（2026-12-26）。
export const TALK_WORKS = Object.freeze({
  lit_en_pride_prejudice_netherfield: '全部が登場人物の会話',
  lit_en_alice_rabbit_hole: '30（語り手から読み手へ）のほかはアリスの言葉・心の中の言葉',
  lit_en_happy_prince_statue: '38（語り手の言葉）のほかは登場人物の会話',
  lit_en_gift_of_magi_opening: '115（語り手の言葉）のほかは登場人物の会話',
})

// 「?」の直前の語の番号（構造台帳の語。英字と数字の位置で対応させる）
function questionEnds(en, words) {
  const owner = words.flatMap((word, index) => [...letterKey(word.t)].map(() => index))
  return [...en.matchAll(/\?/g)].map((match) => owner[letterKey(en.slice(0, match.index)).length - 1] ?? -1)
}
function wordAt(words, target) {
  const [word, nth = '1'] = target.split('#')
  let seen = 0
  return words.findIndex((item) => letterKey(item.t) === word && ++seen === Number(nth))
}

export async function buildQuestionLedger() {
  const used = new Set()
  const ledger = {}
  const data = {}
  const decided = {}
  const listing = []
  let candidates = 0
  for (const text of await englishReadingTextsWithAnalyses()) {
    const rows = []
    text.sentences.forEach((sentence, index) => {
      const key = `${text.id} ${index + 1}`
      const marks = MARKS[key]
      const candidate = isQuestionCandidate(sentence.en)
      if (!marks && !candidate) return
      candidates += 1
      const reason = SKIPS[key] ?? (sentence.en.includes('?') && TALK_WORKS[text.id] ? 'talk' : null)
      if (Boolean(marks) === Boolean(SKIPS[key]) && !(reason && !marks)) throw new Error(`${key}：◇も付けない理由もない（または両方ある）：${sentence.en}`)
      used.add(key)
      const words = flattenWords(parseMarkup(sentence.analysis?.structure?.markup ?? '').root)
      const value = []
      if (marks) {
        for (const target of marks) {
          const slots = target === '?' ? questionEnds(sentence.en, words) : [wordAt(words, target)]
          if (!slots.length || slots.some((slot) => slot < 0)) throw new Error(`${key}：「${target}」が文にない`)
          for (const slot of slots) value.push([slot, target.split('#')[0]])
          rows.push(`${index + 1}:${target}:◇`)
        }
      } else {
        if (!SKIP_REASONS[reason]) throw new Error(`${key}：理由「${reason}」がない`)
        rows.push(`${index + 1}:外:${SKIP_REASONS[reason]}`)
      }
      const sentenceKey = letterKey(words.map((word) => word.t).join(''))
      const json = JSON.stringify(value)
      if (decided[sentenceKey] && decided[sentenceKey] !== json) throw new Error(`${key} と同じ文に別の判断がある`)
      decided[sentenceKey] = json
      if (value.length) data[sentenceKey] = value
      listing.push(`${key}\t${marks ? `◇ ${marks.join('・')}` : reason}\t${sentence.en}`)
    })
    if (rows.length) ledger[text.id] = rows
  }
  const unused = [...Object.keys(MARKS), ...Object.keys(SKIPS)].filter((key) => !used.has(key))
  if (unused.length) throw new Error(`本文に当たらない判断: ${unused.join(' / ')}`)
  return { ledger, data, listing, candidates }
}

export const questionLedgerJson = (ledger) => `${JSON.stringify({
  description: '英語の長文の④文型の◇（問題提起・問いかけ）を、候補の1文ずつ読んで決めた台帳。行は「文番号:?:◇」「文番号:問いの語(#何個目):◇」か「文番号:外:付けない理由」。書き出しの道具は node scripts/english-question-marks.mjs（requests/2026-12-26-question-diamond-mark.json）',
  texts: ledger,
}, null, 2)}\n`

export const questionModule = (data) => `// 英語の長文の④文型で、問題提起・問いかけの◇を付ける所（人が1文ずつ読んだ台帳 docs/audits/english-question-marks-ledger.json から書き出した）。
// 依頼: requests/2026-12-26-question-diamond-mark.json。書き出しの道具: node scripts/english-question-marks.mjs
// 鍵は文の英字と数字だけを小文字で並べたもの、値は [構造台帳の語の番号（0から）, '?'（その語の後ろの「?」）か問いの語]。
export const ENGLISH_QUESTION_MARKS = Object.freeze({
${Object.entries(data).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value).replaceAll(',', ', ')},`).join('\n')}
})
`

export const readQuestionLedger = () => readFileSync(LEDGER, 'utf8')
export const readQuestionModule = () => readFileSync(DATA, 'utf8')

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { ledger, data, listing, candidates } = await buildQuestionLedger()
  if (process.argv.includes('--list')) {
    console.log(listing.join('\n'))
  } else {
    writeFileSync(LEDGER, questionLedgerJson(ledger))
    writeFileSync(DATA, questionModule(data))
    const slots = Object.values(data).flat()
    console.log(`台帳を書き直しました（候補 ${candidates}文・◇の文 ${Object.keys(data).length}・「?」${slots.filter(([, word]) => word === '?').length}・問いの語 ${slots.filter(([, word]) => word !== '?').length}）`)
  }
}
