// Builds tests/auto.html: the game plus hooks that expose its state to the browser tests.
//   __a      auto driver, game state, setAuto, showOver
//   __V      view state (hero position, slots)
//   __stage  put given cards on the table, e.g. __stage(['S14', 'D5', null, 'C14'])
//   __deal   deal given cards into the room with the real summon sequences
//   __equip  equip the diamond weapon of that value; __play(i, useW) runs a real move
//   __env    boss-domain state
//   __cfg, __fac  engine config and factory (for timing the AI)
const fs = require('fs'), M = '/* ================= boot ================= */';
const HOOKS = `
window.__V = () => V;
window.__stage = keys => keys.forEach((k, i) => {
  if (!k) { G.room[i] = null; V.slots[i] = null; return; }
  const c = [...G.deck, ...G.room.filter(Boolean)].find(c => c.s + c.v === k); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else G.room[G.room.indexOf(c)] = null;
  const old = G.room[i]; if (old) G.deck.push(old);
  G.room[i] = c; V.slots[i] = { card: c, st: 'idle', t0: T };
});
window.__deal = async keys => { busy = true; keys.forEach((k, i) => { const c = [...G.deck, ...G.room.filter(Boolean)].find(c => c.s + c.v === k); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else G.room[G.room.indexOf(c)] = null; const old = G.room[i]; if (old) G.deck.push(old); G.room[i] = c; V.slots[i] = null; });
  await dealNew(); busy = false; };
window.__env = () => ({ S: ENVS.S, C: ENVS.C, tcol: V.tcol, left: envTorch(22), right: envTorch(234) });
window.__equip = v => { const c = G.deck.find(c => c.s === 'D' && c.v === v) || G.room.find(c => c && c.s === 'D' && c.v === v); if (!c) return;
  const j = G.deck.indexOf(c); if (j >= 0) G.deck.splice(j, 1); else { const r = G.room.indexOf(c); G.room[r] = null; V.slots[r] = null; }
  G.weapon = c; G.stack = []; V.wcard = c; V.wstack = []; };
window.__play = (i, useW) => play(i, useW);
window.__cfg = AI_CFG; window.__fac = aiFactory;
window.__a = { AUTO, get G() { return G; }, setAuto, showOver };
`;
const h = fs.readFileSync(__dirname + '/../index.html', 'utf8');
if (h.split(M).length !== 2) throw Error('boot marker missing');
fs.writeFileSync(__dirname + '/auto.html', h.replace(M, HOOKS + M));
console.log('tests/auto.html written');
