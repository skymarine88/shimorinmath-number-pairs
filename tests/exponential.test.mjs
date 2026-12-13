import test from 'node:test';
import assert from 'node:assert/strict';
import { bank, examples, valueAt, check } from '../exponential-function/core.mjs';

const sorted = points => [...points].sort(([x], [z]) => x - z);

test('Семь исходных графиков, аргументы, условия и ответы в порядке фотографий', () => {
  const expected = [
    ['plain', 'ratio', [[-2, 3], [0, 1]], 3, 9, 27],
    ['plain', 'ratio', [[0, 1], [2, 5]], -1, -5, 25],
    ['horizontal', 'value', [[0, 4], [2, 1]], -3, null, 32],
    ['vertical', 'inverse', [[0, -4], [1, -2]], 4, 76, 4],
    ['vertical', 'value', [[-2, 6], [0, 3]], -4, null, 18],
    ['scale', 'value', [[1, 1], [2, 5]], 4, null, 125],
    ['scale', 'inverse', [[0, 4], [2, 1]], -3, 32, -3],
  ];
  assert.deepEqual(examples.map(t => [
    t.kind, t.ask, sorted(t.points), t.x,
    t.ask === 'ratio' ? t.z : t.ask === 'inverse' ? t.v : null, t.answer,
  ]), expected);
});

test('У каждого из девяти типов есть возрастающие и убывающие графики', () => {
  for (const kind of ['plain', 'vertical', 'horizontal', 'scale']) {
    for (const ask of kind === 'plain' ? ['value', 'inverse', 'ratio'] : ['value', 'inverse']) {
      const tasks = bank.filter(t => t.kind === kind && t.ask === ask);
      const directions = tasks.map(({points}) => {
        const [[, y], [, z]] = sorted(points);
        return Math.sign(z - y);
      });
      assert.deepEqual(new Set(directions), new Set([-1, 1]), kind + ' ' + ask);
    }
  }
});

// Проверяем точное равенство степеней без вычисления корней и логарифмов.
// Для положительной части g = f − b имеем
// (g(x) / g(u)) ^ (w − u) = (g(w) / g(u)) ^ (x − u).
function exactPower(y, offset, anchor, span, start, end, steps, label) {
  const [whole, tail = ''] = String(y).split('.');
  const den = 10n ** BigInt(tail.length);
  const num = BigInt(whole + tail) - BigInt(offset) * den;
  assert.ok(num > 0n, label);
  const [p, q] = steps < 0 ? [start, end] : [end, start];
  const n = BigInt(Math.abs(steps));
  assert.equal(num ** BigInt(span) * BigInt(q) ** n,
    (den * BigInt(anchor)) ** BigInt(span) * BigInt(p) ** n, label);
}

test('Весь банк и исходные задания восстанавливаются только по отмеченным узлам', () => {
  for (const t of [...examples, ...bank]) {
    const label = JSON.stringify(t);
    assert.equal(t.points.length, 2, label);
    assert.ok(t.points.flat().every(Number.isInteger), label);
    const [[u, y], [w, z]] = sorted(t.points);
    assert.ok(w > u && y !== z, label);
    const b = t.kind === 'vertical' ? t.points.find(([x]) => x === 0)?.[1] - 1 : 0;
    const start = y - b, end = z - b;
    assert.ok(start > 0 && end > 0, label);
    const logA = Math.log(end / start) / (w - u);
    const logP = Math.log(start) - u * logA;
    if (['vertical', 'plain'].includes(t.kind)) assert.ok(Math.abs(logP) < 1e-10, label);
    for (const x of [u, w, (u + w) / 2, -1.5, 0, 2.5, t.x]) {
      const expected = Math.exp(logP + logA * x) + b;
      assert.ok(Math.abs(valueAt(t, x) - expected) < 1e-10 * Math.max(1, Math.abs(expected)), label);
    }
    if (t.ask === 'ratio') {
      assert.equal(t.kind, 'plain', label);
      assert.notEqual(t.x, t.z, label);
      exactPower(t.answer, 0, 1, w - u, start, end, t.x - t.z, label);
    } else {
      if (t.ask === 'inverse') assert.equal(t.answer, t.x, label);
      else assert.equal(t.ask, 'value', label);
      exactPower(t.ask === 'inverse' ? t.v : t.answer, b, start, w - u, start, end, t.x - u, label);
    }
    assert.equal(check(t, String(t.answer)), true, label);
    assert.equal(check(t, String(t.answer).replace('.', ',')), true, label);
    assert.equal(check(t, String(t.answer + 1)), false, label);
  }
});

test('Равные дроби принимаются, близкие числа и некорректный ввод различаются', () => {
  for (const text of ['27', '27,00', '27.0', '54/2']) assert.equal(check(examples[0], text), true, text);
  for (const text of ['-3', '-6/2', '−3']) assert.equal(check(examples[6], text), true, text);
  for (const text of ['-27', '2/7', '27.000000000000001']) assert.equal(check(examples[0], text), false, text);
  for (const text of ['', ' ', '-', '2,7.0', '1/0', '0/0', '2/3/4', '27x', 'Infinity', 'NaN']) {
    assert.equal(check(examples[0], text), null, text);
  }
});

import { steps, question, hint } from '../exponential-function/solutions.mjs';
import { graph } from '../exponential-function/graph.mjs';

test('Условия и разборы всех задач сформированы, обе точки лежат внутри квадратной сетки', () => {
  const seen = new Set();
  for (const t of [...examples, ...bank]) {
    const content = [question(t), hint(t), ...steps(t)].join(' ');
    assert.doesNotMatch(content, /undefined|NaN|Infinity|[,.]\d{7}/);
    const signature = JSON.stringify([t.points,t.b]);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const svg = graph(t);
    const marks = [...svg.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g)];
    assert.equal(marks.length,2);
    for (const [,x,y] of marks) {
      assert.ok(x>24 && x<504 && y>24 && y<424);
      assert.equal((x-24)%40,0);
      assert.equal((y-24)%40,0);
    }
    assert.equal(marks[1][1]-marks[0][1],40*(t.points[1][0]-t.points[0][0]));
    assert.equal(marks[0][2]-marks[1][2],40*(t.points[1][1]-t.points[0][1]));
  }
});
