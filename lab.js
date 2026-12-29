'use strict';
// Small experiments run in-page. Load the larger models only on request.
(() => {
const lab=document.getElementById('lab'),sheet=document.getElementById('experiment');
const $=s=>sheet.querySelector(s),all=s=>Array.from(sheet.querySelectorAll(s));
const tabs=Array.from(lab.querySelectorAll('.labTabs button'));
const less=matchMedia('(prefers-reduced-motion: reduce)');
let clean=()=>{},related,session=0;
function activate(i){
  clean();clean=()=>{};
  tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  const ui=window.portfolioUI;
  ui.glide(lab.querySelector('.labTabs'));
  sheet.removeAttribute('aria-busy');
  const current=++session;
  if(i===1||i>=3){
    const ready=ui.skeleton(sheet,tabs[i].textContent);
    import('./perception.js?v=10').then(module=>{
      if(current!==session||!lab.open)return;
      clean=module.experiment(i,sheet,vision,fn=>{clean=fn});
      ready();
    }).catch(()=>{
      if(current!==session)return;
      sheet.removeAttribute('aria-busy');
      sheet.innerHTML='<p role="status">Could not open the experiment. Choose the tab again to retry.</p>';
    });
  }else [forecast,vision,language][i]();
  sheet.classList.remove('enter');
  if(i===0||i===2){void sheet.offsetHeight;sheet.classList.add('enter')}
  lab.scrollTop=0;
  if(i===1||i>=3)return;
  const source=document.createElement('button');source.className='related';
  source.textContent=['See Smart Stock Predictor','See Waste Detection','See my NLP projects'][i]+' ↗';
  source.onclick=()=>{lab.close();related(i)};
  sheet.append(source);
  if(i===0)sheet.insertAdjacentHTML('beforeend','<button class="related" data-view="beat">Beat my model ↗</button><button class="related" data-view="tune">Tune the forest ↗</button><button class="related studyLink" data-view="study">See real study results ↗</button>');
}
tabs.forEach((btn,i)=>btn.onclick=()=>activate(i));
document.getElementById('labClose').onclick=()=>lab.close();
lab.addEventListener('close',()=>{if(lab.open)return;session++;clean();clean=()=>{};});
lab.addEventListener('click',e=>{
  if(e.target!==lab)return;
  const box=lab.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)lab.close();
});
window.openLab=(i,callback)=>{
  related=callback;
  if(!lab.open)lab.showModal();
  activate(i);
};
function seed(n){return ()=>((n=n*16807%2147483647)/2147483647)}
// A small random forest regressor. Each tree learns from a bootstrap sample.
// At each branch select the candidate split with the least within-node SSE.
function forest(rows,features,rnd,count=14,depth=5){
  function fit(items,depth){
    const avg=items.reduce((v,row)=>v+row.y,0)/items.length;
    if(items.length<7||!depth)return ()=>avg;
    let best=null;
    for(let j=0;j<7;j++){
      const f=Math.floor(rnd()*features);
      const cut=items[Math.floor(rnd()*items.length)].x[f];
      let sum=0,count=0,total=0;
      for(const r of items){
        total+=r.y;
        if(r.x[f]<cut){sum+=r.y;count++}
      }
      const right=items.length-count;
      if(count<2||right<2)continue;
      const score=sum*sum/count+(total-sum)**2/right;
      if(!best||best.score<score)best={f,cut,score};
    }
    if(!best)return ()=>avg;
    const {f,cut}=best,left=fit(items.filter(r=>r.x[f]<cut),depth-1),right=fit(items.filter(r=>r.x[f]>=cut),depth-1);
    return x=>x[f]<cut?left(x):right(x);
  }
  const trees=Array.from({length:count},()=>fit(rows.map(()=>rows[Math.floor(rnd()*rows.length)]),depth));
  return x=>trees.reduce((sum,t)=>sum+t(x),0)/trees.length;
}
function sample(id){
  const rng=seed(id),data=[];let price=100,last=0,prior=0;
  for(let k=0;k<130;k++){
    const sentiment=2*rng()-1;
    const y=.36*last-.21*prior+sentiment*1.75+(rng()-.5)*1.6;
    data.push({x:[last,prior,sentiment],y,base:price});
    price+=y;prior=last;last=y;
  }
  return data;
}
function evaluate(data,news,count=14,depth=5){
  const rand=seed(885);
  return data.slice(100).map((r,k)=>{
    const predict=forest(data.slice(0,100+k),news?3:2,rand,count,depth);
    return {actual:r.base+r.y,estimate:r.base+predict(r.x)};
  });
}
window.forecastDemo={sample,evaluate,forest,seed};
function forecast(){
  sheet.innerHTML=`<h2>Does news help?</h2>
    <p>Test a random forest on 30 simulated days. Toggle the news signal to see how the forecast error changes.</p>
    <div class="labVisual plot">
      <div class="plotTop"><div class="legend"><span>Actual</span><span>Forecast</span></div><strong id="errorMetric"></strong></div>
      <svg viewBox="0 0 680 220" role="img" aria-label="Actual and predicted values over thirty simulated days"></svg>
      <div class="plotReadout"><span id="labDay"></span><span id="labActual"></span><span id="labEstimate"></span></div>
    </div>
    <div class="labActions">
      <label class="labSwitch"><input type="checkbox" checked><i></i>Use news</label>
      <button data-sample>New sample</button><button class="filled" data-run>Replay</button>
    </div>
    <p class="fine">Synthetic prices include a news effect by design. Each forecast uses earlier days for training. Lower RMSE means smaller errors. These are demo scores, separate from my study.</p>`;
  let id=985,data=sample(id),timer,values,cursor,area;
  const plot=$('.plot svg'),run=$('[data-run]'),withNews=$('input');
  function paint(){
    const box=values.flatMap(x=>[x.actual,x.estimate]);
    const min=Math.min(...box),max=Math.max(...box);
    const px=i=>15+650*i/29,py=y=>190-160*(y-min)/(max-min||1);
    const line=k=>values.map((v,i)=>(i?'L':'M')+px(i).toFixed(1)+' '+py(v[k]).toFixed(1)).join(' ');
    plot.innerHTML=`<defs><linearGradient id="areaFill" x2="0" y2="1"><stop stop-color="#56d9ff" stop-opacity=".34"/><stop offset="1" stop-color="#56d9ff" stop-opacity=".01"/></linearGradient><clipPath id="runArea"><rect height="220"/></clipPath></defs>
      ${[30,70,110,150,190].map(y=>'<path d="M15 '+y+' H665" stroke="#8eafd038" stroke-dasharray="5 5"/>').join('')}
      <g clip-path="url(#runArea)"><path d="${line('actual')} L665 205 H15Z" fill="url(#areaFill)"/>
      <path d="${line('actual')}" fill="none" stroke="#67dafb" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="${line('estimate')}" fill="none" stroke="#ffd381" stroke-width="3.5" stroke-linejoin="round" stroke-dasharray="7 5"/></g>
      <g id="probe"><path stroke="#fff8" d="M0 10V205"/><circle r="6" fill="#67dafb"/><circle r="6" fill="#ffd381"/></g>`;
    cursor=$('#probe');area=$('#runArea rect');
    function inspect(i){
      cursor.setAttribute('transform','translate('+px(i)+',0)');
      cursor.children[1].setAttribute('cy',py(values[i].actual));
      cursor.children[2].setAttribute('cy',py(values[i].estimate));
      $('#labDay').textContent='Day '+(i+1)+' / 30';
      $('#labActual').textContent='Actual '+values[i].actual.toFixed(2);
      $('#labEstimate').textContent='Forecast '+values[i].estimate.toFixed(2);
    }
    let step=0;
    function frame(i){
      inspect(i);
      area.setAttribute('width',px(i)+2);
      run.style.setProperty('--done',(i+1)/30);
      if(i<29)run.textContent='Finish '+Math.round((i+1)/30*100)+'%';
      const rmse=Math.sqrt(values.slice(0,i+1).reduce((t,x)=>t+(x.actual-x.estimate)**2,0)/(i+1));
      $('#errorMetric').textContent='RMSE  '+rmse.toFixed(2);
    }
    function complete(){
      clearInterval(timer);timer=null;frame(29);run.classList.remove('measuring');run.textContent='Replay ↻';
    }
    function replay(){
      clearInterval(timer);step=0;
      if(less.matches){complete();return}
      run.classList.add('measuring');frame(0);
      timer=setInterval(()=>{if(++step>=29)complete();else frame(step)},75);
    }
    plot.onpointermove=e=>{
      if(timer)return;
      const b=plot.getBoundingClientRect();
      inspect(Math.max(0,Math.min(29,Math.round(((e.clientX-b.left)/b.width*680-15)*29/650))));
    };
    run.onclick=()=>timer?complete():replay();
    replay();
  }
  function calculate(){clearInterval(timer);values=evaluate(data,withNews.checked);paint()}
  withNews.onchange=()=>{window.portfolioUI.squash(withNews.nextElementSibling);calculate()};
  $('[data-sample]').onclick=()=>{data=sample(id+=37);calculate()};
  calculate();clean=()=>clearInterval(timer);
}
function vision(){
  const objects=[['Bottle',.114,.066,.157,.828],['Can',.376,.289,.206,.513],['Paper',.685,.414,.207,.365]];
  sheet.innerHTML=`<h2>Match the object.</h2>
    <p>Drag the blue box over the target, or tap the image to move it. The gold outline is the reference.</p>
    <div class="labActions visionTop"><div class="chips">${objects.map(x=>'<button>'+x[0]+'</button>').join('')}</div><button class="resetBox">Reset ↻</button></div>
    <div class="visionFrame labVisual">
      <img src="assets/recycle.webp" width="1152" height="648" alt="A plastic bottle, orange can and crumpled paper on a tabletop" draggable="false">
      <div class="laser"></div><div class="truth"></div>
      <button class="guess" aria-label="Move box with arrow keys"></button>
      <strong class="iou"></strong>
    </div>
    <div class="visionRead"><label>IoU threshold <b></b><input aria-label="Intersection over union threshold" type="range" min="25" max="95" value="60" step="5"></label><output aria-live="polite"></output></div>
    <p class="fine">This exercise shows how a detector is scored. IoU divides the overlap area by the total area of the two boxes. The sample image is AI-generated.</p>`;
  const canvas=$('.visionFrame'),truth=$('.truth'),guess=$('.guess'),threshold=$('input'),chips=all('.chips button');
  let tx,ty,w,h,x,y,selected=1,hold;
  function position(el,x,y){el.style.cssText='left:'+100*x+'%;top:'+100*y+'%;width:'+w*100+'%;height:'+h*100+'%'}
  function update(){
    x=Math.min(1-w,Math.max(0,x));y=Math.min(1-h,Math.max(0,y));
    position(guess,x,y);
    const area=Math.max(0,w-Math.abs(tx-x))*Math.max(0,h-Math.abs(ty-y));
    const iou=area/(2*w*h-area),goal=+threshold.value/100,hit=iou>=goal;
    $('.iou').textContent='IoU  '+iou.toFixed(3);
    $('.visionRead b').textContent=goal.toFixed(2);
    const result=$('output'),msg=hit?'✓ Match':'Keep adjusting';
    if(result.textContent!==msg)result.textContent=msg;
    canvas.classList.toggle('matched',hit);
    result.classList.toggle('ok',hit);
  }
  function reset(i){
    selected=i;[,tx,ty,w,h]=objects[i];x=tx+(i===2?-.11:.1);y=ty+.053;
    position(truth,tx,ty);chips.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));update();
    if(!less.matches)$('.laser').animate([{top:'0%',opacity:0},{opacity:1,offset:.17},{top:'100%',opacity:0}],{duration:1050,easing:'ease-out'});
  }
  chips.forEach((b,k)=>b.onclick=()=>reset(k));$('.resetBox').onclick=()=>reset(selected);
  function coords(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    const [u,v]=coords(e);
    hold=e.target===guess?[u-x,v-y]:[w/2,h/2];
    canvas.setPointerCapture(e.pointerId);canvas.onpointermove(e);
  };
  canvas.onpointermove=e=>{if(!hold||!e.isPrimary)return;const [u,v]=coords(e);x=u-hold[0];y=v-hold[1];update()};
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{hold=null};
  guess.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();const d=e.shiftKey?.03:.005;
    if(e.key==='ArrowLeft')x-=d;if(e.key==='ArrowRight')x+=d;if(e.key==='ArrowUp')y-=d;if(e.key==='ArrowDown')y+=d;update()
  };
  threshold.oninput=update;reset(1);
}

