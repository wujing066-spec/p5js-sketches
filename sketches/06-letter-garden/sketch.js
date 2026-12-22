const W=750,H=1000, ink='#42201f', paper='#e9e5de';
const sheet=document.querySelector('canvas');
const out=sheet.getContext('2d');
const art=document.createElement('canvas');art.width=W;art.height=H;
let c=art.getContext('2d');
const sill=655;
const alphabet='grow(){}leaf => bloom; const stem = root; for (let t of seed) { return petal; } ';
const flowerColors=['#42201f','#7c4d4c','#a2726d','#98794a','#a2726d','#7c4d4c','#c1a298'];
const leafColors=['#615a3d','#7c7358','#8f8769','#a0997d','#a3998e','#92856a','#7c7358'];
function line(points,width=1,color=ink){
  c.beginPath();c.moveTo(...points[0]);
  for(const point of points.slice(1))c.lineTo(...point);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function polygon(points,fill,width=1.3){
  c.beginPath();c.moveTo(...points[0]);
  for(const point of points.slice(1))c.lineTo(...point);
  c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=width;c.strokeStyle=ink;c.stroke();
}
function character(value,x,y,size,align='center',color=ink){
  c.font='700 '+size+'px Consolas, "Courier New", monospace';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
  c.fillText(value,x,y);
}
function outline(x,y,w,h,width){
  c.lineWidth=width;c.strokeStyle=ink;c.strokeRect(x,y,w,h);
}
function estimate(a,b,t){return a+(b-a)*t;}
function pathPoint(steps,t){
  const u=1-t, a=u*u*u,b=3*u*u*t,d=3*u*t*t,e=t*t*t;
  return [a*steps[0][0]+b*steps[1][0]+d*steps[2][0]+e*steps[3][0],
    a*steps[0][1]+b*steps[1][1]+d*steps[2][1]+e*steps[3][1]];
}
function stamp(path,box,seed,scale,color,style='petal'){
  c.save();c.clip(path);
  c.fillStyle=paper;c.fill(path);
  const row=7.1*scale,column=4.75*scale;
  for(let j=0,y=box[1];y<box[3];y+=row,j++){
    for(let i=0,x=box[0];x<box[2];x+=column,i++){
      const u=(x-box[0])/(box[2]-box[0]),v=(y-box[1])/(box[3]-box[1]);
      const grain=((i*73+j*49+seed*29+i*j*5)%97)/97;
      const fold=style==='leaf'?Math.exp(-((v-.54)**2)*34):Math.exp(-((u-.54+.11*v)**2)*28);
      const vein=Math.exp(-((u-.5-.16*Math.sin(v*2.65))**2)*176);
      const shade=Math.min(1,.18+fold*.33+v*.39+vein*.14+.12*Math.sin(u*15+v*3));
      const symbols=shade>.60?'M#B0&N8@Hw':'grow()leaf{}.+=;:o';
      const letter=grain>.79?alphabet[(i+seed+j*11)%alphabet.length]:symbols[(i+seed+j*7)%symbols.length];
      const curve=style==='leaf'?Math.sin(u*2.6)*2.5:Math.sin(u*2.8)*3.7*v;
      const size=(6.7+shade*3.85)*scale;
      c.globalAlpha=.75+shade*.25;
      character(letter,x+(j%2)*column*.28,y+curve,size,'center',color);
    }
  }
  c.restore();
}
function leaf(x,y,angle,length,seed){
  c.save();c.translate(x,y);c.rotate(angle);
  const l=length;
  const contours=[
    'M0 0 Q.32 -.28 1 -.13 Q.63 .29 0 0 Z',
    'M0 0 C.17 -.44 .72 -.42 .89 -.16 C1.04 .10 .49 .34 0 0 Z',
    'M0 0 Q.12 -.22 .30 -.20 L.34 -.26 L.46 -.23 L.53 -.28 L.63 -.23 L.77 -.25 L1 -.14 L.81 -.02 L.68 -.025 L.60 .065 L.49 .065 L.38 .12 Q.12 .11 0 0 Z',
    'M0 0 Q.25 -.25 .50 -.21 Q.70 -.22 .95 -.34 Q.94 -.13 .72 -.01 Q.53 .12 .29 .07 Z',
    'M0 0 Q.11 -.28 .35 -.25 Q.64 -.35 .88 -.16 Q.77 .03 .59 .04 Q.39 .22 0 0 Z'
  ];
  const unitPath=new Path2D(contours[seed%contours.length]);
  const path=new Path2D();
  path.addPath(unitPath,new DOMMatrix().scale(l));
  const color=leafColors[seed%leafColors.length];
  stamp(path,[-1,-l*.44,l+3,l*.28],seed,.89,color,'leaf');
  line([[1,0],[l*.63,-l*.06]],.55,color);
  c.restore();
}
function previousFlower(x,y,r,petals,angle,seed,color,form,missing=0){
  c.save();c.translate(x,y);c.rotate(angle);
  if(form==='cup'){
    c.scale(r/50,r/50);
    const layers=[
      ['M0 14 C-20 12 -35 -11 -34 -42 Q-22 -53 -9 -38 Q1 -29 0 14 Z',[-36,-51,4,16]],
      ['M0 15 C24 12 33 -11 33 -45 Q23 -52 8 -33 Q0 -20 0 15 Z',[-3,-51,35,17]],
      ['M-3 15 C-19 10 -19 -14 -13 -38 C-9 -52 3 -55 8 -45 C19 -32 19 -5 11 8 Q5 16 -3 15 Z',[-21,-55,21,18]],
      ['M-9 13 C-21 8 -29 -9 -29 -31 Q-23 -42 -13 -27 C-6 -16 4 -2 2 11 Z',[-32,-44,9,16]],
      ['M0 16 C-2 1 10 -18 23 -31 Q31 -38 29 -22 C28 -6 19 10 0 16 Z',[-4,-43,32,18]]
    ];
    for(const [i,[d,box]] of layers.entries()){
      if(missing&&i===1)continue;
      stamp(new Path2D(d),box,seed+i*9,.76,color);
    }
    c.restore();
    return;
  }
  if(form==='daisy')petals=11;
  if(form==='lily')petals=6;
  for(let p=0;p<petals;p++){
    c.rotate(Math.PI*2/petals);
    if(missing&&p>=petals-missing)continue;
    const tip=r*(.84+(p%3)*.087);
    const side=r*((form==='daisy'?.127:form==='lily'?.20:.34)+(p%2)*.025);
    const path=form==='lily'?
      new Path2D('M0 -4 Q'+(-side*1.40)+' '+(-tip*.46)+' '+(-side*.30)+' '+(-tip*.79)+
        ' Q'+(side*.33)+' '+(-tip*.94)+' '+(side*.21)+' '+(-tip*1.10)+
        ' C'+(side*1.42)+' '+(-tip*.88)+' '+(side*.90)+' '+(-tip*.43)+' 0 -4 Z'):
      form==='daisy'?
      new Path2D('M0 -5 Q'+(-side)+' '+(-tip*.43)+' '+(-side)+' '+(-tip*.80)+
        ' Q0 '+(-tip*1.19)+' '+side+' '+(-tip*.83)+' Q'+(side*.72)+' '+(-tip*.46)+' 0 -5 Z'):
      new Path2D('M0 -4 C'+(-side)+' '+(-tip*.29)+' '+(-side*1.72)+' '+(-tip*.65)+
        ' '+(-side*.95)+' '+(-tip*.86)+' Q'+(-side*.44)+' '+(-tip*1.10)+' '+(side*.15)+' '+(-tip*.98)+
        ' Q'+(side*.78)+' '+(-tip*1.05)+' '+(side*.99)+' '+(-tip*.78)+
        ' C'+(side*1.50)+' '+(-tip*.53)+' '+(side*.70)+' '+(-tip*.36)+' 0 -4 Z');
    stamp(path,[-side*1.9,-tip*1.13,side*1.9,1],p*9+seed,.78+r*.0015,color);
  }
  c.rotate(-Math.PI*2);
  const center=Math.max(5,r*(form==='daisy'?.245:.18));
  const disk=new Path2D();
  disk.ellipse(0,0,center,center*.78,0,0,Math.PI*2);
  stamp(disk,[-center,-center,center+1,center+1],seed+11,.72,color);
  const filaments=form==='lily'?6:9;
  for(let i=0;i<filaments;i++){
    const a=i*Math.PI*2/filaments;
    const length=center*(form==='lily'?2.14:1.16);
    if(form==='lily'){
      for(let k=1;k<=3;k++){
        const d=length*k/3;
        character(k===3?'o':':',d*Math.cos(a),d*Math.sin(a),Math.max(6,r*.14),'center',color);
      }
    }else character(i%2?'·':'+',length*Math.cos(a),length*Math.sin(a),Math.max(5.5,r*.12),'center',color);
  }
  c.restore();
}
const study=document.createElement('canvas');
study.width=study.height=192;
const mask=study.getContext('2d',{willReadFrequently:true});
const deep=[[0,.94],[.28,.74],[.58,.37],[.78,.15],[1,.56]];
const light=[[0,.79],[.35,.54],[.70,.13],[.88,.09],[1,.43]];
function wash(path,x,y,xx,yy,tones){
  const gradient=mask.createLinearGradient(x,y,xx,yy);
  for(const [at,tone] of tones){
    const gray=Math.round(255*(1-tone));
    gradient.addColorStop(at,'rgb('+gray+','+gray+','+gray+')');
  }
  mask.fillStyle=gradient;mask.fill(new Path2D(path));
}
function crease(path,shade,width){
  const gray=Math.round(255*(1-shade));
  mask.strokeStyle='rgb('+gray+','+gray+','+gray+')';mask.lineWidth=width;
  mask.lineCap='round';mask.stroke(new Path2D(path));
}
function studyFlower(form,missing){
  if(form==='cup'){
    wash('M0 32 C-28 28 -52 5 -47 -38 Q-31 -49 -17 -23 Q-8 -48 5 -53 Q25 -54 29 -23 Q38 -47 49 -40 C55 -5 29 29 0 32Z',0,33,3,-54,deep);
    wash('M-5 31 C-20 22 -38 -7 -31 -43 Q-22 -53 -12 -42 C7 -22 19 12 8 29Z',0,29,-23,-48,light);
    if(!missing)wash('M4 33 C3 8 21 -14 38 -36 Q47 -44 50 -35 C51 -4 30 24 4 33Z',8,30,43,-44,deep);
    wash('M0 34 C-20 30 -44 15 -44 -25 Q-27 -20 -14 -12 C4 -5 18 4 20 18 Q16 31 0 34Z',2,34,-39,-19,light);
    crease('M-32 -16 Q-21 11 -4 25 M-18 -8 Q-12 8 6 25 M31 -25 Q25 1 10 23',.35,1.15);
    return;
  }
  if(form==='daisy'){
    mask.save();mask.scale(1,.78);
    for(let i=0;i<14;i++){
      if(missing&&i>=14-missing)continue;
      const length=46+i%5*2.6;
      mask.save();mask.rotate(i*Math.PI/7);
      wash('M-3 -8 C-12 -24 -11 '+(-length+7)+' -3 '+(-length-2)+' Q3 '+(-length-7)+
        ' 8 '+(-length-1)+' C13 '+(-length+9)+' 9 -20 4 -8 Z',0,-9,0,-length,i%3?light:deep);
      mask.restore();
    }
    mask.restore();
  }else{
    const lily=[
      ['M0 3 Q-24 -7 -59 -3 C-52 -11 -42 -13 -36 -22 Q-21 -22 -3 -4Z',-54,-11],
      ['M0 0 C-19 -12 -32 -41 -24 -63 C-14 -51 -3 -51 2 -34 Q10 -17 0 0Z',-24,-62],
      ['M0 5 C7 -24 24 -58 53 -55 Q39 -39 37 -24 C33 -9 16 4 0 5Z',52,-54],
      ['M0 4 C17 -7 50 -9 67 -2 Q59 3 52 13 C31 24 13 16 0 4Z',64,1],
      ['M-1 4 C13 12 29 23 36 49 Q20 40 9 39 C-5 29 -9 16 -1 4Z',36,49],
      ['M1 1 C-8 20 -22 42 -50 46 Q-46 38 -44 27 C-36 12 -16 5 1 1Z',-50,45]
    ];
    const poppy=[
      ['M0 4 C-25 7 -54 -1 -59 -23 Q-62 -40 -44 -41 Q-30 -48 -20 -31 Q-7 -32 0 4Z',-52,-35],
      ['M0 4 Q-22 -16 -23 -39 C-22 -48 -8 -55 2 -56 Q23 -57 35 -48 C43 -34 24 -6 0 4Z',7,-55],
      ['M0 -1 C23 -22 47 -29 56 -11 Q64 4 48 21 Q20 35 0 6Z',53,9],
      ['M0 1 C-14 6 -32 12 -31 28 Q-28 48 -7 52 C12 56 36 43 38 28 Q31 11 0 1Z',12,49]
    ];
    const petals=form==='lily'?lily:poppy;
    for(const [i,[d,x,y]] of petals.entries()){
      if(missing&&i===0)continue;
      wash(d,0,4,x,y,i%2?light:deep);
      for(let j=-1;j<=1;j++)crease('M0 4 Q'+(x*.44+j*7)+' '+(y*.58-5)+' '+(x*.81+j*2)+' '+y*.81,i%2?.27:.39,1.25);
    }
    if(form==='lily'){
      for(const [x,y] of [[-20,-24],[-9,-31],[-3,-27],[9,-31],[19,-24],[25,-16]]){
        crease('M0 7 Q'+x*.44+' '+(y*.34-5)+' '+x+' '+y,.81,1.6);
        crease('M'+(x-2)+' '+(y-1)+' l4 1.2',1,3);
      }
      return;
    }
  }
  mask.beginPath();mask.ellipse(0,1,form==='daisy'?13:11,8,-.12,0,Math.PI*2);
  mask.fillStyle='#222';mask.fill();
  for(let i=0;i<19;i++){
    const a=i*2.39996,d=4+i%5*1.64;
    crease('M'+d*Math.cos(a)+' '+d*Math.sin(a)*.68+' l1.9 .8',i%4===0?.21:.55,1.4);
  }
}
function flower(x,y,r,petals,angle,seed,color,form,missing=0){
  mask.setTransform(1,0,0,1,0,0);
  mask.fillStyle='#fff';mask.fillRect(0,0,192,192);
  mask.translate(96,96);mask.rotate(angle);mask.scale(1.18,1.18);
  studyFlower(form,0);
  const pixels=mask.getImageData(0,0,192,192).data;
  const ramp=' .,:;=+x0O@#';
  const stepX=3.35,stepY=4.6,range=r*1.50;
  for(let j=0,dy=-range;dy<range;j++,dy+=stepY){
    for(let i=0,dx=-range;dx<range;i++,dx+=stepX){
      const sx=Math.floor(96+dx*62/r),sy=Math.floor(96+dy*62/r);
      const darkness=1-pixels[(sy*192+sx)*4]/255;
      const threshold=(((i%4)*7+(j%4)*11+seed)%17)/17;
      if(darkness<.075||darkness<.31&&threshold>darkness*2.6)continue;
      const wornX=r*(-.46+.18*Math.sin(seed));
      const wornY=r*(-.36+.26*Math.cos(seed*.8));
      const worn=Math.exp(-(((dx-wornX)/(.42*r))**2+((dy-wornY)/(.32*r))**2));
      if(missing&&worn>.45&&threshold<worn*.64)continue;
      const weight=Math.min(ramp.length-1,Math.round(darkness*(ramp.length-2)+1));
      const glyph=darkness>.48&&(i+j*2)%4===0?
        alphabet[(i+seed+j*13)%alphabet.length]:ramp[weight];
      if(missing)c.globalAlpha=1-worn*.58;
      character(glyph,x+dx,y+dy,6.25,'center',color);
    }
  }
  c.globalAlpha=1;
}
const flowers=[
  [202,482,30,6,'poppy'],[249,393,57,5,'cup'],[299,486,36,6,'daisy'],[364,350,73,6,'lily'],
  [421,441,25,5,'daisy'],[490,392,61,6,'poppy'],[549,465,41,6,'daisy'],
  [208,557,24,5,'daisy'],[264,528,22,7,'poppy'],[346,545,49,6,'poppy'],
  [399,499,29,5,'daisy'],[465,546,41,6,'cup'],[527,533,24,6,'lily'],
  [247,599,31,5,'daisy'],[310,593,15,5,'daisy'],[411,600,21,5,'cup'],[556,599,29,5,'poppy'],
  [169,548,28,6,'poppy'],[205,430,24,5,'daisy'],[298,413,22,5,'lily'],[429,372,29,6,'daisy'],
  [553,411,26,5,'cup'],[587,515,30,6,'lily'],[602,581,24,5,'daisy'],[376,586,25,6,'daisy']
].map(([x,y,r,n,form],index)=>{
  const baseX=estimate(x,374,.19)+(index%3-1)*15;
  return {
    p:[[baseX,655],[baseX-14+(index%4)*9,y+82],[x+10,y+53],[x,y]],
    r,n,form,a:(index%7-3)*.15,color:flowerColors[index%flowerColors.length]
  };
});
function stems(items,seed,wind=false){
  for(const [index,item] of items.entries()){
    const points=item.p;
    const segments=Math.ceil(Math.hypot(points[3][0]-points[0][0],points[3][1]-points[0][1])/6);
    for(let j=0;j<=segments;j++){
      const t=j/segments,[x,y]=pathPoint(points,t),[xx,yy]=pathPoint(points,Math.min(t+.012,1));
      c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x)+Math.PI/2);
      character('|/;:'.at(j%4),0,0,11.8,'center',leafColors[index%leafColors.length]);c.restore();
    }
    for(const [leafIndex,[t,sign]] of [[.19,1],[.33,-1],[.49,1],[.64,-1],[.79,1]].entries()){
      const [x,y]=pathPoint(points,t),[xx,yy]=pathPoint(points,t+.02);
      const orientation=Math.atan2(yy-y,xx-x)+sign*(.9+(index%3)*.11);
      const length=(leafIndex>=3?19:27)+(index*7+leafIndex*11)%24;
      leaf(x,y,orientation,length,seed+index*11+leafIndex*9+sign);
    }
  }
  for(const [index,item] of items.entries()){
    flower(...item.p[3],item.r,item.n,item.a,seed+index*13,item.color,item.form,
      wind&&index%3!==1?1+(index%3===2?1:0):0);
  }
}
function loosePetal(x,y,angle,length,seed,color){
  c.save();c.translate(x,y);c.rotate(angle);
  const path=new Path2D('M0 0 Q'+length*.14+' '+(-length*.43)+' '+length+' '+(-length*.10)+
    ' Q'+length*.6+' '+length*.44+' 0 0 Z');
  stamp(path,[-2,-length*.30,length+2,length*.24],seed,Math.max(.67,length/39),color);
  c.restore();
}
function gust(){
  const current=[
    [[551,457],[403,448],[214,447],[-28,530]],
    [[481,506],[356,493],[192,532],[-44,710]],
    [[522,567],[387,559],[164,664],[-34,911]],
    [[535,466],[377,514],[236,627],[53,1012]]
  ];
  let seed=478;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const [stream,path] of current.entries()){
    const count=stream===3?13:18;
    for(let i=1;i<=count;i++){
      const t=(i-.35+rand()*.62)/count;
      const [x,y]=pathPoint(path,t),[nx,ny]=pathPoint(path,Math.min(t+.035,1));
      const angle=Math.atan2(ny-y,nx-x)+(rand()-.5)*1.85;
      loosePetal(x,y+(rand()-.5)*42,angle,15+rand()*21,i*7+stream,
        flowerColors[(i+stream*3)%flowerColors.length]);
    }
  }
}
function scene(index){
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  c.save();c.translate(375,440);c.scale(1.075,1.075);c.translate(-375,-440);
  c.save();c.beginPath();c.rect(0,0,W,sill);c.clip();
  if(index===0){
    const early=flowers.map((item,i)=>{
      const growth=i<7?.28+(i%3)*.13:.65+(i%3)*.13;
      return {...item,p:item.p.map(([x,y])=>[x,estimate(sill,y,growth)]),r:item.r*growth};
    });
    stems(early,5);
  }else stems(flowers,5,index===2);
  c.restore();
  line([[-2,sill],[W+2,sill]],1.6,'#7c7358');
  if(index===2)gust();
  c.restore();
}
const mode=new URLSearchParams(location.search);
if(!mode.has('board')){
  sheet.replaceWith(art);
  prepareAnimation();
}else if(mode.has('hero')){
  scene(1);
  sheet.replaceWith(art);
}else{
  out.fillStyle='#ececeb';out.fillRect(0,0,sheet.width,sheet.height);
  const labels=['字符花从横线长出','花开，显出不同的花型','一阵风，花瓣向左下飘落'];
  for(const [i,label] of labels.entries()){
    const x=36+i*556,y=30;
    scene(i);
    out.drawImage(art,x,y+42,532,709.33);
    out.font='600 24px "Microsoft YaHei", sans-serif';out.fillStyle=ink;
    out.fillText(label,x,y+26);
  }
}
window.codeWindowReady=true;

