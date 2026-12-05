// 社会・理科の全12冊の中身に誤りや直す余地がないかを、全件の機械の照らし合わせと要所の全文読みで確かめる
// （requests/2026-12-05-subject-content-audit.json）。2026-12-05 利用者「社会・理科のコンテンツに誤りがないか、
// コンテンツを改善する余地がないか、監査・修正しなさい。」範囲は利用者の答え「機械で全件＋要所を読む」。
//   検査（detectors）… 全問題・全語句・全要点を機械で照らし合わせ、引っかかったものを全件読む。直したものは引っかからなくなり、
//                       正しいと決めたものは台帳 docs/audits/subject-content-audit-2026-12-05.json の ok に理由を書く。
//   書き直しの読み    … 2026-12-05 に書き直した誤りの選択肢（choiceRewrites.js）を問題ごとに読み、指紋を rewritesRead に残す。
//   物理・化学の読み  … 2026-12-04 に作った物理・化学の全64単元を全文読み、指紋を unitsRead に残す。
//   node scripts/checks/subject-content-audit.mjs              検査で引っかかったものが、すべて直っているか台帳にある
//   node scripts/checks/subject-content-audit.mjs --list       まだ読んでいない引っかかりを並べる（--detector 名 でしぼる）
//   node scripts/checks/subject-content-audit.mjs --rewrites   書き直した全問題を読んだ記録が今の中身と合う
//   node scripts/checks/subject-content-audit.mjs --units      物理・化学の全単元を読んだ記録が今の中身と合う
//   node scripts/checks/subject-content-audit.mjs --stamp-rewrites id…   読んだ問題の指紋を押す（--all で全部）
//   node scripts/checks/subject-content-audit.mjs --stamp-units id…      読んだ単元の指紋を押す
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_SUBJECT_QUESTIONS, ALL_SUBJECT_TERMS, ALL_SUBJECT_UNITS } from '../../src/data/subjects/index.js'
import { CHOICE_REWRITES } from '../../src/data/subjects/choiceRewrites.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const CONTENT_AUDIT_PATH = path.join(ROOT, 'docs/audits/subject-content-audit-2026-12-05.json')
export const READ_BOOKS = Object.freeze(['physics', 'chemistry'])

const hash = (value) => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex').slice(0, 16)
export const readContentAudit = () => JSON.parse(readFileSync(CONTENT_AUDIT_PATH, 'utf8'))
const writeContentAudit = (ledger) => writeFileSync(CONTENT_AUDIT_PATH, `${JSON.stringify(ledger, null, 2)}\n`)

const withoutFigure = (value) => JSON.parse(JSON.stringify(value, (key, item) => (key === 'figure' ? undefined : item)))
export const unitReadFingerprint = (unit) => hash(withoutFigure({ goal: unit.goal, exam: unit.exam, points: unit.points, terms: unit.terms, questions: unit.questions }))
const questionById = () => new Map(ALL_SUBJECT_QUESTIONS.map((question) => [question.id, question]))
export const rewriteReadFingerprint = (question) => hash({ text: question.text, answer: question.answer, choices: question.choices, notes: question.notes, rewrites: CHOICE_REWRITES[question.id] })

/** 問題・語句・要点の文を、場所の名前つきで並べる。 */
export function contentStrings() {
  const rows = []
  const walk = (where, value) => {
    if (typeof value === 'string') rows.push([where, value])
    else if (Array.isArray(value)) value.forEach((item, index) => walk(`${where}[${index}]`, item))
    else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) if (key !== 'figure') walk(`${where}.${key}`, item)
  }
  for (const unit of ALL_SUBJECT_UNITS) {
    walk(`${unit.id}.goal`, unit.goal)
    walk(`${unit.id}.exam`, unit.exam)
    unit.points.forEach((point, index) => walk(`${unit.id}.points[${index}]`, { heading: point.heading, body: point.body, read: point.read }))
  }
  for (const term of ALL_SUBJECT_TERMS) walk(term.id, { term: term.term, meaning: term.meaning, note: term.note })
  for (const question of ALL_SUBJECT_QUESTIONS) {
    const { id, unitId, subject, book, level, kind, figure, ...rest } = question
    walk(id, rest)
  }
  return rows
}

