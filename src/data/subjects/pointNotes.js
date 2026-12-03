// 要点に書き足した文と黒塗りの出題箇所を、単元IDで引く（requests/2026-12-03-subject-point-blackout.json）。
import { POINT_NOTES_CIVICS } from './pointNotesCivics.js'
import { POINT_NOTES_GEOGRAPHY } from './pointNotesGeography.js'
import { POINT_NOTES_HISTORY } from './pointNotesHistory.js'
import { POINT_NOTES_SCIENCE1 } from './pointNotesScience1.js'
import { POINT_NOTES_SCIENCE2 } from './pointNotesScience2.js'
import { POINT_NOTES_SCIENCE3 } from './pointNotesScience3.js'

const ALL = Object.freeze({
  ...POINT_NOTES_GEOGRAPHY,
  ...POINT_NOTES_HISTORY,
  ...POINT_NOTES_CIVICS,
  ...POINT_NOTES_SCIENCE1,
  ...POINT_NOTES_SCIENCE2,
  ...POINT_NOTES_SCIENCE3,
})

/** 単元の要点 index（0から）に書き足した文と、本文で隠す語句。 */
export const pointNotesFor = (unitId, index) => ALL[unitId]?.[index] ?? null
export const pointNotesUnitIds = () => Object.keys(ALL)
