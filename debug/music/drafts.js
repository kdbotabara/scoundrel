/* Scoundrel music, second version: the same theme and the same idea (one clock, layers that fade in and out),
   with real instruments built from chip waves, a stone hall around them, a 32-bar form and a voice for each suit. */
function makeMusic2(AC,out){
const BPM=116,STEP=60/BPM/4,hz=m=>440*2**((m-69)/12),rnd=(a,b)=>a+Math.random()*(b-a);
const NAMES=['Pad','Harp arpeggio','Bass','Drums','Theme','Boss drive','Ace','Wind katana','Storm hammer','Phoenix glaive','Holy sword','Breather','Legion','Abyss','Menu','Victory','Defeat','Storm of cards'],N=NAMES.length;
// ---- form: A A2 B C, eight bars each
const cA=[[57,60,64],[53,57,60],[55,59,62],[52,56,59],[57,60,64],[53,57,60],[50,53,57],[52,56,59]],
 cB=[[53,57,60],[55,59,62],[48,52,55],[57,60,64],[50,53,57],[57,60,64],[58,62,65],[52,56,59]],
 cC=[[57,60,64],[52,56,59],[55,60,64],[50,54,57],[53,57,60],[52,55,60],[50,53,57],[52,56,59]];
const CH=[...cA,...cA,...cB,...cC],BR=[...cA.map(c=>c[0]-12),...cA.map(c=>c[0]-12),41,43,36,45,38,45,46,40,45,44,43,42,41,40,38,40];
const mA=[[[0,76,4],[4,74,2],[6,72,2],[8,71,2],[10,72,2],[12,69,4]],[[0,69,2],[2,72,2],[4,77,4],[8,76,4],[12,72,4]],[[0,74,4],[4,71,2],[6,67,2],[8,74,2],[10,79,2],[12,77,2],[14,74,2]],[[0,76,6],[6,68,2],[8,71,4],[12,76,4]],
  [[0,81,4],[4,79,2],[6,76,2],[8,72,4],[12,76,2],[14,81,2]],[[0,77,4],[4,76,2],[6,72,2],[8,69,4],[12,72,4]],[[0,74,2],[2,77,2],[4,81,4],[8,79,2],[10,77,2],[12,76,2],[14,74,2]],[[0,71,4],[4,68,4],[8,76,8]]],
 mA2=[[[0,76,3],[3,77,1],[4,76,1],[5,74,1],[6,72,2],[8,71,2],[10,72,1],[11,71,1],[12,69,4]],mA[1],[[0,74,4],[4,71,2],[6,67,2],[8,74,1],[9,76,1],[10,79,2],[12,77,2],[14,74,2]],[[0,76,6],[6,80,2],[8,83,4],[12,80,2],[14,76,2]],
  [[0,81,3],[3,83,1],[4,84,2],[6,83,2],[8,81,4],[12,76,4]],[[0,77,3],[3,79,1],[4,77,2],[6,76,2],[8,72,4],[12,69,4]],mA[6],[[0,71,2],[2,74,2],[4,80,4],[8,76,6]]],
 mB=[[[0,77,6],[6,76,2],[8,77,4],[12,81,4]],[[0,79,6],[6,77,2],[8,74,8]],[[0,76,6],[6,74,2],[8,76,4],[12,79,4]],[[0,76,4],[4,72,4],[8,69,8]],[[0,74,4],[4,77,4],[8,81,6],[14,79,2]],[[0,76,6],[6,77,2],[8,76,4],[12,72,4]],[[0,74,4],[4,77,4],[8,82,6],[14,81,2]],[[0,80,8],[8,83,4],[12,80,2],[14,76,2]]],
 mC=[[[0,69,4],[4,72,4],[8,76,8]],[[0,76,4],[4,74,2],[6,71,2],[8,68,8]],[[0,67,4],[4,72,4],[8,76,6],[14,74,2]],[[0,74,4],[4,78,4],[8,81,8]],[[0,81,4],[4,79,2],[6,77,2],[8,72,8]],[[0,76,4],[4,79,4],[8,84,6],[14,83,2]],[[0,81,4],[4,77,4],[8,74,4],[12,77,4]],[[0,76,4],[4,80,4],[8,83,8]]];
const ML=[...mA,...mA2,...mB,...mC];
// ---- the desk: every layer has a fader, a dry path and a send to the hall
const master=AC.createGain();master.gain.value=.6;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=32;const comp=AC.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=3;comp.attack.value=.012;comp.release.value=.2;
const lim=AC.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.09;const trim=AC.createGain();trim.gain.value=.88;const lo=AC.createBiquadFilter(),hi=AC.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=120;lo.gain.value=-3;hi.type='highshelf';hi.frequency.value=1100;hi.gain.value=5;master.connect(hp).connect(lo).connect(hi).connect(comp).connect(lim).connect(trim).connect(out);
const NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const hall=AC.createConvolver();{const len=Math.floor(AC.sampleRate*1.8),b=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const q=i/len,k=.12+.6*Math.pow(1-q,2.5);lp+=((Math.random()*2-1)-lp)*k;d[i]=i<AC.sampleRate*.012?0:lp*Math.pow(1-q,3.2)}
  for(const[ms,a]of c?[[19,.5],[37,.35],[61,.25]]:[[23,.5],[41,.32],[53,.28]])d[Math.floor(AC.sampleRate*ms/1000)]+=a}hall.buffer=b}
