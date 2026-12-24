/*
 * 苹果里的鱼群 | p5.js
 * 16 秒，3:4 竖屏。空格暂停，方向键定位，R 重播，S 保存这一帧。
 * 用 p5.js 建立画布，借助 Canvas 2D 路径、动态曲面和多层纸纹绘制。
 */
const Orchard=(()=>{
const W=900,H=1200;
const {PI,cos,sin,exp,atan2,hypot,pow,abs,min,max,sqrt,floor}=Math,TAU=2*PI;
const shell='#ffc2ba',blush='#fa789b',rose='#ef6082',gold='#ffdda1',
      pearl='#fff2d2',white='#fffbed',ice='#8adbd7',lagoon='#2393a5',ink='#160f1b';
let g,S,board,seed=1;
function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const r=(a,b)=>a+(b-a)*rng(),mix=(a,b,t)=>a+(b-a)*t;
const sq=x=>x*x,sat=x=>max(0,min(1,x)),pick=a=>a[floor(rng()*a.length)];
const ease=(a,b,x)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
const col=(c,a)=>c+Math.round(sat(a)*255).toString(16).padStart(2,'0');
function ramp(v,...stops){
  for(let i=0;i<stops.length;i++){
    const t=stops[i];Array.isArray(t)?v.addColorStop(t[0],t[1]):v.addColorStop(i/(stops.length-1),t)
  }
  return v
}
const linear=(x,y,x1,y1,...colors)=>ramp(g.createLinearGradient(x,y,x1,y1),...colors);
const radial=(x,y,s,...colors)=>ramp(g.createRadialGradient(x,y,0,x,y,s),...colors);
function layer(fn){g.save();fn();g.restore()}
function at(x,y,a,fn,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);fn();g.restore()}
function blur(sz,fn){layer(()=>{g.filter='blur('+(sz*S).toFixed(2)+'px)';fn()})}
function light(fn){layer(()=>{g.globalCompositeOperation='screen';fn()})}
function opacity(o,fn){if(o>.002)layer(()=>{g.globalAlpha*=sat(o);fn()})}
const path=p=>typeof p==='string'?new Path2D(p):p;
function clip(p,fn){layer(()=>{g.clip(path(p));fn()})}
function fill(p,c){g.fillStyle=c;g.fill(path(p))}
function line(p,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.stroke(path(p))}
function stroke(x,y,u,v,c,w=.9){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function thread(x,y,cx,cy,u,v,c,w=.8){
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,u,v);
  g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function oval(x,y,a,b,ang=0){const p=new Path2D();p.ellipse(x,y,a,b,ang,0,TAU);return p}
function dot(x,y,a,b,c,ang=0){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,ang,0,TAU);g.fill()
}
function mist(x,y,a,b,c,o=1,ang=0){
  at(x,y,ang,()=>dot(0,0,a,a,radial(0,0,a,col(c,o),[.31,col(c,.73*o)],[.63,col(c,.26*o)],[.87,col(c,.037*o)],col(c,0))),1,b/a)
}
function cloud(x,y,a,b,stops,ang=0){
  at(x,y,ang,()=>dot(0,0,a,a,radial(0,0,a,...stops)),1,b/a)
}
function sweep(x,y,u,v,c,w,curve=0){
  // 根部略粗，尖部收至零。曲率沿法线方向计算。
  const dx=u-x,dy=v-y,l=sqrt(dx*dx+dy*dy)+.0001,nx=-dy/l,ny=dx/l;
  const cx=x+dx*.51+curve*nx,cy=y+dy*.51+curve*ny;
  g.fillStyle=c;g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(cx+nx*w,cy+ny*w,u,v);
  g.quadraticCurveTo(cx-nx*w,cy-ny*w,x,y);g.fill()
}
const field=new Float32Array(512*512);
function lattice(){for(let i=0;i<field.length;i++)field[i]=2*rng()-1}
function n(x,y){
  let a=floor(x),b=floor(y),dx=x-a,dy=y-b;
  dx=dx*dx*(3-2*dx);dy=dy*dy*(3-2*dy);
  let u=a&511,v=(a+1)&511,k=(b&511)*512,l=((b+1)&511)*512;
  return mix(mix(field[k+u],field[k+v],dx),mix(field[l+u],field[l+v],dx),dy)
}
function specks(x,y,a,b,count,sz,c,bright=1,ang=0){
  at(x,y,ang,()=>{
    const al=g.globalAlpha;
    g.fillStyle=c;
    for(let i=0;i<count;i++){
      const t=rng()*TAU,d=sqrt(rng()),rad=sz*(.23+pow(rng(),3)*1.45);
      g.globalAlpha=al*r(.08,.94)*bright*(1-d*d);
      g.fillRect(a*d*cos(t),b*d*sin(t),rad,rad);
    }
  })
}

function cross(x,y,len,c,ang=0,o=1,w=.068){
  if(len<=.03)return;
  opacity(o,()=>at(x,y,ang,()=>{
    mist(0,0,len*1.12,len*1.04,c,.23);
    for(let i=0;i<4;i++){
      g.rotate(PI/2);
      const a=(i%2?1:.95)*len,b=w*len;
      const p=new Path2D();p.moveTo(0,-b*1.5);
      p.quadraticCurveTo(b*.94,-b*.17,a,0);p.quadraticCurveTo(b*.94,b*.17,0,b*1.5);
      fill(p,c);
      stroke(0,0,.88*a,0,col(c,.55),max(.29,.011*a))
    }
    dot(0,0,.76*w*len,.76*w*len,c)
  }))
}

// 套印纸上的纤维、粗颗粒和细色粉。不同尺度叠加，亮点仍然清晰。
function paper(){
  seed=136972;
  const w=g.canvas.width,h=g.canvas.height,img=g.getImageData(0,0,w,h),p=img.data;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    const u=x/S,v=y/S;
    const lum=(p[i]+p[i+1]*2+p[i+2])/1020;
    const powder=(rng()+rng()+rng()-1.5);
    const fibre=n(.92*u,.92*v)*5.44+n(.48*u+.11*v,.48*v-.11*u)*3.55;
    const tooth=n(u*.124,v*.125)*4.76+n(.047*u,.041*v)*3.61+n(.016*u,.014*v)*3.37;
    const k=(.704+.73*sqrt(lum))*(powder*9.4+fibre+tooth);
    const fox=n(u*.064+174,v*.065)*2.6;
    p[i]+=k+fox;p[i+1]+=k*.977;p[i+2]+=k*.95-fox;
  }
  g.putImageData(img,0,0)
}

