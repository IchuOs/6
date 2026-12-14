/* The "Up next" card on the home screen, and the AppStore. */
$('.play').insertAdjacentHTML('afterend','<button class="next" id="next"></button>');
/* Suggests the parent's goal, or the weakest skill when there is none. */
function upNext(){
 const weak=subjects().map(subject).flatMap(s=>s.skills.filter(k=>k[2]>=3).map(k=>[s.a.id,k[0],k[1]/k[2]])).filter(([id])=>!PAR.hide.includes(id)).sort((a,b)=>a[2]-b[2])[0];
 const [id,skill]=goal()?PAR.focus.split('|'):(weak||(s=>[s?.id,s?.skills[0]])(subjects().find(a=>a.id==='c-math')||subjects()[0])),a=find(id),b=$('#next');b.hidden=!id;if(!id)return;
 b.dataset.open=id;b.innerHTML=`${art(a)}<span><small>Up next</small><b>${esc(a.n)}</b><em>${esc(skill)}</em></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
}
const applyBefore=applyPar;applyPar=()=>{applyBefore();upNext()};

/* ---- The AppStore: shelves in front, and a page for every app. ---- */
/* What only the store knows about an app: ages, size, what is new, more words and the pictures. Filled in made.js. */
const INFO={};
/* Apps that are part of IchuOs itself have their words here, and their pictures in pages/. */
const OWN={
 why:{more:'Type a question, such as why the sky is blue. Your grown-up reads the answer first. Then you can hear it as often as you like.',ages:[5,9],shots:1},
 tale:{more:'Choose who the story is about, where it happens and what goes wrong. Your own picture book is ready right away. You can ask for a brand-new one too, and then a grown-up reads it first.',ages:[4,9],shots:1},
 books:{more:'Turn the pages while the words are read to you. A grown-up can record a voice, so it sounds like home.',ages:[3,8],shots:1},
 coach:{more:'You read, and the computer follows along. When a word is hard, it helps a little. It listens only while you read, and only when a grown-up switched the microphone on.',ages:[5,8],shots:1},
 movie:{more:'Put a toy in front of the camera, take a picture, move it a bit and take the next one. Then it walks by itself. Your movies stay on this computer.',ages:[5,10],shots:0},
 codeorg:{more:'Picture puzzles for first coding lessons, made by Code.org. They open in the Browser and need the internet.',ages:[5,9],shots:0}
};
const about1=a=>INFO[a.id]||OWN[a.id]||{},have=a=>my.got.includes(a.id)&&!a.away,rated=id=>my.rate?.[id]||0;
const shotUrl=(a,n)=>a.made1?`/store/${a.made1}/${n}.webp?${about1(a).pic||''}`:`/pages/${a.id}-${n}.webp`;
/* A picture of the app. When it cannot be had, for example without internet, the app's drawing is shown in its colors. */
const pic1=(a,n=1)=>`<span class="pic1" style="--a:${a.a};--b:${a.b}"><svg viewBox="0 0 100 100" aria-hidden="true">${a.art}</svg>${(about1(a).shots||0)>=n?`<img src="${shotUrl(a,n)}" alt="" loading="lazy" decoding="async" draggable="false">`:''}</span>`;
document.addEventListener('error',e=>{if(e.target.matches?.('.pic1 img'))e.target.remove()},true);
const starRow=n=>Array.from({length:5},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}" aria-hidden="true"><path d="${starPath}"/></svg>`).join('');
const tiny=n=>n?`<span class="rt" role="img" aria-label="You gave it ${n} of 5 stars">${starRow(n)}</span>`:'';

