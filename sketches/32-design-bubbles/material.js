/* 设计师的泡泡纸 · 交互版
  矢量图标和两种薄膜高度场，坐标按 1080 × 1440 设计。 */
const SETTINGS = {
  width: 1080, seed: 82636, letterSize: .941, crease: 1.0,
  exposure: 1, tilt: -0.032, pitch: 340
};
const TAU2 = 2 * Math.PI;
const { sin, cos, abs, sqrt, min, max, exp, floor, pow, PI: pi } = Math;
function sat(a){return max(0,min(1,a))}
function soft(lo,hi,v){let k=sat((v-lo)/(hi-lo));return k*k*(3-2*k)}
function sqr(t){return t*t}
function bell(x){return exp(-x*x)}
function rndGen(s){
  return (l=0,r=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return l+(r-l)*(s/4294967296)}
}
// 每列从上往下读。中间一列对齐画面中心，间隔列错开半个泡。
const columns=[
  ['Ae','Ps','Acrobat','Lr','Ai'],
  ['Ai','Pr','Acrobat','Xd'],
  ['Id','CC','Ps','Canva','Pr'],
  ['Lr','Id','Ae','Dw'],
  ['Ps','Pr','Ai','Ps','CC']
];
const inks={
  Ps:['#001b36','#2fb4ff'], Lr:['#001d35','#36b9ff'],
  Ai:['#370000','#ff9e00'], Id:['#50001f','#ff356d'],
  Ae:['#070058','#a8acff'], Pr:['#050050','#a6a7ff'],
  Dw:['#42002e','#ff7bea'], Xd:['#480039','#ff61f6'],
  Acrobat:['#ec1026','#ffffff'], CC:['#fc2446','#fff'], Canva:['#15bedb','#fff']
};
// 用曲线定义标志字形，避免各操作系统的字体替换。
const letters={
 A:[88,'M0 100L31 9L32 0H57L89 100H67L60 76H27L20 100ZM32 58H55L43 18Q41 30 32 58Z'],
 i:[21,'M1 26H21V100H1ZM0 6A11 11 0 1 1 22 6A11 11 0 1 1 0 6'],
 P:[72,'M0 100V1Q13 -1 31 -1C61 -1 72 14 72 33C72 57 55 69 28 69H21V100ZM21 17V51Q51 54 51 34Q51 14 21 17Z'],
 s:[55,'M50 46Q41 40 29 40C18 40 16 48 26 52L39 58C66 69 57 102 26 102Q11 102 2 96V78C14 86 35 89 35 81Q36 76 26 72C11 66 1 60 1 47C1 26 25 18 50 28Z'],
 L:[62,'M0 0H21V81H63L60 100H0Z'],
 r:[45,'M2 100V45L1 26H18L20 36Q30 23 45 24V45Q30 44 22 51V100Z'],
 I:[21,'M0 0H21V100H0Z'],
 d:[71,'M49 -6H69V95Q53 102 37 102C-12 102 -12 21 42 24L49 25ZM49 42Q21 38 21 64Q21 90 49 83Z'],
 e:[66,'M64 69H21Q24 92 60 80V96C45 104 20 105 8 88C-6 69 -1 23 34 24Q70 24 64 69ZM21 55H46Q46 39 34 39Q24 39 21 55Z'],
 X:[87,'M1 0H25L44 35L62 0H85L56 49L87 100H63L43 63L24 100H0L31 49Z'],
 D:[83,'M0 100V0Q12 -1 27 -1C68 -1 83 20 83 47C83 82 62 101 25 101ZM20 17V83C52 85 62 71 62 49C62 25 49 15 20 17Z'],
 w:[106,'M0 26H20L32 78L45 26H64L76 78L87 26H107L86 100H66L54 51L41 100H21Z']
};
// 色底铺到出血区，绘制时用气室的实际半径裁切。
function symbol(c,id){
  const [bg,ink]=inks[id];
  c.save();c.fillStyle=bg;c.fillRect(-10,-10,120,120);
  const centerMark = (size)=>{const k=size*SETTINGS.letterSize;c.translate(50,50);c.scale(k,k);c.translate(-50,-50)};
  if(id==='CC'){
    const g=c.createLinearGradient(6,94,89,7);
    ['#006fff','#8736ff','#ff008a','#ff2200','#ff7500'].forEach((h,i)=>g.addColorStop(i/4,h));
    c.fillStyle=g;c.fillRect(-10,-10,120,120);
    for(let [x,y,r,h] of [[91,101,57,'#17ee78'],[78,77,61,'#ffe800'],[34,104,48,'#008cff'],[5,12,47,'#f000bd']]){
      const rad=c.createRadialGradient(x,y,0,x,y,r);
      rad.addColorStop(0,h);rad.addColorStop(.39,h+'d9');rad.addColorStop(1,h+'00');
      c.fillStyle=rad;c.fillRect(-10,-10,120,120)
    }
    centerMark(.827);
    c.lineWidth=6.6;c.lineCap='round';c.strokeStyle=ink;
    c.stroke(new Path2D('M54 75H34C4 75 5 34 33 34C41 34 48 38 61 52 M37 34C53 11 91 23 88 53C86 73 64 85 48 69L32 53'));
  }else if(id==='Acrobat'){
    centerMark(.891);
    c.strokeStyle=ink;c.lineWidth=5.1;c.lineJoin=c.lineCap='round';
    c.stroke(new Path2D('M48 39C52 27 55 16 48 16C39 16 45 37 50 45C59 60 75 70 82 64C91 53 63 52 42 59C22 65 12 80 20 83C27 86 41 60 48 39Z'));
  }else if(id==='Canva'){
    const g=c.createLinearGradient(0,0,92,80);
    ['#02ead0','#00bfd0','#0089f7','#8134ff'].forEach((h,i)=>g.addColorStop(i/3,h));
    c.fillStyle=g;c.fillRect(-10,-10,120,120);
    centerMark(.735);
    c.fillStyle='white';c.translate(1,0);c.rotate(-.047);
    c.fill(new Path2D('M27 57C22 69 5 72 6 57C7 38 24 28 29 36Q32 41 26 47L23 45Q29 34 23 37C15 41 9 61 15 63Q20 66 27 56ZM42 47L39 60Q38 65 44 57L46 48L51 47L49 54Q58 41 59 50L56 59Q55 65 62 56L64 48L69 47L66 60Q65 66 72 54Q72 47 75 47Q80 48 74 55Q71 64 64 65Q60 65 60 61Q50 71 51 60L54 51Q52 50 47 64H42L43 61Q36 69 34 62C24 72 21 54 30 48Q34 45 37 49L38 47ZM36 51Q35 47 32 53Q28 64 33 61Q36 57 36 51ZM90 47L87 61Q87 64 93 57L94 58Q86 70 83 62C72 72 70 51 80 47Q83 45 85 49L86 47ZM85 51Q83 47 80 54Q77 64 82 61Q85 56 85 51Z'),'evenodd')
  }else{
    centerMark(.847);
    const [a,b]=[letters[id[0]],letters[id[1]]];
    const gap= id==='Id'?10:id==='Pr'?7:5;
    const scale=min(.536,72/(a[0]+gap+b[0]));
    c.translate(50-(a[0]+gap+b[0])*scale*.5,50-49*scale);
    c.scale(scale,scale);c.fillStyle=ink;
    c.fill(new Path2D(a[1]),'evenodd');c.translate(a[0]+gap,0);
    c.fill(new Path2D(b[1]),'evenodd')
  }
  c.restore();
}
function makeCells(){
  const rng=rndGen(SETTINGS.seed),list=[];
  for(let i=-2;i<=2;i++)for(let j=0;j<columns[i+2].length;j++){
    const id=columns[2+i][j], x=i*SETTINGS.pitch*.8660254,y=(j-2+.5*(abs(i)%2))*SETTINGS.pitch;
    const a=SETTINGS.tilt,xx=540+x*cos(a)-y*sin(a), yy=720+x*sin(a)+y*cos(a);
    list.push({id,x:xx+rng(-2.7,2.7),y:yy+rng(-2.9,2.9),r:SETTINGS.pitch*rng(.479,.494),a:rng(-.148,.148),phase:rng(0,17),scale:rng(.971,1.022),light:rng(.79,1.15),dx:rng(-2,2),dy:rng(-2,2)})
  }
  return list;
}
// 在独立的格子画每款图标。折射时只取本格颜色，气泡紧靠时也不会串色。
function makeArt(cells,K){
  const ids=Object.keys(inks), side=Math.ceil(SETTINGS.pitch*1.14*K);
  const g=createGraphics(side*4,side*Math.ceil(ids.length/4));
  g.pixelDensity(1);
  const c=g.drawingContext;
  ids.forEach((id,n)=>{
    c.save();
    c.translate((n%4+.5)*side,(floor(n/4)+.5)*side);
    c.scale(side/116,side/116);c.translate(-50,-50);
    symbol(c,id);c.restore()
  });
  for(const o of cells){
    const n=ids.indexOf(o.id);
    o.tx=(n%4+.5)*side;o.ty=(floor(n/4)+.5)*side;
    const scale=side/(2*o.r*K*1.16*o.scale);
    o.xx=scale*cos(o.a);o.xy=scale*sin(o.a)
  }
  return g;
}

