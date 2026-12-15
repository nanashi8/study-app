// 英語の長文の②語句の段で、単独では意味を持たず文法の働きをする語に、下線の下の印を付ける（requests/2026-12-15-aux-role-labels.json）。
// 2026-12-15 利用者：現在完了形を作る has は三単現の has ではなくて「現完」に。文法的な役割が分かるように。
//   印の形は印だけ。単独で意味のない文法的な役割を持つもの全て。be・have・do は本動詞まで曲線でつなぎ、印と本動詞の意味を和訳に沿って出す。
//
// 印：現完・過完・未完・完（助動詞＋have＋過去分詞）、進（進行）、受（受け身）、仮（仮定法の were・had）、疑・否・強（do）、
//     不（不定詞の to）、形主・形目・強構（形式の it）、誘（〜があるの there）、関代・関副（関係詞）、接（名詞の節を導く that・if・whether）。
// 決め方：英文の並びと、②の文脈の意味（src/data/reading-context-glosses.js）と③直訳・⑤和訳から規則で決め、規則で決めにくい語
//         （形式の it・’s の短縮形）と規則の結果は、人が読んだ台帳 scripts/data/reading-role-label-review.tsv で直す。
// 使い方：
//   node scripts/reading-role-labels.mjs            表 src/data/reading-role-labels.js を書き直す
//   node scripts/reading-role-labels.mjs --check    表が今の決め方と合うかだけを確かめる
//   node scripts/reading-role-labels.mjs --list <ファイル> [種類]   決めた結果を TSV で書き出す（読む用）
import { readFileSync, writeFileSync } from 'node:fs'
import { tokenize } from '../src/lib/text.js'
import { contextGlossTexts, buildContextGlosses } from './reading-context-glosses.mjs'
import { readingPhraseSlot } from '../src/data/reading-context-glosses.js'

const root = new URL('..', import.meta.url).pathname
const REVIEW_PATH = `${root}scripts/data/reading-role-label-review.tsv`
const OUT_PATH = `${root}src/data/reading-role-labels.js`
const MARK = '// ↓ ここから下は scripts/reading-role-labels.mjs が書く'

