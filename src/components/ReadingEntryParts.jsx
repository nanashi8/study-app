import { Button } from './ui.jsx'
import { ArrowRight, Lightbulb } from './Icons.jsx'

// 長文の一覧のカードの共通の部品（requests/2026-12-18-reading-entry-genre.json）。
// 長文一覧・基礎長文の一覧・名作の一覧（英語の作品）で、タイトルとともにジャンル名と語数を出し、
// その下に［要点の確認］［本文を読む］の2つのボタンを置く。

/** タイトルの下に出す、ジャンル名（文章の種類）と語数。 */
export function ReadingGenreWords({ genre, words }) {
  return (
    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] font-black text-ink/60" data-reading-genre-words>
      {genre && <span className="rounded-full bg-violet-50 px-1.5 py-0.5 text-violet-700" data-reading-genre={genre}>{genre}</span>}
      <span data-reading-word-count={words}>{`${words.toLocaleString('ja-JP')}語`}</span>
    </p>
  )
}

/** カードの下に置く、要点の確認と本文を読むの2つのボタン。 */
export function ReadingEntryButtons({ title, onKeyPoints, onRead }) {
  return (
    <div className="grid grid-cols-2 gap-2 border-t border-brand-100 bg-brand-50/40 p-3" data-reading-entry-buttons>
      <Button
        full
        size="sm"
        variant="secondary"
        className="min-h-11"
        onClick={onKeyPoints}
        data-reading-entry-key-points
        aria-label={`${title}の要点を確認する`}
      >
        <Lightbulb size={15} /> {'要点の確認'}
      </Button>
      <Button
        full
        size="sm"
        className="min-h-11"
        onClick={onRead}
        data-reading-entry-read
        aria-label={`${title}の本文を読む`}
      >
        {'本文を読む'} <ArrowRight size={15} />
      </Button>
    </div>
  )
}
