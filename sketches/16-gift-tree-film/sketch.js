const W = 900;
const H = 1200;
const cell = 62;
const treeLeft = 140;
const treeTop = 330;
const cream = '#f5dfb9';
const darkRed = '#6d1b1c';

const gifts = [
  {kind:'O', cells:[[4,0],[5,0],[4,1],[5,1]], shade:2, wrap:'ribbon', ribbon:[5,1], crown:true},
  {kind:'Z', cells:[[1,7],[0,8],[1,8],[0,9]], shade:0, wrap:'stitches'},
  {kind:'T', cells:[[2,8],[1,9],[2,9],[3,9]], shade:3, wrap:'snow', ribbon:[2.5,9.5]},
  {kind:'I', cells:[[1,6],[2,6],[3,6],[4,6]], shade:2, wrap:'stars'},
  {kind:'I', cells:[[2,7],[3,7],[4,7],[5,7]], shade:1, wrap:'ribbon', ribbon:[3.5,7.5]},
  {kind:'T', cells:[[3,8],[4,8],[5,8],[4,9]], shade:4, wrap:'diamonds'},
  {kind:'L', cells:[[7,8],[5,9],[6,9],[7,9]], shade:0, wrap:'stitches'},
  {kind:'O', cells:[[8,8],[9,8],[8,9],[9,9]], shade:3, wrap:'holly'},
  {kind:'L', cells:[[5,6],[6,6],[6,7],[6,8]], shade:3, wrap:'ribbon', ribbon:[6.5,6.5]},
  {kind:'O', cells:[[7,6],[8,6],[7,7],[8,7]], shade:1, wrap:'stars'},
  {kind:'J', cells:[[2,4],[2,5],[3,5],[4,5]], shade:0, wrap:'diamonds'},
  {kind:'S', cells:[[6,3],[6,4],[7,4],[7,5]], shade:2, wrap:'holly'},
  {kind:'Z', cells:[[4,4],[5,4],[5,5],[6,5]], shade:4, wrap:'ribbon', ribbon:[5.5,4.5]},
  {kind:'S', cells:[[5,2],[6,2],[4,3],[5,3]], shade:0, wrap:'stars'},
  {kind:'J', cells:[[3,2],[4,2],[3,3],[3,4]], shade:3, wrap:'stitches'}
];
const foundation = [
  {kind:'O', cells:[[-2,10],[-1,10],[-2,11],[-1,11]], shade:1, wrap:'ribbon', ribbon:[-1,11]},
  {kind:'L', cells:[[-2,12],[-1,12],[0,12],[-2,13]], shade:3, wrap:'stitches'},
  {kind:'I', cells:[[-1,13],[0,13],[1,13],[2,13]], shade:0, wrap:'stars'},
  {kind:'J', cells:[[0,10],[1,10],[2,10],[2,11]], shade:3, wrap:'holly'},
  {kind:'Z', cells:[[0,11],[1,11],[1,12],[2,12]], shade:4, wrap:'diamonds'},
  {kind:'T', cells:[[3,10],[4,10],[5,10],[4,11]], shade:2, wrap:'stars'},
  {kind:'L', cells:[[3,11],[3,12],[3,13],[4,13]], shade:1, wrap:'ribbon', ribbon:[3.5,12]},
  {kind:'S', cells:[[5,11],[6,11],[4,12],[5,12]], shade:0, wrap:'stitches'},
  {kind:'I', cells:[[5,13],[6,13],[7,13],[8,13]], shade:2, wrap:'ribbon', ribbon:[6.5,13.5]},
  {kind:'T', cells:[[6,10],[7,10],[8,10],[7,11]], shade:4, wrap:'diamonds'},
  {kind:'I', cells:[[6,12],[7,12],[8,12],[9,12]], shade:3, wrap:'snow'},
  {kind:'J', cells:[[10,11],[10,12],[9,13],[10,13]], shade:1, wrap:'holly'},
  {kind:'S', cells:[[9,10],[10,10],[8,11],[9,11]], shade:0, wrap:'ribbon', ribbon:[9.5,10.5]},
  {kind:'I', cells:[[11,10],[11,11],[11,12],[11,13]], shade:2, wrap:'stitches'}
];

