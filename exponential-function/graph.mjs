import {valueAt} from './core.mjs';

// One unit always occupies 40 × 40 SVG units, including in the enlarged view.
export function graph(t) {
  const [[u],[w,z]] = t.points;
  const left = Math.round((u+w)/2) - 6;
  const low = Math.max(z-9, Math.round((Math.max(0,z)+Math.min(0,t.b))/2)-5);
  const top = low+10;
  const X = x => 24+(x-left)*40, Y = y => 24+(top-y)*40;
  const ox = X(0), oy = Y(0);
  let grid='', path='';
  for(let i=0;i<=12;i++) grid += `M${24+40*i} 24v400`;
  for(let j=0;j<=10;j++) grid += `M24 ${24+40*j}h480`;
  // Clip before rendering large off-screen values.
  for(let i=0;i<=960;i++) {
    const a=left+i/80;
    path+=(i?'L':'M')+(24+i/2)+' '+Math.max(-10,Y(valueAt(t,a))).toFixed(3);
  }
  const points=t.points.map(([x,y])=>
    `<circle cx="${X(x)}" cy="${Y(y)}" r="6.5"/>`).join('');
  const onLeft = t.d>0;
  const side=onLeft?-1:1;
  // Labels stay off the grid intersections. Keep 1 away from a steep branch.
  const unitAbove = t.b < -1 && valueAt(t,1)<0;
  const description=t.points.map(([x,y])=>`(${x}; ${y})`).join(' и ');
  return `<svg viewBox="0 0 528 448" role="img" aria-label="График на единичной сетке. Отмечены точки ${description}.">
    <path d="${grid}" class="grid"/>
    <path d="M16 ${oy}H516 M${ox} 432V12" class="axes"/>
    <path d="M520 ${oy}l-14 -5v10Z M${ox} 8l-5 14h10Z" class="arrows"/>
    <svg x="24" y="24" width="480" height="400" viewBox="24 24 480 400" overflow="hidden">
      <path class="curve" d="${path}"/>
    </svg>
    <g class="labels" text-anchor="middle">
      <text x="${ox-14}" y="${oy+23}">0</text>
      <text x="${ox+40}" y="${oy+(unitAbove?-10:25)}">1</text>
      <text x="${ox+side*15}" y="${oy-34}">1</text>
      <text x="512" y="${oy+25}" font-style="italic">x</text>
      <text x="${ox+16}" y="20" font-style="italic">y</text>
    </g>
    <g class="points">${points}</g></svg>`;
}
