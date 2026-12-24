/*
 * 星芒蒲公英 · 风起 | p5.js
 * 14 秒，3:4 竖屏。空格暂停，方向键定位，R 重播，S 保存这一帧。
 * 用 p5.js 建立画布，借助 Canvas 2D 路径、程序毛发和多层纸纹绘制。
 */
const StarPuff=(()=>{
const W=1125,H=1500;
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
// 背部绒毛间的小星，八束光长短不一。
function burst(x,y,a,angle=0,power=1){
  opacity(power,()=>at(x,y,angle,()=>{
    const rays=[1.03,.54,1.04,.75,1.0,.846,.999,1.032];
    let p=new Path2D();
    for(let i=0;i<8;i++){
      let t=i*PI/4+(i===0?-.103:i===5?.018:0),b=(i+1)%8,k=b*PI/4+(b===0?-.103:b===5?.018:0);
      let ax=a*rays[i]*cos(t),ay=a*rays[i]*sin(t),bx=a*rays[b]*cos(k),by=a*rays[b]*sin(k);
      if(!i)p.moveTo(ax,ay);
      const c=.121*a,d=.264*a;
      p.bezierCurveTo(c*cos(t)+.058*bx,c*sin(t)+.058*by,d*.48*cos(k)+.054*ax,d*.48*sin(k)+.054*ay,bx,by);
    }
    p.closePath();
    light(()=>{
      mist(0,0,1.09*a,.97*a,'#ff8299',.36);
      mist(0,0,.52*a,.52*a,'#fec2b3',.56);
      blur(a*.059,()=>fill(p,'#ffcdc9b8'))
    });
    fill(p,radial(0,0,a,pearl,[.038,'#ffe8b9'],[.116,'#ed739f'],[.23,'#ffcdb3'],[.47,'#ffbfbc'],'#ffc8be'));
    line(p,col(shell,.7),.66);
    clip(p,()=>{
      mist(0,0,.56*a,.069*a,'#fe9abc',.74);
      mist(0,0,.061*a,.58*a,'#fc88a6',.72);
      mist(0,0,.42*a,.027*a,pearl,.79);
      mist(0,0,.033*a,.4*a,pearl,.86);
      mist(.015*a,-.064*a,.26*a,.17*a,blush,.35,-.7);
      mist(.012*a,-.012*a,.087*a,.101*a,white,.96)
    });
    cross(0,0,a*.33,pearl,0,.98,.081)
  }))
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
function roseStar(x,y,size,ang=0,amp=1){
  opacity(amp,()=>at(x,y,ang,()=>{
    mist(0,0,2.38*size,2.48*size,'#ff416b',.27);
    mist(0,0,1.33*size,1.39*size,blush,.29);
    let p=new Path2D();
    for(let i=0;i<16;i++){
      const t=i*PI/8,len=size*(i%2?.308:(i%4?.86:1));
      p.lineTo(cos(t)*len,sin(t)*len)
    }
    p.closePath();fill(p,'#fa8399')
  }))
}
function pin(x,y,s,b=.9){
  opacity(b,()=>at(x,y,-.08,()=>{
    cross(0,0,s,pearl,0,.91,.11);
    cross(0,0,s*.51,shell,.76,.94,.103);
    dot(0,0,s*.17,s*.17,white)
  },.8,1.2))
}
function night(){
  seed=736275;
  g.fillStyle=linear(30,10,0,H,'#1c1719',[.24,'#161315'],[.465,'#131416'],[.61,'#11242c'],[.709,'#21474d'],[.813,'#507679'],[.905,'#9d9883'],[1,'#d6b091']);
  g.fillRect(-5,-5,W+10,H+10);
  mist(137,321,449,472,'#080a0c',.59,-.36);
  mist(924,750,386,574,'#10121a',.61);
  mist(652,553,411,613,'#814059',.19,-.74);
  mist(250,925,487,477,'#0c6071',.31);
  mist(1012,1127,496,304,'#0597a7',.24);
  mist(35,1322,392,345,'#0a5969',.33);
  mist(925,1510,749,287,'#f1c69b',.47,-.21);
  mist(523,1214,551,211,'#efa385',.23,-.04);
  // 稀疏的套色星点。
  for(let i=0;i<440;i++){
    let x=r(-8,1134),y=r(-20,1390),a=pow(rng(),3),size=.25+1.56*a;
    const color=pick([lagoon,ice,lagoon,shell,gold]);
    if(a>.56)mist(x,y,6*size,6*size,color,.107);
    dot(x,y,size,size,col(color,r(.083,.46)))
  }
}
function placeStars(){
  for(const [x,y,s,f] of [
    [168,89,16,.89],[501,163,13,.96],[90,545,14,.97],[327,469,32,.97],
    [1048,626,17,.96],[1063,932,11,.87],[69,1016,23,.94],[903,1251,17,.83],[289,1339,10,.7]
  ])starField.push({x,y,s,f,type:0});
  for(const [x,y,s] of [[87,268,42],[215,379,17],[734,68,29],[1031,452,41],[126,776,27],[851,603,19],[230,1114,18],[1003,1142,37],[764,1368,14]]){
    starField.push({x,y,s,f:1,type:1});
  }
  for(const [x,y,s] of [[340,219,11],[464,71,6],[59,426,6],[395,340,8],[852,281,7],[1031,88,6],[763,514,8],[998,722,11],[168,962,8],[67,1191,7],[408,1401,7],[842,1155,9],[998,1358,6],[611,202,5],[248,611,6]])starField.push({x,y,s,f:1,type:2});
}
function footlights(){
  mist(589,945,479,89,'#00404d',.6,-.014);
  mist(604,921,401,66,'#052633',.79,.018);
  mist(533,896,258,68,'#0d2730',.85,-.041);
  mist(586,969,310,29,'#f6aea2',.29);
  for(const [x,y,a,b,t] of [[401,897,76,17,.019],[689,951,73,18,.025],[487,953,71,16,-.15],[539,881,93,13,.08],[534,935,127,13,-.275]]){
    mist(x+19,y+3,a*1.43,b*1.5,'#072a39',.65,t);
    mist(x+4,y+3,a,b,'#151726',.93,t)
  }
  mist(397,900,54,8,'#121d2b',.83,-.014);
  mist(666,955,55,9,'#121d2b',.85,.051);
  mist(453,960,46,10,'#151726',.82,.19);
  // 贴地的反光很弱，保留雾气里的空间感。
  for(let j=0;j<106;j++){
    let x=r(88,1030),y=r(948,1099);
    stroke(x,y,x+r(3,43),y+r(-.5,.5),col(pick([pearl,ice,shell]),r(.016,.102)),r(.2,.91))
  }
}

// 冠毛的生长轴是局部正 X。view 越小，伞冠越接近侧面。
function pappus(x,y,a,rad,view,vivid,count,drift=false){
  at(x,y,a,()=>{
    const offset=sqrt(1-view*view),shine=drift?1.18:.86;
    if(vivid>.32){
      light(()=>{
        mist(rad*.2*offset,0,rad*(.5+.58*view),rad*1.18,'#ff96ab',.29*vivid);
        mist(0,0,rad*.42,rad*.57,shell,.39*vivid);
      })
    }
    const turn=r(-PI,PI);
    for(let j=0;j<count;j++){
      const t=turn+TAU*(j+r(-.36,.36))/count;
      const ll=rad*r(.64,1.12);
      const u=cos(t),v=sin(t),sweepUp=(drift?r(.115,.735):r(.25,.67))*offset;
      const X=(u*view+sweepUp)*ll,Y=ll*v;
      const cx=X*r(.26,.61)+ll*offset*randCamber(u),cy=Y*r(.18,.5)+r(-.067,.067)*rad;
      const color=pick([shell,pearl,'#ffd7bf',white,'#f99ead',white]);
      const o=vivid*r(.3,1);
      const w=(drift?1.04:.913)*r(.28,1.18);
      if(j%6===0)thread(0,0,cx,cy,X,Y,col(shell,.22*o),w*3.5);
      thread(0,0,cx,cy,X,Y,col(color,o*shine),w);
      if(j%3===0){
        dot(X,Y,w*.94,w*.64,col(pearl,.73*o),t);
        const t0=r(.54,.87),m=1-t0,hx=t0*t0*X+2*m*t0*cx,hy=t0*t0*Y+2*m*t0*cy;
        thread(hx,hy,(hx+X)*.5,(hy+Y)*.5,X+r(-2,2),Y+r(-2,2),col(white,.41*o),.51)
      }
    }
    if(vivid>.58){
      light(()=>{mist(0,0,.24*rad,.24*rad,pearl,.66*vivid);mist(0,0,rad*.13,rad*.126,white,.86*vivid)});
      dot(0,0,r(1.2,2.54),1.54,col(white,vivid));
    }
  })
}
function randCamber(t){return r(.046,.15)+.057*t}

const highSeeds=[
    [575,541,-2.54,.99,-16,1],[782,544,-1.57,.74,-9,.94],
    [890,472,-1.88,.82,16,1],[961,393,-.74,.61,-9,.79],
    [865,305,2.78,.52,9,.76],[899,226,-2.57,.84,13,1],
    [1014,163,-1.21,.64,-13,.91],[810,118,-.86,.47,20,.54],
    [945,68,-2.89,.38,-17,.44],[503,213,-2.52,.51,19,.58],
    [678,388,-1.96,.664,-10,.83]
  ];
// 从前额到后腿的一圈外廓中心点。
const edge=[
 [273,595],[294,535],[321,493],[355,464],[396,433],[443,408],[487,393],
 [531,379],[575,386],[621,399],[662,411],[704,407],[755,427],[790,464],
 [827,510],[854,558],[878,604],[893,654],[907,702],[900,746],[872,796],
 [843,833],[807,868],[778,902],[738,908],[703,885]
];
function silhouette(t){
  let u=sat(t)*(edge.length-1),i=min(edge.length-2,floor(u)),v=u-i;
  return [mix(edge[i][0],edge[i+1][0],v),mix(edge[i][1],edge[i+1][1],v)]
}
const center=[562,699];
function cloak(){
  seed=27512;
  // 贴身的影色与柔光。
  mist(614,634,407,362,'#ffb1b5',.2,.25);
  mist(523,577,345,259,'#f78993',.23,-.38);
  const skin='M266 652 C303 465 465 384 615 408 C830 435 959 683 838 833 Q785 909 673 883 Q582 779 432 746Z';
  blur(13,()=>fill(skin,linear(365,411,902,810,'#f7a09b','#b85e71','#6d4755','#183443','#a57571')));
  clip(skin,()=>{
    fogs();
    mist(720,607,171,230,'#343041',.98,-.32);
    mist(846,629,78,209,'#ff9a98',.79,-.23);
    mist(691,790,216,138,'#082e3b',.84,.34);
    mist(657,481,191,131,'#ffbcc2',.7,.18)
  });
  // 两层薄雾下隐约透出短刺。方向跟随背部曲面。
  for(let j=0;j<4600;j++){
    const t=rng(),[u,v]=silhouette(t);
    const root=pow(rng(),.67)*.75+.17;
    const a=atan2(v-692,u-525)+r(-.32,.32),len=r(13,68);
    const x=mix(548,u,root)+r(-10,10),y=mix(689,v,root)+r(-8,8);
    sweep(x,y,x+len*cos(a),y+len*sin(a),col(pick(['#80435d',shell,'#ffd3a9',ice,'#351d27',blush,pearl]),r(.06,.44)),r(.44,2.42),r(-3.7,3.7));
  }
  for(let i=0;i<107;i++){
    const t=(i+rng())/108,[x,y]=silhouette(t);
    const a=atan2(y-671,x-550);
    mist(x,y,57,74,pick([shell,'#ffacac','#ec7d8b',pearl]),r(.042,.113),a)
  }
  const groups=[];
  function append(x,y,l,d,vis,bright,n0){
    const a=atan2(y-691,x-526)+r(-.22,.22);
    groups.push([x,y,l,d,a,vis,bright,n0])
  }
  for(let i=0;i<79;i++){
    const t=(i+rng())/79,[x,y]=silhouette(t);
    append(x+r(-31,31),y+r(-37,26),r(81,158),r(34,65),r(.24,.65),r(.28,.56),floor(r(15,28)))
  }
  for(let i=0;i<160;i++){
    let t=rng(),[x,y]=silhouette(t),rho=.22+.76*sqrt(rng());
    x=mix(center[0],x,rho)+r(-16,16);y=mix(center[1],y,rho)+r(-14,14);
    if(x<516&&y>628)continue;
    append(x,y,r(29,96),r(25,49),r(.59,.96),r(.24,.59),floor(r(13,32)))
  }
  for(let i=0;i<edge.length;i++){
    const [x,y]=edge[i];
    append(x,y,r(76,139),r(48,72),r(.3,.61),r(.69,.92),floor(r(28,42)))
  }
  for(const [x,y,d] of [
    [351,524,51],[425,476,59],[498,439,51],[575,451,59],[646,474,62],
    [711,491,66],[768,521,44],[800,589,61],[842,665,54],[850,746,66],
    [803,789,57],[778,848,51],[725,828,54],[686,764,42],[746,709,68],
    [696,606,49],[750,589,57],[645,545,54],[584,572,45],[466,557,48],
    [384,584,44],[803,672,45],[682,678,62],[568,504,50],[472,507,58],
    [622,622,54],[777,750,60],[659,728,48],[786,874,52]
  ])append(x,y,r(52,94),d,r(.67,.97),r(.68,1),floor(r(31,47)));
  // 先记录根部和冠毛，生成各自的纹理。刚脱落时保留原来的方向与长度。
  for(const item of groups)item.push(r(-12,12),r(-12,12),r(.78,1.91));
  for(const a of groups)grow(a);
}
function embroidery(){
  light(()=>{
    mist(515,505,265,113,'#ffa69e',.21,-.37);
    mist(728,498,237,96,'#ff9eac',.21,.41);
    mist(858,723,103,211,'#fdbcba',.32,.19)
  });
  // 朝向观众的几簇绒毛保持可辨认的长柄。
  for(const [x,y,a,d] of [[823,647,-.23,51],[736,559,-.84,53],[770,719,.29,58],[632,505,-1.21,54],[409,484,-2.16,52],[522,544,-1.77,59],[852,752,.62,45]]){
    light(()=>mist(x,y,d,d,'#ffe8cc',.23));
    at(x,y,a,()=>{
      line('M0 0 Q-56 4 -128 1',linear(-125,0,0,0,'#ffc0a900','#ffb3a67a',pearl),1.22);
      pappus(0,0,0,d,.47,.98,39);
      cross(0,0,14,pearl,.16,.94)
    })
  }
  for(const [x,y,d,dir] of [[355,464,21,.04],[498,439,44,.13],[621,399,24,.2],[711,491,58,.016],[800,589,27,.11],[584,572,31,-.12],[842,665,49,.03],[746,709,32,.13],[778,848,40,-.13],[686,764,21,-.27],[466,557,21,.07]]){
    coatLights.push({x,y,d,dir})
  }
  for(const [x,y,d] of [[575,451,34],[425,476,32],[750,589,31],[843,833,24],[646,474,19],[850,746,29],[755,427,21],[531,379,18],[384,584,28],[682,678,30]]){
    cross(x,y,d,pearl,.06,.96,.062)
  }
  for(const [x,y,d] of [[528,470,15],[691,538,17],[829,750,17],[805,553,13],[705,818,18],[341,545,12]])roseStar(x,y,d,-.05,.84);
  for(const [x,y,d] of [[378,503,25],[630,561,26],[756,637,29],[808,811,23],[714,400,19]])cross(x,y,d,ice,0,.85);
  specks(587,601,430,316,6131,1.64,pearl,.87,.14)
}
function fogs(){
  mist(473,515,193,169,'#ffb698',.86,-.31);
  mist(521,604,184,135,'#493245',.84,.12);
  mist(374,570,129,101,pearl,.7,-.53);
}

// 绒毛在底色上逐根生长。从已经绘好的局部颜色取样，
// 只需指定毛流与毛长，面颊边缘就会自然地破开轮廓。
function fuzz(p,rect,count,flow,contrast=.74){
  const [x0,y0,w,h]=rect,A=g.getTransform(),mask=path(p);
  const u=floor(A.a*x0+A.e),v=floor(A.d*y0+A.f),sw=Math.ceil(w*A.a)+3,sh=Math.ceil(h*A.d)+3;
  const pixels=g.getImageData(u,v,sw,sh).data;
  const pen=document.createElement('canvas').getContext('2d');
  for(let j=0;j<count;j++){
    const x=x0+w*rng(),y=y0+h*rng();
    if(!pen.isPointInPath(mask,x,y))continue;
    const k=4*(floor(A.d*y+A.f-v)*sw+floor(A.a*x+A.e-u));
    let [a,ll]=flow(x,y);
    const vec=a+.29*n(x*.036,y*.042)+.12*n(x*.094,y*.081)+r(-.28,.28);
    const len=ll*r(.29,1.35),cap=rng(),sigma=contrast*(r(-41,41)+10*n(x*.14,y*.067));
    const z=cap<.056?r(.26,.73):0,t=cap>.95?-.14:0;
    let cr=mix(pixels[k]+sigma,255,z)*(1+t);
    let cg=mix(pixels[k+1]+sigma,226,z)*(1+t);
    let cb=mix(pixels[k+2]+sigma,188,z)*(1+t);
    const c='rgba('+Math.round(cr)+','+Math.round(cg)+','+Math.round(cb)+','+r(.19,.83).toFixed(2)+')';
    sweep(x,y,x+cos(vec)*len,y+sin(vec)*len,c,r(.28,1.37),r(-.143,.143)*len)
  }
}
// 每一趾以中间关节为原点。弯曲的小爪从趾垫前端伸出，根部有一圈粉色甲床。
function digit(x,y,s,a,depth){
  at(x,y,a,()=>{
    const near=depth===0,shade=depth===2;
    const shape='M-7.6 -13 C-7.9 -9 -9.1 -7 -8.5 -1 C-8.3 3 -10.2 5 -8.6 9 C-7 14.6 2.7 15.1 6 10.8 C8.8 7.4 7 4.2 7.9 1 C9 -3 8 -8 7.5 -11 Q1.5 -17 -7.6 -13Z';
    mist(-6,1,8,17,'#57273c',.86,.23);
    mist(4.4,8,8,10,'#62283e',.74);
    const toe=linear(-9,-2,7,7,shade?'#663447':'#90404b',near?'#ed8f77':'#d6756c',
      [ .44,near?'#ffca93':'#f3a47c' ],[.7,near?'#fa9986':'#d17b70'],shade?'#68384a':'#a44556');
    clip(shape,()=>{
      for(let i=0;i<12;i++){
        g.save();g.globalAlpha*=.085*(i+1);
        g.fillStyle=toe;g.fillRect(-11,-14+i,22,1.1);g.restore()
      }
      g.fillStyle=toe;g.fillRect(-11,-2.15,22,19);
      mist(-1,-2,6.4,6.3,pearl,near?.76:.56,.3);
      mist(1.8,5.3,6.5,5.6,'#ff9581',.94);
      mist(-2,10,9,4.6,'#bc5259',.9,.19);
      mist(4,12.3,7,2.3,'#ffbc93',.79,-.15);
      thread(-7.5,.4,-3,2,2,1.8,'#a3514a94',.73);
      thread(-7.4,1.4,-4,3,-.2,2.8,'#ffeabaac',.64);
      thread(-8,-1,-6.9,-6,-2.2,-6.1,'#fff4ca91',.92);
      for(let i=0;i<27;i++){
        const u=r(-8,7),v=r(-13,1);
        sweep(u,v,u+r(-1.8,1.8),v+r(1.3,6),col(pick([pearl,'#fff7d1','#b84c4c',gold]),r(.24,.63)),r(.24,.84),-.39)
      }
      mist(-3.1,6.8,5.2,2.9,'#853b46',.79,.28);
    });
    line('M-8.7 9 Q-7.6 14.7 -.4 13.8 Q5 13.5 6.5 9',linear(-8,10,5,12,'#ffaf7e','#90434c','#77364578'),.96);
    // 爪的弧面薄而透亮，靠内侧反射地面的蓝绿色。
    at(-.46,1.48,0,()=>{
      const nail='M-7.1 8.6 Q-5 5 -1.1 6.1 Q1.9 7.1 1.9 11.4 C.9 16 -2.3 19.2 -6.9 21.3 C-5.8 16 -10 13 -7.1 8.6Z';
      mist(-3,12,5.4,6,'#803344',.76,.2);
      fill(nail,linear(-7,6,-2,19,'#b56256','#ffb897','#fff5cb','#fff6d5','#9cb3a3'));
      clip(nail,()=>{
        line('M-6 7 Q-9 10 -6.9 20',col(white,.91),1.68);
        line('M-4 11 Q-2 15 -7 21','#f8a19299',.87);
        line('M.8 8 Q3 14 -7 21','#9554659b',1.24);
        dot(-4.5,8.4,1.92,.84,white,.24);
      });
      thread(-7.1,8.3,-3.9,2.9,1,7.8,'#ffd193ba',1.04);
      thread(-1.1,6.1,1.6,6.6,2,10.2,'#8d424d93',.67);
      sweep(-7,9,-6.9,21.7,white,1.15,-.1)
    },.83,.76)
  },s,s)
}
function paw(digits,depth){
  // 先把趾尖的投影压在地面上，避免趾间出现连续黑边。
  for(const [x,y,s,a] of digits){
    mist(x-10*s*sin(a),y+12*s*cos(a)+2,15*s,5.3*s,'#231b2d',.76,-.12)
  }
  for(const [x,y,s,a] of digits)digit(x,y,s,a,depth)
}
function farPaws(){
  const saved=seed;
  const distant='M510 825 Q536 846 557 883 L519 884 Q487 878 487 867 Q493 855 510 854Z';
  fill(distant,linear(531,848,498,881,'#522e37','#9e515a','#e08485'));
  paw([[494,864,.69,.97],[503,866,.76,.81],[513,869,.72,.62],[523,870,.57,.4]],2);
  mist(511,860,46,32,'#743546',.73,.35);
  const shin='M412 784 Q429 829 399 863 Q374 869 374 882 Q379 895 410 894 C431 890 433 869 449 855 L464 792Z';
  fill(shin,linear(397,846,441,873,'#ffe3a2','#f69c7a','#c55e62','#743844'));
  clip(shin,()=>{
    mist(431,833,47,48,'#602f43',.93,.14);
    mist(411,865,25,10,'#ffc488',.67,-.71);
    mist(403,886,21,16,'#cb655b',.83);
    thread(408,866,419,856,425,842,'#ffda9c88',1.3)
  });
  fuzz(shin,[370,800,96,96],1952,(x,y)=>[2.07+ease(838,896,y)*.4,5+8*ease(881,822,y)],.5);
  paw([[378,881,.79,.75],[389,885,.92,.55],[401,887,.95,.43],[413,887,.86,.28],[424,882,.68,.14]],1);
  mist(403,869,36,11,'#fba779',.78,-.27);
  mist(420,847,21,49,'#ffab8e',.43,.38);
  const rear='M651 865 C662 896 651 910 645 922 C639 940 650 947 679 945 Q705 947 705 921 C707 903 687 866 681 852Z';
  fill(rear,linear(693,881,661,963,'#281d30','#683645','#ec8b80','#d38671'));
  paw([[649,934,.8,.52],[661,938,.91,.36],[675,939,.98,.23],[689,936,.92,.12],[700,932,.71,.02]],1);
  mist(675,916,59,36,'#3f2636',.94,-.11);
  mist(664,926,52,15,'#90535a',.42,-.12);
  seed=saved
}
function trunk(){
  const fluff='M333 729 Q411 689 491 632 C538 576 594 604 636 634 C692 684 706 742 726 789 Q739 843 702 910 Q647 923 597 903 C553 896 512 873 489 850 C422 842 395 799 333 729Z';
  fill(fluff,linear(557,645,541,926,'#fda991','#ffdca3','#ffc8a6','#c47576','#543045'));
  clip(fluff,()=>{
    mist(466,752,134,151,'#913f58',.95,.44);
    mist(499,782,130,35,'#ae4d5e',.65,-.35);
    mist(642,756,86,228,'#ffe4af',.91,-.52);
    mist(651,815,121,135,'#ffd6b4',.91,.12);
    mist(607,864,62,57,'#e29079',.79);
    mist(693,866,98,64,'#38606a',.58,-.78);
    mist(470,834,37,68,'#ffcf96',.63,-.11);
    mist(571,670,97,62,'#ffdfc8',.99,.19);
    mist(716,717,54,111,'#e66685',.67,-.57)
  });
  fuzz(fluff,[330,580,408,349],20146,(x,y)=>{
    let a=.74+.75*ease(694,909,y)-1.47*ease(711,618,y);
    return [a,14+16*ease(548,719,x)+6*sin(.08*x)]
  },.71);
  mist(578,800,89,72,'#f5ad84',.85,-.32);
  mist(545,796,62,72,'#ffdcad',.6);
  mist(589,872,27,54,'#8b4250',.58,.56);
  const arm='M549 817 Q550 854 524 887 C499 913 482 924 451 929 C437 931 434 935 438 943 Q453 959 474 957 C507 953 525 920 553 911 Q599 887 599 844 Q602 809 575 808 Q558 807 549 817Z';
  fill(arm,linear(516,892,550,929,'#ffdba3','#ffae8b','#e48479','#884756','#433140'));
  clip(arm,()=>{
    mist(569,832,44,61,'#ffcca2',.94,.38);
    mist(574,839,32,71,'#ffdfa7',.87,.6);
    mist(543,873,15,41,'#f88783',.68,.71);
    mist(498,929,67,15,'#bc585f',.6,-.72);
    mist(470,941,41,27,'#ffaf8d',.91)
  });
  fuzz(arm,[418,799,198,170],4506,(x,y)=>[2.03+ease(864,951,y)*.49,9+8*ease(910,828,y)],.65);
  const beforeToes=seed;
  mist(461,948,41,13,'#923b48',.7,.21);
  paw([[443,938,.84,1.06],[454,944,1,.81],[467,948,1.05,.61],[481,949,.94,.47],[492,944,.76,.33]],0);
  mist(475,933,31,13,'#ffb589',.83,-.25);
  mist(489,928,21,8,'#ffdb96',.39,-.53);
  for(let i=0;i<387;i++){
    const x=r(454,521),y=936-(x-461)*.52+r(-5,10);
    sweep(x,y,x-r(2,12),y+r(2,6),col(pick([pearl,gold,'#cb5858','#ff9891']),r(.18,.55)),r(.25,.92),-1.36)
  }
  seed=beforeToes;
  mist(555,811,53,48,'#ffcca0',.84);
  mist(581,817,47,52,'#ffdab1',.75,.4);
  mist(544,824,29,27,'#ffc498',.57);
  for(let i=0;i<841;i++){
    const x=r(530,623),y=r(779,836);
    sweep(x,y,x-r(-2,12),y+r(3,31),col(pick([shell,'#ffe2ad','#fca685',pearl]),r(.12,.55)),r(.42,1.28),-1.77)
  }
  // 后腿外侧的丝绒。
  for(let i=0;i<925;i++){
    const x=r(672,755),y=r(728,893),a=r(.46,1.17),l=r(11,71);
    sweep(x,y,x+cos(a)*l,y+sin(a)*l,col(pick([pearl,ice,shell,'#f0ae8f','#ffebc8']),r(.16,.61)),r(.37,1.93),r(-9,4))
  }
}
// 前侧的茸毛和一层稀疏的蒲公英，从肩部过渡到背部。
function collar(){
  seed=12861;
  const rim=[[583,643],[613,659],[642,692],[658,727],[683,762],[700,809],[721,855],[720,885]];
  for(const [x,y] of rim){
    mist(x+9,y,76,54,'#ffc7a5',.61,.63);
    mist(x-11,y+7,68,51,pearl,.29,.63);
  }
  for(let j=0;j<1368;j++){
    let t=rng(),p=t*(rim.length-1),q=floor(p),f=p-q;
    let x=mix(rim[q][0],rim[q+1][0],f)+r(-20,20),y=mix(rim[q][1],rim[q+1][1],f)+r(-18,16);
    const a=r(-.74,.16)+t*1.15,l=r(14,70);
    const c=pick([pearl,'#ffdfb5','#f47483',shell,'#aa5b62']);
    sweep(x,y,x+l*cos(a),y+l*sin(a),col(c,r(.18,.74)),r(.41,1.59),r(-6.4,4.8))
  }
  for(const [x,y,rad] of [[591,618,39],[613,652,59],[629,686,33],[668,706,43],[662,752,54],[715,787,38],[726,861,55],[745,907,36]]){
    light(()=>mist(x,y,rad*1.11,rad,pearl,.37));
    pappus(x,y,(y-743)*.005,rad,r(.74,1),r(.67,1),45);
    cross(x,y,rad*.33,pearl,.26,.92)
  }
  mist(573,673,49,71,'#ffd6a2',.5);
  mist(707,883,34,57,'#ffd8b1',.53,-.54)
}
function ear(right){
  at(right?509:288,right?596:615,right?.51:-.72,()=>{
    const outside='M-44 27 C-53 2 -55 -47 -32 -67 Q-3 -88 32 -61 C58 -43 50 1 24 42Z';
    fill(outside,linear(-57,-30,47,-13,'#612837','#ef7987','#ffa88d','#e97e82','#72344c'));
    clip(outside,()=>{
      mist(4,-39,52,67,'#301727',.96,.33);
      mist(1,-25,42,64,'#3b1f31',1,.19);
      mist(23,-5,28,41,'#ad5760',.77,.13);
      mist(-36,-65,36,45,'#fff2c1',.89,.1);
      mist(39,-45,26,31,'#fe9e8d',.77)
    });
    line('M-45 13 Q-57 -67 -12 -73 Q26 -78 44 -42',linear(-47,-55,48,-34,'#ffefd7',shell,rose,'#ffdab0'),3.28);
    line('M-32 -1 C-44 -48 -15 -75 17 -51 Q31 -39 29 -19','#ffb29b87',2.1);
    fuzz(outside,[-54,-82,108,127],1563,(x,y)=>[atan2(y-12,x+1),7.2+5*ease(-41,-70,y)],.64)
    const beforeRim=seed;
    clip(outside,()=>{
      mist(-16,-36,15,32,'#eb8472',.37,.4);
      mist(10,-19,27,30,'#301526',.7,.21);
      line('M-31 -4 C-36 -29 -27 -54 -7 -57 Q11 -61 23 -45',linear(-24,-9,8,-61,'#ff8b8c06','#ec8b85b3','#ffc3922f'),1.95);
      for(let i=0;i<248;i++){
        const a=r(-PI,-.1),R=r(30,44),x=R*cos(a),y=R*1.19*sin(a)-19;
        const l=r(3,17),f=a+PI+r(-.68,.68);
        sweep(x,y,x+l*cos(f),y+l*sin(f),col(pick([shell,pearl,'#e3807f','#ffac83']),r(.12,.5)),r(.27,.94),l*r(-.21,.21))
      }
    });
    seed=beforeRim
  },right?1:.775,right?.97:.83)
}
function face(){

  const head='M278 642 C289 607 329 586 370 591 C415 571 477 591 496 596 Q537 592 561 627 C583 645 590 691 572 726 Q561 766 515 786 C490 800 466 811 445 814 Q408 828 383 811 Q319 803 296 766 C269 742 258 683 278 642Z';
  fill(head,linear(371,585,408,829,'#fff3c0','#ffd8a3','#ed956f','#d47872','#a4535b'));
  clip(head,()=>{
    mist(343,676,90,92,'#fcdbac',.95,-.17);
    mist(311,668,46,136,'#fff6c3',.96,.22);
    mist(494,666,108,114,'#eb9573',.68,-.19);
    mist(527,672,71,120,'#ffdcaa',.9,-.59);
    mist(566,655,55,121,'#fff0c5',1,.25);
    mist(318,751,85,68,'#ffebbb',.99,.58);
    mist(511,752,107,78,'#ffe6b9',.98,-.29);
    mist(422,800,95,52,'#ffd6b1',.86);
    mist(403,617,75,83,'#ffa477',.72,-.04);
    // 双眼周围深色的面罩沿鼻梁向下过渡。
    cloud(355,708,45,67,['#40202c','#673342','#a15b53','#ae5d4c00'],-.46);
    cloud(352,720,46,74,['#51202c','#783a3d','#b7634800'],-.61);
    cloud(488,694,69,88,['#2c1725','#57273a','#90444b','#a9665900'],-.47);
    mist(507,716,67,43,'#743d40',.96,.56);
    mist(486,750,34,73,'#954341',.63,.74);
    mist(396,672,50,92,'#c06a51',.84,-.4);
    mist(411,710,48,78,'#e28b67',.9,-.34);
    mist(416,715,24,70,'#ffcf8e',.66,-.28);
    mist(402,620,86,49,'#fff3c8',.73,-.1);
    mist(517,625,100,30,'#fff6c2',.92,-.42);
    mist(330,642,59,23,'#fff3bf',.82,.33);
    mist(520,761,64,34,'#ff7185',.62,-.61);
    mist(322,745,41,41,'#f1837c',.61);
    mist(430,776,74,52,'#ffdeb3',.95,.09);
    mist(440,792,41,32,'#b94c59',.82)
  });
  function hairFlow(x,y){
    let earZone=ease(690,606,y);
    let a=atan2((y-724),1.1*(x-411));
    if(y>696&&x>365&&x<470)a=-1.74+(x-409)*.009;
    if(y>746&&x>332&&x<506)a=atan2((y-751)*1.61,x-427);
    if(y<671&&x>364&&x<460)a=-1.68+(x-406)*.012;
    let l=8+16*earZone+12*ease(86,151,abs(x-420));
    if(y>731)l=10+9*ease(65,113,abs(x-422));
    return [a,l]
  }
  fuzz(head,[259,575,334,252],28255,hairFlow,.87);
  // 双颊、鬓毛、前额的长针毛。亮色边缘接住背部蒲公英的光。
  for(let [x,y,a,l,b] of [[301,692,3.45,39,.85],[309,742,2.68,29,.68],[545,671,-.41,62,.92],[539,714,.17,56,.75],
    [379,609,-1.88,46,.75],[423,611,-1.56,43,.83],[475,627,-.85,53,.85],[352,646,-2.47,50,.89],[312,633,-2.52,37,.76]]){
    for(let i=0;i<182;i++){
      const t=r(-1,1),m=a+t*.58+r(-.166,.16),len=r(.26,1.36)*l;
      let u=x-26*sin(a)*t+r(-8,8),v=y+26*cos(a)*t+r(-12,12);
      sweep(u,v,u+len*cos(m),v+len*sin(m),col(pick([pearl,shell,'#ffcd8f',white,'#c5604e']),r(.11,b)),r(.28,1.18),r(-4.17,4.3))
    }
  }
}
// 用成簇的短毛塑出眉骨、面罩和鼻梁的转折。两侧毛流分别朝耳根和下颚展开。
function facialSilk(){
  seed=12703;
  function lock(x,y,rx,ry,a,tilt,len,count,colors,intensity){
    for(let j=0;j<count;j++){
      const t=r(0,TAU),rad=sqrt(rng()),b=cos(t)*rad,d=sin(t)*rad;
      const u=x+rx*b,v=y+d*ry+tilt*b*rx;
      const phi=a+.26*n(u*.055,v*.054)+.19*d+r(-.21,.21),l=len*r(.33,1.44)*(1-.41*rad);
      const c=col(pick(colors),intensity*r(.25,1)*(1-.51*rad));
      sweep(u,v,u+cos(phi)*l,v+sin(phi)*l,c,r(.38,1.26),l*r(-.14,.16))
    }
  }
  const honey=[pearl,'#fff3cd','#ffdea0','#d77c60','#ffbd8e'];
  const sienna=['#81434a','#4c2335','#6d2d36','#b56751','#e38765'];
  const pale=['#ffdfbd',white,'#ffb073','#f79a80','#ffcd89'];
  mist(479,651,64,23,'#fbad75',.4,-.58);
  mist(350,666,44,18,'#ffd89e',.46,.42);
  mist(493,731,63,24,'#481e32',.53,-.18);
  mist(350,737,42,20,'#602a3a',.43,.36);
  mist(519,748,51,24,'#ef6b79',.46,-.28);
  mist(320,744,34,22,'#ef7c6c',.33,.34);
  mist(427,721,36,50,'#ffcb8a',.76,-.22);
  lock(411,693,37,48,-1.91,-.21,17,1010,sienna,.68);
  lock(418,712,24,25,-1.74,-.21,10,761,honey,.82);
  lock(486,641,54,18,-.73,-.51,31,712,honey,.84);
  lock(340,658,39,14,-2.61,.4,25,558,honey,.88);
  lock(464,672,30,25,-1.12,-.57,19,499,sienna,.88);
  lock(370,685,23,27,-2.01,.41,14,415,sienna,.83);
  lock(510,711,42,21,.2,-.38,24,623,sienna,.83);
  lock(347,725,37,19,2.98,.3,16,531,sienna,.8);
  lock(507,751,41,16,-.18,-.32,21,512,pale,.78);
  lock(348,759,31,13,3.36,.36,15,436,pale,.71);
  lock(426,735,35,14,-1.69,-.14,10,762,honey,.74);
  lock(428,808,39,8,1.48,-.09,12,390,pale,.78);
  for(const [x,y,a] of [[365,675,-2.35],[483,643,-.65],[448,659,-1.07],[322,746,3.34],[535,733,-.14]]){
    for(let i=0;i<7;i++){
      const u=x+r(-7,7),v=y+r(-8,8),l=r(17,46),m=a+r(-.43,.43);
      sweep(u,v,u+l*cos(m),v+l*sin(m),col(pearl,r(.25,.88)),r(.57,1.19),r(-5,5))
    }
  }
}
function eye(x,y,dir,small){
  at(x,y,dir,()=>{
    mist(1,3,49,44,'#41192a',.74,-.12);
    mist(3,9,41,32,'#1f1020',.76,.52);
    mist(1,22,29,12,'#dc7262',.47,-.15);
    // 几层很薄的睑缘，眼角略尖。上方由短毛压暗，贴近脸颊处有暖色水光。
    const upper='M-25 6 C-24 -11 -14 -26 2 -25 C15 -25 24 -15 26 1';
    const lower='M-24 7 C-21 22 -6 26 6 24 Q22 21 26 0';
    line(upper,linear(-19,-4,19,-17,'#a45a54','#4d2430','#210f1e'),5.1);
    line(lower,linear(-22,4,28,-4,'#a15246','#893c3c','#582637','#361b24'),3.4);
    const eyeball='M-24 7 C-24 -11 -14 -23 .4 -23.6 C14 -24.2 24 -14 25 .7 C24 11 17 21 6 22 Q-15 26 -24 7Z';
    fill(eyeball,linear(0,-20,3,25,'#100d1a','#150c16','#45232f','#161420'));
    clip(eyeball,()=>{
      at((small?1:-1.5)+lookX,-1+lookY,0,()=>{
        dot(0,.6,21.1,22.3,radial(1,1,23,'#110e18','#1a0d1a',[.68,'#381926'],[.84,'#793f33'],[.936,'#351a21'],'#16131e'));
        mist(-5,16,23,12,'#ef8657',.85,.14);
        mist(12,13,12,14,'#3d9d98',.64,-.3);
        for(let i=0;i<178;i++){
          let t=r(0,TAU),k=r(13,18),m=r(18.4,21.6),a=t+r(-.04,.04);
          let c=pick(['#290f16','#f3b06a','#1a1220','#9be1cb','#a24b36']);
          sweep(k*cos(t),k*sin(t),m*cos(a),1.034*m*sin(a),col(c,r(.15,.7)*ease(-.65,.66,sin(t))),r(.18,.73),r(-.84,.84));
        }
        dot(0,-.74,16.92,17.46,radial(-3,1,19,'#090810','#080a13','#0e0e19','#251121'));
        mist(1,14,16,6,'#444c56',.53);
        mist(0,-15,32,20,'#0a0911',.98,-.08);
        line('M-14.3 15.6 Q-6 24 5 20.7',linear(-17,13,6,20,'#ffc7991a','#ffd595b3','#c9917944'),.77);
      });
      // 深色瞳孔上叠加天空的倒影、两点不对称的主光和下沿的蓝绿色环境光。
      mist(14,8,14.3,16,'#188897',.65,.23);
      mist(-3,-14,27,12,'#397284',.73,-.35);
      mist(-17,-6,9,17,'#f48c8f',.47,.48);
      fill('M-20 -7 C-15 -18 -4 -23 5 -19 Q10 -17 14 -12 Q4 -16 -3 -9 Q-13 -2 -20 -7Z',linear(-14,-17,5,-5,'#ffcfbb9e','#b2efec58','#73b8d40c'));
      line('M-18 -8 Q-12 -20 2 -20',linear(-19,-7,0,-20,'#ffffff08','#ffeece9c','#99d5f220'),1);
      mist(-8.6,-10.3,11,9,'#ffd2ba',.74,-.46);
      dot(-8.2,-10.3,4.24,3.31,white,-.36);
      dot(-2.1,-6.25,1.59,1.44,pearl);
      dot(-13.4,-6.1,.71,.9,white);
      cross(-8.3,-10.2,7.7+glint*6,white,.24,.9,.045);
      dot(14.2,8.3,2.77,1.4,'#7fd8de',-.73);
      dot(10.6,11.7,.82,.71,'#e0f1e0');
      mist(-4,18,7.9,2.3,'#ffcb84',.67,.25);
      dot(-7.6,17.5,1.45,.52,pearl,.43);
      for(let j=0;j<15;j++){
        let t=r(.42,2.27),k=r(16.9,20.5);
        dot(k*cos(t),k*sin(t),r(.14,.49),r(.24,.67),col(pearl,r(.29,.77)))
      }
    });
    line(upper,linear(-25,4,22,-8,'#512632','#160e1a','#0f0b12','#220d17'),1.96);
    line('M-22 12 Q-16 23 -4 23.6 Q7 25.1 15 20',linear(-22,17,18,24,'#fca4852a','#ffb982b3','#ffdb9b88','#bc675f0b'),1.09);
    thread(-22.1,9,-21,14,-17.9,15.6,'#fff2d1b3',.98);
    for(let i=0;i<204;i++){
      const t=r(0,TAU),R=r(25.1,31.4),l=r(3.6,18),u=cos(t)*R,v=sin(t)*R;
      const d=t+(small?-.39:.33)*sin(t)+r(-.31,.31);
      const hair=pick(['#592638','#391421','#341021','#c26d57','#a35249','#df9a79']);
      sweep(u,v,u+l*cos(d),v+l*sin(d),col(hair,r(.19,.74)),r(.25,1.24),r(-2.5,2.5))
    }
    for(let i=0;i<26;i++){
      let t=r(3.27,6.16),k=r(27,34);
      sweep(24*cos(t),24.47*sin(t),k*cos(t+.08),k*sin(t+.08),col('#180e1b',r(.34,.86)),r(.41,1.21),r(-1,1.37))
    }
  },small?.74:1,small?.857:1)
}
// 鼻翼从深色鼻镜里向内翻，弧形的下缘接住脸颊的暖光。
function nose(){
  at(426,756,-.093,()=>{
    const p='M-32.1 1 C-31.3 -13 -19.6 -22.5 -6 -22.9 C4 -23.3 14 -23.4 21.7 -18.7 C31 -13.1 36 1 31 9.6 C27.6 16.6 16.8 21 9 23.4 Q.5 26.8 -7 23.6 C-17 20.4 -35.6 15.3 -32.1 1Z';
    fill(p,linear(-3,-23,3,23,'#725565','#252434','#131523','#351725','#603143'));
    clip(p,()=>{
      mist(-8,-14,32,15,'#4b7a83',.87,-.07);
      mist(6,-4,16,21,'#314054',.83,.05);
      mist(-18,-15,18,7,'#ffeece',.44,-.39);
      mist(0,-15,14,6,'#53a2ac',.59);
      mist(-4,9.7,14.4,15.3,'#ac5063',.49,.17);
      mist(10,18,23,5,'#df7068',.5,-.32);
      mist(-11,18,17,5,'#b15564',.62,.28);
      mist(28,-8,14,19,'#ba5262',.42,-.58);
      mist(1.1,13,3.6,14,'#170e1a',.77);
      // 不规则的细小颗粒，每颗的上缘向着光源。
      for(let i=0;i<927;i++){
        const x=r(-33,33),y=r(-23,26),s=r(.24,.92);
        dot(x,y,s,s*.77,col('#0b0a17',r(.08,.43)));
        dot(x-s*.24,y-s*.61,s*.59,s*.33,col(pick([pearl,shell,ice]),r(.09,.44)),-.31);
      }
      for(const side of [-1,1]){
        at(side*1.2,.6,side*.025,()=>{
          mist(21,1,14,15,'#140f1a',.8);
          const hole='M10.5 .6 Q9.2 -4.8 15.5 -8.1 C22 -11.7 28.7 -6 29.5 .3 Q30 6.7 26.1 11.1 Q25.7 6.4 20 5.6 C15 4.5 12.2 5.2 10.5 .6Z';
          fill(hole,radial(19,-1,14,'#070811','#090812','#100c15','#2a1626'));
          mist(17,7.1,8,3.2,'#ba706b',.59,.23);
          line('M12.7 3 C16 5 20.2 3.6 23.6 6 Q26.2 7.6 26.3 10.8',linear(13,4,27,10,'#ee798213','#e8a18d9e','#ffccb9b0','#89465562'),1.07);
          thread(12.5,-6.6,23.8,-15,28.6,-3.3,side===-1?'#ffd4c577':'#d9859659',.77);
          thread(27,12,29,8,30,5.7,'#c16f769d',.91);
          sweep(1.7,10,3.4,24.6,'#cc6d74b3',1.2,-.3);
        },side,side===1?1:.91)
      }
      thread(.2,7,1.3,13,1.4,24.7,'#180e1bca',1.2);
      mist(-14.3,-14.7,8,3.5,'#fff2d3',.71,-.36);
      dot(-14,-14.7,3.13,1.12,white,-.37);
      dot(-9,-16.3,1.23,.78,ice,-.5);
      dot(-17.6,-11.9,.82,.63,pearl);
      thread(-7,-18,1.5,-20,7,-17,'#92dfd77f',.66);
    });
    line('M-31 -6 C-25 -20 -13 -23 .6 -23 Q18 -23 24 -17',linear(-32,-9,21,-22,'#ffbf9199','#ffe4cdbe','#fabca700'),1.12);
    line('M-27 13 Q-17 21 -5 24',col('#ffa38b',.45),.9)
  })
}
function muzzle(){
  seed=7304;
  mist(426,796,58,30,'#ffc598',.88,-.05);
  mist(428,794,29,16,'#912d40',.78);
  mist(427,806,21,7,'#fff0bf',.78);
  for(const side of [-1,1]){
    const x=427+side*22,y=774-2*side;
    mist(x,y+3,35,19,'#9b3f43',.84,-.22*side);
    mist(x,y,42,22,'#ffca99',1,-.22*side);
    mist(x+side*7,y-4,38,18,'#ffedbb',.94,-.22*side);
    for(let i=0;i<1184;i++){
      const t=r(0,TAU),d=sqrt(rng());
      const u=(27*cos(t)*d+5),v=18*sin(t)*d;
      const px=x+side*u,py=y+v-u*.16*side;
      let a=atan2(v+13,u+17)+r(-.34,.27)-.17*side,len=r(3,12);
      if(side*(px-427)<2.3)continue;
      sweep(px,py,px+side*len*cos(a),py+len*sin(a),col(pick([shell,pearl,'#d9815f',gold,'#ffedc7','#9e4f42']),r(.16,.81)),r(.22,1.02),side*r(-1.4,1.6))
    }
    mist(427+side*13,780,11,5,'#b65249',.37,-.23*side);
    mist(427+side*14,790,9,5,'#8d3443',.31,-.15*side);
  }
  // 微张的嘴，舌尖留出两层柔和的反光。
  const mouth='M409 791 C414 793 422 788 428 790 Q436 791 444 788 C440 795 439 803 430 804.4 Q419 806 414 797Z';
  fill(mouth,linear(422,790,425,805,'#28111f','#481828','#9b3645'));
  clip(mouth,()=>{
    const tongue='M417 804 C417 798.4 421 796.4 425 796.6 Q429 797.6 431.4 796 C437 796 438.8 800.8 437.1 804.3Z';
    fill(tongue,linear(425,796,427,805,'#b7324f','#ff7285','#ffaca2'));
    thread(427,796,428.5,797,428.3,800.7,'#b6315398',.76);
    mist(424,801.2,6.8,2.6,'#ffce9e',.67,-.24);
    dot(423,799.9,1.6,.5,pearl,-.29);
    thread(435,798.2,438,800,436.4,803,'#ffb292c4',.79)
  });
  line('M412 794 Q417 806 429 804.6 Q436 804.1 439 799.3',linear(416,798,438,804,'#722437a5','#fa917dfa','#ffcf8ed6','#843349bc'),1.18);
  line('M426 777 Q427 788 419 790.5 Q413 793 407 790 M426.8 784 C429 790.8 438 791 446.5 786.6',linear(427,779,427,793,'#491829','#622033','#79253c'),1.67);
  thread(426.3,781,425,787,419,789.8,'#a0473caa',.96);
  mist(427,764,51,36,'#7a4147',.87);
  mist(424,775,29,13,'#49152b',.83);

}
function whiskers(){
  // 胡须略有长短，末梢在脸颊的轮廓外消失。
  for(const side of [-1,1]){
    for(const [dx,dy,len,h,bend] of [
      [45,-11,95,-39,-14],[58,-5,136,-16,-15],[38,1,81,-12,-4],
      [48,4,132,4,-11],[56,9,116,22,-11],[40,10,91,33,-8],[32,14,65,39,-3]
    ]){
      let x=427+side*(dx+r(-2,2)),y=765+dy+r(-2,2)-5*side;
      let k=side===1?1:.85;
      let u=x+side*len*k,v=y+h*k+side*r(-6,7)+bristle*sin(clock*5+dx)*6;
      mist(x,y,4.9,3,'#b66051',.49);
      dot(x+1,y+.9,1.44,.87,'#fff1c9d3',.1);
      dot(x,y,1.14,.91,'#6d3135ba',.1);
      const deep=linear(x,y,u,v,'#683239c2','#79373583','#9d414457','#ffc69c00');
      const glow=linear(x,y,u,v,'#ffffd280','#ffdeb7bd','#ffe3beab','#ffebb324');
      const c=bend*(h<0?.68:1)*side-bristle*(side*6);
      sweep(x,y,u,v,deep,r(.92,1.34),c);
      sweep(x,y-.88,u,v-1.1,glow,r(.55,.93),c+.21)
    }
    for(let j=0;j<8;j++){
      let x=427+side*r(37,70),y=767+r(-10,14)-side*5;
      dot(x,y,r(.56,1.24),r(.36,.88),col('#944135',r(.29,.84)))
    }
  }
}

// 所有时间以秒计。先按 120 Hz 积分，离线输出和浏览器都从相同轨迹上取样。
const FPS0=120, DURATION=14;
const hairs=[],coatLights=[],starField=[],pollen=[],high=[];
let clock=0,bristle=0,lookX=0,lookY=0,glint=0;
const bell=(t,at,w)=>exp(-sq((t-at)/w));
function breeze(t,x){
  // 风从左边扫过去，第二次回旋更轻。
  const u=t-(x-250)*.00164;
  return (.92*bell(u,2.86,1.12)+.52*bell(u,4.41,1.05)+.77*bell(u,6.71,.89)+.32*bell(u,8.92,1.09))*ease(.73,1.84,u)
}
function grow([x,y,l,d,dir,v,b,count,sx,sy,w]){
  // 每一朵的绒毛在生长时只排布一次，随风改变伞冠的朝向。
  const j=hairs.length,size=Math.ceil(1.64*d+3);
  const cap=plate(-size,-size,size*2,size*2,()=>pappus(0,0,0,d,v,b,count),inkScale);
  hairs.push({j,x,y,l,d,dir,v,b,w,sx,sy,cap,ox:x-l*cos(dir),oy:y-l*sin(dir),release:Infinity})
}
function plan(){
  seed=71163;
  for(const h of hairs){
    h.ph=r(0,TAU);h.freq=r(1.67,3.23);h.flex=r(.73,1.26);
    h.rank=rng()+.15*h.b-.28*h.v;
  }
  // 从轮廓、肩部、后背取样，避免有的地方完全被吹秃。
  const lift=[];
  for(let zone=0;zone<6;zone++){
    const pool=hairs.filter(h=>h.y<715&&h.y<540+.55*(h.x-350)&&h.x>295&&h.x<895&&
        floor((h.x-295)/100)===zone);
    pool.sort((a,b)=>b.rank-a.rank);
    lift.push(...pool.slice(0,[9,14,15,14,13,9][zone]))
  }
  lift.sort((a,b)=>a.x-b.x);
  for(const h of lift){
    const k=(h.x-290)/620, roll=rng();
    h.release=(roll<.53?r(1.74,4.1)+k*1.68:roll<.87?r(5.62,7.42)+k*1.46:r(8.55,10.41)+k*.69);
    h.depth=rng();h.size=(.36+1.09*h.depth)*r(.84,1.14);
    if(h.depth>.85&&h.x<585)h.size*=1.07;
    h.speed=r(.76,1.21);h.lift=r(.72,1.38);h.curl=r(-1,1);
    h.bow=r(-17,17);h.white=r(.86,1);
    h.thermal=(h.j%4===0||h.j%7===0)&&h.x<655;
    if(h===lift[3]||h===lift[11]||h===lift[18]){
      const lead=h===lift[3]?0:h===lift[11]?1:2;
      h.release=[1.89,2.28,2.72][lead];
      h.size=[1.05,.69,1.12][lead];h.lift=[1.04,1.14,.9][lead];
      h.thermal=lead!==2;h.speed=[.9,1.24,.87][lead]
    }
    h.q=r(1,2.45);h.fan=r(.12,.41);
    const d=Math.ceil(1.55*h.d);
    h.silk=plate(-d,-d,2*d,2*d,()=>pappus(0,0,0,h.d,h.fan,1,57,true),inkScale*1.18);
    h.start=bend(h,h.release);
    h.path=drift(h,h.start);
  }
  for(const [x,y,a,size,bow,power] of highSeeds){
    const p={x:579+(x-561)/1.116,y:656+(y-947)/1.116,ph:r(0,TAU),a,bow,size,power,rate:r(.67,1.26)};
    p.silk=plate(-95,-95,190,190,()=>pappus(0,0,0,56,.265,1,51,true),inkScale);
    high.push(p)
  }
  seed=84069;
  for(let i=0;i<430;i++){
    const h=pick(lift);
    pollen.push({h,delay:r(-.22,.45),x:r(-36,36),y:r(-23,28),speed:r(.77,1.37),
      spread:r(-68,68),size:r(.54,2.18),life:r(1.08,3.45),ph:r(0,TAU),c:pick([pearl,white,shell,blush,ice])})
  }
}
function bend(h,t){
  // 根固定在皮毛里。细梗随呼吸起伏，在风压消失后回弹。
  const force=breeze(t,h.x)*h.flex,flap=sin(t*h.freq+h.ph);
  const near=ease(690,415,h.y);
  const vx=force*(.25+.046*flap)*h.l+.016*h.l*flap;
  const vy=-.076*force*h.l+near*2.5*sin(t*2.08+.45)+1.32*cos(h.ph+t*2.4);
  const dx=h.x-h.ox+vx,dy=h.y-h.oy+vy;
  const angle=h.dir+atan2(cos(h.dir)*dy-sin(h.dir)*dx,cos(h.dir)*dx+sin(h.dir)*dy);
  const len=mix(h.l,hypot(dx,dy),.27);
  return {x:h.ox+len*cos(angle),y:h.oy+len*sin(angle),a:angle+.132*force+.036*flap,force}
}
function drift(h,start){
  const dt=1/FPS0,path=[];
  let {x,y,a}=start,vx=17+28*h.depth,vy=-45-26*h.lift,rot=0;
  const spin=h.curl*1.17;
  for(let i=0;i<=Math.ceil((DURATION-h.release)*FPS0)+1;i++){
    const age=dt*i,t=h.release+age,Q=h.ph+age*h.q;
    path.push([x,y,a]);
    const wind=breeze(t,x),plume=exp(-age*.307);
    const lift=wind*.52+plume;
    const settle=ease(9.19,13.34,t);
    const depth=.78+.42*h.depth;
    const stream=sin(.0071*y+.01*x-1.63*t);
    const draft=(27+100*wind+46*plume+17*stream)*(1-.47*settle);
    const crossFlow=(43*cos(Q)+17*sin(Q*.47)+h.curl*32)*(.82+.22*wind);
    const loft=h.thermal?ease(3.8,1.3,age):0;
    const tx=depth*h.speed*draft*(1-.63*loft)+crossFlow+spin*27*sin(2.4*age);
    const ty=-(25+lift*118+14*sin(.008*x-2*t))*h.lift*(1-.59*settle)
      +30*sin(Q)+17*stream+11*settle-loft*28;
    vx+=(tx-vx)*(3.43+h.depth)*dt;
    vy+=(ty-vy)*4.07*dt;
    x+=vx*dt;y+=vy*dt;
    // 阻力作用于绒伞，种子垂在下方。离梗后先摆过平衡点，再缓慢翻转。
    const desired=-1.51+.3*wind+.49*sin(.84*Q)+.23*stream+spin*exp(-.47*age)*sin(3*age);
    const diff=atan2(sin(desired-a),cos(desired-a));
    rot+=(diff*15.5-rot*4.74)*dt;
    a+=rot*dt
  }
  return path
}
function position(h,age){
  if(age<0)return bend(h,age+h.release);
  const p=min(age*FPS0,h.path.length-1.001),i=floor(p),u=p-i;
  const [x,y,a]=h.path[i],b=h.path[i+1];
  return {x:mix(x,b[0],u),y:mix(y,b[1],u),a:mix(a,b[2],u)}
}
function stem(len,bow,o){
  const s=len/91;
  thread(0,0,-.52*len,bow,-len,.42*bow,col(shell,.27*o),2.7*s);
  thread(0,0,-.52*len,bow,-len,.42*bow,col(pearl,.96*o),1.14*s+.23);
  at(-len,.42*bow,bow*.012,()=>{
    mist(-6,0,15,5,shell,.48*o);
    fill('M3 0 Q-5 -3.7 -17.6 .37 Q-7 2.52 3 0',linear(-18,0,3,0,col(blush,o),col(pearl,o),col(shell,o)));
    stroke(-1,0,-15,.2,col(white,.92*o),.79);
  },s,s)
}
function loose(h,t){
  const u=t-h.release,{x,y,a}=position(h,u);
  if(x>1310||y< -515)return;
  const open=ease(0,.69,u),q=u*h.q+h.ph;
  const size=mix(1,h.size*49/h.d,ease(.03,1.54,u))*(1+.09*sin(q)*open);
  const near=h.depth>.82;
  const stretch=1+.205*sin(1.14*q)*open;
  const strength=mix(1,(.55+.45*sqrt(h.depth))*h.white,open);
  const flicker=.55+.45*cos(q*1.7);
  at(x,y,a,()=>opacity(strength,()=>{
    let len=mix(h.l,1.64*h.d*size,open);
    const phi=h.start.a;
    const slack=1-open;
    if(slack>0){
      const X=h.ox-h.start.x,Y=h.oy-h.start.y;
      const ex=X*cos(phi)+Y*sin(phi),ey=-X*sin(phi)+Y*cos(phi);
      const cx=(h.sx*cos(phi)+h.sy*sin(phi))+.5*ex,cy=-h.sx*sin(phi)+h.sy*cos(phi)+.5*ey;
      const endX=mix(ex,-len,open),endY=mix(ey,.42*h.bow*size,open);
      thread(0,0,mix(cx,-len*.52,open),mix(cy,h.bow*size,open),endX,endY,
        linear(0,0,endX,endY,col(pearl,mix(h.b,.92,open)),col(shell,mix(.25,.85,open)),col(pearl,mix(.05,.95,open))),mix(h.w,1.38,open));
      const s=len/91;
      at(endX,endY,h.bow*.012,()=>{
        fill('M3 0 Q-5 -3.7 -17.6 .37 Q-7 2.52 3 0',linear(-18,0,3,0,col(blush,open),col(pearl,open),col(shell,open)))
      },s*open,s*open)
    }else stem(len,(h.bow+6*sin(q))*size,1);
    g.scale(size*stretch,size);
    if(open<1)opacity(slack,()=>stamp(h.cap));
    if(open>0)opacity(open,()=>{
      stamp(h.silk);
      const f=pow(flicker,6);
      mist(0,0,h.d*.45,h.d*.47,pearl,.31+.29*f);
      cross(0,0,6+f*(near?19:11),pearl,-a+.28,.82,.059);
      dot(0,0,1.07,1.42,white)
    })
  }))
}
function remain(t){
  const stay=[];
  for(const h of hairs)if(t<h.release){
    const e=bend(h,t),x=e.x,y=e.y;
    const u=mix(h.ox,x,.5)+h.sx-e.force*4.8,v=mix(h.oy,y,.5)+h.sy;
    const grad=linear(h.ox,h.oy,x,y,col(rose,.05),col(shell,h.b*.3),col(pearl,h.b*.98));
    thread(h.ox,h.oy,u,v,x,y,grad,h.w);
    thread(h.ox,h.oy,u,v,x,y,col(shell,h.b*.067),4.31);
    stay.push([h,e])
  }
  for(const [h,{x,y,a,force}] of stay)at(x,y,a,()=>stamp(h.cap),1+.11*force,1-.047*force)
}
function lingering(t){
  // 开场已有的几粒飞絮，顺同一阵风越过画面右上方。
  for(const p of high){
    const u=t*p.rate,ph=p.ph;
    const lift=74*Math.log1p(exp(3.4*(t-1.63)))/3.4;
    const x=p.x+16*u+(sin(1.75*u+ph)-sin(ph))*14+lift*p.rate*1.61;
    const y=p.y-16*u+10*(cos(2.1*u+ph)-cos(ph))-lift*p.rate*.86;
    if(x>1260||y< -470)continue;
    const a=p.a+.31*(sin(u*1.93+ph)-sin(ph))+.76*ease(1.35,3.5,t);
    at(x,y,a,()=>opacity(p.power,()=>{
      stem(91,p.bow,1);stamp(p.silk);cross(0,0,11+4*sin(u*2),pearl,-a+.33,.92,.047)
    }),p.size/1.116,p.size/1.116)
  }
}
function sparks(t){
  for(const p of pollen){
    const h=p.h,u=t-h.release-p.delay;
    if(u<0||u>=p.life)continue;
    const e=position(h,max(0,u*p.speed));
    const x=e.x+p.x+p.spread*u*.57,y=e.y+p.y+u*(18+38*sin(p.ph));
    const a=sin(PI*u/p.life)*(.58+.42*sin(7*u+p.ph));
    dot(x,y,p.size,p.size,col(p.c,a));
    if(p.size>1.8&&a>.12)cross(x,y,4+5*a,pearl,p.ph,a,.09)
  }
}

// 分层渲染。离屏画布只缓存本程序绘制的毛发、颜料与纸张。
let inkScale,sky,rump,blanket,body,head,earL,earR,snout,stardust,grain;
function plate(x,y,w,h,fn,res=inkScale){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*res);canvas.height=Math.ceil(h*res);
  const before=g;g=canvas.getContext('2d',{willReadFrequently:true});
  g.scale(res,res);g.translate(-x,-y);g.lineJoin=g.lineCap='round';fn();
  g=before;
  return {canvas,x,y,w:canvas.width/res,h:canvas.height/res}
}
function stamp(p){g.drawImage(p.canvas,p.x,p.y,p.w,p.h)}
function animalSpace(fn){
  at(561,947,0,()=>{g.translate(-579,-656);fn()},1.116,1.116)
}
function prepare(){
  seed=876501;lattice();placeStars();
  sky=plate(0,0,W,H,()=>{
    night();
    mist(855,281,250,71,'#ed7984',.038,-.84);
    specks(774,345,424,119,770,1.24,shell,.8,-.87);
    animalSpace(footlights);
    paper()
  },S);
  rump=plate(108,209,950,810,cloak);
  blanket=plate(130,219,922,840,embroidery);
  plan();
  seed=633451;
  body=plate(290,483,605,557,()=>{farPaws();trunk();collar()});
  earL=plate(157,472,249,251,()=>ear(false));
  earR=plate(390,452,249,251,()=>ear(true));
  head=plate(116,425,620,480,()=>{face();facialSilk()});
  snout=plate(325,688,215,150,()=>{muzzle();nose()});
  stardust=coatLights.map(({d,dir})=>{
    const R=Math.ceil(d*1.55);
    return plate(-R,-R,2*R,2*R,()=>burst(0,0,d,dir,.95))
  });
  seed=421677;
  grain=plate(0,0,440,440,()=>{
    const a=g.createImageData(g.canvas.width,g.canvas.height);
    for(let i=0;i<a.data.length;i+=4){
      const v=128+(rng()+rng()+rng()-1.5)*50;
      a.data[i]=v;a.data[i+1]=v;a.data[i+2]=v;a.data[i+3]=255
    }
    g.putImageData(a,0,0)
  },S)
}
function stars(t){
  for(const {x,y,s,f,type} of starField){
    const p=(x*.103+y*.043),q=t*(1.56+.78*(1+sin(p)))+p;
    const v=.5+.38*sin(q)+.12*cos(2.41*q+.28),amp=pow(sat(v),3.25);
    const radius=s*(.69+.36*v+.22*amp),al=f*(.38+.52*v+.34*amp);
    if(type===0){
      roseStar(x,y,radius,-.064+.062*sin(.7*q),al);
      light(()=>{
        mist(x,y,s*2.61,s*2.53,blush,amp*.67);
        cross(x,y,s*.86*amp,'#ffdfc4',-.09,amp,.13)
      });
      if(x===327||x===69)opacity(.28+.58*v,()=>{
        for(let i=0;i<(x===327?2:1);i++){
          const a=i?-.47:(x===69?.51:-2.43);
          sweep(x+cos(a)*1.34*radius,y+sin(a)*1.34*radius,x+cos(a)*2.96*radius,y+sin(a)*2.96*radius,blush,1.22)
        }
      })
    }else if(type===1)light(()=>{
      mist(x,y,s*1.62,s*1.62,'#0f8faf',.21+.54*v);
      cross(x,y,radius,'#39bad0',0,al,.061);
      cross(x,y,radius*.49,white,.03,amp,.057);
      mist(x,y,s*.41,s*.41,ice,.49*amp)
    });else pin(x,y,radius,al)
  }
  for(let i=1;i<78;i++){
    const u=i*310.477%W,y=(i*1013.54)%1240;
    const o=pow(.5+.5*sin(2.07*t+.34*i+t*sin(i)*.84),6);
    if(o>.08)pin(u,y,(2.1+4*o)*(1+.28*sin(i)),o*.78)
  }
}
function currents(t){
  // 逆光尘粒沿着从左入画的弯曲气流带掠过，风带只画在夜空和身体后方。
  for(let j=0;j<3;j++){
    const start=[.74,1.39,5.38][j],u=t-start;
    if(u<0||u>4.4)continue;
    const offset=[580,760,677][j],v=[464,524,553][j];
    function wave(x,p){
      return offset+72*sin(.0056*x-.88*u+.6*j)+28*sin(.0102*x+.65*u)-x*.27+p
    }
    seed=34267+j;
    for(let i=0;i<193;i++){
      let dx=r(-570,68),dy=(rng()+rng()-1)*107,sp=r(.83,1.16);
      const z=u*v*sp+dx-85,amp=r(.25,.95),c=pick([pearl,shell,ice,white]),R=r(.56,1.93);
      if(z< -20||z>1160)continue;
      let y=wave(z,dy+cos(u*2.4+dx)*18);
      const a=amp*(.65+.35*sin(u*6+dx))*(j===1?.78:1);
      dot(z,y,R,R,col(c,a));
      if(i%9===1)cross(z,y,5*a+3,c,.16,a,.1);
      if(i%3===0)sweep(z,y,z-16,y-16*(.41*cos(z*.0056-u*.88+j*.6)-.27),col(c,a*.64),1.23);
    }
    for(let i=0;i<5;i++){
      const m=u*v-74*i-146,w=212+73*cos(i),k=i*21-49;
      if(m< -w||m>W+w)continue;
      g.beginPath();
      for(let b=-w;b<=w;b+=9){
        const x=m+b,y=wave(x,k+17*cos(.013*x+i*.7));g.lineTo(x,y)
      }
      g.strokeStyle=linear(m-w,0,m+w,0,'#fffde000',i%2?'#ffbfc258':'#ffebc747','#fff8ca00');
      g.lineWidth=.85+sin(i*.8)*.44;g.stroke()
    }
  }
}
function blink(t,at0){
  return ease(at0-.117,at0,t)*ease(at0+.21,at0+.035,t)
}
function eyes(x,y,a,small,closed){
  // 睑缘沿弧线合上；眼球保持圆形，在眼睑里面轻微向上转。
  if(closed<.005){eye(x,y,a,small);return}
  const k=1-closed,sx=small?.74:1,sy=small?.857:1;
  at(x,y,a,()=>{
    const q=6*closed;
    mist(0,4,37,35,'#431a2c',.58);
    const mask=new Path2D();
    mask.moveTo(-29,2);mask.quadraticCurveTo(0,q*2-67*k,29,2);
    mask.quadraticCurveTo(2,q*2+68*k,-29,2);
    if(k>.016)clip(mask,()=>eye(0,0,0,false));
    const off=q*2-50*k;
    thread(-24,2,0,off,24,2,col('#240f1a',closed),2+1.2*closed);
    thread(-22,4,0,off+4,22,4,col('#ffb590',closed*.42),1.55)
  },sx,sy)
}
function creature(t){
  const lift=ease(2,4.83,t)*ease(12.72,9.77,t),puff=sin(2.08*t+.45),press=breeze(t,312);
  const flinch=bell(t,1.816,.26)+.62*bell(t,6.347,.26);
  const closed=max(blink(t,1.78),blink(t,6.35),blink(t,11.58));
  const fromSky=ease(2.18,3.09,t)*ease(12.14,10.92,t);
  bristle=press*.74+.18;glint=.5+.5*cos(t*3.12);
  lookX=fromSky*(2.18+.93*sin(t*2.17));lookY=-3.57*fromSky;
  stamp(body);
  const ax=6.5*press+3.1*lift,ay=1.87*puff-10*lift+6*flinch;
  at(461+ax,719+ay,.097*lift+.021*press+.011*sin(t*2.07),()=>{
    g.translate(-461,-719);
    for(const right of [false,true]){
      const u=right?509:288,v=right?596:615,dt=t-(right?.23:0);
      const a=.102*breeze(dt,276)+.19*bell(dt,1.67,.126)-.088*bell(dt,1.92,.12)+.13*bell(dt,6.18,.15)-.064*bell(dt,6.42,.09);
      at(u,v,a,()=>{g.translate(-u,-v);stamp(right?earR:earL)})
    }
    stamp(head);
    seed=100359;eyes(345,698,-.078,true,closed);
    seed=7983;eyes(490,681,-.20,false,closed);
    const sniff=.47+bell(t,1.12,.33)+bell(t,5.37,.38)+.6*bell(t,10.6,.55);
    at(lift*3+.68*sniff*sin(t*13),-lift*5.2+1.42*sniff*cos(t*13.6),0,()=>{
      stamp(snout);seed=77823;whiskers()
    });
    light(()=>{
      mist(511,600,116,72,'#ffb98a',.19,-.42);
      mist(371,609,144,49,'#ffedb3',.28,.03);
      mist(255,656,50,121,'#39c7c9',.31,-.14);
      mist(592,772,68,136,'#fd9499',.23,-.75);
      mist(298,787,83,29,'#7cb8c1',.12,.43)
    })
  })
}
function scene(t){
  clock=t;g=board.getContext('2d');g.save();
  g.scale(S,S);g.lineCap=g.lineJoin='round';g.imageSmoothingEnabled=true;
  const push=ease(0,4.6,t)*ease(13.95,6.83,t),up=ease(3.23,8.11,t)*ease(13.91,8.89,t);
  const z=1+.074*push+.035*up;
  // 推近背部，跟随第一波上升，最后拉回原来的构图。
  at(563-17*up,769+31*up,0,()=>{
    g.translate(-563,-769);
    stamp(sky);stars(t);currents(t);
    animalSpace(()=>{
      lingering(t);
      stamp(rump);
      remain(t);
      stamp(blanket);
      for(let i=0;i<coatLights.length;i++){
        const {x,y,d}=coatLights[i],m=.5+.5*cos(i*5.39+t*(2+.77*sin(i)));
        const k=.79+.23*m+.16*pow(m,5),wind=breeze(t,x);
        at(x+wind*5,y+1.4*sin(t*2.08+.45),.038*sin(i+t*2),()=>opacity(.68+.32*m,()=>stamp(stardust[i])),k,k);
        if(m>.64)light(()=>mist(x,y,.99*d,d,blush,(m-.64)*.93))
      }
      for(const h of hairs)if(t>=h.release&&h.depth<.76)loose(h,t);
      sparks(t);creature(t);
      for(const h of hairs)if(t>=h.release&&h.depth>=.76)loose(h,t)
    })
  },z,z);
  g.restore();
  g.save();g.globalAlpha=.14;g.globalCompositeOperation='hard-light';
  g.fillStyle=g.createPattern(grain.canvas,'repeat');g.fillRect(0,0,board.width,board.height);g.restore();
  window.filmTime=t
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
    const k=(.704+.73*sqrt(lum))*(powder*12.33+fibre+tooth);
    const fox=n(u*.064+174,v*.065)*2.6;
    p[i]+=k+fox;p[i+1]+=k*.977;p[i+2]+=k*.95-fox;
  }
  g.putImageData(img,0,0)
}

let origin,paused=false,offline=false;
function build(){
  const opts=new URLSearchParams(location.search);
  offline=opts.has('export')||opts.has('thumb');
  const width=opts.has('thumb')?600:offline?1440:Math.min(1080,Math.max(600,Math.round(Math.min(window.innerWidth,window.innerHeight*.75)*devicePixelRatio/3)*3));
  S=width/W;inkScale=opts.has('export')?1.9:Math.max(1.16,S*1.34);
  pixelDensity(1);const art=createCanvas(width,width*4/3);board=art.elt;
  if(document.getElementById('picture'))art.parent('picture');
  board.setAttribute('aria-label','星芒蒲公英 · 风起。刺猬背上的绒伞被风吹起，飘过夜空。');
  frameRate(30);prepare();scene(0);origin=performance.now();
  if(offline)noLoop();
  window.drawSecond=sec=>scene(Math.max(0,Math.min(DURATION,sec)));
  window.filmReady={width:board.width,height:board.height,seeds:hairs.filter(h=>h.path).length};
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
    if(t>DURATION){scene(DURATION);paused=true;noLoop()}else scene(t)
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
  if(k==='s'||k==='S')saveCanvas('星芒蒲公英-风起','png');
  if(k==='r'||k==='R'){origin=performance.now();paused=false;loop()}
  if(k==='ArrowRight'||k==='ArrowLeft'){
    paused=true;noLoop();window.drawSecond(clock+(k==='ArrowRight'?.25:-.25))
  }
}
return {build,tick,keyboard}
})();
function setup(){StarPuff.build()}
function draw(){StarPuff.tick()}
function keyPressed(){StarPuff.keyboard(key);return false}
