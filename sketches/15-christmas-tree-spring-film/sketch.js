// p5 manages the canvas, transforms, particles, and pixel grain.
// The underlying 2D context supplies gradient fills and elliptical clipping.
const ART_WIDTH = 900;
const ART_HEIGHT = 1200;
const SEED = 128133;
let ctx;

function setup() {
  pixelDensity(1);
  const surface = createCanvas(ART_WIDTH, ART_HEIGHT);
  surface.parent('artwork');
  surface.elt.setAttribute('aria-label', '薄荷绿玻璃圆盘、珊瑚红星星和光轨构成的圣诞树');
  ctx = drawingContext;
  noLoop();
}

function draw() {
  seed = SEED;
  drawAtmosphere();
  rings.forEach(ring => drawOrbit(ring, false));
  discs.forEach(drawDisc);
  haze(332,920,64,41,[[0,'#f3448648'],[1,'#ff9a2000']]);
  haze(589,775,94,55,[[0,'#fb678342'],[1,'#ff9a2000']]);
  haze(600,821,42,39,[[0,'#da80d044'],[1,'#d594e300']]);
  rings.forEach(ring=>drawOrbit(ring,true));
  orb(336,908,26,false);
  orb(566,730,34,false);
  orb(335,567,15,false);
  orb(...orbitalPoint(rings[0],1.22),10.9,true);
  orb(...orbitalPoint(rings[1],2.22),10.3,true);
  orb(...orbitalPoint(rings[2],2.14),6.1,true);
  drawStar(446, 427, 77);
  grain(6);
  window.christmasP5Ready = true;
}

