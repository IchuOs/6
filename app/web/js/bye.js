/* Turning off: the sun sets over the sea, the robot waves, gets sleepy and closes its eyes. A tap skips it. */
function bye(kind){
 const again=kind==='restart',b=document.createElement('div'),robot=$('#bud svg').innerHTML.replace(' id="eyes"','');
 const small=again?`Back in a moment, ${esc(PAR.name)}`:`See you soon, ${esc(PAR.name)}`;
 const up=innerHeight>innerWidth; // the laptop stands upright: less room at the sides
 b.id='bye';b.setAttribute('role','status');if(calm)b.className='calm1';
 b.innerHTML=`<svg class="by" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
   <linearGradient id="by0" x2="0" y2="1"><stop stop-color="#4a2f7c"/><stop offset=".5" stop-color="#1c1450"/></linearGradient><linearGradient id="by1" x2="0" y2="1"><stop stop-color="#5cc8ee"/><stop offset=".62" stop-color="#ffe3a8"/><stop offset="1" stop-color="#ffc07a"/></linearGradient>
   <linearGradient id="by2" x2="0" y2="1"><stop stop-color="#3b1e7a"/><stop offset=".34" stop-color="#b8387f"/><stop offset=".56" stop-color="#ff7a4d"/><stop offset=".7" stop-color="#ffc65c"/></linearGradient>
   <linearGradient id="by3" x2="0" y2="1"><stop stop-color="#080a2b"/><stop offset=".6" stop-color="#33236e"/><stop offset=".75" stop-color="#6a3a86"/></linearGradient>
   <radialGradient id="by4"><stop stop-color="#fff7d6"/><stop offset=".45" stop-color="#ffd96b"/><stop offset="1" stop-color="#ff9440"/></radialGradient>
   <radialGradient id="by5"><stop stop-color="#fff0b8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb25e" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a4d" stop-opacity="0"/></radialGradient>
   <linearGradient id="by6" x2="0" y2="1"><stop stop-color="#ffb066"/><stop offset=".3" stop-color="#d9577d"/><stop offset="1" stop-color="#3a2478"/></linearGradient>
   <linearGradient id="by7" x2="0" y2="1"><stop stop-color="#e2606a"/><stop offset="1" stop-color="#6b1f55"/></linearGradient>
   <clipPath id="by8"><rect width="1600" height="600"/></clipPath><clipPath id="by9"><rect y="600" width="1600" height="300"/></clipPath></defs>
  <rect width="1600" height="620" fill="url(#by1)"/><rect class="b-dusk" width="1600" height="620" fill="url(#by2)"/><rect class="b-night" width="1600" height="620" fill="url(#by3)"/>
  <g class="b-stars" fill="#fff">${Array.from({length:70},()=>`<circle cx="${R(1600)}" cy="${R(430)}" r="${(1+Math.random()*2.2).toFixed(1)}" opacity="${(.4+Math.random()*.6).toFixed(2)}"/>`).join('')}</g>
  <g clip-path="url(#by8)"><g class="b-sun"><circle cx="800" cy="384" r="330" fill="url(#by5)"/><circle cx="800" cy="384" r="104" fill="url(#by4)"/></g></g>
  <g class="b-cloud" fill="#fff"><path d="M180 250q10-44 60-40q22-44 74-30q40-14 58 26q48 0 52 44Z" opacity=".75"/><path d="M1190 190q8-34 46-32q18-34 58-22q32-10 46 20q38 0 40 34Z" opacity=".65"/></g>
  <g fill="#6b3580"><path d="M0 600V560Q120 500 260 548T520 584L560 600Z" opacity=".75"/><path d="M1060 600Q1180 540 1300 560T1600 520V600Z" opacity=".75"/></g>
  <rect y="600" width="1600" height="300" fill="url(#by6)"/>
  <g class="b-path" clip-path="url(#by9)" fill="#ffe6a0">${Array.from({length:11},(_,i)=>`<rect class="b-rip" style="--d:${i*.17}s" x="${800-(96+i*9+(i%2)*34)/2}" y="${608+i*17}" width="${96+i*9+(i%2)*34}" height="${4+i*.5}" rx="4" opacity="${(.95-i*.07).toFixed(2)}"/>`).join('')}</g>
  <rect class="b-dim" y="600" width="1600" height="300" fill="url(#by0)"/><g class="b-dim" fill="#17113f"><path d="M0 600V560Q120 500 260 548T520 584L560 600Z" /><path d="M1060 600Q1180 540 1300 560T1600 520V600Z" /></g>
  <path d="M0 900V806Q260 744 560 768T1120 762T1600 792V900Z" fill="url(#by7)"/>
  <g fill="#3d1240"><path d="M166 812Q196 640 150 470l20-4Q232 640 206 812Z"/><path d="M158 470Q70 420 10 486Q88 462 158 478ZM158 468Q116 372 26 372Q108 404 156 476ZM160 466Q190 360 290 372Q206 400 166 478ZM162 470Q260 430 316 504Q232 464 160 480ZM158 470Q120 520 122 590Q150 520 166 476Z"/></g>
  <path class="b-dim b2" d="M0 900V806Q260 744 560 768T1120 762T1600 792V900Z" fill="#120b38"/>
  <g transform="${up?'translate(676 486) scale(.95)':'translate(985 400) scale(1.17)'}"><g class="b-bot">${robot}</g></g>
  <g class="b-z" transform="${up?'translate(-72 34)':'translate(330 -50)'}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M960 470h26l-26 30h26"/><path d="M1006 408h34l-34 40h34"/><path d="M1060 330h44l-44 52h44"/></g></svg>
  <div class="byt"><svg viewBox="0 0 560 340" role="img" aria-label="Bye"><path pathLength="1" d="M22 214C70 196 122 128 128 66C131 24 98 18 86 62C76 100 72 150 76 186C80 224 124 230 144 196C160 168 150 136 126 134C112 133 104 142 106 152C112 172 158 170 196 140C186 176 188 216 220 216C256 216 276 176 282 138C280 190 274 250 246 288C224 318 192 312 196 284C202 248 290 238 346 196C384 168 398 130 372 124C342 118 322 154 326 184C331 218 372 226 410 206C440 190 462 170 486 146"/></svg><p>${small}</p></div><i class="b-end"></i>`;
 document.body.append(b);hush();SITE.hide();
 tune([784,659,523,587,494,392],.5,.9);
 return new Promise(r=>{const t=setTimeout(r,calm?1800:6600);setTimeout(()=>b.onclick=()=>{clearTimeout(t);b.classList.add('quick');setTimeout(r,320)},500)});
}
/* Says goodbye, then really turns off or restarts. When the laptop refuses, the screen comes back. */
async function leave(kind){
 if($('#bye'))return;stamp();await flush();await bye(kind);
 const r=await api('power',{do:kind}).catch(()=>({}));
 if(r.status!==200){$('#bye')?.remove();toast('That did not work. Try again.')}else setTimeout(()=>$('#bye')?.remove(),30000);
}
