/* Helpers for apps made with Claude: pictures, levels, one-question screens and dragging. Load after ichu.js. Guide: MAKING-APPS.md. */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],wait=ms=>new Promise(r=>setTimeout(r,ichu.calm?ms/3:ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
/** A ready picture from /kit/6/pictures. */
const pic=(n,alt='')=>`<img class="pic" src="/kit/6/pictures/${n}.svg" alt="${esc(alt)}" draggable="false">`;
/** Runs f when one of the elements matching sel is tapped. */
const tap=(root,sel,f)=>root.addEventListener('click',e=>{const b=e.target.closest(sel);if(b&&root.contains(b)&&!b.disabled)f(b,e)});
/** Levels: up after 8 of 10 right first try, down after three misses in a row. levels is how many there are. */
function Ladder(saved,levels){
 let level=Math.min(levels-1,Math.max(0,saved?.level|0)),run=Array.isArray(saved?.run)?saved.run.slice(-10):[];
 return{get level(){return level},get data(){return{level,run}},
  done(ok){run=[...run,ok?1:0].slice(-10);if(run.length===10&&run.filter(Boolean).length>=8&&level<levels-1){level++;run=[];return 1}if(run.length>=3&&!run.slice(-3).some(Boolean)&&level>0){level--;run=[];return-1}return 0}};
}
/** Shakes something that was not right. */
function no(el){ichu.sound('wrong');el.classList.remove('no');void el.offsetWidth;el.classList.add('no')}
/** One question: row gets a button for each option ({v,html,label}). Resolves with true when it was right on the first try.
    skill and question make the record for Parents; leave skill out when nothing is checked. */
function ask({row,options,right,say,skill,question,star=true,cls='',again=false}){
 return new Promise(done=>{
  let wrong='',over=false;if(say)ichu.say(say);
  row.className='answers '+cls;row.replaceChildren(...options.map(o=>{
   const b=document.createElement('button');b.className='answer';b.innerHTML=o.html??esc(o.v);b.setAttribute('aria-label',o.label??o.v);b.dataset.v=o.v;
   b.onclick=()=>{
    if(over)return;
    if(String(o.v)!==String(right)){wrong||=o.label??String(o.v);return no(b)}
    over=true;b.classList.add('yes');if(star)ichu.star();else ichu.sound('right');
    if(skill)ichu.answer({skill,ok:!wrong,question:question??say,given:wrong,right:options.find(x=>String(x.v)===String(right)).label??right,again,other:options.find(x=>String(x.v)!==String(right)&&(x.label??String(x.v))!==wrong)?.label??options.find(x=>String(x.v)!==String(right)&&(x.label??String(x.v))!==wrong)?.v??''});
    setTimeout(()=>done(!wrong),ichu.calm?700:1300);
   };return b}));
 });
}
/** Dragging with a finger or the mouse. f.start(e) may return false; f.move(e,dx,dy); f.end(e,moved). */
function drag(el,f){
 el.style.touchAction='none';
 el.addEventListener('pointerdown',e=>{
  if(e.button||f.start?.(e)===false)return;const x=e.clientX,y=e.clientY,id=e.pointerId;let moved=false;
  try{el.setPointerCapture(id)}catch{}
  const move=e=>{if(e.pointerId!==id)return;if(Math.hypot(e.clientX-x,e.clientY-y)>8)moved=true;f.move?.(e,e.clientX-x,e.clientY-y,moved)};
  const end=e=>{if(e.pointerId!==id)return;el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);f.end?.(e,moved)};
  el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 });
}
/** A child's drawing pen or a moving thing needs the point inside an SVG. */
const inSvg=(svg,e)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y]};
/** Simple line icons for buttons. */
const ICON=(d,w=10)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const IC={up:'M50 82V20M26 44L50 20L74 44',down:'M50 18V80M26 56L50 80L74 56',left:'M82 50H20M44 26L20 50L44 74',right:'M18 50H80M56 26L80 50L56 74',turnL:'M76 82V56Q76 34 54 34H24M42 14L22 34L42 54',turnR:'M24 82V56Q24 34 46 34H76M58 14L78 34L58 54',again:'M78 50a28 28 0 1 1-9-21M80 16L72 32L56 26',bin:'M24 30H76M40 30V20H60V30M32 30L36 82H64L68 30',plus:'M50 20V80M20 50H80',minus:'M20 50H80',tick:'M20 54L42 76L82 28',x:'M26 26L74 74M74 26L26 74',next:'M38 20L68 50L38 80',back:'M62 20L32 50L62 80',play:'M34 22L76 50L34 78Z',sound:'M16 40V60H32L52 78V22L32 40ZM66 36q10 14 0 28M78 24q20 26 0 52'};
const ico=n=>n==='play'?`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M32 20L78 50L32 80Z" fill="currentColor" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/></svg>`:ICON(IC[n]);
