function classify(a,b){if(a===b)return -1;if(a.v===b.v)return Math.abs(a.i-b.i)===2?5:6;if(a.v===2||b.v===2)return 7;if(a.inner===b.inner)return a.side===b.side?(a.inner?2:3):(a.inner?0:1);return a.side===b.side?4:7}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function geometry(level){
 const rand=(a,b)=>a+Math.random()*(b-a), angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI, mod180=d=>((d%180)+180)%180;
 if(level==='mixed')level=shuffle(['parallel','nonparallel','triangle'])[0];
 const names=shuffle(['a','b','c','k','m','n']).slice(0,3), rotation=rand(0,360), co=Math.cos(rotation*Math.PI/180),si=Math.sin(rotation*Math.PI/180), transform=([x,y])=>[280+x*co-y*si,220+x*si+y*co];
 let vertices, lines, theta, p,q;
 if(level==='triangle'){
  const x=rand(-35,35),h=rand(150,185)*(Math.random()<.5?-1:1);
  // Randomly select the transversal from all three edges of the same triangle.
  vertices=shuffle([[-112-x/3,-h/3],[112-x/3,-h/3],[2*x/3,2*h/3]].map(transform));
  const [A,B,C]=vertices;
  theta=angle(A,B);p=mod180(angle(A,C)-theta);q=mod180(angle(B,C)-theta);
  lines=[[A,theta+p,names[0]],[B,theta+q,names[1]],[A,theta,names[2]]];
 }else{
  vertices=[transform([-110,0]),transform([110,0])];theta=rotation;p=rand(48,132);
  // Keep the third intersection outside the viewport for this level.
  q=level==='parallel'?p:p+rand(7,13)*(Math.random()<.5?-1:1);
  lines=[[vertices[0],theta+p,names[0]],[vertices[1],theta+q,names[1]],[vertices[0],theta,names[2]]];
 }
 const a=[],numbers=shuffle(Array.from({length:vertices.length*4},(_,i)=>i+1));
 for(let v=0;v<vertices.length;v++){
  let base=theta,d=v===0?p:q;
  if(v===2){base=angle(vertices[2],vertices[0]);d=mod180(angle(vertices[2],vertices[1])-base)}
  const rays=[0,d,180,d+180,360];
  for(let i=0;i<4;i++)a.push({v,i,inner:v===2?null:v===0?(i===0||i===3):(i===1||i===2),side:v===2?null:i<2?1:-1,start:base+rays[i],end:base+rays[i+1],n:numbers[v*4+i]});
 }
 return {level,theta,p,q,names,a,vertices,lines};
}
 const ns='http://www.w3.org/2000/svg', rad=d=>d*Math.PI/180, pick=a=>a[Math.floor(Math.random()*a.length)], el=(tag,attrs={},text='')=>{let e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e};
 function point(p,d,r){return [p[0]+Math.cos(rad(d))*r,p[1]+Math.sin(rad(d))*r]}
 function clip(p,d){let u=[Math.cos(rad(d)),Math.sin(rad(d))],lo=-1e9,hi=1e9;[[25,535],[25,415]].forEach(([a,b],i)=>{if(Math.abs(u[i])>1e-8){let s=[(a-p[i])/u[i],(b-p[i])/u[i]].sort((x,y)=>x-y);lo=Math.max(lo,s[0]);hi=Math.min(hi,s[1])}});return [point(p,d,lo),point(p,d,hi)]}
 function draw(svg,g,fixed=[],chosen=null,valid=[],solved=false,interactive=false){
 svg.replaceChildren();let {vertices,lines}=g,labels=[];svg.setAttribute("aria-label",`Три прямые, ${vertices.length} точки пересечения и ${g.a.length} пронумерованных углов`);
 for(const a of g.a){let p=vertices[a.v],s=point(p,a.start,66),e=point(p,a.end,66),m=point(p,(a.start+a.end)/2,43),cls='sector';if(fixed.includes(a.n))cls+=' fixed';if(chosen===a.n)cls+=' selected';if(solved&&valid.includes(a.n))cls+=' right';if(solved&&chosen===a.n&&!valid.includes(a.n))cls+=' wrong';let path=el('path',{d:'M '+p.join(' ')+' L '+s.join(' ')+' A 66 66 0 0 1 '+e.join(' ')+' Z',class:cls});svg.append(path);let number=el('text',{x:m[0],y:m[1],class:'angle-number','text-anchor':'middle','dominant-baseline':'central'},String(a.n));svg.append(number)}
 for(const [p,d,n] of lines){let [a,b]=clip(p,d);svg.append(el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:'geom-line'}));let choices=[a,b].map(z=>[Math.max(18,Math.min(542,z[0])),Math.max(18,Math.min(422,z[1]))]);const score=z=>Math.min(999,...labels.map(q=>Math.hypot(z[0]-q[0],z[1]-q[1])));choices.sort((a,b)=>score(b)-score(a));let z=choices[0];labels.push(z);svg.append(el('text',{x:z[0],y:z[1],class:'line-name','text-anchor':'middle','dominant-baseline':'central'},n))}
 }

const types=['Внутренние накрестлежащие','Внешние накрестлежащие','Внутренние односторонние','Внешние односторонние','Соответственные','Вертикальные','Смежные','Ни один из перечисленных типов'];
export function angleTask(skill){
 const g=geometry('mixed'),find=skill==='find';
 const t=Math.floor(Math.random()*(find?7:8)),pairs=[];
 for(const a of g.a)for(const b of g.a)if(a.v!==2&&b.v!==2&&classify(a,b)===t)pairs.push([a,b]);
 const [a,b]=pick(pairs), valid=g.a.filter(z=>classify(a,z)===t).map(z=>String(z.n));
 const [x,y,z]=g.names;
 const condition='Прямые '+x+' и '+y+' пересечены секущей '+z+'. '+(find?
   'Укажите один номер угла, образующего с ∠'+a.n+' пару типа «'+types[t].toLowerCase()+'».':
   'Как называются углы ∠'+a.n+' и ∠'+b.n+'?');
 return {condition,values:[find?valid[0]:types[t]],alternatives:find?valid:null,
    choices:find?null:types,fields:[find?'Номер угла':'Тип пары'],
    diagram(box){
      const svg=el('svg',{viewBox:'0 0 560 440',role:'img'});
      draw(svg,g,find?[a.n]:[a.n,b.n]);box.append(svg);
    }};
}
