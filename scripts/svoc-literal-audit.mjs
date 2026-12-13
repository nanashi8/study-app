// ④文型の直訳（語句ごとの訳）を、指示語・代名詞の訳と、役割（S・V・O・C）と訳の助詞の食いちがいで全件拾い、
// 1件ずつ読んだ記録と合わせる道具（2026-12-11 利用者「文型の指示語でthemの役がそれらをになっていない。
// そのほか文型の表示に誤りがないか確認しなさい。」requests/2026-12-11-svoc-pronoun-literal-audit.json）。
// 誤りは直訳の台帳（src/data/reading-literal/<id>.js）を直す。正しいものだけを、読んでから --stamp で押す。
//
// 拾うもの：
//   pronoun-number … them・they・their・these・those などを「それ」「これ」（単数）で訳している／it・its・this を「それら」で訳している
//   pronoun-person … he・him・his を「彼女」、she・her を「彼」、it を「彼」で訳している
//   pronoun-drop   … 代名詞（that 以外）を含む語句の訳に、指す語の訳（それ・彼・自分・名詞の言いかえなど）がない
//   role-case      … S なのに「を」「に」、O なのに「は」、C なのに「を」、1語の V なのに「を」「は」で終わる
// 使い方：
//   node scripts/svoc-literal-audit.mjs --check            … 読んでいない（記録にない）ものを出す
//   node scripts/svoc-literal-audit.mjs --stamp --note "…" … 今拾っているものを全部、読んだ記録に押す（読んでから）
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { englishReadingTextsWithAnalyses } from './lib/english-reading-sentences.mjs'
import { readingLiteralUnits } from '../src/data/reading-literal/index.js'
import { nestedRolePieces } from '../src/lib/nested-role-layout.js'

const LEDGER = new URL('../docs/audits/svoc-literal-review.json', import.meta.url)
const PRONOUNS = new Set('it its itself they them their theirs themselves he him his himself she her hers herself we us our ours ourselves you your yours yourself i me my mine myself this these those'.split(' '))
const PLURAL = new Set(['they', 'them', 'their', 'theirs', 'themselves', 'these', 'those'])
const SINGULAR = new Set(['it', 'its', 'itself', 'this'])
const MALE = new Set(['he', 'him', 'his', 'himself'])
const FEMALE = new Set(['she', 'her', 'hers', 'herself'])
const JA_POINTER = /それ|これ|あれ|その|この|あの|彼|かれ|自分|わたし|私|ぼく|僕|おれ|おまえ|あなた|きみ|君|われ|我|うち|こちら|そちら|そこ|ここ|そう|こう|ああ|こんな|そんな|あんな|人たち|人々|二人|者/
// --stamp で --note を書かなかったときの、種類ごとの読んだ理由（2026-12-11 に全件読んで決めた）。
const DEFAULT_NOTE = {
  'pronoun-number': '「それぞれ」「それなり」「二人とも」「娘たち」など、数に合う別の言い方',
  'pronoun-person': '人と物・男女に合う言い方',
  'pronoun-drop': '指すものの名詞に言いかえた（ゾウは・ケンは）か、日本語で主語・持ち主を省く自然な言い方（家族と・手に）。目的語の訳し落としは直した',
  'role-case': '英語の語順で訳すので、要素の最後の語句が中の修飾語・目的語で終わる。または否定・対比の「は」、名詞にした句の「〜のを・〜かを」',
}
const tail = (ja) => ja.replace(/[」）)、。—…！？!?\s]+$/u, '')

