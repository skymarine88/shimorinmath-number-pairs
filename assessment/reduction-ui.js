"use strict";
globalThis.SHIMReductionUI=(function makeUI(trainer){
 const ns="http://www.w3.org/2000/svg";let value=null;
 const node=(tag,parent,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 function svgEl(tag,attrs,parent){let n=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n}
 function math(el,str){let m=str.match(/^(.*?)([−]?(?:\d+)?π)\/2(.*)$/);if(!m){el.textContent=str;return}el.append(document.createTextNode(m[1]));let f=node("span",el,"math-frac");node("span",f,null,m[2]);node("span",f,null,"2");el.append(document.createTextNode(m[3]))}
 function renderStep(t,root,ready,initial=null){
  value=null;root.replaceChildren();let visual=t.skill==="kt"||t.skill==="quarter",grid=node("div",root,"task-grid"+(visual?"":" solo"));
  let right=node("div",grid);const expr=node("div",right,"math-question");math(expr,t.condition);node("p",right,"muted red-prompt",t.prompt);
  let choices=[];
  const set=(v)=>{value=String(v);choices.forEach(([b,k])=>b.setAttribute("aria-pressed",String(k===value)));ready(true)};
  function control(b,v){choices.push([b,String(v)]);b.setAttribute("aria-pressed","false");b.onclick=()=>set(v)}
  function button(parent,v,label){let b=node("button",parent,null,label);b.type="button";control(b,v);return b}
  if(visual){
   let diagram=node("div",grid,"diagram");let svg=svgEl("svg",{viewBox:"0 0 100 100",role:"group","aria-label":t.skill==="kt"?"Выбор контрольной точки":"Выбор четверти"},diagram);
   const sectors=["M50 50L87 50A37 37 0 0 0 50 13Z","M50 50L50 13A37 37 0 0 0 13 50Z","M50 50L13 50A37 37 0 0 0 50 87Z","M50 50L50 87A37 37 0 0 0 87 50Z"];
   if(t.skill==="quarter")sectors.forEach((d,i)=>{let p=svgEl("path",{d,fill:"#fff",stroke:"#D9E0E8","stroke-width":.3,tabindex:0,role:"button","aria-label":trainer.qnames[i]+" четверть",class:"red-q"},svg);control(p,i+1);p.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();set(i+1)}})});
   svgEl("path",{d:"M4 50H96M50 96V4M93 48L96 50L93 52M48 7L50 4L52 7",stroke:"#748196","stroke-width":.45,fill:"none","pointer-events":"none"},svg);
   svgEl("circle",{cx:50,cy:50,r:37,stroke:"#687484","stroke-width":.55,fill:"none","pointer-events":"none"},svg);
   for(const [x,y,v] of [[97,47,"x"],[53,5,"y"],[46,54,"0"],[70,29,"I"],[30,29,"II"],[30,73,"III"],[70,73,"IV"]])svgEl("text",{x,y,"font-size":3,fill:"#667085","text-anchor":"middle","pointer-events":"none"},svg).textContent=v;
   if(t.skill==="kt")for(const [deg,x,y] of [[0,87,50],[90,50,13],[180,13,50],[270,50,87]]){let b=node("button",diagram,"point-hit");b.type="button";b.style.left=x+"%";b.style.top=y+"%";b.setAttribute("aria-label",["Правая","Верхняя","Левая","Нижняя"][deg/90]+" точка");control(b,deg)}
  }else{const opts=node("div",right,"answer-grid red-options");if(t.skill==="sign"){opts.style.gridTemplateColumns="repeat(2,minmax(0,1fr))";button(opts,"1","+");button(opts,"-1","−")}else for(const s of ["","−"])for(const f of trainer.fn)button(opts,s+f+"(x)",s+f+"(x)")}
  if(initial!==null&&choices.some(([,k])=>k===initial))set(initial);else ready(false);
 }
 let stepAnswers={},isSteps=false;
 function render(t,root,ready){
   stepAnswers={};isSteps=t.skill==="steps";value=null;
   if(!isSteps){renderStep(t,root,ready);return}
   root.replaceChildren();
   const stageText=node("p",root,"muted stage-label");
   const slot=node("div",root,"stage-slot");
   const controls=node("div",root,"actions stage-controls");
   const back=node("button",controls,null,"Предыдущий шаг"),next=node("button",controls,"primary","Следующий шаг");
   back.type=next.type="button";let index=0;
   const order=trainer.stepOrder;
   function show(){
     const k=order[index];stageText.textContent="Шаг "+(index+1)+" из "+order.length+" · "+trainer.stepNames[k];
     back.disabled=index===0;next.hidden=index===order.length-1;next.disabled=true;
     renderStep({...t,skill:k,prompt:trainer.question[k]},slot,selected=>{
       if(selected)stepAnswers[k]=value;
       next.disabled=!selected;
       ready(index===order.length-1&&order.every(s=>stepAnswers[s]!=null));
     },stepAnswers[k]??null);
   }
   back.onclick=()=>{if(index>0){index--;show()}};
   next.onclick=()=>{if(index<order.length-1&&stepAnswers[order[index]]!=null){index++;show()}};
   show();
 }
 return {render,answer:()=>isSteps?{steps:{...stepAnswers}}:{value}};
})(globalThis.SHIMTrainer);
