// 構造台帳から、節や文をつなぐ語（接続詞・関係詞・疑問詞など）の種類と見分け方を組み立てる。
// 生徒が迷いやすい「that が関係代名詞か、接続詞か、同格か」「about who は前置詞＋関係代名詞か」を、
// 台帳に書いた節の種類と、節の中の要素（欠けた語があるか）から説明する。

const WORD_PATTERN = /[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:[-‐][A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*)*/g

function words(text = '') {
  return [...`${text}`.matchAll(WORD_PATTERN)].map((match) => match[0])
}

function rawText(node) {
  if (node.kind === 'text') return node.text
  return node.children.map(rawText).join('')
}

function plain(node) {
  return rawText(node)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?)\]”’])/g, '$1')
    .trim()
    .replace(/[\s,;:—–-]+$/u, '')
    .replace(/^[\s,;:—–-]+/u, '')
    .replace(/[.!?]$/u, '')
    .trim()
}

function directElements(unitNode) {
  return unitNode.children.filter((child) => child.kind === 'element')
}

// 間に修飾語だけをはさんで続く動詞（may … turn out）を一つの動詞として書く。
function verbGroupText(elements, start = 0) {
  const index = elements.findIndex((element, position) => position >= start && element.role === 'V')
  if (index < 0) return ''
  const pieces = [plain(elements[index])]
  let cursor = index
  while (elements[cursor + 1]?.role === 'M' && elements[cursor + 2]?.role === 'V') {
    pieces.push(plain(elements[cursor + 2]))
    cursor += 2
  }
  return pieces.join(' … ')
}

// 節の最後にある動詞のまとまり（have but postpone なら postpone）。欠けた語を戻す位置に使う。
function lastVerbGroupText(elements) {
  const roles = elements.map((element) => element.role)
  const last = roles.lastIndexOf('V')
  if (last < 0) return ''
  let start = last
  while (start >= 2 && roles[start - 1] === 'M' && roles[start - 2] === 'V') start -= 2
  return verbGroupText(elements, start)
}

function roleText(elements, roles) {
  const element = elements.find((item) => roles.includes(item.role))
  return element ? plain(element) : ''
}

const ROLE_IN_CLAUSE = Object.freeze({
  S: '主語S',
  O: '目的語O',
  O1: '間接目的語O1',
  O2: '直接目的語O2',
  C: '補語C',
  M: '修飾語M',
})

// 関係詞のまとまりの先頭（whose ＋名詞など）が節の中で何になるか。M は1語なら修飾語M、2語以上なら修飾句M。
function roleInClause(lead) {
  if (lead?.role === 'M' && plain(lead).split(/\s+/).filter(Boolean).length > 1) return '修飾句M'
  return ROLE_IN_CLAUSE[lead?.role] ?? '主語S'
}

// 文の途中へ先行詞を戻すときは、文頭で大文字になっていた冠詞などを小文字へ戻す。
const SENTENCE_HEAD_WORDS = new Set([
  'A', 'An', 'The', 'This', 'That', 'These', 'Those', 'Some', 'Every', 'No', 'Each', 'Any', 'One',
  'Many', 'Most', 'Public', 'Local',
])

function lowerAntecedent(antecedent, atSentenceStart = false) {
  const [first] = antecedent.split(/\s+/)
  // 文頭で大文字になっていた語は、文の途中へ戻すときに小文字にする（I は残す）。
  const lower = SENTENCE_HEAD_WORDS.has(first)
    || (atSentenceStart && first !== 'I' && /^[A-Z][a-z]+$/.test(first))
  return lower ? `${first.toLowerCase()}${antecedent.slice(first.length)}` : antecedent
}

function capitalizeSentence(text) {
  const trimmed = text.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim().replace(/[,.;:]$/u, '')
  return `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}.`
}

// ever や any … は、否定や比較などを受けて初めて成り立つ言い方。先行詞を戻した一文は英語として
// 不自然になる（× A government has ever agreed on any line. / × Anyone chose the smaller plate.）ので、
// その形では一文に戻さない。
const NEGATIVE_WORDS = new Set([
  'no', 'not', 'nobody', 'nothing', 'none', 'never', 'nor', 'neither', 'hardly', 'rarely', 'seldom', 'cannot',
])
const POLARITY_ANTECEDENTS = new Set(['any', 'anyone', 'anything', 'anybody'])

function polaritySensitive(unitNode, antecedent) {
  const clauseWords = words(rawText(unitNode)).map((word) => word.toLowerCase())
  const hasNegative = clauseWords.some((word) => NEGATIVE_WORDS.has(word))
  const hasEver = clauseWords.includes('ever')
  if (hasEver && !hasNegative) return true
  // a species that is once lost の once は「ひとたび〜すると」。一文に戻すと意味が変わる（was once の「かつて」は戻せる）。
  if (clauseWords.some((word, index) => word === 'once' && /^(?:is|are|am|has|have)$/.test(clauseWords[index - 1] ?? ''))) return true
  const [head = ''] = words(antecedent).map((word) => word.toLowerCase())
  return POLARITY_ANTECEDENTS.has(head)
}

// 関係代名詞を先行詞に置きかえて、一つの文に戻す（主格・目的格・補語だけ）。
function restoreRelativeSentence(unitNode, antecedent, atSentenceStart = false) {
  const elements = directElements(unitNode)
  const [lead, ...rest] = elements
  if (!lead || !antecedent || antecedent === '前の内容') return ''
  const leadWords = words(plain(lead)).map((word) => word.toLowerCase())
  if (leadWords.length !== 1 || !['that', 'which', 'who', 'whom'].includes(leadWords[0])) return ''
  if (polaritySensitive(unitNode, antecedent)) return ''
  if (lead.role === 'S') return capitalizeSentence([antecedent, ...rest.map(rawText)].join(' '))
  if (!['O', 'C'].includes(lead.role)) return ''
  // ほかに目的語がある（不定詞の中の目的語が欠けるなど）ときは、戻す位置を決められないので出さない。
  if (rest.some((element) => ['O', 'O1', 'O2', '仮O', '真O'].includes(element.role))) return ''
  const lastVerb = rest.map((element) => element.role).lastIndexOf('V')
  if (lastVerb < 0) return ''
  // 動詞の後ろに不定詞や動名詞のまとまりがあるときは、欠けた語がその中なので出さない。
  const embedded = rest.slice(lastVerb + 1).some((element) =>
    element.children.some((child) => child.kind === 'unit' && ['to', '原形', '動名詞'].includes(child.base)))
  if (embedded) return ''
  const pieces = rest.map(rawText)
  // 節の終わりに前置詞が残る形（the provision that the state relies on）は、その後ろへ戻す。
  const tail = rest[lastVerb + 1]
  const tailIsPreposition = lastVerb + 2 === rest.length && tail?.role === 'M'
    && STRANDED_PREPOSITIONS.has(plain(tail).toLowerCase())
  pieces.splice(lastVerb + (tailIsPreposition ? 2 : 1), 0, lowerAntecedent(antecedent, atSentenceStart))
  return capitalizeSentence(pieces.join(' '))
}

