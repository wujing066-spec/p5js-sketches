// 五官在 assets/faces.js 中绘制，PLAN 中的坐标与角度控制镜面布局。
const OPT = {
  scale: 2,           // 1 → 1086 × 1448，2 → 2172 × 2896
  seed: 73019,        // 设定玻璃反射、星光和颗粒的分布
  glow: 1,            // 辉光强度
  dispersion: 1,      // 红蓝色散
  dust: 1             // 细碎星尘
};
const W = 1086, H = 1448, S = OPT.scale;
const {sin: sn, cos: cs, sqrt: root, abs: mag1, max: hi, min: lo, PI: pi} = Math;
const clamp01 = a => hi(0, lo(1, a));
const mix = (a,b,k) => a+(b-a)*k;
function easeRange(a,b,x) {
  const t=clamp01((x-a)/(b-a));
  return t*t*(3-2*t);
}
function bell(x,w) {
  const a=x/w;
  return 1/(1+a*a);
}
// 每行依次为部位、原纹理横纵半径、画心坐标、旋转角(度)、柄长、花型、色组、尺度。
// 行号与纹理图集中的位置一一对应。调整位置请直接改第 4、5 项，保留行序。
const PLAN = [
  ["鼻",124,130,27,67,12,194,1,0,0.84],
  ["唇",103,89,346,122,-11,146,0,2,0.85],
  ["眼",84,70,654,86,-17,150,3,1,0.88],
  ["耳",99,109,1017,52,-9,187,2,0,0.87],
  ["眼",130,143,202,393,-8,231,0,1,0.9],
  ["眼",115,144,561,380,3,271,2,0,0.96],
  ["鼻",80,108,853,266,6,121,1,2,0.88],
  ["眼",100,97,1019,517,-16,167,3,1,0.85],
  ["唇",78,66,387,613,-26,148,3,1,0.87],
  ["耳",74,79,755,587,9,105,0,0,0.86],
  ["唇",73,91,83,721,16,171,1,2,0.85],
  ["眼",76,74,358,850,4,136,2,2,0.89],
  ["眉",62,83,666,836,-9,148,1,0,0.89],
  ["唇",134,147,920,881,-6,193,0,2,0.94],
  ["耳",111,140,173,1043,-10,205,2,2,0.9],
  ["鼻",98,127,526,1084,-6,187,0,1,0.92],
  ["鼻",78,88,769,1224,14,163,3,0,0.86],
  ["唇",76,100,345,1310,3,127,1,0,0.9],
  ["眼",107,107,44,1393,-14,139,3,0,0.89],
  ["唇",100,117,1035,1369,8,152,2,1,0.85]
];
const INKS = [
  ['#030310','#0a1530','#0c2a5e','#024883','#008fc6','#01bee0','#88ebe0','#ffd0c6','#fffafd'],
  ['#020211','#101630','#162348','#523361','#bd355e','#ff6554','#ffa37a','#ffe2b0','#ffffff'],
  ['#040311','#0a1432','#112e62','#105794','#166fa9','#af6891','#fa7e8c','#ffc9a1','#fffaf0']
];
let atlas, relief, glass, canvasRef, tables, fog, keyLight=OPT.seed;