// 舞台坐标以 900 × 1200 为基准。所有纹理都在启动时由代码生成。
const DURATION=16, CX=450, FLOOR=1104, baseY=884;
const bell=(t,m,w)=>exp(-sq((t-m)/w));
const smooth=x=>x*x*x*(10+x*(-15+6*x)), step=(a,b,v)=>smooth(sat((v-a)/(b-a)));
let clock=0,inkScale,backdrop,grain;
function plate(x,y,w,h,paint,res=inkScale){
  const c=document.createElement('canvas');
  c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);
  const before=g;g=c.getContext('2d',{willReadFrequently:true});
  g.scale(res,res);g.translate(-x,-y);g.lineCap=g.lineJoin='round';paint();
  g=before;return {canvas:c,x,y,w:c.width/res,h:c.height/res}
}
function stamp(p){g.drawImage(p.canvas,p.x,p.y,p.w,p.h)}
function backdropPaint(){
  g.fillStyle=linear(0,0,0,H,'#181517',[.32,'#141418'],[.55,'#121d22'],[.71,'#192d33'],[.84,'#31494c'],[.92,'#616662'],[.98,'#9b7c70'],'#b8967b');
  g.fillRect(0,0,W,H);
  mist(830,320,427,715,'#0c0b11',.74);
  mist(46,580,501,752,'#0b0c0c',.57);
  mist(252,724,409,518,'#1c747d',.15);
  mist(509,467,436,505,'#624047',.13);
  mist(440,1080,410,184,'#fdac91',.27);
  mist(19,1190,278,183,'#343640',.53);
  mist(887,1093,370,233,'#322c38',.47);
  seed=2067;
  for(let j=0;j<194;j++){
    const x=r(2,W-2),y=r(14,1045),d=.18+pow(rng(),3)*1.1;
    dot(x,y,d,d,col(pick([pearl,ice,shell]),r(.08,.53)))
  }
  for(let j=0;j<112;j++){
    const x=r(-50,910),y=r(1082,1200);
    stroke(x,y,x+r(15,168),y+r(-.9,.9),col(pick([pearl,ink,shell]),r(.014,.051)),r(.36,1.04))
  }
  paper()
}
function makeSky(){
  backdrop=plate(0,0,W,H,backdropPaint,S);
  grain=plate(0,0,400,400,()=>{
    const data=g.createImageData(g.canvas.width,g.canvas.height);
    for(let i=0;i<data.data.length;i+=4){
      const v=128+(rng()+rng()+rng()-1.5)*40;
      data.data[i]=v;data.data[i+1]=v;data.data[i+2]=v;data.data[i+3]=255
    }
    g.putImageData(data,0,0)
  },S);
}
function gleam(x,y,s,c,fade=1,rot=0){
  light(()=>opacity(fade,()=>{
    mist(x,y,2.25*s,2.26*s,c,.36);
    mist(x,y,.57*s,.54*s,c,.61);
    cross(x,y,s,c,rot,1,.045);cross(x,y,s*.41,pearl,rot+.03,.92,.054);
    dot(x,y,s*.056,s*.061,white)
  }))
}
function stars(t){
  let i=0;
  for(let [x,y,d,c] of [[109,251,19,ice],[737,410,16,'#fe819b'],[803,109,6,pearl],[214,558,6,pearl],[58,730,9,blush],[757,857,16,ice],[83,91,5,pearl],[351,157,7,blush],[525,353,4,pearl],[129,930,5,pearl],[818,606,4.4,pearl],[632,989,8,shell],[273,96,4,pearl]]){
    const k=.51+.49*sin(t*(1.12+.73*cos(i*.7))+i*3.56);
    gleam(x+2*sin(t*.58+i),y+1.2*sin(t*.55),d*(.69+.41*k),c,.24+.76*k, .06*sin(i));
    i++
  }
}
function ground(t,h){
  const near=exp(-max(0,h)*.0048),strength=.13+.87*near;
  mist(450,FLOOR-2,432,99,'#ffb498',.26*strength);
  mist(452,FLOOR+3,306+62*(1-near),53,'#301e2b',strength*.82);
  mist(448,FLOOR+4,249,30,'#16121b',strength*.9);
  mist(449,FLOOR+3,161,14,'#170c14',.87*near);
  if(t<1.6||t>3.03)return;
  const u=t-1.6;
  light(()=>{
    for(let i=0;i<2;i++){
      const q=sat((u-i*.135)/(1.23-.12*i)),radius=(1-pow(1-q,3))*(404-i*84);
      if(q===0||q===1)continue;
      opacity(pow(1-q,1.65),()=>{
        const ring=oval(450,FLOOR,radius,radius*.098);
        line(ring,'#ff557329',32);line(ring,'#ff9a895a',11);line(ring,'#ffcdb9',3);
        line(ring,pearl,1.43)
      })
    }
    mist(CX,FLOOR,413,65,'#ff9894',bell(u,.13,.32));
    seed=672;
    for(let i=0;i<88;i++){
      const v=r(.59,1.28),a=r(0,TAU),m=u/v;
      const rr=128+r(156,300)*(2*m-m*m),z=r(22,146)*4*m*(1-m),d=r(.41,2.31);
      if(m>=1)continue;
      const x=450+rr*cos(a),y=FLOOR+rr*.091*sin(a)-z;
      dot(x,y,d,d,col(pearl,(1-m)*1.5));mist(x,y,7,7,shell,(1-m)*.53)
    }
  })
}

