const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/auto.html');await p.click('#go');await p.waitForFunction(()=>!__dbg().busy,null,{timeout:20000});
// fallback: no worker
await p.evaluate(()=>{__a.AUTO.wDead=true});await p.evaluate(()=>__ev('toggleSpeed();toggleAuto()'));
const t0=Date.now();while(Date.now()-t0<60000){const r=await p.evaluate(()=>__a.G.roomNo);if(r>=3)break;await p.waitForTimeout(500)}
const fb=await p.evaluate(()=>({room:__a.G.roomNo,local:!!__a.AUTO.local,w:!!__a.AUTO.w}));
// game-over dialog for an auto run (the engine may already have died, so no Stop button)
await p.evaluate(()=>__a.setAuto(false));await p.waitForTimeout(400);await p.evaluate(()=>{__a.G.over={won:true,score:7};__a.G.autoUsed=true;__a.showOver()});await p.waitForTimeout(300);
const dlg=await p.evaluate(()=>document.querySelector('.veil .win').innerText);await p.screenshot({path:__dirname+'/auto_dlg.png'});
console.log(JSON.stringify(fb));console.log(dlg);console.log('errs',JSON.stringify(errs));await b.close()})();
