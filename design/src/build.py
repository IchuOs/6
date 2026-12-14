"""Joins the first concept (base.html) with the IchuOs parts into ../ichuos-concept.html."""
import pathlib, re

here = pathlib.Path(__file__).parent
read = lambda n: (here / n).read_text(encoding="utf8")
s = read("base.html")


def swap(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:90])
    s = s.replace(old, new)


def cut(start, end, new):
    """Replaces from start up to (not including) end."""
    global s
    i = s.index(start)
    j = s.index(end, i)
    old, s = s[i:j], s[:i] + new + s[j:]
    return old


# Name and description
cut("<title>", '<link rel="stylesheet"', """<title>IchuOs concept</title>
<meta name="claude:search" content="Clickable design concept for IchuOs, a children's operating system in the spirit of a tablet home screen. Illustrated wallpapers such as red hills, ocean, moon base and dino valley sit behind glossy app icons, and a second page lists all apps by group with search. Includes the IchuOs AppStore with small playable apps, a wallpaper picker and a parent control center with time limits, learning insights and app controls.">
""")

# Wallpaper layers
swap(":root{color-scheme:light;", ":root{color-scheme:light;--lib:0;")
cut(".day{", ".dusk{", ".day{background:var(--day)}\n")
cut(".dusk{", ".night{", ".dusk{background:var(--dusk);opacity:var(--s)}\n")
cut(".night{", "#stars{", ".night{background:var(--night);opacity:var(--n)}\n")
land = cut('<g class="cloud">', "  </svg>\n</div>\n\n<main", "")
hills = land.replace('<g id="trees"></g>', "${[[130,690,1.1],[215,676,.8],[330,668,1],[1370,650,1.15],[1460,664,.85],[1545,670,1.1],[820,676,.7]].map(([x,y,s])=>at(x,y,s,tree)).join('')}")
hills = hills.replace('<g class="bob">', '<g class="hero"><g class="bob">', 1).replace('fill="#dd9150"/></g>', 'fill="#dd9150"/></g></g>', 1)
hills = re.sub(r">\s+<", "><", hills).strip()
cut("$('#trees').innerHTML", "const sun=", "")

# Home
mark = '<i class="mark"><svg viewBox="0 0 200 200" aria-hidden="true"></svg></i>'
swap("</div>\n\n<main", '</div>\n<div id="shade"></div></div>\n\n<main')
s = s.replace("  </svg>\n</div>\n<div id=\"shade\">", "  </svg>\n<div id=\"shade\">", 1)
cut('  <div class="bar">', '  <div class="mid">', f"""  <div class="bar">
    <button class="logo" id="home1" aria-label="IchuOs, home">{mark}IchuOs</button>
    <div class="right">
      <div class="glass"><svg viewBox="0 0 24 24" fill="#ffb01f" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.900 1.400 7.100L12 17.700l-6.400 3.500 1.400-7.100L1.800 9.200l7.100-.9z"/></svg><span id="total">12</span></div>
      <button class="glass" data-open="walls" aria-label="Wallpapers"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="4" fill="#0aa5b5"/><circle cx="16.500" cy="9" r="2.200" fill="#ffd23f"/><path d="M2 16q5-7 9-3t11 0v3a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" fill="#f0343c"/></svg><span class="t">Wallpapers</span></button>
      <button class="glass" id="parents" data-open="parents" aria-label="Parents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="4" y="10.500" width="16" height="11" rx="3.500" fill="currentColor"/></svg><span class="t">Parents</span></button>
    </div>
  </div>
  <div id="pages" tabindex="-1"><section id="one" aria-label="Home">
""")
swap('<nav class="dock" id="dock" aria-label="Apps"></nav>', """<nav class="dock" id="dock" aria-label="Apps"></nav></section>
  <section id="two" aria-label="All apps"><div class="lib"><input id="find" type="search" placeholder="Find an app" aria-label="Find an app" autocomplete="off"><div id="groups"></div></div></section></div>
  <div id="dots"><button aria-label="Home page" aria-pressed="true"></button><button aria-label="All apps page" aria-pressed="false"></button></div>""")
swap('<section id="app"', f'<div id="toast" role="status"></div>\n<div id="boot" aria-hidden="true">{mark}<p>IchuOs</p></div>\n<section id="app"')
swap("</style>", read("more.css") + read("parents.css") + read("sleek.css") + read("touch.css") + "</style>")

