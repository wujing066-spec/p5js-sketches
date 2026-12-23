/* p5.js 主画布和印刷分层。 */
const lengthSec=20, pw=Math.round(PW*RES), ph=Math.round(PH*RES);
function paperLayer(w=pw,h=ph){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:true});
}
const desk=paperLayer(),mech=paperLayer(),tiny=paperLayer(Math.ceil(405*RES),Math.ceil(405*RES));
const mattes=new Map();
function compose(layer,x,y,drawInk,key){
  const old=g;
  g=layer;g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.save();g.lineJoin=g.lineCap='round';g.scale(RES,RES);g.translate(-x,-y);
  drawInk();g.restore();g=old;
  const c=layer.canvas,dx=x*RES,dy=y*RES;
  g.save();g.resetTransform();
  if(key>.09){
    if(!mattes.has(c))mattes.set(c,paperLayer(c.width,c.height));
    const m=mattes.get(c);
    m.globalCompositeOperation='copy';m.drawImage(c,0,0);
    m.globalCompositeOperation='source-in';m.fillStyle='#000';m.fillRect(0,0,c.width,c.height);
    const size=key*RES;
    for(let i=0;i<8;i++)g.drawImage(m.canvas,dx+size*Math.cos(i*Math.PI/4),dy+size*Math.sin(i*Math.PI/4));
  }
  g.drawImage(c,dx,dy);g.restore();
}
let develop;
function frameAt(t){
  t=Math.max(0,Math.min(lengthSec,t));
  const hand=handAt(t),level=ease(825,1080,hand[1]);
  g=desk;g.save();g.scale(RES,RES);g.lineJoin=g.lineCap='round';
  g.fillStyle=ramp([0,0,0,PH],[[0,0],[.46,0],[.52,.08],[.62,.212],[.72,.446],[.805,.8],[.92,.984],[1,1]]);
  g.fillRect(0,0,PW,PH);
  if(level>0)bloom(374,hand[1]-204,658,211,0,0,.65*level);
  const people=[0,1,2,3].map(id=>traveler(t,id)).sort((a,b)=>a.k-b.k);
  function paint(p){
    const key=1.15+3.3*Math.max(1-ease(5.91,6.37,t),ease(530,885,p.y));
    compose(tiny,Math.round((p.x-202)*RES)/RES,Math.round((p.y-202)*RES)/RES,p.paint,key);
  }
  for(const p of people)if(p.behind)paint(p);
  const halo=3.45*Math.max(level,1-ease(5.6,6.19,t));
  if(halo>.09)compose(mech,0,0,()=>placeHand(hand),halo);
  else placeHand(hand);
  for(let i=0;i<4;i++){
    const v=1-ease(leave[i]-.015,leave[i]+.116,t);
    if(v>0){
      const [x,y,k]=footAt(t,i);
      g.save();g.globalAlpha=v;bloom(x+3,y,33*k,6*k,0,.98,.87);disc(x,y,19*k,2.2,0,.95);g.restore();
    }
  }
  for(const p of people)if(!p.behind)paint(p);
  g.restore();develop(desk,drawingContext);
}
function setup(){
  pixelDensity(1);const canvas=createCanvas(pw,ph);canvas.parent('stage');
  noLoop();
  develop=screenPrint(pw,ph,7916737);
  frameAt(0);
  window.film={frameAt,duration:lengthSec};
  if(typeof player==='function')player();
}
