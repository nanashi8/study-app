// 現代文と英語の長文に同じ手で使う読み方の試作（docs/unified-reading-method-prototype.html、2026-12-20 の依頼）。
// 今のルール（現代文・英語）を1件残らず手か道具に割り当てていること、実例の印が今の印だけであることを確かめる。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GENDAI_RULES } from '../src/data/gendai/rules.js';
import { READING_RULES } from '../src/data/reading-rules.js';

const html = fs.readFileSync(new URL('../docs/unified-reading-method-prototype.html', import.meta.url), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="map-data">([\s\S]*?)<\/script>/)[1]);

test('現代文と英語の全ルールが、手か道具のどれか1つに入る', () => {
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
    assert.ok(data.ja.some((r) => r[2] === key) && data.en.some((r) => r[2] === key), `手${key} に両方の言語のルールが入る`);
  }
});

test('実例の印は今の印だけで、現代文と英語に同じ種類が同じ数だけ付く', () => {
  const passages = [...html.matchAll(/<div class="passage"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  assert.equal(passages.length, 2);
  const counts = passages.map((p) => {
    const glyphs = [...p.matchAll(/<rt>([^<]+)<\/rt>/g)].map((m) => m[1]);
    for (const g of glyphs) assert.ok(['▷◁', '▷', '◁', '⬜︎', '◯'].includes(g), `今の印にない図形 ${g}`);
    return glyphs.slice().sort().join(' ');
  });
  assert.equal(counts[0], counts[1]);
  assert.equal(counts[0].split(' ').length, 5, '5種類の図形を1つずつ使う');
  for (const p of passages) {
    assert.equal((p.match(/class="s/g) ?? []).length, 8, '8文');
    assert.ok(/class="s core"/.test(p), '中心文がある');
    assert.ok(/class="ref"/.test(p), '指す言葉の二重線がある');
  }
});

// 2026-12-20 の指示「読む前に設問の内容を確認して探すなどというのは通常の人間には無理です」。
test('読む前に設問を読んで探す手を持たない', () => {
  const hand1 = html.match(/<div class="num">1<\/div>([\s\S]*?)<div class="num">2<\/div>/)[1];
  assert.match(hand1, /設問は先に読まない/);
  assert.doesNotMatch(hand1, /設問の問い方[^。]*先に見/);
  const hand5 = html.match(/<div class="num">5<\/div>([\s\S]*?)<h2>/)[1];
  assert.match(hand5, /設問はここで読む/);
  assert.equal(data.ja.find((r) => r[0] === 'check-questions-first')[2], '5', '現3は手1に入れない');
});
