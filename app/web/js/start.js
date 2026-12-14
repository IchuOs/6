/* First start, then the home screen. */
for(const m of document.querySelectorAll('.mark svg'))m.innerHTML=LOGO;
const boot=$('#boot'),hello=()=>{boot.classList.remove('start');void boot.offsetWidth;boot.classList.add('start');setTimeout(()=>boot.classList.remove('start'),2900)};
$('#home1').onclick=()=>pages.scrollLeft>40?go(0):hello();
prune();applyPar();upNext();
/* On the very first start, asks for the child's name and a PIN. Until then nothing else opens. */
VIEW.setup=()=>{
 const w=WALLS.find(x=>x.id===my.wall);
 stage.innerHTML=`<div class="gate"><div class="view" style="background:${w.day}" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${w.svg}</svg></div><form class="entry"><i class="mark"><svg viewBox="0 0 200 200" aria-hidden="true">${LOGO}</svg></i><h3>Welcome to IchuOs</h3><p>Who is going to play here?</p><div class="code who"><input id="kname" maxlength="14" autocomplete="off" aria-label="Your child’s name" placeholder="Your child’s name"></div><button class="get next1">Next</button></form></div>`;
 const name=$('#kname');setTimeout(()=>{if(name.isConnected)name.focus()},300);
 stage.onsubmit=e=>{
  e.preventDefault();const n=name.value.trim();if(!n)return name.focus();hideBoard();
  newPin(async pin=>{
   const r=await api('setup',{name:n,pin});if(r.status===409){location.reload();return null}if(r.status!==200)throw 0;
   ready=true;PAR.name=n;applyPar();keep();
   setTimeout(()=>{cur='done';close();toast(`Hello, ${n}!`)},500);return null;
  });
 };
};
if(ready)hello();else open('setup');
beat();setInterval(beat,1000);setInterval(tick,5000);
