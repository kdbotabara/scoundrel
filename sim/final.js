// Final judging: candidates play as real auto mode (search + endgame solver) on the same fresh deals as the current AI.
const {evaluate,close}=require('./pool'),N=require('./netlib'),fs=require('fs');
(async()=>{const S=JSON.parse(fs.readFileSync(__dirname+'/neat_state.json','utf8')),n=+process.argv[2]||2000,budget=+process.argv[3]||400,seed0=5e7;
  const seeds=Array.from({length:n},(_,i)=>seed0+i),spec=net=>({kind:'mc',net,budget,topK:4,endgame:8,detail:true});
  const pop=S.pop.filter(g=>g.champ);
  const cands=[['gen 50 #1',S.hall[0].net],['gen 50 #2',S.hall[1].net],['gen 55 #1',N.strip(pop[0])],['gen 55 #2',N.strip(pop[1])]];
  const t0=Date.now(),base=await evaluate(spec(N.seedGenome(require('./tuned.json').mu)),seeds),bp=base.wins/n;
  console.log(`current auto mode   clears ${(100*bp).toFixed(1)}%  avg score ${(base.score/n).toFixed(1)}  (${((Date.now()-t0)/60000).toFixed(1)} min)`);
  const out={base:{win:bp,score:base.score/n},c:[]};
  for(const [name,net] of cands){const t1=Date.now(),t=await evaluate(spec(net),seeds),p=t.wins/n;
    const d=t.per.map((x,i)=>x-base.per[i]),m=d.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(n-1)),se=sd/Math.sqrt(n);
    const only=d.filter(x=>x>0).length,lost=d.filter(x=>x<0).length;
    console.log(`${name.padEnd(18)} clears ${(100*p).toFixed(1)}%  avg score ${(t.score/n).toFixed(1)}  gain ${(100*m>=0?'+':'')}${(100*m).toFixed(1)} ±${(196*se).toFixed(1)} pts  (won ${only} deals the AI lost, lost ${lost} it won)  (${((Date.now()-t1)/60000).toFixed(1)} min)`);
    out.c.push({name,net,win:p,score:t.score/n,gain:m,ci:1.96*se,per:t.per});}
  out.base.per=base.per;fs.writeFileSync(__dirname+'/final.json',JSON.stringify(out));close()})();
