// 使い方: node scripts/common-reading-rules-doc.mjs          … docs/common-reading-rules.md を書き直す
//         node scripts/common-reading-rules-doc.mjs --check  … 書き直すと変わるなら終了コード1（tests/common-reading-rules.test.mjs が使う）
//
// 英語の長文と現代文の共通の読解ルールの体系（docs/audits/common-reading-rules.json）と、
// ルールのもとになった表との照合（docs/audits/common-reading-rules-source-check.json）を、人が読む文書にする。
// 中身は JSON に手で書く。この道具は並べるだけ（requests/2026-12-19-common-reading-rules.json）。
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { READING_RULES } from '../src/data/reading-rules.js'
import { GENDAI_RULES, GENDAI_RULE_PHASES } from '../src/data/gendai/rules.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const SYSTEM_PATH = join(ROOT, 'docs/audits/common-reading-rules.json')
export const SOURCE_CHECK_PATH = join(ROOT, 'docs/audits/common-reading-rules-source-check.json')
export const DOC_PATH = join(ROOT, 'docs/common-reading-rules.md')

// 今のアプリのルールの番号（英1〜英30・現1〜現35。書き出しの順と同じ：英語は並び順、現代文は段階の順）
export function appRuleNumbers() {
  const numbers = new Map()
  READING_RULES.forEach((rule, index) => numbers.set(`en:${rule.id}`, `英${index + 1}`))
  let count = 0
  for (const phase of GENDAI_RULE_PHASES) {
    for (const rule of GENDAI_RULES.filter((item) => item.phase === phase.id)) numbers.set(`ja:${rule.id}`, `現${++count}`)
  }
  return numbers
}

