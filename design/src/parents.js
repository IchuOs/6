/* Parents: Today, Learning, Time, Apps, Settings. Subjects come from the installed apps. USED and SUBJ are sample history for
   the built-in apps; anything played is added on top, and other apps start empty. */
const PAR=my.par=Object.assign({name:'superstar',wk:45,we:45,hwk:[15,19],hwe:[9,19],bed:20,wind:1,brk:1,earn:0,ask:0,hide:[],cap:{},focus:'',read:1,snd:1,vol:60,net:0,lvl:{}},saved.par);
const USED={math:[12,8,10,14,6,9,4],clock:[5,6,0,7,8,4,0],calendar:[0,3,2,0,0,4,0],spelling:[8,0,9,6,7,0,5],dots:[6,5,0,8,10,12,0],coloring:[4,8,12,0,9,16,0]};
const LAST_WEEK=203, CATS=[['Learn','#1c5fe0'],['Play','#f08a12'],['Create','#d6246a']];
const SUBJ={
 math:{weeks:[58,61,66,64,71],skills:[['Adding, no carrying',11,12],['Taking away, no borrowing',10,12],['Adding with a carry',4,9],['Taking away with a borrow',0,0]],miss:[['38 + 25','53','63','Forgot the carried ten'],['47 + 16','53','63','Forgot the carried ten'],['56 − 4','51','52','Counted one too far']]},
 clock:{weeks:[42,49,55,60,66],skills:[["O’clock",9,9],['Half past',6,7],['Quarter past and quarter to',5,11]],miss:[['Quarter to 10','10:45','9:45','Read the hour it is moving to'],['Quarter past 3','3:03','3:15','Read the long hand as minutes 1 to 12']]},
 spelling:{weeks:[70,72,71,78,80],skills:[['3-letter words',14,14],['4-letter words',9,11],['Long words',6,10]],miss:[['r_cket','a','o','Mixed up short a and o'],['t_ger','y','i','Chose a letter that sounds the same']]},
 calendar:{weeks:[55,60,68,70,74],skills:[['Days of the week',8,9],['Order of the months',7,10]],miss:[['Month after August','October','September','Skipped one month']]}
};
const dayList=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
const dayName=(i,long)=>i===6?'Today':dayList[i].toLocaleDateString('en-US',{weekday:long?'long':'short'});
const sumOf=a=>a.reduce((x,y)=>x+y,0);
const mins=id=>{const u=[...(USED[id]||Array(7).fill(0))];if(my.play.day===dayKey())u[6]+=Math.round((my.play.s[id]||0)/60);return u};
const played=()=>owned().filter(a=>a.cat!=='IchuOs'), group=a=>a.made?'Learn':a.cat;
const catMin=(c,i)=>sumOf(played().filter(a=>group(a)===c).map(a=>mins(a.id)[i])), dayMin=i=>sumOf(CATS.map(([c])=>catMin(c,i)));
/* Every installed app that asks questions is a subject. */
const subjects=()=>owned().filter(a=>a.made?a.made.kind==='quiz':a.cat==='Learn');
function subject(a){
 const base=SUBJ[a.id]||{weeks:[],miss:[],skills:(a.made?pairs(a.made.src).map(p=>p[0]):a.skills||[]).map(n=>[n,0,0])},l=my.log[a.id]||{s:{},m:[]},skills=base.skills.map(k=>[...k]);
 for(const[n,[r,t]]of Object.entries(l.s)){const k=skills.find(x=>x[0]===n);if(k){k[1]+=r;k[2]+=t}else skills.push([n,r,t])}
 const r=sumOf(skills.map(k=>k[1])),t=sumOf(skills.map(k=>k[2]));
 return{a,skills,weeks:base.weeks,miss:[...l.m,...base.miss].slice(0,3),r,t,p:t?Math.round(r/t*100):null,levels:!!SUBJ[a.id]};
}
/* The weakest skill, the biggest rise and the strongest skill, across all subjects. */
function insights(){
 const all=subjects().map(subject),sk=all.flatMap(s=>s.skills.filter(k=>k[2]>=3).map(k=>({s,n:k[0],r:k[1],t:k[2],q:k[1]/k[2]}))).sort((x,y)=>x.q-y.q||y.t-x.t),out=[];
 if(sk[0]&&sk[0].q<.65)out.push({k:'low',i:'low',h:`${sk[0].n} needs practice`,d:`${sk[0].r} of ${sk[0].t} right first try in ${sk[0].s.a.n}.`,b:focusBtn(sk[0].s.a.id,sk[0].n)});
 const up=all.filter(s=>s.weeks.length&&s.t).sort((x,y)=>(y.p-y.weeks[0])-(x.p-x.weeks[0]))[0];
 if(up&&up.p>up.weeks[0])out.push({k:'good',i:'mid',h:`${up.a.n} is getting better`,d:`Right first try rose from ${up.weeks[0]}% to ${up.p}% in five weeks.`,b:`<button class="pill" data-subj="${esc(up.a.id)}">See ${esc(up.a.n)}</button>`});
 const top=sk.filter(x=>x.q>=.85).sort((x,y)=>y.q-x.q||y.t-x.t)[0];
 if(top)out.push({k:'good',i:'good',h:`${top.n}: got it`,d:`${top.r} of ${top.t} right first try in ${top.s.a.n}.`,b:`<button class="pill" data-subj="${esc(top.s.a.id)}">See ${esc(top.s.a.n)}</button>`});
 return out;
}
const weekend=[0,6].includes(new Date().getDay()), hr=h=>`${h%12||12} ${h<12?'am':'pm'}`;
let tab='today',day=6,subj='math',fil='All',unlocked=false,asks=[];

