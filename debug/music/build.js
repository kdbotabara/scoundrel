// Builds the Scoundrel music tester: a listening page that plays the game's own music code.
//   node debug/music/build.js <output folder> [build under discussion]
// "In the game" always comes from index.html. "New" comes from the build under discussion; without one, the page has no version switch.
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), out = process.argv[2];
if (!out) throw Error('usage: node debug/music/build.js <output folder> [build under discussion]');
const swap = (s, a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw Error(`expected ${n}, found ${k}: ${a}`); return s.split(a).join(b); };
const MUTE = 'const weight=i=>S.off&&S.off.includes(i)?0:weight_(i),weight_=i=>';
function engine(file, name) {
  const h = fs.readFileSync(file, 'utf8'), a = h.indexOf('const HISS='), b = h.indexOf('const MUS={');
  if (a < 0 || b < a) throw Error('music code not found in ' + file);
  let s = h.slice(a, b); const own = s;
  s = swap(s, 'const weight=i=>', MUTE);                              // any layer can be muted
  // and muting is quick
  s = s.includes('const pace=(') ? swap(s, 'const pace=(w,sc,cut)=>', 'const pace=(w,sc,cut)=>S.fast?.05:') : swap(s, 'w?(sc?.06:.4):(sc?.35:1)', 'S.fast?.05:w?(sc?.06:.4):(sc?.35:1)', 2);
  s = swap(s, 'return{sched,set,', 'return{weight,sched,set,');
  return { own, js: `// taken from the game by debug/music/build.js\n(window.ENG??={}).${name}=(()=>{\n${s}\nreturn{makeMusic,musicTable,opts:typeof MUSIC_OPTS==='undefined'?[]:MUSIC_OPTS,layers:typeof MUSIC_LAYERS==='undefined'?null:MUSIC_LAYERS}})();\n` };
}
const game = engine(at('../../index.html'), 'game'), next = process.argv[3] ? engine(process.argv[3], 'next') : null, two = next && next.own !== game.own;
// the weapon drafts were written on an older engine; here it plays its weapon layers and nothing else
let d = fs.readFileSync(at('drafts.js'), 'utf8'); d = swap(d, 'const weight=i=>', 'const weight=i=>i<7||i>10?0:weight_(i),weight_=i=>');
fs.mkdirSync(out, { recursive: true });
const put = (f, s) => fs.writeFileSync(path.join(out, f), s);
put('game.js', game.js); put('next.js', two ? next.js : '// no build under discussion\n'); put('drafts.js', d);
put('index.html', fs.readFileSync(at('page.html'), 'utf8'));
for (const f of fs.readdirSync(at('pics'))) fs.copyFileSync(at('pics/' + f), path.join(out, f));
console.log(out + ' written, ' + (two ? 'with a new version to compare' : 'one version'));
