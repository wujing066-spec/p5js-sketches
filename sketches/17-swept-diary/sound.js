/* 《扫走日记》立体声拟音。所有起音来自扫把和字块的运动数据。
 * 采样率 48 kHz，随机数种子固定，导出和浏览器合成同一条声音。
 */
function makeSoundtrack({passes,chars,duration}, rate=48000) {
  const len=Math.round(rate*duration),L=new Float32Array(len),R=new Float32Array(len);
  const clamp=x=>Math.max(0,Math.min(1,x)),soft=x=>(x=clamp(x),x*x*(3-2*x));
  const tau=2*Math.PI;
  let seed=5298;
  function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const noise=()=>2*rand()-1;
  const val=(a,b)=>a+(b-a)*rand();
  function put(i,v,pan=0){
    L[i]+=v*Math.sqrt(1-pan);R[i]+=v*Math.sqrt(1+pan);
  }
  function part(at,d,fn){
    const offset=Math.round(at*rate),n=Math.min(len-offset,Math.round(rate*d));
    for(let k=Math.max(-offset,0);k<n;k++)fn(offset+k,k/rate,k/n);
  }
  // 不同孔径的滤波，有刷毛最细的砂声，也有手臂挥动带起的气流。
  function rustle(start,d,amp,panA,panB,kind){
    const sweep=kind==='bristles', bed=kind==='room',air=kind==='air';
    let high=0,mid=0,low=0,bass=0,rumble=0,lo2=0;
    let rough=0,c=0,dust=0,peak=0,fiber1=0,fiber2=0;
    const v0=val(.8,1.17),pitch=val(.75,1.18),ph=val(0,5);
    const s=val(.85,1.12);
    part(start,d,(i,t,u)=>{
      const excitation=noise();
      const drift=.96+.09*Math.sin(7*t+ph)+.08*Math.sin(21*t)+.22*u;
      high+=(excitation-high)*.62;
      mid+=(excitation-mid)*(.196*pitch*drift);
      low+=(excitation-low)*(.054*s*drift);
      bass+=(excitation-bass)*(.023*pitch);
      rumble+=(excitation-rumble)*.008;
      lo2+=(low-lo2)*(.065*drift);
      const fiber=1.921*fiber1-.947*fiber2+excitation*.021;
      fiber2=fiber1;fiber1=fiber;
      c+=.00085*(noise()-c);rough+=.006*(noise()-rough);
      if(rand()<.0025)dust=rand();
      dust*=.991;
      const f=.9+.09*Math.sin(t*19*v0+ph)+.17*Math.sin(t*7.7+ph);
      const pressure=.76+.26*Math.sin(12.5*u+ph)+.12*Math.cos(31*u+ph)+.14*Math.sin(45*u);
      const shape=sweep ?
        soft(t/.20)*soft((d-t)/.35)*(.52+.18*u+.24*Math.sin(u*Math.PI))*pressure :
        bed ? soft(t/.29)*soft((d-t)/.56) : Math.pow(Math.sin(Math.PI*u),air?2.6:.63);
      const mod=bed ? .94+.075*Math.sin(t*2.81) :
        air ? .92+.7*c+.14*rough : Math.min(1.8,Math.max(.27,f+7*c+1.9*rough+.34*dust));
      const v=bed ? (mid-low)*.47+(low-rumble)*.87+(high-mid)*.10 :
        air ? (bass-rumble)*1.9+(lo2-bass)*.74+(low-lo2)*.14+(mid-low)*.036 :
        (bass-rumble)*.32+(low-bass)*.71+(mid-low)*.42+(high-mid)*(.18+.05*u)+.018*excitation+.38*fiber;
      peak+=.019*(mod-peak);
      const p=panA+(panB-panA)*(sweep?(.57*u+.43*u*u):soft(u));
      put(i,amp*shape*peak*v,p);
    });
  }
  // 一颗短促的木质碰撞声，尺寸、硬度和落点各自不同。
  function impact(at,gain,freq,pan,hard=1){
    const f=freq,r=f*val(2.12,3.6),f3=val(1800,4610);
    const decay=val(.74,1.26)*(f<210?1.48:1);
    let h=0,l=0,slow=0;
    part(at,.16,(i,t)=>{
      const n=noise();
      h+=.51*(n-h);l+=.14*(n-l);slow+=.03*(l-slow);
      const z=t/decay,env=1-Math.exp(-t/.00031);
      const tap=.43*Math.sin(tau*f*t)*Math.exp(-z/.0095)
         +.27*Math.sin(tau*r*t)*Math.exp(-z/.007)
         +.14*Math.sin(tau*f3*t)*Math.exp(-z/.0055);
      const snap=(1.09*(h-l)*Math.exp(-z/.004)+1.65*(l-slow)*Math.exp(-z/.008))*hard;
      put(i,(tap+snap)*env*gain,pan);
    });
  }
  // 细碎的铅笔纸屑互擦，每次只有几毫秒。
  function scratch(at,a,pan,length){
    let h=0,b=0,l=0;
    const rate1=val(.15,.47);
    part(at,length,(i,t,u)=>{
      const n=noise();
      h+=(n-h)*.64;b+=rate1*(n-b);l+=.06*(b-l);
      put(i,(.76*(b-l)+.46*(h-b))*a*soft(t/.00043)*Math.exp(-4.1*u),pan);
    });
  }
  // 与蜗牛插画呼应的微弱雨声，给扫把进出画留出安静的背景。
  function droplet(at,amp,f,pan) {
    const k=val(.12,.32);
    part(at,.235,(i,t)=>{
      const round=t+k*(t-.017*(1-Math.exp(-t/.017)));
      const v=Math.sin(tau*f*round)*Math.exp(-t/.032)+.23*Math.sin(tau*f*2.56*t)*Math.exp(-t/.014);
      put(i,amp*v*(1-Math.exp(-t/.00125)),pan);
    });
    scratch(at-.002,amp*.94,pan,.028);
  }
  rustle(0,duration,.026,-.87,-.85,'room');
  rustle(0,duration,.026,.87,.85,'room');
  for(let i=0;i<610;i++) {
    const t=val(.035,duration-.31);
    scratch(t,.003+.028*(rand()**4),val(-.9,.9),val(.015,.037));
  }
  for(let i=0;i<30;i++)impact(val(.12,duration-.41),val(.006,.023),val(500,1570),noise()*.81,.95);
  droplet(.36,.047,811,-.39);droplet(.84,.026,1175,.28);
  rustle(.92,1.31,.21,-.78,-.38,'air');
  rustle(1.53,.77,.112,-.76,-.32,'brush');
  for(let j=0;j<passes.length;j++){
    const {start,end}=passes[j],d=end-start;
    const panFor=u=>-.41+.99*(.57*u+.43*u*u);
    const power=[1,.97,1.075][j];
    impact(start-.038,.30*power,val(115,147),-.42,.55);
    impact(start-.011,.118,279,-.36,.77);
    rustle(start-.085,.23,.18,-.45,-.36,'brush');
    rustle(start-.035,d-.012,.291*power,-.43,.61,'bristles');
    rustle(start+.008,d-.045,.118,-.58,.46,'bristles');
    rustle(start+.06,d-.09,.103,-.27,.69,'bristles');
    rustle(start+.68*d,.37*d,.23,.21,.68,'air');
    // 一束束扫毛受压后松开，密度接近页边时增加。
    for(let k=0;k<530;k++) {
      const u=rand(),a=(.018+.222*rand()**5)*(.58+.47*u);
      scratch(start+u*d*.91,a,panFor(u)+.14*noise(),val(.004,.033));
    }
    for(let k=0;k<13;k++){
      const u=val(.06,.9);
      rustle(start+u*d,val(.038,.207),val(.045,.144),panFor(u),panFor(u)+.035,'brush');
    }
    const group=chars.filter(g=>g.pass===j);
    for(const b of group) {
      const pan=(b.x-600)/1130;
      const overlap=group.filter(q=>Math.abs(q.when-b.when)<.046).length;
      const volume=(b.radius<14 ? .67 : 1)*val(.157,.332)/Math.sqrt(.5+.5*overlap);
      impact(b.when,volume,val(245,665),pan,val(.64,1.22));
      scratch(b.when+.015,volume*.50,pan+.02,.049);
      const cluster=group.filter(q=>Math.abs(q.edge-b.edge)<.028).length;
      const level=val(.146,.27)/Math.sqrt(.31+.69*cluster);
      impact(b.edge,level,val(425,960),.43+.21*rand(),1.32);
      scratch(b.edge+.032,level*.78,.47,.021);
      if(rand()<.41)impact(b.edge+val(.081,.162),level*.61,val(293,657),val(.44,.74),1);
    }
    impact(start+d*.807,.163,211,.54,1);
    rustle(start+d*.76,.35,.183,.39,.72,'brush');
    if(j!==2) {
      rustle(end-.01,passes[j+1].start-end+.032,.352,.62,-.48,'air');
      rustle(end+.16,.57,.063,.51,-.4,'brush');
    } else {
      rustle(end-.23,.52,.166,.44,.75,'air');
    }
  }
  droplet(11.52,.052,765,.17);
  droplet(11.82,.018,1090,.27);
  droplet(12.30,.032,966,-.19);
  // 轻微早期反射，防止拟音像单声道直贴在画面上。
  const l0=L.slice(),r0=R.slice();
  for(const [ms,gain] of [[8.4,.102],[17,.073],[26,.058],[40,.037],[64,.026],[87,.014],[121,.01]]){
    const da=Math.round(rate*ms/1e3),db=da+89;
    for(let i=db;i<len;i++){L[i]+=gain*r0[i-da];R[i]+=gain*l0[i-db];}
  }
  for(let i=0;i<len;i++){
    const trim=soft((len-i)/(.23*rate))*soft(i/(.025*rate));
    L[i]=trim*Math.tanh(1.73*L[i]);R[i]=trim*Math.tanh(1.73*R[i]);
  }
  return {rate,L,R};
}
if(typeof module!=='undefined')module.exports=makeSoundtrack;
