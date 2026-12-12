// テーマ別英作文（入試の自由英作文）の分岐の処理。
//
// 1つの課題は、構成（plan）と選ぶところ（node）の網でできている（作りは src/data/writingThemeBuild.js）。
//   お題の最初に構成を1つ選ぶ → 区切りごとに書き出し・文法表現（expr）を選ぶ → 内容（option）を選ぶ →
//   先頭のカード（表現の lead）を置いた状態から、残りの語句カードを並べる → 構成の次の区切りへ。
// 選んだもの（trail）は [{ nodeId, exprKey, optionId }] の並び。
//
// seg の書き方：語は空白で区切る。[ ] は選んだ語句（key）、{ } は語句のまとまりで、どちらも1枚のカードにする。
// 句読点は直前の語のカードに付けたままにする（"Sunday," が1枚）。文の終わりの "." は seg に書かず、
// 文章をつなぐときに足す（次の区切りが前の文に続く表現なら、"." を打たずに続ける）。

const cleanSpace = (text) =>
  String(text)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim()

const END_MARK = /[.!?]["”]?$/

// [ ] と { } を外した英文。
export function writingSegmentText(seg = '') {
  return cleanSpace(String(seg).replace(/[[\]{}]/g, ''))
}

// 並べ替えるカード。[ ] の中（選んだ語句）と { } の中（語句のまとまり）は1枚にする。
export function writingSegmentCards(seg = '') {
  const pieces = []
  const pattern = /([“"(]?)\[([^\]]+)\]([,.;:!?”")]*)|([“"(]?)\{([^}]+)\}([,.;:!?”")]*)|(\S+)/g
  for (const match of String(seg).matchAll(pattern)) {
    if (match[2]) pieces.push({ word: `${match[1]}${match[2].trim()}${match[3]}`, key: true })
    else if (match[5]) pieces.push({ word: `${match[4]}${match[5].trim()}${match[6]}` })
    else if (match[7]) pieces.push({ word: match[7] })
  }
  return pieces.map((piece, index) => ({
    id: `card-${index}`,
    word: piece.word,
    originalIndex: index,
    ...(piece.key ? { key: true } : {}),
  }))
}

// 表現と内容から、区切りの全体（先頭のカードつき）を作る。lead は1枚のカード。
export function writingStepSeg(expr, option) {
  const rest = option?.segs?.[expr?.key] ?? ''
  return expr?.lead ? `{${expr.lead}} ${rest}` : rest
}

// 同じカードでできる別の正しい並び（先頭のカードつき）。
export function writingStepAlternatives(expr, option) {
  return (option?.alts?.[expr?.key] ?? []).map((alt) => (expr?.lead ? `{${expr.lead}} ${alt}` : alt))
}

