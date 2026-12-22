// 根据气泡的弹出、移动和落位时间合成双声道提示音。
function makeMessageTrack(){
const sr=48000,n=Math.round(sr*duration);
const left=new Float64Array(n),right=new Float64Array(n);
const send1=new Float64Array(n),send2=new Float64Array(n);
const PI=Math.PI,TAU=2*PI,{sin,cos,exp,tanh,sqrt}=Math;
let seed=2275552;
const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const noise=()=>rnd()+rnd()+rnd()-1.5;
const curve=x=>x*x*(3-2*x);
const hz=m=>440*2**((m-69)/12);
const pluck=(t,attack,decay)=>(1-exp(-t/attack))*exp(-t/decay);
const add=(time,len,pan,volume,send,func)=>{
 const start=Math.round(sr*time);
 const fixed=typeof pan==='number';
 let angle=fixed?(1+pan)*PI/4:0;
 for(let j=0;j<Math.ceil(sr*len)&&j+start<n;j++){
   const i=j+start,t=j/sr,u=t/len;
   if(!fixed)angle=(1+pan(u,t))*PI/4;
   const s=func(t,u)*volume*Math.min(1,(1-u)*16);
   const l=s*cos(angle),r=s*sin(angle);
   left[i]+=l;right[i]+=r;send1[i]+=l*send;send2[i]+=r*send;
 }
};
// Rounded low pop and brighter glassy reply. A short pitch rise follows the scale bounce.
function bubble(t0,f,pan,gain,bright){
 const d=bright?.057:.057;
 let lo=0,mid=0;
 add(t0,.36,pan,gain,bright?.26:.20,(t,u)=>{
    let w=noise();lo+=.13*(w-lo);mid+=.4*(w-mid);
    const phase=TAU*f*(t-(bright?.33:.56)*.020*(1-exp(-t/.020))
         +.08*.070*(1-exp(-t/.070)));
    const body=sin(phase)*pluck(t,.0046,d);
    const shell=sin(phase*2.02+.07)*pluck(t,.0028,.028);
    const glint=sin(phase*3.03)*pluck(t,.0018,.015);
    const drop=(bright?.13:.28)*sin(TAU*f*.53*t)*pluck(t,.002,.025);
    const click=(mid-lo)*.32*pluck(t,.0007,.008);
    return body+(bright?.26:.21)*shell+.11*glint+drop+click;
 });
}
// Filtered brush stroke: both ends glide toward the centre. Crossfade to the next impact.
function glide(t0,len,d,size){
 let low=0,band=0,paper=0;
 add(t0,len,u=>d*(.77-.75*curve(u)),size,.19,(t,u)=>{
    const cut=TAU*((d>0?915:577)+u*720+220*sin(u*PI))/sr;
    const white=noise();
    low+=cut*band;
    band+=cut*(white-low-.57*band);
    paper+=.08*(white-paper);
    const pulse=sin(PI*u)**2.65;
    const tone=TAU*(d>0?420:345)*t*(.71+.24*u);
    return pulse*((band*.62+paper*.46)+.105*sin(tone));
 });
}
// A short magnetic, slightly papery catch in the middle.
function catchSound(t0,f,a){
 let lp=0,mid=0,s=0;
 add(t0,.23,0,a,.19,(t)=>{
   const w=noise();lp+=.075*(w-lp);mid+=.36*(w-mid);s+=.6*(w-s);
   const p=TAU*f*(t+.009*(1-exp(-t/.006)));
   const bass=sin(p)*pluck(t,.0018,.033);
   const body=.38*sin(1.7*p)*pluck(t,.0013,.017);
   const bright=.26*sin(4.63*p)*pluck(t,.0006,.009);
   const hit=(.72*(mid-lp)+.34*(s-mid))*pluck(t,.00045,.009);
   return .65*bass+.75*body+hit+.83*bright;
 });
 add(t0+.022,.068,.08,a*.29,.1,(t)=>{
   const p=TAU*2.7*f*t;
   return (sin(p)+.43*sin(3.2*p)+noise()*.4)*pluck(t,.0009,.008);
 });
}
function chime(t0,f,pan,a,tail){
 add(t0,tail*5.8,pan,a,.45,(t)=>{
  const p=TAU*f*t;
  return (sin(p+.08*sin(2.1*p)*exp(-t/.08))*.78+.22*sin(p*1.003))*
       pluck(t,.006,tail)+.23*sin(2.008*p)*pluck(t,.003,tail*.4)
       +.095*sin(3.91*p)*pluck(t,.0016,.045);
 });
}
const tones=[[62,69],[64,71],[62,69],[59,66],[62,69],[64,71],[66,73],[64,71],[62,69],[59,66],[62,69],[64,71],[66,73]];
const amps=[1,.88,.85,.93,.78,.86,.85,.73,.79,.75,.86,.93,.83];
let log=[];
for(let wave=0;wave<starts.length;wave++){
 const t0=starts[wave];
 let begin=0,end=0;
 const id=2*wave;
 for(let i=0;i<1300;i++){
   const time=t0+i/1000;
   const sample=entry(id,time);
   if(sample.p>0&&!begin)begin=time-.001;
   if(sample.p>=.9999999){end=time;break}
 }
 if(!end)throw Error('missing arrival');
 const [lf,rt]=tones[wave], gain=amps[wave];
 const opening=entry(id,t0),reply=entry(id+1,t0);
 const distance=x=>(x-368)/368*.94;
 const off=wave%4!==2;
 bubble(t0+(off?.016:.086),hz(lf),distance(opening.x),.52*gain,false);
 bubble(t0+(off?.087:.016),hz(rt+5),distance(reply.x),.43*gain,true);
 if(wave===12)bubble(t0+.147,hz(78),-.54,.23,true);
 const travel=end-begin;
 const air=(wave===0||wave===12?.085:.042)*gain*(.87+.13*Math.cos(1.42*wave));
 glide(begin+.07*travel,travel*.81,-1,air);
 glide(begin+.08*travel,travel*.82,1,air*.88);
 catchSound(end-.012,148+17*rnd()+.92*wave,(wave===12?.61:.50)*gain);
 log.push({wave:wave+1,start:+t0.toFixed(3),glide:+begin.toFixed(3),land:+end.toFixed(3)});
 if(wave===12){
    chime(end+.009,hz(74),-.12,.265,.208);
    chime(end+.151,hz(81),.12,.217,.238);
    chime(end+.157,hz(86),.03,.082,.162);
 }
}

// Early reflections and a short damped stereo return.
const delays=[991,1171,1289,1499,1627,1847,2017,2251];
const lines=delays.map(d=>new Float64Array(d));
const mem=new Float64Array(8),feedback=delays.map(d=>.001**(d/sr/.48));
const out=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:sr});
const lout=out.getChannelData(0),rout=out.getChannelData(1);
const master=1.65;
let max=0,lmean=0,rmean=0;
for(let i=0;i<n;i++){
 let sum=0;
 for(let j=0;j<8;j++){
   mem[j]+=.33*(lines[j][i%delays[j]]-mem[j]);sum+=mem[j];
 }
 for(let j=0;j<8;j++){
   lines[j][i%delays[j]]=(j%2?send1[i]:send2[i])*(j===1||j===6?-1:1) + feedback[j]*(sum*.25-mem[j]);
 }
 let l=left[i]+.21*(mem[0]-mem[2]+mem[1]+mem[6]);
 let r=right[i]+.21*(mem[4]+mem[3]-mem[5]+mem[7]);
 lmean+=.004*(l-lmean);rmean+=.004*(r-rmean);
 l-=lmean;r-=rmean;
 const x=Math.max(Math.abs(l),Math.abs(r))*master;
 const scale=x<=.66?master:master*(.66+.15*tanh((x-.66)/.15))/x;
 const gain=scale*Math.min(1,(n-i)/4800);
 lout[i]=l*gain;rout[i]=r*gain;
 max=Math.max(max,Math.abs(l*gain),Math.abs(r*gain));
}

return out;
}
