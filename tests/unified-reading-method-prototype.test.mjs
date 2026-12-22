// 現代文と英語の長文に同じ読み方を使う試作（docs/unified-reading-method-prototype.html）。
// 2026-12-22 に、利用者の7つの段階に一文の構造の段階を足した8つの段階を骨組みにし、現代文35件・英語30件を共通のルールにまとめて段階ごとに載せた。
// 全ルールを1件残らずまとめていること、段階の名前と説明が利用者の言葉のままであること、教える言葉がそろっていることを確かめる。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GENDAI_RULES } from '../src/data/gendai/rules.js';
import { READING_RULES } from '../src/data/reading-rules.js';

const html = fs.readFileSync(new URL('../docs/unified-reading-method-prototype.html', import.meta.url), 'utf8');
const json = (id) => JSON.parse(html.match(new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`))[1]);
const data = json('map-data');
const order = json('rule-order');
const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
const taught = body + data.rules.map((r) => `${r.title}\n${r.short}`).join('\n');

// 利用者が書いた段階の名前と説明（2026-12-22 の依頼の原文）。
const STAGES = [
  ['タイトル・導入文・注釈・設問を確認', '読解問題は言語と言語による論理展開が異なるだけで、文章による情報処理能力を問われていることは同じである。'],
  // 段階2は、利用者の指示「英語の一文の構造を読むルールは、段階として足しなさい」で足した段階（名前と説明はこちらで書いた）。
  ['一文の構造を捉える', '長い一文では、主語と述語を先に捉え、説明の語句がどの語にかかるかを確かめる。'],
  ['主張を捉える', '評論ならば主張・具体例・たとえ・対比を見分け、言い換えて繰り返された主張の重ね合わされた部分を捉える。'],
  ['つながりを追う', '接続語・指示語・筆者独自の言葉から、文と文のつながりを確かめる。'],
  ['気持ちを追う', '小説・随筆では、動作・せりふ・景色から、小説ならば登場人物の気持ちとその変化を捉える。随筆ならば筆者の気持ちとその変化を捉える。'],
  ['資料と結びつける', '複数の文章・ノート・話し合い・図表・実用的な文章を、本文の対応する所と結びつけて読む。'],
  ['根拠で選ぶ', '選択肢を本文と照らし、合わない部分のある選択肢を外して選ぶ。'],
  ['設問の条件に従って答える', '説明・記述・要約の問題で、本文の要素を集めて条件どおりにまとめる。'],
];

test('8つの段階の名前と説明は、利用者の言葉のまま（段階2は足した段階）', () => {
  STAGES.forEach(([name, desc], i) => {
    const n = i + 1;
    const m = html.match(new RegExp(`<h2 data-stage="${n}"><small>段階${n}</small>([^<]*)</h2>\\s*<p class="desc">([^<]*)</p>\\s*<div class="rules" data-for="${n}"></div>`));
    assert.ok(m, `段階${n} の見出し・説明・ルールの欄がある`);
    assert.equal(m[1], name);
    assert.equal(m[2], desc);
    assert.equal(data.stages[n], `段階${n} ${name}`);
  });
});

test('現代文35件・英語30件の全ルールが、共通のルールのどれか1つにまとまる', () => {
  assert.deepEqual(order.ja, GENDAI_RULES.map((r) => r.id), '現代文のルールの並びが今のルールと同じ');
  assert.deepEqual(order.en, READING_RULES.map((r) => r.id), '英語のルールの並びが今のルールと同じ');
  assert.deepEqual(data.rules.flatMap((r) => r.ja).sort(), order.ja.slice().sort(), '現代文の全件が1回ずつ');
  assert.deepEqual(data.rules.flatMap((r) => r.en).sort(), order.en.slice().sort(), '英語の全件が1回ずつ');
  for (const r of data.rules) {
    assert.ok(r.title && r.short, '名前と要点がある');
    assert.ok(Object.hasOwn(data.stages, r.stage), `段階 ${r.stage} がある`);
    assert.ok(r.ja.length + r.en.length > 0, `${r.title} に元のルールがある`);
  }
  for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) assert.ok(data.rules.some((r) => r.stage === n), `段階${n} に共通のルールがある`);
  // 現代文のルールは、今のアプリの段階のままの段階に入る（元の構造を残す）。
  const phaseStep = { stance: '1', structure: '3', links: '4', feelings: '5', materials: '6', choose: '7', write: '8' };
  assert.equal(data.rules.filter((r) => r.stage === '2').flatMap((r) => r.en).length, 16, '一文の構造を読む英語のルール16件は段階2');
  assert.deepEqual(Object.keys(data.stages), ['1', '2', '3', '4', '5', '6', '7', '8'], '段階の外を作らない');
  for (const rule of GENDAI_RULES) {
    assert.equal(data.rules.find((r) => r.ja.includes(rule.id)).stage, phaseStep[rule.phase], `${rule.id} の段階`);
  }
});

test('実例のマークは今のマークだけで、現代文と英語に同じ種類が同じ数だけ付く', () => {
  const passages = ['ja', 'en'].map((lang) => html.match(new RegExp(`<table class="read" data-passage="${lang}">([\\s\\S]*?)</table>`))[1]);
  const counts = passages.map((p) => {
    const glyphs = [...p.matchAll(/<rt>([^<]+)<\/rt>/g)].map((m) => m[1]);
    for (const g of glyphs) assert.ok(['▷◁', '▷', '◁', '⬜︎', '◯'].includes(g), `今のマークにない図形 ${g}`);
    return glyphs.slice().sort().join(' ');
  });
  assert.equal(counts[0], counts[1]);
  assert.equal(counts[0].split(' ').length, 5, '5種類の図形を1つずつ使う');
  for (const p of passages) {
    assert.equal((p.match(/<tr data-s/g) ?? []).length, 8, '8文');
    assert.ok(/<tr data-s class="core"/.test(p), '主張の文がある');
    assert.ok(/class="ref"/.test(p), '指示語の二重線がある');
  }
});

// 2026-12-20「読む前に設問の内容を確認して探すなどというのは通常の人間には無理です」。段階1の設問は数と形の確認だけ。
test('設問の中身を覚えて探しながら読むことを教えない', () => {
  assert.match(body, /設問は、<b>数と形を確認するだけ<\/b>/);
  assert.match(body, /設問の中身を覚えて、本文で探しながら読むことはしません/);
});

// 2026-12-22「印ではなくマーク」「マークは読解のための独自の道具にすぎない」「表現の揺れ（表記の揺れ）に注意しなさい」。
test('教える言葉をそろえる（同じものを別の言い方で呼ばない）', () => {
  const text = taught.replaceAll('矢印', '');
  const banned = [
    [/印/, 'マーク'], [/言いたいこと/, '主張'], [/題名/, 'タイトル'], [/リード文/, '導入文'],
    [/つなぐ言葉|つなぎの語|つなぎの言葉/, '接続語'], [/指す言葉|指し示す/, '指示語'], [/書き手|作者/, '筆者'],
    [/つかむ|つかみ|つかめ|とらえ/, '捉える'], [/心情/, '気持ち'], [/(?<!登場)人物の気持ち/, '登場人物の気持ち'],
    [/問い(?!合)/, '設問'], [/例を出す|実例を出す/, '具体例'], [/くり返/, '繰り返す'], [/比喩/, 'たとえ'],
    [/言いかえ|言い替え/, '言い換え'], [/言い過ぎ/, '言いすぎ'],
  ];
  for (const [re, use] of banned) assert.doesNotMatch(text, re, `「${use}」にそろえる`);
  assert.match(body, /マークは、読解のための道具です/);
  assert.doesNotMatch(html.match(/<title>([^<]*)<\/title>/)[1], /マーク/, '題はマークではなく読解の段階');
});
