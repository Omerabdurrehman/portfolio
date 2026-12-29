// Optional page effects. These are UI labels from the visible document, never screenshots.
const ui=window.studio10;
const $=(s,el=document)=>el.querySelector(s);
const make=(name,cls)=>{const el=document.createElement(name);el.className=cls;return el};
let stop=()=>{};
function targets(){
 const selectors=['header .wordmark','header #findKey','header .discover10','header #mainNav','header #hire10','#intro .signalDemo','#intro h1','#intro .introActions button','#intro .introActions a','#intro #playTour','#skipRoom','.story h2','.constellation a','.cityActions button','.pins [data-pin]','.screen.stop h2','#inspect','.stopActions .pill','#talk button','#socials a','#about .tile','#about .playing'];
 const list=[];
 for(const node of document.querySelectorAll(selectors.join(','))){
   if(node.closest('[inert],[hidden]')||!node.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})&&node.checkVisibility)continue;
   const r=node.getBoundingClientRect();
   if(r.width<8||r.height<8||r.left<-10||r.right>innerWidth+5||r.top<-8||r.bottom>innerHeight+10)continue;
   let name=(node.matches('.signalDemo')?'Skills network':node.getAttribute('aria-label'))||node.textContent.trim()||'Open';
   name=name.replace(/[+↗↓]/g,'').replace(/\s+/g,' ').trim().slice(0,26);
   list.push({node,r,name});
 }
 return list;
}
function scan(){
 const field=make('div','vision10'),lines=make('div','boxes10'),dock=make('aside','scanDock');
 field.setAttribute('aria-hidden','true');field.append(lines,make('i','beam10'));
 dock.innerHTML='<span><b>AI vision</b><small></small></span><button>Rescan</button><button aria-label="Exit AI vision">×</button>';
 document.body.append(field,dock);const [again,exit]=dock.querySelectorAll('button');
 function paint(){
   const nodes=targets(),taken=[],dockRect=dock.getBoundingClientRect();lines.replaceChildren();lines.hidden=false;
   for(const {r,node,name} of nodes){
     const box=make('div','box10'),tag=make('b','');
     const kind=node.matches('h1,h2')?'Heading':node.matches('nav')?'Navigation':node.matches('a')?'Link':'Button';
     tag.textContent=kind+' · '+name;
     Object.assign(box.style,{left:(r.left-3)+'px',top:(r.top-3)+'px',width:(r.width+6)+'px',height:(r.height+6)+'px'});
     const width=Math.min(innerWidth-15,tag.textContent.length*6+14),x=Math.min(innerWidth-width-8,Math.max(6,r.x));
     let y=r.y>30?r.y-22:r.bottom+5;
     const overlaps=a=>a.left<x+width&&a.right>x&&a.top<y+17&&a.bottom>y;
     const hits=()=>taken.some(a=>a.x<x+width&&a.x+a.width>x&&Math.abs(a.y-y)<19)
       ||overlaps(dockRect)||nodes.some(item=>item.node!==node&&overlaps(item.r));
     if(hits())y=r.bottom+5;
     if(!hits()&&y+18<innerHeight){
       taken.push({x,y,width});tag.style.left=(x-r.left)+'px';tag.style.top=(y-r.top)+'px';box.append(tag);
     }
     lines.append(box);
   }
   $('small',dock).textContent=nodes.length+' UI elements · Page labels';
   ui.move($('.beam10',field),[{transform:'translateY(-8vh)',opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.83},{transform:'translateY(105vh)',opacity:0}],1150,'linear');
 }
 let timer;
 function settle(){lines.hidden=true;clearTimeout(timer);timer=setTimeout(paint,165)}
 const key=e=>{if(e.key==='Escape')stop()};
 const dialogs=new MutationObserver(()=>{if($('dialog[open]'))stop()});
 for(const el of document.querySelectorAll('dialog'))dialogs.observe(el,{attributes:true,attributeFilter:['open']});
 stop=()=>{
   dialogs.disconnect();clearTimeout(timer);field.remove();dock.remove();
   window.removeEventListener('scroll',settle);window.removeEventListener('resize',settle);document.removeEventListener('keydown',key);
   stop=()=>{};
 };
 window.addEventListener('scroll',settle,{passive:true});window.addEventListener('resize',settle);
 document.addEventListener('keydown',key);again.onclick=paint;exit.onclick=stop;paint();
}
function gravity(){
 const stage=make('dialog','gravity10');
 const nodes=targets().filter(({r})=>r.width<330).slice(0,15);
 stage.setAttribute('aria-label','Gravity playground');
 stage.innerHTML='<div class="gravityBar"><strong>Gravity</strong><button>Drop again</button><button aria-label="Close gravity">×</button></div><p>Drag and release a piece to throw it. Tap to bounce.</p>';
 document.body.append(stage);stage.showModal();window.omerPortfolio.budget(true);
 const pieces=(nodes.length>=5?nodes:['Python','AI lab','Research','NLP','Forecast','Omer','Portfolio'].map(name=>({name}))).map(({name,r},i)=>{
   const el=make('button','fall10');el.textContent=name;stage.append(el);
   const b={el,r,i};el.style.setProperty('--angle',(i%5*3-6)+'deg');return b;
 });
 let raf=0,time=0,w,h,grab;
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 function paint(b){b.el.style.transform=`translate3d(${b.x}px,${b.y}px,0) rotate(${b.a}deg)`}
 function launch(){
   cancelAnimationFrame(raf);time=0;grab=null;w=stage.clientWidth;h=stage.clientHeight;
   for(const b of pieces){
     b.w=b.el.offsetWidth;b.h=b.el.offsetHeight;
     b.x=clamp(b.r?.x??Math.random()*w,0,w-b.w);
     b.y=clamp(b.r?.y??Math.random()*h/2,112,h-b.h);
     b.vx=100*(Math.random()*2-1);b.vy=-Math.random()*180;b.a=0;b.spin=b.vx*.7;paint(b);
   }
   wake();
 }
 function walls(b){
   if(b.x<0||b.x>w-b.w){b.vx*=-.68;b.x=clamp(b.x,0,w-b.w)}
   if(b.y<100){b.vy=Math.abs(b.vy)*.55;b.y=100}
   if(b.y>=h-b.h){
     b.y=h-b.h;b.vy=Math.abs(b.vy)>55?-Math.abs(b.vy)*.53:0;b.vx*=.88;b.spin*=.65;b.a*=.7;
   }
 }
 function wake(){if(!raf&&stage.open&&!document.hidden)raf=requestAnimationFrame(tick)}
 let resting=0;
 function tick(now){
   raf=0;
   const dt=Math.min(.032,(now-time)/1000||.016);time=now;
   for(let k=0;k<3;k++){
     const step=dt/3;
     for(const b of pieces){
       if(b===grab)continue;
       b.vy+=1180*step;b.y+=b.vy*step;b.x+=b.vx*step;b.a=clamp(b.a+b.spin*step,-14,14);walls(b);
     }
     for(let i=0;i<pieces.length;i++)for(let j=0;j<i;j++){
       const a=pieces[i],b=pieces[j],dx=a.x-b.x+(a.w-b.w)/2,dy=a.y-b.y+(a.h-b.h)/2;
       const x=(a.w+b.w)/2-Math.abs(dx),y=(a.h+b.h)/2-Math.abs(dy);
       if(x<=0||y<=0)continue;
       const axis=x<y?'x':'y',v='v'+axis,sign=(axis==='x'?dx:dy)<0?-1:1,massA=a===grab?0:1,massB=b===grab?0:1;
       const shift=sign*Math.min(x,y)/(massA+massB);
       a[axis]+=massA*shift;b[axis]-=massB*shift;
       const relative=(a[v]-b[v])*sign;
       if(relative<0){
         const impulse=-relative*(relative< -55?1.48:1)/(massA+massB);
         a[v]+=sign*massA*impulse;b[v]-=sign*massB*impulse;
       }
       if(axis==='y'){a.vx*=.97;b.vx*=.97;a.a*=.87;b.a*=.87}
       walls(a);walls(b);
     }
   }
   pieces.forEach(paint);
   resting=pieces.every(b=>Math.abs(b.vy)<42&&Math.abs(b.vx)<5)?resting+1:0;
   if(resting<18&&!ui.reduced.matches)wake();else time=0;
 }
 for(const b of pieces){
   b.el.onpointerdown=e=>{
     if(!e.isPrimary||e.button)return;
     grab=b;b.el.setPointerCapture(e.pointerId);b.dx=e.clientX-b.x;b.dy=e.clientY-b.y;b.t=performance.now();b.vx=b.vy=0;b.moved=false;
   };
   b.el.onpointermove=e=>{
     if(grab!==b)return;
     const t=performance.now(),dt=Math.max(9,t-b.t),x=clamp(e.clientX-b.dx,0,w-b.w),y=clamp(e.clientY-b.dy,100,h-b.h);
     b.vx=clamp((x-b.x)*1000/dt,-800,800);b.vy=clamp((y-b.y)*1000/dt,-950,950);
     b.x=x;b.y=y;b.t=t;b.moved=true;paint(b);resting=0;wake();
   };
   b.el.onpointerup=b.el.onpointercancel=b.el.onlostpointercapture=()=>{if(grab===b){grab=null;resting=0;wake()}};
   b.el.onclick=e=>{if(!e.detail||!b.moved){b.vy=-580;b.vx=170*(Math.random()-.5);resting=0;wake()}};
 }
 const [again,exit]=stage.querySelectorAll('.gravityBar button');
 again.onclick=launch;exit.onclick=()=>stage.close();
 const visibility=()=>{time=0;if(!document.hidden)wake()};
 stage.onclose=()=>{cancelAnimationFrame(raf);stage.remove();window.removeEventListener('resize',launch);document.removeEventListener('visibilitychange',visibility);window.omerPortfolio.budget(ui.low());stop=()=>{}};
 stop=()=>stage.close();window.addEventListener('resize',launch);document.addEventListener('visibilitychange',visibility);launch();
}
export function run(mode){stop();if(mode==='gravity')gravity();else scan()}
