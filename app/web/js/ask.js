/* Ask Why, Story Star, and the parent's AI page. Nothing written by AI reaches the child before the parent approves it. */
let HELP=null;
async function helper(d){
 const r=await api('helper',d).catch(()=>({error:'IchuOs did not answer.'}));if(r.status===401){expired();return null}
 if(r.drafts)HELP=r;if(r.library)given.library=r.library;if(r.error)toast(r.error);return r;
}
const wait1=n=>n?`<p class="soon">${n===1?'One is':`${n} are`} with your grown-up.</p>`:'';
const picOf=n=>`<img src="kit/6/pictures/${esc(n)}.svg" alt="">`;

/* ---- Ask Why ---- */
APPS.push({id:'why',n:'Ask Why',cat:'Learn',store:1,d:'Ask a question. A grown-up looks at the answer first, then you can hear it.',a:'#5fa8ff',b:'#1c5fe0',art:'<path d="M12 18H88V70H52L32 90V70H12Z" fill="#fff"/><path d="M70 18H88V70H52L46 76Q84 60 70 18Z" fill="#d5dcf1"/><path d="M38 38q2-12 13-12t12 11q0 8-8 11-4 2-4 8" fill="none" stroke="#d6246a" stroke-width="8" stroke-linecap="round"/><circle cx="51" cy="65" r="5" fill="#d6246a"/>'},
 {id:'tale',n:'Story Star',cat:'Create',store:1,d:'Pick a hero, a place and a problem, and get your own story book.',a:'#33d1c9',b:'#07879b',art:'<path d="M50 6l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 38l30-4Z" fill="#ffd23f"/><path d="M50 6l13 28 30 4-22 21 6 31-27-15Q70 50 50 6Z" fill="#f2b600"/><circle cx="40" cy="50" r="5" fill="#1b1238"/><circle cx="62" cy="50" r="5" fill="#1b1238"/><path d="M42 62q9 8 18 0" stroke="#1b1238" stroke-width="4" fill="none" stroke-linecap="round"/>'});
