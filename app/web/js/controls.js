/* Controls: the small panel at the top right. Sound, brightness, Wi-Fi, camera, colors and power. */
my.turn??=1;my.warm??=0;my.quiet??=0;my.vol??=PAR.vol;
/* Is the camera or the microphone really in use? Counted here, for everything in IchuOs that asks for them. */
const LIVE1=new Set;
if(navigator.mediaDevices){const real=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async w=>{const s=await real(w);s.getTracks().forEach(t=>LIVE1.add(t));return s}}
const inUse=kind=>{for(const t of LIVE1)if(t.readyState!=='live')LIVE1.delete(t);return[...LIVE1].some(t=>t.kind===kind)};
Object.assign(IC,{cam:'M4 8h3.500L9 5.500h6L16.500 8H20v11H4ZM12 10a3.200 3.200 0 1 0 0 6.400a3.200 3.200 0 0 0 0-6.400',mic:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4',turn:'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',book:'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6Z',info:'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17M12 11v5.500M12 7.600v.1',mix:'M4 7h8M18 7h2M4 17h2M12 17h8M15 4.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M9 14.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5',redo:'M19 12a7 7 0 1 1-2-5M19 3.500V8h-4.500',back:'M14.500 5.500L8 12l6.500 6.500'});

$('.right').insertAdjacentHTML('beforeend','<button class="glass" id="ctl" aria-label="Controls" aria-haspopup="dialog"></button>');
document.body.insertAdjacentHTML('beforeend','<div id="cc" hidden><div class="cc" role="dialog" aria-modal="true" aria-label="Controls" tabindex="-1"></div></div><div id="warm" hidden></div>');
const cc=$('#cc'),ccBox=$('.cc',cc);
const warm=()=>{$('#warm').hidden=!my.warm};warm();
/* The button shows what matters most: Wi-Fi and battery on the laptop, two small sliders elsewhere. */
function ctlFace(){const s=LAP?.now;$('#ctl').innerHTML=s?`${wifiPic(s.wifi?.signal||100,!!(s.wifi||s.online))}${s.battery?`${batPic(s.battery)}<span class="t">${s.battery.pct}%</span>`:''}`:ico('mix')}
const hoursLeft=b=>b.charging?'Charging':b.minutes?`About ${b.minutes<90?`${b.minutes} minutes`:`${Math.round(b.minutes/60)} hours`} left`:'On battery';
/* [key, name, state in words, on, needs the PIN] */
function tiles(){
 const s=LAP?.now,w=s&&(s.wifi?.name||(s.online?'By cable':'Not connected'));
 return{net:s?[['wifi','Wi-Fi',w,!!(s.wifi||s.online),1]]:[],
  eye:[['cam','Camera',inUse('video')?'In use now':PAR.cam?'Movie Studio may':'Off',!!PAR.cam,1],['mic','Microphone',inUse('audio')?'In use now':PAR.mic?'Reading may':'Off',!!PAR.mic,1]],
  own:[['warm','Warm light',my.warm?'On':'Off',!!my.warm],['quiet','Read aloud',!PAR.read?'Off in Parents':my.quiet?'Off':'On',!!PAR.read&&!my.quiet],...(LAP?[['turn','Turn picture',!PAR.rot?'Off in Parents':my.turn?'On':'Off',!!PAR.rot&&!!my.turn]]:[])]};
}
const round=([k,n,t,on,lock])=>`<button class="rb" data-c="${k}" aria-pressed="${on}"${k==='quiet'&&!PAR.read||k==='turn'&&!PAR.rot?' disabled':''}><i class="${t==='In use now'?'live':''}">${k==='wifi'&&LAP.now?wifiPic(LAP.now.wifi?.signal||100,on):ico({cam:'cam',mic:'mic',warm:'moon',quiet:'book',turn:'turn'}[k])}</i><span><b>${n}</b><small>${esc(t)}</small></span>${lock?`<em title="Asks for the PIN">${ico('lock')}</em>`:''}</button>`;
const slide=(k,name,v,max,i,min=0)=>`<label class="sl1" style="--v:${(v-min)/(max-min)}"><span>${name}</span><div><i>${ico(i)}</i><input type="range" data-slide="${k}" min="${min}" max="${max}" value="${v}" aria-label="${name}"></div></label>`;
function drawCc(){
 const t=tiles(),s=LAP?.now,b=s?.battery;
 const h=`<div class="cm two1"><div class="cm1">${[...t.net,...t.eye].map(round).join('')}</div><div class="cm1">${t.own.map(round).join('')}</div></div>
 ${s?.light!=null?`<div class="cm1">${slide('light','Brightness',s.light,100,'sun',5)}</div>`:''}
 ${s&&s.sound==null?'':`<div class="cm1">${slide('sound','Sound',s?Math.min(s.sound,PAR.vol):Math.min(my.vol,PAR.vol),PAR.vol,'sound')}</div>`}
 ${b?`<div class="cm1 bat1">${batPic(b)}<b>${b.pct}%</b><span>${hoursLeft(b)}</span></div>`:''}
 <div class="pw1"><button data-c="about"><i>${ico('info')}</i>About</button>${LAP?`<button data-c="sleep"><i>${ico('moon')}</i>Sleep</button><button data-c="restart"><i>${ico('redo')}</i>Restart</button><button data-c="off"><i>${ico('off')}</i>Turn off</button>`:''}<button data-c="close"><i>${ico('x1')}</i>Close</button></div>`;
 if(h===cc.last&&!cc.querySelector('[data-sure]'))return;cc.last=h;ccBox.innerHTML=h;
}
IC.x1='M6.500 6.500l11 11M17.500 6.500l-11 11';
/* Shows at once with what is known. The laptop needs a moment to answer, and the panel takes that in by itself. */
function openCc(){
 drawCc();cc.hidden=false;document.body.classList.add('still');ccBox.style.setProperty('--at',innerWidth-$('#ctl').getBoundingClientRect().right+'px');ccBox.focus({preventScroll:true});if(LAP)look();
}
function closeCc(){if(cc.hidden)return;cc.hidden=true;document.body.classList.remove('still');$('#ctl').focus({preventScroll:true})}
$('#ctl').onclick=openCc;
addEventListener('keydown',e=>{if(e.key==='Escape')closeCc()});
/* Opens Parents, which asks for the PIN, on the page where this is decided. */
const askParent=t=>{closeCc();tab=t;open('parents',$('#ctl'))};
cc.onclick=async e=>{
 if(e.target===cc)return closeCc();const b=e.target.closest('[data-c]');if(!b)return;const k=b.dataset.c;
 if(k==='close')closeCc();
 else if(k==='wifi')askParent('laptop');else if(k==='cam'||k==='mic')askParent('settings');
 else if(k==='warm'||k==='turn'||k==='quiet'){my[k]=my[k]?0:1;keep();if(k==='warm')warm();if(k==='quiet'&&my.quiet&&'speechSynthesis'in window)speechSynthesis.cancel();note(my[k]?620:480,.08);drawCc();$(`[data-c=${k}]`,cc)?.focus({preventScroll:true})}
 else if(k==='about'){closeCc();open('about',$('#ctl'))}
 else{
  /* Restart and Turn off ask once more on the same button. */
  if(k!=='sleep'&&!b.dataset.sure){for(const x of cc.querySelectorAll('[data-sure]'))drawCc();const y=$(`[data-c=${k}]`,cc);y.dataset.sure=1;y.classList.add('sure');y.lastChild.textContent='Sure?';return y.focus({preventScroll:true})}
  closeCc();if(k!=='sleep')return leave(k);
  stamp();await flush();api('power',{do:k});
 }
};
cc.oninput=e=>{
 const i=e.target,k=i.dataset.slide;if(!k)return;i.closest('label').style.setProperty('--v',(i.value-i.min)/(i.max-i.min));
 if(LAP)setLevel(k,+i.value);else{my.vol=+i.value;keep();clearTimeout(cc.t);cc.t=setTimeout(()=>note(660,.15),120)}
};
const freshCc=()=>{if(!cc.hidden&&!cc.matches(':active')&&!cc.querySelector('[data-sure]'))drawCc()};
ctlFace();document.addEventListener('laptop',()=>{ctlFace();freshCc()});setInterval(freshCc,4000);

/* ---- The robot says hello ---- */
const helloAll=()=>{
 const h=document.body.classList;if(calm){say(`Hello, ${PAR.name}!`);return}
 const was=$('#say').textContent;h.remove('wake');void document.body.offsetWidth;h.add('wake');say(`Hello, ${PAR.name}!`);setTimeout(()=>h.contains('wake')&&tune([523,659,784],.12,.3),900);
 const end=()=>{if(!h.contains('wake'))return;h.remove('wake');removeEventListener('pointerdown',end,true);setTimeout(()=>say(was),1600)};
 addEventListener('pointerdown',end,true);setTimeout(end,3600);
};