let shelf='New',page1='',finding='',wasAt=0,wasRows=[];
const SHELVES=[['New','Discover'],['Learn','Learn'],['Programming','Code'],['Play','Play'],['Create','Create'],['Mine','My apps']];
const inStore=()=>APPS.filter(a=>a.store);
/* Another order every day, so there is something else on top. The same the whole day. */
const daily=l=>{const d=Math.floor(Date.now()/864e5),h=s=>[...s+d].reduce((x,c)=>Math.imul(x^c.charCodeAt(0),16777619)>>>0,2166136261);return[...l].sort((a,b)=>h(a.id)-h(b.id))};
const tap1=a=>`data-page="${esc(a.id)}" tabindex="0" role="button" aria-label="${esc(a.n)}"`;
const cardBig=a=>`<article class="cb" ${tap1(a)}><small>${have(a)?'Play it again':a.cat==='Programming'?'Learn to code':a.cat==='Learn'?'Learn something new':a.cat==='Create'?'Make something':'Time to play'}</small><h3>${esc(a.n)}</h3><p>${esc(a.d)}</p>${pic1(a)}</article>`;
const rowApp=a=>`<article class="ra" ${tap1(a)}>${art(a)}<div><b>${esc(a.n)}</b><p>${esc(a.d)}</p>${tiny(rated(a.id))}</div>${getBtn(a)}</article>`;
const cardPic=a=>`<article class="cp" ${tap1(a)}>${pic1(a)}<div class="ra">${art(a)}<div><b>${esc(a.n)}</b><p>${esc(a.d)}</p>${tiny(rated(a.id))}</div>${getBtn(a)}</div></article>`;
const strip=(key,title,list,draw,cls,all)=>list.length?`<section class="st1"><header><h3>${title}</h3>${all?`<button class="seeall" data-shelf="${all}">See all</button>`:''}</header><div class="${cls}" data-row="${key}">${list.map(draw).join('')}</div></section>`:'';

