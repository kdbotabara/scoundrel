// Builds tests/auto.html: the game plus a hook that exposes the auto driver and engine to the browser tests.
const fs=require('fs'),M='/* ================= boot ================= */';
const h=fs.readFileSync(__dirname+'/../index.html','utf8');if(h.split(M).length!==2)throw Error('boot marker missing');
fs.writeFileSync(__dirname+'/auto.html',h.replace(M,'window.__V=()=>V;window.__cfg=AI_CFG;window.__fac=aiFactory;window.__a={AUTO,get G(){return G},setAuto,showOver};\n'+M));console.log('tests/auto.html written');
