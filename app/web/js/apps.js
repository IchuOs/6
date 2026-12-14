/* The home screen's apps and pages. */
APPS.push(
 {id:'store',n:'AppStore',cat:'IchuOs',a:'#ff5a4d',b:'#d3143f',art:'<rect x="12" y="38" width="76" height="52" rx="10" fill="#fff"/><path d="M74 38h4a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10h-4Z" fill="#d5dcf1"/><path d="M8 14H92L98 40a12 12 0 0 1-24 0a12 12 0 0 1-24 0a12 12 0 0 1-24 0a12 12 0 0 1-24 0Z" fill="#ffd23f"/><path d="M29 14H50V40a12 12 0 0 1-24 0ZM71 14H92L98 40a12 12 0 0 1-24 0Z" fill="#fff"/><path d="M50 52l5 10 11 1.500-8 8 2 11-10-5.500-10 5.500 2-11-8-8 11-1.500Z" fill="#f0343c"/>'},
 {id:'all',n:'All apps',cat:'',a:'#3a3560',b:'#1b1238',art:'<rect x="12" y="16" width="35" height="35" rx="11" fill="#f0343c"/><rect x="53" y="16" width="35" height="35" rx="11" fill="#ffd23f"/><rect x="12" y="57" width="35" height="35" rx="11" fill="#45cdcb"/><rect x="53" y="57" width="35" height="35" rx="11" fill="#fff"/><path d="M70.500 66v17M62 74.500h17" stroke="#f0343c" stroke-width="6" stroke-linecap="round"/>'},
 {id:'browser',n:'Browser',cat:'Play',a:'#3fb6ff',b:'#1560e8',art:'<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M50 8a42 42 0 0 1 0 84q36-42 0-84" fill="#d5dcf1"/><g fill="none" stroke="#1560e8" stroke-width="5"><circle cx="50" cy="50" r="39"/><ellipse cx="50" cy="50" rx="17" ry="39"/><path d="M13 38H87M13 62H87"/></g><path d="M54 50L96 66L77 74L69 93Z" fill="#ffd23f" stroke="#1b1238" stroke-width="5" stroke-linejoin="round"/>'},
 {id:'walls',n:'Wallpapers',cat:'IchuOs',a:'#ffc93d',b:'#f08a12',art:'<rect x="8" y="16" width="84" height="72" rx="15" fill="#fff"/><rect x="16" y="24" width="68" height="56" rx="9" fill="#45cdcb"/><circle cx="66" cy="40" r="9" fill="#ffd23f"/><path d="M16 66Q30 42 46 58T84 54V71a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9Z" fill="#f0343c"/><path d="M16 72Q44 58 84 72a9 9 0 0 1-9 8H25a9 9 0 0 1-9-8Z" fill="#a01440"/>'}
);
const find=id=>APPS.find(a=>a.id===id)||{id,n:'Parents',a:'#34276a',b:'#1b1238'};
const owned=()=>APPS.filter(a=>a.id!=='all'&&!a.away&&(!a.store||my.got.includes(a.id))&&(a.id!=='review'||dueNow().length));
const art=a=>`<i style="--a:${a.a};--b:${a.b}"><svg viewBox="0 0 100 100" aria-hidden="true">${a.art}</svg></i>`;
const icon=a=>`<button class="icon" data-open="${esc(a.id)}">${art(a)}<b>${esc(a.n)}</b></button>`;

/* Wallpaper */
function wall(id){
 const w=WALLS.find(x=>x.id===id)||WALLS[0];my.wall=w.id;
 root.setProperty('--day',w.day);root.setProperty('--dusk',w.dusk);root.setProperty('--night',w.night);
 $('#land').innerHTML=w.svg;$('#sunball').style.display=w.nosun?'none':'';$('#moon').style.display=w.nosun||w.id==='space'?'none':'';
}
wall(my.wall);