const NEGATED = /誤って|誤り|適切でない|適当でない|正しくない|あてはまらない|当てはまらない|ないもの|でないもの|異なるもの|ちがうもの|違うもの|まちがって|間違って|関係のない|関係しない|含まれない|ふくまれない|入らない/
export const isNegatedQuestion = (question) => NEGATED.test(question.text)
const normalize = (text) => String(text).replace(/[\s、。，．・「」『』（）()]/g, '')
const chars = (text) => [...String(text)].length

const BRACKETS = [['（', '）'], ['「', '」'], ['『', '』'], ['(', ')'], ['【', '】'], ['〔', '〕'], ['［', '］']]

export const DETECTORS = {
  /** 括弧の開きと閉じの数が合わない。 */
  bracket: () => contentStrings().flatMap(([where, text]) => {
    const bad = BRACKETS.filter(([open, close]) => text.split(open).length !== text.split(close).length)
    return bad.length ? [{ where, text, message: `括弧の数が合わない（${bad.map((pair) => pair.join('')).join('・')}）` }] : []
  }),
  /** 同じ助詞・句読点が2つ重なる、句読点の重なり、日本語の間の半角の句読点。 */
  typo: () => contentStrings().flatMap(([where, text]) => {
    const found = [
      // 「こととして」「とともに」「でできた」「はたらく」「ものの」「ばねののび」などのふつうの並びを除いた、助詞の重なり
      ...text.matchAll(/(?<![こごどるもさ])とと(?![もしなりらえけ])|(?<!ま)でで(?!き)|(?<![をにがもらる])はは(?![たじなかんられ虫])|(?<![もとき])のの(?![びちぼあ])|にに(?![ごぎがおぎ])|をを|がが/g),
      ...text.matchAll(/[、。]{2,}|、。|。、/g),
      ...text.matchAll(/[ぁ-んァ-ヶ一-龠][,.][ぁ-んァ-ヶ一-龠]/g),
    ].map((match) => match[0])
    return found.length ? [{ where, text, message: `書き誤りの疑い（${found.join('・')}）` }] : []
  }),
  /** 選ぶ問題で、正解が選択肢にない・同じ選択肢が2つある・選択肢に説明がない。 */
  choiceShape: () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice').flatMap((question) => {
    const problems = []
    if (!question.choices.includes(question.answer)) problems.push('正解が選択肢にない')
    if (new Set(question.choices.map(normalize)).size !== question.choices.length) problems.push('同じ選択肢がある')
    for (const choice of question.choices) if (!String(question.notes?.[choice] ?? '').trim()) problems.push(`「${choice}」に説明がない`)
    return problems.length ? [{ where: question.id, text: question.text, message: problems.join('・') }] : []
  }),
  /** 正解の説明が「誤り」と言う、誤りの説明が「正しい」と言う（「誤っているもの」を選ぶ問題は逆）。 */
  notePolarity: () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice').flatMap((question) => {
    const negated = isNegatedQuestion(question)
    const rows = []
    for (const choice of question.choices) {
      const note = String(question.notes?.[choice] ?? '')
      const saysWrong = /^(誤り|誤っ|まちが|間違|ちがう|違う|あてはまらない|当てはまらない|正しくない|不適切)/.test(note)
      const saysRight = /^(正しい|正解|適切|あてはまる|当てはまる)/.test(note)
      const isAnswer = choice === question.answer
      const expectsRight = negated ? !isAnswer : isAnswer
      if ((expectsRight && saysWrong) || (!expectsRight && saysRight)) rows.push({ where: `${question.id}.notes.${choice}`, text: `${question.text}／${choice}：${note}`, message: `${isAnswer ? '正解' : '誤り'}の説明の言い出しが${saysWrong ? '「誤り」' : '「正しい」'}（${negated ? '誤りを選ぶ問題' : '正しいものを選ぶ問題'}）` })
    }
    return rows
  }),
  /** 解説が、正解を書かずに誤りの選択肢だけを書いている。 */
  explanationNamesWrong: () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice' && !isNegatedQuestion(question)).flatMap((question) => {
    const explanation = String(question.explanation ?? '')
    const answer = String(question.answer)
    if (chars(answer) > 12 || explanation.includes(answer)) return []
    const wrong = question.choices.filter((choice) => choice !== answer && chars(choice) >= 3 && chars(choice) <= 12 && explanation.includes(choice) && !answer.includes(choice))
    return wrong.length ? [{ where: question.id, text: `${question.text}／正解「${answer}」／解説：${explanation}`, message: `解説が正解を書かず、誤りの「${wrong.join('」「')}」を書いている` }] : []
  }),
  /** 同じ問い（図なし）で、答えがちがう問題。 */
  sameQuestionDifferentAnswer: () => {
    const groups = new Map()
    for (const question of ALL_SUBJECT_QUESTIONS) {
      if (question.figure || question.kind === 'written' || question.kind === 'order') continue
      const key = normalize(question.text)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(question)
    }
    return [...groups.values()].filter((group) => new Set(group.map((question) => normalize(question.answer))).size > 1).map((group) => ({
      where: group.map((question) => question.id).join('+'),
      text: `${group[0].text}／${group.map((question) => `${question.id}=${question.answer}`).join('／')}`,
      message: '同じ問いで答えがちがう',
    }))
  },
  /** 語句の説明が語句そのものを言い直すだけ・説明が空・同じ冊に同じ語句が2つある。 */
  termShape: () => {
    const rows = []
    const seen = new Map()
    for (const term of ALL_SUBJECT_TERMS) {
      const name = term.term.replace(/（.*?）/g, '')
      const meaning = String(term.meaning ?? '').trim()
      if (!meaning) rows.push({ where: term.id, text: term.term, message: '語句の説明がない' })
      else if (normalize(meaning).replace(/のこと$/, '') === normalize(name)) rows.push({ where: term.id, text: `${term.term}：${meaning}`, message: '語句の説明が語句を言い直すだけ' })
      else if (meaning.startsWith(name) && chars(meaning) < chars(name) + 8) rows.push({ where: term.id, text: `${term.term}：${meaning}`, message: '語句の説明が語句で始まり短い' })
      const key = `${term.book}|${normalize(name)}`
      if (seen.has(key)) rows.push({ where: `${seen.get(key)}+${term.id}`, text: term.term, message: '同じ冊に同じ語句が2つある' })
      else seen.set(key, term.id)
    }
    return rows
  },
  /** 2つの選択肢に同じ説明・3問以上で同じ解説（決まり文句）。 */
  boilerplate: () => {
    const rows = []
    const byExplanation = new Map()
    for (const question of ALL_SUBJECT_QUESTIONS) {
      if (question.kind === 'choice') {
        const notes = Object.entries(question.notes ?? {})
        const byNote = new Map()
        for (const [choice, note] of notes) {
          if (!byNote.has(note)) byNote.set(note, [])
          byNote.get(note).push(choice)
        }
        // 同じ理由で誤りになる選択肢が、理由を書いた同じ説明を持つのは正しい（例「千葉県の農産物。」）。理由のない決まり文句の重なりだけを拾う。
        for (const [note, choices] of byNote) if (choices.length > 1 && isGenericNote(note)) rows.push({ where: question.id, text: `${question.text}／「${choices.join('」「')}」：${note}`, message: '2つ以上の選択肢に同じ決まり文句の説明' })
      }
      const explanation = String(question.explanation ?? '').trim()
      if (explanation) {
        if (!byExplanation.has(explanation)) byExplanation.set(explanation, [])
        byExplanation.get(explanation).push(question)
      }
    }
    for (const [explanation, group] of byExplanation) {
      if (group.length < 3 || new Set(group.map((question) => normalize(question.answer ?? question.model ?? question.items))).size < 2) continue
      rows.push({ where: group.map((question) => question.id).join('+'), text: explanation, message: `${group.length}問で同じ解説` })
    }
    return rows
  },
  /** 数を入れる問題で、手順の最後の行に答えの数がない。 */
  numberSteps: () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'number').flatMap((question) => {
    const steps = question.steps ?? []
    const last = String(steps.at(-1) ?? '')
    const answer = String(question.answer)
    const forms = new Set([answer, answer.replace(/\.0+$/, ''), Number(answer).toLocaleString('en-US'), Number(answer).toFixed(1), Number(answer).toFixed(2)])
    const normalized = last.replace(/[，,]/g, '').replace(/−/g, '-')
    if (!steps.length) return [{ where: question.id, text: question.text, message: '手順がない' }]
    if ([...forms].some((form) => normalized.includes(form.replace(/,/g, '')))) return []
    return [{ where: question.id, text: `${question.text}／答え ${answer}${question.unit ?? ''}／最後の手順：${last}`, message: '手順の最後の行に答えの数がない' }]
  }),
  /** 冊・単元をまたいで、同じ語句のすぐそばに違う数値（単位つき）が書かれている。 */
  numberConflict: () => {
    const names = new Set()
    for (const term of ALL_SUBJECT_TERMS) {
      const name = term.term.replace(/（.*?）|\(.*?\)/g, '').trim()
      if (chars(name) >= 2 && !/^[\d０-９]/.test(name)) names.add(name)
    }
    const UNIT = '(?:km²|km2|km|m|mm|cm|万人|億人|万km²|万|億|%|％|℃|度|か国|kg|t|g|L|mL|Pa|hPa|J|W|V|A|Ω|N|Hz)'
    const pattern = new RegExp(`(\\d[\\d,，.]*)\\s?(${UNIT.slice(3, -1)})(?![a-zA-Z²])`, 'g')
    const found = new Map()
    // 事実の文だけを見る：社会の冊の要点・語句・解説・正解の説明・読み方・手順・模範解答（問題ごとに決めた数や、わざと誤らせた選択肢の数は見ない）。
    const socialUnits = new Set(ALL_SUBJECT_UNITS.filter((unit) => unit.subject === 'social').map((unit) => unit.id))
    const answerNote = new Map(ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice').map((question) => [question.id, `${question.id}.notes.${question.answer}`]))
    const isFact = (where) => {
      const unitId = where.match(/^[a-z]+\d*-\d+/)?.[0]
      if (!socialUnits.has(unitId)) return false
      if (/^[a-z]+\d*-\d+(\.(goal|exam|points)|-t\d+)/.test(where)) return true
      const id = where.match(/^[a-z]+\d*-\d+-q\d+/)?.[0]
      return /\.(explanation|read|steps|model)/.test(where) || where === answerNote.get(id)
    }
    const SKIP = /^(東経|北緯|南緯|西経|緯度|経度|経線|緯線|標準時子午線|標準時|赤道|時差|日付変更線|海里)$/
    for (const name of [...names]) if (SKIP.test(name)) names.delete(name)
    for (const [where, text] of contentStrings().filter(([where]) => isFact(where))) for (const sentence of text.split(/[。\n]/)) {
      const numbers = [...sentence.matchAll(pattern)].map((match) => ({ value: match[1].replace(/[,，]/g, ''), unit: match[2], at: match.index }))
      if (!numbers.length) continue
      for (const name of names) {
        const at = sentence.indexOf(name)
        if (at < 0) continue
        const near = numbers.filter((number) => number.at >= at + name.length && number.at - (at + name.length) <= 8)
        if (near.length !== 1 || numbers.length > 2) continue
        const key = `${name}|${near[0].unit}`
        if (!found.has(key)) found.set(key, new Map())
        const byValue = found.get(key)
        if (!byValue.has(near[0].value)) byValue.set(near[0].value, [])
        byValue.get(near[0].value).push(`${where}：${sentence}`)
      }
    }
    return [...found].filter(([, byValue]) => byValue.size > 1).map(([key, byValue]) => ({
      where: key,
      text: [...byValue].map(([value, places]) => `${value}（${places.length}か所）例：${places[0]}`).join('\n'),
      message: `同じ語句のそばに違う数値（${[...byValue.keys()].join('・')}）`,
    }))
  },
}

