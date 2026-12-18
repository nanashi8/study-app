// 読解の要点のページに載せる、読み方の中身（requests/2026-12-18-reading-key-points-guides.json）。
// 長文の①準備の段と同じ作りで、テーマの読み方・この本文で使う読解ルール・④文型の記号（図形）の見方を長文1本ごとに集める。
// ①準備の段と同じ関数から作るので、準備と要点のページで中身が食い違わない。
import { getPassage } from '../data/passages.js'
import { getBasicReadingPassage } from '../data/basic-reading/index.js'
import { basicReadingApproach } from '../data/basic-reading/approaches.js'
import { getLiteratureWork } from '../data/public-domain-literature.js'
import { literatureParagraphs, literatureSentences } from '../data/literature-sentences.js'
import { getReadingRulePhase, readingApproachForPassage, readingRulesForPassage } from '../data/reading-rules.js'
import { readingPrepRulesForPassage } from './readingPrepRules.js'
import { analyzeReadingSentence } from './reading-grammar.js'
import { analyzeBasicReadingSentence, basicReadingPassageRules } from './basicReadingSentence.js'
import { analyzeLiteratureSentence } from './literature-sentence-analysis.js'
import { markGuideForText } from './markGuide.js'
import { getReadingKeyPointItem } from './readingKeyPoints.js'

// ルールを段（読む前・読みながら など）ごとにまとめる。uses は { rule, lesson, sentences }。
function groupByPhase(uses) {
  return uses.reduce((groups, use) => {
    const last = groups.at(-1)
    if (last?.phase.id === use.rule.phase) last.uses.push(use)
    else groups.push({ phase: getReadingRulePhase(use.rule.phase), uses: [use] })
    return groups
  }, [])
}

const approachOf = (approach) => (approach ? { title: approach.title, summary: approach.summary, steps: approach.steps } : null)

function passageGuides(passage) {
  return {
    approach: approachOf(readingApproachForPassage(passage)),
    ruleNote: '本文の文と設問で出てくるルールです。必要なものだけ開いて確認できます。',
    uses: readingPrepRulesForPassage(passage).map(({ rule }) => ({ rule, lesson: false, sentences: [] })),
    markGuide: markGuideForText(passage.id, passage.sentences.map((sentence) => ({
      en: sentence.en,
      ja: sentence.ja,
      paragraphStart: sentence.paragraphStart,
      markup: analyzeReadingSentence(sentence).structure?.markup,
    }))),
  }
}

function basicGuides(passage) {
  return {
    approach: approachOf(basicReadingApproach(passage)),
    ruleNote: '本文の文で出てくるルールです。「問題で学ぶ」のルールは、本文のあとの問題で使います。',
    uses: basicReadingPassageRules(passage),
    markGuide: markGuideForText(passage.id, passage.sentences.map((sentence, index) => ({
      en: sentence.en,
      ja: sentence.ja,
      paragraphStart: sentence.paragraphStart,
      markup: analyzeBasicReadingSentence(passage, index)?.structure?.markup,
    }))),
  }
}

// 名作の英語は、作品の①準備と同じく先に使うルール4件（LiteratureReader.jsx と同じ選び方）。テーマの読み方はない。
function literatureGuides(work) {
  const sentences = literatureSentences(work)
  const starts = new Set(literatureParagraphs(work).map((paragraph) => paragraph.sentences[0]?.index))
  const rules = readingRulesForPassage({
    sentences: sentences.map((sentence) => ({ en: sentence.en, paragraphStart: sentence.paragraphStart })),
  }, 4)
  return {
    approach: null,
    ruleNote: 'この作品を読むときに先に使うルールです。',
    uses: rules.map((rule) => ({ rule, lesson: false, sentences: [] })),
    markGuide: markGuideForText(work.id, sentences.map((sentence, index) => ({
      en: sentence.en,
      ja: sentence.ja,
      paragraphStart: starts.has(index),
      markup: analyzeLiteratureSentence(sentence)?.structure?.markup,
    }))),
  }
}

/**
 * 長文1本の読み方の中身。
 * approach … テーマの読み方 { title, summary, steps }（名作の英語はない）
 * ruleNote … 読解ルールの欄の説明
 * ruleGroups … 段ごとの [{ phase, uses: [{ rule, lesson, sentences }] }]（lesson は基礎長文の「問題で学ぶ」、sentences は出てくる文の番号）
 * ruleCount … ルールの数
 * markGuide … ④文型の記号の見方（markGuideForText の返り値）
 */
export function readingKeyPointGuidesFor(id) {
  const item = getReadingKeyPointItem(id)
  if (!item) return null
  const guides = item.group === 'passage'
    ? passageGuides(getPassage(id))
    : item.group === 'basic'
      ? basicGuides(getBasicReadingPassage(id))
      : literatureGuides(getLiteratureWork(id))
  return {
    approach: guides.approach,
    ruleNote: guides.ruleNote,
    ruleGroups: groupByPhase(guides.uses),
    ruleCount: guides.uses.length,
    markGuide: guides.markGuide,
  }
}
