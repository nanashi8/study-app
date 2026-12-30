// 画面テストで開く「代表」を選ぶ部品（2026-12-09、requests/2026-12-09-test-method-skills.json）。
//
// 全問・全単元を1つずつ画面で開くテストは、1問ごとの中身（説明・解き方・読み取り方の数など）を確かめていたが、
// 画面はデータをそのまま並べるだけなので、中身は画面を使わないデータのテストで全件を確かめる
// （tests/subject-practice-all-questions.test.mjs など。移した先は docs/audits/test-method-split-2026-12-09.md）。
// 画面でしか分からないのは、375px の幅で横にはみ出さないか・図が描かれるか・押して進めるか。これは文が長いほど、
// 途中で折り返せない英数字の並びが長いほど起きやすい。そこで、同じ形（group）の中から、崩れやすさの物差し（measures）
// それぞれでいちばん大きいものと、最初のものを開く。いちばん崩れやすいものが崩れなければ、同じ形のほかも崩れない。
//
//   representatives(items, { group: (item) => 形, measures: { 名前: (item) => 数 } })
//     → 選んだ items（元の順）

/** 途中で折り返せない英数字・記号の並びの長さの最大（日本語は1字ずつ折り返せるので数えない）。 */
export function longestUnbreakable(...texts) {
  let longest = 0
  for (const text of texts.flat(Infinity)) {
    for (const run of String(text ?? '').match(/[A-Za-z0-9.,:;/'’\-+%()=_~^°]+/g) ?? []) longest = Math.max(longest, run.length)
  }
  return longest
}

/** 文の長さの最大。 */
export const longestText = (...texts) => Math.max(0, ...texts.flat(Infinity).map((text) => String(text ?? '').length))

export function representatives(items, { group, measures }) {
  const groups = new Map()
  items.forEach((item, index) => {
    const key = group(item)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push([item, index])
  })
  const picked = new Set()
  for (const members of groups.values()) {
    picked.add(members[0][1])
    for (const measure of Object.values(measures)) {
      let best = members[0]
      let bestValue = -Infinity
      for (const member of members) {
        const value = measure(member[0])
        if (value > bestValue) {
          best = member
          bestValue = value
        }
      }
      picked.add(best[1])
    }
  }
  return [...picked].sort((a, b) => a - b).map((index) => items[index])
}

// 社会・理科の演習の問題の、画面に出る文（問題・選択肢・説明・解説・読み取り方・解き方・模範解答・観点）。
export const questionTexts = (question) => [
  question.text,
  question.choices ?? [],
  Object.values(question.notes ?? {}),
  question.explanation,
  question.read ?? [],
  question.steps ?? [],
  question.model ?? '',
  (question.rubric ?? []).flat(),
  question.items ?? [],
  question.arrange ? [question.arrange.tiles, question.arrange.extras.flat(), question.arrange.hint] : [],
]

/** 社会・理科の演習の問題の代表：教科・形・段階・図の種類・読み取り方の有無ごとに、いちばん長い文・いちばん長い切れない並び・いちばん長い選択肢と説明。 */
export function representativeQuestions(questions) {
  return representatives(questions, {
    group: (question) => [question.subject, question.kind, question.level, question.figure?.type ?? 'none', question.read?.length ? 'read' : ''].join('|'),
    measures: {
      text: (question) => longestText(question.text),
      unbreakable: (question) => longestUnbreakable(questionTexts(question)),
      choice: (question) => longestText(question.choices ?? [], question.items ?? []),
      note: (question) => longestText(Object.values(question.notes ?? {}), question.explanation, question.model ?? ''),
      parts: (question) => (question.choices?.length ?? 0) + (question.items?.length ?? 0) + (question.read?.length ?? 0) + (question.steps?.length ?? 0) + (question.rubric?.length ?? 0),
    },
  })
}

/**
 * items から、tags(item) に出る印のどれもが少なくとも1つは入るように足す（図解の名前・図の種類など、
 * 画面の部品ごとに1回は描いて確かめるため）。base は先に選んだもの。
 */
export function coverTags(items, base, tags) {
  const picked = new Set(base)
  const covered = new Set([...picked].flatMap(tags))
  for (const item of items) {
    const missing = tags(item).filter((tag) => !covered.has(tag))
    if (!missing.length) continue
    picked.add(item)
    for (const tag of tags(item)) covered.add(tag)
  }
  return items.filter((item) => picked.has(item))
}

// 図の中の図（set の items）までたどる。
const withItems = (figure) => (figure ? [figure, ...(figure.items ?? []).flatMap(withItems)] : [])
export const unitFigureTags = (unit) => [...new Set([
  ...unit.points.flatMap((point) => withItems(point.figure)).map((figure) => `type:${figure.type}`),
  ...unit.points.flatMap((point) => withItems(point.figure)).filter((figure) => figure.type === 'diagram').map((figure) => `diagram:${figure.name}`),
])]

/** 社会・理科の単元の代表：冊ごとに、要点・図・語句・問題の数、名前とめあて・要点・語句の文の長さ、切れない並びがいちばん大きい単元。図の種類と図解の名前は1つずつは入れる。 */
export function representativeUnits(units) {
  const base = representatives(units, {
    group: (unit) => unit.book,
    measures: {
      points: (unit) => unit.points.length,
      figures: (unit) => unit.points.filter((point) => point.figure).length,
      terms: (unit) => unit.terms.length,
      questions: (unit) => unit.questions.length,
      title: (unit) => longestText(unit.title),
      text: (unit) => longestText(unit.goal ?? '', unit.points.map((point) => [point.heading, point.text ?? '', point.body ?? '']), unit.terms.map((term) => [term.term ?? '', term.meaning ?? '', term.note ?? ''])),
      unbreakable: (unit) => longestUnbreakable(unit.title, unit.goal ?? '', unit.points.map((point) => [point.heading, point.text ?? '', point.body ?? '']), unit.terms.map((term) => [term.term ?? '', term.meaning ?? '', term.note ?? ''])),
      last: (unit) => units.filter((item) => item.book === unit.book).indexOf(unit),
    },
  })
  return coverTags(units, base, unitFigureTags)
}

/** 同じ図（中身が同じ）を何問もが使うとき、図ごとに最初の問題だけ。図そのものを確かめるテストで使う。 */
export function oneQuestionPerFigure(questions) {
  const seen = new Set()
  return questions.filter((question) => {
    const key = JSON.stringify(question.figure)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
