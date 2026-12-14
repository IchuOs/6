/* The installer's pages. They exist only when the laptop was started from a USB stick; the work is done by system/files/opt/ichuos/bin/install. */
let insDisk=null,insGrown=false,insT=0;
const insBot=()=>`<div class="iside">${$('#bud').innerHTML.replace(' id="eyes"','')}</div>`,insDots=n=>`<div class="idots" aria-hidden="true">${[0,1,2,3,4,5].map(i=>`<i class="${i===n?'on':''}"></i>`).join('')}</div>`;
const insPut=(n,c,h)=>{stage.innerHTML=`<div class="ins ${c}">${h}${insDots(n)}</div>`;app.style.setProperty('--b',{hot:'linear-gradient(170deg,#e8404f,#8a1038)',good:'linear-gradient(170deg,#23a86d,#0a5c40)'}[c]||'linear-gradient(170deg,#4f9dff,#163a9c)')};
const HASDISK={windows:'Windows is on it now',ichuos:'An older IchuOs is on it',other:'There is something on it',empty:'It is empty'},WHYNOT={stick:'You started from this one, so it stays as it is',outside:'This one can be pulled out, so it cannot be used',small:'Too small. IchuOs needs 8 GB',locked:'It cannot be written to',busy:'It is being used'};
const drivePic='<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="2" y="6" width="76" height="48" rx="9" fill="#34276a"/><rect x="10" y="14" width="22" height="22" rx="4" fill="#5cc8ff"/><rect x="38" y="14" width="30" height="9" rx="3" fill="#8f7bff"/><rect x="38" y="27" width="30" height="9" rx="3" fill="#8f7bff"/><path d="M12 46h56" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 8"/></svg>',stickPic='<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="4" y="16" width="50" height="28" rx="7" fill="#f0343c"/><rect x="54" y="21" width="22" height="18" rx="2" fill="#d5dcf1"/><path d="M61 26v3M68 26v3" stroke="#54497a" stroke-width="4"/></svg>';
const INS=[
 ()=>insPut(0,'',`<div class="ibox two9"><div><h3>Shall we make this an IchuOs computer?</h3><p>You can try it from the stick first. Nothing on this laptop changes until you say so.</p><div class="irow"><button class="ib" data-s="1">Install IchuOs</button><button class="ib alt" data-s="try">${ready?'Not now':'Try it first'}</button></div></div>${insBot()}</div>`),
 async()=>{
  insPut(1,'','<div class="ibox"><h3>Looking at this laptop…</h3></div>');
  const[a,l,n]=await Promise.all([fetch('/api/about').then(r=>r.json()).catch(()=>({})),api('install',{do:'look'}),look()]),d=(l.drives||[]).filter(x=>!x.why),b=a.battery,some=(l.drives||[]).filter(x=>!['stick','outside'].includes(x.why));if(!$('.ins'))return;
  const c=[['Processor',a.cpu?`${a.cpu}, ${a.cores} cores`:'Found',1],['Memory',`${ram(a.memory||0)} GB`,(a.memory||0)>1.6*2**30],['Inside drive',d.length?size1(d[0].size):some.length?WHYNOT[some[0].why]:'None was found',!!d.length],['Screen',navigator.maxTouchPoints>0?'Touch works':'Touch was not found',navigator.maxTouchPoints>0?1:2],['Wi-Fi',a.wifi||a.online?'Connected':'You can join later',1],b?['Charger',b.charging?'Plugged in':`Battery ${b.pct}%. Please plug it in`,b.charging||b.pct>=50?1:0]:['Power','Plugged in',1]],ok=c.every(x=>x[2]);
  insPut(1,'',`<div class="ibox"><h3>${ok?'This laptop fits':'Not yet'}</h3><div class="ichk">${c.map(([x,y,g],i)=>`<div class="${g?g===2?'mid':'':'nok'}" style="animation-delay:${i*.22}s"><i>${ico(g===1||g===true?'good':'low')}</i><span><b>${x}</b><small>${esc(y)}</small></span></div>`).join('')}</div><div class="irow">${ok?'<button class="ib" data-s="2">Next</button>':'<button class="ib" data-s="1">Look again</button>'}<button class="ib alt" data-s="0">Back</button></div></div>`)},
 async()=>{
  const l=(await api('install',{do:'look'})).drives||[],can=l.filter(x=>!x.why);if(!can.some(x=>x.mark===insDisk?.mark))insDisk=can.length===1?can[0]:null;
  insPut(2,'',`<div class="ibox"><h3>Where should IchuOs live?</h3><div class="idrv">${l.slice(0,4).map(x=>`<button data-m="${esc(x.mark)}" aria-pressed="${x.mark===insDisk?.mark}"${x.why?' disabled':''}>${['stick','outside'].includes(x.why)?stickPic:drivePic}<span><b>${['stick','outside'].includes(x.why)?'USB stick':'Inside drive'}, ${size1(x.size)}</b><small>${esc(x.why?WHYNOT[x.why]:HASDISK[x.has])}${!x.why&&x.name?`. ${esc(x.name)}`:''}</small></span><i>${ico('good')}</i></button>`).join('')}</div><div class="irow"><button class="ib" data-s="3"${insDisk?'':' disabled'}>Next</button><button class="ib alt" data-s="1">Back</button></div></div>`);
  for(const b of stage.querySelectorAll('[data-m]'))b.onclick=()=>{insDisk=l.find(x=>x.mark===b.dataset.m);stage.querySelectorAll('[data-m]').forEach(y=>y.setAttribute('aria-pressed',y===b));stage.querySelector('[data-s="3"]').disabled=false}},
 async()=>{
  // A new stick has no PIN yet, so a sum keeps a young child out
  if(!ready&&!insGrown){
   const q=await api('install',{do:'ask'});let v='';
   insPut(3,'',`<div class="ibox two9"><div><h3>Are you a grown-up?</h3><p>The next page can erase this laptop, so here is a sum first.</p><div class="isum">${q.a} × ${q.b} = <b>?</b></div><div class="irow"><button class="ib alt" data-s="2">Back</button></div></div><div class="ipad">${[1,2,3,4,5,6,7,8,9,'',0,'del'].map(k=>k===''?'<span></span>':`<button data-p="${k}"${k==='del'?' aria-label="Delete"':''}>${k==='del'?'←':k}</button>`).join('')}</div></div>`);
   const put=async k=>{v=k==='del'?v.slice(0,-1):(v+k).slice(0,3);$('.isum b').textContent=v||'?';
    if(v.length<String(q.a*q.b).length)return;const r=await api('install',{do:'sum',is:+v}).catch(()=>({}));
    if(r.status===200){insGrown=true;INS[3]()}else{toast('Not quite. Here is another one.');INS[3]()}};
   for(const b of stage.querySelectorAll('[data-p]'))b.onclick=()=>put(b.dataset.p);
   return}
  const what=insDisk.has==='windows'?'Windows and everything on the inside drive':insDisk.has==='empty'?'the inside drive':'everything on the inside drive';
  insPut(3,'hot',`<div class="ibox"><h3>This erases ${what}</h3><p>${insDisk.has==='empty'?'It looks empty, so nothing should be lost.':'Photos, documents and programs on it will be gone for good. Nobody can bring them back.'} It is the ${size1(insDisk.size)} drive${insDisk.name?` “${esc(insDisk.name)}”`:''}.</p><button class="iagree" role="checkbox" aria-checked="false"><i>${ico('good')}</i>I copied everything I want to keep</button><div class="irow"><button class="ib hold" disabled><i></i><span>Hold to erase and install</span></button><button class="ib alt" data-s="2">Back</button></div></div>`);
  const h=$('.hold'),a=$('.iagree');let at=0,raf=0;a.onclick=()=>{const on=a.getAttribute('aria-checked')!=='true';a.setAttribute('aria-checked',on);h.disabled=!on};
  const off=()=>{cancelAnimationFrame(raf);at=0;h.style.setProperty('--h',0)},go=async()=>{h.disabled=true;const r=await api('install',{do:'go',drive:insDisk.drive,mark:insDisk.mark}).catch(()=>({error:'That did not work.'}));if(r.status===200)INS[4]();else{insGrown=false;toast(r.status===401?'Ask a grown-up':r.error||'That did not work.');INS[2]()}},
   on=()=>{if(h.disabled)return;at=performance.now();const f=t=>{const p=(t-at)/2000;h.style.setProperty('--h',Math.min(1,p));if(p>=1)return go();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
  h.onpointerdown=on;h.onpointerup=h.onpointerleave=h.onpointercancel=off;h.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();on()}};h.onkeyup=off},
 ()=>{
  $('#back').hidden=true;const L=LOGO.match(/<[^>]+>/g),WORDS={room:'Making room',blocks:'Unpacking the toy blocks',shelf:'Putting the apps on the shelf',check:'Checking every piece',start:'Teaching it to start',ready:'Ready'};
  insPut(4,'',`<div class="ibox two9"><div><div class="ipct">0%</div><h3 class="w9">Making room</h3><div class="ibar"><i></i></div><p class="l9">Keep the charger in, and the stick too.</p></div><svg class="ibuild" viewBox="-6 -6 212 212" aria-hidden="true"><rect class="s" width="200" height="190" rx="56"/><g class="f">${L[0]}${L[1]}</g><g class="f">${L[2]}${L[3]}</g>${L.slice(4).map(x=>`<g class="f">${x}</g>`).join('')}</svg></div>`);
  const f=[...stage.querySelectorAll('.f')],t0=Date.now();let seen=0,p=0;clearInterval(insT);
  insT=setInterval(async()=>{
   const s=await api('install',{do:'state'}).catch(()=>({}));if(!$('.ipct'))return clearInterval(insT);
   if(s.step==='trouble'){clearInterval(insT);$('#back').hidden=true;return insPut(4,'hot',`<div class="ibox two9"><div><h3>It stopped</h3><p>${esc(s.say)}</p><div class="irow"><button class="ib" data-s="2">Try again</button></div></div>${insBot()}</div>`)}
   if(s.done==null)return;p=Math.max(p,s.done);$('.ipct').textContent=Math.floor(p*100)+'%';$('.ibar').style.setProperty('--q',p);$('.w9').textContent=WORDS[s.step]||'';
   const left=p>.08?(Date.now()-t0)/p*(1-p)/6e4:0;$('.l9').textContent=left>.75?`About ${Math.ceil(left)} ${Math.ceil(left)>1?'minutes':'minute'}. Keep the charger in, and the stick too.`:p>.08?'Almost there. Keep the stick in.':'Keep the charger in, and the stick too.';
   [.03,.18,.4,.62,.85].forEach((q,i)=>{if(p>=q&&i>=seen){seen=i+1;f[i]?.classList.add('in1');note(392+i*88,.18)}});
   if(s.step==='ready'){clearInterval(insT);setTimeout(INS[5],900)}
  },700)},
 ()=>{tune([523,659,784,1047],.12,.35);insPut(5,'good',`${calm?'':Array.from({length:26},(_,i)=>`<i class="bit9" style="left:${i*37%100}%;background:${['#ffd23f','#f0343c','#5ff0ee','#fff','#ff8fb7'][i%5]};animation-delay:-${i*.31%2.8}s"></i>`).join('')}<div class="ibox two9"><div><h3>All done!</h3><p>Press the button. When the screen goes dark, take out the stick. The next thing you see is the sunrise.</p><div class="irow"><button class="ib" data-s="start">Start IchuOs</button></div></div>${insBot()}</div>`)}
];
VIEW.install=()=>{
 $('#score').style.display='none';INS[0]();$('#back').hidden=true;
 stage.onclick=async e=>{
  const b=e.target.closest('[data-s]');if(!b||b.disabled)return;const s=b.dataset.s;
  if(s==='try'){if(ready)return close();cur='';return open('setup')}
  if(s==='start'){b.disabled=true;await flush();return api('power',{do:'restart'})}
  INS[+s]();
 };
};
APPS.push({id:'install',n:'Installing',cat:'',away:true,a:'#4f9dff',b:'#163a9c',art:''});
