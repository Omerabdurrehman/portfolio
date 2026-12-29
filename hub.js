// Loaded only on the first panel or project request. Never send queries off-site.
const link='https://github.com/Omerabdurrehman';
const cv='assets/Omer-Abdur-Rehman-CV.pdf?v=2';
const btn=(to,text,kind='')=>`<button class="action ${kind}" data-dest="${to}">${text}</button>`;
const pdf=`<a class="action hot" href="${cv}" download>Download CV ↓</a>`;
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=s=>`<span class="eyebrow">${s}</span>`;
const samples=[
 ['Smart Stock Predictor','23.7% lower Apple RMSE vs. technical-only RF over 60 days','Random Forest, FinBERT, VADER'],
 ['Waste Detection','85.6% mAP at IoU 0.50 on unseen images','YOLOv8, Python'],
 ['Portfolio-Pilot','Drafts and checks documentation against project notes','Ollama, local language models']
];
function recruiter({body,app}){
 body.innerHTML=`<article class="brief">
   <div class="profile"><img src="assets/omer.webp" alt="Omer Abdur Rehman" width="100" height="114">
   <div>${label('AI/ML engineer  ·  Researcher')}<h3>Omer Abdur Rehman</h3>
   <p>Bahawalpur, Pakistan · Open to remote roles and research collaborations</p></div></div>
   <div class="actions8">${pdf}${btn('letter','Contact me ↗')}<a class="action" href="https://www.linkedin.com/in/omerabdurrehman" target="_blank" rel="noopener">LinkedIn ↗</a>${btn('ask','✦ Ask Omer')}</div>
   <div class="hiring10"><button data-view="role">Match a job ↗</button><button data-view="why">Why hire me?</button><button data-view="resumes">CV options ↓</button><button data-view="compare">Compare</button></div>
   <div class="sectionHead"><h4>Selected work</h4>${btn('lab/3','AI lab ↗','bare')}</div>
   <div class="caseList">${samples.map(([name,stat,tech],i)=>`<button class="caseRow" data-case-study="${i}"><span>0${i+1}</span><span><strong>${name}</strong><small>${stat}</small></span><small>${tech}</small><b>↗</b></button>`).join('')}</div>
   <div class="twoCol"><div><div class="sectionHead"><h4>AI/ML internships</h4>${btn('jobs','All roles ↗','bare')}</div>
   ${app.sections.jobs.slice(0,3).map(([time,title])=>`<div class="miniRow"><span>${title.split(' · ')[1].replace('Punjab Information Technology Board','PITB')}</span><small>${time}</small></div>`).join('')}</div>
   <div><div class="sectionHead"><h4>Education &amp; tools</h4></div>
   <p>BSc Computer Systems Engineering, The Islamia University of Bahawalpur, 2026</p><p>Python, SQL, scikit-learn, TensorFlow, Git and FastAPI</p></div></div>
   <div class="moreLinks">${btn('study','IEEE results ↗','bare')}${btn('cards','Achievements ↗','bare')}${btn('github','GitHub activity ↗','bare')}${btn('terminal','Terminal ↗','bare')}</div>
   <div class="miniRow shareRow"> <a href="mailto:${app.email}">${app.email}</a><button class="action" id="briefCopy">Copy profile link</button></div>
   <button class="action bare" data-view="share">Share by QR code ↗</button><output id="linkState" aria-live="polite"></output></article>`;
 window.portfolioUI.recruiterRows(body);
 const url=new URL(location.href);url.search='?view=recruiter';url.hash='';
 body.querySelector('#briefCopy').onclick=async()=>{
   const el=body.querySelector('#linkState');
   el.textContent=await app.copyText(url.href)?'Profile link copied':url.href;
 };
}
// Answers come only from the portfolio. Rank intent examples with TF-IDF
// on words and character trigrams. Keep contact and sensitive topics explicit.
const facts=[
 ['Who is Omer?', 'who are you tell me about yourself introduction engineer omer abdur rehman name background location located pakistan based where lives profile bio',
 'Omer Abdur Rehman is an AI/ML engineer in Bahawalpur, Pakistan. He builds forecasting, computer vision and language systems and presented his stock prediction research at IEEE ICES&T 2026.','recruiter','See the profile'],
 ['Why hire Omer?', 'why should we hire you fit best candidate strengths value differentiates suitable team contributions',
 'Omer can take a model from prepared data to evaluation and an API. In Smart Stock Predictor he combined time-series features and financial language models, checked unseen days one at a time and served predictions through FastAPI.','work/0','See the project'],
 ['What are his strongest skills?', 'tools frameworks tech stack programming languages technical strongest specialization specialisation strengths expertise python sql expertise skills use knows',
 'His main tools are Python, scikit-learn, TensorFlow and SQL. He uses YOLOv8 for vision, FinBERT and VADER for text, Ollama for local language models and FastAPI for serving predictions.','stack','Explore skills'],
 ['Has he worked with deep learning?', 'machine learning deep neural networks tensorflow cnn trained models AI ML computer vision object detection waste yolo yolov8 accuracy map',
 'Yes. He trained a YOLOv8 waste detector. On unseen images it reached 85.6% mAP at IoU 0.50 and 66.5% averaged across thresholds from 0.50 to 0.95. He also used FinBERT for financial text.','work/1','View detection results'],
 ['Explain his IEEE research.', 'conference paper publications presented ieee icest research results performance study accuracy sentiment rmse stock predictor forecasting predictions aapl apple msft microsoft random forest news',
 'He tested next-day stock forecasts on 60 trading days each for Apple and Microsoft. Against a technical-only Random Forest, the hybrid model reduced Apple RMSE from 3.84 to 2.93 USD and Microsoft RMSE from 5.12 to 4.01 USD. His follow-up examines the role of the prediction target.','study','Compare the models'],
 ['What projects has he built?', 'projects portfolio built created examples case studies best work applications show',
 'His AI projects include Smart Stock Predictor, a YOLOv8 waste detector and Portfolio-Pilot, a local language model workflow. He also built embedded systems for traffic control and greenhouse monitoring.','work','Browse all seven projects'],
 ['Where has he worked?', 'companies jobs experience internship internships career work roles job professional pitb datheon arch technologies employment years timeline',
 'Omer held three AI/ML internships in 2026 at the Punjab Information Technology Board, ARCH Technologies and Datheon. Earlier, he worked in Flutter development at PITB and game development at PK Gaming Technologies.','jobs','See dates and roles'],
 ['Where did he study?', 'education college university degree graduate graduated graduation bachelors islamia iub bsc academic qualification qualifications',
 'He earned a BSc in Computer Systems Engineering at The Islamia University of Bahawalpur, Pakistan, from 2022 to 2026. His early work included sensors and embedded control systems.','cards','View achievements'],
 ['How can I contact him?', 'email phone meeting call reach linkedin schedule interview contact get touch connect',
 'Email Omer at omerrehman000@gmail.com. You can draft a message here and send it from your own email app.','letter','Draft an email'],
 ['Can I download his CV?', 'resume curriculum vitae cv download pdf',
 'Yes. His CV covers selected projects, education, skills, experience and the conference presentation.','cv','Download CV ↓'],
 ['Is he available for work?', 'available availability open opportunities remote job hiring full time looking positions collaborations freelance join',
 'Omer is open to AI/ML roles, remote opportunities and research collaborations. Contact him directly about dates, relocation or a specific opening.','meeting','Suggest a meeting'],
 ['What has he done with NLP?', 'natural language processing local llm llms ollama finbert vader nlp documentation portfolio pilot readme generative ai',
 'He used FinBERT and VADER to score financial news. With Portfolio-Pilot, he also built a local Ollama workflow that extracts project facts, writes documentation and checks drafts against the notes.','work/2','Explore Portfolio-Pilot'],
 ['Can I try a demo?', 'demos interactive lab test live playground speech handwriting digits drawing example experiments',
 'You can draw a number, speak a digit, detect objects in a photo, analyse a headline or run a simulated forecast. Each lab explains which model it uses.','lab/3','Start drawing'],
 ['Where can I see his code?', 'open source repository repositories github coding contributions activity commits',
 'His public GitHub includes Market Pulse and the source of this portfolio. Explore the commit calendar and follow a repository link to read the code.','github','GitHub activity'],
 ['What certifications does he have?', 'certificates credentials achievements awards milestones accomplishments certification',
 'The achievements collection covers his degree, three AI/ML internships and his IEEE ICES&T conference presentation. Ask Omer directly for supporting documents.','cards','Browse achievements'],
 ['How do I connect on LinkedIn?', 'linkedin social profile',
 'Find Omer at linkedin.com/in/omerabdurrehman.','linkedin','Open LinkedIn ↗'],
 ['What did he do at PITB?', 'pitb computer vision government punjab information technology board',
 'At the Punjab Information Technology Board, Omer worked on data preparation and computer vision in August and September 2026. He previously interned there in Flutter development in 2025.','jobs/2','View the timeline'],
 ['What did he do at Datheon?', 'datheon internship training preparation',
 'In October and November 2026, Omer prepared datasets in Python, compared algorithms and evaluated model performance at Datheon.','jobs/0','View the timeline'],
 ['What did he do at ARCH Technologies?', 'arch technologies internship training preprocessing',
 'At ARCH Technologies in September and October 2026 he prepared datasets, analysed features and built Python models for applied AI projects.','jobs/1','View the timeline']
];
const terms=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ai\/ml/g,'ai ml').match(/[a-z0-9]+/g)?.filter(t=>!('a an the for in at to as and this these that he she me him his my on tell your has have had you is i we am can do with about omer please does what did show any it of how many know which where give about use can worked do done best like'.split(' ').includes(t)))||[];
const tokenize=s=>terms(s).flatMap(t=>[t,...(t.length>=4?Array.from({length:t.length-2},(_,i)=>'.'+t.slice(i,i+3)):[])]);
const vectors=facts.map(([q,k])=>new Set(tokenize(q+' '+k)));
const idf=new Map();
for(const set of vectors)for(const t of set)idf.set(t,(idf.get(t)||0)+1);
function weight(t){return (t[0]==='.'?.115:1)*Math.log((1+vectors.length)/((idf.get(t)||.25)+.25))}
export function retrieve(text){
 if(/salary|gpa|religion|marital|password|politic|\bage\b|address\b(?!.*mail)|private|date of birth/i.test(text.replace(/e-?mail address/ig,'')))return -1;
 if(/what can (you|omer|he) do/i.test(text))return 2;
 if(/\b(deep learning|computer vision|yolov8|waste detection)\b/i.test(text))return 3;
 if(/who are you|what (does|do) (he|omer|you) do\??$|\b(full name|where.*(located|live|based|from))\b/i.test(text))return 0;
 if(/\blinkedin\b/i.test(text))return 15;
 if(/\bpitb\b|punjab information/i.test(text))return 16;
 if(/\bdatheon\b/i.test(text))return 17;
 if(/\barch\b/i.test(text))return 18;
 if(/\b(year|when)\b.*graduat/i.test(text))return 7;
 if(/^(tell me about |who is |hi |hey )?omer( abdur rehman)?[.!? ]*$/i.test(text))return 0;
 if(/\b(where.*work|worked (at|for)|employers?)\b/i.test(text))return 6;
 if(/\b(buil[td]|made|created)\b.*python/i.test(text))return 5;
 const seq=new Set(tokenize(text)),norm=Math.max(1,[...seq].reduce((a,t)=>a+weight(t),0));
 if(/^(hi|hello|hey|salam|aoa)[!. ]*$/i.test(text))return 0;
 let best=0,id=-1;
 vectors.forEach((v,j)=>{
   let sum=0,exact=false;
   for(const t of seq)if(v.has(t)){sum+=weight(t);if(!t.startsWith('.')&&t!=='ai'&&t!=='ml')exact=true}
   if(sum>best&&(exact||sum>norm*.31)){best=sum;id=j}
 });
 return best/norm>.087?id:-1;
}
function ask({body}){
 body.innerHTML=`<div class="chat"><div class="chatIntro"><span class="sparkMark">✦</span><div><h3>Ask about Omer</h3><p>Search his CV, projects and research. Questions stay in this tab.</p></div></div>
 <div class="answers" aria-live="polite" role="log"></div>
 <div class="queries">${[1,2,3,4,6,8].map(i=>`<button data-fact="${i}">${facts[i][0]}</button>`).join('')}</div>
 <form><input aria-label="Question for Ask Omer" placeholder="What has he built with Python?" maxlength="256" autocomplete="off" required><button aria-label="Ask question">↑</button></form>
 <small>Local search · Answers are drawn from Omer’s portfolio.</small></div>`;
 const feed=body.querySelector('.answers'),input=body.querySelector('input');
 function respond(question,id){
   if(!question)return;
   const [,,text,to,caption]=facts[id]||[null,null,'I couldn’t find that in the portfolio. Try a project, a skill or the name of a company, or ask Omer directly.','letter','Contact Omer'];
   const exchange=document.createElement('article');
   exchange.innerHTML=`<div class="question">${escapeText(question)}</div><p>${text}</p>${to==='linkedin'?'<a class="action bare" target="_blank" rel="noopener" href="https://www.linkedin.com/in/omerabdurrehman">Open LinkedIn ↗</a>':btn(to,caption,'bare')}`;
   feed.append(exchange);
   if(feed.childElementCount>10)feed.firstElementChild.remove();
   input.value='';feed.scrollTop=feed.scrollHeight;
 }
 body.querySelectorAll('[data-fact]').forEach(el=>el.onclick=()=>respond(el.textContent,+el.dataset.fact));
 body.querySelector('form').onsubmit=e=>{e.preventDefault();const q=input.value.trim();respond(q,retrieve(q))};
 if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}

