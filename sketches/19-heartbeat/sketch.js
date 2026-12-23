const shotList=[[2.46,'伸手'],[2.95,'初触'],[4.86,'交握'],[5.78,'收拢'],[6.95,'成形'],[7.56,'心跳']];
let develop;
function setup(){
  pixelDensity(1);
  const c=createCanvas(750*K,1000*K);c.parent('art');noLoop();
  ctx=drawingContext;
  develop=paperSurface();
  const get=id=>document.getElementById(id);
  const go=get('play'),mute=get('mute'),bar=document.querySelector('input'),display=get('time');
  const nav=document.querySelector('nav'),dur=HeartSound.duration;
  let ac,buf,source,start,raf,time=0,running=false,silent=false,poster=true;
  function soundStop(){
    if(source){source.stop();source.disconnect();source=null;}
  }
  function stop(){
    running=false;cancelAnimationFrame(raf);soundStop();
    go.textContent=time>=dur?'重播':'播放';
  }
  function show(t){
    time=t;frameAt(t);bar.value=t;
    display.textContent=t.toFixed(2)+' / 13';
    Array.from(nav.children).forEach((b,i)=>b.classList.toggle('active',Math.abs(t-shotList[i][0])<.015));
  }
  function seek(t){poster=false;stop();show(t);go.textContent=t>=dur?'重播':'播放';}
  function tick(){
    if(!running)return;
    show(Math.min(dur,Math.max(0,ac.currentTime-start)));
    if(time>=dur)stop();else raf=requestAnimationFrame(tick);
  }
  function soundStart(){
    soundStop();
    if(!silent&&running){
      source=ac.createBufferSource();source.buffer=buf;source.connect(ac.destination);
      source.start(0,Math.max(0,ac.currentTime-start));
    }
  }
  async function toggle(){
    if(running){stop();return;}
    if(!ac){
      ac=new AudioContext();
      const a=HeartSound.pcm();buf=ac.createBuffer(1,a.length,HeartSound.rate);
      buf.copyToChannel(a,0);
    }
    await ac.resume();
    if(time>=dur||poster)time=0;
    start=ac.currentTime-time;poster=false;running=true;
    go.textContent='暂停';soundStart();tick();
  }
  shotList.forEach(([t,title],i)=>{
    const b=document.createElement('button');b.textContent=title;
    b.onclick=()=>seek(t);nav.appendChild(b);
  });
  bar.oninput=()=>seek(+bar.value);
  mute.onclick=()=>{silent=!silent;mute.textContent=silent?'开声音':'静音';soundStart();};
  get('save').onclick=()=>saveCanvas('掌心-'+time.toFixed(2),'png');
  go.disabled=false;go.textContent='播放';go.onclick=toggle;c.elt.onclick=toggle;
  document.addEventListener('keydown',e=>{
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle();}
  });
  show(shotList[0][0]);bar.value=0;display.textContent='0.00 / 13';
  window.film={frameAt,shotList,seek,dur};
}
function frameAt(t){
  ctx.save();ctx.scale(K,K);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.clearRect(0,0,750,1000);
  gather(t);
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle='#f3eae0';ctx.fillRect(0,0,750,1000);ctx.restore();
  develop();
}