// 目的格の関係代名詞が省略された節を、先行詞を目的語の位置に戻した一文にする。
function restoreOmittedRelative(unitNode, antecedent, gapVerb, atSentenceStart = false) {
  const clauseWords = words(rawText(unitNode))
  if (!clauseWords.length || !antecedent) return ''
  if (polaritySensitive(unitNode, antecedent)) return ''
  let insertAt = -1
  if (gapVerb) {
    const target = gapVerb.toLowerCase()
    insertAt = clauseWords.map((word) => word.toLowerCase()).lastIndexOf(target)
  } else {
    const elements = directElements(unitNode)
    if (elements.some((element) => ['O', 'O1', 'O2', '仮O', '真O'].includes(element.role))) return ''
    const lastVerbIndex = elements.map((element) => element.role).lastIndexOf('V')
    if (lastVerbIndex < 0) return ''
    insertAt = words(elements.slice(0, lastVerbIndex + 1).map(rawText).join(' ')).length - 1
  }
  if (insertAt < 0) return ''
  // depend on … のように節の終わりに前置詞が残るときは、その前置詞の後ろへ先行詞を戻す。
  if (strandedTailWord(clauseWords, insertAt)) insertAt += 1
  const restored = [
    ...clauseWords.slice(0, insertAt + 1),
    lowerAntecedent(antecedent, atSentenceStart),
    ...clauseWords.slice(insertAt + 1),
  ]
  return capitalizeSentence(restored.join(' '))
}

// 欠けた語の直後にあり、節の終わりに残っている前置詞（relies on の on）。
function strandedTailWord(clauseWords, insertAt) {
  if (insertAt + 2 !== clauseWords.length) return ''
  const next = clauseWords[insertAt + 1] ?? ''
  return STRANDED_PREPOSITIONS.has(next.toLowerCase()) ? next : ''
}

// 目的格の関係代名詞が省かれた節で、終わりに前置詞が残っているか。
function omittedRelativeStranded(unitNode, gapVerb) {
  const clauseWords = words(rawText(unitNode))
  if (!gapVerb) return ''
  const insertAt = clauseWords.map((word) => word.toLowerCase()).lastIndexOf(gapVerb.toLowerCase())
  if (insertAt < 0) return ''
  return strandedTailWord(clauseWords, insertAt)
}

// 節の終わりに残りやすい前置詞。
const STRANDED_PREPOSITIONS = new Set([
  'on', 'with', 'for', 'about', 'in', 'to', 'at', 'from', 'by', 'into', 'through', 'after', 'of',
])

const RELATIVE_PRONOUN_USE = Object.freeze({
  who: 'who は人を受ける',
  whom: 'whom は人を受ける',
  which: 'which は、もの・ことを受ける',
  that: 'that は人にも、もの・ことにも使える',
})

// 節の動詞の後ろにある不定詞・動名詞の中の動詞（欠けた目的語はそちらのことがある）。
function embeddedVerbAfterMainVerb(elements) {
  const lastVerb = elements.map((element) => element.role).lastIndexOf('V')
  if (lastVerb < 0) return ''
  for (const element of elements.slice(lastVerb + 1)) {
    for (const child of element.children) {
      if (child.kind !== 'unit' || !['to', '原形', '動名詞'].includes(child.base)) continue
      const inner = child.children.find((item) => item.kind === 'element' && item.role === 'V')
      if (inner) return plain(inner)
    }
  }
  return ''
}

// 先行詞の名詞から、関係副詞の働きをする that・省略を置きかえられる語を選ぶ
// （the day that … → when・on which、the reason … → why、the way that … → in which）。
const TIME_NOUN_PREPOSITIONS = Object.freeze({
  day: 'on', days: 'on', night: 'on', morning: 'on', evening: 'on',
  year: 'in', years: 'in', month: 'in', months: 'in', week: 'in', weeks: 'in', season: 'in', era: 'in', period: 'in',
  time: 'at', times: 'at', moment: 'at', moments: 'at', hour: 'at', hours: 'at',
})
const PLACE_NOUNS = new Set([
  'place', 'places', 'area', 'areas', 'room', 'rooms', 'city', 'cities', 'town', 'towns', 'country', 'countries',
  'house', 'houses', 'field', 'fields', 'situation', 'situations', 'case', 'cases',
])

function relativeAdverbFor(antecedent) {
  const head = (words(antecedent).at(-1) ?? '').toLowerCase()
  if (TIME_NOUN_PREPOSITIONS[head]) return { adverb: 'when', prepositional: `${TIME_NOUN_PREPOSITIONS[head]} which` }
  if (/^reasons?$/.test(head)) return { adverb: 'why', prepositional: 'for which' }
  if (PLACE_NOUNS.has(head)) return { adverb: 'where', prepositional: 'in which' }
  return { adverb: '', prepositional: 'in which' }
}

// 関係詞の節の終わりに残った前置詞（depend on の on）。不定詞・動名詞の終わりに残るもの
// （outcomes that a city is prepared to live with の with）も探す。
function strandedPrepositionIn(elements) {
  const strandedIn = (list) => [...list].reverse()
    .find((element) => element.role === 'M' && STRANDED_PREPOSITIONS.has(plain(element).toLowerCase()))
  let stranded = strandedIn(elements)
  if (stranded) return stranded
  for (const element of elements) {
    for (const child of element.children) {
      if (child.kind !== 'unit' || !['to', '原形', '動名詞'].includes(child.base)) continue
      stranded = strandedIn(directElements(child)) ?? stranded
    }
  }
  return stranded ?? null
}

// 先頭が修飾語Mの that で、前置詞の残りもない関係詞の節（the way that …）。関係代名詞ではない。
export function relativeThatActsAsAdverb(unitNode) {
  const elements = directElements(unitNode)
  const lead = elements[0]
  if (!lead || lead.role !== 'M' || plain(lead).toLowerCase() !== 'that') return false
  return !strandedPrepositionIn(elements)
}

// 仕様（docs/reading-phrase-explanation-method.md）：関係詞節は、節が終わったあとに戻る動詞まで示す。
// 主語の中の関係詞節は、節の終わりが分かりにくいので、戻る先の動詞を書く。
function returnToVerbText(unit) {
  if (unit.containerRole !== 'S' || !unit.containerVerb) return ''
  return `この節が終わると、動詞 ${unit.containerVerb} へ戻って読みます。`
}

