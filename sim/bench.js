const C=require('./core'),P=require('./policies');
function run(name,pol,N,eq=false,seed0=1){const t=Date.now();let w=0,sum=0;for(let g=0;g<N;g++){const o=C.playGame(pol,seed0+g,eq);if(o.won)w++;sum+=o.score}
  const p=w/N,se=Math.sqrt(p*(1-p)/N);console.log(`${name.padEnd(14)} win ${(100*p).toFixed(2)}% ±${(196*se).toFixed(2)}  avg score ${(sum/N).toFixed(2)}  ${((Date.now()-t)/N*1000).toFixed(0)}µs/game`)}
module.exports={run};
if(require.main===module){const N=+process.argv[2]||20000;run('random',P.randomPolicy,N);run('greedy',P.greedyPolicy,N);run('value(default)',P.valuePolicyF(),N)}
