'use strict';
// Monte Carlo engine: for each distinct way to finish the room (and avoiding it), sample orders of the unseen cards
// consistent with what the player has seen, play each sample out with the fast value policy, keep the best average.
const C=require('./core'),P=require('./policies'),N=require('./netlib'),EG=require('./endgame');
const TUNED=(()=>{try{return require('./tuned.json').mu}catch(e){return P.DEF}})();
const util=o=>o.won?1000+o.score:o.score;
function make(spec={}){const p=spec.p||TUNED,budget=spec.budget||1000,topK=spec.topK||8,net=spec.net||null,fast=net?N.netPolicyF(net):P.valuePolicyF(p);
  // evaluator: a NEAT network if given, else the linear weights (avoid gets its bias / its own input)
  const mkEv=v=>{if(net){const e=N.makeNetEval(v,net);return(h,w,lk,l,x,av)=>e(h,w,lk,l,x,av?1:0)}const e=P.makeEval(v,p);return(h,w,lk,l,x,av)=>e(h,w,lk,l,x)+(av?p[9]:0)};
  // rollout view: inside a sampled world the rollout policy only uses the card counts, so no need to reshuffle
  const fastView=s=>({room:s.room.slice(),hp:s.hp,w:s.w,lk:s.lk,pu:s.pu,la:s.la,taken:s.taken,eq:s.eq,unknown:s.deck,tail:[],canAvoid:C.canAvoid(s)});
  const rollout=(s)=>{while(!s.over){const a=fast(fastView(s));if(a==='avoid')C.avoid(s);else{const r0=s.rooms;for(const[i,u]of a){C.apply(s,i,u);if(s.over||s.rooms!==r0)break}}}return util(s.over)};
  return(v,r)=>{const ps=P.planState(v),O=C.roomOutcomes(ps);
    // certain outcomes first: a guaranteed clear is taken at once
    let bestEnd=null;for(const o of O)if(o.end===1&&(!bestEnd||o.score>bestEnd.score))bestEnd=o;if(bestEnd)return bestEnd.seq;
    // exact endgame: with few cards left, average over every possible order of the unknown cards instead of sampling
    if(spec.endgame&&v.unknown.length+v.tail.length<=spec.endgame){const r=EG.solveEndgame(v,spec.egCap||300000,false,spec.egCap2||spec.egCap||300000);if(r)return r.action}
    const ev=mkEv(v);let cands=O.filter(o=>o.end===0).map(o=>({o,h:ev(o.hp,o.w,o.lk,o.left)}));
    const deaths=O.filter(o=>o.end===2);
    cands.sort((a,b)=>b.h-a.h);cands=cands.slice(0,topK);
    if(v.canAvoid)cands.push({avoid:1,h:ev(v.hp,v.w,v.lk,0,v.room,1)});
    if(!cands.length){let d=deaths[0];for(const o of deaths)if(o.score>d.score)d=o;return d.seq}
    if(cands.length===1)return cands[0].avoid?'avoid':cands[0].o.seq;
    // successive halving with common random numbers: every live candidate sees the same sampled worlds
    for(const c of cands){c.sum=0;c.n=0}
    let live=cands,per=Math.max(4,Math.floor(budget/(cands.length*Math.ceil(Math.log2(cands.length)))));
    while(true){const worlds=[];for(let k=0;k<per;k++)worlds.push(C.determinize(v,r));
      for(const c of live)for(const w of worlds){const s={...w,deck:w.deck.slice(),room:w.room.slice()};
        if(c.avoid)C.avoid(s);else{const r0=s.rooms;for(const[i,u]of c.o.seq){C.apply(s,i,u);if(s.over||s.rooms!==r0)break}}
        c.sum+=s.over?util(s.over):rollout(s);c.n++}
      if(live.length<=1)break;live.sort((a,b)=>b.sum/b.n-a.sum/a.n);if(live.length<=2&&per>=budget/4)break;live=live.slice(0,Math.ceil(live.length/2));per*=2;if(live.length===1)break}
    live.sort((a,b)=>b.sum/b.n-a.sum/a.n);const b=live[0];return b.avoid?'avoid':b.o.seq}}
module.exports={make,TUNED};