// 薄膜的起伏以像素为单位记录，最后对高度场求偏导以得到局部法线。
const field=new Float32Array(256*256);
function fillField(){
 const rn=rndGen(SETTINGS.seed^38419);
 for(let i=0;i<field.length;i++)field[i]=rn(-1,1)
}
function tex(x,y) {
  let i=floor(x),j=floor(y);
  let u=x-i,v=y-j;
  u*=u*(3-2*u);v*=v*(3-2*v);
  let x0=i&255,x1=(i+1)&255,y0=(j&255)*256,y1=((j+1)&255)*256;
  return (1-v)*(field[x0+y0]*(1-u)+field[x1+y0]*u)+v*(field[x0+y1]*(1-u)+field[x1+y1]*u)
}
function surface(W,H,K,cells){
  const L=W*H,depth=new Float32Array(L),edge=new Float32Array(L);
  const film=new Float32Array(L),tension=new Float32Array(L),power=new Float32Array(L);
  const owner=new Uint8Array(L),flat=new Float32Array(L);
  edge.fill(2);power.fill(1);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let i=x+y*W,X=x/K,Y=y/K;
    const f=tex(X*.009+12,Y*.01+4);
    const g=tex(X*.021+f*.74,Y*.022+f*.32);
    const h=tex(X*.056+16,Y*.063-7);
    const w=tex(X*.135+4,Y*.132+2);
    depth[i]=K*(3.19*f+1.66*g+.34*h+.085*w+.029*tex(.39*X,.36*Y));
    flat[i]=depth[i]*.63;
    film[i]=g*.4+h*.32+f*.31+w*.21;
    tension[i]=K*(1.06*abs(g-.11)+.35*abs(h+.02)+.061*abs(w))
  }
  const rn=rndGen(SETTINGS.seed^0xb0bbb);
  for(const [cellNumber,cell] of cells.entries()){
    const cx=cell.x*K,cy=cell.y*K,R=cell.r*K,ph=cell.phase;
    const x0=max(0,floor(cx-R*1.22)),x1=min(W,cx+R*1.22);
    const y0=max(0,floor(cy-R*1.22)),y1=min(H,cy+R*1.22);
    const height=rn(.392,.525),tilt=rn(-.3,.3);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      let i=y*W+x;
      const u=(x-cx)/R,v=(y-cy)/R,rad=sqrt(u*u+v*v);
      if(rad>1.23) continue;
      const a=Math.atan2(v,u);
      let r=rad*(1+.014*sin(a*3+ph)+.018*sin(a*2-ph*2)+.009*sin(a*7+ph*4)+.003*sin(a*13+ph)+.0068*film[i]);
      if(r>=edge[i])continue;
      edge[i]=r;owner[i]=cellNumber;
      power[i]=cell.light;
      const d=1-r;
      if(d<-.115)continue;
      // 气室与热封边。留出压边和外部薄片之间的浅槽。
      let h=height*(sqrt(max(0,1.046-r*r))-.21448)*soft(0,.043,d);
      h+=(.0042+.0025*sin(a*7+ph)+.002*film[i])*bell((d+.013)/.014)-.0061*bell((d-.015)/.022);
      h+=.018*bell((d-.067)/.038)*(.59+.55*sin(23*a+ph+6*film[i]));
      h+=(.014*tex(2.8*u+ph,2.6*v-9)+v*tilt*.29)*soft(.03,.58,d);
      let n=tex(3.32*u+1.71*v+ph,6.98*v+ph+.25*film[i]);
      tension[i]+=R*(.021*abs(n+.11)+.006*abs(tex(u*6+ph,v*11-ph)))*soft(-.02,.23,d);
      // 泄气后薄膜平铺回基底，靠压封线的部分向内聚成细褶。
      const vein=tex((u+.13*sin(ph))*3.3+ph,(v+u*.35)*3.9);
      const lines=abs(sin(13*a+ph+1.7*r+vein*2.6));
      const crinkle=tex(u*5.4+v*3.7+ph, v*12.6+3.1*vein+ph);
      flat[i]+=R*((.018*lines*soft(.35,.92,r)+.015*abs(vein)+.008*abs(crinkle))*soft(.01,.21,d)
          +.009*bell((r-.958)/.032)-.0044*bell((r-.99)/.016));
      depth[i]+=R*h;
    }
    // 每条折痕从一个受力点向两头收尖，在狭窄的脊旁留出浅凹。
    function fold(ax,ay,bx,by,w,amp,bow,sharp){
      const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
      if(len<.025)return;
      const ex=dx/len,ey=dy/len;
      const pad=w*3+abs(bow)+.018;
      const l=max(0,floor(cx+(min(ax,bx)-pad)*R)),r1=min(W,cx+(max(ax,bx)+pad)*R);
      const t=max(0,floor(cy+(min(ay,by)-pad)*R)),b=min(H,cy+(max(ay,by)+pad)*R);
      const noisePhase=rn(0,9),slope=rn(.6,1.9);
      for(let y=t;y<b;y++)for(let x=l;x<r1;x++){
        const u=(x-cx)/R-ax,v=(y-cy)/R-ay, k=(u*ex+v*ey)/len;
        if(k<=0||k>=1)continue;
        let tran=-u*ey+v*ex;
        if(abs(tran)>pad)continue;
        const i=x+y*W,env=4*k*(1-k);
        const jitter=.08*film[i]+.114*sin(noisePhase+13*k);
        const p=(tran-bow*env)/(w*(.22+.78*env))+jitter;
        if(abs(p)>2.8)continue;
        const z=(sharp?max(0,1-abs(p))**1.44:bell(p*1.51))-.3*bell((p-.71)*1.84);
        tension[i]+=R*amp*env*(.73+.25*sin(noisePhase+k*5.5*slope))*z;
      }
    }
    for(let j=0;j<10;j++){
      let a=rn(-pi,pi),b=a+rn(.42,1.67),z=rn(.68,.965),x=z*cos(a),y=z*sin(a);
      const w=rn(.054,.166),A=w*rn(.12,.345);
      fold(x,y,.97*cos(b),.97*sin(b),w,A,rn(-.086,.086),true);
      for(let i=0;i<3;i++){
        let angle=b+rn(-.41,.41),l=rn(.88,1.021);
        fold(x,y,l*cos(angle),l*sin(angle),w*rn(.14,.43),A*rn(-.25,.43),rn(-.042,.042),true)
      }
    }
    for(let j=0;j<18;j++){
      const a=rn(-pi,pi),b=a+rn(-.34,.34),s=rn(.49,.883);
      fold(s*cos(a),s*sin(a),1.02*cos(b),1.02*sin(b),rn(.017,.049),rn(-.012,.012),rn(-.047,.047),true)
    }
    // 数束较长的拉伸纹，有些跨过图标边缘。
    const lines=rndGen(floor(ph*90000)+1);
    for(let j=0;j<4;j++){
      let a=j*pi*.5+lines(-.55,.55);
      let off=lines(.26,.59),xl=lines(.32,.84),xr=lines(.45,.85);
      let x=off*cos(a)-xl*sin(a),y=off*sin(a)+xl*cos(a);
      let u=off*cos(a)+xr*sin(a),v=off*sin(a)-xr*cos(a);
      let f=lines(-.055,.06);
      let s=lines(.027,.084);
      fold(x,y,u,v,s,s*lines(.20,.395),f,true);
      fold(x,y,u+.09*cos(a),v+.09*sin(a),s*.26,s*lines(.04,.13),f-.038,true)
    }
    for(let j=0;j<4;j++){
      let a=rn(-.42,.42)+j*pi*.5,rr=rn(.49,.65),x=rr*cos(a),y=rr*sin(a);
      let b=a+rn(-1.32,1.32);
      fold(x,y,.968*cos(b),.968*sin(b),.059,rn(.012,.026),-.05,true);
    }
  }
  for(let i=0;i<L;i++){
    let d=edge[i];
    if(d>.93){
      const x=(i%W)/K,y=floor(i/W)/K;
      tension[i]+=soft(.93,1.10,d)*(abs(tex(.053*x+.027*y,.012*y-.018*x))*.87+abs(tex(.014*x,.076*y))*.63)*K
    }
    flat[i]+=tension[i]*(.96+.18*film[i]);
    depth[i]+=tension[i]*(.36+.77*soft(.28,.76,d))*SETTINGS.crease
  }
  return {edge,depth,film,power,owner,flat}
}

