// Perfect-information solver: knows the true deck order and searches every line of play for a clear.
// Gives an upper bound on what any honest strategy could win. Deals too big to settle within the node limit are 'unknown'.
const C=require('./core');
function solveDeal(seed,eq=false,limit=+process.env.LIMIT||3e6){const s0=C.newGame(C.rng(seed),eq),failed=new Map();let nodes=0;
  const key=s=>s.w+','+(s.la?1:0)+'|'+s.room.join('.')+'|'+s.deck.join('.'),cap=s=>!s.w?0:!s.lk?15:s.lk;
  // dominance: same cards and weapon, failed with at least this HP and at least this reach => this fails too
  const dominated=(k,h,c)=>{const L=failed.get(k);if(!L)return false;for(const[fh,fc]of L)if(fh>=h&&fc>=c)return true;return false};
  const clone=s=>({...s,deck:s.deck.slice(),room:s.room.slice()});
  function dfs(s){if(s.over)return s.over.won;if(++nodes>limit)throw 'limit';const k=key(s),h=s.hp,c=cap(s);if(dominated(k,h,c))return false;
    const O=C.roomOutcomes(s);for(const o of O)if(o.end===1)return true;
    const kids=[];for(const o of O)if(o.end===0){const t=clone(s);const r0=t.rooms;for(const[i,u]of o.seq){C.apply(t,i,u);if(t.over||t.rooms!==r0)break}kids.push([o.hp*100+o.w*3+(o.lk?o.lk/5:3),t])}
    if(C.canAvoid(s)){const t=clone(s);C.avoid(t);kids.push([s.hp*100-50,t])}
    kids.sort((a,b)=>b[0]-a[0]);for(const[,t]of kids)if(dfs(t))return true;
    {const L=failed.get(k);if(L)L.push([h,c]);else failed.set(k,[[h,c]])}return false}
  try{return{won:dfs(s0)?1:0,nodes}}catch(e){if(e==='limit')return{won:-1,nodes};throw e}}
module.exports={solveDeal};
if(require.main===module){const{Worker,isMainThread}=require('worker_threads');}
