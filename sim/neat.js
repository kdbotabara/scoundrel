// NEAT trainer seeded with the current auto-mode evaluator. Resumable: state is saved every generation.
// usage: node neat.js <generations to run this session>
const {evaluate,close}=require('./pool'),N=require('./netlib'),fs=require('fs'),path=require('path');
const SF=path.join(__dirname,'neat_state.json'),LOG=path.join(__dirname,'neat.log');
const CFG={pop:150,games:3000,selTop:16,round:600,maxRounds:1,batch:50,selBudget:100,winBonus:10,endgame:8,W:{d:1,p:2,e:1},refScreen:6,refJudge:8,searchEvery:10,searchGames:300,searchBudget:400,searchTop:6,searchSeed:3e7,
  c1:1,c2:1,c3:.4,targetSpecies:10,stagnation:15,survival:.3,pWeight:.8,pPerturb:.9,pConn:.08,pNode:.04,pToggle:.01,pCross:.7};
const gauss=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
const log=s=>{console.log(s);fs.appendFileSync(LOG,s+'\n')};
let S;
function fresh(){const seed=N.seedGenome(require('./tuned.json').mu);const inn={next:seed.conns.length,node:N.OUT+1,map:{},split:{}};
  seed.conns.forEach(c=>inn.map[c.i+'>'+c.o]=c.inn);
  const pop=[];for(let k=0;k<CFG.pop;k++){const g=N.strip(seed);if(k)mutate(g,inn,true);pop.push(g)}pop[0].origin=1;
  return{gen:0,pop,species:[],inn,dt:3,hall:[],hist:[],uid:1}}
const innOf=(inn,i,o)=>{const k=i+'>'+o;if(inn.map[k]===undefined)inn.map[k]=inn.next++;return inn.map[k]};
function creates_cycle(g,i,o){if(i===o)return true;const adj=new Map();for(const c of g.conns){if(!adj.has(c.i))adj.set(c.i,[]);adj.get(c.i).push(c.o)}
  const st=[o],seen=new Set();while(st.length){const n=st.pop();if(n===i)return true;if(seen.has(n))continue;seen.add(n);for(const m of adj.get(n)||[])st.push(m)}return false}
function mutate(g,inn,weightsOnly=false){delete g._c;
  if(Math.random()<CFG.pWeight)for(const c of g.conns){if(Math.random()<CFG.pPerturb)c.w+=gauss()*(.1*Math.abs(c.w)+.3);else c.w=gauss()*2}
  if(weightsOnly)return g;
  if(Math.random()<CFG.pConn){const srcs=[...Array(N.NI).keys(),...g.hid],dsts=[N.OUT,...g.hid];
    for(let t=0;t<20;t++){const i=srcs[Math.random()*srcs.length|0],o=dsts[Math.random()*dsts.length|0];if(g.conns.some(c=>c.i===i&&c.o===o)||creates_cycle(g,i,o))continue;
      g.conns.push({i,o,w:gauss()*.5,en:true,inn:innOf(inn,i,o)});break}}
  if(Math.random()<CFG.pNode){const en=g.conns.filter(c=>c.en);if(en.length){const c=en[Math.random()*en.length|0];c.en=false;
    let nd=inn.split[c.inn];if(nd===undefined||g.hid.includes(nd))nd=inn.split[c.inn]=inn.node++;g.hid.push(nd);
    // near-linear split: tanh(0.1x)*10w ~ w*x, so the new node starts out doing what the old connection did
    g.conns.push({i:c.i,o:nd,w:.1,en:true,inn:innOf(inn,c.i,nd)},{i:nd,o:c.o,w:c.w*10,en:true,inn:innOf(inn,nd,c.o)})}}
  if(Math.random()<CFG.pToggle&&g.conns.length){const c=g.conns[Math.random()*g.conns.length|0];if(c.en||!creates_cycle({conns:g.conns.filter(x=>x.en&&x!==c)},c.i,c.o))c.en=!c.en}
  return g}
function crossover(a,b){ // a is the fitter parent
  const bm=new Map(b.conns.map(c=>[c.inn,c])),conns=a.conns.map(c=>{const d=bm.get(c.inn);const src=d&&Math.random()<.5?d:c;return{...src,en:(!c.en||(d&&!d.en))?Math.random()<.25:true}});
  const used=new Set();conns.forEach(c=>{if(c.i>N.OUT)used.add(c.i);if(c.o>N.OUT)used.add(c.o)});
  const g={conns,hid:[...used]};try{N.compile(g);delete g._c;return g}catch(e){return N.strip(a)}}
