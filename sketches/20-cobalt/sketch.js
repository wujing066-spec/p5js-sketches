/* 《悬浮》 3:4 · p5.js */
function setup(){
  pixelDensity(1);
  const art=createCanvas(PW*RES,PH*RES);
  if(document.getElementById('print'))art.parent('print');
  else {
    art.style('width','min(100vw,75vh)');
    art.style('height','auto');
    document.body.style.margin='0';
  }
  noLoop();
  g=drawingContext;g.save();g.scale(RES,RES);g.lineCap='round';g.lineJoin='round';
  g.fillStyle=ramp([0,0,0,PH],[[0,0],[.46,0],[.52,.08],[.62,.212],[.72,.446],[.805,.8],[.92,.984],[1,1]]);
  g.fillRect(0,0,PW,PH);
  placeAt(522,830,513,835,1.047,1.047,0,mechanism);
  passengers();
  g.restore();
  bluePrint(7916737);
  const btn=document.getElementById('save');
  if(btn){btn.disabled=false;btn.textContent='保存 PNG';btn.onclick=savePrint;}
  document.documentElement.dataset.ready='yes';
}
function savePrint(){saveCanvas('悬浮-蓝印','png');}
function keyPressed(){if(key==='s'||key==='S')savePrint();}
