'use strict';
(() => {
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-aspect-ratio: 1/1), (max-width: 720px)');
const screens=$$('.screen'),journey=$('#journey'),stage=$('#stage'),cosmos=$('#cosmos'),town=$('#town'),study=$('#study');
const sky=$('#sparkles'),ctx=sky.getContext('2d'),earth=$('#earth'),skyline=$('#town img'),flare=$('#flare');
const room=$('#room'),stills=$('#stills'),shade=$('#shade'),bar=$('.deskbar');
const main=$('#mainNav'),menu=$('#menu'),lamp=$('#lighting'),drawer=$('#drawer'),details=$('#drawerContent');
const links=$$('header a[href^="#"],.deskbar a');
const email='omerrehman000@gmail.com';
const photos=[],fallbackPins={cv:[54.83,43.1],projects:[72.41,49.58],research:[48.59,61.61],experience:[41.59,49.67],skills:[16.54,47.53],contact:[29.6,53.88]};
const ids=screens.map(s=>s.id).concat('about');
const mobilePath='M40 291 L230 219 L450 150 L390 75 L700 0';
const path=$('#trajectory'),widePath=path.getAttribute('d');
let w=innerWidth,h=innerHeight,unit=0,scrollStart=0,step=0,lastStep=-1,pointerX=0,pointerY=0,px=0,py=0,active=-1;
let skyTimer=0,needsUpdate=true,viewer=null,booted=false,light=false,raf=0,move=0,orbital=0,typing=false;
let seed=91;const random=()=>((seed=seed*16807%2147483647)/2147483647);
const stars=Array.from({length:1350},()=>[random(),random(),random()**4*1.3+.21,random()*9,random()*1.2+.16]);
const dust=Array.from({length:1350},()=>[random()*6.283,random()**.66,random()*1.8+.25,random()]);
function skyFrame(now,t){
  ctx.clearRect(0,0,w,h);
  const count=Math.round(w<730?510:1260);
  const sec=reduce.matches?0:now*.001;
  ctx.fillStyle='#e6efff';
  for(let i=0;i<count;i++){
    const [a,b,r,k,f]=stars[i];
    const x=(a*w+sec*.89*r+px*5*r+w)%w,y=b*h+py*4*r;
    const strength=clamp(.12+.29*t+(b<.24?.07:0));
    ctx.globalAlpha=strength*(.66+.34*Math.sin(sec*f+k));
    ctx.fillRect(x,y,r,r);
  }
  if(orbital&&!reduce.matches){
    const phase=(now-orbital)/1740;
    if(phase>=1)orbital=0;
    else{
      const power=Math.sin(phase*Math.PI)**2,centerX=w*.5,centerY=h*.5;
      ctx.globalAlpha=power;
      const glow=ctx.createRadialGradient(centerX,centerY,1,centerX,centerY,w*.7);
      glow.addColorStop(0,'#fffce2');glow.addColorStop(.08,'#efbe7d');glow.addColorStop(.34,'#222038');glow.addColorStop(1,'#060819');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#fff1d1';
      for(const [a,r,s,k] of dust){
        let q=a+phase*(.4+1.3*r),dist=Math.min(w*.65,h*.82)*r*(1.48-.67*phase);
        let x=Math.cos(q)*dist,y=Math.sin(q)*dist*.42+dist*(k-.5)*.3;
        ctx.globalAlpha=power*(.34+.6*k);
        ctx.fillRect(centerX+x,centerY+y+x*.25,s,s);
      }
    }
  }
  ctx.globalAlpha=1;
}
function resize(){
  w=stage.clientWidth;h=stage.clientHeight;unit=journey.offsetHeight/11;
  scrollStart=journey.getBoundingClientRect().top+scrollY;
  const d=Math.min(devicePixelRatio,1.55);
  sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  path.setAttribute('d',narrow.matches?mobilePath:widePath);
  placeFallback();lastStep=-1;requestDraw();
}
function placeFallback(){
  if(viewer)return;
  let sw=Math.max(w,h*16/9),sh=sw*9/16;
  for(const [key,[u,v]] of Object.entries(fallbackPins)){
    let el=$('[data-pin='+key+']');
    el.style.setProperty('--x',(sw*(u/100-.5)+w/2)+'px');el.style.setProperty('--y',(sh*(v/100-.5)+h/2)+'px');
  }
}
function ensurePhoto(i){
  if(photos[i]||i<0||i>6)return;
  let im=new Image();im.alt='';im.decoding='async';im.src='assets/room-'+i+'.webp';
  im.dataset.camera=i;im.style.objectPosition=i?'69% center':'center center';
  im.onload=()=>{lastStep=-1;requestDraw()};stills.appendChild(im);photos[i]=im;
}
function fallback(){
  viewer=null;room.style.opacity=0;placeFallback();lastStep=-1;requestDraw();
}
function loadRoom(){
  if(booted)return;
  booted=true;ensurePhoto(0);
  if(reduce.matches||navigator.connection?.saveData)return;
  import('./viewer.js').then(m=>m.mount(room,fallback)).then(scene=>{
    viewer=scene;lastStep=-1;requestDraw();
  }).catch(error=>{console.info("Using rendered studio.",error.message);fallback()});
}
function paintRoom(progress,now){
  const idx=Math.floor(progress),frac=progress-idx;
  if(!viewer||reduce.matches){
    ensurePhoto(idx);ensurePhoto(idx+1);ensurePhoto(idx-1);
    let nearest=photos.reduce((best,im,i)=>im.complete&&im.naturalWidth&&Math.abs(i-progress)<Math.abs(best-progress)?i:best,100);
    photos.forEach((im,i)=>{
      let weight=Math.abs(i-progress);
      im.style.opacity=weight<1?String(1-weight):'0';
      if(nearest<7&&(!photos[idx]?.complete||!photos[idx]?.naturalWidth||(frac>.01&&!photos[idx+1]?.complete)))im.style.opacity=i===nearest?'1':'0';
    });
  }
  if(viewer&&!reduce.matches){
    try{viewer.paint(progress,px,py,light,now);room.style.opacity=1}
    catch(_){fallback()}
  }else room.style.opacity=0;
  shade.style.setProperty('--veil',(.085+smooth(.08,.75,progress)*.84).toFixed(3));
}
function show(el,opacity){
  const visible=opacity>.002;
  el.style.visibility=visible?'visible':'hidden';el.style.opacity=visible?Math.min(1,opacity):0;
}
function highlight(id){
  for(let a of links){
    const target=a.getAttribute('href').slice(1);
    if(target===id||(id==='why'&&target==='skills'))a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function activate(i){
  if(active===i)return;
  active=i;highlight(ids[i]);document.body.classList.toggle('about',i===11);
  screens.forEach((s,j)=>{
    s.classList.toggle('on',j===i);s.inert=j!==i;s.setAttribute('aria-hidden',j!==i?'true':'false');
  });
  bar.inert=i<4||i>10;
}
function draw(now){
  raf=0;clearTimeout(skyTimer);
  const raw=clamp((scrollY-scrollStart)/unit,0,12);
  const low=Math.floor(raw),fraction=raw-low;
  const next=low+(reduce.matches?Math.round(fraction):smooth(.18,.82,fraction));
  step=Math.min(10,next);
  const cur=raw>=10.94?11:Math.round(step);
  const kinetic=!reduce.matches&&(Math.abs(px-pointerX)+Math.abs(py-pointerY)>.001);
  if(kinetic){px+=(pointerX-px)*.115;py+=(pointerY-py)*.115}
  if(reduce.matches){px=py=0}
  if(needsUpdate||step!==lastStep||kinetic||typing||orbital){
    needsUpdate=false;
    activate(cur);
    const visible=step<1.995;
    const fly=smooth(1.07,2,step),down=smooth(0,1,step),indoor=smooth(3.37,3.76,step);
    show(cosmos,1-smooth(1.44,1.91,step));show(town,smooth(1.38,1.87,step)*(1-smooth(3.52,3.8,step)));
    show(study,indoor);show(flare,smooth(3.22,3.51,step)*(1-smooth(3.58,3.91,step))*.92);
    if(visible){
      const shift=.559*down-.76*fly;
      earth.style.transform='translate3d('+(-px*6)+'px,'+(shift*h+py*4)+'px,0) scale('+(1.021+fly*3.75)+')';
      earth.style.maskImage=down>.06?'linear-gradient(transparent,black 21%)':'none';
      path.style.strokeDasharray=step>.97?'none':'1';$('#trajectory').style.strokeDashoffset=1-smooth(.37,.97,step);
    }
    if(step>=1.35&&step<=3.95){
      const travel=smooth(2,3,step),end=smooth(3.04,3.65,step);
      skyline.style.transform='scale('+(1.018+.68*travel+4.4*end+.31*(1-fly))+') translate3d('+px*.42+'%,'+py*.3+'%,0)';
    }
    if(step>=1.4)loadRoom();
    if(step>=3.12)paintRoom(clamp(step-4,0,6),now);
    for(let i=0;i<screens.length;i++){
      const s=screens[i],delta=i-step;
      let strength=1-smooth(.09,.565,Math.abs(delta));
      if(i===0&&orbital)strength*=1-Math.sin(Math.PI*clamp((now-orbital)/1740))**2;
      show(s,strength);
      if(strength>.001)s.style.transform=delta===0?'none':'translate3d(0,'+(delta*11)+'%,0)';
    }
    show(bar,smooth(3.65,3.95,step));
    lastStep=step;
  }
  if(step<2)skyFrame(now,smooth(0,1,step));
  if(!document.hidden){
    if(kinetic||orbital||typing)requestFrame();
    else if(step<1.99&&!reduce.matches&&!drawer.open)skyTimer=setTimeout(requestFrame,40);
  }
}
function requestFrame(){if(!raf)raf=requestAnimationFrame(draw)}
function requestDraw(){needsUpdate=true;requestFrame()}
function toggleMenu(on){
  main.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close menu':'Open menu');
}
function go(id,record=true,immediate=false){
  const i=ids.indexOf(id);if(i<0)return;
  toggleMenu(false);clearTimeout(settleTimer);
  if(record&&location.hash!=='#'+id)history.pushState({section:id},'','#'+id);
  const y=scrollStart+unit*i;
  const pos=scrollY,dist=y-pos;
  const duration=clamp(Math.abs(dist)/unit*390+340,445,1150);
  cancelAnimationFrame(move);move=0;
  const start=performance.now();
  if(id==='home'&&Math.abs(pos)<4&&!reduce.matches&&!immediate)orbital=start;
  else orbital=0;
  if(immediate||reduce.matches||Math.abs(dist)<4){
    scrollTo(0,y);requestDraw();return;
  }
  if(Math.abs(dist)>unit*2.65){
    stage.animate([{opacity:1},{opacity:.18},{opacity:1}],{duration:480,easing:'ease-in-out'});
    const jump=now=>{
      if(now-start<200){move=requestAnimationFrame(jump);return}
      scrollTo(0,y);move=0;requestDraw();
    };move=requestAnimationFrame(jump);return;
  }
  function tween(now){
    let p=clamp((now-start)/duration),q=p<.5?4*p*p*p:1-(-2*p+2)**3/2;
    scrollTo(0,pos+q*dist);requestDraw();move=p<1?requestAnimationFrame(tween):0;
  }
  move=requestAnimationFrame(tween);
}
function interrupt(){if(move){cancelAnimationFrame(move);move=0}}
addEventListener('wheel',interrupt,{passive:true});
addEventListener('touchstart',interrupt,{passive:true});
addEventListener('resize',resize);
let settleTimer=0,previousY=scrollY;
addEventListener('scroll',()=>{
  requestDraw();clearTimeout(settleTimer);
  let direction=scrollY-previousY;previousY=scrollY;
  if(move||drawer.open||!direction)return;
  settleTimer=setTimeout(()=>{
    const t=(scrollY-scrollStart)/unit,portion=t-Math.floor(t);
    if(!move&&!drawer.open&&t>0&&t<10&&portion>.24&&portion<.76){
      go(ids[direction>=0?Math.ceil(t):Math.floor(t)],false);
    }
  },235);
},{passive:true});
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduce.matches)return;
  pointerX=clamp(e.clientX/w-.5,-.5,.5);pointerY=clamp(e.clientY/h-.5,-.5,.5);requestDraw()
},{passive:true});
document.addEventListener('visibilitychange',requestDraw);
reduce.addEventListener('change',()=>{orbital=0;resize()});
menu.addEventListener('click',()=>toggleMenu(!main.classList.contains('open')));
lamp.addEventListener('click',()=>{
  light=!light;document.body.classList.toggle('light',light);
  lamp.setAttribute('aria-pressed',String(light));lamp.title=light?'Switch to night':'Switch to daylight';lamp.setAttribute('aria-label',lamp.title);requestDraw();
});
document.addEventListener('click',e=>{
  if(!e.target.closest('header'))toggleMenu(false);
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const id=a.getAttribute('href').slice(1);
  if(ids.includes(id)){e.preventDefault();if(drawer.open)drawer.close();go(id)}
});
document.addEventListener('keydown',e=>{
  if(drawer.open)return;
  if(e.key==='Escape'){toggleMenu(false);return}
  if(e.target.matches('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))interrupt();
  if(['PageDown','PageUp','ArrowDown','ArrowUp'].includes(e.key)&&active<11){
    e.preventDefault();go(ids[clamp(active+(['PageDown','ArrowDown'].includes(e.key)?1:-1),0,11)]);
  }
});
$('.playing').addEventListener('click',e=>{
  const el=e.currentTarget;el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));
});
const aliases={timeline:'experience',work:'projects',journey:'experience',intro:'home'};
function byHash(){let id=location.hash.slice(1)||'home';go(aliases[id]||id,false,true)}
history.scrollRestoration='manual';
addEventListener('popstate',byHash);
resize();
if(location.hash)byHash();
addEventListener('load',()=>{resize();if(location.hash&&scrollY<5)byHash()},{once:true});


