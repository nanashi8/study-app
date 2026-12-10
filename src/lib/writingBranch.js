// テーマ別英作文（入試の自由英作文）の分岐の処理。
//
// 1つの課題は、選ぶところ（node）の網でできている。node の候補（option）を1つ選ぶと、
// その候補の語句（key）を含む区切り（seg）の語句カードを並べ替える。並べ終えると option.next の
// node へ進み、次の候補はそれまでに選んだものに応じて変わる。next が null なら文章の終わり。
//
// seg の書き方：語は空白で区切る。[ ] は選んだ語句（key）、{ } は語句のまとまりで、どちらも1枚のカードにする。
// 句読点は直前の語のカードに付けたままにする（"Sunday," や "friends." が1枚）。

const cleanSpace = (text) =>
  String(text)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim()

// [ ] と { } を外した英文。
export function writingSegmentText(seg = '') {
  return cleanSpace(String(seg).replace(/[[\]{}]/g, ''))
}

// 並べ替えるカード。[ ] の中（選んだ語句）と { } の中（語句のまとまり）は1枚にする。
// 長い区切りは { } で語句をまとめ、入試の整序問題くらいの枚数（12枚まで）にしてある。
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
  let state = seedToNumber(seed)
  for (let index = cards.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const swapIndex = state % (index + 1)
    ;[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]
  }
  if (cards.length > 1 && cards.every((card, index) => card.originalIndex === index)) {
    ;[cards[0], cards[1]] = [cards[1], cards[0]]
  }
  return cards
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

// 選んだ候補の並び（trail＝[{ nodeId, optionId }]）から、進んだ所までを読む。
export function resolveBranchTrail(exercise, trail = []) {
  const steps = []
  let nodeId = exercise?.start ?? null
  for (const entry of trail) {
    const node = nodeId ? exercise.nodes[nodeId] : null
    if (!node || entry.nodeId !== nodeId) break
    const option = node.options.find((item) => item.id === entry.optionId)
    if (!option) break
    steps.push({ node, option })
    nodeId = option.next
  }
  return { steps, nextNodeId: nodeId }
}

export function branchTrailText(exercise, trail = []) {
  return cleanSpace(resolveBranchTrail(exercise, trail).steps.map(({ option }) => writingSegmentText(option.seg)).join(' '))
}

export function currentBranchNode(exercise, trail = []) {
  const { nextNodeId } = resolveBranchTrail(exercise, trail)
  return nextNodeId ? exercise.nodes[nextNodeId] ?? null : null
}

// 全経路（選び方のすべての組み合わせ）を順に返す。経路は [{ node, option }] の並び。
export function* branchPaths(exercise) {
  const walk = function* (nodeId, path, seen) {
    if (!nodeId) {
      yield path
      return
    }
    if (seen.has(nodeId)) throw new Error(`${exercise.id}: ${nodeId} で輪になっています`)
    const node = exercise.nodes[nodeId]
    if (!node) throw new Error(`${exercise.id}: ${nodeId} がありません`)
    const nextSeen = new Set(seen).add(nodeId)
    for (const option of node.options) {
      yield* walk(option.next, [...path, { node, option }], nextSeen)
    }
  }
  yield* walk(exercise.start, [], new Set())
}

export function branchPathText(path = []) {
  return cleanSpace(path.map(({ option }) => writingSegmentText(option.seg)).join(' '))
}

// 経路の数（全部を並べずに数える）。
export function branchPathCount(exercise) {
  const memo = new Map()
  const count = (nodeId) => {
    if (!nodeId) return 1
    if (memo.has(nodeId)) return memo.get(nodeId)
    const node = exercise.nodes[nodeId]
    const total = node.options.reduce((sum, option) => sum + count(option.next), 0)
    memo.set(nodeId, total)
    return total
  }
  return count(exercise.start)
}

// 経路の語数のいちばん少ない数と多い数（全部を並べずに求める）。
export function branchWordRange(exercise) {
  const memo = new Map()
  const range = (nodeId) => {
    if (!nodeId) return [0, 0]
    if (memo.has(nodeId)) return memo.get(nodeId)
    const node = exercise.nodes[nodeId]
    let min = Infinity
    let max = -Infinity
    for (const option of node.options) {
      const own = writingWordCountOf(writingSegmentText(option.seg))
      const [restMin, restMax] = range(option.next)
      min = Math.min(min, own + restMin)
      max = Math.max(max, own + restMax)
    }
    memo.set(nodeId, [min, max])
    return [min, max]
  }
  return range(exercise.start)
}

// 模範解答の文章になる経路（選び方）。見つからなければ null。
export function branchTrailForText(exercise, text = '') {
  const target = cleanSpace(text)
  const walk = (nodeId, trail, sofar) => {
    if (!nodeId) return sofar === target ? trail : null
    const node = exercise.nodes[nodeId]
    for (const option of node.options) {
      const next = cleanSpace(`${sofar} ${writingSegmentText(option.seg)}`)
      if (!target.startsWith(next)) continue
      const found = walk(option.next, [...trail, { nodeId, optionId: option.id }], next)
      if (found) return found
    }
    return null
  }
  return walk(exercise.start, [], '')
}

// 進み具合（何番目の選ぶところか / 最短・最長であといくつか）。
export function branchRemainingSteps(exercise, nodeId) {
  const memo = new Map()
  const depth = (id) => {
    if (!id) return [0, 0]
    if (memo.has(id)) return memo.get(id)
    const node = exercise.nodes[id]
    let min = Infinity
    let max = 0
    for (const option of node.options) {
      const [a, b] = depth(option.next)
      min = Math.min(min, a + 1)
      max = Math.max(max, b + 1)
    }
    memo.set(id, [min, max])
    return [min, max]
  }
  return depth(nodeId)
}

// 文章を書き終えたときのまとめ（記録と結果の画面に使う）。
export function branchCompletion(exercise, trail = []) {
  const { steps, nextNodeId } = resolveBranchTrail(exercise, trail)
  const text = cleanSpace(steps.map(({ option }) => writingSegmentText(option.seg)).join(' '))
  return {
    complete: Boolean(exercise) && steps.length > 0 && nextNodeId === null,
    text,
    wordCount: writingWordCountOf(text),
    grammarIds: [...new Set(steps.map(({ option }) => option.grammarId).filter(Boolean))],
    roles: steps.map(({ node }) => node.role),
  }
}
