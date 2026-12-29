// Bosses arriving together take turns; fled cards drop back into their cards; a continued run stands its room up again.
//   node tests/make-test-page.js && node tests/leave.js [deal|flee|cont]   (each part takes under a minute; two can run side by side)
const { chromium } = require('playwright'), F = 'file://' + __dirname + '/auto.html', N = 3; let bad = 0;
const J = [ // [what, cards, fast]
  ['deal', 'S11,C12,S13,C13'], ['deal', '-,S14,C14,-'], ['deal', 'C14,-,S14,-'], ['deal', 'C14,S14,H2,D3', 1], ['deal', 'C13,S13,-,-'], ['flee', 'C14,S14,D2,H4', 1], ['flee', 'S14,D2,C14,H4'], ['flee', 'S14,C14,S13,C11'], ['flee', 'C14,S12,D2,C13', 1], ['flee', 'C14,D5,D2,C3'], ['deal', 'S12,C11,C13,H4', 1], ['deal', 'C14,S13,D3,H7'], ['deal', 'S11,C14,S12,S14', 1],
  ['flee', 'D4,S7,H9,C4'], ['flee', 'D10,H2,D7,C10', 1], ['flee', 'S11,C6,D8,H3'], ['flee', 'S13,C12,S12,H10', 1], ['flee', 'S14,D9,H7,C2', 1],
  ['cont', 'S13,D3,H5,C4'], ['cont', 'C14,S14,D10,H10'], ['cont', '-,-,D7,-'], ['cont', 'S2,C9,H8,D5']].filter(j => !process.argv[2] || j[0] === process.argv[2]);
const want = '["idle",0,0,0,0,1,1,0,1]', state = `JSON.stringify({s:V.slots.map(s=>s&&[s.card.id,[s.st,s.hid||0,s.ox||0,s.oy||0,s.rot||0,s.sx??1,s.sy??1,s.ta||0,s.rev??1]]),d:V.dim||0,l:V.letter||0,tm:V.tm??1,tc:V.tcol||0,gl:V.glitch||0,ct:!!V.court,tn:!!V.turns,ag:V.again||0,n:V.deckN,g:G.deck.length,room:G.room.map(c=>c&&c.id),tail:G.deck.slice(-4).map(c=>c.id),disc:!!V.disc,w:V.wstack.length})`;
(async () => { const br = await chromium.launch();
  await Promise.all([...Array(N).keys()].map(async k => { for (const [n, [what, s, fast]] of J.entries()) { if (n % N !== k) continue;
    const ctx = await br.newContext({ viewport: { width: 700, height: 600 } }), p = await ctx.newPage(), errs = [], why = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const ev = q => p.evaluate(q => __ev(q), q), cs = s.split(',').map(c => c === '-' ? null : c), free = t => p.waitForFunction(() => !__ev('busy'), null, { timeout: t }), t0 = () => Date.now();
    await p.goto(F); await p.click('#go'); await free(45000);
    await ev(`(()=>{SP=${fast ? .55 : 1};G=freshGame();const all=[...G.deck],R=${JSON.stringify(cs)}.map(id=>all.find(c=>c.id===id)||null);G.deck=G.deck.filter(c=>!R.includes(c));G.room=R;if(${what === 'cont'}){const w=G.deck.pop(),k=G.deck.pop();G.weapon={s:'D',v:6,id:'D6'};G.stack=[k];G.disc=w;G.roomNo=3}${what === 'deal' ? "const r=G.room;G.room=[null,null,null,null];resetView();G.room=r;V.deckN=G.deck.length+r.filter(Boolean).length" : 'resetView()'};busy=false;V.msg='';return 0})()`);
    const base = JSON.parse(await ev(state)); let a = t0();
    if (what === 'deal') { await ev(`window.__R=[];window.__B=[];const bw=()=>{if(V.banner)window.__B=V.banner.rows.map(r=>r.t);if(busy)requestAnimationFrame(bw)};setTimeout(bw,100);if(!window.__w){window.__w=1;for(const k of['roar','screech']){const f=SFX[k];SFX[k]=(...a)=>{window.__R.push(T);return f(...a)}}}busy=true;dealNew().then(()=>{busy=false});0`); await free(30000) }
    if (what === 'flee') { await ev('avoid();0'); await free(40000) }
    if (what === 'cont') { await ev('save();0'); await p.reload(); await p.waitForSelector('#cont'); await p.click('#cont'); a = t0(); await free(45000) }
    a = t0() - a; await p.waitForTimeout(900); const r = JSON.parse(await ev(state)), room = what === 'flee' ? r.room : cs;
    room.forEach((c, i) => { const q = r.s[i]; if (!c) return q && why.push('extra card in ' + i); if (!q || q[0] !== c) return why.push(c + ' missing'); if (JSON.stringify(q[1]) !== want) why.push(c + ' left at ' + JSON.stringify(q[1])) });
    if (what === 'deal') { const nm = { S11: 'FURY', C11: 'GIBBERING MASS', S12: 'ARCHDUCHESS', C12: 'PLAGUE QUEEN', S13: 'PIT LORD', C13: 'RAVAGER', S14: 'THE INFERNAL SOVEREIGN', C14: 'THE UNMAKING' }, v = c => +c.slice(1), bs = cs.filter(c => c && 'SC'.includes(c[0]) && v(c) > 10), top = bs.filter(c => v(c) === 14), exp = (top.length ? top : bs.sort((a, b) => v(a) - v(b))).map(c => nm[c]), got = await p.evaluate(() => window.__B); if (got.join() !== exp.join()) why.push('banner order ' + got + ' not ' + exp) }
    if (what === 'flee') { if (r.room.some(c => cs.includes(c))) why.push('fled card came straight back'); if (cs.some(c => !r.tail.includes(c))) why.push('fled cards not at the bottom') }
    if (what === 'cont') { if (!r.disc) why.push('discard pile lost'); if (r.w !== 1) why.push('kill stack lost'); if (a > 13000) why.push('slow') }
    if (r.l > .02 || Math.abs(r.tm - 1) > .05 || r.tc || r.gl || r.ct || r.tn || r.ag || r.d > .3) why.push('room not back to normal ' + JSON.stringify([r.l, r.tm, r.tc, r.gl, r.ct, r.tn, r.ag, r.d])); if (r.n !== r.g) why.push(`deck shows ${r.n}, holds ${r.g}`);
    why.push(...errs); if (why.length) bad++; console.log((why.length ? 'FAIL ' : 'ok   ') + what + ' ' + s + (fast ? ' fast' : '') + ' ' + a + 'ms', why.join('; ')); await ctx.close() } }));
  await br.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0) })();
