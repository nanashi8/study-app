// 社会の読みにくい語句に、文中のどこに出てもふりがなが付くかを全件確かめる（requests/2026-12-05-social-term-furigana.json）。
// 2026-12-05 利用者「社会の問題となる用語や地名や自然等には、ふりがなを表示してください。有珠山とか読めない生徒もいるはずです。」
// 付ける範囲は利用者が「読みにくい語だけ文中すべてに」と決めた。読みにくい語は次の2つ。
//   1. 小学校で習わない漢字（学年別漢字配当表の1,026字にない字）をふくむ語句 → その字はすべて読みがなに覆われる。
//   2. 字は易しくても読み方が特別な語句（有珠山・黒潮・世論・人物名など）→ 1語ずつ読んで決め、台帳に残す。
// 辞書の語が長い語の途中に当たる所は全件読み、読みが合うものを台帳に残す（合わないものは長い語の読みを足して直した）。
//   node scripts/checks/social-term-furigana.mjs          確かめる
//   node scripts/checks/social-term-furigana.mjs --stamp  読んで決めたあとに、台帳の「易しい語」と「途中当たり」を今の中身で書き直す
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { SOCIAL_TERM_READINGS } from '../../src/data/subjects/socialTermReadings.js'
import { tokenizeSubjectText } from '../../src/lib/subjectText.js'
import { subjectTexts } from './junior-social-science-katakana-names.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const SOCIAL_TERM_FURIGANA_LEDGER_PATH = path.join(ROOT, 'docs/audits/social-term-furigana.json')

// 学年別漢字配当表（小学校学習指導要領、2020年度から。第1学年〜第6学年）。
export const GAKUNEN_KANJI = Object.freeze([
  '一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六',
  '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話',
  '悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和',
  '愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚潟完官管関観願岐希季旗器機議求泣給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最埼材崎昨札刷察参産散残氏司試児治滋辞鹿失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博阪飯飛必票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録',
  '圧囲移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼紀基寄規喜技義逆久旧救居許境均禁句型経潔件険検限現減故個護効厚耕航鉱構興講告混査再災妻採際在財罪殺雑酸賛士支史志枝師資飼示似識質舎謝授修述術準序招証象賞条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築貯張停提程適統堂銅導得毒独任燃能破犯判版比肥非費備評貧布婦武復複仏粉編弁保墓報豊防貿暴脈務夢迷綿輸余容略留領歴',
  '胃異遺域宇映延沿恩我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴券絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除承将傷障蒸針仁垂推寸盛聖誠舌宣専泉洗染銭善奏窓創装層操蔵臓存尊退宅担探誕段暖値宙忠著庁頂腸潮賃痛敵展討党糖届難乳認納脳派拝背肺俳班晩否批秘俵腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優預幼欲翌乱卵覧裏律臨朗論',
])
export const EDU_KANJI = new Set(GAKUNEN_KANJI.join(''))
// 「々」「〆」は繰り返しなどの記号で、読みにくい字には数えない。
const isHardChar = (char) => HAN.test(char) && !'々〆'.includes(char) && !EDU_KANJI.has(char)

const HAN = /\p{Script=Han}/u
const RUN_CHAR = /[\p{Script=Han}々〆ヶ]/u

/** 社会の、漢字をふくむ語句名（重なりなし）。 */
export function socialKanjiTermNames() {
  const names = new Set()
  for (const unit of ALL_SUBJECT_UNITS) {
    if (unit.subject !== 'social') continue
    for (const term of unit.terms) if (HAN.test(term.term)) names.add(term.term)
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'ja'))
}

/** 語の漢字のうち、読みがなに覆われない字。 */
export function uncoveredKanji(text) {
  return tokenizeSubjectText(text).filter((segment) => !segment.reading)
    .flatMap((segment) => [...segment.text]).filter((char) => HAN.test(char) && !'々〆'.includes(char))
}

export const isHardTerm = (name) => [...name].some(isHardChar)

