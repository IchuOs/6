/* Read Together and Reading Coach: books whose words light up, a grown-up's recorded voice, and a listener that helps with a stuck word. */
const BOOKS=[
 {id:'b1',l:1,t:'The Red Hat',p:[['I see a hat.','hat'],['It is a red hat.','hat'],['The cat has the hat.','cat'],['The dog has the hat.','dog'],['The pig sat on the hat!','pig'],['Now it is a flat hat.','hat']]},
 {id:'b2',l:1,t:'Up, Up, Up',p:[['The sun is up.','sun'],['The kite is up.','kite'],['The moon is up.','moon'],['The star is up.','star'],['The rocket can go up, up, up!','rocket'],['I go up to bed.','bed']]},
 {id:'b3',l:1,t:'Who Is in the Box?',p:[['Look at the big box.','box'],['Is it a duck? No.','duck'],['Is it a frog? No.','frog'],['Is it a fox? No.','fox'],['Tap, tap, tap!','box'],['It is a little chick!','chick']]},
 {id:'b4',l:2,t:'Snail Is Slow',p:[['Snail wants to go to the shop.','snail'],['A car goes by. It is fast.','car'],['Dog runs by. He is fast, too.','dog'],['Snail is slow, but she does not stop.','snail'],['She sees a flower. She sees a bee.','flower'],['Dog did not see the flower at all.','dog'],['Snail gets to the shop just in time for cake.','cake']]},
 {id:'b5',l:2,t:'Panda’s Big Tower',p:[['Panda has a lot of boxes.','panda'],['He puts one box on top of the next.','box'],['Crash! The boxes fall down.','box'],['Panda is sad. Then he looks again.','panda'],['The small box was under the big one!','box'],['This time he puts the big box first.','box'],['The tower is as tall as a tree.','tree']]},
 {id:'b6',l:2,t:'The Lost Ball',p:[['Fox had a new ball.','ball'],['It went over the house.','house'],['Was it in the tree? It was not.','tree'],['Was it by the rock? It was not.','rock'],['Fox sat down and began to think.','fox'],['A ball rolls down. What is down the hill?','ball'],['There it was, next to a happy frog.','frog']]},
 {id:'b7',l:3,t:'The Robot Who Said Yes',p:[['Robot always said yes.','robot'],['Can you fly? Yes, said Robot. But he could not.','kite'],['Can you swim? Yes, said Robot. He got very wet.','boat'],['Monkey laughed, but she was kind.','monkey'],['You can say: I do not know, said Monkey.','monkey'],['Robot tried it. It felt good!','robot'],['Then they found out the answer together.','book']]},
 {id:'b8',l:3,t:'A Seed in the Rain',p:[['A small seed fell from a tall tree.','leaf'],['The wind took it far, far away.','cloud'],['It came down in the dark ground and slept.','moon'],['Then the rain came. Drip, drop, drip!','cloud'],['The seed woke up and grew one green leaf.','leaf'],['The sun helped, and so did the bees.','bee'],['Many years later there was a tall tree, and it had a small seed.','tree']]}];
APPS.push({id:'books',n:'Read Together',cat:'Learn',skills:[],store:1,d:'Picture books that read to you. A grown-up can record the voice.',a:'#45cdcb',b:'#07879b',art:'<path d="M50 26Q32 12 8 20V80Q32 72 50 86Z" fill="#fff"/><path d="M50 26Q68 12 92 20V80Q68 72 50 86Z" fill="#ffd23f"/><path d="M80 18Q88 18 92 20V80Q86 78 78 78Q90 50 80 18Z" fill="#f2b600"/><path d="M18 36q12-2 22 4M18 50q12-2 22 4M60 40q10-6 20-5M60 54q10-6 20-5" stroke="#1b1238" stroke-width="5" stroke-linecap="round" fill="none"/>'},
 {id:'coach',n:'Reading Coach',cat:'Learn',skills:['Reading aloud'],store:1,d:'Read aloud, and get a little help when a word is hard.',a:'#4fdc9b',b:'#0e9c6c',art:'<rect x="36" y="8" width="28" height="48" rx="14" fill="#fff"/><path d="M52 8a14 14 0 0 1 12 14v20a14 14 0 0 1-14 14q14-20 2-48" fill="#d5dcf1"/><path d="M24 44a26 26 0 0 0 52 0M50 70v16M34 88h32" stroke="#ffd23f" stroke-width="8" fill="none" stroke-linecap="round"/>'});