const norm = (word) => word.toLowerCase().replace(/’/g, "'")
const BE = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', "isn't", "aren't", "wasn't", "weren't", "'m", "'re", "it's", "he's", "she's", "that's", "what's", "there's", "i'm", "you're", "we're", "they're"])
const HAVE = new Set(['have', 'has', 'had', "haven't", "hasn't", "hadn't", "i've", "we've", "you've", "they've", "i'd", "we'd", "you'd", "they'd", "he'd", "she'd"])
const DO = new Set(['do', 'does', 'did', "don't", "doesn't", "didn't"])
const MODAL = new Set(['will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', "won't", "wouldn't", "can't", 'cannot', "couldn't", "shouldn't", "mustn't"])
const SKIP = new Set(['not', 'much', 'never', 'also', 'already', 'just', 'still', 'ever', 'always', 'often', 'even', 'only', 'really', 'probably', 'all', 'both', 'quite', 'yet', 'now', 'then', 'actually', 'simply', 'recently', 'gradually', 'usually', 'sometimes', 'rarely', 'seldom', 'hardly', 'certainly', 'clearly', 'largely', 'mostly', 'partly', 'fully', 'entirely', 'increasingly', 'steadily', 'quietly', 'slowly', 'quickly', 'easily', 'widely', 'deeply', 'carefully', 'repeatedly', 'once', 'long', 'perhaps', 'surely', 'indeed', 'thus', 'therefore', 'however', 'generally', 'normally', 'typically', 'regularly', 'consistently', 'frequently', 'immediately', 'originally', 'first', 'further', 'already', 'merely', 'barely', 'scarcely', 'almost', 'nearly', 'mainly', 'most', 'more', 'less', 'so', 'too', 'very', 'well', 'badly', 'directly', 'eventually', 'finally', 'genuinely', 'apparently', 'necessarily', 'officially', 'openly', 'publicly', 'quite', 'rather', 'sharply', 'substantially', 'considerably', 'dramatically', 'severely', 'properly', 'deliberately', 'constantly', 'continuously', 'currently', 'previously', 'traditionally', 'historically', 'heavily', 'poorly', 'successfully', 'safely'])
const PRONOUN = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those', 'there', 'people', 'anyone', 'someone', 'everyone', 'nobody'])
const IRREGULAR_PP = new Set(['been', 'done', 'gone', 'seen', 'made', 'given', 'taken', 'known', 'shown', 'written', 'built', 'found', 'held', 'kept', 'left', 'lost', 'paid', 'put', 'read', 'said', 'sent', 'set', 'spent', 'told', 'thought', 'brought', 'bought', 'caught', 'taught', 'understood', 'grown', 'drawn', 'chosen', 'broken', 'spoken', 'driven', 'eaten', 'fallen', 'forgotten', 'hidden', 'ridden', 'risen', 'stolen', 'worn', 'born', 'borne', 'become', 'come', 'run', 'cut', 'hit', 'let', 'shut', 'spread', 'won', 'led', 'fed', 'met', 'felt', 'meant', 'heard', 'sold', 'stood', 'struck', 'hung', 'laid', 'lain', 'begun', 'sung', 'swum', 'drunk', 'got', 'gotten', 'had', 'dealt', 'sought', 'fought', 'bound', 'wound', 'shot', 'lit', 'slid', 'sunk', 'sprung', 'torn', 'thrown', 'blown', 'flown', 'shaken', 'woken', 'forgiven', 'beaten', 'bitten', 'mistaken', 'overcome', 'undergone', 'withdrawn', 'arisen', 'burnt', 'learnt', 'spelt', 'dreamt', 'leant', 'knelt', 'slept', 'swept', 'wept', 'crept', 'dwelt', 'spilt', 'bent', 'lent', 'built', 'shone', 'sat', 'stuck', 'struck', 'sworn', 'torn', 'woven', 'frozen', 'proven', 'shrunk', 'stung', 'swung', 'clung', 'flung', 'wrung', 'hurt', 'cost', 'quit', 'split', 'thrust', 'upset', 'bet', 'bid', 'cast', 'forecast', 'broadcast', 'beset', 'overtaken', 'undertaken', 'mistaken', 'misled', 'overseen', 'foreseen', 'withheld', 'upheld', 'outgrown'])
const ING_ADJECTIVES = new Set(['interesting', 'amazing', 'exciting', 'boring', 'surprising', 'confusing', 'tiring', 'charming', 'encouraging', 'embarrassing', 'worrying', 'disappointing', 'satisfying', 'willing', 'outstanding', 'promising', 'convincing', 'misleading', 'overwhelming', 'pleasing', 'striking', 'fascinating', 'frightening', 'annoying', 'rewarding', 'challenging', 'demanding', 'devastating', 'enchanting', 'comforting', 'interesting', 'shocking', 'thrilling', 'relaxing', 'refreshing', 'terrifying', 'alarming', 'appealing', 'astonishing', 'compelling', 'depressing', 'disturbing', 'entertaining', 'exhausting', 'fulfilling', 'humiliating', 'inspiring', 'intriguing', 'irritating', 'puzzling', 'stunning', 'troubling', 'nothing', 'something', 'anything', 'everything', 'thing', 'morning', 'evening', 'king', 'ring', 'spring', 'string', 'wing', 'sing', 'bring', 'during', 'ceiling', 'pudding', 'darling', 'lightning', 'clothing'])
const NOT_PP = new Set(['need', 'seed', 'speed', 'proceed', 'succeed', 'exceed', 'indeed', 'feed', 'deed', 'bleed', 'breed', 'heed', 'weed', 'greed', 'hundred', 'red', 'bed', 'shed', 'wed', 'sacred', 'naked', 'wicked', 'kindred'])
const isPP = (word) => IRREGULAR_PP.has(word) || (/^[a-z]{2,}ed$/.test(word) && !NOT_PP.has(word))
const isProgressive = (view, at) => {
  const word = view.words[at] ?? ''
  if (!/ing$/.test(word) || word === 'being' || ING_ADJECTIVES.has(word)) return false
  const ja = view.unitJaOf[at] ?? ''
  return !(/こと/.test(ja) && !/てい|でい/.test(ja))
}
// 文脈の意味が動詞らしい（終わりが う段）か。熟語・語の文脈の意味で見る。
const verbish = (gloss) => /(?:う|く|ぐ|す|つ|ぬ|ぶ|む|る|れる|られる|される)$/u.test(String(gloss ?? '').replace(/[（）()]/g, ''))

