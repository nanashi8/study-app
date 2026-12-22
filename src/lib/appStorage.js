// 学習の記録を端末に保存する唯一の部品（ストアの persist の保存先）。
//
// 2026-10-07、英検準1級を1回100枚で暗記している途中から「まだ／覚えた」で次のカードへ進まなくなった。
// 原因は、記録を localStorage（どのブラウザもおよそ5MBまで）の1つのキーへ書いていたこと。記録は1語約350文字で、
// 学んだ項目が増えると上限に届き、localStorage.setItem が QuotaExceededError を投げる。persist は状態を変えた
// 直後に同じ流れで書くので、例外が review() から画面の処理へ伝わり、次のカードへ移る前に止まった。
//
// そこで次のようにする。
//  ・保存先は IndexedDB（容量が大きく、全教材を学んだ記録も入る）。開けない端末では localStorage。
//  ・書き込みはどの失敗でも例外も reject も外へ出さない。記録はメモリに残り、学習は続けられる。
//    失敗したことは saveStatus に置き、画面で知らせる（次に保存できたら消える）。
//  ・前の版が localStorage に残した記録は、起動したときに読み戻して引き継ぐ。IndexedDB へ保存できたら消して容量を空ける。
//  ・読み戻しが終わるまでの書き込み（読み戻す前の空の状態）は捨てる。保存してある記録を空の状態で上書きしない。
//
// 中身は今までと同じ JSON の文字列で持つ（読み戻したときの値が localStorage のころと同じになる）。

export const IDB_NAME = 'eigo-quest-store'
export const IDB_STORE = 'kv'
const IDB_VERSION = 1
// IndexedDB を開くのを待つ時間。返事が無い端末（古い iOS の不具合など）では localStorage に切り替える。
export const IDB_OPEN_TIMEOUT_MS = 4000

// ── 保存の状態（画面の知らせが読む） ─────────────────────────────
let status = Object.freeze({ ok: true, backend: null, reason: null })
const listeners = new Set()

function setStatus(next) {
  if (status.ok === next.ok && status.backend === next.backend && status.reason === next.reason) return
  status = Object.freeze({ ...next })
  for (const listener of listeners) {
    try {
      listener(status)
    } catch {
      // 知らせを受ける側の失敗で保存を止めない。
    }
  }
}

/** いまの保存の状態。ok が false なら、最後の書き込みが保存できなかった（reason にその型）。 */
export const getSaveStatus = () => status
export function subscribeSaveStatus(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** 書き込みの失敗の型。容量超過（quota）・保存先が使えない（unavailable）・開けない（open）・書き込みの失敗（write）。 */
export function saveFailureReason(error, fallback = 'write') {
  const name = String(error?.name ?? '')
  const code = Number(error?.code)
  if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014) return 'quota'
  return fallback
}

// ── localStorage（IndexedDB が使えない端末と、前の版の記録の読み戻し） ─────────
function localStorageOf(env) {
  try {
    const storage = env.localStorage
    return storage && typeof storage.getItem === 'function' ? storage : null
  } catch {
    // 設定で端末の保存を止めていると、localStorage を読むだけで例外になる。
    return null
  }
}

function readLocal(local, name) {
  if (!local) return null
  try {
    const raw = local.getItem(name)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function removeLocal(local, name) {
  try {
    local?.removeItem(name)
  } catch {
    // 消せなくても記録は IndexedDB にある。次に保存できたときにまた消す。
  }
}

// ── IndexedDB ─────────────────────────────────────────────
function openDatabase(indexedDB, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false
    const finish = (db) => {
      if (settled) {
        // 待ちきれずに localStorage へ切り替えたあとで開けたものは閉じる。
        try {
          db?.close()
        } catch {
          // 閉じられなくてもよい。
        }
        return
      }
      settled = true
      clearTimeout(timer)
      resolve(db)
    }
    const timer = setTimeout(() => finish(null), timeoutMs)
    try {
      const request = indexedDB.open(IDB_NAME, IDB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE)
      }
      request.onsuccess = () => {
        const db = request.result
        // 別のタブが新しい版で開き直すときは、こちらを閉じて邪魔をしない。
        db.onversionchange = () => db.close()
        finish(db)
      }
      request.onerror = () => finish(null)
      request.onblocked = () => {}
    } catch {
      finish(null)
    }
  })
}

function idbGet(db, name) {
  return new Promise((resolve, reject) => {
    try {
      const request = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(name)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    } catch (error) {
      reject(error)
    }
  })
}

function idbPut(db, name, value) {
  return new Promise((resolve, reject) => {
    try {
      const transaction = db.transaction(IDB_STORE, 'readwrite')
      transaction.objectStore(IDB_STORE).put(value, name)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error ?? new Error('aborted'))
    } catch (error) {
      reject(error)
    }
  })
}

