import {check} from './core.mjs';
export const num = n => String(n).replace('-', '−').replace('.', ',');
export const math = s => `<span class="math">${s}</span>`;
export const frac = (p,q) => `<span class="frac"><span>${p}</span><span>${q}</span></span>`;
const sup = e => `<sup>${e}</sup>`;
const pow = e => '<span class="atom"><i>a</i>'+sup(e)+'</span>';
const f = x => `<i>f</i>(${typeof x === 'number' ? num(x) : x})`;
const X = '<i>x</i>', B = '<i>b</i>';
const plus = b => b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : '';
const equals = (...terms) => math(terms.map(t=>'<span class="atom">'+t+'</span>').join(' = '));
const point = ([x,y]) => math('('+num(x)+'; '+num(y)+')');
export const formulas = {
  plain: pow(X), vertical: pow(X)+' + '+B, horizontal: pow(X+' + '+B), scale:'<i>p</i>'+pow(X)
};
export const asks = {value:'Значение функции',inverse:'Аргумент',ratio:'Отношение значений'};
export function question(t) {
  if (t.ask === 'ratio') return 'Найдите значение выражения '+math(frac(f(t.x),f(t.z)))+'.';
  if (t.ask === 'inverse') return 'Найдите '+math(X)+', при котором '+equals(f(X),num(t.v))+'.';
  return 'Найдите '+math(f(t.x))+'.';
}
export function hint(t) {
  if (t.ask === 'ratio') return 'При делении степеней вычтите показатель знаменателя из показателя числителя. Сопоставьте разность с абсциссой отмеченной точки.';
  const hints = {
    plain:'Точка '+point(t.points[1])+' задаёт значение целой степени основания. Проверьте, можно ли воспользоваться этой степенью сразу.',
    vertical:'При '+equals(X,0)+' степень равна единице. Найдите '+equals(B,f(0)+' − 1')+' и вычтите сдвиг из ординаты второй точки.',
    horizontal:'Найдите точку с ординатой 1. В этой точке показатель '+math(X+' + '+B)+' равен нулю.',
    scale:'Разделите большее значение функции на меньшее. Коэффициент '+math('<i>p</i>')+' сократится, а показатель будет равен разности абсцисс в том же порядке.'
  };
  return hints[t.kind];
}
export function diagnose(t,input) {
  const is = answer => Number.isFinite(answer) && check({answer},input);
  if (is(-t.answer)) return 'Проверьте знак ответа и направление изменения функции.';
  if (t.ask === 'inverse' && is(t.v)) return 'Вы указали значение функции. Требуется абсцисса точки с этой ординатой.';
  if (t.ask === 'ratio' && is(t.x-t.z)) return 'Разность показателей найдена. Осталось вычислить степень с этим показателем.';
  if (t.ask === 'ratio' && is(1/t.answer)) return 'Получилась обратная дробь. Вычитайте показатель знаменателя из показателя числителя.';
  if (t.kind === 'vertical' && t.ask === 'value' && is(Number((t.v-t.b).toFixed(6)))) return 'Степень вычислена верно. Осталось прибавить вертикальный сдвиг '+math(B)+'.';
  if (t.ask === 'inverse' && t.u && is(t.x-t.u)) return 'Это изменение аргумента от начальной точки. Прибавьте её абсциссу.';
  return hint(t);
}

// Reduce a² = 4 or a⁻² = 4 before using odd powers.
export function steps(t) {
  const {kind,ask,x,z,v,u,c,b,m,d,points:[P,Q]} = t;
  const [D,M] = Math.abs(d) === 2 && m === 4 ? [d/2,2] : [d,m];
  const delta = x - (ask === 'ratio' ? z : u);
  const n = delta / D;
  const result = num(v);
  const exponent = pow(num(D));
  const relation = equals(pow(num(d)),m);
  const lines = [];
  if (kind === 'vertical') {
    lines.push('По точке '+point(P)+' получаем '+equals('1 + '+B,num(P[1]))+', откуда '+equals(B,num(b))+'.');
    lines.push('Используем точку '+point(Q)+'. Тогда '+equals(pow(num(d)),num(Q[1])+plus(-b),m)+'.');
  } else if (kind === 'horizontal') {
    lines.push('В точке '+point(P)+' значение равно 1, поэтому '+equals(num(u)+' + '+B,0)+' и '+equals(B,num(-u))+'.');
    lines.push('Подставим координаты '+point(Q)+' в '+equals(f(X),pow(X+plus(-u)))+'. Получим '+relation+'.');
  } else if (kind === 'scale') {
    lines.push('По точкам '+point(P)+' и '+point(Q)+' сократим множитель '+math('<i>p</i>')+' в отношении значений.');
    lines.push(equals(frac(f(Q[0]),f(u)),pow(num(Q[0])+plus(-u)),frac(Q[1],c),m)+'. Значит, '+relation+'.');
  } else {
    lines.push('По точке '+point(Q)+' получаем '+relation+'.');
  }
  if (D !== d) lines.push('Основание положительно, поэтому '+equals(exponent,2)+'.');
  const converted = n === 1 ? exponent : '('+exponent+')'+sup(num(n));
  const basePower = M+sup(num(n));
  if (ask === 'inverse') {
    let lhs = X+plus(-u);
    const reduced = num(Number(((v-b)/c).toFixed(6)));
    if (kind === 'scale') {
      lines.push('Делим на '+equals(f(u),c)+'. Получаем '+equals(pow(lhs),frac(result,c),reduced)+'.');
    } else if (b) {
      lines.push('Убираем сдвиг. Получаем '+equals(pow(lhs),result+plus(-b),reduced)+'.');
    }
    lines.push(equals(pow(lhs),reduced,basePower,pow(num(delta)))+'.');
    lines.push('При одинаковом основании показатели равны. '+equals(lhs,num(delta))+ (u ? ', откуда '+equals(X,num(x)) : '')+'.');
  } else {
    if (ask === 'ratio') {
      const subtract = num(x)+' − '+(z < 0 ? '('+num(z)+')' : z);
      lines.push('Вычитаем показатели. '+equals(frac(f(x),f(z)),pow(subtract),pow(num(delta)))+'.');
    } else if (kind === 'scale') {
      lines.push('От точки '+point(P)+' до искомой точки аргумент меняется на '+math(num(delta))+'. Поэтому '+equals(f(x),c+' · '+pow(num(delta)))+'.');
    } else if (kind === 'horizontal') {
      lines.push('Подставим аргумент. '+equals(f(x),pow(num(x)+plus(-u)),pow(num(delta)))+'.');
    }
    const factor = c === 1 ? '' : c+' · ';
    const tail = a => factor+a+plus(b);
    lines.push(equals(tail(pow(num(delta))),tail(converted),tail(basePower),result)+'.');
  }
  return lines;
}
