// Re-render each mirror as two separate p5 materials, so glass and silver can fall independently.
let shX=0,shY=0,bareMode=false;
const TC=218,TY=212,SPW=436,SPH=680;
const plates=[];
function setup(){
  pixelDensity(1);
  canvasRef=createCanvas(SPW*S,SPH*S);
  noLoop();
  atlas=makeFaces(PLAN);
  tables=INKS.map(makeRamp);
  relief=createGraphics(width,height);
  glass=createGraphics(width,height);
  fog=createGraphics(width/2,height/2);
  for(const g of [relief,glass,fog])g.pixelDensity(1);
  randomSeed(keyLight);
  const mirrors=PLAN.map(([type,rx,ry,x,y,deg,length,kind,tint,size],id)=>{
    const rot=deg*pi/180, a=rx*size,b=ry*size,k=lo(1.1, (a+b)/224);
    return {id,type,rx,ry,x,y,rot,a,b,k,length,kind,tint,co:cs(rot),si:sn(rot),
      phase:random(TWO_PI),slope:random(-0.47,0.47),bias:random(-.14,.14)};
  });
  for(const original of mirrors){
    const m={...original,x:TC,y:TY};
    shX=original.x-TC;shY=original.y-TY;
    relief.background(0);relief.push();relief.scale(S);sculpt(m);relief.pop();relief.loadPixels();
    glass.background(0);
    glass.loadPixels();
    silver();
    const metal=glass.pixels.slice();
    const r=lo(TC,Math.ceil(hi(m.a,m.b)+65)), high=Math.ceil(m.b+m.length+44+r);
    const item={...original,r,high,fractures:crystal(original)};
    for(const bare of [false,true]){
      bareMode=bare;
      if(bare) {glass.loadPixels();glass.pixels.set(metal);}
      else lens(m);
      glass.updatePixels();
      glass.push();
      glass.scale(S);
      glass.blendMode(ADD);
      randomSeed(1234+original.id*125);gleam(m);
      glass.pop();finishPrint();
      let cv=document.createElement('canvas');cv.width=r*4;cv.height=high*2;
      const g=cv.getContext('2d');
      g.drawImage(canvasRef.elt,(TC-r)*2,(TY-r)*2,cv.width,cv.height,0,0,cv.width,cv.height);
      if(bare){
        g.translate(2*r,2*r);g.rotate(m.rot);g.globalCompositeOperation='destination-out';
        g.beginPath();g.ellipse(0,0,2*m.a-1,2*m.b-1,0,0,TWO_PI);g.fill();
        item.empty=cv;
      }else item.full=cv;
    }
    plates.push(item);
  }
  canvasRef.elt.remove();
  startPrism();
}
function hashRand(seed){
  let val=(seed*77771+189231)|0;
  return function(){val=(Math.imul(val,1664525)+1013904223)>>>0;return val/4294967296;};
}
function sparkle(c,x,y,R,tint='163,223,255',strength=1,theta=-.62){
  if(R<.05)return;
  c.save();c.translate(x,y);c.rotate(theta);c.globalCompositeOperation='lighter';
  c.globalAlpha*=lo(1,strength);
  const halo=c.createRadialGradient(0,0,.001,0,0,R*.85);
  for(const [p,a] of [[0,.94],[.08,.54],[.24,.17],[.6,.044],[1,0]])halo.addColorStop(p,'rgba('+tint+','+a+')');
  c.fillStyle=halo;c.fillRect(-R,-R,2*R,2*R);
  for(let j=0;j<4;j++){
    const len=R*(j%2?.77:1.3),w=R*.048+.37;
    const fill=c.createLinearGradient(0,0,len,0);
    fill.addColorStop(0,'#fff');fill.addColorStop(.14,'#fffdf0');fill.addColorStop(1,'rgba('+tint+',0)');
    c.fillStyle=fill;c.beginPath();c.moveTo(0,-w);c.quadraticCurveTo(w,-w*.12,len,0);c.quadraticCurveTo(w,w*.15,0,w);c.closePath();c.fill();c.rotate(pi/2);
  }
  c.restore();
}
function glassPath(c,m) {c.beginPath();c.ellipse(0,0,m.a,m.b,m.rot,0,2*pi);}
function paintMirror(c,m,empty){
  c.drawImage(empty?m.empty:m.full,-m.r,-m.r,2*m.r,m.high);
}