const shelfOf=()=>[...given.library.filter(x=>x.kind==='story').map(asBook),...my.tales.map(asBook),...BOOKS];
const coverOf=b=>`<button class="bk1" data-b="${esc(b.id)}" style="--c:${HUES[[...b.id].reduce((a,c)=>a+c.charCodeAt(0),0)%6]}">${picOf(b.p[0][1])}<b>${esc(b.t)}</b>${b.l?`<small>${['','Easy','Medium','Harder'][b.l]}</small>`:'<small>My story</small>'}${my.read?.[b.id]?`<i aria-label="Read ${my.read[b.id]} times">${'★'.repeat(Math.min(3,my.read[b.id]))}</i>`:''}</button>`;
const shelfView=(say,go)=>{$('#score').style.display='none';stage.innerHTML=`<div class="shelf1">${shelfOf().map(coverOf).join('')}</div>`;tell(say);stage.onclick=e=>{const b=e.target.closest('[data-b]');if(b)go(shelfOf().find(x=>x.id===b.dataset.b))}};
VIEW.books=()=>shelfView('Which book shall we read?',b=>readBook(b,()=>VIEW.books()));
VIEW.coach=()=>shelfView('Which book do you want to read to me?',b=>coachBook(b,()=>VIEW.coach()));

/* Sound and pictures made here stay on this device, in the browser's own storage. */
const DISK=(()=>{let d;const db=()=>d??=new Promise((r,j)=>{const q=indexedDB.open('ichuos',1);q.onupgradeneeded=()=>q.result.createObjectStore('things');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}),run=(m,f)=>db().then(x=>new Promise((r,j)=>{const t=x.transaction('things',m),q=f(t.objectStore('things'));t.oncomplete=()=>r(q.result);t.onerror=()=>j(t.error)}));return{get:k=>run('readonly',s=>s.get(k)),set:(k,v)=>run('readwrite',s=>s.put(v,k)),del:k=>run('readwrite',s=>s.delete(k)),keys:()=>run('readonly',s=>s.getAllKeys())}})();
/* Microphone or camera, only when the parent has switched it on. Says what to do when it is off. */
async function device(what){
 const on=what==='audio'?PAR.mic:PAR.cam,n=what==='audio'?'microphone':'camera';
 if(!on){tell(`The ${n} is off. A grown-up can switch it on in Parents, Settings.`);toast(`The ${n} is off. Switch it on in Parents, Settings.`);return null}
 try{return await navigator.mediaDevices.getUserMedia(what==='audio'?{audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}}:{video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}})}catch(e){toast(e.name==='NotFoundError'?`There is no ${n} here.`:`The ${n} did not start.`);return null}
}
const endStream=s=>s?.getTracks().forEach(t=>t.stop());

