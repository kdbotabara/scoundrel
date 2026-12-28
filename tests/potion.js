// Every potion drunk hurt, drunk at full health and wasted, with every weapon in turn: he never lets go of his weapon,
// a drunk bottle empties, the health is right, and nothing is left behind.
//   node tests/make-test-page.js && node tests/potion.js
const { chromium } = require('playwright'), F = 'file://' + __dirname + '/auto.html', all = [], N = 3; let bad = 0;
for (let v = 2; v <= 10; v++) for (const k of ['heal', 'full', 'waste']) all.push([v, k, [0, 2, 3, 4, 5, 6, 7, 8, 9, 10][(v * 3 + ['heal', 'full', 'waste'].indexOf(k) * 4) % 10]]);
all.push([6, 'last', 9], [2, 'last', 0]);
(async () => { const br = await chromium.launch();
  await Promise.all([...Array(N).keys()].map(async k => { const p = await br.newPage({ viewport: { width: 700, height: 600 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(F); await p.click('#go'); await p.waitForFunction(() => !__ev('busy'), null, { timeout: 45000 });
    for (const [v, how, w] of all.filter((_, i) => i % N === k)) {
      const r = await p.evaluate(([v, how, w]) => new Promise(done => {
        __ev(`SP=.5;G=freshGame();G.room=[null,null,null,null];G.hp=${how === 'full' ? 20 : 7};resetView();0`); if (w) __equip(w); __stage(how === 'last' ? [null, 'H' + v, null, null] : ['S2', 'H' + v, 'C3', 'S4']);
        __ev(`G.potionUsed=${how === 'waste'};${how === 'last' ? 'G.deck=[];' : ''}V.deckN=G.deck.length;busy=false;0`);
        const t0 = performance.now(); let lost = 0, frames = 0, most = 0, bottle = 0, msg = '';
        const f = () => { const t = performance.now() - t0, s = JSON.parse(__ev('JSON.stringify([!!V.pl.anim&&!!V.pl.anim.none||V.pl.pose==="raise"||V.pl.pose==="drink"||!!V.pl.item,V.pl.bot?V.pl.bot.e:-1,G.msg,!!V.end])'));
          if (!s[3]) { frames++; if (s[0]) lost++; if (s[1] >= 0) { bottle++; most = Math.max(most, s[1]) } } if (/Used|fizzle/.test(s[2])) msg = s[2];
          (t < 300 || __ev('busy')) && t < 14000 && !(how === 'last' && s[3]) ? requestAnimationFrame(f) : done({ lost, frames, bottle, most, msg, last: s[3], hp: __ev('G.hp'), won: __ev('G.over&&G.over.won'), end: __ev('JSON.stringify([V.pl.pose,V.pl.anim,V.pl.bot,V.pl.wash,V.pk,V.pl.item,V.pl.h,V.pl.crouch||0,V.gray||0])'), chk: __check() }) };
        __play(1, false); f() }), [v, how, w]);
      const c = Array.isArray(r.chk) ? r.chk : [], why = [], want = how === 'full' ? 20 : how === 'waste' ? 7 : 7 + v;
      if (r.hp !== want) why.push('health ' + r.hp + ' not ' + want); if (r.lost) why.push('weapon gone for ' + r.lost + ' frames'); if (!r.bottle) why.push('never held the bottle');
      if (how !== 'waste' && r.most < .99) why.push('bottle not emptied ' + r.most); if (how === 'last' ? !(r.won && r.last) : r.end !== '["idle",null,null,null,null,null,0,0,0]') why.push('left behind ' + r.end);
      if (how === 'full' && !/Already at full health/.test(r.msg) || how === 'waste' && !/fizzle/.test(r.msg)) why.push('message ' + r.msg); if (c.length && how !== 'last') why.push(...c); if (errs.length) why.push(...errs.splice(0));
      if (why.length) bad++; console.log((why.length ? 'FAIL ' : 'ok   ') + v + ' ' + how + ' with ' + (w || 'staff'), why.join('; ')) } await p.close() }));
  await br.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0) })();