const commands=[
 ['saved','View the projects you saved in this browser.','saved'],
 ['whoami','Omer Abdur Rehman · AI/ML engineer and researcher in Bahawalpur, Pakistan.','recruiter'],
 ['skills','Python · SQL · scikit-learn · YOLOv8 · TensorFlow · FinBERT · Ollama · FastAPI','stack'],
 ['projects','Smart Stock Predictor · Waste Detection · Portfolio-Pilot · 4 hardware projects','work'],
 ['research','Compare the AAPL and MSFT forecasts from IEEE ICES&T 2026.','study'],
 ['experience','Datheon · ARCH Technologies · PITB · PK Gaming Technologies','jobs'],
 ['download-cv','Download the one-page CV.','cv'],
 ['contact','omerrehman000@gmail.com','letter'],
 ['lab','5 experiments, starting with handwritten digits.','lab/3'],
 ['achievements','Explore 5 milestones in 3D.','cards'],
 ['github','Inspect the public commit calendar.','github'],
 ['ask','Search the portfolio with a question.','ask'],
 ['orbit','Explore projects on the interactive globe.','orbit'],
 ['help','Select a command, use ↑ and ↓ for history, or type clear. Hint: hold the lamp or kite in the room.'],
 ['clear','Clear the terminal.']
];
function terminal({body,go}){
 body.innerHTML=`<div class="terminal"><div class="tty" role="log" aria-live="polite"></div><form><label for="cmd">omer@portfolio <span>~ $</span></label><input id="cmd" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="Type help" maxlength="100"><button>Run ↵</button></form>
 <div class="keys">${commands.map(([name])=>`<button>${name}</button>`).join('')}</div></div>`;
 const out=body.querySelector('.tty'),input=body.querySelector('input'),history=[];
 let pos=0;
 function intro(){out.innerHTML='<strong>OMER / PORTFOLIO</strong><br>Type a command or tap one below. Try <b>help</b> for a clue.'}
 function execute(str){
   const name=str.trim().toLowerCase();if(!name)return;
   history.push(name);pos=history.length;input.value='';
   if(name==='clear'){intro();return}
   if(['lamp','kite'].includes(name)){go(name);return}
   const [,desc,target]=commands.find(cmd=>cmd[0]===name)||[null,'Unknown command. Try help.'];
   const line=document.createElement('div');
   line.innerHTML=`<span>$ ${escapeText(name)}</span><br>${desc} ${target&&target!=='cv'?btn(target,'Open ↗','bare'):''}`;
   out.append(line);out.scrollTop=out.scrollHeight;
   if(target==='cv')go('cv');
 }
 intro();
 body.querySelectorAll('.keys button').forEach(el=>el.onclick=()=>execute(el.textContent));
 body.querySelector('form').onsubmit=e=>{e.preventDefault();execute(input.value)};
 input.onkeydown=e=>{
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){
     e.preventDefault();pos=Math.min(history.length,Math.max(0,pos+(e.key==='ArrowUp'?-1:1)));input.value=history[pos]||'';
   }else if(e.key==='Tab'&&input.value&&!e.shiftKey){
     const match=commands.filter(([c])=>c.startsWith(input.value.toLowerCase()));
     if(match.length===1&&match[0][0]!==input.value){e.preventDefault();input.value=match[0][0]}
   }
 };
 input.focus({preventScroll:true});
}
function study({body,reduce}){
 const scores=[
   ['AAPL','Apple',3.84,2.93,3.21,3.17,3.52],
   ['MSFT','Microsoft',5.12,4.01]
 ];
 body.innerHTML=`<div class="study8">${label('IEEE ICES&T 2026  /  Conference presentation')}
 <h3>Can headlines improve a forecast?</h3>
 <p>I tested one trading day at a time, using earlier data to predict the next adjusted close. Each stock had 60 test days from October to December 2024.</p>
 <div class="researchFig">
 <div class="compare"><div class="tickers"><button> AAPL </button><button> MSFT </button></div><span>RMSE · USD <br>Lower is better</span></div>
 <div class="finding" aria-live="polite"><b></b><span></span></div>
 <div id="bars8"></div><div class="ruler"><span>$0</span><span>$2</span><span>$4</span><span>$6</span></div>
 <button class="compareAll" aria-expanded="false">Compare other models +</button></div>
 <div class="studyNotes"><div><h4>What changed</h4><p>I added four sentiment features to 13 technical features. The news score combines 40% VADER with 60% of the difference between FinBERT’s positive and negative scores.</p></div>
 <div><h4>What this means</h4><p>These results cover two short test periods. Later work showed the choice of prediction target also matters. I can’t attribute every improvement to sentiment alone.</p></div></div>
 <div class="actions8">${btn('paper','Read the notebook ↗','hot')}${btn('lab/0','Try a simulation')}${btn('work/0','View architecture')}</div></div>`;
 let ticker=0,more=false;
 const options=body.querySelectorAll('.tickers button'),toggle=body.querySelector('.compareAll');
 function paint(){
   const [,name,...values]=scores[ticker],delta=(1-values[1]/values[0])*100;
   options.forEach((b,i)=>b.setAttribute('aria-pressed',String(ticker===i)));
   window.portfolioUI.glide(body.querySelector('.tickers'));
   body.querySelector('.finding b').textContent='↓ '+delta.toFixed(1)+'%';
   body.querySelector('.finding span').textContent='lower RMSE for '+name+' vs. the technical-only Random Forest';
   toggle.hidden=!!ticker;toggle.setAttribute('aria-expanded',String(more));toggle.textContent=more?'Show main comparison −':'Compare other models +';
   body.querySelector('#bars8').innerHTML=values.slice(0,more?5:2).map((v,i)=>`<div class="rbar"><div><span>${['Technical-only Random Forest','Random Forest with news','Previous close','XGBoost','LSTM · single seed'][i]}</span><b>$${v.toFixed(2)}</b></div><div><i style="width:${v*100/6}%"></i></div></div>`).join('');
   if(!reduce.matches)body.querySelectorAll('.rbar i').forEach((bar,i)=>bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{delay:i*55,duration:640,fill:'backwards',easing:'cubic-bezier(.18,.72,.25,1)'}));
 }
 options.forEach((b,i)=>b.onclick=()=>{ticker=i;more=false;paint()});
 toggle.onclick=()=>{more=!more;paint()};paint();
}
function cards({body,app,reduce}){
 const items=[
  ['IEEE ICES&T 2026','Conference presentation','Smart Stock Predictor','Nov 2026','I presented my work on next-day stock forecasts using financial headlines and technical indicators.','study','Explore the results'],
  ...app.sections.jobs.slice(0,3).map(([time,title,work],i)=>[title.split(' · ')[1],'Internship completed','AI / ML',time,work,'jobs/'+i,'View experience']),
  ['The Islamia University of Bahawalpur','Degree completed','Computer Systems Engineering','2022 – 2026','I earned my BSc in Computer Systems Engineering. My early projects connected sensors, controllers and displays to solve practical problems.','work/3','Explore hardware']
 ];
 body.innerHTML=`<div class="shelf">${label('Presentations, education & internships')}<h3>Milestones</h3>
 <div class="deck"><button class="credential"><span class="front8"></span><span class="back8"></span></button></div>
 <div class="cardNav"><button aria-label="Previous achievement">←</button><span aria-live="polite"></span><button aria-label="Next achievement">→</button></div>
 <div class="cardTabs">${['IEEE','Datheon','ARCH','PITB','Degree'].map(t=>`<button>${t}</button>`).join('')}</div>
 <p>Drag to browse or tap to turn a card over. These are summaries. Contact me for supporting documents.</p> <div class="actions8"></div></div>`;
 const card=body.querySelector('.credential'),deck=body.querySelector('.deck'),choices=body.querySelectorAll('.cardTabs button'),nav=body.querySelectorAll('.cardNav button');
 let index=0,flip=false;
 function turn(on){flip=on;card.classList.toggle('turned',on);card.setAttribute('aria-pressed',String(on));[...card.children].forEach((p,i)=>p.setAttribute('aria-hidden',String(!!i!==on)))}
 function update(i){
   index=(i+items.length)%items.length;turn(false);
   const [name,kind,what,when,text,to,cta]=items[index];
   card.style.setProperty('--hue',String([218,162,278,196,20][index]));
   card.firstElementChild.innerHTML=`<span class="folioTop"><span>O.</span> ${when}</span><strong>${name}</strong><span>${kind} · ${what}</span><span class="folioBase">Omer Abdur Rehman <i>✦</i></span>`;
   card.lastElementChild.innerHTML=`<span class="folioTop">${when} <span>✧</span></span><strong>${what}</strong><span>${text}</span>`;
   body.querySelector('.cardNav span').textContent=`0${index+1}  /  05`;
   choices.forEach((b,k)=>b.setAttribute('aria-pressed',String(index===k)));
   body.querySelector('.actions8').innerHTML=btn(to,cta+' ↗','hot')+btn('letter','Request a document');
   if(!reduce.matches)deck.animate([{opacity:.35,translate:'15px 0'},{opacity:1,translate:'0 0'}],{duration:350});
 }
 card.onclick=()=>turn(!flip);
 deck.onpointermove=e=>{
   if(reduce.matches||e.buttons||e.pointerType!=='mouse')return;
   const r=deck.getBoundingClientRect();
   card.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*16)+'deg');
   card.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*20)+'deg');
 };
 deck.onpointerleave=()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')};
 window.portfolioUI.tilt(deck,card,dir=>update(index+dir));
 nav[0].onclick=()=>update(index-1);nav[1].onclick=()=>update(index+1);choices.forEach((el,i)=>el.onclick=()=>update(i));
 body.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();update(index+(e.key==='ArrowRight'?1:-1))}};
 update(0);return ()=>{body.onkeydown=null};
}

