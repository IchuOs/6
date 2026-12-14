/* AppStore buttons and Wallpapers */
const getBtn=a=>my.got.includes(a.id)&&!a.away?`<button class="get have" data-open="${a.id}">Open</button>`:PAR.ask?`<button class="get" data-ask="${a.id}"${my.asks.includes(a.id)?' disabled':''}>${my.asks.includes(a.id)?'Asked':'Ask'}</button>`:`<button class="get" data-get="${a.id}">Get</button>`;
const live=el=>el.isConnected&&app.classList.contains('on');


Object.assign(VIEW,{
 walls(){
  stage.innerHTML=`<div class="walls">${WALLS.map(w=>`<button aria-pressed="${w.id===my.wall}" data-w="${w.id}"><span class="thumb" style="background:${w.day}"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${w.svg}</svg></span><b>${w.n}</b></button>`).join('')}</div>`;
  stage.onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;wall(b.dataset.w);keep();stage.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));toast(`${b.textContent} is on your home screen`)};
 }
});
