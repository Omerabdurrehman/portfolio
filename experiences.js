// Loaded on demand. Inputs and draft content stay in memory.
import {drawing} from './perception.js?v=10';
import {paths} from './hub.js?v=10';
const ui=window.studio10,app=window.omerPortfolio,f=window.forecastDemo;
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const label=t=>`<span class="eyebrow">${t}</span>`;
const action=(dest,t,kind='')=>`<button class="action ${kind}" data-dest="${dest}">${t}</button>`;
const linkCase=(i,t)=>`<button class="action" data-case-study="${i}">${t} ↗</button>`;
const titles=app.projects.map(x=>x[0]);
const data=[
 ['Python, Random Forest, FinBERT, VADER, FastAPI','Apple and Microsoft price history and financial headlines','The next adjusted closing price','23.7% lower RMSE for Apple and 21.7% for Microsoft versus a technical-only Random Forest over 60 test days per stock.','Training used only earlier observations at each step. These short test periods cannot establish that news always helps.'],
 ['YOLOv8, Python, Google Colab','Labelled waste images with a separate test set','Classes and bounding boxes','85.6% mAP at IoU 0.50 and 66.5% mAP across IoU 0.50 to 0.95.','I checked missed objects and class confusion. Tighter overlap thresholds make poor box placement more visible.'],
 ['Python, Ollama, local language models','Technical notes supplied by the user','README files, portfolio entries and social posts','The workflow produces a draft and checks its claims against the original notes.','The local model can introduce inaccuracies. The review stage keeps the source notes available for human verification.'],
 ['Arduino, I²C, C++','Light readings and traffic signal states','Coordinated lights for four approaches','Two boards coordinate signal timing and switch into night mode.','A non-blocking state machine keeps the controller responsive between signal changes.'],
 ['Embedded C, AT89C51, ADC0804','Temperature and humidity sensors','LCD readings and LED status','The prototype displays conditions and flags changes with LEDs.','An ADC converts analogue measurements into values the microcontroller can process.'],
 ['Arduino, ultrasonic sensor','Distance from the tank sensor to the water surface','Pump control and water-level indicators','The controller switches a pump at preset thresholds.','Thresholds connect sensor readings to the pump state, buzzer and display.'],
 ['AT89C51, sensor, buzzer','Changes in the fire sensor state','LCD status and audible alert','The prototype displays a sensor change and activates an alarm.','A hardware demonstration for testing the sensing and alert path.']
];
const featureGroups=[
 ['Experiments',[['challenge','Can you fool my AI?','Draw a digit','ink'],['beat','Beat my model','Five forecasts','chart'],['tune','Model playground','Tune a forest','sliders'],['lab/3','AI lab','Five live demos','lab']]],
 ['Explore the portfolio',[['brain','Inside my brain','3D skills map','network'],['stars','Connect the stars','Link AI tools','stars'],['scan','AI vision mode','Scan this page','scan'],['display','Display settings','Lighting & motion','sun']]],
 ['For recruiters',[['role','Match a job','Find evidence','match'],['why','Why hire me?','Three examples','play'],['compare','Compare projects','Open 3D views','layers'],['resumes','Choose a CV','Three specialties','file'],['saved','Saved projects','Share a shortlist','heart'],['share','Share portfolio','QR code','qr']]]
];
const icons={
 ink:'M3 20l2-6L17 2l5 5-12 12-7 1Zm12-16 5 5M4 16l4 4M14 21h7',chart:'M3 4v16h18M6 15l5-6 4 3 6-8m-5 0h5v5',
 sliders:'M4 6h7m4 0h6M4 12h1m5 0h11M4 18h9m5 0h3M11 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z',
 lab:'M9 3h6M10 3v6L3 19q0 2 2 2h14q2 0 2-2L14 9V3M7 14h10',network:'M4 6l8 6 8-8M4 18l8-6 8 8M4 6v12M20 4v16M2 4h4v4H2zM2 16h4v4H2zM10 10h4v4h-4zM18 2h4v4h-4zM18 18h4v4h-4z',
 stars:'M4 8l6 10 9-12M2 8h4M4 6v4m4 8h4m-2-2v4m6-14h6m-3-3v6',scan:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M1 12h22',sun:'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',match:'M14 21H4V3h16v10M8 8h8m-8 4h5m1 5 3 3 5-6',play:'M8 4v16l13-8z',layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',file:'M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8m-8 4h6',heart:'M12 21C-9 6 7-1 12 7c5-8 21-1 0 14Z',qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 0v4h3m4-7v1m0 6h-1'
};
function discover({body}){
 body.innerHTML=`<div class="explore10">${featureGroups.map(([heading,cards])=>`<section>${label(heading)}<div class="picks10">${cards.map(([dest,name,desc,icon])=>`<button class="pick10" data-dest="${dest}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[icon]}"/></svg><span><b>${name}</b><small>${desc}</small></span><i>↗</i></button>`).join('')}</div></section>`).join('')}
 <div class="actions8">${action('ask','Ask Omer','hot')}${action('terminal','Terminal')}${action('recruiter','Recruiter mode')}<button class="secret10" data-dest="gravity" title="Switch on gravity" aria-label="Gravity Easter egg">◌</button></div></div>`;
}
function challenge({body}){
 body.innerHTML=`<div class="round10"></div><div class="draw10"></div><div class="score10" role="status"></div>
 <div class="actions8"><button class="action hot" id="lock10" disabled>Check my digit</button><button class="action" id="again10">Restart</button>${action('beat','Play a forecast game ↗')}</div>
 <div class="dash10">${label('Live inference · on this device')}<div><canvas width="12" height="12" aria-label="Input pixels sent to the network"></canvas>
 <span>Top digit<b>–</b></span><span>Confidence<b>–</b></span><span>Inference<b>–</b></span></div><small>12 × 12 input · Time measures the neural network pass only. Confidence is the model’s estimate.</small></div>`;
 const board=$('.draw10',body),round=$('.round10',body),status=$('.score10',body),lock=$('#lock10',body);
 const fields=all('.dash10 b',body),pixels=$('.dash10 canvas',body).getContext('2d');
 let attempt,turn,points,scored,targets;
 const dispose=drawing(board,info=>{
   attempt=info;lock.disabled=!info;
   fields.forEach(b=>b.textContent='–');pixels.clearRect(0,0,12,12);
   if(!info)return;
   const top=info.guesses[0];fields[0].textContent=top.digit;
   fields[1].textContent=(top.value*100).toFixed(1)+'%';fields[2].textContent=info.elapsed<.1?'<0.1 ms':info.elapsed.toFixed(1)+' ms';
   info.input.forEach((p,i)=>{pixels.fillStyle=`rgba(143,229,255,${p})`;pixels.fillRect(i%12,Math.floor(i/12),1,1)});
 });
 $('h2',board).remove();$('p',board).remove();
 const fine=$('.fine',board);body.append(fine);
 $('#sampleInk',board).remove();$('#readInk',board).textContent='Predict again';
 const clear=$('#resetInk',board);
 function title(){
   round.innerHTML=label(`Round ${turn+1} of 3 · You ${points} / AI ${turn+Number(scored)-points}`)+`<h3>Draw a ${targets[turn]}.</h3><p>Keep it legible, but try to confuse the network. Lift your finger to see its guess, then lock in your drawing.</p>`;
 }
 function start(){
   turn=points=0;targets=[];
   while(targets.length<3){let d=Math.floor(Math.random()*10);if(!targets.includes(d))targets.push(d)}
   fresh();
 }
 function fresh(){scored=false;board.inert=false;clear.click();lock.textContent='Check my digit';status.textContent='';title()}
 lock.onclick=()=>{
   if(scored){if(turn===2)start();else{turn++;fresh()}body.parentElement.scrollTop=0;return}
   if(!attempt)return;
   const guess=attempt.guesses[0].digit,win=guess!==targets[turn];if(win)points++;
   scored=true;board.inert=true;title();
   status.textContent=(win?'You fooled it! ':'The network got it. ')+`It read ${guess}. `+(turn===2?(points>1?'You win':'The model wins')+`, ${Math.max(points,3-points)} to ${Math.min(points,3-points)}.`:'');
   lock.textContent=turn===2?'Play again':'Next digit →';
   ui.move(status,[{translate:'0 8px',opacity:0},{translate:'0 0',opacity:1}],360);
 };
 $('#again10',body).onclick=start;start();return dispose;
}
function chart(series,forecast=[],labelText='Simulated price history'){
 const both=[...series,...forecast],lo=Math.min(...both),range=Math.max(.01,Math.max(...both)-lo);
 const x=i=>12+575*i/(series.length-1),y=p=>169-146*(p-lo)/range;
 const path=list=>list.map((v,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)).join('');
 return `<svg class="chart10" viewBox="0 0 600 190" role="img" aria-label="${labelText}">
 <defs><linearGradient id="price10" x2="0" y2="1"><stop stop-color="#68d7ff" stop-opacity=".34"/><stop offset="1" stop-color="#68d7ff" stop-opacity="0"/></linearGradient></defs>
 ${[25,62,99,136,173].map(y=>`<path d="M12 ${y}H588" stroke="#9bc9ff29" stroke-dasharray="3 5"/>`).join('')}
 <path d="${path(series)}L587 186H12Z" fill="url(#price10)"/><path fill="none" d="${path(series)}" stroke="#80e5ff" stroke-width="3.2" stroke-linejoin="round"/>
 ${forecast.length?`<path fill="none" d="${path(forecast)}" stroke="#ffce7c" stroke-width="3" stroke-dasharray="6 4"/>`:''}
 <circle cx="587" cy="${y(series.at(-1))}" r="5.4" fill="#8bf2fd"/></svg>`;
}
function beat({body}){
 body.innerHTML=label('Simulated market · five rounds')+`<h3>Up or down?</h3><p>Read the last 16 prices and the news score. Pick a direction before I reveal the forest’s guess.</p>
 <div class="stage10 market10"><div></div><div></div><div></div></div>
 <div class="score10" role="status"></div>
 <div class="actions8"><button class="action hot">↑ Up</button><button class="action">↓ Down</button><button class="action hot" hidden>Next round →</button></div>
 <p class="fine">This game uses a small Random Forest trained on earlier simulated days. News scores range from −1 to +1. Synthetic prices include a news effect by design.</p>
 <div class="actions8">${action('tune','Tune the forest ↗')}${action('study','Read my research ↗')}</div>`;
 const [line,plot,stats]=all('.market10>div',body),[up,down,next]=all('.actions8 button',body),out=$('.score10',body);
 let rows,round,you,machine,played,guess;
 const num=n=>(n>0?'+':'')+n.toFixed(2);
 function score(){line.innerHTML=`<span>Round ${round+1}/5</span><strong>You ${you} &nbsp; · &nbsp; Model ${machine}</strong>`}
 function draw(){
   const k=100+round,r=rows[k];played=false;out.textContent='';
   score();plot.innerHTML=chart(rows.slice(k-15,k+1).map(r=>r.base));
   stats.innerHTML=`<span>Last ${r.base.toFixed(2)}</span><span>News ${num(r.x[2])}</span>`;
   guess=f.forest(rows.slice(0,k),3,f.seed(1234+k))(r.x);
   up.hidden=down.hidden=false;next.hidden=true;
 }
 function start(){rows=f.sample(10+Math.floor(Math.random()*100000));round=machine=you=0;draw()}
 function choose(higher){
   if(played)return;
   played=true;const k=100+round,r=rows[k],actual=r.y>=0;
   you+=Number(actual===higher);machine+=Number(actual===(guess>=0));score();
   plot.innerHTML=chart(rows.slice(k-15,k+2).map(r=>r.base));
   stats.innerHTML=`<span>Actual ${num(r.y)}</span><span>Model ${num(guess)}</span>`;
   out.textContent=`You chose ${higher?'up':'down'}. The model chose ${guess>=0?'up':'down'}. The price ${actual?'rose':'fell'} to ${(r.base+r.y).toFixed(2)}. `+(round===4?(you===machine?'It’s a tie.':you>machine?'You beat the model!':'The model wins this time.'):'');
   ui.move(plot,[{opacity:.35},{opacity:1}],330);
   up.hidden=down.hidden=true;next.hidden=false;next.textContent=round===4?'Play again':'Next round →';next.focus({preventScroll:true});
 }
 up.onclick=()=>choose(true);down.onclick=()=>choose(false);next.onclick=()=>{if(round===4)start();else{round++;draw()}up.focus({preventScroll:true})};start();
}
function tune({body}){
 body.innerHTML=label('Random forest · walk-forward testing')+`<h3>Build a better forecast.</h3>
 <p>Train on the same simulated history. Adjust the trees, depth and news signal to see what changes over 30 unseen days.</p>
 <div class="stage10 market10"><div><span>● Actual</span><span>┅ Forecast</span></div><div class="trace10"></div><div role="status"></div></div>
 <div class="tuning10"><label>Trees <output>14</output><input type="range" min="1" max="30" value="14"></label><label>Max depth <output>5</output><input type="range" min="1" max="8" value="5"></label></div>
 <div class="actions8"><label class="labSwitch"><input type="checkbox" checked><i></i>Use news</label><button class="action">New sample</button><button class="action">Reset</button></div>
 <p class="fine">Lower RMSE means smaller errors. Direction counts days when the forecast and price moved the same way. Simulated scores are separate from my conference results.</p>${action('beat','Beat my model ↗')}`;
 const [trees,depth,news]=all('input',body),[sample,reset]=all('.actions8 button',body);
 const plot=$('.trace10',body),stats=plot.nextElementSibling;
 let rows=f.sample(985),timer;
 function calculate(){
   clearTimeout(timer);
   for(const slider of [trees,depth])slider.previousElementSibling.value=slider.value;
   const rng=f.seed(885),values=[],actual=[];let right=0,error=0;
   stats.textContent='Fitting trees…';
   function batch(){
     for(let n=0;n<4&&actual.length<30;n++){
       const k=actual.length+100,r=rows[k];
       const change=f.forest(rows.slice(0,k),news.checked?3:2,rng,+trees.value,+depth.value)(r.x);
       values.push(r.base+change);actual.push(r.base+r.y);
       right+=Number((r.y>=0)===(change>=0));error+=(r.y-change)**2;
     }
     if(actual.length<30){timer=setTimeout(batch,0);return}
     plot.innerHTML=chart(actual,values,'Actual and predicted prices over 30 simulated days');
     stats.innerHTML=`<b>RMSE ${Math.sqrt(error/30).toFixed(2)}</b><span>Direction ${right}/30</span>`;
   }
   timer=setTimeout(batch,60);
 }
 trees.oninput=depth.oninput=calculate;news.onchange=()=>{window.portfolioUI.squash(news.nextElementSibling);calculate()};
 sample.onclick=()=>{rows=f.sample(Math.floor(Math.random()*999999)+3);calculate()};
 reset.onclick=()=>{rows=f.sample(985);trees.value=14;depth.value=5;news.checked=true;calculate()};
 calculate();return ()=>clearTimeout(timer);
}

