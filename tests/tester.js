// The music tester: builds it (optional argument: a build under discussion) and checks every control, and that sound really comes out.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tester-'));
require('child_process').execFileSync('node', [__dirname + '/../debug/music/build.js', dir, ...process.argv.slice(2, 3)], { stdio: 'inherit' });
(async () => {
  let bad = 0; const errs = [], ok = (n, v, x = '') => { console.log(n, v ? 'ok' : 'FAILED ' + JSON.stringify(x)); if (!v) bad++; };
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (o = {}) => { const p = await (await b.newContext({ viewport: { width: 1280, height: 860 }, ...o })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => { if (r.url().startsWith('file:')) errs.push(r.url()); }); await p.goto('file://' + dir + '/index.html'); return p; };
  const btn = (p, id, t) => p.locator(`#${id} button`, { hasText: new RegExp('^' + t + '$') }).click();
  const loud = p => p.evaluate(async () => { const { AC, out } = __m(), a = window.__an ||= (() => { const a = AC.createAnalyser(); a.fftSize = 32768; out.connect(a); return a; })(), d = new Float32Array(a.fftSize); let e = 0; for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 700)); a.getFloatTimeDomainData(d); for (const x of d) e += x * x; } return Math.sqrt(e / 3 / d.length); });
  const st = (p, v) => p.evaluate(v => { const m = __m(), S = m.M[v || m.Q.ver].S; return { lvl: S.lvl, S: S.tiers.S, C: S.tiers.C, sc: S.scene, ab: S.ab, lg: S.lg, rest: S.rest }; }, v);
  const until = (p, f, a) => p.waitForFunction(f, a, { timeout: 5000 }).then(() => true, () => false);
  const lit = p => p.$$eval('.lay .on', e => e.map(x => x.textContent).join());
  const names = (p, g) => p.evaluate(g => [...document.querySelectorAll('#mix h2')].find(h => h.textContent === g).nextSibling.innerText.trim().split(/\s*\n\s*/).join(), g);
  await Promise.all([(async () => { // layers and sound
    const p = await open(); await p.click('#go'); await p.waitForTimeout(700); const all = await loud(p); ok('plays', all > .01, all);
    await btn(p, 'C', 'King'); ok('both kings', await until(p, () => { const m = __m(), S = m.M[m.Q.ver].S; return S.tiers.S === 5 && S.tiers.C === 5; }), await st(p));
    await btn(p, 'ear', 'Legion only'); await p.waitForTimeout(400); const l = await loud(p); ok('legion only', l > .001 && l < all && await lit(p) === await names(p, 'Legion'), [l, await lit(p)]);
    await btn(p, 'ear', 'Abyss only'); await p.waitForTimeout(400); ok('abyss only', await loud(p) > .001 && await lit(p) === await names(p, 'Abyss'), await lit(p));
    for (const n of (await names(p, 'Abyss')).split(',')) await p.locator('.lay button', { hasText: new RegExp('^' + n + '$') }).click(); await p.waitForTimeout(3500); const q = await loud(p); ok('all muted is silent', q < .0005, q);
    await btn(p, 'ear', 'Trunk only'); await p.waitForTimeout(400); ok('trunk only', await loud(p) > .01 && (await names(p, 'Trunk')).startsWith(await lit(p)), await lit(p));
    await btn(p, 'ear', 'Melodies only'); await p.waitForTimeout(400); ok('melodies only', await loud(p) > .001 && ['Melody,War horns,Dark melody', 'Theme'].includes(await lit(p)), await lit(p));
    await btn(p, 'S', 'None'); await btn(p, 'C', 'None'); ok('breather', await until(p, () => { const m = __m(); return m.M[m.Q.ver].S.rest; }), await st(p));
    await p.click('#reset'); ok('reset', await p.evaluate(() => { const Q = __m().Q; return Q.S === 13 && Q.C === 0 && !Q.off.length && !Q.hero; })); await p.click('#go'); await p.waitForTimeout(400); ok('pause', await loud(p) < .0005 || await loud(p) < .0005);
  })(), (async () => { // versions, scenes, weapons, reload
    const p = await open(); await p.click('#go'); await p.waitForTimeout(500);
    if (await p.isVisible('#ver')) { for (const v of ['game', 'next']) { await p.click('#v' + v); await p.waitForTimeout(500); ok('version ' + v, await loud(p) > .01 && await p.evaluate(v => __m().Q.ver === v, v)); }
      for (const e of await p.$$('#opts .row')) await (await e.$$('button'))[1].click(); ok('choices reach the music', await p.evaluate(() => { const { M, Q } = __m(); return Object.entries(Q.o).every(([k, v]) => M.next.S[k] === v); })); }
    await btn(p, 'pair', 'Two Aces'); ok('aces', await until(p, () => { const m = __m(), S = m.M[m.Q.ver].S; return S.lvl === 6 && S.tiers.S === 6 && S.tiers.C === 6; }), await st(p));
    for (let i = 1; i < 5; i++) { await p.click('#he-' + i); await p.waitForTimeout(250); ok('weapon ' + i, await p.evaluate(i => { const S = __m().M.draft.S; return S.hero === i && __m().M.draft.weight(i + 6) > 0 && __m().M.draft.weight(0) === 0; }, i)); }
    for (const [n, k] of [['Victory', 'win'], ['Defeat', 'lose'], ['Card cyclone', 'storm']]) { await btn(p, 'sc', n); await p.waitForTimeout(500); ok(n, (await st(p)).sc === k && await loud(p) > .001, await st(p)); }
    await p.waitForFunction(() => __m().Q.scene === 'menu', null, { timeout: 15000 }).then(() => ok('cyclone ends in the menu', true), () => ok('cyclone ends in the menu', false));
    await btn(p, 'S', '5 to 7'); await btn(p, 'C', 'None'); ok('back to the table', await until(p, () => { const m = __m(), S = m.M[m.Q.ver].S; return S.scene === 'room' && S.tiers.S === 2; }), await st(p));
    await p.reload(); ok('remembers the table', await p.getAttribute('#S-2', 'aria-pressed') === 'true');
  })(), (async () => { // the Aces: in, out, dead, and the parts of the final boss
    const p = await open(); await p.click('#go'); await p.waitForTimeout(400); if (!await p.isVisible('#ace')) { await p.evaluate(() => console.log('no Ace pieces')); return; }
    const boss = (w, rest) => until(p, ([w, rest]) => { const m = __m(), S = m.M[m.Q.ver].S; return S.boss === w && !S.flair && (rest === undefined || S.rest === rest); }, [w, rest]), flair = f => until(p, f), at = () => p.evaluate(() => { const m = __m(); return { ...m.M[m.Q.ver].S }; });
    ok('nothing to kill yet', await p.isDisabled('#bye-0')); await btn(p, 'C', '8 to 10'); await btn(p, 'S', 'Ace'); ok('legion ace flair', await flair(() => { const m = __m(), f = m.M[m.Q.ver].S.flair; return f && f.to === 'S' && f.inn.join() === 'S'; }), await at()); ok('legion ace', await boss('S') && await loud(p) > .01, await at());
    await btn(p, 'C', 'Ace'); ok('second ace', await boss('SC') && await loud(p) > .01, await at()); await btn(p, 'part', '4. The last stand'); ok('jump to a part', await until(p, () => { const m = __m(), b = Math.floor((m.step - m.M[m.Q.ver].S.bossAt) / 16); return b >= 24 && b < 28; }), await at());
    await btn(p, 'bye', 'Kill the Abyss Ace'); ok('it dies', await flair(() => { const m = __m(), f = m.M[m.Q.ver].S.flair; return f && f.out[0].k === 'C' && f.out[0].dead; }), await at()); ok('the other fights on', await boss('S'), await at());
    await btn(p, 'bye', 'Flee the Legion Ace'); ok('fled', await flair(() => { const m = __m(), f = m.M[m.Q.ver].S.flair; return f && f.out[0].k === 'S' && !f.out[0].dead; }), await at()); ok('then the breather', await boss('', true) && await loud(p) > .003, await at());
    await btn(p, 'part', '3. The terror'); ok('straight to a part', await until(p, () => { const m = __m(), S = m.M[m.Q.ver].S; return S.boss === 'SC' && !S.flair && Math.floor((m.step - S.bossAt) / 16) === 16; }), await at());
    if (await p.$('#o-duo')) { // the light must match the bar being heard, all the way through a part that climbs back to the normal key
      await btn(p, 'o-duo', 'Lower key in parts'); await btn(p, 'part', '1. The march'); await until(p, () => { const m = __m(), S = m.M[m.Q.ver].S; return Math.floor((m.step - S.bossAt) / 16) === 0; });
      const r = await p.evaluate(async () => { const m = __m(), E = m.M.next, seen = {}, t0 = performance.now(); while (performance.now() - t0 < 17500) { await new Promise(r => setTimeout(r, 40)); const n = __m(), at = (n.step - E.S.bossAt) - (n.next - m.AC.currentTime + (m.AC.outputLatency || 0)) / E.STEP, bar = Math.floor(at / 16), into = at - bar * 16; if (into > 1 && into < 15 && bar < 9) (seen[bar] ||= new Set()).add(!!document.querySelector('#o-duo .low')); } return Object.entries(seen).map(([k, v]) => k + ':' + [...v].join('/')).join(' '); });
      ok('red light follows the lower key', /0:true 1:true 2:true 3:true 4:true 5:true 6:true 7:false/.test(r), r); await btn(p, 'o-duo', 'As it is now'); }
    await btn(p, 'sc', 'Defeat'); await p.waitForTimeout(400); ok('defeat ends it', !(await at()).boss); await btn(p, 'C', 'Ace'); await btn(p, 'S', 'None'); ok('back to an ace', await boss('C'), await at());
  })(), (async () => { // phone, and a picture for every table
    const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); ok('phone fits', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.tap('#go'); await p.waitForTimeout(600); ok('phone plays', await loud(p) > .01); let miss = 0;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { await p.evaluate(([i, j]) => { document.getElementById('S-' + i).click(); document.getElementById('C-' + j).click(); }, [i, j]); await p.waitForFunction(() => document.getElementById('pic').complete); if (!await p.evaluate(() => document.getElementById('pic').naturalWidth)) miss++; } ok('pictures', !miss, miss);
    if (process.env.SHOT) { await p.screenshot({ path: process.env.SHOT + '_phone.png', fullPage: true }); const d = await open(); await d.click('#go'); await btn(d, 'C', '5 to 7'); await d.waitForTimeout(1500); await d.screenshot({ path: process.env.SHOT + '.png', fullPage: true }); }
  })()]);
  console.log(bad || errs.length ? 'FAILED ' + bad : 'all ok', 'ERRS', JSON.stringify(errs)); await b.close(); fs.rmSync(dir, { recursive: true });
})();
