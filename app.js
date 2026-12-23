const VER='7.0';
const NEWS={'7.0':['Choose several problems at once, with many more to pick','Add your own','Several safe people, notes and Obsidian links'],'6.0':['Mood check when the app opens','Sticky notes and many Obsidian notes','Quran suggestions','Questions that help me get unstuck'],'5.1':['My “While I’m down” note, one tap from the start'],'5.0':['Opens as a calm companion for hard moments','Breathing, writing and reaching a person','Tracking moved under My tracking'],'4.2':['Every rating is saved with its time','Close the menu by tapping outside or swiping left','Font choices'],'4.1':['Writing space and dhikr counter open right where they are suggested'],'4.0':['Step-by-step check-in with before and after','Report with cycle and energy patterns','Heads-up alerts after a month'],'3.1':['Cute journal look on every screen','Rate and get help straight from the home page'],'3.0':['New home screen with big symbols','Menu for colours and settings','No more bottom bar'],'2.3':['What’s new folds away','Reminders save as a list and show on Today and Help'],'2.2':['Help for overthinking and fear about envy or destiny'],'2.1':['Every section now has its own button at the bottom'],'2.0':['More choices in Help: crying, feeling ill, uncomfortable, drained, wanting to get out'],'1.9':['Calming screen for when I’ve overshared and keep replaying it'],'1.8':['Colour choices are now simple circles'],'1.7':['Rich, undiluted colour backgrounds, plus clean black and white'],'1.6':['Help screen with duas','Dhikr counter with favourites','Cherry red, and a calmer, less boxed layout'],'1.5':['Welcome walkthrough with quick setup'],'1.4':['Share tab: pause before sharing, a private place for wins, and a record beside your battery'],'1.3':['Animated battery, graph and screen changes, with an off switch'],'1.2':['The background now follows your accent colour'],'1.1':['Update notice with a Refresh button','What’s new section','Accent colours, light or dark mode, text size, your name and opening screen'],'1.0':['First version: energy logs, cards, prayer day, activity map and backup']};
const ACC={'Cherry red':'#7a0a1f',Teal:'#14545a',Blue:'#2457a6',Plum:'#6d3b7c',Rose:'#a5355a',Green:'#35682d',Brown:'#7a4a22'};
const KEY='battery-v1';
let db={days:{},map:[],dump:'',notes:''};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){document.title='Not saving!'}};
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const pref=()=>db.pref||={};
let date=iso(new Date()),tab=['Home','Today','Help','Dhikr','Do','Share','Faith','Map'].includes(pref().start)?pref().start:'Home';
const dark=matchMedia('(prefers-color-scheme:dark)');
const FONTS={Journal:['Nunito,sans-serif','Caveat,cursive'],Handwritten:['"Patrick Hand",cursive','"Patrick Hand",cursive'],Rounded:['Quicksand,sans-serif','Quicksand,sans-serif'],Classic:['Lora,serif','Lora,serif'],Typewriter:['"Courier Prime",monospace','"Courier Prime",monospace'],Plain:['system-ui,sans-serif','system-ui,sans-serif']};
function look(){const ff=FONTS[pref().font]||FONTS.Journal;document.documentElement.style.setProperty('--f',ff[0]);document.documentElement.style.setProperty('--h',ff[1]);const p=pref(),r=document.documentElement,st=p.style||'Journal';r.classList.toggle('still',p.motion=='Off');r.style.fontSize=p.size=='Large'?'18px':p.size=='Extra large'?'20px':'';
const c=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:ACC['Cherry red'],x=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lum=a=>a[0]*.299+a[1]*.587+a[2]*.114,rgb=a=>`rgb(${a.map(Math.round)})`;
let deep=x;while(lum(deep)>75)deep=deep.map(n=>n*.9);
const main=st=='Black'&&lum(x)<60?x.map(n=>n+(255-n)*.2):x;
const t=st=='Journal'?['#fbf6ec','#fffdf8','#e8dcc8','#3d3230','#76665f',c,lum(x)>140?'#000':'#fff']:st=='White'?['#fff','#fff','#ddd','#161616','#555',c,lum(x)>140?'#000':'#fff']:st=='Black'?['#000','#0f0f0f','#333','#fff','#c4c4c4',rgb(main),lum(main)>140?'#000':'#fff']:[rgb(deep),rgb(deep.map(n=>n*.8)),'rgba(255,255,255,.28)','#fff','rgba(255,255,255,.82)','#fff',rgb(deep)];
['--bg','--card','--line','--ink','--mute','--main','--on'].forEach((k,i)=>r.style.setProperty(k,t[i]));
r.dataset.theme=st=='White'||st=='Journal'?'light':'dark';document.querySelector('[name=theme-color]').content=t[0]}
dark.addEventListener('change',look);
async function check(){try{const j=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();up.hidden=j.version==VER}catch(e){}}
const pick=(k,label,o)=>`<label>${label}<select data-pref="${k}">${o.map(x=>`<option ${pref()[k]==x?'selected':''}>${x}</option>`).join('')}</select></label>`;
function settings(){const p=pref();return `<details data-k="news"><summary>What’s new ${db.seen==VER?'':'(new)'}</summary>${Object.entries(NEWS).map(([v,l])=>`<p><b>Version ${v}</b><br>${l.join('. ')}</p>`).join('')}</details>
<h2>Make it yours</h2><section><button class="wide" data-ob="replay">Show the welcome again</button><label>Your name<input data-pref="name" value="${esc(p.name)}"></label>
<p>Accent colour</p><div class="row" style="flex-wrap:wrap">${swatches()}</div>
<label>Or pick any colour<input type="color" data-pref="accent" value="${esc(p.accent||ACC['Cherry red'])}"></label>
${pick('style','Background',['Journal','Rich colour','Black','White'])}${pick('font','Font',Object.keys(FONTS))}${pick('size','Text size',['Normal','Large','Extra large'])}${pick('motion','Animations',['On','Off'])}${pick('start','Open the app on',['Home','Today','Help','Dhikr','Faith','Do','Map','Share'])}</section>`}
const day=()=>db.days[date]||={blocks:{},pray:{},cycle:'',wake:'',notes:''};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const BL=[...Array(12)].map((_,i)=>String(i*2).padStart(2,'0'));
const PR=['Tahajjud','Fajr','Duha','Dhuhr','Asr','Maghrib','Isha','Quran'];
const CARDS={
T:['Tense and wired','Chores, gardening, clean the fish tank, walk or stairs, tidy, sort tools.','Not now: important messages, big decisions, rushed study, sharp tools with shaky hands.','Focus 10 min, then breathe','As-Salam, Al-Latif, Hasbunallahu wa ni’mal wakeel'],
5:['Buzzing','Pick one: hard Biotech concepts, book drafting, college first draft, trickiest project part.','Save chores and admin for later.','Focus 40–50 min, break 10','Say no to new commitments while buzzing.'],
4:['Alert','Pick one: college editing, Psychology, project work, Biotech revision, book planning, etching or leather.','Save chores for later.','Focus 30–40 min, break 5–10',''],
3:['Okay','Familiar assignments, academy admin, flashcards, painting, leather prep, replies.','Save new concepts and big decisions.','Focus 20–25 min, break 5',''],
2:['Sluggish','Gardening, fish care, light chores, plan tomorrow, listen to a lecture, easy painting.','No sharp tools, hard study or big decisions.','Focus 10–15 min, break 5','Try a 5-minute reset first.'],
1:['Drained','Water and food, feed the fish, one tiny chore, or nap 10–20 min (early afternoon).','Rest is the task. Rating 1 is information, not failure.','5–10 min, then rest','Ya Hayyu Ya Qayyum, bi rahmatika astagheeth']};
const RESET={Sleepy:'Cool water on your face, stretch, daylight. Longer: brisk walk or a 10–20 min early-afternoon nap.',Tense:'5 slow breaths, in 4 out 6. Walk, write the worry and one step. Evening: warm shower, chamomile, slow dhikr.',Low:'Name it. Hand on chest. Sunlight, and message or call one safe person.',Snappy:'Stop, sip water, long exhale. Don’t send it yet. Walk, then reread.',Overloaded:'Eyes off screens. Brain dump, then pick one next step.','Can’t start':'Open the file, set 2 minutes. You may stop after.'};
const LV='C caffeine, PT peppermint, CT chamomile, CS cold shower, WS warm shower, W walk, N nap, L sunlight, S salah/dhikr';
const rate=(v,attr)=>`<div class="row" style="flex:3">${[1,2,3,4,5].map(n=>`<button ${attr} data-n="${n}" class="${v==n?'on':''}" aria-pressed="${v==n}">${n}</button>`).join('')}</div>`;
function graph(){const p=points(date).map(([x,r])=>[20+x*320,110-r*20]);
return `<svg viewBox="0 0 350 115" role="img" aria-label="Energy graph">${[1,2,3,4,5].map(n=>`<path d="M16 ${110-n*20}H345" stroke="var(--line)"/><text x="0" y="${114-n*20}" font-size="11" fill="var(--mute)">${n}</text>`).join('')}<polyline pathLength="1" fill="none" stroke="var(--sun)" stroke-width="3" points="${p.join(' ')}"/>${p.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="var(--main)"/>`).join('')}</svg>`}
let lastL=0;
function battery(){const d=day(),h=BL.filter(h=>d.blocks[h]?.r).at(-1),l=h?d.blocks[h].r:0,f=lastL;lastL=l;return `<div class="bat" role="img" aria-label="Latest battery ${l||'not rated'}"><i style="--from:${f*20}%;--to:${l*20}%"></i></div>`}
function Today(){const d=day(),now=String(Math.floor(new Date().getHours()/2)*2).padStart(2,'0'),blk=h=>{const b=d.blocks[h]||{};return `<details data-k="${h}" ${date==iso(new Date())&&h==now?'open':''}><summary>${h}–${String(+h+2).padStart(2,'0')} ${b.r?'· '+b.r+(b.t?' T':''):''}</summary>${rate(b.r,`data-b="${h}"`)}<div class="row"><button data-t="${h}" class="${b.t?'on':''}">Tense (T)</button></div><input data-code="${h}" placeholder="Levers, e.g. C2 9:30" value="${esc(b.code)}">${b.r?card(b.t?'T':b.r):''}</details>`};
return `<h1>${pref().name?esc(pref().name)+', how':'How'}’s your battery?</h1>${shown()}${battery()}<input type="date" id="date" value="${date}">
<div class="row"><input data-d="cycle" placeholder="Cycle day" value="${esc(d.cycle)}"><input data-d="wake" type="time" aria-label="Wake-up time" value="${esc(d.wake||pref().wake)}"></div>
<section>${graph()}</section>${readings()}
${blk(now)}<details data-k="all"><summary>Other hours</summary>${BL.filter(h=>h!=now).map(blk).join('')}<p><small>${LV}</small></p></details><textarea data-d="notes" placeholder="Notes, one win">${esc(d.notes)}</textarea>`}
function card(k){const c=CARDS[k];return `<p><b>${c[0]}.</b> ${c[1]}<br><small>${c[2]} ${c[3]}. ${c[4]}</small></p>`}
function Do(){return `<h1>What fits now</h1>${[5,4,3,2,1,'T'].map(k=>`<details><summary>${k} ${CARDS[k][0]}</summary>${card(k)}</details>`).join('')}<h2>Resets</h2>${Object.entries(RESET).map(([k,v])=>`<details><summary>${k}</summary><p>${v}</p></details>`).join('')}<h2>Brain dump</h2><textarea rows="8" data-g="dump" placeholder="Today (max 3) / Can wait / Not mine">${esc(db.dump)}</textarea>`}
function Faith(){const week=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return iso(d)});
return `<h1>Prayer-time day</h1><p class="m">${date}</p>${PR.map(p=>{const x=day().pray[p]||{};return `<details data-k="p${p}"><summary>${p} ${x.done?'✓':''} ${x.r||''}</summary><div class="row"><button data-p="${p}" class="${x.done?'on':''}">${x.done?'Done':'Mark done'}</button></div>${rate(x.r,`data-pr="${p}"`)}</details>`}).join('')}<h2>Last 7 days</h2><section>${week.map(k=>`<div class="row"><span>${k.slice(5)}</span><div>${PR.filter(p=>db.days[k]?.pray[p]?.done).join(', ')||'–'}</div></div>`).join('')}</section>`}
function verdict(a){const s=a.tries.filter(t=>t.b&&t.a);if(!s.length)return 'Not rated yet';const x=s.reduce((n,t)=>n+t.a-t.b,0)/s.length,v=x>=1?'Gives':x<=-1?'Drains':'Neutral';return `${v}${s.length<3?' (early, '+s.length+' of 3 tries)':''}`}
function Map(){return `<h1>Drain or give?</h1><p class="m">Rate before, 10–30 min after, and next morning.</p><div class="row"><input id="task" placeholder="Activity, e.g. Painting"><button id="add">Add</button></div>${db.map.map((a,i)=>{const t=a.tries.at(-1);return `<section><b>${esc(a.name)}</b>: ${verdict(a)}${['b','a','m'].map((f,j)=>`<div class="row"><span>${['Before','After','Next day'][j]}</span>${rate(t[f],`data-m="${i}" data-f="${f}"`)}</div>`).join('')}<div class="row"><button data-w="${i}" class="${a.worth?'on':''}">Worth it</button><button data-new="${i}">New try</button></div></section>`}).join('')}`}
function More(){const all=Object.entries(db.days).sort().reverse().slice(0,30);
return `${settings()}<h1>History and backup</h1><section>${all.map(([k,d])=>{const r=Object.values(d.blocks).map(b=>b.r).filter(Boolean);return `<div class="row"><button data-go="${k}">${k}</button><div>${r.length?'Average '+(r.reduce((a,b)=>a+b)/r.length).toFixed(1):'No ratings'}</div></div>`}).join('')||'Your logged days will show here.'}</section>
<div class="row"><button id="exp">Export backup</button></div><label>Import backup<input type="file" id="imp" accept=".json"></label><h2>My reminders and duas</h2><p class="m">What I save here shows at the top of Today and in Help.</p><textarea id="newrem" rows="2" aria-label="New reminder or dua"></textarea><button class="wide" id="addrem">Save</button>${rem().map((t,i)=>`<div class="row"><div style="flex:4">${esc(t)}</div><button data-del="${i}">Delete</button></div>`).join('')}
<p><small>Data stays on this device. General information, not medical advice. Tired for weeks despite rest, or low mood that stays: see a doctor.</small></p>`}
const lvl=()=>{const d=db.days[iso(new Date())],h=BL.filter(h=>d?.blocks[h]?.r).at(-1);return h?d.blocks[h].r:0};
function Share(){const L=db.share||=[],avg=k=>{const r=L.filter(x=>x.kind==k&&x.bat).map(x=>+x.bat);return r.length?', average battery '+(r.reduce((a,b)=>a+b)/r.length).toFixed(1):''};
return `<h1>Pause before sharing</h1><section><p>Take one long breath out. Then ask:</p><p>Is this person safe with my good news?<br>Do I want something from them, like praise or company?<br>Will I still be glad I told them tomorrow?</p><p>Not sure? Wait until tomorrow.</p></section>
<textarea id="win" rows="4" placeholder="Tell it here first. What did I make or achieve?"></textarea>
<div class="row"><button data-share="Kept">Keep it here</button><button data-share="Shared">I chose to share</button><button data-share="Overshared">I overshared</button></div>
<details><summary>If someone asks what I’m up to</summary><p>“Just keeping busy. How about you?”<br>“Working on a few things. I’ll show you when it’s ready.”<br>“Nothing big. What’s new with you?”</p></details>
<details><summary>I already overshared</summary><p>It happened. No need to explain it or take it back. Stop adding details, turn the talk to them or end it kindly. Then water, a short walk, and a dua if I want one.</p></details>
<h2>My private record</h2><p class="m">Kept: ${L.filter(x=>x.kind=='Kept').length}${avg('Kept')}. Overshared: ${L.filter(x=>x.kind=='Overshared').length}${avg('Overshared')}.</p>
${L.slice(-20).reverse().map(x=>`<section><small>${esc(x.at)}, ${esc(x.kind)}${x.bat?', battery '+esc(x.bat):''}</small><br>${esc(x.text)}</section>`).join('')}`}
const swatches=()=>Object.entries(ACC).map(([n,c])=>{const on=(pref().accent||ACC['Cherry red'])==c;return `<button class="sw" data-acc="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${on}">${on?'✓':''}</button>`}).join('');
const rem=()=>db.rem||=String(db.notes||'').split('\n').filter(t=>t.trim());
const shown=()=>rem().length?`<details data-k="rem" open><summary>Remember</summary>${rem().map(t=>`<p dir="auto">${esc(t)}</p>`).join('')}</details>`:'';
let step=0,menu=false;
const css=document.createElement('style');css.textContent=`nav#n{display:none}body{padding-bottom:calc(32px + env(safe-area-inset-bottom))}
header{display:flex;justify-content:space-between;max-width:560px;margin:auto;padding:10px 14px 0}header>button:not(.veil){width:48px;height:48px;font-size:1.4rem;border-radius:50%}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}.tiles button{aspect-ratio:1;font-size:2.4rem;border-radius:28px;border:0;background:var(--card)}
.sos{display:block;width:100%;font-size:2.6rem;padding:20px;border-radius:999px;background:var(--main);color:var(--on);border:0;margin-top:20px}
.veil{position:fixed;inset:0;background:#0008;border:0;z-index:5}aside{position:fixed;top:0;bottom:0;left:0;width:min(300px,85vw);overflow:auto;background:var(--bg);z-index:6;padding:calc(20px + env(safe-area-inset-top)) 16px 30px;border-right:1px solid var(--line)}aside label{display:block;margin:14px 0}`;
css.textContent+=`.moods{display:grid;grid-template-columns:1fr 1fr;gap:10px}.moods button{border-radius:16px;padding:14px 6px;line-height:1.5}.moods b{font-size:1.8rem}.st{background:#ffe9a8;color:#222}.st textarea{background:#fff8da;color:#222}.st button{color:#222;background:#fff8da}.orb{width:170px;height:170px;margin:30px auto;border-radius:50%;background:var(--main);opacity:.8;animation:breathe 10s ease-in-out infinite}@keyframes breathe{0%,100%{transform:scale(.55)}40%{transform:scale(1)}}.call{display:block;padding:16px;border-radius:16px;border:2px solid var(--main);background:var(--card);color:var(--ink);text-decoration:none;font-weight:700}body{font-family:var(--f)}h1,h2,summary{font-family:var(--h)}h1{font-size:2.2rem}h2,summary{font-size:1.45rem}
html[data-theme=light] body{background-image:radial-gradient(var(--line) 1px,transparent 1.5px);background-size:22px 22px}
section,details{background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:12px 14px;margin:12px 0;box-shadow:3px 4px 0 var(--line)}details details{box-shadow:none}
button{border-radius:999px}input,textarea,select{border-radius:14px}button.wide{border-radius:16px;box-shadow:2px 3px 0 var(--line);padding:12px 14px}
.faces{display:flex;gap:6px}.faces button{flex:1;font-size:1.8rem;border-radius:16px;padding:8px 0}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{padding:10px 14px}
.tiles button{border-radius:10px;box-shadow:3px 4px 0 #0002;background:#ffe9a8;color:#222;transform:rotate(-2deg)}.tiles button:nth-child(2n){background:#d5ecd4;transform:rotate(2deg)}.tiles button:nth-child(3n){background:#f9d8de}`;
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Nunito:wght@400;700&family=Quicksand:wght@500;700&family=Lora:wght@400;700&family=Courier+Prime:wght@400;700&family=Patrick+Hand&display=swap';
document.head.append(font);
document.head.append(css);
let sx=0,sy=0;
document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(menu&&dx<-60&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-sy)){menu=false;top_()}},{passive:true});
document.addEventListener('keydown',e=>{if(menu&&e.key=='Escape'){menu=false;top_()}});
const bar=document.createElement('header');v.before(bar);
function top_(){bar.innerHTML=`<button data-menu="1" aria-label="Menu" aria-expanded="${menu}">☰</button>${tab=='Home'?'':'<button data-tab="Home" aria-label="Home">🏠</button>'}${menu?`<button class="veil" data-menu="0" aria-label="Close menu"></button><aside><h2>Colour</h2><div class="row" style="flex-wrap:wrap">${swatches()}</div>${pick('style','Background',['Journal','Rich colour','Black','White'])}${pick('font','Font',Object.keys(FONTS))}<button class="wide" data-tab="More">⚙️ Settings, history, backup</button><button class="wide" data-menu="0">Close</button></aside>`:''}`}
function Track(){const h=String(Math.floor(new Date().getHours()/2)*2).padStart(2,'0'),t=iso(new Date());date=t;
const r=day().blocks[h]?.r,q=(k,l)=>`<button data-quick="${k}">${l}</button>`;
return `<h1>${pref().name?'Dear '+esc(pref().name)+',':'Dear diary,'}</h1>${alerts()}<button class="sos" data-tab="Check">💗 Help me, step by step</button><section><h2>How am I right now?</h2><div class="faces">${['😫','🥱','🙂','😊','⚡'].map((e,i)=>`<button data-b="${h}" data-n="${i+1}" class="${r==i+1?'on':''}" aria-label="Energy ${i+1} of 5" aria-pressed="${r==i+1}">${e}</button>`).join('')}</div>${r?card(r):''}</section>
<section><h2>What’s happening?</h2><div class="chips">${q('I overshared and I’m replaying it','🔁 Replaying')}${q('I’m overthinking','🌀 Overthinking')}${q('I want to overshare','🤐 Urge to share')}${q('I’m crying','😢 Crying')}${q('Drained or sleepy','😴 Drained')}<button data-tab="Help">🤍 More</button></div></section>
<div class="tiles">${['Today','Dhikr','Faith','Do','Map','Share','Report'].map(k=>`<button data-tab="${k}" aria-label="${TAG[k][1]}" title="${TAG[k][1]}">${TAG[k][0]}</button>`).join('')}</div>${shown()}`}
const STEPS=[
()=>`<h1>Welcome to Battery</h1><p>A quiet place to notice your energy and choose what fits it.</p>`,
()=>`<h1>How it works</h1><p><b>Today:</b> rate your energy.</p><p><b>Help:</b> pick what’s happening and get one next step and a dua.</p><p><b>Dhikr:</b> count your favourites.</p>`,
()=>`<h1>What should I call you?</h1><label>Your name<input data-pref="name" value="${esc(pref().name)}"></label>`,
()=>`<h1>Your day</h1><label>When do you usually wake up?<input type="time" data-pref="wake" value="${esc(pref().wake)}"></label>${pick('start','Which screen should open first?',['Today','Help','Dhikr','Faith'])}`,
()=>`<h1>Make it yours</h1><p>Accent colour</p><div class="row" style="flex-wrap:wrap">${swatches()}</div>${pick('style','Background',['Journal','Rich colour','Black','White'])}${pick('font','Font',Object.keys(FONTS))}${pick('size','Text size',['Normal','Large','Extra large'])}`,
()=>`<h1>${pref().name?'You’re set, '+esc(pref().name):'You’re set'}</h1><p>Open me when you’re not alright. Your logs stay on this device.</p>`];
function welcome(){const open=step>=0;ob.hidden=!open;v.inert=bar.inert=open;if(!open)return;
ob.innerHTML=`<div><p class="m">Step ${step+1} of ${STEPS.length}</p>${STEPS[step]()}<div class="row">${step?'<button data-ob="back">Back</button>':''}${step<STEPS.length-1?'<button data-ob="skip">Skip setup</button>':''}<button class="on" data-ob="next">${step<STEPS.length-1?'Next':'Start'}</button></div></div>`}
function done(){step=-1;db.onboarded=true;save();tab=pref().start||'Home';v.innerHTML='';draw();welcome();scrollTo(0,0)}
const DU={given:['اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ','Allahumma la mani’a lima a’tayta wa la mu’tiya lima mana’ta','O Allah, none can withhold what You give, and none can give what You withhold (Bukhari and Muslim).'],pain:['بِسْمِ اللَّهِ\u060c أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ','Bismillah (3 times), then: A’udhu billahi wa qudratihi min sharri ma ajidu wa uhadhir (7 times)','Hand on the place that hurts. I seek refuge in Allah and His power from what I feel and fear (Muslim).'],
tears:['إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ','Innama ashku baththi wa huzni ilallah','I only complain of my grief and sorrow to Allah (12:86).'],qadar:['قَدَرُ اللَّهِ وَمَا شَاءَ فَعَلَ','Qadarullahi wa ma sha’a fa’al','Allah decreed it, and what He willed He did (Muslim).'],tongue:['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ لِسَانِي','Allahumma inni a’udhu bika min sharri lisani','O Allah, I seek refuge in You from the evil of my tongue. Part of a longer dua (Abu Dawud, Tirmidhi).'],
eye:['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ','A’udhu bi kalimatillahit-tammati min sharri ma khalaq','I seek refuge in Allah’s perfect words from the evil of what He created (Muslim). Also recite Al-Falaq and An-Nas.'],
masha:['مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ','Ma sha Allah, la quwwata illa billah','What Allah willed; there is no power except with Allah (18:39). For my own blessings.'],
anger:['أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ','A’udhu billahi minash-shaytanir-rajim','I seek refuge in Allah from the rejected Shaytan (Bukhari).'],
worry:['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ','Allahumma inni a’udhu bika minal-hammi wal-hazan','O Allah, I seek refuge in You from worry and grief. Part of a longer dua (Bukhari).'],
mercy:['يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ','Ya Hayyu ya Qayyum, bi rahmatika astagheeth','Ever-Living, Sustainer, I seek help in Your mercy (Tirmidhi).'],
ease:['رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','Rabbi-shrah li sadri wa yassir li amri','My Lord, open my chest and ease my task (20:25–26).']};
const HELP={'I’m overthinking':['mercy','A thought is not a fact. I don’t have to finish it.',{'Replaying what happened':'Write it once in three lines. Then close it.','Imagining what will happen':'Ask: what do I know for sure? Deal with only that.','I don’t know what to do':'Stand up. Feet on the floor. Name 5 things I see, 4 I feel, 3 I hear.','Lying awake':'Get up briefly, dim light, slow breaths, dhikr. Return when sleepy.'},['I don’t have to solve this tonight.']],
'I’m scared she’s taking my destiny':['given','The fear feels big. But no person holds my destiny.',{'Comparing myself':'Stop checking on her. Do one small thing of my own.','Afraid of her envy':'Recite Al-Falaq and An-Nas once, then carry on. No need to keep checking.','The thought keeps looping':'“I already asked Allah for protection.” Then count dhikr.'},['What Allah has written for me, nobody can take.','Her knowing my news does not give her power over my provision.']],
'I overshared and I’m replaying it':['qadar','It’s okay. It has happened, and it did not happen outside Allah’s knowledge and plan.',{'Replaying the words':'Say the dua once. Each time it loops, say “Allah decreed it” and return to what’s in front of me.','Imagining what they think':'I can’t know that. Leave their hearts to Allah.','Wanting to fix it':'No explaining message tonight. Wait until tomorrow.','Blaming myself':'Speak to myself as I would to a friend. I noticed, and I can try again.'},['What was meant for me will not miss me.','One moment does not undo my effort or my provision.','I can learn from it without punishing myself.']],
'I want to overshare':['tongue','The urge is okay. I don’t have to act on it.',{'Typing a message':'Don’t send it. Put it in the private box instead.','Talking to someone':'Ask them a question and let them talk.','Alone and restless':'Write the news in the private box, then walk for 5 minutes.'}],
'Worried about envy or evil eye':['eye','It’s okay to feel this. I can ask Allah for protection and carry on.',{'With those people':'Keep it short, and leave kindly when I can.','On my own':'Recite, then return to my work.'}],
'Angry or snappy':['anger','Feeling angry is okay. I can wait before replying.',{'About to reply':'Put the phone down for 20 minutes.','In a conversation':'Say “I need a minute.” Sip water.'}],
'Anxious or low':['worry','It’s completely okay to feel this way.',{'In bed':'Sit up, daylight or a lamp, 5 slow breaths.','Working':'Pause. Write the worry and one next step.','Scrolling':'Put the phone away. Message one safe person.'}],
'Overwhelmed':['mercy','I don’t have to do it all now.',{'Too many tasks':'Write them down and pick one.','Too much noise':'Go somewhere quiet for 5 minutes.'}],
'Can’t start':['ease','Starting small is enough.',{'At my desk':'Open the file. Set 2 minutes.','Somewhere else':'Go and lay out the first thing I need.'}],
'I’m crying':['tears','Crying is not stupid. I can let it come.',{'Alone':'Let it out. Then wash my face and sip water.','Around people':'“I need a few minutes.” Step away. No explanation owed.','Can’t stop':'Sit down, long slow out-breaths, and message someone safe. If this keeps happening for 2 weeks, see a doctor.'}],
'I feel physically ill':['pain','My body is asking for care.',{'Feverish or sick':'Rest, sip fluids, tell someone at home. See a doctor if it is bad or does not settle.','Headache or dizzy':'Sit or lie down, drink water, eat something.','Chest pain, hard to breathe or fainting':'Call 112 now, or get someone to take me to hospital.'}],
'Physically uncomfortable':['pain','Discomfort is worth listening to.',{'Too hot or tight':'Loosen clothes, cool water, fresh air.','Stiff from sitting':'Stand, stretch, walk for 5 minutes.','Hungry or thirsty':'Eat something and drink water first.'}],
'Drained or sleepy':['mercy','Rest is allowed.',{'Early afternoon':'Nap for 10–20 minutes.','At night':'Stop for today and sleep.','Must keep going':'Water, daylight, one tiny task.'}],
'I just want to get out':['worry','It’s okay to need space.',{'With people':'“I’m going to head out.” That is enough.','Stuck at a desk':'5 minutes outside or by a window.','I mean I don’t want to be here at all':'Stay near someone and tell them now. Call Tele-MANAS on 14416 (India, free), or 112 if I might hurt myself.'}],
'Something else':['mercy','I don’t need a name for it.',{'In my head':'Write it all out here.','In my body':'Check water, food, sleep and air.'}]};
const DH=['SubhanAllah','Alhamdulillah','Allahu akbar','La ilaha illallah','Astaghfirullah','Allahumma salli ’ala Muhammad','La hawla wa la quwwata illa billah','Hasbunallahu wa ni’mal wakeel'];
let hp=null,ha=null,dk=null;
const all=()=>[...DH,...(db.own||[])];
const dua=k=>`<p class="ar" lang="ar" dir="rtl">${DU[k][0]}</p><p><b>${DU[k][1]}</b><br><small>${DU[k][2]}</small></p>`;
const link=(t,l)=>`<button class="wide" data-tab="${t}">${l}</button>`;
function Help(){if(!hp)return `<h1>What’s happening right now?</h1>${shown()}${Object.keys(HELP).map(k=>`<button class="wide" data-help="${k}">${k}</button>`).join('')}`;
const [d,ok,q,calm=[]]=HELP[hp];return `<button data-help="">Back</button><h1>${hp}</h1><p>${ok}</p>${calm.map(t=>`<p><b>${t}</b></p>`).join('')}<p><b>What are you doing?</b></p>${Object.keys(q).map(k=>`<button class="wide ${ha==k?'on':''}" data-ha="${k}">${k}</button>`).join('')}${ha?`<section><b>Try this:</b> ${q[ha]}${pad(q[ha])}</section>`:''}${dua(d)}${link('Dhikr','Count dhikr')}${hp.includes('overshare')?link('Share','Open my private box'):link('Do','Show resets')}`}
function Dhikr(){const L=all(),fav=db.fav||{},c=db.count?.[iso(new Date())]||{},cur=L.includes(dk)?dk:L.find(x=>fav[x])||L[0],i=L.indexOf(cur);
return `<h1>${esc(cur)}</h1><button class="big" data-count="${i}" aria-label="Count">${c[cur]||0}</button><div class="row"><button data-fav="${i}">${fav[cur]?'★ Favourite':'☆ Add to favourites'}</button><button data-zero="${i}">Reset</button></div>${[...L].sort((x,y)=>!!fav[y]-!!fav[x]).map(x=>`<button class="wide ${x==cur?'on':''}" data-pickd="${L.indexOf(x)}">${fav[x]?'★ ':''}${esc(x)}${c[x]?' ('+c[x]+')':''}</button>`).join('')}<div class="row"><input id="own" placeholder="Add my own dhikr"><button id="addd">Add</button></div>`}
const FEEL=['Calm','Anxious','Sad','Angry','Regret','Overwhelmed','Numb','Jealous or envied','Ill','Not sure'],BODY=['Head','Eyes','Throat','Chest','Stomach','Shoulders','Hands','All over','Nowhere'];
const ACT=['5 slow breaths','Water and food','5-minute walk','Dhikr or dua','Write it out','Nap or rest','Talk to someone safe'];
const opt=(k,list)=>`<div class="chips">${list.map(x=>`<button data-cset="${k}" data-val="${esc(x)}" class="${String((db.pending||{})[k])==x?'on':''}">${esc(x)}</button>`).join('')}</div>`;
function Check(){const c=db.pending||={i:0},h=HELP[c.what];
const S=[['How is my energy?',()=>opt('before',[1,2,3,4,5]),'before'],['What am I feeling?',()=>opt('feel',FEEL),'feel'],['Where in my body?',()=>opt('body',BODY)+(c.body=='Chest'?'<p><b>Chest pain or trouble breathing: call 112 now.</b></p>':''),'body'],
['What happened?',()=>opt('what',Object.keys(HELP))+`<textarea data-ck="note" rows="3" placeholder="Anything more (optional)">${esc(c.note)}</textarea>`,'what'],
['Choose one thing to do',()=>(c.what?.includes('get out')?'<p>If I don’t want to be here at all: tell someone near me, call Tele-MANAS 14416, or 112.</p>':'')+(h?dua(h[0]):'')+opt('act',[...Object.values(h?h[2]:{}),...ACT])+pad(c.act),'act'],
['Do it, then come back. Energy now?',()=>opt('after',[1,2,3,4,5])+'<h2>Do I feel…</h2>'+opt('result',['Better','Same','Worse']),'result']];
const [q,body,need]=S[c.i];
return `<h1>${q}</h1><p>Step ${c.i+1} of ${S.length}</p>${body()}<div class="row">${c.i?'<button data-cmove="-1">Back</button>':''}<button data-cmove="1" ${c[need]?'':'disabled'}>${c.i<5?'Next':'Save'}</button></div><button data-cmove="0">Start over</button>`}
const DAY=864e5,num=k=>Math.round(Date.parse(k)/DAY);
function cycleOn(k){const len=+pref().len||28,l=Object.keys(db.days).filter(d=>d<=k&&+db.days[d].cycle>0).sort().at(-1);if(!l)return 0;const gap=num(k)-num(l);return gap>60?0:gap?(+db.days[l].cycle+gap-1)%len+1:+db.days[l].cycle}
function facts(){const F={},get=k=>F[k]||={r:[],over:false};
for(const k of Object.keys(db.days))for(const p of points(k))get(k).r.push(p[1]);
for(const c of db.checks||[]){if(!c.logged)get(c.date).r.push(+c.before);else get(c.date);if(c.what?.includes('overshared'))get(c.date).over=true}
for(const x of db.share||[])if(x.kind=='Overshared')get(x.at.slice(0,10)).over=true;
return Object.entries(F).map(([k,f])=>({k,over:f.over,avg:f.r.length?f.r.reduce((a,b)=>a+b)/f.r.length:0,cy:cycleOn(k),wd:new Date(k+'T12:00').getDay()}))}
const mean=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
const span=F=>F.length?num(iso(new Date()))-Math.min(...F.map(f=>num(f.k)))+1:0;
function alerts(){const F=facts();if(span(F)<30)return '';const t=iso(new Date()),cy=cycleOn(t),out=[];
for(const [label,set] of [[cy?'Around cycle day '+cy:'',cy?F.filter(f=>f.k<t&&f.cy&&Math.abs(f.cy-cy)<=1):[]],['On this weekday',F.filter(f=>f.k<t&&f.wd==new Date().getDay())]]){if(set.length<3)continue;
const e=set.filter(f=>f.avg),o=set.filter(f=>f.over).length;
if(e.length>=3&&mean(e.map(f=>f.avg))<=2.5)out.push(`${label}, my energy has often been low (average ${mean(e.map(f=>f.avg))}). Plan lighter.`);
if(o>=2&&o/set.length>=.4)out.push(`${label}, I overshared on ${o} of ${set.length} logged days. Pause before telling news.`)}
return out.length?`<section><h2>Heads up</h2>${out.map(x=>`<p>${x}</p>`).join('')}</section>`:''}
function group(list,key,val){const g={};for(const x of list){const k=key(x);if(k)(g[k]||=[]).push(val(x))}return Object.entries(g)}
function Report(){const F=facts(),C=db.checks||[],n=span(F),over=F.filter(f=>f.over),e=F.filter(f=>f.avg),low=e.filter(f=>f.avg<=2.5);
const card=(t,rows)=>`<section><h2>${t}</h2>${rows.join('<br>')||'Not enough logged yet.'}</section>`;
return `<h1>My report</h1><p>${n<30?`Early picture: day ${n} of 30. Alerts start after a month.`:`Based on ${n} days. These are patterns in my logs, not certainties.`}</p>
${card('Overall',e.length?[`Average energy ${mean(e.map(f=>f.avg))}`,`Oversharing days: ${over.length} of ${F.length}`,`On low-energy days: ${low.filter(f=>f.over).length} of ${low.length}. On other days: ${over.filter(f=>f.avg>2.5).length} of ${e.length-low.length}.`]:[])}
${card('What helped',group(C,c=>c.act,c=>c).map(([k,l])=>[l.filter(c=>c.result=='Better').length/l.length,`${esc(k)}: better ${l.filter(c=>c.result=='Better').length} of ${l.length}, energy ${mean(l.map(c=>c.after-c.before))} change`]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]))}
${card('Common feelings',group(C,c=>c.feel,c=>1).sort((a,b)=>b[1].length-a[1].length).map(([k,l])=>`${esc(k)}: ${l.length}`))}
${card('By cycle week',group(e,f=>f.cy?'Days '+(Math.floor((f.cy-1)/7)*7+1)+'–'+(Math.floor((f.cy-1)/7)*7+7):'',f=>f).sort((a,b)=>parseInt(a[0].slice(5))-parseInt(b[0].slice(5))).map(([k,l])=>`${k}: energy ${mean(l.map(f=>f.avg))}, overshared ${l.filter(f=>f.over).length} of ${l.length}`))}
<label>My usual cycle length in days<input type="number" data-pref="len" value="${esc(pref().len||28)}"></label>
${card('Recent check-ins',C.slice(-10).reverse().map(c=>`${c.date}${c.cycle?', cycle day '+c.cycle:''}: ${esc(c.feel)}, ${esc(c.body)}. ${c.before} → ${c.after}, ${c.result}.${c.note?' '+esc(c.note):''}`))}`}
const pad=t=>{t=t||'';if(/private box/i.test(t))return `<textarea id="win" data-pad rows="5" placeholder="Tell it here instead"></textarea><button class="wide" data-share="Kept">Keep it private</button>`;
if(/write|brain dump/i.test(t))return `<textarea data-g="dump" data-pad rows="6" placeholder="Get it all out. Saves as I type.">${esc(db.dump)}</textarea>`;
return /dhikr/i.test(t)?'<button class="wide" data-tab="Dhikr">📿 Open the dhikr counter</button>':''};
const hm=()=>new Date().toTimeString().slice(0,5);
const addLog=r=>{const t=iso(new Date()),time=hm();(db.logs||=[]).push({date:t,time,r:+r});const b=(db.days[t]||={blocks:{},pray:{},cycle:'',wake:'',notes:''}).blocks,k=String(Math.floor(+time.slice(0,2)/2)*2).padStart(2,'0');(b[k]||={}).r=+r};
const logsOn=d=>(db.logs||[]).filter(x=>x.date==d);
function points(k){const L=logsOn(k),has=new Set(L.map(x=>Math.floor(+x.time.slice(0,2)/2)));
return [...L.map(x=>[(+x.time.slice(0,2)*60+ +x.time.slice(3))/1440,x.r]),...Object.entries(db.days[k]?.blocks||{}).filter(([h,b])=>b.r&&!has.has(h/2)).map(([h,b])=>[(+h+1)/24,b.r])].sort((a,b)=>a[0]-b[0])}
const readings=()=>{const L=logsOn(date);return L.length?`<details data-k="reads"><summary>${L.length} readings</summary><p>${L.map(x=>x.time+' → '+x.r).join('<br>')}</p><button data-undo="1">Remove the last one</button></details>`:''};
const big=(t,l)=>`<button class="wide" style="font-size:1.2rem;padding:18px" data-tab="${t}">${l}</button>`;
const MOODS=[['⚡😊','High energy, positive','excited, motivated'],['⚡😣','High energy, negative','anxious, angry, restless'],['🌙😌','Low energy, positive','calm, content'],['🌙😞','Low energy, negative','sad, drained, flat']];
const PLAN={
'Overthinking':['Write the thought once. Ask what I actually know is true.','think'],
'Going over the past':['Name one thing to learn. The rest is finished.','think'],
'Fear something will go wrong':['Write the fear. What is likely? What is one thing I could do if it happened?','think'],
'Worry':['Write it down and give it 15 minutes later today. Until then, return to now.','think'],
'Feeling stuck':['Find the smallest next step.','think'],
'Fear of failing':['Make a rough version for 10 minutes. It is allowed to be bad.','think'],
'Perfectionism':['Decide what “good enough” is before starting.','think'],
'Doubting myself':['Write one thing I have already managed.','think'],
'Comparing myself':['Stop looking at theirs. Do one small thing of mine.',null],
'Guilt or self-blame':['Say to myself what I would say to a friend. Repair only what I can.',null],
'Panic':['Feet on the floor. Breathe out longer than in. Name 5 things I see. Chest pain or can’t breathe: call 112.','Anxious or low'],
'Anxious':['Slow breaths, then one next step.','Anxious or low'],
'Stress or pressure':['Pick one task. Move or drop one other.','Overwhelmed'],
'Overwhelmed':['Empty my head onto a note, then pick one.','Overwhelmed'],
'No motivation':['Do 2 minutes. Stopping after is fine.','Can’t start'],
'Sad':['Daylight, water, and one message to someone safe.','Anxious or low'],
'Hopeless or empty':['Don’t stay alone with this. Call someone from “I need a person”, or 14416.','Person'],
'Lonely':['Send one short message. It can be just “thinking of you”.','Person'],
'Missing someone or grief':['Let myself miss them. Write what I would tell them.',null],
'Angry':['Don’t reply yet. Move for 10 minutes.','Angry or snappy'],
'Hurt by someone':['Write it unsent. Decide tomorrow whether to say it.',null],
'Can’t sleep':['Get up for a while, dim light, something quiet. Return when sleepy.',null],
'Tired':['Rest, or a 10–20 minute early-afternoon nap.','Drained or sleepy'],
'Crying':['Let it come. Water after.','I’m crying'],
'Overshared':['No follow-up message tonight.','I overshared and I’m replaying it'],
'Envy or destiny fear':['No one can take what Allah wrote for me.','I’m scared she’s taking my destiny']};
let sel=[];
const plans=()=>({...PLAN,...Object.fromEntries((db.mine||[]).map(m=>[m.n,[m.s||'Write it down, then choose one small step.','think']]))});
let mood=null,th=null;
function Home(){const n=pref().name?', '+esc(pref().name):'';
return `<h1>How are you${n}?</h1><div class="moods">${MOODS.map((m,i)=>`<button data-mood="${i}" class="${mood===i?'on':''}"><b>${m[0]}</b><br>${m[1]}<br><small>${m[2]}</small></button>`).join('')}</div>${mood===null?'':`<section><h2>${mood%2?'Are you doing okay? What’s the problem?':'Lovely. Anything on your mind?'}</h2><div class="chips">${Object.keys(plans()).map(p=>`<button data-sel="${esc(p)}" class="${sel.includes(p)?'on':''}" aria-pressed="${sel.includes(p)}">${esc(p)}</button>`).join('')}</div><p><small>Tap as many as fit.</small></p>${sel.length?`<button class="wide on" data-tab="Plan">Help me with ${sel.length==1?'this':'these '+sel.length}</button>`:''}<details data-k="mine"><summary>Add my own</summary><input id="mn" placeholder="What is it?"><input id="ms" placeholder="What helps me with it?"><button class="wide" data-addm="1">Add</button>${(db.mine||[]).map((m,i)=>`<button data-delm="${i}">Remove ${esc(m.n)}</button>`).join('')}</details>${mood%2?'':'<p>Or keep a sticky note of what made it good.</p>'}</section>`}
${big('Person','🤝 I need a person')}<div class="chips">${[['Note','💌 While I’m down'],['Notes','🗒️ Sticky notes'],['Quran','📖 Quran'],['Breathe','🌬️ Breathe'],['Dhikr','📿 Dhikr'],['Track','📔 Tracking']].map(x=>`<button data-tab="${x[0]}">${x[1]}</button>`).join('')}</div>${shown()}`}
const WHY={'I don’t know where to start':['What would the finished thing look like?','Open it and write only the first tiny step toward'],'It feels too big':['Name the smallest piece of it.','Do just this piece for 10 minutes:'],'I’m afraid it won’t be good':['What would a rough, bad first version be?','Make the rough version on purpose, for 10 minutes:'],'I’m missing information':['What exactly do you need to know, and who or what has it?','Go and get this one answer:'],'Too many choices':['Which two matter most?','Pick one by flipping a coin, and try it today:'],'I can’t control it':['Is any small part in your hands? Name it, or write “nothing”.','Do your part, then leave the rest with Allah:'],'I’m too tired':['What can wait until tomorrow?','Rest first. Note this for tomorrow:']};
function Think(){th||={p:'Feeling stuck',i:0};const w=WHY[th.why];
if(th.i==0)return `<h1>${esc(th.p)}</h1><p><b>What is it about?</b></p><textarea data-th="topic" rows="3">${esc(th.topic)}</textarea><button class="wide" data-next="1">Next</button>`;
if(th.i==1)return `<h1>Why does it feel that way?</h1>${Object.keys(WHY).map(k=>`<button class="wide" data-why="${k}">${k}</button>`).join('')}`;
if(th.i==2)return `<h1>${w[0]}</h1><textarea data-th="more" rows="3">${esc(th.more)}</textarea><button class="wide" data-next="1">Give me one thing to do</button>`;
return `<h1>Your one thing</h1><section><p>${esc(th.topic||'This')}</p><p><b>${w[1]} ${esc(th.more||th.topic||'the first step')}</b></p></section><button class="wide" data-stick="1">Save as a sticky note</button>${dua('ease')}${big('Home','Done')}`}
const QURAN=[['When anxious','Ash-Sharh (94): ease with hardship','94'],['When sad','Ad-Duha (93): you are not abandoned','93'],['When the heart is restless','Ar-Ra’d 13:28','13/28'],['When it’s too much','Al-Baqarah 2:286','2/286'],['When angry or unsettled','Ar-Rahman (55)','55'],['Protection from envy','Al-Falaq (113)','113'],['Against whispering thoughts','An-Nas (114)','114'],['When stuck','Ta-Ha 20:25–28','20/25']];
function Quran(){return `<h1>Read or listen</h1><p>Opens on Quran.com, where you can read or press play. Needs internet.</p>${QURAN.map(q=>`<p><a class="call" href="https://quran.com/${q[2]}" target="_blank" rel="noopener">${q[0]}<br><small>${q[1]}</small></a></p>`).join('')}`}
function Notes(){const L=db.st||=[];return `<h1>Sticky notes</h1><button class="wide" data-st="1">➕ New sticky note</button><label>Add Obsidian notes (choose as many as you like)<input type="file" id="mds" multiple accept=".md,.txt,text/markdown,text/plain"></label>${L.map((x,i)=>`<details data-k="st${x.id}" class="st"><summary>${esc(x.t||x.body.split('\n')[0]||'New note')}</summary><textarea rows="8" data-sn="${i}">${esc(x.body)}</textarea><button data-rm="${i}">Delete</button></details>`).join('')}`}
const stick=(t,body)=>(db.st||=[]).unshift({id:Date.now()+Math.random().toString(36).slice(2,6),t,body});
function Breathe(){return `<h1>Breathe with me</h1><div class="orb" aria-hidden="true"></div><p>In through the nose while it grows (4). Out slowly while it shrinks (6). Stop if you feel dizzy.</p>${dua('mercy')}${big('Home','I’m a little steadier')}${big('Person','I still need someone')}`}
function Write(){return `<h1>Let it out</h1><p>No one has to read this. It stays on this device.</p><textarea rows="12" data-g="dump">${esc(db.dump)}</textarea><button class="wide" data-wipe="1">Clear it all</button>${big('Home','Done')}`}
const downs=()=>db.downs||=db.down?[{t:'While I’m down',body:db.down}]:[];
const obs=()=>db.obs||=[pref().note||'while im down'];
const people=()=>db.people||=pref().tel?[{n:pref().who||'My person',t:pref().tel}]:[];
function Plan(){const P=plans();return `<h1>One at a time</h1>${sel.filter(k=>P[k]).map(k=>`<section><h2>${esc(k)}</h2><p>${esc(P[k][0])}</p>${P[k][1]?`<button data-deep="${esc(k)}">${P[k][1]=='Person'?'Reach someone':'Go deeper'}</button>`:''}</section>`).join('')}${big('Write','✍️ Write it out')}${big('Home','Done')}`}
function Note(){return `<h1>While I’m down</h1>${downs().map((x,i)=>`<details data-k="d${x.id||x.t}"><summary>${esc(x.t)}</summary><p dir="auto" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.body)}</p><button data-deld="${i}">Delete</button></details>`).join('')}<details data-k="add" ${downs().length?'':'open'}><summary>Add notes</summary><label>Choose .md files<input type="file" id="mdd" multiple accept=".md,.txt,text/markdown,text/plain"></label><input id="dt" placeholder="Title"><textarea id="dbody" rows="6" placeholder="Or paste here"></textarea><button class="wide" data-addd="1">Add</button></details><details data-k="obs"><summary>Open in Obsidian</summary><label>Vault name<input data-pref="vault" value="${esc(pref().vault)}"></label>${obs().map((n,i)=>`<div class="row"><button data-open="${i}" style="flex:3">${esc(n)}</button><button data-delo="${i}">Remove</button></div>`).join('')}<input id="on" placeholder="Exact note name"><button class="wide" data-addo="1">Add note link</button></details>`}
function Person(){const a=(h,l)=>`<p><a class="call" href="${h}">${l}</a></p>`;
return `<h1>You don’t have to hold this alone</h1>${people().map((p,i)=>{const num=p.t.replace(/[^+\d]/g,'');return `<section><h2>${esc(p.n)}</h2>${a('tel:'+num,'📞 Call')}${a('sms:'+num+'?body='+encodeURIComponent('I’m not okay. Can you call me?'),'💬 Text: I’m not okay')}<button data-delp="${i}">Remove</button></section>`}).join('')}${a('tel:14416','☎️ Tele-MANAS 14416 (India, free)')}${a('tel:112','🚨 112 if I’m in danger now')}<details data-k="addp" ${people().length?'':'open'}><summary>Add a safe person</summary><label>Name<input id="pn"></label><label>Phone<input type="tel" id="pt"></label><button class="wide" data-addp="1">Add</button></details>`}
const NAV=['Today','Help','Dhikr','Faith','Do','Map','Share','More'];
const TAG={Today:['🔋','Today'],Help:['🤍','Help'],Dhikr:['📿','Dhikr'],Faith:['🕌','Faith'],Do:['✅','Cards'],Map:['🗺️','Drain/give'],Share:['🔒','My box'],More:['⚙️','Settings'],Report:['📊','Report']};
const V={Home,Plan,Think,Quran,Notes,Note,Track,Breathe,Write,Person,Check,Report,Help,Dhikr,Today,Do,Share,Faith,Map,More};
function draw(){const open=[...document.querySelectorAll('details[data-k][open]')].map(e=>e.dataset.k),had=document.querySelector('details[data-k]');
v.classList.toggle('enter',!v.firstChild);v.innerHTML=V[tab]();top_();if(had)document.querySelectorAll('details[data-k]').forEach(e=>e.open=open.includes(e.dataset.k));
n.innerHTML=NAV.map(t=>`<button data-tab="${t}" class="${t==tab?'on':''}"><span aria-hidden="true">${TAG[t][0]}</span><br>${TAG[t][1]}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset,num=+s.n;
if(s.ob){if(s.ob=='replay')step=0;else if(s.ob=='back')step--;else if(s.ob=='skip'||step==STEPS.length-1){done();return}else step++;welcome();return}
if(s.acc&&!ob.hidden){pref().accent=s.acc;look();save();welcome();return}
if(s.menu){menu=s.menu=='1'&&!menu;top_();return}
if(s.tab)menu=false;
if(b.id=='reload'){location.reload();return}
if(s.acc){pref().accent=s.acc;look()}
if(s.tab){if(s.tab=='More'){setTimeout(()=>{db.seen=VER;save()})}tab=s.tab;v.innerHTML='';draw();scrollTo(0,0);return}
if(s.b){const x=day().blocks[s.b]||={},now=date==iso(new Date())&&+s.b==Math.floor(new Date().getHours()/2)*2;if(now)addLog(num);else x.r=x.r==num?0:num}
if(s.undo){const x=logsOn(date).at(-1);if(x){db.logs.splice(db.logs.lastIndexOf(x),1);const h=Math.floor(+x.time.slice(0,2)/2),p=logsOn(date).filter(y=>Math.floor(+y.time.slice(0,2)/2)==h).at(-1),b=day().blocks[String(h*2).padStart(2,'0')];if(b)b.r=p?p.r:0}}
if(s.t){const x=day().blocks[s.t]||={};x.t=!x.t}
if(s.p){const x=day().pray[s.p]||={};x.done=!x.done}
if(s.pr){(day().pray[s.pr]||={}).r=num}
if(s.m)db.map[s.m].tries.at(-1)[s.f]=num;
if(s.w)db.map[s.w].worth=!db.map[s.w].worth;
if(s.new)db.map[s.new].tries.push({date});
if(b.id=='add'&&task.value.trim())db.map.push({name:task.value.trim(),tries:[{date}]});
if(s.cset){db.pending[s.cset]=s.val}
if(s.cmove){const c=db.pending,m=+s.cmove;v.innerHTML='';if(!m)db.pending=null;else if(m>0&&c.i==5){addLog(c.after);const d=iso(new Date());(db.checks||=[]).push({...c,logged:true,date:d,time:new Date().toTimeString().slice(0,5),cycle:cycleOn(d)});db.pending=null;tab='Report'}else{if(m>0&&c.i==0)addLog(c.before);c.i+=m}}
if(s.wipe&&confirm('Clear everything written here?')){db.dump='';v.innerHTML=''}
if(s.quick){hp=s.quick;ha=null;tab='Help';v.innerHTML=''}
if('help' in s){hp=s.help||null;ha=null;v.innerHTML=''}
if(s.ha)ha=s.ha;
if(s.pickd)dk=all()[s.pickd];
if(s.count){const k=dk=all()[s.count],d=(db.count||={})[iso(new Date())]||={};d[k]=(d[k]||0)+1;navigator.vibrate?.(15)}
if(s.zero&&db.count?.[iso(new Date())])delete db.count[iso(new Date())][all()[s.zero]];
if(s.fav){const k=all()[s.fav];(db.fav||={})[k]=!db.fav[k]}
if(b.id=='addd'&&own.value.trim()&&!all().includes(own.value.trim()))(db.own||=[]).push(dk=own.value.trim());
if(b.id=='addrem'&&newrem.value.trim()){rem().unshift(newrem.value.trim());v.innerHTML=''}
if(s.del&&confirm('Delete this reminder?'))rem().splice(+s.del,1);
if(s.share){(db.share||=[]).push({at:iso(new Date())+' '+new Date().toTimeString().slice(0,5),kind:s.share,bat:lvl(),text:win.value.trim()});v.innerHTML=''}
if(s.go){date=s.go;tab='Today';v.innerHTML=''}
if(b.id=='exp'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='battery-backup-'+date+'.json';a.click();return}
save();draw();if(s.ha||s.cset=='act')document.querySelector('[data-pad]')?.focus?.()});
document.addEventListener('input',e=>{const t=e.target,s=t.dataset;if(s.ck){db.pending[s.ck]=t.value;save();return}if(s.th){th[s.th]=t.value;return}if(s.sn){const x=db.st[s.sn];x.body=t.value;x.t='';save();return}if(s.pref){pref()[s.pref]=t.value;look();save();return}if(s.d)day()[s.d]=t.value;else if(s.g)db[s.g]=t.value;else if(s.code)(day().blocks[s.code]||={}).code=t.value;else return;save()});
document.addEventListener('change',async e=>{const t=e.target;if(t.id=='date'&&t.value){date=t.value;v.innerHTML='';draw()}
if(t.id=='mds'){for(const f of t.files)stick(f.name.replace(/\.(md|txt)$/i,''),await f.text());try{localStorage.setItem(KEY,JSON.stringify(db))}catch(x){alert('Not enough space to keep all of these. Choose fewer or smaller notes.');location.reload();return}v.innerHTML='';draw()}
if(t.id=='mdd'){for(const f of t.files)downs().push({id:Date.now()+f.name,t:f.name.replace(/\.(md|txt)$/i,''),body:await f.text()});try{localStorage.setItem(KEY,JSON.stringify(db))}catch(x){alert('Not enough space for all of these.');location.reload();return}v.innerHTML='';draw()}
if(t.id=='md'&&t.files[0]){db.down=await t.files[0].text();save();v.innerHTML='';draw()}
if(t.id=='imp'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.days||!Array.isArray(j.map))throw 0;if(confirm('Replace current data with this backup?')){db={dump:'',notes:'',...j};look();save();draw()}}catch(x){alert('That file is not a Battery backup.')}}});
if(!db.journal){delete pref().style;db.journal=1;save()}
if(!db.v5){delete pref().start;db.v5=1;tab='Home';save()}
look();draw();step=db.onboarded?-1:0;welcome();check();setInterval(check,18e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
