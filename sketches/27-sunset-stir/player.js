/* 播放与定位。画面按当前音频位置计算，暂停和拖动进度不会打乱粒子。 */
function mountCup(film){
  const by=id=>document.getElementById(id),{duration,paint}=film;
  let pos=0,baseTime=0,playing=false,muted=false,resume=false,dragging=false;
  let ctx,buffer,source,master,channels;
  const now=()=>ctx?ctx.currentTime:performance.now()/1000;
  function init(){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      ctx=new Audio({latencyHint:'interactive'});
      master=ctx.createGain();master.gain.value=muted?0:1.45;master.connect(ctx.destination);
      if(!channels)channels=CupSounds.render();
      buffer=ctx.createBuffer(2,channels[0].length,CupSounds.rate);
      channels.forEach((a,i)=>buffer.getChannelData(i).set(a));channels=null
    }
    if(ctx.state!=='running')ctx.resume()
  }
  function show(){
    by('counter').textContent='0:'+String(Math.floor(pos)).padStart(2,'0')+' / 0:18';
    by('seek').value=pos;
    by('toggle').textContent=playing?'暂停':pos===0||pos>=duration?'播放':'继续'
  }
  function stop(){
    if(source){
      source.amp.gain.setTargetAtTime(0,ctx.currentTime,.004);
      source.src.stop(ctx.currentTime+.021);source=null
    }
  }
  function play(start=pos){
    init();stop();pos=start>=duration?0:start;playing=true;
    const stamp=now();
    if(ctx){
      const src=ctx.createBufferSource(),amp=ctx.createGain();
      src.buffer=buffer;src.connect(amp);amp.connect(master);
      src.onended=()=>{src.disconnect();amp.disconnect()};
      amp.gain.setValueAtTime(0,stamp);amp.gain.linearRampToValueAtTime(1,stamp+.013);
      src.start(stamp,pos);source={src,amp}
    }
    baseTime=stamp-pos;show();loop()
  }
  function pause(){
    if(playing)pos=Math.min(duration,Math.max(0,now()-baseTime));
    stop();playing=false;noLoop();paint(pos);show()
  }
  function toggle(){if(playing)pause();else play()}
  function begin(){
    if(dragging)return;dragging=true;resume=playing;
    if(playing){playing=false;noLoop();stop()}
  }
  function finish(){
    if(!dragging)return;
    dragging=false;if(resume&&pos<duration)play(pos);resume=false
  }
  const seek=by('seek');
  seek.onpointerdown=begin;
  seek.oninput=e=>{begin();pos=Number(e.target.value);paint(pos);show()};
  seek.onpointerup=seek.onpointercancel=seek.onchange=seek.onblur=finish;
  by('toggle').disabled=false;by('toggle').onclick=by('frame').onclick=toggle;
  by('restart').onclick=()=>play(0);
  by('mute').onclick=()=>{
    muted=!muted;
    if(master)master.gain.setTargetAtTime(muted?0:1.45,ctx.currentTime,.009);
    by('mute').textContent=muted?'开声':'静音';by('mute').setAttribute('aria-pressed',String(muted))
  };
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if((e.code==='Space'||e.code==='Enter')&&!['BUTTON','INPUT'].includes(e.target.tagName)){
      e.preventDefault();toggle()
    }
    if(e.key.toLowerCase()==='s')saveCanvas('杯中云海-'+Math.round(pos*100)/100+'秒','png');
    if(e.key.toLowerCase()==='r')play(0)
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
  film.tick=()=>{
    if(!playing)return;
    pos=Math.min(duration,Math.max(0,now()-baseTime));
    if(pos>=duration){playing=false;noLoop();stop()}
    paint(pos);show()
  };
  show();
  if(!new URLSearchParams(location.search).has('hq'))setTimeout(()=>{if(!buffer&&!channels)channels=CupSounds.render()},70)
}