function relativeExplanation(unit) {
  const node = unit.node
  const elements = directElements(node)
  const lead = elements[0]
  const leadText = lead ? plain(lead) : ''
  const leadLower = leadText.toLowerCase()
  const antecedent = unit.antecedent
  const subject = roleText(elements.slice(1), ['S', '仮S'])
  const verb = verbGroupText(elements, 1)
  const nonRestrictive = unit.base === '関係,'

  // …, when suddenly … のように、コンマの後ろで前の節の時・場所を受けて話を先へ進める関係副詞。
  if (antecedent === '前の内容' && /^(?:when|where)$/.test(leadLower)) {
    return {
      word: leadText,
      chip: '関係副詞',
      kind: '関係副詞（非制限用法）',
      explanation: leadLower === 'when'
        ? `コンマの後ろの when は、関係副詞の非制限用法です。前の節で述べた時を受けて「すると、そのとき〜」と話を先へ進めるので、前から順に読みます。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文です。`
        : `コンマの後ろの where は、関係副詞の非制限用法です。前の節で述べた場所を受けて「そしてそこで〜」と話を先へ進めるので、前から順に読みます。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文です。`,
    }
  }
  if (antecedent === '前の内容') {
    return {
      word: leadText,
      chip: '関係代名詞',
      kind: '前の節の内容を受ける関係代名詞',
      explanation: `コンマの後ろの ${leadText} は、前の節の内容全体を受ける関係代名詞です。節の中で${roleInClause(lead)}になり、「そしてそのことが〜」と前から順に読みます。`,
    }
  }
  if (/^(?:where|when|why)$/.test(leadLower)) {
    const sense = {
      where: '「そこで」「その場面で」と場所や場面',
      when: '「そのときに」と時',
      why: '「その理由で」と理由',
    }[leadLower]
    return {
      word: leadText,
      chip: '関係副詞',
      kind: nonRestrictive ? '関係副詞（非制限用法）' : '関係副詞',
      explanation: `${leadText} は関係副詞です。直前の ${antecedent}（先行詞）を受けて、節の中で${sense}を表す修飾語Mになります。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文で、欠けた語がありません。欠けた語を補う関係代名詞 which とは、ここで見分けます。`,
    }
  }
  const prepositional = /^([a-z]+(?:\s+[a-z]+)*)\s+(which|whom)$/.exec(leadLower)
  if (prepositional) {
    const preposition = leadText.split(/\s+/).slice(0, -1).join(' ')
    const pronoun = leadText.split(/\s+/).at(-1)
    // $1.87 with which to buy Jim a present のように、前置詞＋関係代名詞のあとに to不定詞が続く形（主語はない）。
    const rest = subject
      ? `後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文です。`
      : `後ろは to不定詞 ${verb} で、「それを使って〜するための」と先行詞を説明します。`
    return {
      word: leadText,
      chip: '前置詞＋関係代名詞',
      kind: '前置詞＋関係代名詞',
      explanation: `${leadText} は「前置詞＋関係代名詞」です。${pronoun} が直前の ${antecedent}（先行詞）を受けて、「${preposition} ${lowerAntecedent(antecedent, unit.antecedentAtSentenceStart)}」の意味で節の中の修飾句Mになります。${rest}`,
    }
  }
  if (leadLower.startsWith('whose ')) {
    const noun = leadText.split(/\s+/).slice(1).join(' ')
    return {
      word: 'whose',
      chip: '関係代名詞',
      kind: '関係代名詞（所有格）',
      explanation: `whose は所有格の関係代名詞です。直前の ${antecedent}（先行詞）を受けて、whose ${noun} で「${antecedent} の ${noun}」を表します。後ろに冠詞のない名詞 ${noun} が続く点で見分けます。節の中では whose ${noun} が${roleInClause(lead)}です。`,
    }
  }
  const use = RELATIVE_PRONOUN_USE[leadLower] ?? `${leadText} は`
  const restored = restoreRelativeSentence(node, antecedent, unit.antecedentAtSentenceStart)
  const restoreText = restored ? `${leadText} を ${antecedent} に置きかえると、「${restored}」という一つの文に戻ります。` : ''
  const commaLead = nonRestrictive ? 'コンマの後ろの ' : ''
  const commaNote = nonRestrictive
    ? `コンマのある非制限用法なので、${antecedent} に情報を付け足すように、前から順に読みます。`
    : ''
  if (lead?.role === 'O') {
    // 目的語が欠けているのが、不定詞や動名詞の中の動詞であることもある。
    const gapVerb = embeddedVerbAfterMainVerb(elements) || verb
    return {
      word: leadText,
      chip: '関係代名詞',
      kind: nonRestrictive ? '関係代名詞（目的格・非制限用法）' : '関係代名詞（目的格）',
      explanation: `${commaLead}${use}関係代名詞（目的格）です。直前の ${antecedent}（先行詞）を受けて、節の中で ${gapVerb} の目的語Oになります。後ろに主語 ${subject} と動詞 ${verb} が続くのに、${gapVerb} の目的語がない形になっている点で見分けます。${restoreText}${commaNote}${nonRestrictive ? '' : '目的格の関係代名詞は省略されることもあります。'}${returnToVerbText(unit)}`,
    }
  }
  // put a price on … のように、節の終わりに残った前置詞の目的語になる関係代名詞。
  if (lead?.role === 'M') {
    const stranded = strandedPrepositionIn(elements)
    const preposition = stranded ? plain(stranded) : ''
    if (!preposition) {
      // the way that … のように、関係副詞の働きをする that。
      const alternative = relativeAdverbFor(antecedent)
      const replaceWith = alternative.adverb
        ? `関係副詞 ${alternative.adverb}（${alternative.prepositional}）`
        : alternative.prepositional
      return {
        word: leadText,
        chip: '関係詞',
        kind: '関係副詞の働きをする that',
        explanation: `${leadText} は直前の ${antecedent}（先行詞）を受けて、節の中で修飾語Mの働きをします。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文なので、欠けた語を補う関係代名詞ではありません。${replaceWith}${replaceWith.endsWith('）') ? '' : ' '}に置きかえられる形です。`,
      }
    }
    return {
      word: leadText,
      chip: '関係代名詞',
      kind: '関係代名詞（前置詞の目的語）',
      explanation: `${commaLead}${use}関係代名詞です。直前の ${antecedent}（先行詞）を受けて、${preposition ? `節の終わりに残った前置詞 ${preposition} の目的語になります。` : '節の中で前置詞の目的語になります。'}後ろに主語 ${subject} と動詞 ${verb} が続くのに、${preposition ? `${preposition} の後ろの語がない` : '前置詞の後ろの語がない'}形になっている点で見分けます。`,
    }
  }
  if (lead?.role === 'C') {
    return {
      word: leadText,
      chip: '関係代名詞',
      kind: '関係代名詞（補語）',
      explanation: `${commaLead}${use}関係代名詞です。直前の ${antecedent}（先行詞）を受けて、節の中で ${verb} の補語Cになります。${restoreText}${commaNote}`,
    }
  }
  return {
    word: leadText,
    chip: '関係代名詞',
    kind: nonRestrictive ? '関係代名詞（主格・非制限用法）' : '関係代名詞（主格）',
    explanation: `${commaLead}${use}関係代名詞（主格）です。直前の ${antecedent}（先行詞）を受けて、節の中で主語Sになります。${leadText} のすぐ後ろに動詞 ${verb} が続き、主語が欠けた形になっている点で見分けます。${restoreText}${commaNote}${returnToVerbText(unit)}`,
  }
}

