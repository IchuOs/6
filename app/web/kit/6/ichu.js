/* What an app may ask IchuOs for. Load it first: <script src="/kit/6/ichu.js"></script>. The guide is MAKING-APPS.md.
   An app runs in a locked box, so these messages are its only way to reach anything outside its own page. */
const ichu=(()=>{
 const send=(t,d)=>parent.postMessage({ichu:1,t,d},'*'),on={};let hello,started;
 const ready=new Promise(r=>{hello=r});
 addEventListener('message',e=>{
  if(e.source!==parent||e.data?.ichu!==1)return;const{t,d}=e.data;
  if(t==='hello'){Object.assign(api,{name:d.name,calm:d.calm,volume:d.volume??1,level:d.level??null,goal:d.goal??''});if(d.calm)document.documentElement.classList.add('calm');hello({name:d.name,saved:d.saved??null})}
  else on[t]?.forEach(f=>f());
 });
 /* Tells the play-time clock that someone is here. */
 let last=0;for(const n of['pointerdown','pointermove','keydown'])addEventListener(n,()=>{if(Date.now()-last>5000){last=Date.now();send('active')}},{capture:true,passive:true});
 addEventListener('contextmenu',e=>e.preventDefault());addEventListener('dragstart',e=>e.preventDefault());
 const api={
  name:'',calm:false,volume:1,
  /** IchuOs 6.1. How hard the parent wants it, 0 to 2, or null to let the app decide. Only for apps with "levels": 3 in app.json. */
  level:null,
  /** IchuOs 6.1. The skill the parent wants practiced most, or ''. */
  goal:'',
  /** Calls f({name, saved}) once, when IchuOs and the page are ready. Draw the first screen there. */
  start(f){if(started)return;started=1;const page=document.readyState==='loading'?new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true})):null;Promise.all([ready,page]).then(([h])=>f(h))},
  /** One finished question, for Parents. ok: right on the first try. given: the first wrong answer, when there was one.
      again: the question makes sense as words alone, so IchuOs may ask it once more on another day. other: one more wrong choice for then. */
  answer:({skill,ok,question='',given='',right='',again=false,other=''})=>send('answer',{skill:String(skill),ok:!!ok,question:String(question),given:String(given),right:String(right),again:again===true,other:String(other)}),
  /** One star, with the cheer. Give one for each question or round finished. */
  star:()=>send('star'),
  /** Says it aloud if the parent allows that, and keeps it for the speaker button. Use it for every question. */
  say:text=>send('say',String(text)),
  /** 'right', 'wrong', 'done', 'tap', or a number: a note in hertz. */
  sound:s=>send('sound',s),
  /** Keeps up to 20,000 letters of data (60,000 from IchuOs 6.1) for next time. It comes back in start as saved. */
  save:data=>send('save',data),
  /** Calls f when a break covers the app, and when it is over. */
  onpause:f=>(on.pause??=[]).push(f),onresume:f=>(on.resume??=[]).push(f),
  /** IchuOs 6.1. Shows the gear at the top right, and calls f when it is tapped. Settings of an app belong there, not on its main screen. */
  settings(f){(on.settings??=[]).push(f);send('settings')},
  /** IchuOs 6.1. Other colors behind the app than the two in app.json, light then dark, such as '#ffa63d'. */
  colors:(a,b)=>send('colors',[a,b]),
  int:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick:a=>a[Math.floor(Math.random()*a.length)],
  shuffle:a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])
 };
 send('ready');return api;
})();
