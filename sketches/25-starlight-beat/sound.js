/* 极光鼓组 · 立体声合成。演示、鼠标触发及离线导出使用相同的乐器。 */
const DrumAudio=(()=>{
  const rate=48000, bpm=96, beat=60/bpm, duration=12*beat, tau=2*Math.PI;
  const pattern=[
    ['kick',507,729,1,'动'],['hat',145,651,.79,'次'],['snare',331,724,.92,'打'],['hat',142,638,.68,'次'],
    ['kick',504,737,.88,'动'],['kick',514,721,1.09,'动'],['snare',330,731,1.06,'打'],['hat',139,630,.94,'次']
  ].map(([id,x,y,gain,word],i)=>({id,x,y,gain,word,seq:i+1,t:(i+2)*beat}));
  const table={
    kick:[.83,0,55],hat:[.37,-.48,513],snare:[.55,-.19,181],
    rack1:[.82,-.24,159],rack2:[.91,.06,123],floor:[1.3,.27,88],
    crash:[2.3,-.39,362],ride:[1.94,.34,557],splash:[1.32,.54,626]
  };
  function noiseAt(n){
    let v=1829+n*71473;
    return ()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/2147483648-1}
  }
  function filter(f,q){
    const angle=tau*f/rate,alpha=Math.sin(angle)/(2*q);
    const a=2*Math.cos(angle)/(1+alpha),b=(alpha-1)/(1+alpha),k=alpha/(1+alpha);
    let y=0,z=0,u=0,v=0;
    return x=>{const r=k*(x-v)+a*y+b*z;v=u;u=x;z=y;y=r;return r}
  }
  const clip=x=>Math.tanh(1.38*x)*.8;
  function sample(id,variation=0){
    const [dur,pan,pitch]=table[id],count=Math.round(dur*rate);
    const body=new Float32Array(count),rnd=noiseAt(variation+pitch);
    const f=pitch*(1+(variation%3-1)*.009);
    const sin=Math.sin,exp=Math.exp;
    const snap=filter(3700,.95),rattle=filter(1850,.85),wire=filter(7100,.82),mid=filter(910,1.3);
    if(id==='kick'){
      for(let i=0;i<count;i++){
        const t=i/rate,n=rnd();
        const phase=tau*(f*t+3.47*(1-exp(-38*t))+.84*(1-exp(-152*t)));
        const base=.87*sin(phase)*exp(-10.7*t)+.26*sin(phase*2.01+.12)*exp(-17*t);
        const skin=.165*sin(phase*3.23)*exp(-59*t)+.11*sin(phase*1.54)*exp(-14*t);
        const attack=(.42*snap(n)+.43*mid(n))*exp(-182*t)+.143*mid(n*.75)*exp(-41*t);
        body[i]=clip((1-exp(-t*2700))*(base+skin+attack));
      }
    }else if(id==='snare'){
      const skin=filter(480,2.1),snap2=filter(3200,2.4);
      for(let i=0;i<count;i++){
        const t=i/rate,n=rnd(),phase=tau*(f*t+1.08*(1-exp(-61*t)));
        const tone=.49*sin(phase)*exp(-20*t)+.21*sin(phase*1.83)*exp(-27*t)+.094*sin(phase*2.52)*exp(-32*t);
        const crack=(.41*skin(n)+.56*snap2(n)+.66*mid(n))*exp(-44*t);
        const fizz=(.76*rattle(n)+.51*wire(n)+.53*snap(n))*(exp(-17*t)*.81+exp(-10.1*t)*.22);
        body[i]=clip((tone+fizz+crack)*(1-exp(-2400*t)));
      }
    }else if(id==='rack1'||id==='rack2'||id==='floor'){
      for(let i=0;i<count;i++){
        const t=i/rate,ph=tau*(f*t+.8*(1-exp(-48*t))+1.15*(1-exp(-12*t))),n=rnd();
        const drum=.68*sin(ph)+.247*sin(ph*1.535+.2)*exp(-9*t)+.16*sin(ph*2.21)*exp(-15*t);
        body[i]=clip((1-exp(-1650*t))*(drum*exp(-(id==='floor'?5.5:8.3)*t)+(.39*mid(n)+.26*snap(n))*exp(-59*t)));
      }
    }else{
      const hh=id==='hat',ride=id==='ride',decay=hh?23:ride?3.2:id==='crash'?2.74:4.6;
      const air=filter(9892,1.43),brass=filter(5760,1.78),clang=filter(3070,2.31),silk=filter(12480,.99);
      const modes=[1.0,1.483,2.17,3.552,5.76,7.146,9.822,11.951,14.142,16.26,21.52,24.6].map((ratio,j)=>{
        const w=tau*ratio*f/rate;
        return {a:2*Math.cos(w),y:Math.sin(w),z:0,m:exp(-(decay+.15*j)/rate),
          g:(j<3?(hh?.003:ride?.033:.012):.016)*(1+.17*rnd())}
      });
      for(let i=0;i<count;i++){
        const t=i/rate,n=rnd(),noise=.6*air(n)+.54*brass(n)+.24*silk(n)+.23*clang(n);
        let metal=0;
        for(const m of modes){const s=m.a*m.y-m.z;m.z=m.y;m.y=s;m.g*=m.m;metal+=m.g*s}
        const env=hh?(.59*exp(-22*t)+.31*exp(-47*t)+.10*exp(-12*t)):
          (.44+.59*(1-exp(-53*t)))*exp(-decay*t)*(ride?.48:.88);
        const stick=(.25*snap(n)+.44*wire(n)+(ride?.19*sin(t*tau*2470):0))*exp(-132*t);
        body[i]=clip((metal+noise*env+stick)*(1-exp(-3600*t)));
      }
    }
    const len=count+Math.floor(.29*rate);
    const pair=[new Float32Array(len),new Float32Array(len)];
    const taps=[[0,1],[.0123,.072],[.0239,.047],[.0327,.052],[.046,.033],[.062,.025],[.081,.017],[.105,.013],[.138,.011],[.177,.006],[.219,.005]];
    for(let ch=0;ch<2;ch++){
      const gain=Math.sqrt(1+(ch?1:-1)*pan),a=pair[ch];
      for(const [d,g] of taps){
        const lag=Math.round(rate*d*(ch?1.075:1)),amp=(d===0?gain:.87)*g;
        let lp=0;
        for(let i=0;i<count;i++){
          lp+=.49*(body[i]-lp);
          a[i+lag]+=amp*(d===0?body[i]:lp);
        }
      }
    }
    return pair;
  }
  function track(){
    const len=rate*duration,out=[new Float32Array(len),new Float32Array(len)];
    for(const hit of pattern){
      const channels=sample(hit.id,hit.seq),offset=Math.round(hit.t*rate);
      for(let c=0;c<2;c++){
        const v=channels[c];for(let j=0;j<v.length&&j+offset<len;j++)out[c][j+offset]+=v[j]*hit.gain;
      }
    }
    // 光标移动时的微风与最后一片星屑的长尾。无背景鼓点。
    const rnd=noiseAt(41);
    function air(start,dur,volume,x1,x2,f){
      const bp=filter(f,.92),first=Math.round(start*rate);
      let sm=0;
      for(let j=0;j<dur*rate&&first+j<len;j++){
        const k=j/(dur*rate),pan=x1+(x2-x1)*k,w=Math.sin(Math.PI*k);
        sm+=.085*(bp(rnd())-sm);
        const v=sm*w*w*volume;
        out[0][first+j]+=v*Math.sqrt(1-pan);out[1][first+j]+=v*Math.sqrt(1+pan);
      }
    }
    air(.05,1.21,.22,.43,-.1,641);
    air(1.46,.49,.23,.27,-.67,1180);air(2.12,.45,.14,-.66,-.12,970);
    air(3.33,.45,.19,-.57,0,716);air(4.61,.47,.18,.1,-.29,945);
    air(5.57,1.68,.24,-.62,.72,1858);
    for(const [start,f,vol,pan] of [[1.30,1046.5,.012,-.06],[2.54,1568,.011,-.23],[4.41,1318.5,.013,0],[5.04,1568,.016,-.13],[5.69,2093,.013,-.4],[5.795,2637,.009,.09],[5.95,3136,.007,.47]]){
      const p=Math.round(start*rate);
      for(let i=p;i<len&&i<p+rate*1.46;i++){
        const t=(i-p)/rate,ph=t*tau*f;
        const v=(Math.sin(ph)+.38*Math.sin(ph*1.002))*(1-Math.exp(-t*114))*Math.exp(-t*5.3)*vol;
        out[0][i]+=v*(1-pan);out[1][i]+=v*(1+pan);
      }
    }
    for(const a of out)for(let j=0;j<len;j++)a[j]=.918*Math.tanh(a[j]*1.53)*Math.min(1,(len-1-j)/4800);
    return out;
  }
  return {duration,rate,bpm,beat,pattern,track,sample};
})();
if(typeof module!=='undefined')module.exports=DrumAudio;
