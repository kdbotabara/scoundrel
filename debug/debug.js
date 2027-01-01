/* ================= debug tools (test copy only) ================= */
const TOOL=(()=>{
const D=__D,SKEY='sdtest.dbg',KEYS=['sdtest.game','sdtest.champ','sdtest.best','sdtest.tips'];
const raf=()=>new Promise(r=>requestAnimationFrame(r)),card=id=>({s:id[0],v:+id.slice(1),id});
const calm=()=>V.end?!!V.end.done&&!V.end.going:!busy&&!(G&&G.over);
// run whatever is playing to its end at once, silently, so a jump never cuts a sequence in half
async function settle(stop=calm){const m=muted;let n_=0;muted=true;try{for(let n=0;n<900&&!stop();n++){n_=1;for(const t of tweens)t.t0-=1e5;await raf()}if(n_){V.fx=[];V.parts=[];V.nums=[];V.sflash=null}}finally{muted=m}return stop()}
const snapped=()=>!!store.get(SKEY);
function snap(){if(snapped())return;store.set(SKEY,{keys:KEYS.map(k=>store.get(k)),run:!V.end&&G?JSON.stringify(G):null})}
function wipe(){close();V.end=null;V.lab=null;V.sel=-1;V.pl.stick=null;OM.k=OM.v=OM.tor=0;document.body.classList.remove('menu');busy=false}
function setRun(o={}){wipe();G=freshGame();fill();Object.assign(G,{msg:''},o);resetView();save()}
const inRun=()=>!V.end&&G&&!G.over;
const need=()=>{if(!inRun())setRun()};
// take a card from wherever it is; a card already played is simply made again
function take(id){let j=G.deck.findIndex(c=>c.id===id);if(j>=0)return[G.deck.splice(j,1)[0],1];j=G.room.findIndex(c=>c&&c.id===id);if(j>=0){const c=G.room[j];G.room[j]=null;return[c,0]}return[card(id),0]}
const view=()=>{resetView();save()};
const wep=v=>v?card('D'+v):null;
function equip(v){if(v)take('D'+v);G.weapon=wep(v);G.stack=[]}
const ui={weapon:0};
const music=()=>{ac();return MUS.m},MO=typeof MUSIC_OPTS==='undefined'?[]:MUSIC_OPTS;
const act={
  weapon:async v=>{ui.weapon=v;if(V.end&&V.end.menu){store.set('sdtest.champ',v);const c=!!(store.get('sdtest.game'));if(c&&G&&!G.over){equip(v);save()}wipe();openMenu(c)}else{need();equip(v);view()}},
  power:async v=>{need();if(!G.weapon)return note('The staff has no power. Pick a weapon first.');G.stack=v?[take('S'+v)[0]]:[];view()},
  hp:async v=>{need();G.hp=v;view()},
  slot:async(i,id)=>{need();const old=G.room[i];if(!id){if(old)G.deck.push(old);G.room[i]=null}else{const from=G.room.findIndex(c=>c&&c.id===id);if(from>=0){G.room[from]=old;G.room[i]=card(id)}else{const[c,d]=take(id);if(old&&d)G.deck.push(old);G.room[i]=c}}view()},
  left:async n=>{need();if(G.deck.length>n)G.deck.length=n;else{const have=new Set([...G.deck,...G.room,...G.stack,G.weapon].filter(Boolean).map(c=>c.id));for(const c of newDeck()){if(G.deck.length>=n)break;if(!have.has(c.id))G.deck.push(c)}}view()},
  deal:async()=>{need();if(!left())fill();view();V.slots=[null,null,null,null];V.deckN=G.deck.length+left();busy=true;dealNew().then(()=>{V.deckN=G.deck.length;busy=false;renderUI()})},
  fight:async(id,sp)=>{need();if(sp&&!G.weapon)return note('The staff has no special attack. Pick a weapon first.');if(G.deck.length<4)await act.left(12);
    if(G.room[1]?.id!==id)await act.slot(1,id);const hp=G.hp,st=[...G.stack],g=G;if(sp&&!canUse(G.room[1])){G.stack=[];note('That special needed more power, so it was filled for this fight.')}
    if(G.hp<=G.room[1].v){G.hp=20}view();play(1,!!sp).then(()=>{if(G===g&&!G.over&&!V.end&&!busy){G.hp=hp;G.stack=st;view()}})},
  table:async()=>{need();const m=[['S','#dbTS'],['C','#dbTC']].map(([k,q])=>$q(q).value&&k+$q(q).value).filter(Boolean),ids=[...m,'H2','H3','D2','D3'].slice(0,4);if(G.deck.length<8)await act.left(12);for(let i=0;i<4;i++)await act.slot(i,ids[i])},
  menu:async()=>{store.set('sdtest.champ',ui.weapon);store.set('sdtest.game',null);wipe();openMenu(0)},
  newgame:async()=>{await act.menu();await settle();menuGo(0)},
  cont:async v=>{setRun();equip(v);view();store.set('sdtest.champ',ui.weapon);wipe();openMenu(1);await settle();menuGo(1)},
  win:async()=>{setRun({hp:15});equip(ui.weapon);G.deck=[];G.room=[null,card('S5'),null,null];G.taken=1;view();play(1,!!ui.weapon)},
  lose:async id=>{setRun({hp:1});equip(ui.weapon);const[c]=take(id);G.room[1]=c;view();const k=D.god;D.god=0;const p=play(1,false);D.god=k;return p&&undefined},
  hero:async id=>{await act.lose(id);await raf();await settle(()=>!!(V.end&&V.end.done&&!V.end.won));sweep(V.end);await settle(()=>!!V.pl.stick)},
};
// frame rate and a log of hitches: every frame that came more than 40 ms after the one before, what was going on, and how much of it was the game's own work
const FR={on:0,t:0,n:0,sum:0,worst:0,late:[],work:0,buf:[]};
const doing=()=>{const a=[];if(V.end)a.push(V.end.menu?(V.end.go?'run starting':'menu'):V.end.won?'victory':'defeat');else if(G){const r=G.room.filter(c=>c&&kind(c)==='m').map(c=>RANK(c.v)+(c.s==='S'?' Legion':' Abyss'));a.push(busy?(V.pl.pose&&V.pl.pose!=='idle'?'move: '+V.pl.pose:'sequence'):'waiting');a.push('weapon '+(G.weapon?G.weapon.v:'staff'));if(r.length)a.push(r.join(' + '))}if(V.fx.length)a.push(V.fx.length+' effects');if(AUTO.on)a.push('auto');return a.join(', ')};
{const f=draw;draw=function(){const t=performance.now();f();FR.work=performance.now()-t}}
(function tick(t){requestAnimationFrame(tick);if(!FR.on||PACE.drew!==t&&PACE.on)return;const d=t-FR.t,w=FR.work;FR.t=t;if(d<=0||d>3000||document.hidden)return;FR.n++;FR.sum+=d;FR.buf.push(d);if(FR.buf.length>60)FR.buf.shift();
  if(d>40){FR.worst=Math.max(FR.worst,d);FR.late.push({d:Math.round(d),w:Math.round(w),at:Math.round(FR.sum/1000),what:doing()});if(FR.late.length>200)FR.late.shift()}
  if(FR.n%20===0)paintRate()})(0);
const rate=()=>Math.round(1000/(FR.buf.reduce((a,b)=>a+b,0)/Math.max(1,FR.buf.length)||1000)),stamp=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
function paintRate(){const e=box&&box.querySelector('.dbf');if(!e)return;e.textContent=`${rate()} fps · ${FR.late.length} hitch${FR.late.length===1?'':'es'}`+(FR.worst?` · worst ${Math.round(FR.worst)} ms`:'');
  if(!$q('.dbp').hidden)$q('#dbLog').value=FR.late.length?report():'No hitches yet.'}
const report=()=>`${rate()} fps now, ${FR.n} frames in ${stamp(Math.round(FR.sum/1000))}, ${FR.late.length} hitches, picture ${cv.width}x${cv.height}, ${onPhone()?'phone':'computer'}\n`+FR.late.slice().reverse().map(h=>`${stamp(h.at)}  ${h.d} ms (drawing ${h.w})  ${h.what}`).join('\n');
function rateOn(v){Object.assign(FR,{on:v,t:performance.now(),n:0,sum:0,worst:0,late:[],buf:[]});$q('.dbf').hidden=!v;$q('#dbLb').hidden=!v;$q('#dbR').checked=!!v;if(v){$q('.dbf').textContent='Measuring…';$q('#dbLog').value='No hitches yet.'}}
let lock=0,box,msgT=0;
const $q=s=>box.querySelector(s);
function note(t){const n=$q('.dbn');n.textContent=t;clearTimeout(msgT);msgT=setTimeout(()=>{n.textContent=''},5000)}
async function run(f){if(lock)return;lock=1;box.classList.add('wait');try{if(AUTO.on)setAuto(false);if(V.end||!modal||!busy)V.end||close();await settle();snap();await f()}catch(e){console.error(e);note('That did not work. Press Reset.')}finally{lock=0;box.classList.remove('wait');sync()}}
async function reset(){if(lock)return;lock=1;box.classList.add('wait');try{D.rate=1;D.god=0;D.step=0;PACE.on=1;rateOn(0);store.set('scoundrel.gpudraw',false);if(MUS.m)MUS.m.set({solo:null,...Object.fromEntries(MO.map(o=>[o.key,norm(o)]))});$q('#dbTS').value=$q('#dbTC').value='';if(AUTO.on)setAuto(false);V.end||close();await settle();const s=store.get(SKEY);ui.weapon=0;
  if(s){KEYS.forEach((k,i)=>store.set(k,s.keys[i]));store.set(SKEY,null);wipe();const g=s.keys[0];
    if(s.run){G=JSON.parse(s.run);resetView();if(G.over)endScene(1)}else if(g&&g.G){G=g.G;if(G.over){resetView();endScene(1)}else openMenu(1)}else openMenu(0)}
  for(const[k,v]of Object.entries(DEF))$q('#'+k).value=v;note('Everything is back to normal.')}catch(e){console.error(e)}finally{lock=0;box.classList.remove('wait');sync()}}
const DEF={dbM:'S5',dbL:'S13',dbC:'5'};
const nm=c=>`${RANK(c.v)} ${def(c).n}`,opts=(a,none)=>(none?`<option value="">${none}</option>`:'')+a.map(c=>`<option value="${c.id}">${nm(c)}</option>`).join('');
const seq=(s,a,b)=>Array.from({length:b-a+1},(_,i)=>card(s+(a+i)));
const group=(...g)=>g.map(([l,a])=>`<optgroup label="${l}">${opts(a)}</optgroup>`).join('');
const MON=group(['Infernal Legion',seq('S',2,14)],['Abyss',seq('C',2,14)]),ALL='<option value="">Empty</option>'+MON+group(['Weapons',seq('D',2,10)],['Healing',seq('H',2,10)]);
const WEPS=(z)=>`<option value="0">${z}</option>`+seq('D',2,10).map(c=>`<option value="${c.v}">${nm(c)}</option>`).join('');
function build(){box=document.createElement('div');box.id='dbg';box.innerHTML=`<button class="dbt" aria-expanded="false" aria-controls="dbp">Debug</button>
<div class="dbp" id="dbp" hidden role="region" aria-label="Debug tools"><div class="dbh"><b>Debug tools</b><button class="dbx" aria-label="Close debug tools">Close</button><button class="dbr">Reset everything to normal</button></div>
<p class="dbn" role="status"></p>
<h3>Hero</h3>
<label><span>Weapon</span><select id="dbW">${WEPS('Wooden staff')}</select></label>
<label><span>Power</span><select id="dbP"><option value="0">Full</option>${Array.from({length:13},(_,i)=>14-i).map(v=>`<option value="${v}">Last kill ${RANK(v)}</option>`).join('')}</select></label>
<label><span>HP <i id="dbHv"></i></span><input type="range" id="dbH" min="1" max="20"></label>
<label class="dbk"><input type="checkbox" id="dbG"><span>Can't die (HP stops at 1)</span></label>
<h3>Scenes</h3><div class="dbb"><button data-a="menu">Main menu</button><button data-a="newgame">New Game</button><button data-a="win">Victory</button></div>
<label><span>Slain by</span><select id="dbL">${MON}</select></label><div class="dbb"><button data-a="lose">Defeat</button><button data-a="hero">New hero walks in</button></div>
<label><span>Saved weapon</span><select id="dbC">${WEPS('Wooden staff')}</select></label><div class="dbb"><button data-a="cont">Continue a saved run</button></div>
<h3>Try an attack</h3><label><span>Monster</span><select id="dbM">${MON}</select></label><div class="dbb"><button data-f="1">Special</button><button data-f="0">Basic</button></div>
<h3>Room</h3>${[0,1,2,3].map(i=>`<label><span>Card ${i+1}</span><select data-s="${i}">${ALL}</select></label>`).join('')}
<label><span>Deck <i id="dbDv"></i></span><input type="range" id="dbD" min="0" max="40"></label><div class="dbb"><button data-a="deal">Replay the deal</button></div>
<h3>Music</h3>${[['S','Legion'],['C','Abyss']].map(([k,n])=>`<label><span>${n}</span><select id="dbT${k}"><option value="">None</option>${[[3,'2 to 4'],[6,'5 to 7'],[9,'8 to 10'],[12,'Jack or Queen'],[13,'King'],[14,'Ace']].map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`).join('')}
${MO.map((o,i)=>`<label><span>${o.name}</span><select data-m="${i}">${Object.entries(o.opts).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>`).join('')}
<label><span>Solo layer</span><select id="dbO"><option value="">Full band</option>${(typeof MUSIC_LAYERS==='undefined'?[[0,'Strings'],[1,'Harp'],[2,'Bass'],[3,'Drums'],[4,'Theme'],[5,'Boss drive'],[6,'Ace'],[12,'Legion'],[13,'Abyss']]:Object.entries(MUSIC_LAYERS).flatMap(([g,L])=>g==='Other'?L.slice(0,2):L.map(([i,n])=>[i,g+': '+n]))).map(([i,n])=>`<option value="${i}">${n} only</option>`).join('')}</select></label>
<h3>Time</h3><div class="dbb" id="dbS">${[[.1,'1/10'],[.25,'1/4'],[.5,'1/2'],[1,'Normal'],[2,'2x']].map(([r,t])=>`<button data-r="${r}">${t}</button>`).join('')}</div><div class="dbb"><button id="dbZ">Pause</button><button id="dbF">Next frame</button></div>
<h3>Sound</h3><p id="dbSn" style="margin:4px 0;font-size:inherit"></p>
<h3>Smoothness</h3><p id="dbPc" style="margin:4px 0;font-size:inherit"></p><label class="dbk"><input type="checkbox" id="dbU"><span>Draw with the graphics card (as before)</span></label><label class="dbk"><input type="checkbox" id="dbA"><span>Always draw at every screen refresh</span></label><label class="dbk"><input type="checkbox" id="dbR"><span>Show frame rate and log hitches</span></label><div id="dbLb" hidden><textarea id="dbLog" readonly rows="6" aria-label="Hitch log"></textarea><div class="dbb"><button id="dbCp">Copy the log</button><button id="dbCl">Start over</button></div></div>
</div><div class="dbf" hidden></div>`;document.body.append(box);
  for(const e of['keydown','keyup','pointerdown','click'])box.addEventListener(e,x=>x.stopPropagation());
  const show=o=>{if(o&&V.end&&V.end.gate)V.end.begin(); // not in the dark hall
    $q('.dbp').hidden=!o;$q('.dbt').hidden=o;$q('.dbt').setAttribute('aria-expanded',o);if(o)sync()};
  $q('.dbt').onclick=()=>show(1);$q('.dbx').onclick=()=>{show(0);$q('.dbt').focus()};$q('.dbr').onclick=reset;
  const on=(id,f,ev='onchange')=>$q(id)[ev]=e=>run(()=>f(e.target.value));
  on('#dbW',v=>act.weapon(+v));on('#dbP',v=>act.power(+v));on('#dbH',v=>act.hp(+v));on('#dbD',v=>act.left(+v));$q('#dbH').oninput=e=>$q('#dbHv').textContent=e.target.value;$q('#dbD').oninput=e=>$q('#dbDv').textContent=e.target.value;
  on('#dbTS',()=>act.table());on('#dbTC',()=>act.table());box.querySelectorAll('[data-m]').forEach(e=>e.onchange=()=>{const m=music();if(m)m.set({[MO[+e.dataset.m].key]:e.value});sync()});$q('#dbO').onchange=e=>{const m=music();if(m)m.set({solo:e.target.value===''?null:+e.target.value});sync()};
  $q('#dbG').onchange=e=>{D.god=e.target.checked?1:0};for(const[k,v]of Object.entries(DEF))$q('#'+k).value=v;
  box.querySelectorAll('[data-s]').forEach(s=>s.onchange=()=>run(()=>act.slot(+s.dataset.s,s.value)));
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>run(()=>act[b.dataset.a](b.dataset.a==='cont'?+$q('#dbC').value:$q('#dbL').value)));
  box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>run(()=>act.fight($q('#dbM').value,+b.dataset.f)));
  let was=1;box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{D.rate=was=+b.dataset.r;sync()});
  $q('#dbZ').onclick=()=>{if(D.rate){was=D.rate;D.rate=0}else D.rate=was;sync()};$q('#dbF').onclick=()=>{if(D.rate)was=D.rate;D.rate=0;D.step=33;sync()};
  $q('#dbU').onchange=e=>{store.set('scoundrel.gpudraw',e.target.checked);note(e.target.checked===CPUD?'Reload the page to see the change.':'Nothing to reload.')};
  $q('#dbA').onchange=e=>{PACE.on=e.target.checked?0:1;sync()};
  $q('#dbR').onchange=e=>{rateOn(e.target.checked?1:0);sync()};$q('#dbCl').onclick=()=>rateOn(1);
  $q('#dbCp').onclick=async()=>{const l=$q('#dbLog');l.value=report();try{await navigator.clipboard.writeText(l.value);note('Copied. Paste it in the chat.')}catch(e){l.focus();l.select();let k=false;try{k=document.execCommand('copy')}catch(e){}note(k?'Copied. Paste it in the chat.':'Could not copy by itself. The log is selected, so copy it by hand.')}};
  setInterval(()=>{if(!$q('.dbp').hidden&&!lock)sync()},400);sync()}
const norm=o=>Object.keys(o.opts)[0];
function sync(){const f=document.activeElement,set=(q,v)=>{const e=typeof q==='string'?$q(q):q;if(e!==f&&e.value!==String(v))e.value=v},r=!V.end&&G,k=r&&lastKill();
  if(r&&!G.over)ui.weapon=G.weapon?G.weapon.v:0;else if(V.end&&V.end.menu&&!V.end.going)ui.weapon=V.wcard?V.wcard.v:0;set('#dbW',ui.weapon);set('#dbP',k?k.v:0);
  const hp=r?Math.max(1,G.hp):20,dn=r?Math.min(40,G.deck.length):40;set('#dbH',hp);set('#dbD',dn);if(f!==$q('#dbH'))$q('#dbHv').textContent=hp;if(f!==$q('#dbD'))$q('#dbDv').textContent=dn;
  box.querySelectorAll('[data-s]').forEach((s,i)=>set(s,r&&G.room[i]?G.room[i].id:''));$q('#dbG').checked=!!D.god;
  box.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',D.rate===+b.dataset.r));$q('#dbZ').textContent=D.rate?'Pause':'Play';$q('#dbZ').setAttribute('aria-pressed',!D.rate);
  $q('#dbA').checked=!PACE.on;$q('#dbU').checked=store.get('scoundrel.gpudraw')===true;$q('#dbPc').textContent=`Screen refreshes about ${Math.round(1000/PACE.p)} times a second, the game draws ${Math.round(1000/PACE.p/(PACE.on?PACE.n:1))}. One picture takes ${PACE.cost.toFixed(1)} ms.`;
  $q('#dbSn').textContent=MC?`Computer set to ${Math.round(SOUND.rate/100)/10} kHz, playing at ${Math.round(MC.sampleRate/100)/10} kHz. ${['Quick','Deep','Deepest'][deep()]} channel, ${((MC.baseLatency||0)*1000).toFixed(0)} ms. Music restarted ${SOUND.back} times. Dropouts: ${SOUND.drops}, ${SOUND.lost.toFixed(2)} s in all. Slowest: ${Math.min(100,Math.floor(SOUND.low*100))}%.`:'No sound yet.';
  if(MUS.m){set('#dbO',MUS.m.S.solo??'');MO.forEach((o,i)=>set(`[data-m="${i}"]`,MUS.m.S[o.key]))}
  const on=snapped()||!!FR.on||D.rate!==1||!PACE.on||store.get('scoundrel.gpudraw')===true||!!D.god||!!(MUS.m&&(MUS.m.S.solo!=null||MO.some(o=>MUS.m.S[o.key]!==norm(o))));$q('.dbr').classList.toggle('on',on);$q('.dbt').classList.toggle('on',on)}
build();return{act,run,reset,settle,snapped,calm,FR,report}})();
