import { Button } from './ui.jsx'

// 実力診断を解いている間、いつでも押せる中断のボタン。押すと、そこまでの弱点の画面へ移る。
export function DiagnosticStopButton({ onStop }) {
  return (
    <div className="shrink-0 px-4 pt-2">
      <Button full size="sm" variant="secondary" onClick={onStop} data-diagnostic-stop>
        {'中断して弱点を見る'}
      </Button>
    </div>
  )
}
