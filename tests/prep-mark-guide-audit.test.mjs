// 長文の①準備の「記号の見方と読み方」を講師の目で監査して直したこと（2026-12-17 requests/2026-12-17-prep-mark-guide-instructor-audit.json）。
// 利用者「コンテンツを一流予備校・塾の講師として監査修正しなさい。」
//   ・解説の文・実例と一言・中心文が、読んだ記録（docs/audits/prep-mark-guide-review.json）の指紋と合う
//   ・見つけた誤りの型が戻らない（文の途中の however・therefore、This is because、節の中の because、物語の一言、会話の切り出し）
//   ・④の記号の誤りが戻らない（as well as she could・just as well・any further の◯、何も指さない語・at first の二重下線）
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { reviewState, allGuides } from '../scripts/prep-mark-guide-review.mjs'
import { discourseMarks, REF_WORDS } from '../src/lib/discourse-markers.js'
import { MARK_GUIDE_KINDS, TOPIC_SENTENCE_GUIDE } from '../src/data/mark-guide.js'
import { ENGLISH_KEY_PARAGRAPHS } from '../src/data/key-sentences.js'

const ledger = JSON.parse(readFileSync(new URL('../docs/audits/prep-mark-guide-review.json', import.meta.url), 'utf8'))
const state = await reviewState()
const guides = await allGuides()

test('解説の文・実例と一言・中心文は、全件読んだ記録の指紋と合う（変えたら --sheet で読み直して --stamp）', () => {
  assert.equal(state.explanations, ledger.explanations, '解説の文')
  assert.equal(state.examples, ledger.examples, '実例と一言')
  assert.equal(state.keySentences, ledger.keySentences, '中心文')
  assert.deepEqual(state.counts, ledger.counts)
  assert.ok(ledger.findings.length >= 10 && ledger.keySentenceNotes.length >= 1)
})

test('解説：then の2通り・目的の so that・however は文の M・because は文頭にも・since（〜以来）・not A but B・for example の直前', () => {
  const kind = Object.fromEntries(MARK_GUIDE_KINDS.map((item) => [item.id, item]))
  const all = (id) => [kind[id].words, kind[id].means, ...kind[id].judge, kind[id].svoc].join('')
  assert.match(all('forward'), /then は「それから」.*「そうなると/)
  assert.match(all('forward'), /目的の so that（〜するように）には付かない/)
  // 2026-12-18、逆接の説明の見直しで「コンマで区切る」をやめ、文と文をつなぐ接続副詞と書いた（requests/2026-12-18-reading-terms-us-uk-review.json）。
  assert.match(all('contrast'), /however は文と文をつなぐ接続副詞で、文の M/)
  assert.match(all('contrast'), /not A but B/)
  assert.match(all('contrast'), /while・whereas/)
  assert.match(all('reason'), /文の前にも後ろにも/)
  assert.match(all('reason'), /since（〜以来）/)
  assert.match(all('add'), /新しい論点/)
  assert.match(all('ref'), /the other（残りの1つは）/)
  assert.ok(TOPIC_SENTENCE_GUIDE.clues.some((clue) => /for example/.test(clue)))
})

