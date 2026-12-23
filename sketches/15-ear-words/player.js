/* 以音频时钟为时间轴。图片、p5.js 与声音完全在本机使用。 */
function createPlayer(p, film) {
  const $=id=>document.getElementById(id);
  const {duration,drawFrame}=film;
  const seek=$('seek'), art=$('art'), play=$('play'), volume=$('volume'), box=$('player');
  const photo=$('ear'), photoInput=$('photo');
  let ac, source, master, envelope, buffer;
  let time=0, origin=0, lastVolume=Number(volume.value);
  let playing=false, scrubbing=false, resumeAfterSeek=false, starting=false;
  let timer, url, fullTimer;
  const limit=t=>Math.max(0,Math.min(duration,t));
  const clock=()=>ac?ac.currentTime:performance.now()/1000;
  const fmt=t=>'00:'+String(Math.floor(t)).padStart(2,'0');
  const title=(el,text,key='')=>{
    el.setAttribute('aria-label',text);
    el.title=key?text+' ('+key+')':text;
  };
  function notice(msg){
    clearTimeout(timer);
    $('notice').textContent=msg;
    $('notice').hidden=false;
    timer=setTimeout(()=>{$('notice').hidden=true;},3800);
  }
  function choosePhoto(file){
    if(!file||!file.type.startsWith('image/'))return;
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(file);
    photo.src=url;
  }
  photo.onload=()=>{photo.hidden=false;$('choose').hidden=true;};
  photo.onerror=()=>{photo.hidden=true;$('choose').hidden=false;};
  $('choose').hidden=false;
  photoInput.onchange=()=>choosePhoto(photoInput.files[0]);
  art.ondragover=e=>e.preventDefault();
  art.ondrop=e=>{e.preventDefault();choosePhoto(e.dataTransfer.files[0]);};

  function volumeChange() {
    const value=Number(volume.value);
    if(value>0) lastVolume=value;
    if(master)master.gain.setTargetAtTime(value,ac.currentTime,.008);
    $('on').style.display=value?'':'none';
    $('off').style.display=value?'none':'';
    title($('mute'),value?'静音':'打开声音','M');
    volume.style.setProperty('--fill',value*100+'%');
  }
  volume.oninput=volumeChange;
  $('mute').onclick=()=>{volume.value=+volume.value?0:lastVolume;volumeChange();};
  volumeChange();

  function draw(t) {
    time=limit(t);
    drawFrame(time);
    seek.value=time;
    seek.style.setProperty('--fill',time/duration*100+'%');
    seek.setAttribute('aria-valuetext',time.toFixed(2)+' 秒，共 '+duration+' 秒');
    $('clock').textContent=fmt(time);
  }
  function showControls(){
    clearTimeout(fullTimer);
    box.classList.remove('hide-controls');
    if(playing)fullTimer=setTimeout(()=>box.classList.add('hide-controls'),2100);
  }
  function state(){
    const label=playing?'暂停':time>=duration?'重播':'播放';
    title(play,label,'空格');
    title(art,label+'动画');
    $('playIcon').style.display=playing?'none':'';
    $('pauseIcon').style.display=playing?'':'none';
    showControls();
  }
  function silence(){
    if(!source)return;
    const t=ac.currentTime;
    envelope.gain.cancelScheduledValues(t);
    envelope.gain.setTargetAtTime(0,t,.002);
    source.stop(t+.014);
    source=null;
  }
  function beginTrack(){
    if(ac) {
      source=ac.createBufferSource();
      envelope=ac.createGain();
      source.buffer=buffer;
      source.connect(envelope);
      envelope.connect(master);
      const active=source;
      source.onended=()=>active.disconnect();
      const start=ac.currentTime+.012;
      envelope.gain.setValueAtTime(0,start);
      envelope.gain.linearRampToValueAtTime(1,start+.003);
      source.start(start,time);
      origin=start-time;
    }else origin=clock()-time;
  }
  async function start(){
    if(playing||starting)return;
    starting=true;
    if(time>=duration)time=0;
    try {
      if(!ac) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        ac=new Audio({latencyHint:'interactive'});
        master=ac.createGain();
        master.gain.value=+volume.value;
        master.connect(ac.destination);
      }
      if(ac.state!=='running')await ac.resume();
      if(!buffer){
        const pcm=impactTrack(film);
        buffer=ac.createBuffer(2,pcm.left.length,pcm.rate);
        buffer.copyToChannel(pcm.left,0);
        buffer.copyToChannel(pcm.right,1);
      }
    }catch(e){
      ac?.close().catch(()=>{});
      ac=master=buffer=null;
      notice('浏览器未开启音频，当前仅播放画面');
    }
    starting=false;
    if(document.hidden||scrubbing)return;
    beginTrack();
    playing=true;
    state();
    draw(time);
    p.loop();
  }
  function pause(at){
    if(!playing)return;
    const t=at??limit(clock()-origin);
    playing=false;
    silence();
    p.noLoop();
    draw(t);
    state();
  }
  function tick(){
    if(!playing)return;
    const t=clock()-origin;
    if(t>=duration)pause(duration);
    else if(t>=time)draw(t);
  }
  function jump(t){
    const keep=playing;
    if(keep)pause();
    draw(t);state();
    if(keep&&time<duration)start();
  }
  function toggle(){if(playing)pause();else start();}
  play.onclick=art.onclick=toggle;
  $('restart').onclick=()=>{pause();draw(0);start();};
  seek.max=duration;
  seek.onpointerdown=e=>{
    scrubbing=true;
    seek.setPointerCapture(e.pointerId);
    resumeAfterSeek=playing;pause();
  };
  seek.oninput=()=>{
    if(scrubbing){draw(+seek.value);state();}
    else jump(+seek.value);
  };
  seek.onlostpointercapture=seek.onpointerup=seek.onpointercancel=()=>{
    if(!scrubbing)return;
    scrubbing=false;
    if(resumeAfterSeek&&time<duration)start();
  };
  function fullState(){
    const full=document.fullscreenElement||box.classList.contains('expand');
    title($('fullscreen'),full?'退出全屏':'全屏','F');
    showControls();
  }
  $('fullscreen').onclick=async()=>{
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(box.classList.contains('expand'))box.classList.remove('expand');
      else if(box.requestFullscreen)await box.requestFullscreen();
      else box.classList.add('expand');
    } catch {box.classList.toggle('expand');}
    fullState();
  };
  document.addEventListener('fullscreenchange',fullState);
  box.addEventListener('pointermove',showControls);
  box.addEventListener('focusin',showControls);
  box.addEventListener('pointerdown',showControls);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){box.classList.remove('expand');fullState();return;}
    if(e.code==='Space'||(e.key==='Enter'&&e.target===art)){
      if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
      e.preventDefault();if(!e.repeat)toggle();return;
    }
    if(e.code==='KeyR')$('restart').click();
    if(e.code==='KeyF')$('fullscreen').click();
    if(e.code==='KeyM')$('mute').click();
    if(e.target===volume)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();jump(time+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1/60:1));
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>pause());
  // 封面取自 4.2 秒。点击后从零开始，正文随文字流逐渐露出。
  drawFrame(4.2);
  play.disabled=false;state();
  return {tick};
}
