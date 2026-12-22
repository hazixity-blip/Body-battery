const VER='1.6';
const NEWS={'1.6':['Help screen with duas','Dhikr counter with favourites','Cherry red, and a calmer, less boxed layout'],'1.5':['Welcome walkthrough with quick setup'],'1.4':['Share tab: pause before sharing, a private place for wins, and a record beside your battery'],'1.3':['Animated battery, graph and screen changes, with an off switch'],'1.2':['The background now follows your accent colour'],'1.1':['Update notice with a Refresh button','What’s new section','Accent colours, light or dark mode, text size, your name and opening screen'],'1.0':['First version: energy logs, cards, prayer day, activity map and backup']};
const ACC={'Cherry red':'#6e0b1e',Teal:'#14545a',Blue:'#2457a6',Plum:'#6d3b7c',Rose:'#a5355a',Green:'#35682d',Brown:'#7a4a22'};
const KEY='battery-v1';
let db={days:{},map:[],dump:'',notes:''};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){document.title='Not saving!'}};
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const pref=()=>db.pref||={};
let date=iso(new Date()),tab=['Today','Help','Dhikr','Do','Share','Faith','Map'].includes(pref().start)?pref().start:'Today';
const dark=matchMedia('(prefers-color-scheme:dark)');
function look(){const p=pref(),r=document.documentElement;r.classList.toggle('still',p.motion=='Off');const isDark=p.theme=='Dark'||(p.theme!='Light'&&dark.matches);
r.dataset.theme=isDark?'dark':'light';r.style.fontSize=p.size=='Large'?'18px':p.size=='Extra large'?'20px':'';
let c=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:ACC.Teal,x=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
if(isDark)x=x.map(n=>Math.round(n+(255-n)*.5));
r.style.setProperty('--acc',c);r.style.setProperty('--main',`rgb(${x})`);r.style.setProperty('--on',x[0]*.299+x[1]*.587+x[2]*.114>140?'#08191b':'#fff');
document.querySelector('[name=theme-color]').content=c}
dark.addEventListener('change',look);
async function check(){try{const j=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();up.hidden=j.version==VER}catch(e){}}
const pick=(k,label,o)=>`<label>${label}<select data-pref="${k}">${o.map(x=>`<option ${pref()[k]==x?'selected':''}>${x}</option>`).join('')}</select></label>`;
function settings(){const p=pref();return `<h2>What’s new ${db.seen==VER?'':'<small>(new)</small>'}</h2>${Object.entries(NEWS).map(([v,l],i)=>`<details data-news ${i?'':'data-latest'}><summary>Version ${v}</summary><ul>${l.map(t=>`<li>${t}</li>`).join('')}</ul></details>`).join('')}
<h2>Make it yours</h2><section><button data-ob="replay">Show the welcome again</button><label>Your name<input data-pref="name" value="${esc(p.name)}"></label>
<p>Accent colour</p><div class="row" style="flex-wrap:wrap">${Object.entries(ACC).map(([n,c])=>`<button data-acc="${c}" aria-pressed="${(p.accent||ACC.Teal)==c}" style="border:3px solid ${c}">${(p.accent||ACC.Teal)==c?'✓ ':''}${n}</button>`).join('')}</div>
<label>Or pick any colour<input type="color" data-pref="accent" value="${esc(p.accent||ACC.Teal)}"></label>
${pick('theme','Appearance',['Auto','Light','Dark'])}${pick('size','Text size',['Normal','Large','Extra large'])}${pick('motion','Animations',['On','Off'])}${pick('start','Open the app on',['Today','Help','Dhikr','Faith'])}</section>`}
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
function graph(){const p=BL.map((h,i)=>[i,day().blocks[h]?.r]).filter(x=>x[1]).map(([i,r])=>[20+i*29,110-r*20]);
return `<svg viewBox="0 0 350 115" role="img" aria-label="Energy graph">${[1,2,3,4,5].map(n=>`<path d="M16 ${110-n*20}H345" stroke="var(--line)"/><text x="0" y="${114-n*20}" font-size="11" fill="var(--mute)">${n}</text>`).join('')}<polyline pathLength="1" fill="none" stroke="var(--sun)" stroke-width="3" points="${p.join(' ')}"/>${p.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="var(--main)"/>`).join('')}</svg>`}
let lastL=0;
function battery(){const d=day(),h=BL.filter(h=>d.blocks[h]?.r).at(-1),l=h?d.blocks[h].r:0,f=lastL;lastL=l;return `<div class="bat" role="img" aria-label="Latest battery ${l||'not rated'}"><i style="--from:${f*20}%;--to:${l*20}%"></i></div>`}
function Today(){const d=day(),now=String(Math.floor(new Date().getHours()/2)*2).padStart(2,'0'),blk=h=>{const b=d.blocks[h]||{};return `<details data-k="${h}" ${date==iso(new Date())&&h==now?'open':''}><summary>${h}–${String(+h+2).padStart(2,'0')} ${b.r?'· '+b.r+(b.t?' T':''):''}</summary>${rate(b.r,`data-b="${h}"`)}<div class="row"><button data-t="${h}" class="${b.t?'on':''}">Tense (T)</button></div><input data-code="${h}" placeholder="Levers, e.g. C2 9:30" value="${esc(b.code)}">${b.r?card(b.t?'T':b.r):''}</details>`};
return `<h1>${pref().name?esc(pref().name)+', how':'How'}’s your battery?</h1>${battery()}<input type="date" id="date" value="${date}">
<div class="row"><input data-d="cycle" placeholder="Cycle day" value="${esc(d.cycle)}"><input data-d="wake" type="time" aria-label="Wake-up time" value="${esc(d.wake||pref().wake)}"></div>
<section>${graph()}</section>
${blk(now)}<details data-k="all"><summary>Other hours</summary>${BL.filter(h=>h!=now).map(blk).join('')}<p><small>${LV}</small></p></details><textarea data-d="notes" placeholder="Notes, one win">${esc(d.notes)}</textarea>`}
function card(k){const c=CARDS[k];return `<p><b>${c[0]}.</b> ${c[1]}<br><small>${c[2]} ${c[3]}. ${c[4]}</small></p>`}
function Do(){return `<h1>What fits now</h1>${[5,4,3,2,1,'T'].map(k=>`<details><summary>${k} ${CARDS[k][0]}</summary>${card(k)}</details>`).join('')}<h2>Resets</h2>${Object.entries(RESET).map(([k,v])=>`<details><summary>${k}</summary><p>${v}</p></details>`).join('')}<h2>Brain dump</h2><textarea rows="8" data-g="dump" placeholder="Today (max 3) / Can wait / Not mine">${esc(db.dump)}</textarea>`}
function Faith(){const week=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return iso(d)});
return `<h1>Prayer-time day</h1><p class="m">${date}</p>${PR.map(p=>{const x=day().pray[p]||{};return `<details data-k="p${p}"><summary>${p} ${x.done?'✓':''} ${x.r||''}</summary><div class="row"><button data-p="${p}" class="${x.done?'on':''}">${x.done?'Done':'Mark done'}</button></div>${rate(x.r,`data-pr="${p}"`)}</details>`}).join('')}<h2>Last 7 days</h2><section>${week.map(k=>`<div class="row"><span>${k.slice(5)}</span><div>${PR.filter(p=>db.days[k]?.pray[p]?.done).join(', ')||'–'}</div></div>`).join('')}</section>`}
function verdict(a){const s=a.tries.filter(t=>t.b&&t.a);if(!s.length)return 'Not rated yet';const x=s.reduce((n,t)=>n+t.a-t.b,0)/s.length,v=x>=1?'Gives':x<=-1?'Drains':'Neutral';return `${v}${s.length<3?' (early, '+s.length+' of 3 tries)':''}`}
function Map(){return `<h1>Drain or give?</h1><p class="m">Rate before, 10–30 min after, and next morning.</p><div class="row"><input id="task" placeholder="Activity, e.g. Painting"><button id="add">Add</button></div>${db.map.map((a,i)=>{const t=a.tries.at(-1);return `<section><b>${esc(a.name)}</b>: ${verdict(a)}${['b','a','m'].map((f,j)=>`<div class="row"><span>${['Before','After','Next day'][j]}</span>${rate(t[f],`data-m="${i}" data-f="${f}"`)}</div>`).join('')}<div class="row"><button data-w="${i}" class="${a.worth?'on':''}">Worth it</button><button data-new="${i}">New try</button></div></section>`}).join('')}`}
function More(){const all=Object.entries(db.days).sort().reverse().slice(0,30);
return `${link('Do','Battery cards and resets')}${link('Map','Drain or give map')}${link('Share','Private box and sharing record')}${settings()}<h1>History and backup</h1><section>${all.map(([k,d])=>{const r=Object.values(d.blocks).map(b=>b.r).filter(Boolean);return `<div class="row"><button data-go="${k}">${k}</button><div>${r.length?'Average '+(r.reduce((a,b)=>a+b)/r.length).toFixed(1):'No ratings'}</div></div>`}).join('')||'Your logged days will show here.'}</section>
<div class="row"><button id="exp">Export backup</button></div><label>Import backup<input type="file" id="imp" accept=".json"></label><h2>My reminders and duas</h2><textarea rows="6" data-g="notes">${esc(db.notes)}</textarea>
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
let step=0;
const STEPS=[
()=>`<h1>Welcome to Battery</h1><p>A quiet place to notice your energy and choose what fits it.</p>`,
()=>`<h1>How it works</h1><p><b>Today:</b> rate your energy.</p><p><b>Help:</b> pick what’s happening and get one next step and a dua.</p><p><b>Dhikr:</b> count your favourites.</p>`,
()=>`<h1>What should I call you?</h1><label>Your name<input data-pref="name" value="${esc(pref().name)}"></label>`,
()=>`<h1>Your day</h1><label>When do you usually wake up?<input type="time" data-pref="wake" value="${esc(pref().wake)}"></label>${pick('start','Which screen should open first?',['Today','Help','Dhikr','Faith'])}`,
()=>`<h1>Make it yours</h1><p>Accent colour</p><div class="row" style="flex-wrap:wrap">${Object.entries(ACC).map(([n,c])=>`<button data-acc="${c}" style="border:3px solid ${c}">${(pref().accent||ACC.Teal)==c?'✓ ':''}${n}</button>`).join('')}</div>${pick('theme','Appearance',['Auto','Light','Dark'])}${pick('size','Text size',['Normal','Large','Extra large'])}`,
()=>`<h1>${pref().name?'You’re set, '+esc(pref().name):'You’re set'}</h1><p>Start by rating how you feel right now. Your logs stay on this device.</p>`];
function welcome(){const open=step>=0;ob.hidden=!open;v.inert=n.inert=open;if(!open)return;
ob.innerHTML=`<div><p class="m">Step ${step+1} of ${STEPS.length}</p>${STEPS[step]()}<div class="row">${step?'<button data-ob="back">Back</button>':''}${step<STEPS.length-1?'<button data-ob="skip">Skip setup</button>':''}<button class="on" data-ob="next">${step<STEPS.length-1?'Next':'Start'}</button></div></div>`}
function done(){step=-1;db.onboarded=true;save();tab=pref().start||'Today';v.innerHTML='';draw();welcome();scrollTo(0,0)}
const DU={tongue:['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ لِسَانِي','Allahumma inni a’udhu bika min sharri lisani','O Allah, I seek refuge in You from the evil of my tongue. Part of a longer dua (Abu Dawud, Tirmidhi).'],
eye:['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ','A’udhu bi kalimatillahit-tammati min sharri ma khalaq','I seek refuge in Allah’s perfect words from the evil of what He created (Muslim). Also recite Al-Falaq and An-Nas.'],
masha:['مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ','Ma sha Allah, la quwwata illa billah','What Allah willed; there is no power except with Allah (18:39). For my own blessings.'],
anger:['أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ','A’udhu billahi minash-shaytanir-rajim','I seek refuge in Allah from the rejected Shaytan (Bukhari).'],
worry:['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ','Allahumma inni a’udhu bika minal-hammi wal-hazan','O Allah, I seek refuge in You from worry and grief. Part of a longer dua (Bukhari).'],
mercy:['يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ','Ya Hayyu ya Qayyum, bi rahmatika astagheeth','Ever-Living, Sustainer, I seek help in Your mercy (Tirmidhi).'],
ease:['رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','Rabbi-shrah li sadri wa yassir li amri','My Lord, open my chest and ease my task (20:25–26).']};
const HELP={'I want to overshare':['tongue','The urge is okay. I don’t have to act on it.',{'Typing a message':'Don’t send it. Put it in the private box instead.','Talking to someone':'Ask them a question and let them talk.','Alone and restless':'Write the news in the private box, then walk for 5 minutes.'}],
'I already overshared':['masha','It happened. One moment is not who I am.',{'Still talking':'Stop adding details. Change the subject.','Replaying it':'Say the dua once, then do something with my hands.','Tempted to explain':'No follow-up message needed.'}],
'Worried about envy or evil eye':['eye','It’s okay to feel this. I can ask Allah for protection and carry on.',{'With those people':'Keep it short, and leave kindly when I can.','On my own':'Recite, then return to my work.'}],
'Angry or snappy':['anger','Feeling angry is okay. I can wait before replying.',{'About to reply':'Put the phone down for 20 minutes.','In a conversation':'Say “I need a minute.” Sip water.'}],
'Anxious or low':['worry','It’s completely okay to feel this way.',{'In bed':'Sit up, daylight or a lamp, 5 slow breaths.','Working':'Pause. Write the worry and one next step.','Scrolling':'Put the phone away. Message one safe person.'}],
'Overwhelmed':['mercy','I don’t have to do it all now.',{'Too many tasks':'Write them down and pick one.','Too much noise':'Go somewhere quiet for 5 minutes.'}],
'Can’t start':['ease','Starting small is enough.',{'At my desk':'Open the file. Set 2 minutes.','Somewhere else':'Go and lay out the first thing I need.'}]};
const DH=['SubhanAllah','Alhamdulillah','Allahu akbar','La ilaha illallah','Astaghfirullah','Allahumma salli ’ala Muhammad','La hawla wa la quwwata illa billah','Hasbunallahu wa ni’mal wakeel'];
let hp=null,ha=null,dk=null;
const all=()=>[...DH,...(db.own||[])];
const dua=k=>`<p class="ar" lang="ar" dir="rtl">${DU[k][0]}</p><p><b>${DU[k][1]}</b><br><small>${DU[k][2]}</small></p>`;
const link=(t,l)=>`<button class="wide" data-tab="${t}">${l}</button>`;
function Help(){if(!hp)return `<h1>What’s happening right now?</h1>${Object.keys(HELP).map(k=>`<button class="wide" data-help="${k}">${k}</button>`).join('')}`;
const [d,ok,q]=HELP[hp];return `<button data-help="">Back</button><h1>${hp}</h1><p>${ok}</p><p><b>What are you doing?</b></p>${Object.keys(q).map(k=>`<button class="wide ${ha==k?'on':''}" data-ha="${k}">${k}</button>`).join('')}${ha?`<section><b>Try this:</b> ${q[ha]}</section>`:''}${dua(d)}${link('Dhikr','Count dhikr')}${hp.includes('overshare')?link('Share','Open my private box'):link('Do','Show resets')}`}
function Dhikr(){const L=all(),fav=db.fav||{},c=db.count?.[iso(new Date())]||{},cur=L.includes(dk)?dk:L.find(x=>fav[x])||L[0],i=L.indexOf(cur);
return `<h1>${esc(cur)}</h1><button class="big" data-count="${i}" aria-label="Count">${c[cur]||0}</button><div class="row"><button data-fav="${i}">${fav[cur]?'★ Favourite':'☆ Add to favourites'}</button><button data-zero="${i}">Reset</button></div>${[...L].sort((x,y)=>!!fav[y]-!!fav[x]).map(x=>`<button class="wide ${x==cur?'on':''}" data-pickd="${L.indexOf(x)}">${fav[x]?'★ ':''}${esc(x)}${c[x]?' ('+c[x]+')':''}</button>`).join('')}<div class="row"><input id="own" placeholder="Add my own dhikr"><button id="addd">Add</button></div>`}
const NAV=['Today','Help','Dhikr','Faith','More'];
const V={Help,Dhikr,Today,Do,Share,Faith,Map,More};
function draw(){const open=[...document.querySelectorAll('details[data-k][open]')].map(e=>e.dataset.k),had=document.querySelector('details[data-k]');
v.classList.toggle('enter',!v.firstChild);v.innerHTML=V[tab]();if(had)document.querySelectorAll('details[data-k]').forEach(e=>e.open=open.includes(e.dataset.k));
n.innerHTML=NAV.map(t=>`<button data-tab="${t}" class="${t==tab?'on':''}">${t}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset,num=+s.n;
if(s.ob){if(s.ob=='replay')step=0;else if(s.ob=='back')step--;else if(s.ob=='skip'||step==STEPS.length-1){done();return}else step++;welcome();return}
if(s.acc&&!ob.hidden){pref().accent=s.acc;look();save();welcome();return}
if(b.id=='reload'){location.reload();return}
if(s.acc){pref().accent=s.acc;look()}
if(s.tab){if(s.tab=='More'){setTimeout(()=>{db.seen=VER;save()})}tab=s.tab;v.innerHTML='';draw();scrollTo(0,0);return}
if(s.b){const x=day().blocks[s.b]||={};x.r=x.r==num?0:num}
if(s.t){const x=day().blocks[s.t]||={};x.t=!x.t}
if(s.p){const x=day().pray[s.p]||={};x.done=!x.done}
if(s.pr){(day().pray[s.pr]||={}).r=num}
if(s.m)db.map[s.m].tries.at(-1)[s.f]=num;
if(s.w)db.map[s.w].worth=!db.map[s.w].worth;
if(s.new)db.map[s.new].tries.push({date});
if(b.id=='add'&&task.value.trim())db.map.push({name:task.value.trim(),tries:[{date}]});
if('help' in s){hp=s.help||null;ha=null;v.innerHTML=''}
if(s.ha)ha=s.ha;
if(s.pickd)dk=all()[s.pickd];
if(s.count){const k=dk=all()[s.count],d=(db.count||={})[iso(new Date())]||={};d[k]=(d[k]||0)+1;navigator.vibrate?.(15)}
if(s.zero&&db.count?.[iso(new Date())])delete db.count[iso(new Date())][all()[s.zero]];
if(s.fav){const k=all()[s.fav];(db.fav||={})[k]=!db.fav[k]}
if(b.id=='addd'&&own.value.trim()&&!all().includes(own.value.trim()))(db.own||=[]).push(dk=own.value.trim());
if(s.share){(db.share||=[]).push({at:iso(new Date())+' '+new Date().toTimeString().slice(0,5),kind:s.share,bat:lvl(),text:win.value.trim()});v.innerHTML=''}
if(s.go){date=s.go;tab='Today';v.innerHTML=''}
if(b.id=='exp'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='battery-backup-'+date+'.json';a.click();return}
save();draw()});
document.addEventListener('input',e=>{const t=e.target,s=t.dataset;if(s.pref){pref()[s.pref]=t.value;look();save();return}if(s.d)day()[s.d]=t.value;else if(s.g)db[s.g]=t.value;else if(s.code)(day().blocks[s.code]||={}).code=t.value;else return;save()});
document.addEventListener('change',async e=>{const t=e.target;if(t.id=='date'&&t.value){date=t.value;v.innerHTML='';draw()}
if(t.id=='imp'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.days||!Array.isArray(j.map))throw 0;if(confirm('Replace current data with this backup?')){db={dump:'',notes:'',...j};look();save();draw()}}catch(x){alert('That file is not a Battery backup.')}}});
look();draw();step=db.onboarded?-1:0;welcome();check();setInterval(check,18e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