const hallHP=AC.createBiquadFilter();hallHP.type='highpass';hallHP.frequency.value=220;const hallG=AC.createGain();hallG.gain.value=.9;hall.connect(hallHP).connect(hallG).connect(master);
// echo in dotted eighths, bouncing side to side
const eIn=AC.createGain(),dl=AC.createDelay(1),dr=AC.createDelay(1),fb=AC.createGain(),eF=AC.createBiquadFilter(),pl=AC.createStereoPanner(),pr=AC.createStereoPanner();dl.delayTime.value=STEP*3;dr.delayTime.value=STEP*3;fb.gain.value=.34;eF.type='lowpass';eF.frequency.value=2600;pl.pan.value=-.7;pr.pan.value=.7;
eIn.connect(eF).connect(dl);dl.connect(pl).connect(master);dl.connect(dr);dr.connect(pr).connect(master);dr.connect(fb).connect(dl);
const SEND=[.3,.32,.05,.16,.24,.12,.42,.25,.38,.3,.55,.5,.28,.5,.6,.42,.7,.5],ECHO=[0,.16,0,0,.2,0,0,0,.12,0,.14,.16,0,.12,.2,.1,.14,0];
const FAD=[1.2,3.9,1.2,1.05,1.9,1.15,1,2,1.15,1.9,1.9,1.6,3.1,2.4,1.55,1.5,1.35,1.15];
const L=[];for(let i=0;i<N;i++){const f=AC.createGain(),F=AC.createGain();f.gain.value=0;F.gain.value=FAD[i];f.connect(F);F.connect(master);const s=AC.createGain();s.gain.value=SEND[i];F.connect(s).connect(hall);if(ECHO[i]){const e=AC.createGain();e.gain.value=ECHO[i];F.connect(e).connect(eIn)}L.push({f})}
// a choir is saws sung through two vowels
const choirs={};function choir(i){if(choirs[i])return choirs[i];const inp=AC.createGain();for(const[f,q,a]of[[640,4,1],[1080,6,.6],[2600,7,.22]]){const b=AC.createBiquadFilter(),k=AC.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;k.gain.value=a*2.1;inp.connect(b).connect(k).connect(L[i].f)}const body=AC.createBiquadFilter(),bg=AC.createGain();body.type='lowpass';body.frequency.value=420;bg.gain.value=.5;inp.connect(body).connect(bg).connect(L[i].f);return choirs[i]=inp}
const pulse=d=>{const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){re[k]=2/(k*Math.PI)*Math.sin(2*Math.PI*k*d);im[k]=2/(k*Math.PI)*(1-Math.cos(2*Math.PI*k*d))}return AC.createPeriodicWave(re,im)};
const W={p25:pulse(.25),p12:pulse(.125),flute:AC.createPeriodicWave(new Float32Array([0,0,0,0,0]),new Float32Array([0,1,.18,.07,.02]))};
// ---- one voice
function v(i,m,t,dur,wave,vol,o={}){const os=AC.createOscillator(),g=AC.createGain(),f=hz(m);g.gain.value=0;if(W[wave])os.setPeriodicWave(W[wave]);else os.type=wave;
  os.frequency.setValueAtTime(o.from?hz(o.from):f,t);if(o.from)os.frequency.exponentialRampToValueAtTime(f,t+(o.gl||.06));if(o.to)os.frequency.exponentialRampToValueAtTime(hz(o.to),t+dur);if(o.det)os.detune.value=o.det;
  if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vr||5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(o.vib,t+Math.min(dur,.45));if(os.detune.automationRate)os.detune.automationRate='k-rate';l.connect(lg).connect(os.detune);l.start(t);l.stop(t+dur+.1)}
  const a=o.a??.004,r=o.r??.05;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);
  if(o.pluck){g.gain.setTargetAtTime(0,t+a,o.pluck)}else{if(o.s!=null)g.gain.setTargetAtTime(vol*o.s,t+a,o.d||.08);g.gain.setTargetAtTime(0,Math.max(t+a,t+dur-r),r/3)}
  let n=os.connect(g);if(o.lp){const b=AC.createBiquadFilter();b.type='lowpass';b.Q.value=o.q||.8;b.frequency.automationRate='k-rate';if(o.lpa){b.frequency.setValueAtTime(o.lpa,t);b.frequency.linearRampToValueAtTime(o.lp,t+(o.lpt||.06))}else b.frequency.setValueAtTime(o.lp,t);if(o.lpd)b.frequency.setTargetAtTime(o.lpd,t+(o.lpa?o.lpt||.06:.005),o.lpk||.12);n=n.connect(b)}
  if(o.pan){const p=AC.createStereoPanner();p.pan.value=o.pan;n=n.connect(p)}n.connect(o.in||L[i].f);const end=t+(o.pluck?Math.min(dur,o.pluck*7):dur)+.12;os.start(t);os.stop(end)}
