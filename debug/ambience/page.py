h=open('/home/user/scoundrel-repo/index.html').read()
def r(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]);h=h.replace(a,b)
h=h.replace("'scoundrel.","'aview.");assert 'scoundrel.game' not in h
h=h.replace(h[h.index('<title>'):h.index('</title>')],'<title>Scoundrel weapon ambience preview',1)
r('</style>','''#pv{position:relative;z-index:6;max-width:1240px;margin:0 auto;padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:end;font:20px/1.2 "VT323",ui-monospace,monospace;color:var(--ink);border-bottom:2px solid #4a4454;background:#17141e}
#pv .l,#pv label{color:var(--gold);padding:0;display:block}
#pv .r{display:flex;flex-wrap:wrap;gap:6px}#pv button{font:inherit;color:var(--ink);background:#2b2636;border:2px solid #6d6578;border-radius:3px;min-height:44px;padding:4px 11px;cursor:pointer}
#pv button[aria-pressed=true]{background:var(--gold);color:#1a1016;border-color:#fff0c0}#pv button:disabled{opacity:.45;cursor:default}#pv :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#pv .v{width:128px}#pv input{width:100%;height:44px;margin:0;accent-color:var(--gold)}#pv p{margin:0;flex:1 0 100%;color:var(--dim)}
#cv{width:min(100%,calc((100dvh - 230px) * 256 / 208))!important}
body>:not(#pv) h1,body>:not(#pv) h1+*{display:none}
@media(max-width:700px){#pv{gap:5px;padding:7px 10px}#pv button{padding:2px 8px;min-height:40px}#pv .f{display:grid;grid-template-columns:70px 1fr;align-items:center;width:100%}#pv .r{gap:5px}#pv .v{display:grid;grid-template-columns:70px 1fr;align-items:center;width:calc(50% - 3px)}#pv .v+.v{grid-template-columns:44px 1fr}#pv input{height:36px}#pv p{font-size:17px;line-height:1.1;min-height:19px}}
</style>''')
boot='/* ================= boot ================= */'
r(boot,'''const PV=(()=>{const card=id=>({s:id[0],v:+id.slice(1),id}),box=document.createElement('section');box.id='pv';box.setAttribute('aria-label','Preview controls');let W=7,PW='',AC_='';
const set=(n,k,a)=>`<div class="f" role="group" aria-label="${n}"><span class="l">${n}</span><div class="r">${a.map(([v,t])=>`<button data-${k}="${v}">${t}</button>`).join('')}</div></div>`;
box.innerHTML=set('Weapon','w',[[7,'Wind katana'],[8,'Storm hammer'],[9,'Phoenix glaive'],[10,'Holy sword'],[0,'None']])+set('Power','p',[['','Full'],['8','Half'],['2','Spent']])+set('Ace','a',[['','None'],['S14','Legion'],['C14','Abyss']])+set('Moments','m',[['small',''],['rare',''],['arrive','Pick up']])+`<div class="v"><label for="pvA">Ambience</label><input type="range" id="pvA" min="0" max="100" step="10"></div><div class="v"><label for="pvM">Music</label><input type="range" id="pvM" min="0" max="100" step="10"></div><p id="pvN" role="status">Tap any button to turn the sound on.</p>`;
document.body.prepend(box);const q=s=>box.querySelector(s),all=s=>box.querySelectorAll(s);for(const e of['keydown','keyup'])box.addEventListener(e,x=>x.stopPropagation());
const put=fresh=>{close();for(const t of tweens)t.res&&0;tweens.length=0;V.fx=[];V.parts=[];V.nums=[];V.flyers=[];V.banner=null;V.end=null;V.letter=0;V.dim=0;V.tcol=null;V.tm=1;V.hud=1;OM.k=OM.v=OM.tor=0;document.body.classList.remove('menu');busy=false;if(AUTO.on)setAuto(false);
  const used=['H3','C8','D4',AC_||'S5','D'+W,PW?'S'+PW:''];G=freshGame();hist=[];G.room=[AC_||'S5','H3','C8','D4'].map(card);G.deck=newDeck().filter(c=>!used.includes(c.id)&&c.v!==14);for(let i=G.deck.length;i-->1;){const j=Math.random()*(i+1)|0;[G.deck[i],G.deck[j]]=[G.deck[j],G.deck[i]]}
  G.weapon=W?card('D'+W):null;G.stack=W&&PW?[card('S'+PW)]:[];G.hp=20;G.roomNo=3;G.msg='';resetView();renderUI()};
const sync=()=>{all('[data-w]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===W));all('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===PW));all('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===AC_));
  const nm={7:['Gust','Whirlwind'],8:['Far thunder','Lightning'],9:['Wingbeats','Great bird'],10:['Shimmer','Bell']}[W]||['Gust','Whirlwind'];q('[data-m=small]').textContent=nm[0];q('[data-m=rare]').textContent=nm[1];all('[data-m]').forEach(b=>b.disabled=!W||(!!AC_&&b.dataset.m!=='arrive'));q('#pvA').value=VOL.amb;q('#pvM').value=MUS.on?VOL.mus:0};
const note=t=>q('#pvN').textContent=t;
all('[data-w]').forEach(b=>b.onclick=()=>{ac();W=+b.dataset.w;if(!W)PW='';put();sync();note(W===7?'Gusts every few seconds, a whirlwind now and then.':W===8?'Sparks, far thunder, lightning now and then.':W===9?'Embers, burning feathers, a great shadow now and then.':W===10?'Sunbeams, colored glass, a far bell now and then.':'No special weapon: the room is quiet.')});
all('[data-p]').forEach(b=>b.onclick=()=>{ac();PW=b.dataset.p;const k=AMB.k,n=AMB.n;put();sync();note(PW==='2'?'The power is spent: only a trace is left.':PW?'Half the power is left.':'Full power.')});
all('[data-a]').forEach(b=>b.onclick=()=>{ac();AC_=b.dataset.a;put();sync();note(AC_?'The weather shrinks to a circle around the hero.':'The weather spreads out again.')});
all('[data-m]').forEach(b=>b.onclick=()=>{ac();const m=b.dataset.m;if(V.end||!V.wcard||V.wcard.v!==W){put();sync()}if(m==='arrive')ambArrive();else if(m==='rare')ambRare();else if(W===7)startGust(1,3600);else if(W===8)AMB.n.f=1;else if(W===9)AMB.n.o=1;else AMB.n.g=1});
q('#pvA').oninput=e=>{ac();setVol('amb',+e.target.value)};q('#pvM').oninput=e=>{ac();setVol('mus',+e.target.value)};
return{put,sync}})();
'''+boot)
# straight into a room
i=h.index('resize();requestAnimationFrame(frame);warmUp();');j=h.index('</script>',i)
h=h[:i]+'resize();G=freshGame();fill();requestAnimationFrame(frame);warmUp();PV.put();PV.sync();\n}\n'+h[j:]
import sys;open(sys.argv[1],'w').write(h)

h=h.replace('const AMBW={7:1,8:1,9:1,10:1};','const AMBW={};',1);assert 'const AMBW={};' in h;open('AMBOFF.html','w').write(h)
