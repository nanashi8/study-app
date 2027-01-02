import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '../store/useStore.js'
import { useAuth } from '../store/useAuth.js'
import {
  choosePreferredVoice,
  getEnglishVoices,
  getJapaneseVoices,
  isTTSSupported,
  subscribeVoices,
  voiceQuality,
  voiceQualityLabel,
} from '../lib/tts.js'
import {
  dismissSpeechPlayer,
  playSpeechItems,
} from '../lib/speech-player.js'
import { Sheet } from './Sheet.jsx'
import { SESSION_SIZE_ALL, SESSION_SIZE_OPTIONS } from './SessionSize.jsx'
import { isAppHomeScreen } from '../lib/appHome.js'
import {
  VOCAB_MIX_STEPS,
  normalizeVocabMix,
  vocabMixStep,
} from '../lib/vocabMix.js'
import { SPEECH_RANGES, normalizeSpeechRange } from '../lib/speechRange.js'
import { CONFIRM_ADVANCE, CONFIRM_ROUNDS, normalizeConfirmAdvance, normalizeConfirmRounds } from '../lib/confirmRounds.js'
import {
  ENGLISH_SETTING_SCOPES,
  SETTING_SCOPES,
  effectiveSettings,
  settingScopesUsing,
} from '../lib/contentSettings.js'
import { Button, cx } from './ui.jsx'
import {
  Book,
  BookOpen,
  Bookmark,
  Chart,
  Check,
  ChevronLeft,
  ChevronRight,
  Gear,
  Headphones,
  Home,
  Keyboard,
  Lightbulb,
  Link,
  MathRoot,
  Refresh,
  Search,
  SpeakerWave,
  Sparkles,
  Trophy,
} from './Icons.jsx'
import { PortalSettingsPanel } from './PortalSettings.jsx'
import { ProgressBackupPanel } from './ProgressBackup.jsx'
import { overallProgress } from '../lib/session.js'
import { buildLearningPowerProfile } from '../lib/learningPower.js'
import { importWithRetry } from '../lib/appRecovery.js'

// 学習の分析は社会・理科・数学の全データを使うので、メニューの「分析」を開いたときに読む（2026-12-17）。
const LearningAnalyticsPanel = lazy(() =>
  importWithRetry(() => import('./LearningAnalytics.jsx')).then((module) => ({ default: module.LearningAnalyticsPanel })))
import {
  LearningAdvisorPanel,
} from './LearningAdvisor.jsx'
import {
  APP_MENU_SECTIONS,
  CONTENT_SETTING_GROUPS,
  contentSettingsSummary,
  dailyGoalUnit,
} from '../lib/appMenu.js'
import { resetProgressEverywhere } from '../lib/cloudSync.js'
import { IS_IOS_APP, PUBLIC_APP_URL } from '../lib/iosApp.js'
import {
  ALL_PROGRESS_RESET_GROUP_IDS,
  PROGRESS_RESET_GROUPS,
  normalizeProgressResetGroupIds,
} from '../lib/progressReset.js'

// メニューを開くボタンは各画面が読むので、メニューの本体を読まずに使えるよう別のファイルに置く（2026-12-17）。
import { SpeechSettingsButton } from './SpeechSettingsButton.jsx'

export { SpeechSettingsButton }

const VOICE_GROUPS = [
  { quality: 'high', label: '高品質音声' },
  { quality: 'standard', label: '標準音声' },
  { quality: 'low', label: '低音質（代替用）' },
]

const RATE_PRESETS = [
  { value: 0.7, label: 'ゆっくり' },
  { value: 0.9, label: '標準' },
  { value: 1.1, label: 'はやめ' },
]

const DAILY_GOALS = [10, 20, 30, 50]
// 1回の暗記・テストで出す問題数（学習中は進捗表示のタップでも変えられる）。
// 並びは学習画面の選択肢と同じものを使う。「全部」はその教材の在庫すべて。
const SESSION_SIZES = [...SESSION_SIZE_OPTIONS, SESSION_SIZE_ALL]

function SettingRow({ title, desc, children, stacked = false, mixed = false }) {
  return (
    <div className={cx('gap-3 py-3', stacked ? 'space-y-2' : 'flex items-center justify-between')}>
      <div className="min-w-0">
        <div className="font-bold text-ink">{title}</div>
        {desc && <div className="text-xs font-bold leading-relaxed text-ink/45">{desc}</div>}
        {mixed && (
          <div className="mt-0.5 text-[11px] font-extrabold leading-relaxed text-amber-700" data-setting-mixed>
            教材ごとに異なります。選ぶと、まとめてそろえます
          </div>
        )}
      </div>
      <div className={cx(stacked ? 'w-full' : 'shrink-0')}>{children}</div>
    </div>
  )
}

