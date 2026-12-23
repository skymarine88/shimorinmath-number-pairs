/* SHIMORINMATH: site-wide theme and navigation, including the sibling motion trainer. */
(()=>{
 const html=document.documentElement,script=document.currentScript;
 const base=new URL('.',script.src),subject=script.dataset.subject;
 const key='shimorinmath.theme.v1';
 let theme;
 try{theme=localStorage.getItem(key)||JSON.parse(localStorage.getItem('shimorinmath.exponential.v1'))?.theme}catch{}
 html.dataset.theme=theme==='light'?'light':'dark';
 html.dataset.sm=subject||'site';
 // Map the older fixed colour declarations to theme tokens once, preserving
 // media queries, draw order, geometry, interactions and original CSS specificity.
 function adapt(sheet){
   const inverse=['speed','quadratic-equations'].includes(subject)&&!sheet.href;
   const palette=(value,prop)=>{
     const fg=prop==='color'||prop==='-webkit-text-fill-color';
     const edge=prop.includes('border')||prop==='outline-color';
     return value.replace(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g,(src,r,g,b,alpha=1)=>{
       const v=(+r*3+ +g*6+ +b)/10,s=Math.max(r,g,b)-Math.min(r,g,b);
       let token;
       if(alpha<.4&&s<45)token=edge?'line':fg?'muted':'soft';
       else if(alpha<.5)return src;
       else if(s<52){
         if(edge)token='line';
         else if(fg){
           if((inverse&&v>165)||(!inverse&&v<165))token=(inverse?v>208:v<83)?'ink':'muted';
         }else if(inverse?v<112:v>196)token=(inverse?v<35:v>250)?'panel':'soft';
       }else if(fg){
          if(+r>+g*1.25)token='red';
          else if(+g>+r*1.2&&+g>+b)token='green';
          else if(+b>+r*1.25)token='link';
       }else if(!edge&&v>183)token=+r>+g?'rose':+g>+b?'mint':'tint';
       return token?'var(--sm-'+token+')':src;
     });
   };
   function visit(rules){
     for(const rule of rules){
       if(rule.cssRules)visit(rule.cssRules);
       if(!rule.selectorText||!rule.style)continue;
       const style=rule.style;
       for(const name of Array.from(style)){
         if(!name.endsWith('color')&&name!=='background-image')continue;
         let val=style.getPropertyValue(name);
         if(val==='white')val='rgb(255, 255, 255)';
         if(val==='black')val='rgb(0, 0, 0)';
         if(!val.startsWith('rgb')&&!val.includes('gradient('))continue;
         const next=palette(val,name);
         if(next!==val)style.setProperty(name,next,style.getPropertyPriority(name));
       }
     }
   }
   try{visit(sheet.cssRules)}catch{}
 }
 function mount(){
   if(subject!=='exponential-function')for(const sheet of document.styleSheets){
      if(!sheet.href?.includes('shell.css'))adapt(sheet);
   }
   const header=document.querySelector('.site-header,.topbar,.brandline,.trainer-author,.site-nav,header');
   const btn=document.getElementById('theme')||document.createElement('button');
   btn.className='sm-theme';btn.type='button';
   if(!btn.isConnected)(header||document.body).append(btn);
   if(header)header.classList.add('sm-header');
   function apply(value){
     const dark=value!=='light';
     html.dataset.theme=dark?'dark':'light';
     for(const img of document.querySelectorAll('img[data-logo-mark]'))img.src=new URL(dark?'SHIMORINMATH_Logo_White.svg':'brand-logo.svg',base);
     const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=dark?'#08111F':'#FFFFFF';
     btn.title=dark?'Светлая тема':'Тёмная тема';
     btn.setAttribute('aria-label','Включить '+(dark?'светлую':'тёмную')+' тему');
     btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
       (dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>')+'</svg>';
   }
   apply(html.dataset.theme);
   btn.addEventListener('click',()=>{
     apply(html.dataset.theme==='dark'?'light':'dark');
     try{localStorage.setItem(key,html.dataset.theme)}catch{}
   });
   window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue)});
   window.addEventListener('pageshow',()=>{try{apply(localStorage.getItem(key)||html.dataset.theme)}catch{}});
   if(!subject)return;
   const target=document.querySelector('.title-row,.heading,main > .title,.hero,.topbar,.top')||header;
   const nav=document.createElement('nav');nav.className='trainer-route-tabs';nav.setAttribute('aria-label','Режим работы');
   for(const [mode,label] of [['training','Тренировка'],['free','Зачёт без времени'],['timed','Зачёт на время']]){
     const a=document.createElement('a');a.textContent=label;a.dataset.route=mode;
     a.href=mode==='training'?location.href:new URL('assessment/start.html?trainer='+subject+'&mode='+mode,base);
     if(mode==='training')a.setAttribute('aria-current','page');
     nav.append(a);
   }
   target.after(nav);
 }
 document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