/* Home dock and the All apps page */
const pages=$('#pages');
function go(i){pages.scrollTo({left:i*pages.clientWidth,behavior:calm?'auto':'smooth'})}
pages.onscroll=()=>{const p=pages.scrollLeft/(pages.clientWidth||1);root.setProperty('--lib',p.toFixed(3));document.querySelectorAll('#dots button').forEach((b,i)=>b.setAttribute('aria-pressed',i===Math.round(p)))};
$('#dots').onclick=e=>{const b=e.target.closest('button');if(b)go([...b.parentNode.children].indexOf(b))};
/* Swiping. A finger pulls the pages by itself; a mouse is done here. Nothing is left of Home, so a swipe to the right opens All apps too. */
let pull=null,pulled=0,snapT;
const letGo=(dx,from)=>{const at=Math.round(from/(pages.clientWidth||1));go(Math.abs(dx)<60?at:at?dx>0?0:1:1)};
pages.addEventListener('pointerdown',e=>{pull=e.pointerType==='mouse'&&!e.button&&!e.target.closest('input')?{x:e.clientX,y:e.clientY,from:pages.scrollLeft,id:e.pointerId}:null});
pages.addEventListener('pointermove',e=>{
 if(!pull||e.pointerId!==pull.id)return;const dx=e.clientX-pull.x;
 if(!pull.on){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(e.clientY-pull.y))return;pull.on=true;clearTimeout(snapT);pages.style.scrollSnapType='none';pages.setPointerCapture(pull.id)}
 pages.scrollLeft=pull.from-dx;
});
const endPull=e=>{if(!pull||e.pointerId!==pull.id)return;if(pull.on){pulled=Date.now();letGo(e.type==='pointerup'?e.clientX-pull.x:0,pull.from);snapT=setTimeout(()=>pages.style.scrollSnapType='',700)}pull=null};
pages.addEventListener('pointerup',endPull);pages.addEventListener('pointercancel',endPull);
pages.addEventListener('click',e=>{if(Date.now()-pulled<300){e.stopPropagation();e.preventDefault()}},true);
pages.addEventListener('dragstart',e=>e.preventDefault());
/* By itself a finger must pull half the screen; a child's short swipe should be enough. */
let touch0=null;
pages.addEventListener('touchstart',e=>{const t=e.touches[0];touch0=e.touches.length===1&&!e.target.closest('input')?{x:t.clientX,y:t.clientY,from:pages.scrollLeft}:null},{passive:true});
pages.addEventListener('touchend',e=>{if(!touch0)return;const t=e.changedTouches[0],dx=t.clientX-touch0.x;if(Math.abs(dx)>=60&&Math.abs(dx)>Math.abs(t.clientY-touch0.y)*1.5)letGo(dx,touch0.from);touch0=null},{passive:true});
/* Like the App Library on an iPad: eight boxes of one size. A box shows its first apps; the small ones in the corner, or the name, open all of it. */
const KINDS=['Favorites','New','Learn','Programming','Play','Create','IchuOs'],shown=()=>owned().filter(a=>!PAR.hide.includes(a.id));
const mini=a=>`<button class="big3" data-open="${esc(a.id)}" aria-label="${esc(a.n)}" title="${esc(a.n)}">${art(a)}</button>`;
function inFolder(k){
 const l=shown();if(k==='New')return my.got.toReversed().map(id=>l.find(a=>a.id===id)).filter(Boolean).slice(0,4);if(k==='Favorites')return l.filter(a=>rated(a.id)>=4).sort((a,b)=>rated(b.id)-rated(a.id));if(k!=='Lately')return l.filter(a=>a.cat===k);
 const used=my.last.map(id=>l.find(a=>a.id===id)).filter(Boolean);return[...used,...l.filter(a=>a.cat!=='IchuOs'&&!used.includes(a))].slice(0,4);
}
function library(){
 const q=$('#find').value.trim().toLowerCase(),box=$('#groups');box.className=q?'flat':'';
 if(q)return box.innerHTML=shown().filter(a=>a.n.toLowerCase().includes(q)).map(icon).join('')||'<p class="none">No app has that name. Look in the AppStore!</p>';
 box.innerHTML=['Lately',...KINDS].map(k=>{const l=inFolder(k),more=l.length>4;
  return`<section class="fold"><div class="tile">${l.slice(0,more?3:4).map(mini).join('')||`<button class="plus1" data-open="store" aria-label="Get more apps"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`}${l.length&&l.length<4?'<span class="slot"></span>'.repeat(4-l.length):''}${more?`<button class="rest" data-folder="${k}" aria-label="All ${k} apps">${l.slice(3,7).map(art).join('')}</button>`:''}</div><button class="flab" data-folder="${k}">${k}</button></section>`}).join('');
}
const folder=$('#folder');let opener=null;
function openFolder(k,b){
 const l=inFolder(k);opener=b;folder.setAttribute('aria-label',k);folder.innerHTML=`<h2>${k}</h2><div class="sheet1"><div class="in1">${l.map(icon).join('')}</div></div>`;
 folder.hidden=false;folder.focus({preventScroll:true});
}
function shutFolder(){if(folder.hidden)return;folder.hidden=true;folder.innerHTML='';opener?.isConnected&&opener.focus({preventScroll:true})}
$('#groups').addEventListener('click',e=>{const b=e.target.closest('[data-folder]');if(b)openFolder(b.dataset.folder,b)});
folder.onclick=e=>{if(!e.target.closest('.sheet1'))shutFolder()};
$('#find').oninput=library;

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-open]');if(!b)return;
 if(!b.dataset.open)return;if(b.dataset.open==='all')go(1);else{open(b.dataset.open,b);if(cur)shutFolder()}
});
document.addEventListener('pointermove',e=>{
 const b=!calm&&e.pointerType==='mouse'&&e.target.closest?.('.icon');if(!b)return;
 const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*34+'deg');b.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*26+'deg');
 b.onpointerleave=()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')};
});
addEventListener('resize',()=>{app.style.setProperty('--x','50%');app.style.setProperty('--y','50%');if(pages.scrollLeft>40)pages.scrollLeft=pages.clientWidth});
addEventListener('keydown',e=>{
 if(app.classList.contains('on'))return onkey?.(e);
 if(e.target.matches('input'))return;
 if(!folder.hidden){if(e.key==='Escape')shutFolder();return}
 if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(0);
});
