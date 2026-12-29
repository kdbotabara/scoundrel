// The music follows the game: which layers play for a table, the breather, and the music of the menu, endings and cyclone.
// Runs the real page in real time. Expect "all ok" and ERRS [].
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[],bad=[];
const inG=(p,f,a)=>p.evaluate(([f,a])=>__ev('('+f+')')(a),[f.toString(),a]),until=(p,f,ms)=>p.waitForFunction(f=>__ev('('+f+')()'),f.toString(),{timeout:ms});
const open=async()=>{const P=await b.newPage({viewport:{width:1000,height:640}}),p=P;p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto('file://'+__dirname+'/auto.html');await p.waitForTimeout(500);await p.mouse.click(4,4);
  await inG(p,()=>{const t0=performance.now();ac();window.__built=performance.now()-t0;window.__log=[];const n=()=>{const k=MUS.m.S.scene;if(!__log.length||__log[__log.length-1][0]!==k)__log.push([k,Math.round(performance.now())]);requestAnimationFrame(n)};n()});return p};
const room=(p,ids,dk=20)=>inG(p,({ids,dk})=>{close();document.body.classList.remove('menu');V.end=null;V.letter=0;busy=false;G=freshGame();fill();const all=[...G.deck,...G.room],take=k=>{const i=all.findIndex(c=>c&&c.s+c.v===k);return all.splice(i,1)[0]};G.room=ids.map(k=>k?take(k):null);G.deck=all.filter(c=>c.v!==14).slice(0,dk);/* no Ace may be dealt by surprise */resetView();renderUI()},{ids,dk});
const S=p=>inG(p,()=>{const s=MUS.m.S;return[s.scene,s.lvl,s.tiers.S,s.tiers.C,s.rest].join(' ')}),ok=(n,a,w)=>{if(a!==w)bad.push(`${n}: ${a}, expected ${w}`)};
await Promise.all([
 (async()=>{const p=await open();ok('menu',await S(p),'menu 0 0 0 false');console.log('engine built in',await inG(p,()=>Math.round(__built)),'ms');
  for(const[n,r,w,dk]of[['low Legion',['S3','H5','D4','H2'],'room 1 1 0 false'],['mixed',['S13','C6','H3','D3'],'room 5 5 2 false'],['Ace alone',['C14','S12','H3','D3'],'room 6 0 6 false'],['both Aces',['C14','S14','H3','D3'],'room 6 6 6 false'],['King falls, seven left',['C7','H3','D3',null],'room 2 0 2 false']]){await room(p,r,dk);await p.waitForFunction(w=>{const s=__ev('MUS.m.S');return[s.scene,s.lvl,s.tiers.S,s.tiers.C,s.rest].join(' ')===w&&!s.flair},w,{timeout:9000}).catch(()=>0);ok(n,await S(p),w)}
  await room(p,['H3','D3',null,null]);await p.waitForTimeout(1500);let s=await S(p);if(!/^room 0 .* true$/.test(s))bad.push('breather: '+s);
  await room(p,['S5','D3',null,null]);await p.waitForTimeout(2700);ok('breather ends',await S(p),'room 2 2 0 false');
  await room(p,['H3',null,null,null]);await p.waitForTimeout(1500);ok('a new room is coming: it holds what it had',await S(p),'room 2 2 0 false');
  await room(p,['H3',null,null,null],0);await p.waitForTimeout(1500);s=await S(p);if(!/^room 0 .* true$/.test(s))bad.push('last card of the deck: '+s);
  await inG(p,()=>toggleMusic());await p.waitForTimeout(1600);const v=await inG(p,()=>MUS.bus.gain.value);if(v>.02)bad.push('music off still at '+v);
  await inG(p,()=>settings());const vol=()=>inG(p,()=>[VOL.mus,MUS.on,VOL.sfx,!muted,...[...document.querySelectorAll('.vol .rk')].map(x=>x.textContent)].join(' '));ok('sliders with music off',await vol(),'60 false 70 true Off 70 60');
  await p.fill('#s2','90');await p.fill('#s3','0');ok('music up, effects to 0',await vol(),'90 true 70 false 90 Off 60');await p.fill('#s3','30');ok('effects back',await vol(),'90 true 30 true 90 30 60');
  ok('saved',await inG(p,()=>[store.get('scoundrel.musvol'),store.get('scoundrel.sfxvol'),store.get('scoundrel.music'),store.get('scoundrel.mute')].join(' ')),'90 30 true false');await p.close()})(),
 (async()=>{ // the Aces: their own music, and a different way out when one is killed, fled, or leaves the other behind
  const boss=(p,w)=>p.waitForFunction(w=>__ev('MUS.m.S.boss+(MUS.m.S.flair?"~":"")')===w,w,{timeout:15000}).then(()=>1,()=>bad.push('expected the music of "'+w+'"')),way=(p,n,w)=>until(p,()=>MUS.m.S.flair&&MUS.m.S.flair.out.length,15000).then(async()=>ok(n,await inG(p,()=>MUS.m.S.flair.out.map(o=>o.k+o.dead).join()),w),()=>bad.push(n+': no way out played'));
  const p=await open();await room(p,['S14','H3','D3','C2']);await boss(p,'S');await inG(p,()=>{G.hp=20;V.hp=20;renderUI();play(0,false)});await way(p,'Ace killed','Strue');await boss(p,'');await until(p,()=>!busy,15000);
  await room(p,['C14','H3','D3','C2']);await boss(p,'C');await inG(p,()=>{G.canAvoid=true;avoid()});await way(p,'Ace fled','Cfalse');await boss(p,'');await until(p,()=>!busy,15000);
  await room(p,['C14','S14','D3','C2']);await boss(p,'SC');await inG(p,()=>{G.hp=20;V.hp=20;renderUI();play(0,false)});await way(p,'one of two killed','Ctrue');await boss(p,'S');ok('the other fights on',await S(p),'room 6 6 0 false');await until(p,()=>!busy,15000);
  // two Aces fled: one way out, for both together, with neither's own music in between; and two arriving: one way in
  const turns=()=>inG(p,()=>{window.__f=[];let l=null;const n=()=>{const f=MUS.m.S.flair;if(f&&f!==l)__f.push(f.inn.join('')+'-'+f.out.map(o=>o.k).join(''));l=f;requestAnimationFrame(n)};n()});
  await room(p,['C14','S14','D3','C2']);await boss(p,'SC');await turns();await inG(p,()=>{avoid()});await until(p,()=>!busy,20000);ok('two Aces fled',await inG(p,()=>__f.join(' ')),'-SC');
  await inG(p,()=>{const A=newDeck(),t=k=>A.find(c=>c.s+c.v===k);G.room=[t('C14'),t('D3'),t('H3'),t('S14')];G.deck=G.deck.filter(c=>c.v!==14);V.slots=[null,null,null,null];__f.length=0;busy=true;dealNew().then(()=>{busy=false})});await until(p,()=>!busy,20000);ok('two Aces dealt',await inG(p,()=>__f.join(' ')),'SC-');await p.close()})(),
 (async()=>{const p=await open();await room(p,['S14','H3','D3','C2']);await inG(p,()=>{G.hp=5;V.hp=5;renderUI();play(0,false)});await until(p,()=>V.end&&V.end.done,40000);await p.waitForTimeout(700);ok('defeat',await S(p),'lose 6 6 0 false');
  await inG(p,()=>leaveEnd(1));await until(p,()=>V.end&&V.end.menu&&V.end.done,30000);ok('scenes of a loss',await inG(p,()=>__log.map(x=>x[0]).join(' ')),'menu room lose storm menu');
  console.log('storm lasts',await inG(p,()=>__log[4][1]-__log[3][1]),'ms');await inG(p,()=>menuGo());await until(p,()=>!V.end&&!busy,30000);if(!/^room/.test(await S(p)))bad.push('new game: '+await S(p));await p.close()})(),
 (async()=>{const p=await open();await room(p,['S2',null,null,null],0);await inG(p,()=>play(0,false));await until(p,()=>V.end&&V.end.done,40000);await p.waitForTimeout(700);await inG(p,()=>leaveEnd(1));await p.waitForTimeout(1200);
  ok('scenes of a win',await inG(p,()=>__log.map(x=>x[0]).join(' ')),'menu room win menu');await p.close()})()]);
console.log(bad.length?bad.join('\n'):'all ok');console.log('ERRS',JSON.stringify(errs));await b.close()})();
