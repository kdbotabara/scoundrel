// Finds what the page was doing in every slow frame.
//   node tests/make-test-page.js; node tests/hitch.js <scene> [slowdown] [page]
// scene: start | deal | fight | boss | aces | ends | auto        slowdown: 4 is about a mid-range phone (default), 1 is this computer
// A task counts from 24 ms (at that slowdown). Each is listed with the functions it spent its time in, then the functions are ranked over the whole run.
const { chromium } = require('playwright'), path = require('path');
const SC = process.argv[2] || 'start', SLOW = +(process.argv[3] || 4), PAGE = process.argv[4] || path.join(__dirname, 'auto.html'), LIM = 24;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 900, height: 760 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 });
  await p.addInitScript(() => { window.__L = []; window.__mark = 'load'; window.__marks = [[0, 'load']]; window.__m_ = n => __marks.push([performance.now(), n]);
    new PerformanceObserver(l => { for (const e of l.getEntries()) __L.push([e.startTime, e.duration]) }).observe({ type: 'longtask', buffered: true });
    window.__G = []; let last = 0; (function f() { const t = performance.now(); if (last) __G.push([last, t - last]); last = t; requestAnimationFrame(f) })() });
  await c.send('Emulation.setCPUThrottlingRate', { rate: SLOW }); await c.send('Profiler.start');
  await p.goto('file://' + PAGE); await p.waitForSelector('#go');
  await p.evaluate(() => { __ev('frame=(f=>now=>{const t=performance.now();f(now);const d=performance.now()-t;__F.push([t,d])})(frame)'.replace('__F', 'window.__F')); }, 0).catch(() => {});
  await p.evaluate(() => { window.__F = window.__F || [] });
  const mark = n => p.evaluate(n => __m_(n), n), wait = ms => p.waitForTimeout(ms), idle = async (max = 40000) => { await wait(250); await p.waitForFunction(() => !__ev('busy') || __ev('!!modal') || __ev('!!(G&&G.over)'), null, { timeout: max }).catch(() => errs.push('busy too long')) };
  await wait(1500);
  const begin = async () => { await mark('new game'); await p.click('#go'); await idle(); };
  const deal = async a => { await mark('deal ' + a.join(' ')); await p.evaluate(a => __deal(a), a); await wait(700) };
  const fight = async (w, m) => { await p.evaluate(([w, m]) => { __ev('(G.hp=V.hp=20,G.taken=0,G.potionUsed=false)'); __equip(w); __stage([m, null, null, null]) }, [w, m]); await wait(500); await mark('fight ' + m + ' with ' + w); await p.evaluate(() => { __play(0, true) }); await idle(); await wait(400) };
  if (SC === 'start') { await begin(); await wait(2500) }
  if (SC === 'deal') { await begin(); for (const a of [['S2', 'C3', 'D2', 'H2'], ['S4', 'C5', 'D7', 'H7'], ['S6', 'C7', 'D8', 'H8'], ['S8', 'C9', 'D9', 'H9'], ['S10', 'C10', 'D10', 'H10'], ['S5', 'C4', 'D5', 'H5']]) await deal(a) }
  if (SC === 'fight') { await begin(); for (const [w, m] of [[2, 'S2'], [3, 'C3'], [4, 'S4'], [5, 'C5'], [6, 'S6'], [7, 'C7'], [8, 'S8'], [9, 'C9'], [10, 'S10']]) await fight(w, m) }
  if (SC === 'boss') { await begin(); await deal(['S11', 'C12', 'S13', 'C13']); for (const [w, m] of [[7, 'S11'], [8, 'C12'], [9, 'S13'], [10, 'C13']]) await fight(w, m) }
  if (SC === 'aces') { await begin(); await deal(['S14', 'D3', 'C14', 'H3']); await wait(3500); await fight(10, 'S14'); await fight(9, 'C14') }
  if (SC === 'ends') { await begin(); await mark('drink'); for (const h of ['H3', 'H8', 'H10']) { await p.evaluate(h => { __ev('(G.hp=V.hp=9,G.potionUsed=false,G.taken=0)'); __stage([h, null, null, null]); __play(0) }, h); await idle() }
    await mark('flee'); await p.evaluate(() => { __ev('G.lastAvoided=false'); document.getElementById('avoid').click() }); await idle();
    await mark('die'); await p.evaluate(() => { __ev('(G.hp=V.hp=1,G.weapon=null,V.wcard=null,V.wstack=[],G.stack=[])'); __stage(['S9', null, null, null]); __play(0, false) }); await wait(14000) }
  if (SC === 'auto') { await begin(); await mark('auto mode'); await p.evaluate(() => document.getElementById('auto').click()); await wait(45000) }
  const { profile: P } = await c.send('Profiler.stop'), R = await p.evaluate(() => { const t = performance.now(); return { L: __L, G: __G, M: __marks } });
  // the profile's clock against the page's: the page's zero is the first sample of the document, found from the longest shared gap pattern, so ask the browser instead
  const T = await c.send('Runtime.evaluate', { expression: 'performance.timeOrigin+performance.now()' });
  await c.send('Profiler.start'); const a0 = await p.evaluate(() => { const t = performance.now(); (function __sync() { while (performance.now() - t < 120); })(); return t }); const { profile: Y } = await c.send('Profiler.stop');
  { let t = Y.startTime, id = new Set(Y.nodes.filter(n => n.callFrame.functionName === '__sync').map(n => n.id)); for (let i = 0; i < Y.samples.length; i++) { t += Y.timeDeltas[i]; if (id.has(Y.samples[i])) break } var off = t / 1000 - a0 } // ms between the two clocks
  const N = new Map(P.nodes.map(n => [n.id, n])); for (const n of P.nodes) for (const k of n.children || []) N.get(k).parent = n.id;
  const S = []; { let t = P.startTime; for (let i = 0; i < P.samples.length; i++) { t += P.timeDeltas[i]; S.push([t / 1000 - off, P.samples[i], (P.timeDeltas[i + 1] || 0) / 1000]) } }
  const nm = n => (n.callFrame.functionName || 'anon') + ':' + (n.callFrame.lineNumber + 1), all = {}, rows = [];
  const at = t => { let r = ''; for (const [x, n] of R.M) if (x <= t) r = n; return r };
  for (const [s, d] of R.L) { if (d < LIM) continue; const tot = {}, self = {}; let i = S.findIndex(q => q[0] >= s); if (i < 0) continue; for (; i < S.length && S[i][0] < s + d; i++) { let n = N.get(S[i][1]); const w = S[i][2]; self[nm(n)] = (self[nm(n)] || 0) + w; const seen = new Set(); while (n) { const k = nm(n); if (!seen.has(k)) { seen.add(k); tot[k] = (tot[k] || 0) + w } n = N.get(n.parent) } }
    const skip = /^\((root|idle)|^frame:|^draw:|^anon:1$/, top = o => Object.entries(o).filter(([k]) => !skip.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ');
    rows.push([s, d, at(s), top(tot), Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')]); for (const k in tot) (all[k] = all[k] || [0, 0])[0] += tot[k], all[k][1]++ }
  const play = R.G.filter(g => at(g[0]) !== 'load');
  console.log(SC, 'x' + SLOW, 'frames', play.length, '| over 34 ms', play.filter(g => g[1] > 34).length, '| over 50', play.filter(g => g[1] > 50).length, '| over 100', play.filter(g => g[1] > 100).length, '| worst', Math.max(...play.map(g => g[1])).toFixed(0), errs.join('|'));
  for (const r of rows.sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(`${(r[0] / 1000).toFixed(2)}s ${r[1]} ms [${r[2]}]\n   in ${r[3]}\n   self ${r[4]}`);
  console.log('RANK', Object.entries(all).sort((a, b) => b[1][0] - a[1][0]).slice(0, 30).map(([k, v]) => `${k} ${v[0].toFixed(0)}/${v[1]}`).join(', '));
  // by line, over all of the play: what a frame spends its time on
  const LN = {}; let sum = 0; for (const n of P.nodes) for (const q of n.positionTicks || []) if (/auto|index/.test(n.callFrame.url)) { const k = (n.callFrame.functionName || 'anon') + ' line ' + q.line; LN[k] = (LN[k] || 0) + q.ticks; sum += q.ticks }
  console.log('LINES', Object.entries(LN).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${k} ${(v / sum * 100).toFixed(1)}%`).join(', '));
  await b.close() })();
