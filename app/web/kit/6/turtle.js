/* A pen that draws while it walks. Load after play.js. const t=Turtle(el); await t.forward(80); t.right(90); t.color('#f0343c') */
function Turtle(el,{size=8}={}){
 el.innerHTML='<svg viewBox="-160 -160 320 320" role="img" aria-label="Drawing"><g class="ink" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g class="pen"><path d="M22 0L-14-15-6 0-14 15Z" fill="#1b1238" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g></svg>';
 const svg=$('svg',el),ink=$('.ink',el),pen=$('.pen',el);let x,y,h,c,box;
 const put=()=>pen.setAttribute('transform',`translate(${x} ${y}) rotate(${h})`);
 const fit=()=>{const m=34,[a,b,d,e]=box,w=Math.max(150,d-a+m*2,e-b+m*2);svg.setAttribute('viewBox',`${(a+d-w)/2} ${(b+e-w)/2} ${w} ${w}`)};
 const api={clear(){x=y=0;h=-90;c='#1c5fe0';box=[0,0,0,0];ink.innerHTML='';fit();put()},
  async forward(n,gap=180){const a=h*Math.PI/180,X=x+Math.cos(a)*n,Y=y+Math.sin(a)*n;box=[Math.min(box[0],X),Math.min(box[1],Y),Math.max(box[2],X),Math.max(box[3],Y)];fit();
   const l=document.createElementNS('http://www.w3.org/2000/svg','path');l.setAttribute('d',`M${x} ${y}L${X} ${Y}`);l.setAttribute('stroke',c);l.setAttribute('stroke-width',size);ink.append(l);
   if(!ichu.calm){const len=Math.abs(n);l.animate([{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:gap})}x=X;y=Y;put();await wait(gap)},
  right(d){h+=d;put()},color(v){c=v}};
 api.clear();return api;
}