function omittedRelativeExplanation(unit) {
  const elements = directElements(unit.node)
  const subject = roleText(elements, ['S', '仮S'])
  const verb = verbGroupText(elements)
  const antecedent = unit.antecedent
  if (unit.node.omittedKind === '関係副詞') {
    const { adverb } = relativeAdverbFor(antecedent)
    const omittedWords = adverb ? `${adverb}・that など` : 'that・in which など'
    const way = /\bway$/i.test(antecedent)
      ? `${antecedent} の後ろに how は置かず、${antecedent} ＋主語＋動詞で「${subject} が ${verb} するやり方」と読みます。`
      : ''
    return {
      word: '',
      chip: '',
      kind: '関係副詞の働きをする語の省略',
      explanation: `${antecedent} のすぐ後ろに、主語 ${subject} と動詞 ${verb} が続いています。後ろの文に欠けた語はなく、関係副詞の働きをする語（${omittedWords}）が省略された形です。${way}`,
    }
  }
  const gapVerb = unit.node.gapVerb || lastVerbGroupText(elements) || verb
  const stranded = omittedRelativeStranded(unit.node, unit.node.gapVerb)
  const gapWord = stranded || gapVerb
  const gapText = stranded
    ? `節の終わりに前置詞 ${stranded} が残り、その目的語が欠けています。`
    : `${gapVerb} の目的語が欠けています。`
  const restored = restoreOmittedRelative(unit.node, antecedent, unit.node.gapVerb, unit.antecedentAtSentenceStart)
  const restoreText = restored ? `${antecedent} を ${gapWord} の後ろに戻すと、「${restored}」という一つの文になります。` : ''
  return {
    word: '',
    chip: '',
    kind: '目的格の関係代名詞の省略',
    explanation: `${antecedent} のすぐ後ろに、主語 ${subject} と動詞 ${verb} が続いています。目的格の関係代名詞（that・which）が省略された形で、${gapText}${restoreText}${returnToVerbText(unit)}`,
  }
}

const INTERROGATIVE_MEANINGS = Object.freeze({
  who: { S: 'だれが〜するのか', O: 'だれを〜するのか', default: 'だれが〜するのか' },
  whom: { default: 'だれを〜するのか' },
  what: { S: '何が〜するのか', O: '何を〜するのか', C: '何であるのか', default: '何を〜するのか' },
  which: { default: 'どれが（どれを）〜するのか' },
  why: { default: 'なぜ〜するのか' },
  // wherefore は why の古い言い方（名作の古い英語）。
  wherefore: { default: 'なぜ〜するのか' },
  where: { default: 'どこで〜するのか' },
  when: { default: 'いつ〜するのか' },
  whose: { default: 'だれのものが（を）〜するのか' },
})

function interrogativeExplanation(unit) {
  const elements = directElements(unit.node)
  const lead = elements[0]
  const leadText = lead ? plain(lead) : ''
  const leadWords = words(leadText).map((word) => word.toLowerCase())
  const wh = leadWords[0] ?? ''
  // what an establishment it would be のような what a(n)＋名詞は、驚きを表す「なんという〜か」。
  if (wh === 'what' && /^(?:a|an)$/.test(leadWords[1] ?? '')) {
    const noun = leadText.split(/\s+/).slice(2).join(' ')
    return {
      word: leadText,
      chip: '感嘆の what',
      kind: '感嘆の what（名詞節）',
      explanation: `what a(n)＋名詞で「なんという〜か」と驚きを表す言い方です。${leadText} が節の先頭に出て、「なんという ${noun} であるか」という名詞のまとまりを作ります。前に受ける名詞（先行詞）がないので、関係詞ではありません。`,
    }
  }
  let meaning = INTERROGATIVE_MEANINGS[wh]?.[lead?.role] ?? INTERROGATIVE_MEANINGS[wh]?.default ?? ''
  if (wh === 'how') {
    if (leadWords.length === 1) meaning = 'どのように〜するのか'
    else if (/^(?:many|much)$/.test(leadWords[1] ?? '')) meaning = 'どれだけ〜なのか'
    else if (leadWords[1] === 'long') meaning = 'どれくらいの間〜なのか'
    else if (leadWords[1] === 'often') meaning = 'どれくらいの頻度で〜するのか'
    else meaning = 'どれほど〜なのか'
  }
  if (['which', 'what', 'whose'].includes(wh) && leadWords.length > 1) {
    const noun = leadText.split(/\s+/).slice(1).join(' ')
    // 節の中での働きが分かるときは、「が」「を」を決めて書く。
    const particle = { S: 'が', O: 'を', O1: 'に', O2: 'を' }[lead?.role] ?? 'が（を）'
    // which of … は「…のどれが」。後ろが前置詞のときは名詞をそのまま当てはめない。
    meaning = leadWords[1] === 'of' || /^ones?$/.test(noun)
      ? { which: `どれ${particle}〜するのか`, what: `何${particle}〜するのか`, whose: `だれのもの${particle}〜するのか` }[wh]
      : {
        which: `どの ${noun} ${particle}〜するのか`,
        what: `どんな ${noun} ${particle}〜するのか`,
        whose: `だれの ${noun} ${particle}〜するのか`,
      }[wh]
  }
  const subject = roleText(elements.slice(1), ['S', '仮S'])
  const verb = verbGroupText(elements, 1) || verbGroupText(elements)
  const order = lead?.role === 'S'
    ? `${leadText} が節の主語なので、すぐ後ろに動詞 ${verb} が続きます。`
    : `${leadText} の後ろは主語 ${subject}＋動詞 ${verb} の順で、疑問文の語順（助動詞や be動詞が主語の前に出る形）にはなりません。`
  return {
    word: leadText,
    chip: '疑問詞',
    kind: '疑問詞（間接疑問）',
    explanation: `${leadText} は疑問詞で、「${meaning}」という名詞のまとまり（間接疑問）を作ります。前に受ける名詞（先行詞）がないので、関係詞ではありません。${order}`,
  }
}

