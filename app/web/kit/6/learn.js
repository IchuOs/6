/* IchuOs 6.1. For learning apps with a question and a few answers. Load after ichu.js and play.js, with learn.css, inside <body> after
   <main id="stage"></main>. Skills picks what to ask, choices checks the answer, win gives the star and goes on. See the math app. */
const stage=$('#stage');
/** What to ask next. levels lists the skills at easy, medium and hard. Moves up after 8 of 10 right first try, down after three
    misses in a row, unless the parent chose a level. The parent's goal comes up about two times in three. Keep .data with ichu.save. */
function Skills(saved,levels){
 let l=Math.min(levels.length-1,Math.max(0,saved?.l|0)),run=Array.isArray(saved?.run)?saved.run.slice(-10):[];const all=new Set(levels.flat());
 return{get level(){return Math.min(levels.length-1,ichu.level??l)},get data(){return{l,run}},
  next(){return all.has(ichu.goal)&&Math.random()<.65?ichu.goal:ichu.pick(levels[this.level])},
  done(ok){run=[...run,ok?1:0].slice(-10);if(run.length===10&&run.filter(Boolean).length>=8&&l<levels.length-1){l++;run=[]}else if(run.length>=3&&!run.slice(-3).some(Boolean)&&l>0){l--;run=[]}}};
}
/** The star and the cheer, then next. */
function win(next){const here=stage.firstElementChild;ichu.star();setTimeout(()=>{if(stage.firstElementChild===here)next()},ichu.calm?1000:1500)}
/** The buttons in box are the answers. Right: keeps the record, calls done, and goes to next. */
function choices(box,right,{skill,question,finished},next,done){
 let over=false,wrong='';const all=[...box.querySelectorAll('button')].map(b=>b.textContent);right=String(right);
 for(const b of box.querySelectorAll('button'))b.onclick=()=>{
  if(over)return;
  if(b.textContent!==right){wrong||=b.textContent;return no(b)}
  over=true;if(skill){ichu.answer({skill,ok:!wrong,question,given:wrong,right,again:true,other:all.find(v=>v!==right&&v!==wrong)??''});finished?.(!wrong)}
  b.classList.add('yes');done?.();win(next);
 };
}