// 窗光在塑料表面形成几块亮斑。使用坡度坐标，尖折处的高光会被自然截断。
function panel(x,y,w,h,e){
  return (1-soft(1-e,1+e,abs(x/w)))*(1-soft(1-e,1+e,abs(y/h)))
}
function shade(g,W,H,K,cells,surfaceMap,collapsed){
  const {edge,film,power,owner}=surfaceMap,depth=collapsed?surfaceMap.flat:surfaceMap.depth;
  g.loadPixels();
  const art=g.pixels,stride=g.width*4;
  loadPixels();
  const grain=rndGen(2258),buf=pixels;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x;
    const l=depth[i-(x>0?1:0)],r=depth[i+(x<W-1?1:0)],t=depth[i-(y?W:0)],b=depth[i+(y<H-1?W:0)];
    const dx=(l-r)*.5,dy=(t-b)*.5,rho=edge[i],a=film[i];
    const U=x/W,V=y/H;
    let inside=1-soft(.963,1.017,rho);
    let nZ=1/sqrt(1+dx*dx+dy*dy);
    const X=dx*nZ,Y=dy*nZ;
    let hx=X+.209*(U-.5)+.012,hy=Y+.166*(V-.5)+.042;
    const top=panel(hx+.113*hy+.13,hy-.19*hx+.51,.32,.038,.27);
    const left=panel(hx-.36*hy+.506,hy+.082*hx+.014,.053,.25,.26);
    const strip=panel(hx-.37*hy+.394,hy+.14,.014,.218,.28);
    const right=panel(hx+.21*hy-.541,hy+.023,.044,.31,.27);
    const floorGlow=panel(hx+.24,hy+.13*hx-.491,.264,.034,.38);
    const fine=panel(hx+.09,hy-.31*hx+.262,.272,.012,.54)+panel(hx+.38*hy-.31,hy+.221,.012,.171,.49);
    let reflected=top*1.49+left*1.52+strip*.83+right*1.08+floorGlow*.80+fine*.39;
    let lobe=bell((hx-.02)/.58)*bell((hy+.48)/.139)*.176
      +bell((hx+.50)/.189)*bell((hy+.05)/.395)*.157
      +bell((hx-.594)/.148)*bell((hy+.014)/.46)*.23
      +bell((hx+.11)/.4)*bell((hy-.59)/.191)*.105;
    const seam=bell((rho-1.012)/.018),rim=bell((rho-.966)/.018);
    let glint=reflected*(.82+.18*a)+lobe;
    glint*=power[i]*(.77+.25*inside)*(.59+.41*soft(.38,.71,rho));
    glint+=sat(.2+.28*a+.15*X)*seam+(.09+.085*Y)*rim+.068*(1-nZ);
    glint*=.35+.65*soft(1.044,.967,rho);
    if(collapsed)glint=glint*.7+.076*bell((rho-.924)/.02)+.04*bell((Y+.1)/.13);
    const direct=1-exp(-glint*1.66);
    let illum=1.009-.31*V-.058*U-.176*(sqr(U-.47)+sqr(V-.45))
      +.097*tex(U*1.8+9,V*1.42+4)+.037*a;
    let shade=inside*(.031-.19*X-.174*Y+.061*a)
       -.265*bell((rho-.924)/.071)-.131*bell((rho-1.046)/.066);
    let occlusion=.123*bell((rho-.846)/.14)*(X+.64*Y);
    let caustic=(.5+.38*a)*sat((depth[i]*4-l-r-t-b)*2.9)*.19;
    if(collapsed){
      shade=-.112-.064*bell((rho-.982)/.018)-.163*X-.165*Y+.074*a+.06*rho;
      occlusion=.19*bell((rho-.895)/.064)*(.45+Y);
    }
    const energy=SETTINGS.exposure*(illum+shade-occlusion+caustic);
    const bend=K*inside*(.17+.83*soft(.37,.96,rho));
    const cover=1-soft(.991-0.004/K,1.003+.004/K,rho);
    let pos=0,fu=0,fv=0;
    if(cover>0){
      const o=cells[owner[i]];
      const xx=x-(o.x+o.dx)*K-bend*(X*6.4+a*.74);
      const yy=y-(o.y+o.dy)*K-bend*(Y*6.4+a*.78);
      const ax=o.tx+o.xx*xx+o.xy*yy,ay=o.ty-o.xy*xx+o.xx*yy;
      pos=floor(ay)*stride+floor(ax)*4;fu=ax-floor(ax);fv=ay-floor(ay)
    }
    const grit=(grain()+grain()+grain()-1.5)*(6.1+3.2*direct);
    const veil=inside*(.043+.027*film[i])+.047*(1-nZ);
    for(let j=0;j<3;j++){
      let ix=pos+j;
      const ink=(1-fv)*((1-fu)*art[ix]+fu*art[ix+4])+fv*((1-fu)*art[ix+stride]+fu*art[ix+4+stride]);
      const paper=(158+j*6);
      const v=collapsed ? paper+(ink-paper)*(.035+.14*soft(.73,1,rho)) : ink*cover+paper*(1-cover);
      const bright=soft(125,250,v);
      const illumination=energy+(1-energy)*bright*.745;
      const src=v*illumination+veil*(217-v)+.025*max(0,v-80);
      buf[i*4+j]=src+(266+2*j-src)*direct+grit;
    }
    buf[i*4+3]=collapsed?Math.round((1-soft(.993,1.009,rho))*255):255;
  }
  updatePixels()
}
