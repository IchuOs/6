/* Growing: missed questions come back on later days, the skill map, the Sunday letter, approving many apps, and the Code.org tile. */
Object.assign(IC,{map:'M9 4L3 6.500v13L9 17l6 2.500 6-2.500V4l-6 2.500ZM9 4v13M15 6.500v13',letter:'M3 6h18v12H3ZM3.500 6.500L12 13l8.500-6.500',ai:'M7 8h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3ZM12 8V4.500M9 13v1M15 13v1'});

/* ---- What comes back. A miss is asked again the next day, then three days later, then a week later. ---- */
my.due??=[];my.run??={};
const GAP=[1,3,7],inDays=n=>dateKey(ago(-n)),dueNow=()=>my.due.filter(x=>x.on<=dateKey()&&find(x.a).n);
const recordBefore=record;
record=(skill,ok,miss,more={})=>{
 recordBefore(skill,ok,miss);const k=cur+'|'+skill;my.run[k]=[...my.run[k]||[],ok?1:0].slice(-12);
 if(!ok&&miss&&miss[1]!==''&&more.again){const[q,g,r]=miss.map(String);my.due=[{a:cur,s:skill,q,g,r,...(more.other?{o:String(more.other).slice(0,30)}:{}),n:0,on:inDays(1)},...my.due.filter(x=>x.a!==cur||x.q!==q)].slice(0,60)}
 keep();
};
asks1.answer=(b,d)=>{if(d&&b.skills.includes(d.skill))record(d.skill,!!d.ok,[short(d.question,90),short(d.given,30),short(d.right,30)],{again:d.again===true,other:d.other})};
/* One question from an earlier day. */
function askAgain(x,next){
 const word=x.a==='c-spelling'?x.q.replace('_',x.r):'',say=word||(x.a==='c-clock'?`Which one is ${x.q.toLowerCase()}?`:x.a==='c-math'?`What is ${x.q.replace('+','plus').replace('−','take away')}?`:x.q);
 const num=/^\d+$/.test(x.r),third=x.o||(num?String([+x.r+1,+x.r-1,+x.r+2].find(n=>n>=0&&String(n)!==x.g&&String(n)!==x.r)):x.a==='c-spelling'?[...('aeiou'.includes(x.r)?'aeiou':'bcdfglmnprst')].find(l=>l!==x.r&&l!==x.g):'');
 stage.innerHTML=`<div class="arena"><div class="pane dateq back1"><small>From another day</small>${word?`<img src="kit/6/pictures/${esc(word)}.svg" width="120" alt="">`:art(find(x.a))}<h3>${esc(x.a==='c-clock'?say:x.q)}${x.a==='c-math'?' = ?':''}</h3></div><div class="keys trio">${mix([...new Set([x.r,x.g,third].filter(v=>v!==''&&v!=null))]).map(v=>`<button class="key words">${esc(v)}</button>`).join('')}</div></div>`;
 tell(say);let wrong=false;
 for(const b of stage.querySelectorAll('.key'))b.onclick=()=>{
  if(b.textContent!==x.r){wrong=true;tune([247,220],.12,.2);b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}
  if(stage.querySelector('.yes'))return;b.classList.add('yes');
  const s=((my.ans[dateKey()]??={})[x.a]??={})[x.s]??=[0,0];s[1]++;if(!wrong)s[0]++;const k=x.a+'|'+x.s;my.run[k]=[...my.run[k]||[],wrong?0:1].slice(-12);
  if(wrong){x.n=0;x.on=inDays(1)}else if(++x.n<GAP.length)x.on=inDays(GAP[x.n]);else my.due=my.due.filter(y=>y!==x);
  win(b,next);
 };
}
APPS.push({id:'review',n:'Remember It',cat:'Learn',skills:[],a:'#5fa8ff',b:'#1c3fb8',art:'<path d="M76 52a27 27 0 1 1-9-21" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M58 34l24 3-4-25z" fill="#ffd23f"/><path d="M50 36l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#fff"/>'});
VIEW.review=()=>{const x=dueNow()[0];$('#score').style.display='';if(x)return askAgain(x,VIEW.review);hush();stage.innerHTML='<div class="arena"><div class="pane dateq"><h3>You remember everything!</h3><p>Come back tomorrow.</p></div></div>'};
const upBefore=upNext;upNext=()=>{upBefore();const n=dueNow().length;if(goal()||n<2)return;const a=find('review'),b=$('#next');b.dataset.open='review';b.querySelector('i').outerHTML=art(a);b.querySelector('b').textContent=a.n;b.querySelector('em').textContent=`${n} from another day`};

