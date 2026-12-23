/* 《掌心》时间轴，坐标以 750 × 1000 的画纸为准。 */

const cap01=n=>Math.max(0,Math.min(1,n));
const ease01=(a,b,t)=>{const u=cap01((t-a)/(b-a));return u*u*(3-2*u)};
const lerpN=(a,b,t)=>a+(b-a)*t;
function trackAt(t,keys){
  let i=0;
  while(i<keys.length-2 && keys[i+1][0]<t)i++;
  const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];
  const w=c[0]-b[0],u=cap01((t-b[0])/w);
  return b.slice(1).map((v,j)=>{
    ++j;
    const m=b===a?0:(c[j]-a[j])*w/(c[0]-a[0]),n=c===d?0:(d[j]-b[j])*w/(d[0]-b[0]);
    return lerpN(v,c[j],u*u*(3-2*u))+u*(1-u)*((1-u)*m-u*n);
  });
}
const joints=[[265,360],[509,467],[295,660]];
function handWarp(id,hold){
  // 沿每只手的掌指关节向指尖增加位移。拇指单独向掌心对握。
  const bendPoint=(x,y)=>{
    if(id===0){
      const u=ease01(319,160,x+.32*(392-y)),f=ease01(323,485,y);
      const r=ease01(151,260,x);
      return [x+hold*(13*u+6*f),
        y+hold*(9*u+7*r*f)];
    }
    if(id===1){
      const f=ease01(469,337,y-0.23*(480-x))*ease01(346,384,x);
      const a=ease01(273,340,x)*(1-ease01(350,439,x))*ease01(517,440,y)*ease01(378,415,y);
      const z=ease01(396,580,x);
      return [x+hold*(9*a-f*(7+5*z)),
        y+hold*(17*f-12*a)];
    }
    const u=ease01(316,128,x),z=ease01(492,675,y);
    return [x+hold*(12*u+5*z-14*ease01(475,639,x)*ease01(622,522,y)),
      y-hold*(14*u+7*(1-z)-18*ease01(505,635,x)*ease01(632,525,y))];
  };
  bendPoint.cache=new Map();
  return bendPoint;
}
function pressure(t){
  let p=0;
  for(const s of HeartSound.beats){
    const d=t-s;
    if(d<-.07||d>.86)continue;
    const hump=(a,b,c)=>ease01(a,b,d)*(1-ease01(b,c,d));
    p+=hump(-.05,.10,.37)+.46*hump(.188,.32,.57)-.12*hump(.46,.62,.83);
  }
  return p;
}
function poses(t){
  return joints.map(([x,y],i)=>{
    const p=pressure(t-[.012,0,.042][i]);
    const v=handWarp(i,p);
    return ()=>{
      ctx.save();
      ctx.translate(x+[5,-9,7][i]*p,y+[12,1,-15][i]*p);
      ctx.rotate([.01,-.025,.023][i]*p);
      ctx.scale(1-.021*p,1-.014*p);ctx.translate(-joints[i][0],-joints[i][1]);
      bend=v;
    };
  });
}
function releasePose(){bend=null;ctx.restore();}
function settled(t,onlyHands=false){

  const [up,left,below]=poses(t);
  if(!onlyHands){
    const p=pressure(t-.038);
    ctx.save();ctx.translate(375,506-5*p);
    ctx.scale(1-.052*p,1-.061*p);
    ctx.rotate(-.024*p);ctx.translate(-375,-506);
    heartBody();ctx.restore();
  }
  left();middleBase();releasePose();
  up();topHand();releasePose();
  left();frontHand();releasePose();
  below();bottomHand();releasePose();
}
