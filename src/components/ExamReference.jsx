// 作りを参考にした入試の名前〔参考：◯◯〕（requests/2026-12-26-copyright-and-exam-credit.json）。
// 学校・都道府県・試験の名前の記録がある問題だけに出し、ない問題では何も出さない。年度・大問は出さない。
export function ExamReference({ name, className = 'mt-2' }) {
  if (!name) return null
  return <p className={`text-[11px] font-bold leading-relaxed text-ink/50 ${className}`} data-exam-reference={name}>{`〔参考：${name}〕`}</p>
}
