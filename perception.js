// Optional, client-side experiments. Load runtimes after an explicit action.
const packages=new Map();
function once(key,fn){
 if(!packages.has(key))packages.set(key,Promise.resolve().then(fn).catch(e=>{packages.delete(key);throw e}));
 return packages.get(key);
}
function script(path){
 return once(path,()=>new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://cdn.jsdelivr.net/npm/'+path;s.async=true;s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';
   s.onload=()=>resolve();s.onerror=()=>{s.remove();reject(Error('Runtime unavailable'))};
   document.head.append(s);
 }));
}
export function model(kind){
 return once(kind,async()=>{
   await script('@tensorflow/tfjs@4.22.0/dist/tf.min.js');
   await window.tf.ready();
   if(kind==='vision'){
     await script('@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
     return window.cocoSsd.load({base:'lite_mobilenet_v2'});
   }
   await script('@tensorflow-models/speech-commands@0.5.4/dist/speech-commands.min.js');
   const recognizer=window.speechCommands.create('BROWSER_FFT');
   await recognizer.ensureModelLoaded();
   return recognizer;
 });
}
const noop=()=>{};
export function predict(net,input){
 for(let i=0;i<2;i++){
   const w=net.weights[i],bias=net.bias[i];
   const next=new Float32Array(bias.length);
   for(let j=0;j<bias.length;j++){
     let sum=0;
     for(let k=0;k<input.length;k++)sum+=w.data[j*input.length+k]*input[k];
     const output=bias[j]+sum*w.scale;
     next[j]=i?output:Math.max(0,output);
   }
   input=next;
 }
 const high=Math.max(...input),values=Array.from(input,x=>Math.exp(x-high)),total=values.reduce((a,b)=>a+b);
 return values.map((n,digit)=>({digit,value:n/total})).sort((a,b)=>b.value-a.value);
}
export function drawing(sheet,onResult){
 sheet.innerHTML=`<h2>Draw a digit.</h2><p>Write a single number from 0 to 9 in the square. Lift your finger or mouse to see the network’s top three guesses.</p>
 <div class="labVisual digitArea"><div class="inkPad"><canvas width="300" height="300" aria-label="Draw one handwritten digit"></canvas><span>Draw here</span></div>
 <div class="guesses" aria-live="polite"><small>NETWORK OUTPUT</small><div class="guessNum">–</div><div class="ranks"></div></div></div>
 <div class="labActions"><button id="resetInk">Clear</button><button id="sampleInk">Try a sample</button><button id="readInk" class="filled">Predict ↗</button></div>
 <p class="fine">A small neural network trained on the <a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits" target="_blank" rel="noopener">UCI handwritten digits dataset ↗</a> and generated pen strokes. Scores are model estimates and can be wrong. Your drawing stays on this device.</p>`;
 const canvas=sheet.querySelector('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),hint=sheet.querySelector('.inkPad span');
 const mini=document.createElement('canvas');mini.width=mini.height=12;
 const thumb=mini.getContext('2d',{willReadFrequently:true});
 const result=sheet.querySelector('.guessNum'),rank=sheet.querySelector('.ranks');
 let net,writing=false,current=0,alive=true,loading=false;
 ctx.lineWidth=29;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='white';
 function clear(){
   ctx.clearRect(0,0,300,300);hint.hidden=false;result.textContent='–';rank.textContent='';writing=false;onResult?.(null);
 }
 function features(){
   const raw=ctx.getImageData(0,0,300,300).data;
   let left=300,top=300,right=-1,bottom=-1;
   for(let i=3;i<raw.length;i+=4)if(raw[i]>40){
     const n=i>>2,x=n%300,y=Math.floor(n/300);
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   }
   const w=right-left+1,h=bottom-top+1;
   if(Math.max(w,h)<42)return null;
   const s=10/Math.max(w,h),a=Math.max(1,Math.round(w*s)),b=Math.max(1,Math.round(h*s));
   thumb.clearRect(0,0,12,12);thumb.imageSmoothingQuality='high';
   thumb.drawImage(canvas,left,top,w,h,(12-a)>>1,(12-b)>>1,a,b);
   const pixels=thumb.getImageData(0,0,12,12).data;
   return Array.from({length:144},(_,i)=>Math.min(1,pixels[i*4+3]*1.28/255));
 }
 async function read(){
   const input=features();
   if(!input){result.textContent='–';rank.textContent='Try a larger digit.';return}
   if(!net){
     if(loading)return;
     loading=true;rank.textContent='Loading weights…';
     try{
       net=await once('ink',async()=>{const res=await fetch('assets/ink-net.json?v=8');if(!res.ok)throw Error('weights');return res.json()});
     }catch{rank.textContent='Press Predict to retry.'}
     loading=false;
     if(alive&&net&&hint.hidden&&!writing)read();return;
   }
   const begin=performance.now(),guesses=predict(net,input);
   const elapsed=performance.now()-begin;
   onResult?.({guesses,input,elapsed});
   result.textContent=guesses[0].digit;
   rank.innerHTML=guesses.slice(0,3).map(({digit,value})=>`<div><b>${digit}</b><i><em style="width:${(value*100).toFixed(2)}%"></em></i><span>${(value*100).toFixed(1)}%</span></div>`).join('');
 }
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]}
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);onResult?.(null);writing=true;hint.hidden=true;ctx.beginPath();ctx.moveTo(...point(e));
 };
 canvas.onpointermove=e=>{if(writing&&e.isPrimary){ctx.lineTo(...point(e));ctx.stroke()}};
 canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{
   if(!writing||!e.isPrimary)return;
   writing=false;read();
 };
 const paths=['M62 57L228 57L114 250','M146 41C35 45 44 250 149 252C262 253 256 33 146 41Z','M88 113L159 49L159 245','M67 87Q142 -10 219 76C248 125 107 210 62 245L229 245','M214 46L91 46L80 145C244 61 263 320 72 232'];
 sheet.querySelector('#sampleInk').onclick=()=>{clear();hint.hidden=true;ctx.stroke(new Path2D(paths[current++%paths.length]));read()};
 sheet.querySelector('#resetInk').onclick=clear;sheet.querySelector('#readInk').onclick=read;
 return ()=>{alive=false};
}
function detect(sheet,openBox){
 sheet.innerHTML=`<h2>What’s in the picture?</h2>
 <p>Choose a photo or scan my portrait. The detector looks for everyday objects and draws a box around each match.</p>
 <div class="labVisual detector waitingImage"><canvas width="640" height="360" aria-label="Object detection results"></canvas><span class="scan8"></span></div>
 <p class="detected" role="status">Ready to scan.</p>
 <div class="labActions"><input type="file" hidden accept="image/jpeg,image/png,image/webp"><button class="filled" data-picture>Choose photo ↑</button><button data-demo>Scan portrait</button><button data-manual>Match boxes ↗</button></div>
 <p class="fine">The first scan loads COCO-SSD with MobileNet from the web. This general detector runs locally, separate from my YOLOv8 waste project. Photos stay in your browser. Use JPG, WebP or PNG up to 12 MB.</p><button class="related" data-dest="work/1">See Waste Detection ↗</button>`;
 const canvas=sheet.querySelector('canvas'),ctx=canvas.getContext('2d');
 const status=sheet.querySelector('.detected'),file=sheet.querySelector('input'),stage=sheet.querySelector('.detector');
 let version=0,alive=true;
 const buttons=sheet.querySelectorAll('[data-demo],[data-picture]');
 function busy(flag,upload=false){
   stage.classList.toggle('scanning',flag);
   buttons.forEach(b=>{
     b.disabled=flag;
     const running=flag&&b.hasAttribute(upload?'data-picture':'data-demo');
     b.classList.toggle('scanningButton',running);
     b.setAttribute('aria-busy',String(running));
     b.textContent=running?'Scanning…':b.hasAttribute('data-demo')?'Scan portrait':'Choose photo ↑';
   });
 }
 async function scan(source,analyze){
   const seq=++version;
   let imageURL;
   try{
     busy(analyze,!!source);
     if(source&&(!['image/jpeg','image/png','image/webp'].includes(source.type)||source.size>12582912)){
       status.textContent='Choose a JPG, WebP or PNG up to 12 MB.';return;
     }
     const img=new Image();
     img.src=source?(imageURL=URL.createObjectURL(source)):'assets/profile.jpeg';
     await img.decode();
     if(!alive||seq!==version)return;
     const s=Math.min(1,820/Math.max(img.naturalWidth,img.naturalHeight));
     canvas.width=Math.max(1,Math.round(img.naturalWidth*s));canvas.height=Math.max(1,Math.round(img.naturalHeight*s));
     ctx.drawImage(img,0,0,canvas.width,canvas.height);
     stage.classList.remove('waitingImage');
     if(!analyze)return;
     status.textContent='Loading the detector…';
     const detector=await model('vision');
     if(!alive||seq!==version)return;
     status.textContent='Looking for objects…';
     const hits=await detector.detect(canvas,12,.43);
     if(!alive||seq!==version)return;
     const names=[],fs=Math.max(12,Math.round(canvas.width/37));
     for(const hit of hits){
       const [x,y,w,h]=hit.bbox,score=hit.class+' '+Math.round(hit.score*100)+'%';
       names.push(score);
       ctx.lineWidth=Math.max(2,fs/7);ctx.strokeStyle='#68fbe5';ctx.strokeRect(x,y,w,h);
       ctx.font='bold '+fs+'px Inter, sans-serif';ctx.fillStyle=ctx.strokeStyle;
       const tw=ctx.measureText(score).width+14,xx=Math.max(0,Math.min(x,canvas.width-tw)),yy=Math.max(0,y-fs-10);
       ctx.fillRect(xx,yy,tw,fs+10);ctx.fillStyle='#071c32';ctx.fillText(score,xx+7,yy+fs+1);
     }
     status.textContent=names.length?names.join('  ·  '):'No confident matches. Try a clear picture of a person, vehicle, bottle or animal.';
   }catch(e){
     stage.classList.remove('waitingImage');
     if(alive)status.textContent=e.name==='EncodingError'?'Could not read the image. Try another photo.':'The detector could not load. Check your connection or try Match boxes.';
   }finally{if(imageURL)URL.revokeObjectURL(imageURL);if(alive&&version===seq)busy(false)}
 }
 sheet.querySelector('[data-picture]').onclick=()=>file.click();
 file.onchange=()=>{if(file.files[0])scan(file.files[0],true);file.value=''};
 sheet.querySelector('[data-demo]').onclick=()=>scan(null,true);
 sheet.querySelector('[data-manual]').onclick=openBox;scan(null,false);
 return ()=>{alive=false;version++;canvas.width=1};
}
const digits='zero one two three four five six seven eight nine'.split(' ');
function voice(sheet){
 sheet.innerHTML=`<h2>Say one digit.</h2><p>Start the microphone and say a number from zero to nine in English. Pause briefly between attempts.</p>
 <div class="labVisual listen8"><div class="soundBars" aria-hidden="true">${Array.from({length:31},(_,i)=>`<i style="--n:${(i*107)%590}ms;height:${10+Math.abs(Math.sin(i*.72))*85}%"></i>`).join('')}</div>
 <div class="heard" aria-live="polite">–</div><div class="hearStatus" role="status">Microphone off</div></div>
 <div class="labActions"><button class="filled" data-mic>Start microphone</button><button data-prepare>Load model only</button></div>
 <p class="fine">The speech model downloads on demand and recognises single words in this browser. Audio stays on this device. Listening ends after 12 seconds, when you switch tabs or when you press Stop.</p>`;
 let active=true,token=0,rec,timeout,working=false;
 const mic=sheet.querySelector('[data-mic]'),prep=sheet.querySelector('[data-prepare]'),status=sheet.querySelector('.hearStatus'),num=sheet.querySelector('.heard'),box=sheet.querySelector('.listen8');
 async function stop(){
   token++;clearTimeout(timeout);working=false;box.classList.remove('on');
   if(rec?.isListening())try{await rec.stopListening()}catch{}
   if(active&&!working){mic.textContent='Start microphone';prep.disabled=false;status.textContent='Microphone off'}
 }
 async function run(prepare){
   if(working){await stop();return}
   const id=++token;
   working=true;prep.disabled=true;mic.textContent='Cancel';status.textContent='Loading speech model…';num.textContent='–';
   try{
     rec=await model('voice');if(!active||id!==token||document.hidden){if(active&&id===token)await stop();return}
     if(prepare){prep.disabled=false;mic.textContent='Start microphone';status.textContent='Model ready · Microphone off';working=false;return}
     if(!navigator.mediaDevices?.getUserMedia)throw Error('mic');
     status.textContent='Allow microphone access to start.';const names=rec.wordLabels();
     await rec.listen(({scores})=>{
       if(!active||id!==token)return;
       const top=scores.indexOf(Math.max(...scores)),digit=digits.indexOf(names[top]);
       if(digit<0||scores[top]<.68)return;
       num.textContent=digit;status.textContent=names[top]+' · '+Math.round(scores[top]*100)+'% · Listening';
     },{probabilityThreshold:.68,overlapFactor:.65,suppressionTimeMillis:500});
     if(!active||id!==token){if(rec.isListening())await rec.stopListening();return}
     box.classList.add('on');mic.textContent='Stop';status.textContent='Listening · Say a digit';
     timeout=setTimeout(stop,12000);
   }catch(e){
     if(!active||id!==token)return;
     await stop();
     status.textContent=rec?'Microphone unavailable. Allow access in your browser and try again.':'Could not load the model. Check your connection and try again.';
   }
 }
 mic.onclick=()=>run(false);prep.onclick=()=>run(true);
 const pause=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',pause);
 return ()=>{active=false;document.removeEventListener('visibilitychange',pause);stop()};
}
export function experiment(i,sheet,box,replace){
 if(i===3){
   const stop=drawing(sheet);
   sheet.insertAdjacentHTML('beforeend','<button class="related" data-view="challenge">Challenge the network ↗</button>');
   return stop;
 }
 if(i===4)return voice(sheet);
 const dispose=detect(sheet,()=>{
   dispose();box();replace(noop);
   const top=sheet.querySelector('.visionTop');
   const again=document.createElement('button');again.textContent='Detect objects ↗';again.className='related';
   again.onclick=()=>sheet.closest('dialog').querySelector('.labTabs button:nth-child(2)').click();top.before(again);
 });
 return dispose;
}
