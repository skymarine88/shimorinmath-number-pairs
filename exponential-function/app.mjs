import {bank,examples,check} from './core.mjs';
import {formulas,asks,num,math,question,hint,diagnose,steps,frac} from './solutions.mjs?v=3';
import {graph} from './graph.mjs';

const $ = id => document.getElementById(id);
const answer = $('answer');
const storeKey = 'shimorinmath.exponential.v1';
const types = Object.keys(formulas).flatMap(k=>Object.keys(asks)
  .filter(a=>k==='plain'||a!=='ratio').map(a=>k+'-'+a));
const type = t => t.kind+'-'+t.ask;
const decks = Object.fromEntries(types.map(k=>[k,[]]));
bank.forEach((t,i)=>decks[type(t)].push(i));
const pick = a => a[Math.floor(Math.random()*a.length)];
let s = {mode:'mixed',kind:'plain',ask:'value',theme:'light',index:0,book:[],sessions:{},
  stats:{},recent:[],cycle:[]};
try { Object.assign(s, JSON.parse(localStorage.getItem(storeKey))); } catch {}
// A teacher can share a mode or an individual prototype without sharing progress.
function readLink(){
  const route=location.hash.slice(1);
  if (route==='book'||route==='mixed') s.mode=route;
  if (types.includes(route)) {
    s.mode='type';
    [s.kind,s.ask]=route.split('-');
  }
}
readLink();
function save() { try { localStorage.setItem(storeKey,JSON.stringify(s)); } catch {
  $('history').title='Сохранение на устройстве недоступно';
}}
const key = ()=>s.mode==='type'? type(s):s.mode;
function fresh() {
  if(s.mode==='mixed'&&!s.cycle.length) s.cycle=[...types];
  const k=s.mode==='mixed'?s.cycle.splice(Math.floor(Math.random()*s.cycle.length),1)[0]:type(s);
  const id=pick(decks[k].filter(i=>!s.recent.includes(i)));
  s.recent=[id,...s.recent.slice(0,39)];
  const old=s.sessions[key()];
  return {id,number:(old?.number||0)+1};
}
let run,t;
const statsFor = k => s.stats[k]??={correct:0,wrong:0,skipped:0,help:0,fire:0,errors:0,streak:0};
function scores() {
  const a=statsFor(key());
  $('correctCount').textContent=a.fire;
  $('incorrectCount').textContent=a.errors;
  $('reset').disabled=!a.fire&&!a.errors;
}
const results={correct:'Верно',wrong:'Ошибка',skipped:'Пропущено',help:'С помощью'};
function record(result) {
  if(run.result) return;
  run.result=result;
  for(const k of [key(),'all-'+type(t)]) {
    const a=statsFor(k);
    a[result]++;
    if(result==='correct') a.fire++;
    if(result==='wrong') a.errors++;
    a.streak=result==='correct'?a.streak+1:0;
  }
  scores();save();
}
function message(text='',status='') {
  $('message').innerHTML=text;
  $('message').className=status;
}
function choice(k,v,html,isActive) {
  return `<button data-${k}="${v}" aria-pressed="${isActive}">${html}</button>`;
}
function tabs(){
  document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===s.mode));
  $('filters').hidden=s.mode!=='type';
  $('variants').hidden=s.mode!=='book';
  if(s.mode==='type'){
    $('kinds').innerHTML=Object.entries(formulas).map(([k,v])=>choice('kind',k,math(v),s.kind===k)).join('');
    $('asks').innerHTML=Object.entries(asks).filter(([k])=>types.includes(s.kind+'-'+k))
      .map(([k,v])=>choice('ask',k,v,s.ask===k)).join('');
  }
  if(s.mode==='book'){
    $('variants').innerHTML='<span>Вариант</span>'+examples.map((q,i)=>{
      const res=s.book[i]?.result;
      const symbol={correct:'✓',wrong:'×',skipped:'–',help:'?'}[res]||'';
      return choice('variant',i,q.variant+'<small class="'+(res||'')+'">'+symbol+'</small>',s.index===i);
    }).join('');
  }
}
function describe(){
  if (s.mode==='book') return 'Ященко · ЕГЭ 2027 · Вариант '+t.variant;
  return 'Задание '+String(run.number).padStart(2,'0')+' · Профильный ЕГЭ';
}
function render(){
  if(s.mode==='book'){
    run=s.book[s.index]??={};
    t=examples[s.index];
  } else {
    run=s.sessions[key()]??=fresh();
    t=bank[run.id];
  }
  tabs();scores();
  $('label').textContent=describe();
  $('formula').innerHTML=math('<i>f</i>(<i>x</i>) = '+formulas[t.kind]);
  $('question').innerHTML=question(t);
  $('graph').innerHTML=graph(t);
  answer.value=run.input||'';
  $('detail').hidden=true;
  $('detail').innerHTML='';
  $('summary').hidden=true;
  message();
  keypad(false);
  if(run.result==='wrong') message('<b>Ошибка.</b> '+diagnose(t,run.input),'bad');
  if(run.result==='correct') message('<b>Верно.</b> '+(statsFor(key()).streak===5?'Пять верных ответов подряд. Можно перейти к другому типу.':''),'good');
  if(run.result==='help') message(run.guided?'Верно с подсказкой. Решите следующий пример самостоятельно.':'Задание разобрано с помощью решения.');
  if(run.result==='skipped') message('Задание пропущено. Ответ можно посмотреть в решении.');
  if(run.assist&&!run.result) showHint();
  updateButtons();save();
}
function updateButtons() {
  const done=!!run.result;
  answer.readOnly=done;
  $('keyboard').hidden=done;
  $('submit').textContent=done?(s.mode==='book'&&s.book.filter(r=>r?.result).length===7?'Итоги':'Дальше'):'Проверить';
  $('hint').hidden=$('skip').hidden=done;
  $('solution').textContent=$('detail').hidden?'Решение':'Скрыть решение';
  if(done) keypad(false);
  if(s.mode==='book') tabs();
}
function showHint(){
  run.assist=true;
  message(hint(t)+' <small>С подсказкой ответ не увеличит счётчик верных.</small>');
  save();
}
function solution(){
  if(!run.result) {
    record('help');
    message('Решение открыто. Задание не засчитано как самостоятельное.');
  }
  const section=$('detail');
  section.hidden=!section.hidden;
  if(!section.hidden){
    section.innerHTML='<ol>'+steps(t).map(line=>'<li>'+line+'</li>').join('')+'</ol><b>Ответ — '+num(t.answer)+'.</b>';
    section.scrollIntoView({block:'nearest'});
  }
  updateButtons();
}
function next(){
  if(s.mode==='book') {
    const idx=examples.map((_,i)=>(s.index+1+i)%7).find(i=>!s.book[i]?.result);
    if(idx===undefined) return summary();
    s.index=idx;
  } else s.sessions[key()]=fresh();
  render();
  if(!touch)answer.focus({preventScroll:true});
  $('exercise').scrollIntoView({block:'nearest'});
}
function summary(){
  const block=$('summary');
  block.hidden=false;
  block.innerHTML='<h2>Сборник · '+s.book.filter(r=>r.result==='correct').length+' из 7 самостоятельно</h2>'
    +examples.map((q,i)=>`<button data-review="${i}">Вариант ${q.variant}<span>${results[s.book[i].result]} →</span></button>`).join('')
    +'<button class="primary" id="repeat">Пройти заново</button>';
  block.scrollIntoView({block:'nearest'});
  $('repeat').onclick=()=>{
    s.book=[];s.index=0;const a=statsFor('book');a.fire=a.errors=a.streak=0;
    render();$('variants').scrollIntoView({block:'nearest'});
  };
}
$('summary').onclick=e=>{
  const b=e.target.closest('[data-review]'); if(!b)return;
  s.index=+b.dataset.review;render();solution();$('exercise').scrollIntoView({block:'start'});
};
document.querySelector('main').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {mode,kind,ask,variant}=b.dataset;
  if(!mode&&!kind&&!ask&&variant===undefined)return;
  if(mode)s.mode=mode;
  if(kind) s.kind=kind;
  if(ask) s.ask=ask;
  if(!types.includes(type(s)))s.ask='value';
  if(variant!==undefined)s.index=+variant;
  if(mode||kind||ask)history.replaceState(null,'','#'+key());
  render();
  if(!b.isConnected)document.querySelector('[data-'+Object.keys(b.dataset)[0]+'="'+Object.values(b.dataset)[0]+'"]')?.focus({preventScroll:true});
});
$('form').onsubmit=e=>{
  e.preventDefault();
  if(run.result) return next();
  const ok=check(t,answer.value);
  if(ok===null){
    message('Введите число или дробь с ненулевым знаменателем, например −2,5 или 3/4.','bad');
    answer.focus();return;
  }
  run.input=answer.value;
  run.guided=ok&&run.assist;
  record(ok?(run.assist?'help':'correct'):'wrong');
  if(ok) {
    const streak=statsFor(key()).streak;
    message(run.assist?'Верно с подсказкой. Решите следующий пример самостоятельно.':
      '<b>Верно.</b> '+(streak===5?'Пять правильных ответов подряд. Можно сменить тип задания.':''),'good');
  } else message('<b>Ошибка.</b> '+diagnose(t,run.input),'bad');
  updateButtons();$('submit').focus({preventScroll:true});
  $('message').scrollIntoView({block:'nearest'});
};
$('skip').onclick=()=>{record('skipped');next()};
$('hint').onclick=()=>{showHint();$('message').scrollIntoView({block:'nearest'})};
$('solution').onclick=solution;
answer.oninput=()=>{run.input=answer.value;save()};