// Small multinomial naive Bayes model trained only on the example phrases here.
const corpus=[
['profits rise earnings beat expectations','record sales drive share growth','strong demand boosts quarterly revenue','company wins new contracts and expands hiring','shares climb after higher profits','optimistic outlook lifts stock price','profits rise as costs fall','record revenue strong growth beats forecasts','company raises guidance on strong sales','positive results exceed targets gains surge','market rallies with growing demand','better margins improve earnings','profit rises above expectations shares gain','successful launch boosts confidence','good news excellent growth strong increase'],
['company announces annual meeting','quarterly report scheduled for monday','board meeting next week','prices remain stable with flat sales','company reports unchanged earnings','shares trade sideways','the market opens for trading','company releases annual results','sales in line with expectations','company plans to publish revenue figures','analysts expect steady performance','company hosts investor meeting','the board reviews quarterly sales','firm publishes report on market conditions','business update released today'],
['profits fall as earnings miss expectations','weak demand hits quarterly revenue','shares drop after profit warning','sales decline as losses grow','stock falls to record low','company cuts jobs after weak earnings','lower revenue and rising costs hurt margins','shares plunge after disappointing results','demand slows as losses increase','company cuts guidance after falling sales','loss widens as revenue drops','bad news poor outlook negative growth','layoffs trigger concerns market crash','profit drops below expectations shares slide','failed launch hurts confidence']
];
// Include everyday sentences alongside the finance examples.
corpus[0].push('i love this it works perfectly','great work wonderful experience','absolutely amazing excellent product','i am happy excited and grateful','i really enjoyed this helpful service','good quality fantastic result','i like it and it makes me smile','beautiful design and easy to use','brilliant very nice impressive','best day ever everything went well','the team did a great job','this is a success i feel delighted','awesome smooth fast and reliable','superb i am very satisfied','positive surprise i am thrilled');
corpus[1].push('i went to the shop today','it is a regular day','the meeting is at noon','the package arrived on monday','i read the news today','the team released an update','the weather is cloudy','it is okay and average','this is a short message','the train arrives at five','the event is tomorrow','the company has an office','the product comes in two sizes','i have a question about this','this item is on the table');
corpus[2].push('i hate this it never works','terrible work awful experience','absolutely horrible poor product','i am sad frustrated and angry','i really disliked this useless service','bad quality disappointing result','i dislike it and it makes me unhappy','ugly design and hard to use','broken very annoying disappointing','worst day ever everything went wrong','the team did a bad job','this is a failure i feel disappointed','slow lagging buggy and unreliable','dreadful i am very dissatisfied','negative surprise i am upset');
const words=s=>s.toLowerCase().replace(/n['’]t\b/g,' not').match(/[a-z]+/g)||[];
function train(){
  const seen=new Set();
  const models=corpus.map(samples=>{
    const tokens=words(samples.join(' ')),counts=new Map();
    for(const word of tokens){seen.add(word);counts.set(word,(counts.get(word)||0)+1)}
    return {counts,total:tokens.length};
  });
  return sequence=>{
    const scores=[0,0,0];
    let negate=0;
    const colors=sequence.map(word=>{
      if(['not','never','no','hardly'].includes(word)){negate=3;return -1}
      if(['but','and','yet'].includes(word))negate=0;
      const flip=negate-->0;
      if(!seen.has(word))return -1;
      const likelihood=models.map(({counts,total})=>Math.log(((counts.get(word)||0)+1)/(total+seen.size)));
      if(flip&&Math.abs(likelihood[0]-likelihood[2])>.5){
        [likelihood[0],likelihood[2]]=[likelihood[2],likelihood[0]];negate=0;
      }
      likelihood.forEach((v,i)=>scores[i]+=v);
      return Math.max(...likelihood)-Math.min(...likelihood)>.5?likelihood.indexOf(Math.max(...likelihood)):-1;
    });
    const scale=scores.map(x=>Math.exp(x-Math.max(...scores)));
    return {scores:scale.map(x=>x/scale.reduce((a,b)=>a+b,0)),colors};
  }
}
function language(){
  const classify=train(),labels=['Positive','Neutral','Negative'];
  const samples=['Strong sales lift profits above expectations','Company announces annual meeting on Monday','Shares drop as weak demand hurts sales'];
  sheet.innerHTML=`<h2>Read the sentiment.</h2>
    <p>Type a short English sentence or headline. The colours show which words influence the result.</p>
    <label class="headline">Your text<input type="text" maxlength="156" autocomplete="off" spellcheck="false" placeholder="Enter a sentence or headline"></label>
    <div class="chips samples">${['Growth','Meeting','Losses'].map(s=>'<button>'+s+'</button>').join('')}</div>
    <div class="labVisual tone">
      <div class="tokens"></div>
      <div class="reading" aria-live="polite"></div>
      ${labels.map((v,i)=>'<div class="score t'+i+'"><span>'+v+'</span><i><b></b></i><strong></strong></div>').join('')}
    </div>
    <p class="fine">A Naive Bayes model learns from 90 examples in this browser. A short rule handles negation. The model can miss nuance, mixed feelings and sarcasm. My research uses FinBERT and VADER.</p>`;
  const inp=$('input'),tokens=$('.tokens'),reading=$('.reading'),opts=all('.samples button');
  function inspect(){
    const seq=words(inp.value),{scores,colors}=classify(seq),has=colors.some(x=>x>=0);
    opts.forEach((b,k)=>b.setAttribute('aria-pressed',String(inp.value===samples[k])));
    tokens.replaceChildren();
    seq.forEach((word,i)=>{
      const term=document.createElement('span');term.textContent=word;term.className='t'+colors[i];tokens.append(term);
      term.style.animationDelay=Math.min(10,i)*20+'ms';
    });
    const best=scores.indexOf(Math.max(...scores));
    reading.textContent=has?labels[best]+' sentiment':seq.length?'No distinctive words recognised':'Type a sentence above';
    all('.score').forEach((row,i)=>{
      const v=(scores[i]*100).toFixed(1)+'%';
      row.querySelector('b').style.width=has?v:'0%';
      row.querySelector('strong').textContent=has?v:'—';
    });
  }
  function choose(i){inp.value=samples[i];inspect()}
  opts.forEach((btn,i)=>btn.onclick=()=>choose(i));inp.oninput=inspect;choose(0);
}
})();