function setup() {
  pixelDensity(1);
  canvasRef=createCanvas(W*S,H*S);
  noLoop();
  atlas=makeFaces(PLAN);
  tables=INKS.map(makeRamp);
  relief=createGraphics(width,height);
  glass=createGraphics(width,height);
  fog=createGraphics(width/2,height/2);
  for(const g of [relief,glass,fog]) g.pixelDensity(1);
  // 让 p5.js 编辑器及本地 HTML 都能等比显示完整作品。
  Object.assign(canvasRef.elt.style, {display:'block',width:'min(100vw, 75vh)',height:'auto'});
  canvasRef.elt.setAttribute('aria-label','浮光镜，二十面深蓝色手镜中折射出五官与虹彩星芒');
}
function draw(){
  randomSeed(keyLight);
  const mirrors=PLAN.map(([type,rx,ry,x,y,deg,length,kind,tint,size],id)=>{
    const rot=deg*pi/180;
    const a=rx*size,b=ry*size,k=lo(1.1, (a+b)/224);
    return {id,type,rx,ry,x,y,rot,a,b,k,length,kind,tint,co:cs(rot),si:sn(rot),
      phase:random(TWO_PI),slope:random(-0.47,0.47),bias:random(-.14,.14)};
  });
  relief.background(0);
  relief.push();
  relief.scale(S);
  for (const m of mirrors) sculpt(m);
  relief.pop();
  relief.loadPixels();
  glass.background(3,1,3);
  glass.loadPixels();
  silver();
  for(const m of mirrors) lens(m);
  glass.updatePixels();
  glass.push();
  glass.scale(S);
  glass.blendMode(ADD);
  for(const m of mirrors) gleam(m);
  glass.pop();
  finishPrint();
  canvasRef.elt.dataset.ready=String(keyLight);
}
function keyPressed(){
  if(key==='s'||key==='S') saveCanvas(canvasRef,'Prism-'+keyLight,'png');
  if(key==='r'||key==='R'){ keyLight++; redraw(); }
}
function makeRamp(cols) {
  const stops=cols.map(s=>color(s));
  const ramp=[];
  for(let j=0;j<512;j++){
    const t=(stops.length-1)*j/512, i=Math.floor(t);
    ramp.push(lerpColor(stops[i],stops[i+1],t-i).levels);
  }
  return ramp;
}
// 01 | 把整套镜框绘成浮雕高度图。由多层同心线生成圆弧截面，亮度代表高度。
function sculpt(m) {
  const g=relief, c=g.drawingContext;
  const {a,b,k,kind,length:L}=m;
  g.push(); g.translate(m.x,m.y); g.rotate(m.rot);
  c.globalCompositeOperation='lighten';
  c.lineJoin='round'; c.lineCap='round';
  function pipe(path,rad,h=209,steps=12){
    for(let j=0;j<steps;j++){
      const r=1-(j+.03)/steps;
      const v=Math.round(12+(h-12)*root(1-r*r));
      c.strokeStyle='rgb('+v+','+v+','+v+')';
      c.lineWidth=rad*2*r;
      c.stroke(path);
    }
  }
  function loop(x,y,rx,ry,w,h,tilt=0){
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,tilt,0,TWO_PI);
    pipe(p,w,h,Math.ceil(hi(5,w*2.5)));
  }
  function gem(x,y,rx,ry,angle=0){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(rx,ry);
    const fill=c.createRadialGradient(0,0,0,0,0,1);
    fill.addColorStop(0,'#ffffff');fill.addColorStop(.62,'#cacaca');
    fill.addColorStop(.91,'#747474');fill.addColorStop(1,'#1c1c1c');
    c.fillStyle=fill; c.beginPath(); c.arc(0,0,1,0,TWO_PI); c.fill(); c.restore();
  }
  // 镜柄由连续收腰的截面和两侧卷草组成，纵横比例分开控制。
  c.save();
  c.translate(0,b+9*k); c.scale(k,L/220);
  for(let j=0;j<32;j++){
    const r=1-j/32,v=Math.round(15+178*root(1-r*r));
    c.save(); c.scale(r,1);
    c.fillStyle='rgb('+v+','+v+','+v+')';
    c.fill(new Path2D('M-36 -3 C-30 13 -11 18 -10 55 C-8 104 -13 133 -20 162 C-26 186 -13 202 0 212 C13 202 26 186 20 162 C13 133 8 104 10 55 C11 18 30 13 36 -3 Z'));
    c.restore();
  }
  for(const hand of [-1,1]){
    c.save();c.scale(hand,1);
    pipe(new Path2D('M0 52 C3 9 45 14 41 1 C39 -6 28 -4 32 3'),3.6,227);
    pipe(new Path2D('M0 204 C28 177 6 158 7 90 Q6 58 8 47'),2.2,191,7);
    if(kind===0||kind===2){
      pipe(new Path2D('M1 161 Q-1 145 11 128 Q14 142 1 161'),2.1,216,8);
      pipe(new Path2D('M0 43 C15 39 13 22 22 19 Q12 20 0 43'),2.5,214,7);
      gem(8.8,174,2.1,5.6,-.61);
    }
    if(kind!==3) pipe(new Path2D('M0 146 C-1 162 21 172 12 187 C4 199 1 182 7 183'),2.5,218);
    c.restore();
  }
  gem(0,22,8,14); gem(0,174,7.3,15.2);
  for(const y of [51,55,116,121]) gem(0,y,y<100?10:12,2.4);
  gem(0,203,5.3,6.8);
  pipe(new Path2D('M0 48 Q-2 93 0 146'),2.8,217,9);
  c.restore();
  // 外圈、镜肩、内圈、冠顶，各自有独立的曲率。
  loop(0,0,a+10*k,b+10*k,8.5*k,188);
  loop(0,0,a+18.6*k,b+18.6*k,1.9*k,106);
  loop(0,0,a+1.65*k,b+1.65*k,2.3*k,150);
  if(kind!==3) loop(0,0,a+5.3*k,b+5.3*k,1.08*k,206);
  c.save(); c.translate(0,-b-12*k); c.scale(k,k);
  for(const hand of [-1,1]){
    c.save();c.scale(hand,1);
    if(kind===0||kind===2){
      pipe(new Path2D('M0 -8 C16 -10 39 5 43 -9 C48 -28 20 -27 25 -14 C28 -7 35 -12 32 -16'),3.8,202);
      pipe(new Path2D('M6 -6 Q15 -37 37 -25 C52 -17 43 -6 57 1 Q66 7 60 15'),2.1,164);
    }else{
      pipe(new Path2D('M0 -7 C23 -8 20 -27 36 -17 Q38 -12 33 -10'),3.2,182);
    }
    if(kind!==3) pipe(new Path2D('M0 -5 C19 -13 16 -26 0 -36'),3.4,225);
    c.restore();
  }
  gem(0,-12,8.2,kind===3?9.5:13);
  if(kind!==3)gem(0,-33,4.3,6);
  c.restore();
  if(kind===0||kind===1) {
    const n=kind===0?76:54;
    for(let j=0;j<n;j++){
      const t=(j+.5)*TWO_PI/n;
      if(mag1(cs(t))<.31)continue;
      const d=(kind===0?18:13.6)*k;
      const r=(kind===0?2.25:1.8)*k;
      gem((a+d)*cs(t),(b+d)*sn(t),r,r*1.25,t);
    }
  }
  if(kind===1||kind===2){
    for(const sign of [-1,1]) {
      gem(sign*(a+13*k),0,8*k,12*k);
      gem(sign*(a+16*k),-17*k,2.6*k,3.8*k);
      gem(sign*(a+16*k),17*k,2.6*k,3.8*k);
    }
  }
  g.pop();
}
// 02 | 对高度求偏导，按法线方向反射虚拟灯箱，生成深蓝铬和高光。
function silver(){
  const raw=relief.pixels, buf=glass.pixels, w=width, h=height, d=4*w;
  // 抑制量化高度中的微小台阶，避免银边出现锯齿。
  const src=new Float32Array(w*h);
  for(let q=w+1;q<w*(h-1)-1;q++){
    const i=4*q;
    if(!raw[i])continue;
    src[q]=(raw[i]*4+2*(raw[i+4]+raw[i-4]+raw[i-d]+raw[i+d])
        +raw[i+4+d]+raw[i-4-d]+raw[i+4-d]+raw[i-4+d])/16;
  }
  for(let y=1;y<h-1;y++){
    for(let x=1, p=(y*w+1)*4;x<w-1;x++,p+=4){
      const q=p/4,z=src[q]; if(z===0)continue;
      const dx=(src[q-1]-src[q+1])*S*.0115;
      const dy=(src[q-w]-src[q+w])*S*.0115;
      const u=x/S,v=y/S, inv=2/(1+dx*dx+dy*dy);
      const nx=dx*inv,ny=dy*inv,nz=inv-1;
      const wave=.18*sn(u*.031+v*.009)+.12*cs(v*.026-u*.013);
      const r=ny-.33*nx+.26*nz + wave;
      const t=nx+.22*ny-.3*nz+.13*sn(v*.035);
      const power=.58+.32*sn(.021*u+.029*v)+.1*cs(.065*v);
      const key=bell(r+.71,.046)+.46*bell(t+.78,.026)+.23*bell(r+.74,.18);
      const rim=bell(r-.88,.032)*.94+bell(t-.64,.035)*.53;
      const strip=bell(t+.34,.055)*easeRange(-.5,.5,nz);
      const coral=bell(r+.55,.075)*(.5+.5*sn(.026*v+nx*4));
      const ice=bell(t-.84,.134)+bell(r-.46,.115)*.62;
      const fres=1-mag1(nz);
      const L=key*(.25+.93*power)+rim*(1.19-power*.91);
      const body= .3+.6*fres+.36*wave+.24*sn((u+v)*.033);
      const ao=easeRange(0,55,z);
      const pane=sn(u*.072+v*.041+cs(.037*v))+sn(v*.058-u*.008)*.53;
      const hot=easeRange(.76,1.36,pane)*(.27+.73*bell(r+.26,.42));
      const cold=easeRange(-.68,-1.47,pane)*(.25+.75*bell(t-.44,.37));
      buf[p]=ao*(6+13*body+224*L+115*strip+242*coral+7*ice+174*hot+7*cold);
      buf[p+1]=ao*(7+20*body+226*L+101*strip+42*coral+85*ice+39*hot+113*cold);
      buf[p+2]=ao*(14+40*body+245*L+136*strip+28*coral+124*ice+19*hot+147*cold);
    }
  }
}


