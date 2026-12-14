/* The home screen, opening and closing apps, sound, speech, and saving. */
const $=s=>document.querySelector(s),{R,mix,pick,dateKey}=RULES;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement.style;
const starPath='M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7.1L12 17.7l-6.4 3.5 1.4-7.1L1.8 9.2l7.1-.9z';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const VIEW={};

/* Saved state. `my` is what the child did, `PAR` is what the parent set; the server only takes PAR after the PIN. */
const given=JSON.parse($('#state').textContent);
const my=Object.assign({wall:'dunes',got:given.starters.map(id=>'c-'+id),stars:0,days:{},ans:{},miss:{},asks:[],siteAsks:[],stopped:[],bonus:{day:'',min:0},last:[]},given.kid);
const PAR=Object.assign({name:'superstar',wk:45,we:45,hrs:0,hwk:[15,19],hwe:[9,19],bed:20,wind:1,brk:1,earn:0,ask:0,hide:[],cap:{},focus:'',read:1,snd:1,vol:60,lvl:{},boardAll:0,rot:1,cam:0,mic:0,today:{day:''}},given.parent);
let rev=given.rev,ready=given.ready,unlocked=false,line1=Promise.resolve(),sent={kid:JSON.stringify(my),parent:''},saveT,failed=false;
async function api(path,body){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body||{})});
 return{status:r.status,...await r.json().catch(()=>({}))};
}
/* Saves only what changed, one request at a time, and tries again if the server is away. */
function flush(){
 clearTimeout(saveT);
 return line1=line1.then(async()=>{
  if(!ready)return;
  try{
   if(unlocked){const p=JSON.stringify(PAR);if(p!==sent.parent){const r=await api('parent?rev='+rev,p);if(r.status===409)return newer();if(r.status===200){sent.parent=p;rev=r.rev}else if(r.status===401)expired()}}
   const k=JSON.stringify(my);if(k!==sent.kid){const r=await api('kid?rev='+rev,k);if(r.status===409)return newer();if(r.status!==200)throw 0;sent.kid=k;rev=r.rev;if(r.got.length!==my.got.length){my.got=r.got;library()}}
   failed=false;
  }catch{if(!failed)toast('Could not save. Trying again…');failed=true;saveT=setTimeout(flush,5000)}
 });
}
/* Another window saved after this one loaded: start again from what it saved. */
function newer(){ready=false;location.reload()}
const keep=()=>{clearTimeout(saveT);saveT=setTimeout(flush,250)};
function expired(){if(!unlocked)return;unlocked=false;toast('Locked again. Enter your PIN.');if(cur==='parents')VIEW.parents()}
async function lock(){if(!unlocked)return;await flush();unlocked=false;api('lock').catch(()=>{})}
addEventListener('pagehide',()=>{stamp();const k=JSON.stringify(my);if(ready&&k!==sent.kid)fetch('/api/kid?rev='+rev,{method:'POST',headers:{'Content-Type':'application/json'},body:k,keepalive:k.length<60000}).catch(()=>{})});

