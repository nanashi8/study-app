// 長文の②語句の段で、文法の働きのまとまり（過去完了・現在完了・受け身・進行・否定・疑問・不定詞・there is・冠詞と名詞）を押したときの訳を、
// 和訳に合い文法的に正しい訳にする（requests/2026-12-17-role-gloss-grammar.json）。
// 2026-12-17 利用者：下線部が過去完了なのに、過去完了の訳になっていない！下線部をタップしたときの訳は和訳を尊重した文法的に正しい
// ものでなければならない。全て入念に監査修正しなさい。
// 訳を持つまとまり5,609件（be・have・do 939・there is 43・不定詞 466・冠詞 4,161）を1件ずつ和訳と照らして読み、印と訳を
// scripts/data/reading-role-gloss-review.tsv に、英文と和訳の指紋つきで残した。英文か和訳が変わると読み直しを求める。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roleLabelProblems, GLOSS_REVIEW_PATH } from '../scripts/reading-role-labels.mjs'
import { readingRoleAt } from '../src/data/reading-role-labels.js'

const { bySentence, problems, unread } = roleLabelProblems()

test('訳を持つまとまりは全件、人が和訳と照らして読んだ台帳の行があり、本文・和訳の指紋が合う', () => {
  assert.deepEqual(problems, [])
  assert.deepEqual(unread, [])
  const rows = readFileSync(GLOSS_REVIEW_PATH, 'utf8').split('\n').filter((line) => line && !line.startsWith('#'))
  // 2026-12-17 の数：読んだまとまり5,609件と、to be burdened の中に重なっていた受け身の be を外す1行。
  // 2026-12-17、2語以上で1つの名詞になる語の並び（中学校・初夏など）を熟語の表に入れ、冠詞のまとまりが名詞のまとまりまで伸びた10行を
  // 新しい語の番号に移し、新しくできた the early summer（初夏）の1行を足した（requests/2026-12-17-compound-noun-gloss.json）。
  // 2026-12-26、英作文の問題文を自分の文に書き直して数が動いた（requests/2026-12-26-copyright-and-exam-credit.json）。
  // 2026-12-28、熟語の語になったまとまり4行を外し、there is・there were の2行を足した（requests/2026-12-28-phrase-second-occurrence.json）。
  assert.equal(rows.length, 5610 + 1 - 30 + 152 - 2)
})

// 印と訳の形：完了・受け身・進行・否定・疑問・仮定の完了の印なら、その形が訳に出ていること。
const RULES = [
  ['否', (label) => /否/.test(label), (gloss) => /ない|なかった|ず|ません/.test(gloss)],
  ['受', (label) => /受/.test(label) && !/^不/.test(label), (gloss) => /(れる|られる|される|れた|られた|された|れて|られて|されて|れない|られない|されない|れなかった|られなかった|されなかった|れている|られている|されている|れていた|られていた|されていた)/.test(gloss)],
  ['過完', (label) => /過完/.test(label), (gloss) => /（[^）]*）|ていた|でいた|ていなかった|ことがあった|ところだった/.test(gloss)],
  ['現完', (label) => /現完/.test(label), (gloss) => /（[^）]*）|た$|てきた|ている|でいる|ことがある|ことがない|ところだ|ていない|なった$|てしまった/.test(gloss)],
  ['進', (label) => /進/.test(label), (gloss) => /ている|ていた|でいる|でいた|ところだ|ていない|ていなかった|つつある|しようとしていた|しようとしている/.test(gloss)],
  ['疑', (label) => /疑/.test(label), (gloss) => /か$/.test(gloss)],
  ['仮完', (label) => /^仮完$/.test(label), (gloss) => /（だろう）|（はずだ）|（はずだった）|（かもしれない）/.test(gloss)],
]

