"use strict";
globalThis.SHIMLinearUI=(function makeUI(T){
 const palette=globalThis.SHIMGraphPalette;
 const ns="http://www.w3.org/2000/svg";
 let current={};
 const el=(tag,parent,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const S=(tag,parent,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n};
 const X=x=>270+22*x,Y=y=>218-22*y;
 function formula(parent,txt){let parts=String(txt).split(/(−?\d+\/\d+)/g);for(const p of parts){if(/^(−?\d+)\/(\d+)$/.test(p)){const [n,d]=p.split("/"),f=el("span",parent,"math-frac");el("span",f,null,n);el("span",f,null,d)}else parent.append(document.createTextNode(p))}}
 function graph(parent,t,ready){
  const wrap=el("div",parent,"linear-board"),svg=S("svg",wrap,{viewBox:"0 0 540 436",role:t.skill==="build"?"group":"img","aria-label":t.skill==="build"?"Координатная сетка для построения прямой. Стрелки перемещают курсор, Enter отмечает точку.":"Координатная плоскость с графиком"});
  const defs=S("defs",svg,{}),clip=S("clipPath",defs,{id:"linear-clip"});S("rect",clip,{x:X(-10),y:Y(8),width:440,height:352});
  for(let x=-10;x<=10;x++)S("line",svg,{x1:X(x),x2:X(x),y1:Y(8),y2:Y(-8),stroke:palette.grid,"stroke-width":.8});
  for(let y=-8;y<=8;y++)S("line",svg,{x1:X(-10),x2:X(10),y1:Y(y),y2:Y(y),stroke:palette.grid,"stroke-width":.8});
  const ink=palette.axis;
  S("path",svg,{d:"M"+X(-10)+" "+Y(0)+"H"+(X(10)+12)+"M"+X(0)+" "+Y(-8)+"V"+(Y(8)-12),stroke:ink,"stroke-width":2.4,fill:"none"});
  S("path",svg,{d:`M${X(10)+3} ${Y(0)-4}l10 4 -10 4Z M${X(0)-4} ${Y(8)-3}l4 -10 4 10Z`,fill:ink});
  let ticks="";
  for(let x=-10;x<=10;x++)if(x)ticks+="M"+X(x)+" "+(Y(0)-3)+"v6";
  for(let y=-8;y<=8;y++)if(y)ticks+="M"+(X(0)-3)+" "+Y(y)+"h6";
  S("path",svg,{d:ticks,stroke:ink,"stroke-width":1.6});
  const tx=(x,y,v,extra={})=>{S("text",svg,{x,y,"font-size":14,fill:ink,stroke:palette.paper,"stroke-width":2,"paint-order":"stroke","text-anchor":"middle",...extra}).textContent=v};
  for(let x=-10;x<=10;x++)if(x)tx(X(x),Y(0)+18,x,{class:x%2?"axis-minor":"axis-value"});
  for(let y=-8;y<=8;y++)if(y)tx(X(0)-7,Y(y)+5,y,{"text-anchor":"end",class:y%2?"axis-minor":"axis-value"});
  tx(X(0)+9,Y(0)+18,"0",{class:"axis-value"});
  const letter={"font-style":"italic","font-weight":600,"font-size":19};
  tx(X(10)+17,Y(0)-7,"x",letter);tx(X(0)+14,Y(8)-11,"y",letter);
  const layer=S("g",svg,{"clip-path":"url(#linear-clip)"}),marks=S("g",svg,{});
  function line(k,b,color,host=layer){S("line",host,{x1:X(-10),y1:Y(k*-10+b),x2:X(10),y2:Y(k*10+b),stroke:color,"stroke-width":2.5,"stroke-linecap":"round"})}
  function point(p,label,host=marks){S("circle",host,{cx:X(p[0]),cy:Y(p[1]),r:5,fill:palette.point,stroke:palette.paper,"stroke-width":1});if(label)tx(X(p[0])+10,Y(p[1])-10,label,{"font-weight":"700","paint-order":"stroke",stroke:palette.paper,"stroke-width":3})}
  if(t.skill==="read"||["pp","par","perp"].includes(t.skill)||t.skill==="meet")line(T.num(t.k),T.num(t.b),palette.curve);
  if(t.skill==="meet")line(T.num(t.l),T.num(t.d),palette.auxiliary);
  if(t.skill==="points"){point(t.p1,"A");point(t.p2,"B")}
  if(["pp","par","perp"].includes(t.skill))point(t.p,"A");
  if(t.skill!=="build"&&t.skill!=="axes")return;
  const interactive=t.skill==="build";
  let pts=[],cursor=[0,0],cursorNode=S("circle",svg,{cx:X(0),cy:Y(0),r:8,fill:"none",stroke:palette.cursor,"stroke-width":2,visibility:"hidden","pointer-events":"none"});
  const work=S("g",layer,{}),dots=S("g",marks,{}),controls=el("div",wrap,"linear-graph-controls"),hint=el("span",controls,"muted"),clear=el("button",controls,null,"Сбросить точки");
  clear.type="button";svg.setAttribute("tabindex","0");svg.setAttribute("role","group");
  function paint(){work.replaceChildren();dots.replaceChildren();if(pts.length===2&&pts[0][0]!==pts[1][0]){let k=(pts[1][1]-pts[0][1])/(pts[1][0]-pts[0][0]);line(k,pts[0][1]-k*pts[0][0],palette.auxiliary,work)}for(let i=0;i<pts.length;i++)point(pts[i],null,dots);hint.textContent=interactive?(pts.length?pts.map(T.coord).join(" · "):"Отметьте две точки"):(pts.length?pts.map(T.coord).join(" · "):"Черновик");clear.disabled=!pts.length;if(interactive){current.points=pts.map(p=>p.slice());ready(pts.length===2)}}
  function pick(p){if(pts.some(q=>q[0]===p[0]&&q[1]===p[1]))return;if(pts.length===2)pts.shift();pts.push(p);paint()}
  clear.onclick=()=>{pts=[];paint()};
  svg.addEventListener("click",ev=>{const r=svg.getBoundingClientRect();const px=(ev.clientX-r.left)*540/r.width,py=(ev.clientY-r.top)*436/r.height;if(px<X(-10)-6||px>X(10)+6||py<Y(8)-6||py>Y(-8)+6)return;pick([Math.max(-10,Math.min(10,Math.round((px-270)/22))),Math.max(-8,Math.min(8,Math.round((218-py)/22)))])});
  svg.addEventListener("keydown",ev=>{let dx=ev.key==="ArrowRight"?1:ev.key==="ArrowLeft"?-1:0,dy=ev.key==="ArrowUp"?1:ev.key==="ArrowDown"?-1:0;if(dx||dy){ev.preventDefault();cursor=[Math.max(-10,Math.min(10,cursor[0]+dx)),Math.max(-8,Math.min(8,cursor[1]+dy))];cursorNode.setAttribute("cx",X(cursor[0]));cursorNode.setAttribute("cy",Y(cursor[1]));cursorNode.setAttribute("visibility","visible")}else if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();pick(cursor.slice())}});
  svg.addEventListener("focus",()=>cursorNode.setAttribute("visibility","visible"));svg.addEventListener("blur",()=>cursorNode.setAttribute("visibility","hidden"));paint();
 }
 function render(t,root,ready){
  current=t.skill==="build"?{points:[]}:{values:["",""]};root.replaceChildren();
  const grid=el("div",root,"linear-layout"),board=el("div",grid,"linear-left"),side=el("div",grid,"linear-right"),question=el("div",side,"linear-condition");formula(question,t.condition);
  graph(board,t,ready);
  if(t.skill==="build"){ready(false);return}
  const labels=t.skill==="axes"?["Абсцисса точки на Ox","Ордината точки на Oy"]:t.skill==="meet"?["x","y"]:["k","b"];
  const fields=el("div",side,"linear-fields"),inputs=[];let active=0;
  function setActive(i){active=i;inputs.forEach((f,j)=>f.setAttribute("data-active",String(j===i)))}
  function changed(){current.values=inputs.map(i=>i.value);ready(current.values.every(v=>T.parse(v)!==null))}
  labels.forEach((v,i)=>{const wrap=el("label",fields,"linear-field");el("span",wrap,null,v);const input=el("input",wrap);input.type="text";input.inputMode="text";input.autocomplete="off";input.spellcheck=false;input.maxLength=80;input.setAttribute("aria-label",v);input.addEventListener("focus",()=>setActive(i));input.addEventListener("input",changed);inputs.push(input)});setActive(0);
  const keyboard=el("div",side,"linear-keys");keyboard.setAttribute("aria-label","Математическая клавиатура");
  for(const key of ["7","8","9","−","4","5","6","/","1","2","3",",","0","⌫","Очистить","Далее"]){let b=el("button",keyboard,null,key);b.type="button";b.setAttribute("aria-label",key==="⌫"?"Удалить символ":key==="Далее"?"Следующее поле":key);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>{if(key==="Далее"){setActive((active+1)%inputs.length);inputs[active].focus();return}let input=inputs[active],start=input.selectionStart??input.value.length,end=input.selectionEnd??start;if(key==="Очистить"){input.value="";input.setSelectionRange(0,0)}else if(key==="⌫"){const p=start===end?Math.max(0,start-1):start;input.value=input.value.slice(0,p)+input.value.slice(end);input.setSelectionRange(p,p)}else{input.value=input.value.slice(0,start)+key+input.value.slice(end);input.setSelectionRange(start+key.length,start+key.length)}changed()}}
  ready(false);
 }
 return {render,answer:()=>current};
})(globalThis.SHIMTrainer);