let toastT;
const toast=t=>{$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').classList.remove('on'),2600)};

/* Sound and speech. Only voices on this device are used, so nothing spoken leaves it. */
let audio,told='';const loud=()=>given.laptop?1:Math.min(PAR.vol,my.vol??PAR.vol)/100;
const note=(hz,len=.6,at=0)=>{if(!PAR.snd)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+at;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4*loud(),t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)}catch{}};
const tune=(a,gap=.09,len=.24)=>a.forEach((f,i)=>note(f,len,i*gap));
function voice(){const v=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith('en'));return v.find(x=>x.lang.replace('_','-')==='en-US')||v[0]}
function talk(t){
 if(!('speechSynthesis'in window))return;const v=voice();
 if(!v){speechSynthesis.onvoiceschanged=()=>{speechSynthesis.onvoiceschanged=null;if(voice()&&t===told)talk(t)};return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.85;u.volume=loud();speechSynthesis.speak(u);
}
/* Says the question, and keeps it for the speaker button. */
function tell(t){told=t;$('#again').hidden=!t;if(t&&PAR.read&&!my.quiet)talk(t)}
if('speechSynthesis'in window)speechSynthesis.getVoices(); // starts loading them
const hush=()=>{told='';$('#again').hidden=true;if('speechSynthesis'in window)speechSynthesis.cancel()};
$('#again').onclick=()=>talk(told);

/* Home */
$('#stars').innerHTML=Array.from({length:90},()=>`<circle cx="${R(1600)}" cy="${R(560)}" r="${1+R(3)}" fill="#fff" opacity="${.4+Math.random()*.6}"/>`).join('');
const sun=$('#sun'),clamp=v=>Math.min(1,Math.max(0,v));
const say=t=>{$('#say').textContent=t};
const lines=['Beep boop! Pick a game.','I like red. Do you?','Let’s draw a star!','Can you spell rocket?'];let li=0;
$('#bud').onclick=e=>{say(lines[li++%lines.length]);tune([660,880],.08,.14);if(!calm)$('#bud').animate([{translate:'0 0'},{translate:'0 -34px'},{translate:'0 0'}],{duration:480,easing:'ease-out'});burst(e.currentTarget,6)};
addEventListener('pointermove',e=>{
 if(app.classList.contains('on'))return;
 const b=$('#bud').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height*.3,d=Math.hypot(x,y)||1,k=Math.min(13,d/18);
 $('#eyes').setAttribute('transform',`translate(${x/d*k} ${y/d*k})`);
});

/* Apps */
let from,stars=0,cur=null,since=0,onkey=null;
const app=$('#app'),stage=$('#stage');
/* Keeps one finished question: the skill, right on the first try or not, and the mistake if there was one. */
function record(skill,ok,miss){
 const s=((my.ans[dateKey()]??={})[cur]??={})[skill]??=[0,0];s[1]++;if(ok)s[0]++;
 else if(miss)my.miss[cur]=[miss,...my.miss[cur]||[]].slice(0,3);
 keep();
}
function score(){$('#score').innerHTML=Array.from({length:5},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<stars?'on':''}" aria-hidden="true"><path d="${starPath}"/></svg>`).join('')}
const clean=()=>{reading++;$('#gear').hidden=true;onkey=stage.onclick=stage.onsubmit=stage.oninput=stage.onchange=stage.onpointerover=null;hush();SITE.close()};
function open(id,el){
 if(!['parents','setup','install'].includes(id)){const no=blocked(id);if(no)return toast(no)}
 if(cur==='parents'&&id!=='parents'&&id!=='install')lock();
 if(!['parents','setup','install','about','store','walls','all'].includes(id))my.last=[id,...my.last.filter(x=>x!==id)].slice(0,8);
 const a=find(id),r=(el||$('#home1')).getBoundingClientRect();clean();stamp();cur=id;stage.scrollTop=0;
 from=el;stars=0;score();$('#score').style.display=a.made||['review','coach'].includes(id)?'':'none';
 app.style.setProperty('--x',Math.min(innerWidth,Math.max(0,r.x+r.width/2))+'px');app.style.setProperty('--y',Math.min(innerHeight,Math.max(0,r.y+r.height/2))+'px');
 app.style.setProperty('--b',`linear-gradient(170deg,${a.a},${a.b})`);
 app.classList.add('full');$('#name').textContent=id==='store'?'IchuOs AppStore':id==='setup'?'':a.n;$('#back').hidden=id==='setup';
 a.made?VIEW.made(a.made):VIEW[id]();app.classList.add('on');$('#home').classList.add('away');if(id!=='setup')$('#back').focus({preventScroll:true});
}
function close(){
 if(!cur||cur==='setup'||cur==='install'&&(!ready||$('.ipct')))return;
 stamp();if(cur==='parents')lock();cur=null;clean();setTimeout(()=>{if(!app.classList.contains('on'))stage.innerHTML=''},600);
 app.classList.remove('on');$('#home').classList.remove('away');library();from?.isConnected&&from.focus({preventScroll:true});upNext();beat();
}
$('#back').onclick=close;
addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('on'))close()});

function burst(el,count=22){
 if(calm)return;const r=el.getBoundingClientRect(),c=['#ffd23f','#f0343c','#5ff0ee','#fff','#3fd08a'];
 for(let i=0;i<count;i++){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','bit');s.innerHTML=`<path d="${starPath}" fill="${c[i%5]}"/>`;document.body.append(s);
  const x=r.x+r.width/2-11,y=r.y+r.height/2-11,a=Math.random()*6.3,d=90+R(190);
  s.animate([{transform:`translate(${x}px,${y}px) scale(.3)`},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d-50}px) scale(1.5) rotate(160deg)`,opacity:1,offset:.6},{transform:`translate(${x+Math.cos(a)*d*1.2}px,${y+Math.sin(a)*d+140}px) scale(.8) rotate(320deg)`,opacity:0}],{duration:900+R(500),easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>s.remove();
 }
}
function win(el,next){
 burst(el);stars=Math.min(5,stars+1);my.stars++;score();
 if(stars===5){tune([523,659,784,1047,784,1047],.12,.35);earn()}else tune([523,659,784]);
 keep();
 const here=stage.firstElementChild;
 setTimeout(()=>{if(stage.firstElementChild!==here||!app.classList.contains('on'))return;if(stars>=5){stars=0;score()}next()},1500);
}
