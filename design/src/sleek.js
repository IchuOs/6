/* The modern look: an "Up next" card on the home screen, rebuilt learning apps, and the storefront. */
$('.play').insertAdjacentHTML('afterend','<button class="next" id="next"></button>');
/* Suggests the parent's goal, or the weakest skill when there is none. */
function upNext(){
 const weak=subjects().map(subject).flatMap(s=>s.skills.filter(k=>k[2]>=3).map(k=>[s.a.id,k[0],k[1]/k[2]])).filter(([id])=>!PAR.hide.includes(id)).sort((a,b)=>a[2]-b[2])[0];
 const [id,skill]=goal()?PAR.focus.split('|'):weak||['math','Adding'],a=find(id),b=$('#next');
 b.dataset.open=id;b.innerHTML=`${art(a)}<span><small>Up next</small><b>${esc(a.n)}</b><em>${esc(skill)}</em></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
}
const applyBefore=applyPar;applyPar=()=>{applyBefore();upNext()};upNext();

const rods=n=>`${'<i></i>'.repeat(n/10|0)}<div>${'<u></u>'.repeat(n%10)}</div>`;
let shelf='All';
Object.assign(VIEW,{
 math(a=38,b=25){
  const s=a+b;
  stage.innerHTML=`<div class="arena"><div class="pane eq"><p class="sum"><span>${a}</span><em>+</em><span>${b}</span><em>=</em><b class="slot">?</b></p><div class="rods" aria-hidden="true"><div class="r1">${rods(a)}</div><div class="r2">${rods(b)}</div></div><p class="cap">${a/10|0} tens and ${a%10} ones, plus ${b/10|0} tens and ${b%10} ones</p></div><div class="keys trio">${mix([s,s-10,s+(s<90?10:-1)]).map(v=>`<button class="key">${v}</button>`).join('')}</div></div>`;
  asking=[a%10+b%10>9?CARRY:'Adding, no carrying',`${a} + ${b}`];
  choices(stage.querySelector('.keys'),s,()=>{let x,y;do{x=12+R(34);y=13+R(34)}while(PAR.focus==='math|'+CARRY&&x%10+y%10<10);VIEW.math(x,y)},()=>{
   const l=stage.querySelector('.slot');l.textContent=s;l.classList.add('ok');
   stage.querySelector('.rods').innerHTML=`<div class="r3">${rods(s)}</div>`;stage.querySelector('.cap').textContent=`${s/10|0} tens and ${s%10} ones make ${s}`;
  });
 },
 clock(){
  const q=[[195,'Quarter past 3'],[450,'Half past 7'],[60,'1 o’clock'],[585,'Quarter to 10'],[330,'Half past 5']][stars%5],say2=t=>`${Math.floor(t/60)||12}:${String(t%60).padStart(2,'0')}`;
  let t=q[0]===60?240:60,done=false,hand=null;
  stage.innerHTML=`<div class="arena side"><svg class="face" viewBox="0 0 240 240" role="slider" tabindex="0" aria-label="Clock hands. Arrow keys move by a quarter hour." aria-valuenow="0"><defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f3eefc"/></linearGradient></defs><circle cx="120" cy="120" r="116" fill="#fff" opacity=".28"/><circle cx="120" cy="120" r="106" fill="url(#cf)"/>${Array.from({length:60},(_,i)=>`<path d="M120 22v${i%15?i%5?4:8:12}" stroke="${i%5?'#c9c0e0':'#1b1238'}" stroke-width="${i%5?1.5:3}" stroke-linecap="round" transform="rotate(${i*6} 120 120)"/>`).join('')}${Array.from({length:12},(_,i)=>{const a=(i+1)*Math.PI/6;return`<text x="${120+72*Math.sin(a)}" y="${120-72*Math.cos(a)}" dy=".36em" text-anchor="middle" font-family="Lexend" font-weight="600" font-size="19" fill="#1b1238">${i+1}</text>`}).join('')}<g id="mh"><path d="M120 120V72" stroke="#1c5fe0" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="74" r="9" fill="#1c5fe0" stroke="#fff" stroke-width="3"/><path d="M120 92V34" stroke="transparent" stroke-width="34"/></g><g id="hh"><path d="M120 120V96" stroke="#f0343c" stroke-width="9" stroke-linecap="round"/><circle cx="120" cy="95" r="9" fill="#f0343c" stroke="#fff" stroke-width="3"/></g><circle cx="120" cy="120" r="7" fill="#1b1238"/><circle cx="120" cy="120" r="2.500" fill="#fff"/></svg>
   <div class="pane told"><p>Set the clock to</p><h3>${q[1]}</h3><div class="pair"><span><small>Make it</small><b>${say2(q[0])}</b></span><span><small>Your clock</small><b id="mine">${say2(t)}</b></span></div><p class="hands"><i class="hr"></i>Red hand: hours</p><p class="hands"><i class="mn"></i>Blue hand: minutes</p></div></div>`;
  const c=stage.querySelector('.face'),draw=()=>{$('#mh').setAttribute('transform',`rotate(${t*6} 120 120)`);$('#hh').setAttribute('transform',`rotate(${t/2} 120 120)`);c.setAttribute('aria-valuenow',t);c.setAttribute('aria-valuetext',say2(t));$('#mine').textContent=say2(t)};
  const check=()=>{if(!done&&t===q[0]){done=true;$('#mine').parentNode.classList.add('ok');win(c,VIEW.clock)}};
  const at=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;return[(Math.atan2(x,-y)*180/Math.PI+360)%360,Math.hypot(x,y)/r.width*240]},gap=(a,b)=>Math.abs((a-b+540)%360-180);
  c.onpointerdown=e=>{if(done)return;const[a,d]=at(e),gm=gap(a,t*6%360),gh=gap(a,t/2);hand=gm<22&&gh<22?d<36?'h':'m':gh<gm?'h':'m';c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!hand||done)return;const[a]=at(e),m=t%60;if(hand==='h')t=((Math.round((a*2-m)/60)*60+m)%720+720)%720;else{let d=Math.round(a/90)*15%60-m;if(d>30)d-=60;if(d<=-30)d+=60;t=(t+d+720)%720}draw()};
  c.onpointerup=c.onpointercancel=()=>{hand=null;check()};
  c.onkeydown=e=>{const d={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15}[e.key];if(d&&!done){e.preventDefault();t=(t+d+720)%720;draw();check()}};draw();
 },
 calendar(){
  const now=new Date(),y=now.getFullYear(),first=new Date(y,month,1).getDay(),len=new Date(y,month+1,0).getDate(),here=month===now.getMonth();
  stage.innerHTML=`<div class="arena cal" style="--m:${MC[month%6]};--mt:${mt(month)}"><div class="months">${M.map((m,i)=>`<button aria-pressed="${i===month}" aria-label="${m}" data-m="${i}" style="--m:${MC[i%6]};--mt:${mt(i)}">${m.slice(0,3)}</button>`).join('')}</div>
   <div class="pane sheet2"><aside><p>${y}</p><h3>${M[month]}</h3><b>${here?now.getDate():len}</b><span>${here?now.toLocaleDateString('en-US',{weekday:'long'})+', today':'days in this month'}</span><div><button data-m="${(month+11)%12}" aria-label="Month before">‹</button><button data-m="${(month+1)%12}" aria-label="Month after">›</button></div></aside><div class="days">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<span class="w">${d}</span>`).join('')}${'<span></span>'.repeat(first)}${Array.from({length:len},(_,i)=>`<span class="${here&&i+1===now.getDate()?'now':''}">${i+1}</span>`).join('')}</div></div></div>`;
  stage.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.getAttribute('aria-label');month=+b.dataset.m;VIEW.calendar();stage.querySelector(`[aria-label="${k}"]`)?.focus()};
 },
 spelling(){
  const[w,g,o]=[['rocket',1,'oaiu'],['star',2,'aeou'],['moon',3,'nmrt'],['fish',1,'ieao'],['crown',2,'oaeu'],['heart',0,'hnbk'],['car',1,'aeio'],['flower',3,'wvmr']][R(8)];
  stage.innerHTML=`<div class="arena"><div class="pane spell"><div class="disc"><svg viewBox="0 0 100 100" role="img" aria-label="Picture of the word">${PIC[w]}</svg></div><p class="word">${[...w].map((l,i)=>i===g?'<u>&nbsp;</u>':`<span>${l}</span>`).join('')}</p></div><div class="keys quad">${mix([...o]).map(l=>`<button class="key">${l}</button>`).join('')}</div></div>`;
  asking=[w.length===3?'3-letter words':w.length===4?'4-letter words':'Long words',w.slice(0,g)+'_'+w.slice(g+1)];
  choices(stage.querySelector('.keys'),w[g],VIEW.spelling,()=>{const u=stage.querySelector('u');u.textContent=w[g];u.classList.add('ok')});
 },
 store(){
  const all=APPS.filter(a=>a.store),cats=['All',...new Set(all.map(a=>a.cat))];if(!cats.includes(shelf))shelf='All';
  const list=all.filter(a=>shelf==='All'||a.cat===shelf),top=all.find(a=>!my.got.includes(a.id))||all[0];
  stage.innerHTML=`<div class="front">
   <section class="lead" style="--a:${top.a};--b:${top.b}"><div><small>${top.cat}</small><h3>${top.n}</h3><p>${top.d}</p>${getBtn(top)}</div><svg viewBox="0 0 100 100" aria-hidden="true">${top.art}</svg></section>
   <div class="bar2">${seg('shelf',cats.map(c=>[c,c]),shelf,'Shelf')}<span>${list.length} ${list.length===1?'app':'apps'}</span></div>
   <div class="cards">${list.map(a=>`<article><div class="cover" style="--a:${a.a};--b:${a.b}"><svg viewBox="0 0 100 100" aria-hidden="true">${a.art}</svg></div><div class="inf"><h4>${a.n}</h4><p>${a.d}</p></div><div class="ft"><span>${a.cat}</span>${getBtn(a)}</div></article>`).join('')}</div></div>`;
  stage.onclick=e=>{
   const t=e.target.closest('[data-shelf]');if(t){const y=stage.scrollTop;shelf=t.dataset.shelf;VIEW.store();stage.scrollTop=y;return stage.querySelector(`[data-shelf="${shelf}"]`).focus({preventScroll:true})}
   const q=e.target.closest('[data-ask]');if(q){asks.push(q.dataset.ask);VIEW.store();return toast('Your grown-up will see it in Parents')}
   const b=e.target.closest('[data-get]');if(!b||b.disabled)return;
   const a=find(b.dataset.get);b.disabled=true;b.classList.add('load');b.textContent='Getting it';
   setTimeout(()=>{if(!my.got.includes(a.id))my.got.push(a.id);keep();library();toast(`${a.n} is in your apps`);if(b.isConnected){burst(b,12);b.outerHTML=getBtn(a)}},calm?0:1100);
  };
 }
});
