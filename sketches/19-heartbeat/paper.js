/* 模拟粗纹水彩纸。纸浆高度场影响侧光，也影响颜料沉积。只使用画布像素。 */
function paperSurface() {
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const dst=new ImageData(w,h);
  const count=w*h, fiberMap=new Float32Array(count*4), sample=new Uint32Array(count);
  let seed=77568;
  function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const knots=Float32Array.from({length:512*512},()=>rnd()*2-1);
  function field(x,y){
    const ix=Math.floor(x),iy=Math.floor(y);
    let u=x-ix,v=y-iy;
    u*=u*(3-2*u);v*=v*(3-2*v);
    const a=ix&511,b=(ix+1)&511,c=(iy&511)*512,d=((iy+1)&511)*512;
    return (knots[c+a]*(1-u)+knots[c+b]*u)*(1-v)+(knots[d+a]*(1-u)+knots[d+b]*u)*v;
  }
  const prev=new Float32Array(w);
  for(let j=0,i=0;j<h;j++){
    const y=j/K;
    let behind=0;
    for(let k=0;k<w;k++,i+=4){
      const x=k/K;
      const pulp=field(x*.25-y*.13,y*.40+x*.23);
      const fiber=field(92+x*.53+y*.31,12+y*.71-x*.44);
      const fine=field(y*1.01+x*.69,150+x*.91-y*.84);
      const dent=pulp+.51*fiber+.29*fine;
      const relief=(dent-prev[k])*.71+(dent-behind)*.43;
      behind=dent;prev[k]=dent;
      const bits=rnd()+rnd()+rnd()-1.5;
      const body=field(x*.047+21,y*.041+45);
      const rough=field(x*.012,y*.012);
      const sheets=body*1.47+rough*2.55;
      const offsetX=K*(.55*field(x*.126+7,y*.128)+.81*field(x*.032,y*.028)+.31*pulp+.11*bits);
      const offsetY=K*(.53*field(x*.107,y*.140+20)+.72*field(x*.029+140,y*.039)+.25*fiber+.09*bits);
      const xx=Math.max(0,Math.min(w-2,k+offsetX)),yy=Math.max(0,Math.min(h-2,j+offsetY));

      const qx=xx|0,qy=yy|0;
      const stain=field(.021*x+83,.017*y+21)+.45*body+.10*fiber;
      const rim=5*Math.max(0,1-Math.abs(stain-.59)*9);
      const mottling=5.1*body+rough*9.5+field(x*.135+52,y*.146+37)*6.5+field(.29*x-22,.25*y+34)*5-rim+7.6*stain;
      const ink=mottling+Math.max(0,(dent+.29*bits)-.77)*29;
      sample[i>>2]=(qy*w+qx)*4;
      fiberMap[i]=xx-qx;fiberMap[i+1]=yy-qy;
      const slope=relief*(.42+.58*K/3);
      fiberMap[i+2]=sheets+slope*24+bits*5.5+dent*3.5;
      fiberMap[i+3]=sheets+slope*31+bits*14+dent*10+ink*.91;
    }
  }
  // 纸张纹理相对镜头固定。每一帧只更新落在纸纹上的颜料。
  return function develop(){
    const src=ctx.getImageData(0,0,w,h).data,out=dst.data;
    for(let q=0,i=0;q<count;q++,i+=4){
      const a=sample[q],b=a+w*4;
      const u=fiberMap[i],v=fiberMap[i+1],aa=(1-u)*(1-v),ab=u*(1-v),ba=(1-u)*v,bb=u*v;
      if(src[a+1]===234 && src[a+5]===234 && src[b+1]===234 && src[b+5]===234){
        const z=fiberMap[i+2];
        out[i]=243+z;out[i+1]=234+z;out[i+2]=224+z;
      }else{
        const G=aa*src[a+1]+ab*src[a+5]+ba*src[b+1]+bb*src[b+5];
        const strength=Math.max(0,Math.min(1,(228-G)/55));
        const z=fiberMap[i+2]*(1-strength)+strength*Math.min(1,.28+G*.011)*fiberMap[i+3];
        out[i]=(aa*src[a]+ab*src[a+4]+ba*src[b]+bb*src[b+4])+z*.96;
        out[i+1]=G+z;
        out[i+2]=(aa*src[a+2]+ab*src[a+6]+ba*src[b+2]+bb*src[b+6])+z;
      }
      out[i+3]=255;
    }
    ctx.putImageData(dst,0,0);
  };
}
