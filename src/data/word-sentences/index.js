// 5語を含む短い英文の級ごとの束（src/lib/wordSentences.js が読む）。
import level5 from './level-5.js'
import level4 from './level-4.js'
import level3 from './level-3.js'
import levelPre2 from './level-pre2.js'
import level2 from './level-2.js'
import levelPre1 from './level-pre1.js'
import level1 from './level-1.js'

export const WORD_SENTENCE_LEVELS = {
  5: level5,
  4: level4,
  3: level3,
  pre2: levelPre2,
  2: level2,
  pre1: levelPre1,
  1: level1,
}