/** 理由を書かない決まり文句の選択肢の説明（2026-12-05 に書き直す対象にした型）。 */
export const GENERIC_NOTE = /^(資料では、)?(表|地図|図|年表|グラフ|雨温図|矢印|流れ|史料|資料)?(とは|には|では、|の数と|にそのような内容は)?(ちがう|違う|書かれていない|ない|異なる)。$|^(ちがう|逆である|逆になっている|向きが逆である|理由ではない|内容ではない|事実と異なる|そのようなことはない|そのような決まりはない|この文は正しい|正しい|誤り|組み合わせがちがう)。$/
// 「特色ではない。」「表にない。」「事実ではない。」のように、問いの言葉を打ち消すだけで理由を書かない型（最初の型の書き直しのあとに見つけた残り）。
export const GENERIC_NOTE_2 = /^((主な|おもな|日本の|進出の|表の|宗教の|防災の|捨てる|閉じる|冬眠の|殻の|宣言の|条約の|政策の)?(特色|ねらい|結果|理由|目的|内容|背景|条件|対象|利点|きっかけ|意味|決まり|措置|要請|手段|訴え|事実|原因|開発|由来|使い道|名前)(では|で)ない|(年表|表|史料|図|地図|グラフ|資料)に(は)?ない|わからない|わかることではない|そうではない|そうとは限らない|必ずではない|逆|順序が逆|順がちがう|表とは逆|変化の向きが逆|時代がちがう|内容がちがう|理由はちがう|それは利点ではない|それは問題ではない|どれも正しい|これは正しい出来事)。$/
export const isGenericNote = (note) => GENERIC_NOTE.test(note) || GENERIC_NOTE_2.test(note)
export const genericNotes = () => ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice').flatMap((question) => question.choices.filter((choice) => isGenericNote(String(question.notes?.[choice] ?? ''))).map((choice) => ({ question, choice, note: question.notes[choice] })))

