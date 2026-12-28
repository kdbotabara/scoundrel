// Every weapon picked up while holding every other one: in every frame he wears either what he had on or what he is changing into, never anything else.
//   node tests/make-test-page.js && node tests/swaps.js
const { chromium } = require('playwright'), F = 'file://' + __dirname + '/auto.html', V = [2, 3, 4, 5, 6, 7, 8, 9, 10], all = [], N = 3; let bad = 0;
for (const a of [0, ...V]) for (const b of V) if (a !== b) all.push([a, b]);
(async () => { const br = await chromium.launch();
  await Promise.all([...Array(N).keys()].map(async k => { const p = await br.newPage({ viewport: { width: 700, height: 600 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(F); await p.click('#go'); await p.waitForFunction(() => !__ev('busy'), null, { timeout: 45000 });
    for (const [a, b] of all.filter((_, i) => i % N === k)) {
      const r = await p.evaluate(([a, b]) => new Promise(done => {
        __ev('SP=.45;G=freshGame();G.room=[null,null,null,null];G.hp=20;resetView();0'); if (a) __equip(a); __stage(['D' + b, 'S2', 'C3', 'S4']); if (a && b % 2) __ev("for(const v of[9,6]){const j=G.deck.findIndex(c=>c.s==='C'&&c.v===v);G.stack.push(...G.deck.splice(j,1))}V.wstack=[...G.stack];0"); // beaten monsters lying on the old weapon
        __ev('V.deckN=G.deck.length;busy=false;0');
        const log = []; let last = ''; const t0 = performance.now();
        const f = () => { const t = performance.now() - t0, s = __ev(`(P=>{const t=P.form!=null?P.form:(V.wcard&&V.wcard.v>=7?V.wcard.v:0),vr=P.formPal!=null?P.formPal:(t||(V.wcard?V.wcard.v:1)),w=(!P.front||P.fw)&&!P.item&&P.pose!=='raise'&&!(P.anim&&P.anim.none)?(P.hw?P.hw.v:V.wcard?V.wcard.v:1):0;return vr+(w?' holding '+w:'')})(V.pl)`);
          if (s !== last) { log.push(s); last = s } (t < 250 || __ev('busy')) && t < 12000 ? requestAnimationFrame(f) : done({ log, end: __ev(`JSON.stringify([V.pl.pose,V.pl.anim,V.pk||null,V.noW||0,V.wcard&&V.wcard.v,V.wstack.length,V.pl.form,V.pl.formPal,V.pl.crouch||0])`), chk: __check() }) };
        __play(0, false); f() }), [a, b]);
      const was = a || 1, odd = r.log.filter(s => { const [o, w] = s.split(' holding ').map(Number); return o !== was && o !== b || w && w !== was && w !== b }), end = `["idle",null,null,0,${b},0,null,null,0]`, c = Array.isArray(r.chk) ? r.chk : [], ok = !odd.length && r.end === end && !c.length && !errs.length;
      if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + (a || 'staff') + ' to ' + b, ok ? '' : JSON.stringify({ log: r.log, end: r.end, c, errs })) } await p.close() }));
  await br.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0) })();
