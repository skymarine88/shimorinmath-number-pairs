"use strict";
/* SHIMORINMATH assessment UI runtime, shared engine v0.3. */
globalThis.SHIMRunAssessment = function runAssessment(trainer,ui,config={}){
 const A=globalThis.SHIMAssessment,$=id=>document.getElementById(id);
 const exclusive=!!config.exclusive;
 const skills=Object.keys(trainer.labels),q=new URLSearchParams(location.search),dev=q.get("mode")==="calibration"||q.get("dev")==="1";
 const mode=$("mode"),format=$("format"),manual=$("manual"),all=$("all");
 const fmt=s=>{let n=Math.max(0,Math.ceil(s));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")};
 const key="shimorinmath."+trainer.id+".assessment.last",calKey=key+".calibration";
 let session=null,timer=null,history=[];
 try{const old=JSON.parse(localStorage.getItem(calKey)||"[]");if(Array.isArray(old))history=old}catch(e){}
 const published=()=>Object.fromEntries(skills.map(k=>[k,config.norms?.[k]||null]));
 const rawChosen=()=>skills.filter(k=>$("skills").querySelector('[value="'+k+'"]').checked);
 const defaultSkills=trainer.defaultSkills||skills;
 const chosen=()=>trainer.normalizeSelection?trainer.normalizeSelection(rawChosen()):rawChosen();
 function applySelection(keys){skills.forEach(k=>$("skills").querySelector('[value="'+k+'"]').checked=keys.includes(k))}
 function selectionChanged(k){if(trainer.selectChange)applySelection(trainer.selectChange(rawChosen(),k));refresh()}
 const el=(tag,txt,parent,cls)=>{let x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;if(parent)parent.append(x);return x};
 for(const k of skills){let l=el("label",null,$("skills"),"skill-choice"),c=el("input",null,l);c.type=exclusive?"radio":"checkbox";if(exclusive)c.name="assessmentVariant";c.value=k;c.checked=exclusive?k===skills[0]:defaultSkills.includes(k);c.addEventListener("change",()=>selectionChanged(k));el("span",trainer.labels[k]+(trainer.fullCounts?" · "+trainer.fullCounts[k]+(trainer.fullCounts[k]===3?" задания":" заданий"):""),l)}
 if(dev){let opt=el("option","Калибровка преподавателем",mode);opt.value="calibration"}
 if(["free","timed",...(dev?["calibration"]:[])].includes(q.get("mode")))mode.value=q.get("mode");
 if(q.has("skills")){let a=q.get("skills").split(",");skills.forEach(k=>$("skills").querySelector('[value="'+k+'"]').checked=a.includes(k))}
 else if(mode.value==="calibration")skills.forEach((k,i)=>$("skills").querySelector('[value="'+k+'"]').checked=i===0);
 if(trainer.normalizeSelection)applySelection(chosen());
 if(exclusive){const k=chosen()[0]||skills[0];skills.forEach(s=>$("skills").querySelector('[value="'+s+'"]').checked=s===k)}
 if(["mix","deg","rad"].includes(q.get("format")))format.value=q.get("format");
 if(q.has("seconds")&&Number(q.get("seconds"))>=30&&Number(q.get("seconds"))<=10800)manual.value=String(Number(q.get("seconds"))/60);
 function settings(){let selected=chosen(),m=mode.value,n=published(),range=typeof trainer.limitRange==="function"?trainer.limitRange(selected,n):A.limitRange(selected,n),raw=manual.value,v=Number(raw),manualLimit=m==="timed"&&raw!==""&&Number.isFinite(v)&&v>=.5&&v<=180?Math.round(v*60):null;let valid=selected.length>0&&(!exclusive||selected.length===1)&&(m!=="calibration"||selected.length===1)&&(m!=="timed"||((raw===""&&!manual.validity.badInput&&!!range)||!!manualLimit));return {skills:selected,mode:m,format:format.value,manualLimit,n,range,valid,count:typeof trainer.planSize==="function"?trainer.planSize(selected):10,name:$("student").value.trim()}}
 function refresh(){let c=settings();if(all){all.checked=c.skills.length===defaultSkills.length&&defaultSkills.every(k=>c.skills.includes(k));all.indeterminate=c.skills.length>0&&!all.checked;}$("timedSettings").hidden=c.mode!=="timed";$("summary").textContent=c.skills.length?(c.count+" "+(c.count===1?"задание":c.count>=2&&c.count<=4?"задания":"заданий"))+(c.mode==="calibration"?" · время фиксируется":c.mode==="timed"&&c.manualLimit?" · "+fmt(c.manualLimit):c.mode==="timed"&&c.range?" · "+fmt(c.range[0])+(c.range[0]!==c.range[1]?"–"+fmt(c.range[1]):""):""):"Выберите навыки";
 const required=c.mode==="timed"&&c.skills.length>0&&!c.range;
 manual.required=required;
 manual.placeholder=required?"От 0,5 до 180":"По нормативу";
 manual.labels[0].textContent=required?"Лимит, минут (обязательно)":"Лимит, минут (необязательно)";
 $("normText").textContent=!c.skills.length?"Выберите навыки.":c.manualLimit?"Ручной лимит: "+fmt(c.manualLimit):
   manual.value!==""||manual.validity.badInput?"Введите время от 0,5 до 180 минут.":
   c.range?"Норматив рассчитан по составу варианта.":"Для этого варианта пока нет норматива. Укажите время вручную.";
 $("start").disabled=!c.valid;$("share").disabled=!c.valid||c.mode==="calibration";$("start").textContent=c.mode==="calibration"?"Начать калибровку":"Начать зачёт";$("calMessage").textContent=c.mode==="calibration"&&c.skills.length!==1?"Для калибровки выберите ровно один навык.":"";$("calibrationBox").hidden=c.mode!=="calibration";document.querySelectorAll("#routes a").forEach(a=>{if(a.dataset.route===c.mode)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
 if(all&&!exclusive)all.onchange=()=>{applySelection(all.checked?defaultSkills:[]);refresh()};
 mode.onchange=()=>{if(mode.value==="calibration"&&chosen().length!==1)skills.forEach((k,i)=>$("skills").querySelector('[value="'+k+'"]').checked=i===0);refresh()};manual.oninput=refresh;format.onchange=refresh;
 function download(name,data,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 async function copy(str){try{await navigator.clipboard.writeText(str);return true}catch(e){let t=el("textarea",null,document.body);t.value=str;t.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();return ok}}
 $("share").onclick=async()=>{let c=settings();if(!c.valid)return;let u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("mode",c.mode);u.searchParams.set("skills",c.skills.join(","));u.searchParams.set("format",c.format);if(c.manualLimit)u.searchParams.set("seconds",c.manualLimit);$("message").textContent=await copy(u.href)?"Ссылка скопирована.":u.href};
 function exportCal(){download("SHIMORINMATH-"+trainer.id+"-calibration.json",JSON.stringify({version:1,trainer:trainer.id,history},null,2),"application/json")}
 $("exportCalibration").onclick=exportCal;
 function start(){let c=settings();if(!c.valid||session?.active)return;let plan=typeof trainer.makePlan==="function"?trainer.makePlan(c.skills):A.makePlan(trainer.bank,c.skills),n=typeof trainer.planLimits==="function"?trainer.planLimits(plan,c.n):A.planLimits(plan,c.n),limit=c.mode==="timed"?(c.manualLimit||A.totalLimit(n)):null,tasks=plan.map(p=>trainer.task(p,c.format));session={active:true,c,plan,tasks,n,limit,records:[],pos:0,started:Date.now(),itemStarted:0};session.deadline=limit?session.started+limit*1000:null;$("setup").hidden=true;$("report").hidden=true;$("work").hidden=false;$("routes").hidden=true;clearInterval(timer);showTask();if(session.active)timer=setInterval(tick,200);window.scrollTo(0,0)}
 function tick(){if(!session?.active)return;const now=Date.now();$("clock").textContent=fmt(session.deadline?A.remaining(session.deadline,now)/1000:(now-session.started)/1000);if(session.deadline&&now>=session.deadline)finish("Время истекло",true)}
 function showTask(){let t=session.tasks[session.pos],activeSession=session,position=session.pos;$("position").textContent="Задание "+(session.pos+1)+" из "+session.plan.length;$("skill").textContent=trainer.labels[t.skill];$("clockLabel").textContent=session.deadline?"Осталось":"Прошло";$("submit").disabled=true;const auto=Array.isArray(config.autoSubmitSkills)&&config.autoSubmitSkills.includes(t.skill);$("submit").hidden=auto;$("submit").textContent=session.pos===session.plan.length-1?"Сдать и завершить":"Сдать ответ";session.itemStarted=Date.now();const current=()=>session===activeSession&&session.active&&session.pos===position;ui.render(t,$("taskArea"),ready=>{if(current())$("submit").disabled=!ready},()=>{if(auto&&current())advance(false)});tick()}
 function capture(skip,now){let t=session.tasks[session.pos],r=trainer.evaluate(t,ui.answer());return {...r,correct:!skip&&r.correct,skipped:skip,seconds:Math.max(0,(now-session.itemStarted)/1000),issues:skip?["Задание не сдано"]:r.issues}}
 function advance(skip){if(!session?.active)return;let now=Date.now();if(session.deadline&&now>=session.deadline){finish("Время истекло",true);return}if(!skip&&$("submit").disabled)return;session.records[session.pos]=capture(skip,now);if(session.pos===session.plan.length-1){finish("Зачёт завершён",false);return}session.pos++;showTask()}
 function finish(reason,partial){if(!session?.active)return;let now=Math.min(Date.now(),session.deadline||Infinity);if(partial&&!session.records[session.pos])session.records[session.pos]=capture(true,now);session.active=false;clearInterval(timer);let c=session.c,r=A.summarize(session.plan,session.records,Math.max(0,(now-session.started)/1000),session.n);if(typeof trainer.gradeReport==="function")trainer.gradeReport(r);Object.assign(r,{trainer:trainer.id,assessmentVersion:4,reason,mode:c.mode,format:c.format,name:c.name,date:new Date().toISOString(),limit:session.limit,details:session.plan.map((p,i)=>{let t=session.tasks[i];return {...p,id:String(t.id),condition:t.condition,format:t.format,presented:!!session.records[i],...(session.records[i]||{expected:trainer.evaluate(t,{}).expected,answer:"—",correct:false,skipped:true,seconds:0,issues:["Задание не предъявлено"]})}})});
 A.diagnostics(r);
 if(c.mode==="calibration"){r.skills.forEach(x=>history.push({...x,id:r.date+"-"+x.skill,date:r.date,format:c.format}));try{localStorage.setItem(calKey,JSON.stringify(history))}catch(e){}}
 try{localStorage.setItem(key,JSON.stringify(r))}catch(e){}
 $("work").hidden=true;$("routes").hidden=false;renderReport(r);window.scrollTo(0,0)}
 function renderReport(r){let box=$("report");box.replaceChildren();box.hidden=false;let top=el("div",null,box,"report-top"),h=el("div",null,top);el("h2",r.reason,h);el("p",(r.name?r.name+" · ":"")+(r.mode==="calibration"?"Калибровка":r.mode==="timed"?"Зачёт на время":"Зачёт без времени"),h,"muted");el("strong",String(r.grade),top,"grade");el("p","Верно "+r.correct+" из "+r.total+" · "+r.percent.toFixed(0)+"% · сдано "+r.answered+" · время "+fmt(r.seconds)+(r.limit?" / "+fmt(r.limit):""),box);el("h3","Результаты по навыкам",box);if(r.skills.length>1)el("p","По каждому навыку выборка небольшая; выводы предварительные.",box,"muted");
 for(let s of r.skills){let b=el("section",null,box,"skill-result");el("strong",trainer.labels[s.skill]+" · "+A.skillResult(s),b);if(s.answered){let meter=el("div",null,b,"meter");el("span",null,meter).style.width=s.answeredPercent+"%"}el("p","Время "+fmt(s.seconds)+(s.limit?" / норматив "+fmt(s.limit):" · норматив не установлен"),b,"muted");if(s.answered===s.total)el("p",s.grade===5?"Высокая точность.":s.grade===4?"Навык в целом освоен.":s.grade===3?"Навык нестабилен.":"Требуется повторная проработка.",b);if(s.limit&&s.answered===s.total&&s.percent>=90)el("p",s.seconds<=s.limit?"Темп соответствует нормативу.":"Требуется автоматизация.",b)}
 el("h3","Рекомендации",box);el("p",A.recommendations(r,trainer.labels),box);
 if(r.stageResults.length){
   el("h3","Диагностика этапов",box);
   for(const step of r.stageResults)el("p",step.label+": "+step.correct+"/"+step.answered+" с первой попытки",box,"muted");
 }
 el("h3","Разбор заданий",box);r.details.forEach((d,i)=>{let x=el("details",null,box,"detail");el("summary",(i+1)+". "+d.condition+" · "+(!d.presented?"Не показано":d.correct?"Верно":d.skipped?"Не сдано":"Ошибка")+" · "+fmt(d.seconds),x);el("p","Ответ: "+d.answer,x);el("p","Правильный ответ: "+d.expected,x);d.issues.forEach(v=>el("p",v,x))});
 let actions=el("div",null,box,"actions"),txt=el("button","Скачать отчёт",actions,"primary"),cp=el("button","Скопировать результат",actions),js=el("button","Скачать данные JSON",actions),again=el("button","Новый зачёт",actions),msg=el("p","",box,"muted");
 let brief="SHIMORINMATH · "+trainer.title+"\n"+(r.name?r.name+"\n":"")+"Отметка: "+r.grade+"\nВерно: "+r.correct+"/"+r.total+"\nВремя: "+fmt(r.seconds)+"\n"+r.skills.map(s=>trainer.labels[s.skill]+": "+A.skillResult(s)+" · "+fmt(s.seconds)).join("\n");
 if(r.stageResults.length)brief+="\nДиагностика этапов (с первой попытки)\n"+r.stageResults.map(x=>x.label+": "+x.correct+"/"+x.answered).join("\n");
 txt.onclick=()=>download("SHIMORINMATH-"+trainer.id+"-отчёт.txt",brief+"\n\n"+r.details.map((d,i)=>(i+1)+". "+d.condition+"\nОтвет: "+d.answer+"\nПравильный ответ: "+d.expected+"\n"+d.issues.join("; ")+"\nВремя: "+fmt(d.seconds)).join("\n\n"),"text/plain;charset=utf-8");cp.onclick=async()=>msg.textContent=await copy(brief)?"Скопировано.":"Копирование недоступно; скачайте отчёт.";js.onclick=()=>download("SHIMORINMATH-"+trainer.id+"-отчёт.json",JSON.stringify(r,null,2),"application/json");again.onclick=()=>{box.hidden=true;$("setup").hidden=false;refresh();window.scrollTo(0,0)};if(r.mode==="calibration")el("button","Скачать калибровку",actions).onclick=exportCal;
 }
 $("start").onclick=start;$("submit").onclick=()=>advance(false);$("skip").onclick=()=>advance(true);$("finish").onclick=()=>{if(session?.active&&confirm("Завершить зачёт? Несданные задания считаются неверными."))finish("Зачёт завершён досрочно",true)};
 window.addEventListener("beforeunload",e=>{if(session?.active){e.preventDefault();e.returnValue=""}});
 refresh();
};
