/* The "Up next" card on the home screen, and the AppStore. */
$('.play').insertAdjacentHTML('afterend','<button class="next" id="next"></button>');
/* Suggests the parent's goal, or the weakest skill when there is none. */
function upNext(){
 const weak=subjects().map(subject).flatMap(s=>s.skills.filter(k=>k[2]>=3).map(k=>[s.a.id,k[0],k[1]/k[2]])).filter(([id])=>!PAR.hide.includes(id)).sort((a,b)=>a[2]-b[2])[0];
 const [id,skill]=goal()?PAR.focus.split('|'):(weak||(s=>[s?.id,s?.skills[0]])(subjects().find(a=>a.id==='c-math')||subjects()[0])),a=find(id),b=$('#next');b.hidden=!id;if(!id)return;
 b.dataset.open=id;b.innerHTML=`${art(a)}<span><small>Up next</small><b>${esc(a.n)}</b><em>${esc(skill)}</em></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
}
const applyBefore=applyPar;applyPar=()=>{applyBefore();upNext()};

let shelf='All';
Object.assign(VIEW,{
 store(){
  const all=APPS.filter(a=>a.store),cats=['All',...['Learn','Play','Create'].filter(c=>all.some(a=>a.cat===c))];if(!cats.includes(shelf))shelf='All';
  const list=all.filter(a=>shelf==='All'||a.cat===shelf),top=all.find(a=>!my.got.includes(a.id))||all[0];
  stage.innerHTML=`<div class="front">
   <section class="lead" style="--a:${top.a};--b:${top.b}"><div><small>${top.cat}</small><h3>${top.n}</h3><p>${top.d}</p>${getBtn(top)}</div><svg viewBox="0 0 100 100" aria-hidden="true">${top.art}</svg></section>
   <div class="bar2">${seg('shelf',cats.map(c=>[c,c]),shelf,'Shelf')}<span>${list.length} ${list.length===1?'app':'apps'}</span></div>
   <div class="cards">${list.map(a=>`<article><div class="cover" style="--a:${a.a};--b:${a.b}"><svg viewBox="0 0 100 100" aria-hidden="true">${a.art}</svg></div><div class="inf"><h4>${a.n}</h4><p>${a.d}</p></div><div class="ft"><span>${a.cat}</span>${getBtn(a)}</div></article>`).join('')}</div></div>`;
  stage.onclick=e=>{
   const t=e.target.closest('[data-shelf]');if(t){const y=stage.scrollTop;shelf=t.dataset.shelf;VIEW.store();stage.scrollTop=y;return stage.querySelector(`[data-shelf="${shelf}"]`).focus({preventScroll:true})}
   const q=e.target.closest('[data-ask]');if(q){my.asks.push(q.dataset.ask);keep();VIEW.store();return toast('Your grown-up will see it in Parents')}
   const b=e.target.closest('[data-get]');if(!b||b.disabled)return;
   const a=find(b.dataset.get);b.disabled=true;b.classList.add('load');b.textContent='Getting it';
   Promise.all([bring(a),new Promise(r=>setTimeout(r,calm?0:900))]).then(([ok])=>{if(ok){if(!my.got.includes(a.id))my.got.push(a.id);keep();library();toast(`${a.n} is in your apps`)}if(b.isConnected){if(ok)burst(b,12);b.outerHTML=getBtn(find(a.id))}});
  };
 }
});