const SUBORDINATE_MEANINGS = Object.freeze({
  when: { 時: '〜するとき' },
  whenever: { 時: '〜するときはいつでも' },
  while: { 時: '〜する間に', 対比: '〜する一方で', 譲歩: '〜だけれども' },
  before: { 時: '〜する前に' },
  after: { 時: '〜したあとで' },
  until: { 時: '〜するまで' },
  till: { 時: '〜するまで' },
  since: { 時: '〜して以来', 理由: '〜なので', 原因: '〜なので' },
  once: { 時: 'いったん〜すると', 条件: 'いったん〜すると' },
  'as soon as': { 時: '〜するとすぐに' },
  // 原因は、主節の出来事・状態・気持ちを引き起こしたこと（2026-12-10、理由の節を1件ずつ読んで分けた。
  // docs/audits/adverb-cause-reason.json）。
  because: { 理由: '〜なので', 原因: '〜なので' },
  // forasmuch as は because の古い言い方（名作の古い英語）。
  'forasmuch as': { 理由: '〜なので' },
  as: { 理由: '〜なので', 原因: '〜なので', 様態: '〜するように', 時: '〜するとき', 比例: '〜するにつれて', 比較: '〜と同じくらい' },
  'now that': { 理由: '今や〜なので', 原因: '今や〜なので' },
  if: { 条件: 'もし〜なら' },
  unless: { 条件: '〜しない限り' },
  'as long as': { 条件: '〜する限り' },
  'in case': { 条件: '〜する場合に備えて' },
  'even if': { 譲歩: 'たとえ〜でも' },
  although: { 譲歩: '〜だけれども' },
  though: { 譲歩: '〜だけれども' },
  'even though': { 譲歩: '〜だけれども' },
  whereas: { 対比: '〜する一方で' },
  'so that': { 目的: '〜するために', 結果: 'その結果〜' },
  // so … that の that（とても…なので〜）。
  that: { 結果: 'とても…なので〜', 原因: '〜して・〜ということに' },
  whether: { 譲歩: '〜であろうと…であろうと' },
  so: { 目的: '〜するために', 結果: 'その結果〜' },
  'in order that': { 目的: '〜するために' },
  than: { 比較: '〜よりも' },
  'even when': { 時: '〜するときでさえ', 譲歩: '〜するときでさえ' },
  'just as': { 様態: 'ちょうど〜するように', 比較: 'ちょうど〜するように' },
  'as if': { 様態: 'まるで〜かのように' },
  'as though': { 様態: 'まるで〜かのように' },
  'as far as': { 範囲: '〜する限りでは' },
  where: { 場所: '〜するところで' },
  wherever: { 場所: '〜するところならどこでも' },
})

const ADVERBIAL_KIND_NAMES = Object.freeze({
  時: '時', 理由: '理由', 原因: '原因', 条件: '条件', 譲歩: '譲歩', 対比: '対照', 目的: '目的', 結果: '結果',
  様態: '様態', 比較: '比較', 程度: '程度', 範囲: '制限', 場所: '場所', 比例: '比例',
})

function adverbialExplanation(unit) {
  const elements = directElements(unit.node)
  const lead = elements[0]
  const leadText = lead ? plain(lead) : ''
  const leadLower = leadText.toLowerCase()
  const kind = ADVERBIAL_KIND_NAMES[unit.detail] ?? ''
  const subject = roleText(elements, ['S', '仮S'])
  const verb = verbGroupText(elements)
  const target = unit.containerRole === 'C' && unit.wholeContainer && unit.containerVerb
    ? `${unit.containerVerb} の補語にします`
    : unit.containerVerb ? `動詞 ${unit.containerVerb} を修飾します` : '文の内容を修飾します'
  // however serious … のように、however＋形容詞が節の先頭に出る譲歩。
  if (lead?.role !== '接' && /^however\b/i.test(leadText)) {
    const adjective = leadText.split(/\s+/).slice(1).join(' ')
    // however the old sea-captains may order me about のように、however だけで「どんなふうに〜しても」。
    if (!adjective) {
      return {
        word: 'however',
        chip: '複合関係副詞',
        kind: '複合関係副詞 however',
        explanation: `however は「どんなふうに〜しても・どれほど〜しても」という譲歩の意味を作る語（複合関係副詞）です。however の後ろに主語 ${subject} と動詞 ${verb} が続きます。「しかし」の意味の副詞ではありません。`,
      }
    }
    return {
      word: 'however',
      chip: '複合関係副詞',
      kind: '複合関係副詞 however',
      explanation: `however は「どれほど〜でも」という譲歩の意味を作る語（複合関係副詞）です。however ＋ ${adjective} が節の先頭に出て、後ろに主語 ${subject} と動詞 ${verb} が続きます。「しかし」の意味の副詞ではありません。`,
    }
  }
  // Grand as the watch was のように、補語（形容詞）を as・though の前に出した譲歩「〜だけれども」。
  const second = elements[1]
  if (lead?.role === 'C' && second?.role === '接' && /^(?:as|though)$/i.test(plain(second)) && unit.detail === '譲歩') {
    return {
      word: plain(second),
      chip: '接続詞',
      kind: '従属接続詞（譲歩）',
      explanation: `${leadText} ${plain(second)} … は「形容詞＋${plain(second)}＋主語＋動詞」の形で、「〜だけれども」という譲歩を表します。補語 ${leadText} を前に出して強めていて、後ろに主語 ${subject} と動詞 ${verb} が続きます。`,
    }
  }
  // Should you ever be … / Were Niagara but … / Had I known … のように、if を省いて助動詞・be動詞を主語の前に出した条件。
  if (lead?.role === 'V' && unit.detail === '条件' && /^(?:should|were|had|would)$/i.test(leadText) && subject) {
    return {
      word: leadText,
      chip: '倒置（if の省略）',
      kind: '倒置による条件（if の省略）',
      explanation: `if が省かれ、${leadText} が主語 ${subject} の前に出た倒置の形で、「もし〜なら」という条件を表します。If ${subject} ${leadLower} … と同じ意味です。このまとまりが${target}。`,
    }
  }
  if (lead?.role !== '接') return null
  const meaning = SUBORDINATE_MEANINGS[leadLower]?.[unit.detail] ?? ''
  const head = meaning
    ? `${leadText} は「${meaning}」という${kind}を表す接続詞（従属接続詞）です。`
    : `${leadText} は${kind}を表す接続詞（従属接続詞）です。`
  if (!subject) {
    // when possible のように補語だけが残る形も、主語と be動詞が省かれた形として読む。
    const verbElement = elements.slice(1).find((element) => element.role === 'V')
    const complement = elements.slice(1).find((element) => element.role === 'C')
    if (verbElement || complement) {
      const verbText = verbElement ? plain(verbElement) : ''
      const form = !verbElement
        ? plain(complement)
        : /ing$/i.test(words(verbText).at(-1) ?? '')
          ? `-ing形の ${verbText}`
          : `過去分詞の ${verbText}`
      return {
        word: leadText,
        chip: '接続詞',
        kind: `従属接続詞（${kind}）`,
        explanation: verbElement
          ? `${head}主語と be動詞が省かれ、${leadText} の後ろに ${form} が続いています。主節の主語と be動詞を補って読みます。このまとまりが${target}。`
          : `${head}主語と be動詞（it is など）が省かれ、${leadText} の後ろに ${form} が続いています。省かれた語を補って読みます。このまとまりが${target}。`,
      }
    }
    // than when … のように、節の中身がまるごと主節と共通で省かれている形。
    const restText = elements.slice(1).map(plain).filter(Boolean).join(' ')
    const shared = unit.containerVerb ? `主語と動詞（${unit.containerVerb}）` : '主語と動詞'
    return {
      word: leadText,
      chip: '接続詞',
      kind: `従属接続詞（${kind}）`,
      explanation: `${head}${leadText} の後ろは ${restText} だけで、主節と共通する${shared}が省かれています。省かれた部分を補って読みます。このまとまりが${target}。`,
    }
  }
  // as Indian isles by coral reefs のように、主語は残して主節と同じ動詞を省いた節。
  if (unit.node.elliptical && !verb) {
    const restText = elements.slice(1).map(plain).filter(Boolean).join(' ')
    return {
      word: leadText,
      chip: '接続詞',
      kind: `従属接続詞（${kind}）`,
      explanation: `${head}${leadText} の後ろは ${restText} だけで、主節と同じ動詞が省かれています。前の動詞を補って読みます。このまとまりが${target}。`,
    }
  }
  // for は「というのも」と理由をあとから付け足す接続詞（等位接続詞）。節の中の for も同じ働き。
  if (leadLower === 'for') {
    return {
      word: leadText,
      chip: '接続詞',
      kind: '接続詞 for（理由）',
      explanation: `for は「というのも〜だから」と、前の内容の理由をあとから付け足す接続詞です。後ろの主語 ${subject} と動詞 ${verb} の節が、その理由を表します。`,
    }
  }
  if (leadLower === 'than') {
    return {
      word: leadText,
      chip: '接続詞',
      kind: '接続詞 than（比較）',
      explanation: `than は比べる相手を表す接続詞で、「〜よりも」と読みます。後ろに主語 ${subject} と動詞 ${verb} が続くので、節として ( ) でくくります。`,
    }
  }
  return {
    word: leadText,
    chip: '接続詞',
    kind: `従属接続詞（${kind}）`,
    explanation: `${head}後ろの主語 ${subject} と動詞 ${verb} をひとまとまりの副詞節にして、${target}。`,
  }
}

