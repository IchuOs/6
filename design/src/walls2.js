/* Sleek wallpapers: long curves lit by gradients. Every stop has a day and a night color. */
const mixc=(d,n)=>`color-mix(in oklab,${d},${n} calc(var(--n)*100%))`;
const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,d,n,a=1])=>`<stop offset="${o}" style="stop-color:${mixc(d,n)};stop-opacity:${a}"/>`).join('')}</linearGradient>`;
const rg=(id,stops)=>`<radialGradient id="${id}" cx=".34" cy=".26" r=".85">${stops.map(([o,d,n])=>`<stop offset="${o}" style="stop-color:${mixc(d,n)}"/>`).join('')}</radialGradient>`;
const fill=(id,d,x='')=>`<path d="${d}" fill="url(#${id})" ${x}/>`;

WALLS.unshift(
{id:'dunes',n:'Dunes',day:'linear-gradient(#1c4fc4,#6a78e0 34%,#ffa98f 64%,#ffe0bd 80%)',dusk:'linear-gradient(#321a78,#c23b86 44%,#ff9a5c 74%)',night:'linear-gradient(#070a2c,#1b1c5c 48%,#5b3386 80%)',svg:
 `<defs>${lg('du1',[[0,'#ffc3a6','#5d4a9c'],[1,'#f58a7d','#3b2c78']])}${lg('du2',[[0,'#ff9b7c','#4c3890'],[1,'#e0485f','#2a1c62']])}${lg('du3',[[0,'#ff6f5e','#3f2a80'],[1,'#b81f4c','#1d1250']])}${lg('du4',[[0,'#d42a50','#2d1c66'],[1,'#6b0f3f','#120a36']])}${lg('dus',[[0,'#8f1c55','#150c40',.55],[1,'#8f1c55','#150c40',0]],1,.4)}</defs>`
 +fill('du1','M0 560C260 500 430 440 660 500S1080 600 1280 520S1500 450 1600 470V900H0Z')
 +fill('du2','M0 650C180 560 420 540 640 610C900 690 1100 560 1300 560S1520 600 1600 620V900H0Z')+fill('dus','M640 610C560 640 520 740 600 900H1100C980 780 900 680 640 610Z')
 +fill('du3','M0 700C240 760 520 720 800 660S1340 600 1600 740V900H0Z')+fill('dus','M800 660C980 700 1060 800 1040 900H1600V740C1360 610 1120 606 800 660Z')
 +fill('du4','M0 800C300 720 620 800 900 820S1400 780 1600 830V900H0Z')},
{id:'aurora',n:'Aurora',nosun:1,day:'linear-gradient(#0b2d6b,#166c99 46%,#7fdcc0 82%)',dusk:'linear-gradient(#141650,#4d2f94 50%,#e27aa8 84%)',night:'linear-gradient(#040a24,#0b2148 50%,#165064 84%)',svg:
 `<defs>${lg('au1',[[0,'#8dffd0','#4dffb8',0],[.55,'#8dffd0','#4dffb8',.75],[1,'#5fe0ff','#2fd3ff',0]])}${lg('au2',[[0,'#c8a4ff','#a86bff',0],[.5,'#c8a4ff','#a86bff',.7],[1,'#ff9ad5','#ff6fc4',0]])}${lg('au3',[[0,'#5a9fc0','#1d4868'],[1,'#2f7196','#0f2c4a']])}${lg('au4',[[0,'#2c6a92','#103150'],[1,'#134a70','#081c36']])}${lg('au5',[[0,'#123f66','#0a1f3c'],[1,'#071f40','#040d20']])}</defs>`
 +`<g fill="#fff">${Array.from({length:70},(_,i)=>`<circle cx="${(i*277)%1600}" cy="${(i*157)%430}" r="${1+i%3*.7}" opacity="${.3+(i%5)*.13}"/>`).join('')}</g>`
 +`<g class="drift b">${fill('au2','M-140 60C160 190 420 -10 720 90S1180 200 1700 40V380C1240 540 1000 330 720 420S200 520 -140 380Z')}</g><g class="drift">${fill('au1','M-140 200C120 60 340 260 600 160S1010 60 1260 220V560C1010 400 860 540 600 470S120 420-140 560Z')}</g>`
 +fill('au3','M0 620L170 500L270 560L450 420L600 540L760 450L930 580L1120 430L1280 550L1430 470L1600 590V900H0Z')
 +fill('au4','M0 700L210 590L380 670L610 560L820 680L1030 580L1240 690L1440 600L1600 680V900H0Z')
 +fill('au5','M0 780C260 720 480 760 800 750S1340 700 1600 760V900H0Z')},
{id:'silk',n:'Silk',day:'linear-gradient(120deg,#1a2b8f,#4b3bd1 46%,#8a4df0)',dusk:'linear-gradient(120deg,#2a1466,#8a2a8c 52%,#f0606a)',night:'linear-gradient(120deg,#070825,#171452 50%,#36207a)',svg:
 `<defs>${lg('si1',[[0,'#27b6f0','#1b4f9c'],[1,'#3456e0','#141c60']],1,.6)}${lg('si2',[[0,'#8a5cff','#4a2fa8'],[1,'#e04fb8','#5a1f72']],1,.5)}${lg('si3',[[0,'#ff5c8d','#8a2a70'],[1,'#ff8a4c','#8f3a52']],1,.4)}${lg('si4',[[0,'#ffb04a','#9a5560'],[1,'#ff4d5e','#6a1a52']],1,.4)}${lg('sie',[[0,'#0a0636','#02010f',.5],[1,'#0a0636','#02010f',0]])}</defs>`
 +[['si1','M0 420C300 250 560 620 900 470S1380 180 1600 260V900H0Z','M0 420C300 250 560 620 900 470S1380 180 1600 260V330C1380 250 1200 400 900 540S300 330 0 500Z'],['si2','M0 560C340 420 600 700 940 590S1400 330 1600 400V900H0Z','M0 560C340 420 600 700 940 590S1400 330 1600 400V470C1400 400 1240 540 940 660S340 500 0 640Z'],['si3','M0 690C320 570 660 790 1000 700S1440 500 1600 560V900H0Z','M0 690C320 570 660 790 1000 700S1440 500 1600 560V620C1440 560 1300 680 1000 760S320 640 0 760Z'],['si4','M0 810C360 710 700 880 1060 800S1480 660 1600 700V900H0Z','']]
 .map(([g,d,e])=>`${fill(g,d)}<path d="${d.slice(0,d.indexOf('V'))}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".35"/>${e?fill('sie',e,'transform="translate(0 70)" opacity=".5"'):''}`).join('')},
{id:'orbs',n:'Orbs',nosun:1,day:'linear-gradient(150deg,#1556d6,#2f8df0 50%,#6fd0ff)',dusk:'linear-gradient(150deg,#3a1c8f,#a13a9c 55%,#ff8a7a)',night:'linear-gradient(150deg,#060a2a,#141f63 55%,#2a3b96)',svg:
 `<defs>${rg('or1',[[0,'#ff9a8c','#a3486a'],[.5,'#f0343c','#7a1c4c'],[1,'#9c0d3c','#330a34']])}${rg('or2',[[0,'#fff0a8','#b89a68'],[.5,'#ffc72e','#8f6240'],[1,'#e8820c','#4c2a3c']])}${rg('or3',[[0,'#a8fff0','#4a9aa8'],[.5,'#23c7ba','#1c5f7c'],[1,'#077a8c','#0a2a4c']])}${rg('or4',[[0,'#d9c2ff','#7a68b8'],[.5,'#8f5cf5','#4a2f92'],[1,'#4a1fb0','#1a0f52']])}${rg('or5',[[0,'#ffffff','#b4bde6'],[.6,'#dfe9ff','#7886c4'],[1,'#9db8ee','#3a4a8c']])}</defs>`
 +[[1440,250,120,'or4','bob'],[780,200,64,'or2','bob'],[250,700,230,'or3',''],[1480,760,260,'or1',''],[760,800,210,'or4',''],[1090,690,130,'or5','bob'],[520,610,74,'or1','bob'],[1010,860,120,'or2',''],[930,390,44,'or3','bob']]
 .map(([x,y,r,g,c])=>`<g class="${c}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/><ellipse cx="${x-r*.34}" cy="${y-r*.52}" rx="${r*.3}" ry="${r*.15}" fill="#fff" opacity=".5" transform="rotate(-32 ${x-r*.34} ${y-r*.52})"/></g>`).join('')}
);
