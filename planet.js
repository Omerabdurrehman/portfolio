'use strict';
// Project an equirectangular map onto the three spheres. Cache the expensive spherical
// projection until the canvas size changes. Rotation then only shifts longitude.
function globeRenderer(notify){
  let pixels,serial=0;
  const views={};
  function prepare(view,w,h,r,cy,pitch){
    const canvas=view.canvas;
    canvas.width=w;canvas.height=h;
    const image=view.ctx.createImageData(w,h),lookup=new Int32Array(w*h);
    const cos=Math.cos(pitch),sin=Math.sin(pitch),scale=2048/Math.PI;
    let start=w*h,end=0;
    lookup.fill(-1);
    for(let j=0;j<h;j++){
      const y=(cy-j-.5)/r,d=1-y*y;
      if(d<=0)continue;
      const dx=Math.sqrt(d)*r,left=Math.max(0,Math.ceil(w/2-dx-.5)),right=Math.min(w,Math.floor(w/2+dx+.5));
      start=Math.min(start,j*w+left);end=j*w+right;
      for(let i=left;i<right;i++){
        const x=(i+.5-w*.5)/r,z=Math.sqrt(Math.max(0,d-x*x));
        const lat=Math.asin(Math.max(-1,Math.min(1,y*cos+z*sin)));
        const u=((2048+Math.atan2(x,z*cos-y*sin)*scale)*64)&262143,v=Math.min(2047,(1024-lat*scale)|0);
        lookup[j*w+i]=(v<<18)+u;
      }
    }
    Object.assign(view,{image,lookup,start,end,out:new Uint32Array(image.data.buffer),last:-1});
    draw(view);
  }
  function draw(view){
    const {image,lookup,start,end,out,offset}=view;
    if(!image||!pixels||offset===view.last)return;
    view.last=offset;
    for(let k=start;k<end;k++){
      const p=lookup[k];
      if(p<0)continue;
      // Six extra bits of longitude enable smooth subpixel rotation.
      const row=(p>>>6)&-4096,u=(p+offset)&262143,x=u>>>6,f=u&63;
      const a=pixels[row|x],b=pixels[row|((x+1)&4095)];
      const rb=(((a&0xff00ff)*(64-f)+(b&0xff00ff)*f)>>>6)&0xff00ff;
      const g=(((a&0xff00)*(64-f)+(b&0xff00)*f)>>>6)&0xff00;
      out[k]=0xff000000|rb|g;
    }
    view.ctx.putImageData(image,0,0);
  }
  async function texture(src){
    const n=++serial;
    try{
      let im,c;
      if(typeof document==='undefined'){
        const file=await fetch(src);
        im=await createImageBitmap(await file.blob());
        c=new OffscreenCanvas(4096,2048);
      }else{
        im=new Image();im.src=src;await im.decode();c=document.createElement('canvas');c.width=4096;c.height=2048;
      }
      if(serial!==n){im.close?.();return}
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(im,0,0,4096,2048);
      pixels=new Uint32Array(ctx.getImageData(0,0,4096,2048).data.buffer);
      c.width=c.height=1;im.close?.();
      for(const v of Object.values(views)){v.last=-1;draw(v)}
      notify('ready');
    }catch(e){if(n===serial)notify('failed')}
  }
  return m=>{
    if(m.src)return texture(m.src);
    if(m.canvas){
      views[m.id]={canvas:m.canvas,ctx:m.canvas.getContext('2d'),offset:m.offset};
    }else if(m.w){
      prepare(views[m.id],m.w,m.h,m.r,m.cy,m.pitch);
    }else{
      const v=views[m.id];v.offset=m.offset;draw(v);
      notify('done');
    }
  };
}
if(typeof document==='undefined'){
  const render=globeRenderer(m=>self.postMessage(m));
  self.onmessage=e=>render(e.data);
}else{
  window.createPlanets=function(){
    const earth=document.getElementById('earth'),orb=document.getElementById('orb'),home=document.getElementById('homeStage');
    const mini=document.getElementById('miniWrap');
    const less=matchMedia('(prefers-reduced-motion: reduce)');
    const atlas=document.getElementById('atlas'),marker=document.getElementById('cityPin');
    const devices=[earth,orb,atlas];let rotating=!less.matches;
    let worker,send,waiting=false,visible=earth,angle=72,target=72,velocity=0,t=0,frame=0;
    let scrolling=false,drag=null,hold=0,hoverX,mode,drawTime=0;
    const last=new Map();
    function notify(s){
      if(s==='failed'){
        if(worker){fallback();return}
        home.classList.add('no-earth');return;
      }
      if(s==='ready'){
        home.classList.add('ready');mini.classList.add('ready');
      }
      if(s==='done')waiting=false;
      if(s!=='done'||(visible&&last.get(visible)!==offset()))wake();
    }
    const offset=()=>Math.round(angle*262144/360)&262143;
    function register(){
      for(const c of devices){
        const canvas=worker?c.transferControlToOffscreen():c;
        send({id:c.id,canvas,offset:offset()},[canvas]);
      }
      send({id:'orb',w:448,h:448,r:224,cy:224,pitch:.25});
      send({id:'atlas',w:880,h:880,r:440,cy:440,pitch:.4});
      resize();
    }
    function fallback(){
      worker?.terminate();worker=null;waiting=false;
      // A transferred canvas cannot regain a main-thread drawing context.
      devices.forEach(c=>{
        const replacement=document.createElement('canvas');replacement.className='innerGlobe';
        c.after(replacement);c.style.opacity='0';
        c.replacement=replacement;
      });
      const render=globeRenderer(notify);
      send=m=>render(m.canvas?{...m,canvas:m.canvas.replacement}:m);
      register();theme(mode);
    }
    function theme(light){
      mode=light;
      send({src:new URL('assets/globe-'+(light?'day':'night')+'.jpg',document.baseURI).href});
    }
    let width,height,lite=false;
    function resize(){
      width=home.clientWidth;height=home.clientHeight;
      const r=Math.max(1.39*width,height*1.08),cy=height*(width>height?.055:.145)+r;
      home.style.setProperty('--radius',r+'px');
      home.style.setProperty('--top',(cy-r)+'px');
      const budget=lite?540000:worker?(navigator.deviceMemory<=4?940000:1550000):720000;
      const d=Math.min(devicePixelRatio,1.85,Math.sqrt(budget/(width*height)));
      send({id:'earth',w:Math.round(width*d),h:Math.round(height*d),r:r*d,cy:cy*d,pitch:width<height?-.32:-.39});
    }
    try{
      if(window.OffscreenCanvas&&window.Worker&&HTMLCanvasElement.prototype.transferControlToOffscreen){
        worker=new Worker(new URL('planet.js?v=7',document.baseURI));
        worker.onmessage=e=>notify(e.data);
        worker.onerror=()=>{if(worker)fallback()};
        send=(m,transfers=[])=>worker.postMessage(m,transfers);
      }else send=globeRenderer(notify);
      register();
    }catch{fallback()}
    new ResizeObserver(()=>{if(width!==home.clientWidth||height!==home.clientHeight)resize()}).observe(home);
    function autoPaused(){return scrolling&&visible===earth&&!drag}
    function wake(){if(!frame&&visible&&!document.hidden&&!autoPaused())frame=requestAnimationFrame(tick)}
    function tick(now){
      frame=0;
      if(!visible||document.hidden||autoPaused())return;
      const auto=!less.matches&&visible===earth||rotating&&visible===atlas;
      const dt=Math.min(.044,(now-t)*.001);t=now;
      if(!drag){
        if(Math.abs(velocity)>.1){target+=velocity*dt;velocity*=Math.exp(-3.85*dt)}
        else if(now>hold&&auto)target+=dt*(visible===atlas?10:1.9);
      }
      angle+=(target-angle)*(less.matches||drag?1:1-Math.exp(-dt*16));
      if(Math.abs(target-angle)<.016)angle=target;
      const u=offset();
      const idle=!drag&&now>hold&&Math.abs(velocity)<.1&&Math.abs(target-angle)<.15;
      if(last.get(visible)!==u&&!waiting&&(!idle||now-drawTime>=(lite?54:30))){
        drawTime=now;
        waiting=true;last.set(visible,u);
        send({id:visible.id,offset:u});
        if(visible===atlas){
          const a=(71.68-angle)*Math.PI/180,b=29.4*Math.PI/180;
          const x=Math.cos(b)*Math.sin(a),y=Math.sin(b)*Math.cos(.4)-Math.cos(b)*Math.cos(a)*Math.sin(.4);
          const z=Math.sin(b)*Math.sin(.4)+Math.cos(b)*Math.cos(a)*Math.cos(.4);
          marker.hidden=z<.24;
          marker.style.left=(50+x*50)+'%';marker.style.top=(50-y*50)+'%';
          marker.classList.toggle('reverse',x>.34);
        }
        visible.setAttribute('aria-valuenow',Math.round(u*360/262144)%360);
      }
      if(Math.abs(target-angle)>.008||Math.abs(velocity)>.1||(auto&&!drag))wake();
    }
    function show(next){
      if(next===visible)return;
      visible=next;hoverX=undefined;velocity=0;target=angle;
      if(drag)end({type:'pointercancel',pointerId:drag.id});
      wake();
    }
    function end(e){
      if(!drag||e.pointerId!==drag.id)return;
      if(e.type==='pointercancel'||performance.now()-drag.time>105||less.matches)velocity=0;
      const tap=e.type==='pointerup'&&drag.max<6&&drag.el!==atlas;
      drag.el.classList.remove('dragging');home.classList.remove('active');
      hold=performance.now()+1250;drag=null;hoverX=undefined;wake();
      if(tap)requestAnimationFrame(()=>document.getElementById('spinHint').click())
    }
    for(const c of devices){
      c.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        show(c);c.setPointerCapture(e.pointerId);velocity=0;
        drag={el:c,id:e.pointerId,x:e.clientX,x0:e.clientX,y0:e.clientY,max:0,time:performance.now(),factor:c===earth?145/Math.min(1250,width):172/Math.max(80,c.getBoundingClientRect().width)};
        c.classList.add('dragging');if(c===earth)home.classList.add('active');
        wake();
      });
      c.addEventListener('pointermove',e=>{
        if(!e.isPrimary)return;
        const now=performance.now();
        if(drag&&drag.id===e.pointerId){
          drag.max=Math.max(drag.max,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));
          const delta=(drag.x-e.clientX)*drag.factor;
          const rate=delta*1000/Math.max(now-drag.time,7);
          velocity=Math.max(-470,Math.min(470,velocity*.45+rate*.55));
          target+=delta;drag.x=e.clientX;drag.time=now;wake();
        }else if((c!==atlas||rotating)&&e.pointerType==='mouse'&&!less.matches&&!e.buttons&&c===visible){
          if(hoverX!==undefined){
            const dx=hoverX-e.clientX;
            target+=dx*(c===earth?42/width:(c===atlas?46:115)/Math.max(c.getBoundingClientRect().width,70));
            hold=now+700;wake();
          }
          hoverX=e.clientX;
        }
      },{passive:true});
      c.onpointerleave=()=>{hoverX=undefined};
      c.onpointerup=c.onpointercancel=c.onlostpointercapture=end;
      c.addEventListener('keydown',e=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
        e.preventDefault();show(c);velocity=0;
        target=e.key==='Home'?0:e.key==='End'?359:target+(e.key==='ArrowRight'?15:-15);
        hold=performance.now()+3200;wake();
      });
    }
    const restMarker=()=>{velocity=0;target=angle;hold=performance.now()+2800};
    marker.addEventListener('pointerenter',restMarker);
    marker.addEventListener('focus',restMarker);
    document.addEventListener('visibilitychange',wake);less.addEventListener('change',wake);
    wake();
    return {theme,show,atlas,quality(on){if(on!==lite){lite=on;if(width)resize();wake()}},
      scrolling(on){scrolling=on;if(!on)wake()},
      rotating:()=>rotating,spin(on){rotating=on;velocity=0;hold=0;wake()},
      locate(){velocity=0;target=71.68+360*Math.round((angle-71.68)/360);hold=performance.now()+3600;wake()}};
  };
}
