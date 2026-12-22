const manuscript=document.querySelector('canvas');
const recording=new URLSearchParams(location.search).has('record');
const floor=929, tick=1/120;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const smooth=t=>{const u=clamp(t,0,1);return u*u*(3-2*u);};
const hitCanvas=document.createElement('canvas').getContext('2d');
const garments=clothes.map((item,index)=>{
  const [x0,y0,x1,y1]=item.box;
  const origin={x:Math.floor(x0)-9,y:Math.floor(y0)-9};
  const cache=document.createElement('canvas');
  cache.width=x1-origin.x+10;cache.height=y1-origin.y+10;
  const row=rows.find(entry=>index>=entry.range[0]&&index<entry.range[1]);
  const shape=new Path2D(item.d);
  const glyphs=garmentCells(item,index).filter(glyph=>hitCanvas.isPointInPath(shape,glyph.x+1.7,glyph.y));
  const anchor={x:(x0+x1)*.5,y:y0+12};
  return {item,index,origin,cache,row,shape,glyphs,anchor,dirty:true,candidates:[]};
});
for(const cloth of garments){
  const {shape,item,index,row}=cloth;
  const frontLayers=garments.slice(index+1);
  cloth.glyphs=cloth.glyphs.filter(glyph=>!frontLayers.some(front=>
    hitCanvas.isPointInPath(front.shape,glyph.x+1.5,glyph.y+row.offset-front.row.offset)));
  const [x0,y0,x1,y1]=item.box;
  cloth.candidates=cloth.glyphs.filter(glyph=>{
    const x=glyph.x,y=glyph.y;
    const vertical=(y-y0)/(y1-y0),horizontal=(x-x0)/(x1-x0);
    if(vertical<.53&&(horizontal>.18&&horizontal<.86))return false;
    if(hitCanvas.isPointInPath(shape,x-11,y)&&hitCanvas.isPointInPath(shape,x+11,y)&&
       hitCanvas.isPointInPath(shape,x,y+13)&&vertical<.77)return false;
    return true;
  });
}
function redrawCloth(cloth){
  const previous=c;
  c=cloth.cache.getContext('2d');
  c.clearRect(0,0,cloth.cache.width,cloth.cache.height);
  c.save();c.translate(-cloth.origin.x,-cloth.origin.y);
  garment(cloth.item,cloth.index,cloth.glyphs);
  c.restore();c=previous;
  cloth.dirty=false;
}
function wave(age){
  if(age<=0||age>3.55)return 0;
  const pressure=smooth(age/.22)*(1-smooth((age-.43)/1.08));
  const recoil=age>.35?Math.sin((age-.35)*8.5)*Math.exp(-(age-.35)*1.85)*.22:0;
  return Math.max(0,pressure)+recoil;
}
function shear(cloth,pressure){
  return -pressure*(.090+(cloth.index%5)*.014);
}