const FULL_TURN = 2*Math.PI;
let seed = 128133;
function sampleRandom() {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
function haze(x,y,rx,ry,stops) {
  push();
  translate(x,y);
  scale(rx,ry);
  const light=ctx.createRadialGradient(0,0,0,0,0,1);
  for(const [position,color] of stops) light.addColorStop(position,color);
  ctx.fillStyle=light;
  ctx.fillRect(-1,-1,2,2);
  pop();
}
function dust(cx,cy,rx,ry,count,color,strength,tilt=0) {
  push();
  translate(cx,cy);
  rotate(tilt);
  noStroke();
  for(let i=0;i<count;i++) {
    const a=sampleRandom()*FULL_TURN;
    const r=Math.sqrt(-Math.log(Math.max(.002,sampleRandom())))*.5;
    const size=.25+sampleRandom()**4*1.45;
    fill('rgba('+color+','+(strength*sampleRandom()**1.7*Math.max(.05,1-r*.4))+')');
    circle(Math.cos(a)*r*rx,Math.sin(a)*r*ry,size*2);
  }
  pop();
}

function backdrop() {
  background('#f3f4f5');
  haze(-65,62,550,1020,[[0,'#4060ee'],[.29,'#6577ef'],[.65,'#9daaf2a3'],[1,'#cdd3fd00']]);
  haze(921,71,551,900,[[0,'#83f2ef'],[.35,'#a2f6efca'],[1,'#83f2ef00']]);
  haze(858,622,599,757,[[0,'#c4edf7'],[.62,'#d6f3f9b3'],[1,'#dcf3f900']]);
  haze(-53,1248,575,396,[[0,'#586af1'],[.37,'#748afaaf'],[1,'#a5baff00']]);
  haze(381,113,361,448,[[0,'#fffbf4db'],[1,'#fffaf400']]);
}

function grain(strength) {
  loadPixels();
  for(let i=0;i<pixels.length;i+=4) {
    const grit=(sampleRandom()+sampleRandom()-1)*strength;
    pixels[i]+=grit;
    pixels[i+1]+=grit;
    pixels[i+2]+=grit;
  }
  updatePixels();
}

function drawAtmosphere() {
  backdrop();
  haze(448,807,386,445,[[0,'#93f7d3a1'],[.66,'#b3e8ff53'],[1,'#90dcff00']]);
  haze(450,996,256,139,[[0,'#52a8d875'],[.61,'#6ec8ee35'],[1,'#80ccff00']]);
  haze(448,398,156,142,[[0,'#ff8f9c45'],[.55,'#ffadb929'],[1,'#ffd3e900']]);
  dust(453,345,74,126,262,'255,250,214',.82,-.18);
  dust(406,1004,202,98,405,'239,255,255',.85,-.24);
  dust(642,851,139,130,329,'223,255,252',.92,-.38);
}

const discs=[
  {x:450,y:902,rx:265,ry:86,angle:.04},
  {x:449,y:777,rx:206,ry:65,angle:.17},
  {x:450,y:679,rx:166,ry:51,angle:-.025},
  {x:449,y:588,rx:123,ry:39,angle:-.105},
  {x:451,y:514,rx:96,ry:35,angle:-.34}
];
const rings=[
  {x:455,y:908,rx:264,ry:81,angle:.255},
  {x:452,y:681,rx:167,ry:43,angle:-.432},
  {x:453,y:524,rx:89,ry:24,angle:.265}
];
function orbitalPoint(ring,t) {
  const x=ring.rx*Math.cos(t);
  const y=ring.ry*Math.sin(t);
  const c=Math.cos(ring.angle);
  const s=Math.sin(ring.angle);
  return [ring.x+x*c-y*s,ring.y+x*s+y*c];
}
function drawOrbit(ring,front) {
  const g=ctx.createLinearGradient(ring.x-ring.rx,ring.y+35,ring.x+ring.rx,ring.y-12);
  g.addColorStop(0,front?'#edffef':'#59dad3');
  g.addColorStop(.41,front?'#fbfffceb':'#62bcc09c');
  g.addColorStop(1,front?'#a5fff2dc':'#4acdd482');
  push();
  ctx.beginPath();
  for(let i=0;i<=130;i++) {
    const t=(front?0:Math.PI)+i*Math.PI/130;
    const [x,y]=orbitalPoint(ring,t);
    if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=g;
  ctx.lineWidth=front?1.4:.78;
  if(front) {ctx.shadowColor='#a2ffecac';ctx.shadowBlur=8;}
  ctx.stroke();
  pop();
}


function drawDisc(d,index) {
  haze(d.x-13,d.y+d.ry*.62,d.rx*1.06,d.ry*.76,
    [[0,'#34a9e969'],[.59,'#7fb1ee3c'],[1,'#9cd6f400']]);
  push();
  translate(d.x,d.y);
  rotate(d.angle);
  const path=new Path2D();
  path.ellipse(0,0,d.rx,d.ry,0,0,FULL_TURN);
  const base=ctx.createLinearGradient(d.rx*.2,-d.ry,-d.rx*.13,d.ry);
  base.addColorStop(0,index<2?'#4776b5e8':'#329b91e6');
  base.addColorStop(.38,index<2?'#128fbbea':'#20b9a1ef');
  base.addColorStop(.71,index<2?'#35b9d7f4':'#3bd6adf4');
  base.addColorStop(1,index<2?'#6fcef1f9':'#7df0c4f4');
  ctx.fillStyle=base;
  ctx.fill(path);
  push();
  ctx.clip(path);
  haze(-d.rx*.99,d.ry*.25,d.rx*.98,d.ry*1.6,
    [[0,'#f2fff4'],[.33,'#a1f9dacc'],[.68,'#61eadc77'],[1,'#78fbeb00']]);
  haze(-d.rx*.26,d.ry*1.08,d.rx*.92,d.ry*.65,
    [[0,'#eaffdeef'],[.35,'#a4f9d694'],[1,'#8effdb00']]);
  haze(d.rx*.32,-d.ry*.43,d.rx*.82,d.ry*.98,
    [[0,'#235485a1'],[.48,'#23768d70'],[1,'#2da6b100']]);
  haze(d.rx*.89,d.ry*.33,d.rx*.58,d.ry*.77,
    [[0,'#92a3fc77'],[1,'#a9bafa00']]);
  haze(-d.rx*.11,-d.ry*.88,d.rx*.71,d.ry*.94,
    [[0,'#b3f9ff65'],[1,'#adffff00']]);
  dust(d.rx*.76,d.ry*.34,d.rx*.46,d.ry*.96,108,'108,255,195',.52);
  pop();
  const edge=ctx.createLinearGradient(-d.rx,d.ry*.7,d.rx,-d.ry*.2);
  edge.addColorStop(0,'#f5fffbe9');
  edge.addColorStop(.27,'#bcfff3d7');
  edge.addColorStop(.62,'#b3fbff84');
  edge.addColorStop(1,'#b5f6fa9e');
  ctx.strokeStyle=edge;
  ctx.lineWidth=1.05;
  ctx.stroke(path);
  if(index<4) {
    ctx.beginPath();
    ctx.ellipse(d.rx*.06,-d.ry*.02,d.rx*.68,d.ry*.71,-.065,.12,3.33);
    ctx.strokeStyle='#bdfffa6a';
    ctx.lineWidth=.7;
    ctx.stroke();
  }
  pop();
}


function orb(x,y,r,green) {
  const rgb=green?'153,255,221':'255,81,118';
  haze(x,y,r*2.5,r*2.5,[[0,'rgba('+rgb+',.74)'],[.32,'rgba('+rgb+',.35)'],[1,'rgba('+rgb+',0)']]);
  const g=ctx.createRadialGradient(x-r*.34,y-r*.43,r*.04,x+r*.17,y+r*.2,r*1.16);
  const colors=green?['#ffffff','#e7ffeb','#85f2db','#42afda']:['#fff8e9','#ffbbad','#ff4c62','#e62962'];
  [.0,.22,.64,1].forEach((at,i)=>g.addColorStop(at,colors[i]));
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.arc(x,y,r,0,FULL_TURN);
  ctx.fill();
  if(r<18) {
    push();
    translate(x-r*.28,y-r*.45);
    rotate(.16);
    ctx.fillStyle='#fffde0d9';
    ctx.beginPath();
    ctx.moveTo(0,-r*.91);
    ctx.quadraticCurveTo(r*.05,-r*.1,r*.66,0);
    ctx.quadraticCurveTo(r*.12,r*.09,0,r*.62);
    ctx.quadraticCurveTo(-r*.1,r*.11,-r*.65,0);
    ctx.quadraticCurveTo(-r*.12,-r*.1,0,-r*.91);
    ctx.fill();
    pop();
  }
}
function drawStar(x,y,r) {
  haze(x,y,r*2.15,r*2.05,[[0,'#ff376473'],[.34,'#ff8cb04a'],[1,'#f9add100']]);
  const nodes=Array.from({length:10},(_,i)=>{
    const angle=-1.33+i*FULL_TURN/10;
    const reach=i%2?r*.43:r*(i===4?1.14:1);
    return [x+Math.cos(angle)*reach,y+Math.sin(angle)*reach];
  });
  const facets=[
    ['#ff902f','#fb463f'],['#ffbcb2','#ff75ad'],
    ['#ff76b2','#d64ba8'],['#dc397f','#b53189'],
    ['#f87673','#bd4d87'],['#ffb686','#ef5b67'],
    ['#ffe9c4','#ffaf88'],['#fff5d9','#ffad88'],
    ['#ff9e82','#ffc0a1'],['#ff775c','#ff4049']
  ];
  nodes.forEach((p,i)=>{
    const next=nodes[(i+1)%nodes.length];
    const paint=ctx.createLinearGradient(x,y,p[0],p[1]);
    paint.addColorStop(0,facets[i][0]);
    paint.addColorStop(1,facets[i][1]);
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(...p);
    ctx.lineTo(...next);
    ctx.closePath();
    ctx.fillStyle=paint;
    ctx.fill();
  });
}
