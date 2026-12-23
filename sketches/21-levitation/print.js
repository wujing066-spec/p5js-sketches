/* 固定纸张和网点，避免每帧换一张噪点图而出现闪烁。 */
function screenPrint(w,h,seed){
  function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
  const N=1024,L=N-1;
  const map=Float32Array.from({length:N*N},()=>2*rand()-1);
  function field(x,y){
    const u=Math.floor(x),v=Math.floor(y),a=(v&L)*N,b=((v+1)&L)*N,c=u&L,d=(u+1)&L;
    const k=x-u,l=y-v;
    return (map[a+c]*(1-k)+map[a+d]*k)*(1-l)+(map[b+c]*(1-k)+map[b+d]*k)*l;
  }
  const pulp=new Int8Array(w*h),delta=new Int8Array(w*h),noise=new Float32Array(w*h);
  for(let j=0,i=0;j<h;j++){
    const y=j/RES;
    for(let k=0;k<w;k++,i++){
      const x=k/RES;
      const paper=field(.32*x-.036*y,.13*y+.01*x),hills=field(.032*x,.027*y);
      const coarse=field(.25*x+.10*y,.29*y-.1*x),sand=field(.466*x-.153*y,.44*y+.17*x);
      const fine=field(x*1.14+y*.51,y*1.17-x*.49),grit=rand()+rand()-1;
      noise[i]=coarse*.157+sand*.464+fine*.295+grit*.20+paper*.035;
      pulp[i]=Math.round(paper*4.35+grit*8.9+fine*3.4+hills*2.5);
      delta[i]=Math.round(coarse*5+sand*6+fine*7+grit*11+hills*5-pulp[i]);
    }
  }

  const c=new Float32Array(256),toner=new Float32Array(256);
  for(let j=0;j<256;j++){c[j]=j*.942/255+.013;toner[j]=.47+.53*Math.min(1,7*j/255)}
  return function(ctx,dest){
    const img=ctx.getImageData(0,0,w,h),d=img.data;
    for(let j=0,i=0;j<d.length;j+=4,i++){
      const v=d[j],p=c[v];
      let k=Math.min(1,Math.max(0,(p-.50+noise[i]*toner[v])*2.8+.5));
      k=.87*k*k*(3-2*k)+.13*p;
      const r=pulp[i]+k*delta[i];
      d[j]=236-236*k+r;
      d[j+1]=237-149*k+r;
      d[j+2]=244-47*k+r;
    }
    dest.putImageData(img,0,0);
  }
}
