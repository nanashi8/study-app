// 要点に書き足した文と黒塗りの出題箇所を、単元IDで引く（requests/2026-12-03-subject-point-blackout.json）。
import { POINT_NOTES_CIVICS } from './pointNotesCivics.js'
import { POINT_NOTES_GEOGRAPHY } from './pointNotesGeography.js'
import { POINT_NOTES_HISTORY } from './pointNotesHistory.js'
import { POINT_NOTES_SCIENCE1 } from './pointNotesScience1.js'
import { POINT_NOTES_SCIENCE2 } from './pointNotesScience2.js'
import { POINT_NOTES_SCIENCE3 } from './pointNotesScience3.js'
import { POINT_NOTES_GEO_SOGO } from './pointNotesGeoSogo.js'
import { POINT_NOTES_HIS_SOGO } from './pointNotesHisSogo.js'
import { POINT_NOTES_GEO_TANKYU } from './pointNotesGeoTankyu.js'
import { POINT_NOTES_JHS_TANKYU } from './pointNotesJhsTankyu.js'
import { POINT_NOTES_PHYSICS } from './pointNotesPhysics.js'
import { POINT_NOTES_CHEMISTRY } from './pointNotesChemistry.js'

const ALL = Object.freeze({
  ...POINT_NOTES_GEOGRAPHY,
  ...POINT_NOTES_HISTORY,
  ...POINT_NOTES_CIVICS,
  ...POINT_NOTES_SCIENCE1,
  ...POINT_NOTES_SCIENCE2,
  ...POINT_NOTES_SCIENCE3,
  // 高校の社会4冊（requests/2026-12-04-high-school-common-test-100.json）。
  ...POINT_NOTES_GEO_SOGO,
  ...POINT_NOTES_HIS_SOGO,
  ...POINT_NOTES_GEO_TANKYU,
  ...POINT_NOTES_JHS_TANKYU,
  // 高校の物理・化学の、共通テストの範囲を網羅するように書き足した文（requests/2026-12-04-high-school-common-test-expand.json）。
  ...POINT_NOTES_PHYSICS,
  ...POINT_NOTES_CHEMISTRY,
})

/** 単元の要点 index（0から）に書き足した文と、本文で隠す語句。 */
export const pointNotesFor = (unitId, index) => ALL[unitId]?.[index] ?? null
export const pointNotesUnitIds = () => Object.keys(ALL)
