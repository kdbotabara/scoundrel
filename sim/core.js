'use strict';
// Headless Scoundrel: the same rules as index.html (newDeck / fill / apply / avoid), no graphics.
// Cards are small ints: monster = value (2..14), weapon = 100+value, potion = 200+value.
const KIND=c=>c>=200?2:c>=100?1:0, VAL=c=>c%100; // 0 monster, 1 weapon, 2 potion
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function fullDeck(){const d=[];for(let v=2;v<=14;v++)d.push(v,v);for(let v=2;v<=10;v++)d.push(100+v,200+v);return d}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
// lk: value of the weapon's last kill, 0 = fresh. tail: how many cards at the bottom of the deck the player has seen go there (avoided rooms).
function newGame(r,eq=false){const s={deck:shuffle(fullDeck(),r),room:[0,0,0,0],hp:20,w:0,lk:0,taken:0,pu:false,la:false,eq,tail:0,last:0,over:null,rooms:0};fill(s);return s}
function fill(s){for(let i=0;i<4;i++)if(!s.room[i]&&s.deck.length)s.room[i]=s.deck.shift();s.taken=0;s.pu=false;s.rooms++;if(s.tail>s.deck.length)s.tail=s.deck.length}
const left=s=>(s.room[0]?1:0)+(s.room[1]?1:0)+(s.room[2]?1:0)+(s.room[3]?1:0);
const canUse=(s,v)=>s.w>0&&(!s.lk||v<s.lk||(s.eq&&v===s.lk));
const canAvoid=s=>!s.over&&s.taken===0&&!s.la&&left(s)===4&&s.deck.length>0;
function apply(s,i,useW){const c=s.room[i],k=KIND(c),v=VAL(c);
  if(!c)throw Error('empty slot');if(useW&&(k!==0||!canUse(s,v)))throw Error('illegal weapon use');
  if(k===2){if(!s.pu){s.hp=Math.min(20,s.hp+v);s.pu=true}}
  else if(k===1){s.w=v;s.lk=0}
  else{s.hp-=useW?Math.max(0,v-s.w):v;if(useW)s.lk=v}
  s.last=c;s.room[i]=0;s.taken++;
  const L=left(s);
  if(s.hp<=0){let rest=0;for(const x of s.deck)if(x<100)rest+=x;for(const x of s.room)if(x&&x<100)rest+=x;s.over={won:false,score:s.hp-rest}}
  else if(!L&&!s.deck.length)s.over={won:true,score:s.hp+(s.hp===20&&k===2?v:0)};
  else if(L===1&&s.deck.length){s.la=false;fill(s)}}
function avoid(s){if(!canAvoid(s))throw Error('cannot avoid');s.deck.push(...s.room);s.room=[0,0,0,0];s.tail+=4;s.rooms--;fill(s);s.la=true}
// What a player can know: the room, their own stats, the multiset of unseen cards, and the order of the cards they sent to the bottom.
function view(s,r){const n=s.deck.length-s.tail;return{room:s.room.slice(),hp:s.hp,w:s.w,lk:s.lk,pu:s.pu,la:s.la,taken:s.taken,eq:s.eq,
  unknown:shuffle(s.deck.slice(0,n),r),tail:s.deck.slice(n),canAvoid:canAvoid(s)}}
// A sampled world consistent with the view: unseen cards in random order, then the known bottom.
function viewOracle(s){const v=view(s,()=>0);v.unknown=[];v.tail=s.deck.slice();return v}
function viewNoMemory(s,r){const v=view(s,r);v.unknown=shuffle(s.deck.slice(),r);v.tail=[];return v}
function determinize(v,r){return{deck:shuffle(v.unknown.slice(),r).concat(v.tail),room:v.room.slice(),hp:v.hp,w:v.w,lk:v.lk,taken:v.taken,pu:v.pu,la:v.la,eq:v.eq,tail:v.tail.length,last:0,over:null,rooms:0}}
// Every distinct way to finish the current room (the order of choices inside a room never reveals anything new).
// Returns [{seq:[[slot,useW],...], hp,w,lk,left (leftover card or 0), end:0 room|1 win|2 death, score}]
function roomOutcomes(s){
  const room=s.room.slice(),deckLen=s.deck.length,out=new Map(),seq=[];let deckM=0;for(const x of s.deck)if(x<100)deckM+=x;
  const rec=(hp,w,lk,pu,last)=>{let L=0,lo=0,roomM=0;for(const x of room)if(x){L++;lo=x;if(x<100)roomM+=x}
    if(L===0){const score=hp+(hp===20&&last>=200?last%100:0);const key=1e6+score;if(!out.has(key))out.set(key,{seq:seq.slice(),hp,w,lk,left:0,end:1,score});return}
    if(L===1&&deckLen>0){const key=((hp*11+w)*15+lk)*211+lo;if(!out.has(key))out.set(key,{seq:seq.slice(),hp,w,lk,left:lo,end:0,score:0});return}
    for(let i=0;i<4;i++){const c=room[i];if(!c)continue;room[i]=0;const v=c%100;
      if(c>=200){seq.push([i,false]);rec(pu?hp:Math.min(20,hp+v),w,lk,true,c);seq.pop()}
      else if(c>=100){seq.push([i,false]);rec(hp,v,0,pu,c);seq.pop()}
      else{for(const uw of[false,true]){if(uw&&!(w>0&&(!lk||v<lk||(s.eq&&v===lk))))continue;const nh=hp-(uw?Math.max(0,v-w):v);seq.push([i,uw]);
          if(nh<=0){const score=nh-(deckM+roomM-v);const key=2e6+score;if(!out.has(key))out.set(key,{seq:seq.slice(),hp:nh,w,lk,left:0,end:2,score})}
          else rec(nh,w,uw?v:lk,pu,c);seq.pop()}}
      room[i]=c}};
  rec(s.hp,s.w,s.lk,s.pu,s.last);return[...out.values()]}
// Play a whole game with a policy: policy(view, rng) -> 'avoid' or a sequence of [slot,useW].
function playGame(policy,seed,eq=false,log=null,vf=view,hook=null){const r=rng(seed),pr=rng(seed^0x5bd1e995),s=newGame(r,eq);
  while(!s.over){if(hook)hook(s);const v=vf(s,pr),a=policy(v,pr);if(log)log.push({hp:s.hp,w:s.w,lk:s.lk,room:s.room.slice(),a});
    if(a==='avoid')avoid(s);else{const r0=s.rooms;for(const[i,u]of a){apply(s,i,u);if(s.over||s.rooms!==r0)break}}}
  // depth: cards actually faced before the run ended (a clear faces all 44; fled cards don't count)
  s.over.depth=44-s.deck.length-left(s);if(s.ref)s.over.ref=s.ref;return s.over}
module.exports={viewOracle,viewNoMemory,KIND,VAL,rng,fullDeck,shuffle,newGame,fill,left,canUse,canAvoid,apply,avoid,view,determinize,roomOutcomes,playGame};
