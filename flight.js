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
  let width,height,tops,step,previous=-1,roomIndex=-1,soft,timeline;
  const tracks=[],effects=[];
  const lens=$('#lens');
  const mix=(a,b,v)=>a+(b-a)*v;
  const num=n=>Math.round(n*10000)/10000;
  const move=(x,y,s=1)=>'translate3d('+num(x)+'px,'+num(y)+'px,0) scale('+num(s)+')';
  const alpha=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
  const enable=(node,on)=>{if(node.inert===on)node.inert=!on};
  const track=(node,a,b,key)=>tracks.push({node,a,b,key,last:-1});

  // Define each curve once in units of actual document scroll distance.
  // The browser can sample transforms/opacity on the compositor between JS frames.
  function animate(node,a,b,key,n){
    const frames=[];
    for(let i=0;i<=n;i++)frames.push(key(mix(a,b,i/n)));
    const animation=node.animate(frames,{
      timeline,fill:'both',duration:'auto',
      rangeStart:(tops[0]+a*step)+'px',rangeEnd:(tops[0]+b*step)+'px'
    });
    if(animation.rangeEnd==='normal'){animation.cancel();throw Error('Timeline range unavailable')}
    return animation;
  }
  function resize(w,h,positions){
    const unit=(positions[6]-positions[0])/7;
    const refresh=w!==width||h!==height||unit!==step||soft!==reduce.matches||tops?.[0]!==positions[0];
    tops=positions;
    if(!refresh||!unit)return;
    width=w;height=h;step=unit;soft=reduce.matches;previous=-1;
    for(const plate of [fields,street]){
      const sw=Math.max(width,height*16/9);
      plate.style.width=sw+'px';plate.style.height=sw*9/16+'px';
    }
    for(const anim of effects)anim.cancel();
    effects.length=0;timeline=null;
    for(const item of tracks)item.last=-1;
    // Only animate the active foreground and backgrounds. Keep one identical
    // position-based renderer on browsers that lack scroll-linked animations.
    if(!soft&&window.ScrollTimeline&&window.Animation&&'rangeEnd' in Animation.prototype){
      try{
        timeline=new ScrollTimeline({source:document.scrollingElement,axis:'block'});
        for(const {node,a,b,key} of tracks){
          effects.push(animate(node,a,b,key,Math.max(14,Math.ceil((b-a)*22))));
        }
      }catch{
        for(const anim of effects)anim.cancel();
        effects.length=0;timeline=null;
      }
    }
    if(zoomAnimation){zoomAnimation.cancel();zoomAnimation=null}
    if(fadeAnimation){fadeAnimation.cancel();fadeAnimation=null}
    faded=null;
  }

  // Map an image coordinate to the centre of the frame without showing its edges.
  function picture(u,v,scale,alignment=.5){
    const sw=Math.max(width,height*16/9)*scale,sh=sw*9/16;
    const x=clamp(width*alignment-u*sw,width-sw,0),y=clamp(height*.5-v*sh,height-sh,0);
    return {transform:move(x,y,scale),x:x+.852*sw,y:y+.525*sh};
  }
  function streetAt(t){
    const center=smooth(4.45,5.94,t);
    const zoom=soft?1.35:1.01+.34*center+.41*smooth(5.16,6.15,t)+5.9*smooth(5.79,6.68,t)**2;
    return picture(mix(.62,.852,center),.525,zoom,mix(.55,.5,smooth(5.64,6.53,t)));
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
  const descent=t=>smooth(.05,.96,t)-smooth(1.79,2.57,t);
  track(space,2.96,3.52,t=>({opacity:1-smooth(2.96,3.52,t)}));
  track(earth,0,3.55,t=>{
    const down=descent(t),dive=smooth(1.8,3.57,t);
    return {transform:soft?'none':move(0,height*(.62*down-.12*dive),1+.082*down+1.4*dive)};
  });
  track(starfield,0,2.57,t=>({transform:soft?'none':move(0,descent(t)*55,1+.14*descent(t))}));
  track(intro,0,.73,t=>({
    opacity:1-smooth(.03,.73,t),
    transform:soft?'none':move(0,-height*.087*smooth(0,.7,t),1+.072*smooth(0,.7,t))
  }));
  track(warp,1.7,2.42,t=>{
    const z=smooth(1.64,2.52,t);
    return {opacity:soft?0:alpha(1.72,2.03,2.03,2.42,t),transform:'scale('+num(.58+1.82*z)+') rotate('+num(-13+z*26)+'deg)'};
  });
  track(why,.43,2.3,t=>({
    opacity:alpha(.44,.86,1.84,2.13,t),
    transform:soft?'none':move(0,24*(1-smooth(.43,.93,t))-18*smooth(1.86,2.3,t))
  }));
  stars.forEach((el,i)=>{
    const a=.48+i*.211;
    track(el,a,a+.38,t=>{
      const f=soft?1:smooth(a,a+.38,t);
      return {opacity:f,translate:'0 '+num(16*(1-f))+'px'};
    });
  });
  const captions=[[2.13,2.41,2.89,3.14],[3.14,3.42,3.99,4.15],[4.15,4.42,4.99,5.16],[5.16,5.4,5.85,6.22]];
  captions.forEach(([a,b,c,d],i)=>track(screens[i+2],a,d,t=>({
    opacity:alpha(a,b,c,d,t),transform:soft?'none':move(0,(1-smooth(a,b,t))*24-smooth(c,d,t)*23)
  })));
  track(field,2.87,4.78,t=>({opacity:alpha(2.87,3.48,4.15,4.78,t)}));
  track(fields,2.9,4.67,t=>{
    const approach=soft?.27:clamp((t-2.9)/1.77);
    return {transform:picture(.55+.22*approach,.46+.18*approach,1+1.4*approach**2).transform};
  });
  track(town,3.98,6.64,t=>({opacity:alpha(3.98,4.56,6.17,6.64,t)}));
  track(street,4.45,6.68,t=>({transform:streetAt(t).transform}));
  track(windowLink,5.06,6.25,t=>{
    const p=streetAt(t);
    return {transform:move(p.x,p.y)+' translate(-50%,-50%)'};
  });
  track(warm,5.81,6.97,t=>({opacity:alpha(5.81,6.39,6.39,6.97,t)*(soft?.12:.96)}));
  track(skip,5.83,6.35,t=>({opacity:1-smooth(5.83,6.35,t)}));
  track(office,6.16,7.11,t=>({
    opacity:smooth(6.16,6.72,t),
    transform:soft?'none':move(0,0,1+.14*(1-smooth(6.22,7.11,t)))
  }));
  track(desk,7.25,7.63,t=>({opacity:1-smooth(7.25,7.63,t)}));
  for(const node of [stepper,ticker])track(node,7.54,7.85,t=>({opacity:smooth(7.54,7.85,t)}));
  track($('#veil'),7,7.86,t=>({opacity:smooth(7,7.86,t)}));

  // Make compositor layers available ahead of fast flings. On the manual
  // path retire each layer once the camera has passed its visible interval.
  const layers=[[space,0,3.52],[intro,0,.73],[why,.43,2.2],[field,2.87,4.78],
    [town,3.98,6.64],[warm,5.81,6.97],[office,6.16,Infinity],
    ...captions.map(([a,,,b],i)=>[screens[i+2],a,b])];
  function opening(t){
    if(!timeline){
      for(const item of tracks){
        const time=clamp(t,item.a,item.b);
        if(time===item.last)continue;
        item.last=time;Object.assign(item.node.style,item.key(time));
      }
    }
    for(const [node,from,to] of layers){
      const visible=!!timeline||t>from-.42&&t<to+.42;
      if(node._shown!==visible){
        node._shown=visible;node.style.visibility=visible?'visible':'hidden';
      }
    }
    enable(space,t<.62);enable(intro,t<.47);enable(why,t>.61&&t<2.07);
    if(t<2.17){
      const trace=soft?1:smooth(.63,1.63,t);
      if(path._trace!==trace){path.style.strokeDashoffset=1-trace;path._trace=trace}
      for(let i=0;i<stars.length;i++)enable(stars[i],soft||t>.62+i*.211);
    }
    for(let i=0;i<captions.length;i++){
      const [a,b,c,d]=captions[i];
      enable(screens[i+2],t>(a+b)/2&&t<(c+d)/2);
    }
    enable(skip,t<6.15);enable(office,t>6.5);enable(desk,t<7.63);
    enable(stepper,t>=7.63);enable(ticker,t>=7.63);
    header.classList.toggle('inner',t>6.37);
  }

  const roomUnit=1.26;
  // Keep camera velocity through each waypoint, including slow touch drags.
  function camera(v){
    const start=Math.floor(v),u=v-start;
    return start+u*.72+.28*smooth(0,1,u);
  }
  // On the pre-rendered path only two images are mounted. The same native
  // scroll timeline drives the lens, and the overlap of those two images.
  let zoomAnimation,fadeAnimation,faded;
  function zoom(v){
    const angle=Math.PI*camera(v);
    return 'scale('+num(1+(narrow.matches?0:.032)+.096*Math.sin(angle)**2)+')';
  }
  function dissolve(i,v){
    return smooth(.395,.605,camera(i+v)-i);
  }
  function stillsMotion(live,p,i,top){
    if(live||soft){
      if(zoomAnimation){zoomAnimation.cancel();zoomAnimation=null}
      if(fadeAnimation){fadeAnimation.cancel();fadeAnimation=null}
      faded=null;
      if(lens.style.transform)lens.style.transform='';
      if(top)top.style.opacity=Number(p-i>=.5);
      return;
    }
    if(!timeline){
      lens.style.transform='scale('+num(1+(narrow.matches?0:.032)+.096*Math.sin(p*Math.PI)**2)+')';
      if(top)top.style.opacity=smooth(.395,.605,p-i);
      return;
    }
    if(!zoomAnimation){
      zoomAnimation=animate(lens,7,7+11*roomUnit,t=>({transform:zoom((t-7)/roomUnit)}),11*24);
    }
    if(faded===top)return;
    fadeAnimation?.cancel();fadeAnimation=null;faded=top;
    if(top){
      const a=7+i*roomUnit;
      fadeAnimation=animate(top,a,a+roomUnit,t=>({opacity:dissolve(i,(t-a)/roomUnit)}),36);
    }
  }
  function room(t){
    const v=clamp((t-7)/roomUnit,0,stops.length-1);
    const index=Math.round(v),active=stops[index];
    if(roomIndex!==index){
      if(roomIndex>=0){
        const last=stops[roomIndex];
        enable(last,false);last.style.visibility='hidden';
      }
      roomIndex=index;enable(active,true);active.style.visibility='visible';
      ticker.lastElementChild.textContent=String(index).padStart(2,'0')+' / 11';
      stepper.firstElementChild.href='#'+floor[Math.max(0,index-1)].id;
      stepper.lastElementChild.href=index===11?'#talk':'#'+floor[index+1].id;
    }
    const d=index-v;
    active.style.opacity=soft?1:num(1-.21*smooth(.28,.5,Math.abs(d)));
    active.style.transform=soft?'none':move(0,d*25);
    return soft?index:camera(v);
  }
  let lastCamera=null;
  function draw(y){
    if(!tops||!step)return {id:'home',camera:null};
    const t=clamp((y-tops[0])/step,0,23);
    let nearest=0;
    for(let i=1;i<chapters.length;i++)if(t>=(chapters[i-1]+chapters[i])*.5)nearest=i;
    let id=sectionsOnPage[nearest].id;
    if(y>=tops[18]-height*.45)id=y>=tops[20]-height*.45?'about':y>=tops[19]-height*.45?'socials':'talk';
    if(previous!==t){
      if(t<=8.1||previous<=8.1)opening(t);
      lastCamera=t>6.15&&y<tops[18]?room(t):null;
      previous=t;
    }
    enable(film,y<tops[18]);
    return {id,camera:lastCamera};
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
  return {resize,draw,meeting,stillsMotion};
};
