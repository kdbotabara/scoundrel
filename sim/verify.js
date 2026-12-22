// Re-test hall-of-fame agents against the current auto mode on fresh deals (paired: same deals for everyone).
const {evaluate,close}=require('./pool'),N=require('./netlib'),fs=require('fs');
(async()=>{const S=JSON.parse(fs.readFileSync(__dirname+'/neat_state.json','utf8')),n=+process.argv[2]||1000,k=+process.argv[3]||3,budget=+process.argv[4]||400,seed0=+process.argv[5]||4e7;
  const seeds=Array.from({length:n},(_,i)=>seed0+i);
  const row=async(name,spec)=>{const t=await evaluate(spec,seeds),p=t.wins/t.n;console.log(`${name.padEnd(34)} clears ${(100*p).toFixed(1)}% ±${(196*Math.sqrt(p*(1-p)/t.n)).toFixed(1)}  avg score ${(t.score/t.n).toFixed(1)}`);return t};
  await row('current auto mode',{kind:'mc',net:N.seedGenome(require('./tuned.json').mu),budget,topK:4});
  for(const h of S.hall.slice(0,k))await row(`gen ${h.gen} agent (check said ${(100*h.win).toFixed(1)}%)`,{kind:'mc',net:h.net,budget,topK:4});
  close()})();