test('実例の一言：文の途中の副詞の後ろだけを切り出さない・This is because は補語・節の中の because には付けない・会話と長い切り出しには付けない', () => {
  const problems = []
  for (const { text, guide } of guides) {
    const story = ENGLISH_KEY_PARAGRAPHS[text.id] === 'story'
    for (const kind of guide.kinds) {
      const note = kind.example?.note ?? ''
      if (!note) continue
      const marked = kind.example.words.filter((word) => word.on).map((word) => word.text.toLowerCase().replace(/[^a-z ]/g, '')).join(' ')
      const first = kind.example.words.findIndex((word) => word.on)
      const middle = first > 0 && !/[.;:!?]["”’]?$/.test(kind.example.words[first - 1].text)
      if (['however', 'therefore', 'thus', 'consequently', 'nevertheless'].includes(marked) && middle && /の後ろ「/.test(note)) {
        problems.push(`${text.id} ${kind.id}：文の途中の ${marked} の後ろだけを切り出した`)
      }
      if (kind.id === 'reason' && /主節「(This|That|It) (is|was|may be|might be)」/.test(note)) {
        problems.push(`${text.id}：This is because の because 節を M副詞節と書いた`)
      }
      if (/「[^」]*["“”][^」]*」/.test(note)) problems.push(`${text.id} ${kind.id}：会話の引用符を切り出した`)
      for (const quoted of note.match(/「[^」]*」/g) ?? []) {
        if (/[A-Za-z]/.test(quoted) && quoted.split(/\s+/).length > 25) problems.push(`${text.id} ${kind.id}：25語を超える切り出し`)
      }
      if (story && /ここを重く読む|結論/.test(note)) problems.push(`${text.id} ${kind.id}：物語に評論の言い方`)
    }
  }
  assert.deepEqual(problems, [])
  // 関係詞節の中の because（Tasks that seemed safe because …）は実例に選ばれても一言を付けない
  const ai = guides.find(({ text }) => text.id === 'p_pre1_ai_and_work').guide.kinds.find((kind) => kind.id === 'reason')
  assert.ok(!/Tasks that seemed safe now appear/.test(ai.example?.note ?? ''))
  // This is because 〜 の型を教える実例がある
  assert.ok(guides.some(({ guide }) => /This is because 〜 の型/.test(guide.kinds.find((kind) => kind.id === 'reason')?.example?.note ?? '')))
})

test('④の記号：as well as she could・just as well・shrink any further に◯を付けず、a further problem には付ける', () => {
  const kindOf = (markup, word) => discourseMarks(markup).words.find((item) => item.text.toLowerCase().replace(/[^a-z]/g, '') === word)?.kind ?? null
  assert.equal(kindOf('[S she] [V was considering] [M (as well as she could)]', 'well'), null)
  assert.equal(kindOf('[S You] [V like] [O me] [M just as well]', 'well'), null)
  assert.equal(kindOf('[S she] [V was going to shrink] [M any further:]', 'further'), null)
  assert.equal(kindOf('[S A further problem] [V is] [C clear].', 'further'), 'add')
  assert.equal(kindOf('[S The benefit] [V is] [C clear] [M as well].', 'well'), 'add')
})

test('④の二重下線：人が「何も指さない」と決めた語と、at first・for the first time の first には引かない', async () => {
  const { READING_REFERENCE_SKIPS } = await import('../src/data/reading-references.js')
  const { englishReadingTextsWithAnalyses } = await import('../scripts/lib/english-reading-sentences.mjs')
  const texts = (await englishReadingTextsWithAnalyses()).filter((text) => text.kind !== 'writing')
  const letterKey = (text) => `${text}`.toLowerCase().replace(/[^a-z0-9]/g, '')
  let skipped = 0
  const problems = []
  for (const text of texts) {
    for (const sentence of text.sentences) {
      const markup = sentence.analysis?.structure?.markup
      if (!markup) continue
      const { words } = discourseMarks(markup)
      for (const [slot, word] of READING_REFERENCE_SKIPS[letterKey(words.map((item) => item.text).join(''))] ?? []) {
        // 並べる語（one など）は利用者の指示（2026-12-10）で引くので、台帳で外すのは指示語だけ
        if (!REF_WORDS.has(word)) continue
        skipped += 1
        if (words[slot]?.ref) problems.push(`${text.id}：${sentence.en.slice(0, 50)} の ${words[slot].text}`)
      }
      words.forEach((word, at) => {
        if (word.ref && /^first/i.test(word.text.replace(/[^A-Za-z]/g, '')) && /^at$/i.test(words[at - 1]?.text ?? '')) problems.push(`${text.id}：at first`)
      })
    }
  }
  assert.deepEqual(problems, [])
  assert.ok(skipped >= 80, `何も指さない語 ${skipped}`)
})
