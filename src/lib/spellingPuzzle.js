// スペルのテスト（つづりの並び替え）の問題を、見出しの文字から作る。
//   英字だけを枠とタイルにする。空白・句読点・アポストロフィ・ハイフン・当てはめの記号
//   （A・B・~・...・比較級など）は枠にせず、その位置に初めから見せる。
//   構文の例文（文法の例文から作った構文）は、台帳で決めた「構文を作る決まった語」だけを枠にする。
import { SYNTAX_SPELLING_TARGETS } from '../data/syntax-spelling-targets.js'

const LETTER = /[A-Za-zÀ-ÖØ-öø-ÿ]/
const PLACEHOLDERS = new Set(['A', 'B', 'C', 'D', 'S', 'V', '~', '〜', '...', '…', '—', '比較級'])

// 語の前後の記号を外した芯（Let’s・isn’t は中の記号を残す）。
export function spellingTokenCore(token) {
  return String(token).replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ0-9~〜.…—比較級]+/, '').replace(/[,.?!;:"“”)(]+$/, '')
    .replace(/^[("“]+/, '')
}

function isPlaceholderToken(token) {
  const core = spellingTokenCore(token)
  if (PLACEHOLDERS.has(core)) return true
  if (/^(~|〜|\.\.\.|…|—)/.test(token)) return true
  return token.includes('比較級')
}

function cellsOf(token, slot) {
  return [...token].map((char) => ({ char, slot: slot && LETTER.test(char) }))
}

// targets：枠にする語（芯）を文の順に並べた配列。null なら当てはめの記号以外を全部枠にする。
// 同じ語が何度も出るときは、前の語が当たった位置より後ろで最初に出る語に当てる。
function buildPuzzle(text, { targets = null, placeholders = false } = {}) {
  const tokens = String(text ?? '').split(' ')
  const words = []
  let targetIndex = 0
  for (const token of tokens) {
    let slot = true
    if (targets) {
      slot = targetIndex < targets.length && spellingTokenCore(token) === targets[targetIndex]
      if (slot) targetIndex += 1
    } else if (placeholders && isPlaceholderToken(token)) {
      slot = false
    }
    words.push({ text: token, cells: cellsOf(token, slot) })
  }
  const answer = words.flatMap((word) => word.cells.filter((cell) => cell.slot).map((cell) => cell.char))
  return {
    text: String(text ?? ''),
    words,
    answer,
    // 台帳の語が文の中で見つからなかった数（0 であること）。
    unmatchedTargets: targets ? targets.slice(targetIndex) : [],
  }
}

export function spellingPuzzleForWord(word) {
  return buildPuzzle(word?.word ?? '')
}

export function syntaxSpellingTargets(phrase) {
  const value = SYNTAX_SPELLING_TARGETS[phrase?.id]
  return value ? value.split(' ') : null
}

export function spellingPuzzleForPhrase(phrase) {
  const targets = syntaxSpellingTargets(phrase)
  return buildPuzzle(phrase?.phrase ?? '', { targets, placeholders: true })
}

export function spellingPuzzleFor(item, engine) {
  return engine === 'phrase' ? spellingPuzzleForPhrase(item) : spellingPuzzleForWord(item)
}

// 枠が1つもない項目（英字のない自作単語など）は、スペルのテストに出さない。
export function canSpell(item, engine) {
  return spellingPuzzleFor(item, engine).answer.length > 0
}

// 並べるタイル。並びは毎回まぜる（同じ文字のタイルはどれを押しても同じ）。
export function spellingTiles(puzzle, random = Math.random) {
  const tiles = puzzle.answer.map((char, index) => ({ id: index, char }))
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  // まぜても元と同じ並びになったら、答えが見えてしまうので1つずらす。
  if (tiles.length > 1 && tiles.every((tile, index) => tile.char === puzzle.answer[index])) {
    const distinct = tiles.findIndex((tile) => tile.char !== tiles[0].char)
    if (distinct > 0) [tiles[0], tiles[distinct]] = [tiles[distinct], tiles[0]]
  }
  return tiles
}
