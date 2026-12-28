// The staff and weapons 2 to 6: every attack, ordinary and boss, at both speeds and in the outer places. Each one lands, leaves him as it found him, uses the
// weapon's own sounds, and the force grows from weapon to weapon. node tests/make-test-page.js && node tests/early.js
const{chromium}=require('playwright'),F='file://'+__dirname+'/auto.html';let bad=0;const ok=(c,n)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n)};
const T=[1,2,3,4,5,6],SP_={},BO={},SND={1:['knock','whack','split'],2:['nick','nick2','drive'],3:['bind','answer','plunge'],4:['sweep','quake','drop'],5:['hew','fell'],6:['skewer','impale','crash']};
// card, place, with the weapon, fast
const K=[['S9',0,1,0],['C13',3,1,1],['S7',3,1,1],['C5',3,0,1],['S12',0,0,1],['C14',1,1,1]];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});await Promise.all([0,1].map(async()=>{let v;while(v=T.shift()){const p=await b.newPage({viewport:v%2?{width:1100,height:760}:{width:390,height:844}}),errs=[],used=new Set();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 try{await p.goto(F);await p.waitForTimeout(300);await p.click('#go');const ev=s=>p.evaluate(s=>__ev(s),s),idle=()=>p.waitForFunction(()=>!__ev('busy'),null,{timeout:45000});await idle();if(v>1)await p.evaluate(v=>__equip(v),v);
  await p.waitForFunction(v=>__ev(`Object.keys(BAKED[${v}]).every(k=>HOLYS.b[k])`),v,{timeout:15000}).catch(()=>{});ok(await ev(`Object.keys(BAKED[${v}]).every(k=>HOLYS.b[k])`),v+': its sounds are ready');
  await ev("window.HK=[];window.SK=[];{const h=hitMon,o=holySnd;hitMon=(s,k=1)=>{HK.push(k);return h(s,k)};holySnd=(k,a,q)=>{SK.push(k);return o(k,a,q)}}0");
  for(const[c,i,w,fast]of K){if(v===1&&w&&c!=='C13')continue;const u=v>1&&w,n=`${v} ${u?'special':'basic'} on ${c}${fast?', fast':''}`;if(await ev('SP<1')!==!!fast)await ev('toggleSpeed()');if(v>1)await p.evaluate(v=>__equip(v),v);
   await p.evaluate(([c,i])=>{const a=['H2','D8','S3','C4'];a[i]=c;return __stage(a)},[c,i]);await ev('G.hp=V.hp=20;busy=false;HK.length=SK.length=0;0');await p.waitForTimeout(500);await p.evaluate(([i,u])=>{__play(i,!!u)},[i,u]);await p.waitForTimeout(150);await idle();
   const pw=(await ev('HK')).reduce((a,x)=>a+x,0);(await ev('SK')).forEach(k=>used.add(k));ok(pw>0,n+': lands, '+pw.toFixed(2));if(c==='C13')BO[v]=pw;if(c==='S9'&&u)SP_[v]=pw;if(v===1&&c==='C5')SP_[1]=pw;
   const s=await ev(`JSON.stringify([V.pl.anim,V.pl.pose,V.pl.h,V.pl.crouch||0,V.pl.sp||0,V.pl.trailOn||0,V.dim,G.room[${i}]?1:0])`);ok(s==='[null,"idle",0,0,0,0,0,0]',n+': he is himself again '+s)}
  ok(SND[v].every(k=>used.has(k)),v+': plays its own sounds, '+[...used].join(' '));ok(!errs.length,v+': no errors '+errs.join())}catch(e){ok(0,v+' threw '+e.message.split('\n')[0])}await p.close()}}));
 for(const[n,o]of[['specials',SP_],['boss attacks',BO]])ok([2,3,4,5,6].every(v=>o[v]>o[v-1]),n+' grow stronger from the staff to the lance: '+[1,2,3,4,5,6].map(v=>(o[v]||0).toFixed(2)).join(' '));
 await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
