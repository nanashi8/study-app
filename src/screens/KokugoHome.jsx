import { useStore } from '../store/useStore.js'
import {
  ContentMenu,
  ContentMenuButton,
  ContentMenuSection,
} from '../components/ContentMenu.jsx'
import { BookOpen, Scroll, Book, Cards } from '../components/Icons.jsx'

// 国語アプリの中に置く4つ。並びは 現代文・古文・漢文（2026-12-08 の依頼）と、語彙（漢字・四字熟語・ことわざ・抽象語句、2026-12-11 の依頼）。
// それぞれのホームは今までの画面をそのまま使う。
export const KOKUGO_SECTIONS = Object.freeze([
  Object.freeze({ id: 'gendai', label: '現代文', screen: 'gendaiHome', color: '#0369a1', icon: BookOpen }),
  Object.freeze({ id: 'koten', label: '古文', screen: 'kotenList', color: '#d97706', icon: Scroll }),
  Object.freeze({ id: 'kanbun', label: '漢文', screen: 'kanbunHome', color: '#be123c', icon: Book }),
  Object.freeze({ id: 'vocab', label: '語彙', screen: 'kokugoVocabHome', color: '#0f766e', icon: Cards }),
])

// 国語アプリのホーム。英語アプリのホームと同じく、学ぶ内容を選ぶだけの画面にする。
export function KokugoHomeScreen() {
  const navigate = useStore((state) => state.navigate)

  return (
    <ContentMenu title="国語アプリ" data-kokugo-home-menu>
      <ContentMenuSection title="現代文・古文・漢文・語彙を選ぶ" data-kokugo-section-group>
        {KOKUGO_SECTIONS.map((section) => (
          <ContentMenuButton
            key={section.id}
            icon={section.icon}
            color={section.color}
            label={section.label}
            onClick={() => navigate(section.screen)}
            data-kokugo-entry={section.id}
          />
        ))}
      </ContentMenuSection>
    </ContentMenu>
  )
}