export async function svocLiteralFindings() {
  const texts = await englishReadingTextsWithAnalyses()
  const findings = []
  let sentences = 0
  let units = 0
  const add = (kind, id, index, en, ja, note) => findings.push({ kind, where: `${id}#${index + 1}`, en, ja, note, key: `${id}#${index + 1}|${kind}|${en}=${ja}` })
  for (const text of texts) {
    text.sentences.forEach((sentence, index) => {
      sentences += 1
      const literal = sentence.literal ?? readingLiteralUnits(text.id, index, sentence.en)
      units += literal.length
      for (const unit of literal) {
        const words = new Set(unit.en.toLowerCase().match(/[a-z]+/g) ?? [])
        const hit = [...words].filter((word) => PRONOUNS.has(word))
        if (!hit.length) continue
        const has = (set) => hit.some((word) => set.has(word))
        if (has(PLURAL) && /それ(?!ら)|これ(?!ら)/.test(unit.ja) && !/それら|これら|彼ら|かれら|人たち|人々|自分たち/.test(unit.ja)) add('pronoun-number', text.id, index, unit.en, unit.ja, '複数の代名詞を単数で訳している')
        if (has(SINGULAR) && !has(PLURAL) && /それら|これら|彼ら/.test(unit.ja)) add('pronoun-number', text.id, index, unit.en, unit.ja, '単数の代名詞を複数で訳している')
        if (has(MALE) && !has(FEMALE) && /彼女/.test(unit.ja)) add('pronoun-person', text.id, index, unit.en, unit.ja, '男性を彼女')
        if (has(FEMALE) && !has(MALE) && /彼(?!女)/.test(unit.ja)) add('pronoun-person', text.id, index, unit.en, unit.ja, '女性を彼')
        if (has(SINGULAR) && !has(PLURAL) && !has(MALE) && !has(FEMALE) && /彼/.test(unit.ja)) add('pronoun-person', text.id, index, unit.en, unit.ja, '物を彼')
        if (!JA_POINTER.test(unit.ja)) add('pronoun-drop', text.id, index, unit.en, unit.ja, '代名詞の訳が見えない')
      }
      // 英作文の問題文の見出し・時刻などの文でないまとまりは構造を持たない（requests/2026-12-13-writing-exam-layers.json）。
      if (!sentence.analysis?.structure) return
      const layout = nestedRolePieces(sentence.analysis.structure, literal, sentence.en)
      if (!layout) return
      const pieces = layout.pieces.filter((piece) => piece.type === 'word')
      const elements = new Map()
      for (const piece of pieces) {
        for (const level of piece.levels) {
          if (!elements.has(level.id)) elements.set(level.id, { level, pieces: [] })
          elements.get(level.id).pieces.push(piece)
        }
      }
      for (const { level, pieces: own } of elements.values()) {
        const phrases = [...new Set(own.map((piece) => piece.phrase))]
        // 語句がこの要素の外の語を含むときは、訳の終わりがこの要素のものとは限らないので見ない。
        const clean = phrases.every((phrase) => pieces.filter((piece) => piece.phrase === phrase).every((piece) => piece.levels.some((other) => other.id === level.id)))
        if (!clean) continue
        const en = phrases.map((phrase) => literal[phrase]?.en ?? '').join(' ')
        const ja = phrases.map((phrase) => literal[phrase]?.ja ?? '').join(' ')
        const end = tail(ja)
        const role = level.code
        let note = ''
        if ((role === 'S' || role === '真S') && /を$/.test(end)) note = 'S なのに「を」'
        else if ((role === 'S' || role === '真S') && /(?<!こと)に$/.test(end) && !/には$/.test(end)) note = 'S なのに「に」'
        else if ((role === 'O' || role === '真O' || role === 'O2') && /(?<![にで])は$/.test(end)) note = 'O なのに「は」'
        else if (role === 'C' && /を$/.test(end)) note = 'C なのに「を」'
        else if (role === 'V' && !/\s/.test(en.trim()) && /(?<!に)(を|は)$/.test(end)) note = '1語の V なのに「を」「は」'
        if (note) add('role-case', text.id, index, en, ja, note)
      }
    })
  }
  return { findings, sentences, units }
}

export function readLedger() {
  try {
    return JSON.parse(readFileSync(LEDGER, 'utf8'))
  } catch {
    return { reviewed: {} }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const { findings, sentences, units } = await svocLiteralFindings()
  const ledger = readLedger()
  if (args.includes('--stamp')) {
    const note = args[args.indexOf('--note') + 1]
    const reviewed = {}
    for (const finding of findings) reviewed[finding.key] = ledger.reviewed[finding.key] ?? (args.includes('--note') ? note : DEFAULT_NOTE[finding.kind])
    writeFileSync(LEDGER, `${JSON.stringify({
      about: '④文型の直訳を、指示語・代名詞の訳と役割と助詞の食いちがいで全件拾い、1件ずつ読んで正しいと決めたもの（scripts/svoc-literal-audit.mjs）。誤りは直訳の台帳を直した',
      sentences,
      units,
      reviewed: Object.fromEntries(Object.entries(reviewed).sort(([a], [b]) => a.localeCompare(b))),
    }, null, 2)}\n`)
    console.log(`押した ${findings.length}件（文 ${sentences}・語句 ${units}）`)
  } else {
    const open = findings.filter((finding) => !(finding.key in ledger.reviewed))
    for (const finding of open) console.log(`${finding.kind}\t${finding.where}\t${finding.note}\t${finding.en} = ${finding.ja}`)
    console.log(`拾ったもの ${findings.length}件・読んでいないもの ${open.length}件（文 ${sentences}・語句 ${units}）`)
    if (open.length) process.exitCode = 1
  }
}