function nz(i,t,dur,f,vol,type='highpass',q=.8,pan=0){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;g.gain.value=0;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let n=s.connect(b).connect(g);if(pan){const p=AC.createStereoPanner();p.pan.value=pan;n=n.connect(p)}n.connect(L[i].f);s.start(t,Math.random()*1.5);s.stop(t+dur+.02)}
// ---- the band
const B={
 strings(i,m,t,dur,vol,o={}){for(const d of[-7,6])v(i,m,t,dur+.5,'sawtooth',vol,{det:d,a:o.a??.35,r:.7,lp:o.lp||900,lpa:(o.lp||900)*.5,lpt:dur*.5,pan:d<0?-.8:.8})},
 sing(i,m,t,dur,vol){for(const d of[-9,8])v(i,m,t,dur+.4,'sawtooth',vol,{det:d,a:.4,r:.7,vib:9,vr:4.6+rnd(0,.8),pan:d<0?-.7:.7,in:choir(i)})},
 harp(i,m,t,vol,pan=0){v(i,m,t,1.6,'triangle',vol,{pluck:.26,pan});v(i,m+12,t,.6,'sine',vol*.3,{pluck:.09,pan});nz(i,t,.012,3200,vol*.35,'bandpass',1.5,pan)},
 box(i,m,t,vol,pan=0){v(i,m,t,2.4,'sine',vol,{pluck:.5,pan});v(i,m+19,t,1,'sine',vol*.22,{pluck:.14,pan});v(i,m+28,t,.3,'sine',vol*.1,{pluck:.04,pan})},
 flute(i,m,t,dur,vol,o={}){v(i,m,t,dur,'flute',vol,{a:.05,r:.12,vib:dur>.4?13:0,vr:5,from:o.from,gl:.05,pan:o.pan||0});nz(i,t,.09,2400,vol*.22,'bandpass',1.2,o.pan||0)},
 brass(i,m,t,dur,vol,pan=0){for(const d of[-6,7])v(i,m,t,dur,'sawtooth',vol,{det:d,a:.025,s:.75,d:.12,r:.12,lpa:500,lp:2600,lpt:.07,lpd:1500,vib:dur>.5?8:0,pan:Math.max(-1,Math.min(1,pan+(d<0?-.25:.25)))})},
 kick(i,t,vol){const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+.03,.06);o.connect(g).connect(L[i].f);o.start(t);o.stop(t+.4);nz(i,t,.012,2500,vol*.28,'bandpass',.7)},
 snare(i,t,vol,pan=0){nz(i,t,.16,1700,vol*.75,'bandpass',.6,pan);nz(i,t,.09,5200,vol*.35,'highpass',.7,pan);v(i,55,t,.12,'triangle',vol*.55,{to:46,pluck:.035,pan})},
 hat(i,t,vol,open=0,pan=.25){nz(i,t,open?.22:.04,8200,vol,'highpass',.8,pan)},
 tom(i,t,m,vol,pan=0){v(i,m+5,t,.35,'sine',vol,{to:m-3,pluck:.085,pan});nz(i,t,.04,900,vol*.3,'lowpass',.7,pan)},
 timp(i,t,m,vol){v(i,m,t,1.4,'sine',vol,{from:m+5,gl:.05,pluck:.24});v(i,m+7.02,t,.7,'sine',vol*.25,{pluck:.12});nz(i,t,.07,420,vol*.5,'lowpass')},
 crash(i,t,vol,dur=1.8){nz(i,t,dur,4200,vol,'highpass',.5,-.25);nz(i,t,dur*.8,6800,vol*.7,'highpass',.5,.3)},
 swell(i,t,dur,vol){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;g.gain.value=0;b.type='highpass';b.frequency.setValueAtTime(1400,t);b.frequency.exponentialRampToValueAtTime(6200,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.03);s.connect(b).connect(g).connect(L[i].f);s.start(t);s.stop(t+dur+.06)},
 anvil(i,t,vol,pan=.3){for(const[f,a,k]of[[84.1,1,.12],[91.3,.6,.08],[97.7,.4,.05]])v(i,f,t,.8,'square',vol*a*.5,{pluck:k,pan})},
 bell(i,m,t,vol){for(const[d,a,k]of[[0,1,.9],[12.1,.5,.5],[15.2,.35,.35],[19.4,.2,.2],[24.3,.12,.12]])v(i,m+d,t,5,'sine',vol*a,{pluck:k})}
};
const near=(ch,m,dir)=>{let b=null;for(const n of ch)for(let k=-2;k<5;k++){const c=n+12*k;if(dir>0?c>=m+3&&(b===null||c<b):c<=m-3&&(b===null||c>b))b=c}return b};
const S={lvl:0,hero:0,rest:false,suit:'S',scene:'room',from:0};const live=new Array(N).fill(false);
// how loud each layer should be: each suit follows its own strongest monster, and a weapon drops to a hint during the breather
const role=k=>S.roles?S.roles[k]:S.suit===k?'lead':'',tier=k=>S.lvl?(S.tiers?S.tiers[k]:role(k)?S.lvl:0):0,TIER=[0,.7,.76,.84,.93,1,1];
const weight=i=>S.scene==='room'?(i<=6?+(i<=S.lvl):i<=10?(S.hero===i-6?(S.rest?.4:1)*(S.force??1):0):i===11?+S.rest:i===12?TIER[tier('S')]:i===13?TIER[tier('C')]:0):+(S.scene==='menu'?i===14:S.scene==='win'?i===15:S.scene==='lose'?i===16:S.scene==='storm'?i===17:false);
const onNow=i=>weight(i)>0;
const acc=[1,.5,.72,.55,.9,.5,.75,.6]; // how hard each eighth is struck
function room(s,t){const bar=s>>4,st=s&15,sec=bar>>3,b8=bar&7,ch=CH[bar],bass=BR[bar],on=i=>live[i],hum=()=>t+rnd(0,.006),who=voice(bar),mel=who==='C'?dark[bar]:ML[bar],lift=sec===2;
  if(on(0)&&st===0){ch.forEach((n,k)=>B.strings(0,n+(k===0&&lift?12:0),t,STEP*16,.034,{lp:lift?1900:1500}));v(0,bass-12<33?bass:bass-12,t,STEP*16+.4,'sine',.07,{a:.25,r:.5});if(b8===0)B.box(0,ch[2]+24,t,.014,.4)}
  if(on(1)&&st%2===0){const P=[[0,1,2,1,3,1,2,1],[0,2,1,2,3,2,1,2],[0,1,2,3,4,3,2,1],[2,1,0,1,2,3,2,1]][sec],Q=[ch[0],ch[1],ch[2],ch[0]+12,ch[1]+12],n=Q[P[st>>1]]+12,e=st>>1;v(1,n,hum(),.6,'p12',.05*acc[e],{pluck:.11,lp:3800,lpd:1100,lpk:.09,pan:e%2?.65:-.65});if(st===0)B.harp(1,n+12,t,.012,-.2)}
  if(on(2)&&who==='S')march(b8,st,t,bass);else if(on(2)){const pat=b8===7?[1,0,0,1,0,0,1,0,1,0,1,0,1,0,1,0]:sec===3?[1,0,0,0,1,0,1,0,1,0,0,0,1,0,1,1]:[1,0,0,1,0,0,1,0,1,0,0,1,0,1,1,0];if(pat[st]){const n=bass+(b8===7&&st>=10?[7,0,8,0,11,0][st-10]||0:(st===6||st===14)?7:0),h=st%8===0?1:.82;v(2,n,t,STEP*1.7,'triangle',.17*h,{r:.03});v(2,n,t,STEP*1.3,'p25',.05*h,{lp:1300,lpd:260,lpk:.07,r:.03})}}
  if(on(3)){const fill=b8===7&&st>=12;if(st===0||st===8||(st===10&&bar%2)||(st===7&&sec===2))B.kick(3,t,.34);if((st===4||st===12)&&!fill)B.snare(3,t,.15);if((st===7||st===15)&&bar%2)B.snare(3,t,.035,-.2);if(fill)B.snare(3,t,.07+(st-12)*.028,(st-13.5)*.15);if(st%2===0)B.hat(3,hum(),st%4===2?.06:.028,st===14&&bar%4===1);else if(sec>=2)B.hat(3,hum(),.012,0,-.3);if(st===0&&b8===0)B.crash(3,t,.035)}
  if(on(4)&&who==='S')proud(bar,st,t,ch,mel);else if(on(4)&&who==='C')reed(st,t,ch,mel);else if(on(4))for(const[a,m,len]of mel)if(a===st){const d=STEP*len*.94;for(const q of[-5,6])v(4,m,t,d,'p25',.026,{det:q,s:.7,d:.12,r:.07,vib:len>=4?14:0,lp:4200,lpd:2400,lpk:.2,pan:q<0?-.3:.3});v(4,m-12,t,d,'triangle',.05,{r:.06});
    if(sec===1||sec===3){const h=near(ch,m,-1);if(h&&len>=2)v(4,h,t,d,'p12',.017,{s:.7,r:.07,lp:3000,pan:-.4})}if(sec===2&&len>=4)B.strings(4,m+(m<76?12:0),t,d,.0045,{a:.08,lp:2600})}
  if(on(5)){B.hat(5,hum(),st%4===0?.05:st%2?.022:.035,0,-.3);v(5,bass+(st%4===2?12:0),t,STEP*.8,'sawtooth',.052*(st%4===0?1:.78),{lp:2200,lpd:500,lpk:.05,r:.02});v(5,bass+7,t,STEP*.7,'sawtooth',.014,{lp:1700,lpd:500,lpk:.05,pan:.35,r:.02});if(st%4===0)B.kick(5,t,.17);
    if(st%2)v(5,ch[(st>>1)%3]+24,t,.3,'p12',.022,{pluck:.06,pan:st%4===1?.55:-.55});if(st===0&&bar%4===0)B.crash(5,t,.055);if(bar%4===3&&st>=12)B.tom(5,t,[50,47,43,38][st-12],.24,[-.4,-.1,.2,.5][st-12])}
  // the suit of the strongest monster. Legion: drilled, in step, iron. Abyss: nothing lands where it should
  if(on(12)){const k=1,lv=tier('S')||1;if([0,3,4,8,11,12,14].includes(st))B.snare(12,t,(st%4===0?.068:.035)*k,.3);{if(lv>=2&&(st===0||st===8))for(const n of[bass,bass+7])B.brass(12,n,t,STEP*1.6,.02*k,-.3);if(lv>=2&&st===6)B.brass(12,bass+12,t,STEP*1.2,.013*k,-.3);
    if(lv>=3&&st===12&&bar%2)B.anvil(12,t,.03*k);if(lv>=4&&st===0&&bar%2===0)B.anvil(12,t,.028);if(lv>=5&&st===0){B.sing(12,bass+12,t,STEP*7,.02);B.sing(12,bass+19,t,STEP*7,.014)}}}
  if(on(13)){const k=1,lv=tier('C')||1,x=s%96;if(x%5===0&&s%3!==1)v(13,ch[(s*7)%3]+[12,13,18][(s*5)%3],hum(),.7,'triangle',.036*k,{pluck:.12,from:ch[0]+18,gl:.09,pan:Math.sin(s)*.8});{
    if(st===4&&bar%2===0)v(13,bass+18,t,STEP*11,'sawtooth',.013*k,{a:.7,r:.5,to:bass+17,lp:800,vib:30,vr:2.7,pan:-.5});if(st===10&&bar%2)v(13,bass+13,t,STEP*8,'sawtooth',.012*k,{a:.5,r:.5,to:bass+12,lp:900,vib:26,vr:3.4,pan:.5});
    if(S.lvl>=2&&st===13)B.swell(13,t,STEP*3,.03*k);if(S.lvl>=3&&(st===0||st===3))B.tom(13,t,33,.07*k,-.2);if(S.lvl>=4&&s%7===0)nz(13,t,.09,500+(s*137)%1800,.05,'bandpass',9,Math.cos(s*2)*.8);if(S.lvl>=5&&st===0)for(const n of[bass+12,bass+13,bass+18])B.sing(13,n,t,STEP*14,.009)}}
  for(let i=7;i<11;i++)if(on(i))arm(i,bar,st,t,ch,bass,mel);
  if(on(11))rest(b8,st,t,ch,bass,mel);
  if(on(6)){if(st===0){ch.forEach(n=>B.sing(6,n+12,t,STEP*16,.02));B.sing(6,ch[0],t,STEP*16,.02)}if(st===0||st===6||st===12){const len=STEP*(st===12?3.5:2.5);[...ch,bass].forEach((n,k)=>B.brass(6,n,t,len,.017,[-.4,.1,.4,0][k]));B.timp(6,t,bass<41?bass+12:bass,.34)}
    if(bar%4===3&&st>=8)B.timp(6,t,(bass<41?bass+12:bass)+(st>=12?[0,0,3,7][st-12]:0),.06+(st-8)*.028);if(bar%4===3&&st===8)B.swell(6,t,STEP*8,.1);if(bar%4===0&&st===0)B.crash(6,t,.07,2.4);
    for(const[a,m,len]of mel)if(a===st){const h=near(ch,m,1);v(6,h,t,STEP*len*.95,'p25',.017,{vib:len>=4?12:0,r:.06,lp:3500,pan:.35});v(6,m+12,t,STEP*len*.95,'p12',.012,{vib:len>=4?12:0,r:.06,pan:-.35})}}}
