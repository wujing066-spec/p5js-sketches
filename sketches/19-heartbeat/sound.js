/* 每一对低鼓动和轻回音分别对应主收缩和第二次小幅回扣。 */
const HeartSound=(()=>{
  const beats=[7.45,8.36,9.25,10.15,11.04,11.95],duration=13,rate=48000;
  function pcm(){
    const x=new Float32Array(rate*duration);
    let seed=9215,pk=0;
    function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;}
    function sound(start,f,amp,short){
      const i0=Math.round(rate*start),d=short?.055:.075;
      let brown=0,hiss=0,ring=0;
      for(let i=0;i<rate*.65;i++){
        const t=i/rate,u=t/d;
        brown+=.029*(rand()-brown);hiss+=.095*(brown-hiss);
        ring+=.008*(hiss-ring);
        const body=2*Math.PI*f*(t+.025*(1-Math.exp(-t/.027)));
        const air=2*Math.PI*(f*1.93*t+.31*(1-Math.exp(-t/.017)));
        const attack=1-Math.exp(-t/.006);
        const v=.78*Math.sin(body)+.26*Math.sin(air+.23)+.13*Math.sin(body*2.88+.52)*Math.exp(-u);
        x[i+i0]+=amp*attack*(Math.exp(-u)*v+Math.exp(-u*.85)*(1.32*hiss+1.65*ring)+
          .23*Math.exp(-u*.67)*Math.sin(2*Math.PI*(f*.76)*t-.4));
      }
    }
    beats.forEach((s,i)=>{
      const a=[.85,.98,1,.985,.94,.82][i];
      sound(s,49.6+rand()*.78,a,false);
      sound(s+.247,62.5+rand(),a*.59,true);
    });
    // 短暂的低频余响，开头留静。
    let room=0;
    for(let i=0;i<x.length;i++){
      room+=.025*(x[i]-room);
      if(i+2952<x.length)x[i+2952]+=.165*room;
      x[i]=Math.tanh(x[i]*1.12);pk=Math.max(pk,Math.abs(x[i]));
    }
    for(let i=0;i<x.length;i++)x[i]*=.80/pk;
    return x;
  }
  return {beats,rate,duration,pcm};
})();
if(typeof module!=='undefined')module.exports=HeartSound;
