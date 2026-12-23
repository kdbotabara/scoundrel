// Builds the test copy: the game in index.html plus the debug panel, with a save of its own.
//   node debug/build.js [output] [game]     default: debug/test-copy.html from index.html
// The debug code is only ever added here. index.html must never contain it.
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f);
let h = fs.readFileSync(process.argv[3] || at('../index.html'), 'utf8');
if (/__D\b|sdtest\./.test(h)) throw Error('index.html contains debug code');
const R = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw Error(`expected one match, found ${n}: ${a.slice(0, 60)}`); h = h.split(a).join(b); };
h = h.split("'scoundrel.").join("'sdtest."); // own save, best score and settings: the test copy cannot reach the real game's
if (h.includes('scoundrel.game')) throw Error('a save key was missed');
R('let G,hist=[],busy=false,', 'const __D={rate:1,step:0,god:0};let G,hist=[],busy=false,');
R('LASTF=now;T=now-LAG;requestAnimationFrame(frame);', 'LAG+=Math.max(0,now-LASTF)*(1-__D.rate);if(__D.step){LAG-=__D.step;__D.step=0}LASTF=now;T=now-LAG;requestAnimationFrame(frame);');
R('  G.last=c;G.room[i]=null;G.taken++;', '  if(__D.god&&G.hp<1)G.hp=1;\n  G.last=c;G.room[i]=null;G.taken++;');
R('const weight=i=>', 'const weight=i=>S.solo!=null&&i!==S.solo?0:weight_(i),weight_=i=>'); // listen to one layer alone
R('</style>', fs.readFileSync(at('debug.css'), 'utf8') + '</style>');
const boot = '/* ================= boot ================= */';
R(boot, fs.readFileSync(at('debug.js'), 'utf8') + '\n' + boot);
h = h.replace(/<title>[^<]*<\/title>/, '<title>Scoundrel test copy</title>');
const out = process.argv[2] || at('test-copy.html');
fs.writeFileSync(out, h); console.log(out + ' written');