// with S.deep the leading suit also takes over the theme and the bass. Both Aces: they trade it every two bars
const voice=bar=>{if(!S.deep||!S.lvl)return'';const a=role('S')==='lead',b=role('C')==='lead';return a&&b?(bar>>1&1?'C':'S'):a?'S':b?'C':''};
// Legion: the bass marches on the four beats, the theme is bold brass in a clipped dotted rhythm with a second line in step
function march(b8,st,t,bass){const walk=b8===7&&st>=8,hit=walk?st%2===0:st%4===0||(b8%2&&st===14);if(!hit)return;const n=bass+(walk?[0,7,8,11][(st-8)/2]:st===8?7:0),h=st%8===0?1:.86;v(2,n,t,STEP*1.5,'triangle',.185*h,{r:.03});v(2,n,t,STEP*1.2,'p25',.06*h,{lp:1500,lpd:300,lpk:.06,r:.02});B.brass(2,n+12,t,STEP*1.2,.0075*h,0)}
function proud(bar,st,t,ch,mel){for(const[a,m,len]of mel){const parts=len>=8?[[0,3],[3,1],[4,len-4]]:len>=4?[[0,3],[3,len-3]]:[[0,len]];for(const[o,l]of parts)if(a+o===st){const d=STEP*l*(l<=2?.72:.9),k=o===3?.8:1;B.brass(4,m,t,d,.025*k,-.1);B.brass(4,m-12,t,d,.028*k,.15);v(4,m-12,t,d,'triangle',.045*k,{r:.05});v(4,m,t,d,'p25',.026*k,{s:.7,r:.04,lp:3800});if(len>=2){const h=near(ch,m,-1);if(h)B.brass(4,h,t,d,.013*k,.45)}}}}
// Abyss: the same tune in a darker scale (D and G lean up to D sharp and G sharp where the harmony is minor), with the second and
// fourth beats pushed early and every other phrase falling to a lower note. Nothing bends: a hollow reed plays it straight
const PUSH=[0,,2,,3,,6,,8,,10,,11,,14],dark=ML.map((b,bar)=>{const ch=CH[bar],pc=ch.map(n=>n%12),minor=(pc[0]===9&&pc.includes(0)&&pc.includes(4))||(pc[0]===2&&pc.includes(5)),
  ev=b.filter(e=>PUSH[e[0]]!=null).map(([a,m])=>[PUSH[a],minor&&!pc.includes(m%12)&&(m%12===2||m%12===7)?m+1:m]),end=b[b.length-1][0]+b[b.length-1][2];
  if(bar%4===1&&ev.length>1){const l=ev[ev.length-1],k=[...ch.flatMap(n=>[n,n+12,n+24])].filter(n=>n<l[1]).sort((x,y)=>y-x)[0];if(l[1]-k<=5)l[1]=k}
  return ev.map(([a,m],i)=>[a,m,(i+1<ev.length?ev[i+1][0]:end)-a])});
function reed(st,t,ch,mel){for(const[a,m,len]of mel)if(a===st){const d=STEP*len*.93,o={a:.03,r:.09,vib:len>=4?9:0,vr:4.6};v(4,m,t,d,'square',.034,{...o,s:.85,lp:2300,lpd:1500,lpk:.25,pan:-.1});v(4,m,t,d,'p12',.016,{...o,det:4,lp:3400,pan:.25});v(4,m-12,t,d,'triangle',.052,{...o,vib:0});nz(4,t,.06,2100,.012,'bandpass',1.4);
  if(len>=3){const h=near(ch,m-12,-1);if(h)v(4,h,t,d,'square',.009,{...o,lp:1200,pan:-.5})}}}
