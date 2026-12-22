// Paired test of endgame thresholds: node egab.js N budget a b [cap2]
const {evaluate,close}=require('./pool');
(async()=>{const n=+process.argv[2]||1000,budget=+process.argv[3]||400,A=+process.argv[4]||8,B=+process.argv[5]||10,cap2=+process.argv[6]||1200000;
  const seeds=Array.from({length:n},(_,i)=>6e7+i),R={};
  for(const k of[A,B]){const t0=Date.now(),t=await evaluate({kind:'mc',budget,topK:4,endgame:k,egCap:300000,egCap2:cap2,detail:true},seeds);R[k]=t;
    console.log(`endgame ${k}: clears ${(100*t.wins/n).toFixed(1)}%  avg score ${(t.score/n).toFixed(1)}  (${((Date.now()-t0)/60000).toFixed(1)} min)`)}
  const d=R[B].per.map((x,i)=>x-R[A].per[i]),m=d.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(n-1));
  console.log(`gain ${(100*m).toFixed(1)} ±${(196*sd/Math.sqrt(n)).toFixed(1)} pts (won ${d.filter(x=>x>0).length} deals that ${A} lost, lost ${d.filter(x=>x<0).length})`);close()})();
