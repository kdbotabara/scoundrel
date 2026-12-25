const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+__dirname+'/auto.html');await p.waitForTimeout(1500);
await p.evaluate(()=>localStorage.removeItem('scoundrel.best'));
await p.click('#go');await p.waitForFunction(()=>!__dbg().busy,null,{timeout:20000});await p.evaluate(()=>__ev('toggleSpeed();toggleAuto()'));await p.waitForTimeout(300);
const t0=Date.now();let shot=0,lastR=0;const acts=[];
while(Date.now()-t0<600000){const st=await p.evaluate(()=>({over:__a.G.over,room:__a.G.roomNo,hp:__a.G.hp,deck:__a.G.deck.length,w:!!__a.AUTO.w,dead:__a.AUTO.wDead,tail:__a.G.tail,used:__a.G.autoUsed}));
  if(st.room!==lastR){acts.push(`room ${st.room} hp ${st.hp} deck ${st.deck} tail ${st.tail}`);lastR=st.room}
  if(!shot&&st.room>=4){await p.screenshot({path:__dirname+'/auto_mid.png'});shot=1}
  if(st.over){await p.waitForTimeout(2500);await p.screenshot({path:__dirname+'/auto_over.png'});console.log(JSON.stringify(st));break}
  await p.waitForTimeout(500)}
console.log(acts.join('\n'));console.log('secs',((Date.now()-t0)/1000)|0,'best stored:',await p.evaluate(()=>localStorage.getItem('scoundrel.best')),'errs',JSON.stringify(errs));await b.close()})();