// A strong weapon lifts the whole arrangement: a groove of its own, a rising call ("da da-da DAAA") every other bar that lands on the next
// downbeat, and the theme sung in harmony. Each weapon plays alone, never stacked
const CLIMB=[];CH.forEach((ch,b)=>{const all=ch.flatMap(n=>[n,n+12,n+24]).sort((x,y)=>x-y),p=b%4?CLIMB[b-1]:63;CLIMB.push(all.find(n=>n>p)||p)});
const ARMK=[.8,.62,.74,.88,1,1.12,1.25],CALL={8:[0,1.8],10:[1,.9],11:[1,.9],12:[2,4.6]};
function call(bar,st,ch){const c=bar%2&&CALL[st];if(!c)return null;const all=ch.flatMap(n=>[n,n+12,n+24]).sort((x,y)=>x-y),i=all.findIndex(n=>n>=CLIMB[bar]);return[all[Math.min(i+c[0],all.length-1)],STEP*c[1]]}
// A B C E F, with the chord's own notes added and notes that would rub against one left out
const JP=[9,11,0,4,5],KOTO=CH.map(ch=>{const pc=ch.map(n=>n%12),o=[];for(let n=64;n<92;n++)if(pc.includes(n%12)||(JP.includes(n%12)&&!pc.includes((n+11)%12)&&(n%12===11||n%12===4||!pc.includes((n+1)%12))))o.push(n);return o}),above=m=>{let n=m+1;while(!JP.includes(n%12))n++;return n};
const bake=f=>{const n=AC.sampleRate*9|0,b=AC.createBuffer(2,n,AC.sampleRate);f(b.getChannelData(0),b.getChannelData(1),n,AC.sampleRate);return b};
// thunder that never quite stops: deep noise whose loudness rolls up and down in uneven lumps, wandering between the speakers
const ROLL=bake((l,r,n,sr)=>{const ka=1-Math.exp(-6.283*150/sr),kb=1-Math.exp(-6.283*48/sr),kc=1-Math.exp(-6.283*430/sr);let a=0,b=0,c=0,d=0,e=.3,to=.6,p=0,pt=0,sp=.00006;for(let i=0;i<n;i++){if(i%(sr*.32|0)===0){to=Math.random()<.3?.95+Math.random()*.4:.15+Math.random()*.5;sp=(to>e?5:1.8)/sr;pt=(Math.random()-.5)*.9}e+=(to-e)*sp;p+=(pt-p)*1.2/sr;
  const x=Math.random()*2-1;a+=(x-a)*ka;b+=(a-b)*ka;c+=(b-c)*kb;d+=(x-d)*kc;const y=((b-c*.6)*5+(d-b)*.32*e)*e;l[i]=y*(1-p);r[i]=y*(1+p)}});
// a wood fire: a low flutter of flame, and now and then a snap with the ring of split wood in it, some trailing a few small ticks
const FIRE=bake((l,r,n,sr)=>{const ka=1-Math.exp(-6.283*330/sr),kb=1-Math.exp(-6.283*70/sr);let a=0,b=0,c=0,e=.6,to=.6;for(let i=0;i<n;i++){if(i%(sr*.075|0)===0)to=.3+Math.random()*.75;e+=(to-e)*14/sr;const x=Math.random()*2-1;a+=(x-a)*ka;b+=(a-b)*ka;c+=(b-c)*kb;const y=(b-c)*1.15*e;l[i]=y;r[i]=y}
  const snap=(at,v,f,p)=>{const q=.0025+Math.random()*.006,m=sr*.05|0;let z=0;for(let i=0;i<m&&at+i<n;i++){const t=i/sr;z+=((Math.random()*2-1)-z)*.25;const y=v*(Math.sin(6.283*f*t)*Math.exp(-t/q)+.5*Math.sin(6.283*f*1.62*t)*Math.exp(-t/q*1.6)+z*1.6*Math.exp(-t/.0016));l[at+i]+=y*(1-p);r[at+i]+=y*(1+p)}};
  let t=.2;while(t<8.7){const big=Math.random()<.3,p=(Math.random()-.5)*1.1,at=t*sr|0;snap(at,big?.12+Math.random()*.08:.07+Math.random()*.1,big?520+Math.random()*700:900+Math.random()*1100,p);if(big)for(let j=0,o=0;j<2+Math.random()*4;j++){o+=.03+Math.random()*.09;snap((t+o)*sr|0,.05+Math.random()*.09,1000+Math.random()*1200,p)}t+=.09+Math.random()**2*.8}});
const ambEnd={};function bed(i,buf,t,vol){if(t<(ambEnd[i]||0)-1.2&&(ambEnd[i]||0)<t+9)return;const L0=6.5,a=AC.createBufferSource(),g=AC.createGain();a.buffer=buf;a.loop=true;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+1.2);g.gain.setValueAtTime(vol,t+L0-1.2);g.gain.linearRampToValueAtTime(0,t+L0);a.connect(g).connect(L[i].f);a.start(t,Math.random()*5);a.stop(t+L0+.05);ambEnd[i]=t+L0}
// thunder rolls in lumps, each softer than the last; the middle band is what a phone speaker can carry
function thunder(t,vol,crack=0){for(const[type,f,q,a,p]of[['lowpass',170,.7,1,-.25],['bandpass',420,.8,.5,.3]]){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),pn=AC.createStereoPanner();s.buffer=NB;s.loop=true;g.gain.value=0;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f*1.5,t);b.frequency.linearRampToValueAtTime(f*.6,t+4.5);pn.pan.value=p;
    let T=t,e=vol*a;g.gain.setValueAtTime(0,T);for(let j=0;j<6;j++){T+=.1+Math.random()*.25;g.gain.linearRampToValueAtTime(e*(.7+Math.random()*.5),T);T+=.25+Math.random()*.4;e*=.68;g.gain.linearRampToValueAtTime(e*.45,T)}g.gain.linearRampToValueAtTime(0,T+.8);s.connect(b).connect(g).connect(pn).connect(L[8].f);s.start(t,Math.random()*1.5);s.stop(T+.9)}if(crack)nz(8,t,.35,2300,crack,'bandpass',.6,.2)}
// a choir in a cathedral: basses and tenors hold the chord, altos and sopranos move on the half bar, a faint shimmer above
function chorus(m,t,d,vol,pan,a=.35){for(const q of[-13,-2,11])v(10,m,t+rnd(0,.05),d+.45,'sawtooth',vol*.8,{det:q,a:Math.min(a,d*.4),r:.55,vib:11,vr:4.5+rnd(0,1),pan:Math.max(-1,Math.min(1,pan+q*.025)),in:choir(10)})}
function halo(ch,n,t,vol,bar){const d=STEP*16;chorus(ch[0],t,d,vol*.9,-.45);chorus(ch[2],t,d,vol*.8,.45);chorus(ch[1]+12,t,d/2,vol*.8,.25);chorus(near(ch,ch[1]+12,bar%2?-1:1),t+d/2,d/2,vol*.8,.25);chorus(n+12,t,d*(bar%2?.5:1),vol,-.15);if(bar%2)chorus(near(ch,n+12,1),t+d/2,d/2,vol*1.05,-.15);
  for(const[m,p]of[[ch[0]+24,-.7],[ch[2]+24,.7]])for(const q of[-6,7])v(10,m,t+rnd(0,.2),d+.6,'sine',vol*.13,{a:1,r:1,det:q,vib:7,vr:3.6,pan:p})}
