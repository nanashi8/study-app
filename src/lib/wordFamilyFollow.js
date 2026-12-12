import { WORD_FORM_GROUPS } from '../data/word-forms.js'
import { WORDS_BY_ID } from '../data/vocab.js'
import { LEVELS } from '../data/levels.js'

// 英単語の暗記・テストで、苦手の語（何度も「まだ」「不正解」をくり返している語）が回に出るときは、
// 同じ語から来た形（word-forms.js のまとまり：decide・decision・decisive など）を、同じ級の語も
// ほかの級の語も、定着していても全部、その語のすぐあとに続けて出す（2026-12-12 の依頼）。
// - 出題の順は選んだ範囲の語の理解度で決める。派生語は苦手の語に付いて出るだけで、派生語自身の記録で前後に動かさない。
// - 選んだ範囲の中の派生語が回のあとのほうにあれば、苦手の語のすぐあとへ移す（重ねて出さない）。
// - 足した派生語は、1回の枚数に足す（数えるのは範囲から選んだ語だけ。移した語は数える）。
// - 付けたカードには familyOf（どの語の派生語か・範囲の外なら何級の語か）を持たせ、画面に印を出す。

const FAMILY_BY_ID = (() => {
  const members = new Map()
  for (const group of WORD_FORM_GROUPS) {
    for (const id of group) {
      const list = members.get(id) ?? []
      for (const other of group) {
        if (other !== id && !list.includes(other)) list.push(other)
      }
      members.set(id, list)
    }
  }
  return members
})()

const LEVEL_LABELS = new Map(LEVELS.map((level) => [level.id, level.label]))

/** その語と同じまとまりのほかの語の id（まとまりの並び順。2つのまとまりに入る語は両方の語）。 */
export function wordFamilyMemberIds(id) {
  return FAMILY_BY_ID.get(id) ?? []
}

/** 派生語として足したカードか（回に入っていた語を移したものは含めない。枚数に数えないもの）。 */
export function isFamilyFollower(item) {
  return Boolean(item?.familyOf) && !item.familyOf.moved
}

/** 印の文（「ability の派生語・3級」。範囲の中の語は級を書かない）。 */
export function wordFamilyMarkLabel(item) {
  const family = item?.familyOf
  if (!family) return ''
  const level = family.levelId ? LEVEL_LABELS.get(family.levelId) : ''
  return `${family.word} の派生語${level ? `・${level}` : ''}`
}

/**
 * deck（範囲から選んだ語の出題順）の苦手の語のすぐあとに、派生語を続ける。
 * isStruggling(word) は苦手の語か、rangeIds は選んだ範囲の語の id。
 * 範囲の中で回に入っていた派生語は移し、ほかは辞書から足す。返す配列は新しい配列（deck は変えない）。
 */
export function attachStrugglingFamilies(deck = [], { isStruggling = () => false, rangeIds = new Set() } = {}) {
  const list = Array.isArray(deck) ? deck : []
  const inDeck = new Map(list.map((word) => [word.id, word]))
  const placed = new Set()
  const result = []
  const follow = (head) => {
    for (const memberId of wordFamilyMemberIds(head.id)) {
      if (placed.has(memberId)) continue
      const base = inDeck.get(memberId) ?? WORDS_BY_ID[memberId]
      if (!base) continue
      placed.add(memberId)
      result.push({
        ...base,
        familyOf: {
          id: head.id,
          word: head.word,
          levelId: rangeIds.has(memberId) ? null : (base.level ?? null),
          // 回に入っていた語を移したときは true。もともと選んだ語なので枚数に数える。
          moved: inDeck.has(memberId),
        },
      })
      // 回に入っていた語が苦手なら、その語の派生語（別のまとまりのものを含む）も続ける。
      if (inDeck.has(memberId) && isStruggling(inDeck.get(memberId))) follow(inDeck.get(memberId))
    }
  }
  for (const word of list) {
    if (placed.has(word.id)) continue
    placed.add(word.id)
    result.push(word)
    if (isStruggling(word)) follow(word)
  }
  return result
}

/** 範囲から選んだ語（派生語として付けたカードを除く）の数。 */
export function countRangeCards(items = []) {
  return (Array.isArray(items) ? items : []).filter((item) => !isFamilyFollower(item)).length
}

/**
 * 範囲から選んだ語を count 枚まで取り、最後の語に付いた派生語も残す（派生語は枚数に数えない）。
 */
export function takeRangeCards(items = [], count = 0) {
  const list = Array.isArray(items) ? items : []
  const limit = Math.max(0, Math.floor(Number(count)) || 0)
  const result = []
  let taken = 0
  for (const item of list) {
    if (!isFamilyFollower(item)) {
      if (taken >= limit) break
      taken += 1
    }
    result.push(item)
  }
  return result
}
