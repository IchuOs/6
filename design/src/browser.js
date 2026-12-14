/* Browser: opens only the sites on the parent's list. Nothing is allowed by default rules, only by that list. */
const IDEAS=[['pbskids.org','PBS KIDS'],['kids.nationalgeographic.com','Nat Geo Kids'],['spaceplace.nasa.gov','NASA Space Place'],['starfall.com','Starfall'],['sesamestreet.org','Sesame Street'],['code.org','Code.org'],['khanacademy.org','Khan Academy']];
PAR.sites??=IDEAS.slice(0,4).map(([u,n])=>({u,n}));PAR.stopped??=[];PAR.siteAsks??=[];
/* Turns what was typed into a plain site name such as pbskids.org, or '' when it is not one. */
const siteOf=t=>{
 t=t.trim().toLowerCase();if(!t||/\s/.test(t))return'';
 try{const h=new URL(/^https?:\/\//.test(t)?t:'https://'+t).hostname.replace(/^www\./,'');return/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(h)&&!/^(co|com|org|net|gov|edu|ac)\.[a-z]{2}$/.test(h)?h:''}catch{return''}
};
/* A site covers its own pages and subdomains, never a look-alike such as pbskids.org.example.com. */
const allowedSite=h=>PAR.sites.find(s=>h===s.u||h.endsWith('.'+s.u));
const siteName=h=>IDEAS.find(i=>i[0]===h)?.[1]||h.split('.').slice(-2)[0].replace(/^./,c=>c.toUpperCase());
const HUES=['#1c5fe0','#d6246a','#0b7a4b','#8a4fd0','#c24a00','#07879b'];
const fav=(h,n)=>`<span class="fav" style="--c:${HUES[[...h].reduce((a,c)=>a+c.charCodeAt(0),0)%6]}" aria-hidden="true">${esc(n[0])}</span>`;
const line=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
let trail=['start'],spot=0;

function visit(text){
 const t=text.trim();if(!t)return;
 const h=siteOf(t),q=t.toLowerCase(),hit=h?null:PAR.sites.find(s=>s.n.toLowerCase().includes(q)||s.u.includes(q));
 const to=hit?'site '+hit.u:!h?'none '+t:allowedSite(h)?'site '+h:'stop '+h;
 if(to.startsWith('stop')){const s=PAR.stopped.find(x=>x.u===h);if(s){s.c++;s.t=Date.now()}else PAR.stopped.unshift({u:h,c:1,t:Date.now()});PAR.stopped=PAR.stopped.sort((a,b)=>b.t-a.t).slice(0,20);keep()}
 trail=[...trail.slice(0,spot+1),to];spot=trail.length-1;browse();
}
function browse(){
 const [kind,...r]=trail[spot].split(' '),at=r.join(' '),s=kind==='site'&&allowedSite(at),asked=PAR.siteAsks.includes(at);
 const robot=`<div class="bot" aria-hidden="true">${$('#bud').innerHTML.replace('id="eyes"','')}</div>`;
 const page=kind==='start'?`<div class="begin"><h3>Where do you want to go?</h3>${PAR.sites.length?`<div class="spots">${PAR.sites.map(x=>`<button data-go="${esc(x.u)}">${fav(x.u,x.n)}<b>${esc(x.n)}</b><small>${esc(x.u)}</small></button>`).join('')}</div>`:'<p>No websites yet. Ask a grown-up to add one.</p>'}</div>`
  :s?`<div class="site" style="--c:${HUES[[...s.u].reduce((a,c)=>a+c.charCodeAt(0),0)%6]}"><div class="top1">${fav(s.u,s.n)}<b>${esc(s.n)}</b><i></i><i></i><i></i></div><div class="big1"><h3>${esc(s.n)}</h3><p>${esc(at)} opens here in the real IchuOs.</p></div><div class="row1"><i></i><i></i><i></i></div></div>`
  :kind==='stop'&&!allowedSite(at)?`<div class="halt">${robot}<div><h3>This one is not on your list</h3><p>${esc(at)}</p><div class="acts2"><button class="get" data-asksite="${esc(at)}"${asked?' disabled':''}>${asked?'Asked':'Ask a grown-up'}</button><button class="get have" data-nav="home">My websites</button></div></div></div>`
  :kind==='stop'?`<div class="halt">${robot}<div><h3>Good news, it is allowed now</h3><p>${esc(at)}</p><div class="acts2"><button class="get" data-go="${esc(at)}">Open it</button></div></div></div>`
  :`<div class="halt">${robot}<div><h3>I could not find that</h3><p>Nothing on your list is called “${esc(at)}”.</p><div class="acts2"><button class="get have" data-nav="home">My websites</button></div></div></div>`;
 stage.innerHTML=`<div class="web"><div class="tools"><button data-nav="back" aria-label="Back"${spot?'':' disabled'}>${line('M15 5l-7 7 7 7')}</button><button data-nav="fwd" aria-label="Forward"${spot<trail.length-1?'':' disabled'}>${line('M9 5l7 7-7 7')}</button><button data-nav="home" aria-label="My websites">${line('M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z')}</button><form><span class="${s?'safe':''}">${s?line('M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5Z'):line('M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4')}</span><input id="addr" aria-label="Website" placeholder="Type a website" autocomplete="off" spellcheck="false" value="${kind==='start'?'':esc(at)}"></form></div><div class="view1">${page}</div></div>`;
}
VIEW.browser=()=>{
 trail=['start'];spot=0;browse();
 stage.onsubmit=e=>{e.preventDefault();visit($('#addr').value)};
 stage.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go)visit(d.go);
  else if(d.nav==='home'){if(trail[spot]!=='start'){trail=[...trail.slice(0,spot+1),'start'];spot++}browse()}
  else if(d.nav){spot=Math.max(0,Math.min(trail.length-1,spot+(d.nav==='back'?-1:1)));browse()}
  else if(d.asksite){if(!PAR.siteAsks.includes(d.asksite))PAR.siteAsks.push(d.asksite);keep();browse();toast('Your grown-up will see it in Parents')}
 };
};

