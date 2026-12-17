// 読解の要点：英語の長文1本ごとに、上に文章の流れ（段落ごとの役割・要旨）と主張・結末、
// 下にキーポイント（読み違えやすい文と、読解のルールの当てはめ方）を1ページにまとめる。
// 依頼: requests/2026-12-18-reading-key-points.json（「場面の束から読む」を置きかえた）。
// 対象は英語の長文の全部（級別・時事・分野・語彙強化の長文、基礎長文、名作の英語）。英作文の問題文は長文でないので入れない。
import { READING_LEVELS } from '../data/levels.js'
import { ALL_PASSAGES } from '../data/passages.js'
import { BASIC_READING_PASSAGES } from '../data/basic-reading/index.js'
import { PUBLIC_DOMAIN_LITERATURE, literatureWordCount } from '../data/public-domain-literature.js'
import { passageWordCount } from '../data/reading-study.js'
import { readingGenreFor } from '../data/reading-genres.js'
import { basicReadingWordCount } from './basicReading.js'
import { literatureSentences } from '../data/literature-sentences.js'
import { READING_PARAGRAPH_GUIDES } from '../data/reading-paragraph-guides.js'
import { READING_KEYPOINTS } from '../data/reading-keypoints.js'
import { READING_GISTS } from '../data/reading-gists.js'

export const READING_KEY_POINT_GROUPS = Object.freeze([
  Object.freeze({ id: 'passage', label: '長文' }),
  Object.freeze({ id: 'basic', label: '基礎長文' }),
  Object.freeze({ id: 'literature', label: '名作の英語' }),
])

const LEVEL_ORDER = new Map(READING_LEVELS.map((level, index) => [level.id, index]))
const byLevel = (a, b) => (LEVEL_ORDER.get(a.level) ?? 99) - (LEVEL_ORDER.get(b.level) ?? 99)

// 英語の名作（古文・漢文の作品は id が lit_en_ で始まらない）。
const ENGLISH_WORKS = PUBLIC_DOMAIN_LITERATURE.filter((work) => work.id.startsWith('lit_en_'))

/** 長文1本の行き先と見出し。open は本文を読む画面。 */
export const READING_KEY_POINT_ITEMS = Object.freeze([
  ...[...ALL_PASSAGES].sort((a, b) => byLevel(a, b) || Number(a.extended) - Number(b.extended)).map((passage) => Object.freeze({
    id: passage.id,
    group: 'passage',
    level: passage.level,
    title: passage.titleJa,
    subtitle: passage.theme ?? passage.title,
    emoji: passage.emoji,
    genre: readingGenreFor(passage.id),
    words: passageWordCount(passage),
    open: { screen: 'reader', params: { passageId: passage.id, readingView: 'words' } },
  })),
  ...[...BASIC_READING_PASSAGES].sort(byLevel).map((passage) => Object.freeze({
    id: passage.id,
    group: 'basic',
    level: passage.level,
    title: passage.titleJa,
    subtitle: passage.title,
    emoji: passage.emoji,
    genre: readingGenreFor(passage.id, passage),
    words: basicReadingWordCount(passage),
    open: { screen: 'basicReadingLesson', params: { passageId: passage.id, readingView: 'words' } },
  })),
  ...ENGLISH_WORKS.map((work) => Object.freeze({
    id: work.id,
    group: 'literature',
    level: null,
    title: work.titleJa,
    subtitle: `${work.authorJa ?? work.author}『${work.title}』`,
    emoji: work.emoji,
    genre: readingGenreFor(work.id),
    words: literatureWordCount(work),
    open: { screen: 'literatureReader', params: { workId: work.id } },
  })),
])

const ITEMS_BY_ID = new Map(READING_KEY_POINT_ITEMS.map((item) => [item.id, item]))
export const getReadingKeyPointItem = (id) => ITEMS_BY_ID.get(id) ?? null

/** その組の級（READING_LEVELS の順）。名作は級で分けない。 */
export function readingKeyPointLevels(groupId) {
  const ids = new Set(READING_KEY_POINT_ITEMS.filter((item) => item.group === groupId && item.level).map((item) => item.level))
  return READING_LEVELS.filter((level) => ids.has(level.id))
}

function sentencesOf(item) {
  if (item.group === 'passage') return ALL_PASSAGES.find((passage) => passage.id === item.id)?.sentences ?? []
  if (item.group === 'basic') return BASIC_READING_PASSAGES.find((passage) => passage.id === item.id)?.sentences ?? []
  const work = ENGLISH_WORKS.find((entry) => entry.id === item.id)
  return work ? literatureSentences(work) : []
}

/**
 * 長文1本の読解の要点。
 * flow … 段落ごとの { role, summary }（段落解説の順）
 * gist … { label, text }（主張・結末）
 * keypoints … 本文の順の { number, en, ja, rule, text }（number は本文の何文目か。1から）
 */
export function readingKeyPointsFor(id) {
  const item = getReadingKeyPointItem(id)
  if (!item) return null
  const keypoints = sentencesOf(item).flatMap((sentence, index) => {
    const point = READING_KEYPOINTS[sentence.en]
    return point ? [{ number: index + 1, en: sentence.en, ja: sentence.ja ?? '', rule: point.rule, text: point.text }] : []
  })
  return {
    item,
    flow: (READING_PARAGRAPH_GUIDES[id] ?? []).map((guide) => ({ role: guide.role, summary: guide.summary })),
    gist: READING_GISTS[id] ?? null,
    keypoints,
  }
}
