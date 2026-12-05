"use strict";
/* Adapter: exact angle table retained from unit-circle.html. */
globalThis.SHIMTrainer = (function adapter(angles){
 const labels={given:"Значение по готовой окружности",place:"Положение точки и значение",mental:"Значение без рисунка"};
 const fnNames={sin:"sin",cos:"cos",tan:"tg",cot:"ctg"};
 const fnKeys=Object.keys(fnNames);
 const options=['-1','-√3/2','-√2/2','-1/2','1/2','√2/2','√3/2','1','0','не существует','-√3','-√3/3','√3/3','√3'];
 const tasks=[];const bank={};
 function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1}
 function radians(deg){if(!deg)return "0";const g=gcd(deg,180),n=deg/g,d=180/g,abs=Math.abs(n);return (n<0?"−":"")+(abs===1?"":abs)+"π"+(d===1?"":"/"+d)}
 function fmtAngle(deg,fmt){return fmt==="deg"?String(deg).replace("-","−")+"°":radians(deg)}
 for(const skill of Object.keys(labels)){
  const groups=fnKeys.map((fn,i)=>({label:fnNames[fn],count:i<2?3:2,items:[]}));
  for(const [j,fn] of fnKeys.entries())for(const base of angles)for(let k=-3;k<=3;k++){
   const deg=base.deg+360*k;if(deg < -1080||deg>1080)continue;
   const val=base[fn]==="не определено"?"не существует":base[fn];
   const id=tasks.length;tasks.push({id,skill,fn,deg,base:base.deg,expected:val});groups[j].items.push(id)
  }bank[skill]=groups
 }
 function task(p,fmt,rng=Math.random){const t=tasks[p.index];if(!t||t.skill!==p.skill)throw Error("task");const format=fmt==="mix"?(rng()<.5?"deg":"rad"):fmt;return {...t,format,condition:fnNames[t.fn]+" ("+fmtAngle(t.deg,format)+")"}}
 function evaluate(t,answer){
  const issues=[],expected=t.skill==="place"?"Точка "+fmtAngle(t.base,"deg")+"; значение "+t.expected:t.expected;
  if(t.skill==="place"&&answer.point!==t.base)issues.push(answer.point==null?"Положение точки не указано":"Угол на окружности: "+fmtAngle(answer.point,"deg")+". Требуется "+fmtAngle(t.base,"deg")+".");
  if(answer.value!==t.expected){
   if(answer.value==null)issues.push("Значение функции не указано.");
   else if(t.expected==="не существует")issues.push(t.fn==="tan"?"Тангенс не определён при cos α = 0.":"Котангенс не определён при sin α = 0.");
   else if(answer.value==="не существует")issues.push("Для этого угла функция определена.");
   else if(answer.value.replace("-","")===t.expected.replace("-",""))issues.push("Неверный знак значения функции.");
   else issues.push("Неверное табличное значение. Проверьте угол и выбранную функцию.");
  }
  return {correct:issues.length===0,answer:(t.skill==="place"?"Точка "+(answer.point==null?"не указана":fmtAngle(answer.point,"deg"))+"; значение ":"")+(answer.value??"не указано"),expected,issues}
 }
 return {id:"unit-circle",title:"Табличные углы и единичная окружность",labels,bank,tasks,angles,options,task,evaluate,radians,fnNames};
})([{"deg":0,"rad":"0","cos":"1","sin":"0","tan":"0","cot":"не определено"},{"deg":30,"rad":"π/6","cos":"√3/2","sin":"1/2","tan":"√3/3","cot":"√3"},{"deg":45,"rad":"π/4","cos":"√2/2","sin":"√2/2","tan":"1","cot":"1"},{"deg":60,"rad":"π/3","cos":"1/2","sin":"√3/2","tan":"√3","cot":"√3/3"},{"deg":90,"rad":"π/2","cos":"0","sin":"1","tan":"не определено","cot":"0"},{"deg":120,"rad":"2π/3","cos":"-1/2","sin":"√3/2","tan":"-√3","cot":"-√3/3"},{"deg":135,"rad":"3π/4","cos":"-√2/2","sin":"√2/2","tan":"-1","cot":"-1"},{"deg":150,"rad":"5π/6","cos":"-√3/2","sin":"1/2","tan":"-√3/3","cot":"-√3"},{"deg":180,"rad":"π","cos":"-1","sin":"0","tan":"0","cot":"не определено"},{"deg":210,"rad":"7π/6","cos":"-√3/2","sin":"-1/2","tan":"√3/3","cot":"√3"},{"deg":225,"rad":"5π/4","cos":"-√2/2","sin":"-√2/2","tan":"1","cot":"1"},{"deg":240,"rad":"4π/3","cos":"-1/2","sin":"-√3/2","tan":"√3","cot":"√3/3"},{"deg":270,"rad":"3π/2","cos":"0","sin":"-1","tan":"не определено","cot":"0"},{"deg":300,"rad":"5π/3","cos":"1/2","sin":"-√3/2","tan":"-√3","cot":"-√3/3"},{"deg":315,"rad":"7π/4","cos":"√2/2","sin":"-√2/2","tan":"-1","cot":"-1"},{"deg":330,"rad":"11π/6","cos":"√3/2","sin":"-1/2","tan":"-√3/3","cot":"-√3"}]);