/** 文ごとの語の並びと、語の文脈の意味・熟語。 */
function sentenceViews() {
  const { glosses } = buildContextGlosses()
  const views = []
  for (const text of contextGlossTexts()) {
    for (const [index, sentence] of text.sentences.entries()) {
      const tokens = tokenize(sentence.text).filter((token) => token.word)
      const words = tokens.map((token) => norm(token.word))
      const phraseOf = []
      const glossOf = []
      for (const [wordIndex] of tokens.entries()) {
        const phrase = sentence.phraseAt(wordIndex)
        if (phrase) {
          const slot = readingPhraseSlot(phrase)
          phraseOf[wordIndex] = { indices: phrase.indices, phrase: phrase.phrase, gloss: glosses.get(`${text.id}\t${index + 1}\t${slot}`)?.gloss ?? '' }
          continue
        }
        glossOf[wordIndex] = glosses.get(`${text.id}\t${index + 1}\t${wordIndex}`)?.gloss ?? ''
      }
      const unitJaOf = []
      for (const unit of sentence.units) for (const token of tokenize(unit.en)) if (token.word) unitJaOf.push(unit.ja)
      views.push({ id: text.id, n: index + 1, en: sentence.en, ja: sentence.ja, units: sentence.units, tokens, words, phraseOf, glossOf, unitJaOf })
    }
  }
  return views
}

const LY_VERBS = new Set(['rely', 'apply', 'supply', 'reply', 'fly', 'ally', 'imply', 'multiply', 'comply', 'family', 'early', 'only', 'daily', 'likely', 'lonely', 'friendly', 'lovely', 'italy'])
const adverb = (word) => SKIP.has(word) || ['thereby', 'therefore', 'thus', 'hence', 'ever', 'never'].includes(word) || (/[a-z]{3,}ly$/.test(word) && !LY_VERBS.has(word))
const nextIndex = (view, from, { subject = false } = {}) => {
  let at = from + 1
  let skipped = 0
  while (at < view.words.length && (adverb(view.words[at]) || (subject && skipped < 4 && !verbish(view.glossOf[at]) && !view.phraseOf[at]))) {
    at += 1
    skipped += 1
  }
  return at < view.words.length ? at : -1
}
const meaningAt = (view, at) => (view.phraseOf[at] ? view.phraseOf[at].gloss : view.glossOf[at] ?? '')

