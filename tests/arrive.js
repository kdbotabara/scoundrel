// Every weapon and potion card dealt into every place: it shows up, stands where it should, in good time, and leaves nothing behind.
//   node tests/make-test-page.js && node tests/arrive.js
const { chromium } = require('playwright'), F = 'file://' + __dirname + '/auto.html', N = 3, all = []; let bad = 0;
const ids = [...Array(9)].flatMap((_, i) => ['D' + (i + 2), 'H' + (i + 2)]);
for (let k = 0; k < 18; k++) all.push([0, 1, 2, 3].map(j => ids[(k + j * 5) % 18]));
all.push(['S14', 'D4', 'H10', 'D6'], ['C13', 'H8', 'D5', 'H6'], ['D4', null, 'H9', null]);
(async () => { const br = await chromium.launch();
  await Promise.all([...Array(N).keys()].map(async k => { const p = await br.newPage({ viewport: { width: 700, height: 600 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(F); await p.click('#go'); await p.waitForFunction(() => !__ev('busy'), null, { timeout: 45000 });
    for (const [n, cs] of all.entries()) { if (n % N !== k) continue;
      const fast = n % 2, r = await p.evaluate(([cs, fast]) => new Promise(done => {
        __ev(`SP=${fast ? .55 : 1};G=freshGame();G.room=[null,null,null,null];resetView();(()=>{const all=[...G.deck],R=${JSON.stringify(cs)}.map(id=>all.find(c=>c.id===id)||null);G.deck=G.deck.filter(c=>!R.includes(c));G.room=R;V.deckN=G.deck.length+R.filter(Boolean).length;busy=true;dealNew().then(()=>{busy=false})})();0`);
        const t0 = performance.now(), seen = [0, 0, 0, 0], off = []; const f = () => { const t = performance.now() - t0, S = JSON.parse(__ev('JSON.stringify(V.slots.map(s=>s&&[s.st,s.hid||0,s.ox||0,s.oy||0,s.rot||0,s.sx??1,s.sy??1,s.ta||0,s.rev??1,s.cust||0]))'));
          S.forEach((s, i) => { if (s && !s[1] && !seen[i]) seen[i] = t; if (s && s.some((v, j) => j && !Number.isFinite(v))) off.push(i) });
          (t < 200 || __ev('busy')) && t < 15000 ? requestAnimationFrame(f) : done({ t: Math.round(t), seen, off, S, chk: __check() }) }; f() }), [cs, fast]);
      const why = []; cs.forEach((c, i) => { if (!c) return; const s = r.S[i]; if (!s) return why.push(c + ' missing'); if (!r.seen[i]) why.push(c + ' never seen'); if (JSON.stringify(s.slice(0, 9)) !== '["idle",0,0,0,0,1,1,0,1]') why.push(c + ' left at ' + JSON.stringify(s)); if (c[0] === 'H' && s[9]) why.push(c + ' lost its idle glow') });
      if (r.off.length) why.push('bad numbers'); if (!cs.some(c => c && 'SC'.includes(c[0])) && !cs.some(c => /D([789]|10)/.test(c)) && r.t > (fast ? 2100 : 3000)) why.push('took ' + r.t); if (Array.isArray(r.chk)) why.push(...r.chk); why.push(...errs.splice(0));
      if (why.length) bad++; console.log((why.length ? 'FAIL ' : 'ok   ') + cs.map(c => c || '-').join(' ') + (fast ? ' fast' : '') + ' ' + r.t + 'ms', why.join('; ')) } await p.close() }));
  await br.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0) })();
