import { lazy, Suspense } from 'react'
import { importWithRetry } from '../lib/appRecovery.js'
import { loadDeferredData } from '../lib/deferredData.js'

// 一覧を確認の一覧（NormalLearningRecordList.jsx）は教材の登録表（learningContentCore.js）を使い、
// 多くの教材のデータを読む。画面が静的に読むと、古文単語・社会・理科のホームを開くだけで全部を読んでいたので、
// 一覧を出すときに読む（2026-12-17、起動を軽くするため）。一覧は記録の保存が後から読む処理
// （reviewLearningContent。lib/deferredData.js）を呼ぶので、それも読み終えてから出す。
// 社会・理科のデータ（圧縮後約3.6MB）は、社会・理科の一覧だけが読む（2026-12-22）。
const NormalLearningRecordListBody = lazy(() =>
  Promise.all([importWithRetry(() => import('./NormalLearningRecordList.jsx')), loadDeferredData()])
    .then(([module]) => ({ default: module.NormalLearningRecordList })))

const SubjectRecordListBody = lazy(() =>
  Promise.all([importWithRetry(() => import('./NormalLearningRecordList.jsx')), importWithRetry(() => import('../lib/learningContentSubjects.js')), loadDeferredData()])
    .then(([module]) => ({ default: module.NormalLearningRecordList })))

export function NormalLearningRecordList(props) {
  const Body = /^(social|science)-/.test(props.contentId) ? SubjectRecordListBody : NormalLearningRecordListBody
  return (
    <Suspense fallback={<RecordListLoading />}>
      <Body {...props} />
    </Suspense>
  )
}

// 読み込み中の目印。一覧の中断した場所へ戻す処理（AppShell.jsx）は、これが出ているあいだ待ち続ける。
function RecordListLoading() {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-ink/50" data-record-list-loading>
      <div className="h-5 w-5 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
      <p className="text-xs font-bold">一覧を読み込み中…</p>
    </div>
  )
}
