import { sentenceSize } from '../lib/englishText.js'
import { cx } from './ui.jsx'
import { useStore } from '../store/useStore.js'
import { wordBookItemRows } from '../lib/wordBookItems.js'
import { announceWordBook } from '../lib/studyDock.js'
import { SubjectSourceText } from './SubjectText.jsx'
import { Close } from './Icons.jsx'

// 単語帳の設定の歯車の欄で、入っている項目を並べて1つずつ外す（2026-12-15、requests/2026-12-15-word-book-remove.json）。
// 項目の名前の引き当ては全教材のデータを読むので、この部品は欄を開いたときだけ読み込む（WordBookSlot.jsx の lazy）。
// 外すのは単語帳から抜くことだけで、学習の記録とメモは残す（単語帳ボタンと同じ）。

export function WordBookItemList({ bookId }) {
  const setNotebookSetRefs = useStore((store) => store.setNotebookSetRefs)
  // 外すたびに並びが変わるので、冊はストアから引き直す（渡される冊は教材ごとに絞った写しのことがある）。
  const book = useStore((store) => store.learningNotebook.sets.find((set) => set.id === bookId) ?? null)
  const rows = wordBookItemRows(book)
  if (!book || !rows.length) {
    return <p className="px-3 py-3 text-[11px] font-bold text-ink/50">まだ何も入っていません</p>
  }
  const remove = (row) => {
    setNotebookSetRefs(book.id, [row.ref], false)
    announceWordBook(`「${book.title}」から外しました（${row.title}）`, 'ok')
  }
  return (
    <ul className="max-h-72 divide-y divide-slate-200 overflow-y-auto border-t border-slate-200" data-word-book-items={book.id}>
      {rows.map((row) => (
        <li key={row.ref} className="flex items-center gap-1.5 py-1 pl-2.5 pr-1" data-word-book-item={row.ref}>
          <span className={cx('min-w-0 flex-1 truncate font-bold text-ink', sentenceSize(row.title, 'text-xs'))}>
            <SubjectSourceText source={row.domain}>{row.title}</SubjectSourceText>
          </span>
          <span className="shrink-0 text-[9px] font-extrabold text-ink/40">{row.label}</span>
          <button
            type="button"
            onClick={() => remove(row)}
            aria-label={`${row.title}を単語帳「${book.title}」から外す`}
            data-word-book-item-remove={row.ref}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-rose-600 active:bg-rose-50"
          >
            <Close size={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}
