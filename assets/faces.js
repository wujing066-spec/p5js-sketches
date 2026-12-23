// 每格 320x320，灰度决定镜片内部的虹彩、厚度和折射。所有明暗均在内存中绘制。
function makeFaces(plan){
  const sheet=document.createElement('canvas');
  sheet.width=1280;sheet.height=1600;
  const c=sheet.getContext('2d',{willReadFrequently:true});
  const color=v=>typeof v==='string'?v:'rgb('+v+','+v+','+v+')';
  function grad(grad,values){values.forEach((v,i)=>grad.addColorStop(i/(values.length-1),color(v)));return grad}
  function line(x,y,X,Y,...a){return grad(c.createLinearGradient(x,y,X,Y),a)}
  function shape(d,v,blur=0,stroke=0){
    c.save();if(blur)c.filter='blur('+blur+'px)';
    const p=new Path2D(d);
    if(stroke){c.lineWidth=stroke;c.strokeStyle=color(v);c.stroke(p)}
    else{c.fillStyle=color(v);c.fill(p)}
    c.restore();
  }
  function spot(x,y,rx,ry,v,k=1,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color(v));g.addColorStop(.4,color(v));g.addColorStop(1,'transparent');
    c.fillStyle=g;c.globalAlpha=k;c.fillRect(-1,-1,2,2);c.restore();
  }
  function disk(x,y,r,v){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color(v);c.fill()}
  let z=27161;
  const rnd=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};
  function eye(id){
    spot(1,-24,118,65,15,.8,-.08);spot(0,39,99,25,204,.74);
    shape('M-86 4 Q-5 -86 83 -12 Q16 -59 -86 4',195,2);
    shape('M-80 -4 Q-14 -85 72 -29',46,1.1,2.8);
    const mask='M-86 8 C-30 -46 21 -47 88 -6 C42 27 -11 49 -86 8Z';
    c.save();c.clip(new Path2D(mask));
    c.fillStyle=line(-75,0,75,0,71,181,228,190,81);c.fillRect(-99,-65,198,130);
    const x=id===5?0:(rnd()-.5)*44,y=-3+(rnd()-.5)*8;
    const iris=grad(c.createRadialGradient(x,y,10,x,y,37),[26,125,174,91,13]);
    disk(x,y,36,iris);
    for(let j=0;j<255;j++){
      const a=j*.02464;c.save();c.translate(x,y);c.rotate(a);
      c.lineWidth=.15+rnd()*.94;c.strokeStyle=color(Math.round(13+204*rnd()));
      c.beginPath();c.moveTo(13+rnd()*9,0);c.lineTo(26+rnd()*9,1.3*(rnd()-.5));c.stroke();c.restore();
    }
    disk(x,y,16,8);disk(x-11,y-11,6.2,253);disk(x-19,y-7,2.7,227);disk(x+11,y+9,2.1,207);
    shape('M-86 8 C-30 -46 21 -47 88 -6',21,3,18);c.restore();
    shape('M-86 8 C-30 -46 21 -47 90 -6 C27 -61 -39 -53 -86 8',11);
    shape('M-85 9 Q-3 63 88 -6',57,.55,1.8);
    for(let k=0;k<44;k++){
      const X=k*3.65-77,Y=-35+X*X*.0042-X*.06;
      c.beginPath();c.moveTo(X,Y);
      c.quadraticCurveTo(X+X*.11,Y-5,X+X*.23,Y-6-13*rnd());c.lineWidth=.45+rnd();c.strokeStyle='#1b1b1b';c.stroke();
    }
    shape('M-76 -53 Q-22 -88 63 -65 L85 -56 Q-6 -78 -68 -41Z',25,2);
  }
  function mouth(id){
    spot(0,32,86,43,38,.8);spot(0,-28,66,30,237,.74);
    shape('M-95 2 C-60 -2 -40 -55 -4 -32 Q4 -28 16 -35 C40 -43 64 -10 96 -2 C43 7 -30 17 -95 2',line(0,-35,0,9,142,78,24));
    shape('M-94 2 Q-62 14 -32 1 Q2 -5 41 0 Q76 2 96 -2 C57 41 -37 42 -94 2Z',14);
    if(id%3!==1)shape('M-55 3 Q-4 -2 58 2 Q12 15 -51 8Z',line(-56,1,58,1,69,170,215,88));
    shape('M-92 2 C-42 13 21 25 96 -2 C44 64 -42 62 -92 2',line(0,5,0,47,43,158,121,48));
    spot(-14,25,53,11,237,.68);
    for(let j=-60;j<61;j+=3){c.globalAlpha=.4;shape('M'+j+' 16 q-4 10 0 '+(6+rnd()*15),Math.round(rnd()*220),.3,.65)}
    c.globalAlpha=1;
  }
  function nose(){
    spot(-30,-10,34,103,54,.96,-.09);spot(27,-14,33,107,84,.7,.12);spot(-1,-24,24,115,224,.93,.08);
    spot(0,51,77,30,46);spot(-41,29,32,32,188);spot(40,31,32,31,185);
    shape('M-56 8 Q-80 52 -34 50 M55 9 Q78 46 39 50',33,2,3);
    spot(-29,43,19,11,11,.95,-.32);spot(29,43,18,10,11,.95,.38);
    spot(0,27,40,38,192);spot(-8,16,23,15,245,.83);spot(0,54,12,12,160);
  }
  function ear(){
    spot(0,0,87,113,37);
    shape('M32 57 Q18 105 -18 75 C-80 31 -84 -81 -18 -86 C48 -95 66 -31 30 -6',line(-39,-80,36,66,236,172,92,194),2,17);
    shape('M-16 54 C-43 36 -49 -13 -26 -41 Q-4 -67 21 -36 Q-17 -26 -17 5 Q-18 26 0 45',line(-15,-41,0,46,178,237,115),3,13);
    spot(18,17,21,28,4);spot(40,24,18,26,182);spot(4,61,36,32,178,.96);
  }
  plan.forEach(([type,rx,ry],i)=>{
    const x=(i%4)*320,y=(i>>2)*320;
    c.save();c.beginPath();c.rect(x,y,320,320);c.clip();c.translate(x+160,y+160);
    c.scale(rx/100,ry/100);c.rotate((rnd()-.5)*.31);if(i%3===0)c.scale(-1,1);
    c.fillStyle=line(-74,-67,63,74,46,116,165,101,63);c.fillRect(-300,-300,600,600);
    if(type==='眼')eye(i);
    else if(type==='唇')mouth(i);
    else if(type==='鼻')nose();
    else if(type==='耳')ear();
    else {c.translate(0,37);eye(i);shape('M-90 -52 Q-40 -110 84 -78 Q8 -77 -16 -68 Q-80 -33 -90 -52',19,2)}
    c.restore();
  });
  const pixels=c.getImageData(0,0,sheet.width,sheet.height).data;
  for(let i=0;i<pixels.length;i+=4)pixels[i]+=(rnd()+rnd()-1)*13;
  return {pixels};
}
