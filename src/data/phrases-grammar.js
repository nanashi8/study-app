import { GRAMMAR } from './grammar.js'

const normalizeHead = (value = '') => value.trim().toLowerCase()

// 問題の解説が一般論だけの文は、その文でその形になる理由をカードごとに書く。
const SENTENCE_NOTES = {
  gr_auto_2_conjunctive_adverb_001:
    'therefore は「それゆえ」と、前の文を理由として結果をつなぐ接続副詞。証拠が決定的だったから予算を承認した、という関係なので therefore を使う。前にセミコロン、後ろにコンマを置く。',
  gr_exam_eiken_2_comparison_advanced_1_001:
    'No other＋単数名詞＋is as＋もとの形＋as A で「A ほど〜な…はほかにない」を表す。後ろに as the city hall があるので、tall の前にも as を置く。市役所がいちばん高い、と最上級と同じ内容になる。',
  gr_exam_eiken_2_comparison_advanced_2_001:
    'No other＋単数名詞＋動詞＋as＋副詞のもとの形＋as A で「A ほど〜する…はほかにいない」を表す。後ろに as Tom があるので、seriously の前にも as を置く。練習のしかたを比べるので、形容詞 serious ではなく副詞 seriously になる。',
  gr_exam_eiken_2_conjunction_advanced_1_001:
    '文頭の since は「〜なので」と、相手も分かっていそうな理由を先に示す接続詞。傘を忘れたことが、ぬれた理由になっている。「〜以来」の since は、現在完了の文と使うことが多い。',
  gr_exam_eiken_2_conjunction_advanced_2_001:
    '文頭の as は「〜なので」と理由を表す接続詞。最後に出たことが、鍵をかけた理由になっている。because ほど理由を強く言わず、軽く添える言い方。',
  gr_exam_eiken_2_emphasis_1_001:
    '動詞の原形の前に do を置くと、「本当に〜する」と動詞を強める。主語が We で現在のことなので、does・did ではなく do を使う。',
  gr_exam_eiken_2_emphasis_2_001:
    '動詞の原形の前に do を置くと、「本当に〜する」と動詞を強める。妙に聞こえるだろうが、それでも信頼している、と but の後ろを強めている。主語が I なので do を使う。',
  gr_exam_eiken_2_modal_obligation_2_001:
    'be not supposed to＋動詞の原形で「〜してはいけないことになっている」と、規則で禁じられていることを表す。to の後ろなので原形 run を置く。',
  gr_exam_university_1_degree_adverb_001:
    'practically nothing で「ほとんど何も〜ない」を表す。practically は「ほとんど」の意味の副詞で、nothing・no・all などの前に置く。フィルターが役に立たなかった（useless）という内容に合うので nothing を選ぶ。hardly は anything と組み、hardly nothing とは言わない。',
  gr_auto_1_ellipsis_001:
    'If accepted は If it is accepted の it is を省いた形。省けるのは、it が主節の主語 the committee’s proposal と同じだから。主節の動詞は will の後ろなので、原形 affect を置く。',
  gr_auto_1_ellipsis_002:
    'If accepted は If it is accepted の it is を省いた形。省けるのは、it が主節の主語 the research team’s proposal と同じだから。主節の動詞は will の後ろなので、原形 affect を置く。',
  gr_exam_eiken_3_preposition_1_001:
    'by は「〜までに」と、終わらせる期限を表す。返すのは一度で済む動作なので by を使う。「〜までずっと」と続くことを表すなら until を使う。',
  gr_exam_eiken_3_preposition_2_001:
    'across は「〜を横切って」と、一方の側から反対側へ渡る動きを表す。向こう岸（the other side）に着くために川を渡るので across を使う。',
  gr_auto_4_conjunction_001:
    'because は「〜なので」と理由を表す接続詞。雨が激しく降っていたことが、屋内にいた理由になっている。because の後ろには主語＋動詞を置く。',
  gr_exam_eiken_4_pronoun_usage_1_001:
    'やけどをさせた人もやけどをした人も「私」で同じなので、目的語は me ではなく myself にする。burn oneself で「やけどをする」となる。',
  gr_exam_eiken_4_pronoun_usage_2_001:
    '天気を表す文では it を主語に置く。この it は「それ」とは訳さない。時刻・曜日・距離を言うときも同じ it を使う（It is seven o’clock.）。',
  gr_auto_5_wh_001:
    '場所をたずねるときは Where を文の初めに置く。後ろは do you practice と疑問文の語順にする。答えは In the park. のように場所を言う。',
  gr_exam_eiken_5_demonstrative_1_001:
    '近くにある1つの物は this で指す。here（ここに）があり、watch が1つなので This を使う。2つ以上なら These、遠くの1つなら That にする。',
  gr_exam_eiken_5_demonstrative_2_001:
    'this は名詞の前に置いて「この〜」とも使える。bag が1つなので、these ではなく this を使う。this bag で「このかばん」となり、文の主語になっている。',
  gr_exam_eiken_5_imperative_1_001:
    '「〜してください」と頼む命令文は、主語を置かずに動詞の原形で始める。「開ける」の原形は Open。最後に please を付けると、ていねいな頼み方になる。',
  gr_exam_eiken_5_imperative_2_001:
    '「〜しなさい」と言う命令文は、主語を置かずに動詞の原形で始める。「洗う」の原形は Wash。「〜してはいけません」と言うときは Don’t wash のように Don’t を前に置く。',
  gr_exam_eiken_pre2_conjunction_1_001:
    'while は「〜している間に」と、2つのことが同じ時に起きていることを表す接続詞。後ろには was cooking のような進行形をよく置く。during は前置詞なので、後ろに主語＋動詞を置けない。',
  gr_exam_eiken_pre2_conjunction_2_001:
    'before は「〜する前に」と順番を表す接続詞。かばんを確認するのが先、出発するのがあとなので before を使う。後ろには主語＋動詞（he leaves）を置く。',
  gr_exam_eiken_pre2_preposition_1_001:
    'despite は「〜にもかかわらず」を表す前置詞で、後ろには名詞のまとまり（the sudden noise outside）を直接置く。同じ意味の although は接続詞なので、後ろに主語＋動詞が要る。',
  gr_exam_eiken_pre2_preposition_2_001:
    'by は「〜までに」と、終わらせる期限を表す。finish（終える）は一度で済む動作なので by を使う。「〜までずっと」と続くことを表すなら until を使う。',
  gr_exam_eiken_pre2_pronoun_usage_1_001:
    'one は前に出た名詞と同じ種類の別の1つを指し、ここでは a bigger cap のこと。今持っている帽子そのものではないので、it は使えない。',
  gr_exam_eiken_pre2_pronoun_usage_2_001:
    'one は前に出た名詞と同じ種類の別の1つを指し、ここでは a new phone case のこと。壊れたケースそのものではないので、it は使えない。',
  gr_pre2_prep_3:
    'until は「〜までずっと」と、続く動作の終わりを表す。待つことが戻るまで続くので until を使う。ここでは後ろに I come back と主語＋動詞が続く接続詞で、名詞を置けば前置詞になる（until noon）。',
  gr_exam_university_pre1_compound_relative_1_001:
    'whatever は「〜するものは何でも」という名詞のまとまりを作り、ここでは order の目的語になっている。whatever you like で「あなたが好きなものは何でも」。anything that you like に言いかえられる。',
  gr_exam_university_pre1_compound_relative_2_001:
    'whatever は「〜するものは何でも」という名詞のまとまりを作り、ここでは bring の目的語になっている。whatever we needed で「私たちが必要とするものは何でも」。anything that we needed に言いかえられる。',
  gr_exam_university_pre1_noun_clause_1_001:
    'that の後ろが、The assumption（想定）の中身を「〜という」と説明している（同格の that）。remote work increases productivity は主語も目的語もそろった文なので、which や what は使わない。文の動詞は is questioned。',
  gr_exam_university_pre1_noun_clause_2_001:
    'that の後ろが、The claim（主張）の中身を「〜という」と説明している（同格の that）。the bridge could withstand an earthquake は主語も目的語もそろった文なので、which や what は使わない。文の動詞は was confirmed。',
  gr_auto_pre1_absolute_participle_001:
    'There being no objections は As there were no objections（反対がなかったので）を分詞構文にした形。主節の主語 the committee と違うので there を残す。空所は主節の動詞で、yesterday があるので過去形 revised を置く。',
  gr_auto_pre1_absolute_participle_002:
    'There being no objections は As there were no objections（反対がなかったので）を分詞構文にした形。主節の主語 the research team と違うので there を残す。空所は主節の動詞で、yesterday があるので過去形 verified を置く。',
  gr_auto_pre1_with_001:
    'with＋名詞＋-ing 形で「…が〜している状態で」と、同時に起きていることを添える。議論が続いているので continuing となる。空所は主節の動詞で、yesterday があるので過去形 revised を置く。',
  gr_exam_eiken_2_past_perfect_progressive_1_001:
    'had been＋-ing 形で「（過去のある時まで）ずっと〜していた」を表す。コンピューターが故障した時までに3時間作業が続いていたので、過去進行形ではなく had been working を使う。',
}