// Only match explicit terminology. Never insert visitor text into markup.
const skills=[
 ['Python',/python\b/,0],['Computer vision',/computer vision|object detection|image recognition|image processing/,1],
 ['YOLOv8',/yolo(?:v?8)?\b/,1],['Google Colab',/(?:google )?colab\b/,1],['Random Forest',/random forests?\b/,0],
 ['Forecasting',/forecast(?:ing|s)?\b|time[- ]series|stock predict/,0],['Model evaluation',/model evaluation|cross.validation|walk.forward|rmse\b|backtest/,0],
 ['NLP',/nlp\b|natural language processing|sentiment analysis/,0],['FinBERT',/(?:fin)?bert\b/,0],['VADER',/vader\b/,0],
 ['Machine learning',/machine learning|ml\b|predictive model/,0],['FastAPI',/fastapi\b/,0],
 ['Local language models',/llms?\b|language models?\b|generative ai/,2],['Ollama',/ollama\b/,2],
 ['scikit-learn',/scikit[- ]?learn|sklearn/,'stack/0'],['TensorFlow',/tensorflow/,'stack/0'],
 ['Data preparation',/preprocess|data (?:cleaning|preparation|analysis|processing)/,'jobs/2'],['Deep learning',/deep learning/,'jobs/2'],
 ['Flutter',/flutter/,'jobs/3'],['Firebase',/firebase/,'stack/3'],['Dart',/dart\b/,'stack/3'],
 ['SQL',/sql\b/,'recruiter'],['Git',/git\b/,'recruiter'],['C++',/c\+\+/,3],['Arduino',/arduino/,3],['Embedded systems',/embedded|microcontrollers?/,4],
 ['Research',/research|conference|scientific/,'study'],['Engineering degree',/bachelor|bsc\b|engineering degree/,'jobs/5']
];
const other=['AWS','Docker','Kubernetes','PyTorch','Azure','GCP','Spark','Kafka','Tableau','Power BI','Java','JavaScript','React','Hadoop','Airflow','Databricks','LangChain','RAG','MLflow','MLOps','Snowflake','pandas','NumPy','Django','Flask','OpenCV','PostgreSQL','Linux','Excel','PhD','Master’s','MongoDB','Scala','Rust','MATLAB','Keras'];
export function matches(text){
 const normalized=text.toLowerCase().replace(/\s+/g,' ');
 const found=skills.filter(([,pattern])=>new RegExp('\\b(?:'+pattern.source+')').test(normalized));
 const gaps=other.filter(t=>new RegExp('\\b'+(t==='Master’s'?"master(?:['’]?s)?":t)+'\\b','i').test(normalized));
 return {found,gaps};
}
function role({body}){
 body.innerHTML=label('For recruiters · local keyword matching')+`<h3>What does the role need?</h3>
 <p>Paste a description to find supporting projects and experience. The text stays in this tab and disappears when you leave this panel.</p>
 <textarea class="job10" maxlength="16000" rows="5" placeholder="For example, we need an ML engineer with Python, NLP, FastAPI and computer vision experience…" aria-label="Job description" autocomplete="off" spellcheck="false"></textarea>
 <div class="actions8"><button class="action hot">Find evidence</button><button class="action">Try an example</button><button class="action bare">Clear</button></div>
 <section class="results10" aria-live="polite"></section><p class="fine">This checks a limited vocabulary. It can’t infer proficiency, interpret exclusions or assess years of experience. Review the linked work for context.</p>`;
 const input=$('textarea',body),out=$('.results10',body),[run,sample,clear]=all('.actions8 button',body);
 function check(){
   const {found,gaps}=matches(input.value);
   if(!input.value.trim()){out.textContent='Enter a role or try the example.';input.focus();return}
   const groups=new Map();
   for(const [skill,,dest] of found){
     if(!groups.has(dest))groups.set(dest,[]);
     groups.get(dest).push(skill);
   }
   const groupName=dest=>{
     if(typeof dest==='number')return titles[dest];
     if(dest==='study')return 'IEEE conference presentation';
     if(dest==='recruiter')return 'Profile and tools';
     const [type,i]=dest.split('/'),entry=app.sections[type][i];return entry[type==='jobs'?1:0];
   };
   out.innerHTML=`<h4>${found.length?found.length+' matching '+(found.length===1?'term':'terms'):'No matching terms found'}</h4>${[...groups].sort((a,b)=>b[1].length-a[1].length).map(([dest,tags])=>`<button class="proof10" ${typeof dest==='number'?'data-case-study':'data-dest'}="${dest}"><span><strong>${groupName(dest)}</strong><small>${tags.join(' · ')}</small></span>↗</button>`).join('')}
   ${gaps.length?`<p>Other terms without a portfolio example here</p><b>${gaps.join(' · ')}</b>`:''}
   <div class="actions8">${action('resumes','Choose a CV ↓')}${action('letter','Contact Omer ↗')}</div>`;
   ui.move(out,[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],300);
 }
 run.onclick=check;
 input.oninput=()=>out.replaceChildren();
 sample.onclick=()=>{input.value='We’re hiring an ML engineer to build Python forecasting pipelines, work with NLP and computer vision, and serve models with FastAPI and Docker.';check()};
 clear.onclick=()=>{out.replaceChildren();input.value='';input.focus()};
 return ()=>{input.value=''};
}
function why({body}){
 const slides=[
 ['01 / Forecasting','23.7%','lower RMSE for Apple','I tested whether financial headlines improved next-day forecasts. In a 60-day test, adding sentiment reduced Apple RMSE from 3.84 to 2.93 versus a technical-only Random Forest.','study','Compare results'],
 ['02 / Computer vision','85.6%','mAP at an IoU threshold of 0.50','I trained YOLOv8 to locate waste. On unseen images, mAP fell to 66.5% across IoU thresholds of 0.50 to 0.95. Those stricter tests helped me examine box placement.','work/1','Inspect the detector'],
 ['03 / Local NLP','3','kinds of documents from project notes','I built Portfolio-Pilot to turn technical notes into README files, portfolio entries and LinkedIn drafts. I used Ollama to keep generation local and added a step to check claims against the notes.','work/2','See the workflow']
 ];
 body.innerHTML=label('Three examples from my work')+`<h3>How I take a model from idea to test.</h3><div class="stage10 whySlide" aria-live="polite"></div><div class="actions8"><button class="action" aria-label="Previous example">←</button><span></span><button class="action" aria-label="Next example">→</button>${action('role','Match a job') }${action('letter','Contact me ↗','hot')}</div>`;
 let i=0;
 const slide=$('.whySlide',body),[back,next]=all('.actions8 button',body);
 function paint(dir=0){
   i=(i+dir+3)%3;const [topic,value,subtitle,p,dest,title]=slides[i];
   slide.innerHTML=label(topic)+`<strong>${value}</strong><b>${subtitle}</b><p>${p}</p>${action(dest,title+' ↗')}`;
   $('.actions8 span',body).textContent=(i+1)+' / 3';
   ui.move(slide,[{opacity:.45,translate:(dir*20)+'px 0'},{opacity:1,translate:'0 0'}],400);
 }
 body.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();paint(e.key==='ArrowLeft'?-1:1)}};
 back.onclick=()=>paint(-1);next.onclick=()=>paint(1);paint();
 return ()=>body.onkeydown=null;
}
function compare({body}){
 const choices=window.portfolioUI.ids();
 const a=choices[0]??0,b=choices[1]??(a?0:1);
 const select=(n,i)=>`<label>Project ${n}<select aria-label="Project ${n}">${titles.map((s,k)=>`<option value="${k}" ${k===i?'selected':''}>${s}</option>`).join('')}</select></label>`;
 body.innerHTML=label('Side by side')+`<h3>Compare the work.</h3><div class="duo10">${select(1,a)}${select(2,b)}</div><div class="comparison10" aria-live="polite"></div><div class="actions8">${action('saved','Saved projects')}${action('work','All projects ↗')}</div>`;
 const selectors=all('select',body),out=$('.comparison10',body);
 function paint(){
   const [a,b]=selectors.map(el=>+el.value);
   selectors.forEach((el,k)=>[...el.options].forEach((opt,i)=>opt.disabled=i===(k?a:b)));
   out.innerHTML=`<div class="compareNames10 duo10"><b>${titles[a]}</b><b>${titles[b]}</b></div>`+['Technology','Data or input','Output','Result','How I approached it'].map((title,i)=>`<div>${label(title)}<div class="duo10"><p>${data[a][i]}</p><p>${data[b][i]}</p></div></div>`).join('')+
    `<div class="duo10">${[a,b].map(i=>`<div>${linkCase(i,'3D view')}</div>`).join('')}</div>`;
   all('.duo10:last-child>div',out).forEach((row,k)=>row.append(window.portfolioUI.heart(k?b:a)));
   ui.move(out,[{opacity:.35},{opacity:1}],280);
 }
 selectors.forEach(s=>s.onchange=paint);paint();
}
function shared({body}){
 const ids=ui.readShared(new URL(location.href).searchParams.get('projects'));
 body.innerHTML=label('Shared shortlist')+`<h3>${ids.length?'Selected projects':'No projects found'}</h3>
 <p>${ids.length?'Open a case study or use a heart to save a project in this browser.':'This link contains no recognised projects. Browse the full collection instead.'}</p>
 <div class="savedRows">${ids.map(i=>`<div class="savedPair"><button class="savedOpen" data-case-study="${i}"><strong>${titles[i]} ↗</strong><small>${data[i][0]}</small></button></div>`).join('')}</div>
 <div class="actions8">${action('recruiter','Recruiter mode','hot')}${action('work','Browse projects')}${action('letter','Contact me ↗')}</div>`;
 all('.savedPair',body).forEach((row,n)=>row.append(window.portfolioUI.heart(ids[n])));
}
function resumes({body}){
 const versions=[['AI/ML','CV','Model development, computer vision and NLP'],['Data science','Data-Science','Feature engineering, evaluation and forecasting'],['Research','Research','Conference presentation, study design and findings']];
 body.innerHTML=label('One-page PDFs')+`<h3>Choose a focus.</h3><p>Each version highlights a different part of my experience.</p>${versions.map(([name,file,desc])=>{
   const href='assets/Omer-Abdur-Rehman-'+file+'.pdf';
   return `<div class="resume10"><span><b>${name}</b><small>${desc}</small></span><a class="action bare" href="${href}" target="_blank" rel="noopener" aria-label="Preview ${name} CV">View ↗</a><a class="action" href="${href}" download aria-label="Download ${name} CV">PDF ↓</a></div>`;
 }).join('')}<div class="actions8">${action('letter','Get in touch ↗','hot')}${action('role','Match a job')}</div>`;
}
function share({body}){
 const home=$('link[rel=canonical]').href;
 body.innerHTML=`<div class="qr10"><img src="assets/portfolio-qr.svg" alt="QR code for Omer’s portfolio" width="210" height="210"><section>${label('Scan to open')}<h3>Take the portfolio with you.</h3><a href="${home}">${new URL(home).host}/portfolio/</a><div class="actions8"><button class="action hot">Copy link</button><a class="action" href="assets/portfolio-qr.svg" download>Save QR ↓</a></div><output role="status"></output></section></div>`;
 $('button',body).onclick=async()=>{$('output',body).textContent=await app.copyText(home)?'Portfolio link copied.':home};
}
function display({body}){
 body.innerHTML=label('On this device')+`<h3>Lighting and motion.</h3><p>Local time switches daylight on at 7 am and off at 7 pm. Use the hanging lamp to switch to manual lighting.</p><div class="controls10"></div><p>Adaptive mode checks device capacity and frame timing, then adjusts globe resolution and decorative effects. Page scrolling stays native.</p><div class="controls10"></div><p role="status"></p>`;
 const [a,b]=all('.controls10',body),status=$('[role=status]',body);
 function controls(group,options,get,set){
   group.innerHTML=options.map(([k,t])=>`<button class="action" value="${k}">${t}</button>`).join('');
   const update=()=>all('button',group).forEach(el=>el.setAttribute('aria-pressed',String(get()===el.value)));
   all('button',group).forEach(el=>el.onclick=()=>{set(el.value);update();read()});update();
 }
 const root=document.documentElement;
 const read=()=>status.textContent=`${root.dataset.theme==='light'?'Daylight':'Night'} · ${ui.low()?'Lighter rendering':'Full rendering'}${ui.reduced.matches?' · Reduced motion enabled':''}`;
 controls(a,[['auto','Local time'],['light','Daylight'],['dark','Night']],()=>root.dataset.dayMode==='auto'?'auto':root.dataset.theme,ui.lighting);
 controls(b,[['auto','Adaptive'],['full','Full'],['lite','Lightweight']],()=>ui.quality,ui.power);
 read();document.addEventListener('powerchanged',read);return ()=>document.removeEventListener('powerchanged',read);
}