// 一整张果皮。每刀都保留一条公共截线，上下两片从同一条弧线处分开。
const skinPath=new Path2D('M-6 -195 C-40 -215 -81 -235 -142 -209 C-211 -182 -252 -107 -246 -15 C-242 67 -209 133 -151 186 C-123 211 -76 226 -32 216 C-7 210 8 210 28 216 C86 232 129 208 161 174 C216 116 246 45 246 -32 C246 -105 214 -179 153 -207 C94 -235 57 -215 22 -202 Q4 -193 -6 -195Z');
const knife=[[-115,.296,21],[-87,.304,23],[19,.345,29],[42,.336,27],[118,.318,22]];
let peel,segments=[],cuts=[],skinGlow,stalk,capGlow;
function appleSkin(){
  seed=64193;
  clip(skinPath,()=>{
    fill(skinPath,linear(-202,-184,110,207,'#ffb79e',[.23,'#f68480'],[.47,'#e14a64'],[.7,'#a33251'],'#642339'));
    mist(128,4,167,279,'#481931',.87,.32);
    mist(103,50,162,246,'#40182d',.51,.53);
    mist(1,21,114,210,'#bc3446',.37,.44);
    mist(224,-61,91,206,'#ff9aa8',.55,.3);
    mist(178,151,140,199,'#df7286',.55,.55);
    mist(-164,137,175,159,'#ee9291',.58);
    mist(-95,194,108,125,'#f9a190',.49,-.37);
    mist(-3,211,48,53,'#661f38',.78,-.29);
    mist(66,217,57,84,'#ed7c7f',.36);
    mist(-40,-194,77,121,'#ad3146',.63,-.67);
    mist(39,-201,72,90,'#9f2b41',.74,.86);
    mist(6,-190,54,62,'#552136',.99,-.13);
    mist(-103,-143,159,161,'#ffb0a0',.75);
    mist(-137,-125,87,111,'#ffd4c5',.71,.67);
    mist(-159,-122,39,69,'#fff2c1',.7,.74);
    mist(-171,-139,11,25,'#fff5cf',.74,.67);
    mist(-90,-167,26,42,pearl,.45,.24);
    mist(87,-192,91,37,'#ffc3aa',.62,-.16);
    mist(75,-196,66,11,'#ffdbb4',.49,-.31);
    mist(-16,-182,63,28,'#5c1a36',.57);
    mist(-13,-168,72,14,'#f97675',.78,.01);
    mist(15,-168,59,11,'#ffb1a1',.46,-.23);
    // 循着果梗到果底的弧度做色带和细纹。
    for(let i=0;i<2900;i++){
      const u=r(-1.08,1.08),a=r(0,1),l=r(.009,.112);
      const point=q=>[260*u*pow(abs(sin(PI*(q*.927+.046))),.68)+7*sin(8*q+u*6),-191+423*q-28*sq(u)*(1-q)];
      let s=point(a),m=point(a+l*.5),e=point(a+l);
      thread(...s,...m,...e,col(pick([pearl,'#ff9a95','#912745','#741b37','#ff9d92']),r(.019,.119)),r(.36,1.14))
    }
    for(let i=0;i<29000;i++){
      const x=r(-250,250),y=r(-225,224),v=pow(rng(),4),a=x*.004;
      const d=(.24+.79*v)*r(.45,1.21);
      const c=pick(['#ffcfb7','#ffe6c1',shell,'#ac1539','#83324d']);
      dot(x,y,d,d*r(1.13,2.16),col(c,r(.05,.46)),a);
      if(v>.9)dot(x+.2,y+1.43,d*.78,d*.64,col('#962639',.25),a)
    }
    for(let i=0;i<37;i++){
      const rad=38-i;
      line(skinPath,linear(-180,-148,132,196,'#ffbcb00a','#ffd8b309','#ff89ab0d'),rad)
    }
    line(skinPath,linear(-192,-181,148,160,pearl,'#ffd0c9','#ffa7ac'),3.25);
    // 果皮的斑驳在果面坐标中生成，运动时纹理会跟着果片移动。
    const m=g.canvas,img=g.getImageData(0,0,m.width,m.height),p=img.data;
    for(let j=0,i=0;j<m.height;j++)for(let k=0;k<m.width;k++,i+=4){
      if(!p[i+3])continue;
      const x=k/inkScale,y=j/inkScale;
      const u=2.81*n(x*.076,y*.083),v=3.01*n(y*.086,x*.081);
      const d=sin(2.3*u+.3*y+v)*2.3+6.3*n(.42*x+v,.38*y+u)+5.1*n(.047*x,.064*y)+4.96*n(.14*x,.153*y)+10.3*(rng()+rng()-1);
      p[i]+=d;p[i+1]+=d*.93;p[i+2]+=d*.9+6
    }
    g.putImageData(img,0,0)
  })
}
function paintStalk(){
  const bark='M-8 -177 C-14 -214 -24 -247 -72 -269 Q-87 -276 -81 -286 Q-77 -296 -63 -290 C-19 -265 2 -225 8 -182 Q1 -172 -8 -177';
  fill(bark,linear(-72,-281,7,-176,'#faab82','#7e4039','#351b29','#1b1017'));
  clip(bark,()=>{
    for(let i=0;i<46;i++){
      const k=r(-11,12);
      line('M'+k+' -176 q-9 -78 -84 -111',col(pick([pearl,shell,'#200d1d','#57202b']),r(.08,.48)),r(.25,1.05))
    }
    mist(-72,-281,27,16,'#ee8f6c',.75,-.24);
    line(bark,linear(-83,-274,-5,-177,'#ffdcad','#e79076','#5c1b2c'),4.35)
  });
  dot(-74,-282,7,6,'#ffcb98',-.32);dot(-74,-282,5.7,4.4,'#813837',-.45);
  dot(-76,-283,2.3,1.76,'#b85f49');
}
function cutAt([h,k,b],i){
  const tester=document.createElement('canvas').getContext('2d');
  function edge(side){
    let lo=0,hi=265;
    for(let j=0;j<24;j++){
      const mid=(lo+hi)/2,x=mid*side;
      if(tester.isPointInPath(skinPath,x,h-k*x))lo=mid;else hi=mid
    }
    return side*lo
  }
  const l=edge(-1),r=edge(1),cx=(l+r)*.5,rx=.5*(r-l);
  const atAngle=q=>{const x=cx-rx*cos(q);return [x,h-k*x+b*sin(q)]};
  const pts=Array.from({length:129},(_,j)=>atAngle(PI*j/128));
  const arc=poly(pts);
  const face=plate(-272,-220,544,448,()=>{section({cx,h,k,rx,b},i)});
  return {l,r,cx,rx,b,h,k,pts,arc,face,atAngle}
}
function poly(pts){
  const p=new Path2D();p.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)p.lineTo(...pts[i]);return p
}
function section({cx,h,k,rx,b},i){
  seed=8273+i;
  g.save();g.transform(1,-k,0,1,cx,h-k*cx);
  const p=oval(0,0,rx,b);
  fill(p,linear(0,-b,0,b,'#ffaf90','#ffd0a0','#fdbd98'));
  clip(p,()=>{
    mist(-rx*.13,-2,rx*1.33,b*1.39,'#fff0c2',.97);
    mist(rx*.42,0,rx*.63,b*1.16,'#fff2cb',.75);
    mist(-rx*.66,-b*.4,rx*.7,b*.88,'#ffe8ba',.76);
    for(let j=0;j<500;j++){
      const a=r(0,TAU),k=r(.54,1);
      const x=rx*cos(a),y=b*sin(a);
      stroke(x,y,x*k,y*k,col(pick([pearl,'#ffa882','#ffb189']),r(.07,.29)),r(.32,1.17))
    }
    for(let j=0;j<2102;j++){
      const x=r(-rx,rx),y=r(-b,b),d=r(.29,1.93);
      dot(x,y,d,d*.53,col(pick([pearl,white,'#dda171']),r(.12,.45)))
    }
    line(p,linear(-rx,0,rx,0,'#ffdfae','#ffe0bb','#f8a08f'),3.91);
    if(i===1||i===3){
      const size=i===1?.92:.766;
      at(-cx*.75,0,.012,()=>{
        mist(0,0,112,94,'#e18b65',.45);
        for(let j=0;j<5;j++){
          at(0,0,j*TAU/5+.32*i,()=>{
            fill('M4 0 Q31 -26 53 -12 Q78 1 47 14 Q26 26 4 0','#ffeac0b0');
            fill('M9 1 C18 -8 44 -15 47 -2 C48 10 26 12 9 1',linear(20,-12,26,12,'#8d3a2b','#a94a36','#622529'));
            sweep(17,-2,44,-5,'#ffb885',3,-3)
          })
        }
        dot(0,0,6,5,'#b0613a')
      },size,size*.275)
    }
  });
  line(p,col(white,.69),1.65);
  g.restore()
}
function makeApple(){
  peel=plate(-265,-245,530,490,appleSkin);
  stalk=plate(-96,-304,120,154,paintStalk);
  skinGlow=plate(-386,-340,772,680,()=>{
    for(let i=0;i<70;i++)line(skinPath,'#ff889502',2+pow(i/69,2)*178);
  },1.1);
  cuts=knife.map(cutAt);
  for(let i=0;i<6;i++){
    const path=new Path2D(),up=cuts[i-1],lo=cuts[i];
    path.moveTo(-275,up?up.h+275*up.k:-277);
    if(up)for(const p of up.pts)path.lineTo(...p);
    path.lineTo(275,up?up.h-275*up.k:-277);
    path.lineTo(275,lo?lo.h-275*lo.k:277);
    if(lo)for(let j=lo.pts.length-1;j>=0;j--)path.lineTo(...lo.pts[j]);
    path.lineTo(-275,lo?lo.h+275*lo.k:277);path.closePath();
    const side=plate(-269,-247,538,494,()=>clip(path,()=>stamp(peel)));
    const glow=plate(-354,-330,708,660,()=>{
      blur(26,()=>stamp(side));blur(10,()=>opacity(.7,()=>stamp(side)))
    },1);
    segments.push({side,glow})
  }
}
function branch(t,opening){
  const d=t-1.6;
  const sway=.12*sin(t*3.6)*ease(1.72,.8,t)+.37*exp(-4.9*max(0,d))*sin(max(0,d)*21)+.35*ease(2.5,5.61,t)-.08*opening+.027*sin(4*t);
  at(-1,-180,sway,()=>{g.translate(1,180);stamp(stalk)});
  mist(-5,-179,26,6,'#360d21',.69,-.09);
  thread(-28,-177,-6,-165,21,-180,'#ff9c858f',2.34)
}
// 每次切割先在果皮的可见面扫过，再从背面绕回，闭合时边缘轻轻亮一下。
const starts=[2.61,3.10,3.57,4.29,4.78],lengths=[.49,.47,.72,.49,.66];
function cutting(t){
  cuts.forEach(({arc,atAngle,pts},i)=>{
    const v=(t-starts[i])/lengths[i];if(v<=0)return;
    const q=sat(v/.72),alpha=.79+.21*cos(sat(v)*TAU);
    const p=q===1?arc:poly([...pts.slice(0,1+floor(127*q)),atAngle(PI*q)]);
    light(()=>{
      for(const [w,a] of [[33,.043],[17,.095],[9,.19],[4.2,.9],[1.55,1]])line(p,col(w<4?white:w>7?'#ff7f79':'#ffba82',a*alpha),w);
      if(v<1.3){
        const a=v<.72?PI*q:PI+PI*sat((v-.72)/.28);
        const [x,y]=atAngle(a),f=v<.72?1:1-sin(a-PI);
        const scale=1-ease(1,1.3,v);
        opacity(scale*sq(f),()=>{
          mist(x,y,84,77,'#ff9a8d',.76);mist(x,y,28,26,pearl,.81);
          cross(x,y,56,pearl,.62,.96,.042);cross(x,y,41,pearl,-.16,.87,.05);
          dot(x,y,5.6,5.3,white)
        })
      }
    })
  })
}

