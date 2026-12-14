/* Coding blocks for apps: tap or drag a block into the program, drag it out to remove it. Load after play.js, with blocks.css.
   const p=Blocks(el,{defs,palette,max,onrun,onchange});  defs={F:{t:'Forward',i:ico('up'),c:'#1c5fe0',n:[min,max,first],box:true,light:true}}
   p.prog is the program: [{k:'F'},{k:'R',n:3,in:[...]}].  await p.run({act(block),test(block)}) plays it: true when it reached the end.
   Boxes: loop:'times' repeats n times, loop:'until' repeats until test() is true, loop:'if' runs once when test() is true. */
function Blocks(el,o){
 let sel=null,live=null,ids=0;
 const tag=(l)=>l.map(b=>({...b,id:++ids,...(o.defs[b.k].box?{in:tag(b.in||[])}:{})})),plain=l=>l.map(({k,n,in:i})=>({k,...(n!=null?{n}:{}),...(i?{in:plain(i)}:{})}));
 let prog=tag(o.program||[]);
 el.classList.add('bl');el.innerHTML=`<div class="prog"><div class="list" data-root></div></div><div class="pal"></div><div class="tools"><button data-t="less" aria-label="Less">${ico('minus')}</button><button data-t="more" aria-label="More">${ico('plus')}</button><button data-t="bin" aria-label="Take a block away">${ico('bin')}</button><button class="go" data-t="go" aria-label="Run">${ico('play')}</button></div>`;
 const zone=$('.prog',el),root=$('[data-root]',el),pal=$('.pal',el);
 const html=(b,inside)=>{const d=o.defs[b.k];return`<div class="bk${d.box?' box':''}${d.light?' light':''}${sel===b.id?' sel':''}" style="${d.light?'':`--c:${d.c}`}" ${inside?`data-id="${b.id}"`:`data-k="${b.k}"`} role="button" tabindex="0" aria-label="${esc(d.t)}${b.n!=null?' '+b.n:''}">${d.i}${b.n!=null?`<b>${d.name?.[b.n]??b.n}</b>`:''}${d.box&&inside?`<div class="list" data-in="${b.id}">${b.in.map(x=>html(x,1)).join('')}</div>`:''}</div>`};
 const all=(l=prog)=>l.flatMap(b=>[b,...(b.in?all(b.in):[])]),get=id=>all().find(b=>b.id===id),home=(id,l=prog)=>l.some(b=>b.id===id)?l:l.map(b=>b.in&&home(id,b.in)).find(Boolean);
 const draw=()=>{if(!get(sel))sel=null;root.innerHTML=prog.map(b=>html(b,1)).join('');const s=get(sel),n=s&&o.defs[s.k].n;$('[data-t=less]',el).disabled=!n||s.n<=n[0];$('[data-t=more]',el).disabled=!n||s.n>=n[1];$('[data-t=less]',el).hidden=$('[data-t=more]',el).hidden=!Object.values(o.defs).some(d=>d.n);$('[data-t=bin]',el).disabled=!prog.length};
 const palette=list=>{o.palette=list;pal.innerHTML=list.map(k=>html({k,...(o.defs[k].n?{n:o.defs[k].n[2]}:{})})).join('');$$('.bk',pal).forEach(b=>grab(b,()=>fresh(b.dataset.k)))};
 const fresh=k=>tag([{k,...(o.defs[k].n?{n:o.defs[k].n[2]}:{})}])[0];
 const change=quiet=>{draw();$$('.bk',root).forEach(b=>grab(b,()=>get(+b.dataset.id),1));if(quiet!==true)o.onchange?.(plain(prog))};
 const full=()=>{if(all().length<(o.max||14))return false;no(zone);ichu.say('The program is full. Take a block away first.');return true};
 /* Where a dragged block would land: the innermost list under the finger, and the place in it. */
 function spot(x,y,self){
  const r=zone.getBoundingClientRect();if(x<r.x-10||x>r.right+10||y<r.y-10||y>r.bottom+10)return null;
  let list=root;for(const l of $$('[data-in]',root)){const q=l.getBoundingClientRect();if(x>q.x-6&&x<q.right+6&&y>q.y-10&&y<q.bottom+10&&!(self&&l.closest(`[data-id="${self}"]`)))list=l}
  const kids=[...list.children].filter(c=>c.dataset.id&&+c.dataset.id!==self);let i=kids.findIndex(c=>{const q=c.getBoundingClientRect();return y<q.y||(y<q.bottom&&x<q.x+q.width/2)});
  return{list,at:i<0?kids.length:i,kid:i<0?null:kids[i]};
 }
 function grab(b,make,own){
  let ghost,s,block,ox,oy;
  drag(b,{start(e){e.stopPropagation();if(live)return false;const r=b.getBoundingClientRect();ox=e.clientX-r.x;oy=e.clientY-r.y},
   move(e,dx,dy,moved){if(!moved)return;if(!ghost){if(!own&&full())return ghost=null,b.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId}));block=make();ghost=b.cloneNode(true);ghost.classList.add('ghost');ghost.style.width=b.offsetWidth+'px';document.body.append(ghost);if(own)b.classList.add('gone')}
    ghost.style.left=e.clientX-ox+'px';ghost.style.top=e.clientY-oy+'px';s=spot(e.clientX,e.clientY,own&&block.id);$('.mark',root)?.remove();if(s){const m=document.createElement('div');m.className='mark';s.list.insertBefore(m,s.kid)}},
   end(e,moved){$('.mark',root)?.remove();ghost?.remove();
    if(!moved){if(own)sel=sel===+b.dataset.id?null:+b.dataset.id;else{if(full())return;const x=make(),t=get(sel);(t?.in||prog).push(x);if(x.in)sel=x.id}ichu.sound('tap');return change()}
    if(!block)return;if(own){const l=home(block.id);l.splice(l.indexOf(block),1)}
    if(s){(s.list===root?prog:get(+s.list.dataset.in).in).splice(s.at,0,block);if(block.in&&!own)sel=block.id;ichu.sound('tap')}ghost=null;block=null;change()}});
  b.onkeydown=e=>{if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();if(own)sel=+b.dataset.id;else if(!full()){const x=make();(get(sel)?.in||prog).push(x)}change()};
 }
 tap($('.tools',el),'button',b=>{
  const t=b.dataset.t,s=get(sel);
  if(t==='go')return live?api.stop():o.onrun?.();if(live)return;
  if(t==='bin'){const l=s?home(s.id):prog;l.splice(s?l.indexOf(s):l.length-1,1);sel=null}else{const[a,z]=o.defs[s.k].n;s.n=Math.min(z,Math.max(a,s.n+(t==='more'?1:-1)))}
  ichu.sound('tap');change();
 });
 const api={
  get prog(){return plain(prog)},set prog(p){prog=tag(p);sel=null;change()},set palette(l){palette(l)},set max(n){o.max=n},get count(){return all().length},get running(){return!!live},
  stop(){if(live)live.off=true},
  async run({act,test}){
   if(live)return false;const me=live={off:false};let steps=0;const go=$('.go',el);go.classList.add('on');go.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="26" y="26" width="48" height="48" rx="8" fill="currentColor"/></svg>`;sel=null;draw();
   const light=id=>{$$('.now',root).forEach(x=>x.classList.remove('now'));const b=$(`[data-id="${id}"]`,root);b?.classList.add('now');b?.scrollIntoView({block:'nearest'})};
   const walk=async l=>{for(const b of l){if(me.off||++steps>400)throw 0;light(b.id);const d=o.defs[b.k];
     if(d.loop==='times')for(let i=0;i<b.n;i++){if(!b.in.length)break;await walk(b.in)}
     else if(d.loop==='until'){while(!test(b)){if(!b.in.length)break;await walk(b.in);if(++steps>400||me.off)throw 0}}
     else if(d.loop==='if'){await wait(120);if(test(b))await walk(b.in)}
     else if(await act(b)===false)throw 0}};
   let ok=true;try{await walk(prog)}catch(e){if(e)console.error(e);ok=false}
   live=null;go.classList.remove('on');go.innerHTML=ico('play');change(true);return ok&&!me.off;
  }};
 palette(o.palette);change();ichu.onpause(()=>api.stop());return api;
}
