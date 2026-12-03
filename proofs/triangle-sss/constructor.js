function proofGeometry(){
  const configs=[[120,82],[120,120],[96,132]];
  const colors={ink:"#2B3038",yellow:"#C18B00",green:"#16A34A",blue:"#2563EB",violet:"#7C3AED",red:"#DC2626"};
  const rad=a=>a*Math.PI/180;
  const rotate=(p,a)=>[p[0]*Math.cos(rad(a))-p[1]*Math.sin(rad(a)),p[0]*Math.sin(rad(a))+p[1]*Math.cos(rad(a))];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const distance=(a,b)=>Math.hypot(...sub(a,b));
  const apply=(p,pose)=>add(rotate(p,pose.a),[pose.x,pose.y]);
  const mean=ps=>[ps.reduce((n,p)=>n+p[0],0)/ps.length,ps.reduce((n,p)=>n+p[1],0)/ps.length];
  const bounds=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
  const points=i=>{const [c,b]=configs[i];return {A:[0,0],C:[c,0],B:[b,-66],N:[b,66]}};
  const names={abc:["A","B","C"],mnk:["A","N","C"],nab:["N","A","B"],ncb:["N","C","B"]};
  const labels={abc:["A","B","C"],mnk:["M","N","K"],nab:["N","A(M)","B"],ncb:["N","C(K)","B"]};
  const kinds=(i,s)=>s===0||s===3?["abc","mnk"]:i===1?["nab"]:["nab","ncb"];
  const vertices=(p,k)=>names[k].map(n=>p[n]);
  const match=(ps,pose,target,tol=7)=>ps.every(p=>distance(apply(p,pose),apply(p,target))<=tol);
  // Compare orientation independently of translation. A nearby, almost
  // correctly oriented piece may snap exactly without pixel hunting.
  const angleGap=(a,b)=>Math.abs(((a-b)%360+540)%360-180);
  const magnetic=(ps,pose,target,radius,angleLimit=18)=>{
    const anchor=mean(ps);
    return angleGap(pose.a,target.a)<=angleLimit &&
      distance(apply(anchor,pose),apply(anchor,target))<=radius;
  };
  const distanceText=(a,b)=>{
    const row=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      let diagonal=row[0];row[0]=i;
      for(let j=1;j<=b.length;j++){
        const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,diagonal+(a[i-1]===b[j-1]?0:1));diagonal=old;
      }
    }
    return row[b.length];
  };
  const isIsoscelesAnswer=raw=>{
    const v=String(raw).toLowerCase().replace(/ё/g,"е").replace(/[^а-я\s]/g," ").trim().replace(/\s+/g," ");
    if(/^(?:треугольник )?(?:является )?(?:равнобокий|равнобоким|равнобокий треугольник|равнобоким треугольником)$/.test(v))return true;
    if(/^(?:треугольник )?(?:имеет |у него |у треугольника )?(?:две (?:равные|одинаковые) стороны|две стороны (?:равны|одинаковы)|две стороны равной длины|с двумя равными сторонами|с двумя одинаковыми сторонами)$/.test(v))return true;
    const word=v.replace(/^(?:треугольник )?(?:является )?/,"").replace(/ треугольник(?:ом)?$/,"");
    if(!/^равно[а-я]{7,16}$/.test(word))return false;
    return ["равнобедренный","равнобедренным","равнобедренен","равнобедренная","равнобедренное"].some(expected=>distanceText(word,expected)<=2);
  };
  const angle=(v,a,b)=>{let start=Math.atan2(a[1]-v[1],a[0]-v[0]),end=Math.atan2(b[1]-v[1],b[0]-v[0]);let delta=(end-start+3*Math.PI)%(2*Math.PI)-Math.PI;return {start,delta};};
  const at=(v,r,t)=>[v[0]+r*Math.cos(t),v[1]+r*Math.sin(t)];
  return {configs,colors,rotate,add,sub,distance,apply,mean,bounds,points,names,labels,kinds,vertices,match,magnetic,angleGap,isIsoscelesAnswer,angle,at};
}
function boot(){
  "use strict";
  const G=proofGeometry(), C=G.colors, $=id=>document.getElementById(id), svg=$("scene");
  const mq=matchMedia("(max-width: 700px)");
  const stageNames=["Исходные данные","Дополнительное построение","Углы вспомогательных треугольников","Сведение к первому признаку"];
  const instructions=["Совместите AC и MK: A с M, C с K. Расположите треугольники по разные стороны общего основания.","Наложите вспомогательные детали на конструкцию.","Наложите вспомогательную деталь.","Наложите исходные треугольники. Назовите признак, который теперь применим."];
  const titles={abc:"ABC",mnk:"MNK",nab:"NAB",ncb:"NCB"};
  let variant=0,stage=0,parts=[],selected=null,drag=null,layout=null,P=null,notice="";
  const makeLayout=()=>mq.matches?{w:230,h:402,bw:230,bh:190,mobile:true}:{w:440,h:248,bw:255,bh:248,mobile:false};
  const target=()=>({x:(layout.bw-Math.max(P.B[0],P.C[0]))/2,y:layout.bh/2,a:0});
  const current=()=>parts.filter(p=>p.s===stage);
  const complete=p=>p.locked&&(p.s!==2||p.proof==="done");
  const done=()=>current().length>0&&current().every(complete);
  const proofPiece=()=>stage===2?current().find(p=>p.locked&&p.proof!=="done"):null;
  const active=()=>stage===2?current().filter((p,i)=>!p.locked&&current().slice(0,i).every(complete)):current().filter(p=>!p.locked);
  const find=id=>parts.find(p=>p.id===id);
  const vec=(p,k)=>G.vertices(P,k);
  const copy=p=>({...p});
  const el=(name,attrs={},content="")=>"<"+name+" "+Object.entries(attrs).map(([k,v])=>k+'="'+String(v)+'"').join(" ")+">"+content+"</"+name+">";
  const line=(a,b,color=C.ink,width=.95)=>el("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:color,"stroke-width":width,"stroke-linecap":"round"});
  const text=(p,s,color=C.ink,size=6.5,anchor="middle")=>el("text",{x:p[0],y:p[1],fill:color,"font-size":size,"text-anchor":anchor,"dominant-baseline":"middle","paint-order":"stroke","stroke":"#fff","stroke-width":1.6,"stroke-linejoin":"round",class:"geo-label"},s);
  function side(a,b,color,n){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length===0)return "";
    const ux=dx/length,uy=dy/length,nx=-uy,ny=ux;
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    const half=3.1,spacing=3.8;
    let d="";
    for(let j=0;j<n;j++){
      const offset=(j-(n-1)/2)*spacing;
      const x=mx+offset*ux,y=my+offset*uy;
      d+="M "+(x-half*nx)+" "+(y-half*ny)+" L "+(x+half*nx)+" "+(y+half*ny)+" ";
    }
    return line(a,b,color,1.8)+el("path",{d,fill:"none",stroke:color,"stroke-width":1.15,"stroke-linecap":"butt","data-side-ticks":n,"data-side-x1":a[0],"data-side-y1":a[1],"data-side-x2":b[0],"data-side-y2":b[1]});
  }
  function arc(v,a,b,r,color,n,letter){
    let {start,delta}=G.angle(v,a,b),out="";
    for(let j=0;j<n;j++){
      let rr=r+j*2.7,q=G.at(v,rr,start),t=G.at(v,rr,start+delta);
      out+=el("path",{d:"M "+q.join(" ")+" A "+rr+" "+rr+" 0 0 "+(delta>0?1:0)+" "+t.join(" "),fill:"none",stroke:color,"stroke-width":1.25,"stroke-linecap":"round"});
    }
    if(letter)out+=text(G.at(v,r+(n-1)*2.7+7,start+delta/2),letter,color,7);
    return out;
  }
  function angleMarks(k,s){
    if(s===2&&k==="nab")return arc(P.B,P.A,P.N,27,C.blue,1,"x")+arc(P.N,P.A,P.B,27,C.blue,1,"x");
    if(s===2&&k==="ncb")return arc(P.B,P.C,P.N,13,C.violet,2,"y")+arc(P.N,P.C,P.B,13,C.violet,2,"y");
    if(s===3&&k==="abc")return arc(P.B,P.A,P.C,16,C.red,3,"");
    if(s===3&&k==="mnk")return arc(P.N,P.A,P.C,16,C.red,3,"");
    return "";
  }
  function poseAttr(p){return "translate("+p.x+" "+p.y+") rotate("+p.a+")";}
  function shape(p,skipArcs=false){
    const v=vec(P,p.k), isAux=p.k==="nab"||p.k==="ncb", picked=selected===p.id&&!p.locked;
    let out=el("polygon",{points:v.map(q=>q.join(",")).join(" "),fill:p.s===1||p.s===2?(p.k==="nab"?"#fff9e8":"#f0faf2"):"#fff",stroke:picked?"#E06357":C.ink,"stroke-width":picked?1.8:1.05,"stroke-linejoin":"round"});
    if(p.k==="abc"||p.k==="nab")out+=side(P.A,P.B,C.yellow,1);
    if(p.k==="mnk"||p.k==="nab")out+=side(P.A,P.N,C.yellow,1);
    if(p.k==="abc"||p.k==="ncb")out+=side(P.C,P.B,C.green,2);
    if(p.k==="mnk"||p.k==="ncb")out+=side(P.C,P.N,C.green,2);
    if(p.s===0)out+=side(P.A,P.C,C.ink,3);
    if(!skipArcs&&p.s!==2)out+=angleMarks(p.k,p.s);
    if(!p.locked){
      const center=G.mean(v);
      v.forEach((q,j)=>{
        const d=G.sub(q,center),l=Math.hypot(...d)||1;
        out+=text(G.add(q,d.map(x=>x/l*7)),G.labels[p.k][j]);
      });
    }
    return el("g",{transform:poseAttr(p.pose),"data-piece":p.id,class:p.locked?"locked-piece":"movable-piece","aria-hidden":"true"},out);
  }
  function boardLabels(){
    if(!parts.some(p=>p.s===0&&p.locked))return "";
    const t=target(),at=q=>G.apply(q,t);
    let out=[P.A,P.B,P.C,P.N].map(q=>{const v=at(q);return el("circle",{cx:v[0],cy:v[1],r:1.45,fill:C.ink});}).join("");
    out+=text(G.add(at(P.A),[-5,-7]),"A(M)",C.ink,7,"end");
    const c=at(P.C);
    out+=text(G.add(c,[variant===2?-5:5,variant===2?8:0]),"C(K)",C.ink,7,variant===2?"end":"start");
    out+=text(G.add(at(P.B),[0,-8]),"B",C.ink,7);
    out+=text(G.add(at(P.N),[0,8]),"N",C.ink,7);
    return out;
  }
  function angleTargets(){
    const p=proofPiece();
    if(!p||p.proof!=="angles")return "";
    const keys=G.names[p.k],picked=p.anglePicks||[],t=target();
    return keys.map((key,i)=>{
      const v=P[key],a=P[keys[(i+1)%3]],b=P[keys[(i+2)%3]];
      const {start,delta}=G.angle(v,a,b),r=30;
      const q=G.at(v,r,start),z=G.at(v,r,start+delta);
      const d="M "+v.join(" ")+" L "+q.join(" ")+" A "+r+" "+r+" 0 0 "+(delta>0?1:0)+" "+z.join(" ")+" Z";
      const chosen=picked.includes(key);
      const hit=el("path",{d,fill:chosen?"#E8E9ED":"transparent","fill-opacity":chosen?.8:1,stroke:"transparent","stroke-width":5,"pointer-events":"all"})+
        el("circle",{cx:v[0],cy:v[1],r:8,fill:"transparent","pointer-events":"all"})+
        (chosen?el("circle",{cx:v[0],cy:v[1],r:4.5,stroke:C.ink,"stroke-width":1,fill:"none","pointer-events":"none"}):"");
      return el("g",{"data-angle-key":key,transform:poseAttr(t),role:"button",tabindex:0,"aria-label":"Угол "+keys[(i+1)%3]+key+keys[(i+2)%3],"aria-pressed":String(chosen),class:"angle-target"},hit);
    }).join("");
  }
  function answerType(raw){
    const p=proofPiece();if(!p||p.proof!=="type")return;
    if(!G.isIsoscelesAnswer(raw)){
      notice="Название не соответствует отмеченным равным сторонам.";render();return;
    }
    p.proof="angles";p.anglePicks=[];notice="";$("typeAnswer").value="";render();
  }
  function chooseAngle(key){
    const p=proofPiece();if(!p||p.proof!=="angles"||!G.names[p.k].includes(key))return;
    const picked=p.anglePicks||[];
    if(picked.includes(key)){p.anglePicks=picked.filter(k=>k!==key);notice="";render();return;}
    p.anglePicks=[...picked,key];notice="";
    if(p.anglePicks.length===2){
      if(p.anglePicks.includes("B")&&p.anglePicks.includes("N")){
        p.proof="done";p.anglePicks=[];selected=active()[0]?.id??null;
      }else{
        p.anglePicks=[];notice="Выбранные углы не являются углами при одном основании. Найдите основание треугольника.";
      }
    }
    render();
  }
  function render(){
    svg.setAttribute("viewBox","0 0 "+layout.w+" "+layout.h);
    let out=el("rect",{x:.5,y:.5,width:layout.bw-1,height:layout.bh-1,rx:4,fill:"#fff",stroke:"#e8e9ed","stroke-width":.8});
    const tray=layout.mobile?{x:0,y:layout.bh+3,width:layout.w,height:layout.h-layout.bh-3}:{x:layout.bw+3,y:0,width:layout.w-layout.bw-3,height:layout.h};
    out+=el("rect",{...tray,rx:4,fill:"#f5f6f7",stroke:"#e8e9ed","stroke-width":.8});
    out+=el("text",{x:tray.x+5,y:tray.y+9,fill:"#505966","font-size":6,"font-weight":600},"Детали");
    const locked=parts.filter(p=>p.locked);
    for(let s=0;s<4;s++){
      const these=locked.filter(p=>p.s===s).sort((a,b)=>a.k==="nab"?-1:b.k==="nab"?1:0);
      for(const p of these)out+=shape(p,s===2);
      // Full x and y arcs are rendered after both auxiliary surfaces,
      // but before the final overlay. The previous pieces remain stored.
      if(s===2&&!(stage===3&&done()))for(const p of these.filter(p=>p.proof==="done"))out+=el("g",{transform:poseAttr(p.pose),"pointer-events":"none"},angleMarks(p.k,p.s));
    }
    out+=el("g",{"pointer-events":"none"},boardLabels());
    const free=active().sort((a,b)=>a.id===selected?1:b.id===selected?-1:0);
    for(const p of free)out+=shape(p);
    out+=angleTargets();
    svg.innerHTML=out;
    $("stageName").textContent=stageNames[stage];
    $("stepCount").textContent=(stage+1)+" / 4";
    const question=proofPiece();
    $("instruction").textContent=stage===2?(question?question.proof==="type"?"Определите вид треугольника "+titles[question.k]+".":"Отметьте два равных угла треугольника "+titles[question.k]+".":done()?"Обоснуйте равенство углов исходных треугольников.":"Наложите вспомогательную деталь."):instructions[stage];
    $("typeForm").hidden=!(question&&question.proof==="type");
    $("typeLabel").textContent=question?"Треугольник "+titles[question.k]+" является":"";
    $("angleHint").hidden=!(question&&question.proof==="angles");
    $("angleHint").textContent=question&&question.proof==="angles"?"Выбрано углов: "+(question.anglePicks||[]).length+" / 2":"";
    $("pieceControls").hidden=stage===2&&!!question;
    $("next").textContent=stage===3?"Завершить":stage===2&&!done()&&!question?"Уложить деталь":"Следующий слой";
    $("next").disabled=!!question||(stage===3&&done());
    $("back").disabled=stage===0;
    $("remove").disabled=!current().some(p=>p.locked);
    const select=$("pieceChoice"),opts=free.map(p=>'<option value="'+p.id+'">'+titles[p.k]+'</option>').join("");
    if(select.innerHTML!==opts)select.innerHTML=opts;
    if(!free.some(p=>p.id===selected))selected=free[0]?.id??null;
    select.disabled=!selected; if(selected)select.value=selected;
    $("left").disabled=$("right").disabled=!selected;
    $("moveHelp").hidden=!selected;
    $("status").textContent=notice||(done()?(stage===3?"Конструкция собрана. Сформулируйте доказательство.":"Слой собран."):"");
    document.querySelectorAll("[data-variant]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.variant)===variant)));
    document.querySelectorAll("[data-progress]").forEach((b,i)=>{b.classList.toggle("complete",i<stage||i===stage&&done());b.classList.toggle("active",i===stage);});
  }
  function centerPose(p,x,y,a=0){
    const vs=vec(P,p.k).map(q=>G.rotate(q,a)), b=G.bounds(vs);
    return {x:x-(b[0]+b[2])/2,y:y-(b[1]+b[3])/2,a};
  }
  function trayPos(s,k,idx){
    const dummy={k};
    if(s===0&&k==="abc")return target();
    if(s===0||s===3){
      return layout.mobile?centerPose(dummy,layout.w/2,layout.bh+45+idx*89):centerPose(dummy,(layout.bw+layout.w)/2,67+idx*113);
    }
    const ks=G.kinds(variant,s), widths=ks.map(q=>{const b=G.bounds(vec(P,q));return b[2]-b[0];});
    const left=layout.mobile?0:layout.bw+3,total=widths.reduce((a,b)=>a+b,0)+(ks.length-1)*8;
    const cx=left+(layout.w-left-total)/2+widths.slice(0,idx).reduce((a,b)=>a+b,0)+idx*8+widths[idx]/2;
    return centerPose(dummy,cx,layout.mobile?layout.bh+109:layout.h/2);
  }
  function addStage(s){
    G.kinds(variant,s).forEach((k,i)=>parts.push({id:s+"-"+k,s,k,pose:trayPos(s,k,i),locked:false,proof:s===2?"type":null,anglePicks:[]}));
    $("typeAnswer").value="";
    selected=active()[0]?.id??null;
  }
  function reset(){
    drag=null;stage=0;parts=[];notice="";P=G.points(variant);layout=makeLayout();addStage(0);render();
  }
  function clampPose(p){
    const b=G.bounds(vec(P,p.k).map(q=>G.apply(q,p.pose))),m=12;
    p.pose.x+=Math.max(0,m-b[0])-Math.max(0,b[2]-(layout.w-m));
    p.pose.y+=Math.max(0,m-b[1])-Math.max(0,b[3]-(layout.h-m));
  }
  function magnetRadius(pointerType){
    // Comfortable screen-space tolerance, bounded in model coordinates.
    const m=svg.getScreenCTM?.(),scale=m?Math.hypot(m.a,m.b):1;
    const touch=pointerType==="touch"||pointerType==="pen";
    return Math.max(23,Math.min(touch?48:40,(touch?85:64)/Math.max(scale,.01)));
  }
  function candidate(p,pose=p.pose,pointerType="mouse",sticky=false){
    if(!p||p.locked)return null;
    let desired,anchors;
    if(stage===0){
      const other=find(p.k==="abc"?"0-mnk":"0-abc");
      if(!other)return null;
      desired=other.pose;anchors=[P.A,P.C];
    }else{
      desired=target();anchors=vec(P,p.k);
    }
    const radius=magnetRadius(pointerType)*(sticky?1.7:1);
    if(!G.magnetic(anchors,pose,desired,radius,18))return null;
    if(stage!==0&&p.k==="ncb"&&!find(stage+"-nab")?.locked)return {blocked:true};
    if(stage===2&&!active().includes(p))return null;
    return {pose:copy(desired)};
  }
  function lockPiece(p){
    if(!p||p.locked)return;
    if(stage===0){
      const a=find("0-abc"),n=find("0-mnk");
      a.pose=target();n.pose=target();a.locked=n.locked=true;selected=null;
    }else{
      p.pose=target();p.locked=true;selected=active()[0]?.id??null;
      if(stage===2)$("typeAnswer").value="";
    }
  }
  function snap(p,pointerType="mouse",sticky=false){
    notice="";
    if(!p||p.locked)return;
    const hit=candidate(p,p.pose,pointerType,sticky);
    if(!hit)return;
    if(hit.blocked){notice="Сначала разместите NAB.";return;}
    lockPiece(p);
  }
  function eventPoint(e){
    const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return [0,0];
    const v=q.matrixTransform(m.inverse());return [v.x,v.y];
  }
  svg.addEventListener("pointerdown",e=>{
    const group=e.target.closest("[data-piece]"),p=group&&find(group.getAttribute("data-piece"));
    if(!p||p.locked||drag||e.button!==0||!active().includes(p))return;
    e.preventDefault();selected=p.id;notice="";
    drag={id:p.id,pointer:e.pointerId,pointerType:e.pointerType||"mouse",point:eventPoint(e),pose:copy(p.pose),magnet:false};
    try{svg.setPointerCapture(e.pointerId);}catch(_){}render();
  });
  function moveDrag(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const p=find(drag.id),d=G.sub(eventPoint(e),drag.point);
    p.pose={...drag.pose,x:drag.pose.x+d[0],y:drag.pose.y+d[1]};clampPose(p);
    const hit=candidate(p,p.pose,drag.pointerType,drag.magnet);
    drag.magnet=!!hit&&!hit.blocked;
    if(drag.magnet)p.pose=hit.pose;
  }
  svg.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    moveDrag(e);render();
  });
  function release(e,cancel){
    if(!drag||e.pointerId!==drag.pointer)return;
    // Keep the last displayed position on cancellation or capture loss.
    // Re-evaluate the release position only if it has really moved.
    const p=find(drag.id),pointerType=drag.pointerType,sticky=drag.magnet;
    if(!cancel&&!sticky)moveDrag(e);
    drag=null;
    try{if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);}catch(_){}
    if(sticky)lockPiece(p);else if(!cancel)snap(p,pointerType);
    render();
  }
  svg.addEventListener("pointerup",e=>release(e,false));
  svg.addEventListener("pointercancel",e=>release(e,true));
  svg.addEventListener("lostpointercapture",e=>{
    if(e.target!==svg||!drag||e.pointerId!==drag.pointer)return;
    const p=find(drag.id),sticky=drag.magnet;
    drag=null;
    if(sticky)lockPiece(p);
    render();
  });
  svg.addEventListener("click",e=>{
    const hit=e.target.closest("[data-angle-key]");
    if(hit)chooseAngle(hit.getAttribute("data-angle-key"));
  });
  $("typeForm").addEventListener("submit",e=>{e.preventDefault();answerType($("typeAnswer").value);});
  function turn(deg){
    const p=find(selected);if(!p||p.locked)return;
    const center=G.mean(vec(P,p.k)),world=G.apply(center,p.pose),a=(p.pose.a+deg+360)%360,offset=G.rotate(center,a);
    p.pose={x:world[0]-offset[0],y:world[1]-offset[1],a};clampPose(p);snap(p);render();
  }
  svg.addEventListener("keydown",e=>{
    const hit=e.target.closest?.("[data-angle-key]");
    if(hit&&(e.key==="Enter"||e.key===" ")){
      e.preventDefault();const key=hit.getAttribute("data-angle-key");chooseAngle(key);
      svg.querySelector?.('[data-angle-key="'+key+'"]')?.focus();return;
    }
    const p=find(selected);if(!p||p.locked)return;
    if(e.key==="["||e.key==="]"){e.preventDefault();turn(e.key==="["?-15:15);return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;e.preventDefault();
    const n=e.shiftKey?8:2;p.pose.x+=delta[0]*n;p.pose.y+=delta[1]*n;clampPose(p);snap(p);render();
  });
  $("pieceChoice").addEventListener("change",e=>{selected=e.target.value;render();svg.focus();});
  $("left").addEventListener("click",()=>turn(-15));
  $("right").addEventListener("click",()=>turn(15));
  $("next").addEventListener("click",()=>{
    if(proofPiece())return; // Never skip the classification or angle selection.
    if(drag){
      const pointer=drag.pointer;drag=null;
      try{if(svg.hasPointerCapture(pointer))svg.releasePointerCapture(pointer);}catch(_){}
    }
    notice="";
    if(stage===2&&!done()){
      // Seat only the next auxiliary piece. Its questions remain obligatory.
      const p=active()[0];
      if(p)lockPiece(p);
      render();return;
    }
    // A voluntary mechanical shortcut: seat remaining pieces exactly.
    // No geometry reasoning is marked correct by this action.
    for(const p of current())if(!p.locked)lockPiece(p);
    if(!done()){render();return;}
    if(stage<3){stage++;addStage(stage);}
    render();
  });
  $("back").addEventListener("click",()=>{if(stage===0)return;parts=parts.filter(p=>p.s<stage);stage--;selected=null;notice="";$("typeAnswer").value="";render();});
  $("remove").addEventListener("click",()=>{parts=parts.filter(p=>p.s!==stage);notice="";addStage(stage);render();});
  $("reset").addEventListener("click",reset);
  document.querySelectorAll("[data-variant]").forEach(b=>b.addEventListener("click",()=>{const v=Number(b.dataset.variant);if(v===variant)return;variant=v;reset();}));
  mq.addEventListener("change",()=>{
    drag=null;layout=makeLayout();
    for(const p of parts){p.pose=p.locked?target():trayPos(p.s,p.k,G.kinds(variant,p.s).indexOf(p.k));}
    notice="";render();
  });
  reset();
}
boot();
