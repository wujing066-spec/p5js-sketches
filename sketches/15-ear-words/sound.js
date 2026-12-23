/* 每个碰撞事件合成一颗短音。浏览器播放器和导出视频共用同一条立体声波形。 */
function impactTrack({duration,hits}, rate=48000) {
  const size=Math.round(duration*rate);
  const left=new Float32Array(size), right=new Float32Array(size);
  const tau=2*Math.PI;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  for(let k=0;k<hits.length;k++){
    const {hit,seed,speed,punct,row,x}=hits[k];
    const onset=Math.round(rate*hit);
    let state=(Math.imul(541+seed,2654435761)>>>0)||1;
    const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};
    const pan=clamp((x/1086-.5)*1.1+(rng()-.5)*.25,-.42,.42);
    const lp=Math.sqrt(1-pan), rp=Math.sqrt(1+pan);
    const tone=(151+(6-row)*6.6)*(0.87+.25*rng())*(punct?1.35:1);
    const ring=tone*(3.3+rng()*1.75);
    const tick=1580+1100*rng();
    const density=hits.filter(other=>Math.abs(other.hit-hit)<.064).length;
    const amp=(.68+.36*rng())*Math.sqrt(speed/88)*(punct ? .49 : 1)/
      Math.sqrt(1+.38*(density-1))*(k===0?1.35:1);
    const hard=.6+.52*rng();
    let slow=0,fast=0,low=0,wood=0,body1=0,body2=0;
    const pole=.965, coeff=2*pole*Math.cos(tau*ring/rate);
    const length=Math.min(size-onset, Math.ceil(.32*rate));
    for(let n=0;n<length;n++){
      const t=n/rate;
      const noise=rng()*2-1;
      slow+=.095*(noise-slow);
      fast+=.46*(noise-fast);
      low+=.046*(slow-low);
      wood=coeff*body1-pole*pole*body2+noise*.005;
      body2=body1;body1=wood;
      const knock=Math.sin(tau*tone*(t+.0022*(1-Math.exp(-t/.003))))*.54*Math.exp(-t/.022);
      const body=.19*Math.sin(tau*ring*t)*Math.exp(-t/.013)
                +.105*Math.sin(tau*tick*t)*Math.exp(-t/.007)
                +.062*Math.sin(tau*ring*1.73*t)*Math.exp(-t/.031);
      const contact=hard*((fast-slow)*1.15*Math.exp(-t/.005)
                +(slow-low+wood)*1.34*Math.exp(-t/.013));
      const v=amp*(1-Math.exp(-t/.00031))*(knock+body+contact);
      left[onset+n]+=lp*v;
      right[onset+n]+=rp*v;
    }
  }
  // 让短促敲击有少量空间感，避免长尾遮住下一个字的起音。
  const dryL=left.slice(),dryR=right.slice();
  for(const [ms,level] of [[13,.09],[23,.074],[37,.052],[56,.031],[89,.022],[127,.011]]) {
    const d=Math.round(ms*.001*rate),d2=d+Math.round(.00185*rate);
    for(let i=d2;i<size;i++) {
      left[i]+=level*dryR[i-d];
      right[i]+=level*dryL[i-d2];
    }
  }
  for(let i=0;i<size;i++) {
    left[i]=.76*Math.tanh(left[i]*1.3);
    right[i]=.76*Math.tanh(right[i]*1.3);
  }
  return {left,right,rate};
}
if(typeof module!=='undefined')module.exports=impactTrack;
