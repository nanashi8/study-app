import { useStore } from '../store/useStore.js'
import { ScreenHeader } from '../components/AppShell.jsx'
import { Button } from '../components/ui.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import { GendaiPrepGuide } from '../components/GendaiReadingParts.jsx'
import { GENDAI_KINDS, gendaiTotalCharCount, getGendaiPassage } from '../data/gendai/index.js'
import { GENDAI_COLOR } from './GendaiHome.jsx'

// 現代文の読解の要点（requests/2026-12-18-gendai-reading-structure.json）。英語の長文の読解の要点と同じく、本文1本（params.passageId）の
// これから読み始める人のための道具の場所：読む前に決めること・読み方の型・段落のまとまりの分け方・この本文の問題で使う読解ルール
// （図で確認つき）・記号と印の見方。本文の中身（主張・結末・答え・本文の文）は出さない。入口は一覧のカードの［要点の確認］。
export function GendaiKeyPointsScreen() {
  const passageId = useStore((state) => state.params.passageId)
  const navigate = useStore((state) => state.navigate)
  const passage = getGendaiPassage(passageId)
  if (!passage) {
    return (
      <div className="pb-6">
        <ScreenHeader title="読解の要点" color={GENDAI_COLOR} />
        <p className="px-4 pt-6 text-sm font-bold text-ink/60">{'この本文の要点は見つかりませんでした。'}</p>
      </div>
    )
  }
  const read = () => navigate('gendaiLesson', { passageId: passage.id })
  return (
    <div className="pb-6" data-gendai-key-points={passage.id}>
      <ScreenHeader
        title={passage.title}
        subtitle={`読解の要点・${GENDAI_KINDS[passage.kind]}・${gendaiTotalCharCount(passage).toLocaleString('ja-JP')}字`}
        color={GENDAI_COLOR}
      />
      <div className="space-y-3 px-4 pt-3">
        <GendaiPrepGuide passage={passage} onOpenRules={() => navigate('gendaiRules', { course: passage.course })} />
        <Button full size="lg" onClick={read} data-gendai-key-points-read aria-label={`${passage.title}の本文を読む`}>
          {'この本文を読む'} <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