// wind: a breathy held note, a whistle (noise tuned to a pitch) and a gust that rises, peaks and dies while it crosses the room
function breath(m,t,d,vol,pan=0,a=.7){for(const q of[-7,6])v(7,m,t,d+.5,'flute',vol,{det:q,a:Math.min(a,d*.45),r:Math.min(.8,d*.5),pan:Math.max(-1,Math.min(1,pan+(q<0?-.2:.2)))});nz2(m,t,d+.3,vol*5,pan,9)}
function nz2(m,t,d,vol,pan,Q,f0,f1,p1,i=7){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner(),f=hz(m||69);s.buffer=NB;s.loop=true;g.gain.value=0;b.type='bandpass';b.Q.value=Q;b.frequency.setValueAtTime(f0||f,t);if(f0){b.frequency.exponentialRampToValueAtTime(f1,t+d*.55);b.frequency.exponentialRampToValueAtTime(f0*1.2,t+d)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*.35,t+d*.3);g.gain.linearRampToValueAtTime(vol,t+d*.55);g.gain.linearRampToValueAtTime(0,t+d);p.pan.setValueAtTime(pan,t);if(p1!=null)p.pan.linearRampToValueAtTime(p1,t+d);s.connect(b).connect(g).connect(p).connect(L[i].f);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
const whistle=(m,t,d,vol,pan)=>nz2(m,t,d,vol*.3,pan,45),gust=(t,d,vol,p0,p1,f0,f1)=>nz2(0,t,d,vol,p0,1.1,f0,f1,p1);
function bamboo(m,t,d,vol){v(7,m,t,d,'flute',vol,{a:.09,r:.22,vib:d>.6?20:0,vr:4.4,from:m-1,gl:.07,pan:.12});v(7,m+12,t,d,'sine',vol*.07,{a:.12,r:.2,pan:.12});nz(7,t,.16,2100,vol*.5,'bandpass',1,.12);nz(7,t+.05,Math.max(.2,d*.8),2700,vol*.13,'bandpass',1.4,.12)}
function arm(i,bar,st,t,ch,bass,mel){const amb=S.amb!==false,a=amb?(S.rest?.3:1):1,k=ARMK[S.lvl]*(amb?[1,.62,.6,.62][i-7]:1)*a*[.84,1.15,1.1,.8][i-7],K=ARMK[S.lvl],n=CLIMB[bar],q=bar%4,c=call(bar,st,ch),up=[ch[0],ch[1],ch[2],ch[0]+12,ch[1]+12,ch[2]+12,ch[0]+24,ch[1]+24],even=bar%2===0&&st===0,hold=STEP*15,th=S.lvl>=4&&mel.find(e=>e[0]===st),h=th&&near(ch,th[1],1),hd=th&&STEP*th[2]*.93;
  if(i===7){const f12=n+12,P=KOTO[bar].filter(x=>x>70); // Wind katana: slow gusts cross the room, a bamboo flute floats over them, far chimes
    if(st===0){for(const[m,p]of[[ch[0]+12,-.6],[ch[1]+12,.5],[ch[2]+12,-.2],[ch[1]+24,.65]])breath(m,t,STEP*16,.0105*k,p);whistle(ch[bar%2?0:2]+24,t,STEP*17,.5*k,bar%2?.5:-.5)}
    if(st===0&&bar%2===0)gust(t,STEP*22,.15*k,-.9,.8,420,2300);if(st===8&&bar%2)gust(t,STEP*14,.11*k,.8,-.8,550,2900);
    const f=bar%2?{6:[near(ch,f12,-1),13]}[st]:{2:[f12,17]}[st];if(f)bamboo(f[0],t,STEP*f[1],.031*k);
    if([3,10,13].includes((st+bar*5)%16)){const m=P[(bar*3+st)%P.length]+12;v(7,m,t+rnd(0,.05),2.2,'sine',.011*k,{pluck:.4,pan:Math.sin(bar*2+st)*.85})}
    if(h&&th[2]>1)breath(h,t,hd+.15,.013*k,-.35,.05)}
  if(i===8&&amb){bed(8,ROLL,t,.4*K);const w={0:3,3:9,5:5}[bar%8];if(st===w)thunder(t,(bar%8?.45:.7)*K)} // low thunder rolling all the while, now and then a longer peal
  if(i===8){ // Storm hammer: a giant's stride, horns and thunder
    if(st===0||st===6||st===8)B.tom(8,t,bass<41?bass+7:bass,(st?.17:.26)*k,st===6?.3:-.15);if(st===0||st===6||st===8)nz(8,t,.07,1500,(st===6?.07:.12)*k,'bandpass',.8,st===6?.3:-.15);if(st===0)B.timp(8,t,bass,.2*k);if(st===14||(q===3&&st>=12))B.tom(8,t,bass+5,(.1+(q===3?(st-12)*.035:0))*k,.35);
    if(c)for(const[m,g,p]of[[c[0],1,-.1],[c[0]-12,.9,.2],[near(ch,c[0],-1),.6,.4]]){B.brass(8,m,t,c[1],.075*g*k,p);v(8,m,t,c[1],'p25',.022*g*k,{s:.7,r:.06,lp:3600,pan:-p})}if(even){B.brass(8,n,t,hold,.05*k,-.2);B.brass(8,near(ch,n,-1),t,hold,.036*k,.3)}
    if(q===0&&st===0&&!amb){nz(8,t,2.6,300,.34*k,'lowpass',.6,-.2);nz(8,t,.18,3600,.05*k,'bandpass',.7,.3)}if(h&&th[2]>1)B.brass(8,near(ch,th[1],-1),t,hd,.03*k,.3)}
  if(i===9&&amb){bed(9,FIRE,t,.55*K);if(st===6&&bar%2===0)nz2(0,t,STEP*13,.085*K,-.4,.8,190,620,.4,9)} // a wood fire close by, a flame leaping up every other bar
  if(i===9){ // Phoenix glaive: strings gallop, the harp climbs
    if([0,2,3].includes(st%4))for(const m of[ch[0]+12,ch[2]+12])v(9,m,t,STEP*.85,'sawtooth',(st%4===0?.024:.015)*k*(amb?.55:1),{lp:3000,lpd:900,lpk:.05,r:.03,pan:m===ch[0]+12?-.5:.5});
    if(st%2===0)B.harp(9,up[st>>1]+12,t,(.026+st*.002)*k,(st-7)*.09);if(c){B.brass(9,c[0],t,c[1],.028*k,.1);B.strings(9,c[0]+12,t,c[1],.02*k,{a:.02,lp:4200})}if(even)B.strings(9,n+12,t,hold,.022*k,{a:.12,lp:3200});
    if(q===3&&st===8)for(const m of[ch[0]+12,ch[2]+12])B.strings(9,m,t,STEP*7,.013*k,{a:.8,lp:3000});if(bar%8===0&&st===0&&!amb)B.crash(9,t,.009*k,1.2);if(h&&th[2]>1)B.strings(9,h,t,hd,.013*k,{a:.05,lp:3400})}
  if(i===10&&amb){if(st===0)halo(ch,n,t,.034*K,bar);if([2,7,13].includes((st+bar*3)%16))B.box(10,up[(bar*3+st)%8]+24,t+rnd(0,.04),.007*K,Math.sin(bar*2+st)*.8)}
  if(i===10){ // Holy sword: full choir, pealing bells, trumpets
    if(st===0&&!amb){for(const m of[ch[0]+12,ch[1]+12,ch[2]+12])B.sing(10,m,t,STEP*16,.026*k);if(q===0)B.crash(10,t,.05*k,2.4)}if(st%4===0){const m=[ch[2],ch[1],ch[0],ch[1]][st>>2]+24;B.box(10,m,t,.042*k,st%8?.45:-.45);v(10,m+12,t,1,'sine',.012*k,{pluck:.2,pan:st%8?.45:-.45})}
    if(c){{const z=amb?.45:1;B.brass(10,c[0]+12>84?c[0]:c[0]+12,t,c[1],.024*k*z,-.1);B.brass(10,c[0],t,c[1],.024*k*z,.2)}B.sing(10,c[0]+12,t,c[1],.03*k)}if(even){B.sing(10,n+12,t,hold,.034*k);B.timp(10,t,bass<41?bass+12:bass,.16*k)}
    if(q===3&&st===8&&!amb)B.swell(10,t,STEP*8,.08*k);if(h&&th[2]>1)B.sing(10,h+(h<76?12:0),t,hd,.02*k)}}
// the moment a strong weapon is picked up: a run upward over half a bar that breaks on a cymbal
function flourish(i,s,t){const ch=CH[(s>>4)%32];if(i===7){const P=KOTO[(s>>4)%32].filter(x=>x>70);gust(t,STEP*13,.26,-1,1,300,4800);gust(t+STEP*6,STEP*12,.12,.8,-.8,500,2600);for(let j=0;j<8;j++)v(7,P[Math.min(j,P.length-1)]+(j>5?12:0),t+j*STEP*.75,.3,'flute',.022+j*.003,{a:.02,r:.12,pan:(j-3.5)*.22});for(const m of[ch[0]+12,ch[2]+12,ch[1]+24])breath(m,t+7*STEP,STEP*10,.03,0,.12);return}
const u=[...ch,...ch.map(n=>n+12),...ch.map(n=>n+24)].slice(0,8);u.forEach((n,j)=>{const T=t+j*STEP,p=(j-3.5)*.2;if(i===8){B.tom(8,T,40+j*2,.1+j*.025,p)}else{B.harp(i,n+12,T,.05,p);v(i,n+12,T,.3,'p25',.02,{pluck:.09,pan:-p})}});
  const T=t+8*STEP;B.swell(i,t,8*STEP,i===9?.03:.11);B.crash(i,T,i===9?.03:.1,2);B.timp(i,T,45,.3);if(i===8)thunder(T,1.1,.12);if(i===9)nz2(0,t+3*STEP,14*STEP,.4,-.3,.9,260,1500,.3,9);for(const m of[ch[0]+12,ch[2]+12,ch[0]+24])i===10?chorus(m,T,STEP*10,.06,0,.12):B.brass(i,m,T,STEP*6,.028)}
function rest(b8,st,t,ch,bass,mel){if(st%2===0){const Q=[ch[0],ch[2],ch[0]+12,ch[1]+12,ch[0]+14,ch[2]+12],e=st>>1;B.harp(11,Q[[0,1,2,3,4,3,2,1][e]]+12,t+rnd(0,.012),.042*acc[e],(e-3.5)*.13)}
  for(const[a,m,len]of mel)if(a===st&&(b8<4||len>=4))B.flute(11,m,t,STEP*(b8<4?len*.95:len*1.5),.042,{from:len>=4?m-1:0,pan:-.15});if(st===0||st===8)v(11,bass,t,STEP*3.4,'triangle',.1,{s:.6,r:.12});if(st===6||st===14)v(11,bass+7,t,STEP*1.6,'triangle',.06,{r:.08});
  if(st%4===2)B.hat(11,t,.02);if(st===4||st===12)nz(11,t,.05,3000,.03,'bandpass',2,.2);if(st===0)ch.forEach(n=>B.strings(11,n,t,STEP*16,.011,{lp:1500}))}
// ---- scenes: menu, victory, defeat and the storm have their own music, counted from the moment they begin
const mnC=[[57,60,64],[53,57,60],[48,55,64],[55,59,62],[57,60,64],[53,57,60],[50,57,65],[52,56,59]],mnM=[[[0,76,8],[8,74,4],[12,72,4]],[[0,69,12],[12,71,4]],[[0,72,8],[8,76,8]],[[0,74,12],[12,72,4]],[[0,76,8],[8,74,4],[12,72,4]],[[0,77,12],[12,76,4]],[[0,74,8],[8,77,4],[12,74,4]],[[0,71,8],[8,68,8]]];
function menu(s,t){const bar=(s>>4)&7,pass=(s>>7)&3,st=s&15,ch=mnC[bar];if(st===0){ch.forEach(n=>B.strings(14,n,t,STEP*16,.017,{lp:1300,a:.6}));v(14,ch[0]-12,t,STEP*16+.4,'sine',.07,{a:.4,r:.6});if(pass%2)ch.forEach(n=>B.sing(14,n+12,t,STEP*16,.008))}
  if(st%4===0){const Q=[ch[0],ch[2],ch[1]+12,ch[2]];B.harp(14,Q[st>>2]+(st===8?0:12),t+rnd(0,.015),.026,[-.5,-.1,.4,.1][st>>2])}if(st===14&&bar%2)B.harp(14,ch[1]+24,t,.012,.5);
  for(const[a,m,len]of mnM[bar])if(a===st){if(pass===1||pass===3)B.flute(14,m,t,STEP*len*.97,.03,{pan:-.2,from:len>=12?m-2:0});if(pass!==1)B.box(14,m+12,t,.026,.2)}}
const wC=[[57,61,64],[50,57,62],[52,56,59],[54,57,61],[50,57,62],[49,57,64],[47,54,62],[52,56,59]],wM=[[[0,76,4],[4,74,2],[6,73,2],[8,71,2],[10,73,2],[12,69,4]],[[0,69,2],[2,74,2],[4,78,4],[8,76,4],[12,74,4]],[[0,71,4],[4,76,2],[6,74,2],[8,71,8]],[[0,73,6],[6,71,2],[8,69,8]],[[0,74,4],[4,78,4],[8,81,8]],[[0,80,2],[2,81,2],[4,76,4],[8,73,8]],[[0,74,4],[4,78,4],[8,76,2],[10,74,2],[12,73,2],[14,71,2]],[[0,71,4],[4,74,4],[8,76,8]]];
function win(s,t){if(s<32){const F=[[0,69,2],[2,69,1],[3,69,1],[4,73,4],[8,76,8],[16,78,4],[20,76,2],[22,78,2],[24,81,8]];for(const[a,m,len]of F)if(a===s){const c=s<16?[57,61,64]:[50,57,62];for(const[n,vv,p]of[[m,.026,0],[near(c,m,-1),.018,-.4],[m-12,.014,.4]])B.brass(15,n,t,STEP*len*.92,vv,p)}
    if([0,8,16,24].includes(s))B.timp(15,t,s<16?45:38,.32);if(s>=26)B.timp(15,t,40,.06+(s-26)*.03);if(s===0||s===8||s===24)B.crash(15,t,.06,2.6);if(s===0||s===16)(s?[62,66,69]:[61,64,69]).forEach(n=>B.sing(15,n,t,STEP*16,.018));return}
  s=(s-32)%256;const bar=(s>>4)&7,pass=s>>7,st=s&15,ch=wC[bar],q=pass?.8:1;if(st===0){ch.forEach(n=>{B.strings(15,n,t,STEP*16,.017,{lp:1600});B.sing(15,n+12,t,STEP*16,.009*q)});v(15,ch[0]-12,t,STEP*16+.3,'sine',.075,{a:.2,r:.4})}
  if(st%2===0){const Q=[ch[0],ch[2],ch[1]+12,ch[2]+12],e=st>>1;B.harp(15,Q[[0,1,2,3,2,3,2,1][e]]+12,t,.03*acc[e],(e-3.5)*.14)}for(const[a,m,len]of wM[bar])if(a===st){if(pass)B.flute(15,m,t,STEP*len*.96,.034);else{B.brass(15,m-12,t,STEP*len*.95,.012);for(const d of[-5,6])v(15,m,t,STEP*len*.95,'p25',.017,{det:d,s:.7,r:.08,vib:len>=4?12:0,lp:3600})}}
  if(!pass){if(st===0||st===8)B.timp(15,t,ch[0]-12<36?ch[0]:ch[0]-12,.14);if(st%4===2)B.hat(15,t,.02)}if(st===0&&bar===0)B.crash(15,t,.03)}
const lC=[[45,57,60,64],[45,57,60,64],[41,57,60,65],[41,57,60,65],[38,57,62,65],[38,57,62,65],[40,56,59,64],[40,56,59,62]],lM=[[[0,76,12],[12,74,4]],[[0,72,8],[8,69,8]],[[0,72,12],[12,77,4]],[[0,76,8],[8,72,8]],[[0,74,12],[12,72,4]],[[0,69,16]],[[0,71,12],[12,72,4]],[[0,68,14]]];
function lose(s,t){if(s===0){B.timp(16,t,33,.4);[45,51,57].forEach(n=>B.brass(16,n,t,STEP*10,.013))}if(s===6)B.timp(16,t,33,.2);if(s<16)return;s=(s-16)%128;const bar=s>>4,st=s&15,ch=lC[bar];if(st===0){ch.slice(1).forEach(n=>B.strings(16,n,t,STEP*16,.018,{lp:1200,a:.7}));v(16,ch[0],t,STEP*16+.4,'sine',.1,{a:.5,r:.6});if(bar%2===0)B.bell(16,57,t,.032)}
  if(st===8&&bar%2)B.harp(16,ch[2]+12,t,.018,.4);for(const[a,m,len]of lM[bar])if(a===st)B.flute(16,m,t,STEP*len*.98,.036,{from:m-1,pan:-.1})}
function storm(s,t){const n=48;if(s>=n+16)return;if(s<n){const q=s/n,m=45+Math.floor(s/6);if(s===0){B.timp(17,t,28,.5);B.bell(17,45,t,.03)}for(const[d,p]of[[0,-.5],[6,.1],[13,.5]])v(17,m+d+(s%2?.12:-.12),t,STEP*.9,'sawtooth',.012+.02*q,{lp:700+2400*q,r:.03,pan:p});if(s%2===0||q>.6)B.timp(17,t,33+(s%8===6?6:0),.07+.2*q);if(s%16===0)B.brass(17,m-12,t,STEP*12,.018+.012*q);if(s%3===0)nz(17,t,.05,1800+4000*q,.02+.05*q,'bandpass',2,Math.sin(s*1.7)*.8);if(s===n-24)B.swell(17,t,STEP*24,.13)}
  if(s===n){B.timp(17,t,33,.45);B.crash(17,t,.09,3)}}
function set(o,t=AC.currentTime,now=false){const sc=o.scene&&o.scene!==S.scene;Object.assign(S,o);if(sc)S.from=null;for(let i=0;i<N;i++){const w=weight(i);if(w)live[i]=true;const g=L[i].f.gain;g.cancelScheduledValues(t);if(!now)g.setValueAtTime(cur(i,t),t);if(now)g.setValueAtTime(w,t);else g.setTargetAtTime(w,t,w?(sc||(i>6&&i<11)?.06:.4):(sc?.35:1));st[i]={t,a:now?w:cur(i,t),b:w,k:w?(sc||(i>6&&i<11)?.06:.4):(sc?.35:1)}}}
const st=Array.from({length:N},()=>({t:0,a:0,b:0,k:1})),cur=(i,t)=>{const q=st[i];return q.b+(q.a-q.b)*Math.exp(-Math.max(0,t-q.t)/q.k)};
let want=null,calmAt=null;const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function table(o){want={...o}}
function land(s,t){if(!want||S.scene!=='room'||s%4)return;const o={};for(const k of['lvl','hero','force','amb'])if(want[k]!==S[k])o[k]=want[k];
  if(want.lvl>0){calmAt=null;if(S.rest)o.rest=false;if(!same([want.roles,want.tiers],[S.roles,S.tiers])&&(s%16===0||!S.roles||!(S.roles.S||S.roles.C)||S.lvl===0)){o.roles=want.roles;o.tiers=want.tiers}if(want.deep!==S.deep&&s%16===0)o.deep=want.deep}
  else if(want.deep!==S.deep)o.deep=want.deep;
  if(!want.lvl){calmAt??=t;if(!S.rest&&t-calmAt>=.5-STEP*4)o.rest=true}
  if(Object.keys(o).length)set(o,t);if(o.hero)flourish(o.hero+6,s,t)}
function sched(s,t){land(s,t);for(let i=0;i<N;i++)live[i]=onNow(i)||cur(i,t)>.004;if(S.scene!=='room'&&S.from==null){S.from=s}room(s%512,t);const k=S.from==null?0:s-S.from;if(live[14])menu(S.scene==='menu'?k:s,t);if(live[15]&&S.scene==='win')win(k,t);if(live[16]&&S.scene==='lose')lose(k,t);if(live[17]&&S.scene==='storm')storm(k,t)}
return{ML,CH,dark,CLIMB,KOTO,sched,set,table,S,weight,STEP,NAMES,L,master,onNow,cur}}

