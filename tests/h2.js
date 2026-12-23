const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1100,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
// simulate async claude.hot like the artifact viewer
await p.addInitScript(()=>{window.claude={hot:{ready(cb){setTimeout(()=>cb({}),300)},snapshot(){},data:{}}}});
await p.goto('file://'+__dirname+'/../index.html');await p.waitForTimeout(2500);await p.screenshot({path:__dirname+'/h.png'});
await p.click('#go');await p.waitForSelector('#rlist .opt:not([disabled])',{timeout:20000});const bt=await p.$('#rlist .opt:not([disabled])');await bt.click();await p.waitForTimeout(400);const dw=await p.$('#dw:not([disabled]),#dh');if(dw)await dw.click();await p.waitForTimeout(4000);
await p.screenshot({path:__dirname+'/h2.png'});console.log(errs);await b.close()})();
