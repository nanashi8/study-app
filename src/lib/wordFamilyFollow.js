import { WORD_FORM_GROUPS } from '../data/word-forms.js'
import { BASE_FORMS, BASE_ORIGINS, BASE_SYNONYMS } from '../data/base-words.js'
import { WORDS_BY_ID } from '../data/vocab.js'
import { LEVELS } from '../data/levels.js'

// 2026-12-15：最後の答えが「まだ」「不正解」の語は、下の級の語（feasibility なら feasible）を全部すぐ前に出す。
// 2026-12-25：下の級の語がまとまりにない語も、基本の語へ戻れるようにした（台帳 base-words.js。全見出し語を1語ずつ決めた）。
// - 形・部品でつながる語（happiness なら同じ級の happy、someone なら some と one）は、下の級の語と同じにすぐ前にも出す。
// - 同じ語源の語（acclaim なら claim）・意味の近い語（obtain なら get）は、答え合わせに添えるだけでカードは足さない。
// - その語自身が基本の語（future・sand）には何も足さない。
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
const LEVEL_RANKS = new Map(LEVELS.map((level, index) => [level.id, index]))

/** その語と同じまとまりのほかの語の id（まとまりの並び順。2つのまとまりに入る語は両方の語）。 */
export function wordFamilyMemberIds(id) {
  return FAMILY_BY_ID.get(id) ?? []
}

/** 派生語として足したカードか（回に入っていた語を移したものは含めない。枚数に数えないもの）。 */
export function isFamilyFollower(item) {
  return Boolean(item?.familyOf) && !item.familyOf.moved
}

/** 印の文（「ability の派生語・3級」、前に出した下の級の語は「feasibility の土台の語・2級」。範囲の中の語は級を書かない）。 */
export function wordFamilyMarkLabel(item) {
  const family = item?.familyOf
  if (!family) return ''
  const level = family.levelId ? LEVEL_LABELS.get(family.levelId) : ''
  return `${family.word} の${family.before ? '土台の語' : '派生語'}${level ? `・${level}` : ''}`
}

/** 級の並び（5級が0、1級が6）。級のない語は null。 */
function levelRank(levelId) {
  return LEVEL_RANKS.has(levelId) ? LEVEL_RANKS.get(levelId) : null
}

/**
 * その語と同じまとまりで、その語より下の級の語の id（まとまりの並び順）。
 * 2026-12-15 の依頼：feasibility（準1級）をまちがえたら、土台の feasible（2級）を先に確かめる。
 */
export function lowerLevelFamilyIds(id) {
  const rank = levelRank(WORDS_BY_ID[id]?.level)
  if (rank === null) return []
  return wordFamilyMemberIds(id).filter((memberId) => {
    const memberRank = levelRank(WORDS_BY_ID[memberId]?.level)
    return memberRank !== null && memberRank < rank
  })
}

const idList = (text) => (text ? text.split(' ') : [])

/**
 * 形・部品でつながる土台の語の id。まちがえた語のすぐ前に出し、答え合わせにも添える。
 * 同じまとまりに下の級の語があればその全部、なければ台帳で決めた語（同じ級の語も入る）。
 */
export function baseFormIds(id) {
  const lower = lowerLevelFamilyIds(id)
  return lower.length ? lower : idList(BASE_FORMS[id])
}

function baseWordRow(id) {
  const word = WORDS_BY_ID[id]
  return {
    id,
    word: word.word,
    levelId: word.level,
    levelLabel: LEVEL_LABELS.get(word.level) ?? '',
    meaning: word.meaning,
  }
}

/**
 * 答え合わせに添える、基本の語。{ kind, origin, words }。その語自身が基本なら null。
 * kind は form（形・部品）・origin（同じ語源。origin に共通の元の語）・synonym（意味が近い）。
 */
