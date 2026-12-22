// 音效直接取自每个字的落点和时间，按 48 kHz 生成左右声道。
function buildSound(duration){
  const SR=48000, seconds=duration, N=Math.round(SR*seconds);
  const L=new Float64Array(N),R=new Float64Array(N);
  const sendL=new Float64Array(N),sendR=new Float64Array(N);
  const pi=Math.PI, tau=pi*2, exp=Math.exp, sin=Math.sin, sqrt=Math.sqrt;
  let seed=95731;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function noise(){return rand()+rand()+rand()-1.5}
  const events=[];
  for(const b of letters){
    const tone=[246.94,293.66,196,261.63,220,329.63,277.18,207.65,311.13,233.08][b.id%10]*(.975+.05*rand());
    for(const [k,step] of b.land.slice(0,-1).entries()) {
      const z=Math.pow((step.y-348)/824,.67);
      events.push({id:b.id,k,...step,z,tone});
    }
  }
  events.sort((a,b)=>a.t-b.t);
  for(const hit of events){
    const {t:t0,x,y,z,k,tone,id}=hit;
    // Co-located contacts share energy. At busy moments favour the front steps.
    let local=0,cluster=0;
    for(const other of events){
      const dt=Math.abs(other.t-t0);
      if(dt>1.15)continue;
      local+=exp(-((dt/.42)**2))*(.65+.7*other.z);
      cluster+=exp(-((dt/.041)**2));
    }
    const busy=Math.min(1,Math.max(0,(local-3)/17));
    const level=(.55+z*.8)*(1-busy*(1-z)*.65)*Math.pow(2.4/Math.max(2.4,local),.27)*
      Math.pow(cluster,-.38)*(k===0?1.24:k===16?1.18:1)*(.84+.32*rand());
    const pan=Math.max(-.88,Math.min(.88,(x-450)/510));
    const gl=level*sqrt(.5-.5*pan),gr=level*sqrt(.5+.5*pan);
    const baseIndex=Math.round(t0*SR);
    const leftStart=baseIndex+Math.round(Math.max(0,pan)*18);
    const rightStart=baseIndex+Math.round(Math.max(0,-pan)*18);
    const pitch=tone*(1.10-.20*z)*(.965+.07*rand());
    const bend=.93+.20*rand(), drop=.0032+.0014*rand();
    const body=(.039+.013*z+rand()*.004)*(1-.33*busy);
    const hardness=.84+.35*rand();
    const floorPitch=100+25*rand()+6*sin(k);
    const airLP=.29+.18*z;
    let sh=0,lp=0,bodyNoise=0,old=0;
    const wet=.33+.23*(1-z);
    // Contact noise, compressing shell and an inharmonic hollow cavity.
    for(let n=0;n<SR*.31;n++){
      const t=n/SR;
      const f=tau*pitch*(t+bend*drop*(1-exp(-t/drop))-.31*.012*(1-exp(-t/.012)));
      const attack=1-exp(-t/.00083);
      const edge=1-exp(-t/.00018);
      const raw=noise();
      sh+=airLP*(raw-sh);
      lp+=.105*(sh-lp);
      bodyNoise+=.045*(lp-bodyNoise);
      const bite=(sh-lp)*(1.06*exp(-t/.0029)+.21*exp(-t/.009))+(lp-bodyNoise)*2.1*exp(-t/.011);
      const tap=.2*sin(3.61*f+.1)*exp(-t/.0076)+.085*sin(6.52*f+.32)*exp(-t/.0041);
      const spring=tau*pitch*1.85*(t-.55*.027*(1-exp(-t/.027)));
      const shell=.68*sin(f)*exp(-t/(body*.78))+.35*sin(f*1.91+.2)*exp(-t/.018)+.16*sin(f*2.72+.4)*exp(-t/.012)
               +.76*(1-exp(-t/.005))*sin(spring+.12)*exp(-t/(body*1.16));
      const thump=sin(tau*floorPitch*(t+.0031*(1-exp(-t/.005))))*exp(-t/(.020+z*.008));
      const floor=(.34+.24*z)*thump +.15*sin(tau*457*t)*exp(-t/.013);
      const dry=attack*(shell+floor)+edge*hardness*(bite+tap);
      const s=Math.tanh(dry*1.08);
      L[leftStart+n]+=s*gl;R[rightStart+n]+=s*gr;
      old+=.41*(s-old);
      sendL[leftStart+n]+=old*gl*wet;
      sendR[rightStart+n]+=old*gr*wet;
    }
  }
  // Short stairwell reflections. Dotted wall echoes feed a diffuse, damped tail.
  const dl=[1031,1291,1597,1811,2029,2351,2689,2969];
  const lines=dl.map(m=>new Float64Array(m));
  const mem=new Float64Array(dl.length);
  const feedback=dl.map(d=>.001**(d/SR/.54));
  for(let n=0;n<N;n++){
    const a=sendL[n],b=sendR[n];
    if(n>3133){
      L[n]+=.38*sendR[n-565]+.27*sendL[n-973]+.19*sendR[n-1553]+.115*sendL[n-2678]+.089*sendR[n-3055];
      R[n]+=.35*sendL[n-688]+.29*sendR[n-885]+.20*sendL[n-1433]+.104*sendR[n-2458]+.091*sendL[n-3111];
    }
    let sum=0;
    for(let k=0;k<8;k++){
      mem[k]+=.36*(lines[k][n%dl[k]]-mem[k]);
      sum+=mem[k];
    }
    for(let k=0;k<8;k++)lines[k][n%dl[k]]=(k%2?a:b)*(k===3||k===6?-1:1)+feedback[k]*(sum*.25-mem[k]);
    L[n]+=.185*(mem[0]+mem[3]-mem[4]+mem[6]);
    R[n]+=.185*(mem[1]-mem[2]+mem[5]+mem[7]);
  }
  const out=new AudioBuffer({length:N,numberOfChannels:2,sampleRate:SR});
  const left=out.getChannelData(0),right=out.getChannelData(1);
  let leftDC=0,rightDC=0,mL=0,mR=0;
  const gain=1.12;
  for(let i=0;i<N;i++){
    leftDC+=.006*(L[i]-leftDC);rightDC+=.006*(R[i]-rightDC);
    mL+=.48*(L[i]-leftDC-mL);mR+=.48*(R[i]-rightDC-mR);const l=mL,r=mR;
    // A linked soft knee keeps close successive hits from clipping.
    const x=Math.max(Math.abs(l),Math.abs(r))*gain;
    const level=x<.55?gain:gain*(.55+.26*Math.tanh((x-.55)/.26))/x;
    left[i]=l*level;right[i]=r*level;

  }
  return out;
}
