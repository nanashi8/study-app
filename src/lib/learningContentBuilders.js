// 教材の登録表の1件を作る部品（learningContentCore.js・learningContentSubjects.js が使う）。
// quiz は「テストの母数」。1項目に複数問ある教材では questions と domain を渡し、
// 暗記は項目単位・テストは出題単位という別々の数え方で表示する。
export const srsContent = (id, group, label, unit, screen, items, store, quiz = {}) => Object.freeze({
  id,
  group,
  label,
  unit,
  quizUnit: quiz.unit ?? '問',
  screen,
  kind: 'srs',
  items,
  store,
  quizItems: quiz.questions ?? null,
  quizDomain: quiz.domain ?? null,
  hasQuiz: quiz.enabled !== false,
})

// 1項目に複数の問題がある教材は、quizItems に問題の一覧と単位を渡す。テストのない教材は hasQuiz: false。
// quizIdsFor は、一覧の1項目に当たる問題の id（渡さなければ項目と同じ id）。
// reviewingIds は「まだまだ」のように、学んだが理解しきれていない項目（復習中として数える）。
export const completionContent = (
  id,
  group,
  label,
  unit,
  screen,
  items,
  completedIds,
  quizDomain = id,
  { quizItems = null, quizUnit = unit, reviewingIds = null, hasQuiz = true, quizIdsFor = null } = {},
) => Object.freeze({
  id,
  group,
  label,
  unit,
  quizUnit,
  screen,
  kind: 'completion',
  items,
  completedIds,
  reviewingIds,
  quizItems,
  quizDomain,
  hasQuiz,
  quizIdsFor,
})
