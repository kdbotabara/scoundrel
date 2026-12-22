'use strict';
// Endgame solver: with few cards left, compute the best play by averaging over every possible order of the
// still-unknown cards (honest: it knows which cards remain, never their order). Utility: clear = 1000 + score, loss = score.
// Two passes: the exact solver (tracks every room's slot order, which matters when a fled room's cards come back),
// and, if that needs too much work, a fast near-exact one that treats future rooms drawn while unknown cards remain
// as unordered sets (exact again once no unknown cards remain). If both give up, the caller samples instead.
const C=require('./core');
function solveExact(v,cap,winOnly){
  const memo=new Map(),eq=v.eq;
  const SC=String.fromCharCode,keyOf=(room,hp,w,lk,la,unk,tail)=>SC(hp+40,w+40,lk+40,la?49:48,room[0]+40,room[1]+40,room[2]+40,room[3]+40)+SC.apply(null,unk)+'|'+SC.apply(null,tail);
  // value of a room-start state (taken 0, fresh potion use)
  function V(room,hp,w,lk,la,unk,tail){const k=keyOf(room,hp,w,lk,la,unk,tail);let r=memo.get(k);if(r!==undefined)return r;
    r=best(room,hp,w,lk,la,false,unk,tail,true).val;memo.set(k,r);if(memo.size+fmemo.size>cap)throw 'cap';return r}
  // expected value after the room ends with `room` (leftover in place): fill empty slots from the deck top (unknown first, then known tail)
  const fmemo=new Map();
  function fillTop(room,hp,w,lk,la,unk,tail){const k=keyOf(room,hp,w,lk,la,unk,tail);let r=fmemo.get(k);if(r!==undefined)return r;r=fillE(room,hp,w,lk,la,unk,tail,0);fmemo.set(k,r);if(memo.size+fmemo.size>cap)throw 'cap';return r}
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
        val=fillTop(r2,o.hp,o.w,o.lk,false,unk,tail)}
      if(val>bv){bv=val;bo=o}}
    const L=room.filter(Boolean).length;
    if(start&&taken===0&&!la&&L===4&&deck.length>0){ // avoid: the room goes to the bottom, in slot order
      const val=fillTop([0,0,0,0],hp,w,lk,true,unk,tail.concat(room));if(val>bv){bv=val;bo='avoid'}}
    return{val:bv,o:bo}}
  const unk=v.unknown.slice().sort((a,b)=>a-b);let b;
  try{b=best(v.room.slice(),v.hp,v.w,v.lk,v.la,v.pu,unk,v.tail.slice(),true,v.taken)}catch(e){if(e==='cap')return null;throw e}
  return{action:b.o==='avoid'?'avoid':b.o.seq,value:b.val,states:memo.size+fmemo.size,exact:true}}