const seedToNumber = (seed) => {
  let value = 2166136261
  for (const character of String(seed)) {
    value ^= character.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

// カードを混ぜる。混ぜた結果が正しい順のままなら、先頭の2枚を入れかえる。
export function shuffledWritingSegmentCards(seg = '', seed = seg, extraCards = []) {
  const cards = [
    ...writingSegmentCards(seg),
    ...extraCards.map((word, index) => ({ id: `extra-${index}`, word, originalIndex: -1, extra: true })),
  ]
  return shuffleCards(cards, seed)
}

function shuffleCards(cards, seed) {
  let state = seedToNumber(seed)
  for (let index = cards.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const swapIndex = state % (index + 1)
    ;[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]
  }
  if (cards.length > 1 && cards.every((card, index) => card.originalIndex === cards[0].originalIndex + index)) {
    ;[cards[0], cards[1]] = [cards[1], cards[0]]
  }
  return cards
}

// 区切りを並べ始めるときのカード。先頭のカードは並べた欄に置いた状態（locked）で、残りを混ぜて手元に出す。
export function writingStepStartCards(seg = '', seed = seg) {
  const cards = writingSegmentCards(seg)
  const [first, ...rest] = cards
  return {
    placed: first ? [{ ...first, locked: true }] : [],
    bank: shuffleCards(rest, seed),
  }
}

const matchedPrefixLength = (placed, target) => {
  let length = 0
  while (length < placed.length && placed[length]?.word === target[length]?.word) length += 1
  return length
}

// 置いた並びにいちばん長く合う正しい語順（seg と別の正しい語順 alt のうち）。
export function bestWritingSegment(placed = [], seg = '', alternatives = []) {
  let best = seg
  let bestLength = matchedPrefixLength(placed, writingSegmentCards(seg))
  for (const alt of alternatives) {
    const length = matchedPrefixLength(placed, writingSegmentCards(alt))
    if (length > bestLength) {
      best = alt
      bestLength = length
    }
  }
  return best
}

// 置いたカードごとに、その位置で正しいか。
export function writingSegmentPositionResults(placed = [], seg = '', alternatives = []) {
  const target = writingSegmentCards(bestWritingSegment(placed, seg, alternatives))
  return placed.map((card, index) => Boolean(card) && card.word === target[index]?.word)
}

export function isWritingSegmentComplete(placed = [], seg = '', alternatives = []) {
  return [seg, ...alternatives].some((text) => {
    const target = writingSegmentCards(text)
    return placed.length === target.length && placed.every((card, index) => card.word === target[index].word)
  })
}

// 次に置く（直す）1枚。ヒントでは頭文字と文字数だけを見せる。
export function writingSegmentNextCard(placed = [], seg = '', alternatives = []) {
  const best = bestWritingSegment(placed, seg, alternatives)
  const target = writingSegmentCards(best)
  const results = writingSegmentPositionResults(placed, best)
  const wrong = results.findIndex((correct) => !correct)
  const index = wrong >= 0 ? wrong : placed.length
  const expected = target[index]
  if (!expected) return null
  let shown = false
  const masked = [...expected.word].map((character) => {
    if (!/[A-Za-z]/.test(character)) return character
    if (shown) return '_'
    shown = true
    return character
  }).join('')
  return {
    index,
    position: index + 1,
    word: expected.word,
    masked,
    letters: (expected.word.match(/[A-Za-z]/g) ?? []).length,
    correction: wrong >= 0,
  }
}

export function writingWordCountOf(text = '') {
  return String(text).match(/[A-Za-z0-9]+(?:[’'][A-Za-z]+)*(?:-[A-Za-z0-9]+)*/g)?.length ?? 0
}

// 区切りの英文を文章につなぐ。表現の join が空なら前の文に "." を打って新しい文、
// ' ' や ', ' なら前の文に続ける。text は終わりの "." をまだ打っていない文章。
export function joinWritingText(text = '', piece = '', join = '') {
  if (!text) return piece
  if (!piece) return text
  if (join) return cleanSpace(`${text}${join}${piece}`)
  return cleanSpace(`${END_MARK.test(text) ? text : `${text}.`} ${piece}`)
}

export function finishWritingText(text = '') {
  const clean = cleanSpace(text)
  if (!clean) return ''
  return END_MARK.test(clean) ? clean : `${clean}.`
}

// 区切り（[{ expr, option }]）の並びから文章を作る。finish で最後の "." を打つ。
export function composeWritingSteps(steps = [], { finish = true } = {}) {
  let text = ''
  for (const { expr, option } of steps) text = joinWritingText(text, writingSegmentText(writingStepSeg(expr, option)), expr.join)
  return finish ? finishWritingText(text) : text
}

// 前の区切り（prev＝{ expr }）のあとに出せる表現。after のある表現は、前の表現がその鍵のときだけ出す。
export function availableWritingExprs(node, prev = null) {
  return (node?.exprs ?? []).filter((item) => !item.after || (prev && item.after.includes(prev.expr.key)))
}

// 構成の中で出せる内容の候補。only のある候補は、その番号の構成でだけ出す。
export function availableWritingOptions(node, plan) {
  const number = Number(String(plan?.id ?? '').replace(/^p/, ''))
  return (node?.options ?? []).filter((item) => !item.only || item.only.includes(number))
}

export function writingPlan(exercise, planId) {
  return exercise?.plans?.find((item) => item.id === planId) ?? null
}

// 次の区切りの node。next が文字ならその node、{ 区切り: node } なら構成の次の区切りで決まる。
export function nextNodeIdFor(option, slot) {
  if (!slot || option?.next == null) return null
  return typeof option.next === 'string' ? option.next : option.next[slot] ?? null
}

// 選んだもの（trail）から、進んだ所までを読む。
export function resolveBranchTrail(exercise, planId, trail = []) {
  const steps = []
  const plan = writingPlan(exercise, planId)
  if (!plan) return { plan: null, steps, nextNodeId: null }
  let nodeId = plan.start ?? exercise.start
  for (const entry of trail) {
    const node = nodeId ? exercise.nodes[nodeId] : null
    if (!node || entry.nodeId !== nodeId) break
    const expr = availableWritingExprs(node, steps.at(-1)).find((item) => item.key === entry.exprKey)
    const option = availableWritingOptions(node, plan).find((item) => item.id === entry.optionId)
    if (!expr || !option) break
    steps.push({ node, expr, option })
    nodeId = nextNodeIdFor(option, plan.slots[steps.length])
  }
  return { plan, steps, nextNodeId: nodeId }
}

export function currentBranchNode(exercise, planId, trail = []) {
  const { nextNodeId } = resolveBranchTrail(exercise, planId, trail)
  return nextNodeId ? exercise.nodes[nextNodeId] ?? null : null
}

// 文章を書き終えたときのまとめ（記録と結果の画面に使う）。
export function branchCompletion(exercise, planId, trail = []) {
  const { plan, steps, nextNodeId } = resolveBranchTrail(exercise, planId, trail)
  const text = composeWritingSteps(steps)
  return {
    complete: Boolean(plan) && steps.length === plan.slots.length && nextNodeId === null,
    text,
    wordCount: writingWordCountOf(text),
    grammarIds: [...new Set(steps.flatMap(({ expr, option }) => [expr.grammarId, option.grammarId]).filter(Boolean))],
    roles: steps.map(({ node }) => node.role),
  }
}

// 構成ごとに、区切りの並びをたどる。visit(nodeId, slotIndex) を各 node で1回ずつ呼ぶ。
function walkPlan(exercise, plan, visit) {
  const seen = new Set()
  const go = (nodeId, index) => {
    const key = `${nodeId}@${index}`
    if (seen.has(key)) return
    seen.add(key)
    const node = exercise.nodes[nodeId]
    visit(nodeId, index, node)
    if (!node) return
    const slot = plan.slots[index + 1]
    if (!slot) return
    for (const option of availableWritingOptions(node, plan)) {
      const nextId = nextNodeIdFor(option, slot)
      if (nextId) go(nextId, index + 1)
      else visit(null, index + 1, null, { from: nodeId, option })
    }
  }
  go(plan.start ?? exercise.start, 0)
}

// 構成の中で届く node と区切りの位置（テストと道具に使う）。行き先のない候補は missing に入る。
export function planReach(exercise, plan) {
  const nodes = []
  const missing = []
  walkPlan(exercise, plan, (nodeId, index, node, info) => {
    if (nodeId && node) nodes.push({ nodeId, index, node })
    else missing.push({ index, ...(info ?? { nodeId }) })
  })
  return { nodes, missing }
}

// 構成ごとの経路の数（全部を並べずに数える）。表現の選び方も数に入る。
export function branchPathCount(exercise, plan) {
  const memo = new Map()
  const count = (nodeId, index, prev) => {
    const key = `${nodeId}@${index}@${prev?.expr.key ?? ''}`
    if (memo.has(key)) return memo.get(key)
    const node = exercise.nodes[nodeId]
    const slot = plan.slots[index + 1]
    let total = 0
    for (const option of availableWritingOptions(node, plan)) {
      for (const expr of availableWritingExprs(node, prev)) {
        total += slot ? count(nextNodeIdFor(option, slot), index + 1, { expr }) : 1
      }
    }
    memo.set(key, total)
    return total
  }
  return count(plan.start ?? exercise.start, 0, null)
}

// 構成ごとの経路の語数のいちばん少ない数と多い数（全部を並べずに求める）。
export function branchWordRange(exercise, plan) {
  const memo = new Map()
  const range = (nodeId, index, prev) => {
    const key = `${nodeId}@${index}@${prev?.expr.key ?? ''}`
    if (memo.has(key)) return memo.get(key)
    const node = exercise.nodes[nodeId]
    const slot = plan.slots[index + 1]
    let min = Infinity
    let max = -Infinity
    for (const option of availableWritingOptions(node, plan)) {
      for (const expr of availableWritingExprs(node, prev)) {
        const [restMin, restMax] = slot ? range(nextNodeIdFor(option, slot), index + 1, { expr }) : [0, 0]
        const own = writingWordCountOf(writingSegmentText(writingStepSeg(expr, option)))
        min = Math.min(min, own + restMin)
        max = Math.max(max, own + restMax)
      }
    }
    memo.set(key, [min, max])
    return [min, max]
  }
  return range(plan.start ?? exercise.start, 0, null)
}

// 隣り合う2つの区切り（すべての組）。全経路の英文は、隣り合う組がどれも正しければ正しい
// （つなぎ方は隣の区切りだけで決まる）。first は構成の最初の区切り（単独で文の頭になる）。
export function* branchAdjacentPairs(exercise) {
  for (const plan of exercise.plans) {
    const { nodes } = planReach(exercise, plan)
    for (const { node, index } of nodes) {
      const slot = plan.slots[index + 1]
      for (const option of availableWritingOptions(node, plan)) {
        for (const expr of node.exprs) {
          const step = { node, expr, option }
          if (index === 0 && expr.after) continue
          if (index === 0) yield { plan, index, first: true, last: plan.slots.length === 1, steps: [step] }
          if (!slot) continue
          const nextNode = exercise.nodes[nextNodeIdFor(option, slot)]
          if (!nextNode) continue
          for (const nextOption of availableWritingOptions(nextNode, plan)) {
            for (const nextExpr of availableWritingExprs(nextNode, step)) {
              yield {
                plan,
                index,
                first: false,
                last: index + 2 === plan.slots.length,
                steps: [step, { node: nextNode, expr: nextExpr, option: nextOption }],
              }
            }
          }
        }
      }
    }
  }
}

// 模範解答の文章になる構成と選び方。見つからなければ null。
export function branchTrailForText(exercise, text = '') {
  const target = cleanSpace(text)
  for (const plan of exercise.plans ?? []) {
    const walk = (nodeId, index, trail, steps) => {
      const node = exercise.nodes[nodeId]
      if (!node) return null
      for (const option of availableWritingOptions(node, plan)) {
        for (const expr of availableWritingExprs(node, steps.at(-1))) {
          const nextSteps = [...steps, { expr, option }]
          const sofar = composeWritingSteps(nextSteps, { finish: false })
          if (!target.startsWith(sofar)) continue
          const nextTrail = [...trail, { nodeId, exprKey: expr.key, optionId: option.id }]
          const slot = plan.slots[index + 1]
          if (!slot) {
            if (finishWritingText(sofar) === target) return nextTrail
            continue
          }
          const found = walk(nextNodeIdFor(option, slot), index + 1, nextTrail, nextSteps)
          if (found) return found
        }
      }
      return null
    }
    const trail = walk(plan.start ?? exercise.start, 0, [], [])
    if (trail) return { planId: plan.id, trail }
  }
  return null
}

// 1つの構成の全経路（小さい課題の確かめ用。大きい課題は branchAdjacentPairs で確かめる）。
export function* branchPaths(exercise, plan) {
  const walk = function* (nodeId, index, path) {
    const node = exercise.nodes[nodeId]
    const slot = plan.slots[index + 1]
    for (const option of availableWritingOptions(node, plan)) {
      for (const expr of availableWritingExprs(node, path.at(-1))) {
        const nextPath = [...path, { node, expr, option }]
        if (!slot) yield nextPath
        else yield* walk(nextNodeIdFor(option, slot), index + 1, nextPath)
      }
    }
  }
  yield* walk(plan.start ?? exercise.start, 0, [])
}

// 表現の after のために、ある前の表現のあとで出せる表現が1つもない所（行き止まり）。
export function branchDeadEnds(exercise) {
  const dead = []
  for (const plan of exercise.plans ?? []) {
    const seen = new Set()
    const go = (nodeId, index, prev) => {
      const key = `${nodeId}@${index}@${prev?.expr.key ?? ''}`
      if (seen.has(key)) return
      seen.add(key)
      const node = exercise.nodes[nodeId]
      if (!node) return
      const exprs = availableWritingExprs(node, prev)
      if (!exprs.length) dead.push(`${plan.id}:${nodeId} (前の表現 ${prev?.expr.key ?? 'なし'})`)
      const slot = plan.slots[index + 1]
      if (!slot) return
      for (const option of availableWritingOptions(node, plan)) for (const expr of exprs) go(nextNodeIdFor(option, slot), index + 1, { expr })
    }
    go(plan.start ?? exercise.start, 0, null)
  }
  return dead
}

// 課題のすべての区切りの文（内容 × 表現）。テストと道具が全件を確かめるのに使う。
export function* writingThemeSteps(exercise) {
  for (const node of Object.values(exercise?.nodes ?? {})) {
    for (const option of node.options) {
      for (const expr of node.exprs) {
        yield {
          id: `${exercise.id}:${option.id}~${expr.key}`,
          node,
          option,
          expr,
          seg: writingStepSeg(expr, option),
          alt: writingStepAlternatives(expr, option),
        }
      }
    }
  }
}

// 構成の index 番目の区切りが、そこで文を終えるか。次の区切りで出せる表現に前の文へ続けるもの（join）が
// 1つもなければ終わる。終わる区切りは、最後のカードに "." を付けて並べる（文の終わりが決まり、語順が1つに決まる）。
export function writingStepEndsSentence(exercise, plan, index, expr, option) {
  const slot = plan?.slots?.[index + 1]
  if (!slot) return true
  const nextNode = exercise?.nodes?.[nextNodeIdFor(option, slot)]
  if (!nextNode) return true
  return availableWritingExprs(nextNode, { expr }).every((item) => !item.join)
}

const withFinalStop = (seg) => (/[.!?]["”]?$/.test(writingSegmentText(seg)) ? seg : `${seg}.`)

// 並べるときの区切り（文を終えるなら最後のカードに "." を付ける）と、その別の正しい並び。
export function writingStepSegInPlan(exercise, plan, index, expr, option) {
  const seg = writingStepSeg(expr, option)
  return writingStepEndsSentence(exercise, plan, index, expr, option) ? withFinalStop(seg) : seg
}

// 文を終えるときは "." の付いた最後のカードが決まるので、最後のカードが変わる別の並びは作れない（外す）。
export function writingStepAlternativesInPlan(exercise, plan, index, expr, option) {
  const alts = writingStepAlternatives(expr, option)
  if (!writingStepEndsSentence(exercise, plan, index, expr, option)) return alts
  const last = writingSegmentCards(writingStepSeg(expr, option)).at(-1)?.word
  return alts.filter((alt) => writingSegmentCards(alt).at(-1)?.word === last).map(withFinalStop)
}

// ── 模範解答から作る樹形図（2026-12-12、requests/2026-12-12-writing-model-tree.json）──
// 構成ごとの模範解答（plan.models、3本）の文だけを候補にする。区切りの候補は、今の区切り（前の内容で決まる node）に
// ある模範解答の文のうち、前の表現のあとに続けられるもの。別の模範解答の文でも、同じ node にあってつながるなら選べる
// （乗り換え）。どの道筋も模範解答の文の組み合わせになる。

const modelTrailCache = new WeakMap()

// 構成の模範解答それぞれの選び方（trail）。
export function planModelTrails(exercise, plan) {
  if (!plan) return []
  if (!modelTrailCache.has(plan)) {
    const only = { ...exercise, plans: [plan] }
    modelTrailCache.set(plan, (plan.models ?? []).map((text) => branchTrailForText(only, text)?.trail ?? null))
  }
  return modelTrailCache.get(plan)
}

const modelStepKey = (index, nodeId, exprKey, optionId) => `${index}|${nodeId}|${exprKey}|${optionId}`
const modelStepSetCache = new WeakMap()

export function planModelStepKeys(exercise, plan) {
  if (!plan) return new Set()
  if (!modelStepSetCache.has(plan)) {
    const keys = new Set()
    for (const trail of planModelTrails(exercise, plan)) {
      ;(trail ?? []).forEach((entry, index) => keys.add(modelStepKey(index, entry.nodeId, entry.exprKey, entry.optionId)))
    }
    modelStepSetCache.set(plan, keys)
  }
  return modelStepSetCache.get(plan)
}

// 今の区切りの候補（模範解答の文だけ）。steps は選んだ区切りの並び（resolveBranchTrail の steps）。
export function writingModelCandidates(exercise, plan, steps = []) {
  const index = steps.length
  const nodeId = index === 0 ? (plan?.start ?? exercise?.start) : nextNodeIdFor(steps.at(-1).option, plan?.slots?.[index])
  const node = nodeId ? exercise?.nodes?.[nodeId] : null
  if (!node || index >= (plan?.slots?.length ?? 0)) return []
  const keys = planModelStepKeys(exercise, plan)
  const candidates = []
  for (const option of availableWritingOptions(node, plan)) {
    for (const expr of availableWritingExprs(node, steps.at(-1))) {
      if (keys.has(modelStepKey(index, node.id, expr.key, option.id))) candidates.push({ node, expr, option })
    }
  }
  return candidates
}

// 模範解答の樹形図の全道筋（構成ごと）。テストと道具に使う。
export function* writingModelPaths(exercise, plan) {
  const walk = function* (steps) {
    if (steps.length === plan.slots.length) {
      yield steps
      return
    }
    for (const candidate of writingModelCandidates(exercise, plan, steps)) yield* walk([...steps, candidate])
  }
  yield* walk([])
}
