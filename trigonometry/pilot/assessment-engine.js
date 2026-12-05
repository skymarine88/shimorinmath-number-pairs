"use strict";
/* SHIMORINMATH assessment core v0.3. No DOM dependencies. */
globalThis.SHIMAssessment = (function createEngine(){
 const grade=(correct,total)=>{if(!Number.isInteger(correct)||!Number.isInteger(total)||total<=0||correct<0||correct>total)throw Error("Некорректный результат");return 10*correct>=9*total?5:5*correct>=4*total?4:2*correct>=total?3:2};
 const median=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
 function sample(list,count,rng=Math.random){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,count)}
 function makePlan(bank,selected,rng=Math.random){
 const skills=[...new Set(selected)],total=10;if(!skills.length||skills.length>total)throw Error("Выберите навыки");
 const base=Math.floor(total/skills.length),extras=new Set(sample(skills,total%skills.length,rng));
 const plan=skills.flatMap(skill=>{const g=bank[skill];if(!g)throw Error("Неизвестный навык");const count=base+(extras.has(skill)?1:0);
 if(skills.length===1){const quota=g.reduce((n,x)=>n+x.count,0);if(quota===total&&g.every(x=>x.items.length>=x.count))return g.flatMap(x=>sample(x.items,x.count,rng).map(index=>({skill,index,group:x.label})))}
 const pool=[...new Map(g.flatMap(x=>x.items.map(index=>[index,{skill,index,group:x.label}]))).values()];if(pool.length<count)throw Error("Недостаточно заданий");return sample(pool,count,rng)});
 if(plan.length!==total||new Set(plan.map(x=>x.skill+":"+x.index)).size!==total)throw Error("Ошибка формирования варианта");return sample(plan,total,rng);
 }
 function planLimits(plan,full){const counts={};for(const p of plan)counts[p.skill]=(counts[p.skill]||0)+1;return Object.fromEntries(Object.entries(counts).map(([skill,count])=>[skill,Number.isFinite(full[skill])&&full[skill]>0?full[skill]*count/10:null]))}
 function totalLimit(limits){const a=Object.values(limits);return a.length&&a.every(x=>Number.isFinite(x)&&x>0)?Math.ceil(a.reduce((sum,x)=>sum+x,0)/5)*5:null}
 function limitRange(skills,full){const n=skills.length;if(!n||n>10||skills.some(x=>!Number.isFinite(full[x])||full[x]<=0))return null;const rates=skills.map(x=>full[x]/10).sort((a,b)=>a-b),base=Math.floor(10/n),extra=10%n,common=base*rates.reduce((a,b)=>a+b,0);return [Math.ceil((common+rates.slice(0,extra).reduce((a,b)=>a+b,0))/5)*5,Math.ceil((common+rates.slice(n-extra).reduce((a,b)=>a+b,0))/5)*5]}

 function norm(history,skill){const x=history.filter(x=>x.skill===skill&&Number.isInteger(x.total)&&x.total>0&&Number.isInteger(x.correct)&&x.correct<=x.total&&10*x.correct>=9*x.total&&x.answered===x.total&&x.seconds>0&&Number.isFinite(x.seconds)).slice(-1)[0];return x?Math.ceil(2*x.seconds/5)*5:null}
 function summarize(plan,records,seconds,limits={}){const skills=[...new Set(plan.map(x=>x.skill))].map(skill=>{const entries=plan.map((p,i)=>({p,r:records[i]})).filter(x=>x.p.skill===skill);const correct=entries.filter(x=>x.r?.correct).length;const answered=entries.filter(x=>x.r&&!x.r.skipped).length;const total=entries.length;const time=entries.reduce((sum,x)=>sum+(x.r?.seconds||0),0);const limit=limits[skill]||null;return {skill,total,correct,answered,seconds:time,limit,grade:grade(correct,total),percent:100*correct/total}});const total=plan.length,correct=skills.reduce((s,x)=>s+x.correct,0);return {total,correct,answered:skills.reduce((s,x)=>s+x.answered,0),grade:grade(correct,total),percent:100*correct/total,seconds,skills}}
 function remaining(deadline,now){return Math.max(0,deadline-now)}
 return {grade,median,sample,makePlan,planLimits,totalLimit,limitRange,norm,summarize,remaining}
})();