export function baseWordsOf(id) {
  const forms = baseFormIds(id)
  if (forms.length) return { kind: 'form', origin: '', words: forms.map(baseWordRow) }
  if (BASE_ORIGINS[id]) {
    const [ids, origin] = BASE_ORIGINS[id]
    return { kind: 'origin', origin, words: idList(ids).map(baseWordRow) }
  }
  if (BASE_SYNONYMS[id]) return { kind: 'synonym', origin: '', words: idList(BASE_SYNONYMS[id]).map(baseWordRow) }
  return null
}

/**
 * deck（範囲から選んだ語の出題順）に、同じまとまりの語（word-forms.js）を付ける。
 * - isMissed(word)：最後の答えが「まだ」「不正解」の語。土台の語（baseFormIds）を全部、その語のすぐ前に出す（2026-12-15、12-25）。
 * - isStruggling(word)：苦手の語。前に出す土台の語のほか、まとまりの残りの語を全部すぐあとに続ける（2026-12-12）。
 * rangeIds は選んだ範囲の語の id。範囲の中で回に入っていた語は移し、ほかは辞書から足す。
 * 返す配列は新しい配列（deck は変えない）。
 */
export function attachStrugglingFamilies(
  deck = [],
  { isStruggling = () => false, isMissed = () => false, rangeIds = new Set() } = {},
) {
  const list = Array.isArray(deck) ? deck : []
  const inDeck = new Map(list.map((word) => [word.id, word]))
  const placed = new Set()
  const result = []
  const missed = (word) => isStruggling(word) || isMissed(word)
  // word を出す。familyOf は付けて出すときの印（回の語をそのまま出すときは null）。
  const emit = (word, familyOf = null) => {
    placed.add(word.id)
    // 自分の記録で動かすのは、選んだ範囲から回に入った語だけ（辞書から足した語は自分の記録で動かさない）。
    const own = inDeck.get(word.id) === word || familyOf?.moved
    const head = own ? inDeck.get(word.id) : null
    if (head && missed(head)) {
      for (const memberId of baseFormIds(head.id)) {
        if (placed.has(memberId)) continue
        attach(head, memberId, true)
      }
    }
    result.push(familyOf ? { ...word, familyOf } : word)
    if (head && isStruggling(head)) {
      for (const memberId of wordFamilyMemberIds(head.id)) {
        if (placed.has(memberId)) continue
        attach(head, memberId, false)
      }
    }
  }
  const attach = (head, memberId, before) => {
    const base = inDeck.get(memberId) ?? WORDS_BY_ID[memberId]
    if (!base) return
    emit(base, {
      id: head.id,
      word: head.word,
      levelId: rangeIds.has(memberId) ? null : (base.level ?? null),
      // 回に入っていた語を移したときは true。もともと選んだ語なので枚数に数える。
      moved: inDeck.has(memberId),
      // 土台の語として前に出したときは true（印は「〇〇 の土台の語」）。
      before,
    })
  }
  for (const word of list) {
    if (placed.has(word.id)) continue
    emit(word)
  }
  return result
}

/** 範囲から選んだ語（派生語として付けたカードを除く）の数。 */
export function countRangeCards(items = []) {
  return (Array.isArray(items) ? items : []).filter((item) => !isFamilyFollower(item)).length
}

/**
 * 範囲から選んだ語を count 枚まで取り、最後の語に付いた派生語も残す（派生語は枚数に数えない）。
 * 前に付けた下の級の語は、あとに続く元の語と一緒に取る（元の語が入らなければ、前の語も入れない）。
 */
export function takeRangeCards(items = [], count = 0) {
  const list = Array.isArray(items) ? items : []
  const limit = Math.max(0, Math.floor(Number(count)) || 0)
  const result = []
  let taken = 0
  let pendingFrom = null
  for (const item of list) {
    if (!isFamilyFollower(item)) {
      if (taken >= limit) {
        if (pendingFrom !== null) result.length = pendingFrom
        break
      }
      taken += 1
      pendingFrom = null
    } else if (item.familyOf.before) {
      if (pendingFrom === null) pendingFrom = result.length
    } else {
      pendingFrom = null
    }
    result.push(item)
  }
  if (pendingFrom !== null) result.length = pendingFrom
  return result
}
