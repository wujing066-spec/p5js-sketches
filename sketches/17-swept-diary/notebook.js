/* 3∶4 / 纯 p5.js 绘制，逻辑尺寸 1200×1600。画布以两倍尺寸输出。 */
const RES = 2, W = 1200, H = 1600;
const spine=104, right=1080, topY=141, bottomY=1451, margin=271;
const firstRule=297, spacing=63.5;
const entry = [
  "5月16日　星期五　雨",
  "　　今天放学，雨下得好大。",
  "　　我看见一只小蜗牛在过",
  "马路，就蹲下来给它打伞。",
  "　　妈妈走了好远才发现我",
  "没跟上。",
  "　　她叫我快一点。",
  "　　我也想快一点呀，可是",
  "我的伞要跟着小蜗牛走。",
  "　　后来，妈妈也蹲下来了。"
];
let c;
function buildNotebook(){
  const sheet=document.createElement('canvas');
  sheet.width=W*RES;sheet.height=H*RES;
  randomSeed(540516);
  noiseSeed(516);
  c=sheet.getContext('2d');
  c.save();c.scale(RES,RES);
  desk(); notebook(); writing(); doodle();
  c.restore();
  paperGrain();
  return sheet;
}
function fillRect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function grad(x0,y0,x1,y1,stops){
  const g=c.createLinearGradient(x0,y0,x1,y1);
  for(const [u,k] of stops)g.addColorStop(u,k);
  return g;
}
function strokePath(pts,col,w=1){
  c.beginPath();c.moveTo(...pts[0]);
  for(const pt of pts.slice(1))c.lineTo(...pt);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
// 页边线使用画面右侧同一高度的桌面蓝，随桌面一起由浅变深。
function deskPaint(dx=0){
  const base=grad(dx,0,250+dx,H,[[0,'#2785c4'],[.36,'#1678be'],[.78,'#146abc'],[1,'#115fb3']]);
  const reflect=c.createRadialGradient(660+dx,80,80,660+dx,80,1260);
  reflect.addColorStop(0,'rgba(116,195,227,.10)');reflect.addColorStop(1,'rgba(39,90,151,0)');
  return [base,reflect];
}
function desk(){
  for(const paint of deskPaint())fillRect(0,0,W,H,paint);
}
function pageShape(dx=0,dy=0,foot=0){
  c.beginPath();c.moveTo(-20,topY+dy);
  c.lineTo(spine-7,topY+dy-.5);
  c.quadraticCurveTo(spine,topY+dy+.9,spine+8,topY+dy-.2);
  c.lineTo(right+dx-2,topY+dy+1.7);
  c.quadraticCurveTo(right+dx,topY+dy+2,right+dx,topY+dy+4);
  c.bezierCurveTo(right+dx-.5,topY+440,right+dx-3,bottomY-302,right+dx-7,bottomY+foot-5);
  c.quadraticCurveTo(right+dx-7,bottomY+foot,right+dx-10,bottomY+foot);
  c.lineTo(spine+31,bottomY+1.5+foot);
  c.quadraticCurveTo(spine+9,bottomY+1.5+foot,spine,bottomY-3+foot);
  c.quadraticCurveTo(spine-8,bottomY+1+foot,spine-16,bottomY+foot);
  c.lineTo(-20,bottomY+foot);c.closePath();
}
function notebook(){
  c.save();
  for(const [blur,dx,dy,a] of [[32,8,3,.22],[14,4,-2,.27],[4,2,0,.35]]) {
    c.shadowBlur=blur*RES;c.shadowOffsetX=RES*dx;c.shadowOffsetY=RES*dy;
    c.shadowColor='rgba(12,33,56,'+a+')';
    pageShape(19,1,2);c.fillStyle='#55594e';c.fill();
  }
  c.restore();
  // 叠页之间的暗缝、浅色切口和封底。
  const tones=['#615d51','#aea99b','#f2eede','#86837c','#d4d0bf','#fffdeb','#989489','#64645c','#d1cdbb','#f8f6e9','#a29d8a','#888379','#f9f5e8','#c9c5b6','#e9e4d5','#817f74','#706d64'];
  for(let i=0;i<tones.length;i++) {
    pageShape(18.5-1.06*i,random(-.8,1.4),random(.1,1.6));c.fillStyle=tones[i];c.fill();
  }
  c.save();
  pageShape();c.clip();
  fillRect(-1,topY-4,W,bottomY-topY+10,grad(68,180,1040,1090,
    [[0,'#f5f1e5'],[.23,'#f6f2e7'],[.74,'#f3efe3'],[1,'#f0ecdf']]));
  // 摊开后凹下的书沟和左页翻起的微光。
  fillRect(spine-114,0,284,H,grad(spine-114,0,spine+170,0,[
    [0,'#f5f1e500'],[.12,'#9887640b'],[.23,'#8c7c5325'],[.30,'#776a4743'],
    [.35,'#7265423f'],[.381,'#766a4a36'],[.396,'#7465443e'],[.405,'#87795b28'],
    [.43,'#fffce965'],[.47,'#fffef7a1'],[.57,'#fffff658'],[.82,'#fffef211'],[1,'#fff9e900']]));
  const yAt=(y,x)=>y+1.5*x/right+Math.exp(-(((x-spine)/23)**2))*3.1-1.4*Math.exp(-(((x-spine+37)/37)**2));
  for(let i=0;i<19;i++) {
    const y=firstRule+i*spacing+random(-.65,.65);
    const pts=[];
    for(let x=-3;x<=1110;x+=4){
      const v=yAt(y,x)+.64*(noise(x*.008,i)-.5)+random(-.08,.08);
      pts.push([x,v]);
    }
    strokePath(pts,'rgba(81,81,74,.11)',2.05);
    strokePath(pts,'rgba(78,79,73,'+random(.46,.56)+')',random(.94,1.24));
  }
  const vl=[];
  for(let y=topY-5;y<=bottomY+5;y+=5)vl.push([margin-(y-topY)*.0028+random(-.095,.095),y]);
  for(const paint of deskPaint(margin-1150))strokePath(vl,paint,2.25);
  fillRect(right-14,topY,16,bottomY-topY,grad(right-14,0,right+2,0,
    [[0,'#bbb59f00'],[.46,'#cfcab720'],[.74,'#847f6650'],[1,'#3834269c']]));
  // 纸浆细丝与纤维的小点，避免重复贴图。
  c.lineCap='round';
  for(let n=0;n<26500;n++) {
    const x=random(right),y=random(topY,bottomY);
    const a=random(TWO_PI),s=pow(random(),3)*4.1+.3;
    strokePath([[x,y],[x+s*cos(a),y+s*sin(a)]],
      random()<.7?'rgba(108,88,66,'+random(.026,.18)+')':'rgba(255,255,251,.45)',random(.24,.91));
  }
  for(let i=0;i<1700;i++){
    c.fillStyle='rgba(86,66,41,'+random(.04,.31)+')';
    c.beginPath();c.ellipse(random(right),random(topY,bottomY),random(.23,1.08),random(.2,.6),random(PI),0,TWO_PI);c.fill();
  }
  c.restore();
  strokePath([[-1,topY-.25],[100,topY-.7],[1077,topY+1]],'rgba(255,255,239,.53)',.8);
}
// 同一张纸上的铅笔粉、纸纤维、桌面细纹共享颗粒，按底色深浅调节。
function paperGrain(){
  const width=c.canvas.width,height=c.canvas.height;
  const img=c.getImageData(0,0,width,height),q=img.data;
  let seed=9125941;
  function rand(){
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
    return (seed>>>0)/4294967296;
  }
  const cols=width/2;
  const broad=new Float32Array(cols),fine=new Float32Array(width);
  for(let y=0,i=0;y<height;y++){
    if(!(y%2))for(let k=0;k<cols;k++)broad[k]=(rand()+rand()-1);
    for(let x=0;x<width;x++,i+=4){
      const page=q[i+2]<q[i]+8;
      const mark=page?Math.max(0,Math.min(1,(209-q[i])/104)):0;
      const a=rand()+rand()+rand()-1.5;
      const b=broad[x>>1];
      fine[x]=.22*fine[x]+a;
      const grain=(.86*fine[x]+.68*b)*(page?6.8+mark*23:5.2);
      const temp=(rand()-.5)*2.3;
      q[i]+=grain+temp;
      q[i+1]+=grain;
      q[i+2]+=grain-temp;
    }
  }
  c.putImageData(img,0,0);
}


// 沿每一笔走一遍柔软的铅芯，再加几道松散的细纹。
const lead=[49,47,47],red=[198,62,49],blue=[69,124,165];
function pencil(points,w=2.7,col=lead,opacity=.76,waver=.4) {
  const path=[points[0]], phase=random(50);
  let length=0;
  for(let k=1;k<points.length;k++){
    const [x0,y0]=points[k-1],[x1,y1]=points[k];
    const d=Math.hypot(x1-x0,y1-y0), n=Math.max(1,Math.ceil(d/2));
    for(let i=1;i<=n;i++){
      const f=i/n;
      length+=d/n;
      const u=phase+length*.16;
      const pp=(.79*sin(u)+.45*sin(u*1.86)+random(-.31,.31))*waver;
      const bend=Math.sin(Math.PI*f)*Math.sin(phase+1.26*k)*.045;
      path.push([lerp(x0,x1,f)+pp*.68-(y1-y0)*bend,
        lerp(y0,y1,f)+(.82*cos(u*.88)+random(-.24,.24))*waver+(x1-x0)*bend]);
    }
  }
  const tint=a=>'rgba('+col.join(',')+','+a+')';
  c.lineCap='round';c.lineJoin='round';
  strokePath(path,tint(.29*opacity),w*1.17);
  strokePath(path,tint(.55*opacity),w*.86);
  for(let i=0;i<6;i++){
    const offx=random(-.45,.45)*w,offy=random(-.39,.39)*w;
    const walk=path.map(([x,y],j)=>{
      const jolt=.25*cos(phase+j*.48);
      return [x+offx+jolt+random(-.14,.14),y+offy+jolt*.61+random(-.16,.16)];
    });
    strokePath(walk,tint(opacity*random(.15,.44)),w*random(.13,.32));
  }
}
function writing(){
  const letters=pencilAlphabet();
  function writeChar(ch,x,y,sz,slant,pressure){
    const strokes=letters[ch];
    const crowded=strokes?.length>=10;
    const weight=random(2.42,3.04)*(crowded ? .86 : 1)*pressure;
    c.save();c.translate(x,y);c.rotate(slant);
    c.transform(random(.92,1.09),random(-.056,.05),random(-.095,.075),random(.94,1.08),0,0);
    if(strokes) {
      const wobble=random(.68,1.31)*(crowded ? .75 : 1);
      for(const stroke of strokes){
        const dx=randomGaussian(0,.65)*wobble,dy=randomGaussian(0,.74)*wobble;
        const path=stroke.map(([px,py])=>[(px-50)*sz*.01+dx+random(-1,1)*wobble,
          (py-50)*sz*.01+dy+random(-1.1,1.1)*wobble]);
        const opacity=random(.61,.95);
        pencil(path,weight*random(.83,1.16),lead,opacity,.59);
        if(random()<.10) {
          const copy=path.map(([a,b])=>[a+random(-.6,1),b+random(-.9,1.3)]);
          pencil(copy,weight*.68,lead,.48,.4);
        }
      }
    } else {
      // 改写日记后，没有自定义笔画的新字使用浏览器上的楷体。
      c.fillStyle='#56524e';c.font=sz+'px KaiTi, STKaiti, serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,0);
    }
    c.restore();
  }
  const start=margin+21;
  for(const [i,row] of entry.entries()) {
    let x=start+random(-3,7);
    const rowY=i===0?firstRule-40:firstRule+(i-.46)*spacing;
    const wave=random(TWO_PI), tilt=random(-.055,.055);
    for(const [j,ch] of [...row].entries()) {
      if(ch==='　'){x+=i===0?70:56;continue;}
      const punct='。，'.includes(ch),num='516'.includes(ch);
      const step=(punct?33:num?36:(i===0?62:60.5))+random(-2.3,2.3);
      const sz=(i===0?55:52.7)*(num ? .92 : 1)*random(.87,1.10);
      const shift=3.35*sin(wave+j*.78)+random(-3.75,3.75);
      const turn=random(-.154,.153)+tilt;
      // 用独立透明画布保存每次落笔，让字从纸面上脱开时仍是原来的手写字。
      const ctx=c, tile=document.createElement('canvas');
      tile.width=tile.height=96*RES;
      c=tile.getContext('2d');c.scale(RES,RES);
      const offsetX=punct?-10:0, offsetY=punct?10:0;
      writeChar(ch,48-offsetX,48-offsetY,sz,turn,random(.94,1.06));
      c=ctx;
      lettersOnPage.push({tile,ch,row:i,pass:i<3?0:i<6?1:2,
        x:x+step/2+(punct?4:0)+offsetX,y:rowY+shift+offsetY,
        r:punct?10:ch==='1'?16:sz*.457});
      x+=step;
    }
  }
}
// 页面下方的小画。用许多条来回涂的短线画出彩铅痕迹。
function doodle() {
  randomSeed(4589);
  c.save();c.translate(14,-6);
  function draw(arr,w=2.4,col=lead,a=.77,shake=.72){
    const pts=[];
    for(let i=0;i<arr.length;i+=2)pts.push([arr[i],arr[i+1]]);
    pencil(pts,w,col,a,shake);
  }
  function oval(x,y,rx,ry,w=2.2,col=lead,a=.82){
    const p=[];
    for(let i=0;i<=36;i++){
      const t=TWO_PI*i/36;
      p.push(x+cos(t)*rx+sin(t*3)*rx*.04,y+sin(t)*ry+cos(t*2)*ry*.03);
    }
    draw(p,w,col,a,.52);
  }
  // 斜斜的伞把，压在伞面下面。
  draw([651,977,651,954,655,947,661,949,665,959,660,976],2.75);
  draw([640,1055,630,1105,619,1171,613,1207,609,1219,599,1227,588,1224,582,1219,580,1206],3.7);
  draw([649,1055,637,1116,625,1181,619,1216,612,1227,602,1234,590,1234,580,1226,575,1211,578,1205],2.17);
  const peaks=[[444,1080,483,1006,535,976,615,961,657,963,588,990,554,1053,539,1085,502,1069,472,1068,445,1083],
    [653,962,722,1006,746,1067,746,1118,716,1093,681,1087,641,1099,641,1066,645,1015,653,962]];
  for(const panel of peaks){
    c.save();c.beginPath();c.moveTo(panel[0],panel[1]);
    for(let i=2;i<panel.length;i+=2)c.lineTo(panel[i],panel[i+1]);
    c.closePath();c.clip();
    for(let j=0;j<280;j++){
      const x=random(439,808),y=random(946,1118);
      const span=random(10,86);
      draw([x,y,x-span*.51,y+span*.42,x-span,y+span],random(1.6,4.5),red,random(.12,.43),.85);
    }
    c.restore();
  }
  draw([443,1084,454,1059,474,1032,494,1012,518,992,549,977,580,966,622,961,653,963,680,967,719,981,757,1003,787,1028,816,1066,834,1109,841,1148],3.3,lead,.82,1.13);
  draw([445,1083,468,1071,489,1069,507,1072,523,1076,539,1087,558,1073,581,1069,603,1070,627,1084,641,1098,663,1088,686,1086,712,1092,726,1101,747,1119,766,1112,787,1111,807,1117,826,1131,840,1149],2.9);
  draw([539,1087,546,1056,560,1027,576,1006,599,987,623,975,653,964],2.6);
  draw([640,1098,641,1068,644,1031,648,994,655,964],2.4);
  draw([747,1118,741,1074,732,1043,717,1018,699,997,675,976,654,963],2.6);
  // 蜗牛的眼睛和表情。
  draw([651,1224,641,1209,632,1195],2.7);
  draw([672,1222,676,1206,682,1198],2.8);
  oval(629,1190,7.5,7);oval(685,1192,7,7.7);
  oval(628,1191,2.4,2.2,3);oval(683,1192,2.1,2.3,3);
  draw([707,1267,689,1255,683,1235,677,1225,662,1219,647,1224,639,1236,638,1253,644,1272,650,1283,667,1290,714,1292,763,1293,796,1291,829,1286,846,1275,820,1277,798,1266],2.9);
  draw([648,1244,653,1251,662,1252,669,1246],2.2);
  // 壳与里面没有画圆的螺旋。
  draw([701,1272,695,1255,696,1233,702,1212,712,1196,728,1184,748,1180,768,1184,787,1195,799,1216,806,1241,803,1265,791,1276,769,1275,747,1278,716,1275,701,1272],3.3);
  draw([788,1273,793,1254,790,1233,783,1217,766,1206,751,1201,736,1204,724,1212,716,1226,714,1243,722,1256,738,1263,752,1260,765,1253,768,1241,764,1232,756,1226,745,1226,739,1233,741,1241,746,1243],2.95);
  for(let i=0;i<14;i++){
    const x=random(597,853),y=random(1299,1317);
    draw([x,y,x+random(12,69),y+random(-2,2)],random(1.4,3.1),blue,random(.32,.68));
  }
  for(const [x,y] of [[382,1002],[446,965],[533,946],[418,1087],[389,1173],[476,1145],[540,1173],[533,1243],[434,1252],[804,956],[878,998],[954,1009],[889,1085],[936,1145],[866,1198],[918,1262],[505,1281],[354,1110],[845,1030],[783,996],[954,1075]]){
    const k=random(14,32);
    draw([x,y,x-k*.4,y+k*.55,x-k*.77,y+k],random(2.0,3.4),blue,random(.56,.85));
    if(random()<.27)draw([x-3,y+3,x-k*.69-4,y+k],1.5,blue,.52);
  }
  c.restore();
}