export const flagKey = (detector, flag) => `${detector}|${flag.where}|${hash(flag.text)}`

export function detectorFlags() {
  const flags = []
  for (const [detector, run] of Object.entries(DETECTORS)) for (const flag of run()) flags.push({ detector, key: flagKey(detector, flag), ...flag })
  return flags
}

export function contentAuditReport(ledger = readContentAudit()) {
  const flags = detectorFlags()
  const ok = ledger.ok ?? {}
  const unread = flags.filter((flag) => !ok[flag.key])
  const live = new Set(flags.map((flag) => flag.key))
  const stale = Object.keys(ok).filter((key) => !live.has(key))
  return { flags, unread, stale }
}

export function rewritesReport(ledger = readContentAudit()) {
  const byId = questionById()
  const read = ledger.rewritesRead ?? {}
  const problems = []
  for (const id of Object.keys(CHOICE_REWRITES)) {
    const question = byId.get(id)
    if (!question) problems.push(`${id}: 問題がない`)
    else if (read[id] !== rewriteReadFingerprint(question)) problems.push(`${id}: ${read[id] ? '読んだあとに変わった' : 'まだ読んでいない'}`)
  }
  return { total: Object.keys(CHOICE_REWRITES).length, problems }
}

export const readUnits = () => ALL_SUBJECT_UNITS.filter((unit) => READ_BOOKS.includes(unit.book))
export function unitsReport(ledger = readContentAudit()) {
  const read = ledger.unitsRead ?? {}
  const problems = readUnits().filter((unit) => read[unit.id] !== unitReadFingerprint(unit)).map((unit) => `${unit.id}（${unit.title}）: ${read[unit.id] ? '読んだあとに変わった' : 'まだ読んでいない'}`)
  return { total: readUnits().length, problems }
}

