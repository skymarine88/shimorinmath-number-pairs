/* One local history for each trainer. Only aggregates, no answers or student names. */
globalThis.SHIMProgress = (() => {
  const memory = new Map();
  const key = id => 'shimorinmath.progress.v1.' + id;
  const read = id => {
    if (memory.has(id)) return memory.get(id);
    try {
      const rows = JSON.parse(localStorage.getItem(key(id)));
      if (Array.isArray(rows)) return rows.filter(x => x && x.total > 0 && x.seconds >= 0 && x.correct >= 0 && x.correct <= x.total && Number.isFinite(Date.parse(x.date)));
    } catch {}
    return [];
  };
  const time = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  // Speeds are comparable only after all assigned items have been submitted.
  const pace = x => x.answered===x.total && x.seconds>0 ? x.seconds/x.total : null;
  const pct = x => 100*x.correct/x.total;
  const num = n => n.toLocaleString('ru-RU',{maximumFractionDigits:2});
  const profile = name => {
    const text=(name||'').trim().toLowerCase().replace(/\s+/g,' ');
    if(!text)return 'local';
    // Device-local profile identifier for separating attempts on a shared device.
    let id=0;
    for(const c of text)id=(Math.imul(id,31)+c.codePointAt(0))>>>0;
    return 'p'+id;
  };
  function add(root,tag,text='',cls=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;root.append(el);return el;
  }
  const groupKey=skills=>'set:'+skills.slice().sort().join(',');
  function save(report){
    if(report.mode==='calibration')return;
    const id=report.trainer, rows=read(id);
    if(report.skills.length>1){
      const {date,mode,limit,total,answered,correct,seconds}=report;
      rows.push({date,mode,limit,format:report.format||'',profile:profile(report.name),skill:groupKey(report.skills.map(s=>s.skill)),total,answered,correct,seconds});
    }
    for(const s of report.skills){
      const {skill,total,answered,correct,seconds}=s;
      if(s.notPresented===total)continue;
      rows.push({date:report.date,mode:report.mode,limit:report.limit,format:report.format||'',profile:profile(report.name),skill,total,answered,correct,seconds});
    }
    const limited=rows.slice(-1200);
    try{localStorage.setItem(key(id),JSON.stringify(limited));memory.delete(id)}
    catch{memory.set(id,limited)}
  }
  function trends(items){
    const current=items.at(-1), complete=items.filter(pace);
    const peak=Math.max(...complete.map(pct),90);
    const candidates=complete.filter(x=>pct(x)>=peak);
    const best=candidates.reduce((a,b)=>!a||pace(b)<pace(a)?b:a,null);
    return {current,complete,best,previous:items.at(-2),top:Math.max(...items.map(pct))};
  }
  function meter(root,title,value,width,caption,kind){
    const box=add(root,'div','','sm-stat '+kind);
    const head=add(box,'div','','sm-stat-title');
    add(head,'span',title);add(head,'strong',value);
    const bar=add(box,'div','','sm-track');
    bar.setAttribute('aria-hidden','true');
    add(bar,'i').style.width=Math.min(100,Math.max(0,width))+'%';
    add(box,'small',caption);
  }
  function panel(root,items,label){
    const {current:x,previous,complete,best,top}=trends(items);
    const card=add(root,'section','','sm-trend');
    const heading=add(card,'div','','sm-stat-title');
    add(heading,'strong',label);
    add(heading,'small','Попыток · '+items.length);
    const grid=add(card,'div','','sm-stat-grid');
    const delta=previous?pct(x)-pct(previous):0;
    const diff=previous?(delta===0?'Без изменений':(delta>0?'+':'')+num(delta)+' п. п.'):'Первая попытка';
    meter(grid,'Точность',num(pct(x))+'%',pct(x),diff+' · лучшая '+num(top)+'%','accuracy');
    const now=pace(x),before=complete.at(now?-2:-1);
    const record=best===x&&complete.length>1&&complete.slice(0,-1).every(y=>pace(x)<pace(y)||pct(y)<90);
    const streak=items.length>=3&&items.slice(-3).every(y=>pct(y)===100);
    const change=!now?'Для сравнения сдайте все задания':!before?'Первый полный результат':
      Math.abs(now-pace(before))<0.005?'Темп не изменился':num(Math.abs(now-pace(before)))+' с '+(now<pace(before)?'быстрее':'медленнее');
    const fastest=complete.length?Math.min(...complete.map(pace)):0;
    meter(grid,'Скорость',now?num(now)+' с/зад.':'—',now?100*fastest/now:0,change,'speed');
    if(now && before && now<pace(before) && pct(x)<pct(before)){
      add(card,'p','Темп вырос, но точность снизилась. Рекорд скорости не засчитан.','sm-note');
    }else if(record)add(card,'p','Личный рекорд скорости при точности '+num(pct(x))+'%.','sm-record');
    if(streak)add(card,'p','Три зачёта подряд без ошибок.','sm-record');
    else if(pct(x)===100)add(card,'p','Все задания решены верно.','sm-record');
    if(best)add(card,'small','Лучший темп при точности '+num(pct(best))+'% · '+num(pace(best))+' с за задание.');
    const details=add(card,'details');
    add(details,'summary','История попыток');
    add(details,'p','Точность — доля верных ответов от всех назначенных заданий. Скорость сравнивается по полным попыткам. Полная шкала соответствует самому быстрому темпу. В рекорд идут полные попытки с лучшей точностью от 90%.');
    const table=add(details,'table'), header=add(table,'thead'), tr=add(header,'tr');
    for(const h of ['Дата','Верно','Сек./зад.','Лимит'])add(tr,'th',h);
    const body=add(table,'tbody');
    for(const y of items.slice().reverse()){
      const row=add(body,'tr');
      const columns=[new Date(y.date).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),y.correct+'/'+y.total,pace(y)?num(pace(y)):'—',y.limit?time(y.limit):'—'];
      const cells=columns.map(value=>add(row,'td',value));
      add(cells[1],'i','','sm-mini accuracy').style.width=pct(y)+'%';
      if(pace(y))add(cells[2],'i','','sm-mini').style.width=100*fastest/pace(y)+'%';
    }
  }
  function show(root,id,labels,c){
    root.replaceChildren();
    root.hidden=c.mode==='calibration'||!c.skills.length;
    if(root.hidden)return;
    const rows=read(id).filter(x=>x.profile===profile(c.name)&&x.mode===c.mode&&x.format===(c.format||''));
    const groups=new Map();
    for(const row of rows){
      if(!c.skills.includes(row.skill))continue;
      if(!groups.has(row.skill))groups.set(row.skill,[]);
      groups.get(row.skill).push(row);
    }
    add(root,'h3','Личный прогресс');
    const summary=rows.filter(x=>x.skill===groupKey(c.skills));
    if(summary.length)panel(root,summary,'Весь зачёт');
    if(!groups.size&&!summary.length)add(root,'p','После зачёта здесь появятся шкалы скорости и точности по выбранным навыкам.');
    let body=root;
    if(groups.size&&c.skills.length>1){
      body=add(root,'details','','sm-breakdown');
      add(body,'summary','По отдельным навыкам');
    }
    for(const [skill,items] of groups)panel(body,items,labels[skill]);
    add(root,'small',memory.has(id)?'Браузер не разрешил сохранение. История доступна до закрытия страницы.':'История хранится в этом браузере отдельно для каждого имени, режима и формата заданий.');
  }
  function setup(id,labels,student,manual,settings,refresh){
    const root=add(student.closest('section')||student.parentElement,'div','','sm-progress');
    const choices=document.createElement('div');choices.className='sm-times';
    manual.after(choices);
    manual.required=true;manual.placeholder='От 0,5 до 180';
    manual.labels[0].textContent='Ваш лимит на весь зачёт, мин';
    manual.setAttribute('aria-describedby','normText');
    for(const minutes of [3,5,10,15,20]){
      const button=add(choices,'button',minutes+' мин');
      button.type='button';
      button.onclick=()=>{manual.value=minutes;refresh()};
    }
    const update=()=>{
      const c=settings();
      manual.required=c.mode==='timed';
      for(const btn of choices.children)btn.setAttribute('aria-pressed',String(Number(manual.value)===parseInt(btn.textContent)));
      const limit=c.manualLimit||c.manual;
      document.getElementById('normText').textContent=limit?'На весь зачёт — '+time(limit)+'.':manual.value||manual.validity.badInput?'Введите от 0,5 до 180 минут.':'Выберите время или введите своё. Например, 1,5 минуты — это 1 минута 30 секунд.';
      show(root,id,labels,c);
    };
    student.addEventListener('input',update);
    return update;
  }
  function report(root,r,labels){
    if(r.mode==='calibration')return;
    save(r);
    const box=add(root,'div','','sm-progress');
    const title=root.querySelector('h3');
    if(title)title.before(box);
    show(box,r.trainer,labels,{...r,skills:r.skills.map(s=>s.skill)});
  }
  return {setup,report,trends,pace};
})();