const gallery=[
  [2,'Home and quick actions'],[14,'Market overview'],[5,'Watchlist'],[8,'Prediction pipeline'],
  [9,'Forecast summary'],[10,'Price history'],[11,'Trading volume'],[17,'Company comparisons'],[7,'Finance assistant']
];
const projects=[
 ['Smart Stock Predictor','Machine learning · Flutter · FastAPI',
  'I trained a Random Forest on price history and technical indicators, then paired it with financial headlines scored by FinBERT and VADER. A FastAPI service delivers the results to a 17-screen Flutter app with Firebase authentication.',
  '<p>I built the dashboard to show the forecast alongside its inputs. The app is a research prototype.</p><div class="gallery"><button aria-label="Previous screenshot" data-shift="-1">‹</button><img src="assets/stockprediction-2.jpeg" alt="Home and quick actions"><button aria-label="Next screenshot" data-shift="1">›</button></div><span class="shotlabel" aria-live="polite">1 / 9 · Home and quick actions</span><p><a href="https://github.com/Omerabdurrehman/Market-Pulse-ML-Powered-Stock-Prediction-and-Financial-News-Analysis" target="_blank" rel="noopener">Earlier Market Pulse project on GitHub</a></p>'],
 ['Waste Detection','Computer vision · YOLOv8',
  'I trained an object detector to locate common types of waste. I used a Colab GPU, inspected errors by class and tested the detector on images it had never seen.',
  '<p>The model reached 85.6% mean average precision at a 0.5 overlap threshold and 66.5% averaged across thresholds from 0.5 to 0.95.</p>'],
 ['Portfolio-Pilot','Python · Ollama · Local language models',
  'I built a workflow that takes technical project notes and drafts README files, portfolio entries and LinkedIn posts. Separate steps extract project facts, write the drafts and check the output. Ollama runs the language model locally.'],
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
    ['In the app','Making the forecast inspectable','I put the forecast beside historical prices and a summary of the model inputs. <a href="#projects">Explore the app</a>']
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
  ink.style.display=viewer&&!reduce.matches?'none':'block';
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
function openPanel(name){
  $('#drawerTitle').textContent=titles[name];
  if(name==='work'){
    shot=0;
    details.innerHTML=projects.map(([title,sub,txt,extra],i)=>'<details '+(i?'':'open')+'><summary><span><small>'+sub+'</small>'+title+'</span></summary><p>'+txt+'</p>'+(extra||'')+'</details>').join('');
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
  }else details.innerHTML=sections[name].map(([sub,title,txt])=>'<section><small>'+sub+'</small><h3>'+title+'</h3><p>'+txt+'</p></section>').join('');
  drawer.classList.toggle('letter',name==='letter');drawer.showModal();drawer.scrollTop=0;if(name==='letter')paperText(draft.body||'');
}
for(const el of $$('[data-open]'))el.addEventListener('click',()=>openPanel(el.dataset.open));
$('#close').onclick=()=>drawer.close();
drawer.addEventListener('click',e=>{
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
  if(!$('.gallery')||!$('details').open)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nextShot(e.key==='ArrowRight'?1:-1)}
});
let startTouch=0;
drawer.addEventListener('touchstart',e=>{startTouch=e.touches[0].clientX},{passive:true});
drawer.addEventListener('touchend',e=>{
  const diff=e.changedTouches[0].clientX-startTouch;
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
})();
