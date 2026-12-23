// Runs the real rule code from index.html (newDeck/fill/canUse/canAvoid/apply/avoid's state change) next to core.js with identical random choices.
const fs=require('fs'),C=require('./core');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),eS=html.indexOf('/* ===== AI ENGINE:'),eE=html.indexOf('/* ===== END AI ENGINE');const src=eS<0?html:html.slice(0,eS)+html.slice(eE); // the game's own rules, not the engine's copy
const grab=(a,b)=>{const i=src.indexOf(a);const j=src.indexOf(b,i);if(i<0||j<0)throw Error('missing '+a);return src.slice(i,j)};
const code=[grab('function fill(){','\n'),grab('const left=','\n'),grab('const lastKill=','\n'),grab('const canUse=','\n'),grab('const canAvoid=','\n'),
  grab('function apply(i,useW){','\n/* ================= view state'),grab('const kind=','\n')].join('\n');
const avoidState=grab("const old=[...G.room];","say(G.msg)");
const game=new Function('ctx',`let G,busy=false;const store={get(){return null},set(){}};const save=()=>{};const name=c=>c.id;const the=c=>c.id,The=c=>c.id;const special=()=>'';
${code}
return{set g(x){G=x},get g(){return G},fill,left,canUse,canAvoid,apply,lastKill,avoid(){${avoidState}}}`)();
const toObj=c=>c>=200?{s:'H',v:c%100,id:'H'+c%100}:c>=100?{s:'D',v:c%100,id:'D'+c%100}:{s:'S',v:c,id:'S'+c};
const enc=o=>!o?0:o.s==='H'?200+o.v:o.s==='D'?100+o.v:o.v;
let steps=0,games=0,wins=0;
for(let gN=0;gN<20000;gN++){const eq=gN%2===1,r=C.rng(1000+gN),pick=C.rng(77+gN);const s=C.newGame(r,eq);
  // rebuild the real game's state from the same shuffled deck (undo the first fill)
  const deck=[...s.room,...s.deck].map(toObj);
  game.g={deck,room:[null,null,null,null],hp:20,weapon:null,stack:[],lastAvoided:false,potionUsed:false,taken:0,roomNo:0,last:null,disc:null,over:null,msg:'',eq};game.fill();
  const same=()=>{const G=game.g;const a=[G.hp,G.weapon?G.weapon.v:0,G.stack.length?G.stack[G.stack.length-1].v:0,G.room.map(enc).join(),G.deck.map(enc).join(),G.potionUsed,G.lastAvoided,G.taken,JSON.stringify(G.over&&{won:G.over.won,score:G.over.score}),G.tail||0];
    const b=[s.hp,s.w,s.lk,s.room.join(),s.deck.join(),s.pu,s.la,s.taken,JSON.stringify(s.over),s.tail];if(JSON.stringify(a)!==JSON.stringify(b))throw Error('mismatch game '+gN+'\nreal '+JSON.stringify(a)+'\nsim  '+JSON.stringify(b))};
  same();
  while(!s.over){steps++;
    if(C.canAvoid(s)!==game.canAvoid())throw Error('canAvoid differs');
    if(C.canAvoid(s)&&pick()<.25){C.avoid(s);game.avoid()}
    else{const slots=[0,1,2,3].filter(i=>s.room[i]);const i=slots[pick()*slots.length|0],c=s.room[i];
      const cu=c<100&&C.canUse(s,c);if(c<100&&cu!==game.canUse(game.g.room[i]))throw Error('canUse differs');
      const uw=cu&&pick()<.7;C.apply(s,i,uw);game.apply(i,uw)}
    same()}
  games++;if(s.over.won)wins++}
console.log(`identical in ${games} random games, ${steps} actions (random play won ${wins})`);
