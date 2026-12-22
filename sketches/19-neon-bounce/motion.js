// 踏面高度与有效半宽，像素坐标对应原图 900 × 1200。最后一个点在画面外。
const treads = [348,361,375,391,407,428,449,471,509,550,599,657,723,807,907,1026,1172,1420];
const halfSpans = [110,114,119,124,129,134,170,214,232,255,283,315,353,402,425,438,438,455];
const anchors = [0,3,5,7,9,11,13,15,17];
const textSizePx=54;
const foot=Math.round(textSizePx*.48);
const waves = [
  // 每一行是一批字，每个字用 [色相, 相对中心的横向位置百分比] 表示。
  [[328,0]],
  [[184,-73],[40,73]],
  [[10,-90],[150,0],[268,90]],
  [[52,-96],[212,-32],[315,32],[168,96]],
  [[335,-100],[145,-50],[275,0],[32,50],[190,100]],
  [[45,-100],[255,-50],[355,0],[182,50],[70,100]],
  [[275,-100],[203,-50],[35,0],[154,50],[315,100]]
];
const tracks=[];
waves.forEach((wave,w)=>{
  wave.forEach(([hue,slot],index)=>{
    const start=1.92*w+index*.24; // 每批间隔 1.92 秒，批内相隔 0.24 秒。
    const id=tracks.length;
    const speed=1+.054*Math.sin(id*3.78);
    const drift=Math.sin(w*2.9+1)*.5;
    const route=anchors.map((i,k)=>{
      const strength=Math.min(1,(i-3)/6);
      const variance=(wave.length===1?36:wave.length<4?27:17);
      const wind=wave.length<4?13:8;
      const offset=(wind*Math.sin(k*2.5+w*1.8)+variance*Math.sin(id*3.4+k*2.1+drift));
      return i<=3?slot:Math.max(-99,Math.min(99,slot*(1-.22*strength)+offset*strength));
    });
    tracks.push([start,hue,speed,route]);
  });
});
const mix = (a,b,u) => a+(b-a)*u;
const clamp = x => Math.max(0,Math.min(1,x));
function makeTrack([start,hue,speed,route],id) {
  let time = start + 0.42;
  const land = treads.map((y,i)=>{
    let k=0;
    while(anchors[k+1]<i) k++;
    const pct=mix(route[k],route[k+1],(i-anchors[k])/(anchors[k+1]-anchors[k]));
    const x=450+halfSpans[i]*pct/100 + (i<6?.4:8)*Math.sin(id*4.71+i*1.57);
    const h=(35+0.23*(y-348)**0.88)*(1+.096*Math.sin(id*4.3+i*1.9));
    const g=2800+3*(y-348);
    const t=time;
    const rise=Math.sqrt(2*h/g);
    const fall=Math.sqrt(2*(h+(treads[i+1]||y)-y)/g);
    time+=(rise+fall)/speed*(.663+.44*clamp((i-5)/6)+.15*clamp((i-9)/5));
    return {x,y,t,h,apex:rise/(rise+fall)};
  });
  return {id,start,hue,land};
}
const letters = tracks.map(makeTrack);
function sample(ball,t) {
  const {id,start,land}=ball;
  if(t<start || t>=land[land.length-1].t) return null;
  const i=land.findIndex(p=>p.t>t)-1;
  const b=land[i+1];
  if (i<0) {
    const u=(t-start)/(b.t-start);
    const sign=id%2?-1:1;
    return {i,u,x:b.x+(id<6?sign*16:0)*(u-1),y:b.y-foot-(152+id%3*12)*(1-u*u),
      r:sign*(u-1)*.3,alpha:clamp(u*4),base:b.y,bounce:(1-u*u)*260};
  }
  const a=land[i];
  const u=(t-a.t)/(b.t-a.t);
  const x=mix(a.x,b.x,u);
  const base=mix(a.y,b.y,u);
  const bounce=u*(1-u)*a.h/(a.apex*a.apex);
  const r=Math.sin(Math.PI*u)*(.26*Math.sin(1.78*i+id*2.13+.8)+.0021*(b.x-a.x));
  return {i,u,x,y:base-bounce-foot,r,alpha:1,base,bounce};
}

// 为避免密集段重叠，对各级台阶的落点做微调。
const shifts=[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0,0,5.4,-0.5,-0.7,-0.4,-0.1,0,0,0,0],
[0,0,0,0,0,-0.1,-1.5,-8,-19.5,-20.7,-9.3,-1.6,-0.5,-3.2,-9.2,-10.9,-5.4,-1.1],
[-1,-1.3,-0.7,-0.7,-3.1,-7.6,-7.8,3.6,18.6,17.4,-0.4,-13.7,-10.8,-1.7,6.4,11.3,7.7,2.2],
[-0.9,-2.7,-1.8,3,8.3,7.4,1.5,-5.4,-14,-10.6,4.6,7.7,2.7,0.4,0,0,0,0],
[-1,-0.6,-1,-0.4,1.2,2,2.5,7.3,17.8,19.7,9.4,-4.8,0.2,0,0,0,0,0],
[0,0,0,0,0,-0.3,-2.7,-8.7,-11.3,-6.1,-1.3,-0.4,-2.1,-6.2,-7.3,-3.5,-0.7,29.1],
[0,0,-0.2,-1.4,-3.7,-2.1,6.1,11,5.7,-2.7,-10.5,-10.3,-0.3,6.5,3.9,-1.2,-3.9,-2.9],
[-0.7,-1.5,-1.1,1.7,4,1,-3.5,-3.7,-0.9,3.4,10.1,11.5,2,-14.6,-26.4,-17.6,-2.1,3.1],
[-1.3,-2.2,-1.2,0.2,1.6,2.3,1.3,-1,-6.4,-11.9,-9.1,1.8,17.8,25.8,12.9,-0.8,-2.4,-0.7],
[-1.4,-1,-0.6,0,2.3,1.7,0.8,2.2,7.6,12,8.7,3.1,0.6,0.6,2.7,4.8,3.6,1.1],
[0,0,0,0,0,0,-0.4,5.8,-10.8,-14.9,-8.4,-1.9,-0.2,0,0,0,0,0],
[0,0,0,-0.1,-0.9,-3.3,-3.6,4.4,12,7.9,1.5,-2.6,-7.9,-9.3,-4.6,-0.9,-0.1,0],
[-0.3,-0.6,-0.4,0.2,1.9,5,6.5,3.2,-4.8,-10.6,-7.2,-0.2,6.2,9.6,6.1,1.6,0.2,0],
[-1.7,-2.7,-1.7,-1,-2.7,-5.2,-3.9,3.1,8.4,3.3,-7.5,-13.3,-8.2,-2.1,-0.2,0,0,0],
[-1,-1.4,-1,0.4,4.5,5.9,5.2,3.4,1.6,-5.4,9.5,13.3,7.7,1.8,0.2,0,0,0]];
letters.forEach((l,i)=>l.land.forEach((g,k)=>{g.x+=shifts[i]?.[k]??0}));