const sentenceNote = (item) => SENTENCE_NOTES[item.id] ?? item.explain

const grammarFormation = (item) =>
  `この文の学習ポイントは「${item.topic}」です。問題文「${item.q}」の空所には「${item.answer}」が入ります。${sentenceNote(item)}`

const groupedByPattern = (items) => {
  const groups = new Map()
  for (const item of items) {
    const pattern = item.variationGroup ?? item.pattern ?? `${item.level}:${item.topic}`
    if (!groups.has(pattern)) groups.set(pattern, [])
    groups.get(pattern).push(item)
  }
  return [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right, 'en'))
    .map(([, rows]) => rows)
}

// 同じ文法パターンの第1問だけで埋めず、パターン間を巡回して構文例を選ぶ。
// 元の文法問題IDをカードIDに含めるため、追加後もSRS履歴が安定する。
const roundRobin = (groups, count, usedHeads) => {
  const selected = []
  for (let round = 0; selected.length < count; round++) {
    let foundAtThisRound = false
    for (const group of groups) {
      const item = group[round]
      if (!item?.sentence?.en || !item.sentence?.ja) continue
      foundAtThisRound = true
      const head = normalizeHead(item.sentence.en)
      if (usedHeads.has(head)) continue
      usedHeads.add(head)
      selected.push(item)
      if (selected.length >= count) break
    }
    if (!foundAtThisRound) break
  }
  return selected
}