const pageOf=(b,i,extra='')=>`<div class="reader"><div class="pane rp"><div class="rpic">${picOf(b.p[i][1])}</div><p class="rt">${b.p[i][0].split(' ').map((w,k)=>`<button data-w="${k}">${esc(w)}</button>`).join(' ')}</p></div><div class="rbar"><button class="round2" data-r="prev" aria-label="Page before"${i?'':' disabled'}>${line('M15 5l-7 7 7 7')}</button>${extra}<span>${i+1} of ${b.p.length}</span><button class="round2" data-r="next" aria-label="Next page">${line(i===b.p.length-1?'M5 12.500l4.500 4.500L19 7.500':'M9 5l7 7-7 7')}</button></div></div>`;
const bare=w=>w.replace(/[^\p{L}\p{N}’'-]/gu,'');
let reading=0;
/* more: an extra button under the last page, used by Story Star. */
function readBook(b,back,more){
 let i=0,rec=null,player=null;const me=++reading,here=()=>me===reading&&live(stage)&&stage.querySelector('.reader');
 const words=()=>[...stage.querySelectorAll('[data-w]')],light=k=>words().forEach((w,j)=>w.classList.toggle('lit',j===k)),key=()=>`voice ${b.id} ${i} ${b.p[i][0].length}`;
 const stop=()=>{speechSynthesis.cancel();player?.pause();player=null;light(-1)};
 async function voice1(){
  stop();const t=b.p[i][0],mine=await DISK.get(key()).catch(()=>null);if(!here())return;
  const ws=t.split(' '),at=[];ws.reduce((n,w)=>(at.push(n),n+w.length+1),0);
  if(mine){const u=URL.createObjectURL(mine),a=player=new Audio(u);a.volume=loud();const n=t.length;a.ontimeupdate=()=>{const d=isFinite(a.duration)?a.duration:a._len||n*.07,c=a.currentTime/d*n;light(at.filter(x=>x<=c).length-1)};a.onended=()=>{light(-1);URL.revokeObjectURL(u)};return a.play().catch(()=>{})}
  /* The computer's voice says where it is. Voices that do not are followed by the length of the words. */
  const v=voice();if(!v)return;const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.75;u.volume=loud();let told=false,timer;
  u.onstart=()=>{const s=performance.now();light(0);timer=setInterval(()=>{if(told||!here())return clearInterval(timer);const c=(performance.now()-s)/95;light(Math.min(ws.length-1,at.filter(x=>x<=c).length-1))},60)};
  u.onboundary=e=>{if(e.name!=='word')return;told=true;light(at.filter(x=>x<=e.charIndex).length-1)};u.onend=()=>{clearInterval(timer);if(here())light(-1)};speechSynthesis.cancel();speechSynthesis.speak(u);
 }
 async function draw(){
  const has=await DISK.get(key()).catch(()=>null);if(me!==reading||cur==null)return;
  stage.innerHTML=pageOf(b,i,`<button class="get" data-r="say">Read to me</button><button class="get have" data-r="rec">${has?'New recording':'Record my voice'}</button>${has?'<button class="get have" data-r="del">Delete it</button>':''}${more&&i===b.p.length-1?`<button class="get more1">${more.label}</button>`:''}`);
  hush();if(PAR.read)voice1();
 }
 async function record1(btn){
  if(rec){rec.stop();return}stop();const s=await device('audio');if(!s||!here())return endStream(s);const parts=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>parts.push(e.data);
  rec.onstop=async()=>{endStream(s);rec=null;await DISK.set(key(),new Blob(parts,{type:parts[0]?.type})).catch(()=>toast('There is no room to keep it.'));if(here()){await draw()}};rec.start();btn.textContent='Stop';btn.classList.add('rec');toast('Read the page aloud, then press Stop');setTimeout(()=>rec?.state==='recording'&&rec.stop(),45000);
 }
 const leave=()=>{stop();if(rec)rec.stop();reading++};
 stage.onclick=async e=>{
  const x=e.target.closest('button');if(!x||me!==reading)return;
  if(x.classList.contains('more1')){x.disabled=true;return more.go()}
  if(x.dataset.w)return stop(),talk(bare(x.textContent)),light(+x.dataset.w);
  const r=x.dataset.r;if(r==='say')voice1();else if(r==='rec')record1(x);else if(r==='del'){await DISK.del(key());draw()}
  else if(r==='prev'){i--;draw()}else if(r==='next'){if(i<b.p.length-1){i++;draw()}else{leave();(my.read??={})[b.id]=(my.read[b.id]||0)+1;keep();win0(x,back)}}
 };
 draw();const clean1=()=>{if(me===reading&&cur!==null&&here())return setTimeout(clean1,700);stop();if(rec)rec.stop()};setTimeout(clean1,1500);
}

/* ---- Reading Coach ---- */
function coachBook(b,back){
 let i=0,at=0,s=null,ctx,node,queue=[],sending=false,last=0,helped=new Set,on=false,from=0;const me=++reading,here=()=>me===reading&&live(stage)&&stage.querySelector('.reader');
 const W=()=>b.p[i][0].split(' '),els=()=>[...stage.querySelectorAll('[data-w]')],paint=()=>els().forEach((w,k)=>{w.classList.toggle('read',k<at);w.classList.toggle('lit',on&&k===at)});
 const status=t=>{const x=$('.hear');if(x)x.textContent=t};
 const begin=async()=>{from=at;queue=[];await api('hear',{start:W().slice(at).join(' ')});last=Date.now()};
 async function listen(){
  if(on)return quiet();speechSynthesis.cancel();s=await device('audio');if(!s)return;if(!here())return endStream(s);
  if(!given.ear){endStream(s);return toast('The listener is not installed here.')}
  ctx=new AudioContext({sampleRate:16000});await ctx.audioWorklet.addModule('js/ear-worklet.js').catch(()=>{});if(!here())return quiet();
  node=new AudioWorkletNode(ctx,'ear');ctx.createMediaStreamSource(s).connect(node);on=true;await begin();node.port.onmessage=e=>{if(on){queue.push(e.data);pump()}};$('[data-r=ear]').textContent='Stop listening';$('[data-r=ear]').classList.add('rec');status('I am listening. Read to me!');paint();
 }
 function quiet(){on=false;endStream(s);s=null;node?.disconnect();node=null;ctx?.close().catch(()=>{});ctx=null;api('hear',{stop:1}).catch(()=>{});const x=$('[data-r=ear]');if(x){x.textContent='I read to you';x.classList.remove('rec')}status('');paint()}
 async function pump(){
  if(sending||!on||!queue.length)return;if(speechSynthesis.speaking){queue=[];return}sending=true;const a=queue.splice(0),n=a.reduce((t,x)=>t+x.byteLength,0),u=new Uint8Array(n);let o=0;for(const x of a){u.set(new Uint8Array(x),o);o+=x.byteLength}let t='';for(let k=0;k<n;k+=8192)t+=String.fromCharCode(...u.subarray(k,k+8192));
  const r=await api('hear',{sound:btoa(t)}).catch(()=>null);sending=false;if(!on||!here())return;
  if(r?.status===200&&from+r.at>at){at=from+r.at;last=Date.now();note(500+at*25,.08);paint();if(at>=W().length)return pageDone()}
  else if(Date.now()-last>5500)help();
 }
 /* Stuck: says the word, kindly, and listens again from there. */
 function help(){const w=bare(W()[at]);if(helped.has(i+' '+at)){at++;paint();if(at>=W().length)return pageDone()}else helped.add(i+' '+at);status(`This word is “${w}”. Say it with me.`);talk(w);last=Date.now()+1500;setTimeout(()=>{if(on)begin()},900)}
 async function pageDone(){on=false;status('Lovely reading!');record('Reading aloud',![...helped].some(k=>k.startsWith(i+' ')),[b.p[i][0].slice(0,60),'Needed help with a word','Read it alone']);win0($('.rt'),()=>{});await new Promise(r=>setTimeout(r,1500));quiet();if(!here())return;if(i<b.p.length-1){i++;at=0;draw();listen()}else{reading++;(my.read??={})[b.id]=(my.read[b.id]||0)+1;keep();back()}}
 function draw(){$('#score').style.display='';stage.innerHTML=pageOf(b,i,'<button class="get" data-r="ear">I read to you</button><button class="get have" data-r="say">Help me</button>').replace('<div class="rbar">','<p class="hear" role="status"></p><div class="rbar">');hush();paint()}
 stage.onclick=e=>{const x=e.target.closest('button');if(!x||me!==reading)return;if(x.dataset.w)return talk(bare(x.textContent));const r=x.dataset.r;if(r==='ear')listen();else if(r==='say'){if(on)help();else talk(b.p[i][0])}else{if(on)quiet();if(r==='prev')i--;else if(i<b.p.length-1)i++;else{reading++;return back()}at=0;draw()}};
 draw();tell('Press the button, and read the page to me.');const watch=()=>{if(here())return setTimeout(watch,600);if(on||s)quiet()};setTimeout(watch,1000);
}
