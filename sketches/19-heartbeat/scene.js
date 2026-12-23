let finalWash;
function gather(t){
  if(t>=6.99){settled(Math.max(t,7.3));return;}
  const [top,left,base]=[0,1,2].map(i=>reachHand(i,t));
  const full=ease01(5.33,6.99,t);
  if(t>5.33){
    ctx.save();ctx.translate(375,506+66*(1-ease01(5.42,5.99,t)));
    ctx.scale(.25+.75*ease01(5.33,6.44,t),.1+.90*full);
    ctx.rotate(.11*(1-full));ctx.translate(-375,-506);
    heartBody();ctx.restore();
  }
  const draw=h=>{shadow(h.outline,12,0,6,.68);washHand(h);};
  draw(left);draw(top);
  ctx.save();
  const cut=pointMix(left.handPoint(-121,78),[315,505],left.f);
  ctx.beginPath();ctx.moveTo(cut[0]-214,-22);ctx.lineTo(900,-22);ctx.lineTo(900,1150);ctx.lineTo(cut[0]+55,1150);ctx.lineTo(...cut);ctx.closePath();ctx.clip();
  draw(left);ctx.restore();
  draw(base);
  if(t>=6.36){
    if(!finalWash){
      const orig=ctx;finalWash=document.createElement('canvas');
      finalWash.width=orig.canvas.width;finalWash.height=orig.canvas.height;
      ctx=finalWash.getContext('2d');ctx.scale(K,K);ctx.lineCap=ctx.lineJoin='round';
      settled(7.3,true);ctx=orig;
    }
    ctx.save();ctx.globalAlpha=ease01(6.36,6.91,t);
    ctx.drawImage(finalWash,0,0,750,1000);ctx.restore();
  }
}
