// 現代文のルール「文化論・文明論」を、日本と日本以外（西洋に限らない）の構図で読むルールにした（2026-12-20 の依頼）。
// 比べる相手を西洋だけに狭める書き方へ戻ることと、ルールを使う問題の解説が構図を言わなくなることを止める。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GENDAI_RULES } from '../src/data/gendai/rules.js';
import { GENDAI_RULE_FIGURES } from '../src/data/gendai/rule-figures.js';
import { GENDAI_PASSAGES } from '../src/data/gendai/index.js';

const RULE = 'culture-civilization';
const rule = GENDAI_RULES.find((r) => r.id === RULE);
const ruleText = rule ? [rule.title, rule.short, ...rule.steps, rule.example.text, rule.example.reading, rule.caution].join('\n') : '';

test('ルールは日本と日本以外の構図を教え、比べる中身を文化に限らない', () => {
  assert.ok(rule, 'ルール culture-civilization がない');
  assert.equal(rule.steps.length, 3);
  assert.match(rule.title, /日本と日本以外/);
  assert.match(rule.short, /日本と日本以外/);
  assert.match(rule.short, /西洋だけでなく/);
  assert.match(rule.short, /言葉|考え方/, '比べる中身が文化に限らないことを言う');
  assert.match(rule.short, /今の時代と昔/, '文明論の今と昔は残す');
  assert.match(rule.steps[0], /日本と日本以外/);
  assert.match(rule.caution, /西洋だけと決めつけない/);
  assert.doesNotMatch(ruleText, /日本と西洋|西洋と日本|日本の文化と西洋/, '比べる相手を西洋に狭めない');
});

test('ルールの図も同じ構図', () => {
  const figure = GENDAI_RULE_FIGURES[RULE];
  assert.ok(figure);
  const text = [figure.how, ...figure.flow].join('\n');
  assert.match(text, /日本以外/);
  assert.doesNotMatch(text, /西洋/);
});

test('このルールを使う全問の解説が、日本と日本以外か今と昔かの構図を言う', () => {
  const lessons = GENDAI_PASSAGES.flatMap((p) => (p.lessons ?? []).map((l) => ({ id: p.id, l })))
    .filter(({ l }) => l.rule === RULE);
  assert.equal(lessons.length, 2, '使う問題の数が変わったら、構図の書き方を確かめて直す');
  for (const { id, l } of lessons) {
    assert.match(l.how, /日本と日本以外|昔と今|今と昔/, `${id} の解説に構図がない`);
  }
});

test('国語の語彙の評論テーマも日本と日本以外', async () => {
  const src = fs.readFileSync(new URL('../src/data/kokugo-vocab/abstract-themes.js', import.meta.url), 'utf8');
  assert.match(src, /label: '文化・芸術・日本と日本以外'/);
  assert.match(src, /'日本 ⇔ 日本以外（西洋・アジアなど）'/);
  assert.doesNotMatch(src, /日本と西洋|'日本 ⇔ 西洋'/);
});

test('言い換えの図解の行を同じ問題に重ねて書かない', () => {
  const dirs = [['src/data/gendai', /^passages.*\.js$/], ['src/data', /^reading-.*questions.*\.js$/]];
  for (const [dir, re] of dirs) {
    for (const name of fs.readdirSync(new URL(`../${dir}`, import.meta.url)).filter((n) => re.test(n))) {
      const lines = fs.readFileSync(new URL(`../${dir}/${name}`, import.meta.url), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/^\s*paraphrase:/.test(line)) assert.notEqual(line, lines[i - 1], `${dir}/${name}:${i + 1} に同じ図解が2回ある`);
      });
    }
  }
});

