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
// 否定の not・never は、助動詞と本動詞のまとまりに入れて下線を引く（requests/2026-12-15-article-not-gloss-swipe.json）。
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tokenize } from '../src/lib/text.js'
import { contextGlossTexts, buildContextGlosses } from './reading-context-glosses.mjs'
import { readingPhraseSlot } from '../src/data/reading-context-glosses.js'
import { infinitiveUsageAt, infinitiveMeaning, readInfinitiveReview, usageLabel } from './lib/infinitive-usage.mjs'

const root = new URL('..', import.meta.url).pathname
const REVIEW_PATH = `${root}scripts/data/reading-role-label-review.tsv`
// 訳を持つまとまりの全件を人が和訳と照らして読み、印と訳を決めた台帳（requests/2026-12-17-role-gloss-grammar.json）。
// 2026-12-17 利用者：下線部が過去完了なのに、過去完了の訳になっていない！下線部をタップしたときの訳は和訳を尊重した
// 文法的に正しいものでなければならない。全て入念に監査修正しなさい。
// 行：長文・作品の id ⇥ 文の番号 ⇥ 語の番号の並び ⇥ まとまりの語 ⇥ 印（「-」は印を外す） ⇥ 訳 ⇥ 文の指紋（英文と和訳）
//     ⇥（あれば）下線を引き直す語の番号の並び（There were の were・there is not の not を入れるなど）。
// 英文か和訳が変わると指紋が合わなくなり、読み直しを求める。
export const GLOSS_REVIEW_PATH = `${root}scripts/data/reading-role-gloss-review.tsv`
export const sentenceFingerprint = (en, ja) => createHash('sha1').update(`${en}\n${ja}`).digest('hex').slice(0, 10)
export function readGlossReview(path = GLOSS_REVIEW_PATH) {
  const review = new Map()
  let text = ''
  try { text = readFileSync(path, 'utf8') } catch { return review }
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [id, n, indices, words, label, gloss, fp, range] = line.split('\t')
    review.set(`${id}\t${n}\t${indices}`, { words, label, gloss: gloss ?? '', fp, range: range ? range.split(',').map(Number) : null })
  }
  return review
}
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
      const negators = []
      for (let at = head + 1; at < main; at += 1) if (['not', 'never'].includes(view.words[at])) negators.push(at)
      const all = new Set([...indices, ...negators, main, ...(mainPhrase?.indices ?? [])])
      for (const at of all) used.add(at)
      // be・have の打ち消し（are not shared）は、働きの印の前に否を付ける（否受・否現完）。
      const label = negators.length > 0 && !labels.some((name) => name.includes('否')) ? `否${labels.join('')}` : labels.join('')
      chains.push({ indices: [...all].sort((a, b) => a - b), label, main })
    }
  }
  return chains
}

/**
 * 不定詞の to のまとまり（requests/2026-12-15-infinitive-usage-gloss.json）。to から本動詞（熟語なら熟語の最後の語）までをつなぎ、
 * 印は用法（不名・不形・不副・不補）、下線の下は「印 和訳の言い方の訳」。to のあとの be・have の受け身・完了はまとまりに入れ、
 * 印の後ろにその印を足す（不補受）。前置詞の to なら null（印を付けない）、用法が決まらなければ undefined（「不」のまま）。
 */