const IDEA=['Why is the sky blue?','Why do cats purr?','Why does the moon change?','How do fish breathe?','Why do we need sleep?','How do planes fly?','Why do leaves fall?','What makes thunder?','How do bees make honey?','Why is the sea salty?','How does a seed know which way is up?','Why do we have two eyes?'];
let heard=null;
VIEW.why=()=>{
 const l=given.library.filter(x=>x.kind==='why'),show=l.find(x=>x.id===heard);$('#score').style.display='none';
 if(show){stage.innerHTML=`<div class="why1"><div class="pane"><div class="wp">${picOf(show.picture)}</div><div><h3>${esc(show.q)}</h3><p>${esc(show.answer)}</p>${show.try_it?`<p class="try">${esc(show.try_it)}</p>`:''}</div></div><button class="get have" data-w="back">More questions</button></div>`;tell(`${show.q} ${show.answer} ${show.try_it}`)}
 else{const i=mix(IDEA.filter(q=>!l.some(x=>x.q===q))).slice(0,3);hush();
  stage.innerHTML=`<div class="why1"><form class="pane askbox"><h3>What do you want to know?</h3><div class="addsite"><input id="wq" data-go="Ask" maxlength="140" autocomplete="off" aria-label="Your question" placeholder="Why…"><button class="get">Ask</button></div><div class="ideas2">${i.map(q=>`<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>${wait1(given.drafts)}</form>${l.length?`<div class="answers2">${l.map(x=>`<button data-h="${x.id}" class="${my.heard?.includes(x.id)?'':'new'}">${picOf(x.picture)}<b>${esc(x.q)}</b></button>`).join('')}</div>`:''}</div>`;tell('What do you want to know?')}
 const send=async q=>{if(q.trim().length<4)return $('#wq')?.focus();hideBoard();const r=await api('ask',{kind:'why',q}).catch(()=>({error:'That did not work.'}));if(r.status!==200)return toast(r.error||'That did not work.');given.drafts=r.drafts;tune([523,659,784]);VIEW.why();toast('Good question! Your grown-up will look at the answer.')};
 stage.onsubmit=e=>{e.preventDefault();send($('#wq').value)};
 stage.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q)send(b.dataset.q);else if(b.dataset.h){heard=b.dataset.h;if(!my.heard?.includes(heard)){my.heard=[heard,...my.heard||[]].slice(0,80);keep()}VIEW.why()}else if(b.dataset.w){heard=null;VIEW.why()}};
};

/* ---- Story Star ---- */
const HEROES=[['me','Me',''],['cat','a cat','cat'],['dog','a dog','dog'],['fox','a fox','fox'],['frog','a frog','frog'],['lion','a lion','lion'],['panda','a panda','panda'],['robot','a robot','robot'],['monkey','a monkey','monkey'],['tiger','a tiger','tiger'],['duck','a duck','duck']];
const WHERE=[['space','In space','rocket'],['sea','Under the sea','fish'],['forest','In a forest','tree'],['castle','In a castle','crown'],['school','At school','book'],['island','On an island','shell']];
const WHAT=[['lost','Something is lost','key'],['dark','The lights go out','moon'],['noise','A strange noise','bell'],['friend','A sad new friend','heart'],['stuck','Somebody is stuck','kite'],['cake','The cake is gone','cake']];
/* Stories IchuOs can tell by itself. H is the hero, P the place. */
const PLACE1={space:['up in space','The stars were bright all around.','rocket'],sea:['under the sea','Little bubbles went up and up.','fish'],forest:['in a deep green forest','The leaves went swish, swish.','tree'],castle:['in an old castle','It had ninety-nine stairs.','crown'],school:['at school','The bell had just rung.','book'],island:['on a small island','The sand was warm.','shell']};
const PLOT={
 lost:['The lost key',[['H had a small gold key. But today the key was gone!','key'],['H looked up. H looked down. No key.','box'],['Then H stopped and thought. Where was I this morning?','sun'],['H went back, one step at a time. Something was shining in the grass.','star'],['There it was! The little key was waiting. H jumped for joy.','key']]],
 dark:['When the lights went out',[['Click! All at once it was dark.','moon'],['H held very still. One breath in. One breath out.','cloud'],['After a while, H could see a little. A tiny light was blinking.','bee'],['H followed the light and found the big switch. Click!','star'],['It was bright again. The dark was not so bad, said H.','sun']]],
 noise:['The strange noise',[['Bump! Bump! What was that noise?','bell'],['H wanted to hide. But H wanted to know, too.','box'],['H walked closer. Bump! It came from behind a big box.','box'],['H looked. It was a little ball, rolling into a drum!','drum'],['H laughed and played along. Bump, bump, bum!','drum']]],
 friend:['The new friend',[['Somebody new sat all alone. It was a small teddy.','teddy'],['H said hello. The teddy looked at the floor.','teddy'],['H sat down, too, and waited. Waiting can be kind.','heart'],['Do you like to play ball? asked H. The teddy nodded.','ball'],['They played until the sun went down. Now there were two friends.','sun']]],
 stuck:['Stuck up high',[['Help! called a small voice. A chick was stuck up high.','chick'],['H jumped. Too low! H jumped again. Still too low!','kite'],['H did not give up. H looked for something to stand on.','box'],['H put one box on top of another. Up, up, up!','box'],['Got you! said H. The chick gave H a big hug.','chick']]],
 cake:['Who took the cake?',[['It was a birthday! But the cake was gone.','cake'],['H found one crumb. Then one more. Then one more!','cookie'],['The crumbs went all the way to the door.','house'],['Behind the door was a hungry little duck. Sorry, said the duck.','duck'],['H smiled. Let us bake a new one, together! And they did.','cake']]]};
function tell1(h,p,w){const n=h==='me'?PAR.name:HEROES.find(x=>x[0]===h)[1].replace(/^a /,'').replace(/^./,c=>c.toUpperCase()),P=PLACE1[p],[t,l]=PLOT[w];return{id:'t'+Date.now().toString(36),title:t,hero:h,pages:[{text:`Once, ${n} was ${P[0]}. ${P[1]}`,picture:h==='me'?P[2]:h},...l.map(([x,q])=>({text:x.replace(/\bH\b/g,n),picture:q}))]}}
my.tales??=[];
let pickT=[];
VIEW.tale=()=>{
 const step=pickT.length,[q,l]=[['Who is the hero?',HEROES],['Where are they?',WHERE],['What goes wrong?',WHAT]][step]||[],news=given.library.filter(x=>x.kind==='story');$('#score').style.display='none';
 if(step===3){const t=tell1(...pickT),k=[...pickT];pickT=[];my.tales=[t,...my.tales].slice(0,12);keep();tune([523,659,784,1047]);return readBook(asBook(t),()=>VIEW.tale(),given.ai?{label:'Ask for a brand-new one',go:async()=>{const r=await api('ask',{kind:'story',hero:k[0],place:k[1],trouble:k[2]}).catch(()=>({}));if(r.status===200){given.drafts=r.drafts;toast('Your grown-up reads it first. Then it is in your books.')}else toast(r.error||'That did not work.')}}:null)}
 const mine=[...news,...my.tales];
 stage.innerHTML=`<div class="why1"><div class="pane askbox"><h3>${q}</h3><div class="pick4 ${step?'six':''}">${l.map(([k,n,p])=>`<button data-k="${k}">${p?picOf(p):`<span class="fav big2">${esc(PAR.name[0].toUpperCase())}</span>`}<b>${esc(k==='me'?PAR.name:n)}</b></button>`).join('')}</div>${step?'<button class="get have" data-b="1">Back</button>':wait1(given.drafts)}</div>${!step&&mine.length?`<div class="answers2">${mine.map(x=>`<button data-r="${x.id}">${picOf(x.pages[0].picture)}<b>${esc(fillName(x.title))}</b></button>`).join('')}</div>`:''}</div>`;
 tell(q);stage.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){pickT.push(b.dataset.k);note(520,.1);VIEW.tale()}else if(b.dataset.b){pickT.pop();VIEW.tale()}else if(b.dataset.r)readBook(asBook(mine.find(x=>x.id===b.dataset.r)),()=>VIEW.tale())};
};
const fillName=t=>t.replace(/\bNAME\b/g,PAR.name),asBook=t=>({id:t.id,t:fillName(t.title),p:t.pages.map(p=>[fillName(p.text),p.picture])});

/* ---- Parents: AI and questions ---- */
const ID=x=>`data-ai="${x}"`;
const draftCard=x=>{
 const o=x.out,head=x.kind==='why'?x.q:`A story: ${HEROES.find(h=>h[0]===x.hero)?.[0]==='me'?PAR.name:HEROES.find(h=>h[0]===x.hero)?.[1]}, ${WHERE.find(h=>h[0]===x.place)?.[1].toLowerCase()}. ${WHAT.find(h=>h[0]===x.trouble)?.[1]}.`;
 const pics=p=>`<select data-f="picture" aria-label="Picture">${PICS1.map(n=>`<option${n===p?' selected':''}>${n}</option>`).join('')}</select>`;
 return`<section class="wide draft" data-id="${x.id}"><div class="line"><h3>${esc(head)}</h3><span class="tag ${x.state==='ready'?'good':x.state==='failed'?'low':'wait'}">${{new:'Waiting for you',writing:'AI is writing…',ready:'Read it first',failed:'No draft'}[x.state]}</span></div>${x.why?`<p class="bad">${esc(x.why)}</p>`:''}
 ${x.kind==='why'?`${o?.ask_grown_up?'<p class="bad">The AI says this one is better talked about with you.</p>':''}<label class="fld">Your child hears this<textarea data-f="answer" rows="4" maxlength="600" placeholder="Write a short answer in your own words.">${esc(o?.answer||'')}</textarea></label><label class="fld">Something to try together (you can leave it empty)<input data-f="try_it" maxlength="200" value="${esc(o?.try_it||'')}"></label><label class="fld short">Picture${pics(o?.picture||'star')}</label>`
 :o?`<label class="fld">Title<input data-f="title" maxlength="50" value="${esc(fillName(o.title))}"></label>${o.pages.map((p,i)=>`<div class="pg"><label class="fld">Page ${i+1}<textarea data-f="text" rows="2" maxlength="260">${esc(fillName(p.text))}</textarea></label>${pics(p.picture)}</div>`).join('')}`:''}
 ${o?.note?`<p class="note1"><b>For you:</b> ${esc(fillName(o.note))}</p>`:''}<div class="acts3">${x.kind==='why'||o?`<button class="pill on" ${ID('approve')}>Approve</button>`:''}${HELP.on&&x.state!=='writing'?`<button class="pill" ${ID('write')}>${o?'Write another':'Let AI write a draft'}</button>`:''}<button class="pill" ${ID('drop')}>Not this one</button></div></section>`;
};
const PICS1='apple ball balloon bed bee bell boat book bottle box bread bug bus cake camel car cat chick cloud coin cookie corn cow crab crown cup dog drum duck egg fish flag flower fox frog hat heart hedgehog hen house jam kangaroo key kite leaf lion llama log mango monkey moon moose mug panda pig pizza potato rice robot rock rocket sheep shell ship snail star sun taco tea teddy tiger toucan tree'.split(' ');
TABS.ai=()=>{
 if(!HELP)return'<section class="wide"><p>Looking…</p></section>';const lib=given.library;
 return`${HELP.drafts.map(draftCard).join('')||`<section class="wide"><h3>No questions waiting</h3><p>When ${esc(PAR.name)} asks something in Ask Why, it comes here. You read the answer first, change it if you like, and approve it.</p></section>`}
 <section><h3>AI helper</h3>${HELP.on?`<p>On, with the key that ends in <b>${esc(HELP.end)}</b>. It writes drafts. ${esc(PAR.name)} sees only what you approve.</p><p>Used this month: <b>$${HELP.spent.toFixed(2)}</b> of $${HELP.limit}</p>${seg('lim',[[2,'$2'],[5,'$5'],[10,'$10'],[20,'$20']],HELP.limit,'Monthly limit')}<button class="pill" ${ID('forget')}>Remove the key</button>`
 :`<p>Off. Ask Why works without it: you write the answers yourself. With it, AI writes a first draft for you.</p><p>It uses Claude, and the company Anthropic charges your account for each draft, about 2 to 5 cents. Make a key at <b>platform.claude.com</b>, then paste it here.</p><form class="addsite" data-form="key"><input id="aikey" data-go="On" type="password" autocomplete="off" spellcheck="false" aria-label="Key" placeholder="sk-ant-…"><button class="pill on">Switch on</button></form><p class="bad" id="keybad" role="alert"></p>`}</section>
 <section><h3>What is sent</h3><p>The question or the story choices, and for the letter the week’s numbers. Never a photo, a sound or ${esc(PAR.name)}’s name: if the name is in a question, it is taken out first.</p>${lib.length?`<h3>Approved</h3><div class="sites">${lib.slice(0,12).map(x=>`<article data-id="${x.id}"><div><b>${esc(x.kind==='why'?x.q:fillName(x.title))}</b><p>${x.kind==='why'?'Question':'Story'}</p></div><button class="pill" ${ID('drop')}>Remove</button></article>`).join('')}</div>`:''}</section>`;
};
let aiT;
async function aiOpen(){clearTimeout(aiT);const was=JSON.stringify(HELP);await helper({do:'status'});if(tab==='ai'&&cur==='parents'&&unlocked){if(JSON.stringify(HELP)!==was&&!stage.contains(document.activeElement?.closest?.('textarea,input')))redraw();if(HELP?.drafts.some(x=>x.state==='writing'))aiT=setTimeout(aiOpen,2500)}}
/* Returns true when the click was about the AI page. */
function aiClick(d,b){
 if(d.lim){helper({do:'limit',limit:+d.lim}).then(redraw);return true}if(!d.ai)return false;
 const box=b.closest('[data-id]'),id=box?.dataset.id,val=f=>box.querySelector(`[data-f=${f}]`)?.value;let out;
 if(d.ai==='approve')out=box.querySelector('.pg')?{title:val('title'),pages:[...box.querySelectorAll('.pg')].map(p=>({text:p.querySelector('textarea').value,picture:p.querySelector('select').value}))}:{answer:val('answer'),try_it:val('try_it'),picture:val('picture')};
 helper({do:d.ai,id,out}).then(r=>{if(!r)return;given.drafts=HELP.drafts.length;if(!r.error&&d.ai==='approve')toast(`${PAR.name} can see it now`);if(!r.error||d.ai==='write')redraw();if(d.ai==='write')aiOpen()});return true;
}
async function aiSubmit(f){if(f.dataset.form!=='key')return false;const b=f.querySelector('button'),k=$('#aikey').value.trim();b.disabled=true;b.textContent='Checking…';const r=await helper({do:'key',key:k});if(r&&!r.error){given.ai=true;toast('The AI helper is on')}redraw();if(r?.error)$('#keybad').textContent=r.error;return true}
