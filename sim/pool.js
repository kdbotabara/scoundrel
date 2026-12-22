// Parallel game runner: each worker plays a batch of seeds with a policy built from a spec, returns totals.
const {Worker,isMainThread,parentPort}=require('worker_threads'),os=require('os');
if(isMainThread){
  const N=Math.max(1,os.cpus().length);let ws=null;
  function pool(){if(!ws)ws=Array.from({length:N},()=>new Worker(__filename));return ws}
  function runBatch(w,job){return new Promise((res,rej)=>{const h=m=>{w.off('message',h);m.err?rej(Error(m.err)):res(m)};w.on('message',h);w.postMessage(job)})}
  // spec: {kind:'value',p:[...]} | {kind:'mc',...}
  async function evaluate(spec,seeds,eq=false){const W=pool(),parts=[];const n=seeds.length,k=Math.ceil(n/W.length);
    const rs=await Promise.all(W.map((w,i)=>runBatch(w,{spec,seeds:seeds.slice(i*k,(i+1)*k),eq})));
    const t={n:0,wins:0,score:0,util:0,depth:0,fit:0,reached:0,pos:0,exe:0,dur:0,per:[],psc:[],pdp:[],pft:[]};for(const r of rs){for(const k of['n','wins','score','util','depth','fit','reached','pos','exe'])t[k]+=r[k];t.dur=Math.max(t.dur,r.dur);if(r.per){t.per.push(...r.per);t.psc.push(...r.psc);t.pdp.push(...r.pdp);t.pft.push(...r.pft)}}return t}
  function close(){if(ws)ws.forEach(w=>w.terminate());ws=null}
  module.exports={evaluate,close,N};
}else{
  const C=require('./core'),P=require('./policies'),EG=require('./endgame');
  // referee: the first time a room starts with <= cards left, record the best possible win chance from there (honest information)
  const refHook=(cards,cap)=>s=>{if(s.ref||s.taken!==0||s.deck.length>cards)return;const v=C.view(s,C.rng(7));const r=EG.solveEndgame(v,cap,true);s.ref={p:r?r.value:null,depth:44-s.deck.length-C.left(s)}};
  const fitOf=(o,W)=>{const R=o.ref;if(!R)return W.d*o.depth/36;const p=R.p===null?(o.won?1:0):R.p;return W.d+W.p*p+W.e*((o.won?1:0)-p)};let E=null;try{E=require('./engine')}catch(e){}
  parentPort.on('message',({spec,seeds,eq})=>{try{const t0=Date.now();
    const N=require('./netlib');const pol=spec.kind==='net'?N.netPolicyF(spec.net):spec.kind==='value'?P.valuePolicyF(spec.p):spec.kind==='greedy'?P.greedyPolicy:spec.kind==='random'?P.randomPolicy:E.make(spec);
    let wins=0,score=0,util=0,depth=0,fit=0,reached=0,pos=0,exe=0;const per=spec.detail?[]:null,psc=spec.detail?[]:null,pdp=spec.detail?[]:null,pft=spec.detail?[]:null;const hook=spec.ref?refHook(spec.ref.cards,spec.ref.cap||150000):null;for(const sd of seeds){const o=C.playGame(pol,sd,eq,null,spec.view==='oracle'?C.viewOracle:spec.view==='nomem'?C.viewNoMemory:C.view,hook);let f=0;if(spec.ref){f=fitOf(o,spec.ref.w);fit+=f;if(o.ref){reached++;const p=o.ref.p===null?(o.won?1:0):o.ref.p;pos+=p;exe+=(o.won?1:0)-p}}if(o.won)wins++;score+=o.score;depth+=o.depth;util+=o.won?1000+o.score:o.score;if(per){per.push(o.won?1:0);psc.push(o.score);pdp.push(o.depth);pft.push(f)}}
    parentPort.postMessage({n:seeds.length,wins,score,util,depth,fit,reached,pos,exe,dur:Date.now()-t0,per,psc,pdp,pft})}catch(e){parentPort.postMessage({err:String(e.stack)})}})}
