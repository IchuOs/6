/* Apps made with Claude. Each runs in a locked box (see claude_apps.py) and can only send the messages handled here.
   Every working one is in the AppStore. The parent can remove one, and put it back. */
let fresh={off:[],broken:[]},boxed=null,redraw=()=>{};
/* away: in the AppStore, not on this computer yet. */
const fromCard=(a,away)=>({id:'c-'+a.id,made1:a.id,v:a.v||a.version,ver:a.version,away,n:a.name,d:a.about,cat:a.group,group:a.group,skills:a.skills,levels:a.levels,store:1,a:a.colors[0],b:a.colors[1],art:`<image href="${away?`/store/${a.id}.svg?${a.version}`:`/apps/${a.id}/icon.svg?${a.v}`}" width="100" height="100"/>`,made:{kind:'frame',src:`/apps/${a.id}/index.html?${a.v}`}});
function shelve({apps,store=[]}){
 for(let i=APPS.length;i--;)if(APPS[i].made1)APPS.splice(i,1);
 for(const a of store)INFO['c-'+a.id]=a;
 const here=new Set(apps.map(a=>a.id));APPS.push(...apps.map(a=>fromCard(a)),...store.filter(a=>!here.has(a.id)).map(a=>fromCard(a,true)));
}
shelve({apps:given.apps||[],store:given.store});

