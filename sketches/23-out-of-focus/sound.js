// 裂纹冲击、碎玻璃颗粒和重金属回声均由镜片的运动时间表触发。
const PrismSound=(()=>{
  const rate=48000,total=20*rate;
  function pcm(){
    const L=new Float32Array(total),R=new Float32Array(total);
    let seed=78215;
    const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
    function hit(t,pan,f,dur,v,sharp){
      const start=Math.round(rate*t),end=Math.min(total,start+Math.round(dur*rate));
      const l=Math.sqrt((1-pan)*.5),r=Math.sqrt((1+pan)*.5);
      const w=2*Math.PI*f/rate,m=1.5+rnd()*.18;
      let h=0;
      for(let i=start;i<end;i++){
        const j=i-start,a=j*w,u=j/(dur*rate);
        h+=(.14+.58*sharp)*(rnd()*2-1-h);
        const z=v*(1-Math.exp(-.082*j))*(Math.exp(-6*u)*(.54*Math.sin(a)+.32*Math.sin(a*m)+.18*Math.sin(a*2.37))+
          1.82*h*Math.exp(-48*u))*(1-u);
        L[i]+=z*l;R[i]+=z*r;
      }
    }
    for(const m of plates){
      const pan=.85*(2*m.x/W-1),v=m.id===5?1:.56;
      hit(m.hit,pan,128+80*rnd(),.42,v,.77);
      hit(m.hit+.006,pan,1010+520*rnd(),1.21,v*.47,1);
      for(let j=0;j<21;j++)hit(m.hit+.126*rnd()**2,pan,1900+3400*rnd(),.04+rnd()*.38,v*.17,1);
      for(let j=0;j<33;j++)hit(m.first+.016+rnd()*(15.49-m.first),pan*.73+.25*(rnd()-.5),780+rnd()*4100,.11+rnd()*.53,.052+.106*rnd(),.96);
      const last=m.id===5;
      hit(m.dip,pan,54+18*rnd(),.9,.27,.14);
      const exit=m.dip+Math.sqrt((H-m.y+m.b+33)/m.g);
      hit(exit,pan,last?93:132+53*rnd(),1.1,last?1:.57,.2);
      hit(exit+.013,pan,502+rnd()*104,1,last?.55:.28,.35);
    }
    let peak=0,hum=0;
    for(let i=0;i<total;i++){
      const t=i/rate;hum+=.017*(2*rnd()-1-hum);
      const low=(.025+.064*Math.exp(-((t-6.08)**2)*.52))*(Math.sin(2*Math.PI*48*t)+.42*Math.sin(2*Math.PI*72.15*t)+hum*7);
      const gain=Math.max(0,Math.min(1,t*2,(19.93-t)*2.4));
      L[i]=(L[i]+low+(R[i-6523]||0)*.22)*gain;R[i]=(R[i]+low+(L[i-8911]||0)*.25)*gain;
      peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
    }
    for(let i=0;i<total;i++){L[i]=.84*Math.tanh(L[i]*1.9/peak);R[i]=.84*Math.tanh(R[i]*1.9/peak)}
    return [L,R];
  }
  return {rate,pcm};
})();