function dist(a,b){const am=new Map(a.conns.map(c=>[c.inn,c])),bm=new Map(b.conns.map(c=>[c.inn,c]));const ma=Math.max(...am.keys()),mb=Math.max(...bm.keys());
  let E=0,D=0,W=0,M=0;for(const[k,c]of am){const d=bm.get(k);if(d){W+=Math.abs(c.w-d.w);M++}else if(k>mb)E++;else D++}
  for(const k of bm.keys())if(!am.has(k)){if(k>ma)E++;else D++}const n=Math.max(a.conns.length,b.conns.length);const Nn=n<20?1:n;
  return CFG.c1*E/Nn+CFG.c2*D/Nn+CFG.c3*(M?W/M:0)}
function speciate(){const old=S.species;for(const s of old)s.members=[];
  for(const g of S.pop){let sp=old.find(s=>dist(g,s.rep)<S.dt);if(!sp){sp={id:S.uid++,rep:N.strip(g),members:[],best:-1e9,stale:0};old.push(sp)}sp.members.push(g)}
  S.species=old.filter(s=>s.members.length);const n=S.species.length;S.dt+=n>CFG.targetSpecies?.1:n<CFG.targetSpecies?-.1:0;S.dt=Math.min(6,Math.max(.5,S.dt))}
const BASE=N.seedGenome(require('./tuned.json').mu);
function wilson(w,n,z=1.96){if(!n)return[0,1];const p=w/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h]}
function stats(g,base){const n=g.per.length,w=g.per.reduce((a,b)=>a+b,0);[g.lcb,g.ucb]=wilson(w,n);g.p=w/n;g.n=n;g.sc=g.psc.reduce((a,b)=>a+b,0)/n;
  const bs=[];for(let i=0;i+CFG.batch<=n;i+=CFG.batch)bs.push(g.per.slice(i,i+CFG.batch).reduce((a,b)=>a+b,0)/CFG.batch);
  const bm=bs.reduce((a,b)=>a+b,0)/bs.length;g.sdB=Math.sqrt(bs.reduce((a,b)=>a+(b-bm)**2,0)/Math.max(1,bs.length-1));
  let sum=0,sq=0;for(let i=0;i<n;i++){const d=g.per[i]-base.per[i];sum+=d;sq+=d*d}const m=sum/n,sd=Math.sqrt(Math.max(0,sq/n-m*m));g.h2h=m;g.h2hL=m-1.96*sd/Math.sqrt(n);
  g.dep=g.pdp.reduce((a,b)=>a+b,0)/n;g.F=g.pft.reduce((a,b)=>a+b,0)/n;g.sf=g.F+g.p*1e-3+g.sc*1e-6}
async function judge(sel,gen){const R=CFG.round,deals=k=>Array.from({length:R},(_,i)=>2e8+gen*1e4+k*R+i),base={per:[],psc:[]};
  for(const g of sel){g.per=[];g.psc=[];g.pdp=[];g.pft=[]}let live=sel;
  for(let k=0;k<CFG.maxRounds&&live.length;k++){const ds=deals(k);
    {const t=await evaluate({kind:'mc',net:BASE,budget:CFG.selBudget,topK:4,ref:{cards:CFG.refJudge,w:CFG.W},detail:1},ds);base.per.push(...t.per);base.psc.push(...t.psc);base.dep=t.depth/t.n;base.F=t.fit/t.n;base.pos=t.pos/Math.max(1,t.reached);base.exe=t.exe/Math.max(1,t.reached)}
    for(const g of live){const t=await evaluate({kind:'mc',net:N.strip(g),budget:CFG.selBudget,topK:4,ref:{cards:CFG.refJudge,w:CFG.W},detail:1},ds);g.per.push(...t.per);g.psc.push(...t.psc);g.pdp.push(...t.pdp);g.pft=(g.pft||[]).concat(t.pft);g.reach=t.reached/t.n;g.pos=t.pos/Math.max(1,t.reached);g.exe=t.exe/Math.max(1,t.reached)}
    for(const g of live)stats(g,base);
    // racing: only agents that could still be the best keep playing
    const bestL=Math.max(...live.map(g=>g.lcb));live=live.filter(g=>g.ucb>=bestL);if(live.length<=1)break}
  S.baseDep=base.dep;S.baseF=base.F;S.basePos=base.pos;S.baseExe=base.exe;S.basep=base.per.slice(0,R).reduce((a,b)=>a+b,0)/R;S.baseAll=base.per.reduce((a,b)=>a+b,0)/base.per.length;S.dealsPlayed=base.per.length}
