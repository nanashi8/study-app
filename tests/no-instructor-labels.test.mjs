// 画面に出る「講師の〜」という表現を消す（requests/2026-12-18-remove-instructor-labels.json）。
// 2026-12-18 利用者「講師のなんとかという表現は消しなさい」。
// 消したのは、要点のページの「読む前に決めること（講師）」、④文型の文の下の「講師：」、⑥の「講師の解説：設問の解き方」、
// 読解ルール・記号・読む手順に添える「講師のひとこと：」。中身の解説の文は残した。
// 英単語の意味としての「講師」（lecturer・instructor など）は訳語なので対象にしない。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const files = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
  const path = `${dir}/${entry.name}`
  if (entry.isDirectory()) return files(path)
  return /\.(jsx?|mjs)$/.test(entry.name) ? [path] : []
})
// 注釈を外して、画面に出る文字だけを見る。
const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')

test('画面・部品に「講師」の表現を書かない（注釈は除く）', () => {
  const found = []
  for (const path of [...files('src/screens'), ...files('src/components')]) {
    if (withoutComments(readFileSync(join(ROOT, path), 'utf8')).includes('講師')) found.push(path)
  }
  assert.deepEqual(found, [])
})

test('読み方の解説のデータ（講師の解説・文の役割・読み方のひとこと）に「講師」の表現を書かない', () => {
  for (const path of ['src/data/reading-instructor-notes.js', 'src/data/reading-instructor-guide.js', 'src/lib/svocReadingGuide.js']) {
    assert.ok(!withoutComments(readFileSync(join(ROOT, path), 'utf8')).includes('講師'), path)
  }
})

test('見出しは「読む前に決めること」「設問の解き方」、ひとことは札なしで中身だけ出す', () => {
  const page = readFileSync(join(ROOT, 'src/screens/ReadingKeyPoints.jsx'), 'utf8')
  assert.match(page, /\{'読む前に決めること'\}/)
  const svoc = readFileSync(join(ROOT, 'src/components/SvocReadingGuide.jsx'), 'utf8')
  assert.match(svoc, /\{'設問の解き方'\}/)
  assert.match(svoc, /data-svoc-sentence-point>\n\s*<MarkText>\{note\.point\}<\/MarkText>/)
  const parts = readFileSync(join(ROOT, 'src/components/ReadingInstructorSections.jsx'), 'utf8')
  assert.match(parts, /data-instructor-note\n\s*>\n\s*<MarkText>\{text\}<\/MarkText>/)
})