/* Settings that change the rest of IchuOs */
function dock(){$('#dock').innerHTML=['math','clock','calendar','spelling','dots','coloring','browser','store','all'].filter(id=>!PAR.hide.includes(id)).map(id=>icon(find(id))).join('')}
const goal=()=>PAR.focus.includes('|')?PAR.focus.split('|')[1]:'';
function applyLimit(){const l=weekend?PAR.we:PAR.wk;sun.max=l;sun.value=Math.max(0,l-dayMin(6));sky()}
function applyPar(){kid=PAR.name;tick();dock();library();say(goal()?`Let’s practice ${goal().toLowerCase()}!`:'Slide the sun and watch the sky!')}
applyLimit();applyPar();
const savePar=()=>{keep();applyPar()};

const IC={web:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3q-5 4-5 9t5 9q5-4 5-9t-5-9',today:'M4 13a8 8 0 0 1 16 0M2 18h20M12 2v2M4 5l1.500 1.500M20 5l-1.500 1.500',learning:'M4 20V12M10 20V5M16 20v-9M21 20H3',time:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8v4.500l3 2',apps:'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',settings:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M8 14.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5',
 good:'M5 12.500l4.500 4.500L19 7.500',mid:'M4 15l5-5 4 4 7-8M20 6h-5M20 6v5',low:'M12 4v10M12 19v.5',star:starPath,moon:'M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10Z',pause:'M8 5v14M16 5v14',play:'M8 5l11 7-11 7Z',lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5Z'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const sw=(k,t,d)=>`<div class="set"><div><b id="l-${k}">${t}</b><p>${d}</p></div><button class="sw" role="switch" aria-checked="${!!PAR[k]}" aria-labelledby="l-${k}" data-sw="${k}"></button></div>`;
const seg=(name,opts,val,label)=>`<div class="seg" role="group" aria-label="${label}">${opts.map(([v,t])=>`<button data-${name}="${v}" aria-pressed="${String(v)===String(val)}">${t}</button>`).join('')}</div>`;
const state=(r,t)=>!t?['wait','Not started','']:t<3?['wait','Just started','']:r/t>=.85?['good','Got it','good']:r/t>=.65?['mid','Getting there','mid']:['low','Needs practice','low'];
const focusBtn=(id,n,f=`${id}|${n}`)=>`<button class="pill${PAR.focus===f?' on':''}" data-focus="${esc(f)}" aria-pressed="${PAR.focus===f}">${PAR.focus===f?'Set as goal':'Make it the goal'}</button>`;

/* Our own dropdown, so the list matches the rest of IchuOs. */
const dd=(id,kind,key,opts,val,label,off)=>`<button type="button" class="dd" id="${esc(id)}" data-kind="${kind}" data-key="${esc(key)}" data-v="${val}" data-opts="${esc(JSON.stringify(opts))}" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(label)}: ${esc(opts.find(o=>o[0]===+val)?.[1]??'')}"${off?' disabled':''}><span>${esc(opts.find(o=>o[0]===+val)?.[1]??'')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
let pickOption=()=>{},menuFor=null;
function closeMenu(back){if(!menuFor)return;$('#menu')?.remove();menuFor.setAttribute('aria-expanded','false');if(back)menuFor.focus({preventScroll:true});menuFor=null}
function openMenu(b){
 if(menuFor===b)return closeMenu(true);closeMenu();
 const r=b.getBoundingClientRect(),m=document.createElement('div');menuFor=b;b.setAttribute('aria-expanded','true');
 m.id='menu';m.setAttribute('role','listbox');m.setAttribute('aria-label',b.getAttribute('aria-label').split(':')[0]);
 const opts=JSON.parse(b.dataset.opts),clock=b.dataset.kind!=='cap',item=([v,t])=>`<button type="button" role="option" aria-selected="${v===+b.dataset.v}" data-v="${v}"><span>${esc(t)}</span>${clock?'':ico('good')}</button>`;
 m.className=clock?'hours':'';
 m.innerHTML=clock?[['Morning',0,12],['Afternoon',12,17],['Evening',17,24]].map(([n,a,z])=>{const g=opts.filter(([v])=>v>=a&&v<z);return g.length?`<div role="group" aria-label="${n}"><p>${n}</p>${g.map(item).join('')}</div>`:''}).join(''):opts.map(item).join('');
 document.body.append(m);
 /* Below the button when it fits, above when that fits, and otherwise slid up just enough to show everything. */
 const h=m.offsetHeight,up=r.bottom+8+h>innerHeight-10&&r.top-8-h>=10;
 m.style.minWidth=clock?'':r.width+'px';
 m.style.left=Math.max(10,Math.min(r.left,innerWidth-m.offsetWidth-10))+'px';
 m.style.top=(up?r.top-8-h:Math.max(10,Math.min(r.bottom+8,innerHeight-h-10)))+'px';m.classList.toggle('up',up);
 const o=[...m.querySelectorAll('[data-v]')],at=o.find(x=>x.getAttribute('aria-selected')==='true')||o[0];at.focus({preventScroll:true});
 m.onclick=e=>{const x=e.target.closest('[data-v]');if(!x)return;const from=menuFor;closeMenu(true);pickOption(from,+x.dataset.v)};
 m.onkeydown=e=>{
  const i=o.indexOf(document.activeElement),row=d=>{const g=[...m.children],k=g.indexOf(o[i].parentNode),n=g[k+d];if(!n)return i;const c=[...n.querySelectorAll('[data-v]')];return o.indexOf(c[Math.min(c.length-1,[...o[i].parentNode.querySelectorAll('[data-v]')].indexOf(o[i]))])},to={ArrowDown:()=>clock?row(1):i+1,ArrowUp:()=>clock?row(-1):i-1,ArrowRight:()=>i+1,ArrowLeft:()=>i-1,Home:()=>0,End:()=>o.length-1}[e.key]?.();
  if(to!==undefined){e.preventDefault();o[Math.max(0,Math.min(o.length-1,to))].focus()}
  else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();closeMenu(true)}
  e.stopPropagation();
 };
}
document.addEventListener('pointerdown',e=>{if(menuFor&&!e.target.closest('#menu')&&!menuFor.contains(e.target))closeMenu()});
addEventListener('resize',()=>closeMenu());
document.addEventListener('scroll',e=>{if(e.target.id!=='menu')closeMenu()},true);

const TABS={
 today(){
  const left=+sun.value,max=+sun.max,p=max?left/max:0,a=Math.PI*(1-p),sx=130-104*Math.cos(Math.PI-a),sy=128-104*Math.sin(a);
  const week=sumOf(dayList.map((_,i)=>dayMin(i)));
  return`${asks.map(id=>{const x=find(id);return`<section class="ask1">${art(x)}<div><h3>${esc(PAR.name)} asked for ${x.n}</h3><p>${x.d}</p></div><button class="pill on" data-yes="${id}">Allow</button><button class="pill" data-no="${id}">Not now</button></section>`}).join('')}${PAR.siteAsks.map(siteAskCard).join('')}
  <section class="dusky${left&&!paused?'':' off'}"><svg viewBox="0 0 260 142" role="img" aria-label="${left} minutes left of ${max}"><path d="M26 128A104 104 0 0 1 234 128" pathLength="100"/><path class="lit" d="M26 128A104 104 0 0 1 234 128" pathLength="100" stroke-dasharray="${p*100} 100"/><circle cx="${26+208*(1-Math.cos(Math.PI*p))/2}" cy="${128-104*Math.sin(Math.PI*p)}" r="14"/><text x="130" y="104" class="n">${left}</text><text x="130" y="128">${paused?'paused':'min left'}</text></svg>
   <div><h3>${paused?'Play is paused':left?'Playing today':'Asleep until tomorrow'}</h3><p>${dayMin(6)} min played, ${max} min allowed</p><div class="acts"><button data-act="more">+15 min</button><button data-act="pause">${ico(paused?'play':'pause')}${paused?'Resume':'Pause'}</button><button data-act="bed">${ico('moon')}Bedtime</button></div></div></section>
  <section class="see"><h3>What stands out</h3>
   ${insights().map(x=>`<article><span class="tag ${x.k}">${ico(x.i)}</span><div><b>${esc(x.h)}</b><p>${esc(x.d)}</p></div>${x.b}</article>`).join('')}</section>
  <section class="wide"><div class="top"><div><h3>${week} minutes this week</h3><p>${Math.abs(week-LAST_WEEK)} min ${week>LAST_WEEK?'more':'less'} than last week</p></div><div class="key3">${CATS.map(([n,k])=>`<span><i style="background:${k}"></i>${n} <b>${sumOf(dayList.map((_,i)=>catMin(n,i)))} min</b></span>`).join('')}</div></div>
   <div class="week"><div class="bars">${dayList.map((_,i)=>`<button data-day="${i}" aria-pressed="${i===day}" aria-label="${dayName(i,1)}, ${dayMin(i)} minutes"><em>${dayMin(i)}</em><span style="height:${dayMin(i)/50*100}%">${[...CATS].reverse().map(([n,k])=>catMin(n,i)?`<i style="flex:${catMin(n,i)};background:${k}"></i>`:'').join('')}</span><b>${dayName(i)}</b></button>`).join('')}</div><div id="dayinfo">${dayInfo()}</div></div></section>`;
 },
 learning(){
  const list=subjects();if(!list.some(a=>a.id===subj))subj=list[0].id;
  const s=subject(find(subj)),{r,t,p}=s;
  return`<div class="wide">${seg('subj',list.map(a=>[esc(a.id),esc(a.n)]),subj,'Subject')}</div>
  <section class="fig"><p>Right on the first try this week</p>${t?`<h3 class="huge">${p}%</h3><p>${r} of ${t} questions</p>`:`<h3 class="huge">New</h3><p>Nothing played yet. Answers show up here after the first game.</p>`}${s.weeks.length?`<div id="line" role="img" aria-label="Right on the first try, last six weeks: ${[...s.weeks,p].join(', ')} percent"></div>`:t?'<p>The weekly line starts after a second week of play.</p>':''}</section>
  <section class="skills"><h3>${esc(s.a.n)} skills</h3>${s.skills.map(([n,a,b])=>{const[k,l]=state(a,b);return`<article><div class="line"><b>${esc(n)}</b><span class="tag ${k}">${k==='wait'?'':ico(k)}${l}</span></div><div class="meter"><i style="width:${b?a/b*100:0}%"></i></div><div class="line"><p>${b?`${a} of ${b} right first try`:'Not played yet'}</p>${k==='low'||k==='mid'?focusBtn(subj,n):''}</div></article>`}).join('')}</section>
  ${s.miss.length?`<section class="wide"><h3>Mistakes worth a look</h3><div class="miss">${s.miss.map(([q,g,a,w])=>`<article><b>${esc(q)}</b><p>Answered <s>${esc(g)}</s> <strong>${esc(a)}</strong></p>${w?`<p>${w}</p>`:''}</article>`).join('')}</div></section>`:''}
  ${s.levels?`<section class="wide row2"><div><h3>How hard should ${find(subj).n} be?</h3><p>Automatic moves up after 8 of 10 right, and down after three misses in a row.</p></div>${seg('lvl',[['auto','Automatic'],['easy','Easy'],['mid','Medium'],['hard','Hard']],PAR.lvl[subj]||'auto','Difficulty')}</section>`:''}`;
 },
 time(){
  const rows=[['hwk','School days','Monday to Friday','wk'],['hwe','Weekend','Saturday and Sunday','we']],opt=(a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,hr(a+i)]);
  return`${rows.map(([k,n,d,l])=>`<section><h3>${n}</h3><p>${d}</p><div class="dial"><button data-step="${l},-5" aria-label="${n}, 5 minutes less">−</button><b><span id="v-${l}">${PAR[l]}</span> <small>min a day</small></b><button data-step="${l},5" aria-label="${n}, 5 minutes more">+</button></div><input type="range" min="10" max="120" step="5" value="${PAR[l]}" id="r-${l}" data-lim="${l}" aria-label="${n}, minutes a day"><div class="from"><span>From</span>${dd(k+0,'hr',k+',0',opt(6,PAR[k][1]-1),PAR[k][0],`${n}, opens at`)}<span>until</span>${dd(k+1,'hr',k+',1',opt(PAR[k][0]+1,21),PAR[k][1],`${n}, closes at`)}</div></section>`).join('')}
  <section class="wide"><h3>When IchuOs is open</h3><div class="sched">${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((d,i)=>{const[a,b]=PAR[i>4?'hwe':'hwk'],e=Math.min(b,PAR.bed);return`<div><b>${d.slice(0,3)}</b><span><i style="left:${(a-6)/15*100}%;width:${Math.max(0,e-a)/15*100}%">${e>a?`${(a<12)===(e<12)?a%12||12:hr(a)} to ${hr(e)}`:''}</i><u style="left:${(PAR.bed-6)/15*100}%"></u></span></div>`}).join('')}<div class="ax"><b></b><span>${[6,9,12,15,18,21].map(h=>`<em style="left:${(h-6)/15*100}%">${hr(h)}</em>`).join('')}</span></div></div></section>
  <section><div class="set"><div><b>Bedtime</b><p>The sky goes dark and apps close.</p></div>${dd('bed','bed','',opt(17,21),PAR.bed,'Bedtime')}</div>${sw('wind','Sunset warning','The sky turns orange 10 minutes before time is up.')}</section>
  <section>${sw('brk','Stretch breaks','The robot asks for a wiggle every 20 minutes.')}${sw('earn','Earn extra time','Five stars in a learning app give 5 more minutes.')}</section>`;
 },
 apps(){
  const list=owned().filter(a=>a.cat!=='IchuOs'&&(fil==='All'||a.cat===fil)),min=a=>sumOf(mins(a.id)),top=Math.max(1,...played().map(min));
  return`<section class="wide">${sw('ask','Ask me before new apps','The AppStore shows “Ask” in place of “Get”, and the request comes to you here.')}</section>
  <div class="wide">${seg('fil',['All','Learn','Play','Create','Made for me'].map(x=>[x,x]),fil,'App group')}</div>
  <section class="wide alist"><h3>Minutes this week</h3>${list.sort((a,b)=>min(b)-min(a)).map(a=>{const off=PAR.hide.includes(a.id);return`<article class="${off?'off':''}">${art(a)}<div class="nm"><b>${esc(a.n)}</b><div class="meter"><i style="width:${min(a)/top*100}%"></i></div></div><span class="mins">${min(a)} min</span>${dd('cap-'+a.id,'cap',a.id,[[0,'No limit'],[10,'10 min a day'],[15,'15 min a day'],[20,'20 min a day'],[30,'30 min a day'],[45,'45 min a day']],PAR.cap[a.id]||0,`Daily limit for ${a.n}`,off)}<button class="sw" role="switch" aria-checked="${!off}" aria-label="Show ${esc(a.n)}" data-hide="${esc(a.id)}"></button></article>`}).join('')||'<p>No apps in this group yet.</p>'}</section>`;
 },
 settings(){
  return`<section><h3>Your child</h3><label class="fld" for="kname">Name on the home screen<input id="kname" maxlength="14" autocomplete="off" value="${esc(PAR.name)}"></label><div class="set"><div><b>Wallpaper</b><p>${WALLS.find(w=>w.id===my.wall).n}</p></div><button class="pill" data-open="walls">Change</button></div></section>
  <section><h3>Sound</h3>${sw('read','Read questions aloud','Helpful until reading feels easy.')}${sw('snd','Sound effects','Taps, piano notes and cheers.')}<label class="fld" for="vol">Loudest volume: <span id="v-vol">${PAR.vol}%</span><input type="range" id="vol" min="10" max="100" step="5" value="${PAR.vol}"></label></section>
  <section><h3>Safety</h3>${sw('net','Internet for apps','Off means apps only use what is on the laptop.')}<div class="set"><div><b>Parent PIN</b><p>Needed every time this page is locked.</p></div><button class="pill" data-act="pin">Change</button></div></section>
  <section><h3>Share progress</h3><p>A short summary of the week, ready to paste to a teacher or a grandparent.</p><button class="pill on" data-act="copy">Copy the summary</button></section>`;
 }
};
function dayInfo(){
 const l=played().map(a=>[a,mins(a.id)[day]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 return`<h4>${dayName(day,1)}, ${dayMin(day)} min</h4>${l.map(([a,m])=>`<div>${art(a)}<span>${esc(a.n)}</span><b>${m} min</b></div>`).join('')}`;
}
const lineRO=new ResizeObserver(()=>drawLine());
function drawLine(){
 const el=$('#line');if(!el)return;
 const c=subject(find(subj)),v=[...c.weeks,c.p],w=el.clientWidth,h=230,x=i=>18+i*(w-54)/5,y=n=>h-30-(n-30)/70*(h-52),last=v.length-1;
 el.innerHTML=`<svg width="${w}" height="${h}" aria-hidden="true">${[40,70,100].map(g=>`<line x1="0" x2="${w-30}" y1="${y(g)}" y2="${y(g)}" stroke="#e4dff2"/><text x="${w}" y="${y(g)+5}" text-anchor="end">${g}%</text>`).join('')}<path d="M${v.map((n,i)=>`${x(i)} ${y(n)}`).join('L')}" fill="none" stroke="#1c5fe0" stroke-width="3" stroke-linejoin="round"/>${v.map((n,i)=>`<g class="pt${i===last?' now':''}"><rect x="${x(i)-(w-54)/10}" y="0" width="${(w-54)/5}" height="${h}" fill="transparent"/><circle cx="${x(i)}" cy="${y(n)}" r="${i===last?7:5}" fill="#1c5fe0" stroke="#fff" stroke-width="2"/><text class="v" x="${x(i)}" y="${y(n)-14}" text-anchor="middle">${n}%</text></g>`).join('')}<text x="4" y="${h-4}">5 weeks ago</text><text x="${x(5)+14}" y="${h-4}" text-anchor="end">This week</text></svg>`;
}
function report(){
 return[`${PAR.name}: week to ${dayList[6].toLocaleDateString('en-US',{month:'long',day:'numeric'})}`,`Played ${sumOf(dayList.map((_,i)=>dayMin(i)))} minutes.`,...subjects().map(subject).filter(s=>s.t).map(s=>{const{r,t,p}=s,low=s.skills.filter(x=>state(x[1],x[2])[0]==='low').map(x=>x[0].toLowerCase());return`${s.a.n}: ${r} of ${t} right first try (${p}%).${low.length?` To practice: ${low.join(', ')}.`:''}`})].join('\n');
}
function pinPad(title,done,hint){
 let n='';
 const w=WALLS.find(x=>x.id===my.wall);
 stage.innerHTML=`<div class="gate" tabindex="-1"><div class="view" style="background:${w.day}" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${w.svg}</svg></div>
  <div class="entry"><svg class="latch" viewBox="0 0 48 48" aria-hidden="true"><path class="bow" d="M15 22v-7a9 9 0 0 1 18 0v7"/><rect x="9" y="21" width="30" height="22" rx="8"/><circle cx="24" cy="32" r="3"/></svg><h3>${title}</h3><p>Type your 4-number PIN</p>
  <div class="code"><div class="dots4" role="img" aria-label="0 of 4 numbers typed">${'<i></i>'.repeat(4)}</div><button data-d="x" aria-label="Erase"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7ZM12 9.5l5 5M17 9.5l-5 5"/></svg></button></div>
  <div class="digits">${[1,2,3,4,5,6,7,8,9,0].map(d=>`<button data-d="${d}">${d}</button>`).join('')}</div>
  <small>${hint}</small></div></div>`;
 const gate=stage.firstElementChild,dots=gate.querySelector('.dots4'),erase=gate.querySelector('[data-d=x]');
 const show=()=>{[...dots.children].forEach((e,i)=>e.classList.toggle('in',i<n.length));dots.setAttribute('aria-label',`${n.length} of 4 numbers typed`);erase.classList.toggle('off',!n)};show();
 const put=d=>{if(n.length===4)return;n=d==='x'?n.slice(0,-1):n+d;show();if(n.length===4){gate.classList.add('open');setTimeout(()=>{if(gate.isConnected&&app.classList.contains('on'))done()},520)}};
 stage.onclick=e=>{const b=e.target.closest('[data-d]');if(b)put(b.dataset.d)};
 onkey=e=>{const d=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'x':'';if(!d)return;if(!gate.contains(document.activeElement))gate.focus({preventScroll:true});put(d)};
}
VIEW.parents=()=>{
 if(!unlocked)return pinPad('Grown-ups only',()=>{unlocked=true;VIEW.parents()},'Any four numbers open this design.');
 onkey=null;
 const NAV=[['today','Today'],['learning','Learning'],['time','Time'],['apps','Apps'],['web','Web'],['settings','Settings']];
 stage.innerHTML=`<div class="pc"><nav aria-label="Parents">${NAV.map(([k,n])=>`<button data-tab="${k}">${ico(k)}<span>${n}</span></button>`).join('')}<button data-act="lock" class="lk">${ico('lock')}<span>Lock</span></button></nav><div id="sheet"></div></div>`;
 const sheet=$('#sheet');
 const draw=top=>{
  stage.querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const y=sheet.scrollTop;sheet.innerHTML=`<div class="grid t-${tab}">${TABS[tab]()}</div>${['today','learning','apps'].includes(tab)?'<p class="smp">The history of the built-in apps is a sample. What you play now is added to it.</p>':''}`;sheet.scrollTop=top?0:y;
  lineRO.disconnect();if($('#line'))lineRO.observe($('#line'));
 };
 /* Redraw, then give focus back to the same control. */
 const re=sel=>{draw();if(sel)sheet.querySelector(sel)?.focus({preventScroll:true})};
 draw(1);
 stage.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(s.opts)openMenu(b);
  else if(s.tab){tab=s.tab;draw(1)}
  else if(s.day){day=+s.day;pickDay()}
  else if(s.subj){subj=s.subj;const jump=tab!=='learning';tab='learning';draw(jump);sheet.querySelector(`[data-subj="${subj}"]`).focus({preventScroll:true})}
  else if(s.focus){PAR.focus=PAR.focus===s.focus?'':s.focus;savePar();re(`[data-focus="${CSS.escape(s.focus)}"]`);toast(PAR.focus?'The robot will suggest this on the home screen':'Goal removed')}
  else if(s.lvl){PAR.lvl[subj]=s.lvl;keep();re(`[data-lvl=${s.lvl}]`)}
  else if(s.fil){fil=s.fil;re(`[data-fil="${s.fil}"]`)}
  else if(s.sw){PAR[s.sw]=PAR[s.sw]?0:1;keep();b.setAttribute('aria-checked',!!PAR[s.sw])}
  else if(s.hide){const i=PAR.hide.indexOf(s.hide);if(i<0)PAR.hide.push(s.hide);else PAR.hide.splice(i,1);savePar();re(`[data-hide="${s.hide}"]`);toast(i<0?`${find(s.hide).n} is hidden`:`${find(s.hide).n} is back`)}
  else if(s.step){const[l,d]=s.step.split(',');setLim(l,Math.min(120,Math.max(10,PAR[l]+ +d)));$('#r-'+l).value=PAR[l]}
  else if(s.yes){asks=asks.filter(x=>x!==s.yes);if(!my.got.includes(s.yes))my.got.push(s.yes);savePar();draw();toast(`${find(s.yes).n} is in the apps now`)}
  else if(s.no){asks=asks.filter(x=>x!==s.no);draw()}
  else if(siteClick(s,()=>draw())){}
  else if(s.act==='more'){paused=false;sun.max=+sun.max+15;sun.value=+sun.value+15;sky();re('[data-act=more]')}
  else if(s.act==='pause'){paused=!paused;if(!paused&&!+sun.value){sun.max=+sun.max+15;sun.value=15}sky();re('[data-act=pause]')}
  else if(s.act==='bed'){paused=false;sun.value=0;sky();re('[data-act=bed]')}
  else if(s.act==='lock'){unlocked=false;close()}
  else if(s.act==='pin')pinPad('Choose a new PIN',()=>{VIEW.parents();toast('PIN changed')},'In this design the PIN is not saved.');
  else if(s.act==='copy'){try{await navigator.clipboard.writeText(report());toast('Summary copied')}catch{b.insertAdjacentHTML('afterend',`<textarea rows="7" readonly aria-label="Summary">${esc(report())}</textarea>`);b.remove()}}
 };
 const setLim=(l,v)=>{PAR[l]=v;$('#v-'+l).textContent=v;keep();if((l==='we')===weekend){applyLimit()}};
 const pickDay=()=>{sheet.querySelectorAll('[data-day]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.day===day));$('#dayinfo').innerHTML=dayInfo()};
 stage.onpointerover=e=>{const b=e.pointerType==='mouse'&&e.target.closest('[data-day]');if(b&&+b.dataset.day!==day){day=+b.dataset.day;pickDay()}};
 stage.onsubmit=e=>{e.preventDefault();siteSubmit(()=>draw())};
 stage.oninput=e=>{
  const t=e.target;
  if(t.dataset.lim)setLim(t.dataset.lim,+t.value);
  else if(t.id==='vol'){PAR.vol=+t.value;$('#v-vol').textContent=t.value+'%';keep()}
  else if(t.id==='kname'){PAR.name=t.value.trim()||'superstar';savePar()}
 };
 pickOption=(b,v)=>{
  const{kind,key}=b.dataset;
  if(kind==='hr'){const[k,i]=key.split(',');PAR[k][i]=v}else if(kind==='bed')PAR.bed=v;else PAR.cap[key]=v;
  keep();re('#'+CSS.escape(b.id));
 };
};