// 游动的脊线向后传导。鱼鳍是一束有宽度的曲线，尾巴跟随前一刻的转向。
function fish(s,t){
  const {a,u,f,z}=s,F=f.phase;
  const dorsal=max(-1,min(1,cos(a)*1.46));
  const beat=t*7.33+F+.61*sin(2.3*t+F)+.84*exp(-u*2);
  const spine=[[0,0,0]];
  for(let j=1;j<=62;j++){
    const x=4*j,w=ease(0,125,x);
    const old=attitude(f,max(f.enter,t-.00192*x+.025));
    const bend=(old-a)*w*(.74+.14*sq(sin(a)));
    const amp=.12*ease(5,65,x)+.299*ease(65,192,x);
    const turns=bend+amp*sin(beat-.041*x)+.16*w*sin(.68*beat-x*.028);
    const [X,Y]=spine[j-1];
    spine.push([X+4*cos(turns),Y+4*sin(turns),turns])
  }
  // 由鱼头到尾鳍的弧长与距脊线的法向距离，映射到画面坐标。
  const ca=cos(a),sa=sin(a);
  function pt(x,h=0){
    const q=max(0,min(60.99,x*.25)),i=floor(q),b=q-i;
    const [X,Y,A]=spine[i],[U,V,B]=spine[i+1],angle=mix(A,B,b);
    const xx=mix(X,U,b)-h*sin(angle),yy=mix(Y,V,b)+h*cos(angle);
    const worldX=s.x+(xx*ca-yy*sa)*s.size;
    if(worldX>=112&&worldX<=788)return [xx,yy];
    const sign=worldX<112?-1:1;
    const dist=abs(worldX-CX)-338;
    const change=(66*Math.tanh(dist/66)-dist)*sign/s.size;
    return [xx+change*ca,yy-change*sa]
  }
  function ribbon(begin,end,off,width,tip,base,colors,shine=.72){
    const rows=[],l=[],rr=[],distance=end-begin,flip=off<0?-1:1;
    for(let i=0;i<=24;i++){
      const v=i/24,slow=sin(v*PI),rate=.64*beat-3.64*v+tip;
      const yy=base*(1-v)+off*(.75*slow+.52*v)+tip*.42*v*v+v*7*cos(rate);
      const rad=width*(.22*(1-v)+pow(slow,.8)*(1.16-.43*v));
      const edge=(m)=>pt(begin+distance*v+m*flip*slow*6,yy+rad*m);
      rows.push(edge);l.push(edge(-1));rr.push(edge(1))
    }
    const p=poly([...l,...rr.slice().reverse()]);p.closePath();
    const c1=pt(begin),c2=pt(end);
    fill(p,linear(...c1,...c2,...colors));
    for(let j=0;j<12;j++){
      const k=-1+j*2/11,side=rows.map(row=>row(k));
      const c=j%3===1?'#ffab92':j%3===2?'#fcdee0':'#fff3d0';
      line(poly(side),linear(...side[0],...side[24],col(c,.08),col(c,(j%3===0?.78:.41)*shine),col(c,.06)),j%3===0?1.1:.62)
    }
    line(poly(l),linear(...c1,...c2,'#ffbe9f58','#fff9d9c1','#ffe8d650'),1);
    line(poly(rr),linear(...c1,...c2,'#ff8b9755','#ffe3b38f','#ffc2b201'),.9)
  }
  // 漂动的重瓣尾鳍与鳍条。远处的折返会缩短投影长度。
  mist(54,0,109,58,'#ff8464',.39);mist(42,-1,81,35,'#ffaf97',.36);
  const silk=['#f65c4cde','#ff7a77bd','#ff978468','#ffae8f04'];
  const sheer=['#ffaf8ec9','#ffae94a2','#ffa78d44','#fdb6a907'];
  const fin=['#ffe0b64a','#ff808493','#fb9b8b7a','#ffdbc827'];
  const flex=sin(beat-3);
  ribbon(77,192,-11,19,11,0,sheer,.68);
  ribbon(79,210,-31-5*flex,17,-20,-3,silk);
  ribbon(80,229,26+4*flex,20,20,3,silk);
  ribbon(82,191,13,13,-11,2,sheer,.96);
  ribbon(33,112,-24*dorsal,10.5,4,-9*dorsal,fin,.79);
  ribbon(59,102,16*dorsal,9,9,7*dorsal,fin);
  // 先勾背部和腹部轮廓，再把鳞、侧线和腮盖限制在轮廓内。
  function chain(nodes){
    const p=new Path2D();p.moveTo(...pt(...nodes[0]));
    for(let i=1;i<nodes.length;i+=3)p.bezierCurveTo(...pt(...nodes[i]),...pt(...nodes[i+1]),...pt(...nodes[i+2]));
    return p
  }
  const body=chain([[0,-.4],[1,-7],[9,-14.7],[18,-17],[36,-23.5],[54,-18.8],[68,-10.8],
    [78,-5],[86,-4.3],[93,-5],[99,-3.1],[97,2],[93,5.2],[80,3.9],[73,9],[62,13.7],
    [46,22.4],[29,22.8],[18,17.9],[9,14.3],[1,6.3],[0,-.4]]);
  body.closePath();
  const sig=dorsal;
  fill(body,linear(0,-19,0,20,'#fdba8b','#f96a4c','#ffb08c'));
  clip(body,()=>{
    fill(body,linear(0,-19,0,20,col('#ffdcb5',.52-.48*sig),[.18,col('#cd3044',.54+.25*sig)],[.52,'#fa644268'],[.77,col('#bf2b41',.5-.39*sig)],col('#ffe9b9',.5+.48*sig)));
    mist(50,-6*sig,38,14,'#b81732',.91,.09);
    mist(70,0,24,11,'#fd7276',.9,-.12);
    mist(38,13*sig,41,11.6,'#ffefaf',.83);
    mist(13,-9*sig,13,10,'#fff4b8',.91);
    mist(54,-16,35,6,'#ffb16c',.73);
    for(let j=0;j<13;j++){
      const x=30+j*4.4;
      for(let k=-5;k<6;k++){
        const y=k*4.35+(j%2)*2.19;
        const p=pt(x,y),c=pt(x+4.4,y);
        const spec=.5+.5*cos(.79*x+.57*y+2.7*t+F);
        dot(...p,3.55,2.9,col('#ffce81',.12+.22*spec),.18);
        thread(...pt(x,y-2.47),...c,...pt(x,y+2.45),col('#fff7c8',.15+.47*spec),.79);
        if((j+k)%3===0)dot(p[0]+.5,p[1]-1,1.04,.76,col(pearl,.77*spec))
      }
    }
    line(chain([[23,12*sig],[54,7*sig],[68,3*sig],[95,2*sig]]),'#ffefac8a',1.25);
    // 脸颊、半透明鳃盖和眼睛。
    mist(18,0,22,19,'#ef503a',.95);
    mist(9,4.9*sig,22,11,'#ffc78c',.83);
    mist(19,14*sig,26,7.5,'#fff2c7',.96);
    mist(22,-11*sig,29,11,'#ffb473',.53);
    const gill=chain([[23,-13*sig],[36,-6*sig],[30,13*sig],[16,14*sig]]);
    line(gill,'#b1333480',2.25);
    line(gill,'#ffe19bde',.98);
    thread(17,9*sig,27,9*sig,27,-3*sig,'#fff2b77a',1.02);
    mist(14,-4*sig,9.7,9.7,'#c24735',.94);
    const eyeY=-4.1*sig;
    dot(13.5,eyeY,6.02,6.07,'#ffeab6');
    dot(13.7,eyeY,5.23,5.61,radial(12,eyeY-2,8,'#512330','#48172b','#a3492d','#ffd278'));
    dot(12.85,eyeY-.2,3.88,4.14,'#1e1420');dot(11.6,eyeY-1.82,1.59,1.35,white);
    dot(15.24,eyeY+.87,.8,.61,'#ffcc9b');
    thread(0,1.2*sig,3,2.2*sig,6,.24*sig,'#8c342e',1.09);
    thread(11,13*sig,19,19*sig,27,17*sig,'#ffefd2',1.44)
  });
  line(body,linear(0,0,95,0,'#fff9db','#ffdba3','#ff9c6792'),1.38);
  line(chain([[1,-4],[8,-18],[38,-23],[51,-16]]),'#fff8d197',1.43);
  ribbon(29,72,15*sig,6.42,9.6*sig,6*sig,['#ffd8a7db','#ffa37bc6','#ffb08971','#fffbcb17'],.86);
  mist(17,-12*sig,8,5,'#fff0bf',.61);
  dot(17,-13*sig,2.1,1.05,pearl,-.25);
  if(z>.7){
    const o=pow(.5+.5*sin(t*4+F),6);
    light(()=>cross(37,-12*sig,8,pearl,.3,o))
  }
}

