// The first round of playtest fixes: node tests/make-test-page.js && node tests/fixes.js
const{chromium}=require('playwright'),F='file://'+__dirname+'/auto.html';let bad=0;const ok=(c,n)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n)};
const idle=p=>p.waitForFunction(()=>!__ev('busy'),null,{timeout:45000});
const T={
async keys(p,ev,tag){const cur=()=>ev("V.fk?'F':V.sel"),k=async x=>{await p.keyboard.press(x);return cur()};
  let s='';for(let i=0;i<6;i++)s+=await k('ArrowRight');ok(s==='0123F0',tag+' right runs the cards, Flee, and round again '+s);ok(await k('ArrowDown')==='F',tag+' down goes to Flee');ok(await k('ArrowUp')===0,tag+' up comes back');
  await k('ArrowDown');await p.keyboard.press('Space');await p.waitForTimeout(150);ok(await ev('busy'),tag+' space flees');await idle(p);ok(await ev('G.lastAvoided'),tag+' the room was fled');s='';for(let i=0;i<5;i++)s+=await k('ArrowRight');ok(s==='01230',tag+' Flee is skipped when it cannot be used '+s)},
async music(p,ev,tag){for(const[top,third]of[['S10',1],['S14',1]]){await p.evaluate(t=>__stage(['H2',t,'C2','S4']),top);await ev('G.taken=0;G.hp=V.hp=20;busy=false;0');await p.waitForTimeout(700);
  await ev("window.__L=[];{const m=MUS.m;m.__f=m.__f||m.table;m.table=function(a){__L.push([a.lvl,left(),V.slots.filter(Boolean).length]);return m.__f.apply(this,arguments)}}0");
  for(const i of[0,2,third]){await ev('G.hp=V.hp=20');await p.evaluate(i=>__play(i,false),i);await idle(p)}const L=await p.evaluate(()=>__L),due=L.filter((x,i)=>L.slice(0,i+1).some(y=>y[1]===4)&&x[2]<4),lo=Math.min(...due.map(x=>x[0]));
  ok(due.length&&lo>=3,tag+' no dip while the next room is dealt after '+top+' (lowest '+lo+')')}},
async menu(p,ev,tag){for(const v of[9,3]){await p.evaluate(v=>__equip(v),v);await ev('G.hp=20;save();quitToMenu()');await p.waitForFunction(()=>__ev('!!(V.end&&V.end.menu)')&&[...document.querySelectorAll('button')].some(b=>/continue/i.test(b.textContent)&&b.offsetParent),null,{timeout:20000});
  ok(await ev('V.wcard&&V.wcard.v')===v,tag+' he keeps weapon '+v+' at the menu');await p.waitForTimeout(1200);await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/continue/i.test(b.textContent)).click());await p.waitForFunction(()=>__ev('!V.end&&!busy'),null,{timeout:30000});ok(await ev('V.wcard.v===G.weapon.v&&G.weapon.v')===v,tag+' and still has it after Continue')}},
async banners(p,ev,tag){p.evaluate(()=>{window.__d=__deal(['S14','D5','H3','C14'])});await p.waitForFunction(()=>__ev('!!(V.banner&&V.banner.duo)'),null,{timeout:25000});ok(await ev('V.banner.rows.length')===2,tag+' both Aces share one banner');await p.evaluate(()=>window.__d);await p.waitForFunction(()=>__ev('!V.banner'));
  p.evaluate(()=>{window.__d=__deal(['H4','D6','H5','S13'])});await p.waitForFunction(()=>__ev('!!V.banner'),null,{timeout:25000});ok(await ev('!V.banner.duo&&V.banner.rows.length===1'),tag+' a lone boss keeps his own');await p.evaluate(()=>window.__d);
  p.evaluate(()=>{window.__d=__deal(['H6','S12','C12','D7'])});await p.waitForFunction(()=>__ev('!!V.banner&&V.banner.rows.length===2&&!V.banner.duo'),null,{timeout:25000});ok(1,tag+' two lesser bosses are both named')},
async fall(p,ev,tag){for(const i of[0,3]){await p.evaluate(i=>{const a=['H2','D3','S4','C5'];a[i]='S13';__stage(a)},i);await ev('G.hp=V.hp=20;busy=false;0');await p.evaluate(()=>__equip(6));
  await ev(`V.pl.u=LANE[${i}]*.9;V.pl.d=STAND;0`);await p.evaluate(()=>__ev('hurtReact(20,true)'));const r=JSON.parse(await ev("JSON.stringify((()=>{const q=proj(V.pl.u,V.pl.d);return{x:q.x,y:q.y,L:laidOut().map(b=>[b.x0,b.y0,b.x1,b.y1])}})())"));
  ok(!r.L.some(b=>r.x+22>b[0]&&r.x-22<b[2]&&r.y+4>b[1]&&r.y-4<b[3]),tag+' he falls clear of every card, from place '+i)}},
};
(async()=>{const b=await chromium.launch(),jobs=[];for(const[tag,vp]of[['wide',{width:1100,height:760}],['upright',{width:390,height:844}]])for(const n in T)jobs.push([tag,vp,n]);
const one=async([tag,vp,n])=>{const p=await b.newPage({viewport:vp});p.on('pageerror',e=>ok(0,tag+' '+n+' page error '+e.message));try{await p.goto(F);await p.waitForTimeout(400);await p.click('#go');await idle(p);await T[n](p,s=>p.evaluate(s=>__ev(s),s),tag)}catch(e){ok(0,tag+' '+n+' threw '+e.message.split('\n')[0])}await p.close()};
await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await one(jobs.shift())}));await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
