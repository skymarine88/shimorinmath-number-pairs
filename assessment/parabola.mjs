// Match the training graph, including integer grid nodes and non-repeating coefficients.
const rnd=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1)),pick=a=>a[rnd(0,a.length-1)],close=(a,b)=>a===b;
function f(q,x){return q.a*(x-q.m)*(x-q.m)+q.n;}
export function generate(which,lastA){
 var vertexOnGrid=which==='vertex'||which==='grid';
 var coefficients=(vertexOnGrid?[-2,-1,-0.5,0.5,1,2]:[-2,-1,1,2]).filter(function(a){return !close(a,lastA);});
 for(var tries=0;tries<1200;tries++){
  var q;
  if(vertexOnGrid){
   q={mode:which,m:rnd(-2,2),n:rnd(-4,4),a:pick(coefficients)};
   q.b=-2*q.a*q.m;q.c=q.a*q.m*q.m+q.n;
  }else{
   // Integer lattice points, but the vertex lies strictly between grid nodes.
   var qa=pick(coefficients),qm=pick([-2.5,-1.5,-0.5,0.5,1.5,2.5]),qc=rnd(-3,3);
   q={mode:which,a:qa,m:qm,b:-2*qa*qm,c:qc,n:qc-qa*qm*qm};
  }
  var possible=[];
  for(var x=-(which==='three'?3:5);x<=(which==='three'?3:5);x++){var y=f(q,x);if(Number.isInteger(y)&&y>=-7&&y<=7)possible.push({x:x,y:y});}
  if(vertexOnGrid){
   var options=possible.filter(function(p){return p.x!==q.m && Math.abs(p.x-q.m)>=1 && Math.abs(p.y-q.n)>=1 && Math.abs(p.x-q.m)<=3;});
   if(options.length<1)continue;
   var vertex={name:'V',x:q.m,y:q.n};
   if(which==='grid'){
    var left=options.filter(function(p){return p.x<q.m;});
    var right=options.filter(function(p){return p.x>q.m;});
    if(!left.length||!right.length)continue;
    q.points=[Object.assign({name:'A'},pick(left)),vertex,Object.assign({name:'B'},pick(right))];
   }else{
    q.points=[vertex,Object.assign({name:'P'},pick(options))];
   }
  }else{
   if(possible.length<3 || !possible.some(function(p){return p.x===0;}))continue;
   var candidates=possible.filter(function(p){return p.x!==0;}),selected=[possible.find(function(p){return p.x===0;})];
   while(selected.length<3&&candidates.length){
    var nidx=rnd(0,candidates.length-1);selected.push(candidates.splice(nidx,1)[0]);
   }
   if(selected.length!==3)continue;
   selected.sort(function(a,b){return a.x-b.x;});
   q.points=selected.map(function(p,i){return {name:'ABC'[i],x:p.x,y:p.y};});
   if(Number.isInteger(q.m)||Number.isInteger(q.n))continue;
  }
  var ds=which==='three'?[0.5,1.5,2.5]:[1,2];
  var distances=ds.filter(function(h){return q.m-h>=-5&&q.m+h<=5&&f(q,q.m+h)>=-7&&f(q,q.m+h)<=7&&Number.isInteger(f(q,q.m+h));});
  if(!distances.length)continue;
  q.h=pick(distances);q.target=f(q,q.m+q.h);
  q.roots=[q.m-q.h,q.m+q.h];
  var xs=[];
  for(var j=-5;j<=5;j++){var value=f(q,j);if(value>=-10&&value<=10&&j!==q.m+q.h&&j!==q.m-q.h)xs.push(j);}
  if(!xs.length)continue;
  q.evalX=pick(xs);q.evalY=f(q,q.evalX);
  return q;
 }
 throw Error('Не удалось подобрать задачу');
}

export function drawGraph(q,canvas){
 const ctx=canvas.getContext("2d");
 var w=canvas.width,h=canvas.height,sc=40,ox=w/2,oy=h/2;
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle="#ffffff";ctx.fillRect(0,0,w,h);
 ctx.lineWidth=1;ctx.strokeStyle="#e2e5e9";
 for(var i=-9;i<=9;i++){
  ctx.beginPath();ctx.moveTo(ox+i*sc,0);ctx.lineTo(ox+i*sc,h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,oy+i*sc);ctx.lineTo(w,oy+i*sc);ctx.stroke();
 }
 ctx.strokeStyle="#828995";ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(0,oy);ctx.lineTo(w,oy);ctx.moveTo(ox,0);ctx.lineTo(ox,h);ctx.stroke();
 ctx.fillStyle="#434b55";ctx.font="16px system-ui";
 ctx.fillText("x",w-24,oy-10);ctx.fillText("y",ox+10,22);ctx.fillText("0",ox+6,oy+20);
 ctx.font="13px system-ui";
 for(var t=-8;t<=8;t++){
  if(t===0)continue;
  ctx.fillText(String(t),ox+t*sc-4,oy+17);
  if(t%2===0)ctx.fillText(String(t),ox+9,oy-t*sc+5);
 }
 if(q){
  ctx.strokeStyle="#cd5448";ctx.lineWidth=4;ctx.lineJoin="round";ctx.beginPath();
  var lastIn=false;
  for(var xi=-900;xi<=900;xi++){
   var vx=xi/100,vy=f(q,vx),px=ox+vx*sc,py=oy-vy*sc;
   var inside=px>=0&&px<=w&&py>=0&&py<=h;
   if(inside){if(!lastIn)ctx.moveTo(px,py);else ctx.lineTo(px,py);}lastIn=inside;
  }
  ctx.stroke();
 }
 var points=q?q.points:[];
 points.forEach(function(p){
  var px=ox+p.x*sc,py=oy-p.y*sc;
  ctx.beginPath();ctx.arc(px,py,6,0,2*Math.PI);ctx.fillStyle="#2b3038";ctx.fill();
  ctx.strokeStyle="#ffffff";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#2b3038";ctx.font="bold 20px system-ui";
  if(q&&q.mode==="grid"){
   var dx=p.name==="A"?-24:p.name==="B"?10:-7;
   var dy=p.name==="V"?(q.a>0?26:-12):7;
   ctx.lineWidth=4;ctx.strokeStyle="#fff";ctx.strokeText(p.name,px+dx,py+dy);
   ctx.fillText(p.name,px+dx,py+dy);
  }else ctx.fillText(p.name,px+10,py-10);
 });
}