function nounClauseExplanation(unit) {
  const elements = directElements(unit.node)
  const lead = elements[0]
  const leadText = lead ? plain(lead) : ''
  const subject = roleText(elements, ['S', '仮S'])
  const verb = verbGroupText(elements)
  switch (unit.base) {
    case 'that節':
      // fear lest … should ～（…が～しないかと恐れる）の lest は、恐れる中身を表す名詞節を作る。
      if (/^lest$/i.test(leadText)) {
        return {
          word: leadText,
          chip: '接続詞',
          kind: '接続詞 lest（〜しないかと）',
          explanation: `lest は「〜しないかと・〜するといけないと」という接続詞です。fear lest … で「…ではないかと恐れる」となり、後ろの主語 ${subject} と動詞 ${verb} の節が、恐れている中身を表します。lest の節では should がよく使われます。`,
        }
      }
      return {
        word: leadText,
        chip: '接続詞',
        kind: '接続詞 that（名詞節）',
        explanation: `${leadText} は接続詞で、「〜ということ」という名詞のまとまり（名詞節）を作ります。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文で、欠けた語がありません。欠けた語を補う関係代名詞の that とは、ここで見分けます。前の名詞の中身を説明する同格の that でもありません。`,
      }
    case 'that省略':
      return {
        word: '',
        chip: '',
        kind: '接続詞 that の省略',
        explanation: `${unit.headWord || unit.containerVerb ? `${unit.headWord || unit.containerVerb} の後ろで、` : ''}接続詞 that が省略されています。主語 ${subject} と動詞 ${verb} から始まるまとまりが、「〜ということ」という名詞節です。`,
      }
    case '同格that': {
      const noun = unit.antecedent
      return {
        word: leadText,
        chip: '同格の that',
        kind: '同格の that（接続詞）',
        explanation: `${leadText} は同格の that（接続詞）です。直前の名詞 ${noun} の中身を「〜という ${noun}」と説明します。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文で、欠けた語がありません。欠けた語を補う関係代名詞の that とは、ここで見分けます。`,
      }
    }
    case 'whether節':
      return {
        word: leadText,
        chip: '接続詞',
        kind: '接続詞 whether（名詞節）',
        explanation: `${leadText} は接続詞で、「〜かどうか」という名詞のまとまり（名詞節）を作ります。後ろは主語 ${subject} と動詞 ${verb} に必要な語がそろった文です。`,
      }
    case 'if節':
      return {
        word: leadText,
        chip: '接続詞',
        kind: '接続詞 if（名詞節）',
        explanation: `この ${leadText} は「もし〜なら」の意味ではなく、「〜かどうか」という名詞のまとまり（名詞節）を作る接続詞です。${unit.containerVerb ? `${unit.containerVerb} の目的語になっている点で、` : ''}条件を表す if と見分けます。`,
      }
    case 'what節': {
      const compound = {
        whichever: '〜するものはどれでも',
        whatever: '〜するものは何でも',
        whoever: '〜する人は誰でも',
        whomever: '〜する人は誰でも',
      }[leadText.toLowerCase()]
      if (compound) {
        return {
          word: leadText,
          chip: '複合関係代名詞',
          kind: `複合関係代名詞 ${leadText.toLowerCase()}`,
          explanation: `${leadText} は「${compound}」という名詞のまとまりを作る複合関係代名詞です。前に先行詞がなく、節の中で${roleInClause(lead)}になっています。`,
        }
      }
      return {
        word: leadText,
        chip: '関係代名詞 what',
        kind: '関係代名詞 what',
        explanation: `${leadText} は先行詞を中に含む関係代名詞で、「〜すること・〜するもの」という名詞のまとまりを作ります。前に先行詞がなく、節の中で${roleInClause(lead)}になっています。`,
      }
    }
    case '強調':
      return {
        word: 'that',
        chip: '強調構文の that',
        kind: '強調構文の that',
        explanation: 'It is と that の間に強調したい語句をはさむ強調構文の that です。It is と that を取り除いても文が成り立つ点で見分けます。',
      }
    default:
      return null
  }
}

