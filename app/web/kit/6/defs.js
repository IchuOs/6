/* The robot's blocks, shared by the robot apps. Load after play.js. */
const BOT={
 U:{t:'Go up',i:ico('up'),c:'#1c5fe0'},G:{t:'Go right',i:ico('right'),c:'#1c5fe0'},D:{t:'Go down',i:ico('down'),c:'#1c5fe0'},H:{t:'Go left',i:ico('left'),c:'#1c5fe0'},
 F:{t:'Forward',i:ico('up'),c:'#1c5fe0'},L:{t:'Turn left',i:ico('turnL'),c:'#d6246a'},A:{t:'Turn right',i:ico('turnR'),c:'#d6246a'},
 R:{t:'Repeat',i:ico('again'),c:'#f08a12',box:true,loop:'times',n:[2,9,2]},
 U1:{t:'Repeat until the star',i:`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M84 50a34 34 0 1 1-10-24M86 10L74 28 56 22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 32l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffd23f"/></svg>`,c:'#0f8f58',box:true,loop:'until'},
 W:{t:'If there is a rock in front',i:`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 84Q4 52 30 40T72 50Q92 60 90 84Z" fill="#c9c2e0"/><text x="52" y="46" font-family="Lexend,sans-serif" font-weight="700" font-size="46" fill="#ffd23f" text-anchor="middle">?</text></svg>`,c:'#7434db',box:true,loop:'if'}};
/** Plays a program of robot blocks on a board. */
const drive=(blocks,board)=>blocks.run({act:b=>{const i=['U','G','D','H'].indexOf(b.k);return i>=0?board.go(i):b.k==='F'?board.fwd():board.turn(b.k==='L'?-1:1)},test:b=>b.k==='U1'?board.home:board.wall()});
