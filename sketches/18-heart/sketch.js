function setup(){
  pixelDensity(1);
  const art=createCanvas(750*K,1000*K);
  art.parent('art');noLoop();
  ctx=drawingContext;
  ctx.save();ctx.scale(K,K);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.clearRect(0,0,750,1000);
  heartBody();
  middleBase();
  topHand();
  frontHand();
  bottomHand();
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle='#f3eae0';ctx.fillRect(0,0,750,1000);
  ctx.restore();
  finishPaper();
  const btn=document.getElementById('print');
  btn.textContent='保存 PNG';btn.disabled=false;btn.onclick=saveArtwork;
  document.documentElement.dataset.ready='yes';
}
function saveArtwork(){saveCanvas('掌心','png');}
function keyPressed(){if(key==='s'||key==='S')saveArtwork();}
