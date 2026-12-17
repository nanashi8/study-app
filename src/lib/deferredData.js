// 起動を軽くするため、入口（記録の保存・クラウド同期）から外した重い処理を後から読む（2026-12-17）。
// 入口が文法・社会理科・国語の語彙のデータを静的に読むと、トップページを出す前に全教材のデータを読み、
// 教材のデータを1か所直すだけで入口のファイルが変わって、更新のたびに全部を読み直していた。
// 画面（App.jsx の lazyScreen）は、読み終えてから開く。ポータル・上部の枠からは、ここの処理を呼ばない
// （tests/startup-bundle.test.mjs が止める）。
let loaded = null
let loading = null

export function loadDeferredData() {
  loading ??= import('./deferredDataModules.js').then((module) => {
    loaded = module
    return module
  })
  return loading
}

export const deferredDataLoaded = () => loaded !== null

export function deferredData() {
  if (loaded) return loaded
  // node（テスト・道具）は画面の読み込みを待たないので、呼ばれたときにその場で読む。
  // ブラウザ向けのビルドでは import.meta.env があるので、この枝は消える。
  if (!import.meta.env && typeof process !== 'undefined' && process.getBuiltinModule) {
    loaded = process.getBuiltinModule('node:module').createRequire(import.meta.url)('./deferredDataModules.js')
    return loaded
  }
  throw new Error('後から読む処理をまだ読み込んでいない（loadDeferredData を待ってから呼ぶ）')
}
