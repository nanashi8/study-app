// 現代文の答えたあとの解説に出す図解（src/data/gendai/diagrams.js）。
// 本文の語句をそのまま箱に入れて並べ、筆者の主張・結論・気持ちにあたる所は色と印で目立たせる。
// 外枠が狭い（448px）ので、比べる図も2段の横並びにせず、上下に積んで間に言葉を置く。
import { ChevronDown } from './Icons.jsx'
import { cx } from './ui.jsx'

function Quote({ text }) {
  return <span className="block">{text}</span>
}

function Texts({ texts }) {
  return (
    <span className="mt-1 block space-y-1 text-sm font-bold leading-relaxed">
      {texts.map((text) => <Quote key={text} text={text} />)}
    </span>
  )
}

// 箱。claim は筆者の主張などの目立たせる箱、cut は要約・骨組みでけずる具体例の箱。
function Box({ label, texts, claim = false, cut = false, focus = false }) {
  return (
    <div
      className={cx(
        'rounded-xl border-2 px-3 py-2',
        claim
          ? 'border-amber-400 bg-amber-50 text-ink'
          : focus
            ? 'border-sky-400 bg-sky-50 text-ink'
            : cut
              ? 'border-dashed border-slate-300 bg-slate-50 text-ink/45'
              : 'border-slate-200 bg-white text-ink/80',
      )}
      data-gendai-diagram-box={claim ? 'claim' : focus ? 'focus' : cut ? 'cut' : 'plain'}
    >
      <span className={cx('flex flex-wrap items-center gap-1 text-[10px] font-extrabold', claim ? 'text-amber-800' : focus ? 'text-sky-700' : 'text-ink/50')}>
        {claim && <span className="rounded-full bg-amber-400 px-1.5 py-px text-[10px] font-black text-white">要点</span>}
        <span>{label}</span>
      </span>
      <Texts texts={texts} />
    </div>
  )
}

// 箱と箱のあいだの矢印。link があれば矢印に添える。
function Arrow({ link }) {
  return (
    <div className="flex items-center justify-center gap-1 py-0.5 text-sky-700" aria-hidden={link ? undefined : 'true'}>
      <ChevronDown size={16} />
      {link && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold">{link}</span>}
    </div>
  )
}

function Flow({ diagram }) {
  return (
    <div>
      {diagram.boxes.map((box, index) => (
        <div key={`${box.label}-${index}`}>
          {index > 0 && <Arrow link={box.link} />}
          <Box label={box.label} texts={box.texts} claim={box.claim} cut={box.cut} />
        </div>
      ))}
    </div>
  )
}

function Contrast({ diagram }) {
  const [first, second] = diagram.sides
  return (
    <div>
      <Box label={first.label} texts={first.texts} focus={first.focus} claim={first.claim} />
      <div className="flex items-center justify-center gap-1 py-1 text-sky-700">
        <span className="text-base font-black" aria-hidden="true">⇅</span>
        {diagram.link && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold">{diagram.link}</span>}
      </div>
      <Box label={second.label} texts={second.texts} focus={second.focus} claim={second.claim} />
      {diagram.claim && (
        <>
          <Arrow />
          <Box label={diagram.claim.label} texts={diagram.claim.texts} claim />
        </>
      )}
    </div>
  )
}

function Pairs({ diagram }) {
  return (
    <div>
      <ul className="space-y-1.5">
        {diagram.rows.map(([label, value, emphasized], index) => (
          <li
            key={`${label}-${index}`}
            className={cx(
              'flex gap-2 rounded-xl border-2 px-3 py-2',
              emphasized ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white',
            )}
            data-gendai-diagram-box={emphasized ? 'claim' : 'plain'}
          >
            <span className={cx('w-[5.5em] shrink-0 pt-0.5 text-[11px] font-extrabold leading-snug', emphasized ? 'text-amber-800' : 'text-sky-700')}>{label}</span>
            <span className="min-w-0 flex-1 text-ink/85">
              <span className="block space-y-1 text-sm font-bold leading-relaxed">
                {(Array.isArray(value) ? value : [value]).map((text) => <Quote key={text} text={text} />)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {diagram.claim && (
        <>
          <Arrow />
          <Box label={diagram.claim.label} texts={diagram.claim.texts} claim />
        </>
      )}
    </div>
  )
}

export function GendaiDiagram({ diagram, questionId }) {
  if (!diagram) return null
  const Body = diagram.layout === 'contrast' ? Contrast : diagram.layout === 'pairs' ? Pairs : Flow
  return (
    <figure className="rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-200" data-gendai-diagram={questionId} data-gendai-diagram-layout={diagram.layout}>
      <figcaption className="mb-2">
        <span className="block text-[10px] font-extrabold text-sky-700">図解</span>
        <span className="block text-sm font-extrabold text-ink">{diagram.title}</span>
      </figcaption>
      <Body diagram={diagram} />
      {diagram.point && (
        <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold leading-relaxed text-ink/70" data-gendai-diagram-point>
          {diagram.point}
        </p>
      )}
    </figure>
  )
}
