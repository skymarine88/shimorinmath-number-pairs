import {generate as parabola,drawGraph} from './parabola.mjs';
import {generate,TYPES,vec,add} from '../vectors/engine.js';
import {bank,check} from '../exponential-function/core.mjs';
import {graph} from '../exponential-function/graph.mjs';
import {formulas,asks,question} from '../exponential-function/solutions.mjs';
import {angleTask} from './angle-pairs.mjs';

const random=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[random(0,a.length-1)];
const shuffle=a=>SHIMAssessment.sample(a,a.length);
const show=x=>String(x).replace('-','−').replace('.',',');
const terms=(a,b,c)=>[[a,'x²'],[b,'x'],[c,'']].filter(([n])=>n)
  .map(([n,s],i)=>(n<0?' − ':i?' + ':'')+(s&&Math.abs(n)===1?'':show(Math.abs(n)))+s).join('').trim();
const text=html=>{const el=document.createElement('span');el.innerHTML=html;return el.textContent};
const expLabels={plain:'aˣ',horizontal:'a⁽ˣ⁺ᵇ⁾',vertical:'aˣ + b',scale:'p · aˣ'};
const expGroups={};
for(const t of bank)(expGroups[t.kind+'-'+t.ask]??=[]).push(t);
function exponential(skill){
 const t=pick(expGroups[skill]);
 const markup='Дан график функции <span class="math">f(x) = '+formulas[t.kind]+'</span>. '+question(t);
 const prompt=t.ask==='ratio'?'Найдите f('+t.x+') / f('+t.z+').':text(question(t));
 return {condition:'f(x) = '+expLabels[t.kind]+', точки '+t.points.map(vec).join(', ')+'. '+prompt,markup,
   values:[t.answer],exact:t,diagram:box=>box.innerHTML=graph(t)};
}
let lastA;
function quadratic(skill){
 const q=parabola(['vertex','three','grid'].includes(skill)?skill:'grid',lastA);
 const {a,b,c,m,n,evalX,evalY,target,roots}=q;
 const [prompt,fields,values,unordered]=({
   grid:['Найдите коэффициенты f(x) = ax² + bx + c.',['a','b','c'],[a,b,c]],
   three:['Восстановите f(x) = ax² + bx + c по трём точкам.',['a','b','c'],[a,b,c]],
   vertex:['Найдите параметры f(x) = a(x − m)² + n.',['a','m','n'],[a,m,n]],
   eval:['Вычислите f('+show(evalX)+').',['f('+show(evalX)+')'],[evalY]],
   inverse:['Найдите оба значения x, при которых f(x) = '+show(target)+'.',['x₁','x₂'],roots,true],
   disc:['Найдите дискриминант трёхчлена f(x) = ax² + bx + c.',['D'],[b*b-4*a*c]],
   vx:['Найдите абсциссу вершины параболы.',['x₀'],[m]],
   vy:['Найдите ординату вершины параболы.',['y₀'],[n]]
 })[skill];
 const description=q.points.map(p=>p.name+'('+show(p.x)+'; '+show(p.y)+')').join(', ');
 return {condition:prompt+' '+description,prompt,fields,values,unordered,a,diagram(box){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=720;
   canvas.setAttribute('aria-label',description);box.append(canvas);drawGraph(q,canvas);
 }};
}
function vieta(skill){
 const a=skill==='monic'?1:random(2,7);
 const nz=()=>pick([-9,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,9]);
 let p=nz(),r=nz();
 while((a>1&&p%a===0)||p===r*a)p=nz();
 return {condition:'Решите уравнение '+terms(a,-(p+a*r),p*r)+' = 0.',fields:['x₁','x₂'],values:[p/a,r],display:[a===1?show(p):show(p)+'/'+a,show(r)],unordered:true};
}
function vector(skill){
 const t=generate(skill,random(1,10000000),'exam');
 const {a,b,start,anchor}=t;
 let condition=t.prompt,values=t.expected;
 if(skill==='coordinates')condition='Даны A'+vec(start)+' и B'+vec(add(start,a))+'. Найдите '+(t.component?'вторую':'первую')+' координату вектора AB⃗.';
 if(skill==='build'||skill==='translate'){
   const origin=skill==='build'?start:anchor;
   condition='Вектор '+vec(a)+' отложен от точки C'+vec(origin)+'. Найдите координаты его конца D.';
   if(skill==='translate')condition='Даны A'+vec(start)+', B'+vec(add(start,a))+' и C'+vec(anchor)+'. Найдите D, если CD⃗ = AB⃗.';
   values=add(origin,a);
 }
 if(skill==='sum'||(skill==='dot'&&!t.numeric))condition='Даны a⃗ = '+vec(a)+' и b⃗ = '+vec(b)+'. '+(skill==='sum'?t.prompt:'Найдите их скалярное произведение.');
 return {condition,values,fields:values.length===2?['x','y']:['Ответ']};
}
function motion(skill){
 const dir=pick([1,-1]),u=dir*random(1,90);
 let v=(skill==='opposite'?-dir:dir)*random(1,90);
 if(skill==='same'&&Math.random()<.2)v=u;
 const info=n=>(n>0?'вправо':'влево')+' со скоростью '+Math.abs(n)+' км/ч';
 const choices=['Сближаются','Удаляются','Расстояние постоянно'];
 return {condition:'A находится левее B. Объект A движется '+info(u)+', объект B — '+info(v)+'. Как меняется расстояние между ними сейчас?',
   choices,fields:['Характер движения','Скорость изменения, км/ч'],values:[choices[u>v?0:u<v?1:2],Math.abs(v-u)]};
}
const decks={};
function arithmetic(skill){
 const t=pick(decks[skill]??=Arithmetic.bank(skill));
 return {condition:t.a+' '+t.op+' '+t.b+' = ?',values:[t.answer]};
}
const subjects={
 'quadratic-function':['Квадратичная функция',{grid:'Узлы решётки · a, b, c',vertex:'Вершина и точка · a, m, n',three:'Три точки · a, b, c',eval:'Значение функции',inverse:'Аргументы по значению функции',disc:'Дискриминант',vx:'Абсцисса вершины',vy:'Ордината вершины'},quadratic],
 'quadratic-equations':['Теорема Виета',{monic:'Приведённые уравнения',general:'Неприведённые уравнения'},vieta],
 'exponential-function':['Показательная функция',Object.fromEntries(Object.entries(expGroups).map(([k,[t]])=>[k,expLabels[t.kind]+' · '+asks[t.ask]])),exponential],
 arithmetic:['Арифметика',Object.fromEntries(Arithmetic.modes.map(([k,title])=>[k,title])),arithmetic],
 vectors:['Векторы',Object.fromEntries(TYPES.map(t=>[t.id,t.name])),vector],
 angles:['Углы при секущей',{identify:'Определить вид пары',find:'Найти второй угол'},angleTask],
 speed:['Скорость сближения и удаления',{same:'В одном направлении',opposite:'В противоположных направлениях'},motion]
};
const id=new URLSearchParams(location.search).get('trainer');
if(!Object.hasOwn(subjects,id)){location.replace('../trainers/');throw new Error('Неизвестный тренажёр')}
const [title,labels,generateTask]=subjects[id];
const help=document.querySelector('#format + p');
if(id==='angles')help.textContent='Выберите тип пары или укажите номер подходящего угла.';
if(id==='speed')help.textContent='В каждом задании укажите характер движения и скорость изменения расстояния.';
if(id==='arithmetic')help.textContent='Введите ответ числом.';
if(id==='quadratic-equations')help.textContent='Корни можно вводить в любом порядке. Для дробей используйте знак «/».';
document.title=title+' · Зачёт · SHIMORINMATH';
document.querySelector('h1').textContent=title;
for(const a of document.querySelectorAll('#routes a')){
 const mode=a.dataset.route;
 a.href=mode==='training'?(id==='speed'?'../../ii-v-prezidente-speed-trainer/':'../'+id+'/'):'?trainer='+id+'&mode='+mode;
}
function number(raw){
 const s=String(raw).trim().replace('−','-').replace(',','.');
 if(!/^[+-]?(?:\d+\s*\/\s*\d+|\d+(?:\.\d+)?|\.\d+)$/.test(s))return NaN;
 const [n,d=1]=s.split('/').map(Number);
 return d?n/d:NaN;
}
let used;
const trainer={
 id,title,labels,planSize:skills=>Math.max(10,skills.length),
 makePlan(skills){
   used=new Set();
   const plan=[],size=this.planSize(skills);
   while(plan.length<size)for(const skill of shuffle(skills)){
      if(plan.length===size)break;
      plan.push({skill,index:plan.length});
   }
   return plan;
 },
 task({skill,index},format){
   let t;
   for(let i=0;i<60;i++){t=generateTask(skill);if(!used.has(t.condition))break}
   used.add(t.condition);
   if(t.a!=null)lastA=t.a;
   return {id:id+'-'+index,skill,format,fields:['Ответ'],...t};
 },
 evaluate(t,raw){
   const entries=t.values.map((_,i)=>raw[i]||'');
   const expected=t.alternatives?t.alternatives.join(' или '):(t.display||t.values.map(show)).join('; ');
   const matches=(value,i)=>typeof value==='string'?value===entries[i]:Math.abs(number(entries[i])-value)<1e-8;
   const correct= t.exact?check(t.exact,entries[0])===true:t.alternatives?t.alternatives.includes(String(number(entries[0]))):
     t.values.every(matches)||!!t.unordered&&[...t.values].reverse().every(matches);
   const issues=correct?[]:t.exact?['Проверьте точное значение ответа.']:t.unordered?['Проверьте оба корня.']:t.fields.flatMap((f,i)=>matches(t.values[i],i)?[]:['Проверьте поле «'+f+'».']);
   return {answer:entries.join('; ')||'—',expected,correct,issues};
 }
};
let fields;
const ui={
 render(t,box,ready){
   box.replaceChildren();box.className='sm-exercise';
   const p=document.createElement('p');
   if(t.markup)p.innerHTML=t.markup;else p.textContent=t.prompt||t.condition;
   box.append(p);
   if(t.diagram){const frame=document.createElement('div');frame.className='sm-figure';box.append(frame);t.diagram(frame)}
   const row=document.createElement('div');row.className='sm-fields';box.append(row);
   fields=t.fields.map((name,i)=>{
     const label=document.createElement('label');label.textContent=name;row.append(label);
     const choice=!i&&t.choices;
     const input=document.createElement(choice?'select':'input');label.append(input);
     if(choice){input.add(new Option('Выберите ответ',''));choice.forEach(s=>input.add(new Option(s,s)))}
     else {input.maxLength=48;input.autocomplete='off';input.spellcheck=false}
     input.addEventListener('input',()=>ready(fields.every((x,j)=>!j&&t.choices?!!x.value:Number.isFinite(number(x.value)))));
     input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat&&!choice){
       e.preventDefault();if(fields[i+1])fields[i+1].focus();else document.getElementById('submit').click()
     }});
     return input;
   });
   fields[0].focus({preventScroll:true});
 },
 answer:()=>fields.map(f=>f.value)
};
SHIMRunAssessment(trainer,ui);
