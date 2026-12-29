'use strict';
(() => {
 const app=window.omerPortfolio, hub=document.getElementById('hub');
 const body=document.getElementById('hubBody'), close=document.getElementById('hubClose'), title=document.getElementById('hubName');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), meta=/Mac|iPhone|iPad/.test(navigator.platform);
 if(meta)document.querySelector('.consoleKey kbd').textContent='⌘ K';
 // The intro is interactive from the first paint. Only draw the network on input.
 const canvas=document.getElementById('synapses'), ctx=canvas.getContext('2d');
 const start=document.querySelector('.signal'),intro=document.getElementById('intro');
 const shape=[2,4,5,3,5,4,2],cols=shape.map((n,i)=>Array.from({length:n},(_,j)=>[60+i*98,70+(j-(n-1)/2)*26]));
 let frame,x=.49,y=.51;
 function trace(){
   frame=0;
   if(!ctx)return;
   ctx.clearRect(0,0,710,140);
   const layers=cols.map((col,i)=>col.map(([a,b],j)=>[a+15*(x-.5)*Math.sin(i-j),b+(y-.5)*17*Math.cos(j+i)]));
   for (let i=0;i<layers.length;i++)for (const [a,b] of layers[i]){
     const hot=Math.max(0,1-Math.abs(a/710-x)*4);
     if(i)for(const [c,d] of layers[i-1]){
       ctx.beginPath();ctx.moveTo(c,d);ctx.lineTo(a,b);
       ctx.strokeStyle='rgba(198,227,255,'+(.21+.49*hot)+')';ctx.lineWidth=hot*1.2+.9;ctx.stroke();
     }
     ctx.beginPath();ctx.arc(a,b,3.1+hot*2.9,0,2*Math.PI);ctx.fillStyle=hot>.4?'#ffdd8f':'#cce6ff';ctx.fill();
   }
 }
 trace();
 document.addEventListener('pointermove',e=>{
   if(reduce.matches||intro.inert||document.querySelector('dialog[open]')||e.pointerType==='touch')return;
   x=e.clientX/innerWidth;y=e.clientY/innerHeight;
   if(!frame)frame=requestAnimationFrame(trace);
 },{passive:true});
 requestAnimationFrame(()=>start.classList.add('wired'));

 let seq=0,clean=()=>{};
 const names={...window.studio10.names,saved:'Saved projects',recruiter:'Recruiter mode',ask:'Ask Omer',terminal:'Terminal',study:'Research',cards:'Achievements',github:'GitHub activity',kite:'A secret in the sky',lamp:'After hours'};
 const valid=name=>Object.hasOwn(names,name);
 function reset(){seq++;clean();clean=()=>{}}
 function dismiss(){
   for(const modal of document.querySelectorAll('dialog[open]'))modal.close();
   app.stopTour();
   if(document.getElementById('mainNav').classList.contains('open'))document.getElementById('menu').click();
 }
 function go(target){
   if(!target)return;
   if(target==='scan'||target==='gravity'){dismiss();window.studio10.effect(target);return}
   const [name,param]=target.split('/');
   if(valid(name)){if(document.getElementById('case10').open)document.getElementById('case10').close();show(name);return}
   dismiss();
   if(name==='lab')app.lab(+param||0);
   else if(name==='orbit')document.getElementById('spinHint').click();
   else if(name==='cv')document.querySelector('[data-room=cv] [download]').click();
   else if(['work','paper','stack','jobs','letter','meeting'].includes(name))app.openPanel(name,+param||0);
 }
 async function show(name){
   reset();const id=seq;
   if(!hub.open){dismiss();hub.showModal()}
   title.textContent=names[name];hub.dataset.view=name;
   const ready=window.portfolioUI.skeleton(body,names[name]);
   window.studio10.enter(hub);
   hub.scrollTop=0;
   try{
     const ui=Object.hasOwn(window.studio10.names,name)?await import('./experiences.js?v=10'):await import('./hub.js?v=10');
     if(seq!==id||!hub.open)return;
     clean=ui.mount(name,{hub,body,go,app,reduce,close})||(()=>{});
     ready();
     if(!body.contains(document.activeElement))close.focus({preventScroll:true});
   }catch(e){
     if(seq!==id)return;
     body.removeAttribute('aria-busy');
     body.innerHTML='<p>There was a problem opening this panel. <button class="action" data-view="'+name+'">Retry</button></p>';console.error(e);
   }
 }
 document.addEventListener('click',e=>{
   const el=e.target.closest('[data-view]:not(dialog),[data-dest]');
   if(!el)return;
   e.preventDefault();go(el.dataset.view||el.dataset.dest);
 });
 close.onclick=()=>hub.close();
 document.getElementById('hubHome').onclick=()=>show('recruiter');
 hub.addEventListener('close',()=>{if(!hub.open){reset();body.replaceChildren()}});
 hub.onclick=e=>{
   if(e.target!==hub)return;
   const r=hub.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hub.close();
 };
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.repeat){
     e.preventDefault();
     if(hub.open&&hub.dataset.view==='terminal')hub.close();else show('terminal');
   }
 });
 // Keep ordinary taps on the kite and lamp available. A hold reveals a second action.
 for(const key of ['kite','lamp']){
   const btn=document.querySelector('[data-pin='+key+']');
   let wait,armed=false,from;
   const cancel=()=>{clearTimeout(wait);from=null;btn.classList.remove('pressing')};
   btn.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     armed=false;cancel();from=[e.clientX,e.clientY];
     btn.classList.add('pressing');
     wait=setTimeout(()=>{armed=true;show(key);cancel()},650);
   });
   btn.addEventListener('pointermove',e=>{if(from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>9)cancel()});
   for(const ev of ['pointerup','pointercancel','pointerleave'])btn.addEventListener(ev,cancel);
   btn.addEventListener('contextmenu',e=>e.preventDefault());
   btn.addEventListener('click',e=>{
     if(armed&&e.detail||e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(e.shiftKey)show(key)}
     armed=false;
   },true);
 }
 window.mountFlows=root=>{
   import('./hub.js?v=10').then(ui=>ui.diagrams(root,reduce)).catch(()=>{});
 };
 window.studio10.init(go);
 window.portfolioUI.init(go);
 const direct=new URLSearchParams(location.search).get('view');
 if(valid(direct))show(direct);
 else if(direct==='lab')go('lab/3');
 else if(direct==='scan'||direct==='gravity')go(direct);
})();