export function renderDoc() {
  const system = JSON.parse(readFileSync(SYSTEM_PATH, 'utf8'))
  const check = JSON.parse(readFileSync(SOURCE_CHECK_PATH, 'utf8'))
  const numbers = appRuleNumbers()
  const sources = new Map(system.sources.map((source) => [source.id, source]))
  const marks = new Map(system.marks.kinds.map((kind) => [kind.id, kind]))
  const cite = (ids) => ids.map((id) => {
    const source = sources.get(id)
    return source.url ? `[${source.short}](${source.url})` : source.short
  }).join('、')
  // 今のルールの題は書き写さない（ほかの所で題を直すたびに、この文書が古くなるため）。番号と id だけ。
  const appList = (lang, ids) => ids.map((id) => `${numbers.get(`${lang}:${id}`)}（${id}）`).join('、') || 'なし'
  const L = []
  const p = (line = '') => L.push(line)

  p('# 英語の長文と現代文の共通の読解ルール')
  p()
  p('このファイルは `node scripts/common-reading-rules-doc.mjs` が `docs/audits/common-reading-rules.json` から書き出します。直すときは JSON を直してください。依頼の記録は `requests/2026-12-19-common-reading-rules.json`、目印の案は [reading-marks-proposal.html](reading-marks-proposal.html) です。')
  p()
  p('アプリの画面とデータはまだ変えていません。体系が決まってから、英語の長文と現代文のルールの画面に入れます。')
  p()
  p(`## ${system.principle.title}`)
  p()
  p(system.principle.text)
  p()
  p(`出どころ：${cite(system.principle.sources)}`)
  p()
  p('## 体系の全体')
  p()
  p('| 段階 | 共通ルール | 今の英語のルール | 今の現代文のルール |')
  p('| --- | --- | --- | --- |')
  let number = 0
  const ruleNumbers = new Map()
  for (const phase of system.phases) {
    for (const rule of system.rules.filter((item) => item.phase === phase.id)) {
      ruleNumbers.set(rule.id, ++number)
      p(`| ${phase.step}. ${phase.label} | 共${number}．${rule.title} | ${rule.en.map((id) => numbers.get(`en:${id}`)).join('・') || '（なし）'} | ${rule.ja.map((id) => numbers.get(`ja:${id}`)).join('・') || '（なし）'} |`)
    }
  }
  p()
  p(`共通ルール ${system.rules.length}件に、今の英語のルール ${READING_RULES.length}件と現代文のルール ${GENDAI_RULES.length}件をすべて割り当てました。「（なし）」は、今のアプリにはまだその言語のルールがないことを示します。13件とも、もう片方の言語にも同じ読み方があることを出どころで確かめました（下の「片方の言語にしかなかったルールの調べ」）。`)
  p()

  for (const phase of system.phases) {
    p(`## 段階${phase.step}　${phase.label}`)
    p()
    p(phase.purpose)
    for (const rule of system.rules.filter((item) => item.phase === phase.id)) {
      p()
      p(`### 共${ruleNumbers.get(rule.id)}．${rule.title}`)
      p()
      p(rule.short)
      p()
      p('**手順**')
      p()
      rule.steps.forEach((step, index) => p(`${index + 1}. ${step}`))
      p()
      p(`**英語の例**　${rule.exampleEn.en}`)
      p(`→ ${rule.exampleEn.ja}`)
      p()
      p(`**現代文の例**　${rule.exampleJa.text}`)
      p(`→ ${rule.exampleJa.reading}`)
      p()
      p(`**英語と日本語のちがい**　${rule.difference}`)
      p()
      p(`**注意**　${rule.caution}`)
      p()
      if (rule.marks.length) p(`**目印**　${rule.marks.map((id) => marks.get(id).name).join('・')}`)
      p(`**今の英語のルール**　${appList('en', rule.en)}`)
      p(`**今の現代文のルール**　${appList('ja', rule.ja)}`)
      if (rule.sources.length) p(`**出どころ**　${cite(rule.sources)}`)
    }
    p()
  }

  p('## 誤りの選択肢の型')
  p()
  p(system.distractorTypes.about.replace('sources の数が、', '「資料の数」は、').replace('lastTwo は、', '「2択で疑う」は、'))
  p()
  p('| 型 | どんな誤りか | 英語の例 | 日本語の例 | 資料の数 | 2択で疑う |')
  p('| --- | --- | --- | --- | --- | --- |')
  for (const type of [...system.distractorTypes.types].sort((a, b) => b.sources.length - a.sources.length)) {
    p(`| ${type.name} | ${type.text} | ${type.enExample} | ${type.jaExample} | ${type.sources.length} | ${type.lastTwo ? '疑う' : ''} |`)
  }
  p()
  p(`資料：${cite([...new Set(system.distractorTypes.types.flatMap((type) => type.sources))])}`)
  p()

  p('## 片方の言語にしかなかったルールの調べ')
  p()
  p(system.oneSidedSearch.about)
  p()
  p('| 共通ルール | 今ないのは | 見つかったか | 確かめたこと | 出どころ |')
  p('| --- | --- | --- | --- | --- |')
  for (const item of system.oneSidedSearch.items) {
    const rule = system.rules.find((entry) => entry.id === item.rule)
    p(`| 共${ruleNumbers.get(item.rule)}．${rule.title} | ${item.missingIn === 'en' ? '英語' : '現代文'} | ${item.found ? 'あり' : 'なし'} | ${item.note} | ${cite(item.sources)} |`)
  }
  p()

  p('## もとの表との照合（アプリのルールが一人歩きしていないか）')
  p()
  p('ルールのもとになった表（教材コンテンツ.xlsx の「読解100」「現代文」シート）の全行と、アプリの全ルールを1件ずつ照らしました。表の文は写さず、自分の言葉の要約だけを `docs/audits/common-reading-rules-source-check.json` に置いています。')
  p()
  const s = check.summary
  p(`- 英語の表：${s.englishSheetRows}行中、アプリのルールに入っている ${s.englishStatus.reflected}行、一部だけ ${s.englishStatus.partial}行、どのルールにもない ${s.englishStatus['not-in-app']}行。入っていない行は、ほとんどが仮定法・as・of・should have などの一文の訳し方の細目です（共通ルールでは「一文の骨組みをつかむ」段の英語の道具）。`)
  p(`- 現代文の表：${s.gendaiSheetRows}行すべてが、どれかのルールに入っています。`)
  p()
  p('**一人歩き・食いちがいとして見つけたもの**')
  p()
  for (const rule of check.appRules.filter((item) => item.note)) {
    p(`- ${numbers.get(`${rule.lang}:${rule.id}`)}（${rule.id}、印：${rule.label}）：${rule.note}`)
  }
  p()
  p('**英語の表でアプリのどのルールにもない行**（要約）')
  p()
  p(check.englishSheet.filter((row) => row.status === 'not-in-app').map((row) => `${row.row} ${row.summary}`).join('／'))
  p()

  p('## 目印の案')
  p()
  p(`${system.marks.about}。全${system.marks.kinds.length}種類。`)
  p()
  p('| 目印 | 今のアプリの形 | 新しい案 | 書く手間 |')
  p('| --- | --- | --- | --- |')
  for (const kind of system.marks.kinds) p(`| ${kind.name} | ${kind.now || '（なし）'} | ${kind.shape} | ${kind.strokes} |`)
  p()

  p('## 出どころの一覧')
  p()
  for (const source of system.sources) p(`- ${source.url ? `[${source.label}](${source.url})` : source.label}`)
  p()
  return L.join('\n')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = renderDoc()
  if (process.argv.includes('--check')) {
    const now = readFileSync(DOC_PATH, 'utf8')
    if (now !== text) {
      console.error('docs/common-reading-rules.md が JSON と合いません。node scripts/common-reading-rules-doc.mjs で書き直してください')
      process.exitCode = 1
    }
  } else {
    writeFileSync(DOC_PATH, text)
    console.log(`書き出しました：${DOC_PATH}`)
  }
}