function main() {
  const args = process.argv.slice(2)
  const ledger = readContentAudit()
  if (args[0] === '--stamp-rewrites' || args[0] === '--stamp-units') {
    const isUnits = args[0] === '--stamp-units'
    const field = isUnits ? 'unitsRead' : 'rewritesRead'
    const byId = isUnits ? new Map(readUnits().map((unit) => [unit.id, unit])) : questionById()
    const ids = args.includes('--all') ? (isUnits ? [...byId.keys()] : Object.keys(CHOICE_REWRITES)) : args.slice(1)
    ledger[field] ??= {}
    for (const id of ids) {
      const item = byId.get(id)
      if (!item) { console.error(`${id} がない`); process.exitCode = 1; continue }
      ledger[field][id] = isUnits ? unitReadFingerprint(item) : rewriteReadFingerprint(item)
    }
    ledger[field] = Object.fromEntries(Object.entries(ledger[field]).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
    writeContentAudit(ledger)
    console.log(`${ids.length}件の指紋を押した`)
    return
  }
  if (args[0] === '--generic-notes') {
    const found = genericNotes()
    const total = ALL_SUBJECT_QUESTIONS.filter((question) => question.kind === 'choice').length
    if (found.length) {
      console.error(`❌ 決まり文句の説明：選ぶ問題 ${total}問のうち ${new Set(found.map((item) => item.question.id)).size}問・${found.length}か所が、理由を書かない決まり文句のまま`)
      console.error(found.slice(0, 20).map((item) => `${item.question.id}「${item.choice}」：${item.note}`).join('\n'))
      process.exitCode = 1
    } else console.log(`✅ 決まり文句の説明：選ぶ問題 ${total}問の全選択肢の説明に、理由を書かない決まり文句はない`)
    return
  }
  if (args[0] === '--rewrites' || args[0] === '--units') {
    const report = args[0] === '--units' ? unitsReport(ledger) : rewritesReport(ledger)
    const label = args[0] === '--units' ? '物理・化学の単元' : '書き直した問題'
    if (report.problems.length) {
      console.error(`❌ ${label}：${report.total}件中 ${report.problems.length}件が読んだ記録と合わない`)
      console.error(report.problems.slice(0, 20).join('\n'))
      process.exitCode = 1
    } else console.log(`✅ ${label}：${report.total}件すべて読んだ記録が今の中身と合う`)
    return
  }
  const report = contentAuditReport(ledger)
  if (args[0] === '--list') {
    const only = args.includes('--detector') ? args[args.indexOf('--detector') + 1] : null
    for (const flag of report.unread.filter((item) => !only || item.detector === only)) console.log(`■ ${flag.detector}\t${flag.key}\n  ${flag.message}\n  ${flag.text.replace(/\n/g, '\n  ')}`)
    const counts = {}
    for (const flag of report.unread) counts[flag.detector] = (counts[flag.detector] ?? 0) + 1
    console.log(JSON.stringify(counts))
    return
  }
  const problems = [...report.unread.map((flag) => `${flag.detector} ${flag.where}: ${flag.message}`), ...report.stale.map((key) => `台帳の ok の ${key} は、もう引っかからない`)]
  if (problems.length) {
    console.error(`❌ 社会・理科の中身の検査：${problems.length}件（引っかかり ${report.flags.length}件・読んでいない ${report.unread.length}件・古い記録 ${report.stale.length}件）`)
    console.error(problems.slice(0, 20).join('\n'))
    process.exitCode = 1
    return
  }
  console.log(`✅ 社会・理科の中身の検査：引っかかった ${report.flags.length}件をすべて読み、台帳に正しい理由がある（検査 ${Object.keys(DETECTORS).length}種）`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
