let stairsLayer, ctx, surface;
const W=900,H=1200,fs=textSizePx;
const typeface='490 '+fs+'px "Noto Sans SC","Microsoft YaHei",sans-serif';

function setup() {
  pixelDensity(1);
  surface=createCanvas(W,H);
  surface.parent('stage');
  stairsLayer=buildStairs();
  ctx=drawingContext;
  noLoop();
  for (const ball of letters) {
    ball.bright=makeSprite(ball.hue,false);
    ball.deep=makeSprite(ball.hue,true);
  }
  attachTimeline(12.60,20.4,paint,buildSound);
}
function colorAt(hue,light=55,alpha=1,saturation=100) {
  return 'hsla('+hue+','+saturation+'%,'+light+'%,'+alpha+')';
}
function soft(c,x,y,rx,ry,color,alpha=1){
  c.save();
  c.translate(x,y);
  c.scale(rx,ry);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);
  grad.addColorStop(.22,color.replace(/,[^,]+\)$/ , ',0.68)'));
  grad.addColorStop(.53,color.replace(/,[^,]+\)$/ , ',0.23)'));
  grad.addColorStop(1,color.replace(/,[^,]+\)$/ , ',0)'));
  c.fillStyle=grad;
  c.globalAlpha*=alpha;
  c.fillRect(-1,-1,2,2);
  c.restore();
}
function makeSprite(hue,deep) {
  const canvas=document.createElement('canvas'), S=3;
  canvas.width=canvas.height=224*S;
  const c=canvas.getContext('2d');
  c.scale(S,S);
  c.translate(112,112);
  c.font=typeface;
  c.textAlign='center';
  c.textBaseline='alphabetic';
  c.lineJoin='round';
  const ext=c.measureText('滚');
  const x=(ext.actualBoundingBoxLeft-ext.actualBoundingBoxRight)/2;
  const y=(ext.actualBoundingBoxAscent-ext.actualBoundingBoxDescent)/2;
  const col=(l,a=1,dh=0)=>colorAt(hue+dh,l,a);
  soft(c,0,2,84,79,col(51),deep?.29:.49);
  c.fillStyle=col(51);
  for (const blur of [21,10,4.8]) {
    c.shadowBlur=blur*S;
    c.shadowColor=col(50,deep?.49:.92);
    c.fillText('滚',x,y);
  }
  c.shadowBlur=0;
  c.shadowColor='transparent';
  c.lineWidth=1.3;
  c.strokeStyle=col(deep?25:31);
  c.strokeText('滚',x,y+.62);
  c.lineWidth=.75;
  c.strokeStyle=col(deep?47:61);
  c.strokeText('滚',x,y);
  const face=c.createLinearGradient(-6,-27,6,27);
  if(deep){
    face.addColorStop(0,col(72));
    face.addColorStop(.54,col(49,1,-2));
    face.addColorStop(1,col(39,1,-8));
  }else{
    face.addColorStop(0,col(96));
    face.addColorStop(.37,col(85));
    face.addColorStop(1,col(68,1,-7));
  }
  c.fillStyle=face;
  c.fillText('滚',x,y);
  c.strokeStyle=col(98,deep?.31:.74);
  c.lineWidth=.49;
  c.strokeText('滚',x,y-.28);
  return canvas;
}
function reflect(ball,t,p) {
  let k=p.i<0?0:p.i;
  const g=ball.land[k], next=ball.land[k+1];
  const u=p.i<0?0:p.u;
  const h=ball.hue;
  ctx.save();
  const strength=clamp((p.y-136)/125)*p.alpha;
  ctx.globalAlpha*=strength;
  const depth=.84*(.75+.25*clamp((g.y-348)/380));
  // Light tracks the two horizontal surfaces as the glyph travels between them.
  for(const [step,weight] of [[g,1-u],[next,u]]){
    if(weight<.01 || step.y>1200) continue;
    const x=mix(p.x,step.x,.22),y=step.y;
    const gap=Math.max(0,y-p.y-foot);
    const a=weight*(.11+.89*Math.exp(-gap/53));
    const size=depth*(108+gap*.27);
    ctx.globalCompositeOperation='screen';
    soft(ctx,x,y+3,size,43*depth,colorAt(h,51),a*.78);
    soft(ctx,x,y,size,12*depth,colorAt(h,54),a*.94);
    soft(ctx,x,y,size*.68,3.6*depth,colorAt(h,75),a);
  }
  // An impact leaves a short-lived pool of coloured light on the edge.
  const elapsed=t-g.t;
  if(elapsed>=0 && elapsed<.39) {
    const decay=(1-elapsed/.39)**2;
    ctx.globalCompositeOperation='screen';
    soft(ctx,g.x,g.y+5,136*depth,62*depth,colorAt(h,50),.68*decay);
    soft(ctx,g.x,g.y+1,120*depth,9*depth,colorAt(h,63),.95*decay);
    soft(ctx,g.x,g.y,69*depth,3.5,colorAt(h,90),.97*decay);
  }
  ctx.restore();
}
function hash(i) { const a=Math.sin(i*123.6+456.1)*199.133; return a-Math.floor(a) }
function sparks(ball,t,p){
  ctx.save();
  for(let i=Math.max(p.i-1,0);i<=p.i;i++) {
    const g=ball.land[i],dt=t-g.t;
    if(dt<0 || dt>.39) continue;
    for(let j=0;j<9;j++) {
      let s=ball.id*87+11*i+j*43;
      const dir=j%2?-1:1;
      const life=.19+hash(s)*.2;
      const q=dt/life;
      if(q>1)continue;
      const x=g.x+dir*(10+hash(s+1)*12+dt*(86+hash(s+2)*132));
      const y=g.y-1-(.56+g.y*.00053)*(4*q*(1-q)*(7+hash(s+4)*34));
      const a=(1-q)**.88;
      const radius=.58+hash(s+3)**2*1.75;
      ctx.globalAlpha=a;
      soft(ctx,x,y,6.2,6.2,colorAt(ball.hue,53),.88);
      ctx.fillStyle=colorAt(ball.hue,88);
      ctx.beginPath();
      if (radius>2){
        const r=radius*2.1;
        ctx.moveTo(x,y-r);
        ctx.quadraticCurveTo(x+.4,y-.5,x+r,y);
        ctx.quadraticCurveTo(x+.4,y+.5,x,y+r);
        ctx.quadraticCurveTo(x-.4,y+.5,x-r,y);
        ctx.quadraticCurveTo(x-.4,y-.5,x,y-r);
      }else ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function paint(t) {
  ctx.drawImage(stairsLayer,0,0,W,H);
  const drawables=letters.map(ball=>[ball,sample(ball,t)]).filter(([,p])=>p&&p.y<1320);
  for(const [ball,p] of drawables) reflect(ball,t,p);
  for(const [ball,p] of drawables) sparks(ball,t,p);
  ctx.imageSmoothingQuality='high';
  for(const [ball,p] of drawables){
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.rotate(p.r);
    const mixDark=clamp((394-p.y)/76);
    ctx.globalAlpha=p.alpha*(1-Math.pow(mixDark,3));
    ctx.drawImage(ball.bright,-112,-112,224,224);
    if(mixDark>0){
      ctx.globalAlpha=p.alpha*(1-(1-mixDark)**1.35);
      ctx.drawImage(ball.deep,-112,-112,224,224);
    }
    ctx.restore();
  }
}
