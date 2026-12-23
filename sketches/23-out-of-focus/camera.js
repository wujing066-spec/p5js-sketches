const fw=innerWidth<600?540:720,fh=fw*4/3,zScale=fw/W;
const out=makeSurface(fw,fh,false),layer=makeSurface(fw,fh,false);
const pad=112;
const wide=makeSurface(2*(W+2*pad),2*(H+2*pad),false);
const poses=[
 [4.2,5.9,561,381,3.42,0],
 [7.105,7.39,311,432,2.04,-.056],
 [7.465,7.797,832,890,2.02,.063],
 [7.913,8.188,262,1020,1.95,-.034],
 [8.315,8.575,512,1007,1.88,.026],
 [8.645,9.226,W/2,H/2,1,0]
];
function cameraAt(t){
 let x=W/2,y=H/2,zoom=1,roll=0;
 for(let j=0;j<poses.length;j++){
   const [a,b,u,v,z,spin]=poses[j];
   if(t<a)break;
   const k=ramp(t,a,b);
   const skew=j===0? .009 : (j%2===0?.032:-.04);
   const lift=sn(k*pi);
   x=mix(x,u,k);y=mix(y,v,k);
   zoom=mix(zoom,z,k);roll=mix(roll,spin,k)+skew*lift;
   if(j>0&&j<5)zoom-=.23*lift;
   if(j===0){x+=4*lift;y-=20*lift;}
   if(t<b)break;
 }
 for(const hit of strikes){
    const d=t-hit;
    if(d<0||d>.33)continue;
    const power=(hit===6.20?1:hit<8.7?.74:.35)*Math.exp(-d*13);
    zoom*=1+.039*power;
    x+=7*sn(d*128+1.2)*power;y+=5*sn(d*104-.8)*power;
    roll+=.014*cs(d*78)*power;
 }
 return [x,y,zoom,roll];
}
function filmStage(c,t){
  const fade=sstep(t,19.18,19.51);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.fillStyle='rgb('+Math.round(3*(1-fade))+','+Math.round(1-fade)+','+Math.round(3*(1-fade))+')';
  c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.save();
  if(c===wide) {c.translate(pad*2,pad*2);c.scale(2,2);}
  else c.scale(zScale,zScale);
  if(t<19.51) for(const m of plates)moveMirror(c,m,t);
  if(t>=11.8&&t<15.5){
   for(const [m,p] of drops)fallingShard(c,m,p,t);
   dustFall(c,t);
  }
  if(t>19.31 && t<19.87){
   const k=sstep(t,19.32,19.47)*(1-sstep(t,19.48,19.838));
   sparkle(c,535+6*(t-19.5),1102+132*(t-19.48),34*k,'170,221,255',k,.62-(t-19.46)*1.02);
  }
  c.restore();
}
function cameraPass(t){
 filmStage(wide,t);
 const [x,y,z,r]=cameraAt(t),[px,py,pz]=cameraAt(t-.033);
 const speed=(Math.hypot(x-px,y-py)*z+mag1(pz-z)*395/z);
 const n=lo(3,1+Math.floor(speed/6.3));
 for(let j=0;j<n;j++){
   const shift=((j+.5)/n-.5)*.011;
   const [u,v,k,roll]=cameraAt(t+shift);
   out.save();
   out.translate(fw*.5,fh*.5);out.scale(zScale*k/2,zScale*k/2);out.rotate(roll);
   out.globalAlpha=1/(j+1);
   out.drawImage(wide.canvas,-2*(u+pad),-2*(v+pad));out.restore();
 }
 if(t>=6.2&&t<6.58){
    const q=Math.exp(-(t-6.2)*23);
    tiny(out,fw*.51,fh*.502,fw*.72,fh*.69,'157,207,255',q*.43);
    tiny(out,fw*.51,fh*.502,fw*.97,18,'176,220,255',q*.71,-.06);
 }
}
function frameAt(t){
  if(t>4.18&&t<9.28)cameraPass(t);
  else filmStage(out,t);
}