// 節の種類ごとの「つなぐ語」の説明。節でないまとまりは null。
export function describeUnitConnector(unit) {
  switch (unit.base) {
    case '関係':
    case '関係,':
      return relativeExplanation(unit)
    case '関係省略':
      return omittedRelativeExplanation(unit)
    case '疑問詞節':
      return interrogativeExplanation(unit)
    case '副詞節':
      return adverbialExplanation(unit)
    case 'that節':
    case 'that省略':
    case '同格that':
    case 'whether節':
    case 'if節':
    case 'what節':
    case '強調':
      return nounClauseExplanation(unit)
    default:
      return null
  }
}

const COORDINATE_CONJUNCTIONS = Object.freeze({
  and: { meaning: '', note: '' },
  but: { meaning: 'しかし', note: '前と反対の内容を続けます' },
  or: { meaning: 'または', note: 'どちらかを示します' },
  so: { meaning: 'だから', note: '前の内容の結果を続けます' },
  yet: { meaning: 'それでも', note: '前から予想されることと反対の内容を続けます' },
  nor: { meaning: '〜もまた…ない', note: '否定の内容を続けます' },
  for: { meaning: 'というのは', note: '理由を後から付け足します' },
  'rather than': { meaning: '〜ではなく', note: '後ろのほうを打ち消します' },
  'and yet': { meaning: 'それでも', note: '前から予想されることと反対の内容を続けます' },
})

const CONJUNCTIVE_ADVERBS = Object.freeze({
  however: '「しかし」と前と反対の内容',
  therefore: '「したがって」と前から導く結論',
  thus: '「このように」と前から導く結論',
  consequently: '「その結果」と前の内容の結果',
  hence: '「それゆえ」と前から導く結論',
  moreover: '「さらに」と前に加える内容',
  furthermore: '「さらに」と前に加える内容',
  nevertheless: '「それでも」と前と反対の内容',
  nonetheless: '「それでも」と前と反対の内容',
  instead: '「その代わりに」と前に代わる内容',
  otherwise: '「そうでなければ」と前と逆の場合',
  meanwhile: '「その一方で」と同時の別の内容',
})

// and happy indeed I was のように、接続語のすぐ後ろに補語・目的語を前に出した節があれば、その節の主語を返す。
// 前に出したのなら、動詞の後ろには補語も目的語も残らない（… and national achievement to another; a monument may be
// seen as heritage の national achievement は並んだ目的語で、後ろの主語 a monument の節のものではない）。
export function frontedSubjectAfter(elements, fronted) {
  if (!fronted || !['C', 'O'].includes(fronted.role)) return null
  const rest = elements.slice(elements.indexOf(fronted) + 1)
  const subjectAt = rest.findIndex((item) => item.role !== 'M')
  const subject = rest[subjectAt]
  if (!subject || !['S', '仮S'].includes(subject.role)) return null
  const afterSubject = rest.slice(subjectAt + 1)
  const verbAt = afterSubject.findIndex((item) => item.role !== 'M')
  if (afterSubject[verbAt]?.role !== 'V') return null
  for (const item of afterSubject.slice(verbAt + 1)) {
    if (item.role === '接') break
    if (['C', 'O', 'O1', 'O2', '真S', '真O'].includes(item.role)) return null
  }
  return subject
}

