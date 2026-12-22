// Where does the Monte Carlo engine disagree with the one-room instinct, and what kinds of decisions does it make?
const C=require('./core'),P=require('./policies'),E=require('./engine');
const N=+process.argv[2]||150,mc=E.make({budget:1600,topK:4}),fast=P.valuePolicyF(E.TUNED);
const st={rooms:0,avoid:0,avoidFast:0,disagreeAvoid:0,disagreePlan:0,bareSave:0,bareSaveOpp:0,leaveWeapon:0,weaponSeen:0,wastePotion:0,potionLeft:0,potionSeen:0,wins:0};
const sim=(v,seq)=>{let w=v.w,lk=v.lk,pu=v.pu,hp=v.hp;const out={bare:0,opp:0,waste:0};for(const[i,u]of seq){const c=v.room[i];
  if(c<100){const usable=w>0&&(!lk||c<lk||(v.eq&&c===lk));if(usable){out.opp++;if(!u)out.bare++}hp-=u?Math.max(0,c-w):c;if(u)lk=c}else if(c<200){w=c%100;lk=0}else{if(pu)out.waste++;pu=true}}return out};
for(let g=0;g<N;g++){const o=C.playGame((v,r)=>{const a=mc(v,r),b=fast(v,r);st.rooms++;
    if(a==='avoid')st.avoid++;if(b==='avoid')st.avoidFast++;
    if((a==='avoid')!==(b==='avoid'))st.disagreeAvoid++;else if(a!=='avoid'&&JSON.stringify(a)!==JSON.stringify(b)){
      const k=x=>{const s=sim(v,x);return[s.bare,s.waste,v.room.filter((c,i)=>c&&!x.some(([j])=>j===i)).join()].join('|')};if(k(a)!==k(b))st.disagreePlan++}
    if(a!=='avoid'){const s=sim(v,a);st.bareSave+=s.bare;st.bareSaveOpp+=s.opp;st.wastePotion+=s.waste;
      const lo=v.room.find((c,i)=>c&&!a.some(([j])=>j===i));if(v.room.some(c=>c>=100&&c<200)){st.weaponSeen++;if(lo>=100&&lo<200)st.leaveWeapon++}
      if(v.room.some(c=>c>=200)){st.potionSeen++;if(lo>=200)st.potionLeft++}}
    return a},5e7+g);if(o.won)st.wins++}
console.log(JSON.stringify(st));
const pc=(a,b)=>(100*a/b).toFixed(1)+'%';
console.log(`games ${N}, wins ${pc(st.wins,N)}; decisions ${st.rooms}
avoids: engine ${pc(st.avoid,st.rooms)} of rooms, instinct ${pc(st.avoidFast,st.rooms)}; disagree on avoiding ${pc(st.disagreeAvoid,st.rooms)}, on how to play the room ${pc(st.disagreePlan,st.rooms)}
fights where the weapon could be used but the engine fought bare to save it: ${pc(st.bareSave,st.bareSaveOpp)}
rooms with a weapon where it left the weapon for the next room: ${pc(st.leaveWeapon,st.weaponSeen)}; rooms with a potion where it carried the potion over: ${pc(st.potionLeft,st.potionSeen)}; wasted potions ${st.wastePotion}`);
