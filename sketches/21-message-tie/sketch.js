/*
 * 《好的收到》白色方格衬衫与消息领带 / p5.js
 * 与同目录中的脚本和共享时间轴配合运行。
 * 点击暂停或继续，R 重播。
 * 衬衫左右对称。每个对话框沿用 80 × 36 的基础尺寸，气泡尾巴朝外。
 */
const WIDTH = 736, HEIGHT = 981, SCALE = 3;
const EDGE_WIDTH = 3.2;
const COLORS = {
  shirt: '#FFFFFF', grid: '#DBDEE1',
  pocket: '#FFFFFF', flap: '#FFFFFF', pocketEdge: '#C7CCD1',
  neckline: '#FFFFFF', collarEdge: '#E1E4E7', collar: '#FFFFFF'
};


function setup() {
  pixelDensity(SCALE);
  createCanvas(WIDTH,HEIGHT).parent('stage');
  noLoop();
  attachTimeline(9.6,duration,film,makeMessageTrack);
}

// 以 x = 368 为中轴，右侧所有点都由左侧生成。
function shirtParts() {
  const parts = [];
  const c = COLORS;
  const mirror = points => points.map(([x,y]) => [WIDTH-x, y]).reverse();
  function add(id, fillColor, ...polygons) {
    const edge = id === 'pockets' || id === 'flaps' ? c.pocketEdge : null;
    parts.push({id, fillColor, polygons, edge});
  }
  function pair(id, color, left) {
    add(id,color,left,mirror(left));
  }
  function central(id, color, half) {
    const back = mirror(half).filter(([x]) => x !== WIDTH/2);
    add(id,color,half.concat(back));
  }
  function box(x1,y1,x2,y2) {
    return [[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
  }

  add('shirt', c.shirt, box(0,0,WIDTH,HEIGHT));
  {
    const strips = [];
    const pitch = 64, halfWidth = 1.7;
    for (let x=WIDTH/2-pitch/2; x>0; x-=pitch) {
      const bar = box(x-halfWidth,0,x+halfWidth,HEIGHT);
      strips.push(bar,mirror(bar));
    }
    for (let y=22; y<HEIGHT; y+=pitch) {
      strips.push(box(0,y-halfWidth,WIDTH,y+halfWidth));
    }
    add('checks',c.grid,...strips);
  }

  // 口袋与翻盖。中轴处不盖色块，让方格完整贯穿。
  pair('pockets', c.pocket,
    [[0,380],[222,364],[242,634],[208,668],[34,686],[0,656]]);
  pair('flaps', c.flap,
    [[0,368],[235,350],[235,437],[209,463],[0,479]]);

  central('neckline', c.neckline, [[202,0],[345,185]]);
  pair('collar-edge',c.collarEdge,[[184,0],[338,0],[219,145]]);
  pair('collar',c.collar,[[189,0],[338,0],[219,131]]);
  return parts;
}


function drawLayer(layer){
  push();
  fill(layer.fillColor);
  if (layer.edge) {
    stroke(layer.edge);
    strokeWeight(EDGE_WIDTH);
    strokeJoin(MITER);
    strokeCap(SQUARE);
  } else noStroke();
  for (const points of layer.polygons) {
    beginShape();
    for (const [x,y] of points) vertex(x,y);
    // 袋身和翻盖延伸到画面外，边缘线不在裁切处闭合。
    if (layer.edge) endShape();
    else endShape(CLOSE);
  }
  pop();
}
function drawCompleted(){
  noStroke();
  const layers=shirtParts();
  for (const layer of layers.slice(0,-2)) drawLayer(layer);
  allBubbles();
  for (const layer of layers.slice(-2)) drawLayer(layer);
  // 对齐衬衫两侧斜边的抗锯齿，同时保留中间气泡真实的左右方向。
  const ctx=drawingContext, el=ctx.canvas;
  const side=Math.floor(el.width*260/WIDTH);
  ctx.save();
  ctx.setTransform(-1,0,0,1,el.width,0);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(el,0,0,side,el.height,0,0,side,el.height);
  ctx.restore();
}

// 左右两侧的原文相同。两句可以分开改写。
const messages = {left: '好的收到', right: '好的收到'};
const textFace = '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
const speech = {left:'#EEEEF0', right:'#9DF29F', text:'#18181B'};
const leftShape = 'M-34 -18 H34 Q40 -18 40 -12 V12 Q40 18 34 18 H-34 Q-40 18 -40 12 V7 L-45 1 Q-46 0 -45 -1 L-40 -7 V-12 Q-40 -18 -34 -18Z';
const tipMask = 'M258.24 867 H477.76 L368 969 Z';

// 从领口向下按实际宽度交叠，最后三条向中线收紧。
function makeMessages() {
  const widths = [78,91,75,56,64,77,82,87,91,94,97,100,103,106,109,112,115,118,121,124,127,130,133,136];
  const heights = widths.map(w => w * 36 / 80);
  const total = heights.reduce((sum,h)=>sum+h,0);
  const rate = (856-heights[0]/2)/(total-heights[0]/2-heights.at(-1)/2);
  let y = heights[0]/2;
  const msgs = widths.map((w,i)=>{
    const side = i%2===0 ? -1 : 1;
    if(i) y += rate*(heights[i-1]+heights[i])/2;
    const dx = w*.12*([0,.75,.75,.45,.68][i]??1);
    const lift = 18*(1-rate);
    return {x:WIDTH/2+dx*side,y,w,side,lift};
  });
  msgs.push(
    {x:359,y:900,w:119,side:-1,lift:2},
    {x:373,y:929,w:74,side:1,lift:2},
    {x:368,y:949,w:50,side:-1,lift:3.5}
  );
  return msgs;
}
function messageFont(ctx){
  ctx.textRendering='geometricPrecision';
  ctx.font='400 14px '+textFace;
  ctx.textAlign='center';
  ctx.textBaseline='alphabetic';
  const m=ctx.measureText('好的收到');
  return (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2;
}
function allBubbles(){
  const ctx = drawingContext;
  const rows = makeMessages();
  const outline = new Path2D(leftShape);
  ctx.save();
  const baseline = messageFont(ctx);
  rows.forEach(({x,y,w,side,lift},i)=>{
    if(i===rows.length-3)ctx.clip(new Path2D(tipMask));
    const scaleBy=w/80;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scaleBy,scaleBy);
    ctx.fillStyle=side<0?speech.left:speech.right;
    ctx.save();
    ctx.scale(-side,1);
    ctx.fill(outline);
    ctx.restore();
    ctx.fillStyle=speech.text;
    ctx.fillText(side<0?messages.left:messages.right,0,baseline-lift,58);
    ctx.restore();
  });
  ctx.fillStyle=speech.left;
  ctx.fillRect(348,954,40,15);
  ctx.restore();
}

// SVG 共用同一组坐标，保留每条消息为独立的文字元素。
function xmlEscape(str) {
  return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function svgText(){
  const layers = shirtParts();
  const ctx = drawingContext;
  ctx.save();
  const baseline = messageFont(ctx);
  ctx.restore();
  const rows = makeMessages();
  const out = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="736" height="981" viewBox="0 0 736 981" stroke="none">',
    '<title>好的收到 · 白衬衫与消息领带</title>',
    '<defs><clipPath id="tip"><path d="'+tipMask+'"/></clipPath></defs>'
  ];
  function layerSVG({id,fillColor,polygons,edge}) {
    const strokeAttr = edge ? ' stroke="'+edge+'" stroke-width="'+EDGE_WIDTH+'" stroke-linejoin="miter"' : '';
    const tag = edge ? 'polyline' : 'polygon';
    out.push('  <g id="'+id+'" fill="'+fillColor+'"'+strokeAttr+'>');
    for (const p of polygons) {
      const coords=p.map(([x,y])=>x+','+y).join(' ');
      out.push('    <'+tag+' points="'+coords+'"/>');
    }
    out.push('  </g>');
  }
  layers.slice(0,-2).forEach(layerSVG);
  out.push('  <g id="messages" font-family="Microsoft YaHei,PingFang SC,Noto Sans SC,sans-serif" font-size="14" font-weight="400" text-anchor="middle" text-rendering="geometricPrecision">');
  rows.forEach(({x,y,w,side,lift},i)=>{
    if (i===rows.length-3)out.push('    <g clip-path="url(#tip)">');
    const msg = side<0?messages.left:messages.right;
    const color = side<0?speech.left:speech.right;
    const width = Math.min(56,14*Array.from(msg).length);
    out.push('    <g id="bubble-'+(i+1)+'" transform="translate('+x.toFixed(4)+' '+y.toFixed(4)+') scale('+(w/80)+')">');
    out.push('      <path fill="'+color+'" transform="scale('+(-side)+' 1)" d="'+leftShape+'"/>');
    out.push('      <text x="0" y="'+(baseline-lift).toFixed(4)+'" fill="'+speech.text+'" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+xmlEscape(msg)+'</text>');
    out.push('    </g>');
  });
  out.push('    <rect x="348" y="954" width="40" height="15" fill="'+speech.left+'"/>','    </g>','  </g>');
  layers.slice(-2).forEach(layerSVG);
  out.push('</svg>');
  return out.join('\n');
}


// 13 批消息同步靠拢，最后三条收成尖角。
const starts = [.36,1.28,1.98,2.58,3.12,3.62,4.10,4.56,4.98,5.40,5.82,6.30,6.94];
const duration = 9.6;
const rows = makeMessages();
const layers = shirtParts();
const outline = new Path2D(leftShape);
const clipEnd = new Path2D(tipMask);
const sat = n=>Math.min(1,Math.max(0,n));
function easePair(n){let v=sat(n);return v*v*(3-2*v)}
function interpolatePair(a,b,q){return a+(b-a)*q}
function entry(i,t){
  const row=rows[i],wave=Math.min(12,i>>1),tip=i>=24,first=wave===0;
  const age = t-starts[wave];
  if(age<0)return null;
  const d=row.side;
  const a=rows[2*wave],b=rows[2*wave+1];
  const endX=row.x,endY=row.y;
  const fromX=i===26?72:WIDTH/2+d*(first?270:266);
  let fromY=first?68:(a.y+b.y)*.5;
  if(tip) fromY=[890,920,949][i-24];
  const initialWidth=tip?[116,108,87][i-24]:Math.max(106,Math.min(123,(a.w+b.w)*.52));
  const moveAt=first?.32:tip?.28:.20;
  const spread=first?.69:tip?.68:wave<3?.6:.53;
  const p=sat((age-moveAt)/spread);
  const q=easePair(p);
  const enter=sat(age/.225),pop=1+2.58*(enter-1)**3+1.58*(enter-1)**2;
  const settle=sat((age-moveAt-spread)/.17);
  const bump=Math.sin(Math.PI*settle)*(1-settle);
  const extra=slideBend(p);
  let x=interpolatePair(fromX,endX,q)-d*4.6*bump;
  let y=interpolatePair(fromY,endY,easePair(p*1.28));
  if(!tip)y+=d*6.5*extra;
  if(first)y+=5*extra;
  const w=interpolatePair(initialWidth,row.w,easePair(p*1.11))*pop*(1+.035*bump);
  const lift=row.lift*easePair((p-.4)/.49);
  return {i,x,y,w,lift,d,p,age,settle,alpha:easePair(age/.07)};
}
function slideBend(p) {return Math.sin(Math.PI*p)**2}
function speechItem(ctx,pose,baseline){
  if(!pose || pose.w<.1)return;
  const {x,y,w,lift,d,alpha}=pose;
  ctx.save();
  ctx.globalAlpha*=alpha;
  ctx.translate(x,y);
  ctx.scale(w/80,w/80);
  ctx.fillStyle=d<0?speech.left:speech.right;
  ctx.save();
  ctx.scale(-d,1);
  ctx.fill(outline);
  ctx.restore();
  ctx.fillStyle=speech.text;
  ctx.fillText(d<0?messages.left:messages.right,0,baseline-lift,58);
  ctx.restore();
}
function lastThree(ctx,poses,base){
  const phase=poses[26];
  if(!phase)return;
  const v=easePair((phase.p-.79)/.21);
  ctx.save();
  if(v===1)ctx.clip(clipEnd);
  else if(v>0) {
    const D=(1-v)*173;
    ctx.beginPath();ctx.moveTo(258.24-D,867);
    ctx.lineTo(477.76+D,867);ctx.lineTo(368,969+D*.93);ctx.closePath();ctx.clip();
  }
  for(let i=24;i<27;i++)speechItem(ctx,poses[i],base);
  if(v>0){
    ctx.fillStyle=speech.left;
    ctx.fillRect(348,954,40,15*v);
  }
  ctx.restore();
}
function film(t){
  if(t>=8.08){drawCompleted();return;}
  noStroke();
  for(const layer of layers.slice(0,-2)) drawLayer(layer);
  // 只镜像衬衫，左右两端飞入的消息保持各自的方向与颜色。
  const ctx=drawingContext,el=ctx.canvas;
  ctx.save();
  ctx.setTransform(-1,0,0,1,el.width,0);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(el,0,0,260*SCALE,el.height,0,0,260*SCALE,el.height);
  ctx.restore();
  const poses=rows.map((r,i)=>entry(i,t));
  ctx.save();
  const base=messageFont(ctx);
  const laid=poses[0] && poses[0].p>=1;
  if(laid){
    speechItem(ctx,poses[0],base);speechItem(ctx,poses[1],base);
  }
  ctx.restore();
  for(const layer of layers.slice(-2))drawLayer(layer);
  ctx.save();
  messageFont(ctx);
  for(let i=laid?2:0;i<24;i++) speechItem(ctx,poses[i],base);
  lastThree(ctx,poses,base);
  if(poses[0] && !laid && poses[0].p>.86){
    ctx.save();
    ctx.beginPath();
    ctx.rect(290,0,156,42);
    ctx.clip();
    ctx.globalAlpha=easePair((poses[0].p-.86)/.14);
    for(const layer of layers.slice(-2))drawLayer(layer);
    ctx.restore();
  }
  ctx.restore();
}
