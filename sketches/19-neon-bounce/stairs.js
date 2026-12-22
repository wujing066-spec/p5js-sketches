// 复用《向光的楼梯》的绘制逻辑，在画布上生成一次背景。
function buildStairs(){
// The stair profiles are measured from the top landing toward the viewer.
const W=900,H=1200;
const center=450;
const profiles=[
  [348,305,566,2],[359,299,573,3],[373,293,579,3],
  [389,286,585,3],[405,279,593,4],[425,272,600,5],
  [445,264,608,5],[467,200,692,7],[504,187,712,8],
  [544,169,734,9],[593,139,756,10],[650,108,782,11],
  [716,73,815,13],[799,30,860,14],[895,-11,918,22],
  [1006,-57,976,40],[1158,-107,1048,25],[1301,-169,1120,26]
];
let ctx;



function pathFor(points) {
  const shape=new Path2D();
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
  shape.closePath();
  return shape;
}

function gradient(x0,y0,x1,y1,stops) {
  const ramp=ctx.createLinearGradient(x0,y0,x1,y1);
  stops.forEach(([position,color])=>ramp.addColorStop(position,color));
  return ramp;
}

function wash(x,y,rx,ry,stops) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(rx,ry);
  const ramp=ctx.createRadialGradient(0,0,0,0,0,1);
  stops.forEach(([position,color])=>ramp.addColorStop(position,color));
  ctx.fillStyle=ramp;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

function paint(shape,ink) {
  ctx.fillStyle=ink;
  ctx.fill(shape);
}

function symmetricPolygon(half) {
  return [...half,...half.slice().reverse().map(([x,y])=>[W-x,y])];
}

const openingPoints=symmetricPolygon([[267,-10],[302,183],[327,309],[307,350]]);
const wallPoints=[[0,0],[267,0],[302,183],[327,309],[316,350],[302,388],[288,425],[281,445],[266,469],[248,477],[181,554],
  [104,723],[26,897],[-32,1062],[0,1200]];
const bevelPoints=[[215,0],[267,0],[302,183],[327,309],[313,353],[293,292],[254,117]];

function drawHalfWall() {
  const wall=pathFor(wallPoints);
  paint(wall,gradient(0,530,354,443,[[0,'#101010'],[.41,'#282828'],[.76,'#515151'],[1,'#898989']]));
  ctx.save();
  ctx.clip(wall);
  paint(pathFor(bevelPoints),gradient(210,7,328,361,[[0,'#888888'],[.52,'#a6a6a6'],[1,'#d1d1d1']]));
  wash(312,282,272,540,[[0,'#ffffff92'],[.36,'#ffffff3f'],[1,'#ffffff00']]);
  wash(31,674,179,411,[[0,'#000000c3'],[1,'#00000000']]);
  ctx.restore();
}

function drawArchitecture() {
  background(15);
  const sky=pathFor(openingPoints);
  paint(sky,gradient(center,-18,center,331,[
    [0,'#626262'],[.37,'#b3b3b3'],[.77,'#eeeeee'],[1,'#ffffff']
  ]));
  ctx.save();
  ctx.clip(sky);
  wash(center,266,185,335,[[0,'#ffffff'],[.37,'#ffffff66'],[1,'#ffffff00']]);
  ctx.restore();
  drawHalfWall();
  ctx.save();
  ctx.translate(W,0);
  ctx.scale(-1,1);
  drawHalfWall();
  ctx.restore();


  wash(center,327,132,72,[[0,'#ffffff39'],[1,'#ffffff00']]);
}

function stoneDetail(index,y,endY,left,right) {
  if(index<6)return;
  const span=endY-y;
  const width=right-left;
  ctx.lineWidth=.7;
  for(let i=0;i<index+3;i++) {
    const sx=left+random(.04,.93)*width;
    const sy=y+random(.21,.81)*span;
    const run=random(5,51)*Math.min(1,span/58);
    const bend=random(-6,6)*Math.min(1,span/50);
    ctx.beginPath();
    ctx.moveTo(sx,sy);
    ctx.bezierCurveTo(sx+run*.35,sy-bend,sx+run*.69,sy+bend,sx+run,sy+bend*.25);
    ctx.strokeStyle=i%3===0?'#fafafa25':'#0000002e';
    ctx.stroke();
  }
  if(index===12||index===14||index===16) {
    const join=left+width*(index===14?.25:.30);
    ctx.beginPath();
    ctx.moveTo(join,y+1.5);
    ctx.lineTo(join+.6,endY-1.1);
    ctx.strokeStyle='#0c0c0c72';
    ctx.lineWidth=1.2;
    ctx.stroke();
    ctx.translate(1.4,0);
    ctx.strokeStyle='#f9f9f928';
    ctx.lineWidth=.63;
    ctx.stroke();
    ctx.translate(-1.4,0);
  }
}

function paintStair(index) {
  const [y,sourceL,sourceR,depth]=profiles[index];
  const [endY,followingL,followingR]=profiles[index+1];
  const half=(sourceR-sourceL)*.5;
  const nextHalf=(followingR-followingL)*.5;
  const spread=half+(nextHalf-half)*.42;
  const edgeY=y+depth;
  const xL=center-half,xR=center+half;
  const extendedLeft=center-spread,extendedRight=center+spread;
  const bevel=Math.min(4.4,1.2+index*.23);
  const riserTop=edgeY+bevel;
  const span=endY-riserTop;
  const lightY=1-index/17;
  const tread=pathFor([[xL,y],[xR,y],[extendedRight,edgeY],[extendedLeft,edgeY]]);
  const lip=pathFor([[extendedLeft,edgeY],[extendedRight,edgeY],[extendedRight-.5,riserTop],[extendedLeft+.5,riserTop]]);
  const riser=pathFor([[extendedLeft+.5,riserTop],[extendedRight-.5,riserTop],[extendedRight+.14,endY+.45],[extendedLeft-.14,endY+.45]]);
  const light=Math.round(148+74*lightY);
  const dark=Math.round(24+76*lightY);
  const bounce=Math.round(55+82*lightY);
  const bottom=Math.round(25+73*lightY);
  const grey=(n)=>'rgb('+n+','+n+','+n+')';
  paint(tread,gradient(0,y,0,edgeY,[
    [0,grey(light-64)],[.26,grey(light-43)],[.76,grey(light-13)],[1,grey(light+9)]
  ]));
  ctx.save();
  ctx.clip(tread);
  wash(center,y+depth*.50,spread*.86,Math.max(4,depth*1.2),[[0,'#ffffff22'],[1,'#ffffff00']]);
  if(depth>=10) {
    ctx.beginPath();
    ctx.moveTo(xL+3,y+1.8);
    ctx.lineTo(xR-3,y+1.8);
    ctx.strokeStyle='#0909097d';
    ctx.lineWidth=1.15;
    ctx.stroke();
    stoneDetail(index,y,edgeY,xL,xR);
  }
  ctx.restore();

  paint(lip,gradient(0,edgeY,0,riserTop,[
    [0,grey(light+14)],[.19,grey(light+5)],[.55,grey(light-27)],[1,grey(light-58)]
  ]));
  paint(riser,gradient(0,riserTop,0,endY,[
    [0,grey(dark-9)],[.11,grey(dark)],[.34,grey(bounce-9)],[.67,grey(bounce)],
    [.93,grey(bottom+15)],[1,grey(bottom)]
  ]));

  ctx.save();
  ctx.clip(riser);
  const width=xR-xL;
  wash(center,riserTop+span*.45,width*.68,span*1.45,[[0,'#ffffff24'],[.49,'#ffffff10'],[1,'#ffffff00']]);
  wash(extendedLeft,endY,width*.31,span*1.9,[[0,'#000000a1'],[1,'#00000000']]);
  wash(extendedRight,endY,width*.31,span*1.9,[[0,'#000000a1'],[1,'#00000000']]);
  stoneDetail(index,riserTop,endY,extendedLeft,extendedRight);
  ctx.restore();

  const glint=gradient(extendedLeft,edgeY,extendedRight,edgeY,[
    [0,'#eaeaea60'],[.25,'#f9f9f9b5'],[.5,'#ffffffea'],[.75,'#f9f9f9b5'],[1,'#eaeaea60']
  ]);
  ctx.beginPath();
  ctx.moveTo(extendedLeft,edgeY);
  ctx.lineTo(extendedRight,edgeY);
  ctx.lineWidth=.65+index*.066;
  ctx.strokeStyle=glint;
  ctx.stroke();
}

function finishExposure() {
  // A localized screen-like bloom spills from the source into both wall edges.
  wash(center,316,300,245,[[0,'#ffffff66'],[.23,'#ffffff37'],[.58,'#ffffff0e'],[1,'#ffffff00']]);
  wash(center,354,150,84,[[0,'#ffffff61'],[.46,'#ffffff29'],[1,'#ffffff00']]);
  ctx.save();
  ctx.globalCompositeOperation='multiply';
  const vignette=ctx.createRadialGradient(center,545,230,center,545,710);
  vignette.addColorStop(0,'#ffffff');
  vignette.addColorStop(.69,'#bfbfbf');
  vignette.addColorStop(1,'#696969');
  ctx.fillStyle=vignette;
  ctx.fillRect(0,0,W,H);
  ctx.restore();
}

function emulatePrint() {
  noiseSeed(4146);
  randomSeed(71515);
  const tile=7;
  const cols=Math.ceil(W/tile)+1;
  const rows=Math.ceil(H/tile)+1;
  const uneven=new Float32Array(cols*rows);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++) {
    uneven[row*cols+col]=(noise(col*.12,row*.12)-.5)*22+
      (noise(3+col*.43,row*.36)-.5)*5.5;
  }
  loadPixels();
  for(let y=0;y<H;y++) {
    const row=Math.floor(y/tile),v=(y%tile)/tile;
    for(let x=0;x<W/2;x++) {
      const col=Math.floor(x/tile),u=(x%tile)/tile;
      const at=4*(y*W+x);
      const pos=row*cols+col;
      const above=uneven[pos]*(1-u)+uneven[pos+1]*u;
      const below=uneven[pos+cols]*(1-u)+uneven[pos+cols+1]*u;
      const mottling=above*(1-v)+below*v;
      const value=pixels[at];
      const amplitude=22+13*Math.sin(Math.PI*value/255);
      const grit=(random()+random()-1)*amplitude;
      const ink=value+mottling+grit;
      const opposite=4*(y*W+(W-1-x));
      pixels[at]=pixels[at+1]=pixels[at+2]=ink;
      pixels[opposite]=pixels[opposite+1]=pixels[opposite+2]=ink;
    }
  }
  updatePixels();
}

function renderStairs() {
  randomSeed(8217);
  drawArchitecture();
  for(let i=0;i<profiles.length-1;i++) paintStair(i);
  finishExposure();
  emulatePrint();

}



ctx=drawingContext;
ctx.save();renderStairs();ctx.restore();
const layer=document.createElement("canvas");layer.width=W;layer.height=H;
layer.getContext("2d").drawImage(ctx.canvas,0,0);
return layer;
}
