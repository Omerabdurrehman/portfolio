'use strict';
(() => {
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-aspect-ratio: 1/1), (max-width: 720px)');
const room=$('#room'),study=$('#study'),stills=$('#stills');
const main=$('#mainNav'),menu=$('#menu'),lamp=$('#lighting'),drawer=$('#drawer'),details=$('#drawerContent');
const links=$$('header a[href^="#"],.deskbar a'),root=document.documentElement;
const email='omerrehman000@gmail.com';
const earth=$('#earth'),orb=$('#orb'),mini=$('#miniWrap'),pins=$('.pins');
const path=$('#trajectory'),widePath=path.getAttribute('d');
const fallbackPins={lamp:[25.13,41.14],kite:[65.13,25.48],cv:[54.83,43.1],projects:[72.41,49.58],research:[48.59,61.61],experience:[41.59,49.67],skills:[16.54,47.53],contact:[29.6,53.88],education:[79.92,39.2],resources:[36.19,25.77],meet:[50,81.34]};
const stops=$$('#office .screen'),sectionsOnPage=[...$$('.cue'),$('#talk'),$('#socials'),$('#about')];
const route=window.startFlight({$,$$,clamp,smooth,reduce,stops,sectionsOnPage,narrow,requestDraw});
let w,h,tops,viewer=null,booted=false,raf=0,light=root.dataset.theme==='light';
let lastId='',usingWebGL=false,planets,effects,dialogOpen=false;
try{planets=window.createPlanets()}catch{ $('#homeStage').classList.add('no-earth') }
$('#lens').append(pins);
function applyTheme(){
  const name=light?'light':'dark',prompt=light?'Switch to dark mode':'Switch to light mode';
  root.dataset.theme=name;lamp.title=prompt;lamp.setAttribute('aria-label',prompt);
  lamp.setAttribute('aria-pressed',String(light));$('meta[name="theme-color"]').content=light?'#dfedf9':'#040715';
  planets?.theme(light);
  rememberTheme();requestDraw();
}
lamp.onclick=e=>{
  root.dataset.dayMode='manual';
  const toggle=()=>{light=!light;applyTheme();effects?.theme(light)};
  if(!reduce.matches&&document.startViewTransition&&e.isTrusted){
    const loc=e.currentTarget.getBoundingClientRect(),x=loc.x+loc.width*.5,y=loc.y+loc.height*.5;
    const radius=Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y));
    const trans=document.startViewTransition(toggle);
    trans.ready.then(()=>{root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},{duration:670,easing:'cubic-bezier(.25,.7,.3,1)',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});
  }else toggle();
};
function rememberTheme(){
  if(root.dataset.dayMode!=='auto')try{localStorage.setItem('omer-theme',root.dataset.theme)}catch{}
};
function toggleMenu(on){
  if(main.classList.contains('open')===on)return;
  window.portfolioUI?.origin(menu,main);
  main.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close menu':'Open menu');
}
menu.onclick=()=>toggleMenu(!main.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu')&&main.classList.contains('open'))toggleMenu(false)
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&main.classList.contains('open')){toggleMenu(false);menu.focus()}
});
$('.playing').onclick=e=>{
  const el=e.currentTarget,turned=el.getAttribute('aria-pressed')!=='true';
  el.setAttribute('aria-pressed',String(turned));
  el.setAttribute('aria-label',turned?'Show Omer’s portrait':'Turn Omer’s portrait card over');
};
const photos=new Map();
function photo(i){
  if(i<0||i>=stops.length)return;
  const asset=[0,1,7,2,8,3,4,5,6,9,10,0][i];
  const src='assets/'+(light?'light-':'dark-')+asset+'.webp';
  if(!photos.has(src)){
    const im=new Image();im.alt='';im.decoding='async';im.dataset.camera=asset;
    im.onload=async()=>{
      try{await im.decode()}catch{if(!im.naturalWidth)return}
      im.ready=true;requestDraw();
    };
    im.src=src;photos.set(src,im);
  }
  return photos.get(src);
}
let pano=.6;
function framing(){
  const mobile=narrow.matches,sw=mobile?Math.max(720,w*1.33,h*.9):Math.max(w,h*16/9),sh=sw*9/16;
  return {sw,sh,left:(w-sw)*(mobile?pano:.5),top:(h-sh)/2};
}
function placeFallback(){
  const {sw,sh,left,top}=framing();
  for(const [k,v] of Object.entries({width:sw,height:sh,left,top}))stills.style.setProperty('--pan-'+k,v+'px');
  for(const [key,[u,v]] of Object.entries(fallbackPins)){
    const el=pinElements.get(key);
    const x=sw*u/100+left,edge=({lamp:18,kite:18,cv:21,research:40,experience:48,skills:30,contact:35,projects:36,education:43,meet:26,resources:43})[key];
    el.classList.toggle('offview',x<edge||x>w-edge);
    placePin(key,x,sh*v/100+top);
  }
}
const pinElements=new Map($$('[data-pin]').map(el=>[el.dataset.pin,el]));
const orbit=$('#orbit');
let roomFrame,waiting=false,lastRequest=null,queued=null,applied=null,revision=0;
function placePin(key,x,y){
  const el=pinElements.get(key);
  el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,'+(el.tagName==='A'?'13px':'-50%')+')';
}
function fallback(){
  viewer?.terminate();viewer=null;roomFrame=queued=lastRequest=null;waiting=false;requestDraw();
}
function loadRoom(){
  if(booted||narrow.matches||reduce.matches||navigator.connection?.saveData||navigator.deviceMemory<=2)return;
  booted=true;
  if(!window.Worker||!window.WebGL2RenderingContext||!room.transferControlToOffscreen)return;
  try{
    viewer=new Worker(new URL('viewer.js?v=8',document.baseURI),{type:'module'});
    viewer.onerror=fallback;
    viewer.onmessage=({data})=>{
      if(data.kind==='fallback'){fallback();return}
      waiting=false;
      if(data.kind==='frame'){
        roomFrame=data;
        if(!lastRequest&&ink.textContent)typeInRoom(ink.textContent);
        if(queued)sendPose(queued);
      }else queued=lastRequest=null;
      requestDraw();
    };
    const canvas=room.transferControlToOffscreen();
    waiting=true;
    viewer.postMessage({kind:'init',canvas,p:0,x:0,y:0,light,w,h,dpr:devicePixelRatio},[canvas]);
  }catch{fallback()}
}
function typeInRoom(text){
  if(!roomFrame||!viewer)return;
  viewer.postMessage({kind:'type',text});revision++;
}
function sendPose(pose){
  queued=null;waiting=true;lastRequest=pose;viewer.postMessage(pose);
}
function paintRoom(p){
  const [x,y]=effects.pointer();
  const a=lastRequest;
  if(a&&a.p===p&&a.w===w&&a.h===h&&a.light===light&&a.revision===revision&&
    Math.abs(x-a.x)<.002&&Math.abs(y-a.y)<.002){queued=null;return}
  const pose={kind:'paint',p,x,y,light,w,h,dpr:root.dataset.power==='lite'?Math.min(devicePixelRatio,.78):devicePixelRatio,revision};
  // A busy renderer gets the latest target as soon as it releases a frame.
  // Never let an old trail of wheel events accumulate in the worker.
  if(waiting)queued=pose;
  else sendPose(pose);
}
// Decode neighbouring views early. Blend the same two layers in either
// direction instead of restarting a timed transition on every reversal.
let baseFrame,topFrame,scrolling=false;
function stillFrame(p){
  const i=Math.floor(p),t=p-i;
  const lower=photo(i),upper=t?photo(i+1):null;
  if(!navigator.connection?.saveData){photo(i-1);photo(i+1);if(t>.4)photo(i+2)}
  const base=lower.ready?lower:upper?.ready?upper:null;
  if(!base)return false;
  const top=base===lower&&upper?.ready?upper:null;
  if(base!==baseFrame||top!==topFrame){
    if(baseFrame&&baseFrame!==base&&baseFrame!==top)baseFrame.remove();
    if(topFrame&&topFrame!==base&&topFrame!==top)topFrame.remove();
    if(stills.firstElementChild!==base)stills.prepend(base);
    if(top&&stills.lastElementChild!==top)stills.append(top);
    baseFrame=base;topFrame=top;
    base.style.opacity='1';
  }
  route.stillsMotion(false,p,i,top);
  return t<.5?lower.ready:!!upper?.ready;
}
function renderRoom(p){
  const capable=roomFrame&&!reduce.matches&&!narrow.matches;
  if(capable)paintRoom(p);
  const live=!!capable&&(usingWebGL||Math.abs(p-roomFrame.p)<.21);
  if(live!==usingWebGL){
    usingWebGL=live;room.style.opacity=live?'1':'0';applied=null;
    if(!live)placeFallback();
    else route.stillsMotion(true);
    if(ink.textContent)ink.style.display=live||lastId!=='contact'?'none':'block';
  }
  if(live)p=roomFrame.p;
  const at=Math.round(p),aligned=Math.abs(p-at);
  let centre,ready=true;
  if(live){
    centre=roomFrame.center;
    if(roomFrame.markers&&applied!==roomFrame){
      for(const [key,[x,y]] of Object.entries(roomFrame.markers)){
        pinElements.get(key).classList.remove('offview');placePin(key,x,y);
      }
      applied=roomFrame;
    }
  }else{
    ready=stillFrame(p);
    const high=at&&narrow.matches?h*.68:h;
    const sw=Math.max(w,high*16/9),sh=sw*9/16;
    const view=framing();
    centre=at===0?[view.left+view.sw*.5983,view.top+view.sh*.5077,view.sh*.096]:
      at===4?[w*.69-sw*.06,high*.5-sh*.016,sh*.55]:[w*.69-sw*.408,high*.5-sh*.045,sh*.345];
  }
  const showPins=p<.2&&ready;
  if(pins.hidden===showPins)pins.hidden=!showPins;
  if(showPins)pins.style.opacity=String(1-smooth(.02,.2,p));
  const alpha=1-smooth(.022,live?.12:.35,aligned);
  const edge=centre&&narrow.matches&&at===0?centre[2]*.5:0;
  const show=!!(ready&&centre&&(at===0||at===3||at===4)&&alpha>.02&&centre[0]>edge&&centre[0]<w-edge);
  if(mini.hidden===show)mini.hidden=!show;
  if(show){
    const [x,y,d]=centre;
    mini.style.transform='translate3d('+(x-112)+'px,'+(y-112)+'px,0) scale('+(d/224)+')';
    mini.style.opacity=alpha;
  }
  effects.desk(p,live,showPins,ready);
  if(!orbit.open)planets?.show(!dialogOpen&&show?orb:null);
}
function resize(){
  w=study.clientWidth;h=study.clientHeight;
  const y=scrollY;
  tops=sectionsOnPage.map(s=>s.getBoundingClientRect().top+y);
  route.resize(w,h,tops);
  effects?.resize(w,h,tops);
  path.setAttribute('d',narrow.matches?'M40 291 L160 219 L280 150 L220 75 L350 0':widePath);
  if(!usingWebGL)placeFallback();
  requestDraw();
}
// Read native scroll once. Wheel, touch, keyboard, the tour and anchor
// links all use the same position without adding a second easing curve.
function draw(){
  raf=0;
  if(!tops||!effects)return;
  const y=Math.max(0,scrollY);
  const {id,camera}=route.draw(y);
  if(lastId!==id){
    lastId=id;
    for(const a of links){
      const active=a.hash==='#'+id;
      if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    root.dataset.page=id;
  }
  if(!usingWebGL&&y>tops[3]&&y<tops[6]){
    photo(0);
    if(y>tops[4]&&!navigator.connection?.saveData)photo(1);
  }
  if(camera!==null)renderRoom(camera);
  else{
    queued=null;
    if(!orbit.open)planets?.show(!dialogOpen&&y<tops[3]?earth:null);
  }
}
function requestDraw(){if(!raf)raf=requestAnimationFrame(draw)}
// The last generated globe frame travels with the page during a scroll.
let scrollEnd;
function endScroll(){
  if(!scrolling)return;
  scrolling=false;planets?.scrolling(false);
}
const nativeEnd='onscrollend' in document;
if(nativeEnd)document.addEventListener('scrollend',endScroll,{passive:true});
addEventListener('scroll',()=>{
  if(!scrolling){scrolling=true;planets?.scrolling(true)}
  if(!nativeEnd){
    clearTimeout(scrollEnd);
    scrollEnd=setTimeout(endScroll,155);
  }
  requestDraw();
},{passive:true});
addEventListener('pageshow',resize);
function warmup(){
  if('requestIdleCallback' in window)requestIdleCallback(loadRoom,{timeout:1800});
  else setTimeout(loadRoom,250);
}
addEventListener('load',warmup,{once:true});
narrow.addEventListener('change',warmup);
reduce.addEventListener('change',()=>{resize();warmup()});
const dimensions=new ResizeObserver(resize);
for(const node of [study,$('#journey'),$('#about'),$('#socials')])dimensions.observe(node);
applyTheme();resize();
document.fonts.ready.then(resize);

const gallery=[
  [2,'Home and quick actions'],[14,'Market overview'],[5,'Watchlist'],[8,'Prediction pipeline'],
  [9,'Forecast summary'],[10,'Price history'],[11,'Trading volume'],[17,'Company comparisons'],[7,'Finance assistant']
];
function pipeline(steps){
  return '<ol class="workflow">'+steps.map(([name,method])=>'<li><strong>'+name+'</strong><span>'+method+'</span></li>').join('')+'</ol>'
}
const projects=[
 ['Smart Stock Predictor','Time series · Random Forest · FinBERT',
  'I trained a Random Forest on price history and technical indicators, then paired it with financial headlines scored by FinBERT and VADER. I evaluated forecasts one trading day at a time, keeping future observations out of each training window.',
  pipeline([['Price history','Technical indicators'],['News headlines','FinBERT and VADER'],['Next-day forecast','Random Forest']])+'<p>I presented the study at IEEE ICES&T 2026. The prototype below shows forecasts and their inputs through a Flutter dashboard connected to FastAPI.</p><div class="gallery"><button aria-label="Previous screenshot" data-shift="-1">‹</button><img src="assets/stockprediction-2.jpeg" alt="Home and quick actions"><button aria-label="Next screenshot" data-shift="1">›</button></div><span class="shotlabel" aria-live="polite">1 / 9 · Home and quick actions</span><p><a href="https://github.com/Omerabdurrehman/Market-Pulse-ML-Powered-Stock-Prediction-and-Financial-News-Analysis" target="_blank" rel="noopener">Earlier Market Pulse project on GitHub</a></p>'],
 ['Waste Detection','Computer vision · YOLOv8',
  'I trained an object detector to locate common types of waste. I used a Colab GPU, inspected errors by class and tested the detector on images it had never seen.',
  '<figure class="results"><figcaption>Mean average precision on unseen images</figcaption><div>IoU 0.50 <b>85.6%</b></div><meter min="0" max="100" value="85.6" aria-label="mAP at 0.5">85.6%</meter><div>IoU 0.50 – 0.95 <b>66.5%</b></div><meter min="0" max="100" value="66.5" aria-label="mAP from 0.5 to 0.95">66.5%</meter></figure><p>IoU measures the overlap between the predicted box and the labelled object. The second score averages results across increasingly strict overlap thresholds.</p>'],
 ['Portfolio-Pilot','Python · Ollama · Local language models',
  'I built a workflow that takes technical project notes and drafts README files, portfolio entries and LinkedIn posts. Separate steps extract project facts, write the drafts and check the output. Ollama runs the language model locally.',
  pipeline([['Extract','Tools and results'],['Draft','Project descriptions'],['Review','Check against notes']])],
 ['AdaptaFlow','Arduino · I²C · C++',
  'I linked two Arduino boards over I²C to manage a four-way intersection. A light sensor switches the system into night mode, and a state machine keeps the controls responsive while the signals change.',
  '<img alt="AdaptaFlow circuit with Arduino, LEDs and LCD" src="assets/traffic1.png" loading="lazy">'],
 ['Advanced Greenhouse Controller','Embedded C · AT89C51 · ADC0804',
  'I connected temperature and humidity sensors to a microcontroller and displayed readings on a 16 × 2 LCD. Status LEDs give a quick way to check conditions inside the greenhouse.',
  '<img alt="Greenhouse controller circuit schematic" src="assets/greenhouse1.png" loading="lazy">'],
 ['Water Level Controller','Arduino · Ultrasonic sensing',
  'I used an ultrasonic sensor to track the water level in a tank. The controller switches the pump at set levels and uses LEDs, a buzzer and an LCD to report changes.',
  '<img alt="Water tank circuit with Arduino and an ultrasonic sensor" src="assets/water1.png" loading="lazy">'],
 ['Fire Alert Prototype','Microcontrollers · AT89C51',
  'I connected a fire sensor to an AT89C51 microcontroller, displayed the sensor state on an LCD and programmed a buzzer to sound when the sensor triggered.']
];
const sections={
  paper:[
    ['IEEE ICES&T 2026 · Conference presentation','Smart Stock Predictor','A Next-Generation AI Platform for Sentiment-Aware Predictive Financial Intelligence'],
    ['Research question','Do headlines help predict the next close?','I compared a Random Forest using technical indicators with one that also read financial news through FinBERT and VADER. The conference experiment covered Apple and Microsoft over 60 trading days each.'],
    ['Method','One trading day at a time','For each test day, I trained on earlier observations, made the next prediction and moved the training window forward. I used the previous close as a baseline.'],
    ['Follow-up study','Separating the effect of the target from the effect of news','I expanded the price tests to ten companies and 252 out-of-sample days per company. Changing the target from the next price to the next log return materially reduced error, even with the same input features. That makes it difficult to attribute the original improvement to sentiment alone.'],
    ['Next question','How much does sentiment add?','The next comparison needs to hold the target and test dates fixed, then add and remove the news features. <a href="#work">See the projects</a>']
  ],
  jobs:[
    ['Oct – Nov 2026','AI/ML Intern · Datheon','I prepared datasets in Python, compared algorithms and investigated which changes improved model performance.'],
    ['Sep – Oct 2026','AI/ML Intern · ARCH Technologies','I cleaned and analysed data, built machine learning models in Python and evaluated their predictions.'],
    ['Aug – Sep 2026','AI/ML Intern · Punjab Information Technology Board','I worked on data preprocessing, model evaluation and computer vision with Python and deep learning frameworks.'],
    ['Jul – Aug 2025','Flutter Intern · Punjab Information Technology Board','I built cross-platform features, integrated app screens with backend services and improved responsiveness.'],
    ['Jun – Aug 2024','Junior Game Developer · PK Gaming Technologies','I prototyped interfaces, worked on frontend and backend features and documented website designs.'],
    ['2022 – 2026','BSc Computer Systems Engineering','The Islamia University of Bahawalpur, Pakistan']
  ],
  stack:[
    ['Machine learning','Python, scikit-learn & TensorFlow','Training Random Forest models, building lagged features and evaluating forecasts on chronological test sets.'],
    ['Computer vision','YOLOv8 & Google Colab','Training an object detector and checking how often it missed or confused different kinds of waste.'],
    ['Natural language processing','FinBERT, VADER & Ollama','Scoring financial headlines and running local language models for documentation.'],
    ['Applications','Flutter, Dart, FastAPI & Firebase','Connecting a mobile interface to a Python prediction service, with authenticated accounts and interactive charts.'],
    ['Embedded systems','C, C++, Arduino & AT89C51','Reading sensors, coordinating two controllers over I²C and implementing non-blocking control logic.']
  ]
};
const titles={paper:'Research',jobs:'Experience',stack:'Skills',work:'Selected projects',letter:'Write to Omer'};
const ink=$('#paperInk');
function paperText(text){
  typeInRoom(text);
  ink.style.display=usingWebGL||!text||lastId!=='contact'?'none':'block';
  const span=Math.max(w,h*16/9),height=span*9/16;
  ink.style.width=span*.282+'px';ink.style.height=height*.213+'px';
  ink.style.left=(w*.69-span*.138)+'px';ink.style.top=(h*.5-height*.395)+'px';
  ink.style.fontSize=clamp(span*.012,14,23)+'px';
  ink.textContent=text;
  ink.scrollTop=ink.scrollHeight;
  requestDraw();
}
let shot=0,toastTimer=0,typedTimer=0;
const letter='<form id="letterForm"><div><strong>To &nbsp; '+email+'</strong><p>Write a note here, then review and send it in your email app.</p></div><label>Your name<input name="sender" autocomplete="name" maxlength="80" required placeholder="Name"></label><label>Subject<input name="subject" required maxlength="100" placeholder="Role, company or research idea"></label><label>Message<textarea name="body" rows="5" required maxlength="850" placeholder="Hi Omer,"></textarea></label><div class="actions"><button class="pill solid" type="submit">Open email app</button><button type="button" class="textlink" id="copyDraft">Copy draft</button></div><div id="feedback" role="status"></div></form>';
let draft={};
function openPanel(name,index=0){
  if(orbit.open)orbit.close();
  $('#drawerTitle').textContent=titles[name]||'Meet over tea';
  if(name==='meeting'){
    route.meeting(details,when=>{
      draft={...draft,subject:'Meeting request',body:'Hi Omer,\n\nWould you be available '+when+'?\n\n'};
      openPanel('letter');
    });
  }else if(name==='work'){
    shot=0;
    const projectButtons=n=>n<3?'<button class="trySmall" data-lab="'+n+'">Try a related demo ↗</button>':'';
    const links=n=>'<div class="projectLinks"><button class="trySmall caseLink" data-case-study="'+n+'">Explore in 3D ↗</button>'+projectButtons(n)+(n===0?'<button class="trySmall" data-view="study">Study results ↗</button>':'')+'</div><div class="diagram" data-flow="'+n+'"></div>';
    details.innerHTML=[projects[index],...projects.filter((_,i)=>i!==index)].map(([title,sub,txt,extra],i)=>'<details '+(i?'':'open')+'><summary><span><small>'+sub+'</small>'+title+'</span></summary><p>'+txt+'</p>'+links(projects.findIndex(p=>p[0]===title))+(extra||'')+'</details>').join('');
    window.portfolioUI?.projectRows(details,index);
    window.mountFlows?.(details);
  }else if(name==='letter'){
    details.innerHTML=letter;
    const form=$('#letterForm');
    for(let key in draft)form.elements[key].value=draft[key];
    const body=()=>form.elements.body.value.trim()+'\n\n'+form.elements.sender.value.trim();
    form.addEventListener('input',()=>{
      draft=Object.fromEntries(new FormData(form));
      paperText(draft.body);requestDraw();clearTimeout(typedTimer);
      typedTimer=setTimeout(()=>{revision++;requestDraw()},210);
    });
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const subject=form.elements.subject.value.trim();
      if(!subject||!form.elements.body.value.trim()||!form.elements.sender.value.trim()){$('#feedback').textContent='Please fill in your name, subject and message.';return}
      location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body());
      $('#feedback').textContent='If your email app didn’t open, copy the draft and paste it into your email service.';
    });
    $('#copyDraft').addEventListener('click',async()=>{
      const ok=await copyText('To: '+email+'\nSubject: '+form.elements.subject.value+'\n\n'+body());
      $('#feedback').textContent=ok?'Draft copied.':'Select and copy the message above.';
    });
  }else if(name==='paper'||name==='stack'||name==='jobs'){
    effects.reader(name,index,sections[name]);
    if(name==='paper'||name==='jobs'){
      const more=document.createElement('button');
      more.className='trySmall';more.dataset.view=name==='paper'?'study':'cards';
      more.textContent=name==='paper'?'Compare the results ↗':'Browse achievements ↗';details.append(more);
    }
  }else details.innerHTML=sections[name].map(([sub,title,txt])=>'<section><small>'+sub+'</small><h3>'+title+'</h3><p>'+txt+'</p></section>').join('');
  drawer.classList.toggle('letter',name==='letter'&&lastId==='contact');drawer.dataset.kind=name;
  if(!drawer.open)drawer.showModal();drawer.scrollTop=0;if(name==='letter')paperText(draft.body||'');
}
for(const el of $$('[data-open]'))el.addEventListener('click',()=>openPanel(el.dataset.open,Number(el.dataset.case||0)));
$('#close').onclick=()=>drawer.close();
drawer.addEventListener('click',e=>{
  if(e.target.closest('a[href^="#"]'))drawer.close();
  if(e.target.closest('[data-reader]'))effects.turn(e.target.closest('[data-reader]').dataset.reader);
  if(e.target===drawer){
    const r=drawer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)drawer.close()
  }
  let dir=e.target.closest('[data-shift]');if(dir)nextShot(Number(dir.dataset.shift))
});
drawer.addEventListener('close',()=>{paperText('');drawer.classList.remove('letter');requestDraw()});
function nextShot(dir){
  shot=(shot+dir+gallery.length)%gallery.length;
  const [n,alt]=gallery[shot];
  const im=$('.gallery img');if(!im)return;
  im.src='assets/stockprediction-'+n+'.jpeg';im.alt=alt;
  window.portfolioUI?.handoffImage(im);
  $('.shotlabel').textContent=(shot+1)+' / '+gallery.length+' · '+alt;
}
drawer.addEventListener('keydown',e=>{
  if(!$('.gallery')?.closest('details')?.open){
    if($('.reader')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();effects.turn(e.key==='ArrowRight'?'next':'prev')}
    return;
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nextShot(e.key==='ArrowRight'?1:-1)}
});
let startTouch=0;
drawer.addEventListener('touchstart',e=>{startTouch=e.touches[0].clientX},{passive:true});
drawer.addEventListener('touchend',e=>{
  const diff=e.changedTouches[0].clientX-startTouch;
  if(e.target.closest('.reader')&&Math.abs(diff)>55)effects.turn(diff<0?'next':'prev');
  if(e.target.closest('.gallery')&&Math.abs(diff)>45)nextShot(diff<0?1:-1)
},{passive:true});
async function copyText(text){
  try{await navigator.clipboard.writeText(text);return true}
  catch{
    let tmp=document.createElement('textarea');tmp.value=text;tmp.style.cssText='position:fixed;opacity:0;left:0;top:0';
    const focus=document.activeElement;
    const host=focus?.closest('dialog[open]')||document.querySelector('dialog[open]')||document.body;
    host.append(tmp);tmp.focus({preventScroll:true});tmp.select();let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    tmp.remove();focus?.focus({preventScroll:true});return ok;
  }
}
$('.copy').onclick=async()=>{
  const msg=$('#status');msg.textContent=await copyText(email)?'Email address copied':'Select the address to copy it';
  msg.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>msg.classList.remove('show'),2400)
};
$('#schedule').onclick=()=>openPanel('meeting');
effects=window.startJourney({$, $$, clamp,smooth,reduce,narrow,planets,requestDraw,openPanel,sectionsOnPage,framing,
  pan(x){pano=clamp(x);placeFallback();requestDraw();return pano}});
// Keep the globe worker idle behind a demo or reading panel.
const overlays=[drawer,$('#lab'),$('#hub'),$('#finder'),$('#case10')];
const watchPanels=new MutationObserver(()=>{
  dialogOpen=overlays.some(el=>el.open);
  if(dialogOpen&&!orbit.open)planets?.show(null);
  else requestDraw();
});
for(const dialog of overlays)watchPanels.observe(dialog,{attributes:true,attributeFilter:['open']});
window.omerPortfolio={
  daylight(day,automatic){
    root.dataset.dayMode=automatic?'auto':'manual';
    if(automatic)try{localStorage.removeItem('omer-theme')}catch{}
    if(light!==day){light=day;applyTheme();effects?.theme(light)}else rememberTheme();
  },
  budget(low){planets?.quality(low);revision++;requestDraw()},
  openPanel,projects,sections,email,copyText,lab(i){
  if(orbit.open)orbit.close();if(drawer.open)drawer.close();
  window.openLab(i,n=>openPanel('work',n));
},stopTour(){if(!$('#tour').hidden)$('[data-tour=stop]').click()}};
resize();
})();
