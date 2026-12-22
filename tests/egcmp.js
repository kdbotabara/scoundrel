const C=require(__dirname+'/../sim/core'),P=require(__dirname+'/../sim/policies'),T=require(__dirname+'/../sim/tuned.json');
const A=require(__dirname+'/../sim/endgame_v1.js'),B=require(__dirname+'/../sim/endgame');
const K=+process.argv[2],n=+process.argv[3];const pol=P.valuePolicyF(T.mu);let got=0,same=0,both=0,maxd=0,sumd=0,wd=0;
for(let sd=1;got<n&&sd<20000;sd++){let pos=[];const hook=s=>{if(s.deck.length<=K&&s.deck.length>=K-2&&pos.length<3)pos.push(C.view(s,C.rng(sd)))};
  C.playGame(pol,sd,false,null,C.view,hook);for(const p of pos){got++;const a=A.solveEndgame(p,1e6),b=B.solveEndgame(p,1e6);if(!a||!b)continue;both++;
    if(JSON.stringify(a.action)===JSON.stringify(b.action))same++;const d=Math.abs(a.value-b.value);sumd+=d;maxd=Math.max(maxd,d);
    const aw=A.solveEndgame(p,1e6,true),bw=B.solveEndgame(p,1e6,true);if(aw&&bw)wd=Math.max(wd,Math.abs(aw.value-bw.value))}}
console.log(`deck<=${K}: positions ${both}, same move ${same}, value diff avg ${(sumd/both).toFixed(3)} max ${maxd.toFixed(3)}, max win-chance diff ${(100*wd).toFixed(2)} pts`)
