/* Play time: counts real minutes, dims the sky, and closes apps when a limit set in Parents is reached. */
const IDLE=3*60e3,WIGGLE=20*60;
/* What a parent did just for today: extra minutes, pause, bedtime. */
function today(){if(PAR.today.day!==dateKey())PAR.today={day:dateKey()};return PAR.today}
const bonus=()=>my.bonus.day===dateKey()?my.bonus.min:0;
const limit=()=>PAR[weekend()?'we':'wk']+(today().extra||0)+bonus();
function rest(){
 const t=today(),[from,to]=PAR[weekend()?'hwe':'hwk'];
 return RULES.clockRules({now:new Date(),limit:limit(),used:secsOn(0),hours:PAR.hrs,from,to,bed:PAR.bed,paused:t.paused,bedNow:t.bed});
}
const counts=id=>{const c=id&&find(id).cat;return!!c&&c!=='IchuOs'};
const capped=id=>PAR.cap[id]&&secs(id,0)>=PAR.cap[id]*60;
/* '' when the app may open, or what to tell the child. */
function blocked(id){
 if(rest().why)return'IchuOs is resting now.';
 if(PAR.hide.includes(id))return'This one is put away for now.';
 return capped(id)?`That was all the ${find(id).n} for today. Pick another one!`:'';
}
let touched=Date.now(),sinceWiggle=0,warned='';
for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>{touched=Date.now()},{capture:true,passive:true});
/* Adds the time since the last look to the open app. Time away from the laptop is not counted. */
function stamp(){
 /* Clicks inside a website do not reach this page, so an open website always counts as playing. */
 if(SITE.showing)touched=Date.now();
 const now=Date.now(),gap=(now-since)/1000;since=now;
 if(!counts(cur)||document.hidden||now-touched>IDLE||!(gap>0)||gap>30)return;
 const d=my.days[dateKey()]??={};d[cur]=Math.round(((d[cur]||0)+gap)*10)/10;sinceWiggle+=gap;
}
document.addEventListener('visibilitychange',stamp);
function earn(){if(!PAR.earn||!['Learn','Programming'].includes(group(find(cur))))return;if(my.bonus.day!==dateKey())my.bonus={day:dateKey(),min:0};if(my.bonus.min<15){my.bonus.min+=5;toast('Five stars! 5 more minutes to play.')}}

const REST={paused:()=>['Taking a break','A grown-up paused play. Back soon!'],bed:()=>['Time to sleep','The world is sleeping. See you tomorrow!'],done:()=>['All done for today','That was a lot of fun. See you tomorrow!'],
 early:()=>['Not open yet',`IchuOs opens at ${hr(PAR[weekend()?'hwe':'hwk'][0])}.`],late:()=>['Closed for today','See you tomorrow!']};
function sky(r=rest()){
 const m=r.left,top=Math.max(1,limit());sun.max=top;sun.value=Math.min(m,top);
 /* With the sunset warning on, the sky stays bright until 10 minutes are left. */
 const p=r.why&&r.why!=='paused'?0:m>10||!PAR.wind?Math.max(.62,m/top):m/10*.45,n=clamp((.26-p)/.2);
 root.setProperty('--n',n.toFixed(3));root.setProperty('--s',clamp(1-Math.abs(p-.3)/.28).toFixed(3));
 root.setProperty('--sx',(92-Math.min(1,p)*38)+'%');root.setProperty('--sy',(84-Math.sin(clamp(p*.9+.05)*Math.PI*.62)*70)+'%');
 $('#left').textContent=m?m+' min left':'All done';
 $('#sleep').classList.toggle('on',!!r.why);$('#sleep').inert=!r.why;
 if(r.why){const[h,t]=REST[r.why]();$('#sleep h2').textContent=h;$('#sleep p').textContent=t}
}
let lastDay=dateKey(),saved=Date.now();
function beat(){
 stamp();
 if(lastDay!==dateKey()){lastDay=dateKey();setDays();warned='';prune()}
 const r=rest();sky(r);
 if(counts(cur)||cur&&!['parents','setup','install'].includes(cur)){
  if(r.why){close();$('#wiggle').hidden=true}
  else if(capped(cur)){const n=find(cur).n;close();toast(`That was all the ${n} for today. Pick another one!`)}
  else if(PAR.wind&&(r.left===10||r.left===2)&&warned!==dateKey()+r.left){warned=dateKey()+r.left;toast(r.left===2?'Two more minutes. Finish up!':'The sun is going down. 10 more minutes!')}
  else if(PAR.brk&&sinceWiggle>=WIGGLE&&$('#wiggle').hidden)wiggle();
 }
 if(Date.now()-saved>15e3){saved=Date.now();keep()}
}
function wiggle(){
 sinceWiggle=0;const w=$('#wiggle'),b=$('#wigdone');let n=15;w.hidden=false;b.disabled=true;SITE.cover(true);tellBox('pause');if(PAR.read)talk('Wiggle time! Stand up and shake like jelly.');
 const go=()=>{b.innerHTML=n?`Ready in <span>${n}</span>`:'I wiggled!';if(!n--){b.disabled=false;return b.focus()}setTimeout(go,1000)};go();
 b.onclick=()=>{w.hidden=true;SITE.cover(false);tellBox('resume');tune([523,659,784])};
}
/* Keeps two months of days. */
function prune(){const old=dateKey(ago(62));for(const o of[my.days,my.ans])for(const k of Object.keys(o))if(k<old)delete o[k]}
function tick(){
 const d=new Date(),h=d.getHours();
 $('#time').textContent=(h%12||12)+':'+String(d.getMinutes()).padStart(2,'0');
 $('#date').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 $('#greet').textContent=`Good ${h<12?'morning':h<17?'afternoon':'evening'}, ${PAR.name}!`;
}
