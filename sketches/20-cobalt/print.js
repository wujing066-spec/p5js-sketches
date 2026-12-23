/* 一块蓝色油墨版。纸面噪声和不规则墨孔在最终输出分辨率下生成。 */
function bluePrint(seed){
  const w=g.canvas.width,h=g.canvas.height;
  const frame=g.getImageData(0,0,w,h),rgba=frame.data,shade=new Uint8Array(w*h);
  for(let i=0;i<shade.length;i++)shade[i]=rgba[i*4];
  function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const N=1024,L=N-1;
  const map=Float32Array.from({length:N*N},()=>2*rand()-1);
  function field(x,y){
    const u=Math.floor(x),v=Math.floor(y),a=(v&L)*N,b=((v+1)&L)*N,c=u&L,d=(u+1)&L;
    const k=x-u,l=y-v;
    return (map[a+c]*(1-k)+map[a+d]*k)*(1-l)+(map[b+c]*(1-k)+map[b+d]*k)*l;
  }
  const clamped=v=>Math.min(1,Math.max(0,v));
  for(let j=0,i=0;j<h;j++){
    const y=j/RES;
    for(let k=0;k<w;k++,i+=4){
      const x=k/RES;
      const paper=field(.32*x-.036*y,.13*y+.01*x);
      const hills=field(.032*x,.027*y);
      const coarse=field(.25*x+.10*y,.29*y-.1*x);
      const sand=field(.466*x-.153*y, .44*y+.17*x);
      const fine=field(x*1.14+y*.51,y*1.17-x*.49);
      const grit=rand()+rand()-1;
      const xx=Math.max(0,Math.min(w-2,k+RES*(coarse*.61+fine*.58+grit*.43)));
      const yy=Math.max(0,Math.min(h-2,j+RES*(paper*.45+sand*.58+grit*.36)));
      const e=xx|0,f=yy|0,u=xx-e,v=yy-f,b=e+f*w;
      const density=((1-v)*((1-u)*shade[b]+u*shade[b+1])+v*((1-u)*shade[b+w]+u*shade[b+w+1]))/255;
      const a=(coarse*.157+sand*.464+fine*.295+grit*.20+paper*.035)*(.47+.53*clamped(7*density));
      const p=density*.942+.013;
      let cover=clamped((p-.50+a)*2.8+.5);
      cover=cover*cover*(3-2*cover);
      cover=.87*cover+.13*p;
      const pulp=paper*4.35+grit*8.9+fine*3.4+hills*2.5;
      const dark=coarse*5+sand*6+fine*7+grit*11+hills*5;
      const grain=pulp*(1-cover)+cover*dark;
      rgba[i]=236-236*cover+grain;
      rgba[i+1]=237-149*cover+grain;
      rgba[i+2]=244-47*cover+grain;
    }
  }
  g.putImageData(frame,0,0);
}