const greenPaper = [
  ['#397154','#1b493c'],
  ['#235e46','#123f33'],
  ['#38845b','#1c5c42'],
  ['#588454','#305e45'],
  ['#437767','#225848']
];
const cellKey = (x,y) => x+','+y;
let ctx;

function setup() {
  pixelDensity(1);
  const sheet=createCanvas(W,H);
  sheet.parent('poster');
  sheet.elt.setAttribute('aria-label','红色纸面上的绿色礼物方块圣诞树，画面底部铺满礼物');
  ctx=drawingContext;
  noLoop();
}

function draw() {
  randomSeed(28477);
  drawRedPaper();
  gifts.forEach(drawGift);
  foundation.forEach(drawGift);
  addPrintGrain();
  window.giftTreeReady=true;
}

function drawRedPaper() {
  const ink=ctx.createRadialGradient(433,513,87,480,539,781);
  ink.addColorStop(0,'#a9392a');
  ink.addColorStop(.47,'#962a21');
  ink.addColorStop(.78,'#781b19');
  ink.addColorStop(1,'#551319');
  ctx.fillStyle=ink;
  ctx.fillRect(0,0,W,H);

  const light=ctx.createLinearGradient(105,176,808,1000);
  light.addColorStop(0,'#f2683925');
  light.addColorStop(.51,'#99181100');
  light.addColorStop(1,'#f7602b1e');
  ctx.fillStyle=light;
  ctx.fillRect(0,0,W,H);
}

