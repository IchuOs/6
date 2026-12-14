/* Touch and tablet mode: the on-screen keyboard, finger controls, and the screen settings in Parents. */
PAR.boardAll??=0;PAR.rot??=1;
let byTouch=false,typing=null,shift=false,nums=false,holdT;
const board=document.createElement('div');board.id='board';board.setAttribute('role','group');board.setAttribute('aria-label','On-screen keyboard');board.inert=true;document.body.append(board);
const isText=e=>e?.matches?.('input:not([type=range])'),isWeb=e=>e.id==='addr'||e.id==='newsite';
const KI={back:'M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5',up:'M12 4l8 9h-4.500v7h-7v-7H4Z',down:'M3 5h18v10H3ZM7 9h.01M12 9h.01M17 9h.01M9 19l3 3 3-3'};
function keysFor(){
 const web=isWeb(typing),k=(v,c='',l=v,n='')=>`<button type="button" tabindex="-1" data-k="${esc(v)}" class="${c}"${n?` aria-label="${n}"`:''}>${l}</button>`,ch=s=>[...s].map(c=>k(shift?c.toUpperCase():c)).join(''),back=k('back','fn wide',line(KI.back),'Erase');
 const top=nums?`<div>${ch('1234567890')}</div><div class="in">${ch('-/:()&@+=')}</div><div>${k(web?'_':'!')}${ch(web?"~?#%'*!":"?'\"*#%_")}${back}</div>`
  :`<div>${ch('qwertyuiop')}</div><div class="in">${ch('asdfghjkl')}</div><div>${k('shift','fn wide'+(shift?' lit':''),line(KI.up),'Capital letter')}${ch('zxcvbnm')}${back}</div>`;
 board.innerHTML=`<div class="rows">${top}<div>${k('nums','fn wide',nums?'abc':'123',nums?'Letters':'Numbers')}${k('.')}${web?k('/'):k(',')}${k(' ','space',web?'':'space','Space')}${web?k('.org','fn')+k('.com','fn'):''}${k('hide','fn',line(KI.down),'Hide the keyboard')}${k('enter','go',typing.form?(typing.id==='addr'?'Go':'Allow'):'Done')}</div></div>`;
}
function showBoard(el){
 typing=el;nums=false;shift=el.id==='kname'&&!el.value;keysFor();board.inert=false;board.classList.add('on');
 root.setProperty('--kb',board.offsetHeight+'px');setTimeout(()=>{if(typing===el)el.scrollIntoView({block:'nearest'})},calm?0:280);
}
function hideBoard(){if(!typing)return;typing=null;clearInterval(holdT);board.inert=true;board.classList.remove('on');root.setProperty('--kb','0px')}
function put(t){
 const el=typing;if(!el)return;let a=el.selectionStart,b=el.selectionEnd;
 if(t==='back'){if(a===b)a=Math.max(0,a-1);t=''}
 else if(el.maxLength>0)t=t.slice(0,Math.max(0,el.maxLength-el.value.length+b-a));
 el.setRangeText(t,a,b,'end');el.dispatchEvent(new Event('input',{bubbles:true}));
}
function press(k){
 if(!typing)return;
 if(k==='shift'){shift=!shift;keysFor()}
 else if(k==='nums'){nums=!nums;shift=false;keysFor()}
 else if(k==='hide')hideBoard();
 else if(k==='enter'){const el=typing;if(el.form){hideBoard();el.form.requestSubmit()}else{hideBoard();el.blur()}}
 else{put(k);if(shift&&k!=='back'){shift=false;keysFor()}}
}
board.onmousedown=e=>e.preventDefault();
board.onpointerdown=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;press(k);clearTimeout(holdT);if(k==='back')holdT=setTimeout(()=>{holdT=setInterval(()=>put('back'),70)},450)};
board.onpointerup=board.onpointercancel=board.onpointerleave=()=>{clearTimeout(holdT);clearInterval(holdT)};
board.onclick=e=>{const b=!e.detail&&e.target.closest('[data-k]');if(b)press(b.dataset.k)};

document.addEventListener('pointerdown',e=>{
 if(e.target.closest('#board'))return;
 byTouch=e.pointerType!=='mouse';
 const t=e.target;if(!isText(t))return;
 const ours=byTouch||PAR.boardAll;if(ours)t.inputMode='none';else t.removeAttribute('inputmode');
 if(ours&&document.activeElement===t)showBoard(t);
},true);
document.addEventListener('focusin',e=>{if(isText(e.target)&&(byTouch||PAR.boardAll))showBoard(e.target);else if(!e.target.closest('#board'))hideBoard()});
document.addEventListener('focusout',e=>{if(e.target===typing)setTimeout(()=>{if(typing&&(!typing.isConnected||document.activeElement!==typing))hideBoard()},60)});
/* Typing on the real keyboard puts this one away. */
addEventListener('keydown',e=>{if(e.isTrusted&&typing&&!PAR.boardAll&&e.key.length===1)hideBoard()},true);
addEventListener('resize',()=>{if(typing)root.setProperty('--kb',board.offsetHeight+'px')});
/* A long press is not a right click. */
document.addEventListener('contextmenu',e=>{if(byTouch)e.preventDefault()});
document.addEventListener('dragstart',e=>e.preventDefault());

/* Robo Maze: slide a finger to drive. */
const mazeKeys=VIEW.maze;
VIEW.maze=()=>{
 mazeKeys();
 const m=stage.querySelector('.maze svg');let at=null;
 m.onpointerdown=e=>{at=[e.clientX,e.clientY];m.setPointerCapture(e.pointerId)};
 m.onpointermove=e=>{if(!at)return;const cell=m.getBoundingClientRect().width/9.4*.7;for(let n=0;n<9;n++){const x=e.clientX-at[0],y=e.clientY-at[1],side=Math.abs(x)>Math.abs(y);if(Math.max(Math.abs(x),Math.abs(y))<cell)break;const key=side?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp';onkey?.({key,preventDefault(){}});at=side?[at[0]+Math.sign(x)*cell,e.clientY]:[e.clientX,at[1]+Math.sign(y)*cell]}};
 m.onpointerup=m.onpointercancel=()=>{at=null};
};

/* Parents: Settings */
const plainSettings=TABS.settings;
const camera=`<div class="set"><div><b>Camera</b><p>No app can use it, not even the Browser.</p></div><span class="tag">Always off</span></div>`;
TABS.settings=()=>plainSettings().replace('<div class="set"><div><b>Parent PIN</b>',camera+'$&')+`<section class="wide row3"><h3>Touch and tablet mode</h3><div><div>${sw('boardAll','Always show the on-screen keyboard','When off, it comes up only if you tap a text box with a finger.')}</div><div>${sw('rot','Turn the picture','The picture turns when you turn the laptop. Off keeps it wide.')}</div></div></section>`;
