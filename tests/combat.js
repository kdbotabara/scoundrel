// Special and basic attacks. Every weapon fights both ways through the real menu: the rules, the menu text and the weapon in his hand must agree.
// Usage: node tests/make-test-page.js; node tests/combat.js
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[],bad=[];
const ok=(c,m)=>{if(!c)bad.push(m)};
const page=async()=>{const p=await b.newPage({viewport:{width:900,height:760}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
  await p.addInitScript(()=>{const t0=performance.now(),n=performance.now.bind(performance),r=requestAnimationFrame.bind(window);performance.now=()=>t0+(n()-t0)*4;window.requestAnimationFrame=f=>r(()=>f(performance.now()))}); // four times as fast
  await p.goto('file://'+__dirname+'/auto.html');await p.waitForTimeout(400);return p};
const setup=(p,w,lk,m)=>p.evaluate(({w,lk,m})=>{__ev("close();document.body.classList.remove('menu');V.end=null;V.letter=0;busy=false;G=freshGame();fill();resetView()");if(w)__equip(w);const all=[...__a.G.deck,...__a.G.room];window.__m=all.find(c=>c&&c.s+c.v===m);window.__lk=lk?{s:'S',v:lk,id:'lk'}:null;
  __ev("G.deck=[...G.deck,...G.room].filter(c=>c&&c!==__m).slice(0,20);G.room=[null,__m,null,null];G.hp=20;G.taken=1;if(__lk)G.stack=[__lk];resetView();if(__lk)V.wstack=[__lk];renderUI();pick(1)")},{w,lk,m});
const menu=p=>p.evaluate(()=>{const w=document.getElementById('dw'),h=document.getElementById('dh');return{w:w&&{off:w.disabled,t:w.innerText.replace(/\s+/g,' ')},h:h&&h.innerText.replace(/\s+/g,' '),pips:document.querySelectorAll('#dh .pow .on').length,after:document.querySelectorAll('#dw .pow .on').length,focus:document.activeElement.id}});
// 1. the menu, for every weapon and limit
{const p=await page();let n=0;for(const w of[0,2,5,8,10])for(const lk of w?[0,2,7,12,14]:[0])for(const mv of[2,7,12,14]){await setup(p,w,lk,'S'+mv);const x=await menu(p),t=`w${w} lk${lk} m${mv}`,can=!!w&&(!lk||mv<lk);n++;
  ok(x.h&&x.h.endsWith('-'+mv),t+' basic '+x.h);if(!w){ok(!x.w,t+' special offered without a weapon');continue}
  ok(x.w.off===!can,t+' special '+JSON.stringify(x.w));if(can)ok(x.w.t.endsWith('-'+Math.max(0,mv-w)),t+' '+x.w.t);ok(x.focus===(can?'dw':'dh'),t+' focus '+x.focus);
  const left=lk?lk-2:13;ok(x.pips===left,t+' pips '+x.pips);ok(x.after===(can?mv-2:left),t+' pips after a special attack '+x.after)}
 console.log('menus',n);await p.close()}
// 2. real fights
const J=[];for(let w=2;w<=10;w++)J.push([w,0,'S9',1],[w,8,'S9',0],[w,0,'C12',1],[w,3,'C12',0]);J.push([0,0,'S5',0],[0,0,'C11',0]);
const run=async()=>{const p=await page();while(J.length){const[w,lk,m,sp]=J.shift(),t=`w${w} ${m} ${sp?'special':'basic'}`,mv=+m.slice(1);await setup(p,w,lk,m);
  await p.evaluate(sp=>{window.__rust=0;window.__bas=0;window.__fl=0;window.__nums=new Set();clearInterval(window.__iv);window.__iv=setInterval(()=>{const P=__V().pl;if(P.stf)__rust=1;if(P.basic)__bas=1;if(P.anim&&P.anim.fl>.9)__fl=1;for(const n of __V().nums)__nums.add(n.txt+' '+n.col)},4);document.getElementById(sp?'dw':'dh').click()},sp);
  await p.waitForFunction(()=>__V().slots.every(s=>!s)&&__ev('!busy')||__dbg().over,null,{timeout:20000}).catch(()=>bad.push(t+' stuck'));
  const r=await p.evaluate(()=>({hp:__a.G.hp,st:__a.G.stack.map(c=>c.v),vs:__V().wstack.length,rust:__rust,bas:__bas,fl:__fl,nums:[...__nums],left:__V().pl.basic,msg:__a.G.msg,pow:__V().pow}));
  ok(r.hp===20-Math.max(0,mv-(sp?w:0)),t+' hp '+r.hp);ok(r.st.length===(lk?1:0)+(sp?1:0)&&r.vs===r.st.length,t+' stack '+r.st);if(sp)ok(r.st.at(-1)===mv,t+' last '+r.st);
  ok(r.nums.length===1&&r.nums[0].startsWith(Math.max(0,mv-(sp?w:0))+' ')&&(sp?!/#ffffff/.test(r.nums[0]):/#ffffff/.test(r.nums[0])),t+' hit number '+r.nums);ok(!!r.fl===(w===5),t+' axe turned '+r.fl);
  if(w)ok(!r.rust,t+': the rusty sword came out');ok(!!r.bas===(!!w&&!sp),t+' basic flag '+r.bas);ok(!r.left,t+' basic flag left on')}
 await p.close()};const N=J.length;await Promise.all([run(),run(),run()]);console.log('fights',N);
console.log(bad.length?'BAD '+JSON.stringify(bad.slice(0,12)):'all ok');console.log('ERRS',JSON.stringify([...new Set(errs)]));await b.close()})();
