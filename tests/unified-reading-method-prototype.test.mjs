// 現代文と英語の長文に同じ読み方を使う試作（docs/unified-reading-method-prototype.html、2026-12-20 の依頼）。
// 12-22 に、中高生に講師が話す順番へ作り直した（「印」をやめて「マーク」、マークは道具として後ろに置く）。
// 今のルール（現代文・英語）を1件残らず割り当てていること、実例のマークが今のマークだけであることを確かめる。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GENDAI_RULES } from '../src/data/gendai/rules.js';
import { READING_RULES } from '../src/data/reading-rules.js';

const html = fs.readFileSync(new URL('../docs/unified-reading-method-prototype.html', import.meta.url), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="map-data">([\s\S]*?)<\/script>/)[1]);
const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');

test('現代文と英語の全ルールが、読み方のどこか1つに入る', () => {
  const hands = Object.keys(data.hands);
  assert.deepEqual(hands, ['1', '2', '3', '4', '5', 'A', 'B', 'C', 'D']);
  for (const [list, rules, name] of [[data.ja, GENDAI_RULES, '現代文'], [data.en, READING_RULES, '英語']]) {
    assert.deepEqual(list.map((r) => r[0]), rules.map((r) => r.id), `${name}のルールの並びと数が今のルールと同じ`);
    for (const [id, label, hand] of list) {
      assert.ok(label, `${id} に短い名前がない`);
      assert.ok(hands.includes(hand), `${id} の行き先 ${hand} がない`);
    }
  }
  for (const key of ['1', '2', '3', '4', '5']) {
    assert.ok(data.ja.some((r) => r[2] === key) && data.en.some((r) => r[2] === key), `${key} に両方の言語のルールが入る`);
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
    assert.ok(/<tr data-s class="core"/.test(p), '言いたいことの文がある');
    assert.ok(/class="ref"/.test(p), '指す言葉の二重線がある');
  }
});

// 2026-12-20 の指示「読む前に設問の内容を確認して探すなどというのは通常の人間には無理です」。
test('読む前に設問を読んで探すことを教えない', () => {
  assert.match(body, /設問は、読み終えてから本文に戻って答える/);
  assert.match(body, /設問を先に読んで、覚えたまま本文を読む必要はありません/);
  assert.equal(data.ja.find((r) => r[0] === 'check-questions-first')[2], '5', '現3は「読む前」に入れない');
});

// 2026-12-22 の指示「印ではなくマーク」「あくまでマークは読解のための独自の道具にすぎない」。
test('「印」と呼ばずマークと呼び、マークは説明のしかたの後ろに道具として置く', () => {
  assert.doesNotMatch(body.replaceAll('矢印', ''), /印/, '「印」と呼ばない（本文の「矢印」は別の語）');
  const order = ['言いたいこと1つ', '説明のしかたは、4つしかない', '実際に読んでみる', '道具としてのマーク'].map((t) => body.indexOf(t));
  assert.ok(order.every((n) => n >= 0), '4つの見出しがある');
  assert.deepEqual(order, order.slice().sort((a, b) => a - b), '読み方の説明が先、マークは後ろ');
  assert.doesNotMatch(html.match(/<title>([^<]*)<\/title>/)[1], /マーク/, '題はマークではなく読み方');
  for (const kind of ['言い換える', '例を出す', '理由を言う', '比べる']) assert.ok(body.includes(kind), `説明のしかた「${kind}」`);
});