// 形が合わなくても正しい訳として人が認めたもの：状態・感情を表す受け身（be interested in＝興味を持っている、be made of＝でできている、
// be surprised＝驚いた、be crowded＝混雑している など。日本語では受け身にしない）と、be going to（〜するつもりだ）。
const ALLOWED = new Map([
  ['p_pre2_museum_volunteers\t2\t13,14,15', '〜に興味を持っている'],
  ['p_pre2_museum_volunteers\t6\t15,16', '混雑している'],
  ['p_pre2_museum_volunteers\t10\t6,7,8', '〜とつながっている'],
  ['p_pre1_resilient_cities\t14\t3,4,5', '〜に基づいている'],
  ['p_2_vertical_farming\t18\t4,5,6', '〜に基づいている'],
  ['p_pre1_dark_sky_policy\t8\t12,13', '疲れ果てる'],
  ['p_3_ai_class_rules\t5\t1,2', '心配していた'],
  ['p_pre2_crowded_town_tourism\t7\t2,3', '混雑していた'],
  ['p_pre2_crowded_town_tourism\t20\t11,13', '混雑していた'],
  ['p_2_injury_free_practice\t1\t8,9', 'けがをした'],
  ['p_ext_2000_customs_across_borders\t23\t15,16,17,18', '（一度も）教わったことがない'],
  ['p_ext_2000_customs_across_borders\t95\t16,17', '関わっている'],
  ['p_ext_3000_shared_watershed\t40\t17,18', '決まっている'],
  ['p_ext_4000_generational_city\t15\t15,16,17', '〜でできている'],
  ['p_ext_4000_generational_city\t54\t3,4', '〜でできている'],
  ['p_ext_4000_generational_city\t100\t15,16', '〜する覚悟がある'],
  ['br4_new_captain\t3\t1,2', '驚いた'],
  ['br4_himeji_trip\t5\t1,2', '退屈していた'],
  ['br4_email_emma\t3\t1,2', '驚いた'],
  ['br3_river_clean_up\t11\t2,3', '興味を持っている'],
  ['brp2_work_experience\t6\t15,16,17', '〜に興味を持っている'],
  ['brp2_robots\t13\t3,4', '心配している'],
  ['brp2_tourism\t3\t12,14', '混雑している'],
  ['br2_antibiotics\t10\t1,2', '心配している'],
  ['br2_community_bus\t2\t1,2', 'うれしく思っている'],
  ['br2_community_bus\t13\t1,2,3', '〜に力を注いでいる'],
  ['lit_en_pride_prejudice_netherfield\t2\t21,24', '根づいている'],
  ['lit_en_pride_prejudice_netherfield\t10\t41,44', '大喜びした'],
  ['lit_en_pride_prejudice_netherfield\t34\t5,6', '〜することに決めている'],
  ['lit_en_pride_prejudice_netherfield\t56\t2,3', '不満だった'],
  ['lit_en_tale_two_cities_times\t4\t23,24', '定まっている'],
  ['lit_en_alice_rabbit_hole\t10\t35,36,37', '〜でいっぱいだった'],
  ['lit_en_alice_rabbit_hole\t77\t32,34,35', '〜してとても驚いた'],
  ['lit_en_happy_prince_statue\t23\t18,20,21', '〜に愛着を持っていた'],
  ['lit_en_happy_prince_statue\t39\t6,7,8', '〜でいっぱいだった'],
  ['lit_en_happy_prince_statue\t40\t12,13,14', '〜でいっぱいになった'],
  ['lit_en_happy_prince_statue\t49\t32,33,34', '〜でできている'],
  ['lit_en_happy_prince_statue\t119\t1,2,3', '〜でできている'],
  ['lit_en_happy_prince_statue\t142\t11,13', 'だめになっている'],
  ['lit_en_happy_prince_statue\t177\t6,7,8', '〜でできている'],
  ['lit_en_happy_prince_statue\t194\t10,11', 'なくなっている'],
  ['lit_en_gift_of_magi_opening\t10\t7,8,10', '〜でできている'],
  ['lit_en_gift_of_magi_opening\t90\t17,18,19,20', '（それより前から）〜に心がまえをしていた'],
  ['lit_en_gift_of_magi_opening\t105\t4,5', 'なくなっている'],
  ['lit_en_gift_of_magi_opening\t128\t15,16', 'なくなっていた'],
  ['lit_en_ryecroft_spring\t60\t22,23', '満足している'],
  ['writing:wt_5_local_food\t4\t4,6', 'つながっている'],
  ['writing:wt_5_local_food\t8\t1,2', '驚いた'],
  ['writing:wt_pre2_alcohol_guideline\t6\t9,10', '欠陥があった'],
  ['lit_en_alice_rabbit_hole\t57\t14,15,16,17', '〜するつもりはなかった'],
  ['writing:wt_5_local_food\t25\t6,7', '〜するつもりだ'],
])

test('印と訳の形が合う（例外は状態・感情の受け身と be going to として名前で認めたものだけ）', () => {
  const bad = []
  const seen = new Set()
  for (const [key, items] of bySentence) {
    for (const item of items) {
      const gloss = item.gloss.slice(item.label.length).trim()
      if (!gloss) continue
      for (const [name, applies, ok] of RULES) {
        if (!applies(item.label) || ok(gloss)) continue
        const id = `${key}\t${item.indices.join(',')}`
        if (ALLOWED.get(id) === gloss) seen.add(id)
        else bad.push(`${name} ${id} ${item.label} ${gloss}`)
      }
    }
  }
  assert.deepEqual(bad, [])
  assert.deepEqual([...ALLOWED.keys()].filter((id) => !seen.has(id)), [], '例外の表に今は合わない行がある')
})

test('利用者が見つけた過去完了と、同じ型の代表が文法どおりの訳になっている', () => {
  // how they had grown it：過去完了は「（それまでに）育てていた」。
  assert.equal(readingRoleAt('p_3_school_garden', 12, 16)?.gloss, '過完 （それまでに）育てていた')
  // do not need to：否定が訳に出る。are taught：受け身が訳に出る。
  assert.equal(readingRoleAt('p_4_library_event', 6, 9)?.gloss, '否 〜する必要はない')
  assert.equal(readingRoleAt('p_pre2_museum_volunteers', 6, 11)?.gloss, '受 教えられる')
  // There were（過去）は were まで下線を引いて「〜がいた」。
  assert.deepEqual(readingRoleAt('lit_en_tale_two_cities_times', 2, 0), { indices: [0, 1], gloss: '誘 〜がいた', usage: null, unitJa: '' })
  // would have removed：仮定の完了。
  assert.equal(readingRoleAt('p_2_factory_museum', 14, 3)?.gloss, '仮完 なくしていた（だろう）')
})