// 七尾金鱼。每一行是出场时间、组别、大小、轨道半径、结尾的高度和相位差。
// 组内相互追赶，组间留一拍。负 Z 的半周在苹果后面绘制。
const school=[
  [7.10,0,1.09,316,26,.4],[7.47,0,.98,304,59,.42],
  [9.30,1,1.13,324,487,.06],[9.68,1,.81,302,563,.11],[10.06,1,.93,313,548,.24],
  [12.60,2,.91,310,747,-.27],[13.04,2,.84,314,845,-.61]
].map(([enter,group,size,radius,finish,offset],id)=>({id,group,enter,size,radius,finish,offset}));
function planFish(){
  for(const f of school){
    f.slot=f.group===0?4:5;
    let face=pose(f.slot,f.enter),cut=cuts[f.slot-1];
    f.vent=[face.x-12,face.y+(cut.h-face.pivot)*face.sy+4];
    f.phase=f.id*2.477+.15
  }
}
function route(f,t){
  // 先从切口游出，再沿立体的椭圆螺线上游。角速度和爬升速率分别调节。
  const u=max(0,t-f.enter),a=f.phase,j=f.group;
  const rate=[1.94,2.135,1.694][j];
  let p=rate*u-.59+f.offset*ease(.74,2.41,u)+.13*sin(u*2.05+f.group*.71);
  if(!j)p-=.35*ease(6.2,8.9,u);
  if(j===2)p-=.26*ease(2,3.4,u);
  const theta=p+.029*sin(2*p-.3);
  const z=cos(theta);
  const rr=f.radius+11*sin(p*.87+a)+9*cos(p*1.71);
  const x=CX-rr*sin(theta)+10*sin(.87*t+a*.44);
  const [x0,y0]=f.vent;
  const phaseEnd=[16.16,13.74,4.94][j]-(f.id-[0,2,5][j])*[.75,.797,.745][j];
  const firstDip=[112,126,99][j];
  const slope=(y0-firstDip-f.finish)/phaseEnd;
  // 在左右转弯的位置拉开高度，让追上来的鱼从下方游过。
  const y=y0-firstDip-slope*(theta-.318*sin(2*theta))+13*sin(theta-.65+a*.65)+17*sin(theta+.24)
    +37*sin(2*theta)*ease(.15,.84,u)*(1-.84*ease(15.38,16,t))
    +[0,12,-9,-3,0,6,2][f.id]*ease(0,1,u)+45*bell(t,15.19,.38)*(f.id===4?1:0);
  const leave=step(.028,.88,u);
  return {x:mix(x0-215*u-78*sq(u),x,leave),y:mix(y0-247*u+97*sq(u),y,leave),z:mix(.69,z,leave),u,theta}
}
function attitude(f,t){
  const s=route(f,max(f.enter,t-.063)),e=route(f,max(f.enter+.033,t+.063));
  const dx=s.x-e.x,dy=s.y-e.y;
  const endTurn=ease(68,7,abs(dx));
  const turn=atan2(max(dy,-16)+endTurn*13*ease(.35,1.06,t-f.enter),dx);
  return turn< -PI*.5?turn+TAU:turn
}
function swimFrame(t){
  return school.filter(f=>t>=f.enter).map(f=>{
    const curr=route(f,t),{z,u}=curr;
    const a=attitude(f,t+.029);
    const size=f.size*(.835+.18*z)*(.59+.41*ease(-.09,.96,u))*(1-.065*sq(sin(a)));
    return {...curr,f,a,size,front:z>=0}
  }).sort((m,n)=>m.z-n.z)
}
function trace(f,t,s){
  // 每条尾迹的每个发光微粒都取样自该鱼刚刚经过的位置。
  const {u,size}=s;seed=6924+f.id*31;
  for(let j=0;j<49;j++){
    let q=(j+r(-.32,.32))/49,delay=.154+.87*q;
    const phase=r(0,TAU),d=r(.8,3.41),c=pick([pearl,'#ffc895','#ff9975',shell]),dx=r(-5,5),dy=r(-8,8);
    if(u<delay)continue;
    const b=route(f,t-delay);
    if((b.z>=0)!==s.layer)continue;
    const A=pow(sat(1-q),.8)*(.93+.47*cos(phase+t*3.4))*ease(0,.2,abs(b.z))*ease(0,.39,u-delay)*(.92+.14*b.z);
    if(A<.01)continue;
    const x=b.x+dx+6*sin(phase+t*1.65)*q,y=b.y+dy-15*q;
    dot(x,y,d*size,d*size,col(c,A));
    if(d>2.03){mist(x,y,9,9,shell,A*.51);if(j%3===0)cross(x,y,8,pearl,.22,A,.079)}
  }
}
function drawFishPass(swimmers,front,t){
  for(const s of swimmers)trace(s.f,t,{...s,layer:front});
  for(const s of swimmers)if(front===s.front){
    const {x,y,z,f,u,size,a}=s;
    const visible=(.71+.29*ease(-1,.76,z))*ease(0,.087,u);
    layer(()=>{
      if(u<.86){
        const [x0,y0]=f.vent,k=.32;
        const edge=y0+step(.32,.85,u)*335;
        const p=poly([[-230,-260],[1170,-260],[1170,edge-k*(1170-x0)],[-230,edge+k*(230+x0)]]);
        p.closePath();g.clip(p)
      }
      if(u<.92)light(()=>{
        const [x0,y0]=f.vent;
        mist(x0,y0,85,28,shell,bell(u,.23,.36)*.82,-.33)
      });
      at(x,y,a,()=>opacity(visible,()=>fish(s,t)),size,size)
    })
  }
}