function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={cx('relative h-7 w-12 rounded-full transition-colors', on ? 'bg-brand-500' : 'bg-ink/20')}
      aria-label={label}
      aria-pressed={on}
    >
      <span
        className={cx(
          // left-0 がないと、ボタンの中央揃えでつまみが中央から始まり、オフでも右に寄って見える。
          'absolute left-0 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform',
          on ? 'translate-x-5' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

function usableSelectedVoiceURI(voices, selectedVoiceURI) {
  const selected = voices.find((voice) => voice.voiceURI === selectedVoiceURI)
  if (!selected) return ''
  const betterVoiceAvailable = voices.some((voice) => voiceQuality(voice) !== 'low')
  if (voiceQuality(selected) === 'low' && betterVoiceAvailable) return ''
  return selectedVoiceURI
}

function voiceStatus(voices, selectedVoiceURI) {
  const choice = choosePreferredVoice(voices, selectedVoiceURI)
  if (!choice.voice) return '音声一覧を取得できないため、端末の既定音声を使います'
  if (choice.quality === 'high') return `使用候補：${choice.voice.name}（高品質）`
  if (choice.quality === 'standard') return `使用候補：${choice.voice.name}（標準）`
  return `高品質・標準音声が使えないため、${choice.voice.name}を代替使用`
}

const MIXED_VOICE = '__mixed__'

function VoiceSelect({ voices, value, onChange, label, mixed = false }) {
  const betterVoiceAvailable = voices.some((voice) => voiceQuality(voice) !== 'low')
  const effectiveValue = mixed ? MIXED_VOICE : usableSelectedVoiceURI(voices, value)

  return (
    <select
      aria-label={label}
      value={effectiveValue}
      onChange={(event) => {
        if (event.target.value === MIXED_VOICE) return
        onChange(event.target.value || null)
      }}
      className="w-full rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink ring-1 ring-brand-100"
    >
      {mixed && <option value={MIXED_VOICE} disabled>教材ごとに異なる</option>}
      <option value="">自動（高品質優先）</option>
      {VOICE_GROUPS.map((group) => {
        const groupedVoices = voices.filter(
          (voice) => voiceQuality(voice) === group.quality,
        )
        if (!groupedVoices.length) return null
        return (
          <optgroup key={group.quality} label={group.label}>
            {groupedVoices.map((voice) => (
              <option
                key={voice.voiceURI}
                value={voice.voiceURI}
                disabled={group.quality === 'low' && betterVoiceAvailable}
              >
                {voice.name}（{voiceQualityLabel(voice)}）
              </option>
            ))}
          </optgroup>
        )
      })}
    </select>
  )
}

function VoiceUpgradeNotice({ voices }) {
  if (!voices.length || voices.some((voice) => voiceQuality(voice) !== 'low')) {
    return null
  }
  return (
    <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-bold leading-relaxed text-amber-800">
      この端末には標準以上の声がありません。端末の音声設定で「拡張」「Premium」「Enhanced」などの高品質音声を追加すると、自動で優先します。
    </p>
  )
}

function useVoices(readVoices) {
  const [voices, setVoices] = useState(readVoices)
  useEffect(() => subscribeVoices(() => setVoices(readVoices())), [readVoices])
  return voices
}

// 設定の部品が読み書きする教材。scopes が null なら、すべての教材をまとめて変える（全体の設定）。
const SettingTargetContext = createContext({ scopes: null })

// 見比べるときの値。未設定と既定値の違いで「教材ごとに異なる」にしない。
function comparableSettingValue(key, value) {
  if (key === 'autoAdvanceCorrect' || key === 'wordSentenceInsert') return value !== false
  if (key === 'revealAnswers' || key === 'hideSpelling') return value === true
  if (key === 'autoSpeak' || key === 'showPhonetic') return Boolean(value)
  if (key === 'vocabMix') return normalizeVocabMix(value)
  if (key === 'speechRange') return normalizeSpeechRange(value)
  if (key === 'confirmRounds') return normalizeConfirmRounds(value)
  if (key === 'confirmAdvance') return normalizeConfirmAdvance(value)
  if (key === 'ttsVoiceURI' || key === 'ttsJapaneseVoiceURI') return value || null
  return value
}

/** 部品が扱う教材の値。教材ごとに違うときは mixed で、選ぶとその教材すべてを同じ値にする。 */
function useSettingField(key) {
  const { scopes } = useContext(SettingTargetContext)
  const settings = useStore((state) => state.settings)
  const setContentSetting = useStore((state) => state.setContentSetting)
  const targets = settingScopesUsing(key, scopes ?? SETTING_SCOPES)
  const values = (targets.length ? targets : [null])
    .map((scope) => comparableSettingValue(key, effectiveSettings(settings, scope)[key]))
  return {
    value: values[0],
    mixed: values.some((value) => value !== values[0]),
    set: (value) => setContentSetting(scopes ? targets : null, key, value),
  }
}

function SpeechRateSetting() {
  const rate = useSettingField('ttsRate')

  return (
    <SettingRow
      title="読み上げの速さ"
      desc={rate.mixed ? '次の再生から反映します。' : `現在 ${rate.value.toFixed(1)}倍。次の再生から反映します。`}
      mixed={rate.mixed}
      stacked
    >
      <input
        type="range"
        min="0.5"
        max="1.2"
        step="0.1"
        value={rate.value}
        onChange={(event) => rate.set(Number(event.target.value))}
        aria-label="読み上げの速さ"
        className="w-full accent-brand-500"
      />
      <div className="mt-2 grid grid-cols-3 gap-2">
        {RATE_PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => rate.set(preset.value)}
            aria-pressed={!rate.mixed && rate.value === preset.value}
            className={cx(
              'rounded-xl px-2 py-2 text-xs font-extrabold transition-colors',
              !rate.mixed && rate.value === preset.value
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700 active:bg-brand-100',
            )}
          >
            {preset.label} {preset.value.toFixed(1)}倍
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function EnglishVoiceSetting() {
  const voice = useSettingField('ttsVoiceURI')
  const voices = useVoices(getEnglishVoices)

  return (
    <SettingRow
      title="英語の声"
      desc={voice.mixed ? null : voiceStatus(voices, voice.value)}
      mixed={voice.mixed}
      stacked
    >
      <VoiceSelect
        label="英語の読み上げ音声"
        voices={voices}
        value={voice.value}
        mixed={voice.mixed}
        onChange={voice.set}
      />
      <VoiceUpgradeNotice voices={voices} />
    </SettingRow>
  )
}

function JapaneseVoiceSetting() {
  const voice = useSettingField('ttsJapaneseVoiceURI')
  const voices = useVoices(getJapaneseVoices)

  return (
    <SettingRow
      title="日本語の声"
      desc={voice.mixed ? null : voiceStatus(voices, voice.value)}
      mixed={voice.mixed}
      stacked
    >
      <VoiceSelect
        label="日本語の読み上げ音声"
        voices={voices}
        value={voice.value}
        mixed={voice.mixed}
        onChange={voice.set}
      />
      <VoiceUpgradeNotice voices={voices} />
    </SettingRow>
  )
}

function AutoSpeakSetting() {
  const autoSpeak = useSettingField('autoSpeak')

  return (
    <SettingRow
      title="カード表示時に自動で発音"
      desc="単語・熟語のカードやディクテーションの問題を開くと、自動で読み上げます"
      mixed={autoSpeak.mixed}
    >
      <Toggle
        label="カード表示時に自動で発音"
        on={!autoSpeak.mixed && autoSpeak.value}
        onChange={autoSpeak.set}
      />
    </SettingRow>
  )
}

function SpeechRangeSetting() {
  const speechRange = useSettingField('speechRange')

  return (
    <SettingRow
      title="読み上げる範囲"
      desc="英単語・熟語・構文の暗記カードで、どこまで読み上げるかを選びます。意味と例文の意味は、カードを開いてから日本語の声で読みます"
      mixed={speechRange.mixed}
      stacked
    >
      <div className="grid gap-2" role="group" aria-label="読み上げる範囲" data-speech-range-options>
        {SPEECH_RANGES.map((range) => (
          <button
            key={range.id}
            type="button"
            onClick={() => speechRange.set(range.id)}
            aria-pressed={!speechRange.mixed && speechRange.value === range.id}
            data-speech-range={range.id}
            className={cx(
              'min-h-11 rounded-xl px-3 text-sm font-extrabold transition-colors',
              !speechRange.mixed && speechRange.value === range.id
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {range.label}
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function ShowPhoneticSetting() {
  const showPhonetic = useSettingField('showPhonetic')

  return (
    <SettingRow title="発音記号を表示" desc="単語カードに発音記号を出す" mixed={showPhonetic.mixed}>
      <Toggle
        label="発音記号を表示"
        on={!showPhonetic.mixed && showPhonetic.value}
        onChange={showPhonetic.set}
      />
    </SettingRow>
  )
}

function RevealAnswersSetting() {
  const revealAnswers = useSettingField('revealAnswers')

  return (
    <SettingRow
      title="答えを開いたまま見せる"
      desc="暗記カードの意味や答えを最初から表示します。カード画面の「意味」「答え」でも切り替えられます"
      mixed={revealAnswers.mixed}
    >
      <Toggle
        label="答えを開いたまま見せる"
        on={!revealAnswers.mixed && revealAnswers.value}
        onChange={revealAnswers.set}
      />
    </SettingRow>
  )
}

function HideSpellingSetting() {
  const hideSpelling = useSettingField('hideSpelling')

  return (
    <SettingRow
      title="英語のスペルと発音を隠す"
      desc="英単語・熟語の暗記カードで意味を先に見せ、スペルと発音はカードを開くまで隠します。カード画面上部の目のボタンでも切り替えられます"
      mixed={hideSpelling.mixed}
    >
      <Toggle
        label="英語のスペルと発音を隠す"
        on={!hideSpelling.mixed && hideSpelling.value}
        onChange={hideSpelling.set}
      />
    </SettingRow>
  )
}

function SessionSizeSetting() {
  const sessionSize = useSettingField('sessionSize')
  const current = sessionSize.value === SESSION_SIZE_ALL ? '全部' : `${sessionSize.value ?? 10}問`

  return (
    <SettingRow
      title="1回の問題数"
      desc={`${sessionSize.mixed ? '' : `現在 ${current}・`}学習中は「1/10」の表示をタップしても変更できます`}
      mixed={sessionSize.mixed}
      stacked
    >
      <div className="grid grid-cols-4 gap-2">
        {SESSION_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => sessionSize.set(size)}
            aria-pressed={!sessionSize.mixed && sessionSize.value === size}
            className={cx(
              'min-h-11 rounded-xl text-sm font-extrabold transition-colors',
              !sessionSize.mixed && sessionSize.value === size
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {size === SESSION_SIZE_ALL ? '全部' : `${size}問`}
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function AutoAdvanceSetting() {
  const autoAdvance = useSettingField('autoAdvanceCorrect')

  return (
    <SettingRow
      title="正解したら自動で次へ"
      desc="テストで正解したら、少し待って次の問題へ進みます。テスト画面上部の「正解後」でも切り替えられます"
      mixed={autoAdvance.mixed}
    >
      <Toggle
        label="正解したら自動で次へ"
        on={!autoAdvance.mixed && autoAdvance.value}
        onChange={autoAdvance.set}
      />
    </SettingRow>
  )
}

function WordSentenceInsertSetting() {
  const insert = useSettingField('wordSentenceInsert')

  return (
    <SettingRow
      title="10問ごとの文章の問題"
      desc="英単語の暗記・意味・スペルで、10問ごとに直前の語を含む10語の文章を出し、文中の意味やつづりを確かめます。学習中は画面下部の「出題」でも切り替えられます"
      mixed={insert.mixed}
    >
      <Toggle
        label="10問ごとの文章の問題"
        on={!insert.mixed && insert.value !== false}
        onChange={insert.set}
      />
    </SettingRow>
  )
}

function ConfirmRoundsSetting() {
  const confirmRounds = useSettingField('confirmRounds')
  const rounds = normalizeConfirmRounds(confirmRounds.value)

  return (
    <SettingRow
      title="「確認」でスペルを並べる回数"
      desc={`${confirmRounds.mixed ? '' : `現在 ${rounds}回・`}英単語・熟語の暗記で「確認」を押すと、スペルをこの回数だけ並べてから（1回目だけ見本あり）、黒塗りの意味を思い出して確かめます。学習中は画面下部の「確認」でも変えられます`}
      mixed={confirmRounds.mixed}
      stacked
    >
      <div className="grid grid-cols-5 gap-2">
        {CONFIRM_ROUNDS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => confirmRounds.set(value)}
            aria-pressed={!confirmRounds.mixed && rounds === value}
            className={cx(
              'min-h-11 rounded-xl text-sm font-extrabold transition-colors',
              !confirmRounds.mixed && rounds === value
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {value}回
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function ConfirmAdvanceSetting() {
  const confirmAdvance = useSettingField('confirmAdvance')
  const advance = normalizeConfirmAdvance(confirmAdvance.value)
  const current = CONFIRM_ADVANCE.find((option) => option.id === advance)

  return (
    <SettingRow
      title="「確認」の回と回の間の移り方"
      desc={`${confirmAdvance.mixed ? '' : `現在 ${current.label}・`}スペルを並べ終えて黒塗りの意味を確かめたあと、次の回（最後の回なら「まだ」「覚えた」）へ移る移り方です。学習中は画面下部の「確認」でも変えられます`}
      mixed={confirmAdvance.mixed}
      stacked
    >
      <div className="grid grid-cols-4 gap-2">
        {CONFIRM_ADVANCE.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => confirmAdvance.set(option.id)}
            aria-pressed={!confirmAdvance.mixed && advance === option.id}
            className={cx(
              'min-h-11 rounded-xl px-1 text-sm font-extrabold transition-colors',
              !confirmAdvance.mixed && advance === option.id
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function VocabMixSetting() {
  const vocabMix = useSettingField('vocabMix')

  return (
    <SettingRow
      title="出題バランス"
      desc={`${vocabMix.mixed ? '' : `現在 ${vocabMixStep(vocabMix.value).label}・`}暗記・テストで、復習と未修のどちらを多く出すかを決めます。自動は今の出題順（何度もまちがえている項目→復習→未修）のまま出します。何度もまちがえている項目は、未修だけ のとき以外は先に出します。学習中は画面下部の「出題」でも変えられます`}
      mixed={vocabMix.mixed}
      stacked
    >
      <div className="grid grid-cols-3 gap-2">
        {VOCAB_MIX_STEPS.map((step) => (
          <button
            key={step.id}
            type="button"
            onClick={() => vocabMix.set(step.id)}
            aria-pressed={!vocabMix.mixed && vocabMix.value === step.id}
            className={cx(
              'min-h-11 rounded-xl text-sm font-extrabold transition-colors',
              !vocabMix.mixed && vocabMix.value === step.id
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {step.label}
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

function DailyGoalSetting() {
  const dailyGoal = useSettingField('dailyGoal')
  const { scopes } = useContext(SettingTargetContext)
  // 数え方は教材の呼び方に合わせる（英単語は語、熟語・古典・漢文は項目）。
  const unit = dailyGoalUnit(scopes)

  return (
    <SettingRow
      title="1日の目標"
      desc={dailyGoal.mixed ? null : `現在 ${dailyGoal.value ?? 20}${unit}`}
      mixed={dailyGoal.mixed}
      stacked
    >
      <div className="grid grid-cols-4 gap-2">
        {DAILY_GOALS.map((goal) => (
          <button
            key={goal}
            type="button"
            onClick={() => dailyGoal.set(goal)}
            aria-pressed={!dailyGoal.mixed && dailyGoal.value === goal}
            className={cx(
              'min-h-11 rounded-xl text-sm font-extrabold transition-colors',
              !dailyGoal.mixed && dailyGoal.value === goal
                ? 'bg-brand-500 text-white'
                : 'bg-brand-50 text-brand-700',
            )}
          >
            {goal}{unit}
          </button>
        ))}
      </div>
    </SettingRow>
  )
}

// 保存される設定1つにつき1つの部品。全体の設定と、教材ごとの設定の両方で使う。
const SETTING_CONTROLS = {
  revealAnswers: RevealAnswersSetting,
  hideSpelling: HideSpellingSetting,
  sessionSize: SessionSizeSetting,
  autoAdvanceCorrect: AutoAdvanceSetting,
  vocabMix: VocabMixSetting,
  wordSentenceInsert: WordSentenceInsertSetting,
  confirmRounds: ConfirmRoundsSetting,
  confirmAdvance: ConfirmAdvanceSetting,
  dailyGoal: DailyGoalSetting,
  ttsRate: SpeechRateSetting,
  ttsVoiceURI: EnglishVoiceSetting,
  ttsJapaneseVoiceURI: JapaneseVoiceSetting,
  autoSpeak: AutoSpeakSetting,
  speechRange: SpeechRangeSetting,
  showPhonetic: ShowPhoneticSetting,
}

const groupSettingIds = (groupId) =>
  CONTENT_SETTING_GROUPS.find((group) => group.id === groupId).settings

function SettingControls({ ids }) {
  return (
    <div className="divide-y divide-brand-50">
      {ids.map((id) => {
        const Control = SETTING_CONTROLS[id]
        return Control ? <Control key={id} /> : null
      })}
    </div>
  )
}

function SpeechNotes() {
  return (
    <>
      <p className="mt-1 text-xs font-bold leading-relaxed text-ink/50">
        「自動」は、端末で使える最も高品質な声を選びます。
      </p>
      {!isTTSSupported() && (
        <p className="mt-1 text-xs font-bold text-rose-500">
          この端末/ブラウザは音声合成に対応していないようです。
        </p>
      )}
    </>
  )
}

function VoiceTestButtons({ english = true, japanese = true }) {
  const rate = useSettingField('ttsRate')
  const englishVoice = useSettingField('ttsVoiceURI')
  const japaneseVoice = useSettingField('ttsJapaneseVoiceURI')

  return (
    <div className={cx('grid gap-2 pb-3', english && japanese ? 'grid-cols-2' : 'grid-cols-1')}>
      {english && (
        <Button
          variant="soft"
          size="sm"
          onClick={() =>
            playSpeechItems(['After a brief pause, Alice looked up. “Where am I going?” she wondered.'], {
              title: '英語の試聴',
              rate: rate.value,
              voiceURI: englishVoice.value,
              style: 'passage',
            })
          }
        >
          <SpeakerWave size={16} /> 英語をテスト
        </Button>
      )}
      {japanese && (
        <Button
          variant="soft"
          size="sm"
          onClick={() =>
            playSpeechItems(['少し間を置いて、アリスは顔を上げました。「ここはどこ？」と、静かにたずねます。'], {
              title: '日本語の試聴',
              lang: 'ja-JP',
              rate: rate.value,
              japaneseVoiceURI: japaneseVoice.value,
              style: 'passage',
            })
          }
        >
          <SpeakerWave size={16} /> 日本語をテスト
        </Button>
      )}
    </div>
  )
}

export function SpeechSettingsPanel({ heading = true }) {
  return (
    <section aria-label="音声・発音設定">
      {heading && (
        <h2 className="pt-3 font-display text-base font-extrabold text-ink/80">
          音声・発音
        </h2>
      )}
      <SpeechNotes />
      <SettingControls ids={groupSettingIds('speech')} />
      <VoiceTestButtons />
    </section>
  )
}

function LearningSettingsPanel() {
  return (
    <section aria-label="学習設定">
      <SettingControls ids={groupSettingIds('study')} />
    </section>
  )
}

// メニューの教材の行から開く、その教材で効く設定だけを並べた画面。値はその教材だけのもの。
// 英語アプリの行は、英語の教材すべてをまとめて変える。
function ContentSettingsPanel({ item, onOpen }) {
  const englishApp = item.screen === 'home'
  const target = useMemo(
    () => ({ scopes: englishApp ? ENGLISH_SETTING_SCOPES : [item.screen] }),
    [englishApp, item.screen],
  )
  const groups = CONTENT_SETTING_GROUPS
    .map((group) => ({
      ...group,
      ids: group.settings.filter((id) => item.settings.includes(id)),
    }))
    .filter((group) => group.ids.length)

  return (
    <SettingTargetContext.Provider value={target}>
      <section aria-label={`${item.label}の設定`} data-content-settings={item.screen}>
        <button
          type="button"
          onClick={onOpen}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3 text-left active:bg-brand-100"
          data-content-settings-open
        >
          <span className="min-w-0 flex-1">
            <strong className="block text-sm font-extrabold text-brand-800">{item.label}を開く</strong>
            <span className="mt-0.5 block text-[11px] font-bold leading-snug text-brand-700/70">
              {item.description}
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-brand-400" />
        </button>

        {groups.length ? (
          <>
            <p className="mt-3 px-1 text-xs font-bold leading-relaxed text-ink/50" data-content-settings-note>
              {englishApp
                ? '英語の教材すべてに、まとめて反映します。教材ごとの設定は、メニューの各教材の行から変えられます。'
                : 'この教材だけの設定です。ほかの教材の設定は変わりません。'}
            </p>
            {groups.map((group) => {
              const english = group.ids.includes('ttsVoiceURI')
              const japanese = group.ids.includes('ttsJapaneseVoiceURI')
              return (
                <section
                  key={group.id}
                  aria-label={group.label}
                  className="mt-4"
                  data-content-setting-group={group.id}
                >
                  <h3 className="px-1 font-display text-sm font-extrabold text-ink/65">{group.label}</h3>
                  {(english || japanese) && (
                    <div className="px-1">
                      <SpeechNotes />
                    </div>
                  )}
                  <div className="mt-2 rounded-2xl border border-slate-200/80 bg-white px-4">
                    <SettingControls ids={group.ids} />
                    {(english || japanese) && <VoiceTestButtons english={english} japanese={japanese} />}
                  </div>
                </section>
              )
            })}
          </>
        ) : (
          <p className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-xs font-bold leading-relaxed text-ink/55">
            {item.label}には、変えられる設定はありません。
          </p>
        )}
      </section>
    </SettingTargetContext.Provider>
  )
}

function SettingsSection({ title, desc, children, defaultOpen = false }) {
  return (
    <details
      className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
      data-settings-section={title}
      open={defaultOpen}
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="min-w-0">
          <strong className="block font-display text-base font-extrabold text-ink">{title}</strong>
          <span className="mt-0.5 block text-xs font-bold leading-relaxed text-ink/45">{desc}</span>
        </span>
        <span className="shrink-0 text-lg font-extrabold text-brand-500 transition-transform group-open:rotate-45" aria-hidden="true">＋</span>
      </summary>
      <div className="border-t border-slate-100 px-4 pb-2">{children}</div>
    </details>
  )
}

// 全体の設定。ここで変えると、すべての教材がその値にそろう。
const ALL_CONTENTS_TARGET = { scopes: null }

export function SettingsMenuPanel({ heading = true }) {
  return (
    <SettingTargetContext.Provider value={ALL_CONTENTS_TARGET}>
      <section aria-label="設定" data-settings-central-panel>
        {heading && (
          <div className="pt-3">
            <h2 className="font-display text-lg font-extrabold text-ink">設定</h2>
          </div>
        )}
        <p className={cx('px-1 text-xs font-bold leading-relaxed text-ink/50', heading ? 'mt-1' : '')} data-settings-all-contents-note>
          ここで変えると、すべての教材がその値にそろいます。教材ごとの設定は、メニューの各教材の行から変えられます。
        </p>
        <div className="mt-3 space-y-3">
          <SettingsSection
            title="学習カード・目標"
            desc="答えの表示、問題数、正解後の自動送り、出題バランス、1日の目標"
            defaultOpen
          >
            <LearningSettingsPanel />
          </SettingsSection>
          <SettingsSection
            title="音声・発音"
            desc="速度、英語・日本語の声、自動発音、読み上げる範囲、発音記号"
          >
            <SpeechSettingsPanel heading={false} />
          </SettingsSection>
          <SettingsSection
            title="ホームの表示"
            desc="スタディアプリ ホームの並び順と表示・非表示"
          >
            <PortalSettingsPanel />
          </SettingsSection>
        </div>
      </section>
    </SettingTargetContext.Provider>
  )
}

const MENU_ITEM_ICONS = {
  portal: Home,
  mathMap: MathRoot,
  vocabSearch: Search,
  waeiDictionary: Search,
  kotenList: Book,
  kanbunHome: BookOpen,
  literatureLibrary: BookOpen,
  home: BookOpen,
  vocabLevels: Book,
  readingList: BookOpen,
  phrases: Sparkles,
  grammar: Lightbulb,
  listening: Headphones,
  diagnostic: Trophy,
  writing: Book,
  dictation: Keyboard,
  roots: Link,
  vocabCamera: Search,
  wordRequests: Link,
  myList: Bookmark,
  myLearning: Bookmark,
  myGrammar: Lightbulb,
  progress: Chart,
  advisor: Sparkles,
  analytics: Chart,
  settings: Gear,
  reset: Refresh,
}

function MenuDestinationList({
  items,
  onNavigate,
  onAction,
  onOpenContentSettings,
  tone = 'brand',
}) {
  const colors = tone === 'violet'
    ? 'bg-violet-50 text-violet-600'
    : 'bg-brand-50 text-brand-600'
  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {items.map((item) => {
        const key = item.kind === 'screen' ? item.screen : item.action
        const Icon = MENU_ITEM_ICONS[key] ?? Book
        // 教材の行は、押すとその教材の設定を開く（教材へは設定のいちばん上から進む）。
        const opensSettings = Array.isArray(item.settings)
        const label = item.label
        const description = opensSettings ? contentSettingsSummary(item) : item.description
        const danger = item.tone === 'danger'
        return (
          <button
            key={`${item.kind}-${key}`}
            type="button"
            onClick={() => (
              opensSettings
                ? onOpenContentSettings?.(item)
                : item.kind === 'screen'
                  ? onNavigate?.(item.screen, item.params ?? {})
                  : onAction?.(item.action)
            )}
            aria-label={opensSettings ? `${label}の設定。${description}` : undefined}
            className={cx(
              'flex min-h-12 w-full items-center gap-2.5 px-3 py-2 text-left',
              danger ? 'active:bg-rose-50' : 'active:bg-brand-50',
            )}
            data-menu-destination={item.kind === 'screen' && !opensSettings ? item.screen : undefined}
            data-menu-content-settings={opensSettings ? item.screen : undefined}
            data-menu-action={item.kind === 'action' ? item.action : undefined}
            data-menu-settings-entry={item.action === 'settings' ? '' : undefined}
            data-menu-reset-entry={item.action === 'reset' ? '' : undefined}
            data-menu-advisor-entry={item.action === 'advisor' ? '' : undefined}
            data-menu-retention-entry={item.action === 'analytics' ? '' : undefined}
            data-menu-item
          >
            <span className={cx(
              'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
              danger ? 'bg-rose-50 text-rose-600' : colors,
            )}
            >
              <Icon size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <strong className={cx('block text-sm font-extrabold leading-tight', danger ? 'text-rose-700' : 'text-ink')}>
                {label}
              </strong>
              <span className={cx(
                'mt-0.5 block text-[11px] font-bold leading-snug',
                danger ? 'text-rose-600/70' : 'text-ink/45',
              )}
              >
                {description}
              </span>
            </span>
            {opensSettings
              ? <Gear size={17} className="shrink-0 text-ink/30" />
              : <ChevronRight size={18} className={cx('shrink-0', danger ? 'text-rose-300' : 'text-ink/25')} />}
          </button>
        )
      })}
    </div>
  )
}

export function AppMenuPanel({
  onNavigate,
  onAction,
  onOpenContentSettings,
}) {
  return (
    <section aria-label="メニュー" data-app-menu-panel>
      <nav className="space-y-4" aria-label="メニュー項目" data-menu-section-list>
        {APP_MENU_SECTIONS.map((menuSection) => (
          <section key={menuSection.id} aria-labelledby={`menu-section-${menuSection.id}`} data-menu-section={menuSection.id}>
            <h2
              id={`menu-section-${menuSection.id}`}
              className="mb-2 px-1 font-display text-sm font-extrabold text-ink/65"
            >
              {menuSection.label}
            </h2>
            <MenuDestinationList
              items={menuSection.items}
              onNavigate={onNavigate}
              onAction={onAction}
              onOpenContentSettings={onOpenContentSettings}
              tone={menuSection.id === 'english' || menuSection.id === 'support' ? 'violet' : 'brand'}
            />
          </section>
        ))}
        {/* App Store の決まりで、プライバシーポリシーをアプリの中からも開けるようにする。押すと Safari で開く。 */}
        {IS_IOS_APP && (
          <p className="flex justify-center gap-6 pb-2 text-xs font-extrabold text-brand-700" data-ios-app-links>
            <a className="py-3" href={`${PUBLIC_APP_URL}privacy.html`} target="_blank" rel="noreferrer">プライバシーポリシー</a>
            <a className="py-3" href={`${PUBLIC_APP_URL}support.html`} target="_blank" rel="noreferrer">サポート</a>
          </p>
        )}
      </nav>
    </section>
  )
}


function MenuBackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs font-extrabold text-brand-700 active:bg-brand-50"
    >
      <ChevronLeft size={18} /> メニューへ戻る
    </button>
  )
}

function ResetProgressPanel({
  selectedGroupIds,
  onSelectionChange,
  onBackup,
  onReset,
  onCancel,
  busy = false,
}) {
  const selectAllRef = useRef(null)
  const selected = new Set(normalizeProgressResetGroupIds(selectedGroupIds))
  const allSelected = selected.size === PROGRESS_RESET_GROUPS.length
  const someSelected = selected.size > 0

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected
    }
  }, [allSelected, someSelected])

  const toggleGroup = (groupId) => {
    const next = new Set(selected)
    if (next.has(groupId)) next.delete(groupId)
    else next.add(groupId)
    onSelectionChange(normalizeProgressResetGroupIds([...next]))
  }

  return (
    <section className="space-y-3" data-menu-reset-confirmation>
      <p className="text-xs font-bold leading-relaxed text-slate-600">
        ブラウザの履歴削除と同じように、すべて、または必要な項目だけを選べます。
      </p>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white" data-reset-selection-list>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-slate-200 bg-slate-50 px-3 py-2">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            onChange={() => onSelectionChange(
              allSelected ? [] : [...ALL_PROGRESS_RESET_GROUP_IDS],
            )}
            className="h-5 w-5 shrink-0 accent-brand-600"
            data-reset-select-all
          />
          <span className="text-sm font-extrabold text-slate-800">すべて選択</span>
          <span className="ml-auto text-[11px] font-bold text-slate-500">
            {selected.size}/{PROGRESS_RESET_GROUPS.length}
          </span>
        </label>

        <div className="divide-y divide-slate-100">
          {PROGRESS_RESET_GROUPS.map((group) => (
            <label
              key={group.id}
              className="flex min-h-14 cursor-pointer items-start gap-3 px-3 py-2.5"
              data-reset-group={group.id}
            >
              <input
                type="checkbox"
                checked={selected.has(group.id)}
                onChange={() => toggleGroup(group.id)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600"
                aria-label={`${group.label}を選択`}
              />
              <span className="min-w-0 flex-1">
                <strong className="block text-sm font-extrabold text-slate-800">{group.label}</strong>
                <span className="mt-0.5 block text-[11px] font-bold leading-snug text-slate-500">
                  {group.description}
                </span>
                {group.implies.length > 0 && (
                  <span className="mt-1 block text-[10px] font-bold leading-snug text-amber-700">
                    ※ この履歴から作られる「
                    {group.implies
                      .map((id) => PROGRESS_RESET_GROUPS.find((item) => item.id === id)?.label ?? id)
                      .join('・')}
                    」も一緒にリセットします
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </div>

      <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold leading-relaxed text-emerald-800" data-reset-preserved-data>
        音声・カード設定と、スタディアプリ ホームの表示設定は選択にかかわらず残ります。
      </p>
      <Button full variant="secondary" onClick={onBackup}>
        リセット前に記録を保存
      </Button>
      <Button full variant="danger" onClick={onReset} disabled={busy || !someSelected}>
        <Refresh size={18} /> {busy
          ? 'リセットしています…'
          : someSelected
            ? `選択した${selected.size}項目をリセット`
            : 'リセットする項目を選んでください'}
      </Button>
      <Button full variant="ghost" onClick={onCancel} disabled={busy}>キャンセル</Button>
    </section>
  )
}

function ResetCompletePanel({ status, resetGroupIds, onRetry, onHome, onMenu }) {
  const syncing = status === 'syncing'
  const cloudError = status === 'cloud-error'
  const resetGroups = PROGRESS_RESET_GROUPS.filter((group) => resetGroupIds.includes(group.id))
  const resetAll = resetGroups.length === PROGRESS_RESET_GROUPS.length
  return (
    <section className="space-y-4" data-menu-reset-complete>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-500 text-white">
            <Check size={22} />
          </span>
          <h2 className="font-display text-lg font-extrabold">
            {resetAll ? 'すべての学習履歴をリセットしました' : '選択した学習履歴をリセットしました'}
          </h2>
        </div>
        <ul className="mt-3 space-y-1 text-xs font-bold text-emerald-800/80" data-reset-completed-groups>
          {resetGroups.map((group) => <li key={group.id}>・{group.label}</li>)}
        </ul>
      </div>

      {syncing ? (
        <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-700" role="status">
          端末への保存は完了しました。クラウドへ反映しています…
        </p>
      ) : cloudError ? (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
          <p className="text-xs font-bold leading-relaxed text-amber-800" role="alert">
            端末の履歴は消去済みですが、クラウド保存を確認できませんでした。古い履歴が戻らないよう、通信を確認して再試行してください。
          </p>
          <Button full size="sm" variant="hint" onClick={onRetry}>クラウド保存を再試行</Button>
        </div>
      ) : (
        <p className="rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-bold leading-relaxed text-slate-600" role="status">
          {status === 'device-and-cloud'
            ? 'この端末とクラウドの初期化を確認しました。'
            : 'この端末の初期化を確認しました。'}
          音声・カード設定とホームの表示設定は保持されています。
        </p>
      )}

      <Button full onClick={onHome} disabled={syncing || cloudError}>スタディアプリ ホームへ</Button>
      <Button full variant="ghost" onClick={onMenu} disabled={syncing}>メニューへ戻る</Button>
    </section>
  )
}

// メニューは開いているときだけ中身を作る（2026-12-09）。閉じている間も、記録が1つ変わるたびに
// 全教材の記録を読み、進み具合と学習力を集計し直していて、一覧の記録などの操作が重くなっていた。
// 閉じた欄は何も描かない（Sheet が null を返す）ので、見た目は変わらない。開き直すと最初の画面から。
export function SpeechSettingsSheet() {
  const open = useStore((state) => state.speechSettingsOpen)
  return open ? <SpeechSettingsSheetBody /> : null
}

function SpeechSettingsSheetBody() {
  const open = useStore((state) => state.speechSettingsOpen)
  const closeSpeechSettings = useStore((state) => state.closeSpeechSettings)
  const navigate = useStore((state) => state.navigate)
  const goPortal = useStore((state) => state.goPortal)
  const goHomeScreen = useStore((state) => state.goHomeScreen)
  const learningState = useStore(useShallow((state) => ({
    srs: state.srs,
    etymologySrs: state.etymologySrs,
    kotenSrs: state.kotenSrs,
    kotenGrammarSrs: state.kotenGrammarSrs,
    kotenCultureSrs: state.kotenCultureSrs,
    kotenInterpretationSrs: state.kotenInterpretationSrs,
    kanbunVocabSrs: state.kanbunVocabSrs,
    kanbunGrammarSrs: state.kanbunGrammarSrs,
    kanbunCultureSrs: state.kanbunCultureSrs,
    kanbunKundokuSrs: state.kanbunKundokuSrs,
    kanbunReadingSrs: state.kanbunReadingSrs,
    socialTermSrs: state.socialTermSrs,
    scienceTermSrs: state.scienceTermSrs,
    skillStats: state.skillStats,
    learningAnalytics: state.learningAnalytics,
    diagnosticHistory: state.diagnosticHistory,
    stats: state.stats,
  })))
  // ログインの表示は出さないが、すでにログインしている端末ではリセットをクラウドの記録にも当てる。
  const account = useAuth((state) => state.user)
  const [view, setView] = useState('menu')
  const [contentSettingsItem, setContentSettingsItem] = useState(null)
  const [resetStatus, setResetStatus] = useState('idle')
  const [resetGroupIds, setResetGroupIds] = useState([
    ...ALL_PROGRESS_RESET_GROUP_IDS,
  ])

  const dueCount = overallProgress(learningState.srs).due
  const profile = useMemo(
    () => buildLearningPowerProfile({
      learningAnalytics: learningState.learningAnalytics,
      srsStores: [
        learningState.srs,
        learningState.etymologySrs,
        learningState.kotenSrs,
        learningState.kotenGrammarSrs,
        learningState.kotenCultureSrs,
        learningState.kotenInterpretationSrs,
        learningState.kanbunVocabSrs,
        learningState.kanbunGrammarSrs,
        learningState.kanbunCultureSrs,
        learningState.kanbunKundokuSrs,
        learningState.kanbunReadingSrs,
        learningState.socialTermSrs,
        learningState.scienceTermSrs,
      ],
      skillStats: learningState.skillStats,
      diagnosticHistory: learningState.diagnosticHistory,
      stats: learningState.stats,
      dueCount,
    }),
    [learningState, dueCount],
  )

  useEffect(() => {
    if (open) return
    setView('menu')
    setContentSettingsItem(null)
    setResetStatus('idle')
    setResetGroupIds([...ALL_PROGRESS_RESET_GROUP_IDS])
  }, [open])

  // 下の方の行から設定などを開いても先頭から見せ、メニューへ戻ったら元の位置に戻す。
  const scrollAreaRef = useRef(null)
  const menuScrollTop = useRef(0)
  const showView = (next) => {
    if (view === 'menu') menuScrollTop.current = scrollAreaRef.current?.scrollTop ?? 0
    setView(next)
  }
  useLayoutEffect(() => {
    if (!scrollAreaRef.current) return
    scrollAreaRef.current.scrollTop = view === 'menu' ? menuScrollTop.current : 0
  }, [view, contentSettingsItem])

  const close = () => {
    setView('menu')
    setResetStatus('idle')
    setResetGroupIds([...ALL_PROGRESS_RESET_GROUP_IDS])
    dismissSpeechPlayer()
    closeSpeechSettings()
  }
  // 答えた分は1問ごとに保存されているので、学習の途中でも確認を挟まずに移る。
  const openScreen = (screen, params = {}) => {
    close()
    if (screen === 'portal') goPortal()
    else if (isAppHomeScreen(screen)) goHomeScreen(screen)
    else navigate(screen, params)
  }
  const openContentSettings = (item) => {
    setContentSettingsItem(item)
    showView('content-settings')
  }
  const confirmReset = async () => {
    const selectedGroups = normalizeProgressResetGroupIds(resetGroupIds)
    if (resetStatus === 'syncing' || !selectedGroups.length) return
    setResetGroupIds(selectedGroups)
    setResetStatus('syncing')
    showView('reset-complete')
    try {
      const result = await resetProgressEverywhere(account, selectedGroups)
      setResetStatus(result.scope)
    } catch {
      setResetStatus('cloud-error')
    }
  }
  const retryResetCloudSave = async () => {
    if (!account || resetStatus === 'syncing') return
    setResetStatus('syncing')
    try {
      const result = await resetProgressEverywhere(account, resetGroupIds)
      setResetStatus(result.scope)
    } catch {
      setResetStatus('cloud-error')
    }
  }
  const sheetTitles = {
    menu: 'メニュー',
    settings: '設定',
    advisor: '学習アドバイザー',
    analytics: '学習記録とおすすめ',
    reset: '学習履歴のリセット',
    'reset-complete': 'リセット完了',
    'backup-reset': 'リセット前のバックアップ',
    'content-settings': contentSettingsItem ? `${contentSettingsItem.label}の設定` : '設定',
  }
  const sheetTitle = sheetTitles[view] ?? 'メニュー'

  return (
    <Sheet
      open={open}
      onClose={close}
      title={sheetTitle}
      scrollAreaRef={scrollAreaRef}
      maxH="calc(var(--app-visual-viewport-height) - 0.5rem)"
    >
      {view === 'content-settings' && contentSettingsItem ? (
        <>
          <MenuBackButton onClick={() => showView('menu')} />
          <ContentSettingsPanel
            item={contentSettingsItem}
            onOpen={() => openScreen(contentSettingsItem.screen)}
          />
        </>
      ) : view === 'settings' ? (
        <>
          <MenuBackButton onClick={() => showView('menu')} />
          <SettingsMenuPanel heading={false} />
        </>
      ) : view === 'advisor' ? (
        <>
          <MenuBackButton onClick={() => showView('menu')} />
          <LearningAdvisorPanel
            profile={profile}
            onStart={openScreen}
            onOpenAnalysis={() => showView('analytics')}
          />
        </>
      ) : view === 'analytics' ? (
        <>
          <MenuBackButton onClick={() => showView('menu')} />
          <Suspense fallback={null}>
            <LearningAnalyticsPanel
              learningAnalytics={learningState.learningAnalytics}
              srs={learningState.srs}
              etymologySrs={learningState.etymologySrs}
              kotenSrs={learningState.kotenSrs}
              kotenGrammarSrs={learningState.kotenGrammarSrs}
              kotenCultureSrs={learningState.kotenCultureSrs}
              kotenInterpretationSrs={learningState.kotenInterpretationSrs}
              kanbunVocabSrs={learningState.kanbunVocabSrs}
              kanbunGrammarSrs={learningState.kanbunGrammarSrs}
              kanbunCultureSrs={learningState.kanbunCultureSrs}
              kanbunKundokuSrs={learningState.kanbunKundokuSrs}
              kanbunReadingSrs={learningState.kanbunReadingSrs}
              socialTermSrs={learningState.socialTermSrs}
              scienceTermSrs={learningState.scienceTermSrs}
              skillStats={learningState.skillStats}
              diagnosticHistory={learningState.diagnosticHistory}
              stats={learningState.stats}
              dueCount={dueCount}
              onOpenDiagnostic={() => openScreen('diagnostic')}
              onNavigate={openScreen}
            />
          </Suspense>
        </>
      ) : view === 'reset' ? (
        <>
          <MenuBackButton onClick={() => showView('menu')} />
          <ResetProgressPanel
            selectedGroupIds={resetGroupIds}
            onSelectionChange={setResetGroupIds}
            onBackup={() => showView('backup-reset')}
            onReset={confirmReset}
            onCancel={() => showView('menu')}
            busy={resetStatus === 'syncing'}
          />
        </>
      ) : view === 'reset-complete' ? (
        <ResetCompletePanel
          status={resetStatus}
          resetGroupIds={resetGroupIds}
          onRetry={retryResetCloudSave}
          onHome={() => {
            close()
            goPortal()
          }}
          onMenu={() => showView('menu')}
        />
      ) : view === 'backup-reset' ? (
        <>
          <MenuBackButton onClick={() => showView('reset')} />
          <ProgressBackupPanel
            onContinue={() => showView('reset')}
            continueLabel="保存を終えてリセット確認へ"
          />
        </>
      ) : (
        <AppMenuPanel
          onNavigate={openScreen}
          onAction={showView}
          onOpenContentSettings={openContentSettings}
        />
      )}
    </Sheet>
  )
}

// 既存画面の import 名は互換性のため保ち、
// 新しい画面からはメニューとして参照できる別名も公開する。
export const SettingsMenuButton = SpeechSettingsButton
export const SettingsMenuSheet = SpeechSettingsSheet
