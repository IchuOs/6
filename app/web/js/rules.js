/* Dates, chance and the time rules. No screen code here, so it can be tested on its own. */
const RULES=(()=>{
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* Why IchuOs is resting now ('' when it is open), and how many minutes are left. used is in seconds. */
function clockRules({now,limit,used,hours,from,to,bed,paused,bedNow}){
 const h=now.getHours()+now.getMinutes()/60,end=hours?Math.min(to,bed):24;
 let left=Math.max(0,Math.ceil(limit-used/60));
 if(hours)left=Math.min(left,Math.max(0,Math.ceil((end-h)*60)));
 const why=paused?'paused':bedNow?'bed':hours&&h>=bed?'bed':hours&&h<from?'early':hours&&h>=to?'late':used>=limit*60?'done':'';
 return{why,left:why&&why!=='paused'?0:left};
}
return{R,pick,mix,dateKey,clockRules};
})();
if(typeof module!=='undefined')module.exports=RULES;
