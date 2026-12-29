/* SHIMORINMATH • Linear functions. Keep all classroom arithmetic exact until plotting. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const palette=globalThis.SHIMGraphPalette;
  function Q(n,d=1){
    n=BigInt(n); d=BigInt(d);
    if(!d)throw new RangeError("Нулевой знаменатель");
    if(d<0n){ n=-n; d=-d; }
    let a=n<0n?-n:n,b=d;
    while(b)[a,b]=[b,a%b];
    return {n:n/a,d:d/a};
  }
  const times=(a,b)=>Q(a.n*b.n,a.d*b.d);
  const div=(a,b)=>Q(a.n*b.d,a.d*b.n);
  const sub=(a,b)=>Q(a.n*b.d-a.d*b.n,a.d*b.d);
  const negative=a=>Q(-a.n,a.d);
  const plus=(a,b)=>sub(a,negative(b));
  const equal=(a,b)=>a.n===b.n&&a.d===b.d;
  const val=a=>Number(a.n)/Number(a.d);
  const text=a=>String(a.n)+(a.d===1n?"":"/"+a.d);
  const nice=a=>text(a).replace("-","−");
  const coord=p=>"("+p.x+"; "+p.y+")";
  function parseNumber(str){
    const s=str.trim().replace(/−/g,"-").replace(/,/g,".").replace(/\s*\/\s*/g,"/");
    if(!s||s.length>64)return null;
    const args=s.split("/");
    if(args.length>2)return null;
    function decimal(v){
      if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))return null;
      const [n,f=""]=v.replace(/^[+-]/,"").split(".");
      return Q((v[0]==="-"?-1n:1n)*BigInt((n||"0")+f),10n**BigInt(f.length));
    }
    const a=decimal(args[0]),b=args.length===2?decimal(args[1]):Q(1);
    return a&&b&&b.n!==0n?div(a,b):null;
  }
  function frac(n,d){
    return '<span class="frac"><span class="top">'+n+'</span><span class="bar"></span><span class="bot">'+d+'</span></span>';
  }
  const fmt=a=>a.d===1n?nice(a):(a.n<0n?"−":"")+frac(a.n<0n?-a.n:a.n,a.d);
  function eq({k,b}){
    if(k.n===0n)return "y = "+fmt(b);
    const factor=k.d===1n&&k.n===1n?"":k.d===1n&&k.n===-1n?"−":fmt(k);
    return "y = "+factor+"x"+(b.n===0n?"":b.n>0n?" + "+fmt(b):" − "+fmt(negative(b)));
  }
  const at=(l,x)=>plus(times(l.k,x),l.b);
  function through(k,p){return {k,b:sub(Q(p.y),times(k,Q(p.x)))}}
  const join=(p,q)=>p.x===q.x?null:through(Q(q.y-p.y,q.x-p.x),p);
  function intersect(l,r){
    if(equal(l.k,r.k))return null;
    const x=div(sub(r.b,l.b),sub(l.k,r.k));
    return {x,y:at(l,x)};
  }
  const randInt=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;

  // ---------- canvas ----------
  const canvas=document.getElementById('c');
  const ctx=canvas.getContext('2d');

  let view={xmin:-10,xmax:10,ymin:-8,ymax:8,scale:1.0};
  const xToPx=x=>(x-view.xmin)*canvas.width/(view.xmax-view.xmin);
  const yToPx=y=>(view.ymax-y)*canvas.height/(view.ymax-view.ymin);
  const pxToX=px=>view.xmin+px*(view.xmax-view.xmin)/canvas.width;
  const pxToY=py=>view.ymax-py*(view.ymax-view.ymin)/canvas.height;
  const snap=v=>Math.round(v);

  function updateScaleLabel(){ document.getElementById('scaleLabel').textContent=view.scale.toFixed(2)+"×"; }
  function resetView(){ view={xmin:-10,xmax:10,ymin:-8,ymax:8,scale:1.0}; updateScaleLabel(); draw(); }
  function zoom(f){
    if(view.scale*f>8||(view.scale*f<.15&&f<1))return;
    const cx=(view.xmin+view.xmax)/2, cy=(view.ymin+view.ymax)/2;
    const w=(view.xmax-view.xmin)/f, h=(view.ymax-view.ymin)/f;
    view.xmin=cx-w/2; view.xmax=cx+w/2; view.ymin=cy-h/2; view.ymax=cy+h/2; view.scale*=f;
    updateScaleLabel(); draw();
  }

  function drawGrid(){
    const w=canvas.width, h=canvas.height, ox=xToPx(0), oy=yToPx(0);
    const unit=w/(view.xmax-view.xmin);
    // Geometry stays in canvas coordinates. Scale lettering to the displayed size.
    const ratio=w/(canvas.clientWidth||w);
    const font=Math.min(38,Math.max(20,12*ratio));
    const axisWidth=Math.max(3.5,Math.min(6,1.8*ratio));
    const tick=font*.24, arrow=font*.62;
    const step=Math.max(1,Math.ceil(10/unit));
    const interval=step*[1,2,5,10].find(n=>n*step*unit>=font*1.35);
    const xs=step*Math.ceil(view.xmin/step), xe=step*Math.floor(view.xmax/step);
    const ys=step*Math.ceil(view.ymin/step), ye=step*Math.floor(view.ymax/step);
    ctx.save();
    // An opaque board keeps the same contrast even before the theme CSS loads.
    ctx.fillStyle=palette.paper;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=palette.grid;ctx.lineWidth=1.6;
    ctx.beginPath();
    for(let x=xs;x<=xe;x+=step){
      if(x===0)continue;
      const px=xToPx(x);ctx.moveTo(px,0);ctx.lineTo(px,h);
    }
    for(let y=ys;y<=ye;y+=step){
      if(y===0)continue;
      const py=yToPx(y);ctx.moveTo(0,py);ctx.lineTo(w,py);
    }
    ctx.stroke();

    ctx.strokeStyle=ctx.fillStyle=palette.axis;
    ctx.lineWidth=axisWidth;
    ctx.beginPath();
    ctx.moveTo(0,oy);ctx.lineTo(w-arrow,oy);
    ctx.moveTo(ox,h);ctx.lineTo(ox,arrow);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w-2,oy);ctx.lineTo(w-2-arrow,oy-arrow*.45);ctx.lineTo(w-2-arrow,oy+arrow*.45);ctx.closePath();
    ctx.moveTo(ox,2);ctx.lineTo(ox-arrow*.45,2+arrow);ctx.lineTo(ox+arrow*.45,2+arrow);ctx.closePath();
    ctx.fill();

    ctx.lineWidth=axisWidth*.72;
    ctx.beginPath();
    for(let x=xs;x<=xe;x+=step){
      const px=xToPx(x);
      if(x && px<w-arrow-3){ctx.moveTo(px,oy-tick);ctx.lineTo(px,oy+tick)}
    }
    for(let y=ys;y<=ye;y+=step){
      const py=yToPx(y);
      if(y && py>arrow+3){ctx.moveTo(ox-tick,py);ctx.lineTo(ox+tick,py)}
    }
    ctx.stroke();
    ctx.font='500 '+font+'px Manrope, Inter, Arial, sans-serif';
    ctx.strokeStyle=palette.paper;ctx.lineWidth=font*.19;ctx.lineJoin="round";
    function label(value,x,y){
      ctx.strokeText(value,x,y);ctx.fillText(value,x,y);
    }
    ctx.textAlign="center";ctx.textBaseline="top";
    for(let x=xs;x<=xe;x+=step){
      if(!x||x%interval)continue;
      const px=xToPx(x), half=ctx.measureText(String(x)).width/2;
      if(px>half+3 && px<w-half-3)label(String(x),px,oy+tick+4);
    }
    ctx.textAlign="right";ctx.textBaseline="middle";
    for(let y=ys;y<=ye;y+=step){
      if(!y||y%interval)continue;
      const py=yToPx(y);
      if(py>font*.62 && py<h-font*.62)label(String(y),ox-tick-5,py);
    }
    ctx.textBaseline="top";ctx.textAlign="left";
    label("0",ox+tick+2,oy+tick+4);
    ctx.font='italic bold '+Math.round(font*1.32)+'px "STIX Two Math","Cambria Math",serif';
    label("y",ox+arrow*.68,4);
    ctx.textBaseline="bottom";ctx.textAlign="right";
    label("x",w-8,oy-tick-4);
    ctx.restore();
  }
  function drawLine(k,b,style,width){
    const x1=view.xmin, y1=k*x1+b, x2=view.xmax, y2=k*x2+b;
    ctx.beginPath(); ctx.moveTo(xToPx(x1), yToPx(y1)); ctx.lineTo(xToPx(x2), yToPx(y2));
    ctx.strokeStyle=style; ctx.lineWidth=width; ctx.stroke();
  }
  function genReadPoints(){
    let tries=0;
    while(tries<250){
      const p1={x:randInt(-6,6), y:randInt(-6,6)};
      const p2={x:randInt(-6,6), y:randInt(-6,6)};
      if(p1.x===p2.x){ tries++; continue; }
      const k=(p2.y-p1.y)/(p2.x-p1.x);
      const b=p1.y - k*p1.x;
      if(Math.abs(b - Math.round(b)) < 1e-9){ tries++; continue; }
      if(Math.abs(k)>6 || Math.abs(b)>12){ tries++; continue; }
      return {k,b, points:[p1,p2]};
    }
    const p1={x:1,y:1}, p2={x:3,y:2};
    const k=(p2.y-p1.y)/(p2.x-p1.x);
    const b=p1.y-k*p1.x;
    return {k,b, points:[p1,p2]};
  }


  // Сначала выбираем наклон, затем точки. Иначе фильтр границ
  // оставляет преимущественно k=0, ±1 и выбрасывает более крутые прямые.
  const substantialSlopes=[-5,-4,-3,-2,2,3,4,5];
  let basicSlopeBag=[];
  function refillBasicSlopeBag(){
    const bag=[];
    // 40 заданий: 32 с |k|=2..5, четыре с |k|=1,
    // три дополнительных нетривиальных и одно с k=0.
    for(const k of substantialSlopes) for(let j=0;j<4;j++)bag.push(k);
    bag.push(-1,-1,1,1);
    for(let j=0;j<3;j++)bag.push(substantialSlopes[randInt(0,substantialSlopes.length-1)]);
    for(let i=bag.length-1;i>0;i--){
      const j=randInt(0,i);
      [bag[i],bag[j]]=[bag[j],bag[i]];
    }
    // Горизонтальная прямая встречается лишь на 40-м задании,
    // чтобы вводный блок не заполнялся частными случаями.
    bag.push(0);
    basicSlopeBag=bag;
  }
  function genTwoPointTask(level){
    if(level==="fraction"){
      const g=genReadPoints();
      return {p1:g.points[0], p2:g.points[1], target:{k:g.k,b:g.b}};
    }
    if(basicSlopeBag.length===0) refillBasicSlopeBag();
    const k=basicSlopeBag.shift();
    // Выбираем две видимые точки уже для выбранной прямой.
    // Так все значения k представлены, а не отбрасываются фильтром.
    const b=randInt(-5,5);
    const possible=[];
    for(let x=-6;x<=6;x++){
      const y=k*x+b;
      if(y>=-7 && y<=7)possible.push({x,y});
    }
    if(possible.length<2){
      // Защитный резерв, недостижимый при выбранных k,b и границах.
      return {p1:{x:-2,y:-3},p2:{x:2,y:5},target:{k:2,b:1}};
    }
    const i=randInt(0,possible.length-1);
    let j=randInt(0,possible.length-2);
    if(j>=i)j++;
    return {p1:possible[i],p2:possible[j],target:{k,b}};
  }

  const pick=a=>a[randInt(0,a.length-1)];
  const nonzero=n=>pick([-1,1])*randInt(1,n);
  function line(allowZero=true){
    return {k:allowZero&&Math.random()<.04?Q(0):Q(nonzero(6),pick([1,1,1,2,2,3])),b:Q(randInt(-6,6))};
  }
  function related(kind){
    const base=line(false);
    let point;
    do{point={x:randInt(-6,6),y:randInt(-6,6)}}
    while(equal(at(base,Q(point.x)),Q(point.y)));
    const k=kind==="par"?base.k:div(Q(-1),base.k);
    return {base,point,target:through(k,point)};
  }
  const meetPool=[];
  function nextMeet(){
    if(!meetPool.length){
      const seen=new Set(), make=()=>({k:Q(nonzero(10),randInt(1,6)),b:Q(randInt(-10,10))});
      while(meetPool.length<50){
        const l=make(),r=make(),point=intersect(l,r);
        if(!point)continue;
        const x=val(point.x),y=val(point.y);
        if(Math.abs(x)>9||Math.abs(y)>7||[x,y].some(n=>Math.abs(n-Math.round(n))<.15))continue;
        const key=[eq(l),eq(r)].sort().join("|");
        if(seen.has(key))continue;
        seen.add(key);meetPool.push({l,r,point});
      }
    }
    return meetPool.pop();
  }
  function axes(){
    let target,x;
    do{target=line(false);x=div(negative(target.b),target.k)}while(Math.abs(val(x))>9);
    return {target,x,y:target.b};
  }
  const modes={
    explore:{panel:"Explore",inputs:["exK","exB"],generate:()=>({target:{k:Q(1,2),b:Q(2)}})},
    build:{panel:"Build",inputs:[],generate:()=>({target:line()})},
    read:{panel:"Read",inputs:["rdK","rdB"],generate:()=>({target:line()})},
    points:{panel:"Points",inputs:["ptK","ptB"],generate:()=>{
      const {p1,p2}=genTwoPointTask(level);return {p1,p2,target:join(p1,p2)};
    }},
    par:{panel:"PP",inputs:["ppK","ppB"],generate:()=>related("par")},
    perp:{panel:"PP",inputs:["ppK","ppB"],generate:()=>related("perp")},
    axes:{panel:"Axes",inputs:["axX","axY"],generate:axes},
    meet:{panel:"Meet",inputs:["mx","my"],generate:nextMeet}
  };
  let mode="explore",level="basic",task,lesson=null,timer=null;
  const stats={},tasks={};
  for(const name in modes)stats[name]={ok:0,bad:0};
  const plot=(l,color=palette.curve,width=5)=>drawLine(val(l.k),val(l.b),color,width);
  const W=canvas.width,H=canvas.height;
  const labelSize=()=>Math.min(40,Math.max(26,14*W/(canvas.clientWidth||480)));
  function tag(x,y,str,color=palette.point,align="center"){
    ctx.save();
    const font=labelSize();
    ctx.font="600 "+font+"px Manrope,Arial,sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    const half=ctx.measureText(str).width/2;
    x+=align==="left"?half:align==="right"?-half:0;
    x=Math.min(W-half-12,Math.max(half+12,x));y=Math.min(H-font*.7,Math.max(font*.7,y));
    ctx.lineJoin="round";ctx.lineWidth=font*.38;ctx.strokeStyle=palette.paper;
    ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y);
    ctx.restore();
  }
  function dot(x,y,name="",color=palette.point,dx=18,dy=-24){
    const u=xToPx(x),v=yToPx(y);
    if(u<0||u>W||v<0||v>H)return;
    ctx.save();ctx.beginPath();ctx.arc(u,v,10,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=palette.paper;ctx.lineWidth=3;ctx.stroke();ctx.restore();
    if(name)tag(u+dx,v+dy,name,color,dx<0?"right":"left");
  }
  function path(points,color,dash=[],width=4){
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();ctx.restore();
  }
  function arrow(x,y,u,v,col){
    const angle=Math.atan2(v-y,u-x);
    const len=Math.min(15,Math.hypot(u-x,v-y)/3);
    if(len<5)return;
    const side=a=>[u-len*Math.cos(angle+a),v-len*Math.sin(angle+a)];
    path([side(-.5),[u,v],side(.5)],col,[],4);
  }
  // With the slider's rational slope and integer b, a run of d cells gives a rise of n.
  function slopePair(l){
    let dx=l.k.d,dy=l.k.n;
    const direction=val(l.k)*val(l.b)>0&&Math.abs(val(l.b))+Math.abs(Number(dy))>6?-1:1;
    let x1=Q(0),x2;
    if(dx<=24n&&dy>=-32n&&dy<=32n){
      const m=Math.max(1,Math.floor(6/Math.max(Number(dx),Math.abs(Number(dy)))));
      x2=Q(direction*m*Number(dx));
      if(l.b.d!==1n){
        const xs=[];
        for(let i=-12;i<=12;i++)if(at(l,Q(i)).d===1n)xs.push(i);
        if(xs.length>=2){
          const a=xs.slice(0,-1).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
          x1=Q(a);x2=Q(xs[xs.indexOf(a)+1]);
        }
      }
    }else{
      // A manually entered line need not have two lattice nodes in view.
      x2=Q(direction*Math.max(1,Math.floor(5/Math.max(1,Math.abs(val(l.k))))));
    }
    if(val(x2)<val(x1))[x1,x2]=[x2,x1];
    const y1=at(l,x1),y2=at(l,x2);
    return {x1,x2,y1,y2,dx:sub(x2,x1),dy:sub(y2,y1),nodes:y1.d===1n&&y2.d===1n};
  }
  function fit(pair,l){
    const h=Math.max(8,Math.abs(val(pair.y1))+2,Math.abs(val(pair.y2))+2,Math.abs(val(l.b))+2,
      (Math.max(Math.abs(val(pair.x1)),Math.abs(val(pair.x2)))+3)*.8);
    view={xmin:-1.25*h,xmax:1.25*h,ymin:-h,ymax:h,scale:8/h};updateScaleLabel();
  }
  function interceptMark(b,side=1){
    const u=xToPx(0),v=yToPx(val(b));
    if(v<0||v>H)return;
    const label=nice(b);
    dot(0,val(b),"",palette.emphasis);
    tag(u-side*36,v-8,label.length>8?"b":"b = "+label,palette.emphasis,side>0?"right":"left");
  }
  function triangle(pair,phase=3,showB=true){
    const {x1,y1,x2,y2,dx,dy}=pair;
    const a=val(x1),b=val(y1),c=val(x2),d=val(y2);
    const x=xToPx(a),y=yToPx(b),u=xToPx(c),v=yToPx(d);
    const direction=d>=b?1:-1,offset=labelSize()*.96;
    if(phase>=2&&x>=0&&u<=W&&y>=0&&y<=H){
      path([[x,y],[u,y]],palette.auxiliary,[13,9],5);arrow(x,y,u,y,palette.auxiliary);
      let ty=y+offset*direction;
      if(Math.abs(ty-yToPx(0)-offset*.45)<offset)ty=yToPx(0)+(direction>0?2.1:-1.55)*offset;
      tag((x+u)/2,ty,"Δx = "+nice(dx),palette.auxiliary);
    }
    if(phase>=3&&u<=W&&u>=0&&v>=0&&v<=H&&y>=0&&y<=H){
      if(d!==b){
        path([[u,y],[u,v]],palette.auxiliary,[13,9],5);arrow(u,y,u,v,palette.auxiliary);
        const h=Math.min(19,(u-x)/3,Math.abs(v-y)/3);
        path([[u-h,y],[u-h,y-direction*h],[u,y-direction*h]],palette.point,[],2.5);
      }
      const label=nice(dy);
      let ty=(v+y)/2+(b===d?-offset:0);
      if(Math.abs(ty-yToPx(0)-offset*.45)<offset)ty=yToPx(0)+(ty<=yToPx(0)?-1.3:2.1)*offset;
      if(c===0&&Math.abs(ty-v)<offset*1.35)ty=v+direction*offset*1.6;
      tag(u+22,ty,label.length>7?"Δy":"Δy = "+label,palette.auxiliary,"left");
    }
    if(!showB||a!==0)dot(a,b,"A",palette.point,-18,-direction*offset);
    if(phase>=3&&(!showB||c!==0))dot(c,d,b===d?"":"B",palette.point,18,-direction*offset);
  }
  function explore(){
    const l=task.target,p=task.pair;
    plot(l);
    triangle(p);
    interceptMark(l.b,val(p.x2)===0?-1:1);
  }
  function syncExplore(){
    const l=task.target;
    task.pair=slopePair(l);const p=task.pair;
    fit(p,l);
    for(const [name,q] of [["k",l.k],["b",l.b]]){
      const id=name==="k"?"exK":"exB";
      $(id).value=text(q);$(name+"Live").textContent=nice(q);
      const s=$(name+"Slider");
      const step=name==="k" ? 0.25 : 1,limit=name==="k"?6:10;
      s.min=Math.min(-limit,Math.floor(val(q)));s.max=Math.max(limit,Math.ceil(val(q)));
      s.step=Number.isInteger(val(q)/step)?String(step):"any";
      s.value=val(q);s.setAttribute("aria-valuetext",nice(q));
    }
    $("liveEq").innerHTML=eq(l);
    canvas.setAttribute("aria-label","Прямая. Пересечение с осью ординат (0; "+nice(l.b)+"). Δx = "+nice(p.dx)+", Δy = "+nice(p.dy)+", k = "+nice(l.k));
    const change=l.k.n===0n?"Горизонтальная прямая. При изменении x значение y постоянно.":
      l.k.n>0n?"При движении вправо прямая поднимается.":"При движении вправо прямая опускается.";
    $("slopeInfo").innerHTML='<div><b>b</b> — ордината точки пересечения с Oy &nbsp;<span class="eq">(0; '+fmt(l.b)+')</span></div>'+
      '<div class="work eq">k = '+frac("Δy","Δx")+' = '+(p.dy.d===1n?frac(nice(p.dy),nice(p.dx)):"("+fmt(p.dy)+") : "+fmt(p.dx))+' = '+fmt(l.k)+'</div>'+
      '<small>'+change+(p.nodes?"":" При ручном вводе точки могут лежать между узлами сетки. Расчёт остаётся точным.")+'</small>';
    $("exploreMsg").hidden=true;
    draw();
  }
  for(const name of ["k","b"])$(name+"Slider").oninput=e=>{
    const units=name==="k"?4:1;
    task.target[name]=Q(Math.round(+e.target.value*units),units);
    syncExplore();
  };
  $("btnApplyExplore").onclick=()=>{
    const k=parseNumber($("exK").value),b=parseNumber($("exB").value);
    if(!k||!b||Math.abs(val(k))>1000||Math.abs(val(b))>1000){
      const msg=$("exploreMsg");msg.hidden=false;msg.style.display="block";msg.className="msg bad";
      msg.textContent=!k||!b?"Введите два числа. Дробь можно записать через /, знаменатель должен быть отличен от нуля.":"Для просмотра на сетке задайте коэффициенты от −1000 до 1000.";return;
    }
    task.target={k,b};syncExplore();
  };
  $("btnRandomExplore").onclick=()=>{task.target=line();syncExplore()};


  // Worked examples have their own graph, view and playback state. They never grade the exercise.
  const formula=(k,b)=>({k:parseNumber(k),b:parseNumber(b)});
  const pair=(a,b,c,d)=>({x1:Q(a),y1:Q(b),x2:Q(c),y2:Q(d),dx:Q(c-a),dy:Q(d-b)});
  const twoThirds=frac(2,3),half=frac(1,2),threeHalves=frac(3,2);
  function example(name){
    if(name==="explore"){
      const l=formula("2/3","-2");
      return {
        title:"Как k и b задают прямую",given:eq(l),
        steps:[
          ["Начните с оси Oy","При x = 0 слагаемое kx исчезает. Отметьте точку пересечения с осью Oy.","y = b = −2"],
          ["Сделайте шаг вправо","Знаменатель дроби задаёт удобное приращение x. От точки (0; −2) отсчитайте три клетки вправо.","Δx = 3"],
          ["Поднимитесь на две клетки","Числитель показывает изменение y при таком шаге. Получится точка B(3; 0).","k = "+frac("Δy","Δx")+" = "+twoThirds],
          ["Проведите прямую","Она проходит через обе точки. Сравните наклон с горизонтальной стороной треугольника.",eq(l)],
          ["Измените только b","Прибавьте 3 к свободному члену. Каждая точка поднимется на три клетки. Наклон сохранится.","y = "+twoThirds+"x + 1"],
          ["Измените только k","Смените знак k. Прямая пройдёт через ту же точку (0; 1), но теперь при шаге вправо на 3 опустится на 2.","y = −"+twoThirds+"x + 1"]
        ],
        paint(i){
          const l2=formula("2/3","1"),l3=formula("-2/3","1");
          if(i>=4){ctx.save();ctx.setLineDash([14,10]);plot(i===4?l:l2,palette.previous,3);ctx.restore()}
          if(i>=3)plot(i<4?l:i===4?l2:l3);
          const y=i<4?-2:1;
          if(i>0)triangle(pair(0,y,3,y+(i===5?-2:2)),i===1?2:3);
          interceptMark(Q(y));
        }
      };
    }
    if(name==="build"){
      const l=formula("-3/2","3");
      return {title:"Построение прямой",given:eq(l),steps:[
        ["Выберите первую абсциссу","Удобно взять x = 0. Тогда ордината равна свободному члену.","y = −"+threeHalves+" · 0 + 3 = 3"],
        ["Отметьте первую точку","От начала координат поднимитесь на три клетки по оси Oy.","A(0; 3)"],
        ["Найдите вторую точку","Возьмите x = 2, чтобы сократить знаменатель. От A пройдите вправо на 2 и вниз на 3.","y = −"+threeHalves+" · 2 + 3 = 0"],
        ["Соедините точки","Через A(0; 3) и B(2; 0) проходит единственная прямая. Продолжите её в обе стороны.",eq(l)]
      ],paint(i){
        if(i===3)plot(l);
        if(i===1)dot(0,3,"A");
        if(i>=2)triangle(pair(0,3,2,0),3,false);
      }};
    }
    if(name==="read"){
      const l=formula("-1/2","2");
      return {title:"Чтение графика",given:"Найдите k и b",steps:[
        ["Найдите пересечение с Oy","При x = 0 прямая проходит через точку (0; 2). Это даёт свободный член.","b = 2"],
        ["Выберите второй узел","От точки (0; 2) до B(6; −1) абсцисса увеличивается на 6.","Δx = 6 − 0 = 6"],
        ["Учитывайте направление","При движении вправо прямая опускается. Изменение ординаты отрицательно.","Δy = −1 − 2 = −3"],
        ["Разделите приращения","Разделите изменение ординаты на изменение абсциссы.","k = "+frac("−3",6)+" = −"+half],
        ["Запишите формулу","Проверьте точку B. При x = 6 получаем y = −3 + 2 = −1.",eq(l)]
      ],paint(i){plot(l);if(i)triangle(pair(0,2,6,-1),i===1?2:3);interceptMark(Q(2))}};
    }
    if(name==="points"){
      const harder=level==="fraction";
      const p=harder?pair(-1,1,3,3):pair(-1,-3,2,3);
      const l=harder?formula("1/2","3/2"):formula("2","-1");
      return {title:"Прямая через две точки",given:harder?"A(−1; 1), B(3; 3)":"A(−1; −3), B(2; 3)",steps:[
        ["Сравните абсциссы","Двигайтесь от A к B. Вычтите абсциссу A из абсциссы B.",harder?"Δx = 3 − (−1) = 4":"Δx = 2 − (−1) = 3"],
        ["Сравните ординаты","Сохраните тот же порядок вычитания.",harder?"Δy = 3 − 1 = 2":"Δy = 3 − (−3) = 6"],
        ["Вычислите наклон","Отношение приращений определяет угловой коэффициент.","k = "+frac("Δy","Δx")+" = "+frac(nice(p.dy),nice(p.dx))+" = "+fmt(l.k)],
        ["Найдите свободный член","Из равенства y = kx + b выразите b и подставьте координаты B.",harder?"b = 3 − "+half+" · 3 = "+threeHalves:"b = 3 − 2 · 2 = −1"],
        ["Проверьте другую точку",harder?"При x = −1 получаем y = −"+half+" + "+threeHalves+" = 1.":"При x = −1 получаем y = 2 · (−1) − 1 = −3.",eq(l)]
      ],paint(i){if(i>=2)plot(l);triangle(p,i?3:2,false);if(i>=3)interceptMark(l.b)}};
    }
    if(name==="par"||name==="perp"){
      const parallel=name==="par",l=formula("1/2","-2");
      const target=parallel?formula("1/2","2"):formula("-2","7");
      return {title:parallel?"Параллельная прямая":"Перпендикулярная прямая",given:eq(l)+" &nbsp; A(2; 3)",steps:[
        ["Прочитайте коэффициент","У исходной прямой при шаге вправо на две клетки ордината увеличивается на одну.","k₁ = "+half],
        parallel?["Сохраните наклон","У параллельных прямых угловые коэффициенты равны. Из A пройдите вправо на 2 и вверх на 1.","k₂ = k₁ = "+half]:
          ["Найдите новый наклон","Произведение угловых коэффициентов равно −1. Из A пройдите вправо на 1 и вниз на 2.","k₂ = −"+frac(1,"k₁")+" = −2"],
        ["Подставьте координаты A","Искомая прямая проходит через (2; 3). Из уравнения выразите b.",parallel?"3 = "+half+" · 2 + b":"3 = −2 · 2 + b"],
        ["Найдите b",parallel?"Прямая пересечёт ось Oy выше исходной на четыре клетки.":"Продолжите прямую до оси Oy. При x = 0 получаем y = 7.",parallel?"b = 3 − 1 = 2":"b = 3 − (−4) = 7"],
        ["Проверьте результат",parallel?"Коэффициенты k равны, свободные члены различны. При x = 2 получаем y = 3.":"При x = 2 получаем y = 3. Произведение наклонов равно −1.",eq(target)]
      ],paint(i){
        plot(l,palette.auxiliary,4);
        if(i===0){triangle(pair(0,-2,2,-1));interceptMark(l.b);dot(2,3,"A")}
        if(i>0&&i<3)triangle(parallel?pair(2,3,4,4):pair(2,3,3,1),3,false);
        if(i>=3){plot(target);dot(2,3,"A");interceptMark(target.b)}
      }};
    }
    if(name==="axes"){
      const l=formula("-3/2","6");
      return {title:"Пересечения с осями",given:eq(l),steps:[
        ["Начните с Oy","У каждой точки оси Oy абсцисса равна нулю.","x = 0, &nbsp; y = 6"],
        ["Перейдите к Ox","У каждой точки оси Ox ордината равна нулю.","0 = −"+threeHalves+"x + 6"],
        ["Решите уравнение","Перенесите слагаемое с x в левую часть и разделите обе части на коэффициент.","x = 6 · "+twoThirds+" = 4"],
        ["Проверьте обе точки","У A равна нулю первая координата, у B — вторая. Проведите через них прямую.","A(0; 6), &nbsp; B(4; 0)"]
      ],paint(i){if(i===3)plot(l);dot(0,6,"A");if(i===1)path([[30,yToPx(0)],[970,yToPx(0)]],palette.auxiliary,[12,8]);if(i>=2)dot(4,0,"B")}};
    }
    const l=formula("2","-1"),r=formula("-1","4");
    return {title:"Пересечение двух прямых",given:eq(l)+" &nbsp; и &nbsp; "+eq(r),steps:[
      ["Приравняйте правые части","В точке пересечения обе функции при одном и том же x имеют одинаковое значение y.","2x − 1 = −x + 4"],
      ["Соберите слагаемые","Перенесите слагаемые с x влево, числа вправо.","2x + x = 4 + 1"],
      ["Найдите абсциссу","Разделите обе части уравнения 3x = 5 на 3.","x = "+frac(5,3)],
      ["Найдите ординату","Подставьте абсциссу во второе уравнение.","y = −"+frac(5,3)+" + 4 = "+frac(7,3)],
      ["Проверьте обе прямые","В первой формуле тоже получается 2 · "+frac(5,3)+" − 1 = "+frac(7,3)+". Координаты найдены верно.","M("+frac(5,3)+"; "+frac(7,3)+")"]
    ],paint(i){
      plot(l);plot(r,palette.auxiliary,4);
      const x=xToPx(5/3),y=yToPx(7/3);
      if(i>=2)path([[x,yToPx(0)],[x,y]],palette.auxiliary,[9,7]);
      if(i>=3)path([[x,y],[xToPx(0),y]],palette.auxiliary,[9,7]);
      if(i>=2)dot(5/3,7/3,"M",palette.emphasis,10,-32);
    }};
  }
  function pause(){
    clearTimeout(timer);timer=null;
    $("demo").textContent=lesson?lesson.i===lesson.steps.length-1?"↻ Ещё раз":"▶ Продолжить":"▶ Пример по шагам";
  }
  function frame(index,run=false){
    pause();
    const i=lesson.i=Math.min(Math.max(0,index),lesson.steps.length-1);
    const [title,body,expression]=lesson.steps[i];
    canvas.setAttribute("aria-label",lesson.title+". "+title+". "+body.replace(/<[^>]+>/g," "));
    $("frame").innerHTML='<small>Шаг '+(i+1)+' из '+lesson.steps.length+' · '+lesson.title+'</small>'+
      '<p class="eq">'+lesson.given+'</p><h3>'+title+'</h3><div>'+body+'</div><p class="work">'+expression+'</p>';
    $("progress").style.width=(100*(i+1)/lesson.steps.length)+"%";
    $("back").disabled=i===0;$("forward").disabled=i===lesson.steps.length-1;
    draw();
    if(run&&!$("forward").disabled){
      timer=setTimeout(()=>frame(i+1,true),6500);
      $("demo").textContent="Ⅱ Пауза";
    }else pause();
  }
  function closeExample(){
    if(!lesson)return;
    view=lesson.previousView;canvas.setAttribute("aria-label",lesson.previousLabel);lesson=null;pause();
    $("workspace").classList.remove("guiding");
    $("walk").hidden=$("steppers").hidden=true;$("practice").hidden=false;
    $("demo").setAttribute("aria-expanded","false");
    updateScaleLabel();draw();
  }
  $("demo").onclick=()=>{
    if(timer){pause();return}
    if(!lesson){
      lesson={...example(mode),previousView:{...view},previousLabel:canvas.getAttribute("aria-label"),i:0};
      $("workspace").classList.add("guiding");
      $("practice").hidden=true;$("walk").hidden=$("steppers").hidden=false;
      $("demo").setAttribute("aria-expanded","true");
      view={xmin:-10,xmax:10,ymin:-8,ymax:8,scale:1};updateScaleLabel();
      frame(0,!matchMedia("(prefers-reduced-motion: reduce)").matches);
      $("workspace").scrollIntoView({block:"start"});
    }else frame(lesson.i===lesson.steps.length-1?0:lesson.i+1,true);
  };
  $("back").onclick=()=>frame(lesson.i-1);
  $("forward").onclick=()=>frame(lesson.i+1);
  $("close").onclick=$("returnTask").onclick=()=>{closeExample();$("demo").focus({preventScroll:true})};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&lesson)pause()});
  document.addEventListener("keydown",e=>{
    if(!lesson||$("theory").open||e.target===$("mode"))return;
    if(e.key==="Escape")$("close").click();
    else if(e.key==="ArrowLeft")frame(lesson.i-1);
    else if(e.key==="ArrowRight")frame(lesson.i+1);
    else return;
    e.preventDefault();
  });


  function draw(){
    drawGrid();
    $("btnClearClicksTop").style.display=!lesson&&["axes","build"].includes(mode)?"inline-flex":"none";
    const interactive=!lesson&&["build","axes"].includes(mode)&&!task.lock;
    canvas.tabIndex=interactive?0:-1;
    canvas.style.cursor=interactive?"crosshair":"default";
    if(lesson){lesson.paint(lesson.i);return}
    if(mode==="explore"){explore();return}
    const t=task;
    if(mode==="build"||mode==="axes"){
      if(t.clicks.length===2){
        const l=join(...t.clicks);if(l)plot(l,palette.auxiliary,4);
      }
      if(t.reveal)plot(t.target);
      t.clicks.forEach(p=>dot(p.x,p.y,"",palette.point));
      if(mode==="axes"&&t.reveal){
        dot(val(t.x),0,"",palette.emphasis);dot(0,val(t.y),"",palette.emphasis);
      }
      if(interactive&&canvas.matches(":focus-visible")){
        ctx.strokeStyle=palette.cursor;ctx.lineWidth=3;ctx.strokeRect(xToPx(t.cursor.x)-13,yToPx(t.cursor.y)-13,26,26);
      }
    }else if(mode==="read")plot(t.target);
    else if(mode==="points"){
      if(t.reveal)plot(t.target);
      dot(t.p1.x,t.p1.y,"A",palette.point);dot(t.p2.x,t.p2.y,"B",palette.point);
    }else if(mode==="par"||mode==="perp"){
      plot(t.base,palette.auxiliary,4);
      if(t.reveal)plot(t.target);
      dot(t.point.x,t.point.y,"A",palette.point);
    }else if(mode==="meet"){
      plot(t.l);plot(t.r,palette.auxiliary,4);
      if(t.reveal)dot(val(t.point.x),val(t.point.y),"M",palette.emphasis);
    }
  }
  const msgId=()=>modes[mode].panel.toLowerCase()+"Msg";
  function counters(){
    document.querySelector(".trainer-scores").hidden=mode==="explore";
    $("okCnt").textContent=stats[mode].ok;$("badCnt").textContent=stats[mode].bad;
  }
  function message(kind,html){
    task.feedback={kind,html};
    const m=$(msgId());m.className="msg "+kind;m.style.display=html?"block":"none";m.innerHTML=html;
  }
  function lock(){
    task.lock=true;
    for(const id of modes[mode].inputs)$(id).readOnly=true;
    $("btnCheck"+modes[mode].panel).disabled=true;
    $("btnShow"+modes[mode].panel).disabled=true;
    $("btnClearClicksTop").disabled=true;
  }
  function switchMode(next,fresh=false){
    closeExample();
    if(task)task.values=modes[mode].inputs.map(id=>$(id).value);
    mode=next;
    const {panel,inputs,generate}=modes[mode];
    if(fresh||!tasks[mode])tasks[mode]={...generate(),values:[],clicks:[],cursor:{x:0,y:0}};
    task=tasks[mode];
    $("mode").value=mode;
    for(const def of Object.values(modes))$("panel"+def.panel).hidden=def.panel!==panel;
    $("panel"+panel).style.display="block";counters();
    if(mode==="explore"){syncExplore();return}
    canvas.setAttribute("aria-label",["build","axes"].includes(mode)?"Координатная плоскость. Перемещайтесь стрелками, Enter отмечает точку.":"Координатная плоскость с графиком линейной функции");
    if(mode==="build")$("buildEq").innerHTML=eq(task.target);
    if(mode==="points"){
      $("pointsGiven").textContent="A"+coord(task.p1)+",  B"+coord(task.p2);
      for(const [id,key] of [["pointsBasic","basic"],["pointsFraction","fraction"]]){
        $(id).classList.toggle("active",level===key);
        $(id).setAttribute("aria-pressed",String(level===key));
      }
    }
    if(panel==="PP"){
      $("ppEq").innerHTML=eq(task.base);
      $("relation").textContent=mode==="par"?"параллельную":"перпендикулярную";
      $("ppPoint").textContent="A"+coord(task.point);
    }
    if(mode==="axes")$("axEq").innerHTML=eq(task.target);
    if(mode==="meet"){$("mEq1").innerHTML=eq(task.l);$("mEq2").innerHTML=eq(task.r)}
    inputs.forEach((id,i)=>{$(id).value=task.values[i]||"";$(id).readOnly=!!task.lock});
    $("btnCheck"+panel).disabled=$("btnShow"+panel).disabled=$("btnClearClicksTop").disabled=!!task.lock;
    message(task.feedback?.kind||"",task.feedback?.html||"");
    resetView();
  }
  function answer(){
    if(mode==="meet")return "M("+fmt(task.point.x)+"; "+fmt(task.point.y)+")";
    if(mode==="axes")return "Ox ("+fmt(task.x)+"; 0), &nbsp; Oy (0; "+fmt(task.y)+")";
    if(mode==="build"){
      const p=slopePair(task.target);
      return "Например, ("+fmt(p.x1)+"; "+fmt(p.y1)+") и ("+fmt(p.x2)+"; "+fmt(p.y2)+").";
    }
    return eq(task.target);
  }
  function check(){
    if(task.lock||lesson)return;
    const t=task;
    let hint="";
    if(mode==="build"){
      if(t.clicks.length<2){message("warn","Отметьте две точки прямой.");return}
      if(t.clicks[0].x===t.clicks[1].x){message("warn","Выберите две точки с разными абсциссами.");return}
      const wrong=t.clicks.find(p=>!equal(at(t.target,Q(p.x)),Q(p.y)));
      if(wrong)hint="Точка "+coord(wrong)+" не лежит на прямой. Подставьте x = "+wrong.x+" в формулу и проверьте ординату.";
    }else{
      const [u,v]=modes[mode].inputs.map(id=>parseNumber($(id).value));
      if(!u||!v){message("warn","Заполните оба поля числами. Дробь можно записать через /, например −2/3.");return}
      if(mode==="meet"){
        if(!equal(u,t.point.x))hint="Проверьте x. Приравняйте правые части двух уравнений и соберите слагаемые с x в одной части.";
        else if(!equal(v,t.point.y))hint="Абсцисса верна. Подставьте её в первое уравнение и пересчитайте y.";
      }else if(mode==="axes"){
        if(!equal(u,t.x))hint="На оси Ox ордината равна нулю. Решите kx + b = 0.";
        else if(!equal(v,t.y))hint="На оси Oy абсцисса равна нулю. Подставьте x = 0 в формулу.";
      }else if(!equal(u,t.target.k)){
        if(mode==="par")hint="Проверьте k. Наклон параллельной прямой должен совпадать с наклоном данной.";
        else if(mode==="perp")hint="Проверьте k. Произведение угловых коэффициентов перпендикулярных прямых равно −1.";
        else if(u.n*t.target.k.n<0n)hint=t.target.k.n<0n?"Проверьте знак k. При увеличении x значение y уменьшается.":"Проверьте знак k. При увеличении x значение y растёт.";
        else hint="Проверьте k. Разделите изменение y на изменение x, сохраняя один порядок вычитания.";
      }else if(!equal(v,t.target.b)){
        hint=mode==="read"?"Наклон верен. Для b посмотрите, при каком y прямая пересекает ось Oy.":"Наклон верен. Подставьте координаты точки A в формулу b = y − kx.";
      }
    }
    if(!t.attempted)stats[mode][hint?"bad":"ok"]++;
    if(hint){t.attempted=true;message("bad",hint)}
    else{
      lock();t.reveal=true;
      message("good",(t.attempted?"Исправлено. ":"Верно. ")+(mode==="build"?eq(t.target):answer()));
    }
    counters();draw();
  }
  for(const panel of new Set(Object.values(modes).map(x=>x.panel))){
    if(panel==="Explore")continue;
    $(panel.toLowerCase()+"Msg").setAttribute("role","status");
    $("btnNew"+panel).onclick=()=>switchMode(mode,true);
    $("btnCheck"+panel).onclick=check;
    $("btnShow"+panel).onclick=()=>{
      if(task.lock||lesson)return;
      lock();task.reveal=true;message("warn",answer());draw();
    };
  }
  $("pointsBasic").onclick=()=>{if(level!=="basic"){level="basic";switchMode("points",true)}};
  $("pointsFraction").onclick=()=>{if(level!=="fraction"){level="fraction";switchMode("points",true)}};
  $("practice").addEventListener("keydown",ev=>{
    if(ev.key!=="Enter"||ev.target.type!=="text"||ev.isComposing)return;
    ev.preventDefault();if(mode==="explore")$("btnApplyExplore").click();else check();
  });
  function mark(p){
    if(lesson||task.lock||!["build","axes"].includes(mode))return;
    if(task.clicks.length===2)task.clicks.shift();
    task.clicks.push(p);message("","");draw();
  }
  $("btnClearClicksTop").onclick=()=>{task.clicks=[];message("","");draw()};
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    mark({x:snap(pxToX((e.clientX-r.left)*W/r.width)),y:snap(pxToY((e.clientY-r.top)*H/r.height))});
  };
  canvas.onkeydown=e=>{
    if(lesson||task.lock||!["build","axes"].includes(mode))return;
    const p=task.cursor, clamp=(v,b)=>Math.max(-Math.floor(b),Math.min(Math.floor(b),v));
    if(e.key==="Enter"||e.key===" ")mark({...p});
    else if(e.key==="ArrowLeft")p.x=clamp(p.x-1,view.xmax);
    else if(e.key==="ArrowRight")p.x=clamp(p.x+1,view.xmax);
    else if(e.key==="ArrowUp")p.y=clamp(p.y+1,view.ymax);
    else if(e.key==="ArrowDown")p.y=clamp(p.y-1,view.ymax);
    else return;
    e.preventDefault();draw();
  };
  canvas.onfocus=canvas.onblur=draw;
  $("btnResetMode").onclick=()=>{stats[mode]={ok:0,bad:0};counters()};
  $("mode").onchange=e=>switchMode(e.target.value);
  $("btnZoomIn").onclick=()=>zoom(1.25);
  $("btnZoomOut").onclick=()=>zoom(.8);
  $("btnCenter").onclick=()=>{
    if(!lesson&&mode==="explore"){fit(task.pair,task.target);updateScaleLabel();draw()}else resetView();
  };
  $("btnTheory").onclick=()=>{if(lesson)pause();$("theory").showModal()};
  switchMode("explore");
  if(window.ResizeObserver)new ResizeObserver(draw).observe(canvas);
})();

