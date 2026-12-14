/* The dock, and what comes up when a finger stays on an app: open it, pin it to the dock or take it off, and read about it. */
const PINS=[...['math','clock','calendar','spelling','dot-to-dot','coloring'].map(id=>'c-'+id),'browser','store'],DOCK_MAX=9;
/* my.pins is the child's own choice. Until something is changed, it is the list above. Apps that are not there right now keep their place. */
const pins=()=>(my.pins||PINS).filter(id=>!PAR.hide.includes(id)&&owned().some(a=>a.id===id));
function dock(){$('#dock').innerHTML=[...pins().slice(0,DOCK_MAX),'all'].map((id,i)=>icon(find(id)).replace('class="icon"',`class="icon" style="--i:${i}"`)).join('')}
function pin(id){
 const all=[...my.pins||PINS],at=all.indexOf(id),n=find(id).n;
 if(at>=0)all.splice(at,1);
 else if(pins().length>=DOCK_MAX)return toast(`The dock is full. Take one out first.`);
 else all.push(id);
 my.pins=all;keep();dock();note(at<0?660:440,.12);toast(at<0?`${n} is in the dock`:`${n} left the dock. It is still in All apps.`);
 if(at<0&&!calm)$(`#dock [data-open="${CSS.escape(id)}"]`)?.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.7},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
}
Object.assign(IC,{pin:'M9 3.500h6M10 3.500v6l-3.500 4.500h11L14 9.500v-6M12 14v6.500',nopin:'M9 3.500h6M10 3.500v6l-3.500 4.500h11L14 9.500v-6M12 14v6.500M4 4l16 16',open1:'M7 17L17 7M9 7h8v8',info:'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17M12 11v5.500M12 7.600v.1'});

document.body.insertAdjacentHTML('beforeend','<div id="held" hidden></div>');
const held=$('#held');let heldBy=null,holdAt=null,eat=false;
const letGo1=()=>{clearTimeout(holdAt?.t);holdAt=null};
function shutHeld(back){if(held.hidden)return;held.hidden=true;held.innerHTML='';document.body.classList.remove('still');if(back&&heldBy?.isConnected)heldBy.focus({preventScroll:true});heldBy=null}
function hold(b){
 const id=b.dataset.open,a=find(id),on=pins().includes(id),r=(b.querySelector('i')||b).getBoundingClientRect();
 letGo1();pull=touch0=null;eat=true;heldBy=b;note(520,.07);
 const row=(k,i,t)=>`<button role="menuitem" data-h="${k}"><span>${t}</span>${ico(i)}</button>`;
 held.innerHTML=`${art(a)}<div class="hm" role="menu" aria-label="${esc(a.n)}"><p>${esc(a.n)}</p>${row('open','open1','Open')}${row('pin',on?'nopin':'pin',on?'Take off the dock':'Pin to the dock')}${a.store?row('about','info','About this app'):''}</div>`;
 held.hidden=false;document.body.classList.add('still');
 const i=held.firstElementChild,m=held.lastElementChild,g=16,w=m.offsetWidth,h=m.offsetHeight,up=r.bottom+g+h>innerHeight-12;
 i.style.cssText+=`;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`;
 m.style.left=Math.max(12,Math.min(r.x+r.width/2-w/2,innerWidth-w-12))+'px';m.style.top=Math.max(12,up?r.y-g-h:r.bottom+g)+'px';m.classList.toggle('up',up);
 m.querySelector('button').focus({preventScroll:true});
}
/* Only apps on the home screen: in the dock, in All apps and in an open folder. */
const appAt=t=>{const b=t.closest?.('#dock [data-open],#groups [data-open],#folder [data-open]');return b&&b.dataset.open!=='all'&&!b.classList.contains('plus1')?b:null};
document.addEventListener('pointerdown',e=>{letGo1();eat=false;const b=e.isPrimary&&!e.button&&appAt(e.target);if(b)holdAt={x:e.clientX,y:e.clientY,t:setTimeout(()=>hold(b),430)}},true);
document.addEventListener('pointermove',e=>{if(holdAt&&Math.hypot(e.clientX-holdAt.x,e.clientY-holdAt.y)>10)letGo1()},true);
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{letGo1();setTimeout(()=>eat=false,60)},true);
/* Letting go after a long press is not a tap. */
document.addEventListener('click',e=>{if(eat&&e.detail){eat=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',e=>{const b=appAt(e.target);if(!b)return;e.preventDefault();if(held.hidden){hold(b);eat=false}});
held.onclick=e=>{
 const k=e.target.closest('[data-h]')?.dataset.h,b=heldBy;if(!k){if(!e.target.closest('.hm'))shutHeld(true);return}
 const id=b.dataset.open;shutHeld();
 if(k==='pin')pin(id);else{shutFolder();if(k==='open')open(id,b);else{open('store',b);if(cur==='store')appPage(id)}}
};
addEventListener('keydown',e=>{
 if(held.hidden)return;const l=[...held.querySelectorAll('button')],i=l.indexOf(document.activeElement),to={ArrowDown:i+1,ArrowUp:i-1}[e.key];
 if(e.key==='Escape')shutHeld(true);else if(to!==undefined)l[(to+l.length)%l.length].focus();else if(e.key!=='Tab')return;
 e.stopImmediatePropagation();if(e.key!=='Tab')e.preventDefault();
},true);
addEventListener('resize',()=>shutHeld());