// 六块共用果心坐标。记录各自的转轴、展开后的位置、偏转角和厚度比例。
const pieces=[
  [-161,548,212,.61,.88,.98],
  [-101,431,322,.082,1,.49],
  [-34,398,481,-.045,1.01,1.03],
  [31,464,622,-.104,1.01,.63],
  [80,424,802,-.045,.98,1.05],
  [168,475,971,-.11,.97,.94]
];
function pose(i,t){
  const [pivot,tx,ty,ang,scale,thick]=pieces[i];
  const open=step(5.54+i*.109,7.52+i*.121,t),free=ease(6.35+i*.085,8.44+i*.085,t);
  const lift=ease(8,15.64,t);
  const freq=(i===1||i===3)?2.21:1.51;
  const flutter=sin(t*freq+i*.95);
  const x=mix(CX,tx,open)+free*(12*sin(1.08*t+i)+9*cos(t*.66+i*.6));
  const y=mix(baseY+pivot,ty,open)+free*(10*flutter+5*sin(t*2.5+i)-lift*(16+7*i));
  const tilt=ang*open+free*flutter*(i%2===0?.039:.058)+.08*bell(t,6.97+i*.12,.38)*(i%2===0?1:-1);
  return {pivot,x,y,tilt,sx:mix(1,scale,open),sy:mix(1,thick,open)*(1+free*.036*cos(t*freq+i)),open}
}
function onSlice(i,t,fn){
  const p=pose(i,t);
  at(p.x,p.y,p.tilt,()=>{g.translate(0,-p.pivot);fn(p)},p.sx,p.sy)
}
function joined(t,y){
  const impact=bell(t,1.662,.061)+.28*bell(t,2.135,.04);
  const turning=.09*sin(t*3.16+.3)*ease(1.79,1.22,t)+.079*sin((t-1.584)*14)*bell(t,1.84,.28);
  const stretching=.037*bell(t,1.37,.21);
  at(CX,y+220,0,()=>{
    g.translate(0,-220);g.rotate(turning);
    light(()=>opacity(.65,()=>stamp(skinGlow)));
    stamp(peel);branch(t,0);cutting(t)
  },1+.092*impact-stretching*.53,1-.125*impact+stretching)
}
function slices(t){
  const sep=ease(5.56,6.4,t),rise=ease(6,8,t);
  light(()=>{
    mist(445,644,368,620,'#f26565',.24*rise);
    for(let i=5;i>=0;i--)onSlice(i,t,()=>{
      opacity(.31+.11*sep,()=>stamp(segments[i].glow));
      if(i>0){
        const cut=cuts[i-1];
        mist(cut.cx,cut.h-cut.k*cut.cx,cut.rx*1.36,107,'#fda892',.37*sep,-.32)
      }
    })
  });
  for(let i=5;i>=0;i--)onSlice(i,t,({open})=>{
    const {side}=segments[i];
    stamp(side);
    if(i>0){
      const u=cuts[i-1];
      stamp(u.face);
      light(()=>{
        line(u.arc,col('#ffcf99',.94),2.7);
        line(u.arc,col(pearl,.67),1.32);
        mist(u.cx,u.h-u.k*u.cx,u.rx*1.14,77,'#ffb783',.41+open*.12,-.31);
        mist(u.cx-32,u.h+6,u.rx*.96,38,'#ffe0bc',.34,-.32)
      })
    }
    if(i===0){
      const bottom=cuts[0];
      opacity(ease(5.69,6.43,t),()=>stamp(bottom.face));
      branch(t,open)
    }
    if(i<5){
      const u=cuts[i];
      light(()=>{
        line(u.arc,col('#ff9876',.26),6.8);
        line(u.arc,col('#ffca95',.97),2.24);
        mist(u.cx,u.h-u.k*u.cx,u.rx*1.21,52,'#ff8b73',.36*sep,-.31)
      })
    }
  })
}
function fall(t){
  if(t<1.6)return 1121*(1-.41*(t/1.6)-.59*sq(t/1.6));
  if(t<1.711)return 0;
  if(t<2.109)return 51*(1-sq((t-1.91)/.199));
  return 0
}
function scene(sec){
  // 鱼群越过果梗后逐渐减速，留出收尾的呼吸。
  const u=sat((sec-13.62)/2.38),t=sec+2.38*.88*pow(u,4)*(1-u);
  clock=sec;g=board.getContext('2d');g.save();g.scale(S,S);
  g.lineCap=g.lineJoin='round';
  stamp(backdrop);stars(t);
  const h=fall(t),push=ease(2.11,5.6,t),opens=step(5.55,7.87,t),pan=ease(8.8,15.2,t);
  const zoom=1+.106*push-.085*opens-.079*pan;
  const bounce=11*bell(t,1.656,.093)-3.2*bell(t,1.83,.074);
  at(CX,FLOOR+bounce-8*opens+6*pan,0,()=>{
    g.translate(-CX,-FLOOR);
    ground(t,h+111*ease(6,9,t));
    if(t<1.56){
      const y=baseY-h;
      for(const [u,v,l] of [[-116,-165,274],[77,-162,239],[-139,-128,289],[99,-134,243],[48,-172,274]]){
        const x=CX+u,y0=y+v;
        stroke(x,y0,x+9,y0-l,linear(x,y0,x,y0-l,'#ffd8b762','#ffb2ab00'),1.41);
        mist(x,y0-90,16,l*.6,'#ffada6',.064,.023)
      }
    }
    if(t<5.57)joined(t,baseY-h);
    else{
      const swimmers=swimFrame(t);
      drawFishPass(swimmers,false,t);
      // 在切缝张开的瞬间对整层过渡，保证后面的切面不会透过果皮。
      if(t<5.72){
        joined(t,baseY-h);
        const tmp=plate(0,330,900,860,()=>slices(t),S*zoom);
        opacity(ease(5.57,5.72,t),()=>stamp(tmp))
      }else slices(t);
      drawFishPass(swimmers,true,t)
    }
  },zoom,zoom);
  g.restore();
  layer(()=>{g.globalCompositeOperation='hard-light';g.globalAlpha=.155;g.fillStyle=g.createPattern(grain.canvas,'repeat');g.fillRect(0,0,board.width,board.height)});
  window.filmTime=sec
}
function prepare(){seed=912661;lattice();makeSky();makeApple();planFish()}

