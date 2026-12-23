/* 极光鼓组 · p5.js
 * 1086 × 1448 构图坐标，默认 2 倍输出。G 切换辅助线，S 保存。
 * 所有渐变、金属、鼓皮、镲片、颗粒均在浏览器中生成。
 */
const DrumPrint=(()=>{
const W=1086,H=1448,TAU=2*Math.PI,PI=Math.PI;
const {sin,cos,atan2,pow,sqrt,abs,min,max,hypot,exp}=Math;
const scaleFactor=new URLSearchParams(location.search).has('thumb')?1:2;
let ctx,seed,master,showGuides=false;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const mix=(a,b,k)=>a+(b-a)*k;
const sat=x=>max(0,min(x,1));
function rgba(hex,alpha){return hex+Math.round(sat(alpha)*255).toString(16).padStart(2,'0')}
function at(x,y,angle,draw,sx=1,sy=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);draw();ctx.restore();
}
function stops(g,cols){
  cols.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(cols.length-1),s));return g;
}
function linear(x,y,X,Y,...cols){return stops(ctx.createLinearGradient(x,y,X,Y),cols)}
function radial(x,y,r,...cols){return stops(ctx.createRadialGradient(x,y,0,x,y,r),cols)}
function around(angle,cols){return stops(ctx.createConicGradient(angle,0,0),cols)}
function shape(d,fill,edge=null,weight=1){
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(edge){ctx.lineWidth=weight;ctx.strokeStyle=edge;ctx.stroke(p)}
  return p;
}
function stroke(d,c,w=1){shape(d,null,c,w)}
function disk(x,y,r,c,edge=null,w=1){
  const p=new Path2D();p.arc(x,y,r,0,TAU);return shape(p,c,edge,w)
}
function oval(x,y,a,b,c,edge=null,w=1){
  const p=new Path2D();p.ellipse(x,y,a,b,0,0,TAU);return shape(p,c,edge,w)
}
function arc(x,y,a,b,u,v,color,w=1){
  const p=new Path2D();p.ellipse(x,y,a,b,0,u,v);stroke(p,color,w)
}
function inside(p,draw){ctx.save();ctx.clip(p);draw();ctx.restore()}
function haze(x,y,a,b,angle,color,k=1){
  at(x,y,angle,()=>{
    ctx.fillStyle=radial(0,0,1,[0,rgba(color,k)],[.28,rgba(color,k*.79)],[.65,rgba(color,k*.24)],[1,rgba(color,0)]);
    ctx.fillRect(-1,-1,2,2)
  },a,b);
}
function sheen(x,y,r,k=1){
  ctx.save();ctx.globalAlpha*=k;
  haze(x,y,6*r,6*r,0,'#d8faff',.56);disk(x,y,r,'#fffaff');
  if(r>1.6){
    haze(x,y,r*.46,r*4,0,'#ffffff',.71);
    haze(x,y,r*3.4,r*.4,0,'#ffffff',.62);
  }
  ctx.restore()
}
function dust(x,y,a,b,n,inner=0,outer=1,phase=0,span=TAU,power=1){
  for(let j=0;j<n;j++){
    const angle=phase+span*rnd(),f=mix(inner,outer,pow(rnd(),power));
    const X=x+cos(angle)*a*f,Y=y+sin(angle)*b*f;
    const r=.24+pow(rnd(),5)*1.42;
    if(r>1.02)sheen(X,Y,r,.44+.52*rnd());
    else disk(X,Y,r,rgba(rnd()<.24?'#ffe9f5':'#e4ffff',.38+.61*rnd()));
  }
}
// 天幕：在极坐标里铺开柔焦的蓝色与粉色光束，中心保留深蓝。
function sky(){
  const w=W*scaleFactor,h=H*scaleFactor;
  const image=ctx.createImageData(w,h),d=image.data;
  const rays=[
    [-2.93,.12,226,145,251,.84],[-2.54,.19,43,158,242,.83],[-2.13,.10,255,180,223,.98],
    [-1.87,.076,120,210,247,.42],[-1.52,.108,65,177,242,.61],[-1.23,.091,254,182,231,1.01],
    [-.91,.098,50,165,241,.86],[-.66,.068,209,122,246,.69],[-.27,.139,47,172,247,.59],
    [.14,.17,95,200,235,.62],[.54,.09,236,151,244,.91],[.91,.112,58,188,253,.68],
    [1.16,.096,246,138,236,.82],[1.55,.13,145,207,235,.75],[1.89,.085,85,181,239,.56],
    [2.17,.115,242,139,238,.91],[2.49,.14,54,190,237,.76],[2.89,.22,112,196,239,.58]
  ];
  const lut=Array.from({length:4096},(_,i)=>{
    const a=TAU*i/4096-PI;
    let r=0,g=0,b=0,total=0;
    for(const [t,width,R,G,B,k] of rays){
      const dist=abs(a-t),z=min(dist,TAU-dist)/width;
      const amt=exp(-.5*z*z)*k;
      r+=R*amt;g+=G*amt;b+=B*amt;total+=amt;
    }
    return [r,g,b,total]
  });
  for(let j=0,p=0;j<h;j++){
    const y=(j/h-.484)*2,sy=y*1.15;
    for(let i=0;i<w;i++,p+=4){
      const x=(i/w-.502)*1.93;
      const v=sqrt(x*x+sy*sy),t=atan2(sy,x)+.033*sin(v*6+sy*3)+.054*sy;
      const [ar,ag,ab,k]=lut[((t+PI)*4096/TAU)&4095];
      const a=sat((v-.31)*1.06)*(.88+.06*sin(10*v+2*x)),q=1-k*a;
      const m=sat((v-.37)*.93),f=.66*pow(sat((v-.92)*1.79),1.8);
      const veil=4*sin(8*x+3*y)+3*sin(9*y-2*x)+5*cos(6*x-4*y);
      d[p]=mix((25+22*m+veil)*q+ar*a,153,f);
      d[p+1]=mix((62+37*m+veil*1.7)*q+ag*a,199,f);
      d[p+2]=mix((187+38*m+veil)*q+ab*a,237,f);d[p+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
  // 远处透过磨砂玻璃的彩光。
  haze(224,25,182,64,.89,'#ffb4df',.68);
  haze(842,42,228,55,-.93,'#ffb7eb',.72);
  haze(936,247,178,37,-.76,'#e593ef',.59);
  haze(75,333,230,55,-.36,'#fba0ee',.56);
  haze(21,717,187,92,.09,'#98e6f9',.52);
  haze(1038,756,199,73,.21,'#99e9fc',.4);
  haze(1003,1034,253,61,.61,'#ed8ddb',.54);
  haze(150,1318,275,80,-1.01,'#e28be7',.65);
  haze(881,1344,291,69,1.02,'#fc9de0',.55);
  haze(608,1282,137,351,-.08,'#7cdde7',.38);
  haze(340,1132,232,71,-1.17,'#2fadef',.5);
  haze(532,714,620,583,.2,'#112fbb',.58);
  haze(520,302,540,167,-.12,'#5696f9',.25);
  haze(150,910,278,386,-.1,'#8ddcf4',.23);
  haze(819,970,497,260,-.25,'#4b6fea',.23);
}
function finish(){
  // 极薄的光晕和统一纸粒，不使用外部纹理。
  const w=ctx.canvas.width,h=ctx.canvas.height,small=document.createElement('canvas');
  small.width=Math.round(w/6);small.height=Math.round(h/6);
  const s=small.getContext('2d');s.imageSmoothingQuality='high';s.drawImage(ctx.canvas,0,0,small.width,small.height);
  ctx.save();ctx.resetTransform();ctx.filter='blur(10px)';ctx.globalAlpha=.125;ctx.drawImage(small,0,0,w,h);ctx.restore();
  const img=ctx.getImageData(0,0,w,h),p=img.data;
  for(let j=0;j<p.length;j+=4){
    const noise=(rnd()+rnd()+rnd()-1.5)*7.1;
    p[j]+=noise;p[j+1]+=noise;p[j+2]+=noise;
  }
  ctx.putImageData(img,0,0);
}

// 珠光管材：每条支杆沿自身的法线方向受光。
const pipeColors=['#456bd9','#8eb3ff','#f3f6ff','#a1dafa','#528de4','#697ee9','#f8c5ed'];
const metal=['#879bec','#4b79e4','#d1f6ff','#a6beff','#646bd5','#ffbee2','#ece8ff','#a3dffc','#768bea','#879bec'];
function rod(x,y,X,Y,w=7){
  const len=hypot(x-X,y-Y);
  at(x,y,atan2(Y-y,X-x),()=>{
    stroke('M0 1.4 H'+len,'#213dab91',w+3.7);
    stroke('M0 0 H'+len,linear(0,-w/2,0,w/2,...pipeColors),w);
    stroke('M0 '+(-w*.26)+' H'+len,'#f2fdffb3',max(.48,w*.087));
  });
}
function traceTube(points,w){
  for(let i=1;i<points.length;i++)rod(...points[i-1],...points[i],w);
}
function cap(x,y,r,turn=0){
  at(x,y,turn,()=>{
    disk(0,0,r+1,'#3858b7ab');
    disk(0,0,r,around(-.6,metal),'#d5ebffb3',.74);
    disk(0,0,r*.69,radial(-r*.22,-r*.29,r,'#f5fcff','#96cbff','#5369d9','#f1b5da'));
    stroke('M'+(-r*.38)+' 0 H'+r*.38,'#415fc6cc',max(.6,r*.17));
  })
}
function sleeve(x,y,w=15,h=19,angle=0){
  at(x,y,angle,()=>{
    const p=new Path2D();p.roundRect(-w/2,-h/2,w,h,min(4,w*.33));
    shape(p,linear(-w/2,0,w/2,0,...pipeColors),'#4261c8ad',.98);
    oval(0,-h/2+.4,w*.48,min(h*.26,w*.21),'#95c4fb','#e4f4ff',.97);
    arc(0,h/2-3,w*.46,3,.06,3.08,'#ffc3ec',1.45);
  });
}
function foot(x,y,angle,len=25,w=13){
  at(x,y,angle,()=>{
    const d='M-6 -12 Q0 -16 6 -12 L8 11 Q0 15 -8 11Z';
    shape(d,linear(-7,0,7,0,'#3063c7','#6997ee','#b1e7ff','#638afa','#e9b3ed'),'#294eb2cc',1.5);
    stroke('M-6 6 Q0 9 6 6','#b2d9ff',1);
    stroke('M-7 -9 Q-1 -6 6 -9','#e0f5ff',1.4);
  },w/14,len/25)
}
function leg(x,y,points,ankle,angle,s=1){
  const joints=[[x,y],...points,ankle];traceTube(joints,s*9.3);
  cap(...points[0],5.7*s);
  foot(...ankle,angle,24*s,13*s);
}
function supports(){
  // 左侧踩镲的三脚架与连杆。
  rod(192,404,192,581,10);
  sleeve(192,545,19,20);cap(178,537,5);
  rod(182,547,170,540,4);
  traceTube([[232,695],[196,624],[218,597],[245,558],[264,540]],6.2);
  traceTube([[238,685],[203,621],[252,549]],3.1);
  sleeve(264,542,11,21,.73);
  leg(126,816,[[93,891]],[53,995],.43);
  leg(126,816,[[177,857],[232,894]],[251,907],-.91,.94);
  leg(126,816,[[81,812]],[66,824],.85,.84);
  traceTube([[124,865],[98,895],[91,921]],4.4);
  traceTube([[126,867],[171,844],[206,875]],4.4);
  traceTube([[123,856],[108,872],[108,926],[118,938]],5.1);
  rod(125,632,126,884,13);rod(123,713,123,809,8.1);
  for(const y of [750,764,813,821,862,876])sleeve(125,y,y===821?24:18,9);
  rod(135,757,150,749,4);cap(149,750,4);
  // 右侧支架。
  rod(772,472,771,707,11);sleeve(772,613,16,13);
  rod(919,617,914,845,12);
  traceTube([[739,658],[714,621],[675,592]],5.6);
  rod(705,609,764,657,4.1);
  sleeve(681,596,13,23,-.96);
  cap(691,606,4.3);
  leg(914,832,[[957,828],[998,829]],[1018,838],-1.17,.91);
  leg(914,832,[[870,837]],[838,850],1.23,.85);
  leg(914,832,[[921,893],[934,937]],[949,1030],-.16);
  traceTube([[916,878],[961,829],[987,832]],4.3);
  traceTube([[921,897],[859,853]],4.5);
  traceTube([[915,838],[910,895],[928,918]],5.1);
  for(const y of [764,778,826,837])sleeve(915,y,20,11);
  cap(930,767,4);rod(923,767,930,767,3);
  // 军鼓支撑与脚架。
  rod(333,828,333,1002,10);
  traceTube([[242,875],[276,876],[329,882],[407,875]],8.6);
  traceTube([[284,879],[329,923],[389,876]],5.6);
  sleeve(332,917,16,33);
  sleeve(333,947,10,28);
  cap(333,885,11);
  for(const x of [250,287,363,414])sleeve(x,875,11,22,PI/2);
  for(const x of [251,413])cap(x,875,6.4);
  foot(333,1011,.01,26,14);
}
function pedal(x,y,angle,s){
  at(x,y,angle,()=>{
    const d='M-8 -10 Q-20 5 -23 30 C-26 57 -13 74 -15 114 L-14 143 Q-11 151 0 151 Q11 151 14 143 L15 114 C13 74 26 57 23 30 Q20 5 8 -10Z';
    shape(d,linear(-24,8,22,6,'#365abb','#99baf3','#f4e2ff','#a0d9fa','#526edf','#f5bfe5'),'#374faf',1.7);
    shape('M-9 -5 Q-31 25 -14 68 L-10 104 Q0 113 10 104 L14 68 Q30 27 9 -5 Z',linear(-16,6,15,78,'#ccecff','#87b0f3','#475bcc','#83bafa','#fdc4ee'),'#f2fdff',1.1);
    for(let y=19;y<58;y+=4){
      const w=14-abs(y-32)*.128;
      stroke('M-'+w+' '+y+' H'+w,'#3a54c0aa',2.35);
      stroke('M-'+w+' '+(y-1)+' H'+w,'#d5f5ffb0',1);
    }
    shape('M-11 118 Q0 123 11 118 L11 140 Q0 149 -11 140Z',linear(-12,113,8,145,'#4967d3','#658cef','#ffc5ef'),'#e5faff',1.6);
    cap(0,-8,5);
  },s,s)
}
function footwork(){
  // 底鼓踏板。
  rod(446,856,466,937,7);rod(522,858,500,936,7);
  rod(446,795,446,864,8);rod(521,795,521,861,8);
  rod(444,799,532,799,8);rod(447,836,520,836,5);
  for(const x of [449,513,523])sleeve(x,799,11,20);
  rod(483,777,483,825,7);cap(482,799,14);sleeve(526,822,10,28);
  pedal(482,832,0,1);
  // 踩镲踏板。
  traceTube([[123,878],[131,905],[149,917]],7);
  rod(114,930,186,1000,6);rod(153,912,227,1028,6);
  pedal(140,912,-.605,1.047);
}
function throneBase(){
  traceTube([[365,1091],[420,1088],[551,1091]],7);
  traceTube([[365,1091],[461,1129],[555,1091]],6.6);
  foot(366,1091,.95,20,17);foot(556,1091,-.99,21,15);
  cap(365,1090,5);cap(556,1090,5);
  rod(461,1062,461,1208,8.3);
  sleeve(461,1127,14,17);sleeve(461,1092,19,12);
  foot(461,1206,0,25,14);
}

// 鼓皮是分层的曲面。渐变沿椭圆而非矩形铺展，边沿积聚星尘。
function skin(x,y,a,b,phase,kind){
  at(x,y,0,()=>{
    const r=a;
    const wall=kind==='kick',seat=kind==='seat';
    const bg=radial(0,-r*.09,r*1.15,
      [0,seat?'#144dce':wall?'#2862d0':'#2275e1'],
      [.42,seat?'#2766de':'#418fec'],[.69,'#76b3ef'],[.83,'#b1cdee'],[.89,'#eed6f1'],[1,'#75aff2']);
    const p=disk(0,0,r,bg);
    inside(p,()=>{
      const t=phase;
      haze(-r*.23,r*.06,r*1.14,r*.82,t,'#1236bd',.77);
      haze(r*.1,-r*.09,r*1.04,r*.45,t+.32,'#438ff2',.8);
      haze(-r*.36,-r*.11,r*.90,r*.32,t-.03,'#79e7ff',.76);
      haze(-r*.5,r*.57,r*.84,r*.31,t-.42,'#ff9bcd',.84);
      haze(r*.56,-r*.5,r*.59,r*.28,t,'#f7b0de',.68);
      if(!seat){
        haze(-r*.18,r*.12,r*1.16,r*.34,t-.2,'#2f5be0',.53);
        haze(.5*r,-.15*r,.25*r,r*.82,t-.1,'#90ebff',.24);
      }else{
        haze(.2*r,.2*r,.78*r,.7*r,.1,'#1345c0',.92);
        haze(.29*r,-.25*r,.59*r,.32*r,-.65,'#1c90f2',.65);
      }
      // 弧面下缘的折射与上缘的柔光。
      disk(0,0,r,radial(-r*.05,-r*.15,r*1.19,[0,'#ffc6f000'],[.58,'#ffbbeb00'],[.74,'#f5a7df8a'],[.80,'#ffa6dfb0'],[.89,'#ffe7f8af'],[1,'#98cafd00']));
      const rimShade=around(.59+t*.35,['#ffc5e4','#ff99d4','#fcddff','#87d9ff','#f6edff','#8abffc','#eaedff','#ffb1dd','#ffc5e4']);
      ctx.globalAlpha=.36;
      arc(0,0,r*.97,r*.97,0,TAU,rimShade,r*.09);
      ctx.globalAlpha=1;
      disk(0,0,r,radial(0,0,r,[0,'#e4eaff00'],[.68,'#f4e8ff00'],[.88,'#f6e8ff2e'],[.976,'#f7f9ff9e'],[1,'#eaf7ff4a']));
      haze(-r*.54,-r*.63,r*.59,r*.115,-.63,'#ffffff',.57);
      haze(.74*r,.13*r,r*.109,r*.54,.27,'#edfdff',.39);
      if(!seat){
        dust(0,0,r,r,Math.floor(r*.61),.11,.89,0,TAU,.69);
        dust(0,0,r,r,Math.floor(r*1.85),.72,.99,.4,2.5,.74);
        for(let j=0;j<6;j++){
          const theta=rnd()*TAU,z=.23+rnd()*.52;
          sheen(z*r*cos(theta),z*r*sin(theta),.86+rnd()*.95,.82);
        }
      }else dust(0,0,r,r,70,.71,.97,.32,2.62,.5);
    });
    arc(0,0,r*.986,r*.986,0,TAU,'#deeeffbc',1.5);
    arc(0,0,r*.96,r*.96,.15,2.75,'#fff1fbad',1.1);
    arc(0,0,r*.98,r*.98,3.51,4.67,'#ffffff',1.6);
  },1,b/a);
}
function hoop(x,y,a,b,w=6){
  at(x,y,0,()=>{
    const line=around(-1.18,['#cbebff','#757add','#f6d5f2','#acdeff','#919efa','#ffc4ea','#dbf6ff','#599bf8','#98b0ff','#ffdaf3','#cbebff']);
    oval(0,0,a,b,null,'#254fc38c',w+2.4);
    oval(0,0,a,b,null,line,w);
    oval(0,0,a+w*.38,b+w*.38,null,'#d3f8ffe0',1.16);
    oval(0,0,a-w*.36,b-w*.36,null,'#fcf0ff9e',.91);
    arc(0,0,a+w*.41,b+w*.41,.5,2.02,'#fffbffbd',1.3);
    arc(0,0,a-w*.29,b-w*.31,3.62,4.51,'#fbfdffdb',1.64);
  })
}
function lug(x,y,d,angle=0,w=1){
  at(x,y,angle,()=>{
    rod(0,0,0,d,4.8);
    sleeve(0,d-5,10,14);
    sleeve(0,2,10,11);
    cap(0,0,4.3);
    if(d>50){sleeve(0,10,12,17);cap(0,d-3,4)}
  },w,1);
}
function shell(x,y,a,b,depth,kind='tom'){
  const floor=kind==='floor',seat=kind==='seat';
  const baseY=y+depth;
  const baseB=b-(floor?15:seat?0:2);
  const flank=new Path2D();
  flank.moveTo(x-a,y);flank.lineTo(x-a,baseY);flank.ellipse(x,baseY,a,baseB,0,PI,0,true);
  flank.lineTo(x+a,y);flank.closePath();
  const tint=linear(x-a,baseY,x+a,baseY,[0,'#a8d9fb'],[.05,'#6398ed'],[.13,'#4056d6'],[.31,'#6ab2f1'],[.46,'#677ced'],[.65,'#274dc2'],[.87,'#529dee'],[.98,'#efbce7'],[1,'#f6e6ff']);
  shape(flank,tint,'#ceecff',2);
  inside(flank,()=>{
    ctx.fillStyle=linear(x,y,x,baseY+baseB,'#1f32ad82','#3254d3ad','#4e7ff00e','#f7acdb98');
    ctx.fillRect(x-a,y,a*2,baseB+depth);
    haze(x+.27*a,baseY+.68*baseB,a*.75,baseB*.48,-.38,'#f99ada',.68);
    haze(x-.63*a,baseY+.23*baseB,a*.18,baseB*1.2,.14,'#93f3ff',.64);
    haze(x-.05*a,baseY+.32*baseB,a*.32,baseB*1.44,-.15,'#94eeff',.37);
    if(floor){
      haze(x-.06*a,baseY+.50*baseB,a*.76,baseB*.55,.21,'#1957d0',.84);
      haze(x+.61*a,baseY+.49*baseB,a*.14,baseB*1.24,.23,'#98ddff',.35);
      dust(x,baseY,a,baseB,106,.32,.97,0,PI,.53);
    }
  });
  arc(x,baseY,a,baseB,0,PI,'#8aa1f4',7.5);
  arc(x,baseY,a,baseB,0,PI,linear(x-a,y,x+a,y,'#eef5ff','#9673db','#fff4ff','#8fb7ff','#fcc4ee','#9be1fa'),4.4);
  arc(x,baseY,a+.7,baseB+1.3,0,PI,'#f7fbff',1.1);
  arc(x,y+7,a,b,0,PI,'#3655bdb5',8);
  arc(x,y+5,a,b,.05,3.1,'#f3c7ed',1.7);
  if(!seat){
    const stations=floor?[.06,.80,1.57,2.4,3.04]:kind==='snare'?[.08,.65,1.24,1.92,2.49,3.01]:[.17,.73,1.57,2.38,2.97];
    for(const t of stations){
      const u=x+(a+1)*cos(t);
      if(floor){
        lug(u,y+b*sin(t),21,0,.95);
        lug(u,baseY+baseB*sin(t)-29,29,0,.94);
      }else lug(u,y+b*sin(t)-1,depth-1.8,0,t<.2||t>2.9?.86:1);
    }
    for(const t of [3.62,4.69,5.76])cap(x+a*cos(t),y+b*sin(t),4.3);
  }
}
function drum(x,y,a,b,depth,phase,kind='tom'){
  haze(x+3,y+depth*.51,a+30,b+43,0,'#132b95',.50);
  shell(x,y,a,b,depth,kind);
  skin(x,y,a-2,b-2,phase,kind);
  hoop(x,y,a,b,kind==='seat'?5.5:6.6);
  if(kind!=='seat'){
    const angles=kind==='snare'?[.08,.65,1.24,1.92,2.49,3.01]:[.16,.74,1.57,2.37,2.96];
    for(const t of angles){
      const px=x+a*cos(t),py=y+b*sin(t)+1;
      sleeve(px,py+4,8,10,-cos(t)*.12);cap(px,py,3.9);
    }
  }
  sheen(x-a*.56,y-b*.828,2.35);sheen(x+a*.9,y+b*.43,1.4);
}
function bass(){
  haze(470,568,300,330,.13,'#1339b0',.44);
  const barrel=shape('M278 696 L278 426 C299 312 619 322 649 418 L650 721 Z',
    linear(277,0,656,0,'#7bc3ff','#3956cb','#c0dcff','#5285ec','#194dc6','#749ff4','#5777de','#ffbbe5'),'#c0ebff',2.3);
  inside(barrel,()=>{
    haze(475,554,205,140,.3,'#f2b4ef',.43);
    haze(468,399,242,104,0,'#95ecff',.49);
    haze(383,581,97,213,-.25,'#2249ce',.67);
  });
  for(const [y,col,w] of [[344,'#838bee',6],[345,'#e4f6ff',2.4],[366,'#96b1fb',8],[369,'#f5e6ff',2.9],[375,'#a7e4ff',1.5]]){
    stroke('M278 '+(y+79)+' C329 '+(y-25)+' 588 '+(y-25)+' 648 '+(y+75),col,w);
  }
  for(const [x,y] of [[392,349],[536,348],[286,410],[642,397]]){
    rod(x,y,x,y+72,6);sleeve(x,y+9,17,25);sleeve(x,y+61,13,29);cap(x,y,4.2);
  }
  rod(447,428,447,482,10);rod(483,428,483,482,10);
  rod(421,460,443,414,16);rod(486,414,525,451,15);
  rod(448,442,486,442,6);
  for(const y of [466,487])rod(432,y,508,y,5.25);
  rod(442,418,430,446,4.5);rod(486,418,514,440,4.5);
  cap(442,419,11);cap(483,417,11);sleeve(448,454,16,21);sleeve(483,454,15,22);
  const bank=oval(462,718,187,105,linear(265,697,659,703,'#f7c6ed','#6590f6','#84defa','#6689e4','#ffe5fe'));
  inside(bank,()=>{
    haze(464,668,225,71,0,'#417bda',.76);
    haze(519,620,85,88,0,'#f7afe3',.6);
  });
  hoop(462,718,187,104,6);
  skin(461,737,183,90,-.6,'kick');
  hoop(461,737,185,92,8.5);
  rod(536,822,553,817,3.8);cap(541,821,4.1);
  arc(461,736,151,80,3.96,5.84,'#c2f7ff70',1.5);
  arc(461,736,151,80,.12,2.91,'#ffd4ee94',1.8);
  for(const [x,y] of [[294,619],[393,616],[537,615],[638,621]]){
    rod(x,y,x,y+37,5);sleeve(x,y+11,12,23);sleeve(x,y+34,14,10);
  }
}

// 拉丝镲片保留同心弧线。两道反光随镲片转角变化。
function cymbal(x,y,a,b,rotation,kind){
  const hiHat=kind==='hat',bell=hiHat?.286:kind==='ride'?.242:.273;
  haze(x+4,y+13,a+30,b+31,0,'#17278c',.52);
  if(hiHat){
    oval(x,y+7,a-1,b,'#5084e0','#b0c8ff',3);
    arc(x,y+9,a-1,b,0,PI,linear(x-a,y,x+a,y,'#fde7ff','#84b1ff','#f9c2e5','#d5f5ff'),2.9);
  }
  at(x,y,0,()=>{
    const r=a,q=bell*r;
    const d=disk(0,0,r,around(rotation,[
      [0,'#5575e9'],[.088,'#2f5cd4'],[.148,'#6fb3f8'],[.215,'#cbdeff'],[.27,'#ffaedb'],[.331,'#788af4'],[.407,'#384bcc'],
      [.472,'#5dadf4'],[.541,'#9cdef8'],[.63,'#5578e7'],[.704,'#4472d9'],[.784,'#96c7fa'],[.85,'#f4b0df'],[.911,'#9fbcfa'],[1,'#5575e9']
    ]));
    inside(d,()=>{
      disk(0,0,r,radial(0,0,r,[0,'#273caa00'],[.28,'#2537ae81'],[.48,'#314fd05c'],[.72,'#4b97fc20'],[.87,'#ccefff54'],[.96,'#fcc7eba8'],[1,'#bbddff']));
      haze(-r*.56,-r*.42,r*.57,r*.25,-.64,'#ccf9ff',.77);
      haze(.12*r,.71*r,.82*r,.31*r,-.35,'#ffa7da',.37);
      haze(.44*r,-.23*r,.31*r,.72*r,.4,'#3ec8ff',.38);
      // 同心车纹，保留宽窄和透明度差异。
      const count=hiHat?17:kind==='ride'?22:19;
      for(let i=1;i<count;i++){
        const rr=mix(q+2,r-1,i/count);
        disk(0,0,rr,null,'#2844b826',.84);
        disk(0,0,rr-.94,null,rgba('#e4fcff',.22+.15*rnd()),.72);
        arc(0,0,rr,rr,.42+rotation,.89+rotation,'#ffe4f679',.88);
      }
      dust(0,0,r,r,Math.round(r*.63),.28,.94,0,TAU,.67);
      dust(0,0,r,r,Math.floor(r*1.5),.83,.997,0,TAU,.48);
      dust(0,0,r,r,Math.round(r*.52),.79,.985,1.31,1.8,.72);
    });
    disk(0,0,r,null,around(.26,metal),2.6);
    disk(0,0,r-1.5,null,'#e0fdffb9',1.12);
    arc(0,0,r,r,3.39,5.04,'#ffffffd8',1.94);
    arc(0,0,r-.1,r-.1,.71,2.48,'#ffdcea',1.33);
    // 中央隆起和螺母。
    disk(0,0,q+2,radial(q*.16,-q*.21,q*1.27,'#6a87ec','#203baca3','#7b9edba2'));
    disk(0,-.8,q,radial(-q*.41,-q*.5,1.55*q,[0,'#effdff'],[.25,'#8acdf9'],[.58,'#4566dc'],[.85,'#637de3'],[1,'#ffbee7']),'#c0daff',1);
    arc(0,0,q-1,q-1,.26,2.41,'#ffc6ed',1.74);
    haze(-q*.28,-q*.68,q*.6,q*.24,-.41,'#ffffff',.72);
    dust(0,0,q,q,21,.76,1);
    sleeve(0,-5,21,17);cap(0,-10,10.3,-.12);
    if(hiHat){
      rod(0,-10,0,-72,4.1);sleeve(0,-21,11,14);rod(-9,-19,14,-23,4.6);cap(14,-23,4)
    }else{
      const t=kind==='ride'?.78:kind==='right'?-.34:-.51;
      at(0,-11,t,()=>{rod(-10,0,11,0,6.4);cap(0,0,4.6,.79)});
    }
    sheen(-.46*r,-.884*r,2.29);sheen(.79*r,.608*r,1.7);sheen(-5,-14,1.27);
  },1,b/a)
}
function floorLegs(){
  traceTube([[633,836],[633,898],[652,928]],7.8);
  traceTube([[835,844],[837,900],[856,915],[855,925]],6.3);
  cap(856,925,5.5);
  traceTube([[693,887],[694,984],[683,1033]],7.6);
  cap(683,1033,6.3);
  rod(843,784,860,817,6.1);sleeve(858,811,10,17,-.47);
}
function floorFittings(){
  sleeve(694,918,14,30);cap(692,912,8.5);rod(693,894,695,940,5.2);
  cap(710,924,4.8);sleeve(837,847,11,20);
}
function renderKit(){
  sky();
  haze(472,663,273,312,.09,'#9ebffb',.23);
  supports();bass();
  drum(365,501,82,79,32,-.81);
  drum(577,505,96,91,33,.85);
  footwork();
  drum(331,733,108,102,32,-.59,'snare');
  floorLegs();
  drum(734,753,107,100,113,.43,'floor');
  floorFittings();
  cymbal(918,626,115.5,111.5,.59,'right');
  cymbal(121,644,100.6,87,.15,'hat');
  cymbal(192,405,116.5,114,.37,'crash');
  cymbal(772,471,140.7,139,-.31,'ride');
  throneBase();
  drum(461,1012,85.5,81,14,.41,'seat');
  finish();
}
function guides(){
  ctx.save();ctx.lineWidth=1;
  const white='#ddf4ff6b',pink='#ffcfebac';
  stroke('M0 194H1086 M0 1236H1086 M1058 304V1132 M0 913H1086 M0 718H18 M1025 718H1086 M0 1012H1086 M0 1095H635 M860 1235V1170H1086 M860 1187H1086 M860 1202H1086 M860 1219H1086',white,.91);
  for(let i=0;i<5;i++)stroke('M0 '+(356+i*10.5)+' H1086','#ddf4ff3a',.87);
  const axes=[[192,405,119,124],[772,471,149,147],[121,644,110,96],[918,626,124,117],[365,501,86,86],[577,505,101,91],[331,733,114,102],[734,753,109,301],[461,1012,88,85]];
  for(const [x,y,a,b] of axes){
    stroke('M'+(x-a)+' '+y+' h'+2*a+' M'+x+' '+(y-min(b,130))+' V'+(y+b),white,.91);
  }
  oval(461,720,22,12,null,white,1.16);
  oval(331,733,41,40,null,white);
  oval(734,874,105,121,null,white);
  stroke('M461 228V1076 M0 539L498 1050 M419 1048L1078 484 M192 405L461 1012L772 471 M121 644L331 733',pink,1.23);
  stroke('M200 339Q460 169 759 369 M192 405Q101 474 80 601 M772 471L899 595',pink,1.35);
  for(const [x,y,t] of [[200,339,2.5],[759,369,.62],[80,601,1.77],[899,595,.82]]){
    at(x,y,t,()=>stroke('M-10 -3 L0 0 L-10 3',pink,1.45));
  }
  ctx.restore()
}
function build(){
  pixelDensity(1);
  const canvas=createCanvas(W*scaleFactor,H*scaleFactor);
  if(document.getElementById('art'))canvas.parent('art');
  canvas.elt.setAttribute('aria-label','蓝粉珠光架子鼓，鼓手俯视角度');
  noLoop();seed=613797;ctx=drawingContext;
  ctx.save();ctx.scale(scaleFactor,scaleFactor);ctx.lineJoin=ctx.lineCap='round';renderKit();ctx.restore();
  master=document.createElement('canvas');master.width=width;master.height=height;master.getContext('2d').drawImage(ctx.canvas,0,0);
  const btn=document.getElementById('guide'),save=document.getElementById('save');
  if(btn){btn.disabled=false;btn.onclick=toggle}
  if(save){save.disabled=false;save.onclick=download}
  showGuides=new URLSearchParams(location.search).has('guides');present();canvas.elt.dataset.ready='1';
}
function present(){
  ctx.drawImage(master,0,0);
  if(showGuides){ctx.save();ctx.scale(scaleFactor,scaleFactor);guides();ctx.restore()}
  const btn=document.getElementById('guide');
  if(btn){btn.textContent=showGuides?'隐藏辅助线':'显示辅助线';btn.setAttribute('aria-pressed',String(showGuides))}
}
function toggle(){if(master){showGuides=!showGuides;present()}}
function download(){if(master)saveCanvas('极光鼓组'+(showGuides?'_制图版':''),'png')}
return {build,toggle,download};
})();
function setup(){DrumPrint.build()}
function keyPressed(){
  if(key==='g'||key==='G')DrumPrint.toggle();
  if(key==='s'||key==='S')DrumPrint.download();
}
