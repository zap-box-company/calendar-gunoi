// node tests/game.test.js – verificarea punctelor din joc
/* global __dirname */
const ts = require('typescript'), fs = require('fs'), path = require('path'), assert = require('assert');
const load = (f, req) => {
  const m = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src', f), 'utf8'), { compilerOptions: { module: 1, target: 9 } }).outputText;
  new Function('require', 'module', 'exports', code)(req, m, m.exports);
  return m.exports;
};
const schedule = load('data/schedule.ts', () => ({}));
const G = load('game.ts', () => schedule);

const days = ['2026-11-05', '2026-11-12', '2026-11-19', '2026-11-26', '2026-12-03'];
const sch = { byDate: days.map((d) => [d, []]) };
const at = (d, h = 7) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00`).getTime();
const pts = (done, today, shares = []) => G.score({ done, shares }, sch, today);

assert.strictEqual(pts({}, '2026-11-01').points, 0);
assert.strictEqual(pts({ '2026-11-05': at('2026-11-04', 20) }, '2026-11-05').points, 15);
assert.strictEqual(pts({ '2026-11-05': at('2026-11-05') }, '2026-11-05').points, 10);
// ziua de azi nebifată nu rupe seria; una trecută o rupe
assert.strictEqual(pts({ '2026-11-05': at('2026-11-05') }, '2026-11-12').streak, 1);
assert.strictEqual(pts({ '2026-11-05': at('2026-11-05') }, '2026-11-13').streak, 0);
// 4 la rând (+20) și luna noiembrie completă (+50)
const all = Object.fromEntries(days.slice(0, 4).map((d) => [d, at(d)]));
assert.deepStrictEqual(pts(all, '2026-11-27'), { points: 40 + 20 + 50, streak: 4 });
const { ['2026-11-26']: _, ...three } = all;
assert.strictEqual(pts(three, '2026-11-26').points, 30);
// gluma: o dată pe zi
assert.strictEqual(pts({}, '2026-11-01', ['2026-11-01', '2026-11-01']).points, 2);
assert.deepStrictEqual([0, 99, 100, 2000, 9999].map(G.rankOf), [0, 0, 1, 5, 5]);
console.log('game: ok');
