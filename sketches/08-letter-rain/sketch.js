const WIDTH=738,HEIGHT=1312;
const BLUE=[97,143,246],PINK=[227,199,247];
const stars=[
  [566,57,13,144],[500,198,12,184],[70,309,12,162],[313,419,13,177],
  [641,414,13,185],[607,438,12,128],[502,481,13,151],[234,547,11,181],
  [499,583,14,139],[536,684,13,153],[641,668,12,139],[17,698,14,188],
  [636,822,14,160],[60,859,13,159],[325,953,13,163],[274,984,15,174],
  [141,1009,14,155],[383,1058,15,187],[472,1224,14,163],[429,1247,13,161]
];
const constellations=[
  [141,87,44,33,67],[559,331,49,39,70],[133,634,47,38,69],
  [497,1008,56,43,62],[157,1205,49,51,87]
];
const alphabet='RACELTOYHDSKPNVXBFZU';
function seeded(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function rgba(color,alpha){
  return 'rgba('+color.join(',')+','+alpha+')';
}
function layer(){
  const canvas=document.createElement('canvas');
  canvas.width=WIDTH;canvas.height=HEIGHT;
  return canvas.getContext('2d');
}
function orb(ctx,x,y,radius,color,opacity){
  const paint=ctx.createRadialGradient(x,y,0,x,y,radius);
  paint.addColorStop(0,rgba(color,opacity));
  paint.addColorStop(.34,rgba(color,opacity*.53));
  paint.addColorStop(1,rgba(color,0));
  ctx.fillStyle=paint;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
}
function trace(ctx,x,y,length,radius,alpha,drift){
  ctx.save();
  ctx.translate(x,y);
  const paint=ctx.createLinearGradient(0,-length,0,0);
  paint.addColorStop(0,rgba(PINK,0));
  paint.addColorStop(.23,rgba(PINK,alpha*.14));
  paint.addColorStop(.59,rgba(PINK,alpha*.48));
  paint.addColorStop(1,rgba(PINK,alpha));
  ctx.fillStyle=paint;
  ctx.beginPath();
  ctx.moveTo(drift,-length);
  ctx.bezierCurveTo(drift*.71-radius*.65,-length*.66,-radius,-length*.22,-radius*.29,0);
  ctx.lineTo(radius*.29,0);
  ctx.bezierCurveTo(radius,-length*.22,drift*.71+radius*.65,-length*.66,drift,-length);
  ctx.closePath();ctx.fill();ctx.restore();
}
function fallingLetter(ctx,item,opacity){
  const {letter,x,y,r,vx,vy,bounced,tail}=item;
  const length=bounced?Math.min(34,Math.hypot(vx,vy)*.155):tail*(.45+Math.min(1,vy/650)*.55);
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(-vx,vy));
  const drift=bounced?0:item.drift;
  trace(ctx,0,0,length*1.2,r*(bounced?1.15:2),.14,drift);
  trace(ctx,0,0,length,r*.93,.27,drift);
  if(!bounced)trace(ctx,0,0,length*.92,r*.35,.38,drift);
  ctx.restore();
  orb(ctx,x,y,r*(bounced?2.8:4.4),PINK,bounced?.32:.40);
  orb(ctx,x,y,r*1.9,PINK,.58);
  ctx.save();
  ctx.translate(x,y);
  if(bounced)ctx.rotate(item.angle);
  ctx.fillStyle='#f1d8fb';
  ctx.font='bold 28px Consolas, "Courier New", monospace';
  ctx.textAlign='center';
  const height=ctx.measureText('H').actualBoundingBoxAscent;
  ctx.fillText(letter,0,height/2);
  ctx.restore();
  ctx.restore();
}
function dust(cx,cy,rx,ry,count,rng){
  const dots=[];
  for(let i=0;i<count;i++){
    const angle=rng()*Math.PI*2,d=Math.sqrt(-2*Math.log(Math.max(.012,rng())))*.75;
    const x=cx+rx*Math.cos(angle)*d;
    const y=cy+ry*Math.sin(angle)*d;
    const r=.48+rng()**2*2.45;
    const opacity=.34+rng()*.57;
    dots.push({x,y,r,opacity,phase:(i*2.399963+cx*.037)%6.283,
      frequency:1.1+(i%13)*.14,tint:i%9===0?'#f6dcf9':'#e3c7f7'});
  }
  return {cx,cy,radius:rx*2.3,dots,phase:cx*.041+cy*.018,frequency:.88+(cy%4)*.12};
}
function backdrop(ctx){
  const rng=seeded(82502),base=layer(),light=layer();
  const cloud=seeded(1501);
  const grid=Array.from({length:13},()=>Array.from({length:8},()=>cloud()*2-1));
  const grad=base.createImageData(WIDTH,HEIGHT);
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=x=>x*x*(3-2*x);
  for(let y=0;y<HEIGHT;y++){
    const v=y/(HEIGHT-1)*11,gy=Math.floor(v),dv=ease(v-gy);
    for(let x=0;x<WIDTH;x++){
      const u=x/(WIDTH-1)*6,gx=Math.floor(u),du=ease(u-gx);
      const mist=mix(mix(grid[gy][gx],grid[gy][gx+1],du),mix(grid[gy+1][gx],grid[gy+1][gx+1],du),dv);
      const bright=mist*9+(Math.cos(x*.017+y*.0037)+Math.sin(x*.042-y*.006))*1.9;
      const grain=(rng()+rng()+rng()-1.5)*32;
      const at=(y*WIDTH+x)*4;
      grad.data[at]=BLUE[0]+bright+grain;
      grad.data[at+1]=BLUE[1]+bright*.81+grain*.85;
      grad.data[at+2]=BLUE[2]+bright*.47+grain*.56;
      grad.data[at+3]=255;
    }
  }
  base.putImageData(grad,0,0);
  for(const [x,y,length,width] of [[61,245,244,41],[500,192,223,52],[648,394,277,37],
    [323,928,196,33],[475,1203,218,44],[18,711,204,39],[572,1312,157,70]]){
    trace(light,x,y,length,width,.115,4);
  }
  const clusters=constellations.map(([x,y,rx,ry,count])=>dust(x,y,rx,ry,count,rng));
  for(let i=0;i<330;i++){
    const t=rng(),x=498+(rng()+rng()-1)*(7+12*t),y=618+t*223;
    const opacity=(.12+rng()*.51)*(Math.sin(Math.PI*t)*.63+.37);
    light.fillStyle=rgba(PINK,opacity);
    light.fillRect(x,y,.45+rng()*1.9,.5+rng()*1.9);
  }
  for(let i=0;i<74;i++){
    const x=rng()*WIDTH,y=rng()*HEIGHT;
    orb(light,x,y,1.1+rng()*2.25,PINK,.11+rng()*.29);
  }
  ctx.drawImage(base.canvas,0,0);
  ctx.drawImage(light.canvas,0,0);
  return clusters;
}
const floor=HEIGHT-72,STEP=1/120;
const manual=new URLSearchParams(location.search).has('preview');
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
new p5(p=>{
  const background=layer(),rng=seeded(140279);
  const raindrops=[],sparks=[],ripples=[];
  const glow=document.createElement('canvas');
  glow.width=glow.height=48;
  orb(glow.getContext('2d'),24,24,24,PINK,1);
  let clusters,clock=0,waterTint;
  let cursor=null,ctx,canvas,last=0,remainder=0,landings=0,clicks=0,nudges=0;
  let nextBurst=2.12,burstIndex=0,showers=0;
  const cadence=[.31,.46,.28,.68,9.48];
  const period=cadence.reduce((sum,gap)=>sum+gap,0);
  function spawn(index,x,y,preferred){
    const spec=stars[index%stars.length];
    return {index,
      letter:preferred??alphabet[(rng()*alphabet.length)|0],
      x,y,r:spec[2],tail:spec[3],drift:(rng()-.5)*6,
      vx:(rng()-.5)*17,vy:145+rng()*315,terminal:345+rng()*291,
      bounced:false,hits:0,age:0,angle:0,spin:0,delay:0
    };
  }
  function splash(item){
    ripples.push({x:item.x,age:0,strength:item.hits===1?.74+Math.abs(item.vx)*.0013:.39});
    const n=item.hits===1?7+Math.floor(rng()*6):3;
    for(let i=0;i<n;i++){
      const vx=(i%2?1:-1)*(29+rng()*164)+item.vx*.17;
      sparks.push({x:item.x,y:floor+6,vx,vy:-(16+rng()*107),age:0,
        life:.18+rng()*.41,r:.45+rng()*1.34});
    }
  }
  function step(){
    clock+=STEP;
    if(clock>=nextBurst){
      const center=burstIndex<2?WIDTH*.37:WIDTH*.64;
      const count=burstIndex===1||burstIndex===3?4:2;
      for(let i=0;i<count;i++){
        const drop=spawn(stars.length+i,clamp(center+(rng()-.5)*390,12,WIDTH-12),-15-rng()*105);
        drop.vy=320+rng()*155;
        raindrops.push(drop);
      }
      nextBurst+=cadence[burstIndex];
      burstIndex=(burstIndex+1)%cadence.length;
      showers++;
    }
    for(let i=raindrops.length-1;i>=0;i--){
      const item=raindrops[i];
      if(item.delay>0){item.delay-=STEP;continue;}
      if(cursor&&!item.bounced&&cursor.energy>.08){
        const dx=item.x-cursor.x,dy=item.y-cursor.y;
        const distance=Math.hypot(dx,dy);
        if(distance<125){
          const weight=(1-distance/125)**2;
          const shear=cursor.dx*.68+(dx>=0?1:-1)*cursor.energy*36;
          item.vx+=shear*weight*STEP*5;
          nudges++;
        }
      }
      item.vx*=item.bounced?.982:.988;
      item.vy=item.bounced?item.vy+680*STEP:Math.min(item.terminal,item.vy+255*STEP);
      item.x+=item.vx*STEP;item.y+=item.vy*STEP;
      if(item.bounced){item.age+=STEP;item.angle+=item.spin*STEP;}
      if(item.y>=floor&&item.vy>0){
        item.y=floor;
        const velocity=item.vy;
        const first=!item.bounced;
        if(first){item.bounced=true;landings++;}
        item.hits++;
        if(first){
          item.vx+=((rng()-.5)*2)*145;
          item.vy=-Math.min(198,velocity*(.23+rng()*.11));
          item.spin=item.vx*.037;
          splash(item);
        }else if(item.hits<3&&velocity>28){
          item.vy=-velocity*.27;
          item.spin*=.45;
          splash(item);
        }else item.vy=0;
      }
      if(item.x<-45||item.x>WIDTH+45||item.age>.84){
        if(item.index>=stars.length){raindrops.splice(i,1);continue;}
        const x=clamp(stars[item.index][0]+(rng()-.5)*109,15,WIDTH-15);
        const next=spawn(item.index,x,-22-rng()*310);
        const phase=(clock-2.12+period)%period;
        next.delay=phase>4.1?.55+rng()*1.66:rng()*.24;
        raindrops[i]=next;
      }
    }
    for(let i=ripples.length-1;i>=0;i--){
      ripples[i].age+=STEP;
      if(ripples[i].age>1.36)ripples.splice(i,1);
    }
    for(let i=sparks.length-1;i>=0;i--){
      const drop=sparks[i];
      drop.age+=STEP;
      if(drop.age>=drop.life){sparks.splice(i,1);continue;}
      drop.vy+=STEP*370;drop.vx*=.994;
      drop.x+=drop.vx*STEP;drop.y+=drop.vy*STEP;
      if(drop.y>floor+6){drop.y=floor+6;drop.vy=-drop.vy*.13;drop.vx*=.64;}
    }
    if(cursor){cursor.energy*=.967;cursor.dx*=.966;}
  }
  function drawWater(){
    const surface=floor+8;
    ctx.fillStyle=waterTint;ctx.fillRect(0,surface,WIDTH,HEIGHT-surface);
    ctx.save();
    ctx.beginPath();ctx.rect(0,surface,WIDTH,HEIGHT-surface);ctx.clip();
    ctx.font='bold 28px Consolas, "Courier New", monospace';
    ctx.fillStyle='#f1d8fb';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const item of raindrops){
      if(item.delay>0)continue;
      const distance=surface-item.y;
      if(distance<0||distance>131)continue;
      const ripple=Math.sin(clock*9+item.x*.082)*2.8;
      const opacity=(1-distance/131)**1.57*(item.bounced?.54*(1-item.age*.63):.36);
      const y=surface+distance*.36;
      ctx.save();
      ctx.translate(item.x+ripple,y);
      ctx.scale(1,-.56);
      ctx.globalAlpha=opacity;
      ctx.fillText(item.letter,0,0);
      ctx.restore();
    }
    for(const ripple of ripples){
      for(let ring=0;ring<3;ring++){
        const age=ripple.age-ring*.13;
        if(age<=0||age>1.08)continue;
        const spread=1-Math.exp(-age*2.6);
        const opacity=ripple.strength*(1-age/1.08)**1.4*(1-ring*.17);
        ctx.strokeStyle=rgba(PINK,Math.min(.82,opacity*.92));
        ctx.lineWidth=1.44-ring*.21;
        ctx.beginPath();
        ctx.ellipse(ripple.x,surface+2+spread*3,3+spread*57,1.2+spread*9.5,0,0,2*Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function breath(cluster){
    return .73+.27*Math.sin(clock*cluster.frequency+cluster.phase);
  }
  function paintDust(){
    ctx.save();
    for(const cluster of clusters){
      const pulse=breath(cluster);
      const {cx,cy,radius}=cluster;
      ctx.globalAlpha=.10+.065*pulse;
      ctx.drawImage(glow,cx-radius,cy-radius,radius*2,radius*2);
      for(const dot of cluster.dots){
        const wave=.5+.5*Math.sin(clock*dot.frequency+dot.phase);
        const glint=wave**5;
        const alpha=dot.opacity*(.42+.37*wave+.29*glint)*pulse;
        const radius=dot.r*(1+.17*glint);
        const halo=radius*3.3;
        ctx.globalAlpha=alpha*(.23+.26*glint);
        ctx.drawImage(glow,dot.x-halo,dot.y-halo,halo*2,halo*2);
        ctx.globalAlpha=alpha;
        ctx.fillStyle=dot.tint;
        ctx.beginPath();ctx.arc(dot.x,dot.y,radius,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.restore();
  }
  function paint(){
    ctx.drawImage(background.canvas,0,0);
    paintDust();
    drawWater();
    for(const item of raindrops){
      if(item.y<-190||item.delay>0)continue;
      const opacity=item.bounced?1-clamp((item.age-.30)/.54,0,1):1;
      fallingLetter(ctx,item,opacity);
    }
    for(const drop of sparks){
      const opacity=(1-drop.age/drop.life)**1.25;
      ctx.fillStyle=rgba(PINK,opacity*.91);
      ctx.beginPath();ctx.ellipse(drop.x,drop.y,drop.r,drop.r*.87,0,0,Math.PI*2);ctx.fill();
    }
  }
  function input(event){
    const bounds=canvas.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*WIDTH/bounds.width,y=(event.clientY-bounds.top)*HEIGHT/bounds.height;
    const dx=cursor?clamp((x-cursor.x)*12,-380,380):0;
    cursor={x,y,dx,energy:Math.min(1,Math.abs(dx)/170+.25)};
    return cursor;
  }
  function shower(event){
    const {x,y}=input(event);
    clicks++;
    let active=raindrops.length-stars.length;
    for(let i=0;i<9&&active<36;i++,active++){
      const drop=spawn(stars.length+i,clamp(x+(rng()-.5)*155,8,WIDTH-8),
        Math.min(floor-18,y-18-rng()*170));
      drop.vy=280+rng()*175;
      raindrops.push(drop);
    }
  }
  p.setup=()=>{
    p.pixelDensity(1);
    canvas=p.createCanvas(WIDTH,HEIGHT).elt;
    canvas.setAttribute('aria-label','蓝粉字母雨，移动指针拨开字母，点击引出一小阵雨。');
    ctx=p.drawingContext;
    waterTint=ctx.createLinearGradient(0,floor+8,0,HEIGHT);
    waterTint.addColorStop(0,rgba(PINK,0));
    waterTint.addColorStop(.47,rgba(PINK,.052));
    waterTint.addColorStop(1,rgba(PINK,.018));
    clusters=backdrop(background);
    for(const [index,[x,y]] of stars.entries())raindrops.push(spawn(index,x,y,alphabet[index]));
    canvas.addEventListener('pointermove',input);
    canvas.addEventListener('pointerdown',shower);
    canvas.addEventListener('pointerleave',()=>{cursor=null;});
    canvas.addEventListener('pointercancel',()=>{cursor=null;});
    last=performance.now();
    if(manual){
      p.noLoop();
      window.starfallPreview={
        advance(frames){for(let i=0;i<frames*4;i++)step();paint();},
        state(){return {
          landings,splashes:sparks.length,clicks,nudges,count:raindrops.length,showers,
          ripples:ripples.length,reflections:raindrops.filter(item=>item.delay<=0&&item.y>=floor-123&&item.y<=floor).length,
          falling:raindrops.filter(item=>!item.bounced&&item.delay<=0&&item.y>0).length,
          bouncing:raindrops.filter(item=>item.bounced&&item.age<.42).length,
          breaths:clusters.map(breath)
        };}
      };
    }
    paint();
    window.starfallReady=true;
  };
  p.draw=()=>{
    if(manual)return;
    const now=performance.now();
    remainder+=Math.min((now-last)/1000,.055);last=now;
    while(remainder>=STEP){step();remainder-=STEP;}
    paint();
  };
});