function shelves(){
 const all=inStore(),q=finding.trim().toLowerCase(),cards=l=>`<div class="gp">${l.map(cardPic).join('')}</div>`;
 if(q){const l=all.filter(a=>[a.n,a.d,...a.skills||[]].join(' ').toLowerCase().includes(q));return l.length?cards(l):`<p class="none">Nothing found for “${esc(finding.trim())}”. Try another word.</p>`}
 if(shelf==='Mine'){const l=all.filter(have).sort((a,b)=>rated(b.id)-rated(a.id));return l.length?cards(l):'<p class="none">No apps yet. Look in Discover!</p>'}
 if(shelf!=='New'){const l=all.filter(a=>a.cat===shelf);return cards([...l.filter(a=>!have(a)),...l.filter(have)])}
 const rest=daily(all.filter(a=>!have(a)&&about1(a).shots)),top=(rest.length?rest:daily(all)).slice(0,6),kind=c=>daily(all.filter(a=>a.cat===c&&!top.includes(a))).slice(0,9);
 return strip('top','Picked for today',top,cardBig,'rw big')+strip('fav','Your favorites',all.filter(a=>rated(a.id)>=4&&have(a)).slice(0,9),rowApp,'rw l3','Mine')+strip('code','Learn to code',kind('Programming'),rowApp,'rw l3','Programming')+strip('learn','Learn something',kind('Learn'),rowApp,'rw l3','Learn')+strip('play','Time to play',kind('Play'),rowApp,'rw l3','Play')+strip('make','Make something',kind('Create'),rowApp,'rw l3','Create');
}
const size2=n=>n<1e6?`${Math.max(1,Math.round(n/1e3))} KB`:`${(n/1e6).toFixed(1)} MB`;
const pinBtn=a=>{if(!have(a))return'';const on=pins().includes(a.id);return`<button class="get pn" data-pin="${esc(a.id)}">${ico(on?'nopin':'pin')}${on?'Take off the dock':'Pin to the dock'}</button>`};
function onePage(a){
 const i=about1(a),n=i.shots||0,net=a.id==='codeorg'?['Needed','opens a website']:a.id==='why'?['Needed','for new ones']:a.made1?['Not needed','after you get it']:['Not needed','works anywhere'],fact=(k,v,s)=>`<div><small>${k}</small><b>${v}</b><span>${s}</span></div>`;
 const like=daily(inStore().filter(x=>x.cat===a.cat&&x.id!==a.id)).slice(0,6),day=i.date&&new Date(i.date+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
 return`<div class="ap" style="--a:${a.a};--b:${a.b}"><section class="ah">${art(a)}<div class="an"><h3>${esc(a.n)}</h3><p>${esc(a.d)}</p><div class="ab">${getBtn(a)}<span data-pinbox>${pinBtn(a)}</span></div></div>
  <div class="my1"><b>${rated(a.id)?'Your stars':'Do you like it?'}</b><div class="s5" role="group" aria-label="Your stars">${[1,2,3,4,5].map(k=>`<button data-rate="${k}" aria-pressed="${rated(a.id)>=k}" aria-label="${k} ${k===1?'star':'stars'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}"/></svg></button>`).join('')}</div></div></section>
  <section class="fx">${i.ages?fact('Ages',`${i.ages[0]} to ${i.ages[1]}`,'years old'):''}${fact('Kind',a.cat,a.levels?'easy to hard':a.skills?.length?`${a.skills.length} ${a.skills.length===1?'skill':'skills'}`:a.cat==='Learn'||a.cat==='Programming'?'at your own pace':'just for fun')}${fact('Internet',...net)}${a.made1?fact('Size',i.size?size2(i.size):'Small',`version ${esc(i.version||a.ver)}`):fact('Part of','IchuOs','always up to date')}</section>
  ${n?`<section class="st1"><header><h3>Pictures</h3></header><div class="rw sh" data-row="shots">${Array.from({length:n},(_,k)=>`<button class="shot1" data-look="${k+1}" aria-label="Picture ${k+1}, show it big">${pic1(a,k+1)}</button>`).join('')}</div></section>`:''}
  <section class="tx"><div><h3>About</h3><p>${esc(i.more||a.d)}</p></div>${a.skills?.length?`<div><h3>What you practice</h3><ul>${a.skills.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}${i.new?`<div><h3>What is new</h3><p>${esc(i.new)}</p><small>Version ${esc(i.version)}${day?`, ${day}`:''}</small></div>`:''}</section>
  ${strip('like','More like this',like,cardPic,'rw like3')}</div>`;
}
const backRows=rows=>{for(const[k,x]of rows){const r=stage.querySelector(`[data-row="${k}"]`);if(r)r.scrollLeft=x}},rowsNow=()=>[...stage.querySelectorAll('[data-row]')].map(r=>[r.dataset.row,r.scrollLeft]);
/* Draws the store. keepAt: everything stays where the finger left it. */
function drawStore(keepAt){
 const y=stage.scrollTop,rows=rowsNow(),a=page1&&APPS.find(x=>x.id===page1);if(!a)page1='';
 const bar=a?`<div class="sb"><button class="bk9" data-back="1">${line('M15 5l-7 7 7 7')}AppStore</button></div>`:`<div class="sb">${seg('shelf',SHELVES,finding?'':shelf,'Shelf')}<label class="fd">${line('M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4')}<input id="sfind" type="search" placeholder="Search" aria-label="Search the AppStore" autocomplete="off" value="${esc(finding)}"></label></div>`;
 stage.innerHTML=`<div class="front${keepAt?' was':''}">${bar}<div id="aisle">${a?onePage(a):shelves()}</div></div>`;
 if(keepAt)backRows(rows);stage.scrollTop=keepAt?y:0;
 stage.onclick=storeClick;
 stage.oninput=e=>{if(e.target.id!=='sfind')return;finding=e.target.value;$('#aisle').innerHTML=shelves();stage.scrollTop=0;stage.querySelectorAll('.seg [data-shelf]').forEach(b=>b.setAttribute('aria-pressed',!finding&&b.dataset.shelf===shelf))};
 onkey=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-page]')){e.preventDefault();e.target.click()}};
}
function appPage(id){
 if(!page1){wasAt=stage.scrollTop;wasRows=rowsNow()}
 page1=id;hideBoard();drawStore();stage.querySelector('.bk9')?.focus({preventScroll:true});
}
function backToShelf(){const id=page1;page1='';drawStore();$('.front').classList.add('was');backRows(wasRows);stage.scrollTop=wasAt;stage.querySelector(`[data-page="${CSS.escape(id)}"]`)?.focus({preventScroll:true})}
/* One picture, as big as the screen allows. A swipe or the arrow keys go to the next one. */
function lookBig(a,k){
 const n=about1(a).shots,d=document.createElement('div');d.id='big9';d.setAttribute('role','dialog');d.setAttribute('aria-label',`Pictures of ${a.n}`);d.tabIndex=-1;
 d.innerHTML=`<div class="rw">${Array.from({length:n},(_,i)=>`<figure>${pic1(a,i+1)}</figure>`).join('')}</div><button class="round" aria-label="Close">${ico('x1')}</button>`;
 stage.append(d);const r=d.firstElementChild,to=x=>r.scrollTo({left:x*r.clientWidth,behavior:calm?'auto':'smooth'}),shut=()=>{removeEventListener('keydown',keys,true);d.remove();stage.querySelector(`[data-look="${k}"]`)?.focus({preventScroll:true})};
 const keys=e=>{if(!d.isConnected)return removeEventListener('keydown',keys,true);const at=Math.round(r.scrollLeft/r.clientWidth);if(e.key==='Escape')shut();else if(e.key==='ArrowRight')to(at+1);else if(e.key==='ArrowLeft')to(at-1);else return;e.stopImmediatePropagation();e.preventDefault()};
 r.scrollLeft=(k-1)*r.clientWidth;d.focus({preventScroll:true});addEventListener('keydown',keys,true);d.onclick=e=>{e.stopPropagation();shut()};
}
/* Every button of this app on the screen, also when it is shown twice. */
const newBtns=id=>{stage.querySelectorAll(`[data-get="${CSS.escape(id)}"],[data-ask="${CSS.escape(id)}"]`).forEach(b=>b.outerHTML=getBtn(find(id)));const p=$('[data-pinbox]');if(p&&page1===id)p.innerHTML=pinBtn(find(id))};
function storeClick(e){
 const on=s=>e.target.closest(`[data-${s}]`),t=on('shelf');
 if(t){shelf=t.dataset.shelf;finding='';drawStore();return stage.querySelector(`.seg [data-shelf="${shelf}"]`)?.focus({preventScroll:true})}
 if(on('back'))return backToShelf();
 const p=on('pin');if(p){pin(p.dataset.pin);$('[data-pinbox]').innerHTML=pinBtn(find(p.dataset.pin));return}
 const s=on('rate');if(s){ // the same star again takes the stars away
  const k=+s.dataset.rate;my.rate??={};if(rated(page1)===k)delete my.rate[page1];else my.rate[page1]=k;keep();const n=rated(page1);
  stage.querySelectorAll('[data-rate]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.rate<=n));$('.my1 b').textContent=n?'Your stars':'Do you like it?';if(n){burst(s,n*4);tune([523,587,659,784,1047].slice(0,n),.08,.2)}return;
 }
 const l=on('look');if(l)return lookBig(find(page1),+l.dataset.look);
 const q=on('ask');if(q){if(!q.disabled){my.asks.push(q.dataset.ask);keep();newBtns(q.dataset.ask);toast('Your grown-up will see it in Parents')}return}
 const b=on('get');if(b){
  if(b.classList.contains('load'))return;const a=find(b.dataset.get);b.classList.add('load');b.textContent='Getting it';
  Promise.all([bring(a),new Promise(r=>setTimeout(r,calm?0:900))]).then(([ok])=>{
   if(ok){if(!my.got.includes(a.id))my.got.push(a.id);keep();library();toast(`${a.n} is in your apps`);if(b.isConnected)burst(b,12)}
   if(cur==='store')newBtns(a.id);
  });return;
 }
 if(on('open'))return;
 const c=on('page');if(c)appPage(c.dataset.page);
}
VIEW.store=()=>{shelf='New';page1=finding='';app.style.setProperty('--b','linear-gradient(#261b57,#150d33 75%)');drawStore()};
