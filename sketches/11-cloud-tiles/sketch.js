const SIZE=24;
const recording=new URLSearchParams(location.search).has('preview');

function surface(){
  const layer=document.createElement('canvas');
  layer.width=W;layer.height=H;
  return layer.getContext('2d');
}

function startCloudSquares(){
  const placeholder=canvas;
  const saved=c;
  const skyLayer=surface();
  c=skyLayer;sky();
  const clouds=formations.map(form=>{
    const origin=surface(),visible=surface(),tiles=new Map();
    c=origin;c.textAlign='center';c.textBaseline='middle';
    drawCloud(form,(x,y)=>{
      const col=Math.floor(x/SIZE),row=Math.floor(y/SIZE);
      const key=row*Math.ceil(W/SIZE)+col;
      const item=tiles.get(key)??{x:col*SIZE,y:row*SIZE,n:0};
      item.n++;
      tiles.set(key,item);
    });
    return {origin,visible,tiles,form,status:'intact',todo:[],cursor:0};
  });
  c=saved;
  placeholder.remove();
  new p5(p=>{
    let ctx,view,time,clock,remainder,rand,activated,created;
    let blocks=[],resets=0;
    function reset(){
      time=remainder=activated=created=0;clock=performance.now();
      rand=randomFrom(17687);blocks=[];
      for(const cloud of clouds){
        cloud.visible.clearRect(0,0,W,H);
        cloud.visible.drawImage(cloud.origin.canvas,0,0);
        cloud.status='intact';cloud.todo=[];cloud.cursor=0;
      }
      resets++;
      paint();
    }
    function hit(x,y){
      for(let i=clouds.length-1;i>=0;i--){
        const cloud=clouds[i];
        if(cloud.status!=='intact')continue;
        const col=Math.floor(x/SIZE),row=Math.floor(y/SIZE);
        const tile=cloud.tiles.get(row*Math.ceil(W/SIZE)+col);
        if(tile&&tile.n>=2)return cloud;
      }
      return null;
    }
    function shatter(x,y){
      const cloud=hit(x,y);
      if(!cloud)return;
      activated++;cloud.status='breaking';
      cloud.todo=Array.from(cloud.tiles.values(),cell=>{
        const dx=cell.x+SIZE/2-x,dy=cell.y+SIZE/2-y;
        const delay=Math.hypot(dx,dy)*.00121+rand()*.063;
        return {...cell,due:time+delay,direction:Math.sign(dx),salt:rand()};
      }).sort((a,b)=>a.due-b.due);
    }
    function release(cloud,tile){
      const {x,y,salt,direction}=tile;
      cloud.visible.clearRect(x,y,SIZE,SIZE);
      blocks.push({
        x:x+SIZE/2,y:y+SIZE/2,age:0,angle:0,
        wait:.10+salt*.21,vx:direction*(13+rand()*39)+(rand()-.5)*39,
        vy:-10-rand()*22,spin:(rand()-.5)*3.7,gravity:295+rand()*225,
        source:cloud.origin.canvas,sx:x,sy:y,
        width:Math.min(SIZE,W-x),height:Math.min(SIZE,H-y)
      });
      created++;
    }
    function step(){
      const dt=1/120;
      time+=dt;
      for(const cloud of clouds){
        if(cloud.status!=='breaking')continue;
        while(cloud.cursor<cloud.todo.length&&cloud.todo[cloud.cursor].due<=time)
          release(cloud,cloud.todo[cloud.cursor++]);
        if(cloud.cursor===cloud.todo.length)cloud.status='gone';
      }
      for(let i=blocks.length-1;i>=0;i--){
        const item=blocks[i];item.age+=dt;
        if(item.age<item.wait)continue;
        item.vy+=item.gravity*dt;
        item.vx*=.9984;
        item.x+=item.vx*dt;item.y+=item.vy*dt;
        item.angle+=item.spin*dt;
        if(item.y>H+SIZE*2||item.x<-SIZE*3||item.x>W+SIZE*3)blocks.splice(i,1);
      }
    }
    function paint(){
      ctx.drawImage(skyLayer.canvas,0,0);
      for(const cloud of clouds){
        if(cloud.status!=='gone')ctx.drawImage(cloud.visible.canvas,0,0);
      }
      for(const item of blocks){
        ctx.save();
        ctx.translate(item.x,item.y);ctx.rotate(item.angle);
        ctx.drawImage(item.source,item.sx,item.sy,item.width,item.height,
          -SIZE/2,-SIZE/2,item.width,item.height);
        ctx.restore();
      }
    }
    function local(event){
      const rect=view.getBoundingClientRect();
      return {x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
    }
    p.setup=()=>{
      p.pixelDensity(1);
      view=p.createCanvas(W,H).parent('stage').elt;
      ctx=p.drawingContext;
      view.tabIndex=0;
      view.setAttribute('aria-label','点击一团云，让它变成方块并掉落。按 R 恢复云层。');
      view.addEventListener('pointerdown',event=>{
        const {x,y}=local(event);
        shatter(x,y);
      });
      view.addEventListener('pointermove',event=>{
        const {x,y}=local(event);
        view.style.cursor=hit(x,y)?'pointer':'default';
      });
      document.querySelector('#reset').addEventListener('click',reset);
      document.addEventListener('keydown',event=>{
        if(event.key.toLowerCase()==='r'&&!event.repeat)reset();
      });
      reset();
      if(recording){
        p.noLoop();
        window.cloudSquaresTest={
          advance(count){for(let i=0;i<count*4;i++)step();paint();},
          state(){return {activated,created,airborne:blocks.length,resets,
            intact:clouds.filter(cloud=>cloud.status==='intact').length,tileSize:SIZE};}
        };
      }
    };
    p.draw=()=>{
      if(recording)return;
      const now=performance.now();remainder+=Math.min(.06,(now-clock)/1000);clock=now;
      while(remainder>=1/120){step();remainder-=1/120;}
      paint();
    };
  });
}

startCloudSquares();