/* Puts an app on the screen. */
function box(src,el,{id,title,skills}){
 const f=document.createElement('iframe');f.title=title;f.setAttribute('sandbox','allow-scripts');f.setAttribute('allow','');f.src=src;
 boxed={f,id,skills:skills||[],last:0};el.replaceChildren(f);
}
const tellBox=(t,d)=>boxed?.f.isConnected&&boxed.f.contentWindow?.postMessage({ichu:1,t,d},'*');
const short=(v,n)=>String(v??'').slice(0,n);
const asks1={
 ready:b=>tellBox('hello',{name:PAR.name,calm,volume:PAR.snd?loud():0,level:find('c-'+b.id).levels?({easy:0,mid:1,hard:2})[PAR.lvl['c-'+b.id]]??null:null,goal:PAR.focus.startsWith(`c-${b.id}|`)?goal():'',saved:my.saved?.[b.id]??null}),
 active(){touched=Date.now()},
 sound(b,s){if(typeof s==='number')note(Math.min(2000,Math.max(80,s)),.25);else({right:()=>tune([523,659,784]),wrong:()=>tune([247,220],.12,.2),done:()=>tune([523,659,784,1047,784,1047],.12,.35),tap:()=>note(520,.08)})[s]?.()},
 say(b,t){tell(short(t,200))},
 settings(){$('#gear').hidden=false},
 colors(b,d){if(Array.isArray(d)&&d.length===2&&d.every(c=>/^#[0-9a-f]{6}$/.test(c)))app.style.setProperty('--b',`linear-gradient(170deg,${d[0]},${d[1]})`)},
 star(b){
  if(Date.now()-b.last<700)return;b.last=Date.now();burst($('#score'));
  stars=stars>=5?1:stars+1;my.stars++;score();
  if(stars===5){tune([523,659,784,1047,784,1047],.12,.35);earn()}else tune([523,659,784]);keep();
 },
 answer(b,d){if(d&&b.skills.includes(d.skill))record(d.skill,!!d.ok,[short(d.question,60),short(d.given,30),short(d.right,30)])},
 save(b,d){const s=JSON.stringify(d??null);if(s.length<=60000){(my.saved??={})[b.id]=JSON.parse(s);keep()}}
};
addEventListener('message',e=>{
 if(!boxed||!boxed.f.isConnected||e.source!==boxed.f.contentWindow||e.data?.ichu!==1||!Object.hasOwn(asks1,e.data.t))return;
 if(!app.classList.contains('on'))return;
 asks1[e.data.t](boxed,e.data.d);
});
$('#gear').onclick=()=>tellBox('settings');
VIEW.made=m=>{const a=find(cur);stage.innerHTML='<div class="boxed"></div>';box(m.src,stage.firstElementChild,{id:a.made1,title:a.n,skills:a.skills})};

/* Tells the parent what is there now. */
async function lookForNew(){const r=await api('newapps').catch(()=>null);if(r?.status===200)takeIn(r)}
const signed=()=>JSON.stringify([fresh,Object.values(INFO).map(a=>a.pic+a.version),APPS.filter(a=>a.made1).map(a=>[a.id,a.v,a.away])]);
function takeIn(r){
 const was=signed();shelve(r);if(r.off)fresh={off:r.off,broken:r.broken};if(signed()===was)return;
 library();if(unlocked&&cur==='parents')redraw();else if(cur==='store'&&$('.front')&&!$('.front .load')&&!$('#big9')&&document.activeElement?.id!=='sfind')drawStore(true)
}
/* Looks on the internet. The child's apps are brought up to date only while none is open. */
async function market(more={}){const r=await api('market',{update:!cur||cur==='store'||cur==='parents',...more}).catch(()=>({}));if(r.status===200)takeIn(r);return r}
setTimeout(market,4000);setInterval(()=>{if(!cur)market()},36e5);
const storeView=VIEW.store;VIEW.store=()=>{storeView();market()};
/* Downloads an app if it is not here yet. Returns whether it can be opened. */
async function bring(a){
 if(!a.away)return true;const r=await api('get',{id:a.made1}).catch(()=>({error:'no internet'}));
 if(r.status===200){shelve(r);return true}
 toast(r.error==='no internet'?'This needs the internet. Try again later.':r.error==='ask'?'Ask your grown-up for this one.':`That did not work: ${r.error||'try again'}.`);return false;
}
const makeCard=()=>{
 const mine=APPS.filter(a=>a.made1),row=(a,pic,n,d,b)=>`<article>${pic}<div><b>${esc(n)}</b><p>${esc(d)}</p></div>${b}</article>`;
 return`<section class="wide sites"><h3>AppStore</h3><p>Apps come from <b>github.com/IchuOs/AppStore</b>. New ones show up there by themselves, and ${esc(PAR.name)}’s apps are kept up to date. To make one, open Claude on your computer and type <b>/new-app</b> with your idea.</p><p>This is IchuOs ${esc(given.os)}. <button class="pill" data-app="look">Look for new apps</button></p>${fresh.broken.map(b=>`<article class="bad1"><div><b>${esc(b.id)}</b><p>This one cannot be added: ${esc(b.why)}. Ask Claude to fix it.</p></div></article>`).join('')}${mine.map(a=>row(a,art(a),a.n,`${a.away?'Not downloaded':'Version '+a.ver}. ${a.d}`,`<button class="pill" data-app="remove" data-id="${a.made1}">${a.away?"Hide":"Remove"}</button>`)).join('')}${fresh.off.length?`<h3>Removed</h3>${fresh.off.map(a=>row(a,'',a.name,a.about,`<button class="pill" data-app="back" data-id="${a.id}">Put back</button>`)).join('')}`:''}</section>`;
};
async function decide(id,what){
 const n=fresh.off.find(x=>x.id===id)?.name||find('c-'+id).n,r=await api('app',{id,do:what}).catch(()=>({}));
 if(r.status===401)return expired();
 if(r.status!==200){toast(r.error?`Not done: ${r.error}.`:'That did not work. Try again.');return lookForNew()}
 shelve(r);fresh={off:r.off,broken:r.broken};
 if(what==='remove'){my.got=my.got.filter(x=>x!=='c-'+id);PAR.hide=PAR.hide.filter(x=>x!=='c-'+id);if(my.saved)delete my.saved[id];if(PAR.focus.startsWith(`c-${id}|`))PAR.focus=''}
 savePar();toast(what==='remove'?`${n} is removed`:`${n} is in the AppStore again`);redraw();
}
/* Returns true when the click was about an app made with Claude. */
function madeClick(d){
 if(!d.app)return false;
 if(d.app==='look')market({now:true}).then(r=>toast(r.why?`Not done: ${r.why}.`:r.done?.length?`Updated: ${r.done.join(', ')}`:r.status===200?'Everything is up to date':'That did not work. Try again.'));else decide(d.id,d.app);
 return true;
}

/* The last drawing of the old Doodle was kept in the browser. The store app gets it once, small enough to save. */
{const old=localStorage.getItem('doodle');if(old&&ready&&!my.saved?.doodle){const i=new Image;i.onload=()=>{const c=document.createElement('canvas');let k=Math.min(1,900/i.width),d;do{c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);d=c.toDataURL('image/webp',.7);k*=.8}while(d.length>50000&&k>.05);(my.saved??={}).doodle={lines:[],old:d};keep();localStorage.removeItem('doodle')};i.src=old}}
