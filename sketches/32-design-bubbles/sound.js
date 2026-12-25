// Sound 的原始拟音截取。相同的采样、起点和增益用于实时交互和离线导出。
const RATE=48000, PRESS=.20;
const samples=bites.map(s=>{
  const raw=atob(s),v=new Uint8Array(raw.length);
  for(let j=0;j<raw.length;j++)v[j]=raw.charCodeAt(j);
  return Float32Array.from(new Int16Array(v.buffer),n=>n/32768)
});
function mixClick(o,x) {
  const frames=RATE*1.04|0,pcm=[new Float32Array(frames),new Float32Array(frames)];
  const pan=Math.max(-.66,Math.min(.66,(x-540)/800));
  const variant=o.no%4, pitch=[.90,1.12,.99,.84,1.056][o.no%5];
  function add(id,time,rate,level,position=pan){
    const clip=samples[id],start=Math.round(time*RATE);
    const left=Math.sqrt(.5-position*.5)*level,right=Math.sqrt(.5+position*.5)*level;
    for(let j=0,i=start;i<frames&&j<clip.length-1;j+=rate,++i){
      const a=j|0,h=j-a;
      const z=clip[a]*(1-h)+clip[a+1]*h;
      pcm[0][i]+=z*left;pcm[1][i]+=z*right
    }
  }
  add(5,0,pitch*1.45,.32);
  add(variant,PRESS-.012/pitch,pitch,.94);
  add((variant+1)%4,PRESS+.005,.41*pitch,.27);
  add(4,PRESS+.008,.96*pitch,.53);
  add(6,PRESS+.185,1.18*pitch,.25,pan*.76);
  add(5,PRESS+.329,.78*pitch,.17,pan*.37);
  add(6,PRESS+.535,1.11*pitch,.11,pan*.23);
  return pcm
}
let ac,amp,muted=false;
function soundReady(){
  if(!window.AudioContext&&!window.webkitAudioContext)return;
  if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    amp=ac.createGain();amp.gain.value=muted?0:1;
    const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-4;
    limiter.ratio.value=8;limiter.attack.value=.002;limiter.release.value=.13;
    amp.connect(limiter);limiter.connect(ac.destination)
  }
  if(ac.state==='suspended')ac.resume()
}
function playClick(o,x){
  if(!ac||muted)return;
  const a=mixClick(o,x),b=ac.createBuffer(2,a[0].length,RATE);
  b.getChannelData(0).set(a[0]);b.getChannelData(1).set(a[1]);
  const src=ac.createBufferSource();src.buffer=b;src.connect(amp);src.start()
}
