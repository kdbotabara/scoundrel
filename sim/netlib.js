'use strict';
// NEAT networks as the engine's position evaluator. A genome: {conns:[{i,o,w,en,inn}], hid:[node ids]}.
// Node ids: inputs 0..NI-1, output NI, hidden ids above that. Hidden nodes use tanh, the output is linear.
const C=require('./core');
const IN=['bias','hp','w','q','wq','monsterSum','leftPotion','leftMonster','leftWeapon','betterWeaponAhead','potionSum','lowHp','blockPerMonster','bigMonsters',
  'monstersLeft','isAvoid','cardsLeft','reach','small2to5','mid6to10','big11to14','weaponsLeft','potionsLeft','hpDeficit'];
const NI=IN.length,OUT=NI;
function compile(g){if(g._c)return g._c;const en=g.conns.filter(c=>c.en),ids=new Set([OUT,...g.hid]);
  // topological order of hidden nodes + output
  const ins=new Map();for(const c of en){if(!ins.has(c.o))ins.set(c.o,[]);ins.get(c.o).push(c)}
  const order=[],state=new Map();const visit=n=>{if(n<NI)return;const s=state.get(n);if(s===2)return;if(s===1)throw Error('cycle');state.set(n,1);for(const c of ins.get(n)||[])visit(c.i);state.set(n,2);order.push(n)};
  visit(OUT);for(const h of g.hid)visit(h);
  const plan=order.map(n=>({n,src:(ins.get(n)||[]).map(c=>[c.i,c.w])}));
  const val=new Float64Array(Math.max(OUT,...g.hid,0)+1);
  const run=x=>{for(let i=0;i<NI;i++)val[i]=x[i];for(const{n,src}of plan){let s=0;for(const[i,w]of src)s+=val[i]*w;val[n]=n===OUT?s:Math.tanh(s)}return val[OUT]};
  return g._c={run}}
function makeNetEval(v,g){const net=compile(g),x=new Float64Array(NI);
  const cnt=new Int32Array(16);let P=0,M=0,nM=0,bw=0,nW=0,nP=0;const D=v.unknown.length?v.unknown.concat(v.tail):v.tail;
  for(const c of D){if(c<100){cnt[c]++;M+=c;nM++}else if(c<200){nW++;if(c%100>bw)bw=c%100}else{nP++;P+=c%100}}
  const cum=new Int32Array(17);for(let k=2;k<=15;k++)cum[k]=cum[k-1]+cnt[k-1];
  const band=(a,b)=>{let s=0;for(let k=a;k<=b;k++)s+=cnt[k];return s};const b25=band(2,5),b610=band(6,10),b1114=band(11,14);
  return(hp,w,lk,left,extra,isAv)=>{let m=M,n=nM,b=bw,pp=P,nw=nW,np=nP,lm=0,lp=0,lw=0,s1=b25,s2=b610,s3=b1114,tot=D.length;
    const cap=!lk?15:(v.eq?lk+1:lk);let us=w?cum[cap]:0,blk=0;if(w)for(let k=2;k<cap&&k<=14;k++)blk+=cnt[k]*Math.min(k,w);
    const add=c=>{tot++;if(c<100){m+=c;n++;if(w&&c<cap){us++;blk+=Math.min(c,w)}if(c<=5)s1++;else if(c<=10)s2++;else s3++}else if(c<200){nw++;if(c%100>b)b=c%100}else{np++;pp+=c%100}};
    if(left){add(left);if(left<100)lm=left;else if(left<200)lw=left%100;else lp=left%100}
    if(extra)for(const c of extra)if(c)add(c);
    const q=n?us/n:0;
    x[0]=1;x[1]=hp/20;x[2]=w/10;x[3]=q;x[4]=w*q/10;x[5]=m/200;x[6]=Math.min(lp,20-hp)/10;x[7]=lm/14;x[8]=lw/10;x[9]=Math.max(0,b-w)/10;x[10]=pp/50;
    x[11]=Math.min(hp,8)/8;x[12]=n?blk/n/10:0;x[13]=s3/8;x[14]=n/26;x[15]=isAv?1:0;x[16]=tot/44;x[17]=w?cap/15:0;x[18]=s1/8;x[19]=s2/10;x[20]=s3/8;x[21]=nw/9;x[22]=np/9;x[23]=(20-hp)/20;
    return net.run(x)}}
const planState=v=>({room:v.room,hp:v.hp,w:v.w,lk:v.lk,pu:v.pu,eq:v.eq,last:0,deck:v.unknown.length?v.unknown.concat(v.tail):v.tail});
function netPolicyF(g){return(v,r)=>{const O=C.roomOutcomes(planState(v)),ev=makeNetEval(v,g);let best=null,bs=-1e18;
  for(const o of O){const sc=o.end===1?1e6+o.score:o.end===2?-1e6+o.score:ev(o.hp,o.w,o.lk,o.left,null,0);if(sc>bs){bs=sc;best=o}}
  if(v.canAvoid&&bs<1e6){const av=ev(v.hp,v.w,v.lk,0,v.room,1);if(av>bs)return'avoid'}return best.seq}}
// generation 0: the current hand-tuned evaluator as a minimal network (inputs straight to the output)
function seedGenome(p){const map=[[1,p[0]*20],[4,p[1]*10],[2,p[2]*10],[3,p[3]*10],[5,p[4]*200],[6,p[5]*10],[7,p[6]*14],[8,p[7]*10],[9,p[8]*10],[15,p[9]],[10,p[10]*5]];
  return{conns:map.map(([i,w],k)=>({i,o:OUT,w,en:true,inn:k})),hid:[]}}
const strip=g=>({conns:g.conns.map(c=>({i:c.i,o:c.o,w:c.w,en:c.en,inn:c.inn})),hid:g.hid.slice()});
module.exports={IN,NI,OUT,compile,makeNetEval,netPolicyF,seedGenome,strip};
