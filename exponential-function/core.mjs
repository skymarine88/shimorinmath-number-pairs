// At u the exponential part equals c. A signed step d multiplies it by m.
// Keeping this relation exact also covers irrational a, e.g. a^(-2) = 3.
export function valueAt(t, x) {
  return t.b + t.c * t.m ** ((x - t.u) / t.d);
}

function make(kind, ask, d, m, u, c, b, n, z = 0) {
  const points = [[u, b + c], [u + d, b + c * m]];
  const x = (ask === 'ratio' ? z : u) + n * d;
  // Only short terminating decimals are admitted by the generator.
  const v = Number((b + c * m ** n).toFixed(6));
  return {kind, ask, d, m, u, c, b, n, z, x, v, points, answer: ask === 'inverse' ? x : v};
}

export const examples = [
  make('plain','ratio', -2,3,0,1,0,3,9),
  make('plain','ratio',  2,5,0,1,0,2,-5),
  make('horizontal','value', -2,4,2,1,0,2.5),
  make('vertical','inverse', 1,3,0,1,-5,4),
  make('vertical','value', -2,4,0,1,2,2),
  make('scale','value', 1,5,1,1,0,3),
  make('scale','inverse', -2,4,2,1,0,2.5)
].map((t,i)=>({...t,variant:[9,10,19,23,24,35,36][i]}));

export const bank = [];
function add(kind, d, m, u = 0, c = 1, b = 0) {
  if (Math.abs(u + d) > 5 || b + c * m > 8) return;
  for (const n of [2,3,4,5,6,-1,-2,-3,1.5,2.5,3.5]) {
    if (n < 0 && (![2,4,5].includes(m) || m ** -n > 100)) continue;
    if (!Number.isInteger(n) && (m !== 4 || Math.abs(d) !== 2)) continue;
    if (c * m ** n > 1000 || Math.abs(u + n * d) > 12) continue;
    for (const ask of ['value','inverse']) {
      const task = make(kind, ask, d, m, u, c, b, n);
      if (task.x !== 0 && task.v !== 0) bank.push(task);
    }
    if (kind !== 'plain') continue;
    for (let z = -9; z <= 9; z++) {
      const t = make(kind,'ratio',d,m,u,c,b,n,z);
      if (z && t.x && Math.abs(t.x) <= 9) bank.push(t);
    }
  }
}
for (const d of [-3,-2,-1,1,2,3]) {
  for (const m of [2,3,4,5,6,7]) {
    add('plain',d,m);
    for (const b of [-5,-4,-3,-2,-1,1,2,3,4]) add('vertical',d,m,0,1,b);
    for (const u of [-3,-2,-1,1,2,3]) {
      add('horizontal',d,m,u);
      add('scale',d,m,u);
    }
    for (const c of [2,3,4]) add('scale',d,m,0,c);
  }
}

function rational(raw) {
  const s = raw.trim().replaceAll('−','-').replace(',', '.');
  if (s.length > 48) return null;
  if (/^[+-]?\d+\s*\/\s*\d+$/.test(s)) {
    const [p,q] = s.split('/').map(BigInt);
    return q === 0n ? null : [p,q];
  }
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) return null;
  return [BigInt(s.replace('.','')),10n ** BigInt(s.split('.')[1]?.length || 0)];
}

export function check(t, input) {
  const pair = rational(input);
  if (!pair) return null;
  const [p,q] = rational(String(t.answer));
  return p * pair[1] === q * pair[0];
}
