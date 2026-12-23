/* 世界坐标为 1200 × 1600。先计算笔画小块的运动，再按时间取样，可逐帧来回看。 */
const lettersOnPage=[];
const framesPerSec=120, endTime=13;
const passes=[
  {start:2.22, end:4.45, y:292, low:155, high:413, rake:.185},
  {start:5.32, end:7.52, y:488, low:341, high:602, rake:.135},
  {start:8.45, end:11,   y:746, low:565, high:892, rake:.21}
];
const shots=[
  [.7,'日记原貌','完整的日记与伞下的小蜗牛。'],
  [1.99,'左上入画','蓝色扫把从左上方入画，扫柄朝向镜头。'],
  [3.14,'扫过开头','扫毛贴着纸面，把日期和开头两行推向右侧。'],
  [6.66,'再扫中段','上方露出横线，中间三行被推到页边。'],
  [10.24,'扫出页外','最后四行越过纸边，散到蓝色桌面。'],
  [12.35,'留下一幅画','扫把退出画面，伞下的小蜗牛留在原地。']
];
const clip01=t=>Math.min(1,Math.max(t,0));
const ease=t=>t*t*(3-2*t);
const mixPose=(x,y,t)=>x+(y-x)*t;
const sine=t=>Math.sin(Math.PI*t);
function fixed(n) {
  const s=Math.sin(n*94.721+1389.11)*84732.751;
  return s-Math.floor(s);
}
function sweepPose(t){
  if(t<.95||t>=11.95)return null;
  if(t<passes[0].start){
    const u=(t-.95)/(passes[0].start-.95);
    return {x:mixPose(-105,278,.72*u+.28*ease(u)),y:mixPose(-38,292,ease(u)),
      angle:mixPose(.48,.185,ease(u)),lift:1-ease(u),pass:-1};
  }
  for(let i=0;i<3;i++){
    const s=passes[i],n=passes[i+1];
    if(t<s.end) {
      const u=(t-s.start)/(s.end-s.start), accel=.57*u+.43*u*u;
      return {x:278+1105*accel,y:s.y+14*sine(1.2*u)-6*sine(2*u),
        angle:s.rake-.15*Math.sin(u*3.45)+.067*u,lift:0,pass:i};
    }
    if(n&&t<n.start) {
      const u=(t-s.end)/(n.start-s.end);
      return {x:mixPose(1383,278,ease(u))+80*Math.sin(2*Math.PI*u)*sine(u),
        y:mixPose(s.y-8.23,n.y,ease(u))-209*sine(u),
        angle:mixPose(s.rake+.112,n.rake,ease(u))-.4*sine(u),
        lift:sine(u),pass:-1};
    }
  }
  const u=(t-11)/.95;
  return {x:1383+840*u,y:738-284*ease(u),angle:.322+.60*ease(u),lift:ease(u),pass:-1};
}
function bristleFront(p,y) {
  const d=(y-p.y)/Math.cos(p.angle);
  return p.x-Math.tan(p.angle)*(y-p.y)-.00055*d*d;
}
const tracks=[];
function planMotion(){
  const fps=framesPerSec,dt=1/fps,N=fps*endTime;
  for(let pass=0;pass<passes.length;pass++){
    const s=passes[pass];
    const bodies=lettersOnPage.filter(g=>g.pass===pass).map((g,i)=>{
      const id=pass*100+i;
      const b={...g,vx:0,vy:0,a:0,omega:0,first:Infinity,free:false,
        index:id,spin:fixed(id+74)<.5?-1:1,air:0,z:0,
        mass:(g.r/24)**1.4,drag:1.45+.72*fixed(id+61),
        path:new Float32Array((N+1)*4)};
      tracks.push(b);return b;
    });
    function wake(b,t,force){
      if(b.first!==Infinity)return;
      b.first=t;
      const st=fixed(b.index+20);
      b.vx=force*(1.05+st*.42);
      b.vy=(fixed(b.index*3)-.53)*232;
      b.omega=b.spin*(1.5+4.4*st);
      b.air=46+st*47;
    }
    for(let k=0;k<=N;k++){
      const t=k/fps,p=sweepPose(t),act=p?.pass===pass;
      const speed=act?1105*(.57+.86*(t-s.start)/(s.end-s.start))/(s.end-s.start):0;
      for(const b of bodies) {
        if(b.x>1260)continue;
        if(b.first===Infinity&&act&&b.x-b.r<=bristleFront(p,b.y))
          wake(b,t,speed);
        if(t<b.first)continue;
        b.vx*=1-(b.free ? .23 : b.drag)*dt;
        b.vy*=1-1.38*dt;
        b.omega*=1-.80*dt;
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.omega*dt;
        b.air-=840*dt;b.z=Math.max(0,b.z+b.air*dt);
        if(b.z<=0)b.air=0;
        if(!b.free&&b.x>1068) {
          b.free=true;
          b.vx=Math.max(b.vx,385+fixed(b.index+427)*240);
          b.vy+=(fixed(b.index+55)-.5)*441;
          b.air=66+fixed(b.index+189)*82;
          b.omega+=b.spin*(1.8+fixed(b.index+744)*3.5);
        }
      }
      if(act){
        for(let iter=0;iter<6;iter++) {
          for(let i=0;i<bodies.length;i++){
            const b=bodies[i];
            if(b.x>1248||b.first===Infinity)continue;
            const x=bristleFront(p,b.y)+b.r-3;
            if(b.x<x&&!b.free){
              b.x=x;
              b.vx=Math.max(b.vx,speed*(1.01+.08*fixed(b.index+11)));
              b.vy-=Math.sin(p.angle)*2.6;
            }
            if(b.y>s.high&&b.x<1076){b.y=s.high;b.vy=-Math.abs(b.vy)*.59;}
            if(b.y<s.low&&b.x<1076){b.y=s.low;b.vy=Math.abs(b.vy)*.56;}
            for(let j=0;j<bodies.length;j++) {
              if(i===j)continue;
              const o=bodies[j];
              if(j<i&&o.first!==Infinity)continue;
              const dx=o.x-b.x,dy=o.y-b.y,dist=b.r+o.r+2;
              if(Math.abs(dx)>dist||Math.abs(dy)>dist)continue;
              const d=Math.hypot(dx,dy)||.001;
              if(d>=dist)continue;
              if(o.first===Infinity)wake(o,t,Math.max(70,b.vx*.57));
              const nx=dx/d,ny=dy/d,sep=(dist-d)*.83;
              const f=b.mass/(b.mass+o.mass);
              b.x-=nx*sep*(1-f);b.y-=ny*sep*(1-f);
              o.x+=nx*sep*f;o.y+=ny*sep*f;
              const approach=(b.vx-o.vx)*nx+(b.vy-o.vy)*ny;
              if(approach<=0)continue;
              const impulse=approach*1.26;
              b.vx-=nx*impulse*(1-f);b.vy-=ny*impulse*(1-f);
              o.vx+=nx*impulse*f;o.vy+=ny*impulse*f;
              if(approach>38){
                const bump=(ny+.22)*approach*.004;
                b.omega=Math.max(-7,Math.min(7,b.omega+bump));
                o.omega=Math.max(-7,Math.min(7,o.omega-bump));
              }
            }
          }
        }
      }
      const bias=4*k;
      for(const b of bodies) {
        b.path[bias]=b.x;b.path[bias+1]=b.y;b.path[bias+2]=b.a;b.path[bias+3]=b.z;
      }
    }
  }
}
function paintLetters(g,t){
  const h=t*framesPerSec,k=4*Math.floor(h),k2=Math.min(framesPerSec*endTime*4,k+4),f=h%1;
  const positions=[];
  for(const b of tracks) {
    const x=mixPose(b.path[k],b.path[k2],f);
    if(x>1254)continue;
    const y=mixPose(b.path[k+1],b.path[k2+1],f);
    const a=mixPose(b.path[k+2],b.path[k2+2],f);
    const z=mixPose(b.path[k+3],b.path[k2+3],f);
    g.save();g.translate(x,y-z);g.rotate(a);
    if(t>b.first) {
      const strength=clip01((t-b.first)*12);
      g.shadowOffsetX=(1+z*.25)*strength*2;
      g.shadowOffsetY=(2+z*.64)*strength*2;
      g.shadowBlur=(2+z*.6)*strength*2;
      g.shadowColor='rgba(28,26,22,.38)';
      g.scale(1+z*.008,1+z*.008);
    }
    g.drawImage(b.tile,-48,-48,96,96);g.restore();
    positions.push([b.ch,x,y,t>=b.first]);
  }
  return positions;
}
