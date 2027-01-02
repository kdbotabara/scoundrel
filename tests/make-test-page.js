// Builds tests/auto.html: the game plus hooks that expose its state to the browser tests.
//   __a      auto driver, game state, setAuto, showOver
//   __V      view state (hero position, slots)
//   __stage  put given cards on the table, e.g. __stage(['S14', 'D5', null, 'C14'])
//   __deal   deal given cards into the room with the real summon sequences
//   __equip  equip the diamond weapon of that value; __play(i, useW) runs a real move
//   __env    boss-domain state
//   __ev     evaluate a string in the game's own scope (profiling)
//   __cfg, __fac  engine config and factory (for timing the AI)
const fs = require('fs'), M = '/* ================= boot ================= */';
const HOOKS = `
window.__V = () => V;
// empty places are cleared last: a wanted card may have been dealt into one of them
window.__stage = keys => { keys.forEach((k, i) => {
  if (!k) return;
  const c = [...G.deck, ...G.room.filter(Boolean)].find(c => c.s + c.v === k); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else G.room[G.room.indexOf(c)] = null;
  const old = G.room[i]; if (old) G.deck.push(old);
  G.room[i] = c; V.slots[i] = { card: c, st: 'idle', t0: T };
}); keys.forEach((k, i) => { if (!k) { G.room[i] = null; V.slots[i] = null; } }); };
window.__deal = async keys => { busy = true; keys.forEach((k, i) => { const c = [...G.deck, ...G.room.filter(Boolean)].find(c => c.s + c.v === k); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else G.room[G.room.indexOf(c)] = null; const old = G.room[i]; if (old) G.deck.push(old); G.room[i] = c; V.slots[i] = null; });
  await dealNew(); busy = false; };
window.__env = () => ({ S: ENVS.S, C: ENVS.C, tcol: V.tcol, left: envTorch(22), right: envTorch(234) });
window.__equip = v => { const c = G.deck.find(c => c.s === 'D' && c.v === v) || G.room.find(c => c && c.s === 'D' && c.v === v); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else { const r = G.room.indexOf(c); G.room[r] = null; V.slots[r] = null; }
  G.weapon = c; G.stack = []; V.wcard = c; V.wstack = []; };
window.__play = (i, useW) => play(i, useW);
window.__px = { Px, bake, BASE, R, mk, cardTex, spr, POT }; window.__hero = hero;
window.__pick = i => pick(i);
window.__dbg = () => ({ busy, modal: !!modal, over: !!(G && G.over), won: !!(G && G.over && G.over.won), hp: G && G.hp, room: G && G.room.map(c => c ? c.s + c.v : null),
  deck: G && G.deck.length, tweens: tweens.length, parts: V.parts.length, fx: V.fx.length, flyers: V.flyers.length, env: { S: ENVS.S, C: ENVS.C },
  mus: { lvl: MUS.lvl, rest: MUS.rest, hero: MUS.hero }, canAvoid: canAvoid(), wv: G && G.weapon ? G.weapon.v : 0, heap: performance.memory ? performance.memory.usedJSHeapSize : 0 });
// consistency of what is drawn with the game state, checked whenever the game is idle
window.__check = () => { const bad = [];
  G.room.forEach((c, i) => { const sl = V.slots[i]; if (!!c !== !!(sl && sl.card)) bad.push('slot ' + (i) + ': game ' + (c ? c.s + c.v : '-') + ' view ' + (sl && sl.card ? sl.card.s + sl.card.v : '-'));
    else if (c && sl.card.id !== c.id) bad.push('slot ' + (i) + ': card id mismatch'); if (sl && !['idle', 'summon'].includes(sl.st)) bad.push('slot ' + (i) + ': state ' + (sl.st) + ' while idle'); });
  if (V.deckN !== G.deck.length) bad.push('deck count shown ' + (V.deckN) + ' vs ' + (G.deck.length));
  if ((V.wcard && V.wcard.id) !== (G.weapon && G.weapon.id)) bad.push('weapon shown differs');
  if (V.wstack.length !== G.stack.length) bad.push('weapon stack shown ' + (V.wstack.length) + ' vs ' + (G.stack.length));
  if (V.hp !== G.hp) bad.push('hp shown ' + (V.hp) + ' vs ' + (G.hp));
  if (G.hp > 20 || G.hp < -40) bad.push('hp out of range ' + (G.hp));
  const hasAce = s => G.room.some(c => c && c.s === s && c.v === 14);
  for (const s of ['S', 'C']) if (!hasAce(s) && ENVS[s] > .01 && !window['__envT' + s]) window['__envT' + s] = performance.now(); else if (hasAce(s) || ENVS[s] <= .01) window['__envT' + s] = 0;
  for (const s of ['S', 'C']) if (window['__envT' + s] && performance.now() - window['__envT' + s] > 3000) bad.push('boss domain ' + (s) + ' lingering without its ace');
  if (V.parts.length > 3000) bad.push('particles piling up: ' + (V.parts.length)); if (tweens.length > 50) bad.push('tweens piling up: ' + (tweens.length)); if (V.fx.length > 200) bad.push('fx piling up: ' + (V.fx.length));
  return bad; };
// frame-time monitor
window.__frames = { n: 0, slow: 0, worst: 0, last: 0 }; (function f(t) { const F = window.__frames; if (F.last) { const d = t - F.last; F.n++; if (d > 50) F.slow++; if (d > F.worst) F.worst = d; } F.last = t; requestAnimationFrame(f); })(0);
window.__cfg = AI_CFG; window.__fac = aiFactory;
window.__ev = s => eval(s);
window.__a = { AUTO, get G() { return G; }, setAuto, showOver };
`;
// optional arguments: another page to hook, and where to write the result
const h = fs.readFileSync(process.argv[2] || __dirname + '/../index.html', 'utf8'), OUT = process.argv[3] || __dirname + '/auto.html';
if (h.split(M).length !== 2) throw Error('boot marker missing');
if (h.split('let askTeach=1,').length !== 2) throw Error('teach marker missing');
// the tests start at the menu: the dark hall before it has a test of its own, tests/gate.js, on its own page
if (h.split('let gated=0,').length !== 2) throw Error('gate marker missing');
if (!process.argv[2]) fs.writeFileSync(__dirname + '/gate.html', h.replace(M, () => HOOKS + M).replace('let askTeach=1,', 'let askTeach=0,'));
// nor are they asked whether they want the tutorial: tests/tutorial.js does that
fs.writeFileSync(OUT, h.replace(M, () => HOOKS + M).replace('let gated=0,', 'let gated=1,').replace('let askTeach=1,', 'let askTeach=/teach/.test(location.hash)?1:0,'));
console.log('tests/auto.html written');