# Script
swap("const app=$('#app'),", """let cur=null,since=0,asking=null;
const dayKey=()=>new Date().toDateString();
/* Adds the time spent in the open app to today. */
function stamp(){if(cur&&since){if(my.play.day!==dayKey())my.play={day:dayKey(),s:{}};my.play.s[cur]=(my.play.s[cur]||0)+(Date.now()-since)/1000;keep()}since=Date.now()}
/* Saves one finished question: the skill, right on the first try or not, and the mistake if there was one. */
function record(skill,ok,miss){const l=my.log[cur]??={s:{},m:[]},k=l.s[skill]??=[0,0];k[1]++;if(ok)k[0]++;else if(miss)l.m=[miss,...l.m].slice(0,3);keep()}
const app=$('#app'),""")
swap("let ok=false;\n for(const b of box", "let ok=false,wrong='';const ask=asking;\n for(const b of box")
swap("if(b.textContent===String(right)){ok=true;", "if(b.textContent===String(right)){ok=true;if(ask)record(ask[0],!wrong,[ask[1],wrong,String(right)]);")
swap("else{b.classList.remove('no');void", "else{wrong||=b.textContent;b.classList.remove('no');void")
swap("  choices(stage.querySelector('.keys'),s,", "  asking=[a%10+b%10>9?CARRY:'Adding, no carrying',`${a} + ${b}`];\n  choices(stage.querySelector('.keys'),s,")
swap("  choices(stage.querySelector('.keys'),w[g],", "  asking=[w.length===3?'3-letter words':w.length===4?'4-letter words':'Long words',w.slice(0,g)+'_'+w.slice(g+1)];\n  choices(stage.querySelector('.keys'),w[g],")
swap("function sky(){", "let paused=false,kid='superstar';\nfunction sky(){")
swap("const m=+sun.value,p=m/45,", "const m=+sun.value,p=m/sun.max,")
swap("classList.toggle('on',m===0);", "classList.toggle('on',m===0||paused);$('#sleep h2').textContent=paused?'Taking a break':'Time to rest';$('#sleep p').textContent=paused?'A grown-up paused play. Back soon!':'The world is sleeping. See you tomorrow!';")
swap("$('#wake').onclick=()=>{sun.value=36;", "$('#wake').onclick=()=>{paused=false;sun.value=Math.max(15,sun.max-9);")
swap("'evening'}, superstar!`", "'evening'}, ${kid}!`")
swap("()=>VIEW.math(12+R(34),13+R(34))", "()=>{let a,b;do{a=12+R(34);b=13+R(34)}while(PAR.focus==='math|'+CARRY&&a%10+b%10<10);VIEW.math(a,b)}")
cut(" parents(){", "};\n}\n</script>", "")
swap('id="wake" style="color:var(--ink)">Show the day again</button>', 'id="wake" style="color:var(--ink)">Show the day again</button><button class="glass" data-open="parents" style="color:var(--ink)">Parents</button>')
cut("/* Icons */", "let from,", "")
swap("$('#parents').onclick=e=>open('parents',e.currentTarget);\n", "")
cut(" const a=APPS.find", " from=el;", " const a=find(id),r=el.getBoundingClientRect(),quiz=a.made?.kind==='quiz';onkey=stage.onclick=stage.onsubmit=stage.oninput=stage.onchange=stage.onpointerover=null;stamp();cur=id;asking=null;unlocked=false;stage.scrollTop=0;\n")
swap("$('#score').style.display=id==='parents'||id==='calendar'||id==='coloring'?'none':'';", "$('#score').style.display=quiz||['math','clock','spelling','dots','memory','pop','maze'].includes(id)?'':'none';")
swap("!['math','clock','spelling'].includes(id)", "!quiz&&!['math','clock','spelling'].includes(id)")
swap("$('#name').textContent=a.n;VIEW[id]();", "$('#name').textContent=id==='store'?'IchuOs AppStore':a.n;a.made?VIEW.made(a.made):VIEW[id]();")
swap("r.x+r.width/2+'px'", "Math.min(innerWidth,Math.max(0,r.x+r.width/2))+'px'")
swap("r.y+r.height/2+'px'", "Math.min(innerHeight,Math.max(0,r.y+r.height/2))+'px'")
swap("function close(){", "function close(){stamp();cur=null;onkey=null;setTimeout(()=>{if(!app.classList.contains('on'))stage.innerHTML=''},600);")
end = "$('#opts-never')"
i = s.rindex("}\n</script>")
s = s[:i] + read("walls.js").replace("@@HILLS@@", hills) + read("walls2.js") + read("logos.js") + read("apps.js") + read("views.js") + read("parents.js") + read("browser.js") + read("sleek.js") + read("touch.js") + """
for(const m of document.querySelectorAll('.mark svg'))m.innerHTML=LOGO;
const boot=$('#boot'),hello=()=>{boot.classList.remove('start');void boot.offsetWidth;boot.classList.add('start');setTimeout(()=>boot.classList.remove('start'),2900)};
hello();
$('#home1').onclick=()=>pages.scrollLeft>40?go(0):hello();
""" + s[i:]
s = re.sub(r"(\d\.\d)00\b", r"\1", s)
(here.parent / "ichuos-concept.html").write_text(s, encoding="utf8", newline="\n")
(here.parent / "ichuos-logos.html").write_text(re.sub(r"(\d\.\d)00\b", r"\1", read("logos.html").replace("/*LOGOS*/", read("logos.js"))), encoding="utf8", newline="\n")
print(len(s))
