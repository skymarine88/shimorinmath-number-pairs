"use strict";
/* Original reduction algorithm: acute x, KT ± x or x ± KT, −1080°…1080°. */
globalThis.SHIMTrainer=(function adapter(){
 const id="reduction",title="Формулы приведения",labels={steps:"Пошаговое приведение",final:"Итоговый ответ (в уме)"};
 const fn=["sin","cos","tg","ctg"],co={sin:"cos",cos:"sin",tg:"ctg",ctg:"tg"},signs={sin:[1,1,-1,-1],cos:[1,-1,-1,1],tg:[1,-1,1,-1],ctg:[1,-1,1,-1]};
 const tasks=[],bank={};
 const mod=d=>((d%360)+360)%360;
 const rad=d=>{const k=d/90;if(!k)return"0";const a=Math.abs(k),n=a%2?a:a/2;return(k<0?"−":"")+(n===1?"":n)+"π"+(a%2?"/2":"")};
 const ktText=(d,fmt)=>fmt==="rad"?rad(d):String(d).replace("-","−")+"°";
 const expression=(t,fmt)=>{const a=ktText(Math.abs(t.shown),fmt),p=t.direction;return t.f+" ("+(t.order==="kt"?ktText(t.shown,fmt)+(p===1?" + ":" − ")+"x":"x"+(p*(t.shown<0?-1:1)===1?" + ":" − ")+a)+")"};
 for(const skill of Object.keys(labels)){
  const groups=fn.map((f,i)=>({label:f,count:i<2?3:2,items:[]}));
  for(const [j,f] of fn.entries())for(let k=-12;k<=12;k++)for(const order of ["kt","x"])for(const direction of [1,-1]){
   // At x ± 0 both written forms coincide; retain just one.
   if(k===0&&order==="x"&&direction===-1)continue;
   const shown=90*k,ctrl=order==="kt"?shown:direction*shown,op=order==="kt"?direction:1,base=mod(ctrl),quarter=Math.floor(mod(base+op*45)/90)+1,sign=signs[f][quarter-1],mapped=base%180===90?co[f]:f;
   const t={id:tasks.length,skill,f,shown,ctrl,op,base,quarter,sign,mapped,order,direction};
   tasks.push(t);
   // x ± (−a) repeats x ∓ a. Retain the old task IDs for saved reports.
   if(order!=="x"||k>=0)groups[j].items.push(t.id)
  }bank[skill]=groups;
 }
 function makePlan(selected,rng=Math.random){
   const engine=globalThis.SHIMAssessment;
   const plan=engine.makePlan(bank,selected,rng),seen=new Set();
   // A mixed plan may select the same expression for the two response modes.
   for(const p of plan){
     const key=i=>expression(tasks[i],"deg");
     if(seen.has(key(p.index))){
       const pool=bank[p.skill].find(g=>g.label===p.group).items.filter(i=>!seen.has(key(i)));
       p.index=engine.sample(pool,1,rng)[0];
     }
     seen.add(key(p.index));
   }
   return plan;
 }
 const final=t=>(t.sign<0?"−":"")+t.mapped+"(x)";
 const qnames=["I","II","III","IV"],question={kt:"Выберите положение контрольной точки.",quarter:"Выберите четверть, в которую попадает угол.",sign:"Определите знак исходной функции.",final:"Выберите итоговую формулу."};
 function task(p,fmt,rng=Math.random){const t=tasks[p.index];if(!t||t.skill!==p.skill)throw Error("task");const format=fmt==="mix"?(rng()<.5?"deg":"rad"):fmt;return {...t,format,condition:expression(t,format),prompt:question[t.skill]||"Выполните приведение по этапам."}}
 function evaluateStep(t,a){const v=a.value,expected=t.skill==="kt"?String(t.base):t.skill==="quarter"?String(t.quarter):t.skill==="sign"?String(t.sign):final(t);const display=x=>x==null?"не указано":t.skill==="kt"?x+"°":t.skill==="quarter"?qnames[Number(x)-1]:t.skill==="sign"?x==="1"?"+":"−":x;
 let issues=[];if(v!==expected){if(v==null)issues.push("Ответ не указан.");else if(t.skill==="kt")issues.push("Контрольная точка: "+ktText(t.ctrl,t.format)+", её положение по модулю полного оборота — "+t.base+"°.");else if(t.skill==="quarter")issues.push("От контрольной точки "+t.base+"° движение "+(t.op===1?"против":"по")+" часовой стрелке на острый угол ведёт в "+qnames[t.quarter-1]+" четверть.");else if(t.skill==="sign")issues.push("В "+qnames[t.quarter-1]+" четверти исходная функция "+t.f+" "+(t.sign===1?"положительна.":"отрицательна."));else{if(v.startsWith("−")!==(t.sign<0))issues.push("Неверный знак: "+t.f+" в "+qnames[t.quarter-1]+" четверти "+(t.sign===1?"положительна.":"отрицательна."));if(v.replace(/^−/,"")!==t.mapped+"(x)")issues.push(t.base%180===90?"Контрольная точка на вертикальной оси: функция меняется на кофункцию.":"Контрольная точка на горизонтальной оси: функция сохраняется.")}}
 return {correct:v===expected,answer:display(v),expected:display(expected),issues};
 }
 const stepOrder=["kt","quarter","sign","final"],stepNames={kt:"Контрольная точка",quarter:"Четверть",sign:"Знак",final:"Итоговая формула"};
 function evaluate(t,a){
   if(t.skill!=="steps")return evaluateStep(t,a);
   const steps=stepOrder.map(skill=>{
     const picks=Array.isArray(a.attempts?.[skill])?a.attempts[skill]:a.steps?.[skill]!=null?[a.steps[skill]]:[];
     const submitted=evaluateStep({...t,skill},{value:a.steps?.[skill]});
     const tried=picks.map(value=>evaluateStep({...t,skill},{value}));
     const errors=tried.filter(x=>!x.correct);
     return {step:skill,label:stepNames[skill],...submitted,correct:submitted.correct&&errors.length===0,completed:submitted.correct,attempts:tried.map(x=>({answer:x.answer,correct:x.correct})),issues:[...new Set([...errors.flatMap(x=>x.issues),...submitted.issues])]};
   });
   return {correct:steps.every(x=>x.correct),answer:steps.map(x=>x.label+": "+(x.attempts.length?x.attempts.map(y=>y.answer).join(" → "):x.answer)).join("; "),expected:steps.map(x=>x.label+": "+x.expected).join("; "),issues:steps.flatMap(x=>x.issues.map(v=>x.label+": "+v)),steps};
 }
 return {id,title,labels,bank,tasks,makePlan,task,evaluate,fn,final,qnames,stepOrder,stepNames,question};
})();