/* ---- The real Code.org lessons, in the Browser ---- */
APPS.push({id:'codeorg',n:'Code Lessons',cat:'Programming',store:1,d:'Coding lessons with puzzles from Code.org. Needs the internet.',a:'#45cdcb',b:'#0b6f8a',art:'<rect x="10" y="16" width="80" height="66" rx="11" fill="#fff"/><path d="M10 34V27a11 11 0 0 1 11-11H79a11 11 0 0 1 11 11v7Z" fill="#ffd23f"/><path d="M42 46L29 58l13 12M58 46l13 12-13 12" stroke="#1b1238" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'});
const openBefore=open;open=(id,el)=>{if(id!=='codeorg')return openBefore(id,el);openBefore('browser',el);if(cur==='browser')visit('code.org')};

/* ---- Skill map ---- */
const LANDS=[['Numbers',['c-math','c-clock','c-balloon-pop','c-times-two','c-little-shop','c-dino-dinner','c-my-charts'],'#ffd23f'],['Words',['c-spelling','coach','c-sound-it-out','c-finger-writing'],'#ff8fb7'],['Coding',['c-robo-coder','c-bug-hunt','c-cup-robot','c-secret-bracelet'],'#5ff0ee'],['Thinking',['c-pattern-lab','c-detective-desk','c-robot-oops'],'#b277ff'],['The world',['c-calendar','c-baby-animals','c-world-explorer','c-test-it','c-safe-street'],'#ffb06a']];
/* 2: learned, 1: on the way, 0: not started. Learned means 8 of the last 10 or better. */
const lit=(id,s)=>{const r=my.run[id+'|'+s]||[],n=r.filter(Boolean).length;return r.length>=8&&n/r.length>=.8?2:r.length?1:0};
function lands(){
 const list=subjects().filter(a=>a.id!=='review').map(a=>({a,s:(a.skills||[]).map(n=>[n,lit(a.id,n)])})).filter(x=>x.s.length),used=new Set;
 const out=LANDS.map(([n,ids,c])=>({n,c,l:list.filter(x=>ids.includes(x.a.id)&&used.add(x.a.id))}));const rest=list.filter(x=>!used.has(x.a.id));if(rest.length)out.push({n:'More',c:'#9fe3a8',l:rest});return out.filter(x=>x.l.length);
}
let land=0;
TABS.map=()=>{
 const L=lands();land=Math.min(land,L.length-1);const all=L.flatMap(x=>x.l.flatMap(y=>y.s)),known=all.filter(s=>s[1]===2).length;
 return`<section class="wide sea"><div class="top"><div><h3>${known} of ${all.length} skills learned</h3><p>A light turns on when ${esc(PAR.name)} gets 8 of the last 10 right on the first try.</p></div></div><div class="isles">${L.map((x,i)=>{const s=x.l.flatMap(y=>y.s),on=s.filter(k=>k[1]===2).length;return`<button data-land="${i}" aria-pressed="${i===land}" aria-label="${x.n}: ${on} of ${s.length} learned"><svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="150" rx="112" ry="30" fill="#fff" opacity=".18"/><path d="M14 134Q4 88 60 84Q80 54 126 58T196 84Q240 94 226 134Q210 164 120 164T14 134Z" fill="#f5d08a"/><path d="M28 126Q22 94 68 92Q86 66 126 70T188 94Q222 102 212 126Q196 148 120 148T28 126Z" fill="${on?'#62c07b':'#9bb3a6'}"/><path d="M126 70T188 94Q222 102 212 126Q196 148 120 148Q190 120 150 73Z" fill="#1b1238" opacity=".1"/>${s.slice(0,12).map((k,j)=>{const r=j%2,px=46+j*(150/Math.max(1,Math.min(12,s.length)-1||1)),py=(r?124:102)+Math.abs(j-s.length/2)*1.500;return`<g transform="translate(${s.length===1?120:px} ${py})">${k[1]===2?'<circle cy="-22" r="17" fill="#ffd23f" opacity=".4"/>':''}<path d="M0 8V-16" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/><circle cy="-22" r="9" fill="${['#e6e1f0','#ffe9a6','#ffc61a'][k[1]]}" stroke="${k[1]?'#b97f00':'#a79fc0'}" stroke-width="2.500"/></g>`}).join('')}</svg><b>${x.n}</b><small>${on} of ${s.length}</small></button>`}).join('')}</div></section>
 <section class="wide skills"><h3>${L[land]?.n||''}</h3><div class="sk3">${(L[land]?.l||[]).flatMap(y=>y.s.map(([n,v])=>`<article><div class="line"><b>${esc(n)}</b><span class="tag ${['wait','mid','good'][v]}">${v?ico(v===2?'good':'mid'):''}${['Not started','On the way','Learned'][v]}</span></div><div class="line"><p>${esc(y.a.n)}</p>${v<2?focusBtn(y.a.id,n):''}</div></article>`)).join('')}</div></section>`;
};

