// 入試の型の本文（茨城県立入試型・共通テスト型・難関私大型）を、段落の文字列から組み立てる。
// 長い本文の文の番号を手で数えると誤るので、本文は段落の文字列で書き、文には自動で分ける。
// 傍線部・空欄は本文の語句で、問題の根拠の文（evidence）は本文の語句の一部で指し、ここで文の番号に直す。
// 依頼：requests/2026-12-05-gendai-exam-courses.json
//
// spec の欄
//   id・course・track・kind・subkind・emoji・title … passages.js と同じ（course・track は index.js の GENDAI_COURSES・GENDAI_TRACKS）
//   lead      … 本文の前に置く説明（「次の文章は、…である。」）
//   numbered  … 段落に番号（①②…）を付けるか
//   sections  … 文章のまとまり [{ label: '文章Ⅰ', note: 'まとまりの前の説明', paragraphs: ['段落', …] }]。一つだけの本文は label なし
//   marks     … 傍線部 [{ id: 'A', text: '本文の語句' }]（本文に一度だけある語句）
//   blanks    … 空欄 [{ id: 'X', text: '本文の語句' }]（本文では【X】と見せ、答え合わせの後に語句を見せる）
//   materials … 資料 [{ id, kind: 'note' | 'discussion' | 'table', title, lines | rows }]（資料の空欄は【Ⅰ】と書く）
//   lessons   … 問題。選ぶ問題は { id, rule, evidence, how, question, choices: [[選択肢, 説明], …], answer }、
//               抜き出しは { id, rule, type: 'extract', evidence, how, question, answerText, length }

const OPEN = new Set(['「', '『', '（', '〔'])
const CLOSE = new Set(['」', '』', '）', '〕'])
const ENDS = new Set(['。', '！', '？'])
// 」の後にこの字が続くときは、かぎかっこの文が地の文に続いている（「…。」と言った）。
const QUOTE_FOLLOW = /^[とっにはもをの、]/u

// 段落の文字列を文に分ける。かぎかっこの中の「。」では分けない。
export function splitSentences(paragraph) {
  const sentences = []
  let depth = 0
  let start = 0
  for (let index = 0; index < paragraph.length; index += 1) {
    const char = paragraph[index]
    if (OPEN.has(char)) depth += 1
    else if (CLOSE.has(char)) {
      depth = Math.max(0, depth - 1)
      const rest = paragraph.slice(index + 1)
      if (depth === 0 && ENDS.has(paragraph[index - 1]) && rest && !QUOTE_FOLLOW.test(rest)) {
        sentences.push(paragraph.slice(start, index + 1))
        start = index + 1
      }
    } else if (depth === 0 && ENDS.has(char)) {
      sentences.push(paragraph.slice(start, index + 1))
      start = index + 1
    }
  }
  if (start < paragraph.length) sentences.push(paragraph.slice(start))
  return sentences.map((sentence) => sentence.trim()).filter(Boolean)
}

// 語句がある文の番号（本文に一度だけあること）。見つからないか二度以上あれば、組み立てで止める。
function sentenceOf(sentences, text, where) {
  const found = sentences.flatMap((sentence, index) => {
    const count = sentence.text.split(text).length - 1
    return Array.from({ length: count }, () => index)
  })
  if (found.length !== 1) throw new Error(`${where}「${text}」が本文に${found.length}回ある（一度だけにする）`)
  return found[0]
}

function freezeLesson(passageId, sentences, lesson) {
  const where = `${passageId}#${lesson.id}`
  const evidence = (lesson.evidence ?? []).map((text) => sentenceOf(sentences, text, `${where} 根拠`))
  const base = {
    ...lesson,
    sentences: Object.freeze([...new Set(evidence)].sort((a, b) => a - b)),
    evidence: Object.freeze([...(lesson.evidence ?? [])]),
  }
  if (lesson.type === 'extract') return Object.freeze({ ...base, accept: Object.freeze([...(lesson.accept ?? [])]) })
  return Object.freeze({ ...base, choices: Object.freeze(lesson.choices.map((choice) => Object.freeze([...choice]))) })
}

export function buildPassage(spec) {
  const sentences = []
  for (const section of spec.sections) {
    section.paragraphs.forEach((paragraph, paragraphIndex) => {
      splitSentences(paragraph).forEach((text, sentenceIndex) => {
        const item = { text, paragraphStart: sentenceIndex === 0 }
        if (paragraphIndex === 0 && sentenceIndex === 0 && section.label) {
          item.section = section.label
          if (section.note) item.sectionNote = section.note
        }
        sentences.push(Object.freeze(item))
      })
    })
  }
  const marks = (spec.marks ?? []).map((mark) => Object.freeze({ ...mark, sentence: sentenceOf(sentences, mark.text, `${spec.id} 傍線部${mark.id}`) }))
  const blanks = (spec.blanks ?? []).map((blank) => Object.freeze({ ...blank, sentence: sentenceOf(sentences, blank.text, `${spec.id} 空欄${blank.id}`) }))
  const materials = (spec.materials ?? []).map((material) => Object.freeze({
    ...material,
    ...(material.lines ? { lines: Object.freeze(material.lines.map((line) => (Array.isArray(line) ? Object.freeze([...line]) : line))) } : {}),
    ...(material.rows ? { rows: Object.freeze(material.rows.map((row) => Object.freeze([...row]))) } : {}),
    ...(material.header ? { header: Object.freeze([...material.header]) } : {}),
  }))
  const { sections, ...rest } = spec
  return Object.freeze({
    ...rest,
    sentences: Object.freeze(sentences),
    marks: Object.freeze(marks),
    blanks: Object.freeze(blanks),
    materials: Object.freeze(materials),
    lessons: Object.freeze(spec.lessons.map((lesson) => freezeLesson(spec.id, sentences, lesson))),
  })
}

// 資料の文字列（字数を数え、引用を照らすのに使う）。
export function materialTexts(material) {
  if (material.kind === 'table') return [material.title, ...(material.header ?? []), ...material.rows.flat(), material.note ?? ''].filter(Boolean)
  return [material.title, ...material.lines.map((line) => (Array.isArray(line) ? line.join('') : line))].filter(Boolean)
}
