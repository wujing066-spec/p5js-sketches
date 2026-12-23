/* 俯视投影。扫毛与纸面接触的位置是 z = 0，扫柄向镜头延伸。
 * 根据镜头运动与高度分别投影刷座、套筒、长柄及握把。
 */
const brushModel={
  cameraZ:7650, axisHeight:940, headHeight:92,
  leanX:-56, leanY:-48, centerToFront:52
};

function makeBrush(){
  // 画出一圈向外散开的刷丝，扫动方向上的前沿与 bristleFront 对应。
  const tile=document.createElement('canvas');
  tile.width=384;tile.height=640;
  const g=tile.getContext('2d');g.scale(2,2);g.translate(96,160);
  g.lineCap='round';g.lineJoin='round';
  const colors=[
    ['#0b3760','#0b4277','#0b5694','#0d4d82','#0c3e71'],
    ['#1665a1','#0c65a5','#0b75b9','#0e568d','#0963ac'],
    ['#3996ce','#328dca','#1d78ba','#0e5a9f','#257cc0','#6eafdc']
  ];
  const span=brushModel.centerToFront;
  for(let layer=0;layer<3;layer++){
    const pal=colors[layer];
    for(let side of [-1,1]){
      for(let i=0;i<35;i++){
        const v=(i-17)/17, pack=fixed(i*301+side*106+layer);
        for(let m=0;m<24;m++){
          const n=i*534+layer*3421+side*117+m*33;
          const r=k=>fixed(n+k*8713);
          const z=r(8)-.5;
          const tipY=v*125+z*9.7+(r(9)-.5)*(m<3?19:4);
          const tipX=side*(span-.00055*tipY**2-(1-pack)*5+9*r(3)-5-layer*2.9
            +(m<2?6*r(7):0)+(side===-1?5:0));
          const y0=v*96+z*5,x0=side*(10+r(4)*9);
          g.strokeStyle=pal[Math.floor(r(1)*pal.length)];
          g.lineWidth=[1.94,1.32,.54][layer]+r(5)*.5;
          g.globalAlpha=[1,.91,.62][layer];
          g.beginPath();g.moveTo(x0,y0);
          g.bezierCurveTo(side*26,y0+4*v,tipX*.86,tipY*.97+1.4*(r(6)-.5),tipX,tipY);
          g.stroke();
        }
      }
    }
    for(let end of [-1,1]){
      for(let j=0;j<185;j++){
        const n=end*217+j*117+layer*780;
        const x=2*fixed(n+10)-1;
        const y=end*(135+fixed(n+85)*5-12*x*x-layer*3);
        g.beginPath();g.moveTo(x*17,end*88);
        g.quadraticCurveTo(x*24,end*118,x*42+fixed(n+13)*4-4,y);
        g.lineWidth=1.45-.35*layer;
        g.strokeStyle=pal[Math.floor(fixed(n+51)*pal.length)];g.stroke();
      }
    }
  }
  return tile;
}
function paintBroom(g,brush,p,view) {
  if(!p)return;
  const {cameraZ,headHeight,axisHeight,leanX,leanY,centerToFront}=brushModel;
  const cx=p.x-centerToFront*Math.cos(p.angle),cy=p.y-centerToFront*Math.sin(p.angle);
  const lift=p.lift*134;
  // 立柄只向左上方倾斜约 5°。抬起回扫时，握柄略先于刷头移动。
  const inclineX=leanX*(1+.25*p.lift+6/56*Math.sin(p.x/245));
  const inclineY=leanY*(1+7/48*Math.cos(p.y/144));
  function world(z) {
    const u=Math.max(0,(z-headHeight)/(axisHeight-headHeight));
    return {x:cx+inclineX*u,y:cy+inclineY*u,z:lift+z};
  }
  function at(z){
    const v=world(z),cameraHeight=cameraZ/view.scale,s=cameraHeight/(cameraHeight-v.z);
    return {x:view.cx+(v.x-view.cx)*s,y:view.cy+(v.y-view.cy)*s,s};
  }
  function shade(x0,y0,x1,y1,colors) {
    const gr=g.createLinearGradient(x0,y0,x1,y1);
    for(const [t,col] of colors)gr.addColorStop(t,col);
    return gr;
  }
  function capsule(x,y,w,h,r,fill,line,lw=1) {
    g.beginPath();g.roundRect(x,y,w,h,r);
    g.fillStyle=fill;g.fill();
    if(line){g.lineWidth=lw;g.strokeStyle=line;g.stroke();}
  }
  function disk(x,y,r,col,stroke,w=1) {
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill();
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke();}
  }
  function arc(x,y,r,a,b,col,lw){
    g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=lw;g.stroke();
  }
  function dome(x,y,r,a){
    const s=g.createRadialGradient(x-.39*r,y-.49*r,0,x,y,r*1.05);
    for(const [q,color] of a)s.addColorStop(q,color);return s;
  }
  function headLevel(z,draw) {
    const v=at(z);
    g.save();g.translate(v.x,v.y);g.rotate(p.angle);g.scale(v.s,v.s);
    draw();g.restore();
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  // 左上方来的光在纸面上投出短而柔的杆影，离纸越高，阴影越分散。
  for(let i=0;i<=33;i++){
    const z=axisHeight*i/33,v=world(z);
    const x=v.x+v.z*.23,y=v.y+v.z*.20;
    const blur=v.z*.062;
    const R=21+blur;
    const penumbra=g.createRadialGradient(x,y,0,x,y,R);
    const alpha=.052*Math.pow(22/R,1.4);
    penumbra.addColorStop(0,'rgba(12,25,39,'+alpha+')');
    penumbra.addColorStop(.55,'rgba(12,25,39,'+.57*alpha+')');
    penumbra.addColorStop(1,'rgba(12,25,39,0)');
    g.fillStyle=penumbra;g.fillRect(x-R,y-R,2*R,2*R);
  }
  headLevel(0,()=>{
    g.shadowColor='rgba(28,26,22,'+(.48-.25*p.lift)+')';
    g.shadowBlur=6+23*p.lift;
    g.shadowOffsetX=3+lift*.23;g.shadowOffsetY=4+lift*.20;
    g.drawImage(brush,-96,-160,192,320);
  });
  headLevel(62,()=>{
    g.shadowColor='rgba(0,18,45,.55)';g.shadowBlur=9;
    g.shadowOffsetX=4;g.shadowOffsetY=5;
    capsule(-26,-109,52,218,13,'#083d70');
  });
  // 俯视时能看到压条的上表面、窄侧缘、两头的固定孔和中央圆座。
  headLevel(headHeight,()=>{
    const plastic=shade(-28,0,27,0,[[0,'#0a568f'],[.04,'#4499cd'],[.09,'#77bce1'],
      [.13,'#459bd2'],[.28,'#2e90ce'],[.66,'#1c7dc4'],[.87,'#1772b6'],[.98,'#095799'],[1,'#0a4274']]);
    capsule(-27,-109,54,218,12,plastic,'#0c558a',.9);
    capsule(-22.2,-105,43.8,210,9,'#197ac130','#6fbae16a',1.1);
    capsule(-18.5,-102,36.6,204,8,shade(-18,-35,19,-35,[
      [0,'#115f9f'],[.056,'#1a74b6'],[.19,'#2583c6'],[.69,'#2588c7'],[1,'#4599ce']]),'#12629d8f',.8);
    for(let end of [-1,1]){
      const y=90*end;
      disk(0,y,5.2,'#09518a','#58a6d4',1);
      disk(0,y+1,3.9,'#287ab4');
      arc(0,y,4,.45,2.47,'#70b6de',1.1);
      for(let h of [38,47]){
        capsule(-15,end*h-1.5,30,3.3,1.5,'#1169a4');
        capsule(-15,end*h-1.9,30,1.6,.8,'#4aa0d5');
      }
    }
    disk(2.5,4.5,35,'#083b6796');
    disk(0,0,35,dome(0,0,35,[[0,'#85c7e9'],[.47,'#3b98d2'],[.89,'#095891'],[1,'#073c76']]),'#115c95');
    arc(0,0,33,3,5,'#a0d9edb0',1.6);
  });

  // 用圆环间的外切面画圆柱。顶面的半径随高度变大，握柄端盖始终面向镜头。
  const post=at(headHeight),top=at(axisHeight);
  const theta=Math.atan2(top.y-post.y,top.x-post.x);
  const normalX=-Math.sin(theta),normalY=Math.cos(theta);
  // 光线方向固定在画面左上方；扫柄越过光轴时让高光平滑移动。
  const lighting=Math.tanh(4*(normalX*.7+normalY*.8));
  const glossy=[[0,'#053e74'],[.04,'#0c5d96'],[.13,'#2687c7'],[.24,'#52a5d7'],
    [.31,'#68b7e4'],[.395,'#368fca'],[.63,'#1676bd'],[.86,'#115d9e'],[1,'#083860']];
  const blueGrip=[[0,'#0a416f'],[.125,'#126caf'],[.34,'#3f99d4'],[.55,'#2786c8'],[.8,'#1663a6'],[1,'#073e70']];
  const ring=[[0,'#052a58'],[.32,'#1869a6'],[.6,'#095796'],[1,'#05264a']];
  function join(z0,z1,rad0,rad1,pal) {
    const a=at(z0),b=at(z1),r0=rad0*a.s,r1=rad1*b.s;
    const gradStops=pal.map(([t,color])=>[clip01(.5+(t-.5)*.91-.043*lighting),color]);
    const sh=shade(b.x-r1*normalX,b.y-r1*normalY,b.x+r1*normalX,b.y+r1*normalY,gradStops);
    const slope=Math.min(1,Math.max(-1,(r0-r1)/Math.max(.001,Math.hypot(a.x-b.x,a.y-b.y))));
    const da=Math.acos(slope);
    g.beginPath();
    g.arc(a.x,a.y,r0,theta+da,theta+Math.PI*2-da);
    g.arc(b.x,b.y,r1,theta-da,theta+da);
    g.closePath();g.fillStyle=sh;g.fill();
  }
  function lip(z,r,col,highlight){
    const s=at(z);
    disk(s.x,s.y,s.s*r,col);
    if(highlight)arc(s.x,s.y,s.s*r-.85,3.35,5.22,highlight,1.3);
  }
  join(94,142,30,25.5,glossy);
  lip(142,25.5,'#0b4a7d','#6ab4de');
  join(143,166,22,22,blueGrip);
  lip(166,22,'#043158','#76bfe9');
  join(166,770,15.7,15.9,glossy);
  join(749,770,17,17.25,ring);
  join(770,805,18.7,20,blueGrip);
  join(805,922,20,20.65,glossy);
  for(let z of [813,848,883]) {
    const v=at(z);
    arc(v.x,v.y,19.9*v.s,theta+1.72,theta+4.55,'#033c716b',1.2);
  }
  join(921,940,21.7,22.2,ring);
  const {x,y,s}=top;
  const r=22.2*s;
  disk(x,y,r,dome(x,y,r,[[0,'#76bee6'],[.45,'#2a87ca'],[.8,'#1172b9'],[.99,'#07497e']]),'#0a4574',.9);
  arc(x,y,r-1.4,3.29,5.39,'#bde5f7c7',1.3);
  arc(x,y,r-1.8,.01,1.67,'#05386388',1.5);
  // 注塑握把的内圈和挂孔。
  disk(x,y,r*.79,shade(x-.3*r,y-r*.6,x+.41*r,y+r,[
    [0,'#2687c7'],[.48,'#1c7fc3'],[1,'#328ed0']]),'#1169a4',1.4);
  arc(x,y,r*.77,.13,2.3,'#70b4db9e',1.1);
  g.save();g.translate(x,y);g.rotate(.18+p.angle);
  capsule(-9*s,-3*s,18*s,8*s,4*s,'#75badc');
  capsule(-9*s,-4.1*s,18*s,8*s,4*s,shade(0,-4,0,5,[
    [0,'#042542'],[.5,'#083863'],[1,'#155b8a']]));
  g.restore();
  g.restore();
}
