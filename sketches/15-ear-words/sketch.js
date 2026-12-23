/* 3:4 · 耳边的话 / 每句完整入画一次，按秒采样。 */
function earStudy(p) {
  const W = 1086, H = 1448, L = 22;
  const font = '560 27px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  const duration=15;
  const clamp = v => Math.min(1, Math.max(0,v));
  const smooth = v => (v=clamp(v),v*v*(3-2*v));
  const rand = n => { const a = Math.sin(n*127.1+312.73)*43758.5453; return a-Math.floor(a); };
  // 按画面从上至下排列。每行各自入场，参数为起始秒、读句时的句尾横坐标、后续移速。
  const rows = [
    [0.91,405, 80,'你再这样，我就不要你了。'],
    [0.14,601,102,'你太敏感了。'],
    [2.32,274, 73,'别想那么多。'],
    [1.05,458, 88,'你就是矫情。'],
    [0.42,493, 77,'别人都能做到，你为什么不行。'],
    [0.02,595,108,'你自己不觉得丢人吗。'],
    [2.26,277, 70,'要不是为了你。'],
    [1.34,476,110,'我对你太失望了。'],
    [1.18,426, 74,'除了我，没有人真心对你。'],
    [0.31,605, 95,'我这样都是你逼的。'],
    [0.53,510, 78,'我是干了什么伤天害理的事情吗。'],
    [2.51,315, 66,'你太自私了。'],
    [0.74,531, 80,'我的错我的错']
  ];
  const edge = [666,664,658,646,625,622,645,674,690,704,709,717,729];
  const readAt=4.2, cell=29;
  let ctx, player;
  const events=[];
  function compose() {
    ctx.font=font;
    rows.forEach(([start, right, speed, sentence],row)=>{
      const y=562+31.2*row;
      const elapsed=readAt-start;
      const accel=(right-L-speed*elapsed)/(elapsed*elapsed);
      let advance=0;
      for(const [id,char] of [...sentence].reverse().entries()) {
        const seed=1024*row+id;
        const r=k=>rand(seed*31+k);
        const punct='，。'.includes(char);
        const width=punct?17:cell;
        const x=edge[row]-width/2;
        const hit=readAt+(edge[row]-right+advance)/speed;
        events.push({char,x,y,hit,speed,seed,accel,punct,width,start,row,
          kick: 36+89*r(0)**1.35, span:0.23+0.15*r(1),
          lift:80+177*r(2), g:410+210*r(3), drift:(r(4)+r(5)-1)*126,
          spin:(r(6)<0.5 ? -1 : 1)*(1.0+2.25*r(7)), phase:r(8)*Math.PI*2
        });
        advance+=width;
      }
    });
  }
  // 撞击后的短促回弹与向下加速分开控制，随高度绕过耳屏
  function deflect(e,a) {
    const u=a/e.span;
    const y=e.y-e.lift*a+e.g*a*a/2;
    const arc=610+143*Math.exp(-Math.pow((y-934)/220,2))-Math.max(0,y-1210)*0.22;
    const curve=smooth((a-0.12)/0.81);
    const x=e.x+(arc-e.x)*curve-e.kick*u*Math.exp(1-u)
            +curve*(e.drift+21*Math.sin(a*3.4+e.phase));
    const turn=e.spin*(0.73*a+0.17*(1-Math.exp(-4*a)));
    return {x,y,turn};
  }
  function arrange(falling,streams) {
    // 轻微排斥，防止不同字符遮住彼此
    const fixed=streams.filter(o=>o.x>360);
    for(let s=0;s<11;s++) {
      for(let i=0;i<falling.length;i++) {
        const f=falling[i];
        for(let j=-fixed.length;j<i;j++) {
          const b=j<0?fixed[-j-1]:falling[j];
          const dx=f.x-b.x, dy=f.y-b.y;
          if(Math.abs(dx)>34||Math.abs(dy)>34)continue;
          const d=Math.hypot(dx,dy)||1, sep=(f.punct||b.punct?23:33)-d;
          if(sep<=0)continue;
          const amt=sep/d*(j<0?0.78:0.49);
          f.x+=dx*amt;f.y+=dy*amt;
          if(j>=0) {b.x-=dx*amt;b.y-=dy*amt;}
        }
      }
    }
  }
  // 对相邻字的避让量作时间上的平滑处理。正放、暂停、任意拖动都能还原相同的位置。
  const hz=45;
  function smoothPaths() {
    for (const e of events) {
      e.offsets=new Float32Array(2*Math.ceil(duration*hz+2));
    }
    for(let i=Math.floor(Math.min(...events.map(e=>e.hit))*hz);i<=duration*hz;i++) {
      const {falling,streams}=positions(i/hz);
      arrange(falling,streams);
      for (const f of falling) {
        const nominal=deflect(f.source,f.age);
        f.source.offsets[2*i]=f.x-nominal.x;
        f.source.offsets[2*i+1]=f.y-nominal.y;
      }
    }
  }
  function separate(f,t) {
    const idx=t*hz, mid=Math.round(idx), table=f.source.offsets;
    let dx=0,dy=0,weight=0;
    for(let i=mid-6;i<=mid+6;i++) {
      if(i<0||2*i>=table.length)continue;
      const w=Math.exp(-0.096*(idx-i)**2);
      dx+=w*table[2*i];dy+=w*table[2*i+1];weight+=w;
    }
    const factor=smooth(f.age/.055)/weight;
    f.x+=dx*factor;
    f.y+=dy*factor;
  }
  // 每种字形只栅格化一次，使用双倍分辨率以保留旋转时的笔画与细微阴影。
  const glyphs=new Map();
  function glyph(char) {
    if(glyphs.has(char))return glyphs.get(char);
    const tile=document.createElement('canvas');
    tile.width=tile.height=100;
    const c=tile.getContext('2d');
    c.scale(2,2);
    c.font=font;c.textAlign='center';c.textBaseline='middle';
    c.shadowBlur=8;c.shadowOffsetY=2.5;c.shadowColor='rgba(21,17,13,.78)';
    c.fillStyle='white';
    c.fillText(char,'，。'.includes(char)?31:25,24);
    glyphs.set(char,tile);
    return tile;
  }
  function letter(g) {
    ctx.save();
    ctx.translate(g.x,g.y); ctx.rotate(g.turn||0);
    ctx.globalAlpha=g.alpha??1;
    ctx.drawImage(glyph(g.char),-25,-25,50,50);
    ctx.restore();
  }
  function impact(e,a) {
    const s=clamp(a/0.18);
    ctx.save();ctx.translate(e.x+e.width/2,e.y);
    ctx.globalAlpha=Math.pow(1-s,1.22);
    const r=26+18*s;
    const glow=ctx.createRadialGradient(0,0,0,0,0,r);
    glow.addColorStop(0,'rgba(255,255,255,1)');glow.addColorStop(.27,'rgba(255,255,255,.33)');glow.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
    ctx.strokeStyle='white';ctx.lineCap='round';ctx.lineWidth=1.95;
    for(let i=0;i<5;i++) {
      const theta=(0.12+i*0.44+rand(e.seed+i)*.25)*Math.PI;
      const d=6+s*(13+rand(e.seed-i)*30);
      const k=d+5+rand(i*41+e.seed)*10;
      ctx.beginPath();ctx.moveTo(d*Math.cos(theta),d*Math.sin(theta));
      ctx.lineTo(k*Math.cos(theta),k*Math.sin(theta));ctx.stroke();
    }
    ctx.restore();
  }
  function positions(t) {
    const falling=[], streams=[], sparks=[];
    for(const e of events) {
      const age=t-e.hit;
      if(t<e.start)continue;
      if(age<0) {
        const x=e.x+age*e.speed-e.accel*(Math.max(0,readAt-t)**2);
        if(x+e.width*0.5>=L)streams.push({char:e.char,x,y:e.y,punct:e.punct});
      } else if(age<3.3) {
        const f=deflect(e,age);
        if(f.y>H+30)continue;
        falling.push({...f,char:e.char,age,source:e,punct:e.punct,alpha:1-smooth((f.y-H+36)/57)});
        if(age<0.18)sparks.push([e,age]);
      }
    }
    return {falling,streams,sparks};
  }
  let earPlate;
  function drawFrame(t) {
    p.clear();
    const photo=document.getElementById("ear");
    if(photo.hidden||!photo.naturalWidth){earPlate??=makeEar(W,H);ctx.drawImage(earPlate,0,0)}
    const {falling,streams,sparks}=positions(t);
    ctx.save(); ctx.beginPath();ctx.rect(L,540,750,420);ctx.clip();
    streams.forEach(letter);ctx.restore();
    for(const f of falling) {
      separate(f,t);
      if(f.age<0.30 || f.age>0.94) {
        const g=deflect(f.source,Math.max(0,f.age-0.009));
        const m=deflect(f.source,f.age);
        letter({...g,char:f.char,x:g.x+f.x-m.x,y:g.y+f.y-m.y,alpha:0.1*f.alpha});
      }
      letter(f);
    }
    for (const [e,a] of sparks)impact(e,a);
    return {rolling:streams.length, falling:falling.length, impacts:sparks.length};
  }
  p.setup=()=>{
    p.pixelDensity(1);
    const canvas=p.createCanvas(W,H);
    canvas.parent('art');
    p.noLoop();
    ctx=p.drawingContext;
    compose();
    smoothPaths();
    events.forEach(e=>glyph(e.char));
    // 透明 p5.js 画面和底图分层，背景文件只在本地读取。
    const hits=events.map(({hit,seed,speed,punct,row,x})=>({hit,seed,speed,punct,row,x}))
                     .sort((a,b)=>a.hit-b.hit);
    window.earFilm={duration,hits,drawFrame};
    player=createPlayer(p,window.earFilm);
  };
  p.draw=()=>player?.tick();
}
new p5(earStudy);
