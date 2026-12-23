// 全教材の全項目を、暗記とテストの両方で学んだときの最大の記録を作る（tests/study-save-quota-browser.test.mjs が使う）。
// requests/2026-10-07-study-save-quota.json の capacity-all-content。
//
// 記録はストアの本物の操作で書く。暗記・テストで記録する教材（kind: 'srs'）は、1項目を暗記5回・テスト5回答えた記録
// （覚えた・まだ・正解・不正解をまぜる。○×の控えは5件までなので、これより多く答えても大きくならない）を作り、
// 同じ形の記録を全項目に置く（1項目ずつ操作を流すと、記録の写しが項目数の2乗になって終わらない）。
// 読了・完了で記録する教材（kind: 'completion'）は、全項目と全問題をそれぞれの操作で記録する。
import { LEARNING_CONTENTS } from '../src/lib/learningContentProgress.js'
import { selectProgressState } from '../src/lib/progressCode.js'
import { SUBJECTS } from '../src/data/subjects/meta.js'
import { useStore } from '../src/store/useStore.js'
import { CONVERSATION_SIDES } from '../src/data/conversation/sides.js'
import { finishSession, openScenes, startScene, startSide, startVisit, visitablePeople } from '../src/lib/conversationStory.js'
import { emptyConversationStay } from '../src/lib/conversationStoryState.js'
import { play } from './conversation-story-play.mjs'

const MEMORY_RESULTS = ['remembered', 'forgot', 'remembered', 'remembered', 'forgot']
const TEST_RESULTS = ['correct', 'wrong', 'correct', 'wrong', 'correct']

function fullSrsEntry(store) {
  const probe = '__save-quota-probe__'
  for (let index = 0; index < 5; index += 1) {
    store.getState().review(probe, MEMORY_RESULTS[index], 'vocab')
    store.getState().review(probe, TEST_RESULTS[index], 'vocab')
  }
  const entry = store.getState().srs[probe]
  const { [probe]: _removed, ...rest } = store.getState().srs
  store.setState({ srs: rest })
  return entry
}

/**
 * 会話表現の滞在を最後まで終えた、いちばん大きい記録。全部の問題をまちがえて言い直しを待つ問題をいちばん多くし、
 * 気持ちの選択は3つの言い方を全部選び、仲が深まると開く場面も全部終え、会える人の全員に会いに行く。
 */
function finishedConversationStay(stayId) {
  let stay = emptyConversationStay()
  const finish = (session, pick) => { stay = finishSession(stay, play(session, 'miss', pick)).stay }
  for (let [next] = openScenes(stayId, stay); next; [next] = openScenes(stayId, stay)) {
    for (const pick of [0, 1, 2]) finish(startScene(stayId, stay, next.id), pick)
  }
  for (const side of CONVERSATION_SIDES.filter((row) => row.stay === stayId)) {
    for (const pick of [0, 1, 2]) finish(startSide(stayId, side.id), pick)
  }
  for (const { person } of visitablePeople(stayId, stay)) finish(startVisit(stayId, stay, person))
  return stay
}

/**
 * 最大の記録（保存する全欄）と、数えた項目数を返す。
 * 時刻は項目ごとにずらし、同じ文字の並びばかりにならないようにする。
 */
export function buildFullLearningState() {
  const store = useStore
  store.getState().resetProgress?.()
  const template = fullSrsEntry(store)
  const srsFields = {}
  let itemCount = 0
  const counts = {}
  for (const content of LEARNING_CONTENTS) {
    counts[content.id] = content.items.length
    itemCount += content.items.length
    if (content.kind !== 'srs') continue
    const field = (srsFields[content.store] ??= { ...(store.getState()[content.store] ?? {}) })
    content.items.forEach((item, index) => {
      const shift = (index % 997) * 61_000
      field[item.id] = {
        ...template,
        lastAt: template.lastAt - shift,
        firstAt: template.firstAt - shift * 3,
        memory: { ...template.memory, lastAt: template.memory.lastAt - shift },
        test: { ...template.test, lastAt: template.test.lastAt - shift },
      }
    })
  }
  store.setState(srsFields)

  const state = () => store.getState()
  for (const content of LEARNING_CONTENTS) {
    if (content.kind !== 'completion') continue
    for (const item of content.items) {
      if (content.id === 'reading' || content.id === 'basic-reading') state().markReadingDone(item.id)
      else if (content.id === 'literature') state().markLiteratureDone(item.id)
      else if (content.id === 'writing') {
        state().recordWritingCompletion({
          exerciseId: item.id,
          text: 'I think that studying English every day is important because it helps me understand the world.',
          mode: 'guide',
          wordCount: 18,
          grammarIds: [],
        })
      } else if (content.id === 'math') state().markMathDone(item.id)
      else if (content.id === 'math-history') state().recordMathStory(item.id, 'understood')
      else if (content.id === 'math-exam') state().recordMathExamAttempt(item.id, 'solved', 240)
      else {
        const subject = Object.keys(SUBJECTS).find((key) => SUBJECTS[key].practiceDomain === content.id)
        if (subject) state().recordSubjectPractice(subject, item.id, 'correct', 45)
      }
    }
    if (content.quizDomain && content.quizItems) {
      for (const question of content.quizItems) state().recordContentQuizResult(content.quizDomain, question.id, 1, 1)
    }
  }
  state().setConversationStory(() => ({ stays: { first: finishedConversationStay('first'), second: finishedConversationStay('second') } }))
  return { state: selectProgressState(state()), itemCount, counts }
}
