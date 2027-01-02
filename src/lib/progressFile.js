// 学習の記録をファイルに保存する・ファイルから開く（2026-12-25）。
// 長いコードを写したり貼ったりしなくてよいように、記録は1つのファイルとして持ち運ぶ。
// ファイルの中身は進捗コード（EQ1-…）なので、以前に保存したファイルもそのまま開ける。
import { createAppStorage } from './appStorage.js'
import { IS_IOS_APP, shareTextFile } from './iosApp.js'

// 最後にファイルへ保存した時刻。端末ごとのことなので、学習の記録（ストアの persist・進捗コード・同期）には載せない。
export const LAST_SAVED_NAME = 'eigo-quest-record-file-saved'

const pad = (value) => String(value).padStart(2, '0')

export const progressFileName = (date = new Date()) =>
  `スタディアプリの記録-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}.txt`

export const formatSavedAt = (at) => {
  const date = new Date(at)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** ファイルの文字から進捗コードを取り出す。なければ null。 */
export const codeFromText = (text) => String(text).match(/EQ1-[^\s&"']+/u)?.[0] ?? null

const makeFile = (code, date) =>
  new File([`${code}\n`], progressFileName(date), { type: 'text/plain;charset=utf-8' })

/** 指で使う端末で、ファイルを共有画面（「ファイル」・AirDrop・Google ドライブなど）へ渡せるか。 */
export function canShareProgressFile(env = globalThis) {
  if (!env.matchMedia?.('(pointer: coarse)')?.matches) return false
  try {
    return env.navigator?.canShare?.({ files: [makeFile('EQ1-', new Date())] }) === true
  } catch {
    return false
  }
}

export function downloadProgressFile(code, env = globalThis, date = new Date()) {
  const url = env.URL.createObjectURL(makeFile(code, date))
  const anchor = env.document.createElement('a')
  anchor.href = url
  anchor.download = progressFileName(date)
  anchor.click()
  // すぐ消すと、保存の始まりが遅い端末で中身が空になる。
  env.setTimeout(() => env.URL.revokeObjectURL(url), 60_000)
  return 'downloaded'
}

/**
 * 保存先を選んで記録を保存する。スマホ・タブレットは共有画面、パソコンは保存先を選ぶ窓、どちらもなければダウンロード。
 * 本人が閉じたとき（AbortError）は 'cancelled' を返し、かわりのダウンロードを始めない。
 */
export async function saveProgressFile(code, env = globalThis, date = new Date()) {
  if (IS_IOS_APP) return shareTextFile(`${code}\n`, progressFileName(date))
  try {
    if (canShareProgressFile(env)) {
      await env.navigator.share({ files: [makeFile(code, date)] })
      return 'shared'
    }
    if (env.showSaveFilePicker) {
      const handle = await env.showSaveFilePicker({
        suggestedName: progressFileName(date),
        types: [{ description: '学習の記録', accept: { 'text/plain': ['.txt'] } }],
      })
      const writable = await handle.createWritable()
      await writable.write(`${code}\n`)
      await writable.close()
      return 'saved'
    }
  } catch (error) {
    if (error?.name === 'AbortError') return 'cancelled'
  }
  return downloadProgressFile(code, env, date)
}

export async function loadLastSavedAt(storage = createAppStorage()) {
  try {
    const value = await storage.getItem(LAST_SAVED_NAME)
    return Number.isFinite(value?.at) ? value.at : null
  } catch {
    return null
  }
}

export async function rememberSavedAt(at, storage = createAppStorage()) {
  // 読み戻す前の書き込みは捨てられるので、先に読む（lib/appStorage.js）。
  await loadLastSavedAt(storage)
  storage.setItem(LAST_SAVED_NAME, { at })
}

/** 端末の空きが減ったときなどに記録を自動で消さないよう、ブラウザに頼む。断られても学習はそのまま続ける。 */
export async function keepRecordsOnDevice(env = globalThis) {
  const { navigator } = env
  // Firefox は許可を求める窓を出すので、起動のたびには頼まない。
  if (!navigator?.storage?.persist || /Firefox\//u.test(navigator.userAgent ?? '')) return false
  try {
    return (await navigator.storage.persisted?.()) || (await navigator.storage.persist())
  } catch {
    return false
  }
}
