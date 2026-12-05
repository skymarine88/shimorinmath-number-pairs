"use strict";
globalThis.SHIMReductionUI=(function makeUI(trainer){
 const ns="http://www.w3.org/2000/svg";let value=null;
 const node=(tag,parent,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 function svgEl(tag,attrs,parent){let n=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n}
 function math(el,str){let m=str.match(/^(.*?)([−]?(?:\d+)?π)\/2(.*)$/);if(!m){el.textContent=str;return}el.append(document.createTextNode(m[1]));let f=node("span",el,"math-frac");node("span",f,null,m[2]);node("span",f,null,"2");el.append(document.createTextNode(m[3]))}
 const sectors=["M50 50L87 50A37 37 0 0 0 50 13Z","M50 50L50 13A37 37 0 0 0 13 50Z","M50 50L13 50A37 37 0 0 0 50 87Z","M50 50L50 87A37 37 0 0 0 87 50Z"];
 let stepAnswers={},attempts={},isSteps=false;
 function render(t,root,ready,complete){
  stepAnswers={};attempts={};isSteps=t.skill==="steps";value=null;root.replaceChildren();
  const grid=node("div",root,"red-fixed"+(isSteps?"":" red-mental")),expr=node("div",grid,"math-question");math(expr,t.condition);
  if(!isSteps){
   const opts=node("div",grid,"answer-grid red-options"),buttons=[];
   for(const s of ["","−"])for(const f of trainer.fn){const v=s+f+"(x)",b=node("button",opts,null,v);b.type="button";b.setAttribute("aria-pressed","false");buttons.push(b);b.onclick=()=>{value=v;buttons.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));ready(true)}}
   ready(false);return;
  }
  let stage=0,done=false;const order=trainer.stepOrder,expected={kt:String(t.base),quarter:String(t.quarter),sign:String(t.sign),final:trainer.final(t)},groups={kt:[],quarter:[],sign:[],final:[]},status={};
  const diagram=node("div",grid,"diagram red-circle");
  const svg=svgEl("svg",{viewBox:"0 0 100 100",role:"group","aria-label":"Единичная окружность: контрольные точки и четверти"},diagram);
  function register(b,k,v){groups[k].push({b,v:String(v)});b.setAttribute("data-stage",k);b.setAttribute("data-choice",String(v));b.setAttribute("aria-pressed","false");b.onclick=()=>pick(k,String(v));if(k==="quarter")b.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();pick(k,String(v))}})}
  sectors.forEach((d,i)=>{const p=svgEl("path",{d,fill:"#fff",stroke:"#D9E0E8","stroke-width":.3,role:"button","aria-label":trainer.qnames[i]+" четверть",class:"red-q"},svg);register(p,"quarter",i+1)});
  svgEl("path",{d:"M4 50H96M50 96V4M93 48L96 50L93 52M48 7L50 4L52 7",stroke:"#748196","stroke-width":.45,fill:"none","pointer-events":"none"},svg);
  svgEl("circle",{cx:50,cy:50,r:37,stroke:"#687484","stroke-width":.55,fill:"none","pointer-events":"none"},svg);
  for(const [x,y,v] of [[97,47,"x"],[53,5,"y"],[46,54,"0"],[70,29,"I"],[30,29,"II"],[30,73,"III"],[70,73,"IV"]])svgEl("text",{x,y,"font-size":3,fill:"#667085","text-anchor":"middle","pointer-events":"none"},svg).textContent=v;
  for(const [deg,x,y] of [[0,87,50],[90,50,13],[180,13,50],[270,50,87]]){let b=node("button",diagram,"point-hit");b.type="button";b.style.left=x+"%";b.style.top=y+"%";b.setAttribute("aria-label",["Правая","Верхняя","Левая","Нижняя"][deg/90]+" точка");register(b,"kt",deg)}
  const side=node("div",grid,"red-side");
  function row(k,n){const p=node("div",side,"red-step"),head=node("div",p,"red-step-head");node("strong",head,null,n+". "+trainer.stepNames[k]);status[k]=node("span",head,"red-stage-status");return p}
  row("kt",1);row("quarter",2);
  const signPanel=row("sign",3),signs=node("div",signPanel,"answer-grid red-signs");
  for(const [v,label] of [["1","+"],["-1","−"]]){const b=node("button",signs,null,label);b.type="button";register(b,"sign",v)}
  const finalPanel=row("final",4),opts=node("div",finalPanel,"answer-grid red-options");
  for(const s of ["","−"])for(const f of trainer.fn){const v=s+f+"(x)",b=node("button",opts,null,v);b.type="button";register(b,"final",v)}
  const feedback=node("p",side,"red-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
  const wrongMessages={kt:"Выбранная точка не соответствует положению КТ по модулю полного оборота.",quarter:"Выбранная четверть не соответствует направлению от КТ.",sign:"Знак исходной функции в этой четверти выбран неверно.",final:"Итоговая формула не соответствует знаку или типу контрольной точки."};
  function update(){
   for(const [i,k] of order.entries()){
    const enabled=!done&&i===stage;
    status[k].textContent=i<stage?"✓":i===stage?"Выберите":"—";
    status[k].setAttribute("data-state",i<stage?"correct":i===stage?"active":"pending");
    for(const {b,v} of groups[k]){
     if(k==="quarter"){b.setAttribute("tabindex",enabled?"0":"-1");b.setAttribute("aria-disabled",String(!enabled))}else b.disabled=!enabled;
     const correct=stepAnswers[k]===v;
     b.setAttribute("aria-pressed",String(correct));if(correct)b.setAttribute("data-state","correct");
    }
   }
   for(const [panel,i] of [[signs,2],[opts,3]]){panel.style.visibility=stage>=i?"visible":"hidden";panel.setAttribute("aria-hidden",String(stage<i))}
  }
  function pick(k,v){
   if(done||order[stage]!==k)return;
   const good=v===expected[k];(attempts[k]??=[]).push(v);
   for(const {b} of groups[k])b.removeAttribute("data-state");
   const selected=groups[k].find(x=>x.v===v).b;
   if(!good){selected.setAttribute("data-state","incorrect");status[k].textContent="Ошибка";status[k].setAttribute("data-state","incorrect");feedback.textContent=wrongMessages[k];return}
   stepAnswers[k]=v;selected.setAttribute("data-state","correct");feedback.textContent="";stage++;done=stage===order.length;update();
   if(done){ready(true);if(typeof complete==="function")complete()}
  }
  update();ready(false);
 }
 return {render,answer:()=>isSteps?{steps:{...stepAnswers},attempts:Object.fromEntries(Object.entries(attempts).map(([k,v])=>[k,v.slice()]))}:{value}};
})(globalThis.SHIMTrainer);
