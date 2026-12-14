/* Draws text as a QR picture to scan. Up to 106 letters (versions 1 to 5, with the L level of repair). Returns rows of true and false. */
const QR=(()=>{
 const DATA=[0,19,34,55,80,108],FIX=[0,7,10,15,20,26],EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x>255)x^=285}
 const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
 function repair(d,n){let g=[1];for(let i=0;i<n;i++){const q=Array(g.length+1).fill(0);g.forEach((c,j)=>{q[j]^=c;q[j+1]^=mul(c,EXP[i])});g=q}const r=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const c=r[i];if(c)g.forEach((x,j)=>{r[i+j]^=mul(x,c)})}return r.slice(d.length)}
 const MASK=[(r,c)=>(r+c)%2,r=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>((r>>1)+(c/3|0))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
 return text=>{
  const b=[...new TextEncoder().encode(text)],v=DATA.findIndex((n,i)=>i&&b.length+2<=n);if(v<1)throw Error('too long');
  let bits='0100'+b.length.toString(2).padStart(8,'0')+b.map(x=>x.toString(2).padStart(8,'0')).join('')+'0000';bits=bits.slice(0,DATA[v]*8);bits=bits.padEnd(Math.ceil(bits.length/8)*8,'0');
  const d=bits.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;d.length<DATA[v];i++)d.push(i%2?17:236);
  const all=[...d,...repair(d,FIX[v])].map(x=>x.toString(2).padStart(8,'0')).join(''),n=17+4*v,m=Array.from({length:n},()=>Array(n).fill(null));
  const put=(r,c,x)=>{if(r>=0&&c>=0&&r<n&&c<n)m[r][c]=!!x};
  for(const[R,C]of[[0,0],[0,n-7],[n-7,0]])for(let r=-1;r<8;r++)for(let c=-1;c<8;c++){const e=Math.max(Math.abs(r-3),Math.abs(c-3));put(R+r,C+c,e<2||e===3)}
  if(v>1){const p=n-7;for(let r=-2;r<3;r++)for(let c=-2;c<3;c++)put(p+r,p+c,Math.max(Math.abs(r),Math.abs(c))!==1)}
  for(let i=8;i<n-8;i++){put(6,i,i%2===0);put(i,6,i%2===0)}
  const spots=[];for(let i=0;i<15;i++){const a=i<6?[8,i]:i<8?[8,i+1]:i===8?[7,8]:[14-i,8],z=i<7?[n-1-i,8]:[8,n-15+i];spots.push([a,z]);for(const[r,c]of[a,z])m[r][c]=false}m[n-8][8]=true;
  const cells=[];for(let c=n-1,up=true;c>0;c-=2,up=!up){if(c===6)c--;for(let i=0;i<n;i++){const r=up?n-1-i:i;for(const k of[c,c-1])if(m[r][k]===null)cells.push([r,k])}}
  const draw=k=>{const q=m.map(r=>[...r]);cells.forEach(([r,c],i)=>{q[r][c]=(all[i]==='1')!==(MASK[k](r,c)===0)});let f=(1<<3|k)<<10;for(let i=14;i>=10;i--)if(f>>i&1)f^=1335<<i-10;f=((1<<3|k)<<10|f)^21522;spots.forEach((s,i)=>s.forEach(([r,c])=>{q[r][c]=!!(f>>14-i&1)}));return q};
  /* The mask with the fewest long runs, blocks and false corners, as the standard asks. */
  const cost=q=>{let s=0,dark=0;const T=q[0].map((_,i)=>q.map(r=>r[i]));for(const g of[q,T])for(const r of g){let run=1;for(let i=1;i<=n;i++){if(i<n&&r[i]===r[i-1])run++;else{if(run>4)s+=run-2;run=1}}const t=r.map(x=>+x).join('');for(let i=0;i<n-10;i++)if(['10111010000','00001011101'].includes(t.slice(i,i+11)))s+=40}
   for(let r=0;r<n;r++)for(let c=0;c<n;c++){dark+=q[r][c];if(r&&c&&q[r][c]===q[r-1][c]&&q[r][c]===q[r][c-1]&&q[r][c]===q[r-1][c-1])s+=3}return s+10*Math.floor(Math.abs(dark/n/n-.5)*20)};
  return MASK.map((_,k)=>draw(k)).sort((a,b)=>cost(a)-cost(b))[0];
 };
})();
if(typeof module!=='undefined')module.exports=QR;
