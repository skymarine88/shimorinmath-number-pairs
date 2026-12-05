"use strict";
/* SHIMORINMATH assessment core v0.2. No DOM dependencies. */
globalThis.SHIMAssessment = (function createEngine(){
 const grade=(correct,total)=>{if(!Number.isInteger(correct)||!Number.isInteger(total)||total<=0||correct<0||correct>total)throw Error("Некорректный результат");return 10*correct>=9*total?5:5*correct>=4*total?4:2*correct>=total?3:2};
 const median=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
 function sample(list,count,rng=Math.random){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,count)}
 function makePlan(bank,selected,rng=Math.random){return selected.flatMap(skill=>{const g=bank[skill];if(!g||g.some(x=>x.items.length<x.count))throw Error("Недостаточно заданий");return sample(g.flatMap(x=>sample(x.items,x.count,rng).map(index=>({skill,index,group:x.label}))),g.reduce((n,x)=>n+x.count,0),rng)})}
 function norm(history,skill){const x=history.filter(x=>x.skill===skill&&Number.isInteger(x.total)&&x.total>0&&Number.isInteger(x.correct)&&x.correct<=x.total&&10*x.correct>=9*x.total&&x.answered===x.total&&x.seconds>0&&Number.isFinite(x.seconds)).slice(-1)[0];return x?Math.ceil(2*x.seconds/5)*5:null}
 function summarize(plan,records,seconds,limits={}){const skills=[...new Set(plan.map(x=>x.skill))].map(skill=>{const entries=plan.map((p,i)=>({p,r:records[i]})).filter(x=>x.p.skill===skill);const correct=entries.filter(x=>x.r?.correct).length;const answered=entries.filter(x=>x.r&&!x.r.skipped).length;const total=entries.length;const time=entries.reduce((sum,x)=>sum+(x.r?.seconds||0),0);const limit=limits[skill]||null;return {skill,total,correct,answered,seconds:time,limit,grade:grade(correct,total),percent:100*correct/total}});const total=plan.length,correct=skills.reduce((s,x)=>s+x.correct,0);return {total,correct,answered:skills.reduce((s,x)=>s+x.answered,0),grade:grade(correct,total),percent:100*correct/total,seconds,skills}}
 function remaining(deadline,now){return Math.max(0,deadline-now)}
 return {grade,median,sample,makePlan,norm,summarize,remaining}
})();
