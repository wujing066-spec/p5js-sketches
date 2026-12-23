const order=[5,4,13,14,15,1,7,8,2,6,10,12,11,9,3,0,16,17,18,19];
const strikes=[6.20,7.33,7.73,8.13,8.53,8.86,9.16,9.43,9.68,9.92,10.14,10.34,10.52,10.68,10.82,10.94,11.05,11.15,11.23,11.3];
const off=[17.37,17.01,17.46,17.22,17.38,18.87,16.98,17.48,17.11,17.33,17.57,16.84,17.02,17.21,16.78,17.48,16.95,17.23,16.67,17.38];
const sign=[-1,1,-1,1,1,-1,1,-1,1,-1,-1,-1,1,-1,1,-1,1,1,-1,1];
const sstep=(t,a,b)=>easeRange(a,b,t);
const clip1=x=>Math.max(-1,Math.min(1,x));
const pulse=(t,a,w)=>Math.exp(-(((t-a)/w)**2));
const ramp=(t,a,b)=>.5-.5*cs(pi*clamp01((t-a)/(b-a)));
function makeSurface(w,h,trans=true){
  const v=document.createElement('canvas');v.width=w;v.height=h;
  const ctx=v.getContext('2d',{alpha:trans,willReadFrequently:true});
  ctx.imageSmoothingQuality='medium';return ctx;
}
let prepared=false;
const drops=[];
function buildScene(){
 if(prepared)return;prepared=true;
 for(const m of plates){
   const i=m.id,n=order.indexOf(i),rng=hashRand(260+i*71);
   m.hit=strikes[n];m.dip=off[i];m.osc=3.06+rng()*.42;
   m.swirl=(rng()-.5)*2.01;m.tilt=(rng()-.5)*.36;m.amplitude=(m.b*.33+7)*sign[i];
   m.glide=(rng()-.5)*161;
   m.g=i===5?4480:2010+rng()*515;
   m.first=11.815+(n===0?0:.11+.066*n+.16*rng());
   m.starTheta=pi*2*rng();m.colorMix=rng();
   m.glimmer=1.1+1.2*rng();
   // Cache the fractured lens and the specular surfaces on its two sides.
   const g=makeSurface(m.full.width,m.full.height);
   g.scale(2,2);g.translate(m.r,m.r);
   paintMirror(g,m,false);fracture(g,m,1,-1);
   m.broken=g.canvas;
   const chips=m.fractures.shards;
   const minRel=Math.min(...chips.map(p=>p.release));
   for(const p of chips){
     p.detach=m.first+(p.release-minRel)*.929;
     const X=p.vertices.map(v=>v[0]),Y=p.vertices.map(v=>v[1]);
     const x0=Math.floor(Math.min(...X))-2,y0=Math.floor(Math.min(...Y))-2;
     const w=Math.ceil(Math.max(...X))-x0+2,h=Math.ceil(Math.max(...Y))-y0+2;
     p.crop={x:x0-p.mid[0],y:y0-p.mid[1],w,h};
     const mat=makeSurface(w*2,h*2);
     mat.scale(2,2);mat.translate(-x0,-y0);
     mat.save();mat.clip(p.flat);
     mat.drawImage(m.broken,-m.r,-m.r,2*m.r,m.high);
     mat.restore();
     mat.strokeStyle=p.bright>.4?'#c6efffcc':'#fff0e4ac';mat.lineWidth=.42;mat.stroke(p.flat);
     p.image=mat.canvas;
     p.axis=2*pi*rng();p.wobble=rng()*1.8-.9;
     p.cz=.1-rng()*.2;p.norm=2+.8*rng();
     p.glare=cs(p.axis)>.1?'#80ebfc':'#ff9d92';
     p.g2=p.gravity*.5;
     const remain=15.48-p.detach;
     p.g2=hi(p.g2,(H+104-m.y-p.mid[1]-p.vy*remain)/(remain*remain));
     p.distance=rng();drops.push([m,p]);
   }
   m.last=Math.max(...chips.map(p=>p.detach));
 }
 drops.sort((a,b)=>a[1].distance-b[1].distance);
 window.cueData=plates.map(m=>({id:m.id,x:m.x,y:m.y,t:m.hit,drop:m.dip,exit:m.dip+Math.sqrt((H-m.y+m.b+33)/m.g),first:m.first,last:m.last}));
}
function tiny(c,x,y,r,rr,clr,alpha,theta=0){
  if(alpha<=.006)return;
  c.save();c.translate(x,y);c.rotate(theta);c.scale(r,rr);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba('+clr+','+alpha+')');
  g.addColorStop(.3,'rgba('+clr+','+alpha*.4+')');
  g.addColorStop(1,'rgba('+clr+',0)');
  c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
// Grazing light skims the lens, then moves on to the next mirror.
function sweep(c,m,t,amount){
  const phase=t*2.58+m.phase*2;
  const a=.4*sn(phase*.48)-.36;
  const u=.99*sn(phase*.65+m.id*.38);
  c.save();glassPath(c,m);c.clip();c.globalCompositeOperation='lighter';
  c.rotate(a);const h=m.b*u;
  const gg=c.createLinearGradient(0,h-.6*m.b,0,h+.45*m.b);
  for(const [i,color] of [[0,'#03011700'],[.35,'#14499731'],[.5,'#9cefff43'],[.59,'#ffeaa73a'],[.62,'#f95f8844'],[1,'#ff929b00']])gg.addColorStop(i,color);
  c.globalAlpha*=amount*.8;c.fillStyle=gg;c.fillRect(-m.a*2,-m.b*2,m.a*4,m.b*4);
  c.restore();
}
function scintillate(c,m,t,pow){
  if(pow<.001)return;
  const ang=m.starTheta+.23*sn(t*.96+m.phase);
  const k=Math.pow(.5+.5*sn(m.glimmer*t*2.03+m.phase*5),6)*pow;
  if(k>.02) sparkle(c,(m.a+7*m.k)*cs(ang),(m.b+8*m.k)*sn(ang),(10+27*k)*m.k,m.colorMix>.6?'255,188,127':'124,207,255',k,-.85+.19*sn(t*2));
  const k2=(.5+.5*cs(m.glimmer*t*2+m.phase*2))**9*pow;
  if(k2>.04)sparkle(c,(m.a+10*m.k)*cs(ang+2.7),(m.b+10*m.k)*sn(ang+2.7),7+13*k2,'255,185,223',k2,.54);
}
function moveMirror(c,m,t){
  const {id:i,x,y}=m;
  const opening=t<3.5, hero=i===5;
  const focus=sstep(t,3.5,3.68)-sstep(t,7.11,7.34);
  const hide=sstep(t,4.3,5.89)-sstep(t,7.094,7.30);
  const alpha=hero?1:(1-.23*focus)*(1-hide);
  if(alpha<.001)return;
  const elapsed=t-m.hit;
  let dx=0,dy=0,spin=0,tilt=0,vy=0;
  if(opening){
    const a=(t-3.5)*m.osc;
    spin=sign[i]*.047*sn(a*.79);
    dy=m.amplitude*(sn(a)+.112*sn(2*a));dx=2.4*sn(a*1.24);
    vy=m.amplitude*m.osc*(cs(a)+.224*cs(2*a));
  }
  if(t>16.495){
    const dt=hi(0,t-m.dip);
    const prep=ramp(t,m.dip-.17,m.dip-.006);
    const spinAmt=hero?.051:m.swirl*1.14;
    spin=(hero?-.022:m.tilt)*prep+spinAmt*dt;
    dy=dt*dt*m.g-5*sn(prep*pi);dx=hero?0:dt*m.glide;
    vy=2*dt*m.g;
    tilt=dt*(hero?.19:m.colorMix*1.36-.68);
    if(y+dy>H+m.b+230)return;
  }
  const pivot=m.length*.34;
  c.save();c.translate(x+dx,y+dy+pivot);c.rotate(spin);c.scale(cs(tilt),1);c.translate(0,-pivot);
  c.globalAlpha=alpha;c.globalCompositeOperation='screen';
  const empty=t>=m.first;
  if(t>16.5&&vy>300){
    c.save();
    const lag=.018;
    for(let j=1;j<5;j++){
      c.save();c.translate(0,-j*vy*lag/4);c.globalAlpha=.068*(1-j*.17);
      paintMirror(c,m,true);c.restore();
    }
    c.restore();
  }
  if(elapsed<0||empty||elapsed<(hero?.58:.26)){
    paintMirror(c,m,empty);
  }else{
    c.drawImage(m.broken,-m.r,-m.r,m.r*2,m.high);
  }
  c.globalCompositeOperation='source-over';
  if(opening){
    sweep(c,m,t,1-sstep(t,3.25,3.5));
    scintillate(c,m,t,1-sstep(t,3.32,3.5));
  }else if(hero&&t<6.2){
    const q=sstep(t,3.5,3.79);
    const gl=q*(.53+.46*pulse(t,3.95,.21)+.26*pulse(t,5.79,.23)+.54*pulse(t,6.19,.052));
    sparkle(c,4.5,4,(39-22*sstep(t,4.25,5.8))*gl+3,'202,236,255',gl,.07+.29*(t-3.5));
    tiny(c,4,4,100,2.5,'141,227,255',gl*.27);
    sweep(c,m,1.8+(t-4.2)*.75,sstep(t,4.2,5.22)*(1-sstep(t,5.4,5.91))*.5);
  }
  if(elapsed>=0&&elapsed<(hero?.58:.26)){
    const age=elapsed+(hero?.028:.016);
    fracture(c,m,age,-1);
    const [ox,oy]=m.fractures.origin;
    const impulse=Math.exp(-age*(hero?12:18));
    sparkle(c,ox,oy,(hero?118:74)*impulse,'200,235,255',lo(1,impulse*1.7),-.2+.17*age);
    tiny(c,ox,oy,(hero?256:146),2.7,'159,219,255',.96*impulse,-.04);
    tiny(c,ox,oy,155,118,'168,222,253',.61*impulse);
    const arcs=m.fractures.rays;
    if(age<.27){
      c.save();glassPath(c,m);c.clip();
      for(let j=0;j<arcs.length;j+=2){
        const pts=arcs[j].R;
        const k=clamp01(age*(hero?5.26:9.6)*(1.1+sn(1.1*j)*.2))*11.999;
        const [xx,yy]=between(pts[k|0],pts[(k|0)+1],k%1);
        sparkle(c,xx,yy,hero?8:5,'161,236,252',1-sstep(k,10.8,12),.49);
      }c.restore();
    }
  }
  if(t>16.5){
   scintillate(c,m,t,sstep(t,m.dip-.16,m.dip+.14));
   if(hero&&t>18.33){
      const a=pulse(t,18.722,.122);
      sparkle(c,7,-m.b-32,5+57*a,'255,197,119',lo(1,a*1.45),.68-.55*(t-18.5));
      tiny(c,7,-m.b-32,141,1.5,'255,204,147',a*.82);
   }
  }
  c.restore();
}
function fallingShard(c,m,p,t){
  if(t<m.first)return;
  const dt=hi(0,t-p.detach);
  const [mx,my]=p.mid,A=p.axis;
  let x=m.x+mx+p.vx*dt,y=m.y+my+p.vy*dt+p.g2*dt*dt;
  if(x< -160||x>W+160||y>H+150)return;
  const tip=p.flip*dt,angle=p.spin*dt,csT=cs(tip),snT=sn(tip);
  const scale=1/(1+p.cz*dt);
  const bright=(.5+.5*cs(2*tip+1.3*p.lean+angle))**11;
  const sparkleQ=sstep(dt,0,.14)*bright;
  const {x:u,y:v,w,h}=p.crop;
  c.save();
  c.translate(x,y);
  if(dt>.001){
    c.rotate(angle+A);
    c.scale(scale*csT,scale);c.rotate(-A);
  }
  c.drawImage(p.image,u,v,w,h);
  if(dt>.001){
    c.translate(-mx,-my);
    c.globalCompositeOperation='lighter';
    c.globalAlpha=(.095+.53*bright)*sstep(dt,0,.19);
    c.fillStyle=bright>.61?'#fff9ec':p.glare;c.fill(p.flat);
    c.globalAlpha=lo(.85,mag1(snT)*.8)*sstep(dt,0,.19);
    c.strokeStyle=p.bright<.5?'#ffdbc0':'#a7eaff';c.lineWidth=1.04;c.stroke(p.flat);
  }
  c.restore();
  if(sparkleQ>.27 && p.mag>178) sparkle(c,x,y,12*lo(1.7,p.mag/519)*sparkleQ,'186,220,255',.83*sparkleQ,angle+.3);
}
function dustFall(c,t){
  if(t<11.8||t>=15.5)return;
  const rnd=hashRand(418);
  for(let i=0;i<875;i++){
    const x0=rnd()*W,y0=rnd()*H*.81;
    const age=t-(11.88+rnd()*1.87);
    const v=388+rnd()*317;
    const x=x0+(rnd()-.5)*204*age,y=y0+v*age*age;
    const r=rnd()**2,light=rnd();
    if(age<0||x<0||x>W||y>H)continue;
    const a=(.5+.5*sn(i+7*age))**3;
    const f=sstep(age,0,.11)*(1-sstep(t,15.2,15.5));
    c.save();c.globalAlpha=f*(.49+.48*a);
    c.strokeStyle=i%3===0?'#ffe5d9':'#8bcaff';c.lineWidth=.3+.8*r;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(x-x0)*.003,y-lo(13,age*7+1));c.stroke();c.restore();
    if(r>.63&&a>.35)sparkle(c,x,y,(4+light*9)*a,'227,233,255',f*.87,-.54);
  }
}
