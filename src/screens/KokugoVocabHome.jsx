import { useStore } from '../store/useStore.js'
import {
  ContentMenu,
  ContentMenuButton,
  ContentMenuSection,
} from '../components/ContentMenu.jsx'
import { Book, BookOpen, Cards, Lightbulb, Sparkles } from '../components/Icons.jsx'
import { KOKUGO_VOCAB_DOMAINS, kokugoVocabItems } from '../data/kokugo-vocab/index.js'

// 分野ごとのアイコン。並びは KOKUGO_VOCAB_DOMAINS と同じ（漢字の書き・漢字の読み・四字熟語・ことわざ・慣用句・抽象語句）。
const DOMAIN_ICONS = Object.freeze({
  kanjiWrite: Cards,
  kanjiRead: Book,
  yoji: Sparkles,
  kotowaza: BookOpen,
  abstract: Lightbulb,
})

// 国語アプリの「語彙」。5分野から選び、分野のトップ（今日の学習・段ごとの暗記とテスト・一覧）へ進む。
export function KokugoVocabHomeScreen() {
  const navigate = useStore((state) => state.navigate)

  return (
    <ContentMenu eyebrow="国語アプリ" title="語彙" data-kokugo-vocab-home>
      <ContentMenuSection title="分野を選ぶ" data-kokugo-vocab-domains>
        {KOKUGO_VOCAB_DOMAINS.map((domain) => (
          <ContentMenuButton
            key={domain.id}
            icon={DOMAIN_ICONS[domain.id]}
            color={domain.color}
            label={domain.label}
            detail={`${kokugoVocabItems(domain.id).length}${domain.unit}`}
            onClick={() => navigate('kokugoVocab', { domain: domain.id })}
            data-kokugo-vocab-entry={domain.id}
          />
        ))}
      </ContentMenuSection>

      <div className="rounded-2xl border border-teal-100 bg-white p-4 shadow-sm">
        <p className="text-sm font-extrabold text-teal-950">学習の順序</p>
        <p className="mt-1 text-xs font-bold leading-relaxed text-teal-900/65">
          {'どの分野も、中学・高校の2つの段に分けています。高校の段は大学入試までです。'}
          {'暗記で意味と使い方をつかみ、テストで文の中から選べるかを確かめます。'}
        </p>
      </div>
    </ContentMenu>
  )
}