let origin,paused=false,offline=false;
function build(){
  const opts=new URLSearchParams(location.search);
  offline=opts.has('export')||opts.has('thumb');
  const width=opts.has('thumb')?600:offline?1440:Math.min(840,Math.max(480,Math.round(Math.min(window.innerWidth,window.innerHeight*.75)*devicePixelRatio/3)*3));
  S=width/W;inkScale=opts.has('export')?1.9:Math.max(1.16,S*1.34);
  pixelDensity(1);const art=createCanvas(width,width*4/3);board=art.elt;
  if(document.getElementById('picture'))art.parent('picture');
  board.setAttribute('aria-label','苹果里的鱼群。苹果被五道光斜切，七尾金鱼从果片间游出。');
  frameRate(60);prepare();scene(0);origin=performance.now();
  if(offline)noLoop();
  window.drawSecond=sec=>scene(Math.max(0,Math.min(DURATION,sec)));
  window.filmReady={width:board.width,height:board.height,seconds:DURATION,fish:school.length};
  if(!offline){
    board.addEventListener('click',toggle);
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden)origin=performance.now()-clock*1000
    })
  }
}
function tick(){
  if(!paused&&!offline){
    const t=(performance.now()-origin)/1000;
    if(t>=DURATION){scene(DURATION);paused=true;noLoop()}else scene(t)
  }
}
function toggle(){
  if(offline)return;
  paused=!paused;
  if(paused)noLoop();
  else{origin=performance.now()-(clock>=DURATION?0:clock*1000);loop()}
}
function keyboard(k){
  if(offline)return;
  if(k===' ')toggle();
  if(k==='s'||k==='S')saveCanvas('苹果里的鱼群','png');
  if(k==='r'||k==='R'){origin=performance.now();paused=false;loop()}
  if(k==='ArrowRight'||k==='ArrowLeft'){
    paused=true;noLoop();window.drawSecond(clock+(k==='ArrowRight'?1:-1)/60)
  }
}
return {build,tick,keyboard}
})();
function setup(){Orchard.build()}
function draw(){Orchard.tick()}
function keyPressed(){Orchard.keyboard(key);return false}
