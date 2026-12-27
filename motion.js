'use strict';
window.startJourney=function({$, $$, clamp,smooth,reduce,narrow,planets,requestDraw,openPanel,sectionsOnPage,framing,pan}){
  const root=document.documentElement,orbit=$('#orbit'),drawer=$('#drawer'),dust=$('#stardust'),ctx=dust.getContext('2d');
  const lens=$('#lens'),panArea=$('#panArea'),inspect=$('#inspect');
  const hero=$('.hero'),sky=$('#homeStage .stars'),stars=$$('.constellation a');
  let width,height,tops,previousY=null,pointerX=0,pointerY=0,px=0,py=0,activeSpot=null;
  const light=()=>root.dataset.theme==='light';
  function theme(day){
    $('[data-orbit=sun]').textContent=day?'Night view':'Daylight';
    $('[data-pin=lamp]').setAttribute('aria-label',day?'Switch to evening light':'Turn on daylight');
  }
  theme(light());
  // A tour is opt-in. Wheel, touch or keyboard navigation immediately hands
  // scrolling back to the visitor. No idle timer changes their reading position.
  const controls=$('#tour'),progress=$('#tour i'),play=$('[data-tour=pause]');
  const names=['Home','Why me?','AI projects','Studio','CV','Projects','Research','Experience','Skills','Contact','About'];
  let inTransit=false,playing=false,index=0,tourFrame=0,startTime=0,origin=0,journeyLength=0,elapsed=0;
  function endTour(){
    cancelAnimationFrame(tourFrame);playing=false;controls.hidden=true;root.classList.remove('touring');
  }
  function togglePlay(on){
    playing=on;play.setAttribute('aria-label',on?'Pause tour':'Resume tour');play.textContent=on?'Ⅱ':'▶';
    if(on){startTime=performance.now()-elapsed;tourFrame=requestAnimationFrame(advance)}
    else cancelAnimationFrame(tourFrame)
  }
  function visit(n){
    if(n>=names.length){endTour();return}
    index=Math.max(0,n);
    $('.tourState').textContent=String(index+1).padStart(2,'0')+' / 11  ·  '+names[index];
    origin=scrollY;elapsed=0;
    journeyLength=reduce.matches||Math.abs(origin-tops[index])<5?0:1350;
    inTransit=!!(playing&&journeyLength);progress.style.transform='scaleX(0)';
    startTime=performance.now();
    if(!inTransit){window.scrollTo({top:tops[index],behavior:'instant'});journeyLength=0}
  }
  function advance(now){
    if(!playing)return;
    elapsed=now-startTime;
    if(inTransit){
      if(elapsed>=journeyLength)inTransit=false;
      const f=smooth(0,1,elapsed/journeyLength);
      window.scrollTo({top:origin+(tops[index]-origin)*f,behavior:'instant'});
    }
    progress.style.transform='scaleX('+clamp(elapsed/(journeyLength+2650))+')';
    if(elapsed>journeyLength+2650)visit(index+1);
    if(playing)tourFrame=requestAnimationFrame(advance);
  }
  $('#playTour').onclick=()=>{endTour();root.classList.add('touring');controls.hidden=false;visit(0);togglePlay(true)};
  controls.onclick=e=>{
    const action=e.target.closest('[data-tour]')?.dataset.tour;
    if(action==='pause')togglePlay(!playing);
    if(action==='prev'||action==='next')visit(index+(action==='prev'?-1:1));
    if(action==='stop')endTour();
  };
  function cancel(e){
    if(controls.hidden)return;
    if(e.type==='wheel'||e.type==='touchmove'){endTour();return}
    if(controls.contains(e.target))return;
    // Freeze on press, then dismiss after the intended target receives the tap.
    if(e.type==='pointerdown'){if(playing)togglePlay(false)}
    else endTour();
  }
  for(const type of ['pointerdown','click','wheel','touchmove'])addEventListener(type,cancel,{passive:true,capture:true});
  addEventListener('keydown',e=>{
    if(!controls.hidden&&['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Tab'].includes(e.key))endTour();
    if(!controls.hidden&&e.key===' '&&!e.target.closest('button')){e.preventDefault();togglePlay(!playing)}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)togglePlay(false)});
  // Project navigation in orbit uses the same geographic projection as the hero.
  let clock=0;
  const spin=$('[data-orbit=spin]');
  function syncSpin(){spin.textContent=planets?.rotating()?'Pause rotation':'Start rotation'}
  function time(){ $('#clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date())}
  $('#spinHint').onclick=()=>{
    if(!planets||orbit.open)return;
    endTour();orbit.showModal();planets.show(planets.atlas);planets.locate();
    syncSpin();time();clock=setInterval(time,1000);
  };
  spin.onclick=()=>{planets.spin(!planets.rotating());syncSpin()};
  $('[data-orbit=locate]').onclick=()=>{planets.spin(false);planets.locate();syncSpin()};
  $('[data-orbit=sun]').onclick=()=>$('#lighting').click();
  $('[data-orbit=exit]').onclick=()=>orbit.close();
  $('#cityPin').onclick=()=>{orbit.close();location.hash='about'};
  orbit.onclose=()=>{clearInterval(clock);requestDraw()};
  $('[data-pin=lamp]').onclick=()=>$('#lighting').click();
  $('[data-pin=kite]').dataset.lab='0';
  function lab(i){
    endTour();if(orbit.open)orbit.close();if(drawer.open)drawer.close();
    window.openLab(i,selected=>openPanel('work',selected));
  }
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-lab]');
    if(trigger){e.preventDefault();lab(Number(trigger.dataset.lab))}
  });
  // Research pages, role timeline and skill index share a keyboard/swipe reader.
  let book=[],page=0,kind;
  function reader(type,idx,data){
    book=data;kind=type;page=idx;
    const links=data.map(([sub,title],i)=>{
      const label=type==='jobs'?title.split(' · ').pop().replace('Punjab Information Technology Board',title.startsWith('Flutter')?'PITB · Flutter':'PITB · AI').replace('BSc Computer Systems Engineering','Degree'):type==='paper'?String(i+1).padStart(2,'0'):sub;
      return '<button data-reader="'+i+'">'+label+'</button>';
    }).join('');
    $('#drawerContent').innerHTML='<div class="reader"><div class="chapters">'+links+'</div><article></article><div class="flipPages"><button data-reader="prev">← Back</button><span></span><button data-reader="next">Next →</button></div></div>';
    turn(idx);
  }
  function turn(direction){
    const prev=page;
    page=clamp(direction==='prev'?page-1:direction==='next'?page+1:Number(direction),0,book.length-1);
    const [category,title,body]=book[page];
    const paper=$('.reader article');
    const demo=kind==='stack'?[0,1,2][page]:kind==='paper'?0:undefined;
    paper.innerHTML='<small>'+category+'</small><h3>'+title+'</h3><p>'+body+'</p>'+(demo===undefined?'':'<button class="trySmall" data-lab="'+demo+'">Try the '+['forecasting','vision','language'][demo]+' demo ↗</button>');
    $$('.chapters button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===page)));
    $('.flipPages span').textContent=(page+1)+' / '+book.length;
    $('[data-reader=prev]').disabled=page===0;$('[data-reader=next]').disabled=page===book.length-1;
    if(!reduce.matches)paper.animate([{opacity:.18,transform:'perspective(900px) rotateY('+(page<prev?-23:23)+'deg) translateX('+(page<prev?-19:19)+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.18,.68,.22,1)'});
  }
  $$('.tape span').forEach((token,i)=>{
    const btn=document.createElement('button');btn.textContent=token.textContent;btn.onclick=()=>openPanel('stack',[0,1,3,1,2,2][i]);token.replaceWith(btn);
  });
  const choices=[
    ['I turn price histories and financial headlines into features a model can use. Try switching the news signal on and off.','Test the inputs',()=>lab(0)],
    ['Can a model predict tomorrow’s close? I train on earlier days and test one trading day at a time.','Run a forecast',()=>lab(0)],
    ['I trained YOLOv8 to find waste in images. Try aligning a detection with the object it should cover.','Match an object',()=>lab(1)],
    ['FinBERT and VADER score the tone of financial news in my research. Try a small classifier on a headline of your own.','Test a headline',()=>lab(2)],
    ['I presented Smart Stock Predictor at IEEE ICES&T 2026. A follow-up study tested the effect of changing the prediction target.','Open the notebook',()=>openPanel('paper')]
  ];
  const caption=$('#why .caption'),action=$('#why .next');
  stars.forEach((s,i)=>{
    s.addEventListener('click',e=>{
      e.preventDefault();
      stars.forEach((a,n)=>a.classList.toggle('selected',n===i));
      caption.textContent=choices[i][0];action.innerHTML=choices[i][1]+' <span aria-hidden="true">↗</span>';
      action.onclick=ev=>{ev.preventDefault();choices[i][2]()};
      if(!reduce.matches)caption.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:360});
      const b=$('i',s).getBoundingClientRect();burst(b.x,b.y,280,360);
    });
  });
  const card=$('.playing');
  card.onpointermove=e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    const b=card.getBoundingClientRect();
    card.style.transform='perspective(950px) rotateX('+((.5-(e.clientY-b.y)/b.height)*13)+'deg) rotateY('+(((e.clientX-b.x)/b.width-.5)*15)+'deg)';
    card.style.setProperty('--glint',((e.clientX-b.x)/b.width*100)+'%')
  };
  card.onpointerleave=()=>card.style.transform='';
  let roomPan=.6,drag=null;
  const arrows=$$('[data-pan]');
  function slide(x){
    roomPan=pan(x);
    arrows[0].disabled=roomPan<=.01;arrows[1].disabled=roomPan>=.99;
  }
  panArea.onpointerdown=e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,from:roomPan};panArea.setPointerCapture(e.pointerId)
  };
  panArea.onpointermove=e=>{if(drag)slide(drag.from+(drag.x-e.clientX)/Math.max(1,framing().sw-width))};
  panArea.onpointerup=panArea.onlostpointercapture=panArea.onpointercancel=()=>{drag=null};
  arrows.forEach(b=>b.onclick=()=>slide(roomPan+Number(b.dataset.pan)*.40));
  const spots=[null,['View CV',()=>$('#cv .textlink').click()],['Open AI lab',()=>lab(0)],['Open notebook',()=>openPanel('paper')],['View timeline',()=>openPanel('jobs')],['Browse skills',()=>openPanel('stack')],['Type a message',()=>openPanel('letter')]];
  inspect.onclick=()=>spots[activeSpot]?.[1]();
  function desk(p,live,showPins,loaded){
    const i=Math.round(p),dist=Math.abs(p-i);
    const mobile=narrow.matches;
    const canPan=showPins&&mobile,canInspect=!!(i&&dist<.18&&loaded);
    if(panArea.hidden===canPan)panArea.hidden=!canPan;
    if(inspect.hidden===canInspect)inspect.hidden=!canInspect;
    if(!inspect.hidden&&activeSpot!==i){
      activeSpot=i;inspect.lastElementChild.textContent=spots[i][0];inspect.dataset.n=i;
    }
    const drift=mobile||reduce.matches?0:1;
    if(!live){
      const [x,y]=pointer();
      const zoom=reduce.matches?1:1+Math.sin(Math.PI*dist)**2*.096+drift*.032;
      lens.style.transform='translate3d('+(-x*13*drift)+'px,'+(-y*7*drift)+'px,0) scale('+zoom+')';
      lens.style.transformOrigin='60% 46%';
    }else if(lens.style.transform)lens.style.transform='';
  }
  function pointer(){
    const k=reduce.matches||narrow.matches||drawer.open||orbit.open?0:1;
    px+=((pointerX*k)-px)*.095;py+=((pointerY*k)-py)*.095;
    if(Math.abs(pointerX*k-px)+Math.abs(pointerY*k-py)>.006)requestDraw();
    return [px,py];
  }
  addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    pointerX=(e.clientX/width-.5)*2;pointerY=(.5-e.clientY/height)*2;
    if(scrollY<height){
      for(const el of [hero,sky]){
        el.style.setProperty('--dx',pointerX*10+'px');el.style.setProperty('--dy',pointerY*-6+'px');
      }
    }else if(scrollY>tops[3]-height&&scrollY<tops[10])requestDraw();
  },{passive:true});


  // One texture for all bursts. Once painted, the compositor only changes
  // its position, opacity, scale and rotation, even during a fast reversal.
  let sparkle;
  function paintStars(){
    if(dust.width===1024||!ctx||reduce.matches)return;
    dust.width=dust.height=1024;
    const glow=ctx.createRadialGradient(512,512,0,512,512,484);
    glow.addColorStop(0,'#fff6bd9e');glow.addColorStop(.28,'#ffa82244');glow.addColorStop(1,'#ff9d2000');
    ctx.fillStyle=glow;ctx.fillRect(0,0,1024,1024);
    ctx.lineCap='round';ctx.strokeStyle='#ffe4a0';
    for(let n=0;n<1280;n++){
      const a=Math.random()*Math.PI*2,x=Math.cos(a),y=Math.sin(a),r=5+Math.random()**.72*473;
      const tail=r*Math.random()*.055+1;
      ctx.globalAlpha=.14+Math.random()*.82;ctx.lineWidth=.45+Math.random()*1.24;
      ctx.beginPath();ctx.moveTo(512+x*r,512+y*r);ctx.lineTo(512+x*(r+tail),512+y*(r+tail));ctx.stroke();
    }
  }
  function burst(cx,cy,count=700,ms=1050,flare=false){
    if(reduce.matches||document.hidden||!ctx)return;
    paintStars();
    sparkle?.cancel();
    const small=count<=300,dim=small?340:Math.min(2048,Math.hypot(width||innerWidth,height||innerHeight));
    dust.style.width=dust.style.height=dim+'px';
    const position='translate3d('+(cx-dim/2)+'px,'+(cy-dim/2)+'px,0) ';
    sparkle=dust.animate([
      {transform:position+'scale(.08) rotate(-23deg)',opacity:0},
      {transform:position+'scale(.64) rotate(-7deg)',opacity:small?.95:flare?.75:.51,offset:.42},
      {transform:position+'scale(1.62) rotate(12deg)',opacity:0}
    ],{duration:ms,easing:'cubic-bezier(.26,.5,.5,1)'});
  }
  // Start each reveal when its content enters the viewport. Keep it visible
  // on reverse scrolls so a change of direction never restarts the animation.
  const revealTargets=[...sectionsOnPage,...$$('.constellation,.cases,#office .details')];
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      for(const {target,intersectionRatio} of entries)if(intersectionRatio>=.08){
        target.classList.add('present');reveal.unobserve(target);
      }
    },{threshold:.08});
    revealTargets.forEach(s=>reveal.observe(s));
  }else revealTargets.forEach(s=>s.classList.add('present'));
  function resize(w,h,positions){
    width=w;height=h;tops=positions;previousY=null;
  }
  function draw(y){
    if(y===previousY)return;
    if(previousY!==null&&Math.abs(y-previousY)<height*.65&&y<tops[3]+height&&!reduce.matches){
      for(let n=1;n<=3;n++){
        const point=tops[n]-height*.55;
        if((previousY<point&&point<=y)||(previousY>=point&&point>y)){
          burst(width*(n===3?.63:.5),height*(n===3?.42:.48),650,n===3?960:1070,n===3);
        }
      }
    }
    previousY=y;
  }
  $('#homeStage').addEventListener('pointerdown',e=>{
    if(e.target.id==='earth')burst(e.clientX,e.clientY,88,570);
  });
  if(scrollY<10&&!location.hash&&!reduce.matches)burst(innerWidth*.5,innerHeight*.48,1050,1130);
  else if(window.requestIdleCallback)requestIdleCallback(paintStars);
  return {draw,resize,desk,pointer,reader,turn,theme};
};