function github({body,reduce}){
 const ctrl=new AbortController(),{signal}=ctrl;
 body.innerHTML=`<div class="gitView">${label('Omerabdurrehman  /  public repositories')}<h3>GitHub activity</h3>
 <p>Explore my public commits. Pick a repository to see when I worked on it.</p>
 <div class="repoTabs"></div><div class="calendar"><b id="total"></b><div class="weeks"></div><div id="day8" aria-live="polite"></div></div>
 <p class="gitNote" role="status">Reading the public history…</p>
 <div class="actions8"><a class="action hot" href="${link}" target="_blank" rel="noopener">Open GitHub ↗</a>${btn('work','View projects')}</div></div>`;
 const wrap=body.querySelector('.weeks'),tabs=body.querySelector('.repoTabs'),detail=body.querySelector('#day8'),note=body.querySelector('.gitNote');
 let repo='',data={};
 const day=86400000,dt=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
 function paint(){
   const aggregate={};
   for(const [k,v] of Object.entries(data))if(!repo||repo===k)for(const [date,n] of Object.entries(v))aggregate[date]=(aggregate[date]||0)+n;
   const latest=Object.keys(aggregate).sort().at(-1)||'2026-12-28',end=Date.parse(latest);
   const start=end-(51*7+new Date(end).getUTCDay())*day;
   wrap.replaceChildren();let total=0;
   for(let n=0;n<364;n++){
     const ms=start+n*day,key=new Date(ms).toISOString().slice(0,10),count=aggregate[key]||0;
     const el=document.createElement(count?'button':'span');
     el.style.setProperty('--col',Math.floor(n/7)%26+1);
     el.style.setProperty('--row',Math.floor(n/182)*7+n%7+1);
     if(ms>end)el.style.visibility='hidden';
     if(count){
       total+=count;
       el.dataset.value=count>=10?4:count>=4?3:count>=2?2:1;
       const msg=dt.format(ms)+' · '+count+' commit'+(count===1?'':'s');
       el.title=msg;el.setAttribute('aria-label',msg);
       el.onclick=el.onfocus=el.onpointerenter=()=>{detail.textContent=msg};
       if(!reduce.matches)el.animate([{opacity:.2,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}],{duration:340,delay:n*2,fill:'backwards'});
     }
     wrap.append(el);
   }
   tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.repo===repo)));
   body.querySelector('#total').textContent=total+' public commits';
   detail.textContent=dt.format(start)+' – '+dt.format(end);
   const a=body.querySelector('a');a.href=link+(repo?'/'+repo:'');a.textContent=repo?'Open repository ↗':'Open GitHub ↗';
 }
 (async()=>{
   try{
     data=await (await fetch('assets/activity.json?v=8',{signal})).json();
     if(signal.aborted)return;
     const names=Object.keys(data);
     for(const name of ['',...names]){
       const b=document.createElement('button');
       b.dataset.repo=name;b.textContent=name.startsWith('Market-Pulse')?'Market Pulse':name==='Omerabdurrehman'?'Profile':name||'All four';
       b.onclick=()=>{repo=name;paint()};tabs.append(b);
     }
     paint();note.textContent='Saved public history through 28 Dec 2026 · Checking GitHub for updates…';
     const changes=await Promise.all(names.map(async name=>{
       const url='https://api.github.com/repos/Omerabdurrehman/'+name+'/commits?per_page=100&author=Omerabdurrehman';
       const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
       if(!response.ok)throw Error('history');
       const commits=await response.json();
       const map={...data[name]},fresh={};
       for(const row of commits){
         const k=row.commit.author.date.slice(0,10);fresh[k]=(fresh[k]||0)+1;
       }
       for(const [k,v] of Object.entries(fresh))map[k]=Math.max(map[k]||0,v);
       return [name,map];
     }));
     if(!signal.aborted){
       data=Object.fromEntries(changes);paint();
       note.textContent='Updated from GitHub · 52 weeks ending on the latest commit. Default branches only. Dates in UTC.';
     }
   }catch{
     if(!signal.aborted)note.textContent=Object.keys(data).length?'Saved public history through 28 Dec 2026. Each calendar ends on the latest commit. Default branches only, in UTC.':'The calendar could not load. Visit GitHub for the complete history.';
   }
 })();
 return ()=>ctrl.abort();
}
export const paths=[
 [['Price data','I compute 13 technical features from price history.'],['News','I combine VADER and FinBERT scores with the technical features.'],['Forest','A Random Forest estimates the next adjusted close. I retrain using earlier days at each step.'],['FastAPI','The service sends the model output to the dashboard.']],
 [['Images','Labelled objects define the target boxes and classes.'],['YOLOv8','Training on a Colab GPU fits a detector to different categories of waste.'],['Boxes','The model estimates a class and bounding box for each detection.'],['Evaluate','I compare boxes to labels and check errors by class and overlap threshold.']],
 [['Notes','The workflow starts with the project notes you supply.'],['Extract','Ollama identifies the tools, facts and measured results.'],['Draft','The local model produces README files, portfolio entries or LinkedIn posts.'],['Review','The final step checks the drafts against the original notes.']],
 [['Sensors','A light sensor identifies night conditions.'],['Boards','Two Arduino boards communicate over I²C.'],['Control','A non-blocking state machine changes timing by mode.'],['Signals','The output controls lights at a four-way intersection.']],
 [['Sensors','Temperature and humidity sensors measure conditions.'],['ADC0804','The converter digitises sensor signals.'],['AT89C51','Embedded C code interprets the readings.'],['Display','The LCD displays readings and LEDs show status.']],
 [['Ultrasound','Distance to the surface indicates how much water remains.'],['Arduino','A controller compares readings with switching thresholds.'],['Pump','The output starts and stops the pump.'],['Feedback','The LCD, LEDs and buzzer communicate status.']],
 [['Sensor','A fire sensor reports a change in its state.'],['AT89C51','The microcontroller reads the sensor.'],['Display','The LCD shows the current sensor state.'],['Alert','The buzzer sounds when the sensor is triggered.']]
];
export function diagrams(root,reduce){
 for(const el of root.querySelectorAll('[data-flow]')){
   const stages=paths[+el.dataset.flow];
   const panel=el.closest('details');panel.querySelector('.workflow')?.remove();
   el.innerHTML=label('Interactive architecture')+`<div>${stages.map(([name],i)=>`<button aria-pressed="false"><small>0${i+1}</small>${name}</button>`).join('')}</div><output aria-live="polite"></output>`;
   const buttons=el.querySelectorAll('button'),out=el.querySelector('output');
   function choose(i){
     buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
     out.textContent=stages[i][1];
     if(!reduce.matches)out.animate([{opacity:.25,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:250});
   }
   buttons.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
   panel.ontoggle=()=>{
     if(!panel.open||reduce.matches)return;
     [...panel.children].slice(1).forEach((node,j)=>node.animate([{opacity:0,translate:'0 13px'},{opacity:1,translate:'0 0'}],{duration:380,delay:j*50,fill:'backwards',easing:'ease-out'}));
   };
 }
}
function secret({body,reduce},key){
 const night=key==='lamp';
 body.innerHTML=`<div class="secret">${label(night?'Secret 02 / 02':'Secret 01 / 02')}<h3>${night?'Bahawalpur after dark':'Catch the wind'}</h3>
 <div class="secretSky"><svg viewBox="0 0 600 280" aria-hidden="true">
 ${Array.from({length:80},(_,i)=>`<circle cx="${(i*167)%600}" cy="${(i*i*103)%267}" r="${.5+i%3*.48}" fill="white" opacity=".73"/>`).join('')}
 <g class="flying">${night?'<circle fill="#ffdb8b" r="49"/><circle cx="18" cy="-13" fill="#0b2050" r="46"/>':'<path d="M0 55Q-78 92 -8 114T-40 160" fill="none" stroke="#ffeabc" stroke-width="3"/><path d="M0-51 49 0 0 56-49 0Z" fill="#ffc465"/><path d="M0-51 49 0H0V56L-49 0H0Z" fill="#fe6144"/>'}</g></svg></div>
 <p>${night?'Local time in Bahawalpur · <time></time>. The kite has a secret, too.':'Move the kite across the sky. Try holding the desk lamp for another surprise.'}</p>${btn('orbit','Visit the globe ↗')}</div>`;
 const sky=body.querySelector('.secretSky'),sprite=body.querySelector('g'),time=body.querySelector('time');
 sky.onpointermove=sky.onpointerdown=e=>{
   const b=sky.getBoundingClientRect();
   sprite.style.translate=Math.max(12,Math.min(88,(e.clientX-b.left)*100/b.width))+'% '+Math.max(23,Math.min(72,(e.clientY-b.top)*100/b.height))+'%';
 };
 if(!reduce.matches)sky.querySelectorAll('circle[opacity]').forEach((n,i)=>{if(i%5===0)n.animate([{opacity:.2},{opacity:1}],{direction:'alternate',iterations:Infinity,duration:750+i*15})});
 if(time){
   const format=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Karachi'});
   const tick=()=>time.textContent=format.format(Date.now());tick();
   const timer=setInterval(tick,1000);return ()=>clearInterval(timer);
 }
}
export function mount(name,ctx){
 return ({ask,recruiter,study,cards,github,terminal,saved:window.portfolioUI.savedPanel,kite:secret,lamp:secret})[name](ctx,name);
}
