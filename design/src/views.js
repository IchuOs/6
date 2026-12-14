/* AppStore, Wallpapers, and the five new apps */
const getBtn=a=>my.got.includes(a.id)?`<button class="get have" data-open="${a.id}">Open</button>`:PAR.ask?`<button class="get" data-ask="${a.id}"${asks.includes(a.id)?' disabled':''}>${asks.includes(a.id)?'Asked':'Ask'}</button>`:`<button class="get" data-get="${a.id}">Get</button>`;
let audio;
const note=(hz,len=.6)=>{if(!PAR.snd)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4*PAR.vol/100,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)}catch{}};
const live=el=>el.isConnected&&app.classList.contains('on');
const pairs=src=>src.split('\n').map(l=>{const i=l.lastIndexOf('=');return i<0?[]:[l.slice(0,i).trim(),l.slice(i+1).trim()]}).filter(p=>p[0]&&p[1]);

Object.assign(VIEW,{
 store(){
  const list=APPS.filter(a=>a.store),top=find('pop');
  stage.innerHTML=`<div class="shop">
   <section class="feature" style="--a:${top.a};--b:${top.b}"><div><h3>${top.n}</h3><p>${top.d}</p>${getBtn(top)}</div><svg viewBox="-14 -14 128 114" aria-hidden="true">${top.art}</svg></section>
   <section class="make"><i class="mark"><svg viewBox="0 0 200 200" aria-hidden="true">${LOGO}</svg></i><div><h3>IchuOs</h3><p>New apps land here, ready to play.</p></div></section>
   ${list.filter(a=>a!==top).map(a=>`<article>${art(a)}<div><h3>${a.n}</h3><p>${a.d}</p></div>${getBtn(a)}</article>`).join('')}</div>`;
  stage.onclick=e=>{
   const q=e.target.closest('[data-ask]');if(q){asks.push(q.dataset.ask);q.disabled=true;q.textContent='Asked';return toast('Your grown-up will see it in Parents')}
   const b=e.target.closest('[data-get]');if(!b||b.disabled)return;
   const a=find(b.dataset.get);b.disabled=true;b.classList.add('load');b.textContent='Loading';
   setTimeout(()=>{if(!my.got.includes(a.id))my.got.push(a.id);keep();library();toast(`${a.n} is in your apps`);if(b.isConnected){burst(b,12);b.outerHTML=getBtn(a)}},calm?0:1100);
  };
 },
 walls(){
  stage.innerHTML=`<div class="walls">${WALLS.map(w=>`<button aria-pressed="${w.id===my.wall}" data-w="${w.id}"><span class="thumb" style="background:${w.day}"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${w.svg}</svg></span><b>${w.n}</b></button>`).join('')}</div>`;
  stage.onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;wall(b.dataset.w);keep();stage.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));toast(`${b.textContent} is on your home screen`)};
 },
 made(m){
  if(m.kind==='code'){
   const x=document.createElement('iframe');x.title=m.n;x.setAttribute('sandbox','allow-scripts');x.srcdoc=m.src;
   stage.innerHTML='<div class="box"></div>';stage.firstElementChild.append(x);return;
  }
  const all=pairs(m.src),[q,a]=all[stars%all.length],other=mix([...new Set(all.map(p=>p[1]))].filter(x=>x!==a)).slice(0,2);
  stage.innerHTML=`<div class="two"><div class="card quiz"><svg viewBox="-4 -4 108 108" aria-hidden="true">${PIC[m.pic]}</svg><p class="num">${esc(q)}</p></div><div class="keys">${mix([a,...other]).map(v=>`<button class="key words">${esc(v)}</button>`).join('')}</div></div>`;
  asking=[q,q];
  choices(stage.querySelector('.keys'),a,()=>VIEW.made(m));
 },
 piano(){
  const K=[['C',261.6,'#f0343c'],['D',293.7,'#f5821f'],['E',329.6,'#ffd23f'],['F',349.2,'#3fd08a'],['G',392,'#0aa5b5'],['A',440,'#2f7de1'],['B',493.9,'#8a4fd0'],['C',523.3,'#ff7aa8']];
  stage.innerHTML=`<div class="piano"><div>${K.map(([n,,c],i)=>`<button style="--c:${c}" aria-label="${n}, key ${i+1}"><span>${n}</span></button>`).join('')}</div><button class="get have" id="song">Show me Twinkle Twinkle</button></div>`;
  const k=[...stage.querySelectorAll('.piano>div button')],hit=i=>{note(K[i][1]);k[i].classList.add('hit');setTimeout(()=>k[i].classList.remove('hit'),220)};
  k.forEach((b,i)=>{b.onpointerdown=()=>hit(i);b.onclick=e=>{if(!e.detail)hit(i)}});
  onkey=e=>{const i=+e.key-1;if(k[i]&&!e.repeat)hit(i)};
  $('#song').onclick=e=>{const b=e.currentTarget;b.disabled=true;const S=[0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0];S.forEach((n,i)=>setTimeout(()=>{if(!live(b))return;if(n>=0)hit(n);if(i===S.length-1)b.disabled=false},i*420))};
 },
 memory(){
  const deck=mix(['rocket','star','moon','fish','heart','flower'].flatMap(p=>[p,p]));let up=[],found=0;
  stage.innerHTML=`<div class="memo">${deck.map((p,i)=>`<button data-i="${i}" aria-label="Card ${i+1}"><svg viewBox="-12 -12 124 124" aria-hidden="true">${PIC[p]}</svg></button>`).join('')}</div>`;
  stage.onclick=e=>{
   const b=e.target.closest('.memo button');if(!b||b.classList.contains('up')||up.length===2)return;
   b.classList.add('up');b.setAttribute('aria-label',deck[b.dataset.i]);up.push(b);if(up.length<2)return;
   const[x,y]=up;
   if(deck[x.dataset.i]===deck[y.dataset.i]){up=[];found++;x.classList.add('ok');y.classList.add('ok');if(found===6)win(y,VIEW.memory);else burst(y,8)}
   else setTimeout(()=>{for(const c of up){c.classList.remove('up');c.setAttribute('aria-label',`Card ${+c.dataset.i+1}`)}up=[]},850);
  };
 },
 pop(){
  const spots=mix([[10,14],[30,6],[50,16],[70,5],[90,15],[18,54],[40,50],[62,56],[84,52]]),c=['#f0343c','#ffd23f','#3fd08a','#ff7aa8','#8a4fd0'];let want=1,slip=null;
  stage.innerHTML=`<div class="pop"><h2 class="ask">Pop number <span>1</span></h2><div>${spots.map(([x,y],i)=>`<button data-n="${i+1}" style="left:${x}%;top:${y}%;--c:${c[i%5]};animation-delay:-${i*.7}s" aria-label="Balloon ${i+1}"><svg viewBox="0 0 80 120" aria-hidden="true"><path d="M40 92Q30 106 42 119" stroke="#fff" stroke-width="3" fill="none"/><path d="M4 42C4 18 20 4 40 4s36 14 36 38-22 46-36 46S4 66 4 42Z" fill="${c[i%5]}"/><path d="M54 7Q76 17 76 42T40 88Q70 60 54 7Z" fill="#1b1238" opacity=".2"/><path d="M33 94l7-9 7 9Z" fill="${c[i%5]}"/><path d="M16 36q3-14 15-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/></svg><b>${i+1}</b></button>`).join('')}</div></div>`;
  stage.onclick=e=>{
   const b=e.target.closest('.pop button');if(!b)return;
   if(+b.dataset.n!==want){slip??=[`What comes after ${want-1}?`,b.dataset.n,String(want)];b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}
   note(300+want*55,.2);want++;b.style.visibility='hidden';
   if(want>9){record('Counting from 1 to 9',!slip,slip);stage.querySelector('h2').textContent='All popped!';win(b,VIEW.pop)}else{burst(b,8);stage.querySelector('h2 span').textContent=want}
  };
 },
 doodle(){
  const T=['#1b1238','#f0343c','#f5821f','#ffd23f','#3fb96b','#1c5fe0','#8a4fd0','#ff8fb7'];let c=T[1],on=false;
  stage.innerHTML=`<div class="paint"><div class="card"><canvas aria-label="Drawing page" role="img"></canvas></div><div class="tins">${T.map(x=>`<button aria-label="Marker ${x}" class="${x===c?'on':''}" style="--c:${x}" data-c="${x}"></button>`).join('')}<button class="wipe" aria-label="New page">New</button></div></div>`;
  const v=stage.querySelector('canvas'),g=v.getContext('2d'),fit=()=>{const r=v.getBoundingClientRect();v.width=r.width*2;v.height=r.height*2;g.scale(2,2);g.lineCap=g.lineJoin='round';g.lineWidth=14};fit();
  const at=e=>{const r=v.getBoundingClientRect();return[e.clientX-r.x,e.clientY-r.y]};
  v.onpointerdown=e=>{on=true;v.setPointerCapture(e.pointerId);g.strokeStyle=c;g.beginPath();g.moveTo(...at(e));g.lineTo(...at(e));g.stroke()};
  v.onpointermove=e=>{if(on){g.lineTo(...at(e));g.stroke()}};v.onpointerup=v.onpointercancel=()=>{on=false};
  stage.onclick=e=>{const b=e.target.closest('.tins button');if(!b)return;if(!b.dataset.c)return g.clearRect(0,0,v.width,v.height);c=b.dataset.c;stage.querySelectorAll('.tins button').forEach(x=>x.classList.toggle('on',x===b))};
 },
 maze(){
  const W=9,H=6,open4=Array.from({length:W*H},()=>new Set()),seen=new Set([0]),st=[0],D={ArrowRight:1,ArrowLeft:-1,ArrowDown:W,ArrowUp:-W};
  const near=p=>Object.values(D).map(d=>[d,p+d]).filter(([d,q])=>q>=0&&q<W*H&&!(d===1&&p%W===W-1)&&!(d===-1&&p%W===0));
  while(st.length){const p=st.at(-1),n=near(p).filter(([,q])=>!seen.has(q));if(!n.length){st.pop();continue}const[,q]=n[R(n.length)];open4[p].add(q);open4[q].add(p);seen.add(q);st.push(q)}
  let me=0,done=false;const path=[0],end=W*H-1,xy=p=>[p%W*20+10,(p/W|0)*20+10];
  let w='';for(let p=0;p<W*H;p++){const[x,y]=xy(p);if(p%W<W-1&&!open4[p].has(p+1))w+=`M${x+10} ${y-10}v20`;if(p<W*(H-1)&&!open4[p].has(p+W))w+=`M${x-10} ${y+10}h20`}
  const[ex,ey]=xy(end);
  stage.innerHTML=`<div class="maze"><svg viewBox="-4 -4 ${W*20+8} ${H*20+8}" role="img" aria-label="Maze. Use the arrow keys to move the robot to the star."><rect x="-1" y="-1" width="${W*20+2}" height="${H*20+2}" rx="5" fill="#fff" stroke="#1b1238" stroke-width="3"/><polyline id="trail" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${w}" stroke="#4b5bd6" stroke-width="3" stroke-linecap="round"/><g transform="translate(${ex-8} ${ey-8}) scale(.16)">${PIC.star}</g><g id="bot" class="slide"><g transform="translate(-9 -10) scale(.18)"><path d="M50 30V8" stroke="#f0343c" stroke-width="9"/><circle cx="50" cy="6" r="11" fill="#f0343c"/>${face.replace('fill="#fff"/>','fill="#f0343c"/>')}</g></g></svg><div class="arrows">${[['ArrowUp','M12 4l8 10H4Z','Up'],['ArrowLeft','M4 12l10-8v16Z','Left'],['ArrowDown','M12 20L4 10h16Z','Down'],['ArrowRight','M20 12L10 20V4Z','Right']].map(([k,d,n])=>`<button data-k="${k}" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>`).join('')}</div></div>`;
  const draw=()=>{const[x,y]=xy(me);$('#bot').setAttribute('style',`transform:translate(${x}px,${y}px)`);$('#trail').setAttribute('points',path.map(p=>xy(p).join()).join(' '))};draw();
  const step=k=>{const q=me+D[k];if(done||!D[k]||!open4[me].has(q))return;me=q;if(path.at(-2)===q)path.pop();else path.push(q);draw();if(me===end){done=true;win($('#bot'),VIEW.maze)}};
  onkey=e=>{if(D[e.key]){e.preventDefault();step(e.key)}};
  stage.onclick=e=>{const b=e.target.closest('[data-k]');if(b)step(b.dataset.k)};
 }
});