export function buildGrammarSyntaxPhrases({ needsByLevel, excludedHeads = [] }) {
  const usedHeads = new Set([...excludedHeads].map(normalizeHead))
  const phrases = []

  for (const [level, count] of Object.entries(needsByLevel)) {
    if (count <= 0) continue
    const candidates = GRAMMAR.filter(
      (item) =>
        item.level === level &&
        item.id &&
        item.sentence?.en &&
        item.sentence?.ja &&
        item.explain,
    )
    const selected = roundRobin(groupedByPattern(candidates), count, usedHeads)
    if (selected.length !== count) {
      throw new Error(`構文カード ${level}級: ${selected.length}/${count}件しか抽出できません`)
    }

    phrases.push(
      ...selected.map((item) => ({
        id: `curr_syn_${item.id}`,
        kind: 'syntax',
        level,
        phrase: item.sentence.en,
        meaning: item.sentence.ja,
        meanings: [item.sentence.ja],
        example: { ...item.sentence },
        origin: grammarFormation(item),
        note: item.explain,
        category: 'grammar-example',
        sourceTopic: item.topic,
        sourcePattern: item.variationGroup ?? item.pattern ?? `${item.level}:${item.topic}`,
        sourceGrammarId: item.id,
        curriculumSupplement: true,
      })),
    )
  }

  return phrases
}