const touch=matchMedia('(pointer:coarse)').matches;
function keypad(open){
  $('keys').hidden=!open;
  $('keyboard').setAttribute('aria-expanded',open);
  answer.inputMode=open||touch?'none':'decimal';
}
$('keyboard').onclick=()=>{
  const open=$('keys').hidden;
  if(open)answer.focus();
  keypad(open);
  if(open)$('keys').scrollIntoView({block:'nearest'});
};
answer.onfocus=()=>{if(touch&&!run.result){keypad(true);$('keys').scrollIntoView({block:'nearest'})}};
answer.onkeydown=e=>{if(e.key==='Escape')keypad(false)};
$('keys').innerHTML=['7','8','9','⌫','4','5','6','−','1','2','3','/','0',',','Очистить']
  .map(k=>'<button type="button" '+(k==='⌫'?'aria-label="Удалить символ"':'')+'>'+k+'</button>').join('');
$('keys').onpointerdown=e=>e.preventDefault();
$('keys').onclick=e=>{
  if(run.result||e.target.tagName!=='BUTTON')return;
  const k=e.target.textContent, a=answer.selectionStart,b=answer.selectionEnd;
  if(k==='Очистить')answer.value='';
  else if(k==='⌫')answer.setRangeText('',a===b?Math.max(0,a-1):a,b,'end');
  else if(answer.value.length-b+a<48) answer.setRangeText(k,a,b,'end');
  answer.oninput();
};
const modal=$('modal');
function open(title,html,large=false){
  $('caption').textContent=title;
  $('content').innerHTML=html;
  modal.classList.toggle('large',large);
  modal.showModal();modal.scrollTop=0;
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('expand').onclick=()=>open('График функции',graph(t),true);
$('reset').onclick=()=>{
  open('Сбросить счётчики?', '<p>Обнулятся только 🔥 и 💩 в выбранном режиме. История и текущее задание сохранятся.</p><button id="confirm" class="primary">Сбросить</button>');
  $('confirm').onclick=()=>{const a=statsFor(key());a.fire=a.errors=0;save();scores();modal.close()};
};
$('guide').onclick=()=>open('Как читать график',`
  <p>Одна клетка равна единице по обеим осям. У основания ${math('<i>a</i> &gt; 0')} и ${math('<i>a</i> ≠ 1')}. При ${math('<i>a</i> &gt; 1')} график растёт, при ${math('0 &lt; <i>a</i> &lt; 1')} убывает.</p>
  <dl>
    <dt>${math(formulas.plain)}</dt><dd>Точка (0; 1) есть всегда. Вторая точка даёт значение степени. Например, для (−2; 3) имеем ${math('<i>a</i><sup>−2</sup> = 3')}. Тогда ${math('<i>f</i>(−6) = 3<sup>3</sup> = 27')}.</dd>
    <dt>${math(formulas.vertical)}</dt><dd>Сдвиг по вертикали равен ${math('<i>f</i>(0) − 1')}. Вычтите его из ординаты второй точки, чтобы получить значение степени.</dd>
    <dt>${math(formulas.horizontal)}</dt><dd>Найдите точку на высоте 1. Её абсцисса равна ${math('−<i>b</i>')}, поскольку показатель степени равен нулю.</dd>
    <dt>${math(formulas.scale)}</dt><dd>Разделите значения функции в двух точках. Множитель сократится, и получится ${math(frac('f(r)','f(s)')+' = <i>a</i><sup>r − s</sup>')}. Это правило работает и при ${math('<i>p</i> = 1')}.</dd>
  </dl>
  <p><b>Как найти аргумент?</b> Приведите обе части к одному основанию и приравняйте показатели. Например, если ${math('<i>a</i><sup>2</sup> = 5')} и ${math('<i>a</i><sup>x</sup> = 125')}, то ${math('125 = 5<sup>3</sup> = <i>a</i><sup>6</sup>')}, значит, ${math('<i>x</i> = 6')}.</p>`);
$('history').onclick=()=>{
  const rows=types.map(k=>{
    const [f,a]=k.split('-'), r=statsFor('all-'+k);
    return `<tr><td>${math(formulas[f])}</td><td>${asks[a]}</td><td>${r.correct}</td><td>${r.wrong}</td><td>${r.help}</td><td>${r.skipped}</td></tr>`;
  });
  open('Результаты',`<p>Все режимы на этом устройстве. За задание учитывается только первая попытка. Решения и верные ответы с подсказкой идут в отдельную колонку.</p>
    <div class="table"><table><thead><tr><th>Вид</th><th>Задание</th><th>🔥</th><th>💩</th><th>Помощь</th><th>Пропуск</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
    <p>Для тренировки выберите тип с ошибками. Ориентир — пять верных ответов подряд без подсказки. Затем переходите к смешанным заданиям.</p>`);
};
function theme(){
  document.documentElement.dataset.theme=s.theme;
  document.querySelector('[data-logo-mark]').src=s.theme==='light'?'../brand-logo.svg':'../SHIMORINMATH_Logo_White.svg';
  document.querySelector('meta[name=theme-color]').content=s.theme==='light'?'#FFFFFF':'#08111F';
  $('theme').title=s.theme==='light'?'Тёмная тема':'Светлая тема';
}
$('theme').onclick=()=>{s.theme=s.theme==='dark'?'light':'dark';theme();save()};
window.addEventListener('hashchange',()=>{readLink();render()});
theme();render();