function prepareAnimation(){
  const clamp=t=>Math.min(1,Math.max(0,t));
  const smooth=t=>{const s=clamp(t);return s*s*(3-2*s);};
  let seed=50819;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function sprite(width,height,draw){
    const saved=c,layer=document.createElement('canvas');
    layer.width=width;layer.height=height;
    c=layer.getContext('2d');
    c.translate(width/2,height/2);
    draw();
    c=saved;
    return layer;
  }
  function place(image,x,y,angle=0,scale=1,scaleY=scale,opacity=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scaleY);
    c.globalAlpha=opacity;
    c.drawImage(image,-image.width/2,-image.height/2);
    c.restore();
  }
  const plants=flowers.map((item,index)=>{
    const tall=clamp((sill-item.p[3][1]-50)/245);
    const end=2.35+tall*1.27+rand()*.78;
    const initial=index%6===2?.29:index%5===1?.16:.035;
    const timing={end,initial,delay:initial>.1?0:rand()*.50};
    const size=Math.ceil(item.r*3.1)+8;
    const bloomImages=[0,1].map(missing=>sprite(size,size,
      ()=>flower(0,0,item.r,item.n,item.a,5+index*13,item.color,item.form,missing)));
    const leaves=[[.19,1],[.33,-1],[.49,1],[.64,-1],[.79,1]].map(([t,side],i)=>({
      t,side,image:sprite(112,66,()=>{
        leaf(0,0,0,(i>=3?19:27)+(index*7+i*11)%24,5+index*11+i*9+side);
      })
    }));
    const tip=item.p[3];
    const release=7.62+(600-tip[0])*.0032+rand()*.23;
    return {item,index,timing,leaves,bloomImages,release};
  });
  function bend(plant,time,growth){
    const local=time-plant.release;
    const arrival=smooth((local+.30)/.63);
    const wind=arrival*(1-smooth((local-.22)/1.34));
    const recoil=local>.45?Math.exp(-(local-.45)*1.36)*Math.sin((local-.45)*5)*3.1:0;
    const breath=Math.sin(time*1.72+plant.index*.71)*(1.1+plant.item.r*.035);
    return (breath-wind*(7.4+plant.item.r*.087)+recoil)*growth;
  }
  function point(plant,t,time,growth){
    const [x,y]=pathPoint(plant.item.p,t);
    const scale=t*t;
    return [x+bend(plant,time,growth)*scale,y+Math.sin(time*1.28+plant.index)*1.6*scale];
  }
  const airborneLetters=plants.flatMap(plant=>{
    const count=plant.item.r>45?10:6;
    return Array.from({length:count},(_,index)=>{
      const start=plant.release+index*(.061+rand()*.038);
      const [ox,oy]=point(plant,1,start,1);
      const r=plant.item.r;
      const angle=rand()*Math.PI*2;
      const x=ox-r*.29+Math.cos(angle)*r*.37,y=oy-r*.22+Math.sin(angle)*r*.31;
      const size=9.7+rand()*8.2,rotation=(rand()-.5)*1.8;
      const vx=137+rand()*162, gravity=72+rand()*119, lift=14+rand()*48;
      const spin=(rand()-.47)*4.7, wave=rand()*Math.PI*2;
      const letters='growbloomleafpetalWnarystFxo';
      const glyph=letters[Math.floor(rand()*letters.length)];
      const image=sprite(34,34,()=>character(glyph,0,0,size,'center',plant.item.color));
      return {start,x,y,vx,gravity,lift,spin,wave,image,rotation};
    });
  });
  function frame(time){
    c.fillStyle=paper;c.fillRect(0,0,W,H);
    c.save();c.translate(375,440);c.scale(1.075,1.075);c.translate(-375,-440);
    c.save();c.beginPath();c.rect(-100,0,W+200,sill);c.clip();
    for(const plant of plants){
      const {item,index,timing,leaves,bloomImages,release}=plant;
      const growth=estimate(timing.initial,1,smooth((time-timing.delay)/timing.end));
      const segments=Math.ceil(Math.hypot(item.p[3][0]-item.p[0][0],item.p[3][1]-item.p[0][1])/6);
      for(let j=0;j<=segments*growth;j++){
        const t=j/segments,[x,y]=point(plant,t,time,growth),[xx,yy]=point(plant,Math.min(1,t+.012),time,growth);
        c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x)+Math.PI/2);
        character('|/;:'.at(j%4),0,0,11.8,'center',leafColors[index%leafColors.length]);c.restore();
      }
      for(const [i,entry] of leaves.entries()){
        const {t,side,image}=entry, open=smooth((growth-t)/.19);
        if(open<.018)continue;
        const [x,y]=point(plant,t,time,growth),[xx,yy]=point(plant,t+.02,time,growth);
        const orientation=Math.atan2(yy-y,xx-x)+side*(.9+(index%3)*.11)
          +Math.sin(time*2.1+i+index)*.045;
        place(image,x,y,orientation,.47+.53*open,open);
      }
    }
    for(const plant of plants){
      const {item,timing,bloomImages,release}=plant;
      const growth=estimate(timing.initial,1,smooth((time-timing.delay)/timing.end));
      const open=smooth((time-timing.end*.66)/(timing.end*.34+.46));
      if(growth<.58||open<.02)continue;
      const [x,y]=point(plant,growth,time,growth);
      const drift=bend(plant,time,growth);
      const erosion=smooth((time-release-.07)/.59);
      const sx=.16+.84*open,sy=.47+.53*open;
      if(erosion<1)place(bloomImages[0],x,y,drift*.012,sx,sy,1-erosion);
      if(erosion>0)place(bloomImages[1],x,y,drift*.012,sx,sy,erosion);
    }
    c.restore();
    line([[-2,sill],[W+2,sill]],1.6,'#7c7358');
    for(const petal of airborneLetters){
      const dt=time-petal.start;
      if(dt<0)continue;
      const horizontal=petal.vx*(dt+.29*(1-Math.exp(-dt*2.9)));
      const down=Math.max(0,dt-.26);
      const x=petal.x-horizontal-9*Math.sin(dt*4+petal.wave)*smooth(dt/.18);
      const y=petal.y-petal.lift*dt*Math.exp(-dt*1.7)+petal.gravity*down*down*.47+
        13*Math.sin(dt*4.8+petal.wave)*smooth(dt/.35);
      if(x<-55||y>H+55)continue;
      const flutter=.66+.34*Math.abs(Math.cos(dt*5.2+petal.wave));
      place(petal.image,x,y,petal.rotation+dt*petal.spin,.98,flutter);
    }
    c.restore();
  }
  window.renderCodeFlowers=number=>frame(number/30);
  frame(0);
}
