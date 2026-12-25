/* 翻开杭州 · 浏览器拟音。基础滤波与衰减函数沿用《一勺晚霞》。 */
const BookSounds=(()=>{
  const rate=32000,duration=36;
  function render(){
    const len=duration*rate,L=new Float32Array(len),R=new Float32Array(len);
    const {cos,sin,PI,min,max,exp,sqrt,abs}=Math,TAU=PI*2;
    let state=8493;
    function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
    const rand=(a,b)=>a+(b-a)*random();
    function add(at,span,pan,fn){
      const start=Math.round(at*rate),end=min(len,start+Math.floor(span*rate));
      const a=sqrt(1-pan),b=sqrt(1+pan);
      for(let i=start;i<end;i++){
        const t=(i-start)/rate,v=fn(t,i-start);
        L[i]+=v*a;R[i]+=v*b
      }
    }
    function mode(at,f,amp,tau,pan,attack=.002,sweep=0){
      add(at,min(6.3*tau,duration-at),pan,t=>{
        const p=f*(t+sweep*.028*(1-exp(-t/.028)));
        return amp*(1-exp(-t/attack))*exp(-t/tau)*sin(TAU*p)
      })
    }
    function band(f,q){
      const a=f*TAU/rate,c=sin(a)/(2*q),d=2*cos(a)/(1+c),e=(c-1)/(1+c),b=c/(1+c);
      let x=0,x2=0,y=0,z=0;
      return v=>{let u=b*(v-x2)+d*y+e*z;x2=x;x=v;z=y;y=u;return u}
    }
    function wash(at,span,f,q,amp,pan,power=1){
      const b=band(f,q);
      add(at,span,pan,t=>amp*(f>1800?.48:.68)*Math.pow(sin(t*PI/span),power)*b(rand(-1,1)))
    }
    function drop(at,f,v,pan,tail=1){
      const q=rand(.15,.51),s=.024*tail;
      add(at,.33*tail,pan,t=>{
        const a=t/s,w=f*((1+q)*t-q*s*(1-exp(-a)));
        return v*(1-exp(-t/.0015))*exp(-a*.87)*(sin(TAU*w)+.12*sin(TAU*2*w))
      })
    }
    // 声场沿用四页的动作时间。在浏览器里计算空气、纸张、水和金属的响应。
    for (let t=0;t<34;t+=1.1) {
      wash(t,Math.min(36-t,rand(2.4,3.8)),rand(335,590),.7,.051,rand(-.45,.45),1.8);
      if(t<7||t>19.1&&t<27)wash(t,2.76,rand(1040,1590),1.3,.031,rand(-.6,.6),1.4);
    }
    function ripple(t,pan){
      drop(t,492,.096,pan,1.6);
      wash(t,.52,940,.9,.115,pan);
      for(let i=0;i<12;i++)drop(t+rand(.03,.35),rand(700,2110),rand(.003,.021),pan+rand(-.2,.2),.52);
    }
    ripple(1.296,.28);ripple(23.27,.22);
    for(const t of [4.73,5.645,6.529,13.89]){
      for(let j=0;j<3;j++)wash(t+j*.17,.26,rand(450,1120),1,t>10?.051:.098,-.44+j*.27,2)
    }
    for(const [lift,over,flat] of [[6.91,8.62,10.36],[15.81,17.55,19.79],[24.63,26.41,28.53]]){
      wash(lift,.88,1695,.65,.094,.42);
      wash(over-.87,1.8,305,.88,.22,.13,1.9);
      for(let j=0;j<67;j++){
        const u=random();
        wash(over-.76+u*1.6,rand(.017,.119),rand(790,4900),.78,rand(.014,.081)*sin(PI*u),.54-u,2);
      }
      wash(flat-.17,.34,449,.79,.19,-.35,2.3);
      wash(flat-.06,.145,2357,.72,.066,-.32);
    }
    for(const [t,g,pan] of [[10.71,.018,-.12],[11.81,.056,-.25],[12.70,.078,-.07],[13.59,.032,.23],[15.32,.014,-.2]]){
      for(const [r,m,d] of [[1,1,.51],[1.006,.6,.41],[2.73,.36,.215],[4.91,.11,.16]])mode(t,1138*r,g*m,d,pan,.003)
    }
    for(const t of [19.37,19.573,19.805,20.026,20.32,20.654,21.292,21.402,21.89,22.143,22.412]){
      const pan=(t-21)*.245;
      wash(t,.057,960,.6,t===21.292?.213:.12,pan,1.5);
      mode(t,183,t===21.292?.09:.043,.018,pan,.002,.33)
    }
    wash(22.2,1.39,647,.8,.138,-.24);
    wash(23.45,1.55,841,1.13,.113,.22);
    for(const [at,pan,amp] of [[31.251,-.396,.8],[31.797,.377,.62],[32.293,-.36,.44],[32.573,.36,.47],[32.841,0,1]]){
      wash(at-.52,.54,1480,2,.087*amp,pan,1.7);
      mode(at,66,.29*amp,.157,pan,.004,1.47);
      wash(at,.28,128,.63,.84*amp,pan,.53);
      wash(at+.031,.91,225,.87,.35*amp,-pan,.62);
      for(let j=0;j<115;j++){
        const u=random(),dt=u*u*(amp===1?2.54:1.04);
        wash(at+dt,.014+random()*.045,rand(1270,7180),1.1,amp*.139*(1-u),pan*.41+rand(-.56,.56));
      }
    }
    let peak=.00001;
    for(let i=0;i<len;i++)peak=max(peak,abs(L[i]),abs(R[i]));
    for(let i=0;i<len;i++){
      const level=.69/peak*min(1,i/(rate*.41),(len-i)/(rate*.96));
      L[i]*=level;R[i]*=level;
    }
    return [L,R]
  }
  let ac,buffer,source,volume,muted=false;
  function stop(){
    if(source){source.stop();source.disconnect();source=null}
  }
  function play(offset,pace){
    stop();
    if(!window.AudioContext||offset>=duration)return;
    if(!ac){
      ac=new AudioContext();volume=ac.createGain();volume.connect(ac.destination);
      volume.gain.value=muted?0:1;
      buffer=ac.createBuffer(2,rate*duration,rate);
      render().forEach((channel,i)=>buffer.copyToChannel(channel,i))
    }
    ac.resume();
    source=ac.createBufferSource();source.buffer=buffer;
    source.playbackRate.value=pace;source.connect(volume);source.start(0,offset)
  }
  function mute(){
    muted=!muted;
    if(volume)volume.gain.setTargetAtTime(muted?0:1,ac.currentTime,.01);
    return muted
  }
  return {play,stop,mute}
})();