function brain({body}){
 const nodes=[
   ['Forecasting','My stock predictor combines price history and headline features.','work/0'],
   ['News','I used FinBERT and VADER to score financial news.','stack/2'],
   ['Experiments','Try training a forest on a simulated series.','tune'],
   ['Vision','I trained a waste detector on labelled images.','work/1'],
   ['Detection','Try a general object detector on a photo.','lab/1'],
   ['Neural nets','Challenge the handwriting network and inspect its output.','challenge'],
   ['Local LLMs','Ollama turns technical project notes into draft documents.','work/2'],
   ['Research','Compare performance on Apple and Microsoft.','study'],
   ['Sensors','Hardware projects taught me to connect data and control.','work/3']
 ];
 body.innerHTML=label('An interactive map of my work')+`<h3>Follow a connection.</h3><p>Drag to rotate the network. Select a node to explore its project.</p>
 <div class="network10 stage10" tabindex="0" aria-label="Rotate skills map with left and right arrow keys">
 <canvas aria-hidden="true"></canvas>${nodes.map(([n],i)=>`<button aria-label="${n}" title="${n}">${i+1}</button>`).join('')}<span></span></div>
 <div class="brain10"><button aria-label="Previous node">←</button><div aria-live="polite"></div><button aria-label="Next node">→</button></div>`;
 const scene=$('.network10',body),canvas=$('canvas',scene),ctx=canvas.getContext('2d'),buttons=all('button',scene);
 const detail=$('.brain10 div',body);
 let yaw=0,pitch=.03,selected=0,frame=0,drag=null,dragged=false,w,h;
 const points=nodes.map((_,i)=>{
   const lat=(Math.floor(i/3)-1)*.69,a=(i%3-1)*1.82+(i>=3&&i<6 ? .08 : 0);
   return [Math.sin(a)*Math.cos(lat),Math.sin(lat),Math.cos(a)*Math.cos(lat)];
 });
 const edges=[[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[2,5],[3,4],[4,5],[3,6],[3,7],[4,7],[4,8],[5,8],[6,7],[7,8],[0,2],[3,5],[6,8]];
 function draw(){
   frame=0;ctx.clearRect(0,0,w,h);
   const pts=points.map(([x,y,z])=>{
     const z1=Math.cos(yaw)*z-Math.sin(yaw)*x,u=Math.cos(yaw)*x+Math.sin(yaw)*z;
     const v=Math.cos(pitch)*y-Math.sin(pitch)*z1,d=Math.sin(pitch)*y+Math.cos(pitch)*z1;
     const lens=3.7/(4.1-d);
     return [w*(.5+.39*lens*u),h*(.5+.485*lens*v),lens];
   });
   ctx.lineWidth=1;
   for(const [i,j] of edges){
     const [x,y]=pts[i],[a,b]=pts[j],on=i===selected||j===selected;
     ctx.strokeStyle=on?'#ffda92':'#79cfff56';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
     for(let t=1;t<6;t++){
       ctx.fillStyle=on?'#fff3be':'#88cbff7a';ctx.beginPath();ctx.arc(x+(a-x)*t/6,y+(b-y)*t/6,t===3?2:1,0,Math.PI*2);ctx.fill();
     }
   }
   buttons.forEach((b,i)=>{
     const [x,y,d]=pts[i];b.style.transform=`translate3d(${x-20}px,${y-20}px,0) scale(${d})`;b.style.zIndex=i===selected?20:Math.round(d*10);b.style.opacity=String(i===selected?1:Math.min(1,d));
   });
   const tip=$('span',scene),[x,y]=pts[selected];
   tip.style.left=Math.max(65,Math.min(w-65,x))+'px';tip.style.top=(y<63?y+25:y-48)+'px';
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function resize(){
   w=scene.clientWidth;h=scene.clientHeight;const d=Math.min(devicePixelRatio,ui.low()?1:2);
   canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);request();
 }
 function choose(i,centre=false){
   selected=(i+nodes.length)%nodes.length;
   const [name,info,target]=nodes[selected];
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===selected)));
   $('span',scene).textContent=name;
   detail.innerHTML=`<strong>0${selected+1} · ${name}</strong><p>${info}</p>${action(target,'Explore ↗','bare')}`;
   if(centre){const [x,y,z]=points[selected];yaw=-Math.atan2(x,z);pitch=Math.asin(y)*.45}
   request();
 }
 scene.onpointerdown=e=>{
   if(e.button||!e.isPrimary)return;
   dragged=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
   e.target.setPointerCapture(e.pointerId);
 };
 scene.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(Math.hypot(x,y)<5&&!dragged)return;
   dragged=true;yaw=drag.yaw+x*.012;pitch=Math.max(-.95,Math.min(.95,drag.pitch-y*.008));request();
 };
 scene.onpointerup=scene.onpointercancel=()=>drag=null;
 scene.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();choose(selected+(e.key==='ArrowLeft'?-1:1),true)}};
 buttons.forEach((b,i)=>b.onclick=e=>{if(!e.detail||!dragged)choose(i)});
 const [prev,next]=all('.brain10>button',body);prev.onclick=()=>choose(selected-1,true);next.onclick=()=>choose(selected+1,true);
 choose(0);resize();const observer=new ResizeObserver(resize);observer.observe(scene);
 return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
}
function stars({body}){
 const nodes=[['Prices',18,23],['Images',49,14],['Notes',80,28],['Ollama',21,72],['Forest',55,83],['YOLOv8',82,63]];
 const pairs=[[0,4,'I train a Random Forest on technical features and news sentiment.'],[1,5,'YOLOv8 predicts a class and bounding box for each object.'],[2,3,'Ollama drafts documents from technical project notes.']];
 body.innerHTML=label('Three connections')+`<h3>Connect the stars.</h3><p>Select an input and the model I used with it. Complete all three paths to reveal the projects.</p>
 <div class="stage10 stars10"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>${nodes.map(([name,x,y])=>`<button style="left:${x}%;top:${y}%"><i>✦</i>${name}</button>`).join('')}</div>
 <div class="score10" role="status">0 / 3 · Choose a star.</div><div class="actions8"><button class="action">Reset</button></div>`;
 const buttons=all('.stars10 button',body),svg=$('.stars10 svg',body),status=$('[role=status]',body),reset=$('.actions8 button',body);
 let start=-1,count=0;
 function select(i){
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));start=i;
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
   if(start<0){select(i);status.textContent=nodes[i][0]+' selected. Choose a related star.';return}
   const a=start;select(-1);
   if(a===i){status.textContent='Choose another star.';return}
   const idx=pairs.findIndex(([p,q])=>p===Math.min(a,i)&&q===Math.max(a,i));
   if(idx<0){status.textContent=`${count} / 3 · Try another pair. Match a type of data with a model.`;return}
   const [,x,y]=nodes[a],[,u,v]=nodes[i];
   svg.insertAdjacentHTML('beforeend',`<path pathLength="1" d="M${x} ${y}Q${(x+u)/2+9} ${(y+v)/2} ${u} ${v}"/>`);
   count++;buttons[a].disabled=buttons[i].disabled=true;
   status.textContent=`${count} / 3 · ${count===3?'All connected! ':''}${pairs[idx][2]}`;
   reset.insertAdjacentHTML('beforebegin',linkCase(idx,titles[idx]));
 });
 reset.onclick=()=>stars({body});
}
export function caseStudy(i,origin){
 if(!data[i])return;
 const modal=$('#case10'),r=origin.getBoundingClientRect(),source=origin.closest('.projectPair,.recruitPair,.savedPair')||origin;
 const start=source.getBoundingClientRect();
 const [tech,input,output,metric,context]=data[i],stages=paths[i];
 modal.innerHTML=`<div class="caseHead"><b>OMER<span>.</span></b>${label('Project 0'+(i+1)+' / 07')}<button aria-label="Close case study" autofocus>×</button></div>
 <div class="caseGrid"><section>${label(app.projects[i][1])}<h2>${titles[i]}</h2><p>${app.projects[i][2]}</p>
 <div class="metric10">${label('Result')}<strong>${metric}</strong><p>${context}</p></div>
 <div class="actions8">${action('work/'+i,'Project details ↗','hot')}${i<3?action('lab/'+i,'Related demo ↗'):action('compare','Compare ↗')}${i===0?action('study','Research ↗'):''}</div></section>
 <section class="stage10 inspect10">${label('3D architecture · 04 layers')}
 <div class="space10"><div class="stack10">${stages.map(([name],k)=>`<button style="--z:${k-1.5};--tone:${[208,188,174,38][k]}" aria-label="Layer ${k+1}, ${name}"><span>0${k+1} / ${name}</span></button>`).join('')}</div></div>
 <label>Layer spacing <input type="range" min="0" max="100" value="84" aria-label="Layer spacing"></label>
 <div class="parts10">${stages.map(([name])=>`<button>${name}</button>`).join('')}</div><output role="status"></output></section>
 <div class="specs10">${[['Technology',tech],['Input',input],['Output',output]].map(([k,v])=>`<section>${label(k)}<p>${v}</p></section>`).join('')}</div></div>`;
 const stack=$('.stack10',modal),plane=$('.space10',modal),layers=all('.stack10 button',modal),btns=all('.parts10 button',modal),range=$('input',modal),out=$('output',modal);
 function gap(){stack.style.setProperty('--gap',(8+Number(range.value)*.61)+'px')}
 function choose(n){
   for(const group of [btns,layers])group.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   out.textContent=stages[n][1];ui.move(out,[{opacity:.32},{opacity:1}],300);
 }
 btns.forEach((b,n)=>b.onclick=layers[n].onclick=()=>choose(n));
 range.oninput=gap;gap();choose(0);
 plane.onpointermove=e=>{
   if(ui.reduced.matches||e.pointerType!=='mouse')return;
   const r=plane.getBoundingClientRect();stack.style.setProperty('--yaw',(-26+((e.clientX-r.x)/r.width-.5)*45)+'deg');
 };
 plane.onpointerleave=()=>stack.style.removeProperty('--yaw');
 modal.showModal();modal.scrollTop=0;
 const width=modal.clientWidth,height=modal.clientHeight;
 const sourceFrame={transform:`translate3d(${start.x}px,${start.y}px,0) scale(${start.width/width},${Math.min(start.height,r.height+120)/height})`,opacity:.22,borderRadius:'42px'};
 const openFrame={transform:'none',opacity:1,borderRadius:'0'};
 const open=ui.move(modal,[sourceFrame,openFrame],510);
 ui.move(stack,[{opacity:.2,scale:'.75'},{opacity:1,scale:'1'}],720);
 let closing=false;
 function close(){
   if(closing)return;closing=true;
   open?.cancel();
   const fx=ui.move(modal,[openFrame,sourceFrame],300);
   const done=()=>{if(modal.open)modal.close()};
   if(fx)fx.onfinish=done;else done();
 }
 $('.caseHead button',modal).onclick=close;
 modal.oncancel=e=>{e.preventDefault();close()};
 modal.onclose=()=>{if(!modal.open){modal.replaceChildren();modal.oncancel=null;modal.onclose=null}};
}
export function mount(name,ctx){
 return {discover,beat,tune,challenge,brain,stars,role,why,compare,shared,resumes,share,display}[name](ctx);
}
