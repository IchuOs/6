/* First start, then the home screen. */
sent.kid=JSON.stringify(my); // what the files above filled in is not something the child did
for(const m of document.querySelectorAll('.mark svg'))m.innerHTML=LOGO;
$('#home1').onclick=()=>pages.scrollLeft>40?go(0):helloAll();
prune();applyPar();upNext();
/* A new laptop does not know where it is, so its clock is off until somebody tells it. */
async function zonePage(pin,done){
 await api('unlock',{pin});const z=(await api('zone').catch(()=>({}))).zones||[];if(!z.length)return done();
 const at=z=>{try{return new Date().toLocaleTimeString('en-US',{timeZone:z,hour:'numeric',minute:'2-digit'})}catch{return''}},city=x=>x.split('/').at(-1).replace(/_/g,' '),BIG='New_York Chicago Denver Phoenix Los_Angeles Anchorage Honolulu Toronto Vancouver Mexico_City Bogota Sao_Paulo London Paris Berlin Madrid Rome Lagos Johannesburg Dubai Kolkata Singapore Shanghai Tokyo Sydney Auckland'.split(' ');
 const list=q=>(q?z.filter(x=>x.toLowerCase().replace(/_/g,' ').includes(q)).slice(0,24):BIG.map(b=>z.find(x=>x.endsWith('/'+b))).filter(Boolean)).map(x=>`<button type="button" data-z="${esc(x)}"><b>${esc(city(x))}</b><span>${at(x)}</span></button>`).join('')||'<p>No such city here. Try a bigger one nearby.</p>';
 stage.innerHTML=`<div class="zp"><h3>Where are you?</h3><p>Pick a big city with the same time as yours, so the clock is right.</p><input id="zfind" type="search" placeholder="Find another city" aria-label="Find another city" autocomplete="off"><div class="zl">${list('')}</div><button class="pill" data-no>Later</button></div>`;
 $('#zfind').oninput=e=>{$('.zl').innerHTML=list(e.target.value.trim().toLowerCase())};
 stage.onsubmit=null;stage.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z){b.disabled=true;await api('zone',{zone:b.dataset.z})}await api('lock');location.reload()};
}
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
   const done=()=>{cur='done';close();helloAll()};
   if(LAP){await flush();setTimeout(()=>zonePage(pin,done),400)}else setTimeout(done,500);return null;
  });
 };
};
if(ready)helloAll();else open(given.live?'install':'setup');
beat();setInterval(beat,1000);setInterval(tick,5000);
