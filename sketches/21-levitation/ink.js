/* 先用灰阶记录各处的着墨量，0 对应纸白，1 对应满版钴蓝。 */
const PW=1086,PH=1448,RES=(location.search.includes("hq")?1080:innerWidth<620?576:720)/PW;
let g;
const inkPath=s=>typeof s==='string'?new Path2D(s):s;
function tone(v){
  if(typeof v!=='number')return v;
  const m=Math.round(255*Math.max(0,Math.min(1,v)));
  return 'rgb('+m+','+m+','+m+')';
}
function ramp(axis,stops){
  const grad=g.createLinearGradient(...axis);
  for(let i=0;i<stops.length;i++){
    const p=stops[i];
    if(Array.isArray(p))grad.addColorStop(p[0],tone(p[1]));
    else grad.addColorStop(i/(stops.length-1),tone(p));
  }
  return grad;
}
function wash(s,c,a=1){
  g.save();g.globalAlpha*=a;g.fillStyle=tone(c);g.fill(inkPath(s));g.restore();
}
function pen(s,c,w=1,a=1){
  g.save();g.globalAlpha*=a;g.strokeStyle=tone(c);g.lineWidth=w;g.stroke(inkPath(s));g.restore();
}
function disc(x,y,rx,ry,r,c){
  const s=new Path2D();s.ellipse(x,y,rx,ry,r,0,Math.PI*2);
  wash(s,c);return s;
}
function bloom(x,y,rx,ry,r,c,alpha=1){
  g.save();g.translate(x,y);g.rotate(r);g.scale(rx,ry);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  const m=Math.round(255*c),t='rgba('+m+','+m+','+m+',';
  for(const [k,v] of [[0,1],[.24,.94],[.52,.54],[.82,.1],[1,0]])grad.addColorStop(k,t+v+')');
  g.globalAlpha*=alpha;g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
function within(s,fn){g.save();g.clip(inkPath(s));fn();g.restore();}
function plate(d,axis,stops,fn,edge=2.1){
  const s=inkPath(d);
  wash(s,ramp(axis,stops));
  within(s,()=>{
    if(fn)fn();
    pen(s,.91,edge*7,.086);
    pen(s,.98,edge*2.7,.19);
  });
  if(edge>0)pen(s,.95,edge*.88,.697);
}
function rim(d,w=2.6){
  pen(d,0,w*4,.18);pen(d,0,w,.94);
}
function tick(x,y,r=4,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);
  disc(0,0,r+1,r*.81,0,1);disc(0,-.3,r*.71,r*.56,0,.11);
  pen('M-'+(r*.51)+' .2 L'+(r*.51)+' -.5',.97,1.45);
  g.restore();
}
function placeAt(x,y,u,v,scaleX,scaleY,theta,fn){
  g.save();g.translate(x,y);g.rotate(theta);g.scale(scaleX,scaleY);g.translate(-u,-v);fn();g.restore();
}
