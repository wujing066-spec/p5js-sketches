const W=900,H=1200,SCALE=1022/1200,TOP=4,FLOOR=1157;
const DURATION=15, STEP=1/120;
const scoreY=y=>TOP+y*SCALE;
const renderMode=new URLSearchParams(location.search).has('render');
if(renderMode) document.documentElement.dataset.render='';
const {Engine, Bodies, Body, Composite}=Matter;
const paper=score.paper, ink=score.ink;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const eased=t=>t*t*(3-2*t);

function seeded(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function canvasLayer(){
  const layer=document.createElement('canvas');
  layer.width=W;layer.height=H;
  return layer;
}
function distanceSquared(a,b,x,y){
  const dx=b.x-a.x,dy=b.y-a.y;
  const span=dx*dx+dy*dy;
  const t=span?clamp(((x-a.x)*dx+(y-a.y)*dy)/span,0,1):0;
  return (x-a.x-dx*t)**2+(y-a.y-dy*t)**2;
}
const lanes=Array.from({length:10},(_,index)=>154+Math.floor(index/2)*220+(index%2)*89);
function demoPoint(time){
  const progress=Math.max(0,(time-.72)/1.15);
  const index=Math.floor(progress);
  if(index>=lanes.length) return null;
  const t=progress-index;
  const forward=index%2===0;
  const left=index===0?191:149,right=824;
  const start=forward?left:right,end=forward?right:left;
  const y=scoreY(lanes[index]+11);
  if(t<.83){
    const q=t/.83;
    return {x:mix(start,end,q),y:y+Math.sin(q*Math.PI*2+index*.65)*5,staff:lanes[index],active:time>=.72};
  }
  const next=lanes[Math.min(lanes.length-1,index+1)];
  return {x:end,y:mix(y,scoreY(next+11),eased((t-.83)/.17)),staff:null,active:false};
}

new p5(p=>{
  const music=canvasLayer();
  const mc=music.getContext('2d');
  let ctx, canvas, simulation, rand;
  let cursor, lastPoint, demo, time, accumulator, dirty, lastFrame;
  let ripple=null;
  let particles=[], queued=[];
  let released=0;

  function reset(autoplay=false){
    demo=autoplay;time=accumulator=0;
    cursor=lastPoint=null;ripple=null;
    lastFrame=performance.now();
    particles=[];queued=[];released=0;
    rand=seeded(46218);
    for(const item of score.registeredNotes)item.live=true;
    dirty=true;
    simulation=Engine.create({enableSleeping:true,positionIterations:7,velocityIterations:4});
    simulation.gravity.y=.91;
    const boundary={isStatic:true,friction:.86,restitution:.08};
    Composite.add(simulation.world,[
      Bodies.rectangle(W/2,FLOOR+23,W+60,46,boundary),
      Bodies.rectangle(57,H/2,18,H*2,boundary),
      Bodies.rectangle(W-57,H/2,18,H*2,boundary)
    ]);
    paint();
  }
  function redrawScore(){
    mc.fillStyle=paper;mc.fillRect(0,0,W,H);
    mc.save();
    mc.translate(0,TOP);mc.scale(1,SCALE);
    mc.drawImage(score.engraving,0,0);
    score.redrawNotes(mc);
    mc.restore();
    dirty=false;
  }
  function newParticle(origin, direction, height, original=false, beat=0){
    const quarter=original?!origin.half:rand()<.71;
    const kind=original?(quarter?0:2):[0,1,1,2,3][Math.floor(rand()*5)];
    const vertical=(original?115:height)*(.8+rand()*.37);
    const side=(rand()-.5)*(original?125:318);
    const stemUp=original?origin.stemUp:kind!==0;
    const span=origin.grace?Math.abs(origin.y-origin.stemEnd):43;
    particles.push({
      x:origin.x+(original?0:(rand()-.5)*7),y:scoreY(origin.y),
      vx:side+direction*(original?55:74)+beat*12,vy:-vertical,
      gravity:755+rand()*165,angle:0,spin:(rand()-.5)*(original?5.8:8.2),
      kind,stemUp,span,grace:original&&origin.grace,body:null
    });
  }
  function detach(item,direction,speed){
    if(!item.live)return;
    item.live=false;dirty=true;released++;
    newParticle(item,direction,0,true);
    if(item.grace)return;
    const energy=clamp(speed,0,35);
    const count=energy>14?5:4;
    const offsets=[.014,.047,.112,.194,.265];
    for(let i=0;i<count;i++){
      queued.push({item,direction,beat:i-2,at:time+offsets[i]+rand()*.025,
        height:350+energy*4+rand()*190+(i%2)*28});
    }
  }
  function sweep(a,b,staff=null){
    if(!a)return;
    const dx=b.x-a.x,dy=b.y-a.y;
    const speed=Math.hypot(dx,dy);
    if(speed<.65)return;
    const direction=clamp(dx/Math.max(5,speed),-1,1);
    const nearStaff=lanes.find(y=>Math.abs(scoreY(y+14)-b.y)<37);
    if(nearStaff!==undefined&&b.x>112&&b.x<828){
      ripple={x:b.x,y:b.y,time,strength:clamp(2.4+speed*.14,2.7,7)};
    }
    for(const item of score.registeredNotes){
      if(!item.live||staff!==null&&item.staff!==staff)continue;
      const y=scoreY(item.y);
      const hit=staff===null?distanceSquared(a,b,item.x,y)<27**2:
        item.x>=Math.min(a.x,b.x)-18&&item.x<=Math.max(a.x,b.x)+18;
      if(hit)detach(item,direction,speed);
    }
  }
  function attachCollider(item){
    const offset=item.grace?8:13;
    const centeredY=item.stemUp?-offset:offset;
    const body=Bodies.rectangle(item.x-centeredY*Math.sin(item.angle),item.y+centeredY*Math.cos(item.angle),
      item.grace?7:12,item.grace?7:10,{friction:.59,frictionAir:.018,restitution:.22,sleepThreshold:54});
    Body.setAngle(body,item.angle);
    Body.setVelocity(body,{x:item.vx/60,y:Math.min(820,item.vy)/60});
    Body.setAngularVelocity(body,item.spin/60);
    Composite.add(simulation.world,body);
    item.body=body;
  }
  function advance(){
    time+=STEP;
    if(demo){
      const next=demoPoint(time);
      if(next?.active){
        const before=lastPoint?.active&&lastPoint.staff===next.staff?lastPoint:{x:next.x+(next.x<450?-3:3),y:next.y};
        sweep(before,next,next.staff);
      }
      lastPoint=cursor=next;
    }
    queued=queued.filter(pulse=>{
      if(time<pulse.at)return true;
      newParticle(pulse.item,pulse.direction,pulse.height,false,pulse.beat);
      return false;
    });
    for(const item of particles){
      if(item.body)continue;
      item.vy+=item.gravity*STEP;
      item.vx*=.9988;
      item.x+=item.vx*STEP;item.y+=item.vy*STEP;
      item.angle+=item.spin*STEP;
      if(item.x<82||item.x>818){
        item.x=clamp(item.x,82,818);item.vx*=-.67;
      }
      if(item.y>FLOOR-132&&item.vy>0)attachCollider(item);
    }
    Engine.update(simulation,STEP*1000);
  }
  function drawRipple(){
    const age=ripple?time-ripple.time:1;
    if(age>.34)return;
    const {x,y,strength}=ripple;
    const a=(1-age/.34)**2;
    const top=Math.max(0,y-36),bottom=Math.min(H,y+37);
    for(let dx=-76;dx<76;dx+=3){
      const col=Math.round(x+dx);
      const weight=(1-(dx/77)**2)**2;
      const dy=Math.sin(dx*.11-time*35)*strength*a*weight;
      if(col>=0&&col+3<W)ctx.drawImage(music,col,top,3,bottom-top,col,top+dy,3,bottom-top);
    }
  }
  function drawParticle(item){
    const {body,stemUp,kind,grace}=item;
    const angle=body?body.angle:item.angle;
    ctx.save();
    ctx.translate(body?body.position.x:item.x,body?body.position.y:item.y);
    ctx.rotate(angle);
    if(body)ctx.translate(0,(stemUp?1:-1)*(grace?8:13));
    ctx.scale(1,SCALE);
    const width=grace?3.4:7.15, height=grace?2.55:4.75;
    const stemX=(stemUp?1:-1)*(grace?3:6.25);
    const end=(stemUp?-1:1)*item.span;
    ctx.fillStyle=ctx.strokeStyle=ink;
    ctx.lineWidth=grace?1.1:1.65;
    ctx.beginPath();ctx.ellipse(0,0,width,height,-.34,0,2*Math.PI);
    if(kind===2){ctx.fillStyle=paper;ctx.fill();ctx.stroke();ctx.fillStyle=ink;}else ctx.fill();
    ctx.beginPath();ctx.moveTo(stemX,0);ctx.lineTo(stemX,end);ctx.stroke();
    if(kind===1||kind===3){
      ctx.fill(new Path2D('M6 -43 Q21 -35 13 -24 Q16 -32 6 -33 Z'));
      if(kind===3)ctx.fill(new Path2D('M6 -36 Q20 -29 11 -21 Q15 -26 6 -28 Z'));
    }
    ctx.restore();
  }
  function paint(){
    if(dirty)redrawScore();
    ctx.drawImage(music,0,0);
    drawRipple();
    for(const item of particles)drawParticle(item);
    if(cursor){
      ctx.save();
      ctx.translate(cursor.x,cursor.y);
      const path=new Path2D('M0 0 L0 24 L6 17 L12 28 L16 26 L10 15 L20 15 Z');
      ctx.fillStyle='#fffaf0';ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.lineJoin='round';
      ctx.fill(path);ctx.stroke(path);ctx.restore();
    }
  }
  function move(event){
    if(demo)return;
    if(event.pointerType==='touch'&&!event.buttons&&event.type!=='pointerdown')return;
    const rect=canvas.getBoundingClientRect();
    const next={x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
    sweep(lastPoint,next);
    lastPoint=cursor=next;
  }
  p.setup=()=>{
    p.pixelDensity(1);
    canvas=p.createCanvas(W,H).parent('stage').elt;
    ctx=p.drawingContext;
    ctx.imageSmoothingEnabled=true;
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','用鼠标划过谱面，让音符喷涌和掉落。按 R 恢复乐谱。');
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerdown',event=>{canvas.focus({preventScroll:true});move(event);});
    const clear=()=>{if(!demo)cursor=lastPoint=null;};
    canvas.addEventListener('pointerleave',clear);
    canvas.addEventListener('pointercancel',clear);
    canvas.addEventListener('pointerup',event=>{if(event.pointerType==='touch')clear();});
    document.querySelector('#demo').addEventListener('click',()=>reset(true));
    document.querySelector('#reset').addEventListener('click',()=>reset(false));
    document.addEventListener('keydown',event=>{
      if(event.key.toLowerCase()==='r'&&!event.repeat)reset(false);
    });
    reset(renderMode);
    if(renderMode){
      p.noLoop();
      window.renderFountain={
        frame(){for(let i=0;i<4;i++)advance();paint();},
        state(){return {
          released,originals:score.registeredNotes.length,
          airborne:particles.filter(item=>!item.body).length,
          inPile:particles.filter(item=>item.body&&item.body.position.y>FLOOR-100).length
        };}
      };
    }
  };
  p.draw=()=>{
    if(renderMode)return;
    const now=performance.now();
    accumulator+=Math.min((now-lastFrame)/1000,.07);
    lastFrame=now;
    while(accumulator>=STEP){
      advance();accumulator-=STEP;
    }
    if(demo&&time>=DURATION){demo=false;cursor=lastPoint=null;}
    paint();
  };
});
