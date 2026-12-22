'use strict';
// Exact endgame: with few cards left, compute the best play by averaging over every possible order of the
// still-unknown cards (honest: it knows which cards remain, never their order). Utility: clear = 1000 + score, loss = score.
const C=require('./core');
function solveEndgame(v,cap=150000,winOnly=false){
  const memo=new Map(),eq=v.eq;
  const keyOf=(room,hp,w,lk,la,unk,tail)=>hp+','+w+','+lk+','+(la?1:0)+'|'+room.join('.')+'|'+unk.join('.')+'|'+tail.join('.');
  // value of a room-start state (taken 0, fresh potion use)
  function V(room,hp,w,lk,la,unk,tail){const k=keyOf(room,hp,w,lk,la,unk,tail);let r=memo.get(k);if(r!==undefined)return r;
    r=best(room,hp,w,lk,la,false,unk,tail,true).val;memo.set(k,r);if(memo.size>cap)throw 'cap';return r}
  // expected value after the room ends with `room` (leftover in place): fill empty slots from the deck top (unknown first, then known tail)
  function fillE(room,hp,w,lk,la,unk,tail,slot){
    while(slot<4&&room[slot])slot++;
    if(slot>=4||(!unk.length&&!tail.length))return V(room,hp,w,lk,la,unk,tail);
    if(unk.length){let e=0;const n=unk.length;for(let i=0;i<n;i++){if(i&&unk[i]===unk[i-1])continue;let c=1;while(i+c<n&&unk[i+c]===unk[i])c++;
        const u2=unk.slice(0,i).concat(unk.slice(i+1));const r2=room.slice();r2[slot]=unk[i];e+=c/n*fillE(r2,hp,w,lk,la,u2,tail,slot+1)}return e}
    const r2=room.slice();r2[slot]=tail[0];return fillE(r2,hp,w,lk,la,unk,tail.slice(1),slot+1)}
  function best(room,hp,w,lk,la,pu,unk,tail,start,taken=0){
    const deck=unk.concat(tail),O=C.roomOutcomes({room,hp,w,lk,pu,eq,last:0,deck});let bv=-1e9,bo=null;
    for(const o of O){let val;if(o.end===1)val=winOnly?1:1000+o.score;else if(o.end===2)val=winOnly?0:o.score;
      else{const r2=room.slice();// cards played leave; the leftover keeps its slot
        const played=new Set(o.seq.map(([i])=>i));for(let i=0;i<4;i++)if(played.has(i))r2[i]=0;
        val=fillE(r2,o.hp,o.w,o.lk,false,unk,tail,0)}
      if(val>bv){bv=val;bo=o}}
    const L=room.filter(Boolean).length;
    if(start&&taken===0&&!la&&L===4&&deck.length>0){ // avoid: the room goes to the bottom, in slot order
      const val=fillE([0,0,0,0],hp,w,lk,true,unk,tail.concat(room),0);if(val>bv){bv=val;bo='avoid'}}
    return{val:bv,o:bo}}
  const unk=v.unknown.slice().sort((a,b)=>a-b);let b;
  try{b=best(v.room.slice(),v.hp,v.w,v.lk,v.la,v.pu,unk,v.tail.slice(),true,v.taken)}catch(e){if(e==='cap')return null;throw e}
  return{action:b.o==='avoid'?'avoid':b.o.seq,value:b.val,states:memo.size}}
module.exports={solveEndgame};