function solveApprox(v,cap,winOnly){
  const memo=new Map(),fmemo=new Map(),eq=v.eq,SC=String.fromCharCode,srt=r=>r.slice().sort((a,b)=>a-b);
  const keyOf=(room,hp,w,lk,la,unk,tail)=>SC(hp+40,w+40,lk+40,la?49:48,room[0]+40,room[1]+40,room[2]+40,room[3]+40)+SC.apply(null,unk)+'|'+SC.apply(null,tail);
  const binom=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};
  // value of a room-start state (room sorted, fresh potion use)
  function V(room,hp,w,lk,la,unk,tail){const k=keyOf(room,hp,w,lk,la,unk,tail);let r=memo.get(k);if(r!==undefined)return r;
    r=best(room,hp,w,lk,la,false,unk,tail,true).val;memo.set(k,r);if(memo.size+fmemo.size>cap)throw 'cap';return r}
  // expected value after a room ends with `room` (leftover kept): refill the empty slots from the deck top (unknown cards first, then the known tail)
  function fill(room,hp,w,lk,la,unk,tail){if(unk.length)room=srt(room);const k=keyOf(room,hp,w,lk,la,unk,tail);let r=fmemo.get(k);if(r!==undefined)return r;
    r=fillE(room,hp,w,lk,la,unk,tail);fmemo.set(k,r);if(memo.size+fmemo.size>cap)throw 'cap';return r}
  function fillE(room,hp,w,lk,la,unk,tail){const have=room.filter(Boolean),need=4-have.length;
    if(!unk.length){// everything left is known: keep exact slot order (fleeing can reorder the known cards), no chance involved
      const r2=room.slice();let t=0;for(let i=0;i<4&&t<tail.length;i++)if(!r2[i])r2[i]=tail[t++];return V(r2,hp,w,lk,la,unk,tail.slice(t))}
    if(!need)return V(srt(room),hp,w,lk,la,unk,tail);
    if(unk.length<=need){// the last unknown cards are drawn: every order is enumerated, since from here on all is known and order counts
      let e=0;const n=unk.length,cards=unk.slice(),perm=(i,acc,p)=>{if(i===n){const r2=room.slice();let q=0,t=0;
          for(let j=0;j<4;j++)if(!r2[j]){if(q<n)r2[j]=acc[q++];else if(t<tail.length)r2[j]=tail[t++]}e+=p*V(r2,hp,w,lk,la,[],tail.slice(t));return}
        const left=n-i;for(let j=0;j<cards.length;j++){if(!cards[j]||(j&&cards[j]===cards[j-1]&&cards[j-1]))continue;let c=0;for(const x of cards)if(x===cards[j])c++;
          const x=cards[j];cards[j]=0;acc.push(x);perm(i+1,acc,p*c/left);acc.pop();cards[j]=x}};
      perm(0,[],1);return e}
    // draw `need` of the unknown cards: every distinct set, weighted by how many orders produce it
    const vals=[],cnt=[];for(const c of unk){if(vals.length&&vals[vals.length-1]===c)cnt[cnt.length-1]++;else{vals.push(c);cnt.push(1)}}
    const tot=binom(unk.length,need);let e=0;const pick=[];
    const rec=(i,left,wgt)=>{if(!left){const rest=[];for(let j=0;j<vals.length;j++){const m=cnt[j]-(pick[j]||0);for(let t=0;t<m;t++)rest.push(vals[j])}
        const nr=have.slice();for(let j=0;j<vals.length;j++)for(let t=0;t<(pick[j]||0);t++)nr.push(vals[j]);e+=wgt/tot*V(srt(nr),hp,w,lk,la,rest,tail);return}
      if(i>=vals.length)return;for(let m=Math.min(cnt[i],left);m>=0;m--){pick[i]=m;rec(i+1,left-m,wgt*binom(cnt[i],m))}pick[i]=0};
    rec(0,need,1);return e}
  function best(room,hp,w,lk,la,pu,unk,tail,start,taken=0){
    const deck=unk.concat(tail),O=C.roomOutcomes({room,hp,w,lk,pu,eq,last:0,deck});let bv=-1e9,bo=null;
    for(const o of O){let val;if(o.end===1)val=winOnly?1:1000+o.score;else if(o.end===2)val=winOnly?0:o.score;
      else{const r2=room.slice(),played=new Set(o.seq.map(([i])=>i));for(let i=0;i<4;i++)if(played.has(i))r2[i]=0;
        val=fill(r2,o.hp,o.w,o.lk,false,unk,tail)}
      if(val>bv){bv=val;bo=o}}
    const L=room.filter(Boolean).length;
    if(start&&taken===0&&!la&&L===4&&deck.length>0){ // flee: the room goes to the bottom, in slot order
      const val=fill([0,0,0,0],hp,w,lk,true,unk,tail.concat(room));if(val>bv){bv=val;bo='avoid'}}
    return{val:bv,o:bo}}
  const unk=v.unknown.slice().sort((a,b)=>a-b);let b;
  try{b=best(v.room.slice(),v.hp,v.w,v.lk,v.la,v.pu,unk,v.tail.slice(),true,v.taken)}catch(e){if(e==='cap')return null;throw e}
  return{action:b.o==='avoid'?'avoid':b.o.seq,value:b.val,states:memo.size+fmemo.size,exact:false}}
function solveEndgame(v,cap=300000,winOnly=false,cap2=cap){return solveExact(v,cap,winOnly)||solveApprox(v,cap2,winOnly)}
module.exports={solveEndgame,solveExact,solveApprox};
