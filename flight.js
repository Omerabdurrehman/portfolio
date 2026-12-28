'use strict';
// One stationary viewport. Marker positions are real document anchors so wheel,
// touch, keyboard, scroll restoration and links use the same coordinate system.
window.startFlight=function({$,$$,clamp,smooth,reduce,stops,sectionsOnPage,narrow,requestDraw}){
  const film=$('#film'),space=$('.space'),earth=$('.earthView'),starfield=$('.space .stars');
  const header=$('header'),skip=$('#skipRoom'),intro=$('#intro'),why=$('#whyStage');
  const field=$('#fields'),fields=$('#fields img'),town=$('#town'),street=$('.street'),warm=$('#flash'),windowLink=$('.lit');
  const office=$('#office'),desk=$('.deskbar'),ticker=$('.counter'),stepper=$('.stepper');
  const stars=$$('.constellation a'),path=$('#trajectory'),screens=$$('[data-frame]');
  const floor=sectionsOnPage.slice(6,18),chapters=$$('.cue').map(el=>+el.dataset.t);
  let width,height,tops,step,previous=-2,roomIndex=-2;
  function resize(w,h,positions){
    width=w;height=h;tops=positions;step=(tops[6]-tops[0])/7;
    for(const plate of [fields,street]){
      const w0=Math.max(width,height*16/9);
      plate.style.width=w0+'px';plate.style.height=w0*9/16+'px';
    }
    previous=-2;
  }
  const mix=(a,b,v)=>a+(b-a)*v;
  const number=n=>Math.round(n*10000)/10000;
  const trans=(el,x,y,s=1)=>{el.style.transform='translate3d('+number(x)+'px,'+number(y)+'px,0) scale('+number(s)+')'};
  // Avoid writes to inactive subtrees. Keep their paint surfaces out of
  // compositing while offscreen and their controls out of keyboard focus.
  function show(el,amount,interactive=true){
    const value=amount<.001?0:number(amount);
    if(el._alpha!==value){
      if(Boolean(el._alpha)!==Boolean(value)||el._alpha===undefined)el.style.visibility=value?'visible':'hidden';
      el.style.opacity=value;el._alpha=value;
    }
    const inactive=!interactive||value===0;
    if(el.inert!==inactive)el.inert=inactive;
    return !!value;
  }
  function picture(el,u,v,scale,alignment=.5){
    const sw=Math.max(width,height*16/9)*scale,sh=sw*9/16;
    const x=clamp(width*alignment-u*sw,width-sw,0),y=clamp(height*.5-v*sh,height-sh,0);
    trans(el,x,y,scale);
    return [x+.852*sw,y+.525*sh];
  }
  // Rasterise the two curved star streams once. No particle simulation
  // or pixel reads on the scroll path, even when reversing direction.
  const warp=$('#warp');
  function starStreams(){
    if(reduce.matches)return;
    const c=warp.getContext('2d');
    if(!c)return;
    const palette=['#ffe494','#fff4d2','#fff','#f6c375'];
    for(let i=0;i<8900;i++){
      const s=i%2?1:-1,r=Math.random(),tail=Math.random()-.5;
      const x=600+s*((50+566*r)+tail*72);
      const y=365+(Math.sin(3.4*r+1.9*s)*46+tail*(98+550*r))*(.16+r);
      const size=.42+Math.random()**4*2.2;
      c.fillStyle=palette[(Math.random()*4)|0];c.globalAlpha=.24+Math.random()*.74;
      c.fillRect(x,y,size*(1+r),size);
    }
  }
  if(window.requestIdleCallback)requestIdleCallback(starStreams,{timeout:850});
  else setTimeout(starStreams,200);
  function opening(t){
    const soft=reduce.matches;
    const down=smooth(.05,.93,t)-smooth(1.82,2.54,t), dive=smooth(1.8,3.57,t);
    if(show(space,1-smooth(2.96,3.52,t),t<.62)){
      const shift=soft?0:height*(.62*down-.12*dive);
      trans(earth,0,shift,soft?1:1+.082*down+1.4*dive);
      trans(starfield,0,down*55,1+.14*down);
    }
    const tunnel=smooth(1.72,2.03,t)*(1-smooth(2.03,2.42,t));
    if(show(warp,soft?0:tunnel,false)){
      const z=smooth(1.64,2.52,t);
      warp.style.transform='scale('+number(.58+1.82*z)+') rotate('+number(-13+z*26)+'deg)';
    }
    // Both the text and the illuminated path progress with the same playhead.
    if(show(intro,1-smooth(.03,.73,t),t<.47)){
      trans(intro,0,soft?0:-height*.087*smooth(0,.7,t),soft?1:1+.072*smooth(0,.7,t));
    }
    if(show(why,smooth(.44,.86,t)*(1-smooth(1.84,2.13,t)),t>.61&&t<2.07)){
      const trace=soft?1:smooth(.63,1.63,t);
      path.style.strokeDashoffset=1-trace;
      for(let i=0;i<stars.length;i++){
        const f=smooth(.48+i*.211,.86+i*.211,t);
        show(stars[i],soft?1:f,f>.32||soft);
        if(!soft)stars[i].style.translate='0 '+number(16*(1-f))+'px';
      }
      trans(why,0,soft?0:24*(1-smooth(.43,.93,t))-18*smooth(1.86,2.3,t));
    }
    // Tight overlap between copy layers leaves the view unobstructed
    // for the descent while keeping the background continuous.
    const active=[[2.13,2.41,2.89,3.14],[3.14,3.42,3.99,4.15],[4.15,4.42,4.99,5.16],[5.16,5.4,5.85,6.22]];
    for(let i=0;i<active.length;i++){
      const el=screens[i+2],[a,b,c,d]=active[i];
      const enter=smooth(a,b,t),exit=smooth(c,d,t);
      if(show(el,enter*(1-exit),enter>.45&&exit<.56)&&!soft){
        trans(el,0,(1-enter)*24-exit*23);
      }else if(soft)el.style.transform='';
    }
    if(show(field,smooth(2.87,3.48,t)*(1-smooth(4.15,4.78,t)),false)){
      const approach=soft?.27:clamp((t-2.9)/1.77);
      picture(fields,.55+.22*approach,.46+.18*approach,1+1.4*approach**2);
    }
    if(show(town,smooth(3.98,4.56,t)*(1-smooth(6.17,6.64,t)),false)){
      const center=smooth(4.45,5.94,t);
      const zoom=soft?1.35:1.01+.34*center+.41*smooth(5.16,6.15,t)+5.9*smooth(5.79,6.68,t)**2;
      const [x,y]=picture(street,mix(.62,.852,center),.525,zoom,mix(.55,.5,smooth(5.64,6.53,t)));
      windowLink.style.left=x+'px';windowLink.style.top=y+'px';
    }
    const glow=smooth(5.81,6.39,t)*(1-smooth(6.39,6.97,t));
    show(warm,glow*(soft?.12:.96),false);
    show(skip,1-smooth(5.83,6.35,t),t<6.15);
  }
  function room(t,rest){
    const v=clamp((t-7)/1.26,0,stops.length-1);
    const index=Math.round(v),segment=Math.floor(v),frac=v-segment;
    const camera=reduce.matches?index:segment+frac*.13+.87*smooth(0,1,frac);
    if(roomIndex!==index){
      roomIndex=index;
      ticker.lastElementChild.textContent=String(index).padStart(2,'0')+' / 11';
      stepper.firstElementChild.href='#'+floor[Math.max(0,index-1)].id;
      stepper.lastElementChild.href=index===11?'#talk':'#'+floor[index+1].id;
    }
    for(let i=0;i<stops.length;i++){
      const d=i-v,alpha=i!==index?0:reduce.matches?1:1-.88*smooth(.23,.5,Math.abs(d))*(1-rest);
      if(show(stops[i],alpha,index===i)){
        trans(stops[i],0,reduce.matches?0:d*28*(1-rest));
      }
    }
    show(desk,index===0?1-smooth(.18,.5,v)*(1-rest):0,index===0);
    show(ticker,index===0?0:Math.max(rest,smooth(.43,.65,v)),index!==0);
    show(stepper,index===0?0:Math.max(rest,smooth(.43,.65,v)),index!==0);
    return camera;
  }
  function draw(y,raw,rest){
    if(!tops||!step)return {id:'home',camera:null};
    const t=clamp((y-tops[0])/step,0,23);
    let nearest=0;
    for(let i=1;i<chapters.length;i++)if(t>=(chapters[i-1]+chapters[i])*.5)nearest=i;
    let id=sectionsOnPage[nearest].id,camera=null;
    if(raw>=tops[18]-height*.45){
      id=raw>=tops[20]-height*.45?'about':raw>=tops[19]-height*.45?'socials':'talk';
    }
    if(previous!==t){
      if(t<=7.06||previous<7.06)opening(t);
      const a=smooth(6.16,6.72,t);
      show(office,a,t>6.5);
      if(a)trans(office,0,0,reduce.matches?1:1+.14*(1-smooth(6.22,7.11,t)));
      previous=t;
    }
    if(t>6.15&&raw<tops[18])camera=room(t,rest);
    const passive=raw>=tops[18]+height*.06;
    if(film.inert!==passive)film.inert=passive;
    header.classList.toggle('inner',t>6.37);
    return {id,camera};
  }

  const lamp=$('#lighting'),cord=$('.cord'),sound=$('#sound');
  let held=null;
  lamp.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    held=e.clientY;
    lamp.setPointerCapture(e.pointerId);
    lamp.classList.add('held');
  });
  lamp.addEventListener('pointermove',e=>{
    if(held===null||!e.isPrimary)return;
    const length=clamp((e.clientY-held)*.73,0,83);
    cord.style.translate='0 '+length+'px';
  });
  function release(){
    held=null;lamp.classList.remove('held');cord.style.translate='';
  }
  lamp.addEventListener('lostpointercapture',release);
  lamp.addEventListener('pointercancel',release);
  lamp.addEventListener('click',()=>{
    lamp.classList.add('pulled');
    if(!reduce.matches)cord.animate([{transform:'rotate(0deg)'},{transform:'rotate(7deg)'},{transform:'rotate(-4deg)'},{transform:'rotate(2deg)'},{transform:'rotate(0deg)'}],{duration:850,easing:'ease-out'});
  });
  const ambience=new Audio();
  ambience.loop=true;ambience.preload='none';ambience.src='assets/sky.mp3';ambience.volume=.42;
  let enabled=false;
  function listen(){
    sound.setAttribute('aria-pressed',String(enabled));
    sound.title=enabled?'Mute ambient sound':'Turn on ambient sound';
    if(!enabled||document.hidden)ambience.pause();
    else ambience.play().catch(e=>{if(e.name!=='AbortError'){enabled=false;listen()}});
  }
  sound.onclick=()=>{enabled=!enabled;listen()};
  document.addEventListener('visibilitychange',()=>{if(enabled)listen()});
  const zone='Asia/Karachi',clock=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'});
  const now=()=>{$('#teaClock').textContent=clock.format(new Date())};
  now();setInterval(now,30000);
  function meeting(panel,next){
    panel.innerHTML='<form id="meetingForm"><p>Suggest a time for a video call. You’ll review the request before sending it in your email app.</p><label>Your local date and time<input required type="datetime-local" name="time"></label><p role="status"></p><button type="submit" class="pill solid">Draft meeting request ↗</button></form>';
    const form=$('#meetingForm'),input=form.elements.time,hint=$('[role=status]',form);
    input.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
    function updateTime(){
      const date=new Date(input.value),valid=Number.isFinite(+date)&&date>Date.now();
      if(!valid){
        hint.textContent=input.value?'Choose a time in the future.':'My local time in Bahawalpur is '+clock.format(new Date())+'.';
        return '';
      }
      const when=date.toLocaleString('en-GB',{timeZone:zone,dateStyle:'full',timeStyle:'short'})+' (Pakistan time)';
      hint.textContent=when;
      return 'on '+when;
    }
    updateTime();input.oninput=updateTime;
    form.onsubmit=e=>{e.preventDefault();const time=updateTime();if(time)next(time)};
  }
  return {resize,draw,meeting};
};
