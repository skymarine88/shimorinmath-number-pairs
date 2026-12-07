"use strict";
/* Linear function assessment; exact rational answers, original six training actions. */
globalThis.SHIMTrainer=(function adapter(){
 const id="linear-function",title="Линейная функция",labels={build:"Построить прямую по формуле",read:"Найти k и b по графику",points:"Найти формулу по двум точкам",par:"Параллельные прямые",perp:"Перпендикулярные прямые",pp:"Параллельность и перпендикулярность (смешанный)",axes:"Пересечения с осями",meet:"Пересечение двух прямых"};
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
 const Q=(n,d=1)=>{if(!d)throw Error("zero denominator");const g=gcd(n,d),s=d<0?-1:1;return [n/g*s,d/g*s]};
 const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0]),num=a=>a[0]/a[1],fmt=a=>a[1]===1?String(a[0]):a[0]+"/"+a[1];
 const eq=(k,b)=>"y = "+(k[0]===0?"":k[0]===k[1]?"x":k[0]===-k[1]?"−x":fmt(k).replace("-","−")+"x")+(k[0]===0?fmt(b).replace("-","−"):b[0]===0?"":b[0]>0?" + "+fmt(b):" − "+fmt(neg(b)));
 const coord=p=>"("+p[0]+"; "+p[1]+")";
 const tasks=[],bank={};
 function group(skill,defs){bank[skill]=defs.map(([label,count])=>({label,count,items:[]}))}
 function push(skill,g,t){const n=tasks.length;tasks.push({id:n,skill,...t});bank[skill][g].items.push(n)}
 const slopes=[...new Map([-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].flatMap(n=>[1,2,3].map(d=>Q(n,d))).map(k=>[fmt(k),k])).values()];
 const linePts=(k,b)=>{let p=[];for(let x=-6;x<=6;x++){let y=add(mul(k,Q(x)),b);if(y[1]===1&&Math.abs(y[0])<=7)p.push([x,y[0]])}return p};
 group("build",[["Целые k",5],["Дробные k",5]]);group("read",[["Целые k",5],["Дробные k",5]]);group("points",[["Целые коэффициенты",5],["Дробные коэффициенты",5]]);group("pp",[["Параллельная",5],["Перпендикулярная",5]]);group("axes",[["Целая абсцисса",5],["Дробная абсцисса",5]]);group("meet",[["Две прямые",10]]);
 for(const k of slopes)for(let b0=-6;b0<=6;b0++){
  const b=Q(b0),p=linePts(k,b);if(p.length>=2){for(const skill of ["build","read"])push(skill,k[1]===1?0:1,{k,b,points:p,condition:skill==="build"?"Отметьте две различные точки прямой "+eq(k,b):"Найдите k и b по графику "+String("")})}
  if(k[0]&&Math.abs(b0/num(k))<=10){const x=div(neg(b),k);push("axes",x[1]===1?0:1,{k,b,expected:[x,b],condition:"Найдите пересечения с осями прямой "+eq(k,b)})}
  if(k[0])for(const x of [-4,-2,1,3])for(const y of [-4,-1,2,5]){if(num(add(mul(k,Q(x)),b))===y)continue;for(const perp of [false,true]){const k2=perp?Q(-k[1],k[0]):k,b2=sub(Q(y),mul(k2,Q(x)));push("pp",perp?1:0,{k,b,p:[x,y],perp,expected:[k2,b2],condition:"Составьте уравнение прямой, "+(perp?"перпендикулярной":"параллельной")+" прямой "+eq(k,b)+", проходящей через A"+coord([x,y])})}}
 }
 // Source's integer-coefficient mode favors |k| = 2…5, not 0 or ±1.
 for(const k0 of [-5,-4,-3,-2,2,3,4,5])for(let b0=-5;b0<=5;b0++){let k=Q(k0),b=Q(b0),p=linePts(k,b);for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)push("points",0,{k,b,p1:p[i],p2:p[j],condition:"Найдите формулу y = kx + b по точкам A"+coord(p[i])+" и B"+coord(p[j])})}
 // Source's fractional mode selects two integer points with fractional intercept.
 for(let x1=-6;x1<=4;x1++)for(let x2=x1+2;x2<=6;x2++)for(let y1=-6;y1<=6;y1+=2)for(let y2=-5;y2<=6;y2+=2){const k=Q(y2-y1,x2-x1),b=sub(Q(y1),mul(k,Q(x1)));if(b[1]===1||Math.abs(num(k))>6||Math.abs(num(b))>12)continue;const p1=[x1,y1],p2=[x2,y2];push("points",1,{k,b,p1,p2,condition:"Найдите формулу y = kx + b по точкам A"+coord(p1)+" и B"+coord(p2)})}
 const ks=slopes.filter(k=>k[0]&&Math.abs(num(k))<=5);
 for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)for(const b0 of [-5,-3,-1,1,3,5])for(const d0 of [-4,-2,0,2,4]){let k=ks[i],l=ks[j],b=Q(b0),d=Q(d0),x=div(sub(d,b),sub(k,l)),y=add(mul(k,x),b);if(Math.abs(num(x))>9||Math.abs(num(y))>7||Math.abs(num(x)-Math.round(num(x)))<.15||Math.abs(num(y)-Math.round(num(y)))<.15||x[1]>20||y[1]>20)continue;push("meet",0,{k,b,l,d,expected:[x,y],condition:"Найдите точку пересечения прямых "+eq(k,b)+" и "+eq(l,d)})}
 // Separate variants reuse the original bank and preserve existing task IDs.
 bank.par=[{label:"Параллельная",count:3,items:bank.pp[0].items}];
 bank.perp=[{label:"Перпендикулярная",count:3,items:bank.pp[1].items}];
 function task(p){const t=tasks[p.index];if(!t||!(t.skill===p.skill||t.skill==="pp"&&(p.skill==="par"&&!t.perp||p.skill==="perp"&&t.perp)))throw Error("task");return {...t,skill:p.skill,format:"exact"}}
 // Exact comparison of fractions and finite decimals, no tolerance loophole.
 function parse(s){if(typeof s!=="string")return null;s=s.trim().replace(/−/g,"-").replace(/,/g,".");if(s.length>80)return null;function part(v){if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))return null;const sign=v.startsWith("-")?-1n:1n,z=v.replace(/^[+-]/,"").split("."),dec=z[1]||"";return [sign*BigInt((z[0]||"0")+dec),10n**BigInt(dec.length)]}let p=s.split("/");if(p.length>2)return null;let x=part(p[0]);if(!x)return null;if(p.length===1)return x;let y=part(p[1]);return y&&y[0]!==0n?[x[0]*y[1],x[1]*y[0]]:null}
 function equal(s,q){let p=parse(s);return !!p&&p[0]*BigInt(q[1])===p[1]*BigInt(q[0])}
 function evaluate(t,a={}){
  if(t.skill==="build"){const p=Array.isArray(a.points)?a.points:[],issues=[];if(p.length!==2)issues.push("Нужно отметить две различные точки.");else{if(p[0][0]===p[1][0])issues.push("Абсциссы точек должны различаться.");for(const [i,z] of p.entries())if(!Number.isInteger(z[0])||!Number.isInteger(z[1])||num(add(mul(t.k,Q(z[0])),t.b))!==z[1])issues.push("Точка "+(i+1)+" не лежит на заданной прямой.")}return {correct:!issues.length,answer:p.length?p.map(coord).join("; "):"не указано",expected:eq(t.k,t.b)+"; например "+t.points.slice(0,2).map(coord).join("; "),issues}}
  const expected=t.expected||[t.k,t.b],names=t.skill==="axes"?["x на Ox","y на Oy"]:t.skill==="meet"?["x","y"]:["k","b"],values=a.values||[],issues=[];
  for(let i=0;i<2;i++)if(!equal(values[i],expected[i]))issues.push(names[i]+": "+(values[i]==null||!String(values[i]).trim()?"ответ не указан.":!parse(values[i])?"некорректная запись числа.":t.skill==="axes"?(i===0?"При y = 0 решите kx + b = 0.":"При x = 0 ордината равна b."):t.skill==="meet"?(i===0?"Приравняйте правые части уравнений.":"Подставьте найденную абсциссу в любое из уравнений."):["par","perp","pp"].includes(t.skill)?(i===0?t.perp?"Для перпендикулярных прямых k₁k₂ = −1.":"Для параллельных прямых угловые коэффициенты равны.":"Подставьте координаты A в y = kx + b."):i===0?"Найдите отношение приращения y к приращению x.":"Подставьте координаты точки в y = kx + b."));
  return {correct:!issues.length,answer:names.map((n,i)=>n+" = "+(values[i]||"не указано")).join("; "),expected:names.map((n,i)=>n+" = "+fmt(expected[i])).join("; "),issues}
 }
 // Full lengths: rapid graph skills use 10, labor-intensive algebra uses 3.
 const fullCounts={build:10,read:10,points:3,par:3,perp:3,pp:3,axes:3,meet:3};
 const defaultSkills=["build","read","points","pp","axes","meet"];
 function normalizeSelection(selected){const set=new Set(selected);if(set.has("pp")||set.has("par")&&set.has("perp")){set.delete("par");set.delete("perp");set.add("pp")}return Object.keys(labels).filter(k=>set.has(k))}
 function selectChange(selected,changed){let set=new Set(selected);if(changed==="pp"&&set.has("pp")){set.delete("par");set.delete("perp")}if((changed==="par"||changed==="perp")&&set.has(changed))set.delete("pp");return normalizeSelection([...set])}
 function allocation(selected){
   const keys=normalizeSelection(selected);
   if(!keys.length||keys.some(k=>!fullCounts[k]))throw Error("Выберите навыки");
   const total=Math.min(10,keys.reduce((sum,k)=>sum+fullCounts[k],0)),counts=Object.fromEntries(keys.map(k=>[k,0]));
   let left=total,eligible=keys;
   while(left){
     eligible=keys.filter(k=>counts[k]<fullCounts[k]);
     if(left<eligible.length)break;
     eligible.forEach(k=>counts[k]++);left-=eligible.length;
   }
   return {total,counts,eligible,left};
 }
 function planSize(selected){return selected.length?allocation(selected).total:0}
 function available(k,norms){return Number.isFinite(norms[k])&&norms[k]>0}
 function planLimits(plan,norms){
   const out={};for(const p of plan){const k=p.skill,base=k==="pp"?(tasks[p.index].perp?"perp":"par"):k;
     if(!available(base,norms)||out[k]===null){out[k]=null;continue}
     out[k]=(out[k]||0)+norms[base]/fullCounts[base];
   }return out;
 }
 function limitRange(selected,norms){
   selected=normalizeSelection(selected);
   if(!selected.length||selected.some(k=>k==="pp"?!(available("par",norms)&&available("perp",norms)):!available(k,norms)))return null;
   const {counts,eligible,left}=allocation(selected),rates=[];
   function visit(i,remaining,extra){
     if(remaining<0||remaining>eligible.length-i)return;
     if(i<eligible.length){visit(i+1,remaining,extra);if(remaining)visit(i+1,remaining-1,[...extra,eligible[i]]);return}
     if(remaining)return;
     let base=0,mixed=0;for(const [k,n] of Object.entries(counts)){const count=n+(extra.includes(k)?1:0);if(k==="pp")mixed=count;else base+=count*norms[k]/fullCounts[k]}
     if(!mixed){rates.push(base);return}
     for(const parCount of new Set([Math.floor(mixed/2),Math.ceil(mixed/2)]))rates.push(base+(parCount*norms.par+(mixed-parCount)*norms.perp)/3);
   }
   visit(0,left,[]);
   const round=x=>Math.ceil((x-1e-9)/5)*5;return [round(Math.min(...rates)),round(Math.max(...rates))];
 }
 // Sample slope magnitudes first, then intercepts: distinct slopes rather than distinct task IDs.
 function makePlan(selected,rng=Math.random){
   const A=globalThis.SHIMAssessment,{counts,eligible,left,total}=allocation(selected);
   for(const k of A.sample(eligible,left,rng))counts[k]++;
   const plan=A.sample(Object.entries(counts).flatMap(([skill,count])=>{
     const groups=bank[skill],base=Math.floor(count/groups.length),extra=new Set(A.sample(groups.map((_,i)=>i),count%groups.length,rng));
     if(skill==="par"||skill==="perp"){
       const pool=groups[0].items,used=new Set(),chosen=[];
       // For a full short variant, both signs and integer/fractional coefficients occur, with no repeated slope magnitude.
       const types=count===3?A.sample(["integer","proper","improper"],3,rng):A.sample(["integer","proper","improper"],count,rng);
       const signs=A.sample(count===3?(rng()<.5?[1,1,-1]:[1,-1,-1]):count===2?[1,-1]:[rng()<.5?1:-1],count,rng);
       for(let i=0;i<count;i++){
         const candidates=pool.filter(index=>{const k=tasks[index].k,v=Math.abs(num(k));return Math.sign(k[0])===signs[i]&&!used.has(v)&&(types[i]==="integer"?k[1]===1&&v>=2:types[i]==="proper"?v>0&&v<1:v>1&&k[1]>1)});
         const index=A.sample(candidates,1,rng)[0];if(index===undefined)throw Error("Slope category unavailable");used.add(Math.abs(num(tasks[index].k)));chosen.push({skill,index,group:groups[0].label});
       }return chosen;
     }
     return groups.flatMap((g,i)=>A.sample(g.items,base+(extra.has(i)?1:0),rng).map(index=>({skill,index,group:g.label})));
   }),total,rng);
   if(plan.length!==total)throw Error("Incomplete plan");
   const count=plan.filter(p=>p.skill==="read").length;
   if(!count)return plan;
   const byMagnitude=new Map();
   for(const g of bank.read)for(const index of g.items){
     const t=tasks[index],v=Math.abs(num(t.k)),k=fmt(Q(Math.abs(t.k[0]),t.k[1]));
     if(!byMagnitude.has(k))byMagnitude.set(k,{v,items:[]});
     byMagnitude.get(k).items.push(index);
   }
   const pool=[...byMagnitude.values()],sample=(x,n)=>A.sample(x,n,rng);
   const one=sample(pool.filter(m=>m.v===0||m.v===1),1);
   const integers=sample(pool.filter(m=>m.v>=2&&Number.isInteger(m.v)),4);
   const proper=sample(pool.filter(m=>m.v>0&&m.v<1),2);
   const improper=sample(pool.filter(m=>m.v>1&&!Number.isInteger(m.v)),3);
   const chosen=[];
   function addMagnitudes(mags,signs){
     for(let i=0;i<mags.length;i++){
       const m=mags[i],sign=signs[i];
       const items=m.items.filter(index=>sign===0||Math.sign(tasks[index].k[0])===sign);
       if(!items.length)throw Error("Missing slope sign");
       // Prefer unused intercepts, and keep sign/zero cases varied.
       const unused=items.filter(index=>!chosen.some(p=>tasks[p.index].b[0]===tasks[index].b[0]));
       const index=sample(unused.length?unused:items,1)[0],t=tasks[index];
       chosen.push({skill:"read",index,group:t.k[1]===1?"Целые k":"Дробные k"});
     }
   }
   addMagnitudes(one,[0]);
   addMagnitudes(integers,sample([1,1,-1,-1],4));
   addMagnitudes(proper,sample([1,-1],2));
   addMagnitudes(improper,sample(rng()<.5?[1,1,-1]:[1,-1,-1],3));
   if(chosen.length!==10)throw Error("Incomplete slope sample");
   const replacements=sample(chosen,count);let j=0;
   return plan.map(p=>p.skill==="read"?replacements[j++]:p);
 }
 // Three complete algebra tasks have a discrete marking scale; mixed totals retain the common percentage scale.
 function gradeReport(report){
   for(const s of report.skills){
     if(fullCounts[s.skill]===3&&s.total===3){s.grade=s.correct+2;s.gradingPolicy="three-task";}
   }
   if(report.skills.length===1&&report.skills[0].gradingPolicy==="three-task"){
     report.grade=report.skills[0].grade;report.gradingPolicy="three-task";
   }
   return report;
 }
 return {id,title,labels,bank,tasks,task,evaluate,Q,num,fmt,eq,parse,equal,coord,makePlan,fullCounts,planSize,planLimits,limitRange,gradeReport,defaultSkills,normalizeSelection,selectChange};
})();
