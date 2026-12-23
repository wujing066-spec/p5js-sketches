// Pre-cut one glass mesh for each mirror. Adjacent triangles share points along radial cracks.
const len2=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const summ=(a,b)=>[a[0]+b[0],a[1]+b[1]];
function crystal(m){
  const rng=hashRand(384+m.id*163);
  const {a,b,rot,id}=m, hero=id===5;
  const at=(x,y)=>[cs(rot)*a*x-sn(rot)*b*y,sn(rot)*a*x+cs(rot)*b*y];
  const origin=hero?[4.5,4]:at((rng()-.5)*.65,(rng()-.5)*.58);
  const points=[],shards=[],rays=[],branches=[];
  const onEdge=angle=>at(cs(angle)*1.013,sn(angle)*1.013);
  const N=hero?13:8+Math.floor(rng()*5),phase=rng()*pi;
  function cutLine(A,B,spread,steps){
    const p=[A],dx=B[0]-A[0],dy=B[1]-A[1];
    let z=0;
    for(let j=1;j<steps;j++){
      const t=(j-.37+rng()*.71)/steps;
      z=z*.48+(rng()-.5)*spread;
      p.push([A[0]+dx*t+dy*z,A[1]+dy*t-dx*z]);
    }
    p.push(B);return p;
  }
  function addShard(vertices,band){
    const mid=vertices.reduce((sum,p)=>summ(sum,p),[0,0]).map(x=>x/vertices.length);
    const flat=new Path2D();
    flat.moveTo(...vertices[0]);
    let area=0;
    for(let j=0;j<vertices.length;j++){
      const p=vertices[j],q=vertices[(j+1)%vertices.length];flat.lineTo(...q);
      area+=p[0]*q[1]-q[0]*p[1];
    }
    flat.closePath();
    const offset=hero?6.8:4.8;
    const lean=between(origin,mid,.03);
    const displace=[(rng()-.5)*offset+lean[0]-origin[0],(rng()-.5)*offset+lean[1]-origin[1]];
    const mag=mag1(area)*.5;
    shards.push({vertices,flat,mid,band,mag,displace,rot:(rng()-.5)*.07,bright:rng(),flash:rng(),
      release:lo(1,Math.sqrt(mag)/53)*.49+rng()*.61+(band===0?-.11:0),
      spin:(rng()-.5)*7.1,flip:(1.4+rng()*7)*(rng()<.5?-1:1),
      vx:(rng()-.5)*289+mid[0]*.5,vy:-52-rng()*105, lean:rng()*6.27,
      gravity:1480+rng()*450,seed:rng()});
  }
  for(let i=0;i<N;i++){
    const theta=phase+(i+(rng()-.5)*.61)*pi*2/N;
    const end=onEdge(theta);
    const R=cutLine(origin,end,.047,12);
    points.push({theta,R});
    rays.push({R,w:(i%3===0?1.03:.58)+rng()*.35});
    for(let j=0;j<(hero?6:3);j++){
      const root=Math.floor(1+rng()*9);
      const start=R[root],side=rng()<.5?1:-1;
      const angle=theta+side*(.32+rng()*.8);
      const len=a*(.057+rng()*.32);
      const last=[start[0]+len*cs(angle),start[1]+len*sn(angle)];
      branches.push({pts:cutLine(start,last,.13,5),w:rng()*.32+.12});
    }
  }
  for(let i=0;i<N;i++){
    const l=points[i],r=points[(i+1)%N],R=l.R,T=r.R;
    const nextT=i===N-1?r.theta+2*pi:r.theta;
    const joints=[[0,0]];
    if(rng()<.88)joints.push([1+(rng()<.32?1:0),1+(rng()<.35?1:0)]);
    if(rng()<.9)joints.push([3+Math.floor(3*rng()),3+Math.floor(3*rng())]);
    if(rng()<.74)joints.push([6+Math.floor(5*rng()),6+Math.floor(5*rng())]);
    joints.push([12,12]);
    let cross=[origin];
    for(let j=1;j<joints.length;j++){
      const [u,v]=joints[j], [s,t]=joints[j-1],last=j===joints.length-1;
      const out=last?Array.from({length:13},(_,n)=>onEdge(mix(l.theta,nextT,n/12))):cutLine(R[u],T[v],.12,3+Math.floor(rng()*3));
      const left=R.slice(s,u+1),right=T.slice(t,v+1);
      if(last&&rng()>.30){
        const splitIndex=3+Math.floor(rng()*7);
        const fromLeft=rng()<.5;
        const fork=cutLine(fromLeft?R[s]:T[t],out[splitIndex],.062,6);
        const first=left.concat(out.slice(1,splitIndex+1),fork.slice(0,-1).reverse());
        const second=fork.concat(out.slice(splitIndex+1),right.slice(0,-1).reverse());
        if(fromLeft)second.push(...cross.slice(1,-1).reverse());
        else first.push(...cross.slice(1,-1).reverse());
        addShard(first,j);addShard(second,j);
      }else{
        addShard(left.concat(out.slice(1),right.slice(0,-1).reverse(),cross.slice(1,-1).reverse()),j-1);
      }
      cross=out;
    }
  }
  return {origin,shards,rays,branches};
}
function strokeLine(c,P,color,w) {
  c.beginPath();c.moveTo(...P[0]);
  for(let j=1;j<P.length;j++)c.lineTo(...P[j]);
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function facet(c,m,p,mobile,light){
  c.save();
  c.clip(p.flat);
  const [x,y]=p.mid;
  c.translate(x,y);
  c.rotate(p.rot);
  c.translate(-x+p.displace[0],-y+p.displace[1]);
  paintMirror(c,m,false);
  c.restore();
  const g=c.createLinearGradient(x-16,y-11,x+16,y+11);
  const blue=p.bright>.36;
  g.addColorStop(0,blue?'#03317c':'#5a163c');
  g.addColorStop(.47,blue?'#4cdbfc':'#fca480');
  g.addColorStop(.54,'#fbfbff');
  g.addColorStop(.72,blue?'#419aeb':'#ed797f');
  g.addColorStop(1,'#171d44');
  c.save();
  c.globalAlpha*=mobile?.25+light*.51:p.flash*.25;
  c.fillStyle=g;c.fill(p.flat);c.restore();
  c.save();
  c.strokeStyle='rgba(1,4,17,.86)';
  c.lineWidth=mobile?1.55:1.36;c.stroke(p.flat);
  c.translate(-.59,-.32);
  c.lineWidth=mobile?.99:.62;
  c.strokeStyle=mobile?(blue?'#c7efff':'#ffe1e7'):(blue?'rgba(197,239,255,.82)':'rgba(255,211,221,.82)');
  c.stroke(p.flat);c.restore();
}
function fracture(c,m,elapsed,fallAt){
  const {shards,rays,branches,origin}=m.fractures;
  const hero=m.id===5, speed=hero?1:2.25;
  const birth=elapsed*speed;
  const flash=clamp01(1-birth/.55), early=birth<.29;
  c.save();glassPath(c,m);c.clip();
  if(early){
    c.save();
    const jag=hashRand(51+m.id);
    c.beginPath();
    for(let q=0;q<54;q++){
      const angle=q*pi/27;
      const dist=lo(1,birth/.27)*(m.a+m.b)*(.44+jag()*.69);
      c.lineTo(origin[0]+dist*cs(angle),origin[1]+dist*sn(angle));
    }
    c.closePath();c.clip();
  }
  c.lineJoin='round';c.lineCap='round';
  for(const p of shards) {
    if(fallAt<=p.release)facet(c,m,p,false,0);
  }
  if(fallAt<=0) {
    for(const {R,w} of rays){
      strokeLine(c,R,'rgba(11,31,77,.38)',w*3.22);
      strokeLine(c,R,'rgba(2,1,14,.9)',w*2.22);
      c.save();c.translate(-.66,-.28);
      strokeLine(c,R,'rgba(124,211,255,.45)',w*1.99);
      strokeLine(c,R,'#f3fcff',w*.99);c.restore();
    }
    for(const {pts,w} of branches){
      strokeLine(c,pts,'rgba(5,4,20,.88)',w*1.96);
      c.save();c.translate(.28,-.24);strokeLine(c,pts,'rgba(226,248,255,.86)',w);c.restore();
    }
    const rand=hashRand(m.id+451);
    for(let j=0;j<(hero?84:31);j++){
      const phi=rand()*6.28,r=(.05+rand()**3)*m.a*.175;
      const a=origin[0]+cs(phi)*r,b=origin[1]+sn(phi)*r;
      c.beginPath();c.moveTo(a,b);c.lineTo(a+rand()*2,b+rand()*3);c.lineTo(a+rand()*1.2,b-rand()*2);
      c.fillStyle=rand()<.69?'#effbff':'#0b1537';c.fill();
    }
    sparkle(c,...origin,hero?11+48*flash:6+26*flash,'200,230,255',.92,.33);
    for(const {R} of rays.slice(0,4))sparkle(c,...R[8],(hero?4.7:3.7)+7*flash,'174,227,255',.69,.64);
  }
  if(early)c.restore();
  c.restore();
}
function fly(c,m,p,t){
  const [mx,my]=p.mid, x=m.x+mx+p.vx*t, y=m.y+my+p.vy*t+.5*p.gravity*t*t;
  if(y>H+150||x< -110||x>W+110)return;
  const angle=p.spin*t,tip=cs(p.flip*t),tilt=cs(.76*p.flip*t);
  const face=mag1(tip);
  const flash=Math.pow(.5+.5*cs(2*p.lean+8*t),7);
  const dz=1+.1*sn(p.lean)*t;
  c.save();c.translate(x,y);
  c.rotate(angle+p.lean);c.scale(dz*tip,dz*(.81+.19*tilt));c.rotate(-p.lean);
  c.translate(-mx,-my);
  facet(c,m,p,true,flash);
  c.restore();
  if(flash>.3&&p.mag>90)sparkle(c,x,y,flash*(p.mag>520?18:9),'179,226,255',.76);
}
