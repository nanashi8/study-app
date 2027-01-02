import { useEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { QRCodeCanvas } from 'qrcode.react'
import { useStore } from '../store/useStore.js'
import { encodeProgress, selectProgressState } from '../lib/progressCode.js'
import {
  canShareProgressFile,
  downloadProgressFile,
  formatSavedAt,
  loadLastSavedAt,
  rememberSavedAt,
  saveProgressFile,
} from '../lib/progressFile.js'
import { IS_IOS_APP, shareableAppUrl } from '../lib/iosApp.js'
import { Button } from './ui.jsx'
import { Check, Download } from './Icons.jsx'

// QRコードに収まる上限の目安（バイト／英数字混在で安全側）。記録が増えるとすぐ超えるので、QR は補助にする。
export const PROGRESS_QR_MAX = 2800

function ProgressQr({ progressState }) {
  const shareUrl = useMemo(
    () => `${shareableAppUrl()}#code=${encodeProgress(progressState)}`,
    [progressState],
  )
  if (shareUrl.length > PROGRESS_QR_MAX) {
    return (
      <p className="mt-2 text-xs font-bold leading-relaxed text-ink/60" data-progress-qr-too-large>
        {'記録が増えたため、QRコードには入りません。「記録を保存」を使ってください。'}
      </p>
    )
  }
  return (
    <div className="mt-2 flex flex-col items-center gap-2">
      <div className="rounded-xl bg-white p-2">
        <QRCodeCanvas value={shareUrl} size={180} level="L" includeMargin marginSize={2} />
      </div>
      <p className="text-center text-xs font-bold leading-relaxed text-ink/60">
        {'別の端末のカメラで読み取ると、この記録を開けます。'}
      </p>
    </div>
  )
}

export function ProgressBackupPanel({
  progressState,
  onContinue,
  continueLabel = 'スタディアプリ ホームへ戻る',
}) {
  const storedProgress = useStore(useShallow(selectProgressState))
  const full = progressState ?? storedProgress
  const [canShare] = useState(() => !IS_IOS_APP && canShareProgressFile())
  const [result, setResult] = useState('')
  const [savedAt, setSavedAt] = useState(null)
  const [qrOpen, setQrOpen] = useState(false)
  const saving = useRef(false)

  useEffect(() => {
    let active = true
    loadLastSavedAt().then((at) => {
      if (active && at) setSavedAt((current) => current ?? at)
    })
    return () => {
      active = false
    }
  }, [])

  const save = async (write) => {
    if (saving.current) return
    saving.current = true
    setResult('')
    try {
      const outcome = await write(encodeProgress(full))
      if (outcome === 'cancelled') return
      const now = Date.now()
      setSavedAt(now)
      setResult(outcome)
      rememberSavedAt(now)
    } catch {
      setResult('failed')
    } finally {
      saving.current = false
    }
  }

  const done = result && result !== 'failed'
  return (
    <section data-progress-backup-output>
      <h2 className="font-display text-base font-extrabold text-ink">記録の保存</h2>
      <p className="mb-3 mt-1 text-xs font-bold leading-relaxed text-ink/60">
        {'この端末では自動で保存されています。機種変更や別の端末で使うときだけ保存してください。'}
      </p>
      <Button
        full
        variant={done ? 'success' : 'primary'}
        onClick={() => save(saveProgressFile)}
        data-progress-code-file-save
      >
        {done ? <><Check size={18} /> 保存しました</> : <><Download size={18} /> 記録を保存</>}
      </Button>
      {result === 'downloaded' && (
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/60" role="status">
          {'「ダウンロード」の中に入っています。'}
        </p>
      )}
      {result === 'failed' && (
        <p className="mt-2 text-xs font-bold text-rose-500" role="alert">
          {'保存できませんでした。もう一度押してください。'}
        </p>
      )}
      {savedAt && (
        <p className="mt-2 text-center text-xs font-bold text-ink/60" data-progress-last-saved>
          {`最後に保存した日：${formatSavedAt(savedAt)}`}
        </p>
      )}

      <details className="mt-3" onToggle={(event) => setQrOpen(event.currentTarget.open)} data-progress-save-others>
        <summary className="cursor-pointer py-2 text-xs font-extrabold text-ink/60">ほかの保存方法</summary>
        {canShare && (
          <Button full variant="secondary" onClick={() => save(downloadProgressFile)}>
            <Download size={18} /> この端末にダウンロード
          </Button>
        )}
        {qrOpen && <ProgressQr progressState={full} />}
      </details>

      {onContinue && (
        <Button full className="mt-4" variant="secondary" onClick={onContinue}>
          {continueLabel}
        </Button>
      )}
    </section>
  )
}
