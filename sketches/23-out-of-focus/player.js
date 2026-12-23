// 合成一次后复用音频缓冲区。用音频时钟定位画面，拖动时也能逐帧预览。
function player(){
  const el=id=>document.getElementById(id);
  const play=el('play'),sound=el('sound'),seek=el('seek'),clock=el('clock');
  let ctx,bus,buffer,source,samples,begin=0,cursor=0,active=false,muted=false,dragging=false,again=false;
  const time=()=>ctx?ctx.currentTime:performance.now()/1000;
  function prime(){if(!samples&&!buffer)samples=PrismSound.pcm()}
  function prepare(){
    try{
      if(!ctx){
        const Engine=window.AudioContext||window.webkitAudioContext;
        ctx=new Engine();
        bus=ctx.createGain();bus.connect(ctx.destination);
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      if(!buffer){
        prime();
        buffer=ctx.createBuffer(2,samples[0].length,PrismSound.rate);
        samples.forEach((data,i)=>buffer.copyToChannel(data,i));samples=null;
      }
      bus.gain.value=muted?0:1;
    }catch(e){
      ctx=null;bus=null;buffer=null;sound.disabled=true;sound.textContent='无声';
    }
  }
  function stopSound(){
    if(source){source.stop();source.disconnect();source=null}
  }
  function display(pos,redraw=true){
    cursor=Math.min(lengthSec,Math.max(0,pos));
    if(redraw)frameAt(cursor);
    seek.value=cursor;clock.value=cursor.toFixed(1).padStart(4,'0')+' / 20 s';
  }
  function stop(){
    if(active)display(time()-begin);
    stopSound();active=false;noLoop();
    play.textContent=cursor>=lengthSec?'再看':'播放';
  }
  function start(from){
    stopSound();prepare();
    const at=from>=lengthSec?0:from;
    display(at);
    begin=time()-at;
    if(ctx){
      source=ctx.createBufferSource();source.buffer=buffer;source.connect(bus);source.start(0,at);
    }
    active=true;play.textContent='暂停';loop();
  }
  function toggle(){if(active)stop();else start(cursor)}
  window.film.tick=()=>{
    if(!active)return;
    const now=time()-begin;
    if(now>=lengthSec){stop();return}
    display(now);
  };
  play.disabled=false;play.onclick=toggle;el('stage').onclick=toggle;
  el('rewind').onclick=()=>start(0);
  sound.onclick=()=>{
    muted=!muted;sound.textContent=muted?'开声':'静音';
    if(bus)bus.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.012);
  };
  function scrub(){
    if(dragging)return;
    dragging=true;again=active;
    const value=+seek.value;
    stop();display(value);
  }
  function release(){
    if(!dragging)return;
    dragging=false;
    if(again&&cursor<lengthSec)start(cursor);
    else play.textContent=cursor>=lengthSec?'再看':'播放';
  }
  seek.addEventListener('pointerdown',scrub);
  seek.addEventListener('input',()=>{if(!dragging)scrub();display(+seek.value)});
  for(const event of ['change','pointerup','pointercancel','blur'])seek.addEventListener(event,release);
  el('save').onclick=()=>{
    const link=document.createElement('a');
    link.download='失焦-'+cursor.toFixed(2)+'s.png';
    link.href=el('stage').querySelector('canvas').toDataURL('image/png');link.click();
  };
  document.addEventListener('keydown',e=>{
    if(e.target.matches('button,input')||e.repeat)return;
    if(e.code==='Space'){e.preventDefault();toggle()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();stop();display(cursor+(e.key==='ArrowLeft'?-1:1)/30);
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop()});
  if(!location.search.includes('hq')&&!location.search.includes('thumb'))setTimeout(prime,120);
}
function draw(){if(window.film&&window.film.tick)window.film.tick()}

const lengthSec=20;
function startPrism(){
  document.getElementById("stage").append(out.canvas);
  buildScene();frameAt(0);
  window.film={frameAt,duration:lengthSec};
  if(!location.search.includes("thumb"))player();
}