function drawGift(gift) {
  const cells = new Set(gift.cells.map(([x,y])=>cellKey(x,y)));
  const minX=Math.min(...gift.cells.map(([x])=>x))*cell+treeLeft;
  const minY=Math.min(...gift.cells.map(([,y])=>y))*cell+treeTop;
  const maxX=(Math.max(...gift.cells.map(([x])=>x))+1)*cell+treeLeft;
  const maxY=(Math.max(...gift.cells.map(([,y])=>y))+1)*cell+treeTop;
  const path=new Path2D();
  const edges=new Path2D();
  const seams=new Path2D();

  for(const [col,row] of gift.cells) {
    const above=cells.has(cellKey(col,row-1));
    const below=cells.has(cellKey(col,row+1));
    const before=cells.has(cellKey(col-1,row));
    const after=cells.has(cellKey(col+1,row));
    const x=treeLeft+col*cell,y=treeTop+row*cell;
    const x1=x+(before?0:3),y1=y+(above?0:3);
    const x2=x+cell-(after?0:3),y2=y+cell-(below?0:3);
    path.rect(x1,y1,x2-x1,y2-y1);
    if(!above) {edges.moveTo(x1,y1);edges.lineTo(x2,y1);}
    if(!before) {edges.moveTo(x1,y1);edges.lineTo(x1,y2);}
    if(!below) {edges.moveTo(x1,y2);edges.lineTo(x2,y2);}
    if(!after) {edges.moveTo(x2,y1);edges.lineTo(x2,y2);}
    if(after) {seams.moveTo(x2,y1);seams.lineTo(x2,y2);}
    if(below) {seams.moveTo(x1,y2);seams.lineTo(x2,y2);}
  }

  const [light,deep] = greenPaper[gift.shade];
  const paper = ctx.createLinearGradient(minX,minY,maxX,maxY);
  paper.addColorStop(0,light);
  paper.addColorStop(.48,light);
  paper.addColorStop(1,deep);
  ctx.save();
  ctx.fillStyle=paper;
  ctx.shadowColor='#411521ac';
  ctx.shadowOffsetY=5;
  ctx.shadowBlur=7;
  ctx.fill(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  drawWrapping(gift.wrap,minX,minY,maxX,maxY);
  ctx.strokeStyle='#fce6aa28';
  ctx.lineWidth=1;
  ctx.stroke(seams);

  if(gift.ribbon){
    const x=treeLeft+gift.ribbon[0]*cell,y=treeTop+gift.ribbon[1]*cell;
    ctx.strokeStyle='#f7dfb6';
    ctx.lineWidth=2.25;
    ctx.beginPath();
    ctx.moveTo(x,minY);ctx.lineTo(x,maxY);
    if(!gift.crown) {ctx.moveTo(minX,y);ctx.lineTo(maxX,y);}
    ctx.stroke();
    if(!gift.crown) drawBow(x,y,19,10,true);
  }
  ctx.restore();
  ctx.strokeStyle='#f3eab262';
  ctx.lineWidth=.7;
  ctx.stroke(edges);
  if(gift.crown) drawBow(treeLeft+5*cell,treeTop-5,33,21,false);
}

function drawWrapping(wrap,x0,y0,x1,y1) {
  if(wrap==='ribbon') {
    stroke('#c4d8ae13');
    strokeWeight(.8);
    for(let x=x0;x<x1;x+=5) line(x,y0,x,y1);
    return;
  }
  if(wrap==='stitches') {
    stroke('#f7ddbfc4');
    strokeWeight(1.45);
    for(let y=y0+8;y<=y1+10;y+=17) {
      for(let x=x0+8;x<=x1+10;x+=17) line(x-2,y+4,x+3,y-4);
    }
    return;
  }
  noStroke();
  const pitch=wrap==='diamonds'?22:25;
  for(let y=y0+12,row=0;y<y1+pitch;y+=pitch,row++) {
    for(let x=x0+12+(row%2)*pitch*.42;x<x1+pitch;x+=pitch) {
      switch(wrap) {
        case 'stars':
          fill(row%2?'#f8ddad':'#f6e6b7');
          spark(x,y,5.7+random(2));
          break;
        case 'diamonds':
          fill(darkRed);
          quad(x,y-7,x+5.5,y,x,y+7,x-5.5,y);
          fill('#e2c9aa96');
          circle(x+9,y+6,1.25);
          break;
        case 'snow':
          fill('#f1dfa3c1');
          spark(x,y,5);
          circle(x+8,y+8,1.6);
          break;
        case 'holly':
          fill('#e4b981');
          ellipse(x-2.8,y+1,8,2.1);
          ellipse(x+2.8,y-1,8,2.1);
          fill('#9f3c32');
          circle(x,y,5.3);
          break;
      }
    }
  }
}

function spark(x,y,size) {
  beginShape();
  vertex(x,y-size);
  vertex(x+1.1,y-1.1);
  vertex(x+size,y);
  vertex(x+1.1,y+1.1);
  vertex(x,y+size);
  vertex(x-1.1,y+1.1);
  vertex(x-size,y);
  vertex(x-1.1,y-1.1);
  endShape(CLOSE);
}

function drawBow(x,y,span,height,tails) {
  push();
  translate(x,y);
  noFill();
  stroke(cream);
  strokeWeight(tails?2.4:3.2);
  bezier(0,0,-span*.8,0,-span*1.24,-height,-span*.59,-height);
  bezier(-span*.59,-height,-span*.32,-height,0,-height*.2,0,0);
  bezier(0,0,span*.8,0,span*1.24,-height,span*.59,-height);
  bezier(span*.59,-height,span*.32,-height,0,-height*.2,0,0);
  if(tails) {
    line(-1,1,-span*.53,height*1.15);
    line(1,1,span*.62,height*1.26);
  }
  pop();
}

function addPrintGrain() {
  loadPixels();
  for(let i=0;i<pixels.length;i+=4) {
    const grain=(random()+random()-1)*16;
    pixels[i]+=grain;
    pixels[i+1]+=grain*.80;
    pixels[i+2]+=grain*.71;
  }
  updatePixels();
}
