const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),os=require('os');
if(isMainThread){const N=+process.argv[2]||2000,eq=process.argv[3]==='eq',seed0=5e7,W=os.cpus().length;const t0=Date.now();let done=0;const res={win:0,lose:0,unk:0};
  const ws=Array.from({length:W},(_,w)=>new Worker(__filename,{workerData:{seeds:Array.from({length:N},(_,i)=>seed0+i).filter((_,i)=>i%W===w),eq}}));
  ws.forEach(w=>w.on('message',m=>{res[m.won===1?'win':m.won===0?'lose':'unk']++;done++;if(done%250===0||done===N)console.log(`${done}/${N} winnable ${res.win} unwinnable ${res.lose} unknown ${res.unk}  ${((Date.now()-t0)/1000)|0}s`);if(done===N){ws.forEach(x=>x.terminate());
    const lo=res.win/N,hi=(res.win+res.unk)/N;console.log(`CEILING (${eq?'equal-kill rule':'standard rules'}): ${(100*lo).toFixed(1)}% to ${(100*hi).toFixed(1)}% of deals can be cleared with perfect information`)}}))}
else{const{solveDeal}=require('./solver');for(const sd of workerData.seeds)parentPort.postMessage(solveDeal(sd,workerData.eq))}
