const W=750,H=1000,ONYX='#0a0a0a',SLATE='#536878',GREY='#e5e4e2';
const sheet=document.querySelector('canvas');
function layer(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas;
}
const art=layer(W,H),c=art.getContext('2d');
const passage="你看看人家小明，这次又考了年级第一，你怎么就不能像他一样争气？我这都是为了你好，等你考上大学就好了，到时候你想干什么就干什么。我吃的盐比你吃的饭还多，我还能害你吗？我们那时候条件多差，现在给你创造这么好的条件，你有什么理由不努力？你现在的任务就是学习，其他的事情都不要想，等以后你长大了就明白我的苦心了。你看看你，又考这么点分，你对得起我们吗？我们起早贪黑地工作，供你读书，你就拿这个成绩来回报我们？你要是再这样下去，以后只能去扫大街。你听我的准没错，我走过的桥比你走过的路还多。你现在不吃苦，以后就得吃更大的苦。别整天想着玩，你看看别人家的孩子都在上补习班，你还有心思看电视？我们对你要求高，是因为我们对你有期望，你要是没出息，别人会笑话我们的。等你以后有了孩子，你就会明白当父母的心了。你现在觉得我烦，等你长大了就会感谢我的。你要是考不上好大学，这辈子就完了。你看看你现在的样子，像什么话？我们辛辛苦苦把你养这么大，你就用这种方式来对待我们？你什么时候才能懂事一点？";
function seeded(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function background(){
  const gradient=c.createLinearGradient(0,0,0,H);
  for(const [at,color] of [[0,ONYX],[.25,SLATE],[.48,'#8d9da7'],[.76,'#d0d5d6'],[1,GREY]])
    gradient.addColorStop(at,color);
  c.fillStyle=gradient;c.fillRect(0,0,W,H);
  const glow=c.createRadialGradient(480,300,70,480,320,470);
  glow.addColorStop(0,'#e5e4e21d');glow.addColorStop(1,'#e5e4e200');
  c.fillStyle=glow;c.fillRect(0,0,W,H);
}
function type(ctx,char,x,y,size,angle=0,opacity=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.globalAlpha=opacity;ctx.fillStyle=ONYX;
  ctx.font='600 '+size+'px "Microsoft YaHei", SimHei, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(char,0,0);
  ctx.restore();
}
// 在局部坐标中画头部、背部和四肢，字粒子复用画布的透明度。
function figure() {
  const width=549, height=392, shape=layer(width,height);
  const ctx=shape.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle=ONYX;
  const parts=[
    // 头部及颈部
    'M74 141 Q68 117 42 117 C17 115 3 133 4 157 Q4 188 28 192 Q49 201 63 181 L73 166 L96 158 L88 125 Z',
    // 背部与躯干
    'M47 117 Q62 116 77 102 L91 77 Q98 58 142 51 Q182 43 208 51 C254 45 287 65 312 79 Q344 91 374 119 L348 164 Q325 158 309 146 L295 141 L282 155 L247 144 Q233 111 207 114 Q190 110 161 133 L131 157 L72 169 Z',
    // 远侧手臂
    'M143 53 Q175 47 201 37 L229 32 L250 26 L255 16 L263 6 Q275 1 285 9 L287 18 L278 27 L265 30 L251 44 L216 53 L191 66 L153 73 Z',
    // 近侧手臂和手
    'M73 146 Q75 172 98 183 L123 201 L163 204 L207 216 L263 216 L275 227 L285 225 L289 217 L296 210 L285 201 Q271 191 261 204 L237 201 L201 181 Q167 179 146 170 L125 153 Q122 137 105 127 Z',
    // 近侧腿
    'M269 139 Q298 157 324 181 L347 195 Q331 214 340 250 L354 309 L360 329 L355 340 Q373 369 398 385 Q417 397 409 380 L392 352 L386 331 L374 279 L378 197 Q380 179 354 166 L312 140 Z',
    // 远侧腿
    'M294 95 Q357 97 402 138 C419 155 421 187 437 209 L463 258 L494 292 Q505 304 525 318 L544 335 Q552 348 538 344 L506 328 Q479 326 463 320 Q451 312 458 293 L409 245 L383 206 Q369 183 353 175 L303 150 Z'
  ];
  for(const path of parts) ctx.fill(new Path2D(path));
  return {shape,width,height,pixels:ctx.getImageData(0,0,width,height).data};
}

const bands=[
  [53,121,151,10],[66,134,168,10],[85,147,181,10],
  [195,68,190,10],[174,82,216,10],[187,96,210,10],
  [347,224,94,10],[355,239,89,10],[390,252,102,10]
];
function flashFigure(body,variation=null){
  const {shape,width,height}=body;
  const active=variation===null?bands:bands.filter((entry,i)=>(i+Math.floor(variation/2))%4!==3)
    .map(([x,y,w,h],i)=>[x+Math.sin(i*1.32+variation)*12,
      y+(variation%3-1)*11+Math.sin(i*2+variation*.9)*4,w*(.72+.25*Math.sin(i+variation*.6)**2),h]);
  const flash=layer(width,height),ctx=flash.getContext('2d');
  ctx.drawImage(shape,0,0);
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle='#000';
  for(const [x,y,w,h] of active)ctx.fillRect(x,y,w,h);
  const words=layer(width,height),letters=words.getContext('2d');
  let cursor=variation===null?0:(variation*23)%passage.length;
  for(const [i,[x,y,w,h]] of active.entries()){
    for(let col=0;col<Math.floor(w/10.4);col++){
      const value=passage[cursor++%passage.length];
      type(letters,value,x+5+col*10.4,y+h*.53,9.35,0,i%3===0?.54:1);
    }
  }
  letters.globalCompositeOperation='destination-in';letters.drawImage(shape,0,0);
  ctx.globalCompositeOperation='source-over';ctx.drawImage(words,0,0);
  return flash;
}
function prepareFilm(body){
  const {Engine,Bodies,Body,Composite,Events}=Matter;
  const blendImages=Array.from({length:13},(_,i)=>flashFigure(body,i));
  const x0=(W-body.width)/2;
  const impact=2.12,step=1/120;
  const size=body.height;
  const contactY=H-size;
  const fallingSpeed=(contactY+size*.29)*1.84/impact;
  const rand=seeded(739136);
  const engine=Engine.create({enableSleeping:true,positionIterations:8,velocityIterations:5});
  engine.gravity.y=.84;
  const ground=Bodies.rectangle(W/2,H+26,W+80,52,{isStatic:true,friction:.79,restitution:.12});
  Composite.add(engine.world,ground);
  const particles=[];
  const impacts=[];
  let order=0,time=0,firstContactCount=0;
  for(let y=5;y<body.height;y+=9.1){
    for(let x=5;x<body.width;x+=8.2){
      if(body.pixels[(Math.floor(y)*body.width+Math.floor(x))*4+3]<132)continue;
      const glyph=passage[order++%passage.length];
      const reach=(x-body.width*.50)/(body.width*.5);
      const weight=y/body.height;
      const direction=reach>=0?1:-1;
      const pace=Math.abs(reach)>.46?170+rand()*230:30+rand()*167;
      const rebound=.35+rand()*.37+weight*.12;
      const scatter=direction*pace+(rand()-.5)*134;
      const fontSize=8.9+rand()*2.35;
      particles.push({glyph,x:x0+x,y:contactY+y,angle:0,vx:0,vy:fallingSpeed,scatter,rebound,
        gravity:700+rand()*170,fontSize,spin:(rand()-.5)*15.4+direction*2.45,
        hasHit:false,body:null,hidden:false});
    }
  }
  const letterFigure=layer(body.width,body.height);
  const letterContext=letterFigure.getContext('2d');
  for(const item of particles)type(letterContext,item.glyph,item.x-x0,item.y-contactY,item.fontSize);
  Events.on(engine,'collisionStart',event=>{
    let best=null;
    for(const pair of event.pairs){
      if(pair.bodyA!==ground&&pair.bodyB!==ground)continue;
      const body=pair.bodyA===ground?pair.bodyB:pair.bodyA;
      const velocity=Math.abs(body.velocity.y);
      if(velocity>1.1&&(!best||velocity>best.velocity))best={time,velocity,x:body.position.x};
    }
    if(best)impacts.push({...best,first:false});
  });
  function land(item){
    const collider=Bodies.circle(item.x,item.y,item.fontSize*.43,{
      friction:.58,frictionStatic:.65,frictionAir:.013,restitution:.24,sleepThreshold:38
    },12);
    Body.setAngle(collider,item.angle);
    Body.setVelocity(collider,{x:item.vx/60,y:Math.min(item.vy,640)/60});
    Body.setAngularVelocity(collider,item.spin/60);
    Composite.add(engine.world,collider);
    item.body=collider;
  }
  function stepWorld(){
    time+=step;
    if(time<impact)return;
    let strongestFirst=null;
    for(const item of particles){
      if(item.hidden)continue;
      if(item.body){
        const {x,y}=item.body.position;
        if(x<-31||x>W+31||y>H+55){
          Composite.remove(engine.world,item.body);item.hidden=true;
        }
        continue;
      }
      if(!item.hasHit){
        item.vy+=item.gravity*step;
        item.y+=item.vy*step;
        const floorCenter=H-item.fontSize*.42;
        if(item.y>=floorCenter){
          item.hasHit=true;firstContactCount++;
          item.y=floorCenter;
          if(!strongestFirst||item.vy>strongestFirst.velocity)strongestFirst={time,velocity:item.vy/60,x:item.x,first:true};
          item.vy=-Math.min(730,item.vy*item.rebound);
          item.vx=item.scatter;
        }
        continue;
      }
      item.vy+=item.gravity*step;
      item.x+=item.vx*step;item.y+=item.vy*step;
      item.vx*=.9989;item.angle+=item.spin*step;
      if(item.x<-31||item.x>W+31||item.y>H+55)item.hidden=true;
      else if(item.y>H-33&&item.vy>0)land(item);
    }
    if(strongestFirst)impacts.push(strongestFirst);
    Engine.update(engine,step*1000);
  }
  function frame(number){
    const at=number/30;
    while(time+step<at+.0001)stepWorld();
    background();
    if(at<impact){
      const t=at/impact;
      const fall=.16*t+.84*t*t;
      const y=-size*.29+(contactY+size*.29)*fall;
      const swing=Math.sin(t*Math.PI)*Math.sin(t*6.1)*8;
      const windows=[[.29,.29],[.65,.32],[.99,.25],[1.25,.34]];
      const pulse=windows.findIndex(([start,duration])=>at>=start&&at<start+duration);
      let image=body.shape;
      if(pulse>=0){
        const elapsed=at-windows[pulse][0];
        const channel=Math.floor(elapsed*19);
        if(channel%5===0&&pulse===0)image=body.shape;
        else if(pulse>=1&&channel%7>=2)image=letterFigure;
        else image=blendImages[(pulse*3+channel)%blendImages.length];
      }
      if(at>=1.59)image=letterFigure;
      c.drawImage(image,x0+swing,y);
      return;
    }
    for(const item of particles){
      if(item.hidden)continue;
      const body=item.body;
      type(c,item.glyph,body?body.position.x:item.x,body?body.position.y:item.y,
        item.fontSize,body?body.angle:item.angle);
    }
  }
  window.renderChineseImpact=frame;
  window.chineseImpactState=()=>({
    count:particles.length,firstContactCount,visible:particles.filter(item=>!item.hidden).length,
    bodies:particles.filter(item=>!item.hidden&&item.body).length
  });
  window.chineseImpactAudio=()=>impacts;
  frame(0);
}
sheet.replaceWith(art);
prepareFilm(figure());
