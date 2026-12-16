// 数を出す箇所の台帳（docs/audits/number-displays.json）を書き直す道具（2026-12-16 依頼 number-display-audit）。
// scripts/checks/number-displays.mjs が拾った箇所に、種類（何の数か・どの数と合うべきか）を規則で付け、
// 人が読んだ判定（verdict・note）は前の台帳から引き継ぐ。新しい箇所は verdict を空にして足すので、読んでから埋める。
// 使い方：node scripts/checks/number-displays-ledger.mjs [--accept-new]（--accept-new は、読み終えた新しい箇所を ok にする）
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { numberDisplaySites } from './number-displays.mjs'

const PATH = new URL('../../docs/audits/number-displays.json', import.meta.url)

export const NUMBER_DISPLAY_KINDS = Object.freeze({
  record: '学習の記録から数える数（覚えた・まだ・学習前、正解・不正解・未回答、今日の復習、取り組んだ数など）。同じ項目を数えるほかの画面と同じ数になり、親は子の合計と一致する（tests/number-displays.test.mjs が全教材で突き合わせる）',
  'data-count': '教材のデータの件数（全N語・N問・N単元など）。画面が並べる項目と同じデータ・同じ関数から数える',
  'session-position': '学習中・テスト中の位置と枚数（N/M・残りN枚のM枚目・N問め）。その回の出題の並びから数える',
  result: 'その回やその長文の結果（正解N/M問・正答率N%・連続N正解）。その回の答えの記録から数える',
  selection: '選んでいる・入れる・消す項目の数（選択中N・N枚を移す）。いま選んでいる項目から数える',
  'list-count': '画面に並べている一覧の件数・残りの件数（該当N件・さらにN件・ほかN語）。並べている配列から数える',
  figure: '図の中の数（目盛り・計算の値・図の説明）。図のデータと式から描く',
  'not-shown': '道具が拾ったが、画面の文字ではない値（位置・幅・鍵・図形の座標など）',
})

const FIGURE_FILE = /components\/(Subject[A-Za-z]*(Diagrams|Figure|Figures|FigureKinds|Parts)|SubjectFigure|Math(Visual|UnitTools|CalcMoves|Work)|math-history\/)/

export function kindFor(site) {
  const text = site.text
  if (/style\.|\.style|px`|toFixed\(2\)|clipId|gridTemplateColumns|key=\{`|d=\{`|viewBox|\bpath\b.*=>|return `M|fill=\{`|points\.join|const common =|const \{ [a-z, ]+\} = |function placeText|const key =|children\.push|return `\$\{activity\}|padStart\(2, '0'\)\}・|Math\.acos|\{ length: /.test(text)) return 'not-shown'
  if (FIGURE_FILE.test(site.file)) return 'figure'
  if (/selected|chosen|Selected|selection|confirmDelete|movedCount|deletedCount|mergeTarget|cardCount|savedIds|ready\.length|candidates\.length|addedCount|updatedCount|skippedCount|replacedCount|categoryCount|status\.room|status\.present|selectedVisible|savedTotal|invalidCount|fullCount|inBookCount/.test(text)) return 'selection'
  if (/index \+ 1|Index \+ 1|ringPosition|ringRemaining|ringProgress|total=\{deck\.length\}|\{i \+ 1|pIndex|cardIndex|position \+ 1|state\.index|answeredCount|answerTokens\.length|\(index \+ 1\) \/|sceneNumber|visualNumber|current\.number|currentIndex|stage\.index|display\.remaining|place\}|remaining\}枚|deck\.length/.test(text)) return 'session-position'
  if (/correctCount|percentage|percent\b|\.score\b|Score|accuracy|rate\b|Rate|streak|correctWords|tally|result\.correct|result\.total|row\.correct|skill\.correct|strength\.correct|weakest\.correct|\.scored|unknownCount|weakIds|missedIds|retryIds|reviewNowCount|advancedCount|newlyMasteredCount|today\.goal|Object\.keys\(answers\)|\{correct\}|correct\}\/|score\}|session\.total|wrongIds|bond\.points|\.points\b/.test(text)) return 'result'
  if (/status|Status|\bdue\b|Due|due\}|learned|Learned|progress\.|Progress|counts\.|Counts|\.engaged|engaged|summary\.|dueItems|review\.|mastered|seen\b|unlocked|Unlocked|done\}|\.done|\bdone\b|readingsDone|studied|attempts|savedWordCount|savedGrammarCount|savedRefs|savedCounts|understood|solved|completion|history\.length|track\.correct|stepTotals|sDone|doneSum|itemCount|skillCount|unlockedCount|totalSceneCount|nextWords|referenceCounts|partCounts|studiedCount|diagnostic\.|answered/.test(text)) return 'record'
  if (/[A-Z][A-Z0-9_]{2,}(\.length|\[|\.cards|\.total|\.bundles|\.words|\.syntax|\.idiom|\.vocab|\.koten)|ETYMOLOGY_SUMMARY|PHRASE_COUNTS|KOKUGO_DICTIONARY_COUNTS|NOTEBOOK_|LIMITS|_LIMIT|MATH_CALC_PER_UNIT|DRAGON_VEIN_TARGET|DICE_MAX|RECAPTURE_ROUNDS/.test(text)) return 'data-count'
  if (/filtered|visible|shown|remainingRows|listed|others\.length - |\.length - |さらに|残り|ほか|該当|LoadMore|PAGE|count=\{/.test(text)) return 'list-count'
  return 'data-count'
}

export function rebuildLedger({ acceptNew = false } = {}) {
  const previous = existsSync(PATH) ? JSON.parse(readFileSync(PATH, 'utf8')) : { sites: [] }
  const before = new Map((previous.sites ?? []).map((site) => [site.id, site]))
  const sites = numberDisplaySites().map((site) => {
    const old = before.get(site.id)
    const verdict = old?.verdict || (acceptNew ? 'ok' : '')
    return {
      id: site.id,
      file: site.file,
      line: site.line,
      kind: old?.kindOverride ?? kindFor(site),
      ...(old?.kindOverride ? { kindOverride: old.kindOverride } : {}),
      verdict,
      ...(old?.note ? { note: old.note } : {}),
      text: site.text,
    }
  })
  const ledger = {
    request: 'requests/2026-12-16-number-display-audit.json',
    tool: 'scripts/checks/number-displays.mjs（拾う）・scripts/checks/number-displays-ledger.mjs（台帳を書き直す）',
    kinds: NUMBER_DISPLAY_KINDS,
    fixes: previous.fixes ?? [],
    counts: Object.fromEntries(Object.keys(NUMBER_DISPLAY_KINDS).map((kind) => [kind, sites.filter((site) => site.kind === kind).length])),
    sites,
  }
  writeFileSync(PATH, `${JSON.stringify(ledger, null, 1)}\n`)
  return ledger
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ledger = rebuildLedger({ acceptNew: process.argv.includes('--accept-new') })
  const unread = ledger.sites.filter((site) => !site.verdict)
  console.log(`${ledger.sites.length}か所（${Object.entries(ledger.counts).map(([kind, count]) => `${kind} ${count}`).join('・')}）。判定なし ${unread.length}か所`)
}
