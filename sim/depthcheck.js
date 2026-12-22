const {evaluate,close}=require('./pool'),N=require('./netlib');
(async()=>{const seeds=Array.from({length:800},(_,i)=>6e7+i);const t=await evaluate({kind:'mc',net:N.seedGenome(require('./tuned.json').mu),budget:100,topK:4,detail:1},seeds);
  const L=t.pdp.filter((d,i)=>!t.per[i]),h=new Array(45).fill(0);L.forEach(d=>h[d]++);
  console.log('engine (100 playouts): clears',(100*t.wins/t.n).toFixed(1)+'%, avg depth of losses',(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1));
  const b=[[0,15],[16,25],[26,32],[33,37],[38,40],[41,43]];console.log('losses by depth: '+b.map(([a,c])=>`${a}-${c}: ${h.slice(a,c+1).reduce((x,y)=>x+y,0)}`).join('  '));close()})();