async function run(GEN){
  if(fs.existsSync(SF)){S=JSON.parse(fs.readFileSync(SF,'utf8'));log(`-- resumed at generation ${S.gen}`)}else{S=fresh();fs.writeFileSync(LOG,'');log('-- new population from the current auto-mode AI');}
  const searchSeeds=Array.from({length:CFG.searchGames},(_,i)=>CFG.searchSeed+i);
  if(S.fitVer!==3){S.fitVer=3;S.species.forEach(s=>{s.best=-1e9;s.stale=0});log('-- fitness: depth + 2 x position quality (win chance at 8 cards) + execution (won - win chance); agents play every move themselves')}
  if(!S.base||S.baseVer!==2){S.baseVer=2;S.hall=[];S.species.forEach(s=>{s.best=-1e9;s.stale=0});const t=await evaluate({kind:'mc',net:N.seedGenome(require('./tuned.json').mu),budget:CFG.searchBudget,topK:4,endgame:CFG.endgame},searchSeeds);S.base={win:t.wins/t.n,score:t.score/t.n};
    log(`baseline (current auto mode) in search, ${CFG.searchGames} deals: clears ${(100*S.base.win).toFixed(1)}%, avg score ${S.base.score.toFixed(1)}`)}
  for(let k=0;k<GEN;k++){const t0=Date.now(),seeds=Array.from({length:CFG.games},(_,i)=>1e8+S.gen*1e5+i);
    for(const g of S.pop){const t=await evaluate({kind:'net',net:N.strip(g),ref:{cards:CFG.refScreen,w:CFG.W}},seeds);g.fit=g.fast=t.fit/t.n;g.dfast=t.depth/t.n;g.win=t.wins/t.n;g.score=t.score/t.n;delete g.sf}
    S.pop.sort((a,b)=>b.fit-a.fit);
    {const champs=S.pop.filter(g=>g.champ),sel=[...new Set([...S.pop.slice(0,CFG.selTop),...champs])];await judge(sel,S.gen);
      const rest=S.pop.filter(g=>!sel.includes(g));sel.sort((a,b)=>b.sf-a.sf);S.pop=sel.concat(rest);S.pop.forEach((g,r)=>g.fit=CFG.pop-r)} // rank-based fitness: reliability judging first // rank-based fitness: search results first
    const top=S.pop.slice(0,5),avg=f=>top.reduce((a,g)=>a+f(g),0)/top.length;
    speciate();
    for(const s of S.species){const b=Math.max(...s.members.map(g=>g.sf!==undefined?g.sf:g.fast-2));if(b>s.best+1){s.best=b;s.stale=0}else s.stale++}
    const hid=S.pop.reduce((a,g)=>a+g.hid.length,0)/S.pop.length,cn=S.pop.reduce((a,g)=>a+g.conns.filter(c=>c.en).length,0)/S.pop.length;
    log(`gen ${String(S.gen).padStart(3)} | top5: fitness ${avg(g=>g.F).toFixed(3)} clear ${(100*avg(g=>g.p)).toFixed(1)}% score ${avg(g=>g.sc).toFixed(1)} depth ${avg(g=>g.dep).toFixed(1)} position ${(100*avg(g=>g.pos)).toFixed(1)}% execution ${(100*avg(g=>g.exe)).toFixed(1)} | current AI same deals: fitness ${S.baseF.toFixed(3)} clear ${(100*S.baseAll).toFixed(1)}% depth ${S.baseDep.toFixed(1)} position ${(100*S.basePos).toFixed(1)}% execution ${(100*S.baseExe).toFixed(1)} | best: fitness ${top[0].F.toFixed(3)} clear ${(100*top[0].p).toFixed(1)}% h2h ${(100*top[0].h2h).toFixed(1)} | species ${S.species.length} | avg hidden ${hid.toFixed(2)} conns ${cn.toFixed(1)} | ${((Date.now()-t0)/1000)|0}s`);
    S.hist.push({gen:S.gen,top5F:avg(g=>g.F),baseF:S.baseF,top5pos:avg(g=>g.pos),top5exe:avg(g=>g.exe),top5dep:avg(g=>g.dep),baseDep:S.baseDep,top5p:avg(g=>g.p),top5sc:avg(g=>g.sc),top5h2h:avg(g=>g.h2h),bestLcb:top[0].lcb,base:S.baseAll,top5win:avg(g=>g.win),top5score:avg(g=>g.score),best:top[0].win,species:S.species.length,hid,cn});
    // search-strength check: the strongest agents play inside the real Monte Carlo engine on fixed deals
    if(S.gen%CFG.searchEvery===0&&S.gen>0){const champs=[];const seen=new Set();for(const g of S.pop){const sp=S.species.find(s=>s.members.includes(g));if(champs.length<CFG.searchTop&&(!seen.has(sp.id)||champs.length<3)){champs.push([g,sp]);seen.add(sp.id)}}
      const rs=[];for(const[g,sp]of champs){const t=await evaluate({kind:'mc',net:N.strip(g),budget:CFG.searchBudget,topK:4,endgame:CFG.endgame},searchSeeds);rs.push({g,sp,win:t.wins/t.n,score:t.score/t.n})}
      rs.sort((a,b)=>b.win-a.win||b.score-a.score);rs[0].sp.stale=0; // protect the lineage that is strongest with search
      for(const r of rs)S.hall.push({gen:S.gen,win:r.win,score:r.score,fastWin:r.g.win,net:N.strip(r.g)});S.hall.sort((a,b)=>b.win-a.win||b.score-a.score);S.hall=S.hall.slice(0,12);
      log(`   SEARCH CHECK gen ${S.gen}: top performers in the real engine (${CFG.searchGames} deals): `+rs.map(r=>`${(100*r.win).toFixed(1)}%/${r.score.toFixed(1)}`).join('  ')+`  | current auto mode ${(100*S.base.win).toFixed(1)}%/${S.base.score.toFixed(1)}`)}
    // reproduction
    const minF=Math.min(...S.pop.map(g=>g.fit));const bestSp=[...S.species].sort((a,b)=>b.best-a.best).slice(0,2);
    let sps=S.species.filter(s=>s.stale<CFG.stagnation||bestSp.includes(s));
    const adj=sps.map(s=>s.members.reduce((a,g)=>a+g.fit-minF+1,0)/s.members.length),tot=adj.reduce((a,b)=>a+b,0);
    let quota=adj.map(a=>Math.floor(a/tot*CFG.pop));let left=CFG.pop-quota.reduce((a,b)=>a+b,0);for(let i=0;left>0;i=(i+1)%quota.length,left--)quota[i]++;
    const next=[Object.assign(N.strip(S.pop[0]),{champ:1})];quota[sps.findIndex(s=>s.members.includes(S.pop[0]))]--; // the overall best survives unchanged
    sps.forEach((s,si)=>{const m=s.members.sort((a,b)=>b.fit-a.fit),par=m.slice(0,Math.max(2,Math.ceil(m.length*CFG.survival)));let q=quota[si];
      if(q>0&&m.length>=3&&m[0]!==S.pop[0]){next.push(Object.assign(N.strip(m[0]),{champ:m[0].fit>CFG.pop-CFG.selTop?1:0}));q--}
      for(;q>0;q--){let c;if(par.length>1&&Math.random()<CFG.pCross){let a=par[Math.random()*par.length|0],b=par[Math.random()*par.length|0];if(b.fit>a.fit)[a,b]=[b,a];c=crossover(a,b)}else c=N.strip(par[Math.random()*par.length|0]);
        next.push(mutate(c,S.inn))}});
    for(const s of S.species)s.rep=N.strip(s.members[Math.random()*s.members.length|0]);
    S.pop=next.slice(0,CFG.pop);S.gen++;
    const save={...S,pop:S.pop.map(g=>({...N.strip(g),champ:g.champ||0})),species:S.species.map(s=>({id:s.id,rep:N.strip(s.rep),best:s.best,stale:s.stale,members:[]}))};fs.writeFileSync(SF,JSON.stringify(save))}
  close()}
run(+process.argv[2]||10).catch(e=>{console.error(e);close();process.exit(1)});