// 接続語の要素 [接 …] と、文をつなぐ副詞 [M however] の説明。
// elements は同じ節（または文全体）の要素の並び、index はその中の位置。
export function describeLinkElement(element, elements, index, options = {}) {
  const text = plain(element)
  const lower = text.toLowerCase()
  if (element.role === 'M') {
    const sense = CONJUNCTIVE_ADVERBS[lower]
    if (!sense) return null
    return {
      word: text,
      chip: '接続副詞',
      kind: '接続副詞',
      explanation: `${text} は接続副詞で、${sense}を示します。接続詞ではないので、これだけで節と節を文法的につなぐことはできず、前の文とはピリオドやセミコロンで区切ります。`,
    }
  }
  if (element.role !== '接') return null
  const coordinate = COORDINATE_CONJUNCTIONS[lower]
  if (!coordinate) return null
  if (lower === 'nor') {
    return {
      word: text,
      chip: '等位接続詞',
      kind: '等位接続詞 nor',
      explanation: `${text} は「〜もまた…ない」と否定の内容を続ける接続詞です。後ろは疑問文と同じ語順（倒置）になります。`,
    }
  }
  // 文の頭の But・And・Yet などは、前の文とこの文をつなぐ。
  if (options.sentenceStart) {
    const meaning = lower === 'and' ? 'そして' : coordinate.meaning
    const note = lower === 'and' ? '前の文に内容を付け足します' : coordinate.note
    return {
      word: text,
      chip: '等位接続詞',
      kind: `等位接続詞 ${lower}`,
      explanation: `文の頭の ${text} は等位接続詞で、前の文を受けて「${meaning}」と${note}。`,
    }
  }
  const next = elements.slice(index + 1).find((item) => item.role !== 'M')
  const previousSubject = [...elements.slice(0, index)].reverse().find((item) => ['S', '仮S'].includes(item.role))
  let joins = '前後の語句'
  let tip = ''
  // or の後ろが副詞節だけのときは、節どうしを並べている。
  const nextElement = elements[index + 1]
  const previousElement = elements[index - 1]
  const isAdverbialClause = (item) => item?.role === 'M' &&
    item.children.some((child) => child.kind === 'unit' && child.base === '副詞節')
  // 前にも後ろにも副詞節があるときだけ、副詞節どうしを並べている（; for as you are …, Mr. Bingley … の for は節をつなぐ）。
  // ただし and (though …) yet I cannot … のように、後ろの副詞節のあとに主語が続けば、節どうしをつないでいる。
  // （前に主節の動詞がなく副詞節だけが並ぶ Whenever …; and especially whenever … — then, I … の and は副詞節どうし）
  const verbBefore = elements.slice(0, index).some((item) => item.role === 'V')
  const nextIsAdverbialClause = isAdverbialClause(nextElement) && isAdverbialClause(previousElement) &&
    !(verbBefore && next && ['S', '仮S', 'V'].includes(next.role))
  if (nextIsAdverbialClause) {
    return {
      word: text,
      chip: '等位接続詞',
      kind: `等位接続詞 ${lower}`,
      explanation: `${text} は等位接続詞で、前後の副詞節を対等に${lower === 'and' ? '並べます' : `つなぎ、「${coordinate.meaning}」と${coordinate.note}`}。`,
    }
  }
  // here sleeps his meadow のように、動詞が主語の前に出た倒置の節。
  // 動詞のすぐ後ろ（修飾語を除く）に主語が来るときだけ倒置。
  const nextIndex = next ? elements.indexOf(next) : -1
  const afterVerb = nextIndex >= 0 ? elements.slice(nextIndex + 1).find((item) => item.role !== 'M') : null
  const invertedSubject = next?.role === 'V' && afterVerb && ['S', '仮S'].includes(afterVerb.role) ? afterVerb : null
  // 補語を前に出して、動詞が主語の前に来る倒置（but more marvellous than anything is the suffering …）。
  const frontedRest = next && ['C', 'O'].includes(next.role)
    ? elements.slice(nextIndex + 1).filter((item) => item.role !== 'M')
    : []
  const invertedAfterFronted = frontedRest[0]?.role === 'V' && ['S', '仮S'].includes(frontedRest[1]?.role) ? frontedRest : null
  // and happy indeed I was のように、補語・目的語を前に出した節。
  const frontedSubject = frontedSubjectAfter(elements, next)
  if (next && ['S', '仮S'].includes(next.role)) {
    joins = '前の節と後ろの節'
    tip = isAdverbialClause(nextElement)
      ? `後ろに副詞節をはさんで主語 ${plain(next)} が続くので、節と節をつないでいると分かります。`
      : `後ろに主語 ${plain(next)} が続くので、節と節をつないでいると分かります。`
  } else if (invertedAfterFronted) {
    joins = '前の節と後ろの節'
    tip = `後ろは、${next.role === 'C' ? '補語' : '目的語'} ${plain(next)} を前に出し、動詞 ${plain(invertedAfterFronted[0])} が主語 ${plain(invertedAfterFronted[1])} の前に来た倒置の節なので、節と節をつないでいると分かります。`
  } else if (frontedSubject) {
    joins = '前の節と後ろの節'
    tip = `後ろは、${next.role === 'C' ? '補語' : '目的語'} ${plain(next)} を前に出し、主語 ${plain(frontedSubject)} が続く節なので、節と節をつないでいると分かります。`
  } else if (invertedSubject) {
    joins = '前の節と後ろの節'
    tip = `後ろは、動詞 ${plain(next)} が主語 ${plain(invertedSubject)} の前に出た倒置の節なので、節と節をつないでいると分かります。`
  } else if (next?.role === 'V') {
    joins = '前の述語と後ろの述語'
    tip = previousSubject
      ? `後ろにすぐ動詞 ${plain(next)} が続くので、主語 ${plain(previousSubject)} を共通にした述語どうしをつないでいると分かります。`
      : `後ろにすぐ動詞 ${plain(next)} が続くので、述語どうしをつないでいると分かります。`
  }
  const body = lower === 'and'
    ? `${joins}を対等に並べます。`
    : `${joins}を対等につなぎ、「${coordinate.meaning}」と${coordinate.note}。`
  return {
    word: text,
    chip: '等位接続詞',
    kind: `等位接続詞 ${lower}`,
    explanation: `${text} は等位接続詞で、${body}${tip}`,
  }
}

// 語順訳のまとまりに添える、一文の短い注記。
export function shortConnectorNote(info, unit = null) {
  if (!info) return ''
  const word = info.word
  const antecedent = unit?.antecedent ?? ''
  const kind = info.kind
  if (kind === '前の節の内容を受ける関係代名詞') return `${word} は前の節の内容を受ける関係代名詞です。`
  if (kind === '関係副詞（非制限用法）' && antecedent === '前の内容') {
    return `${word} は関係副詞の非制限用法で、前の節の${word === 'where' ? '場所' : '時'}を受けて前から順に読みます。`
  }
  if (kind.startsWith('関係代名詞') || kind.startsWith('関係副詞（') || kind === '関係副詞') {
    return `${word} は${kind}で、先行詞 ${antecedent} を受けます。`
  }
  if (kind === '前置詞＋関係代名詞') return `${word} は前置詞＋関係代名詞で、先行詞 ${antecedent} を受けます。`
  if (kind === '目的格の関係代名詞の省略') return `${antecedent} の後ろで、目的格の関係代名詞が省略されています。`
  if (kind === '関係副詞の働きをする語の省略') return `${antecedent} の後ろで、関係副詞の働きをする語が省略されています。`
  if (kind === '疑問詞（間接疑問）') return `${word} は疑問詞で、間接疑問の名詞節を作ります。`
  if (kind === '感嘆の what（名詞節）') return `${word} は「なんという〜か」と驚きを表す名詞節を作ります。`
  if (kind === '複合関係副詞 however') return 'however は「どれほど〜でも」という譲歩を表します。'
  if (kind === '倒置による条件（if の省略）') return `${word} が主語の前に出て、if を省いた条件「もし〜なら」を表します。`
  if (kind.startsWith('従属接続詞')) {
    const inner = /（(.+)）/u.exec(kind)?.[1] ?? ''
    return `${word} は${inner}を表す接続詞で、副詞節を作ります。`
  }
  if (kind === '接続詞 that（名詞節）') return `${word} は接続詞で、「〜ということ」という名詞節を作ります。`
  if (kind === '接続詞 that の省略') return '接続詞 that が省略されています。'
  if (kind === '同格の that（接続詞）') return `${word} は同格の that で、${antecedent} の中身を説明します。`
  if (kind === '接続詞 whether（名詞節）' || kind === '接続詞 if（名詞節）') {
    return `${word} は接続詞で、「〜かどうか」という名詞節を作ります。`
  }
  if (kind === '接続詞 than（比較）') return 'than は比べる相手を表す接続詞です。'
  if (kind === '接続詞 for（理由）') return 'for は「というのも〜だから」と理由を付け足す接続詞です。'
  if (kind === '接続詞 lest（〜しないかと）') return 'lest は「〜しないかと」という接続詞で、恐れる中身を表します。'
  if (kind === '関係代名詞 what') return 'what は先行詞を含む関係代名詞で、「〜すること」という名詞節を作ります。'
  if (kind.startsWith('複合関係代名詞')) return `${word} は先行詞を含む複合関係代名詞で、名詞節を作ります。`
  if (kind === '強調構文の that') return 'It is と that で強調したい語句をはさむ強調構文です。'
  if (kind.startsWith('等位接続詞')) return `${word} は等位接続詞です。`
  if (kind === '接続副詞') return `${word} は接続副詞で、接続詞ではありません。`
  return ''
}
