/* A board of squares with a robot on it. Load after play.js.
   lv={w,h,s:[x,y,d],g:[x,y],x:['1,2',…]}  d: 0 up, 1 right, 2 down, 3 left. x are the squares that are blocked.
   const w=Board(el,lv,{who:'robot'|'dino',look:'park'|'space'|'paper'});  await w.fwd(); await w.turn(1); await w.go(dir); w.wall(); w.home(); w.reset() */
const GRIDLOOK={park:['#bfe9a8','#aadf93','#e9d9b4'],space:['#4a4193','#3f3784','#8f86d6'],paper:['#fffdf6','#f7f2e4','#cfc4a4'],sea:['#a9e4f2','#95d9ec','#e8d6a4']};
const ROBO='<rect x="-42" y="-22" width="14" height="46" rx="7" fill="#1b1238"/><rect x="28" y="-22" width="14" height="46" rx="7" fill="#1b1238"/><rect x="-33" y="-32" width="66" height="66" rx="22" fill="#f0343c"/><path d="M14-32a22 22 0 0 1 19 22v22a22 22 0 0 1-22 22h-12q26-30 15-66Z" fill="#b81637" opacity=".7"/><rect x="-24" y="-25" width="48" height="26" rx="13" fill="#1b1238"/><circle cx="-10" cy="-12" r="6" fill="#5ff0ee"/><circle cx="10" cy="-12" r="6" fill="#5ff0ee"/><path d="M0-47l12 12h-24z" fill="#ffd23f"/>';
const DINOTOP='<path d="M-8 30Q0 56 8 30Z" fill="#129a5b"/><g fill="#129a5b"><circle cx="-27" cy="-8" r="10"/><circle cx="27" cy="-8" r="10"/><circle cx="-25" cy="22" r="10"/><circle cx="25" cy="22" r="10"/></g><ellipse cy="6" rx="26" ry="32" fill="#3fb96b"/><path d="M0-24l7 12H-7ZM0-6l7 12H-7ZM0 12l7 12H-7Z" fill="#ffd23f"/><ellipse cy="-30" rx="19" ry="17" fill="#3fb96b"/><circle cx="-9" cy="-36" r="5" fill="#fff"/><circle cx="9" cy="-36" r="5" fill="#fff"/><circle cx="-9" cy="-38" r="2.500" fill="#1b1238"/><circle cx="9" cy="-38" r="2.500" fill="#1b1238"/>';
const GOALS={star:'<path d="M0-38l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ffd23f" stroke="#e08a00" stroke-width="5" stroke-linejoin="round"/>',apple:'<path d="M0-18Q-34-34-36 4Q-34 40-12 38Q0 33 12 38Q34 40 36 4Q34-34 0-18Z" fill="#f0343c"/><path d="M12 38Q34 40 36 4Q34-24 14-22Q28 8 12 38Z" fill="#b81637"/><path d="M0-18Q-2-34 8-40M2-26q14-14 24-6q-8 14-24 6" stroke="#0b7a4b" stroke-width="5" fill="#3fb96b" stroke-linejoin="round"/>'};
const ROCK={park:'<path d="M-38 34Q-42-8-12-24T34-4Q46 16 38 34Z" fill="#8a7db0"/><path d="M-38 34Q-42-8-12-24q16-4 24 1Q-18 0-14 34Z" fill="#b3a8d2"/>',space:'<circle r="34" fill="#8f86d6"/><circle cx="-10" cy="-10" r="10" fill="#6d63bd"/><circle cx="14" cy="8" r="7" fill="#6d63bd"/><circle cx="-8" cy="17" r="5" fill="#6d63bd"/>',paper:'<path d="M-34 34L-6-26 10 4 18-8 38 34Z" fill="none" stroke="#7c8aa0" stroke-width="6" stroke-linejoin="round"/>',sea:'<path d="M-36 34Q-44 0-16-8Q-12-34 8-26Q34-22 32 6Q44 14 38 34Z" fill="#e58a5c"/><path d="M-36 34Q-44 0-16-8Q-22 14-14 34Z" fill="#f5b08a"/>'};
const DX=[0,1,0,-1],DY=[-1,0,1,0];
function Board(el,lv,{who='robot',look='park',goal='star',gap=360}={}){
 let x,y,d,turns,gone=new Set;const key=(a,b)=>a+','+b,[c1,c2,edge]=GRIDLOOK[look];
 const at=(a,b)=>`translate(${a*100+50} ${b*100+50})`;
 el.querySelector('svg.board')?.remove();
 el.insertAdjacentHTML('beforeend',`<svg class="board" viewBox="-12 -12 ${lv.w*100+24} ${lv.h*100+24}" role="img" aria-label="A board with ${lv.w*lv.h} squares"><rect x="-10" y="-10" width="${lv.w*100+20}" height="${lv.h*100+20}" rx="26" fill="${edge}"/>${Array.from({length:lv.w*lv.h},(_,i)=>{const a=i%lv.w,b=i/lv.w|0;return`<rect x="${a*100+3}" y="${b*100+3}" width="94" height="94" rx="18" fill="${(a+b)%2?c2:c1}" data-c="${a},${b}"/>`}).join('')}<g class="trail"></g>${lv.x.map(c=>{const[a,b]=c.split(',');return`<g transform="${at(a,b)}" data-rock="${c}" pointer-events="none">${ROCK[look]}</g>`}).join('')}${lv.g?`<g transform="${at(...lv.g)}" pointer-events="none"><g class="goal">${GOALS[goal]}</g></g>`:''}<g class="who" pointer-events="none"><g class="spin"><g class="body">${who==='dino'?DINOTOP:ROBO}</g></g></g></svg>`);
 const svg=el.querySelector('svg.board'),g=svg.querySelector('.who'),s=svg.querySelector('.spin'),trail=svg.querySelector('.trail');
 const place=()=>{g.style.transform=`translate(${x*100+50}px,${y*100+50}px)`;s.style.transform=`rotate(${turns*90}deg)`};
 const ease=on=>{const t=on&&!ichu.calm?`transform ${gap*.8}ms ease-in-out`:'none';g.style.transition=s.style.transition=t};
 const inside=(a,b)=>a>=0&&b>=0&&a<lv.w&&b<lv.h&&!lv.x.includes(key(a,b));
 const api={svg,get x(){return x},get y(){return y},get d(){return d},get home(){return!!lv.g&&x===lv.g[0]&&y===lv.g[1]},
  reset(){[x,y,d]=lv.s;turns=d;ease(false);place();trail.innerHTML='';g.getBoundingClientRect()},
  wall:()=>!inside(x+DX[d],y+DY[d]),
  async fwd(){ease(true);const a=x+DX[d],b=y+DY[d];if(!inside(a,b)){ichu.sound('wrong');if(!ichu.calm)g.animate([{translate:'0 0'},{translate:`${DX[d]*26}px ${DY[d]*26}px`},{translate:'0 0'}],{duration:300});await wait(gap);return false}
   trail.insertAdjacentHTML('beforeend',`<circle cx="${x*100+50}" cy="${y*100+50}" r="9" fill="#1b1238" opacity=".22"/>`);x=a;y=b;place();ichu.sound(440+40*(x+lv.h-y));await wait(gap);return true},
  async turn(t){ease(true);turns+=t;d=((turns%4)+4)%4;place();await wait(gap);return true},
  async go(n){let t=n-d;if(t===3)t=-1;if(t===-3)t=1;if(t){ease(true);turns+=t;d=n;place();await wait(gap*.5)}return api.fwd()},
  cheer(){if(!ichu.calm)svg.querySelector('.who .body').animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(360deg) scale(1.3)'},{transform:'rotate(720deg) scale(1)'}],{duration:900,easing:'ease-in-out'})}};
 api.reset();return api;
}
/** The shortest way from the start to the goal as directions, or null. Used to make sure a board can be finished. */
function route(lv){
 const q=[[lv.s[0],lv.s[1],[]]],seen=new Set([lv.s[0]+','+lv.s[1]]);
 while(q.length){const[x,y,p]=q.shift();if(x===lv.g[0]&&y===lv.g[1])return p;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d],c=a+','+b;if(a<0||b<0||a>=lv.w||b>=lv.h||lv.x.includes(c)||seen.has(c))continue;seen.add(c);q.push([a,b,[...p,d]])}}return null;
}
