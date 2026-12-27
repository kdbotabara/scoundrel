// What a dying monster gives off stays behind a hero standing in front of it: every monster's death, in a real fight, with everything that death makes followed to the moment it is drawn.
const { chromium } = require('playwright'), path = require('path'), Q = []; for (const s of 'SC') for (let v = 2; v < 15; v++) Q.push(s + v);
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0;
  await Promise.all([0, 1, 2].map(async () => {
    const p = await b.newPage({ viewport: { width: 900, height: 700 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file://' + path.join(__dirname, 'auto.html')); await p.waitForTimeout(400); await p.click('#go'); await p.waitForFunction(() => !__ev('busy'), null, { timeout: 45000 }); await p.evaluate(() => __equip(3)); let c;
    while (c = Q.shift()) {
      await p.evaluate(c => __stage(['H2', c, 'H4', 'H5']), c);
      const r = await p.evaluate(async c => {
        // whatever exists when the picture starts and was not there before the death began is the monster's (what the room itself gives off is made later, while drawing)
        __ev(`G.hp=V.hp=99;busy=false;window.__late=0;window.__seen=0;if(!window.__of){window.__of=overFx;const ALL=()=>[...V.fx,...V.parts];
          overFx=bk=>{const own=[...V.fx.filter(f=>!GFX[f.type]),...V.parts].filter(q=>q.dd&&!!q.bk===bk);if(bk)window.__seen+=own.length;else window.__late+=own.length;return window.__of(bk)};
          window.__mark=()=>{const on=V.slots.some(x=>x&&x.st==='die');for(const q of ALL())if(q.dd===undefined&&q.bk===undefined)q.dd=on;};
          // looked at as each picture begins, before the game sorts what is new: looking every few ms from outside could miss all of it on a busy computer
          const __am=ambMid;ambMid=()=>{window.__mark();return __am()}}0`);
        const go = __play(1, true), t0 = performance.now(); let end = 0; Promise.resolve(go).then(() => end = 1); let died = 0;
        while (performance.now() - t0 < 15000) { if (__ev("V.slots.some(x=>x&&x.st==='die')")) died = 1; else if (died && !__ev('busy')) break; await new Promise(r => setTimeout(r, 4)) }
        window.__done = died;
        const o = [window.__done, window.__seen, window.__late]; __ev('V.letter=0;V.dim=0;V.banner=null;V.ov=null;V.tm=1;V.glitch=0;V.fx=[];V.parts=[];busy=false;0'); return o }, c);
      const ok = r[0] && r[1] > 0 && !r[2]; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + c, r.join(' '));
    } await p.close() }));
  console.log(bad || errs.length ? `${bad} failed ${[...new Set(errs)]}` : 'all passed'); await b.close(); process.exit(bad || errs.length ? 1 : 0) })();
