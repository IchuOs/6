/* The only file that talks to the window around IchuOs. The window can be made with any engine: see shell/README.md.
   In an ordinary browser there is no window, so websites cannot open and everything else still works. */
const SITE=(()=>{
 const w=window.ichuWindow?.contract===2?window.ichuWindow:null,send=(c,d)=>w?.send(c,d);
 let spotEl=null,seen=false,last='';
 /* Where the website goes: the empty space in the Browser, never over the on-screen keyboard. */
 const box=()=>{
  const r=spotEl.getBoundingClientRect(),board=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))||0;
  return{x:r.x,y:r.y,width:r.width,height:Math.max(0,Math.min(r.bottom,innerHeight-board)-r.y)};
 };
 const follow=()=>{if(!spotEl)return;if(!spotEl.isConnected){hide();return}const b=box(),k=JSON.stringify(b);if(k!==last){last=k;send('site.box',{box:b})}};
 const size=new ResizeObserver(follow);addEventListener('resize',follow);
 const mark=on=>{seen=on;document.body.classList.toggle('website',on)};
 function hide(){spotEl=null;size.disconnect();if(seen){mark(false);send('site.show',{on:false})}}
 return{
  real:!!w,engine:w?.engine||'none',
  get showing(){return seen},
  open(url,el){spotEl=el;size.disconnect();size.observe(el);const b=box();last=JSON.stringify(b);mark(true);send('site.open',{url,box:b})},
  hide,
  /* Hides the website for a moment, for a message on top, and brings it back. */
  cover(on){if(seen)send('site.show',{on:!on})},
  close(){if(!w)return;spotEl=null;size.disconnect();mark(false);send('site.close')},
  type:text=>send('site.type',{text}),key:key=>send('site.key',{key}),
  back:()=>send('site.back'),forward:()=>send('site.forward'),
  on(h){w?.on((name,data)=>h[name.replace('site.','')]?.(data||{}))}
 };
})();
