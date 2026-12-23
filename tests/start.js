// The way from the menu into the fight: every entrance with every weapon it suits, at both speeds, skipped part way, and without music.
//   node tests/start.js [part] [parts]     one part of the runs, so parts can go side by side (keep it to two; a busy machine makes the timing check meaningless)
const { chromium } = require('playwright'), path = require('path');
const part = +(process.argv[2] || 0), parts = +(process.argv[3] || 1);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0; const say = (ok, name, more = '') => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name, more) };
  const open = async j => {
    const p = await b.newPage({ viewport: { width: 900, height: 760 } }), e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => m.type() === 'error' && e.push(m.text()));
    await p.addInitScript(j => { if (j.off) localStorage.setItem('scoundrel.music', 'false'); if (j.fast) localStorage.setItem('scoundrel.speed', '"fast"') }, j);
    await p.goto('file://' + path.join(__dirname, 'auto.html')); await p.waitForSelector('#go'); return [p, e] };
  // the pick
  const [p0] = await open({}), pick = JSON.parse(await p0.evaluate(() => __ev(`(()=>{const o={};for(const v of[0,2,3,4,5,6,7,8,9,10]){const n={},L=[];let rep=0;for(let i=0;i<2000;i++){const k=nextEntry(v);if(v<7&&L.slice(-4).includes(k))rep++;L.push(k);n[k]=(n[k]||0)+1}o[v]={n,rep,own:Object.keys(n).map(k=>(ENTRY[k][3]||{}).own||0)}}store.set('scoundrel.entry','junk');nextEntry(0);return JSON.stringify(o)})()`)));
  if (!part) for (const v in pick) { const { n, rep, own } = pick[v], c = Object.values(n); say(v > 6 ? c.length === 2 && own.every(o => o == v) && Math.min(...c) > 850 : c.length > 4 && !rep && own.every(o => !o), 'pick ' + v, JSON.stringify(n)) }
  await p0.close();
  const J = [];
  for (const v in pick) Object.keys(pick[v].n).forEach((s, i) => { const w = +v; if (w > 6) J.push({ s, w }, { s, w, fast: 1 }, { s, w, skip: 4700 + 500 * i }, { s, w, skip: 5900 }, { s, w, off: 1 }); else if (!w || i % 3 === w % 3) J.push({ s, w }, ...(w ? [] : [{ s, w, skip: 4800 + 200 * i }])) });
  const Q = J.filter((_, i) => i % parts === part);
  await Promise.all([0, 1].map(async () => { let j; while (j = Q.shift()) {
    const [p, e] = await open(j);
    await p.evaluate(j => __ev('(j=>{nextEntry=()=>j.s;if(j.w){G=freshGame();fill();G.weapon={s:"D",v:j.w,id:"D"+j.w};G.deck=G.deck.filter(c=>c.id!=="D"+j.w);G.stack=[{s:"S",v:9,id:"S9"}];G.disc={s:"H",v:2,id:"H2"};G.hp=9;store.set("scoundrel.champ",0);openMenu(1)}ac()})')(j), j); await p.waitForTimeout(700);
    await p.evaluate(() => { window.__r = { k: null, first: null, go: null }; const t0 = performance.now(); (function n() { const q = __ev('({e:!!V.end,k:V.end?V.end.k:0,go:MUS.m&&MUS.m.S.go!=null?MUS.next+(MUS.m.S.go-MUS.step-MUS.m.S.sh)*MUS.m.STEP:null,ct:MC?MC.currentTime:0})'), r = __r;
      if (q.go != null) r.go = q.go; if (q.e) r.k = q.k; else if (r.first == null) r.first = q.ct; if (performance.now() - t0 < 30000) requestAnimationFrame(n) })() });
    await p.click(j.w ? '#cont' : '#go'); if (j.skip) { await p.waitForTimeout(j.skip); await p.click('#cv', { position: { x: 200, y: 300 } }) }
    let r; try { await p.waitForFunction(() => !__ev('busy'), null, { timeout: 25000 }); await p.waitForTimeout(1000);
      r = await p.evaluate(() => ({ ...__r, ...__ev('({P:[V.pl.u,V.pl.d,V.pl.h,V.pl.rot||0,V.pl.crouch||0,V.pl.front,V.pl.pose,!!V.pl.anim,V.pl.gone||0,V.pl.show??1,V.pl.spark||0,V.pl.fire||0,V.pl.pwing||0,V.pl.glow||0,V.pl.bm||0,V.pl.wingK??1,V.pl.levK??1,V.pl.ghost||0,V.pl.sp||0,V.pl.sc??1].join(),hud:V.hud,open:V.open,L:V.letter,slots:V.slots.filter(Boolean).length,left:left(),deck:V.deckN===G.deck.length,hp:V.hp===G.hp,cls:document.body.className,list:document.querySelectorAll("#rlist .opt").length})') })) } catch (x) { r = { fail: x.message.slice(0, 80) } }
    const late = r.go && !j.skip ? Math.round((r.first - r.go) * 1000) : 0; // the first card against the beat
    say(r.P === '0,0.1,0,0,0,0,idle,false,0,1,0,0,0,0,0,1,1,0,0,1' && !e.length && r.hud === 1 && !r.open && r.L < .01 && r.slots === r.left && r.deck && r.hp && r.cls === '' && r.list === r.left && (r.k < .02 || j.skip) && Math.abs(late) < 90, JSON.stringify(j), late + ' ms ' + e.join('|') + (r.fail || ''));
    await p.close() } }));
  console.log(bad ? bad + ' FAILED' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0) })();
