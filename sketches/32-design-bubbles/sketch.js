/* 设计师的泡泡纸。坐标的单位为设计像素，时间单位为秒。 */
const W=1080,H=1440,TILE=370,HALF=TILE/2;
let cells,master,collapsed,sheet,bodyLayer,ctx,canvasEl;
let events=[], taken=new Set();
function layer(w,h,read=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d',{willReadFrequently:read});return c
}
function flattenScene(w){
  const k=w/W,h=w*4/3;
  fillField();cells=makeCells();
  cells.forEach((o,i)=>{o.no=i;o.tone=inks[o.id][1]});
  const atlas=makeArt(cells,k),relief=surface(w,h,k,cells);
  sheet={edge:relief.edge,owner:relief.owner,w,h,k};
  const capture=(flat)=>{
    shade(atlas,w,h,k,cells,relief,flat);
    const pic=layer(w,h);pic.getContext('2d').drawImage(canvasEl,0,0);return pic
  };
  master=capture(false);collapsed=capture(true);atlas.remove();
  bodyLayer=layer(w,h);bodyLayer.getContext('2d').drawImage(master,0,0);
}
function ownerAt(x,y){
  const s=sheet;
  if(x<0||x>=W||y<0||y>=H)return null;
  const i=floor(x*s.k)+floor(y*s.k)*s.w;
  return s.edge[i]<=1.002?cells[s.owner[i]]:null
}
// 压下的位置随实际指针改变，热封线保持固定。只重算当前气泡的局部像素。
function localFilm(e){
  const s=sheet,o=e.o, t=TILE, m=t*t;
  const tile=layer(t,t,true),c=tile.getContext('2d');
  const crop=(src)=>{
    c.clearRect(0,0,t,t);
    c.drawImage(src,-e.x,-e.y,W,H);
    return c.getImageData(0,0,t,t)
  };
  const flat=crop(collapsed),image=crop(master);
  const lamina=c.createImageData(t,t),color=c.createImageData(t,t),inside=layer(t,t);
  c.clearRect(0,0,t,t);c.save();
  c.translate(o.x+o.dx-e.x,o.y+o.dy-e.y);c.rotate(o.a);
  c.scale(o.r*o.scale/50,o.r*o.scale/50);c.translate(-50,-50);
  symbol(c,o.id);c.restore();const originalInk=c.getImageData(0,0,t,t).data;
  const dist=new Float32Array(m),weight=new Float32Array(m),mask=new Uint8ClampedArray(m);
  for(let y=0,i=0;y<t;y++)for(let x=0;x<t;x++,i++){
    const xx=x+e.x,yy=y+e.y,idx=floor(yy*s.k)*s.w+floor(xx*s.k);
    if(xx<0||xx>=W||yy<0||yy>=H||s.owner[idx]!==o.no||s.edge[idx]>1.01){
      flat.data[4*i+3]=0;continue
    }
    const b=s.edge[idx],a=(x-e.mx)/o.r,v=(y-e.my)/o.r;
    mask[i]=flat.data[4*i+3];
    dist[i]=sqrt(a*a+v*v);
    weight[i]=1-soft(.59,1,b);
  }
  // 图标与膜面高光分层。最上层的反光是连续的，破裂只发生在膜下。
  const pane=layer(t,t), edgeMask=layer(t,t);
  for(let y=0,i=0;y<t;y++)for(let x=0;x<t;x++,i++){
    const j=i*4;
    if(!mask[i])continue;
    const gray=flat.data[j+1],r=Math.hypot(x-HALF,y-HALF)/o.r;
    const mean=142-43*(y+e.y)/H-8*(x+e.x)/W;
    const raw=gray-mean;
    let spec=raw>0?min(1,.032+raw/155):min(.5,abs(raw)/174);
    for(let k=0;k<3;k++){
      color.data[j+k]=.86*originalInk[j+k]+.14*image.data[j+k];
      lamina.data[j+k]=raw>0?248+3*k:16+3*k
    }
    color.data[j+3]=mask[i];
    lamina.data[j+3]=mask[i]*spec;
  }
  pane.getContext('2d').putImageData(lamina,0,0);
  edgeMask.getContext('2d').putImageData(color,0,0);
  c.putImageData(flat,0,0);
  Object.assign(e,{deflated:tile,pane,edgeMask,inside,bare:color.data,image:image.data,ink:layer(t,t,true),frame:c.createImageData(t,t),dist,weight,mask})
}
function pressFilm(e,p,pigment=false){
  const out=e.frame.data,src=pigment?e.bare:e.image,t=TILE;
  const w=.075+p*.62,fall=.066+.111*p;
  for(let y=0,i=0;y<t;y++)for(let x=0;x<t;x++,i++){
    const j=i*4;
    if(!e.mask[i])continue;
    const a=x-e.mx,b=y-e.my,d=e.dist[i],m=e.weight[i]*p;
    const k=(d-w)/fall,ring=bell(k);
    const push=(.27*bell(d/w)-.082*ring)*m;
    const xx=min(t-1.01,max(0,x+a*push)),yy=min(t-1.01,max(0,y+b*push));
    const r=(floor(yy)*t+floor(xx))*4,fx=xx-floor(xx),fy=yy-floor(yy);
    const light=(.45*a+.89*b)/max(1,d*e.o.r);
    const dip=1-soft(.1,w+.12,d);
    const shine=m*(bell((k-.25)*3.7)*max(0,light)*.52+ring*max(0,light)*.25+.22*bell((k+1.4)*2.2)*max(0,-light));
    const lum=1-m*(.43*dip+ring*(.12-.37*light));
    for(let z=0;z<3;z++){
      const n=r+z;
      const col=(src[n]*(1-fx)+src[n+4]*fx)*(1-fy)+(src[n+t*4]*(1-fx)+src[n+t*4+4]*fx)*fy;
      out[j+z]=pigment?col*(1-.09*dip):col*lum+(260-col)*shine
    }
    out[j+3]=e.mask[i]
  }
  e.ink.getContext('2d').putImageData(e.frame,0,0)
}
function cutHalf(poly,a,b,d){
  const out=[];let v=poly[poly.length-1],s=v[0]*a+v[1]*b-d;
  for(const q of poly){
    let t=q[0]*a+q[1]*b-d;
    if((t>0)!==(s>0)){
      const f=s/(s-t);out.push([v[0]+(q[0]-v[0])*f,v[1]+(q[1]-v[1])*f])
    }
    if(t<=0)out.push(q);v=q;s=t
  }
  return out
}
// 半平面相交得到不重叠的 Voronoi 碎片。落点附近布点密一些。
function fracture(e){
  const rn=rndGen(3467+e.o.no*6829+floor(e.mx+e.my)), points=[];
  const R=e.o.r, pieces=[];
  for(let j=0;j<42;j++){
    const a=j*2.39996+rn(-.25,.25),r=R*sqrt((j+.4)/42)*rn(.87,1.08);
    points.push([HALF+cos(a)*r,HALF+sin(a)*r])
  }
  for(let j=0;j<11;j++){
    const a=rn(0,TAU2),r=rn(3,R*.36);
    points.push([e.mx+cos(a)*r,e.my+sin(a)*r])
  }
  for(let q of points){
    let poly=[];
    for(let j=0;j<48;j++)poly.push([HALF+R*1.054*cos(j*TAU2/48),HALF+R*1.054*sin(j*TAU2/48)]);
    for(let p of points){
      if(p===q||!poly.length)continue;
      const a=p[0]-q[0],b=p[1]-q[1];
      poly=cutHalf(poly,a,b,((p[0]+q[0])*a+(p[1]+q[1])*b)*.5)
    }
    if(poly.length<3)continue;
    // 少数较大色块再沿斜面分裂。
    const split=rn(0,1)<.295,aa=rn(0,pi),a=cos(aa),b=sin(aa),d=q[0]*a+q[1]*b;
    let parts=split?[cutHalf(poly,a,b,d),cutHalf(poly,-a,-b,-d)]:[poly];
    for(const vs of parts){
      if(vs.length<3)continue;
      let x=0,y=0,A=0;
      const path=new Path2D();path.moveTo(...vs[0]);
      for(let j=0;j<vs.length;j++){
        const p=vs[j],v=vs[(j+1)%vs.length];
        A+=p[0]*v[1]-p[1]*v[0];x+=p[0];y+=p[1];
        if(j)path.lineTo(...p)
      }
      if(abs(A)<55)continue;
      path.closePath();x/=vs.length;y/=vs.length;
      const dx=x-e.mx,dy=y-e.my,ds=sqrt(dx*dx+dy*dy);
      const u=Math.atan2(dy,dx)+rn(-.38,.38),sz=sqrt(abs(A)*.5);
      const spd=rn(530,1090)*(1.21-.40*sat(ds/R));
      const stick=rn()<.16;
      pieces.push({x,y,vs,path,delay:.059*ds/R+rn(0,.013),ds,
        px:x,py:y,vx:cos(u)*spd,vy:sin(u)*spd-rn(28,190),spin:0,
        omega:rn(-12,12),tilt:rn(-.93,.93),axis:rn(0,pi),lift:rn(6,18),
        fall:stick?rn(50,270):rn(1020,1760),drag:stick?8.4:rn(2.75,4.8),
        target:rn(.69,.91),rad:sz*rn(.315,.389),sz,stick,phase:rn(0,6.28),touch:0})
    }
  }
  return pieces
}
function begin(o,x,y,t){
  if(!o||taken.has(o.no))return;
  taken.add(o.no);
  const left=Math.round(o.x-HALF),top=Math.round(o.y-HALF);
  const e={o,x:left,y:top,mx:x-left,my:y-top,t,broken:false};
  localFilm(e);e.pieces=fracture(e);events.push(e);
  return e
}
// 每块碎片从凹陷后的实图裁下，保留原有的字标、折光和边缘。
function breakFilm(e){
  pressFilm(e,1,true);
  for(let p of e.pieces){
    const vs=p.vs,xx=vs.map(v=>v[0]),yy=vs.map(v=>v[1]);
    const x=floor(min(...xx))-2,y=floor(min(...yy))-2;
    const w=Math.ceil(max(...xx))-x+2,h=Math.ceil(max(...yy))-y+2;
    const tile=layer(w,h),c=tile.getContext('2d');
    c.translate(-x,-y);c.clip(p.path);c.drawImage(e.ink,0,0);
    c.globalCompositeOperation='source-atop';
    c.strokeStyle='rgba(255,255,255,.48)';c.lineWidth=1.95;c.stroke(p.path);
    p.tile=tile;p.ix=x-p.x;p.iy=y-p.y;
    const mask=layer(w,h),m=mask.getContext('2d');
    m.drawImage(tile,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#151221';m.fillRect(0,0,w,h);p.shadow=mask;
    p.extent=max(...vs.map(v=>Math.hypot(v[0]-p.x,v[1]-p.y)))
  }
  e.tick=0;
  e.weight=e.frame=e.image=e.bare=e.ink=e.dist=null;
  e.broken=true
}
function clipFilm(e,c){
  c.globalCompositeOperation='destination-in';
  c.drawImage(e.edgeMask,0,0);
  c.globalCompositeOperation='source-over'
}
function cracks(c,e,f){
  const d=e.inside.getContext('2d');d.clearRect(0,0,TILE,TILE);
  const gate=soft(-.066,-.002,f);
  for(const p of e.pieces){
    if(p.ds>e.o.r*(.05+1.75*gate))continue;
    d.strokeStyle='rgba(9,11,23,'+.79*gate+')';d.lineWidth=2.36;d.stroke(p.path);
    d.strokeStyle='rgba(255,254,255,'+.73*gate+')';d.lineWidth=.88;d.stroke(p.path)
  }
  clipFilm(e,d);c.drawImage(e.inside,e.x,e.y)
}
// 纸面内的约束运动。按 120 Hz 计算，飞行距离、旋转和回弹与显示帧率无关。
function advance(e,t){
  const list=e.pieces,R=e.o.r,dt=1/120;
  while((e.tick+1)*dt<=t+.000001){
    const now=++e.tick*dt;
    for(const p of list){
      const a=now-p.delay;
      p.active=a>0;
      if(a<=0)continue;
      const brake=1-soft(.83,1.50,a);
      const damp=exp(-dt*(p.drag+6.4*soft(.31,.84,a)));
      p.vx*=damp;p.vy=(p.vy+dt*p.fall*brake)*damp;
      p.px+=p.vx*dt;p.py+=p.vy*dt;
      p.spin+=p.omega*dt;p.omega*=exp(-dt*(2.3+7*soft(.18,.61,a)));
    }
    // 碎片互相推挤，容许薄片在不同高度少量交叠。
    for(let pass=0;pass<2;pass++){
      for(let i=0;i<list.length;i++){
        const p=list[i];if(!p.active)continue;
        for(let j=i+1;j<list.length;j++){
          const q=list[j];if(!q.active)continue;
          const dx=p.px-q.px,dy=p.py-q.py,limit=p.rad+q.rad;
          if(abs(dx)>=limit||abs(dy)>=limit)continue;
          const d=sqrt(dx*dx+dy*dy)||.0001;
          if(d>=limit)continue;
          const x=dx/d,y=dy/d,k=(limit-d)*.427;
          p.px+=x*k;p.py+=y*k;q.px-=x*k;q.py-=y*k;
          const v=(p.vx-q.vx)*x+(p.vy-q.vy)*y;
          if(v<0){
            const imp=.56*v;
            p.vx-=imp*x;p.vy-=imp*y;q.vx+=imp*x;q.vy+=imp*y;
            if(v< -110){p.omega+=x*1.28;q.omega-=y*1.28}
          }
        }
        const dx=p.px-HALF,dy=p.py-HALF,d=sqrt(dx*dx+dy*dy),limit=R*.961-1.16*p.rad;
        if(d>limit){
          const x=dx/d,y=dy/d,bounce=(p.vx*x+p.vy*y);
          p.px=HALF+x*limit;p.py=HALF+y*limit;
          if(bounce>0){
            p.vx-=1.59*bounce*x;p.vy-=1.59*bounce*y;
            p.omega=p.omega*.64+.006*(p.vx*y-p.vy*x);
            p.touch=now;
          }
        }
      }
    }
  }
}
function confined(c,e,t){
  advance(e,t);
  const d=e.inside.getContext('2d'),R=e.o.r;
  d.clearRect(0,0,TILE,TILE);d.drawImage(e.deflated,0,0);
  for(const p of e.pieces){
    const u=max(0,t-p.delay);
    p.zoom=1-(1-p.target)*soft(0,.31,u)+.07*bell((u-.09)/.046);
    p.turn=cos(p.tilt*soft(0,.32,u)+1.95*sin(14*u+p.phase)*soft(0,.12,u)*(1-soft(.125,.56,u)));
    p.z=p.lift*sin(pi*sat(u/.42))+3.5*max(0,sin((t-p.touch)*23))*(1-soft(0,.18,t-p.touch));
  }
  for(const shadow of [true,false])for(const p of e.pieces){
    const turn=p.turn<0?min(-.025,p.turn):max(.025,p.turn);
    d.save();
    if(shadow){
      d.globalAlpha=.38/(1+.074*p.z);d.translate(p.px+1.3+p.z*.21,p.py+2+p.z*.32)
    }else d.translate(p.px,p.py-.25*p.z);
    d.rotate(p.spin+p.axis);d.scale(p.zoom,p.zoom*turn);d.rotate(-p.axis);
    d.drawImage(shadow?p.shadow:p.tile,p.ix,p.iy);
    if(!shadow&&p.z>.5){
      const glint=(1-abs(turn))**3;
      if(glint>.05||turn<0){
        d.translate(-p.x,-p.y);
        d.fillStyle='rgba(236,245,255,'+((turn<0?.14:.012)+glint*.69)+')';d.fill(p.path)
      }
    }
    d.restore()
  }
  // 小颗粒也在同一层内。反弹后在夹层中停住。
  const rn=rndGen(911+e.o.no);
  for(let i=0;i<86;i++){
    const a=rn(0,TAU2),start=rn(0,.083),s=rn(1.3,4.2),dest=rn(.54,.945);
    const lift=rn(18,81),up=rn(.08,.32),spin=rn(-13,13),g=rn(0,1);
    if(t<start)continue;
    const u=t-start,k=sat(u/up),b=soft(up,up+.6,u);
    const r=dest*(1-.33*sin(pi*b));
    const x=e.mx+(HALF+cos(a)*r*R-e.mx)*(1-(1-k)**3);
    let y=e.my+(HALF+sin(a)*r*R-e.my)*(1-(1-k)**3)-sin(k*pi)*lift;
    y+=b*g*(HALF+sqrt(max(0,sqr(R*.94)-sqr(x-HALF)))-y);
    d.save();d.translate(x,y);d.rotate(a+spin*min(u,.77));d.scale(s,s*(.36+.45*g));
    d.fillStyle=i%4===1?'#f9faff':i%4===2?inks[e.o.id][0]:e.o.tone;
    d.beginPath();d.moveTo(-1,-1);d.lineTo(1.25,.05);d.lineTo(-.75,1);d.closePath();d.fill();d.restore()
  }
  // 膜面最后绘制。封边蒙版同时约束所有色块、粉屑、阴影与折光。
  d.drawImage(e.pane,0,0);
  if(t<.31){
    const u=sat(t/.31),rad=32+u*R*1.58;
    const g=d.createRadialGradient(e.mx,e.my,2,e.mx,e.my,rad);
    g.addColorStop(0,'rgba(19,27,36,'+.27*(1-u)+')');g.addColorStop(.63,'rgba(7,14,29,0)');
    g.addColorStop(.83,'rgba(249,253,255,'+.39*(1-u)+')');g.addColorStop(1,'rgba(215,238,255,0)');
    d.fillStyle=g;d.fillRect(0,0,TILE,TILE)
  }
  clipFilm(e,d);
  c.drawImage(e.inside,e.x,e.y)
}
function step(t){
  for(let e of events){
    const dt=t-e.t;
    if(dt>=PRESS&&!e.broken)breakFilm(e);
    if(!e.broken)pressFilm(e,soft(0,.183,dt));
    if(dt>1.61){
      const c=bodyLayer.getContext('2d');
      c.save();c.scale(sheet.k,sheet.k);confined(c,e,1.41);c.restore();e.done=true
    }
  }
  events=events.filter(e=>!e.done)
}
function renderScene(t,view=null){
  step(t);
  const c=ctx;
  c.save();c.scale(width/W,height/H);
  if(view){c.translate(W/2,H/2);c.scale(view.k,view.k);c.translate(-view.x,-view.y)}
  c.drawImage(bodyLayer,0,0,W,H);
  for(const e of events){
    const v=t-e.t-PRESS;
    if(v<0){
      c.drawImage(e.ink,e.x,e.y);
      if(v>-.065)cracks(c,e,v)
    }else confined(c,e,v)
  }
  c.restore()
}
function restore(){
  events=[];taken.clear();bodyLayer.getContext('2d').drawImage(master,0,0);
  renderScene(0);updateButtons()
}
const query=new URLSearchParams(location.search);
const recording=query.has('export');
function updateButtons(){
  document.querySelector('#reset').disabled=!taken.size;
  const b=document.querySelector('#mute');
  b.setAttribute('aria-pressed',String(muted));
  b.title=muted?'开启声音 (M)':'静音 (M)';
  b.setAttribute('aria-label',b.title)
}
function toggleMute(){
  muted=!muted;if(amp)amp.gain.value=muted?0:1;updateButtons()
}
function setup(){
  const w=recording?(Number(query.get('w'))||1080):1080;
  const material=recording&&w>800?1620:1080;
  pixelDensity(1);
  const art=createCanvas(material,material*4/3);art.parent('piece');
  canvasEl=art.elt;
  canvasEl.setAttribute('aria-label','点按任意一颗设计软件气泡，压扁它并击碎它的图标。按 R 恢复。');
  noLoop();
  flattenScene(material);
  if(material!==w)resizeCanvas(w,w*4/3,true);
  ctx=drawingContext;
  document.querySelector('#wait').remove();
  document.body.classList.add('ready');
  if(!recording){
    canvasEl.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;
      ev.preventDefault();
      const r=canvasEl.getBoundingClientRect(),x=(ev.clientX-r.left)*W/r.width,y=(ev.clientY-r.top)*H/r.height;
      const o=ownerAt(x,y);
      if(!o||taken.has(o.no))return;
      try{soundReady()}catch{}
      const t=performance.now()*.001;
      begin(o,x,y,t);playClick(o,x);updateButtons();loop()
    });
    canvasEl.addEventListener('pointermove',ev=>{
      const r=canvasEl.getBoundingClientRect(),o=ownerAt((ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*H/r.height);
      canvasEl.style.cursor=o&&!taken.has(o.no)?'pointer':'default'
    });
    document.querySelector('#reset').onclick=restore;
    document.querySelector('#mute').onclick=toggleMute;
    window.addEventListener('keydown',ev=>{
      if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;
      const k=ev.key.toLowerCase();
      if(k==='r')restore();
      if(k==='m')toggleMute();
      if(k==='s')saveCanvas('pressed-bubbles','png')
    });
    updateButtons()
  }
  renderScene(0);window.prepared=true
}
function draw(){
  if(!ctx||recording)return;
  renderScene(performance.now()*.001);
  if(events.length===0)noLoop()
}
