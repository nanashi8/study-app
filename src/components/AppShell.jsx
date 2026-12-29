import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/useStore.js'
import { appHomeForScreen, isAppHomeScreen, upperHomeForScreen } from '../lib/appHome.js'
import { applyRequestedScreenPlace, noteScreenTap } from '../lib/screenScroll.js'
import { resumedScreenPlace, settleResumedPlace } from '../lib/sessionResume.js'
import {
  LIST_VIEW,
  catalogScreenKey,
  clearCatalogScrollRequest,
  flushCatalogScroll,
  noteCatalogScroll,
  requestCatalogScroll,
  requestedCatalogScroll,
  requestScrollPlace,
} from '../lib/catalogMemory.js'
import {
  placeScroll,
  scrollPlaceOf,
  setVerticalFootSlot,
  setVerticalRailSlot,
  setVerticalSurface,
  useVerticalSlots,
  useVerticalText,
} from '../lib/verticalText.js'
import { IconButton, cx } from './ui.jsx'
import { ChevronLeft, Menu, SpeakerMuted, SpeakerWave } from './Icons.jsx'
import { SOUND_KINDS, getSoundSettings, loadSpeechMute, setAllSoundOff, subscribeSpeechMute, toggleSoundOff } from '../lib/speechMute.js'
import { GlobalSpeechConsole } from './SpeechConsole.jsx'
import { SaveFailureNotice } from './SaveFailureNotice.jsx'

