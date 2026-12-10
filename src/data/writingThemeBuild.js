// テーマ別英作文の課題を組み立てる小さな道具。データのファイル（writing-themes-*.js）が使う。

// 候補。key＝選ぶ語句（seg の中にある）、ja＝その区切りで書く内容、seg＝並べ替える区切り、
// grammarId＝並べ終えたあとに見せる文法、tip＝この区切りのポイント、next＝次の node（null で終わり）、
// alt＝同じカードでできる別の正しい語順。
export const option = (key, ja, seg, grammarId, tip, next, alt = []) => ({
  key,
  ja,
  seg,
  grammarId,
  tip,
  next,
  alt,
})

// 選ぶところ。role＝文章の中の役割（答え・理由など）、prompt＝何を選ぶかの問い。
export const node = (role, prompt, options) => ({ role, prompt, options })

export const theme = (data) => {
  const nodes = Object.fromEntries(
    Object.entries(data.nodes).map(([nodeId, item]) => [
      nodeId,
      {
        ...item,
        id: nodeId,
        options: item.options.map((choice, index) => ({
          ...choice,
          id: `${nodeId}.${String.fromCharCode(97 + index)}`,
        })),
      },
    ]),
  )
  return { ...data, nodes }
}
