const C=require(__dirname+'/../sim/core'),P=require(__dirname+'/../sim/policies'),EG=require(process.env.EG||''+__dirname+'/../sim/endgame'),T=require(__dirname+'/../sim/tuned.json');
const K=+process.argv[2],n=+process.argv[3]||30,cap=+process.argv[4]||2e6;const pol=P.valuePolicyF(T.mu);
const times=[],states=[];let fails=0,got=0,ex=0;
for(let sd=1;got<n&&sd<5000;sd++){let pos=null;const hook=s=>{if(!pos&&s.taken===0&&s.deck.length<=K&&s.deck.length>=K-1){pos=C.view(s,C.rng(3))}};
  C.playGame(pol,sd,false,null,C.view,hook);if(!pos)continue;got++;const t=Date.now();const r=EG.solveEndgame(pos,cap,false,+process.argv[5]||cap);const dt=Date.now()-t;times.push(dt);
  if(!r)fails++;else{states.push(r.states);if(r.exact)ex++}}
times.sort((a,b)=>a-b);states.sort((a,b)=>a-b);const q=(a,f)=>a[Math.floor(f*(a.length-1))];
console.log(`deck<=${K}: n=${got} capped=${fails} exact=${ex}  ms median ${q(times,.5)} p90 ${q(times,.9)} max ${times.at(-1)}  states median ${q(states,.5)} max ${states.at(-1)}`)