/* ---- Sunday letter ---- */
const TRY={'c-math':'Count things while you set the table, and ask how many there are when you add two more.','c-clock':'Ask for the time at breakfast, at lunch and at dinner today.','c-calendar':'Cross off each day on a paper calendar until something nice happens.','c-spelling':'Write a shopping list together and leave one letter out of each word.','c-sound-it-out':'On a walk, find five things that begin with the same sound.','c-little-shop':'Let your child pay with real coins and count the change.','c-robo-coder':'Be the robot. Your child gives the steps and you walk to the kitchen, exactly as told.','c-bug-hunt':'Say how to brush teeth with one step wrong. Can your child find the mistake?','c-cup-robot':'Stack real cups from your child’s written steps.','c-pattern-lab':'Lay forks and spoons in a pattern and ask what comes next.','c-detective-desk':'Hide something and give three clues.','c-test-it':'Fill a bowl with water and guess what floats before you try it.','c-world-explorer':'Cook something small from one of the countries you visited.','c-robot-oops':'Tell three facts at dinner, one of them made up. Who finds it?','c-safe-street':'Ask: what would you do if a game asked for your name?','c-finger-writing':'Draw letters on each other’s back and guess them.','c-dino-dinner':'Hide some berries of ten under a cup. How many are hiding?','c-my-charts':'Count birds from the window for five minutes.','c-secret-bracelet':'Make a bracelet with the first letter of your child’s name.'};
function facts(){
 const l=played().map(a=>[a,sumOf(mins(a.id))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),S=subjects().filter(a=>a.id!=='review').map(subject),sk=S.flatMap(s=>s.skills.filter(k=>k[2]>=3).map(k=>({a:s.a,n:k[0],r:k[1],t:k[2],q:k[1]/k[2]})));
 const first=dateKey(ago(6)),done=(my.saved?.['family-missions']?.done||[]).filter(d=>d.d>=first).map(d=>d.n);
 return{l,min:sumOf(dayList.map((_,i)=>dayMin(i))),days:dayList.filter((_,i)=>dayMin(i)).length,good:sk.filter(x=>x.q>=.8).sort((a,b)=>b.t-a.t).slice(0,3),low:sk.filter(x=>x.q<.65).sort((a,b)=>a.q-b.q).slice(0,2),up:S.filter(s=>s.trend.length>1&&s.p>s.trend.at(-2).p+9).map(s=>s.a.n),done,stories:given.library.filter(x=>x.kind==='story'&&x.day>=first).length};
}
const and=a=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' and '+a.at(-1);
function letter(){
 const f=facts(),n=PAR.name,low=f.low[0];
 if(f.min<5)return[`${n} has hardly played this week, so there is little to tell yet.`,'After a few days of games, this letter says what was fun, what got easier and what to try together.','Try together: let '+n+' show you one favorite game and explain how it works.'];
 return[`${n} played for ${f.min} minutes on ${f.days} ${f.days===1?'day':'days'}. ${f.l[0][0].n} was the favorite${f.l[1]?`, and then ${f.l[1][0].n}`:''}.`,
  f.good.length?`Getting easier: ${and(f.good.map(x=>`${x.n.toLowerCase()} (${x.r} of ${x.t} right the first time)`))}.${f.up.length?` ${and(f.up)} went better than the week before.`:''}`:'It is too early to say what got easier. A few more questions will show it.',
  low?`Still tricky: ${and(f.low.map(x=>`${x.n.toLowerCase()} in ${x.a.n}`))}. ${my.due.length?'The missed questions come back by themselves over the next days.':'A little practice every day helps more than a lot at once.'}`:'Nothing stood out as hard this week.',
  ...(f.done.length?[`You did ${f.done.length===1?'a family mission':`${f.done.length} family missions`} together: ${and([...new Set(f.done)])}.`]:[]),
  `Try together: ${TRY[low?.a.id]||TRY[f.l.find(x=>TRY[x[0].id])?.[0].id]||'Ask '+n+' to teach you their favorite game.'}`];
}
let written=null;
TABS.letter=()=>{
 const p=written?.day===dateKey()?written.text.split(/\n+/):letter();
 return`<section class="wide mail"><p class="dt">${dayList[0].toLocaleDateString('en-US',{month:'long',day:'numeric'})} to ${dayList[6].toLocaleDateString('en-US',{month:'long',day:'numeric'})}</p>${p.map(x=>`<p>${esc(x).replace(/^(Getting easier|Still tricky|Try together):/,'<b>$1:</b>')}</p>`).join('')}<div class="acts3"><button class="pill on" data-grow="copy">Copy the letter</button>${HELP?.on?`<button class="pill" data-grow="write">${written==='…'?'Writing…':'Write it with AI'}</button>`:''}</div><p class="dt">${written?.day===dateKey()?'Written by AI from this week’s numbers. It was not given your child’s name.':'Made from what was really played in the last seven days. A new one is ready every day, so Sunday is a good day to read it.'}</p></section>`;
};

/* Returns true when the click was about something on these pages. */
function growClick(d,b){
 if(d.land!=null){land=+d.land;redraw();return true}if(!d.grow)return false;
 if(d.grow==='copy'){const t=[...$('.mail').querySelectorAll('p:not(.dt)')].map(p=>p.textContent).join('\n\n');navigator.clipboard.writeText(t).then(()=>toast('Copied')).catch(()=>toast('Could not copy'))}
 else if(d.grow==='write'){b.disabled=true;b.textContent='Writing…';const f=facts();helper({do:'letter',facts:{minutes:f.min,days_played:f.days,most_played:f.l.slice(0,4).map(x=>`${x[0].n}, ${x[1]} min`),going_well:f.good.map(x=>`${x.n} in ${x.a.n}: ${x.r} of ${x.t} right first time`),tricky:f.low.map(x=>`${x.n} in ${x.a.n}: ${x.r} of ${x.t} right first time`),better_than_last_week:f.up,family_missions_done:f.done,new_stories_read:f.stories}}).then(r=>{if(r?.letter)written={day:dateKey(),text:r.letter.replace(/\bNAME\b/g,PAR.name)};redraw()})}
 return true;
}

/* ---- Move breaks ---- */
const MOVES=[['Jump like a frog','Ten big frog jumps!','ten'],['Touch the sky','Stand up tall and stretch your arms to the sky.','up'],['Look far away','Look out of a window at something far away. Count to ten.','eye'],['Shake like jelly','Shake your hands, your arms and your whole body.','shake'],['Be a tree','Stand on one leg. Now the other one.','one'],['Drink some water','Take a drink of water. Your brain likes it.','cup']];
let moveAt=Math.floor(Math.random()*MOVES.length);
const mover=k=>`<svg class="mover ${k}" viewBox="0 0 200 200" aria-hidden="true">${k==='cup'?'<path d="M60 50H140L130 160Q129 170 118 170H82Q71 170 70 160Z" fill="#fff"/><path d="M65 92H135L130 160Q129 170 118 170H82Q71 170 70 160Z" fill="#4f9dff"/>':k==='eye'?'<rect x="30" y="30" width="140" height="140" rx="16" fill="#8fdcf2"/><circle cx="135" cy="66" r="16" fill="#ffd23f"/><path d="M30 140Q70 90 110 130T170 112V154a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16Z" fill="#62c07b"/><path d="M100 30V170M30 100H170" stroke="#fff" stroke-width="9"/><rect x="30" y="30" width="140" height="140" rx="16" fill="none" stroke="#fff" stroke-width="10"/>':'<g class="b"><g class="l"><path d="M84 128V168M116 128V168" stroke="#fff" stroke-width="16" stroke-linecap="round"/></g><g class="a"><path d="M74 96L48 118M126 96L152 118" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g><rect x="72" y="80" width="56" height="58" rx="20" fill="#f0343c"/><rect x="62" y="28" width="76" height="56" rx="26" fill="#fff"/><rect x="70" y="36" width="60" height="38" rx="18" fill="#1b1238"/><rect x="86" y="46" width="8" height="14" rx="4" fill="#5ff0ee"/><rect x="106" y="46" width="8" height="14" rx="4" fill="#5ff0ee"/></g>'}</svg>`;
const wiggleBefore=wiggle;wiggle=()=>{const[t,d,k]=MOVES[moveAt++%MOVES.length],r=PAR.read;PAR.read=0;wiggleBefore();PAR.read=r;$('#wig').textContent=t;$('#wiggle p').textContent=d;$('#wiggle .mover')?.remove();$('#wig').insertAdjacentHTML('beforebegin',mover(k));if(r)talk(`Move break! ${d}`)};