// 03 | 镜片。五官来自独立的灰度纹理，颜色、折射和高光均在此处产生。
function readLight(src,x,y) {
  const ix=x|0, iy=y|0, fx=x-ix,fy=y-iy, i=iy*1280+ix;
  return mix(mix(src[i],src[i+1],fx),mix(src[i+1280],src[i+1281],fx),fy);
}
let luminance,soft;
function buildFields(){
  luminance=new Float32Array(1280*1600);
  for(let i=0;i<luminance.length;i++)luminance[i]=atlas.pixels[i*4]/255;
  soft=luminance.slice();
  // 两次滑动窗口平滑，保留一张细节纹理和一张用来计算折射的低频纹理。
  const tmp=new Float32Array(soft.length);
  for(const r of [4,3]){
    for(let y=0;y<1600;y++){
      let total=0;
      for(let x=-r;x<1280;x++){
        const i=y*1280+x;
        if(x+r<1280) total+=soft[i+r];
        if(x>r) total-=soft[i-r-1];
        if(x>=0)tmp[i]=total/(2*r+1);
      }
    }
    for(let x=0;x<1280;x++){
      let total=0;
      for(let y=-r;y<1600;y++){
        const i=y*1280+x;
        if(y+r<1600) total+=tmp[i+1280*r];
        if(y>r) total-=tmp[i-1280*(r+1)];
        if(y>=0) soft[i]=total/(2*r+1);
      }
    }
  }
}
function lens(m){
  if(!luminance) buildFields();
  const buf=glass.pixels;
  const {id,x,y,co,si,a,b,rx,ry,phase:f,slope, tint, bias}=m;
  const ox=(id%4)*320+160, oy=(id>>2)*320+160;
  const extent=Math.ceil(hi(a,b)+1);
  const x0=hi(0,Math.floor((x-extent)*S)),x1=lo(width,Math.ceil((x+extent)*S));
  const y0=hi(0,Math.floor((y-extent)*S)),y1=lo(height,Math.ceil((y+extent)*S));
  const primary=tables[id===13?1:tint], secondary=tables[tint===0 ? 1:0];
  const highlight=m.type === '唇' ? 0.082 : 0;
  const gain=[.028,.005,.072,.03,.0,.008,.024,.04,.116,.088,.0,.053,.0,.08,.055,.014,.06,.065,.065,.012][id];
  for(let j=y0;j<y1;j++){
    for(let i=x0,p=(j*width+i)*4;i<x1;i++,p+=4){
      const dx=(i+.5)/S-x,dy=(j+.5)/S-y;
      const u=(co*dx+si*dy)/a, v=(-si*dx+co*dy)/b;
      const r2=u*u+v*v;
      if(r2>1.003)continue;
      const r=root(r2),z=root(hi(0,1-r2)),border=easeRange(.8,.99,r);
      // 凸面玻璃的弯折。最外层再反转一小段纹理，模拟厚边内反射。
      const lensScale=.927-.105*z+.032*r2-.082*border;
      const sx=ox+rx*u*lensScale,sy=oy+ry*v*lensScale;
      const base=readLight(luminance,sx,sy);
      const broad=readLight(soft,sx,sy);
      const nx=readLight(soft,sx+3,sy)-readLight(soft,sx-3,sy);
      const ny=readLight(soft,sx,sy+3)-readLight(soft,sx,sy-3);
      const fine=base-broad;
      const surface=.52*nx+.39*ny;
      const reliefShade=lo(1,mag1(surface)*6);
      const axis=v+slope*u+.19*r2+.095*sn(4*u+f)*cs(2.8*v);
      const field=axis+.32*(broad-.46)+.67*surface+.075*fine;
      const bounce=.5+.5*sn(6.9*field+f+1.8*cs(2.3*u+f));
      const cut=easeRange(.66,.87,bounce)*.35+.24*easeRange(-.1,.88,u-.4*v);
      const shade=(.74+.26*z)*(1-.54*border);
      const tone=(.71*base+.29*broad-.078+gain+.22*fine)*1.03 + .023*bounce;
      const idx=(clamp01(tone)*511)|0;
      const A=primary[idx],B=secondary[idx];
      const accent=m.type==='唇'? (1-easeRange(.42,.65,broad)) : 0;
      const t=clamp01(cut - accent*.12);
      let R=shade*(mix(A[0],B[0],t)+accent*highlight*1260*easeRange(.045,.34,base));
      let G=shade*mix(A[1],B[1],t);
      let Bc=shade*mix(A[2],B[2],t);
      // 虹彩色带随局部明暗与斜率扭曲，形成零散的偏振反射。
      const edge=.35+.78*r2+.88*reliefShade;
      const plane=field+bias-.39;
      const bright=(.2+.8*easeRange(.16,.64,broad))*edge;
      const band=bell(plane,.065)*bright;
      const aqua=bell(field+.48+.12*sn(f),.085)*edge;
      const pink=(bell(field+.58+.12*sn(f),.093)+.7*bell(plane+.16,.071))*edge;
      const lemon=bell(plane-.088,.069)*easeRange(.2,.72,bounce)*bright;
      const slash=bell(field-.53-bias,.017)*bright;
      const spec=bell(surface+.148,.019)*easeRange(.32,.8,broad)*1.45;
      const white=slash*.58+spec*.89;
      const lobe=field+.47*ny-.36*nx+.18*sn(4*u+f-3*ny);
      const foil=sn((lobe+.04*u)*5.8+f)+.56*cs((u-.39*nx)*6.2+f);
      const rainbow=easeRange(.52,1.32,foil)*easeRange(.16,.4,broad)*(.38+r2*.67);
      const cherry=easeRange(.51,1.37,-foil)*easeRange(.24,.5,broad)*(.41+r2*.66);
      R=mix(R,235+15*sn(8*field),cherry*.76);
      G=mix(G,38+36*bounce,cherry*.68);
      Bc=mix(Bc,38+33*bounce,cherry*.69);
      R=mix(R,19+85*sn(6*field),rainbow*.77);
      G=mix(G,172+73*bounce,rainbow*.84);
      Bc=mix(Bc,227-67*bounce,rainbow*.63);
      // 极窄的黄绿色焦散只出现在少数强反射区。
      const caustic=easeRange(.21,.84,r)*easeRange(.07,.67,base)*
        easeRange(-.06,.55,sn(f+u*4.7))*bell(lobe-.24-.21*sn(f),.083);
      R=mix(R,207+48*sn(7*field),caustic*.85);
      G=mix(G,250,caustic*.92);
      Bc=mix(Bc,62+57*sn(7*lobe),caustic*.79);
      R+=band*85+pink*107+lemon*124+white*241;
      G+=band*45+pink*16+lemon*167+white*249+aqua*87;
      Bc+=band*26+pink*49+lemon*24+white*234+aqua*98;
      // 弧形灯箱映在镜面上，内外两道反光具有不同颜色和焦距。
      const nx1=co*u-si*v,ny1=si*u+co*v;
      const left=-nx1*.85-ny1*.527, right=nx1*.72+ny1*.694;
      const fres=easeRange(.68,.99,r);
      const arc=r+.023*ny1+.016*cs(f+u*3);
      const streak=bell(arc-.907,.012)*easeRange(.52,.88,left)+bell(arc-.975,.008)*easeRange(.22,.87,right);
      const frost=bell(arc-.90,.044)*easeRange(.28,.95,left);
      const sunset=bell(r-.95,.032)*easeRange(.36,.95,-ny1);
      const rim=bell(r-.987,.011)*(.5+.5*sn(6*nx1+f));
      const whiteLine=(streak*236+frost*79+rim*127)*(.89+.26*cs(f));
      // 小块柔光板在玻璃球面上的二次反射。
      const direction=(id%3===1?1:-1);
      const pane=direction*ny1+.27*nx1+.28*r2;
      const dd=pane-.98+.086*cs(f);
      const mask=easeRange(.82,.33,mag1(nx1+.25*sn(f)))*easeRange(1,.89,r);
      const fringe=mask*bell(dd-.058,.041), glint=mask*bell(dd,.008);
      const panel=mask*easeRange(-.016,.032,dd)*easeRange(.28,.07,dd)*(.64+.36*cs(10*nx1+f));
      const line=nx1+(.39+.095*cs(f))*ny1+.76+.075*sn(f);
      const catchLight=bell(line,.013)*easeRange(.51,.14,mag1(ny1+.32))*easeRange(.98,.88,r);
      const flare=(glint*.89+catchLight)*(.70+.35*sn(f+1.4));
      R+=255*flare+163*panel+67*fringe;
      G+=255*flare+94*panel+41*fringe;
      Bc+=251*flare+79*panel+39*fringe;
      R+=whiteLine+125*sunset+fres*(26-23*nx1);
      G+=whiteLine+57*sunset+fres*(23+20*nx1);
      Bc+=whiteLine+18*sunset+fres*(48+37*nx1);
      buf[p]=R; buf[p+1]=G; buf[p+2]=Bc;
    }
  }
}
// 04 | 星点和窄长反射。星芒锚定在镜边与镜柄上。
function gleam(m){
  const g=glass, c=g.drawingContext;
  const {x,y,a,b,k,rot,length:L,id}=m;
  g.push();g.translate(x,y);g.rotate(rot);
  g.noStroke();
  const halo=(px,py,w,col)=>{
    const grad=c.createRadialGradient(px,py,0,px,py,w);
    grad.addColorStop(0,'rgba('+col+',.82)');
    grad.addColorStop(.19,'rgba('+col+',.23)');
    grad.addColorStop(.45,'rgba('+col+',.065)');
    grad.addColorStop(1,'rgba('+col+',0)');
    c.fillStyle=grad;c.fillRect(px-w,py-w,w*2,w*2);
  };
  const star=(px,py,power,gold)=>{
    c.save();c.translate(px,py);c.rotate(-.74+random(-.28,.28));
    const color=gold?'255,182,62':'128,185,255';
    halo(0,0,power*.77,color);
    if(power>16) halo(0,0,power*.37,gold?'255,199,80':'177,201,255');
    for(let i=0;i<4;i++){
      c.rotate(pi/2);
      const len=power*(i % 2 ? 0.79 : 1.44);
      const grad=c.createLinearGradient(0,0,len,0);
      grad.addColorStop(0,'rgba(255,255,238,1)');
      grad.addColorStop(.29,'rgba('+color+',.67)');
      grad.addColorStop(1,'rgba('+color+',0)');
      c.fillStyle=grad;c.beginPath();c.moveTo(0,-1.8);
      c.quadraticCurveTo(1.8,-.66,len,-.19);
      c.lineTo(len,.18);c.quadraticCurveTo(1.8,.64,0,1.8);c.fill();
    }
    c.fillStyle='white';c.beginPath();c.arc(0,0,lo(2.2,power*.082),0,TWO_PI);c.fill();c.restore();
  };
  if(id===5){star(5,3,13,false);halo(5,3,8,'160,208,255');}
  const positions={0:1.18,1:-1.94,3:1.91,4:2.58,5:-.64,6:2.5,7:-1.97,8:-.96,9:1.25,10:-.88,11:-2.8,12:.43,13:-2.1,14:.34,15:2.53,16:1.25,17:-1.33,18:-.74,19:-2.41};
  const t=positions[id]??-2.17;
  star((a+8*k)*cs(t),(b+8*k)*sn(t),[1,5,13,14,17].includes(id)?random(32,49):random(10,22),[1,5,9,14,16,18].includes(id));
  for(let j=0;j<4;j++){
    const angle=random(TWO_PI);
    const px=(a+10*k)*cs(angle),py=(b+10*k)*sn(angle);
    star(px,py,random(2,8),random()<.5);
  }
  // 让微粒局部聚集，留下真正的黑色空隙。
  for(let j=0;j<8;j++){
    const t=random(TWO_PI);
    let px=(a+18*k)*cs(t),py=(b+18*k)*sn(t);
    if(j<3){px=random([-1,1])*12*k;py=b+random(.15,.9)*L;}
    if(j===2||j===5) star(px,py,random(4,11),random()<.5);
    for(let n=0;n<36*OPT.dust;n++){
      const sx=px+randomGaussian(0,9),sy=py+randomGaussian(0,13);
      const z=Math.pow(random(),4),r=.32+z*1.17;
      const gold=random()<.48;
      c.fillStyle='rgba('+(gold?'255,194,135':'178,215,255')+','+(.32+.64*z)+')';
      c.fillRect(sx,sy,r,r*1.22);
      if(z>.87) {
        c.fillStyle='rgba(255,229,226,.46)';
        c.fillRect(sx-2,sy+.4,5.4,.68);
        c.fillRect(sx+.38,sy-2,.69,5.4);
      }
    }
  }
  g.pop();
}
// 05 | 相纸上的发光晕、红蓝套色偏移和细颗粒。
function finishPrint(){
  glass.loadPixels();
  const src=glass.pixels;
  fog.loadPixels();
  const fp=fog.pixels;
  for(let y=0;y<fog.height;y++)for(let x=0;x<fog.width;x++){
    const i=(y*fog.width+x)*4,p=(2*y*width+2*x)*4;
    const l=hi(src[p],src[p+1],src[p+2]);
    const bright=easeRange(147,252,l);
    for(let j=0;j<3;j++)fp[i+j]=src[p+j]*bright;
    fp[i+3]=255;
  }
  fog.updatePixels();
  background(3,1,3);
  image(glass,0,0);
  const c=drawingContext;
  c.save();c.globalCompositeOperation='screen';
  for(const [r,alpha] of [[14,.26],[5,.35],[1.6,.34]]){
    c.filter='blur('+(r*S)+'px)';
    c.globalAlpha=lo(1,OPT.glow*alpha);
    c.drawImage(fog.canvas,0,0,width,height);
  }
  c.restore();
  loadPixels();
  const out=pixels;

  let state=keyLight|0;
  const sep=Math.round(S*1.51*OPT.dispersion)*4;
  for(let y=0;y<height;y++){
    for(let x=0,p=y*width*4;x<width;x++,p+=4){
      state=(Math.imul(state,1664525)+1013904223)|0;
      const grain=(state/2147483648)*(.8+.038*hi(out[p],out[p+1],out[p+2]));
      const gap=x*4<sep||(width-1-x)*4<sep?0:sep;
      out[p]+=(src[p+gap]-src[p])*.45+grain;
      out[p+1]+=grain;
      out[p+2]+=(src[p+2-gap]-src[p+2])*.47+grain;
    }
  }
  updatePixels();
}