/* Parents: the Web page */
const siteAskCard=h=>`<section class="ask1">${fav(h,siteName(h))}<div><h3>${esc(PAR.name)} asked to visit ${esc(h)}</h3><p>Look at the site yourself before you allow it.</p></div><button class="pill on" data-allow="${esc(h)}">Allow</button><button class="pill" data-deny="${esc(h)}">Not now</button></section>`;
TABS.web=()=>{
 const off=PAR.hide.includes('browser'),more=IDEAS.filter(([u])=>!PAR.sites.some(s=>s.u===u)),stopped=PAR.stopped.filter(x=>!allowedSite(x.u)&&!PAR.siteAsks.includes(x.u));
 return`${PAR.siteAsks.map(siteAskCard).join('')}
 <section class="wide"><h3>Allow a website</h3><form class="addsite"><input id="newsite" aria-label="Website address" placeholder="For example pbskids.org" autocomplete="off" spellcheck="false"><button class="pill on">Allow</button></form><p class="bad" id="sitebad" role="alert"></p>${more.length?`<div class="ideas"><span>Ideas to check out</span>${more.map(([u,n])=>`<button class="pill" data-allow="${u}">+ ${n}</button>`).join('')}</div>`:''}</section>
 <section class="sites"><h3>${PAR.sites.length} allowed ${PAR.sites.length===1?'website':'websites'}</h3><p>Everything else is blocked, including links that lead away from these.</p>${PAR.sites.map(s=>`<article>${fav(s.u,s.n)}<div><b>${esc(s.n)}</b><p>${esc(s.u)}</p></div><button class="pill" data-drop="${esc(s.u)}" aria-label="Remove ${esc(s.n)}">Remove</button></article>`).join('')}</section>
 <div class="stack2"><section><div class="set"><div><b>Browser</b><p>${off?'Hidden from the home screen.':'Shown on the home screen.'}</p></div><button class="sw" role="switch" aria-checked="${!off}" aria-label="Show Browser" data-hide="browser"></button></div><div class="set"><div><b>Time in the browser</b><p>${mins('browser')[6]} min today</p></div>${dd('cap-browser','cap','browser',[[0,'No limit'],[10,'10 min a day'],[15,'15 min a day'],[20,'20 min a day'],[30,'30 min a day']],PAR.cap.browser||0,'Daily limit for the browser')}</div></section>
 <section class="sites"><h3>Blocked tries</h3>${stopped.length?stopped.slice(0,6).map(x=>`<article>${fav(x.u,siteName(x.u))}<div><b>${esc(x.u)}</b><p>${x.c} ${x.c===1?'try':'tries'}, last ${new Date(x.t).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'})}</p></div><button class="pill" data-allow="${esc(x.u)}">Allow</button></article>`).join(''):'<p>None so far. Any blocked site shows up here.</p>'}</section></div>`;
};
function allowSite(h){PAR.siteAsks=PAR.siteAsks.filter(x=>x!==h);if(!allowedSite(h))PAR.sites.push({u:h,n:siteName(h)});keep();toast(`${siteName(h)} is allowed`)}
/* Returns true when the click was about a website. */
function siteClick(d,redraw){
 if(d.allow)allowSite(d.allow);
 else if(d.deny){PAR.siteAsks=PAR.siteAsks.filter(x=>x!==d.deny);keep()}
 else if(d.drop){PAR.sites=PAR.sites.filter(s=>s.u!==d.drop);keep();toast(`${siteName(d.drop)} is blocked again`)}
 else return false;
 redraw();return true;
}
function siteSubmit(redraw){
 const h=siteOf($('#newsite').value);
 if(!h||allowedSite(h)){$('#sitebad').textContent=h?`${h} is already allowed.`:'That is not a website address. Try something like pbskids.org.';return}
 allowSite(h);redraw();$('#newsite').focus({preventScroll:true});
}
