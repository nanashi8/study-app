// 語法の「まちがえやすい例」を、英文と、終わりの（…）の説明に分ける。説明があるものは誤りではなく、意味や場面が変わる言い方。
export function splitUsageWrong(wrong = '') {
  const match = wrong.match(/^(.*?)（([^（）]*[ぁ-ん][^（）]*)）$/u)
  return match ? { text: match[1], note: match[2] } : { text: wrong, note: '' }
}