/* Who plays? cards are {s:'S'|'C', v:2..14}; prev is the suit leading now. The strongest monster sets the shared layers, and each suit plays
   its own sounds at the level of its own strongest monster. lead only matters for a tie: larger total first, then whoever leads already.
   An Ace silences the other suit, unless both Aces are out. */
function musicTable(cards,prev){const T=m=>m===0?0:m<=4?1:m<=7?2:m<=10?3:m<=12?4:m===13?5:6,top=k=>Math.max(0,...cards.filter(c=>c.s===k).map(c=>c.v)),sum=k=>cards.reduce((a,c)=>a+(c.s===k?c.v:0),0),a=top('S'),b=top('C'),m=Math.max(a,b);
  if(!m)return{lvl:0,lead:'',why:'none',roles:{S:'',C:''},tiers:{S:0,C:0}};const both=a===14&&b===14,lead=a!==b?(a>b?'S':'C'):sum('S')!==sum('C')?(sum('S')>sum('C')?'S':'C'):prev||'S',o=lead==='S'?'C':'S',has=top(o)>0,mute=m===14&&!both;
  return{lvl:T(m),lead,why:both?'aces':!has?'alone':mute?'ace':a===b?'tie':'top',roles:{[lead]:'lead',[o]:both?'lead':has&&!mute?'under':''},tiers:{[lead]:T(m),[o]:mute?0:T(top(o))}}}
