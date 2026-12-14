/* More pictures for icons, memory cards and custom apps */
Object.assign(PIC,{
 heart:'<path d="M50 90Q4 60 6 32Q10 8 32 10Q46 12 50 26Q54 12 68 10Q90 8 94 32Q96 60 50 90Z" fill="#f0343c"/><path d="M50 90Q70 60 74 10Q92 10 94 32Q96 60 50 90Z" fill="#c81c3c"/><path d="M18 34q2-12 13-13" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>',
 flower:'<path d="M50 58V98M50 84q16-16 26-8q-8 14-26 8" stroke="#0f9a63" stroke-width="7" fill="#3fd08a" stroke-linejoin="round"/><g fill="#ff8fb7"><circle cx="50" cy="18" r="16"/><circle cx="72" cy="33" r="16"/><circle cx="64" cy="58" r="16"/><circle cx="36" cy="58" r="16"/><circle cx="28" cy="33" r="16"/></g><circle cx="50" cy="40" r="14" fill="#ffd23f"/>',
 car:'<path d="M4 66Q2 46 22 44L32 26Q36 20 46 20H62Q70 20 76 28L86 44Q98 48 96 66Q96 74 88 74H12Q4 74 4 66Z" fill="#f0343c"/><path d="M4 62H96V66Q96 74 88 74H12Q4 74 4 66Z" fill="#b81637"/><path d="M34 42L41 30H51V42ZM57 30H64L75 42H57Z" fill="#bff1fa"/><g fill="#1b1238"><circle cx="26" cy="74" r="13"/><circle cx="74" cy="74" r="13"/></g><g fill="#ffd23f"><circle cx="26" cy="74" r="5"/><circle cx="74" cy="74" r="5"/></g>',
 crown:'<path d="M10 82L4 30L28 50L50 14L72 50L96 30L90 82Z" fill="#ffd23f" stroke="#ffd23f" stroke-width="6" stroke-linejoin="round"/><path d="M62 82L72 50L96 30L90 82Z" fill="#ffae1b"/><circle cx="50" cy="60" r="8" fill="#f0343c"/><circle cx="26" cy="66" r="6" fill="#0aa5b5"/><circle cx="74" cy="66" r="6" fill="#0aa5b5"/>'
});
const face='<rect x="14" y="26" width="72" height="56" rx="26" fill="#fff"/><path d="M64 26a26 26 0 0 1 22 26v4a26 26 0 0 1-26 26H44q30-6 30-34q0-14-10-22Z" fill="#d5dcf1"/><rect x="22" y="35" width="56" height="38" rx="18" fill="#1b1238"/><rect x="36" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><rect x="56" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><path d="M44 62q6 6 12 0" stroke="#5ff0ee" stroke-width="3.500" fill="none" stroke-linecap="round"/>';
const cats={math:'Learn',clock:'Learn',calendar:'Learn',spelling:'Learn',dots:'Play',coloring:'Create'};
for(const a of APPS)a.cat=cats[a.id];
APPS.push(
 {id:'store',n:'AppStore',cat:'IchuOs',a:'#ff5a4d',b:'#d3143f',art:'<rect x="12" y="38" width="76" height="52" rx="10" fill="#fff"/><path d="M74 38h4a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10h-4Z" fill="#d5dcf1"/><path d="M8 14H92L98 40a12 12 0 0 1-24 0a12 12 0 0 1-24 0a12 12 0 0 1-24 0a12 12 0 0 1-24 0Z" fill="#ffd23f"/><path d="M29 14H50V40a12 12 0 0 1-24 0ZM71 14H92L98 40a12 12 0 0 1-24 0Z" fill="#fff"/><path d="M50 52l5 10 11 1.500-8 8 2 11-10-5.500-10 5.500 2-11-8-8 11-1.500Z" fill="#f0343c"/>'},
 {id:'all',n:'All apps',cat:'',a:'#3a3560',b:'#1b1238',art:'<rect x="12" y="16" width="35" height="35" rx="11" fill="#f0343c"/><rect x="53" y="16" width="35" height="35" rx="11" fill="#ffd23f"/><rect x="12" y="57" width="35" height="35" rx="11" fill="#45cdcb"/><rect x="53" y="57" width="35" height="35" rx="11" fill="#fff"/><path d="M70.500 66v17M62 74.500h17" stroke="#f0343c" stroke-width="6" stroke-linecap="round"/>'},
 {id:'browser',n:'Browser',cat:'IchuOs',a:'#3fb6ff',b:'#1560e8',art:'<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M50 8a42 42 0 0 1 0 84q36-42 0-84" fill="#d5dcf1"/><g fill="none" stroke="#1560e8" stroke-width="5"><circle cx="50" cy="50" r="39"/><ellipse cx="50" cy="50" rx="17" ry="39"/><path d="M13 38H87M13 62H87"/></g><path d="M54 50L96 66L77 74L69 93Z" fill="#ffd23f" stroke="#1b1238" stroke-width="5" stroke-linejoin="round"/>'},
 {id:'walls',n:'Wallpapers',cat:'IchuOs',a:'#ffc93d',b:'#f08a12',art:'<rect x="8" y="16" width="84" height="72" rx="15" fill="#fff"/><rect x="16" y="24" width="68" height="56" rx="9" fill="#45cdcb"/><circle cx="66" cy="40" r="9" fill="#ffd23f"/><path d="M16 66Q30 42 46 58T84 54V71a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9Z" fill="#f0343c"/><path d="M16 72Q44 58 84 72a9 9 0 0 1-9 8H25a9 9 0 0 1-9-8Z" fill="#a01440"/>'},
 {id:'piano',n:'Piano',cat:'Create',store:1,d:'Play eight bright keys, or watch a song and copy it.',a:'#ff8f5a',b:'#e0432a',art:'<rect x="6" y="22" width="88" height="64" rx="12" fill="#1b1238"/><g fill="#fff"><rect x="13" y="32" width="17" height="48" rx="5"/><rect x="32" y="32" width="17" height="48" rx="5"/><rect x="51" y="32" width="17" height="48" rx="5"/><rect x="70" y="32" width="17" height="48" rx="5"/></g><g fill="#1b1238"><rect x="25" y="32" width="12" height="28" rx="4"/><rect x="63" y="32" width="12" height="28" rx="4"/></g><path d="M58 20V-2l24-6v22" stroke="#ffd23f" stroke-width="6" fill="none" stroke-linejoin="round"/><circle cx="52" cy="20" r="8" fill="#ffd23f"/><circle cx="76" cy="14" r="8" fill="#ffd23f"/>'},
 {id:'memory',n:'Memory',cat:'Play',store:1,d:'Flip two cards at a time and find all six pairs.',a:'#8f7bff',b:'#5036d6',art:'<g transform="rotate(-12 34 56)"><rect x="10" y="22" width="46" height="62" rx="11" fill="#ffd23f"/><path d="M33 40l5 9 10 1.500-7.500 7 2 10.500-9.500-5-9.500 5 2-10.500-7.500-7 10-1.500Z" fill="#fff"/></g><g transform="rotate(10 66 50)"><rect x="44" y="18" width="46" height="62" rx="11" fill="#fff"/><path d="M67 66Q50 54 51 43Q53 35 60 36Q65 37 67 42Q69 37 74 36Q81 35 83 43Q84 54 67 66Z" fill="#f0343c"/></g>'},
 {id:'pop',n:'Balloon Pop',cat:'Learn',skills:['Counting from 1 to 9'],store:1,d:'Pop the balloons in counting order, from 1 to 9.',a:'#5cc8ff',b:'#1488dc',art:'<path d="M34 66Q40 84 50 96M68 58Q62 80 50 96" stroke="#fff" stroke-width="4" fill="none"/><path d="M8 36C8 16 20 6 34 6s26 10 26 30-18 30-26 30S8 56 8 36Z" fill="#ffd23f"/><path d="M42 30c0-18 12-28 26-28s26 10 26 28-18 29-26 29-26-11-26-29Z" fill="#f0343c"/><path d="M78 4Q94 12 94 30T68 59Q88 40 78 4Z" fill="#b81637"/><path d="M51 24q2-11 12-13" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'},
 {id:'doodle',n:'Doodle',cat:'Create',store:1,d:'A big blank page and fat markers in eight colors.',a:'#4fdc9b',b:'#0e9c6c',art:'<rect x="8" y="14" width="78" height="76" rx="14" fill="#fff"/><path d="M20 66q10-30 20-10t16-4 20 2" stroke="#1c5fe0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M22 34q8-10 16 0" stroke="#f0343c" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="rotate(40 74 40)"><rect x="66" y="0" width="17" height="54" rx="5" fill="#f0343c"/><path d="M66 46h17v8L74.500 68 66 54Z" fill="#ffe0b8"/><path d="M71 61h7l-3.500 7Z" fill="#1b1238"/><path d="M66 12h17" stroke="#fff" stroke-width="5"/></g>'},
 {id:'maze',n:'Robo Maze',cat:'Play',store:1,d:'Help the robot find the star. A new maze every time.',a:'#4b5bd6',b:'#232c86',art:'<rect x="6" y="10" width="88" height="80" rx="15" fill="#fff"/><path d="M20 10v46h22V30h20v42H36M80 90V48H62M80 10v20" stroke="#4b5bd6" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="52" r="12" fill="#f0343c"/><circle cx="46" cy="51" r="2.500" fill="#fff"/><circle cx="54" cy="51" r="2.500" fill="#fff"/><circle cx="26" cy="74" r="9" fill="#ffd23f"/>'}
);
/* Apps made on the parent's computer with Claude. They reach IchuOs through the AppStore. */
const ours=(id,n,d,ink,pic,src)=>({id,n,d,cat:'Made for me',store:1,a:INKS[ink][0],b:INKS[ink][1],art:PIC[pic],made:{kind:'quiz',pic,src}});
const INKS=[['#ff5a5f','#d3143f'],['#ffa63d','#f26a0f'],['#ffc93d','#f08a12'],['#3fd08a','#0f9a63'],['#33d1c9','#07879b'],['#4f9dff','#1c5fe0'],['#b277ff','#7434db'],['#ff7aa8','#e02d68']];
APPS.push(ours('babies','Baby Animals','Which baby belongs to which animal?',3,'heart','Dog = Puppy\nCat = Kitten\nCow = Calf\nSheep = Lamb\nHorse = Foal\nFrog = Tadpole'),ours('twos','Times Two','Count in twos, from 2 x 1 to 2 x 6.',5,'rocket','2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6\n2 x 4 = 8\n2 x 5 = 10\n2 x 6 = 12'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const saved=(()=>{try{return JSON.parse(localStorage.getItem('ichuos'))||{}}catch{return{}}})();
const CARRY='Adding with a carry';
const my={log:saved.log||{},play:saved.play||{day:'',s:{}},v:2,wall:saved.v===2&&saved.wall||'dunes',got:saved.got||['babies'],made:(saved.made||[]).filter(m=>m.id!=='c1')};
const keep=()=>{try{localStorage.setItem('ichuos',JSON.stringify(my))}catch{}};
const madeApp=m=>({id:m.id,n:m.n,cat:'Made for me',a:INKS[m.ink][0],b:INKS[m.ink][1],art:PIC[m.pic],made:m});
const find=id=>APPS.find(a=>a.id===id)||(my.made.some(m=>m.id===id)?madeApp(my.made.find(m=>m.id===id)):{id,n:'Parents',a:'#34276a',b:'#1b1238'});
const owned=()=>[...APPS.filter(a=>a.id!=='all'&&(!a.store||my.got.includes(a.id))),...my.made.map(madeApp)];
const art=a=>`<i style="--a:${a.a};--b:${a.b}"><svg viewBox="0 0 100 100" aria-hidden="true">${a.art}</svg></i>`;
const icon=a=>`<button class="icon" data-open="${esc(a.id)}">${art(a)}<b>${esc(a.n)}</b></button>`;
let toastT;const toast=t=>{$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').classList.remove('on'),2600)};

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
function library(){
 const q=$('#find').value.trim().toLowerCase(),list=owned().filter(a=>!PAR.hide.includes(a.id)&&a.n.toLowerCase().includes(q));
 $('#groups').innerHTML=['Learn','Play','Create','Made for me','IchuOs'].map(c=>{
  const inn=list.filter(a=>a.cat===c);if(!inn.length)return'';
  return`<section class="group"><h2>${c}</h2><div>${inn.map(icon).join('')}</div></section>`}).join('')||'<p class="none">No app has that name. Look in the AppStore!</p>';
}
$('#find').oninput=library;

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-open]');if(!b)return;
 if(b.dataset.open==='all')go(1);else open(b.dataset.open,b);
});
document.addEventListener('pointermove',e=>{
 const b=!calm&&e.pointerType==='mouse'&&e.target.closest?.('.icon');if(!b)return;
 const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*34+'deg');b.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*26+'deg');
 b.onpointerleave=()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')};
});
let onkey=null;
addEventListener('resize',()=>{app.style.setProperty('--x','50%');app.style.setProperty('--y','50%');if(pages.scrollLeft>40)pages.scrollLeft=pages.clientWidth});
addEventListener('keydown',e=>{
 if(app.classList.contains('on'))return onkey?.(e);
 if(e.target.matches('input'))return;
 if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(0);
});
