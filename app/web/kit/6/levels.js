/* Robot puzzles for Robo Coder and Bug Hunt. Works without a screen, so it can be tested. Needs route() from grid.js in the page only for checks.
   puzzle(stage) -> {lv, max, palette, answer, skill}. Stages: 0-1 arrows, 2-3 repeat, 4 turning, 5 turning with repeat, 6 if a wall. */
const PUZZLES=(()=>{
 const dx=[0,1,0,-1],dy=[-1,0,1,0],int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 const ARROWS=['U','G','D','H']; // up, right, down, left, by direction number
 /* Blocks every square that is not on the path, or only some of them so that there is room to think. */
 const board=(w,h,s,path,open)=>{const on=new Set(path.map(p=>p+''));const x=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(!on.has(a+','+b)&&Math.random()>open)x.push(a+','+b);const e=path.at(-1);return{w,h,s,g:[...e],x}};
 const walk=(x,y,moves)=>{const p=[[x,y]];for(const d of moves){x+=dx[d];y+=dy[d];p.push([x,y])}return p};
 const fits=(p,w,h)=>p.every(([x,y])=>x>=0&&y>=0&&x<w&&y<h)&&new Set(p.map(String)).size===p.length;
 function again(f){for(let i=0;i<5000;i++){const r=f();if(r)return r}throw Error('no puzzle')}
 /* Absolute arrows: a path with one or two corners. */
 const arrows=(corners,lens,w,h)=>again(()=>{const m=[];let d=int(0,3);for(let i=0;i<=corners;i++){const n=int(...lens);for(let j=0;j<n;j++)m.push(d);d=(d+pick([1,3]))%4}
  const s=[int(0,w-1),int(0,h-1)],p=walk(...s,m);if(!fits(p,w,h))return;return{lv:board(w,h,[...s,m[0]],p,.35),max:m.length+2,palette:ARROWS,answer:m.map(d=>({k:ARROWS[d]})),skill:'Steps in order'}});
 /* A short piece that is done again and again. */
 const repeat=(len,w,h)=>again(()=>{const piece=len===1?[int(0,3)]:Array.from({length:len},()=>int(0,3)),n=len===1?int(4,5):len===2?int(2,4):2;if(len>1&&new Set(piece).size===1)return;
  const m=Array.from({length:n},()=>piece).flat(),s=[int(0,w-1),int(0,h-1)],p=walk(...s,m);if(!fits(p,w,h))return;
  return{lv:board(w,h,[...s,m[0]],p,.15),max:len+1,palette:[...ARROWS,'R'],answer:[{k:'R',n,in:piece.map(d=>({k:ARROWS[d]}))}],skill:'Using repeat'}});
 const trace=(s,d,prog,out)=>{for(const b of prog){if(b.k==='R')for(let i=0;i<b.n;i++)[s,d]=trace(s,d,b.in,out);else if(b.k==='A')d=(d+1)%4;else if(b.k==='L')d=(d+3)%4;else{s=[s[0]+dx[d],s[1]+dy[d]];out.push(s)}}return[s,d]};
 /* The robot turns on the spot and walks the way it looks. */
 const turns=(prog,w,h,extra,skill,open=.2)=>again(()=>{const a=prog(),s=[int(0,w-1),int(0,h-1)],d=int(0,3),out=[s];trace(s,d,a,out);if(!fits(out,w,h))return;const size=l=>l.reduce((n,b)=>n+1+(b.in?size(b.in):0),0);return{lv:board(w,h,[...s,d],out,open),max:size(a)+extra,palette:skill==='Using repeat'?['F','L','A','R']:['F','L','A'],answer:a,skill}});
 const F=n=>Array.from({length:n},()=>({k:'F'})),T=()=>({k:pick(['L','A'])});
 /* One rule solves the whole path: walk, and turn the same way at every wall. */
 const wall=()=>again(()=>{const t=pick(['L','A']),w=6,h=5;let s=[int(0,w-1),int(0,h-1)],d=int(0,3);const d0=d,p=[s],legs=int(2,4),must=[];let len=0;
  for(let i=0;i<legs;i++){const n=int(1,4);for(let j=0;j<n;j++){s=[s[0]+dx[d],s[1]+dy[d]];p.push(s)}len+=n;if(i<legs-1)must.push([s[0]+dx[d],s[1]+dy[d]]);if(i<legs-1)d=(d+(t==='A'?1:3))%4}
  if(len<4||!fits(p,w,h)||must.some(m=>p.some(q=>q+''===m+'')))return;const lv=board(w,h,[...p[0],d0],p,0);
  return{lv,max:4,palette:['F','L','A','U1','W'],answer:[{k:'U1',in:[{k:'W',in:[{k:t}]},{k:'F'}]}],skill:'Using if'}});
 const STAGES=[()=>arrows(0,[2,3],5,4),()=>arrows(pick([1,2]),[1,3],5,4),()=>repeat(1,6,5),()=>repeat(pick([2,2,3]),6,5),
  ()=>turns(()=>[...F(int(1,3)),T(),...F(int(1,3)),...(Math.random()<.5?[T(),...F(int(1,2))]:[])],5,4,2,'Turning left and right',.35),
  ()=>turns(()=>{const t=T(),u={k:t.k==='L'?'A':'L'};return[{k:'R',n:int(2,3),in:[...F(1),t,...F(1),u]}]},6,5,0,'Using repeat',.1),wall];
 /* Plays a program on a board, the same way the page does. Says whether it ends on the goal. */
 function solves(lv,prog){
  let[x,y,d]=lv.s,n=0;const free=(a,b)=>a>=0&&b>=0&&a<lv.w&&b<lv.h&&!lv.x.includes(a+','+b),home=()=>x===lv.g[0]&&y===lv.g[1];
  const go=l=>{for(const b of l){if(++n>400)throw 0;if(b.k==='R')for(let i=0;i<b.n;i++)go(b.in);else if(b.k==='U1'){while(!home()){if(!b.in.length||++n>400)throw 0;go(b.in)}}else if(b.k==='W'){if(!free(x+dx[d],y+dy[d]))go(b.in)}
   else if(b.k==='A')d=(d+1)%4;else if(b.k==='L')d=(d+3)%4;else{const i=ARROWS.indexOf(b.k);if(i>=0)d=i;if(!free(x+dx[d],y+dy[d]))throw 0;x+=dx[d];y+=dy[d]}}};
  try{go(prog)}catch(e){if(e)throw e;return false}return home();
 }
 return{stages:STAGES.length,puzzle:i=>STAGES[i](),solves,ARROWS};
})();
if(typeof module!=='undefined')module.exports=PUZZLES;
