const score = (() => {

const engraving=document.createElement('canvas'); engraving.width=900; engraving.height=1200; let c=engraving.getContext('2d');
const dynamic=true;
const registeredNotes=[], decorations=[];
const paper='#f5f0e5', ink='#28251f', soft='#645b4e', rule='#b4a594';
c.fillStyle=paper;c.fillRect(0,0,900,1200);
function text(value,x,y,font,color=ink,align='left'){
  c.fillStyle=color;c.font=font;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(value,x,y);
}
function line(x,y,xx,yy,width=1,color=ink){
  c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function dot(x,y,r,color=ink){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function note(x,staff,pitch,half=false,stemUp=false,stemEnd){
  const y=staff+52-pitch*6.5;
  const sx=x+(stemUp?6.25:-6.25);
  if(dynamic){
    const item={x,y,staff,pitch,half,stemUp,stemEnd,live:true,grace:false};
    registeredNotes.push(item);
    return {x:sx,y,item};
  }
  drawEngravedNote(x,staff,pitch,half,stemUp,stemEnd);
  return {x:sx,y};
}
function drawEngravedNote(x,staff,pitch,half,stemUp,stemEnd){
  const y=staff+52-pitch*6.5;
  if(pitch<0) for(let n=-2;n>=pitch;n-=2) line(x-11,staff+52-n*6.5,x+11,staff+52-n*6.5,1.45);
  if(pitch>8) for(let n=10;n<=pitch;n+=2) line(x-11,staff+52-n*6.5,x+11,staff+52-n*6.5,1.45);
  c.beginPath();c.ellipse(x,y,7.15,4.75,-.34,0,Math.PI*2);
  c.fillStyle=half?paper:ink;c.fill();
  if(half){c.lineWidth=2.1;c.strokeStyle=ink;c.stroke();}
  const sx=x+(stemUp?6.25:-6.25);
  line(sx,y,sx,stemEnd??y+(stemUp?-43:43),1.65);
}
function staff(y0,y1,first){
  for(const y of [y0,y1]) for(let i=0;i<5;i++) line(88,y+i*13,812,y+i*13,1);
  line(88,y0,88,y1+52,1.65);
  c.fillStyle=ink;
  const brace=new Path2D('M81 '+y0+' C65 '+(y0+11)+' 74 '+(y0+55)+' 59 '+(y0+69)+
     ' C74 '+(y0+77)+' 65 '+(y1+39)+' 81 '+(y1+52)+' C70 '+(y1+33)+' 79 '+(y0+81)+' 64 '+(y0+69)+
     ' C79 '+(y0+55)+' 70 '+(y0+16)+' 81 '+y0+' Z');
  c.fill(brace);
  text('𝄞',98,y0+48,'75px "Segoe UI Symbol"');
  text('𝄢',98,y1+39,'62px "Segoe UI Symbol"');
  if(first) for(const y of [y0,y1]){
    text('2',168,y+23,'bold 28px Georgia',ink,'center');
    text('4',168,y+49,'bold 28px Georgia',ink,'center');
  }
}

const phrase=[
  [[5,5],[3,10]],[[9,9],[12,10]],[[10,10],[13,10]],
  [[9,9],[12,10]],[[8,8],[11,9]],[[7,7],[10,8]]
];
const measures=[
  ...phrase,[[6,6,7],[6,7]],[[5],[3]],
  [[9,9],[12,7]],[[8,8],[11,7]],[[7,7],[10,7]],[[6,6],[9,7]],
  [[9,9],[12,7]],[[8,8],[11,7]],[[7,7,8],[10,10,11]],[[7,6],[10,9]],
  ...phrase,[[6,6,7],[6,7]],[[5],[3]]
];
const counts=[5,5,6,4,4];
const ornaments=new Map([[14,[8,7,6]],[22,[7,6,5]]]);
const dotted=new Set([6,14,22]);
const marks=[];

function beam(a,b,y1,y2){
  c.beginPath();c.moveTo(a,y1-2.7);c.lineTo(b,y2-2.7);
  c.lineTo(b,y2+2.7);c.lineTo(a,y1+2.7);c.closePath();c.fillStyle=ink;c.fill();
  line(b-10,y2-7,b,y2-8.4,3.7);
}
function dottedPair(x1,x2,y,p1,p2){
  const y1=y+61,y2=y+54;
  const a=note(x1,y,p1,false,false,y1),b=note(x2,y,p2,false,false,y2);
  const draw=()=>{
    if(!dynamic||a.item.live) dot(x1+12,a.y-(p1%2===0?4:0),2.1);
    if(!dynamic||a.item.live&&b.item.live) beam(a.x,b.x,y1,y2);
  };
  if(dynamic) decorations.push(draw); else draw();
}
function graceNotes(x,y,pitches){
  const start=y+52-pitches[0]*6.5-21;
  const pieces=[];
  for(const [i,pitch] of pitches.entries()){
    const gx=x+i*9,gy=y+52-pitch*6.5;
    pieces.push({x:gx,y:gy,staff:y,grace:true,stemUp:true,stemEnd:start+i*3.1,live:true});
  }
  const draw=()=>{
    for(const item of pieces){
      if(!item.live)continue;
      c.beginPath();c.ellipse(item.x,item.y,3.4,2.55,-.36,0,Math.PI*2);c.fillStyle=ink;c.fill();
      line(item.x+3,item.y,item.x+3,item.stemEnd,1.1);
    }
    if(pieces.every(item=>item.live)) for(const d of [0,3,6]) line(x+3,start+d,x+21,start+6.2+d,1.4);
  };
  if(dynamic){registeredNotes.push(...pieces);decorations.push(draw);}else draw();
}
function barline(x,y,b,repeatBefore,repeatAfter){
  if(!repeatBefore){line(x,y,x,b+52,1.16);return;}
  line(x-6,y,x-6,b+52,1.18);line(x,y,x,b+52,3.6);
  for(const origin of [y,b]) for(const d of [19.5,32.5]){
    dot(x-13,origin+d,2.1);
    if(repeatAfter) dot(x+9,origin+d,2.1);
  }
}
function slur(x1,y1,x2,y2,lift){
  const dx=x2-x1;
  c.beginPath();c.moveTo(x1,y1);c.bezierCurveTo(x1+dx*.25,y1-lift,x2-dx*.30,y2-lift,x2,y2);
  c.lineWidth=1.2;c.strokeStyle=ink;c.stroke();
}

text('Ah, vous dirai-je, maman',450,83,'italic 36px Georgia',ink,'center');
text('Moderato',200,132,'italic 19px Georgia');
let from=0;
for(const [row,count] of counts.entries()){
  const y=154+row*220, b=y+89, start=row===0?190:151;
  staff(y,b,row===0);
  if(row===0) text('mf',205,y+77,'bold italic 20px Georgia');
  const weights=Array.from({length:count},(_,i)=>{
    const measure=from+i;
    return ornaments.has(measure)?1.57:dotted.has(measure)?1.22:1;
  });
  const unit=(812-start)/weights.reduce((sum,n)=>sum+n,0);
  let left=start;
  for(const [i,weight] of weights.entries()){
    const m=from+i,width=unit*weight,right=left+width;
    const [top,low]=measures[m], grace=ornaments.get(m);
    const x1=left+width*.23,x2=left+width*(grace?.61:.55),x3=left+width*.81;
    marks[m]={x1,x2,y};
    const long=m===7||m===23;
    note(x1,y,top[0],long);
    note(x1,b,low[0],long,low[0]<=4||m===15);
    if(m===15) note(x1,b,7,true);
    if(dotted.has(m)){
      if(grace) graceNotes(x2-30,y,grace);
      dottedPair(x2,x3,y,top[1],top[2]);
      if(m===14) dottedPair(x2,x3,b,low[1],low[2]);
      else note(x2,b,low[1]);
    }else if(!long){
      const next=left+width*.69;
      note(next,y,top[1]);
      note(next,b,low[1],false,m===15);
    }
    barline(right,y,b,long,m===7);
    left=right;
  }
  from+=count;
}
for(const [first,last,lift] of [[6,7,15],[14,15,28],[22,23,23]]){
  const a=marks[first],end=marks[last];
  const x=first===6?a.x2-3:a.x2-29;
  const draw=()=>slur(x,a.y+8,end.x1-2,end.y+10,lift);
  if(dynamic) decorations.push(()=>{
    if(registeredNotes.some(n=>n.live&&n.staff===end.y&&Math.abs(n.x-end.x1)<1))draw();
  });else draw();
}
const bassSlur=()=>slur(marks[14].x2,marks[14].y+98,marks[15].x1+25,marks[15].y+94,18);
if(dynamic) decorations.push(()=>{
  if(registeredNotes.some(n=>n.live&&n.staff===marks[15].y+89&&Math.abs(n.x-marks[15].x1)<1))bassSlur();
});else bassSlur();
function redrawNotes(target){
  const previous=c;
  c=target;
  for(const item of registeredNotes){
    if(item.live&&!item.grace) drawEngravedNote(item.x,item.staff,item.pitch,item.half,item.stemUp,item.stemEnd);
  }
  for(const draw of decorations)draw();
  c=previous;
}
window.mozartLayoutReady=true;

return {engraving, registeredNotes, redrawNotes, ink, paper};
})();