function idbDelete(db, name) {
  return new Promise((resolve) => {
    try {
      const transaction = db.transaction(IDB_STORE, 'readwrite')
      transaction.objectStore(IDB_STORE).delete(name)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => resolve()
      transaction.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

const parseStored = (raw) => {
  if (raw == null) return null
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// 前に書いた物と同じか。zustand の persist は、記録と関係のない状態（画面の移動・一覧のしぼり込みなど）が
// 変わっても毎回 setItem を呼び、そのたびに全記録（記録がたまると数MB）を書き直していた（2026-12-09）。
// 保存する記録の項目は、変わっていなければ同じ物のまま渡ってくるので、項目ごとに同じ物なら書かない。
export function sameStoredValue(previous, next) {
  if (previous === next) return true
  if (!previous || !next || typeof previous !== 'object' || typeof next !== 'object') return false
  if (previous.version !== next.version) return false
  const a = previous.state
  const b = next.state
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  const keys = Object.keys(b)
  return keys.length === Object.keys(a).length && keys.every((key) => a[key] === b[key])
}

// 項目（1語の記録など）ごとの、前に作った文字。記録は変えるたびに新しい物へ置きかわるので、同じ物なら文字も同じ。
const entryTexts = new WeakMap()
const textOf = (value) => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  let text = entryTexts.get(value)
  if (text === undefined) {
    text = JSON.stringify(value)
    entryTexts.set(value, text)
  }
  return text
}
const isPlain = (value) => {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return (prototype === Object.prototype || prototype === null) && typeof value.toJSON !== 'function'
}
// 中身を1段ずつ文字にしてつなぐ。値のない項目（undefined・関数）は JSON.stringify と同じく飛ばす。
const joinObject = (value, write) => {
  const parts = []
  for (const key of Object.keys(value)) {
    const text = write(value[key])
    if (text !== undefined) parts.push(`${JSON.stringify(key)}:${text}`)
  }
  return `{${parts.join(',')}}`
}

/**
 * JSON.stringify(value) と同じ文字を、変わっていない項目の文字を使い回して作る（2026-12-22）。
 * 1件記録するたびに全教材の全記録を文字にし直し、記録がたまるほど一覧で続けて払うときに画面が固まっていた。
 */
export function stringifyStored(value) {
  if (!isPlain(value) || !isPlain(value.state)) return JSON.stringify(value)
  return joinObject(value, (part) => (part === value.state
    ? joinObject(part, (field) => (isPlain(field) ? joinObject(field, textOf) : textOf(field)))
    : JSON.stringify(part)))
}

/**
 * ストアの persist に渡す保存先（zustand の PersistStorage：getItem・setItem・removeItem）。
 * env はテストで差し替える（既定はブラウザの window。window の無い Node では保存しない）。
 * IndexedDB があれば非同期、無ければ localStorage で同期に読み戻す。
 */
export function createAppStorage(
  env = typeof window === 'undefined' ? null : window,
  { openTimeoutMs = IDB_OPEN_TIMEOUT_MS } = {},
) {
  env ??= {}
  const local = localStorageOf(env)
  let indexedDB = null
  try {
    indexedDB = env.indexedDB && typeof env.indexedDB.open === 'function' ? env.indexedDB : null
  } catch {
    indexedDB = null
  }

  // localStorage だけの保存先（IndexedDB の無い端末・開けなかった端末）。
  const writeLocal = (name, value) => {
    if (!local) {
      setStatus({ ok: false, backend: 'none', reason: 'unavailable' })
      return
    }
    try {
      local.setItem(name, stringifyStored(value))
      setStatus({ ok: true, backend: 'localStorage', reason: null })
    } catch (error) {
      setStatus({ ok: false, backend: 'localStorage', reason: saveFailureReason(error) })
    }
  }

  if (!indexedDB) {
    const lastWritten = new Map()
    return {
      backend: local ? 'localStorage' : 'none',
      getItem: (name) => readLocal(local, name),
      setItem: (name, value) => {
        if (lastWritten.has(name) && sameStoredValue(lastWritten.get(name), value)) return
        lastWritten.set(name, value)
        writeLocal(name, value)
      },
      removeItem: (name) => removeLocal(local, name),
    }
  }

  // IndexedDB の保存先。db が null になったら（開けなかった）localStorage へ切り替える。
  let db
  let opening = null
  const open = () => {
    opening ??= openDatabase(indexedDB, openTimeoutMs).then((opened) => {
      db = opened
      return opened
    })
    return opening
  }

  // 読み戻しが終わるまでの書き込みは捨てる（読み戻す前の空の状態で上書きしない）。
  let ready = false
  // 前の版が localStorage に残した記録を読み戻したか。IndexedDB へ保存できたら消す。
  let legacyLeft = false
  // 書き込みは1つの流れにまとめ、続けて来たら最後の状態だけを書く。
  let pending = null
  let writing = false

  // 書き込みは、押した操作の画面を描いた直後（次のコマのあと）に回す（2026-12-09）。
  // 記録がたまると全記録が数MBになり、文字にするだけでスマホで数十〜100ms以上かかる。操作の中でそのまま書くと、
  // 一覧で記録して隠すなどの操作の反応がその分遅れていた。毎回書くことは変わらない（まとめて間引かない）。
  // 画面が裏へ回る・閉じるときは、待たずにすぐ書く。
  // 名前ごとに、最後に書いた（書く予定の）物。
  const lastValues = new Map()
  let flushScheduled = false
  const runFlush = () => {
    flushScheduled = false
    // 例外も reject も外へ出さない（flush の中で状態に置く）。
    flush().catch(() => {})
  }
  const scheduleFlush = () => {
    if (flushScheduled) return
    const raf = typeof env.requestAnimationFrame === 'function' ? env.requestAnimationFrame.bind(env) : null
    const later = typeof env.setTimeout === 'function' ? env.setTimeout.bind(env) : null
    if (!raf || !later || env.document?.visibilityState === 'hidden') {
      runFlush()
      return
    }
    flushScheduled = true
    raf(() => later(runFlush, 0))
  }
  const flushNow = () => {
    if (flushScheduled) runFlush()
  }
  try {
    env.addEventListener?.('pagehide', flushNow)
    env.document?.addEventListener?.('visibilitychange', () => {
      if (env.document.visibilityState === 'hidden') flushNow()
    })
  } catch {
    // 聞けない環境では、描いたあとに書くだけ。
  }

  const flush = async () => {
    if (writing) return
    writing = true
    try {
      while (pending) {
        const { name, value } = pending
        pending = null
        let text
        try {
          text = stringifyStored(value)
        } catch {
          setStatus({ ok: false, backend: 'indexedDB', reason: 'write' })
          continue
        }
        const opened = db === undefined ? await open() : db
        if (!opened) {
          // IndexedDB を開けない端末。localStorage に書く（入りきらなければ知らせる）。
          if (!local) {
            setStatus({ ok: false, backend: 'none', reason: 'open' })
            continue
          }
          try {
            local.setItem(name, text)
            setStatus({ ok: true, backend: 'localStorage', reason: null })
          } catch (error) {
            setStatus({ ok: false, backend: 'localStorage', reason: saveFailureReason(error, 'open') })
          }
          continue
        }
        try {
          await idbPut(opened, name, text)
          setStatus({ ok: true, backend: 'indexedDB', reason: null })
          if (legacyLeft) {
            removeLocal(local, name)
            legacyLeft = false
          }
        } catch (error) {
          setStatus({ ok: false, backend: 'indexedDB', reason: saveFailureReason(error) })
        }
      }
    } finally {
      writing = false
    }
  }

  return {
    backend: 'indexedDB',
    getItem: async (name) => {
      try {
        const opened = await open()
        let stored = null
        if (opened) {
          try {
            stored = parseStored(await idbGet(opened, name))
          } catch {
            stored = null
          }
        }
        if (stored) return stored
        // IndexedDB にまだ無い（前の版の記録）か、開けなかった。localStorage の記録を引き継ぐ。
        const legacy = readLocal(local, name)
        if (legacy && opened) {
          // 引き継いだ記録をそのまま IndexedDB へ写し、写せたら localStorage から消して容量を空ける。
          try {
            await idbPut(opened, name, JSON.stringify(legacy))
            removeLocal(local, name)
          } catch {
            // 写せなかったら localStorage に残し、次に保存できたときに消す。
            legacyLeft = true
          }
        }
        return legacy
      } catch {
        return null
      } finally {
        ready = true
      }
    },
    setItem: (name, value) => {
      if (!ready) return undefined
      // 前に書いた（書く予定の）物と同じなら書かない。
      const previous = pending?.name === name ? pending.value : lastValues.get(name)
      if (previous !== undefined && sameStoredValue(previous, value)) return undefined
      lastValues.set(name, value)
      pending = { name, value }
      scheduleFlush()
      return undefined
    },
    removeItem: (name) => {
      removeLocal(local, name)
      open().then((opened) => (opened ? idbDelete(opened, name) : null)).catch(() => {})
    },
    // テスト用：書きかけの書き込みが終わるのを待つ。
    settled: async () => {
      while (writing || pending) {
        await new Promise((resolve) => setTimeout(resolve, 5))
      }
    },
  }
}

/**
 * 学習の記録とは別の、一時の受け渡しに使う IndexedDB の置き場所（name ごとに別のデータベース）。
 * 写真の読み取りで、アプリの画面と読み取り専用のページ（ocr.html）が写真と結果を渡し合うのに使う（ocrPageBridge.js）。
 * 失敗したら reject する（呼ぶ側が知らせる）。
 */
export function transientStore(name, env = globalThis) {
  const store = 'bridge'
  const open = () => new Promise((resolve, reject) => {
    const request = env.indexedDB.open(name, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(store)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  const run = async (mode, work) => {
    const db = await open()
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(store, mode)
        const request = work(tx.objectStore(store))
        tx.oncomplete = () => resolve(request?.result)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
      })
    } finally {
      db.close()
    }
  }
  return {
    get: (key) => run('readonly', (objects) => objects.get(key)),
    set: (key, value) => run('readwrite', (objects) => objects.put(value, key)),
    remove: (key) => run('readwrite', (objects) => objects.delete(key)),
  }
}
