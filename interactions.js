'use strict';
// These effects wake on a click, drag or resize. None intercept page scrolling.
window.portfolioUI=(()=>{
 const $=(s,root=document)=>root.querySelector(s);
 const $$=(s,root=document)=>[...root.querySelectorAll(s)];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const app=window.omerPortfolio;
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const ease='cubic-bezier(.19,.8,.2,1)';
 const motion=(el,frames,ms=340,curve=ease)=>reduce.matches?null:el.animate(frames,{duration:ms,easing:curve});
 const make=(tag,cls,txt)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(txt!==undefined)node.textContent=txt;
   return node;
 };
 const magnifier=$('#findKey'),finder=$('#finder'),field=$('#findText'),results=$('#findList');
 const more=$('#moreWork'),workMenu=$('#projectMenu');

 // Index the actual project names and skills so the search never needs a service.
 function search(go){
   const projectTerms=['ai ml python nlp time series forecasting sentiment flutter fastapi','ai ml python deep learning computer vision','ai ml generative ai nlp llm','hardware traffic','hardware sensor','hardware sensor','hardware sensor'];
   const defs=[
     ['All projects','work','Portfolio','projects case studies hardware ai engineering'],
     ['Recruiter mode','recruiter','Profile','in a hurry summary resume experience hire'],
     ['Saved projects','saved','Collection','favourites favorites shortlist bookmarks heart'],
     ['AI playground','lab/3','AI lab','demos experiments models try interactive'],
     ['Research results','study','IEEE ICES&T','forecast stock predictor paper chart apple microsoft'],
     ['Ask Omer','ask','Assistant','questions chat help assistant'],
     ['Contact Omer','letter','Contact','write email message job remote'],
     ['Download CV','cv','PDF','resume curriculum vitae download pdf'],
     ...window.studio10.search,
     ...app.projects.map(([title,area,desc],i)=>[title,'work/'+i,'Project',[area,desc,projectTerms[i]].join(' ')]),
     ...['Forecast with news','Detect objects in photos','Analyse text sentiment','Draw a digit','Speak a digit'].map((title,i)=>
       [title,'lab/'+i,'AI lab',['random forest simulator','vision camera image scan boxes','language headline nlp','handwriting neural network','speech audio microphone voice'][i]]),
     ['Achievements','cards','Milestones','certificates degree 3d internship education'],
     ['GitHub activity','github','Code','repositories commit history contributions'],
     ['Open terminal','terminal','Shortcut','commands ctrl k'],
     ['Interactive globe','orbit','Explore','planet earth rotation orbit'],
     ['Research notebook','paper','Research','finbert vader conference follow up'],
     ['Employment timeline','jobs','Career','experience work internships'],
     ['Suggest a meeting','meeting','Contact','call chat book time tea interview'],
     ...app.sections.jobs.map(([period,name,summary],i)=>[name,'jobs/'+i,name.startsWith('BSc')?'Education':'Experience',period+' '+summary+(name.includes('Punjab')?' PITB':'')]),
     ...app.sections.stack.map(([title,tools,desc],i)=>[title,'stack/'+i,'Skills',[tools,desc,['ai ml','ai ml','ai ml nlp','apps','hardware'][i]].join(' ')]),
     ['Explore the room','#studio','Go to','office studio lamp kite globe'],
     ['About Omer','#about','Go to','bahawalpur background who bio'],
     ['Home','#home','Go to','start top']
   ];
   const normalize=t=>t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
   const entries=defs.map(([title,target,group,terms])=>({title,target,group,name:normalize(title),hay:normalize([title,group,terms].join(' '))}));
   const inputClear=$('#emptyQuery'),message=$('#findMessage'),box=$('.finderBox');
   let matches=[],selected=-1,closing=false;
   function pick(index,scroll){
     if(index===selected)return;
     const prev=results.children[selected],row=results.children[index];
     if(prev)prev.setAttribute('aria-selected','false');
     selected=index;
     if(!row){field.removeAttribute('aria-activedescendant');return}
     row.setAttribute('aria-selected','true');
     field.setAttribute('aria-activedescendant',row.id);
     if(scroll)row.scrollIntoView({block:'nearest',behavior:'instant'});
   }
   function render(){
     const q=normalize(field.value),words=q.split(' ');
     matches=q?entries.filter(x=>words.every(w=>x.hay.includes(w))).sort((a,b)=>{
       const score=x=>Number(x.name===q)*100+Number(x.name.startsWith(q))*8+words.filter(w=>x.name.includes(w)).length*3;
       return score(b)-score(a);
     }):entries.slice(0,8);
     results.replaceChildren();selected=-1;field.removeAttribute('aria-activedescendant');
     message.textContent=!q?'Quick access':matches.length?matches.length+' match'+(matches.length===1?'':'es'):'No matches. Try “vision”, “Python” or “CV”.';
     inputClear.hidden=!field.value;
     matches.forEach((item,i)=>{
       const row=make('div','matchLine');
       row.id='match-'+i;row.setAttribute('role','option');row.setAttribute('aria-selected','false');
       const heading=make('span','matchName',item.title);
       const info=make('span','matchType',item.group);
       if(item.target==='saved')info.textContent=saved.size+' saved';
       row.append(heading,info,make('span','goArrow','↗'));results.append(row);
       row.onpointermove=e=>{if(e.pointerType==='mouse')pick(i,false)};
       row.onclick=()=>openItem(i);
     });
     results.scrollTop=0;if(matches.length)pick(0,false);
   }
   function anchor(){
     const b=magnifier.getBoundingClientRect(),width=box.offsetWidth;
     const left=clamp(b.left-5,12,Math.max(12,innerWidth-width-12));
     finder.style.setProperty('--keyboard-space',Math.max(74,(window.visualViewport?.height||innerHeight)-Math.max(8,b.top-8)-145)+'px');
     finder.style.left=left+'px';finder.style.top=Math.max(8,b.top-8)+'px';
     finder.style.setProperty('--sx',clamp(b.left-left+b.width/2,20,width-20)+'px');
   }
   function finish(){
     closing=false;
     if(finder.open)finder.close();
     magnifier.setAttribute('aria-expanded','false');
   }
   function close(){
     if(closing)return;
     if(reduce.matches)return finish();
     closing=true;
     const leave=motion(box,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.64,.55)'}],170);
     leave.finished.then(finish,finish);
   }
   function openItem(i){
     if(closing||!matches[i])return;
     const {target}=matches[i];finish();
     if(target[0]==='#'){document.querySelector(target).scrollIntoView({behavior:reduce.matches?'instant':'smooth'});history.replaceState(null,'',location.pathname+target)}
     else go(target);
   }
   function show(){
     if(finder.open||document.querySelector('dialog[open]'))return;
     if($('#mainNav').classList.contains('open'))$('#menu').click();
     app.stopTour();field.value='';render();
     magnifier.setAttribute('aria-expanded','true');
     finder.showModal();anchor();field.focus({preventScroll:true});
     const bar=$('.findBar',finder);
     const origin=parseFloat(finder.style.getPropertyValue('--sx'));
     const edge=Math.max(0,bar.offsetWidth-origin-17);
     motion(bar,[{clipPath:`inset(8px ${edge}px 8px ${Math.max(0,origin-17)}px round 30px)`},{clipPath:'inset(0 0 0 0 round 25px)'}],420);
     motion($('.findResults'),[{opacity:0,transform:'translateY(-12px) scaleY(.87)'},{opacity:0,offset:.2},{opacity:1,transform:'none'}],390);
   }
   magnifier.onclick=show;
   field.oninput=render;
   inputClear.onclick=()=>{field.value='';render();field.focus()};
   $('#exitFind').onclick=close;
   finder.onclick=e=>{if(e.target===finder)close()};
   finder.oncancel=e=>{e.preventDefault();close()};
   finder.onclose=()=>{if(!finder.open)magnifier.setAttribute('aria-expanded','false')};
   field.onkeydown=e=>{
     if(e.isComposing)return;
     if(e.key==='Enter'){e.preventDefault();openItem(selected)}
     if(matches.length&&['ArrowDown','ArrowUp'].includes(e.key)){
       e.preventDefault();pick((selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length,true);
     }
   };
   document.addEventListener('keydown',e=>{
     if(e.key!=='/'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,[contenteditable]')||document.querySelector('dialog[open]'))return;
     e.preventDefault();show();
   });
   (window.visualViewport||window).addEventListener('resize',()=>{if(finder.open)anchor()},{passive:true});
 }
 // Skeletons occupy the final panel, then dissolve as soon as real content is ready.
 function skeleton(root,name){
   root.setAttribute('aria-busy','true');
   const placeholder=make('div','loadingSheet');
   placeholder.setAttribute('role','status');placeholder.setAttribute('aria-label','Loading '+name);
   placeholder.innerHTML='<div><i></i><b></b></div><i></i><i></i><i></i><div class="skeletonFrame"></div><i></i>';
   root.replaceChildren(placeholder);
   return ()=>{
     root.removeAttribute('aria-busy');
     if(reduce.matches||!root.isConnected)return;
     const overlay=make('div','handoffLayer');
     overlay.setAttribute('aria-hidden','true');overlay.append(placeholder);root.append(overlay);
     const fade=motion(overlay,[{opacity:1},{opacity:0}],320,'ease-out');
     const clear=()=>overlay.remove();
     fade.finished.then(clear,clear);
   };
 }
 const decodes=new WeakMap();
 function handoffImage(image){
   const id=Symbol();decodes.set(image,id);
   image.classList.add('preparing');
   const done=()=>{
     if(decodes.get(image)!==id)return;
     image.classList.remove('preparing');
     if(image.isConnected&&image.naturalWidth)motion(image,[{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'none'}],360);
   };
   if(image.decode)image.decode().then(done,done);
   else if(image.complete)done();
   else image.onload=image.onerror=done;
 }
 // One gliding background per tab group. Measurements happen on selections and resizes only.
 const glides=new WeakMap();
 function glide(group,jump=false){
   const active=$('button[aria-pressed=true]',group);
   if(!active||!active.offsetWidth)return;
   let pill=glides.get(group);
   if(!pill){
     pill=make('i','glideFill');pill.setAttribute('aria-hidden','true');group.append(pill);
     glides.set(group,pill);jump=true;
     group.addEventListener('keydown',e=>{
       const keys=['ArrowRight','ArrowLeft','Home','End'];
       if(!keys.includes(e.key)||e.target.tagName!=='BUTTON')return;
       e.preventDefault();
       const items=$$('button',group),i=items.indexOf(e.target);
       const n=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowRight'?1:-1)+items.length)%items.length;
       items[n].focus({preventScroll:true});items[n].click();
     });
   }
   const before=pill.getBoundingClientRect(),after=active.getBoundingClientRect();
   const scale=after.width/active.offsetWidth||1;
   pill.getAnimations().forEach(a=>a.cancel());
   Object.assign(pill.style,{left:active.offsetLeft+'px',top:active.offsetTop+'px',width:active.offsetWidth+'px',height:active.offsetHeight+'px'});
   if(!jump&&before.width)motion(pill,[
     {transform:`translate3d(${(before.left-after.left)/scale}px,${(before.top-after.top)/scale}px,0) scaleX(${before.width/after.width})`},
     {transform:'translate3d(0,0,0) scaleX(1)'}
   ],405,'cubic-bezier(.2,.84,.24,1.09)');
 }
 function fitPills(){
   for(const bar of $$('dialog[open] .labTabs,dialog[open] .tickers'))glide(bar,true);
 }
 function squash(el){
   if(reduce.matches)return;
   el.getAnimations().filter(a=>a.id==='compress').forEach(a=>a.cancel());
   const fx=motion(el,[{scale:'1 1'},{scale:'1.14 .78',offset:.25},{scale:'.93 1.13',offset:.56},{scale:'1.04 .97',offset:.8},{scale:'1 1'}],390,'ease-in-out');
   fx.id='compress';
 }
 // Measure against the trigger centre even when the menu is aligned to the viewport.
 function origin(trigger,menu){
   const from=trigger.getBoundingClientRect(),parent=menu.offsetParent;
   if(!parent)return;
   const box=parent.getBoundingClientRect();
   const sx=box.width/parent.offsetWidth||1,sy=box.height/parent.offsetHeight||1;
   const x=(from.left+from.width/2-box.left)/sx-menu.offsetLeft-parent.clientLeft+parent.scrollLeft;
   const y=(from.top+from.height/2-box.top)/sy-menu.offsetTop-parent.clientTop+parent.scrollTop;
   menu.style.transformOrigin=x+'px '+y+'px';
 }
 function menus(){
   const root=$('#workTools'),drawer=$('#drawer');
   const items=$$('button',workMenu);
   let anim;
   function toggle(visible){
     if(visible===(more.getAttribute('aria-expanded')==='true'))return;
     more.setAttribute('aria-expanded',String(visible));anim?.cancel();
     workMenu.inert=!visible;
     if(visible){
       workMenu.hidden=false;origin(more,workMenu);
       anim=motion(workMenu,[{transform:'scale(.27,.17)',opacity:0},{transform:'scale(1.02)',opacity:1,offset:.78},{transform:'none'}],320);
       items.forEach((el,i)=>motion(el,[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],220+i*44));
     }else{
       anim=motion(workMenu,[{transform:'none',opacity:1},{transform:'scale(.58,.4)',opacity:0}],150);
       if(anim)anim.onfinish=()=>{workMenu.hidden=true};
       else workMenu.hidden=true;
     }
   }
   more.onclick=e=>{
     toggle(more.getAttribute('aria-expanded')!=='true');
     if(!e.detail&&!workMenu.inert)items[0].focus({preventScroll:true});
   };
   const leave=()=>toggle(false);
   drawer.addEventListener('close',leave);
   drawer.addEventListener('click',e=>{if(!more.contains(e.target))leave()});
   drawer.addEventListener('focusin',e=>{if(!root.contains(e.target))leave()});
   drawer.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&more.getAttribute('aria-expanded')==='true'){
       e.preventDefault();e.stopPropagation();leave();more.focus();return;
     }
     if(!root.contains(e.target)||!['ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();toggle(true);
     const i=items.indexOf(e.target),d=e.key==='ArrowDown'?1:-1;
     items[i===-1?(d===1?0:items.length-1):(i+d+items.length)%items.length].focus();
   },true);
 }
 // Small mouse-only offsets. The touch and keyboard targets stay in place.
 function magnet(el){
   let frame=0,x=0,y=0,area,release;
   function reset(){
     if(!area)return;
     cancelAnimationFrame(frame);frame=0;area=null;
     const last=el.style.translate;
     el.style.translate='';
     if(last&&!reduce.matches)release=motion(el,[{translate:last},{translate:`${-x*.17}px ${-y*.17}px`,offset:.62},{translate:'0 0'}],440);
   }
   el.addEventListener('pointerenter',e=>{
     if(reduce.matches||e.pointerType!=='mouse'||!fine.matches)return;
     release?.cancel();area=el.getBoundingClientRect();
   });
   el.addEventListener('pointermove',e=>{
     if(!area||e.pointerType!=='mouse')return;
     x=clamp((e.clientX-area.x-area.width/2)*.15,-10,10);
     y=clamp((e.clientY-area.y-area.height/2)*.24,-5,5);
     if(!frame)frame=requestAnimationFrame(()=>{el.style.translate=x.toFixed(1)+'px '+y.toFixed(1)+'px';frame=0});
   },{passive:true});
   for(const type of ['pointerleave','pointercancel','blur','click'])el.addEventListener(type,reset);
 }

 // Tilt the outer deck so a fast swipe never changes the face being read.
 function tilt(deck,card,step){
   let drag,settle,swiped=false;
   const release=cancelled=>{
     if(!drag)return;
     const {delta,speed,last,started}=drag;drag=null;
     if(!started)return;
     const velocity=performance.now()-last<100?speed:0;
     if(!cancelled&&(Math.abs(delta)>54||Math.abs(delta)>20&&Math.abs(velocity)>.6))step(delta<0?1:-1);
     const from=deck.style.transform;
     deck.style.transform='';
     if(from)settle=motion(deck,[{transform:from},{transform:'translateX('+(-delta*.025)+'px) rotate('+(-velocity*.6)+'deg)',offset:.65},{transform:'none'}],400);
   };
   card.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return;
     swiped=false;settle?.cancel();
     drag={id:e.pointerId,start:e.clientX,x:e.clientX,delta:0,speed:0,last:performance.now(),started:false};
     card.setPointerCapture(e.pointerId);
   });
   card.addEventListener('pointermove',e=>{
     if(!drag||e.pointerId!==drag.id)return;
     const now=performance.now(),dt=clamp(now-drag.last,7,120);
     drag.speed=.4*drag.speed+.6*(e.clientX-drag.x)/dt;
     drag.last=now;drag.x=e.clientX;drag.delta=e.clientX-drag.start;
     if(Math.abs(drag.delta)>7){drag.started=true;swiped=true}
     if(!drag.started||reduce.matches)return;
     const angle=clamp(drag.speed*7+drag.delta*.017,-11,11);
     deck.style.transform=`translate3d(${clamp(drag.delta*.32,-80,80)}px,0,0) rotate(${angle.toFixed(2)}deg)`;
   },{passive:true});
   card.addEventListener('pointerup',()=>release(false));
   for(const type of ['pointercancel','lostpointercapture'])card.addEventListener(type,()=>release(true));
   card.addEventListener('click',e=>{
     if(swiped&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
     swiped=false;
   },true);
 }
 // Shortlists are browser-local. Retain the current tab's selection when storage is unavailable.
 const storeKey='omer.portfolio.saved.v1';
 const keys=app.projects.map(([name])=>name);
 const parse=raw=>{
   try{
     const list=JSON.parse(raw);
     if(Array.isArray(list))return new Set(list.filter(name=>keys.includes(name)));
   }catch{}
   return new Set();
 };
 let saved=new Set(),persistent=true,renderSaved=null;
 try{saved=parse(localStorage.getItem(storeKey))}catch{persistent=false}
 const heartPath='M16 27.6C13.6 25.6 3 19.2 3 11.3C3 4 12.4 1.6 16 8C19.6 1.6 29 4 29 11.3C29 19.2 18.4 25.6 16 27.6Z';
 let serial=0;
 function heart(i){
   const el=make('button','liquidHeart'),id='liquid'+(++serial);
   el.type='button';el.dataset.like=i;
   el.innerHTML=`<svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">
     <defs><clipPath id="${id}"><path d="${heartPath}"/></clipPath></defs>
     <g clip-path="url(#${id})"><g class="waterline">
       <path class="swell" fill="currentColor" d="M-32 3Q-24 -3 -16 3T0 3T16 3T32 3T48 3T64 3V40H-32Z"/>
       <path class="froth" fill="#ffbfb4" opacity=".58" d="M-32 4Q-24 -2 -16 4T0 4T16 4T32 4T48 4T64 4V7Q56 13 48 7T32 7T16 7T0 7T-16 7T-32 7Z"/>
     </g></g>
     <path d="${heartPath}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
   </svg><i></i><i></i><i></i>`;
   setHeart(el);el.onclick=()=>{
     const name=keys[i],like=!saved.has(name),status=el.closest('dialog')?.querySelector('.savedNotice');
     if(like)saved.add(name);else saved.delete(name);
     persist();
     if(status)status.textContent=name+(like?' saved.':' removed from saved projects.');
     if(!el.isConnected)return;
     motion($('svg',el),[{scale:'1'},{scale:'.78',offset:.2},{scale:'1.22',offset:.55},{scale:'1'}],490);
     if(like)$$('i',el).forEach((dot,n)=>motion(dot,[{opacity:0,translate:'0 0'},{opacity:1,offset:.35},{opacity:0,translate:[ '-16px -21px','2px -28px','19px -18px'][n],scale:'.5'}],580));
   };
   return el;
 }
 function setHeart(el){
   const name=keys[+el.dataset.like],on=saved.has(name);
   el.setAttribute('aria-pressed',String(on));
   el.setAttribute('aria-label','Save '+name);
   el.title=(on?'Unsave ':'Save ')+name;
 }
 function refresh(){
   $$('[data-count]').forEach(el=>el.textContent=saved.size);
   $$('[data-like]').forEach(setHeart);
   renderSaved?.();
 }
 function persist(){
   try{localStorage.setItem(storeKey,JSON.stringify([...saved]));persistent=true}catch{persistent=false}
   refresh();
 }
 function statusFor(root){
   const note=make('span','savedNotice');note.setAttribute('role','status');root.append(note);
 }
 function projectRows(root,index){
   const order=[index,...keys.map((_,i)=>i).filter(i=>i!==index)];
   $$('details',root).forEach((entry,n)=>{
     const wrap=make('div','projectPair');
     entry.before(wrap);wrap.append(entry,heart(order[n]));
     for(const image of $$('img',entry))handoffImage(image);
   });
   statusFor(root);
 }
 function recruiterRows(body){
   $$('.caseRow',body).forEach((entry,i)=>{
     const wrap=make('div','recruitPair');
     entry.before(wrap);wrap.append(entry,heart(i));
   });
   const shortcut=make('button','action bare savedShortcut');
   shortcut.dataset.dest='saved';
   shortcut.innerHTML='Saved <span data-count>'+saved.size+'</span>';
   $('.sectionHead',body).append(shortcut);
   statusFor(body);
 }
 // Commit only after a full hold. Keyboard and assistive activation also support two explicit steps.
 function confirmHold(button,onConfirm){
   const text=$('span',button),hint=button.parentElement.querySelector('output');
   let timer=null,keyed=false,armed=false,tip,from,ignoreClick=false;
   function reset(){
     clearTimeout(timer);clearTimeout(tip);
     timer=null;armed=keyed=false;from=null;button.classList.remove('holding');
     text.textContent='Hold to clear';hint.textContent='';
   }
   function commit(){
     reset();ignoreClick=true;onConfirm();
   }
   function press(){
     text.textContent='Keep holding…';button.classList.add('holding');
     timer=setTimeout(commit,900);
   }
   function cancel(){
     if(timer===null)return;
     reset();hint.textContent='Released early. Your projects are still saved.';
     tip=setTimeout(reset,2600);
   }
   button.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary)return;
     reset();ignoreClick=false;from={id:e.pointerId,x:e.clientX,y:e.clientY};
     button.setPointerCapture(e.pointerId);press();
   };
   button.onpointermove=e=>{
     if(from&&e.pointerId===from.id&&Math.hypot(e.clientX-from.x,e.clientY-from.y)>18)cancel();
   };
   button.oncontextmenu=e=>e.preventDefault();
   button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{if(from)cancel()};
   button.onkeydown=e=>{
     if(e.key!==' '&&e.key!=='Enter')return;
     e.preventDefault();
     if(e.repeat)return;
     if(armed){commit();return}
     reset();ignoreClick=false;keyed=true;press();
   };
   function arm(){
     reset();armed=true;text.textContent='Confirm clear';
     hint.textContent='Activate once more to clear saved projects.';
     tip=setTimeout(reset,4000);
   }
   button.onkeyup=e=>{
     if(e.key!==' '&&e.key!=='Enter')return;
     e.preventDefault();if(keyed)arm();
   };
   button.onclick=e=>{
     if(e.detail||ignoreClick){ignoreClick=false;return}
     if(armed)commit();else arm();
   };
   const background=()=>{if(document.hidden)reset()};
   button.onblur=reset;window.addEventListener('blur',reset);
   document.addEventListener('visibilitychange',background);
   return ()=>{reset();window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',background)};
 }
 function savedPanel({body,hub}){
   body.innerHTML=`<div class="shortlist"><span class="eyebrow">Your shortlist</span><h3></h3><p></p>
     <div class="savedRows"></div>
     <div class="actions8"><button class="action hot" data-dest="work">Browse all projects ↗</button>
     <button class="action" data-dest="compare">Compare</button><button class="action" id="shareSaved">Share shortlist ↗</button></div><output class="copyState" role="status"></output><div class="shortURL" hidden><input readonly aria-label="Link to saved projects"></div>
     <div class="clearLine"><button class="clearSaved"><span>Hold to clear</span></button><output role="status"></output></div></div>`;
   const rows=$('.savedRows',body),title=$('h3',body),copy=$('p',body),line=$('.clearLine',body),clear=$('.clearSaved',line);
   statusFor(body);
   const browse=$('[data-dest="work"]',body);
   const share=$('#shareSaved',body),result=$('.copyState',body),urlBox=$('.shortURL',body);
   share.onclick=async()=>{
     const link=window.studio10.shortlink([...saved].map(name=>keys.indexOf(name)));
     const copied=await app.copyText(link);
     urlBox.hidden=false;$('input',urlBox).value=link;
     if(!copied)$('input',urlBox).select();
     result.textContent=copied?'Link copied. Anyone with it can see these projects.':'Copy this link to share these projects.';
   };
   const stop=confirmHold(clear,()=>{
     if(!hub.open||hub.dataset.view!=='saved')return;
     saved.clear();persist();browse.focus({preventScroll:true});
     $('.savedNotice',body).textContent='Saved projects cleared.';
   });
   renderSaved=()=>{
     if(!hub.open||hub.dataset.view!=='saved')return;
     const focused=rows.contains(document.activeElement);
     title.textContent=saved.size===0?'Save a project for later':saved.size+' saved project'+(saved.size===1?'':'s');
     copy.textContent=(saved.size?'Choose a project to revisit it. ':'Select the heart beside a project to add it here. ')+(persistent?'Saved only in this browser.':'Storage is unavailable. This list lasts until you reload.');
     rows.replaceChildren();line.hidden=share.hidden=!saved.size;
     result.textContent='';urlBox.hidden=true;
     for(const name of saved){
       const i=keys.indexOf(name),row=make('div','savedPair'),open=make('button','savedOpen');
       open.dataset.dest='work/'+i;
       open.append(make('strong','',name+' ↗'),make('small','',app.projects[i][1]));
       row.append(open,heart(i));rows.append(row);
     }
     if(focused)(rows.querySelector('button')||browse).focus({preventScroll:true});
   };
   renderSaved();return ()=>{renderSaved=null;stop()};
 }
 function init(go){
   search(go);menus();refresh();
   for(const el of $$('.introActions button, .introActions a, .rush, #skipRoom'))magnet(el);
   $('#sound').addEventListener('click',e=>squash(e.currentTarget));
   $('#lighting').addEventListener('click',()=>squash($('.cord b')));
   document.fonts.ready.then(fitPills);
   window.addEventListener('resize',fitPills,{passive:true});
   window.addEventListener('storage',e=>{
     if(e.key===storeKey||e.key===null){saved=parse(e.newValue);refresh()}
   });
 }
 return {heart,ids:()=>[...saved].map(name=>keys.indexOf(name)),init,origin,glide,squash,skeleton,projectRows,recruiterRows,handoffImage,tilt,savedPanel};
})();
