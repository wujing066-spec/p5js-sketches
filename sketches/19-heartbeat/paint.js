/* 手工绘制的贝塞尔轮廓。每层先铺底色，然后在湿边内叠染高光和暗部。 */
let ctx;
const K=location.search.includes('hq')?1.44:(innerWidth<620?0.84:1.08);
let bend=null;
const curves=new Map();
// 曲线的控制点、指甲、明暗色斑都处于同一套手部坐标。
function pathOf(d) {
  if(typeof d!=='string')return d;
  if(!bend)return new Path2D(d);
  if(bend.cache.has(d))return bend.cache.get(d);
  let ops=curves.get(d);
  if(!ops){
    ops=d.match(/[MLCTQZ][^MLCTQZ]*/g).map(s=>[s[0], ...s.slice(1).trim().split(/\s+/).map(Number)]);
    if(d.length<375)curves.set(d,ops);
  }
  let p=new Path2D(),u=0,v=0,h=0,k=0;
  for(const [op,x,y,a,b,c,e] of ops){
    if(op==='Z'){p.closePath();continue;}
    const r=bend(x,y);
    if(op==='M')p.moveTo(...r);
    if(op==='L')p.lineTo(...r);
    if(op==='C')p.bezierCurveTo(...r,...bend(a,b),...bend(c,e));
    if(op==='Q'){
      [h,k]=r;[u,v]=bend(a,b);
      p.quadraticCurveTo(h,k,u,v);
    }
    if(op==='T'){
      h=2*u-h;k=2*v-k;[u,v]=r;
      p.quadraticCurveTo(h,k,u,v);
    }
  }
  bend.cache.set(d,p);
  return p;
}
function detail(x,y,angle){
  const old=bend;
  if(old){
    const [u,v]=old(x,y),[a,b]=old(x+4*Math.cos(angle),y+4*Math.sin(angle));
    ctx.translate(u,v);ctx.rotate(Math.atan2(b-v,a-u));bend=null;
  }else{ctx.translate(x,y);ctx.rotate(angle);}
  return old;
}
function pigmentRamp(coords,colors) {
  const g=ctx.createLinearGradient(...coords);
  colors.forEach((a,i)=>Array.isArray(a)?g.addColorStop(a[0],a[1]):g.addColorStop(i/(colors.length-1),a));
  return g;
}
function pigment(d,col,op=1) {
  ctx.save();ctx.fillStyle=col;ctx.globalAlpha*=op;ctx.fill(pathOf(d));ctx.restore();
}
function trace(d,col='#641512',w=1,op=.65) {
  ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.globalAlpha*=op;ctx.stroke(pathOf(d));ctx.restore();
}
function edge(d,w=1,a=.7) {
  trace(d,'#6c100c',w*7,a*.105);trace(d,'#701713',w*3,a*.22);
  trace(d,'#4a090a',w,a*.91);
}
function glow(d,w=1,a=.6){
  trace(d,'#ffd2aa',w*5,a*.13);trace(d,'#fff1dc',w,a);
}
function pool(x,y,rx,ry,theta,col,a){
  ctx.save();const old=detail(x,y,theta);ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(.34,col+'b0');g.addColorStop(.70,col+'46');g.addColorStop(1,col+'00');
  ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();bend=old;
}
function shadow(d,blur=9,dx=1,dy=4,a=.65) {
  ctx.save();ctx.globalCompositeOperation='source-atop';
  ctx.shadowColor='rgba(59,3,4,'+a+')';ctx.shadowBlur=blur*K;
  ctx.shadowOffsetX=dx*K;ctx.shadowOffsetY=dy*K;
  ctx.fillStyle='#691313';ctx.fill(pathOf(d));ctx.restore();
}
function paint(d,axis,colors,fn,outline=.62) {
  const p=pathOf(d);
  ctx.save();ctx.clip(p);
  pigment(p,pigmentRamp(axis,colors));
  if(fn)fn();
  if(outline){
    trace(p,'#702016',15,.078*outline);trace(p,'#590406',6,.155*outline);
    trace(p,'#5a0a08',2.3,.39*outline);
  }
  ctx.restore();
  if(outline)trace(p,'#5c1410',.84,.66*outline);
}
function crease(d,a=.47,w=1.15){
  trace(d,'#722019',w*2.8,a*.18);trace(d,'#711c14',w,a);
}
function creaseAt(x,y,angle,w,alpha=.53){
  ctx.save();const old=detail(x,y,angle);ctx.scale(w/40,w/40);
  crease('M-15 -1 Q-4 2 8 -1 L16 -3',alpha,1.08);
  crease('M-9 3 Q1 5 12 2',alpha*.7,.91);
  crease('M-10 -4 Q-2 -2 4 -4',alpha*.49,.84);
  ctx.restore();bend=old;
}
// u = 从指根走向指尖的角度。远端压暗，甲床内留一点纸白。
function nailAt(x,y,u,w,h,opacity=.76) {
  ctx.save();const old=detail(x,y,u);ctx.rotate(-Math.PI/2);ctx.scale(w/22,h/22);
  ctx.globalAlpha*=opacity;
  const d='M-9 -6 C-8 -11 6 -12 9 -7 C11 -3 11 3 9 8 Q1 12 -9 8 C-11 4 -11 -2 -9 -6Z';
  pigment(d,pigmentRamp([-11,1,11,-2],['#a43c34','#dc7867','#eea490','#d67866','#ab382f']),.84);
  edge('M-9 7 C-11 1 -11 -6 -7 -8 C-2 -11 5 -11 8 -7 C10 -4 11 1 9 7',.98,.70);
  trace('M-9 7 Q1 10 9 7','#f9c7a9',2.7,.55);
  trace('M-8 9 Q0 12 8 9','#8b2f25',.78,.75);
  glow('M-4 -6 Q0 -8 4 -7',.76,.48);
  ctx.restore();bend=old;
}
// 可指定曲线表现手背上的掌骨和伸肌腱，色值沿曲线外扩。
function tendon(d,width=12,strength=.16){
  ctx.save();ctx.filter='blur('+(width*K*.23)+'px)';
  trace(d,'#892017',width,strength*.65);
  ctx.translate(-1,-width*.52);trace(d,'#ffd4af',width*.67,strength*.63);
  ctx.restore();
  trace(d,'#772619',.75,strength*.91);
}
