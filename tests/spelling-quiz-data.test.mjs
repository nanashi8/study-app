// スペルのテスト（つづりの並び替え）の問題が、英単語・熟語・構文の全件で作れることを確かめる。
// 依頼 requests/2026-12-11-vocab-test-meaning-spelling.json の puzzle-all-items・syntax-targets-ledger。
import test from 'node:test'
import assert from 'node:assert/strict'
import { ALL_WORDS } from '../src/data/vocab.js'
import { PHRASES } from '../src/data/phrases.js'
import { SYNTAX_SPELLING_TARGETS } from '../src/data/syntax-spelling-targets.js'
import {
  spellingPuzzleForPhrase,
  spellingPuzzleForWord,
  spellingTiles,
} from '../src/lib/spellingPuzzle.js'

const LETTER = /[A-Za-zÀ-ÖØ-öø-ÿ]/

function assertPuzzle(puzzle, label) {
  // 枠と見せる文字をつなぐと、見出しと一字残らず一致する。
  const rebuilt = puzzle.words.map((word) => word.cells.map((cell) => cell.char).join('')).join(' ')
  assert.equal(rebuilt, puzzle.text, `${label}：枠と見せる文字をつなぐと見出しにならない`)
  assert.ok(puzzle.answer.length > 0, `${label}：枠が1つもない`)
  for (const word of puzzle.words) {
    for (const cell of word.cells) {
      if (cell.slot) assert.match(cell.char, LETTER, `${label}：英字でない「${cell.char}」が枠になっている`)
    }
  }
  assert.deepEqual(puzzle.unmatchedTargets, [], `${label}：台帳の語が文の中で見つからない`)
}

test('英単語の全見出し語でスペルの問題を作れ、英字は全部が枠になる', () => {
  assert.ok(ALL_WORDS.length > 8000)
  for (const word of ALL_WORDS) {
    const puzzle = spellingPuzzleForWord(word)
    assertPuzzle(puzzle, word.word)
    const letters = [...word.word].filter((char) => LETTER.test(char))
    assert.deepEqual(puzzle.answer, letters, `${word.word}：英字のすべてが枠になっていない`)
  }
})

test('熟語・構文の全件でスペルの問題を作れる', () => {
  assert.ok(PHRASES.length > 2000)
  for (const phrase of PHRASES) assertPuzzle(spellingPuzzleForPhrase(phrase), `${phrase.id} ${phrase.phrase}`)
})

test('当てはめの記号（A・B・~・...・比較級など）は枠にしない', () => {
  const byPhrase = (text) => PHRASES.find((phrase) => phrase.phrase === text)
  const shape = (text) => spellingPuzzleForPhrase(byPhrase(text)).words
    .map((word) => word.cells.map((cell) => (cell.slot ? '_' : cell.char)).join('')).join(' ')
  assert.equal(shape('not only A but also B'), '___ ____ A ___ ____ B')
  assert.equal(shape('It is ... for — to do'), '__ __ ... ___ — __ __')
  assert.equal(shape('the 比較級, the 比較級'), '___ 比較級, ___ 比較級')
  assert.equal(shape('as soon as ~'), '__ ____ __ ~')
  assert.equal(shape('make up one\'s mind'), '____ __ ___\'_ ____')
})

test('文法の例文から作った構文の全件に、枠にする語を決めた台帳があり、余りがない', () => {
  const examples = PHRASES.filter((phrase) => phrase.kind === 'syntax' && phrase.category === 'grammar-example')
  assert.ok(examples.length >= 300)
  const ids = new Set(examples.map((phrase) => phrase.id))
  for (const phrase of examples) {
    assert.ok(SYNTAX_SPELLING_TARGETS[phrase.id], `${phrase.id}（${phrase.phrase}）の台帳がない`)
    const puzzle = spellingPuzzleForPhrase(phrase)
    const slotted = puzzle.words.filter((word) => word.cells.some((cell) => cell.slot)).length
    assert.equal(slotted, SYNTAX_SPELLING_TARGETS[phrase.id].split(' ').length, `${phrase.id}：台帳の語の数と枠の語の数が違う`)
    // So do I. のように文の全部が構文の短い文（3語以下）だけは、全部を枠にしてよい。
    if (puzzle.words.length > 3) assert.ok(slotted < puzzle.words.length, `${phrase.id}：例文の全部が枠になっている`)
  }
  for (const id of Object.keys(SYNTAX_SPELLING_TARGETS)) {
    assert.ok(ids.has(id), `台帳の ${id} は文法の例文の構文にない`)
  }
})

test('タイルは答えの文字と同じで、並びがまざっている', () => {
  let seed = 1
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (const word of ALL_WORDS.slice(0, 500)) {
    const puzzle = spellingPuzzleForWord(word)
    const tiles = spellingTiles(puzzle, random)
    assert.deepEqual(tiles.map((tile) => tile.char).sort(), [...puzzle.answer].sort())
    if (new Set(puzzle.answer).size > 1) {
      assert.notDeepEqual(tiles.map((tile) => tile.char), puzzle.answer, `${word.word}：タイルが答えの並びのまま`)
    }
  }
})