// 2026-12-20 の追加の指示「段落とは限らないのではないか？言い過ぎがないか最後に内容を監査しなさい」。
// 内容合致のルールは照らす先を段落に限らない。全ルールを読んで直した言い切りすぎの書き方が戻らないようにする。
test('内容合致のルールは、照らす先を段落に限らない', () => {
  const r = GENDAI_RULES.find((x) => x.id === 'content-match');
  const text = [r.title, r.short, ...r.steps, r.caution].join('\n');
  assert.doesNotMatch(text, /段落を探|その段落と|対応する段落/);
  assert.match(r.title, /対応する所/);
  assert.match(r.short, /一文/);
  assert.match(r.short, /いくつかの段落/);
  assert.match(r.short, /図表/);
  const f = GENDAI_RULE_FIGURES['content-match'];
  assert.doesNotMatch([f.how, ...f.flow].join('\n'), /段落/);
  const how = GENDAI_PASSAGES.flatMap((p) => p.lessons ?? []).map((l) => l.how ?? '');
  assert.equal(how.filter((h) => /対応する段落/.test(h)).length, 0, '解説にも「対応する段落」と書かない');
});

test('読解のルールに、言い切りすぎの書き方を戻さない', async () => {
  const { READING_RULES } = await import('../src/data/reading-rules.js');
  const all = [
    ...GENDAI_RULES.map((r) => [r.id, [r.title, r.short, ...r.steps, r.example.text, r.example.reading, r.caution].join('\n')]),
    ...Object.entries(GENDAI_RULE_FIGURES).map(([id, f]) => [`図 ${id}`, [f.how, ...f.flow].join('\n')]),
    ...READING_RULES.map((r) => [r.id, [r.title, r.short, ...r.steps, r.caution].join('\n')]),
  ];
  const banned = [
    /本文に書いてあることだけ。/, // 本文から筋道どおりに読み取れることも材料になる
    /本文の文が見つからない候補は外す/,
    /問われることが多い。$/m,
    /どの段落にも結論があると考えて/,
    /のどれかに分けられる/,
    /それは筆者の主張を支える証拠として置かれている/,
    /長い文章の多くは、具体例が多いから長い/,
    /どんなに長くても/,
    /途中で話の向きが変わる。/,
    /小説の設問の多くは/,
    /空欄に入る内容が本文から見つかる。/,
    /項目の大小と変化だけ/,
    /早く確かになる|速く確かになる/,
    /本文と関係のない誤り/,
    /本文のあちこちから作られている。/,
    /本文の要点の順番も変えない/,
    /最後の段落で、筆者自身の立場を確かめる/,
  ];
  for (const [id, text] of all) for (const re of banned) assert.doesNotMatch(text, re, `${id} に言い切りすぎの書き方`);
});

// 2026-12-20「読む前に設問の内容を確認して探すなどというのは通常の人間には無理です」、12-22「整合性を取りなさい」。
// 現3は、読む前に設問の数と形だけを確かめ、中身は答えるときに読む、と教える。
test('現3は、設問の中身を先に読んで探しながら読むことを教えない', () => {
  const r = GENDAI_RULES.find((x) => x.id === 'check-questions-first');
  assert.match(r.title, /数と形だけ/);
  assert.match(r.short, /探しながら本文を読むことはしない/);
  assert.match(r.steps[0], /数と、.*形だけを確かめる/);
  assert.doesNotMatch([r.title, r.short, ...r.steps].join('\n'), /設問に先に目を通し|設問の問い方[^。]*を確かめる'?$/m);
  const f = GENDAI_RULE_FIGURES['check-questions-first'];
  assert.doesNotMatch([f.how, ...f.flow].join('\n'), /先に決める|印のある所から読む/);
  const how = GENDAI_PASSAGES.flatMap((p) => p.lessons ?? []).filter((l) => l.rule === 'check-questions-first').map((l) => l.how);
  assert.equal(how.length, 2, 'このルールを使う問題の数が変わったら、解説を確かめる');
  for (const h of how) assert.doesNotMatch(h, /まず設問に目を通し|先に設問を読み/);
});