// アプリ外枠。スマホは全幅、PCでは中央に「スマホ幅」のアプリを表示。
// 戻る操作とメニュー入口は、全公開画面で共通の上部バーに一度だけ置く。
export function AppShell({ children, showGlobalMenu = true }) {
  const screen = useStore((state) => state.screen)
  // 自作カードの画面は、開いた教科のアプリを上部に示す（lib/appHome.js）。
  const screenParams = useStore((state) => state.params)
  const stack = useStore((state) => state.stack)
  const stackLength = stack.length
  const globalBack = useStore((state) => state.globalBack)
  const openSpeechSettings = useStore((state) => state.openSpeechSettings)
  const goAppHome = useStore((state) => state.goAppHome)
  const goPortal = useStore((state) => state.goPortal)
  const goHomeScreen = useStore((state) => state.goHomeScreen)
  const menuOpen = useStore((state) => state.speechSettingsOpen)
  const canGoBack = screen !== 'portal' || stackLength > 0
  const scrollAreaRef = useRef(null)

  // 画面を移るたびに（履歴が変わるたびに）、戻った画面は離れたときの位置へ、
  // 新しく開いた画面は先頭へ置く。画面の中身を描いたあと、表示する前に置く。
  useLayoutEffect(() => {
    applyRequestedScreenPlace(scrollAreaRef.current)
  }, [stack])

  // 一覧を確認の中断した場所（lib/catalogMemory.js）。同じ画面で「一覧を確認」へ切り替えたときも、前の場所へ置く。
  const catalogKey = catalogScreenKey(screen, screenParams)
  const listView = screenParams?.view === LIST_VIEW
  const previousCatalog = useRef({ key: catalogKey, listView })
  useLayoutEffect(() => {
    const previous = previousCatalog.current
    previousCatalog.current = { key: catalogKey, listView }
    if (catalogKey && listView && previous.key === catalogKey && !previous.listView) {
      requestCatalogScroll(screen, screenParams)
    }
  }, [catalogKey, listView, screen, screenParams])

  // 頼まれた位置へ置く。遅れて読み込む画面や、あとから並ぶ行で届かないときは、届くまで（2秒まで）置き直す。
  // 利用者が指で動かしたら、そこでやめる。
  useLayoutEffect(() => {
    const scrollArea = scrollAreaRef.current
    // 更新などで読み込み直した画面は、離れたときの位置へ置く。
    const resumedPlace = resumedScreenPlace(stack)
    if (resumedPlace) requestScrollPlace(resumedPlace)
    if (!scrollArea || requestedCatalogScroll() === null) return undefined
    let frame = 0
    let started = Date.now()
    const stop = () => {
      cancelAnimationFrame(frame)
      // 読み込み直した位置へ置いている途中で一覧を開いたら、その一覧の頼みは消さない。
      if (!resumedPlace || requestedCatalogScroll() === resumedPlace) clearCatalogScrollRequest()
      scrollArea.removeEventListener('touchstart', finish)
      scrollArea.removeEventListener('wheel', finish)
    }
    const finish = () => {
      settleResumedPlace()
      stop()
    }
    // 届いたあとも、上の欄（画面下部の枠へ移る件数の行など）が遅れて描かれて位置がずれることがあるので、
    // 0.4秒続けて届いたままになるまで置き直す。中で動く欄（data-return-scroll）も同じように置く。
    let reachedAt = 0
    const targets = (place) => [
      [scrollArea, place.top],
      ...Object.entries(place.areas ?? {}).map(([name, top]) => [
        [...scrollArea.querySelectorAll('[data-return-scroll]')].find((area) => area.getAttribute('data-return-scroll') === name),
        top,
      ]),
    ]
    const place = () => {
      const requested = requestedCatalogScroll()
      if (requested === null) return finish()
      let reached = true
      for (const [element, top] of targets(requested)) {
        if (!element) {
          reached = false
          continue
        }
        if (Math.abs(scrollPlaceOf(element) - top) > 1) placeScroll(element, top)
        if (Math.abs(scrollPlaceOf(element) - top) > 1) reached = false
      }
      const now = Date.now()
      // 画面そのもの（App.jsx の ScreenLoader）や一覧（NormalLearningRecordListLoader.jsx）を読んでいる間は待ち、
      // 読み終えて行が並んでから数え始める。
      if (scrollArea.querySelector('[data-screen-loading], [data-record-list-loading]')) {
        started = now
        reached = false
      }
      if (reached) reachedAt ||= now
      else reachedAt = 0
      if ((reachedAt && now - reachedAt > 400) || now - started > 2500) return finish()
      frame = requestAnimationFrame(place)
    }
    scrollArea.addEventListener('touchstart', finish, { passive: true })
    scrollArea.addEventListener('wheel', finish, { passive: true })
    place()
    return stop
  }, [stack, catalogKey, listView])

  // 一覧を確認を動かしたら、その位置を控える。アプリを閉じる・裏へ回るときは、すぐ書く。
  useEffect(() => {
    const scrollArea = scrollAreaRef.current
    if (!scrollArea) return undefined
    // スクロールのたびには位置を読まない（欄を探すと重くなる）。書くとき（止まって少したった・画面を移る）に読む。
    const readPlace = () => {
      const areas = {}
      for (const area of scrollArea.querySelectorAll('[data-return-scroll]')) {
        areas[area.getAttribute('data-return-scroll')] = scrollPlaceOf(area)
      }
      return { top: scrollArea.scrollTop, areas }
    }
    const note = () => {
      const { screen: current, params } = useStore.getState()
      noteCatalogScroll(current, params, readPlace)
    }
    const flush = () => flushCatalogScroll()
    const hidden = () => {
      if (document.visibilityState === 'hidden') flushCatalogScroll()
    }
    // 中で動く欄のスクロールは泳ぎ上がらないので、捕まえる段階で聞く。
    scrollArea.addEventListener('scroll', note, { passive: true, capture: true })
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      scrollArea.removeEventListener('scroll', note, { capture: true })
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])

  // 押した行を、戻ったときの目印として控えておく。
  useEffect(() => {
    const scrollArea = scrollAreaRef.current
    if (!scrollArea) return undefined
    const note = (event) => noteScreenTap(event.target)
    scrollArea.addEventListener('click', note, true)
    return () => scrollArea.removeEventListener('click', note, true)
  }, [])

  // 暗記・テストの途中で戻っても、答えた分はそのまま記録に残るので確認は挟まない。
  // 途中までの結果は各画面が学習記録へ書き、続きは同じ教材からいつでも始められる。
  const goBack = () => {
    if (!canGoBack || menuOpen) return
    globalBack()
  }

  // 中央は「いまいるアプリのホームへ」。アプリのホームにいるときは上のアプリ（古文・漢文・現代文なら国語アプリ）か入口へ戻す。
  // どの画面からでも一度で自分のアプリへ帰れるようにするための共通導線。
  const home = appHomeForScreen(screen, screenParams)
  const atHome = isAppHomeScreen(screen)
  const upper = atHome ? upperHomeForScreen(screen) : null
  const upperIsPortal = !upper || upper.screen === 'portal'
  const homeLabel = atHome ? (upper?.label ?? 'スタディアプリ') : home.label
  const goHomeFromBar = () => {
    if (menuOpen || screen === 'portal') return
    // 中央タイトルは現在のアプリへ戻る近道。回答済みの記録は自動保存されるため、
    // QR／コードの保存画面を誤って開かず、アプリホームへ直接移動する。
    if (atHome && upperIsPortal) goPortal()
    else if (atHome) goHomeScreen(upper.screen)
    else goAppHome()
  }

  return (
    <div className="study-app-viewport flex w-full justify-center bg-brand-50">
      <div ref={setVerticalSurface} className="study-app-surface relative flex w-full max-w-md flex-col overflow-hidden bg-paper shadow-lg sm:rounded-none">
        {/* 縦書きの画面では、上部メニューが右の列（rail）、本文がその左になる（src/vertical.css）。ふだんは今までどおり上から並ぶ。 */}
        <div className="study-app-middle">
          <div className="study-app-rail">
            {showGlobalMenu && (
              <div
                className="study-app-global-menu-bar relative z-[60] shrink-0 border-b border-slate-200/80 bg-white px-3 pb-2 pt-[calc(var(--app-safe-top)+0.5rem)]"
                data-global-menu-bar
              >
                <div className="flex min-h-11 items-center gap-2">
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={!canGoBack || menuOpen}
                    aria-label="戻る"
                    data-global-back-button
                    className="inline-flex h-11 shrink-0 items-center gap-0.5 rounded-full px-2.5 text-sm font-extrabold text-brand-700 active:bg-brand-50 disabled:text-ink/25 disabled:active:bg-transparent"
                  >
                    <ChevronLeft size={19} /> 戻る
                  </button>
                  <button
                    type="button"
                    onClick={goHomeFromBar}
                    disabled={menuOpen || screen === 'portal'}
                    aria-label={atHome ? (upperIsPortal ? 'スタディアプリの入口へ' : `${upper.label}のホームへ`) : `${home.label}のホームへ`}
                    data-global-home-button
                    className="min-w-0 flex-1 truncate rounded-full px-2 py-1 text-center text-xs font-extrabold tracking-wide text-brand-700 active:bg-brand-50 disabled:text-ink/45 disabled:active:bg-transparent"
                  >
                    {/* 縦書きの画面の右の列で折り返すとき、言葉の途中で割らない（「国語／アプリ」「国語の／語彙」）。 */}
                    {homeLabel.split(/(?=アプリ)|(?<=の)/).map((part) => <span key={part}>{part}</span>)}
                  </button>
                  <SpeechMuteButton disabled={menuOpen} />
                  <button
                    type="button"
                    onClick={() => openSpeechSettings()}
                    disabled={menuOpen}
                    aria-label="メニューを開く"
                    aria-expanded={menuOpen}
                    data-global-menu-button
                    className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full px-2.5 text-sm font-extrabold text-brand-700 active:bg-brand-50 disabled:text-brand-300 disabled:active:bg-transparent"
                  >
                    <Menu size={18} /> メニュー
                  </button>
                </div>
              </div>
            )}
            <div ref={setVerticalRailSlot} className="study-app-rail-slot" />
          </div>
          <div className="study-app-body">
            {/* 学習の記録を端末に保存できなかったときだけ出る（保存できたら消える）。 */}
            <SaveFailureNotice />
            <main
              ref={scrollAreaRef}
              className="study-app-content no-scrollbar flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
            >
              {children}
            </main>
          </div>
        </div>
        <div ref={setVerticalFootSlot} className="study-app-foot-slot" />
        <GlobalSpeechConsole />
        <div
          className="study-app-bottom-clearance shrink-0"
          data-app-bottom-clearance
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

const soundsOnServer = () => NO_SOUND_OFF
const NO_SOUND_OFF = Object.freeze(Object.fromEntries(SOUND_KINDS.map((kind) => [kind.id, false])))

// 上部バーのミュートは、学習の記録とは別に端末から読み戻す（起動時に1回）。
// ストア（useStore.js）で読むと、読み上げの部品まで読み込まれ、window の無いテストで止まる。
if (typeof window !== 'undefined') loadSpeechMute()

// 上部バーのミュート。押すと音の種類ごとの切り替え（自動の読み上げ・正解／不正解・暗記カード・完了）の欄が開く。
// 自動の読み上げをオフにしても、自分で押した読み上げ（🔊・再生パネル）は鳴らす（lib/speechMute.js）。
// 効果音は lib/soundEffects.js が種類ごとの切り替えを見て鳴らす。全部オフのときだけボタンを消音の印にする。
function SpeechMuteButton({ disabled }) {
  const settings = useSyncExternalStore(subscribeSpeechMute, getSoundSettings, soundsOnServer)
  const [open, setOpen] = useState(false)
  const allOff = SOUND_KINDS.every((kind) => settings[kind.id])
  const anyOff = SOUND_KINDS.some((kind) => settings[kind.id])
  const Icon = allOff ? SpeakerMuted : SpeakerWave
  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={disabled}
        aria-label="音の切り替え"
        aria-expanded={open}
        aria-haspopup="dialog"
        data-speech-mute-button
        data-sound-state={allOff ? 'all-off' : anyOff ? 'some-off' : 'all-on'}
        className={cx(
          'relative inline-flex h-11 w-11 items-center justify-center rounded-full active:bg-brand-50 disabled:text-brand-300 disabled:active:bg-transparent',
          allOff ? 'text-rose-600' : 'text-brand-700',
        )}
      >
        <Icon size={20} />
        {anyOff && !allOff && (
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
        )}
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label="音の切り替えを閉じる"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
            data-sound-panel-backdrop
          />
          <div
            role="dialog"
            aria-label="音の切り替え"
            data-sound-panel
            className="absolute right-0 top-full z-50 mt-1 w-64 rounded-2xl border border-brand-100 bg-white p-2 shadow-lg"
          >
            <ul className="space-y-1">
              {SOUND_KINDS.map((kind) => {
                const on = !settings[kind.id]
                return (
                  <li key={kind.id}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => toggleSoundOff(kind.id)}
                      data-sound-kind={kind.id}
                      className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left active:bg-brand-50"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-extrabold text-ink">{kind.label}</span>
                        <span className="block text-[11px] text-ink/60">{kind.note}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cx(
                          'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors',
                          on ? 'bg-brand-500' : 'bg-ink/20',
                        )}
                      >
                        <span
                          className={cx(
                            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                            on ? 'translate-x-5' : 'translate-x-0.5',
                          )}
                        />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => setAllSoundOff(!allOff)}
              data-sound-all
              className="mt-1 w-full rounded-xl px-2 py-2 text-sm font-extrabold text-brand-700 active:bg-brand-50"
            >
              {allOff ? 'すべて鳴らす' : 'すべて消す'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// 各画面のタイトル用ヘッダー。通常の戻る操作は上の共通バーが担当し、
// onBack は同一画面内の場面切替が必要な特殊画面だけに使う。
export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
  color,
  inverse = false,
  compact = false,
  showSpeechSettings = false,
  titleClassName = '',
  subtitleClassName = '',
}) {
  // 縦書きの画面では、見出しは右の列へ移る。
  const vertical = useVerticalText()
  const { rail } = useVerticalSlots()
  const header = (
    <header
      className={cx(
        'sticky top-0 z-20 flex items-center gap-2 border-b',
        compact ? 'min-h-12 px-3 py-1.5' : 'min-h-16 px-3 py-2.5',
        inverse ? 'border-white/10' : 'border-slate-200/80',
      )}
      style={{
        background: inverse
          ? (color ?? '#0f172a')
          : color
            ? `color-mix(in srgb, ${color} 10%, white)`
            : 'rgba(255,255,255,0.97)',
      }}
    >
      {onBack && (
        <IconButton
          onClick={onBack}
          aria-label="この画面内で戻る"
          className={inverse ? 'text-white active:bg-white/10' : ''}
        >
          <ChevronLeft size={24} />
        </IconButton>
      )}
      <div className="min-w-0 flex-1">
        {title && (
          <h1 className={cx(
            'truncate font-display text-xl font-extrabold leading-tight',
            inverse ? 'text-white' : 'text-ink',
            titleClassName,
          )}
          >
            {title}
          </h1>
        )}
        {subtitle && (
          <p className={cx(
            'truncate text-[13px] font-bold leading-snug',
            inverse ? 'text-white/75' : 'text-ink/60',
            subtitleClassName,
          )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {right}
    </header>
  )
  return vertical && rail ? createPortal(header, rail) : header
}
