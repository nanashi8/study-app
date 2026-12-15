// 単語帳の設定の歯車の欄で並べる、冊に入っている項目（2026-12-15、requests/2026-12-15-word-book-remove.json）。
// 名前の引き当てが全教材のデータを読むので、このファイルは欄を開いたときに読み込む部品（WordBookItemList.jsx）だけが使う。
import { NOTEBOOK_DOMAIN_BY_ID, parseNotebookRef } from './learningNotebook.js'
import { resolveNotebookItem } from './learningNotebookCatalog.js'

/** 冊の項目を冊の並びのまま返す。名前の引けない項目（消えた自作カードなど）も、ID のまま出して外せるよう残す。 */
export function wordBookItemRows(book) {
  return (book?.refs ?? []).map((ref) => {
    const parsed = parseNotebookRef(ref)
    const item = resolveNotebookItem(ref)
    return {
      ref,
      domain: parsed?.domain ?? '',
      title: item?.title ?? parsed?.itemId ?? ref,
      label: NOTEBOOK_DOMAIN_BY_ID[parsed?.domain]?.label ?? '',
    }
  })
}