manuscript.remove();
new p5(p=>{
  let time=0,lastWall=0,rest=0,winds,fragments,rand,canvas,looseCount,firstRelease,lastRelease;
  const waitForCloth=cloth=>.13+(W-cloth.anchor.x)*.00148+cloth.row.offset*.0018;

  function reset(){
    time=rest=looseCount=0;winds=[];fragments=[];
    firstRelease=lastRelease=null;
    rand=seeded(28771);
    for(const cloth of garments){
      for(const glyph of cloth.glyphs)glyph.removed=false;
      cloth.dirty=true;
    }
    lastWall=performance.now();paint();
  }
  function causeWind(){
    winds.push({born:time,handled:new Set(),id:winds.length});
  }
  function pressureAt(cloth){
    let total=0;
    for(const wind of winds)total+=wave(time-wind.born-waitForCloth(cloth));
    return clamp(total,-.22,1.26);
  }
  function separate(cloth,wind){
    const available=cloth.candidates.filter(glyph=>!glyph.removed);
    if(available.length<3)return;
    const first=available[(rand()*available.length)|0];
    const other=available[(rand()*available.length)|0];
    const limit=Math.min(35,Math.max(5,Math.floor(available.length*.30)));
    const ranked=available.map(glyph=>({
      glyph,rank:Math.min(Math.hypot(glyph.x-first.x,(glyph.y-first.y)*1.18),
        Math.hypot(glyph.x-other.x,(glyph.y-other.y)*1.18)+5)+rand()*11
    }));
    ranked.sort((a,b)=>a.rank-b.rank);
    const windShear=shear(cloth,pressureAt(cloth));
    for(const {glyph} of ranked.slice(0,limit)){
      glyph.removed=true;
      const x=glyph.x+(glyph.y-cloth.anchor.y)*windShear;
      fragments.push({...glyph,x,y:glyph.y+cloth.row.offset,
        vx:-(105+rand()*176)*(wind.id%2===0?1:.87),vy:-17-rand()*57,
        tilt:0,spin:(rand()-.5)*8.2,driftPhase:rand()*Math.PI*2,
        air:true,age:0,gravity:145+rand()*89,friction:.76+rand()*.63,
        bed:floor-rand()*18
      });
    }
    looseCount+=limit;
    if(firstRelease===null)firstRelease=cloth.anchor.x;
    lastRelease=cloth.anchor.x;
    cloth.dirty=true;
  }
  function update(){
    time+=tick;
    for(const wind of winds){
      for(const cloth of garments){
        if(wind.handled.has(cloth.index)||time<wind.born+waitForCloth(cloth)+.22)continue;
        wind.handled.add(cloth.index);
        separate(cloth,wind);
      }
    }
    for(let i=fragments.length-1;i>=0;i--){
      const glyph=fragments[i];
      if(!glyph.air)continue;
      glyph.age+=tick;
      glyph.vx*=Math.exp(-glyph.friction*tick);
      glyph.vy+=glyph.gravity*tick;
      glyph.x+=(glyph.vx+Math.sin(glyph.age*8+glyph.driftPhase)*22)*tick;
      glyph.y+=glyph.vy*tick;
      glyph.tilt+=glyph.spin*tick;
      if(glyph.x<-13){fragments.splice(i,1);continue;}
      if(glyph.y<glyph.bed)continue;
      glyph.y=glyph.bed;
      if(glyph.vy>52){
        glyph.vy*=-.16;glyph.vx*=.58;glyph.spin*=.45;
      }else glyph.air=false;
    }
  }
  function paint(){
    c.fillStyle=paper;c.fillRect(0,0,W,H);
    for(const [index,row] of rows.entries()){
      let flex=0;
      for(const wind of winds)flex+=wave(time-wind.born-.45-index*.09)*2.7;
      c.save();c.translate(0,row.offset);
      rope(row.points,index,flex);
      for(let i=row.range[0];i<row.range[1];i++){
        const cloth=garments[i];
        if(cloth.dirty)redrawCloth(cloth);
        const k=shear(cloth,pressureAt(cloth));
        c.save();
        c.transform(1,0,k,1,-k*cloth.anchor.y,0);
        c.drawImage(cloth.cache,cloth.origin.x,cloth.origin.y);
        c.restore();
      }
      for(const [x,y,slant] of row.pegs)clipPeg(x,y,slant);
      c.restore();
    }
    for(const glyph of fragments)word(glyph.value,glyph.x,glyph.y,glyph.size,glyph.color,
      glyph.opacity,glyph.tilt,glyph.weight);
  }

  p.setup=()=>{
    p.pixelDensity(1);
    canvas=p.createCanvas(W,H).parent('stage').elt;
    c=p.drawingContext;
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','点击让风从右往左吹。按 R 恢复原样。');
    canvas.addEventListener('pointerdown',causeWind);
    canvas.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();causeWind();}
    });
    document.querySelector('#reset').addEventListener('click',reset);
    document.addEventListener('keydown',event=>{
      if(event.key.toLowerCase()==='r'&&!event.repeat)reset();
    });
    reset();
    if(recording)p.noLoop();
    window.laundryMotion={
      frame(){for(let i=0;i<4;i++)update();paint();},
      stats(){return {looseCount,winds:winds.length,firstRelease,lastRelease,
        airborne:fragments.filter(glyph=>glyph.air).length,settled:fragments.filter(glyph=>!glyph.air).length};}
    };
  };
  p.draw=()=>{
    if(recording)return;
    const now=performance.now();rest+=Math.min((now-lastWall)/1000,.06);lastWall=now;
    while(rest>=tick){update();rest-=tick;}
    paint();
  };
});
