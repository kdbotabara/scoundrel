'use strict';
const C=require('./core');
// pseudo-state for planning the current room: order of the deck doesn't matter here, only its contents
const planState=v=>({room:v.room,hp:v.hp,w:v.w,lk:v.lk,pu:v.pu,eq:v.eq,last:0,deck:v.unknown.length?v.unknown.concat(v.tail):v.tail});
const U=o=>o.won?1000+o.score:o.score; // win first, then score

// --- random legal play
function randomPolicy(v,r){if(v.canAvoid&&r()<.2)return'avoid';const O=C.roomOutcomes(planState(v));return O[r()*O.length|0].seq}

// --- greedy: keep the most HP after the room, then the best weapon; avoid a room that would cost too much
function greedyPolicy(v,r,th=6){const O=C.roomOutcomes(planState(v));let best=null,bs=-1e9;
  for(const o of O){const sc=o.end===1?2000+o.score:o.end===2?-2000+o.score:o.hp*10+o.w+(o.lk?o.lk/20:1);if(sc>bs){bs=sc;best=o}}
  if(v.canAvoid&&best.end===0&&v.hp-best.hp>=th)return'avoid';if(v.canAvoid&&best.end===2)return'avoid';return best.seq}

// --- value-function policy: score each way to finish the room by a learned evaluation of the resulting position
const DEF=[1.0,0.35,0.08,0.4,-0.05,0.0,0.0,0.15,0.1,-1.5,0.3];
// params: [hp, w*q, w, q, M, leftPotion, leftMonster, leftWeapon, bestWeaponAhead, avoidBias, potionsAhead]
function makeEval(v,p){ // precompute what the remaining deck holds
  const cnt=new Int32Array(16);let P=0,M=0,nM=0,bw=0;const D=v.unknown.length?v.unknown.concat(v.tail):v.tail;
  for(const x of D){if(x<100){cnt[x]++;M+=x;nM++}else if(x<200){if(x%100>bw)bw=x%100}else P+=x%100}
  const cum=new Int32Array(17);for(let k=2;k<=15;k++)cum[k]=cum[k-1]+cnt[k-1]; // cum[k] = monsters with value < k
  return(hp,w,lk,left,extra)=>{ // extra: cards added back to the remaining pool (avoid)
    let m=M,n=nM,b=bw,pp=P,lm=0,lp=0,lw=0;const cap=!lk?15:(v.eq?lk+1:lk);let us=w?cum[cap]:0;
    const add=x=>{if(x<100){m+=x;n++;if(w&&x<cap)us++}else if(x<200){if(x%100>b)b=x%100}else pp+=x%100};
    if(left){add(left);if(left<100)lm=left;else if(left<200)lw=left%100;else lp=left%100}
    if(extra)for(const x of extra)if(x)add(x);
    const q=n?us/n:0,lpEff=Math.min(lp,20-hp);
    let r=p[0]*hp+p[1]*w*q+p[2]*w+p[3]*q*10+p[4]*m+p[5]*lpEff+p[6]*lm+p[7]*lw+p[8]*Math.max(0,b-w)+p[10]*pp/10;
    if(p.length>11){ // richer terms: low-HP danger, damage the weapon can still block per monster, big monsters left, cards left
      let blk=0,big=0;if(w)for(let k=2;k<cap&&k<=14;k++)blk+=cnt[k]*Math.min(k,w);for(let k=11;k<=14;k++)big+=cnt[k];
      if(left&&left<100){if(w&&left<cap)blk+=Math.min(left,w);if(left>=11)big++}
      if(extra)for(const x of extra)if(x&&x<100){if(w&&x<cap)blk+=Math.min(x,w);if(x>=11)big++}
      r+=p[11]*Math.min(hp,8)+p[12]*(n?blk/n:0)+p[13]*big+p[14]*n/10}
    return r}}
function valuePolicyF(p=DEF){return(v,r)=>{const O=C.roomOutcomes(planState(v)),ev=makeEval(v,p);let best=null,bs=-1e18;
  for(const o of O){const sc=o.end===1?1e6+o.score:o.end===2?-1e6+o.score:ev(o.hp,o.w,o.lk,o.left);if(sc>bs){bs=sc;best=o}}
  if(v.canAvoid&&bs<1e6){const av=ev(v.hp,v.w,v.lk,0,v.room)+p[9];if(av>bs)return'avoid'}
  return best.seq}}
module.exports={planState,U,randomPolicy,greedyPolicy,valuePolicyF,makeEval,DEF};
