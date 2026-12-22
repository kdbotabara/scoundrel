// The engine embedded in index.html must play exactly like the simulator's engine.
const fs=require('fs'),C=require('./core'),E=require('./engine');
const h=fs.readFileSync(__dirname+'/../index.html','utf8'),a=h.indexOf('function aiFactory(){'),b=h.indexOf('/* ===== END AI ENGINE');
const {aiFactory,AI_CFG}=new Function(h.slice(a,b)+';return{aiFactory,AI_CFG}')();const A=aiFactory();
let same=0,N=60,wins=0;for(let g=0;g<N;g++){const p1=A.make({...AI_CFG,budget:200}),p2=E.make({budget:200,topK:AI_CFG.topK,endgame:AI_CFG.endgame});
  const L1=[],L2=[],o1=C.playGame(p1,9e6+g,false,L1),o2=C.playGame(p2,9e6+g,false,L2);if(JSON.stringify(L1)===JSON.stringify(L2)&&JSON.stringify(o1)===JSON.stringify(o2))same++;if(o1.won)wins++}
console.log(`embedded engine identical to simulator in ${same}/${N} games (cfg ${JSON.stringify(AI_CFG)}), won ${wins}`);if(same!==N)process.exit(1);
