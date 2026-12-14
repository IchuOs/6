/* Stop-Motion Studio, the phone page in Parents, the camera and microphone switches, and messages from the phone. */
APPS.push({id:'movie',n:'Movie Studio',cat:'Create',store:1,d:'Move a toy, take a picture, move it again. Then play your movie.',a:'#5b4fa8',b:'#1b1238',art:'<rect x="10" y="38" width="80" height="50" rx="9" fill="#fff"/><path d="M66 38H81a9 9 0 0 1 9 9V79a9 9 0 0 1-9 9H58Q80 70 66 38Z" fill="#d5dcf1"/><path d="M8 24L84 8l4 16L12 40Z" fill="#ffd23f"/><path d="M22 21l14 12M42 17l14 12M62 12l14 12" stroke="#1b1238" stroke-width="7"/><path d="M42 52L64 63 42 74Z" fill="#f0343c"/>'});
VIEW.movie=async()=>{
 const me=++reading,here=()=>me===reading&&live(stage)&&stage.querySelector('.studio'),MAX=90;let s=null,movies=await DISK.get('movies').catch(()=>null)||[],m=null,playing=0,speed=6;$('#score').style.display='none';
 const keepAll=()=>DISK.set('movies',movies).catch(()=>toast('There is no room for more pictures.'));
 const urls=new Map,url=f=>{if(!urls.has(f))urls.set(f,URL.createObjectURL(f));return urls.get(f)};
 const off=()=>{endStream(s);s=null;clearInterval(playing);playing=0};
 function list(){off();m=null;stage.innerHTML=`<div class="studio shelf1"><button class="bk1 newm" data-m="new" style="--c:#f0343c">${line('M12 5v14M5 12h14')}<b>New movie</b></button>${movies.map((x,i)=>`<button class="bk1 mv" data-m="${i}" style="--c:#34276a">${x.f[0]?`<img src="${url(x.f[0])}" alt="">`:''}<b>Movie ${movies.length-i}</b><small>${x.f.length} ${x.f.length===1?'picture':'pictures'}</small></button>`).join('')}</div>`;tell('Make a new movie, or pick one of yours.')}
 async function edit(){
  stage.innerHTML=`<div class="studio"><div class="screen1"><video autoplay playsinline muted></video><img class="ghost1" alt=""><img class="show1" alt="" hidden><p class="cam0">Starting the camera…</p></div><div class="strip" aria-label="Pictures"></div><div class="rbar"><button class="get have" data-m="list">My movies</button><button class="get have" data-m="undo">Undo</button><button class="snap" data-m="snap" aria-label="Take a picture"><i></i></button><button class="get" data-m="play">Play</button><button class="get have" data-m="speed">Slow</button><button class="get have" data-m="bin">Delete</button></div></div>`;strip();
  tell('Put a toy in front of the camera. Take a picture. Move it a little. Take another one!');const q=await device('video');if(!here()||!m)return endStream(q);s=q;const v=$('.studio video');if(s){v.srcObject=s;$('.cam0').remove()}else $('.cam0').textContent=PAR.cam?'The camera did not start. You can still play your movie.':'The camera is off. A grown-up can switch it on in Parents, Settings.';
 }
 function strip(){const e=$('.strip');e.innerHTML=m.f.map((f,i)=>`<img src="${url(f)}" alt="Picture ${i+1}">`).join('');e.scrollLeft=e.scrollWidth;const g=$('.ghost1'),l=m.f.at(-1);g.hidden=!l;if(l)g.src=url(l)}
 async function snap(b){
  const v=$('.studio video');if(!s||!v.videoWidth)return toast('The camera is not on.');if(m.f.length>=MAX)return toast('This movie is full. Play it, or start a new one.');stopPlay();
  const c=document.createElement('canvas'),k=Math.min(1,640/v.videoWidth);c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);note(900,.05);note(500,.08,.06);if(!calm)$('.screen1').animate([{filter:'brightness(2.4)'},{filter:'none'}],{duration:260});
  const f=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));if(!m)return;m.f.push(f);if(!movies.includes(m)){movies.unshift(m);movies=movies.slice(0,12)}keepAll();strip();if(m.f.length===2)tell('Great! The pale picture shows where the toy was. Move it a little more.');
 }
 function stopPlay(){if(!playing)return;clearInterval(playing);playing=0;$('.show1').hidden=true;$('[data-m=play]').textContent='Play'}
 function play(){if(playing)return stopPlay();if(m.f.length<2)return toast('Take at least two pictures first.');const g=$('.show1');let i=0,round=0;g.hidden=false;$('[data-m=play]').textContent='Stop';const step=()=>{if(!here())return off();g.src=url(m.f[i]);if(++i>=m.f.length){i=0;if(++round===2){stopPlay();if(m.f.length>=8&&!m.star){m.star=1;keepAll();win0($('.snap'),()=>{})}}}};step();playing=setInterval(step,1000/speed)}
 stage.onclick=async e=>{const b=e.target.closest('[data-m]');if(!b||me!==reading)return;const k=b.dataset.m;
  if(k==='new'){m={f:[]};edit()}else if(k==='list')list();else if(k==='snap')snap(b);else if(k==='play')play();else if(k==='undo'){stopPlay();m.f.pop();keepAll();strip()}else if(k==='speed'){speed=speed===6?12:speed===12?3:6;b.textContent={3:'Very slow',6:'Slow',12:'Fast'}[speed];if(playing){stopPlay();play()}}
  else if(k==='bin'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure?';return}movies=movies.filter(x=>x!==m);keepAll();list()}else if(/^\d+$/.test(k)){m=movies[k];edit()}};
 if(me===reading&&cur==='movie')list();const watch=()=>{if(here())return setTimeout(watch,600);off();urls.forEach(u=>URL.revokeObjectURL(u))};setTimeout(watch,1000);
};

/* ---- Parents: phone, camera and microphone ---- */
let DOOR1=null;
const phoneCard=()=>`<section><h3>From your phone</h3><p>See the minutes left, add time, pause, or send “Dinner!” while your phone is on the home Wi-Fi.</p>${DOOR1?.on?`${DOOR1.links[0]?`<div class="scan"><svg viewBox="-3 -3 ${QR(DOOR1.links[0]).length+6} ${QR(DOOR1.links[0]).length+6}" role="img" aria-label="Scan with your phone"><path fill="#fff" d="M-3-3H99V99H-3Z"/><path fill="#1b1238" shape-rendering="crispEdges" d="${QR(DOOR1.links[0]).flatMap((r,y)=>r.map((b,x)=>b?`M${x} ${y}h1v1h-1Z`:'')).join('')}"/></svg><p>Open your phone’s camera and point it here. Then save the page to your home screen. Anyone with this picture can change the play time, so keep it to grown-ups.</p></div>`:'<p class="bad">This computer is not on a home network right now.</p>'}<div class="acts3"><button class="pill" data-phone="new">Make a new picture</button><button class="pill" data-phone="close">Switch off</button></div>`:'<button class="pill on" data-phone="open">Switch on</button>'}</section>`;
const mediaCard=()=>`<section><h3>Camera and microphone</h3>${sw('cam','Camera','Only for Movie Studio. The pictures stay on this device.')}${sw('mic','Microphone','For your voice in Read Together, and for Reading Coach. Sound is never sent anywhere.')}<p>Websites and apps can never use them.</p></section>`;
const settingsBefore=TABS.settings;TABS.settings=()=>settingsBefore()+mediaCard()+phoneCard();
async function phoneOpen(d={}){const r=await api('phone',d).catch(()=>({}));if(r.status===401)return expired();if(r.status===200)DOOR1=r;else if(r.error)toast(r.error);if(tab==='settings')redraw()}
/* Returns true when the click was about the phone, the camera or the microphone. */
function studioClick(d){
 if(d.phone){phoneOpen({do:d.phone});return true}
 if(d.sw==='cam'||d.sw==='mic'){PAR[d.sw]=PAR[d.sw]?0:1;keep();toast('One moment…');flush().then(()=>{api('lock').finally(()=>location.reload())});return true}
 return false;
}

/* ---- Messages and commands from the phone ---- */
let noteId='';document.body.insertAdjacentHTML('beforeend','<div id="note1" role="alertdialog" aria-labelledby="notet" hidden><div><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 18H92V72H56L34 92V72H8Z" fill="#ffd23f"/><path d="M34 40h32M34 54h20" stroke="#1b1238" stroke-width="7" stroke-linecap="round"/></svg><h2 id="notet"></h2><button class="get">OK, I saw it</button></div></div>');
async function pulse(seen){
 if(!ready)return;const r=await api('beat',{left:rest().left,day:dateKey(),app:cur&&counts(cur)?find(cur).n:'',seen}).catch(()=>null);if(r?.status!==200)return;
 given.library=r.library;given.drafts=r.drafts;
 if(r.phone&&!unlocked&&r.today.day===dateKey()&&JSON.stringify(r.today)!==JSON.stringify(PAR.today)){PAR.today=r.today;beat()}
 if(r.note&&r.note.id!==noteId){noteId=r.note.id;$('#notet').textContent=r.note.text;$('#note1').hidden=false;SITE.cover(true);tellBox('pause');tune([659,784,988],.14,.4);if(PAR.read)setTimeout(()=>talk(r.note.text),500)}
}
$('#note1 button').onclick=()=>{$('#note1').hidden=true;SITE.cover(false);tellBox('resume');pulse(noteId)};
setInterval(pulse,4000);
