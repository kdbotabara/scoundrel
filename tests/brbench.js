const C=require(__dirname+'/../sim/core'),P=require(__dirname+'/../sim/policies'),T=require(__dirname+'/../sim/tuned.json');const pol=P.valuePolicyF(T.mu);
const pos=[];for(let sd=1;pos.length<40;sd++){let p=null;C.playGame(pol,sd,false,null,C.view,s=>{if(!p&&s.taken===0&&s.deck.length<=10&&s.deck.length>=9)p=C.view(s,C.rng(3))});if(p)pos.push(p)}
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+__dirname+'/auto.html');await pg.waitForTimeout(1000);
const r=await pg.evaluate(ps=>{const A=__fac(),E=A.make({...__cfg});const t=[];for(const p of ps){const t0=performance.now();E(p,A.rng(1));t.push(performance.now()-t0)}return t},pos);
r.sort((a,b)=>a-b);console.log('browser ms per decision at 10 cards: median',r[20].toFixed(0),'p90',r[36].toFixed(0),'max',r[39].toFixed(0));await b.close()})();
