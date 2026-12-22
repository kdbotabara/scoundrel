// Cross-entropy search over the evaluation weights; every candidate in a generation plays the same fresh seeds.
const {evaluate,close}=require('./pool'),P=require('./policies'),fs=require('fs');
const GEN=+process.argv[2]||25,POP=+process.argv[3]||32,GAMES=+process.argv[4]||4000,ELITE=8;
const T0=require('./tuned.json').mu;let mu=T0.concat([0,0,0,0]),sd=[.2,.2,.1,.2,.06,.2,.2,.3,.1,1.5,.3,.4,.3,.4,.4];
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
(async()=>{let best=null;
  for(let g=0;g<GEN;g++){const seeds=Array.from({length:GAMES},(_,i)=>1e6*(g+1)+i);
    const cands=[mu.slice()];for(let k=1;k<POP;k++)cands.push(mu.map((m,i)=>m+sd[i]*gauss()));cands.forEach(c=>c[0]=1); // hp weight fixed as the unit
    const res=[];for(const c of cands){const t=await evaluate({kind:'value',p:c},seeds);res.push({c,u:t.util/t.n,w:t.wins/t.n,s:t.score/t.n})}
    res.sort((a,b)=>b.u-a.u);const el=res.slice(0,ELITE);
    mu=mu.map((_,i)=>el.reduce((a,e)=>a+e.c[i],0)/ELITE);sd=sd.map((_,i)=>Math.max(.02,Math.sqrt(el.reduce((a,e)=>a+(e.c[i]-mu[i])**2,0)/ELITE)));
    console.log(`gen ${g} best util ${res[0].u.toFixed(2)} win ${(100*res[0].w).toFixed(2)}% score ${res[0].s.toFixed(2)} | mean-cand util ${res.find(r=>r.c===cands[0]).u.toFixed(2)}`);
    fs.writeFileSync(__dirname+'/tuned2.json',JSON.stringify({mu,sd},null,0))}
  console.log('mu',mu.map(x=>+x.toFixed(3)).join(','));close()})();
