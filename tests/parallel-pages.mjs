// 画面テストの大きなループを、ブラウザのページを何枚か並べて分けて流すための部品（2026-12-08）。
//
// 中学の社会・理科の画面テスト4本（全問・全単元を1つずつ開く）は、1本で7〜11分かかり、全教材監査のテストの段の
// 約6割を使っていた。1問ごとの時間はクリックの往復を待つ時間で、CPU はほとんど使わない（同じテストを4つ同時に
// 流しても1つずつの速さは変わらなかった）。そこで、互いに関係のないループ（単元ごと・問題の組ごと）だけを、
// 記録の保存先が別のページ（ブラウザのコンテキストを1枚ずつ分ける）で分けて流す。
//
// 使い方：
//   const pool = pagePool()
//   const page = pool.page            // いま動いている作業のページを指す（作業の外では1枚目）
//   before: for (let i = 0; i < PAGE_COUNT; i += 1) pool.add(await context.newPage())  …コンテキストは1枚ずつ分ける
//           await pool.onEach(boot)  …各ページで準備する（その間 page はそのページ）
//   test:   await pool.each(items, async (item) => { …page を使う… })
// テストの中の関数（open・settle など）は、今までどおり page を使ったまま書き換えなくてよい。
import { AsyncLocalStorage } from 'node:async_hooks'

// 並べるページの数。STUDY_APP_TEST_PAGES で変えられる（1 にすると今までどおり1枚で流す）。
// ページ1枚が500〜800MB を使う。全部流すときは重いテストの4レーンが同時に動くので、4枚だとスワップが10GB をこえた
// （2026-12-08）。3枚にしてメモリを抑える。
export const PAGE_COUNT = Math.max(1, Number(process.env.STUDY_APP_TEST_PAGES) || 3)

export function pagePool() {
  const store = new AsyncLocalStorage()
  const pages = []
  const current = () => {
    const found = store.getStore() ?? pages[0]
    if (!found) throw new Error('ページがまだない（before で pool.add する）')
    return found
  }
  const page = new Proxy({}, {
    get(_, key) {
      const target = current()
      const value = target[key]
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
  return {
    page,
    pages,
    add(newPage) {
      pages.push(newPage)
      return newPage
    },
    /** ページごとに、そのページを page にして fn を流す（準備など）。 */
    async onEach(fn) {
      await Promise.all(pages.map((target, index) => store.run(target, () => fn(index))))
    },
    /**
     * items を前から順に、空いたページへ1つずつ渡して流す。1つのページの中では順番に流れる。
     * どれかが失敗したら、ほかのページは次の item を取らずに止まり、最初の失敗を投げる。
     */
    async each(items, fn) {
      const list = [...items]
      let next = 0
      let failure = null
      await Promise.all(pages.map((target) => store.run(target, async () => {
        while (!failure && next < list.length) {
          const index = next
          next += 1
          try {
            await fn(list[index], index)
          } catch (error) {
            failure ??= error
          }
        }
      })))
      if (failure) throw failure
    },
  }
}