/** be・have・do の連なり（助動詞から本動詞まで）。{ indices, label, main } */
function auxChains(view) {
  const chains = []
  const used = new Set()
  for (let head = 0; head < view.words.length; head += 1) {
    if (used.has(head)) continue
    const word = view.words[head]
    const prev = view.words[head - 1] ?? ''
    const indices = [head]
    const labels = []
    let main = -1
    if (HAVE.has(word)) {
      const next = nextIndex(view, head)
      if (next < 0) continue
      const nextWord = view.words[next]
      let perfect = null
      if (/^had|^hadn't|'d$/.test(word)) {
        const clauseStart = head === 0 || ['if', 'wish', 'though', 'unless'].some((cue) => view.words.slice(Math.max(0, head - 6), head).includes(cue))
        perfect = clauseStart && /ば|なら|のに|たら/.test(view.ja) ? '仮過完' : '過完'
      } else if (['will', 'shall', "won't"].includes(prev) || (MODAL.has(prev) && ['will', 'shall'].includes(prev))) perfect = '未完'
      else if (MODAL.has(prev) || (view.words[head - 2] && MODAL.has(view.words[head - 2]) && SKIP.has(prev))) perfect = '完'
      else perfect = '現完'
      if (nextWord === 'been') {
        indices.push(next)
        const after = nextIndex(view, next)
        const afterWord = view.words[after] ?? ''
        if (after >= 0 && isProgressive(view, after)) { labels.push(perfect, '進'); main = after }
        else if (after >= 0 && isPP(afterWord)) { labels.push(perfect, '受'); main = after }
        else { labels.push(perfect); main = next }
      } else if (isPP(nextWord)) {
        labels.push(perfect)
        main = next
      } else continue
    } else if (BE.has(word)) {
      let at = head
      let next = nextIndex(view, at)
      if (next >= 0 && view.words[next] === 'being' && isPP(view.words[nextIndex(view, next)] ?? '')) {
        indices.push(next)
        labels.push('進')
        at = next
        next = nextIndex(view, at)
      }
      if (next >= 0 && PRONOUN.has(view.words[next]) && isProgressive(view, next + 1)) next += 1
      const nextWord = view.words[next] ?? ''
      if (next >= 0 && isProgressive(view, next)) { labels.push('進'); main = next }
      else if (next >= 0 && isPP(nextWord)) { labels.push('受'); main = next }
      else if (word === 'were' && ['i', 'he', 'she', 'it'].includes(prev) && view.words.slice(Math.max(0, head - 6), head).some((cue) => ['if', 'wish', 'as'].includes(cue))) {
        chains.push({ indices: [head], label: '仮', main: -1 })
        continue
      } else continue
    } else if (DO.has(word)) {
      const negative = /n't$/.test(word) || view.words[head + 1] === 'not'
      const question = !negative && (head === 0 || ['what', 'why', 'how', 'where', 'when', 'which', 'who', 'and', 'but', 'so', 'or'].includes(prev)) && PRONOUN.has(view.words[head + 1] ?? '')
      const next = nextIndex(view, head, { subject: question })
      if (negative && (next < 0 || ['if', 'and', 'but', 'or', 'because', 'when', 'the', 'a'].includes(view.words[next]))) {
        chains.push({ indices: [head], label: '否', main: -1 })
        continue
      }
      if (next < 0) continue
      if (!negative && !verbish(meaningAt(view, next)) && !view.phraseOf[next]) continue
      if (negative && PRONOUN.has(view.words[next]) && view.words[next] !== 'that') {
        const verb = nextIndex(view, next)
        if (verb < 0) continue
        labels.push('否疑')
        main = verb
      } else if (negative) labels.push('否')
      else if (question || (head > 0 && PRONOUN.has(view.words[head + 1] ?? '') && /[?？]\s*["”’]?\s*$/.test(view.en))) labels.push('疑')
      else if (PRONOUN.has(prev) || /^[a-z]+s$/.test(prev) || prev === 'i') labels.push('強')
      else continue
      if (main < 0) main = next
    } else continue
    if (main >= 0) {
      const mainPhrase = view.phraseOf[main]
      const all = new Set([...indices, main, ...(mainPhrase?.indices ?? [])])
      for (const at of all) used.add(at)
      chains.push({ indices: [...all].sort((a, b) => a - b), label: labels.join(''), main })
    }
  }
  return chains
}

/** 1語の印（to・it・there・関係詞・接続詞）。{ index, label } */
function singleLabels(view, chainWords) {
  const out = []
  for (const [at, word] of view.words.entries()) {
    if (chainWords.has(at)) continue
    // 「〜がある」の熟語（there is / are ~）の there は、熟語ごとに誘の印と熟語の意味。
    if (word === 'there' && view.phraseOf[at] && /^there\b/.test(view.phraseOf[at].phrase) && view.phraseOf[at].indices[0] === at) {
      out.push({ index: at, label: '誘', phrase: view.phraseOf[at] })
      continue
    }
    if (view.phraseOf[at]) continue
    const gloss = view.glossOf[at] ?? ''
    const next = view.words[nextIndex(view, at)] ?? ''
    if (word === 'to') {
      const nextAt = nextIndex(view, at)
      const nextWordTo = view.words[nextAt] ?? ''
      const determiner = ['the', 'a', 'an', 'his', 'her', 'their', 'my', 'your', 'its', 'our', 'this', 'these', 'those', 'me', 'him', 'them', 'us', 'it', 'you', 'each', 'every', 'some', 'any', 'all', 'one', 'two', 'three', 'many', 'other', 'another', 'such', 'what', 'which', 'whom', 'where'].includes(nextWordTo)
      const infinitiveGloss = /^〜(?:する|しよう|される|すべき|であ|でき|しなければ|するよう|したと|していると|されるの|するのに|するの|するとは|するなんて|すると|するため|するほど|できるほど|してくれる)/u.test(gloss)
      const verbNext = nextAt >= 0 && !determiner && (verbish(meaningAt(view, nextAt)) || /^(?:be|have|do|make|take|get|go|come|see|know|keep|give|find|think|help|use|show|become|say|tell|ask|work|live|stay|leave|put|read|write|learn|play|pay|buy|sell|try|stop|start|move|change|protect|reduce|improve|create|build|support|understand|decide|choose|explain|share|check|visit|enjoy|answer|eat|drink|sleep)$/.test(nextWordTo))
      if (infinitiveGloss || verbNext) out.push({ index: at, label: '不' })
      continue
    }
    if (word === 'there') {
      if (BE.has(next) || ['seem', 'seems', 'seemed', 'appear', 'appears', 'appeared', 'exist', 'exists', 'existed', 'remain', 'remains', 'remained', 'used', 'came', 'comes', 'lived', 'stand', 'stands', 'stood', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'should'].includes(next)) out.push({ index: at, label: '誘' })
      continue
    }
    if (['who', 'whom', 'whose', 'which', 'what'].includes(word) && /^（|^そしてそれは|^そしてその/.test(gloss)) { out.push({ index: at, label: '関代' }); continue }
    if (word === 'that' && /^（〜する）/.test(gloss)) { out.push({ index: at, label: '関代' }); continue }
    if (['where', 'when', 'why'].includes(word) && /^（/.test(gloss)) { out.push({ index: at, label: '関副' }); continue }
    if (word === 'that' && /^〜という/.test(gloss)) { out.push({ index: at, label: '接' }); continue }
    if (['whether', 'if'].includes(word) && /かどうか/.test(gloss)) { out.push({ index: at, label: '接' }); continue }
  }
  return out
}

/** 形式の it の候補（人が読んで決める）。 */
function formalItCandidates(view, chainWords) {
  const out = []
  for (const [at, word] of view.words.entries()) {
    if (word !== 'it' && word !== "it's") continue
    const rest = view.words.slice(at + 1, at + 10)
    if (rest.some((w) => ['to', 'that', 'whether', 'how', 'who', 'what', 'if', 'for', 'when', 'where', 'which'].includes(w))) out.push(at)
  }
  return out
}

export function readReview() {
  const review = new Map()
  let text = ''
  try { text = readFileSync(REVIEW_PATH, 'utf8') } catch { return review }
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, n, slot, word, label, meaning] = line.split('\t')
    review.set(`${id}\t${n}\t${slot}`, { word, label, meaning: meaning || '' })
  }
  return review
}

/** すべての文の印。Map(`${id}\t${n}`) → [{ indices, label, main, gloss }]、と問題の一覧。 */
export function buildRoleLabels() {
  const review = readReview()
  const used = new Set()
  const bySentence = new Map()
  const candidates = []
  const problems = []
  for (const view of sentenceViews()) {
    const key = `${view.id}\t${view.n}`
    const items = []
    const chains = auxChains(view)
    const chainWords = new Set(chains.flatMap((chain) => chain.indices))
    for (const chain of chains) items.push({ ...chain, kind: 'chain' })
    for (const single of singleLabels(view, chainWords)) {
      if (single.phrase) items.push({ indices: single.phrase.indices, label: single.label, main: single.index, kind: 'chain' })
      else items.push({ indices: [single.index], label: single.label, main: -1, kind: 'single' })
    }
    for (const at of formalItCandidates(view, chainWords)) candidates.push({ key: `${key}\t${at}`, view, at })
    // 人が読んだ台帳：語の番号の行で印を上書きする（「-」は印なし）。連なりは先頭の語の番号で上書きする。
    const finalItems = []
    for (const item of items) {
      const reviewKey = `${key}\t${item.indices[0]}`
      const decided = review.get(reviewKey)
      if (decided) {
        used.add(reviewKey)
        if (decided.word !== view.words[item.indices[0]]) problems.push(`${reviewKey}：台帳の語 ${decided.word} が本文の ${view.words[item.indices[0]]} と違う`)
        if (decided.label === '-') continue
        finalItems.push({ ...item, label: decided.label, meaning: decided.meaning })
        continue
      }
      finalItems.push(item)
    }
    for (const [reviewKey, decided] of review) {
      if (!reviewKey.startsWith(`${key}\t`) || used.has(reviewKey)) continue
      const at = Number(reviewKey.split('\t')[2])
      used.add(reviewKey)
      if (decided.word !== view.words[at]) problems.push(`${reviewKey}：台帳の語 ${decided.word} が本文の ${view.words[at]} と違う`)
      if (decided.label !== '-') finalItems.push({ indices: [at], label: decided.label, main: -1, kind: 'single' })
    }
    for (const item of finalItems) {
      let meaning = item.meaning || (item.main >= 0 ? meaningAt(view, item.main) : '')
      // been が本動詞（has been here・had been nine）のときは、そのあとの語で「いる」か「〜である」。
      if (!item.meaning && item.main >= 0 && view.words[item.main] === 'been') {
        const after = view.words[nextIndex(view, item.main)] ?? ''
        meaning = ['here', 'there', 'in', 'at', 'on', 'to', 'away', 'home', 'out', 'all', 'abroad', 'up', 'down', 'back', 'inside', 'outside'].includes(after) ? 'いる' : '〜である'
      }
      item.gloss = meaning ? `${item.label} ${meaning}` : item.label
    }
    if (finalItems.length) bySentence.set(key, finalItems)
    view.items = finalItems
  }
  for (const reviewKey of review.keys()) if (!used.has(reviewKey)) problems.push(`${reviewKey}：台帳の行が今の本文の文にない`)
  return { bySentence, candidates, problems }
}

function render(bySentence) {
  const table = {}
  for (const [key, items] of bySentence) {
    const [id, n] = key.split('\t')
    table[id] ??= {}
    table[id][n] = items.map((item) => [item.indices.join(','), item.gloss])
  }
  const head = readFileSync(OUT_PATH, 'utf8').split(MARK)[0]
  const lines = Object.entries(table).map(([id, byNumber]) => `  ${JSON.stringify(id)}: ${JSON.stringify(byNumber)},`)
  return `${head}${MARK}\nexport const READING_ROLE_LABELS = Object.freeze({\n${lines.join('\n')}\n})\n`
}

export function roleLabelProblems() {
  const result = buildRoleLabels()
  const problems = [...result.problems]
  if (readFileSync(OUT_PATH, 'utf8') !== render(result.bySentence)) problems.push('src/data/reading-role-labels.js が今の決め方と合わない（node scripts/reading-role-labels.mjs で書き直す）')
  return { ...result, problems }
}

function main() {
  const args = process.argv.slice(2)
  const { bySentence, candidates, problems } = buildRoleLabels()
  const counts = {}
  for (const items of bySentence.values()) for (const item of items) counts[item.label] = (counts[item.label] ?? 0) + 1
  console.log(Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([label, count]) => `${label} ${count}`).join('・'))
  if (args[0] === '--list') {
    const rows = []
    for (const [key, items] of bySentence) {
      for (const item of items) {
        if (args[2] && !args[2].split(',').includes(item.label)) continue
        rows.push(`${key}\t${item.indices.join(',')}\t${item.label}\t${item.gloss}`)
      }
    }
    writeFileSync(args[1], `${rows.join('\n')}\n`)
    writeFileSync(`${args[1]}.it`, `${candidates.map(({ key, view, at }) => `${key}\t${view.words.slice(Math.max(0, at - 3), at + 9).join(' ')}\t${view.units.map((unit) => unit.ja).join(' / ')}`).join('\n')}\n`)
    console.log(`${rows.length} 行と形式の it の候補 ${candidates.length} 行を書いた`)
    return
  }
  if (args[0] === '--check') {
    const all = roleLabelProblems().problems
    for (const problem of all.slice(0, 40)) console.log(`❌ ${problem}`)
    if (all.length) process.exitCode = 1
    else console.log('✅ 文法の働きの印は今の決め方と合っている')
    return
  }
  writeFileSync(OUT_PATH, render(bySentence))
  for (const problem of problems.slice(0, 40)) console.log(`❌ ${problem}`)
  console.log('src/data/reading-role-labels.js を書いた')
}

if (import.meta.url === `file://${process.argv[1]}`) main()
