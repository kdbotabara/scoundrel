// Compare policies on the same seeds (paired), in parallel.
const {evaluate,close}=require('./pool');
(async()=>{const N=+process.argv[2]||2000,specs=JSON.parse(process.argv[3]),seed0=+process.argv[4]||5e7,eq=process.argv[5]==='eq';const seeds=Array.from({length:N},(_,i)=>seed0+i);
  for(const sp of specs){const t0=Date.now(),t=await evaluate(sp,seeds,eq),p=t.wins/t.n;
    console.log(`${JSON.stringify(sp).slice(0,60).padEnd(60)} win ${(100*p).toFixed(2)}% ±${(196*Math.sqrt(p*(1-p)/t.n)).toFixed(2)}  score ${(t.score/t.n).toFixed(2)}  util ${(t.util/t.n).toFixed(1)}  ${((Date.now()-t0)/1000).toFixed(0)}s`)}
  close()})();
