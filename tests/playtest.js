// Browser playtest: plays whole games through the real UI and checks the view against the game state.
// Usage: node tests/make-test-page.js; node tests/playtest.js <human|auto> <seed> [fast]
const {chromium}=require('playwright');
const MODE=process.argv[2]||'human',SEED=+(process.argv[3]||1),FAST=process.argv[4]==='fast';
let r=SEED*9301+49297;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
(async()=>{const b=await chromium.launch({args:['--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:900,height:760}});const errs=[],issues=new Set();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});
await p.goto('file://'+__dirname+'/auto.html');
// the menu stands before every run: check it, then start (or continue) from it
const viaMenu=async want=>{try{await p.waitForSelector('#go',{timeout:20000})}catch(e){issues.add('menu never came ('+want+')');return}
  const has=await p.evaluate(()=>!!document.getElementById('cont'));if(has!==(want==='cont'))issues.add('menu: Continue '+(has?'offered':'missing')+' ('+want+')');
  const bad=await p.evaluate(()=>{const E=__ev('V.end'),P=__V().pl,b=[];if(!E||!E.menu)b.push('no menu scene');if(!P.front||Math.abs(P.u)>.01||Math.abs(P.d-.25)>.01)b.push('hero not standing in the middle');if(__V().slots.some(Boolean)||__V().disc)b.push('cards left on the table');return b});for(const x of bad)issues.add('menu: '+x);
  await p.click(has?'#cont':'#go');await p.waitForTimeout(300)};
await viaMenu('new');for(let t=Date.now();Date.now()-t<20000&&await p.evaluate(()=>__dbg().busy);)await p.waitForTimeout(80);
if(FAST)await p.click('#speed');
const dbg=()=>p.evaluate(()=>__dbg());const idle=async(max=30000)=>{const t=Date.now();while(Date.now()-t<max){const d=await dbg();if(!d.busy||d.over)return d;await p.waitForTimeout(80)}issues.add('STUCK busy >'+max+'ms: '+JSON.stringify(await dbg()));return null};
const t0=Date.now();let moves=0,games=0,undos=0,flees=0,reloads=0,bare=0,heap0=0,heapMax=0,moveMs=[],idleWaits=[];
const check=async tag=>{await p.waitForTimeout(300);if((await dbg()).over)return;for(const x of await p.evaluate(()=>__check()))issues.add(tag+': '+x)};
while(games<(MODE==='auto'?2:4)&&Date.now()-t0<14*60000){
  if(MODE==='auto'){await p.evaluate(()=>document.getElementById('auto').click());const tg=Date.now();let last='';
    while(Date.now()-tg<8*60000){const d=await dbg();if(d.over)break;const k=JSON.stringify([d.room,d.deck,d.hp]);if(k!==last){last=k;moves++}
      {for(const x of await p.evaluate(()=>{const D=__dbg();return D.busy||D.modal||D.over||__a.AUTO.thinking?[]:__check()}))issues.add('auto: '+x)}await p.waitForTimeout(250)}
    const d=await dbg();if(!d.over)issues.add('auto game did not finish in 8 min');games++;console.log('game',games,'won',d.won,'hp',d.hp,'moves~',moves);
    await p.evaluate(()=>{if(__a.AUTO.on)document.getElementById('auto').click()});await p.waitForSelector('#again',{timeout:20000}).catch(()=>issues.add('game-over panel not shown after 20s'));await p.evaluate(()=>{const b=document.getElementById('again');if(b)b.click()});await p.waitForTimeout(500);
    await viaMenu('new');
    await idle();continue}
  let d=await idle();if(!d)break;
  if(d.over){games++;console.log('game',games,'won',d.won,'hp',d.hp,'moves',moves);
    let vis=false;for(let k=0;k<50&&!vis;k++){await p.waitForTimeout(100);vis=await p.evaluate(()=>{const b=document.getElementById('again');return !!(b&&b.offsetParent)})}
    if(!vis){issues.add('game-over dialog not shown after 5s: '+JSON.stringify(await p.evaluate(()=>({d:__dbg(),modalHTML:(document.querySelector('.modal,#modal,dialog')||{}).outerHTML||null,pose:__V().pl.pose}))));await p.evaluate(()=>showOver())}
    await p.evaluate(()=>document.getElementById('again').click());await p.waitForTimeout(500);await viaMenu('new');d=await idle();await check('after new game');continue}
  const x=rnd(),occ=d.room.map((c,i)=>c?i:-1).filter(i=>i>=0);const tm=Date.now();
  if(x<.06&&d.hist){await p.evaluate(()=>document.getElementById('undo').click());undos++;await p.waitForTimeout(600);await idle();await check('after undo');continue}
  if(x<.10&&d.canAvoid){await p.evaluate(()=>document.getElementById('avoid').click());flees++;await idle();await check('after flee');moveMs.push(['flee',Date.now()-tm]);continue}
  if(x<.12){await p.reload();reloads++;await viaMenu('cont');await idle();if(FAST&&!(await p.evaluate(()=>document.getElementById('speed').textContent.includes('Fast'))))await p.click('#speed').catch(()=>{});await idle();await check('after reload');continue}
  let i=occ[Math.floor(rnd()*occ.length)];
  if(rnd()<.8){const sc=j=>{const c=d.room[j],v=+c.slice(1);return c[0]==='H'?(d.hp<14?-50+v:40):c[0]==='D'?(v>(d.wv||0)?-20:30):v};i=occ.slice().sort((a,b)=>sc(a)-sc(b))[0]}await p.evaluate(i=>__pick(i),i);await p.waitForTimeout(150);
  const m=await dbg();if(m.modal){const useBare=rnd()<.2;if(useBare)bare++;await p.evaluate(b=>{const w=document.getElementById('dw');(b||!w||w.disabled?document.getElementById('dh'):w).click()},useBare)}
  moves++;await idle();moveMs.push([d.room[i],Date.now()-tm]);await check('after '+d.room[i]);
  const h=(await dbg()).heap;if(!heap0)heap0=h;heapMax=Math.max(heapMax,h)}
const F=await p.evaluate(()=>window.__frames);const D=await dbg();
const byType={};for(const[c,ms]of moveMs){const k=c==='flee'?'flee':(c[0]==='H'?'potion':c[0]==='D'?'weapon':+c.slice(1)>=11?'boss':'monster');(byType[k]=byType[k]||[]).push(ms)}
console.log(JSON.stringify({MODE,SEED,FAST,mins:((Date.now()-t0)/60000).toFixed(1),games,moves,undos,flees,reloads,bare,
  heapMB:[heap0/1e6|0,heapMax/1e6|0,D.heap/1e6|0],frames:F.n,slow:F.slow,worst:F.worst|0,end:{parts:D.parts,fx:D.fx,tweens:D.tweens,flyers:D.flyers},
  avgMs:Object.fromEntries(Object.entries(byType).map(([k,v])=>[k,[v.length,Math.round(v.reduce((a,b)=>a+b,0)/v.length),Math.max(...v)]]))}));
console.log('ISSUES',JSON.stringify([...issues]));console.log('ERRS',JSON.stringify([...new Set(errs)].slice(0,20)));await b.close()})();
