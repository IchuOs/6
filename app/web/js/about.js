/* About this computer: what it is made of, how it is doing, small tests, and updates. Everything comes from the computer itself. */
APPS.push({id:'about',n:'About',cat:'IchuOs',a:'#8f7bff',b:'#34276a',art:'<rect x="14" y="20" width="72" height="50" rx="9" fill="#fff"/><rect x="21" y="27" width="58" height="36" rx="5" fill="#5cc8ff"/><path d="M21 55Q36 42 50 50T79 46V58a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5Z" fill="#f0343c"/><circle cx="64" cy="37" r="6" fill="#ffd23f"/><path d="M6 72H94L88 82H12Z" fill="#d5dcf1"/>'});
let ABOUT=null,abTab='now',abT=0,abLoad=[];
const size1=b=>b>=1e12?`${(b/1e12).toFixed(1)} TB`:b>=1e10?`${Math.round(b/1e9)} GB`:b>=1e9?`${(b/1e9).toFixed(1)} GB`:`${Math.max(1,Math.round(b/1e6))} MB`;
/* Memory is sold in round numbers, and a part of it is taken before the system starts. */
const ram=b=>{const g=b/2**30;return[1,2,3,4,6,8,12,16,24,32,48,64,96,128].find(x=>x>=g-.05)||Math.ceil(g)};
const upFor=s=>s<3600?`${Math.max(1,Math.round(s/60))} min`:s<86400?`${Math.round(s/3600)} hours`:`${Math.round(s/86400)} days`;
const gauge=(id,name,p,mid,sub,c)=>`<div class="gz" data-g="${id}" style="--p:${Math.max(0,Math.min(1,p))};--c:${c}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="a" cx="60" cy="60" r="50" pathLength="100"/></svg><div><b>${mid}</b></div><h4>${name}</h4><p>${sub}</p></div>`;
function gauges(d){
 const b=d.battery,out=[];
 if(d.memory)out.push(gauge('mem','Memory',d.used/d.memory,`${Math.round(d.used/d.memory*100)}%`,`${(d.used/2**30).toFixed(1)} of ${ram(d.memory)} GB in use`,'#5cc8ff'));
 if(d.room)out.push(gauge('room','Storage',1-d.free/d.room,size1(d.free),'is free','#ffd23f'));
 if(d.cores){const v=d.busy??abLoad.at(-1)??0;out.push(gauge('cpu','Processor',v/100,`${v}%`,`busy${d.warmth?`, ${d.warmth} °C`:''}`,'#ff8fb7'))}
 if(b)out.push(gauge('bat','Battery',b.pct/100,`${b.pct}%`,hoursLeft(b),b.pct<=15&&!b.charging?'#ff5a5f':'#5fe39a'));
 return out.join('');
}
const spec=(i,n,v)=>v?`<div>${ico(i)}<dt>${n}</dt><dd>${esc(v)}</dd></div>`:'';
function nowPage(d){
 const w=WALLS.find(x=>x.id===my.wall)||WALLS[0],touch=navigator.maxTouchPoints>0;
 return`<section class="abh" style="background:${w.day}"><svg class="ld" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${w.svg}</svg><div><i class="mark"><svg viewBox="0 0 200 200" aria-hidden="true">${LOGO}</svg></i><h3>IchuOs ${esc(String(d.os).split('.')[0])}</h3><p>Version ${esc(d.os)}${d.system?`, system ${d.system}`:''}</p><p>${esc(PAR.name)}’s computer</p></div></section>
 <div class="abr">${LAP?`<section class="gzs">${gauges(d)}</section>`:''}<dl class="spec">${LAP?spec('laptop','Laptop',d.model)+spec('mix','Processor',d.cpu&&`${d.cpu}, ${d.cores} cores`)+spec('apps','Memory',d.memory&&`${ram(d.memory)} GB`)+spec('low1','Drive',d.disk?.size&&`${size1(d.disk.size)}${d.disk.name?`, ${d.disk.name}`:''}`)+spec('good','Battery health',d.battery?.health&&`${d.battery.health}%${d.battery.cycles?`, charged ${d.battery.cycles} times`:''}`)+spec('web','Internet',d.wifi?`${d.wifi.name}${d.band?`, ${d.band} GHz`:''}${d.online?'':', no internet'}`:d.online?'By cable':'Not connected')+spec('time','On for',upFor(d.up)):spec('laptop','Runs','As a window on your computer')+spec('web','Internet',navigator.onLine?'Connected':'Not connected')}${spec('sun','Screen',`${Math.round(screen.width*devicePixelRatio)} by ${Math.round(screen.height*devicePixelRatio)}${touch?', touch':''}`)}${spec('star','Apps',`${d.apps} here, using ${size1(d.own)} with everything you made`)}</dl></div>`;
}
IC.low1='M4 6h16v5H4ZM4 13h16v5H4ZM7 8.500h.1M7 15.500h.1';
/* ---- Check it ---- */
const CHECKS=[['sound','sound','Sound','Plays three notes','Play'],['touch','mix','Touch','Paint the whole screen','Paint'],['keys','apps','Keyboard','Press five keys','Press'],['cam','cam','Camera','Shows you, and keeps nothing','Look'],['mic','mic','Microphone','Say something','Listen'],...(LAP?[['turn','turn','Turning','Turn the laptop on its side','Turn'],['drive','low1','Drive','Writes and reads a test file','Test'],['net','web','Internet','How fast is the answer?','Test']]:[])];
let tested={};
const checkPage=()=>`<div class="chk">${CHECKS.map(([k,i,n,d,b])=>{const r=tested[k];return`<section class="${r?r.ok?'ok':'no':''}"><i>${r?r.ok?ico('good'):ico('low'):ico(i)}</i><div><b>${n}</b><p>${esc(r?.say||d)}</p></div><button class="pill" data-k1="${k}"${r?.wait?' disabled':''}>${r?.wait?'…':r?'Again':b}</button></section>`}).join('')}</div>`;
const said=(k,ok,say)=>{tested[k]={ok,say};if(cur==='about'&&abTab==='check'&&!$('.test1'))drawAbout()};
/* A test that needs the whole screen. done() takes it away again. */
function bigTest(html,title){const o=document.createElement('div');o.className='test1';o.innerHTML=`${html}<header><b>${title}</b><button class="pill" data-x>Stop</button></header>`;stage.append(o);const done=()=>{o.remove();drawAbout()};o.querySelector('[data-x]').onclick=done;return[o,done]}
const TEST={
 sound(){tune([523,659,784],.35,.3);const[o,done]=bigTest('<div class="ask9"><h3>Did you hear three notes?</h3><div><button class="pill on" data-y="1">Yes</button><button class="pill" data-y="0">No</button></div></div>','Sound');o.onclick=e=>{const y=e.target.closest('[data-y]');if(!y)return;tested.sound=+y.dataset.y?{ok:1,say:'It works'}:{ok:0,say:'Turn it up in Controls, then try again'};done()}},
 touch(){
  const C=12,H=7,[o,done]=bigTest(`<div class="cells" style="grid-template-columns:repeat(${C},1fr)">${'<i></i>'.repeat(C*H)}</div>`,'Slide over every square');let left=C*H;
  const at=e=>{if(!e.buttons&&e.type!=='pointerdown')return;const x=document.elementFromPoint(e.clientX,e.clientY);if(x?.parentNode?.className==='cells'&&!x.className){x.className='on';note(300+(C*H-left)*7,.06);if(!--left){tested.touch={ok:1,say:'Every part of the screen feels'};tune([523,659,784]);setTimeout(done,500)}}};
  o.onpointerdown=at;o.onpointermove=at},
 keys(){const[o,done]=bigTest('<div class="ask9"><h3 id="kx">Press a key</h3><p>0 of 5</p></div>','Keyboard'),got=new Set,f=e=>{if(!o.isConnected)return removeEventListener('keydown',f,true);e.preventDefault();e.stopPropagation();got.add(e.code);$('#kx').textContent=e.key===' '?'Space':e.key;o.querySelector('p').textContent=`${Math.min(5,got.size)} of 5`;note(400+got.size*60,.08);if(got.size>=5){removeEventListener('keydown',f,true);tested.keys={ok:1,say:'The keys work'};setTimeout(done,600)}};addEventListener('keydown',f,true)},
 async cam(){
  if(!PAR.cam)return said('cam',0,'It is off. A parent can switch it on in Settings');
  let s;try{s=await navigator.mediaDevices.getUserMedia({video:true})}catch{return said('cam',0,'No camera was found')}
  const[o,done]=bigTest('<video autoplay muted playsinline></video>','Camera');o.querySelector('video').srcObject=s;const was=o.querySelector('[data-x]');was.textContent='I see it';was.onclick=()=>{s.getTracks().forEach(t=>t.stop());tested.cam={ok:1,say:'It works. Nothing was kept'};done()};
  const gone=setInterval(()=>{if(!o.isConnected){clearInterval(gone);s.getTracks().forEach(t=>t.stop())}},400)},
 async mic(){
  if(!PAR.mic)return said('mic',0,'It is off. A parent can switch it on in Settings');
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return said('mic',0,'No microphone was found')}
  const[o,done]=bigTest('<div class="ask9"><h3>Say hello!</h3><div class="vu"><i></i></div></div>','Microphone'),x=new AudioContext,a=x.createAnalyser(),buf=new Uint8Array(a.fftSize);x.createMediaStreamSource(s).connect(a);let heard=0;
  const f=()=>{if(!o.isConnected||heard>25){s.getTracks().forEach(t=>t.stop());x.close();if(heard>25){tested.mic={ok:1,say:'It hears you. Nothing was kept'};done()}return}a.getByteTimeDomainData(buf);const v=Math.max(...buf.map(b=>Math.abs(b-128)))/128;o.querySelector('.vu i').style.width=Math.min(100,v*160)+'%';if(v>.12)heard++;requestAnimationFrame(f)};f()},
 turn(){const[o,done]=bigTest('<div class="ask9"><h3>Turn the laptop on its side</h3><p>And then back again.</p></div>','Turning'),m=matchMedia('(orientation:portrait)'),was=m.matches;m.onchange=()=>{if(!o.isConnected)return void(m.onchange=null);if(m.matches!==was){tested.turn={ok:1,say:'The picture follows'};m.onchange=null;tune([523,659]);setTimeout(done,1200)}}},
 async drive(){await ask8('drive')},async net(){await ask8('net')}
};
async function ask8(k){tested[k]={wait:1,say:'Testing…'};drawAbout();const r=await api('check',{what:k}).catch(()=>({}));said(k,!!r.ok,r.say||'That did not work')}
/* ---- Update ---- */
function upPage(d){
 const t=LAP?.take,n=d.new,ready=t?.update;
 const[h,p,b]=ready?[`System ${ready} is ready`,'The screen goes dark for a few seconds. Nothing is lost, and the old one comes back if the new one does not start.','<button class="pill on" data-u="go">Update now</button>']
  :n?[`IchuOs ${n.version} is here`,n.new+(LAP?` It is ${size1(n.size)} to download.`:' Get the newest folder from github.com/IchuOs/6, then double-click Start IchuOs.'),LAP?'<button class="pill on" data-u="get">Get it</button>':'']
  :['You have the newest one','Apps update by themselves. IchuOs looks for a new version whenever you open the AppStore.','<button class="pill" data-u="look">Look now</button>'];
 return`<div class="upd"><i class="mark"><svg viewBox="0 0 200 200" aria-hidden="true">${LOGO}</svg></i><h3>${esc(h)}</h3><p>${esc(p)}</p><p class="mine1">This is ${esc(d.os)}${d.system?`, system ${d.system}`:''}</p><div>${b}</div></div>`;
}
function drawAbout(){
 if(cur!=='about'||$('.test1'))return;const d=ABOUT||{os:given.os,apps:0,own:0};
 stage.innerHTML=`<div class="abt"><nav><button class="pill bk" data-a="back">${ico('back')}Controls</button><div class="seg" role="group" aria-label="About">${[['now','Overview'],['check','Check it'],['up','Update']].map(([k,n])=>`<button data-a="${k}" aria-pressed="${k===abTab}">${n}${k==='up'&&(d.new||LAP?.take?.update)?'<i class="dt1"></i>':''}</button>`).join('')}</div></nav><div class="abp ${abTab}">${abTab==='now'?nowPage(d):abTab==='check'?checkPage():upPage(d)}</div></div>`;
}
async function askAbout(){
 const d=await fetch('/api/about').then(r=>r.ok?r.json():null).catch(()=>null);if(!d||cur!=='about')return;const first=!ABOUT;ABOUT=d;if(d.busy!=null)abLoad=[...abLoad,d.busy].slice(-30);
 /* Only the rings change after the first time, so they move instead of starting over. */
 if(first||abTab!=='now'||!$('.gzs'))return drawAbout();
 const x=document.createElement('div');x.innerHTML=gauges(d);for(const n of x.children){const o=$(`.gz[data-g=${n.dataset.g}]`);if(!o)continue;o.style.setProperty('--p',n.style.getPropertyValue('--p'));o.querySelector('b').textContent=n.querySelector('b').textContent;o.querySelector('p').textContent=n.querySelector('p').textContent}
}
VIEW.about=()=>{
 $('#score').style.display='none';abTab='now';ABOUT=null;tested={};drawAbout();askAbout();clearInterval(abT);abT=setInterval(()=>{if(cur!=='about')return clearInterval(abT);if(abTab==='now')askAbout()},2500);
 stage.onclick=async e=>{
  const b=e.target.closest('button');if(!b||b.closest('.test1'))return;const d=b.dataset;
  if(d.a==='back'){close();return openCc()}
  if(d.a){abTab=d.a;drawAbout();if(d.a==='up')askAbout();return $(`[data-a=${d.a}]`)?.focus({preventScroll:true})}
  if(d.k1)return TEST[d.k1]();
  if(d.u==='look'){b.disabled=true;b.textContent='Looking…';await market();await askAbout();return toast(ABOUT?.new?'There is a new one':'You have the newest one')}
  /* Updates are the parent's decision, so they go through the PIN. */
  if(d.u)return askParent('laptop');
 };
};