/** 全文で、辞書の語が長い漢字の並びの途中に当たる所（「並び\t語\t読み」）。 */
export async function readingCrossings() {
  const found = new Set()
  for (const [text] of await subjectTexts()) {
    let pos = 0
    for (const segment of tokenizeSubjectText(text)) {
      if (segment.reading) {
        const before = text[pos - 1] ?? ''
        const after = text[pos + segment.text.length] ?? ''
        if ((RUN_CHAR.test(before) && RUN_CHAR.test(segment.text[0])) || (RUN_CHAR.test(after) && RUN_CHAR.test(segment.text.at(-1)))) {
          let start = pos
          while (start > 0 && RUN_CHAR.test(text[start - 1])) start--
          let end = pos + segment.text.length
          while (end < text.length && RUN_CHAR.test(text[end])) end++
          found.add(`${text.slice(start, end)}\t${segment.text}\t${segment.reading}`)
        }
      }
      pos += segment.text.length
    }
  }
  return [...found].sort((a, b) => a.localeCompare(b, 'ja'))
}

export const readSocialTermFuriganaLedger = () => JSON.parse(readFileSync(SOCIAL_TERM_FURIGANA_LEDGER_PATH, 'utf8'))

/** 決まりに合わない所の一覧（空なら合格）。 */
export async function socialTermFuriganaProblems(ledger = readSocialTermFuriganaLedger()) {
  const problems = []
  const names = socialKanjiTermNames()
  const plain = new Set(ledger.easyPlain)
  for (const name of names) {
    const missing = uncoveredKanji(name)
    if (isHardTerm(name)) {
      const hard = missing.filter(isHardChar)
      if (hard.length) problems.push(`${name}: 小学校で習わない字「${hard.join('')}」に読みがない`)
    } else if (missing.length && !plain.has(name)) {
      problems.push(`${name}: 易しい字だけの語句で、読みを付けるか易しいと決めたかの記録がない`)
    }
  }
  const nameSet = new Set(names)
  for (const name of plain) {
    if (!nameSet.has(name)) problems.push(`台帳の易しい語「${name}」は、今の社会の語句にない`)
    else if (!uncoveredKanji(name).length) problems.push(`台帳の易しい語「${name}」には、もう読みが付いている`)
  }
  const reviewed = new Set(ledger.crossings)
  const current = await readingCrossings()
  for (const crossing of current) if (!reviewed.has(crossing)) problems.push(`長い語の途中に当たる所を読んだ記録がない：${crossing.replaceAll('\t', '｜')}`)
  const currentSet = new Set(current)
  for (const crossing of reviewed) if (!currentSet.has(crossing)) problems.push(`台帳の途中当たり「${crossing.replaceAll('\t', '｜')}」は、今の文にない`)
  const words = SOCIAL_TERM_READINGS.map(([word]) => word)
  if (new Set(words).size !== words.length) problems.push('socialTermReadings.js に同じ語が2回ある')
  return problems
}

async function main() {
  if (process.argv.includes('--stamp')) {
    const ledger = readSocialTermFuriganaLedger()
    const names = socialKanjiTermNames()
    ledger.easyPlain = names.filter((name) => !isHardTerm(name) && uncoveredKanji(name).length)
    ledger.crossings = await readingCrossings()
    ledger.counts = {
      socialKanjiTerms: names.length,
      hardTerms: names.filter(isHardTerm).length,
      easyTerms: names.filter((name) => !isHardTerm(name)).length,
      easyWithReading: names.filter((name) => !isHardTerm(name) && !uncoveredKanji(name).length).length,
      easyPlain: ledger.easyPlain.length,
      crossings: ledger.crossings.length,
    }
    writeFileSync(SOCIAL_TERM_FURIGANA_LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`)
    console.log('✅ 台帳を書き直した', ledger.counts)
    return
  }
  const problems = await socialTermFuriganaProblems()
  if (problems.length) {
    console.error(`❌ 社会の語句のふりがな：${problems.length}件\n${problems.slice(0, 40).join('\n')}`)
    process.exitCode = 1
    return
  }
  const ledger = readSocialTermFuriganaLedger()
  console.log(`✅ 社会の漢字をふくむ語句 ${ledger.counts.socialKanjiTerms}語（読みにくい字をふくむ ${ledger.counts.hardTerms}語はすべて読みがな、易しい字だけの ${ledger.counts.easyTerms}語は1語ずつ決めた）・途中当たり ${ledger.counts.crossings}通りを読んだ記録と一致`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
