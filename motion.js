'use strict';
window.startJourney=function({$, $$, clamp,smooth,reduce,narrow,planets,requestDraw,openPanel,sectionsOnPage,framing,pan}){
  const root=document.documentElement,orbit=$('#orbit'),drawer=$('#drawer'),dust=$('#stardust'),ctx=dust.getContext('2d');
  const lens=$('#lens'),panArea=$('#panArea'),inspect=$('#inspect'),study=$('#study');
  const stages=[$('#homeStage'),$('#whyStage'),$('#workStage')],stars=$$('.constellation a');
  let width,height,tops,prevScene='',previousY=null,pointerX=0,pointerY=0,px=0,py=0,activeSpot=null;
  const light=()=>root.dataset.theme==='light';
  function theme(day){
    $('[data-orbit=sun]').textContent=day?'Night view':'Daylight';
    $('[data-pin=lamp]').setAttribute('aria-label',day?'Switch to evening light':'Turn on daylight');
  }
  theme(light());
  // A tour is opt-in. Wheel, touch or keyboard navigation immediately hands
  // scrolling back to the visitor. No idle timer changes their reading position.
  const controls=$('#tour'),play=$('[data-tour=pause]');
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
    inTransit=!!(playing&&journeyLength);controls.style.setProperty('--pct','0%');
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
    controls.style.setProperty('--pct',clamp(elapsed/(journeyLength+2650))*100+'%');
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
    panArea.hidden=!showPins||!mobile;
    inspect.hidden=!(i&&dist<.18&&loaded);
    if(!inspect.hidden&&activeSpot!==i){
      activeSpot=i;inspect.lastElementChild.textContent=spots[i][0];inspect.dataset.n=i;
    }
    const drift=mobile||reduce.matches?0:1;
    if(!live){
      const [x,y]=pointer(p);
      const zoom=reduce.matches?1:1+Math.pow(dist,1.7)*.51+drift*.026;
      lens.style.transform='translate3d('+(-x*13*drift)+'px,'+(-y*7*drift)+'px,0) scale('+zoom+')';
      lens.style.transformOrigin=i?'66% 43%':'50% 50%';
    }else lens.style.transform='none';
  }
  function pointer(p){
    const k=reduce.matches||narrow.matches||drawer.open||orbit.open?0:1;
    px+=((pointerX*k)-px)*.095;py+=((pointerY*k)-py)*.095;
    if(Math.abs(pointerX*k-px)+Math.abs(pointerY*k-py)>.006)requestDraw();
    return [px,py];
  }
  addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    pointerX=(e.clientX/width-.5)*2;pointerY=(.5-e.clientY/height)*2;
    if(scrollY<height){
      stages[0].style.setProperty('--dx',pointerX*10+'px');stages[0].style.setProperty('--dy',pointerY*-6+'px');
    }else if(scrollY>tops[3]-height&&scrollY<tops[10])requestDraw();
  },{passive:true});


  // Particle bursts run for a bounded time. No background canvas loop at rest.
  let burstId=0;
  function burst(cx,cy,count=700,ms=1050,flare=false){
    if(reduce.matches||document.hidden)return;
    cancelAnimationFrame(burstId);
    const w=innerWidth,h=innerHeight,unit=Math.min(1.25,devicePixelRatio);
    dust.width=w*unit;dust.height=h*unit;ctx.setTransform(unit,0,0,unit,0,0);
    const start=performance.now(),dim=Math.hypot(w,h),day=light();
    const dots=Array.from({length:Math.round(count*(w<720?.62:1))},()=>[Math.random()*6.283,Math.random()**.75,.3+Math.random()*1.65,.05+Math.random()*.84]);
    const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,dim*(flare?.7:.32));
    glow.addColorStop(0,day?'#fff':'#fffad4');glow.addColorStop(.24,flare?'#ffb544de':'#ffc55864');glow.addColorStop(1,'#ff9d2000');
    const size=count<=300?150:dim*.75;
    function run(time){
      const f=clamp((time-start)/ms),intensity=Math.sin(Math.PI*f)**1.7;
      ctx.clearRect(0,0,w,h);
      if(f>=1)return;
      ctx.globalAlpha=intensity*(flare?.78:.54);
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.lineCap='round';ctx.strokeStyle=day&&!flare?'#175090':'#ffe6a5';
      for(const [a,r,s,opacity] of dots){
        const theta=a+(1-f)*(1.36-r),vx=Math.cos(theta),vy=Math.sin(theta)*.74;
        const len=(.09+f*f*1.32)*r*size,tail=1+(f**2)*r*s*(count>300?25:6);
        ctx.beginPath();ctx.moveTo(cx+vx*len,cy+vy*len);
        ctx.lineTo(cx+vx*(len+tail),cy+vy*(len+tail));
        ctx.globalAlpha=opacity*intensity;ctx.lineWidth=s;ctx.stroke();
      }
      burstId=requestAnimationFrame(run)
    }
    burstId=requestAnimationFrame(run);
  }
  let sizes=[];
  function resize(w,h,positions){
    width=w;height=h;tops=positions;
    sizes=stages.map(el=>el.offsetHeight);
    previousY=null;
  }
  function transit(y,id){
    const staticView=reduce.matches;
    stages.forEach((el,i)=>{
      const h=sizes[i],screen=Math.min(h,height);
      const offset=y-tops[i],local=offset<0?offset:Math.max(0,offset-Math.max(0,h-height)),v=local/screen;
      if(staticView||Math.abs(v)>=1){
        el.style.transform='';el.style.opacity='';el.style.visibility='';
        el.style.removeProperty('--exit');el.classList.remove('passing');
        return;
      }
      // Keep the two adjacent scenes aligned through the cross-fade.
      const alpha=smooth(-.67,-.39,v),out=smooth(.06,.68,v);
      const zoom=1+(v<0?(1-alpha)*.075:out*(i===2?.52:.19));
      el.style.transform='translate3d(0,'+local+'px,0) scale('+zoom+')';
      el.style.opacity=alpha;
      el.style.visibility=alpha<.01?'hidden':'';
      el.style.setProperty('--exit',smooth(.12,.44,v));
      el.classList.toggle('passing',v<-.53||v>.47);
    });
    const r=clamp((tops[3]-y)/height);
    study.classList.toggle('passing',!staticView&&r>.5);
    study.style.opacity=staticView||!r||r>=1?'':1-smooth(.32,.67,r);
    study.style.transform=staticView||!r||r>=1?'':'translateY('+(-r*height)+'px) scale('+(1+.32*r)+')';
    if(previousY!==null&&Math.abs(y-previousY)<height*.65&&!staticView){
      for(let n=1;n<=3;n++){
        const point=tops[n]-Math.min(height,sizes[n-1])*.55;
        if((previousY<point&&point<=y)||(previousY>=point&&point>y)){
          burst(width*(n===3?.63:.5),height*(n===3?.42:.48),n===1?1280:n===2?420:650,n===3?960:1070,n===3);
        }
      }
    }
  }
  function draw(y,id){
    if(y!==previousY){
      if(y<tops[3]+height||previousY===null||previousY<tops[3]+height){
        transit(y,id);
        for(let n=0;n<3;n++){
          sectionsOnPage[n].classList.toggle('present',y>tops[n]-height*.68&&y<tops[n+1]-height*.27);
        }
      }
      previousY=y;
    }
    if(prevScene!==id){
      const el=document.getElementById(id);
      sectionsOnPage.slice(3).forEach(s=>s.classList.toggle('present',s===el));
      prevScene=id;
    }
  }
  $('#homeStage').addEventListener('pointerdown',e=>{
    if(e.target.id==='earth')burst(e.clientX,e.clientY,88,570);
  });
  const motionChange=()=>{previousY=null;requestDraw()};
  reduce.addEventListener('change',motionChange);
  if(scrollY<10&&!location.hash&&!reduce.matches)burst(innerWidth*.5,innerHeight*.48,1050,1130);
  return {draw,resize,desk,pointer,reader,turn,theme};
};
