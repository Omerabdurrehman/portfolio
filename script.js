'use strict';
(() => {
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-aspect-ratio: 1/1), (max-width: 720px)');
const room=$('#room'),study=$('#study'),stills=$('#stills'),office=$('#office'),bar=$('.deskbar');
const main=$('#mainNav'),menu=$('#menu'),lamp=$('#lighting'),drawer=$('#drawer'),details=$('#drawerContent');
const links=$$('header a[href^="#"],.deskbar a'),root=document.documentElement;
const email='omerrehman000@gmail.com';
const earth=$('#earth'),orb=$('#orb'),mini=$('#miniWrap'),pins=$('.pins');
const path=$('#trajectory'),widePath=path.getAttribute('d'),header=$('header');
const fallbackPins={lamp:[25.13,41.14],kite:[65.13,25.48],cv:[54.83,43.1],projects:[72.41,49.58],research:[48.59,61.61],experience:[41.59,49.67],skills:[16.54,47.53],contact:[29.6,53.88]};
const stops=$$('#office .screen'),sectionsOnPage=[$('#home'),$('#why'),$('#work'),...stops,$('#about')];
let currentCamera=null,lastTime=0;
let w,h,tops,roomTops,viewer=null,booted=false,raf=0,light=root.dataset.theme==='light',typing=false;
let lastId='',usingWebGL=false,planets,effects;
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
  const toggle=()=>{light=!light;applyTheme();effects?.theme(light)};
  if(!reduce.matches&&document.startViewTransition&&e.isTrusted){
    const loc=e.currentTarget.getBoundingClientRect(),x=loc.x+loc.width*.5,y=loc.y+loc.height*.5;
    const radius=Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y));
    const trans=document.startViewTransition(toggle);
    trans.ready.then(()=>{root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},{duration:670,easing:'cubic-bezier(.25,.7,.3,1)',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});
  }else toggle();
};
function rememberTheme(){
  try{localStorage.setItem('omer-theme',root.dataset.theme)}catch{}
};
function toggleMenu(on){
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
  if(i<0||i>6)return;
  const src='assets/'+(light?'light-':'dark-')+i+'.webp';
  if(!photos.has(src)){
    const im=new Image();im.alt='';im.decoding='async';im.dataset.camera=i;
    im.onload=()=>{im.ready=true;requestDraw()};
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
    const el=$('[data-pin='+key+']');
    const x=sw*u/100+left,edge=({lamp:18,kite:18,cv:21,research:40,experience:48,skills:30,contact:35,projects:36})[key];
    el.classList.toggle('offview',x<edge||x>w-edge);
    el.style.setProperty('--x',x+'px');el.style.setProperty('--y',(sh*v/100+top)+'px');
  }
}
function fallback(){
  viewer=null;usingWebGL=false;room.style.opacity=0;placeFallback();requestDraw();
}
function loadRoom(){
  if(booted||narrow.matches||reduce.matches||navigator.connection?.saveData||navigator.deviceMemory<=2)return;
  booted=true;
  if(!window.WebGL2RenderingContext)return;
  const gl=room.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(!gl)return;
  import('./viewer.js?v=3').then(m=>m.mount(room,fallback)).then(scene=>{
    viewer=scene;requestDraw();
  }).catch(fallback);
}
function stillFrame(p){
  const i=Math.round(p),chosen=photo(i);
  if(!navigator.connection?.saveData){photo(i+1);photo(i-1)}
  if(!chosen.ready)return false;
  // Complete the dissolve even if the reader stops between two chapters.
  const previous=stills.lastElementChild;
  if(chosen!==previous){
    if(!previous||reduce.matches)stills.replaceChildren(chosen);
    else{
      if(stills.firstElementChild!==previous)stills.firstElementChild.remove();
      stills.append(chosen);
    }
  }
  return true;
}
function renderRoom(p,now){
  const live=!!viewer&&!reduce.matches&&!narrow.matches;
  if(live!==usingWebGL){usingWebGL=live;room.style.opacity=live?'1':'0';if(!live)placeFallback()}
  if(live){
    const delta=Math.min(100,now-lastTime);lastTime=now;
    if(currentCamera===null||Math.abs(p-currentCamera)>.78)currentCamera=p;
    currentCamera+=(p-currentCamera)*(1-Math.exp(-delta/50));
    if(Math.abs(p-currentCamera)>.0009)requestDraw();else currentCamera=p;
    p=currentCamera;
  }else currentCamera=null;
  const at=Math.round(p),aligned=Math.abs(p-at);
  let centre,ready=true;
  if(live){
    try{const mouse=effects?.pointer(p,now)||[0,0];centre=viewer.paint(p,mouse[0],mouse[1],light,now)}
    catch{fallback();return}
  }else{
    ready=stillFrame(p);
    const high=at&&narrow.matches?h*.68:h;
    const sw=Math.max(w,high*16/9),sh=sw*9/16;
    const view=framing();
    centre=at===0?[view.left+view.sw*.5983,view.top+view.sh*.5077,view.sh*.096]:
      [w*.69-sw*.408,high*.5-sh*.045,sh*.345];
  }
  const showPins=p<.2&&ready;
  pins.hidden=!showPins;
  if(showPins)pins.style.opacity=String(1-smooth(.02,.2,p));
  const alpha=1-smooth(.022,live?.12:.35,aligned);
  const edge=centre&&narrow.matches&&at===0?centre[2]*.5:0;
  const show=!!(ready&&centre&&(at===0||at===2)&&alpha>.02&&centre[0]>edge&&centre[0]<w-edge);
  mini.hidden=!show;
  if(show){
    const [x,y,d]=centre;
    mini.style.cssText='left:'+x+'px;top:'+y+'px;width:'+d+'px;height:'+d+'px;opacity:'+alpha;
  }
  effects?.desk(p,live,showPins,ready);
  if(!$('#orbit').open)planets?.show(show?orb:null);
  study.style.setProperty('--veil',smooth(0,.68,p));
}
function resize(){
  w=study.clientWidth;h=study.clientHeight;
  tops=sectionsOnPage.map(s=>s.getBoundingClientRect().top+scrollY);
  effects?.resize(w,h,tops);
  roomTops=tops.slice(3,10);
  path.setAttribute('d',narrow.matches?'M40 291 L160 219 L280 150 L220 75 L350 0':widePath);
  if(!usingWebGL)placeFallback();requestDraw();
}
// Normal document scrolling drives navigation. Only the visible office camera
// follows scroll progress. No wheel interception or timed position correction.
function before(positions,y){
  let i=positions.length-1;
  while(i>0&&positions[i]>y)i--;
  return i;
}
function draw(now){
  raf=0;
  if(!tops)return;
  const y=scrollY,rel=y-roomTops[0],end=tops[10]-y;
  const id=sectionsOnPage[before(tops,y+h*.42)].id;
  if(lastId!==id){
    lastId=id;
    for(const a of links){
      const active=a.hash==='#'+id||(id==='projects'&&a.hash==='#work');
      if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    root.dataset.page=id;
  }
  header.classList.toggle('scrolled',y>h*.08);
  effects?.draw(y,id,now);
  const inStudio=rel>-h&&end>0;
  bar.classList.toggle('show',rel>-.24*h&&end>.86*h);
  if(rel>-2.1*h&&end>-h){
    if(!usingWebGL)photo(0);
    loadRoom();
  }
  if(inStudio){
    const k=before(roomTops,y);
    const z=k===6?0:clamp((y-roomTops[k])/(roomTops[k+1]-roomTops[k]));
    const p=k+(reduce.matches?Math.round(z):smooth(.12,.88,z));
    renderRoom(p,now);
  }else{currentCamera=null;if(!$('#orbit').open)planets?.show(y<h*.99?earth:null)}
}
function requestDraw(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',requestDraw,{passive:true});
addEventListener('pageshow',resize);
addEventListener('resize',resize,{passive:true});
reduce.addEventListener('change',requestDraw);
new ResizeObserver(resize).observe(office);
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
  viewer?.type(text);
  ink.style.display=usingWebGL||!text?'none':'block';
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
  $('#drawerTitle').textContent=titles[name];
  if(name==='work'){
    shot=0;
    details.innerHTML=[projects[index],...projects.filter((_,i)=>i!==index)].map(([title,sub,txt,extra],i)=>'<details '+(i?'':'open')+'><summary><span><small>'+sub+'</small>'+title+'</span></summary><p>'+txt+'</p>'+(projects.findIndex(p=>p[0]===title)<3?'<button class="trySmall" data-lab="'+projects.findIndex(p=>p[0]===title)+'">Try the interactive demo ↗</button>':'')+(extra||'')+'</details>').join('');
  }else if(name==='letter'){
    details.innerHTML=letter;
    const form=$('#letterForm');
    for(let key in draft)form.elements[key].value=draft[key];
    const body=()=>form.elements.body.value.trim()+'\n\n'+form.elements.sender.value.trim();
    form.addEventListener('input',()=>{
      draft=Object.fromEntries(new FormData(form));
      paperText(draft.body);typing=true;requestDraw();clearTimeout(typedTimer);
      typedTimer=setTimeout(()=>{typing=false;requestDraw()},210);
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
  }else details.innerHTML=sections[name].map(([sub,title,txt])=>'<section><small>'+sub+'</small><h3>'+title+'</h3><p>'+txt+'</p></section>').join('');
  drawer.classList.toggle('letter',name==='letter');drawer.dataset.kind=name;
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
    (drawer.open?drawer:document.body).append(tmp);tmp.select();let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    tmp.remove();return ok;
  }
}
$('.copy').onclick=async()=>{
  const msg=$('#status');msg.textContent=await copyText(email)?'Email address copied':'Select the address to copy it';
  msg.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>msg.classList.remove('show'),2400)
};
effects=window.startJourney({$, $$, clamp,smooth,reduce,narrow,planets,requestDraw,openPanel,sectionsOnPage,framing,
  pan(x){pano=clamp(x);placeFallback();requestDraw();return pano}});
resize();
})();
