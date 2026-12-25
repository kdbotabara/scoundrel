# Builds the enemy aura preview page from the draft game:  python3 page.py out.html
import sys
h=open('/home/user/scoundrel-repo/index.html').read()
def r(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]);h=h.replace(a,b)
h=h.replace("'scoundrel.","'auview.");assert 'scoundrel.game' not in h
h=h.replace(h[h.index('<title>'):h.index('</title>')],'<title>Scoundrel enemy aura preview',1)
r('</style>','''#pv{position:relative;z-index:6;max-width:1240px;margin:0 auto;padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:end;font:20px/1.2 "VT323",ui-monospace,monospace;color:var(--ink);border-bottom:2px solid #4a4454;background:#17141e}
#pv .l,#pv label{color:var(--gold);padding:0;display:block}
#pv .r{display:flex;flex-wrap:wrap;gap:6px}#pv button,#pv select{font:inherit;color:var(--ink);background:#2b2636;border:2px solid #6d6578;border-radius:3px;min-height:44px;padding:4px 11px;cursor:pointer}
#pv select{width:172px;padding:4px 6px}#pv option,#pv optgroup{background:#2b2636;color:var(--ink)}
#pv button[aria-pressed=true]{background:var(--gold);color:#1a1016;border-color:#fff0c0}#pv button:disabled,#pv select:disabled{opacity:.45;cursor:default}#pv :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#pv .v{width:128px}#pv input{width:100%;height:44px;margin:0;accent-color:var(--gold)}#pv p{margin:0;flex:1 0 100%;color:var(--dim)}
#cv{width:min(100%,calc((100dvh - 250px) * 256 / 208))!important}
body>:not(#pv) h1,body>:not(#pv) h1+*{display:none}
@media(max-width:700px){#pv{gap:5px;padding:7px 10px}#pv button,#pv select{padding:2px 5px;min-height:40px}#pv .f{display:grid;grid-template-columns:70px 1fr;align-items:center;width:100%}#pv .r{gap:4px}#pv .cards .r{display:grid;grid-template-columns:1fr 1fr}#pv select{width:100%;min-width:0}#pv .v{display:grid;grid-template-columns:70px 1fr;align-items:center;width:calc(50% - 3px)}#pv .v+.v{grid-template-columns:44px 1fr}#pv input{height:36px}#pv p{font-size:17px;line-height:1.1;min-height:19px}}
</style>''')
boot='/* ================= boot ================= */'
r(boot,'''const PV=(()=>{const card=id=>({s:id[0],v:+id.slice(1),id}),SY={S:'\\u2660',C:'\\u2663',D:'\\u2666',H:'\\u2665'},box=document.createElement('section');box.id='pv';box.setAttribute('aria-label','Preview controls');
const set=(n,k,a)=>`<div class="f" role="group" aria-label="${n}"><span class="l">${n}</span><div class="r">${a.map(([v,t])=>`<button data-${k}="${v}">${t}</button>`).join('')}</div></div>`;
const grp=(n,s,hi)=>`<optgroup label="${n}">${Array.from({length:hi-1},(_,j)=>j+2).map(v=>`<option value="${s+v}">${RANK(v)}${SY[s]} ${name(card(s+v))}</option>`).join('')}</optgroup>`,opts='<option value="">Empty</option>'+grp('Infernal Legion','S',14)+grp('Abyss','C',14)+grp('Weapons','D',10)+grp('Potions','H',10);
box.innerHTML=set('Holding','w',[[7,'Katana'],[8,'Hammer'],[9,'Glaive'],[10,'Holy'],[0,'None']])+set('Power','p',[['','Full'],['8','Half'],['2','Spent']])+`<div class="f cards" role="group" aria-label="Cards on the table"><span class="l">Cards</span><div class="r">${[0,1,2,3].map(i=>`<select data-c="${i}" aria-label="Card ${i+1}">${opts}</select>`).join('')}</div></div>`+set('Legion','b',[['S0','None'],['S11','Jack'],['S12','Queen'],['S13','King'],['S14','Ace']])+set('Abyss','b',[['C0','None'],['C11','Jack'],['C12','Queen'],['C13','King'],['C14','Ace']])+set('Try it','m',[['smoke','Smoke shapes'],['under','Under the mist'],['press','Press the barrier'],['heal','Heal to 20']])+`<div class="v"><label for="pvA">Ambience</label><input type="range" id="pvA" min="0" max="100" step="10"></div><div class="v"><label for="pvM">Music</label><input type="range" id="pvM" min="0" max="100" step="10"></div><p id="pvN" role="status">Pick a boss for each suit, then try it with and without a special weapon.</p>`;
document.body.prepend(box);const q=s=>box.querySelector(s),all=s=>[...box.querySelectorAll(s)];for(const e of['keydown','keyup'])box.addEventListener(e,x=>x.stopPropagation());
const note=t=>q('#pvN').textContent=t,draw1=()=>{const L=G.deck.filter(c=>c.v!==14),c=L[Math.random()*L.length|0];return c?G.deck.splice(G.deck.indexOf(c),1)[0]:null};
// a clean table: used at the start, and when a control is pressed after a run has ended
const put=(w=0)=>{close();tweens.length=0;for(const k of['fx','parts','nums','flyers'])V[k]=[];V.banner=null;V.end=null;V.letter=0;V.dim=0;V.tm=1;V.hud=1;OM.k=OM.v=OM.tor=0;document.body.classList.remove('menu');busy=false;if(AUTO.on)setAuto(false);
  const room=['H3','S13','C12','D4'],used=[...room,'D'+w];G=freshGame();hist=[];G.room=room.map(card);G.deck=newDeck().filter(c=>!used.includes(c.id));G.weapon=w?card('D'+w):null;G.stack=[];G.hp=20;G.roomNo=3;G.msg='';resetView();sync()};
const ready=()=>{ac();if(!G||G.over||V.end){put();return true}if(busy)return false;close();if(AUTO.on)setAuto(false);return true};
const show=()=>{hist=[];G.msg='';resetView();save();sync()};
const calm=()=>{const L=G.deck.filter(c=>c.v<11&&!(c.s==='D'&&c.v>6)),c=L[Math.random()*L.length|0];return c?G.deck.splice(G.deck.indexOf(c),1)[0]:null};
const back=c=>{if(c)G.deck.splice(Math.random()*(G.deck.length+1)|0,0,c)},take=id=>{const i=G.deck.findIndex(c=>c.id===id);if(i>=0)G.deck.splice(i,1)};
const hold=w=>{if(G.weapon&&G.weapon.v===w){G.deck.push(...G.stack);G.stack=[];return}back(G.weapon);G.stack.forEach(back);G.stack=[];G.weapon=null;if(w){const id='D'+w,i=G.room.findIndex(c=>c&&c.id===id);take(id);if(i>=0)G.room[i]=draw1();if(G.disc&&G.disc.id===id)G.disc=null;G.weapon=card(id)}};
const setCard=(i,id)=>{back(G.room[i]);G.room[i]=null;if(id){take(id);if(G.disc&&G.disc.id===id)G.disc=null;G.room[i]=card(id)}if(!left())fill();G.taken=4-left();if(!G.taken)G.potionUsed=false;G.lastAvoided=false};
const best=s=>G.room.reduce((m,c)=>c&&c.s===s&&c.v>10?Math.max(m,c.v):m,0);
let sig='';function sync(){if(!G)return;const over=!!(G.over||V.end),w=G.weapon&&G.weapon.v>6?G.weapon.v:0,ace=G.room.some(c=>c&&c.v===14),lk=lastKill(),s=[busy,over,G.weapon&&G.weapon.id,G.stack.map(c=>c.id),G.room.map(c=>c&&c.id),VOL.amb,VOL.mus,MUS.on,ace].join('|');if(s===sig)return;sig=s;const off=busy&&!over;
  all('[data-w]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.w===w&&!(b.dataset.w==='0'&&G.weapon));b.disabled=off});all('[data-p]').forEach(b=>{b.setAttribute('aria-pressed',!!G.weapon&&b.dataset.p===(lk?''+lk.v:''));b.disabled=off||!G.weapon});
  const held=[G.weapon,...G.stack].filter(Boolean).map(c=>c.id),ids=G.room.map(c=>c?c.id:'');all('[data-c]').forEach((e,i)=>{e.value=ids[i];e.disabled=off;for(const o of e.options)o.disabled=!!o.value&&o.value!==ids[i]&&(ids.includes(o.value)||held.includes(o.value))});
  all('[data-b]').forEach(b=>{b.setAttribute('aria-pressed',best(b.dataset.b[0])===+b.dataset.b.slice(1));b.disabled=off});all('[data-m]').forEach(b=>b.disabled=off);q('#pvA').value=VOL.amb;q('#pvM').value=MUS.on?VOL.mus:0}
setInterval(sync,150);
all('[data-w]').forEach(b=>b.onclick=()=>{if(!ready())return;const w=+b.dataset.w;hold(w);show();note(w?'In your hands at full power. Now fight something.':'No weapon. Pick one up from a card.')});
all('[data-p]').forEach(b=>b.onclick=()=>{if(!ready()||!G.weapon)return;const v=b.dataset.p;G.stack.forEach(back);G.stack=[];if(v){const id=['S','C'].map(s=>s+v).find(id=>G.deck.some(c=>c.id===id))||'S'+v;take(id);G.stack=[card(id)]}show();note(v?'As if its last kill was '+(v==='2'?'a 2: nothing left to beat.':'an 8: it beats 2 to 7.'):'Full power.')});
all('[data-c]').forEach(e=>e.onchange=()=>{const id=e.value;if(!ready())return;setCard(+e.dataset.c,id);show();note(id?name(card(id))+' is on the table. Tap the card to play it.':'That spot is empty now.')});
all('[data-m]').forEach(b=>b.onclick=()=>{if(!ready())return;const m=b.dataset.m;if(m==='heal'){G.hp=20;show();note('Healed.');return}const S=fogTop('S'),C=fogTop('C'),dome=FOG.hr>8;if(m==='smoke'){if(S<12){note('That needs the Queen, King or Ace of the Legion.');return}LIFE.sh=[];const n=shapeCall(0,1)+shapeCall(1,1);note(n?'Is somebody standing in the smoke?':'The smoke is too thin just now. Give it a moment.');return}
  if(m==='under'){if(C<12){note('That needs the Queen, King or Ace of the Abyss.');return}LIFE.un=[];note(underCall()?'Something long passes below the mist.':'The mist is too thin just now. Give it a moment.');return}
  if(!dome){note('Take a special weapon first, so there is a barrier.');return}if(!FOG.rim.length){note('No fog has reached the barrier yet. That takes a King or an Ace.');return}let n=0;for(let i=0;i<3;i++)SWARM.lun.push({a:i*2.1+Math.random(),v:.2,w:.7,t0:T,dur:2400});if(FOG.rim.some(q=>q.o==='S')){SHADOW.length=0;n=shadowCall()||pressCall()}const L=FOG.rim.filter(q=>q.o==='C');if(L.length){fogStart('feel','C',L[Math.random()*L.length|0].a);n=1}note(n?SHADOW.length?'A shadow gathers, prowls round the barrier and throws itself on it.':'Everything out there throws itself at the barrier.':'The smoke only touches it from below just now. Try again.')});
// one boss of each suit: the Legion's in the second place, the Abyss's in the third. Any other boss of that suit leaves the table
all('[data-b]').forEach(b=>b.onclick=()=>{if(!ready())return;const s=b.dataset.b[0],v=+b.dataset.b.slice(1),n=s==='S'?'The Legion':'The Abyss';let at=G.room.findIndex(c=>c&&c.s===s&&c.v>10);G.room.forEach((c,i)=>{if(c&&c.s===s&&c.v>10){back(c);G.room[i]=null}});
  if(v){if(at<0){const o=G.room.findIndex(c=>c&&c.v>10&&c.s!==s);at=s==='S'?1:2;if(o===at)at=3-at}setCard(at,s+v)}G.room.forEach((c,i)=>{if(!c&&(!v||i!==at))G.room[i]=calm()});show();note(v?name(card(s+v))+' claims the table.':n+' has no boss on the table.')});
q('#pvA').oninput=e=>{ac();setVol('amb',+e.target.value)};q('#pvM').oninput=e=>{ac();setVol('mus',+e.target.value)};
return{put,sync}})();
'''+boot)
i=h.index('resize();requestAnimationFrame(frame);warmUp();');j=h.index('</script>',i)
h=h[:i]+'resize();G=freshGame();fill();requestAnimationFrame(frame);warmUp();PV.put();\n}\n'+h[j:]
if len(sys.argv)>2:h=h.replace('</body>','<script>window.__pv=1</script></body>',1)
open(sys.argv[1],'w').write(h)
