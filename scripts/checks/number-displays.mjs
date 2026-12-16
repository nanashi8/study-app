// 画面（src の .jsx）で数字を出す箇所を全部拾う道具（2026-12-16 依頼 number-display-audit）。
// 拾った行は docs/audits/number-displays.json に、何の数か・判定を1か所ずつ書く。
// 使い方：node scripts/checks/number-displays.mjs [--json]
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'

const ROOT = new URL('../..', import.meta.url).pathname
const NUMBER_WORDS = /(\.length\b|[cC]ount\b|[cC]ount[A-Z]|\b\w*[tT]otal\w*|toLocaleString|\.size\b|\w+Size\b|\.(correct|incorrect|wrong|unknown|unanswered|learned|reviewing|unlearned|due|ready|seen|mastered|done|remaining|passes|attempts|accuracy)\b|\b(due|ready|learned|remaining|score|percent|percentage|rate|accuracy|seen|mastered|streak|days|minutes|seconds|points|num|n|done|position)\b|[sS]core|[pP]ercent|[rR]ate\b|Math\.(round|floor|ceil|max|min)|(index|i|idx|cursor|step|page) \+ 1)/

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (name.endsWith('.jsx')) out.push(path)
  }
  return out
}

// JSX の式 {…} と、文字列の ${…} を取り出す（入れ子の波括弧も数える）。
function expressions(line) {
  const found = []
  for (let i = 0; i < line.length; i += 1) {
    const isTemplate = line[i] === '$' && line[i + 1] === '{'
    if (line[i] !== '{' && !isTemplate) continue
    const start = isTemplate ? i + 2 : i + 1
    let depth = 1
    let j = start
    for (; j < line.length && depth; j += 1) {
      if (line[j] === '{') depth += 1
      else if (line[j] === '}') depth -= 1
    }
    if (!depth) found.push({ expr: line.slice(start, j - 1), template: isTemplate, before: line.slice(0, i) })
    if (isTemplate) i += 1
  }
  return found
}

// 画面に出ない式は外す：見た目・動き・鍵の属性、data- 属性、表示するかどうかの条件だけの式。
const TEXT_ATTRIBUTES = /(?:^|\s)(aria-label|aria-valuetext|title|label|[a-z]\w*Label|subtitle|detail|note|caption|sub|summary|description|heading|message|placeholder|alt|chip|badge|text|hint|value|meta|unitLabel|progressLabel|status|counts|count|total|due|ready|progress|position|score)=$/
function shown({ expr, template, before }) {
  if (!NUMBER_WORDS.test(expr)) return false
  if (template) return true
  const attribute = before.match(/([\w-]+)=$/)
  if (attribute && !TEXT_ATTRIBUTES.test(` ${attribute[1]}=`)) return false
  // オブジェクトの書き方（{ length: 3 }）や関数の引数の中は、画面に出す式ではない。
  if (/^\s*\w+\s*:/.test(expr) || /\(\s*$/.test(before)) return false
  const body = expr.trim()
  // 表示するかどうかだけを決める式（{n > 0 && (…)}・{a ? (…) : …} の条件側）。
  if (/(&&|\?)\s*\(?$/.test(body) || /^!/.test(body)) return false
  if (/^[\w.?]+\s*(>|<|>=|<=|===|!==)\s*[\w.?]+\s*&&/.test(body) && !/&&\s*[\w.?]*(length|count|total|toLocaleString)/.test(body)) return false
  return true
}

export function numberDisplaySites() {
  const sites = []
  for (const path of walk(join(ROOT, 'src')).sort()) {
    const file = relative(ROOT, path)
    const lines = readFileSync(path, 'utf8').split('\n')
    lines.forEach((line, index) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return
      if (/^(import|export \{)/.test(trimmed)) return
      const hits = expressions(line).filter(shown)
      if (!hits.length) return
      // 行の中身で指紋を取る（行番号がずれても同じ箇所と分かる。同じ中身の行は何個目かで分ける）。
      const base = createHash('sha1').update(`${file}\n${trimmed}`).digest('hex').slice(0, 12)
      const nth = sites.filter((site) => site.base === base).length
      sites.push({ id: nth ? `${base}-${nth}` : base, base, file, line: index + 1, text: trimmed.slice(0, 220) })
    })
  }
  return sites.map(({ base, ...site }) => site)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const sites = numberDisplaySites()
  if (process.argv.includes('--json')) console.log(JSON.stringify(sites, null, 1))
  else {
    const files = new Set(sites.map((site) => site.file))
    for (const site of sites) console.log(`${site.id} ${site.file}:${site.line} ${site.text}`)
    console.log(`${files.size}ファイル・${sites.length}か所`)
  }
}
