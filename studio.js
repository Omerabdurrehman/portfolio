'use strict';
window.studio10=(()=>{
 const names={discover:'Explore',challenge:'Can you fool my AI?',beat:'Beat my model',tune:'Model playground',brain:'Inside my brain',stars:'Constellations',role:'Job matcher',why:'Why hire me?',compare:'Compare projects',share:'Share portfolio',shared:'Shared projects',resumes:'Choose a CV',display:'Display settings'};
 const words={challenge:'draw handwritten digit neural network inference dashboard',beat:'game random forest stock prediction',tune:'trees depth features forest regression parameters',brain:'network skills 3D',stars:'connections skills map stars',role:'recruiter match job description hiring fit',why:'pitch reasons qualifications',compare:'comparison technology dataset architecture',share:'qr code portfolio link',resumes:'tailored personalized resume data science research',display:'performance light dark automatic theme adaptive effects'};
 const search=[...Object.entries(names).filter(([k])=>k!=='shared').map(([k,title])=>[title,k,'Explore',words[k]||'features experiences']),['AI vision mode','scan','Effect','scan page labels'],['Gravity','gravity','Easter egg','secret physics']];
 const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>[...el.querySelectorAll(s)];
 const root=document.documentElement,app=window.omerPortfolio;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
 const ease='cubic-bezier(.2,.78,.21,1)';
 const low=()=>root.dataset.power==='lite';
 const move=(el,frames,duration=420,easing=ease)=>reduced.matches?null:el.animate(frames,{duration,easing});
 const slugs=['stock','waste','pilot','traffic','greenhouse','water','fire'];
 function shortlink(ids){
   const url=new URL(location.pathname,location.origin);
   url.searchParams.set('view','shared');url.searchParams.set('projects',ids.map(i=>slugs[i]).join(','));
   return url.href;
 }
 function readShared(value){
   return [...new Set((value||'').split(',').slice(0,16).map(s=>slugs.indexOf(s)).filter(n=>n>=0))];
 }
 let quality='auto',lastSample=0,sampling=false;
 try{quality=localStorage.getItem('omer.render')||quality}catch{}
 if(!['lite','full','auto'].includes(quality))quality='auto';
 const limited=()=>navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
 function applyQuality(useLite){
   if(root.dataset.power===(useLite?'lite':'full'))return;
   root.dataset.power=useLite?'lite':'full';app.budget(useLite);
   document.dispatchEvent(new Event('powerchanged'));
 }
 // Short frame samples, never a permanent animation loop.
 function sample(){
   if(quality!=='auto'||sampling||document.hidden||limited()||performance.now()<lastSample)return;
   sampling=true;lastSample=performance.now()+12000;
   let prev=0,late=0,n=0;
   function check(now){
     if(quality!=='auto'||document.hidden){sampling=false;return}
     if(prev){n++;if(now-prev>28)late++}
     prev=now;
     if(n<32)requestAnimationFrame(check);
     else{sampling=false;if(late>=9||late<=1)applyQuality(late>=9||limited()||reduced.matches)}
   }
   requestAnimationFrame(check);
 }
 function power(value=quality){
   quality=value;
   try{localStorage.setItem('omer.render',value)}catch{}
   applyQuality(value==='lite'||value==='auto'&&(limited()||reduced.matches));
   if(value==='auto'&&document.readyState==='complete')sample();
 }
 function clock(){
   if(root.dataset.dayMode!=='auto')return;
   const d=new Date(),t=d.getHours()+d.getMinutes()/60;
   const day=t>=7&&t<19;
   if((root.dataset.theme==='light')!==day){
     const shift=()=>app.daylight(day,true);
     if(document.startViewTransition&&!reduced.matches&&!low()&&!document.hidden)document.startViewTransition(shift);else shift();
   }
   const sunset=Math.max(0,1-Math.min(Math.abs(t-7),Math.abs(t-19))/1.5);
   root.style.setProperty('--sunset',String(sunset*.155));
 }
 function lighting(mode){
   const h=new Date().getHours();
   app.daylight(mode==='auto'?h>=7&&h<19:mode==='light',mode==='auto');
   clock();
 }
 function hireMenu(){
   const trigger=$('#hire10'),panel=$('#hireMenu'),items=all('button',panel);
   function place(){
     const b=trigger.getBoundingClientRect();
     panel.style.top=(b.bottom+9)+'px';panel.style.right=Math.max(8,innerWidth-b.right-3)+'px';
   }
   function toggle(on){
     panel.hidden=!on;trigger.setAttribute('aria-expanded',String(on));
     if(!on)return;
     place();
     items.forEach((el,i)=>move(el,[{opacity:0,transform:'translate('+(panel.clientWidth-el.offsetLeft-el.offsetWidth-32)+'px,'+(-el.offsetTop-28)+'px) scale(.28)'},{opacity:1,transform:'none'}],270+48*i,'cubic-bezier(.2,.86,.3,1.12)'));
   }
   trigger.onclick=e=>{toggle(panel.hidden);if(!e.detail&&!panel.hidden)items[0].focus()};
   document.addEventListener('click',e=>{if(!panel.hidden&&!trigger.contains(e.target))toggle(false)});
   document.addEventListener('focusin',e=>{if(!panel.hidden&&!panel.contains(e.target)&&e.target!==trigger)toggle(false)});
   document.addEventListener('keydown',e=>{
     if(panel.hidden)return;
     if(e.key==='Escape'){toggle(false);trigger.focus()}
     if(e.key.startsWith('Arrow')){e.preventDefault();items[(items.indexOf(e.target)+(/Right|Down/.test(e.key)?1:-1)+items.length)%items.length].focus()}
   });
   window.addEventListener('resize',()=>{if(!panel.hidden)place()});
 }
 function navMotion(){
   const nav=$('#mainNav'),marker=document.createElement('i');
   marker.className='navLight';marker.setAttribute('aria-hidden','true');nav.append(marker);
   let held=null;
   function point(el){
     const previous=$('[data-lit]',nav);if(previous)previous.removeAttribute('data-lit');
     if(!el||el.offsetWidth===0||innerWidth<996){marker.hidden=true;return}
     el.setAttribute('data-lit','');
     const x=el.offsetLeft,y=el.offsetTop,w=el.offsetWidth,h=el.offsetHeight;
     const before=marker.getBoundingClientRect(),after=el.getBoundingClientRect();
     marker.getAnimations().forEach(a=>a.cancel());marker.hidden=false;
     Object.assign(marker.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
     if(before.width>0){
       const delta=before.left-after.left;
       move(marker,[{transform:`translateX(${delta}px) scaleX(${before.width/w})`},
         {transform:`translateX(${delta*.38}px) scaleX(1.28)`,offset:.42},{transform:'translateX(0) scaleX(.93)',offset:.75},{transform:'none'}],410);
     }else move(marker,[{opacity:0,scale:'.72'},{opacity:1,scale:'1'}],240);
   }
   const update=()=>point(held||$(':focus-visible',nav)||$('[aria-current]',nav));
   for(const item of all('a,.navHire',nav)){
     item.addEventListener('pointerenter',()=>{held=item;update()});
     item.addEventListener('focus',()=>{held=item;update()});
     item.addEventListener('blur',()=>{held=null;update()});
     item.addEventListener('click',()=>{held=null;move(item,[{scale:'1'},{scale:'.92 1.06'},{scale:'1'}],350)});
   }
   nav.addEventListener('pointerleave',()=>{held=null;update()});
   new MutationObserver(update).observe(nav,{attributes:true,subtree:true,attributeFilter:['aria-current']});
   new ResizeObserver(update).observe(nav);update();
 }
 // One glow, translated on pointer input. The decorative detail has no hit area.
 function spotlight(){
   const light=document.createElement('div');light.id='cursor10';light.setAttribute('aria-hidden','true');
   document.body.append(light);
   let frame=0,x,y;
   document.addEventListener('pointermove',e=>{
     if(!mouse.matches||low()||reduced.matches||e.pointerType!=='mouse')return;
     x=e.clientX-133;y=e.clientY-133;
     if(!frame)frame=requestAnimationFrame(()=>{light.style.transform='translate3d('+x+'px,'+y+'px,0)';frame=0});
   },{passive:true});
   document.addEventListener('pointerleave',()=>light.style.transform='translateX(-120%)');
   document.addEventListener('pointerover',e=>{
     if(!mouse.matches||reduced.matches||e.pointerType!=='mouse')return;
     const target=e.target.closest('.tile,.caseRow,.pick10,.whySlide,.savedOpen,.shareCard');
     if(!target||target.contains(e.relatedTarget))return;
     const r=target.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5;
     const x=Math.abs(u)>Math.abs(v)?Math.sign(u):0,y=x?0:Math.sign(v);
     move(target,[{translate:`${x*6}px ${y*6}px`,boxShadow:`inset ${x*-5}px ${y*-5}px 0 #79caff80`},{translate:'0 0',boxShadow:'inset 0 0 0 transparent'}],450);
   },{passive:true});
 }
 let serial=0;
 function scramble(el){
   if(!el)return;
   const str=el.textContent,seq=++serial;
   el.setAttribute('aria-label',str);
   if(reduced.matches||low()||el.children.length)return;
   const span=document.createElement('span');span.setAttribute('aria-hidden','true');el.replaceChildren(span);
   let n=0;
   function next(){
     if(seq!==serial||!span.isConnected||n===7){if(span.isConnected)el.textContent=str;return}
     span.textContent=[...str].map((c,i)=>!/[a-zA-Z]/.test(c)||i<str.length*n/7?c:'01X#%+='[(i+n*3)%7]).join('');
     n++;setTimeout(next,39);
   }
   next();
 }
 function enter(hub){
   const name=$('#hubName');scramble(name);
   if(reduced.matches||low())return;
   const el=$('#hubBody',hub);
   move(el,[{clipPath:'ellipse(55% 9% at 22% 0%)',translate:'0 6px'},{clipPath:'ellipse(90% 75% at 52% 16%)',offset:.64},{clipPath:'ellipse(145% 150% at 50% 0%)',translate:'0 0'}],490);
 }
 function init(go){
   power();clock();hireMenu();navMotion();spotlight();
   for(const star of all('#whyStage .constellation a'))star.addEventListener('click',()=>$('#whyStage .next').removeAttribute('data-view'));
   reduced.addEventListener('change',()=>power());
   window.addEventListener('load',()=>setTimeout(sample,1400),{once:true});
   document.addEventListener('scrollend',sample,{passive:true});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock()});
   setInterval(()=>{if(!document.hidden)clock()},60000);
   document.addEventListener('click',async e=>{
     const source=e.target.closest('[data-case-study]');
     if(!source)return;
     const mod=await import('./experiences.js?v=10');
     if(source.isConnected&&source.getClientRects().length)mod.caseStudy(+source.dataset.caseStudy,source);
   });
 }
 async function effect(name){
   app.stopTour();
   const lib=await import('./effects.js?v=10');lib.run(name);
 }
 return {names,search,init,enter,effect,shortlink,readShared,power,get quality(){return quality},lighting,move,low,reduced};
})();
