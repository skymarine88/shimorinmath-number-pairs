"use strict";
globalThis.SHIMUnitCircleUI = (function makeUI(trainer){
 const ns="http://www.w3.org/2000/svg";let state={point:null,value:null};
 const node=(tag,parent,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 function svgEl(tag,attrs,parent){let n=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n}
 function math(el,str){let s=String(str).replaceAll("-","−");if(s.includes("/")){let [a,b]=s.split("/");let f=node("span",el,"math-frac");node("span",f,null,a);node("span",f,null,b)}else el.textContent=s}
 const xy=deg=>[50+37*Math.cos(deg*Math.PI/180),50-37*Math.sin(deg*Math.PI/180)];
 function render(t,root,ready){
  state={point:null,value:null};root.replaceChildren();
  let grid=node("div",root,"task-grid"+(t.skill==="mental"?" solo":"")),diagram=null,svg=null,marks=null,label=null;
  function paintPoint(deg){marks.replaceChildren();let [x,y]=xy(deg);svgEl("path",{d:`M50 50L${x} ${y}`,stroke:"#E06357","stroke-width":.7,fill:"none"},marks);svgEl("path",{d:`M${x} ${y}V50M${x} ${y}H50`,stroke:"#E06357","stroke-width":.5,"stroke-dasharray":"2 1.5",fill:"none"},marks);svgEl("circle",{cx:x,cy:y,r:1.7,fill:"#E06357",stroke:"#943F35","stroke-width":.3},marks)}
  if(t.skill!=="mental"){
   const left=node("div",grid);label=node("p",left,"muted point-label",t.skill==="place"?"Выберите положение точки":"Положение точки задано");
   diagram=node("div",left,"diagram");svg=svgEl("svg",{viewBox:"0 0 100 100",role:"img","aria-label":"Единичная окружность"},diagram);
   svgEl("path",{d:"M4 50H96M50 96V4",stroke:"#748196","stroke-width":.45,fill:"none"},svg);
   svgEl("path",{d:"M93 48L96 50L93 52M48 7L50 4L52 7",stroke:"#748196","stroke-width":.45,fill:"none"},svg);
   svgEl("circle",{cx:50,cy:50,r:37,stroke:"#687484","stroke-width":.55,fill:"none"},svg);
   for(const [x,y,v] of [[97,47,"x"],[53,5,"y"],[46,54,"0"]])svgEl("text",{x,y,"font-size":3,fill:"#667085"},svg).textContent=v;
   for(const a of trainer.angles){let [x,y]=xy(a.deg);svgEl("circle",{cx:x,cy:y,r:.8,fill:"#687484"},svg)}
   marks=svgEl("g",{},svg);
   if(t.skill==="given")paintPoint(t.base);
   else for(const [i,a] of trainer.angles.entries()){let [x,y]=xy(a.deg),b=node("button",diagram,"point-hit");b.type="button";b.style.left=x+"%";b.style.top=y+"%";b.setAttribute("aria-label","Точка "+(i+1)+" против часовой стрелки от положительной полуоси x");b.setAttribute("aria-pressed","false");b.onclick=()=>{state.point=a.deg;diagram.querySelectorAll("button").forEach(z=>z.setAttribute("aria-pressed",String(z===b)));paintPoint(a.deg);label.textContent="Положение выбрано";ready(state.value!==null)}}
  }
  const right=node("div",grid),question=node("div",right,"math-question");const [fn,...rest]=t.condition.split(" ");question.append(document.createTextNode(fn+" ("));const a=node("span",question);math(a,rest.join(" ").slice(1,-1));question.append(document.createTextNode(")"));
  const answers=node("div",right,"answer-grid");for(const v of trainer.options){let b=node("button",answers,v==="не существует"?"undefined":null);b.type="button";math(b,v);b.setAttribute("aria-pressed","false");b.setAttribute("aria-label",v);b.onclick=()=>{state.value=v;answers.querySelectorAll("button").forEach(z=>z.setAttribute("aria-pressed",String(z===b)));ready(t.skill!=="place"||state.point!==null)}}
  ready(false);
 }
 return {render,answer:()=>({...state})};
})(globalThis.SHIMTrainer);