function infinitiveItem(view, at, items, review, usedKeys, problems) {
  const key = `${view.id}\t${view.n}\t${at}`
  const decided = review.get(key)
  if (decided) {
    usedKeys.add(key)
    if (decided.word !== view.words[at]) problems.push(`${key}：不定詞の台帳の語 ${decided.word} が本文の ${view.words[at]} と違う`)
  }
  const found = decided?.usage ? { usage: decided.usage, vWords: [] } : infinitiveUsageAt(view.id, view.n - 1, view.words, at)
  if (!found) {
    problems.push(`${key}：不定詞の用法が決まらない（${view.words.slice(at, at + 6).join(' ')}）`)
    return undefined
  }
  if (found.usage === '-') return null
  const indices = new Set([at])
  for (let offset = 1; offset < found.vWords.length; offset += 1) {
    const word = view.words[at + offset]
    if (word !== found.vWords[offset] || ['and', 'or', 'but', 'to'].includes(word)) break
    indices.add(at + offset)
  }
  if (indices.size === 1) {
    const next = nextIndex(view, at)
    if (next >= 0) indices.add(next)
  }
  for (const index of [...indices]) {
    const phrase = view.phraseOf[index]
    if (phrase && phrase.indices[0] >= at) for (const value of phrase.indices) indices.add(value)
  }
  let main = [...indices].filter((index) => index > at && !adverb(view.words[index]))[0] ?? -1
  let auxLabel = ''
  const aux = items.find((item) => item.kind === 'chain' && item.indices.some((index) => index !== at && indices.has(index)))
  if (aux) {
    items.splice(items.indexOf(aux), 1)
    for (const index of aux.indices) indices.add(index)
    auxLabel = aux.label
    if (aux.main >= 0) main = aux.main
  }
  const sorted = [...indices].sort((a, b) => a - b)
  const units = [...new Set(sorted.map((index) => view.unitJaOf[index]).filter(Boolean))]
  const meaning = decided?.meaning || infinitiveMeaning(main >= 0 ? meaningAt(view, main) : '', units, view.ja)
  if (!meaning) problems.push(`${key}：不定詞の訳が和訳・直訳に見つからない（${view.words.slice(at, at + 6).join(' ')}｜${main >= 0 ? meaningAt(view, main) : ''}｜${view.ja}）`)
  return { indices: sorted, label: `${usageLabel(found.usage)}${auxLabel}`, main: -1, meaning, usage: found.usage, unitJa: units.join(' '), kind: 'infinitive' }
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

const NP_STOP = new Set(['of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'about', 'into', 'over', 'under', 'through', 'between', 'among', 'during', 'without', 'against', 'after', 'before', 'since', 'until', 'like', 'as', 'than', 'and', 'or', 'but', 'so', 'because', 'if', 'when', 'while', 'although', 'though', 'that', 'which', 'who', 'whom', 'whose', 'where', 'what', 'not', 'there', 'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'should', 'shall', 'it', 'they', 'he', 'she', 'we', 'you', 'i', 'them', 'him', 'her', 'us', 'me', 'this', 'these', 'those', 'how', 'why', 'whether', 'than', 'also', 'even', 'only', 'just', 'still', 'then', 'now', 'here', 'yet', 'up', 'down', 'out', 'off', 'away', 'back', 'around', 'across', 'along', 'per', 'via', 'toward', 'towards', 'within', 'beyond', 'behind', 'beside', 'near', 'upon', 'onto', 'unless', 'whereas', 'once', 'every', 'each', 'therefore', 'however', 'thus', 'hence', 'instead', 'meanwhile', 'indeed', 'perhaps', 'already', 'never', 'always', 'often', 'sometimes', 'usually', 'all', 'both', 'again', 'alone', 'further', 'itself', 'themselves', 'himself', 'herself', 'yourself', 'myself', 'ourselves', 'something', 'anything', 'nothing', 'everything', 'someone', 'anyone', 'everyone', 'nobody'])
const NP_ADVERB = new Set(['very', 'most', 'more', 'less', 'least', 'so', 'too', 'quite', 'rather', 'fairly', 'really', 'extremely', 'highly', 'relatively', 'increasingly', 'surprisingly', 'particularly', 'especially', 'entirely', 'completely', 'truly', 'genuinely', 'slightly', 'much', 'far', 'well'])
const attributive = (gloss) => /(?:い|な|の|た|だ|的|的な|ある|すぎる|一つの|新しい)$/u.test(String(gloss ?? '').replace(/[（）()〜]/g, '')) || /^\d/.test(gloss ?? '')
const verbEnding = (gloss) => /(?:う|く|ぐ|す|つ|ぬ|ぶ|む|る)$/u.test(String(gloss ?? '').replace(/[（）()〜]/g, '')) && !/(?:い|な|の)$/u.test(String(gloss ?? ''))
const nounGloss = (text) => String(text ?? '').replace(/^〜/, '').replace(/〜$/, '').replace(/（[^）]*）/g, '')
const nounLike = (gloss) => !attributive(gloss) && !verbEnding(gloss) && !/(?:た|だ|に|く)$/u.test(String(gloss ?? ''))
// 名詞のまとまりの訳：各語の意味（の頭の部分）が③直訳・⑤和訳の中にまとまって出ていれば、その部分（学校全体・長い期間）を採る。
function phraseInTranslation(parts, view, indices) {
  const keys = parts.map((part) => {
    const plain = part.replace(/(?:の|な)$/u, '')
    return plain.match(/^[\u3400-\u9fff々ァ-ヴー]+/u)?.[0] ?? plain.slice(0, 3)
  }).filter((key) => key.length >= 1)
  if (keys.length !== parts.length) return null
  const units = [...new Set(indices.map((at) => view.unitJaOf[at]).filter(Boolean))]
  for (const ja of [units.join(''), view.ja]) {
    const spans = keys.map((key) => {
      const at = ja.indexOf(key)
      return at < 0 ? null : [at, at + key.length]
    })
    if (spans.some((span) => !span)) continue
    const start = Math.min(...spans.map((span) => span[0]))
    let end = Math.max(...spans.map((span) => span[1]))
    // いちばん後ろの語は、その語の意味の全体（調べ・問い・お祭り）が和訳に続いていれば、そこまで取る。なければ漢字・カタカナの続き。
    const lastIndex = spans.findIndex((span) => span[1] === end)
    const full = parts[lastIndex].replace(/(?:の|な)$/u, '')
    const fullAt = ja.indexOf(full, spans[lastIndex][0] - 2)
    if (fullAt >= 0 && fullAt <= spans[lastIndex][0]) end = Math.max(end, fullAt + full.length)
    else while (end < ja.length && /[ァ-ヴー\u3400-\u9fff々]/u.test(ja[end])) end += 1
    const text = ja.slice(start, end)
    if (text.length <= keys.join('').length + 8) return text
  }
  return null
}

/**
 * 冠詞から名詞までのまとまり（requests/2026-12-15-article-not-gloss-swipe.json）。a・an＝不冠、the＝定冠。
 * 冠詞のあとの語を、句読点・前置詞・接続詞・動詞の前まで読み、形容詞らしい語（意味がい・な・の…で終わる）は続け、
 * 名詞らしい語は次も名詞らしければ続ける（複合名詞）。下線の下は「印 各語の文脈の意味をつないだ名詞のまとまりの訳」。
 */
function articleGroups(view, taken) {
  const out = []
  for (const [at, word] of view.words.entries()) {
    if (!['a', 'an', 'the'].includes(word) || view.phraseOf[at] || taken.has(at)) continue
    const indices = [at]
    const parts = []
    let j = at + 1
    while (j < view.words.length) {
      const w = view.words[j]
      if (NP_STOP.has(w) || taken.has(j)) break
      let last = j
      if (view.phraseOf[j]) {
        const phrase = view.phraseOf[j]
        const contiguous = phrase.indices[0] === j && phrase.indices.every((value, k) => k === 0 || value === phrase.indices[k - 1] + 1)
        if (!contiguous || verbEnding(phrase.gloss) || phrase.indices.some((value) => taken.has(value) || NP_STOP.has(view.words[value]))) break
        indices.push(...phrase.indices)
        parts.push(nounGloss(phrase.gloss))
        last = phrase.indices[phrase.indices.length - 1]
      } else {
        indices.push(j)
        parts.push(nounGloss(view.glossOf[j]))
      }
      if (/[,.;:!?)”"’]/.test(view.tokens[last].post ?? '')) break
      const next = view.words[last + 1]
      if (!next || NP_STOP.has(next) || taken.has(last + 1)) break
      const gloss = view.phraseOf[j] ? view.phraseOf[j].gloss : view.glossOf[j]
      const nextGloss = view.phraseOf[last + 1] ? view.phraseOf[last + 1].gloss : view.glossOf[last + 1]
      if (/[a-z]{3,}ly$/.test(w) && !NP_ADVERB.has(w)) {
        if (/(?:ed|ing)$/.test(next) || attributive(nextGloss)) { j = last + 1; continue }
        indices.pop(); parts.pop()
        break
      }
      if (NP_ADVERB.has(w) || attributive(gloss) || /^\d/.test(w)) { j = last + 1; continue }
      const plural = /[^su]s$/.test(w) && !/(?:ss|us|is)$/.test(w)
      // 次の語の意味が副詞（First,・first の「まず・最初に」）なら名詞のまとまりに入れない（requests/2026-12-17-all-gloss-translation-check.json）。
      if (!plural && nounLike(nextGloss) && !/[a-z]{3,}ly$/.test(next) && !/^one$/i.test(next) && !/^(?:まず|最初に|初めて|最後に|すぐに)$|^〜|[ては]$/u.test(nextGloss ?? '')) { j = last + 1; continue }
      break
    }
    if (indices.length < 2) continue
    const words = parts.filter(Boolean)
    const fromTranslation = words.length > 1 ? phraseInTranslation(words, view, indices) : null
    const joined = words.reduce((text, part, k) => (k > 0 && nounLike(words[k - 1]) && nounLike(part) ? `${text}の${part}` : `${text}${part}`), '')
    out.push({ indices, label: word === 'the' ? '定冠' : '不冠', main: -1, meaning: fromTranslation ?? joined, fromTranslation: Boolean(fromTranslation), multi: words.length > 1 })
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
    const [id, n, slot, word, label, meaning, range] = line.split('\t')
    review.set(`${id}\t${n}\t${slot}`, { word, label, meaning: meaning || '', indices: range ? range.split(',').map(Number) : null })
  }
  return review
}

/** すべての文の印。Map(`${id}\t${n}`) → [{ indices, label, main, gloss }]、と問題の一覧。 */
export function buildRoleLabels() {
  const review = readReview()
  const used = new Set()
  const glossReview = readGlossReview()
  const glossUsed = new Set()
  const unread = []
  const infinitiveReview = readInfinitiveReview()
  const infinitiveUsed = new Set()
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
      if (single.label === '不') {
        if (items.some((item) => item.kind === 'infinitive' && item.indices.includes(single.index))) continue
        const infinitive = infinitiveItem(view, single.index, items, infinitiveReview, infinitiveUsed, problems)
        if (infinitive === null) continue
        if (infinitive) {
          items.push(infinitive)
          continue
        }
      }
      if (single.phrase) items.push({ indices: single.phrase.indices, label: single.label, main: single.index, kind: 'chain' })
      else items.push({ indices: [single.index], label: single.label, main: -1, kind: 'single' })
    }
    const takenWords = new Set(items.flatMap((item) => item.indices))
    for (const group of articleGroups(view, takenWords)) items.push({ ...group, kind: 'article' })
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
        finalItems.push({ ...item, label: decided.label, meaning: decided.meaning || item.meaning, indices: decided.indices ?? item.indices })
        continue
      }
      finalItems.push(item)
    }
    for (const [reviewKey, decided] of review) {
      if (!reviewKey.startsWith(`${key}\t`) || used.has(reviewKey)) continue
      const at = Number(reviewKey.split('\t')[2])
      used.add(reviewKey)
      if (decided.word !== view.words[at]) problems.push(`${reviewKey}：台帳の語 ${decided.word} が本文の ${view.words[at]} と違う`)
      if (decided.label === '不') {
        // 人が読んで不定詞と決めた to も、用法の印と訳のまとまりにする（requests/2026-12-15-infinitive-usage-gloss.json）。
        const infinitive = infinitiveItem(view, at, finalItems, infinitiveReview, infinitiveUsed, problems)
        if (infinitive === null) continue
        if (infinitive) {
          finalItems.push(infinitive)
          continue
        }
      }
      // 台帳に下線の範囲があれば使う（the Georgia Institute of Technology のように、熟語の表のまとまりにかかる冠詞）。
      if (decided.label !== '-') finalItems.push({ indices: decided.indices ?? [at], label: decided.label, main: -1, kind: decided.indices && /冠$/u.test(decided.label) ? 'article' : 'single' })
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
    // 人が和訳と照らして決めた印と訳（訳を持つまとまりの全件。読んでいないまとまりは問題として止める）。
    const fp = sentenceFingerprint(view.en, view.ja)
    const kept = []
    for (const item of finalItems) {
      item.indices = [...item.indices].sort((a, b) => a - b)
      const glossKey = `${key}\t${item.indices.join(',')}`
      const decided = glossReview.get(glossKey)
      const words = item.indices.map((at) => view.words[at]).join(' ')
      item.autoGloss = item.gloss
      if (!decided) {
        if (item.gloss !== item.label) unread.push({ key: glossKey, label: item.label, words, gloss: item.gloss, kind: item.kind, usage: item.usage ?? null, fp })
        kept.push(item)
        continue
      }
      glossUsed.add(glossKey)
      if (decided.words !== words) problems.push(`${glossKey}：訳の台帳の語「${decided.words}」が本文の「${words}」と違う`)
      if (decided.fp !== fp) problems.push(`${glossKey}：英文か和訳が変わった（訳の台帳を読み直す）`)
      if (decided.label === '-') continue
      item.label = decided.label
      item.gloss = decided.gloss ? `${decided.label} ${decided.gloss}` : decided.label
      if (decided.range) item.indices = decided.range
      kept.push(item)
    }
    const seen = new Map()
    for (const item of kept) {
      for (const at of item.indices) {
        if (seen.has(at)) problems.push(`${key}\t${at}：語「${view.words[at]}」が二つのまとまり（${seen.get(at)}・${item.label}）に入っている`)
        seen.set(at, item.label)
      }
    }
    finalItems.splice(0, finalItems.length, ...kept)
    if (finalItems.length) bySentence.set(key, finalItems)
    view.items = finalItems
  }
  for (const reviewKey of review.keys()) if (!used.has(reviewKey)) problems.push(`${reviewKey}：台帳の行が今の本文の文にない`)
  for (const glossKey of glossReview.keys()) if (!glossUsed.has(glossKey)) problems.push(`${glossKey}：訳の台帳の行が今のまとまりにない`)
  for (const item of unread) problems.push(`${item.key}：訳を持つまとまり「${item.words}」（${item.gloss}）を和訳と照らして読んでいない`)
  for (const reviewKey of infinitiveReview.keys()) if (!infinitiveUsed.has(reviewKey)) problems.push(`${reviewKey}：不定詞の台帳の行が今の本文の不定詞にない`)
  return { bySentence, candidates, problems, unread }
}

function render(bySentence) {
  const table = {}
  for (const [key, items] of bySentence) {
    const [id, n] = key.split('\t')
    table[id] ??= {}
    table[id][n] = items.map((item) => (item.usage ? [item.indices.join(','), item.gloss, item.usage, item.unitJa] : [item.indices.join(','), item.gloss]))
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
