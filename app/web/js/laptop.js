/* Only on the laptop: the Wi-Fi and Power buttons on the home screen, the sound and brightness keys, and the Laptop page in Parents. */
const LAP=given.laptop?{now:null,nets:null,busy:'',ask:'',bad:'',zones:null,take:null}:null;
Object.assign(IC,{laptop:'M5 5h14v10H5ZM2 19h20M9 19l1-1.500h4l1 1.500',sound:'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',sun:'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',off:'M12 3v9M7 6.500a7.500 7.500 0 1 0 10 0'});
const wifiPic=(s,on=true)=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="wf" data-s="${on?s>66?3:s>33?2:1:0}"><path d="M2.500 9.500a14 14 0 0 1 19 0"/><path d="M6 13.500a9 9 0 0 1 12 0"/><path d="M9.500 17a4 4 0 0 1 5 0"/><circle cx="12" cy="20" r="1.200"/>${on?'':'<path class="x" d="M4 3l16 18"/>'}</svg>`;
const batPic=b=>`<svg viewBox="0 0 28 24" aria-hidden="true" class="bt${b.pct<=15&&!b.charging?' low':''}"><rect x="1.500" y="6" width="22" height="12" rx="4"/><path d="M26 10.500v3"/><rect class="fill" x="4" y="8.500" width="${(17*b.pct/100).toFixed(1)}" height="7" rx="2"/>${b.charging?'<path class="bolt" d="M14 4l-5 9h4l-1 7 6-9h-4.500Z"/>':''}</svg>`;

if(LAP){
 $('.right').insertAdjacentHTML('beforeend',`<button class="glass ic" id="wifi" aria-label="Wi-Fi"></button><button class="glass ic" id="power" aria-label="Power">${ico('off')}</button>`);
 document.body.insertAdjacentHTML('beforeend','<div id="quick" hidden><div role="dialog" aria-modal="true"></div></div>');
 $('#wifi').onclick=()=>quick('wifi');$('#power').onclick=()=>quick('power');$('#quick').onclick=quickClick;
 /* The laptop's own sound and brightness keys. */
 const KEYS={AudioVolumeUp:['sound',10],AudioVolumeDown:['sound',-10],AudioVolumeMute:['sound',0],BrightnessUp:['light',10],BrightnessDown:['light',-10]};
 addEventListener('keydown',e=>{
  if(e.key==='Escape')$('#quick').hidden=true;
  const k=KEYS[e.key];if(!k||LAP.now?.[k[0]]==null)return;e.preventDefault();
  setLevel(k[0],k[1]?LAP.now[k[0]]+k[1]:0);toast(`${k[0]==='sound'?'Sound':'Brightness'} ${LAP.now[k[0]]}%`);
 });
 look();setInterval(look,15000);
}
function setLevel(k,v){
 LAP.now[k]=Math.max(k==='light'?5:0,Math.min(k==='light'?100:PAR.vol,Math.round(v)));
 clearTimeout(LAP.t);LAP.t=setTimeout(()=>{api(k,{pct:LAP.now[k]});if(k==='sound')setTimeout(()=>note(660,.15),120)},80);
}
async function look(){
 const s=await fetch('/api/device').then(r=>r.ok?r.json():null).catch(()=>null);if(!s)return;
 const low=s.battery&&!s.battery.charging&&s.battery.pct<=10&&!(LAP.now?.battery?.pct<=10);LAP.now=s;
 $('#wifi').innerHTML=wifiPic(s.wifi?.signal||100,!!(s.wifi||s.online));
 if(low)toast('I am getting sleepy. Please plug me in!');
}
function quick(what){
 const s=LAP.now||{},q=$('#quick>div'),b=s.battery;
 q.setAttribute('aria-label',what==='wifi'?'Wi-Fi':'Power');q.style.setProperty('--at',innerWidth-$('#'+what).getBoundingClientRect().right+'px');
 q.innerHTML=what==='wifi'
  ?`<h3>Wi-Fi</h3><p class="st">${wifiPic(s.wifi?.signal||100,!!(s.wifi||s.online))}<span><b>${s.wifi?esc(s.wifi.name):s.online?'Connected':'Not connected'}</b><small>${s.online?'The internet is working':s.wifi?'There is no internet right now':'Games work. Websites do not.'}</small></span></p><button class="pill" data-p="change">Change Wi-Fi</button>`
  :`${b?`<p class="st">${batPic(b)}<span><b>${b.pct}%</b><small>${b.charging?'Charging':'On battery'}</small></span></p>`:''}<div class="pw"><button data-p="sleep">${ico('moon')}Sleep</button><button data-p="off">${ico('off')}Turn off</button></div>`;
 $('#quick').hidden=false;
}
async function quickClick(e){
 if(e.target.id==='quick'){$('#quick').hidden=true;return}
 const b=e.target.closest('[data-p]');if(!b)return;
 if(b.dataset.p==='change'){$('#quick').hidden=true;tab='laptop';return open('parents',$('#wifi'))}
 if(b.dataset.p==='off'&&!b.dataset.sure){b.dataset.sure=1;b.classList.add('sure');b.innerHTML=ico('off')+'Yes, turn off';return}
 stamp();await flush();$('#quick').hidden=true;api('power',{do:b.dataset.p});
}

/* Parents: Laptop */
const updateCard=()=>{const t=LAP.take;return t?.update?`<section class="ask1"><div><h3>IchuOs version ${t.update} is here</h3><p>You are on version ${t.version}. The screen goes dark for a few seconds. Nothing is lost.</p></div><button class="pill on" data-lap="update">Update now</button><button class="pill" data-lap="noupdate">Not now</button></section>`:''};
const level=(k,i,n,max)=>LAP.now?.[k]==null?'':`<label><span>${ico(i)}${n}</span><input type="range" data-level="${k}" min="${k==='light'?5:0}" max="${max}" value="${Math.min(max,LAP.now[k])}" aria-label="${n}"></label>`;
TABS.laptop=()=>{
 const s=LAP.now||{},t=LAP.take,nets=LAP.nets;
 return`${updateCard()}
 <section class="sites nets"><h3>Wi-Fi</h3><p>${s.wifi?`Connected to ${esc(s.wifi.name)}${s.online?'':', but there is no internet'}.`:s.online?'Connected with a cable.':'Not connected. IchuOs works without it; websites do not.'}</p>${!nets?'<p>Looking for networks…</p>':nets.length?nets.slice(0,8).map(n=>`<article class="${LAP.ask===n.name?'open':''}">${wifiPic(n.signal)}<div><b>${esc(n.name)}</b><p>${n.here?'Connected':n.known?'Saved':n.locked?'Needs a password':'Open to anyone'}</p></div>${n.here||n.known?`<button class="pill" data-lap="forget" data-n="${esc(n.name)}">Forget</button>`:''}${n.here?'':`<button class="pill on" data-lap="join" data-n="${esc(n.name)}"${LAP.busy?' disabled':''}>${LAP.busy===n.name?'Joining…':'Join'}</button>`}${LAP.ask===n.name?`<form class="addsite" data-form="wifi"><input id="wpass" maxlength="63" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Password for ${esc(n.name)}" placeholder="Password"><button class="pill on">Join</button></form>`:''}</article>`).join(''):'<p>No networks found here.</p>'}${LAP.bad?`<p class="bad" role="alert">${esc(LAP.bad)}</p>`:''}<button class="pill" data-lap="scan"${nets?'':' disabled'}>Look again</button></section>
 <div class="stack2">${s.sound==null&&s.light==null?'':`<section class="levels">${level('sound','sound','Sound',PAR.vol)}${level('light','sun','Brightness',100)}</section>`}<section>${sw('rot','Turn the picture','The picture turns when you turn the laptop. Off keeps it wide.')}<div class="set"><div><b>Time zone</b><p>${esc((s.zone||'').replace(/_/g,' '))}</p></div><button class="pill" data-lap="zone">Change</button></div>${LAP.zones?`<label class="fld" for="zsel">Pick the nearest city<select id="zsel">${LAP.zones.map(z=>`<option${z===s.zone?' selected':''}>${esc(z)}</option>`).join('')}</select></label>`:''}<div class="set"><div><b>Restart</b><p>Takes about half a minute.</p></div><button class="pill" data-lap="restart">Restart</button></div></section>
 <section><div class="set"><div><b>Receive from my computer</b><p>New apps and IchuOs updates come over your home Wi-Fi. Apps go into the AppStore. A new IchuOs waits for you to approve it.</p></div><button class="sw" role="switch" aria-checked="${!!t?.code}" aria-label="Receive from my computer" data-lap="take"></button></div>${t?.code?`<div class="codes"><p>On your computer, double-click <b>Send to laptop</b> and type:</p><dl><dt>Address</dt><dd>${esc(t.addresses.join(' or ')||'Join Wi-Fi first')}</dd><dt>Code</dt><dd>${esc(t.code)}</dd></dl></div>`:''}<p class="ver">IchuOs version ${t?.version??''}</p></section></div>`;
};
/* quiet: only see whether an update has arrived. */
async function lapOpen(quiet){
 const a=await api('receive').catch(()=>({}));if(a.status===200)LAP.take=a;if(a.update||!quiet)redraw();
 if(!quiet){await look();scan()}
}
async function scan(){LAP.nets=null;if(tab==='laptop')redraw();const r=await api('wifi',{do:'list'}).catch(()=>({}));if(r.status===401)return expired();LAP.nets=r.list||[];if(tab==='laptop'&&cur==='parents'&&!$('#wpass'))redraw()}
async function join(name,password){
 LAP.busy=name;LAP.bad='';redraw();const r=await api('wifi',{do:'join',name,password}).catch(()=>({error:'That did not work. Try again.'}));LAP.busy='';
 if(r.status===200){LAP.ask='';toast(`Connected to ${name}`)}else{LAP.ask=name;LAP.bad=r.error||'That did not work.'}
 await look();if(r.status===200)scan();else redraw();
}
/* Returns true when the click was about the laptop. */
function lapClick(d,b){
 if(!d.lap)return false;
 const n=LAP.nets?.find(x=>x.name===d.n);
 ({scan,
  join(){if(n.locked&&!n.known){LAP.ask=d.n;LAP.bad='';redraw();$('#wpass')?.focus()}else join(d.n,'')},
  async forget(){await api('wifi',{do:'forget',name:d.n});await look();scan()},
  async zone(){LAP.zones=LAP.zones?null:(await api('zone')).zones;redraw()},
  async restart(){await flush();toast('Restarting…');api('power',{do:'restart'})},
  async take(){const r=await api('receive',{on:!LAP.take?.code});if(r.status===200)LAP.take=r;redraw()},
  async update(){b.disabled=true;b.textContent='Updating…';await flush();api('update')},
  async noupdate(){await api('update',{do:'no'});LAP.take.update=null;redraw()}
 })[d.lap]?.();
 return true;
}
async function lapChange(t){if(t.id!=='zsel')return;const r=await api('zone',{zone:t.value});if(r.status===200){LAP.zones=null;await look();tick();toast('The clock is set');setTimeout(()=>location.reload(),900)}redraw()}
