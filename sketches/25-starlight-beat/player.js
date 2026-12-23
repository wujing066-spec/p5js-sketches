/* 播放器。自动演奏以音频播放时钟为准，自由演奏在击打时立即发音。 */
function mountPlayer(film){
  const $=id=>document.getElementById(id);
  const {canvas,pattern,duration}=film;
  const pads=[...film.zones].sort((a,b)=>a.key-b.key);
  const colors={kick:'#89ebff',hat:'#e1eeff',snare:'#ffb3e4',rack1:'#90ffe3',
    rack2:'#c3bfff',floor:'#ffcfb3',crash:'#ffdcaa',ride:'#d8beff',splash:'#91ceff'};
  let audio,bus,trackData,free=false,playing=false,muted=false,showNames=false;
  let hover=null,pos=0,started=0,resumeAfterSeek=false,scrubbing=false,serial=100;
  let hits=[];
  const voices=new Set(),buffers=new Map();
  const wall=()=>performance.now()/1000;
  const clock=()=>audio?audio.currentTime:wall();
  const held=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
  const volume=()=>muted?0:Number($('gain').value);
  function applyVolume(){
    if(bus)bus.gain.setTargetAtTime(volume(),audio.currentTime,.009);
    $('mute').textContent=muted?'恢复声音':'静音';held('mute',muted)
  }
  function unlock(){
    if(!audio){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      audio=new Audio({latencyHint:'interactive'});
      bus=audio.createGain();bus.gain.value=volume();bus.connect(audio.destination);
    }
    if(audio.state!=='running')audio.resume().catch(()=>{$('tip').textContent='浏览器未开启声音，点击画面后重试。'})
  }
  function buffer(id){
    if(!buffers.has(id)){
      const pair=id==='track'?(trackData||DrumAudio.track()):DrumAudio.sample(id);
      const b=audio.createBuffer(2,pair[0].length,DrumAudio.rate);
      pair.forEach((v,i)=>b.getChannelData(i).set(v));
      buffers.set(id,b);if(id==='track')trackData=null;
    }
    return buffers.get(id)
  }
  function sound(id,offset=0){
    if(!audio)return wall();
    const src=audio.createBufferSource(),amp=audio.createGain();
    src.buffer=buffer(id);amp.gain.value=id==='track'?1:.76;
    src.connect(amp);amp.connect(bus);
    const voice={src,amp};
    src.onended=()=>{src.disconnect();amp.disconnect();voices.delete(voice)};
    const t=clock();src.start(t,offset);voices.add(voice);
    return t
  }
  function hush(){
    for(const {src,amp} of voices){
      const t=clock();amp.gain.setTargetAtTime(0,t,.004);src.stop(t+.022)
    }
    voices.clear()
  }
  const stepNodes=pattern.map(h=>{
    const b=document.createElement('button');
    b.style.setProperty('--note',colors[h.id]);b.textContent=h.word;
    b.title='从第 '+h.seq+' 拍播放 · '+pads.find(z=>z.id===h.id).name;
    b.setAttribute('aria-label',b.title);
    b.onclick=()=>play(Math.max(0,h.t-.074));$('steps').append(b);
    return b
  });
  const padNodes=pads.map(z=>{
    const b=document.createElement('button'),n=document.createElement('small');
    n.textContent=z.key;b.append(n,z.name);b.style.setProperty('--note',colors[z.id]);
    b.onpointerdown=e=>{if(e.button===0)strike(z)};
    b.onclick=e=>{if(e.detail===0)strike(z)};
    $('pads').append(b);return b;
  });
  function showTime(){
    $('seek').value=pos;
    $('time').textContent=pos.toFixed(2)+' s';
    stepNodes.forEach((el,i)=>el.classList.toggle('lit',pos>=pattern[i].t&&pos<pattern[i].t+DrumAudio.beat));
    $('play').textContent=playing?'暂停':pos>=duration?'再播放':pos>0?'继续':'播放'
  }
  function paintAuto(){film.paint(pos);showTime()}
  function play(from=pos){
    if(free)return;
    unlock();hush();pos=from>=duration?0:from;
    started=sound('track',pos)-pos;playing=true;showTime();loop()
  }
  function pause(){
    if(playing)pos=Math.min(duration,Math.max(0,clock()-started));
    playing=false;hush();noLoop();paintAuto()
  }
  function toggle(){if(playing)pause();else play()}
  function paintFree(){
    const now=wall();
    hits=hits.filter(h=>now-h.t<(h.id==='crash'||h.id==='ride'||h.id==='splash'?1.19:1.02));
    film.paint(now,hits,hover,showNames);
    padNodes.forEach((el,i)=>el.classList.toggle('lit',hits.some(h=>h.id===pads[i].id&&now-h.t<.18)));
    if(!hits.length)noLoop();
  }
  function strike(z,x=z.id==='kick'?510:z.x,y=z.y){
    if(!free)return;
    unlock();sound(z.id);
    hits.push({id:z.id,x,y,gain:1,seq:serial++,t:wall()});
    if(hits.length>12)hits.shift();
    loop()
  }
  film.tick=()=>{
    if(free){paintFree();return}
    if(!playing)return;
    pos=Math.min(duration,Math.max(0,clock()-started));
    if(pos>=duration){playing=false;noLoop()}
    paintAuto()
  };
  function switchMode(manual){
    if(manual===free){if(!free&&!playing)play();return}
    hush();noLoop();playing=false;hits=[];hover=null;free=manual;
    scrubbing=resumeAfterSeek=false;
    held('free',free);held('auto',!free);
    $('stage').classList.toggle('free',free);
    for(const id of ['play','replay','transport'])$(id).hidden=free;
    for(const id of ['labels','pads'])$(id).hidden=!free;
    $('tip').textContent=free?'点击鼓面或按数字键 1–9。试试 1 2 3 2 · 1 1 3 2。':'点击画面播放或暂停，拖动进度条查看每一次击打。';
    if(free){unlock();paintFree()}
    else play(0)
  }
  function point(e){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*1086/box.width,y=(e.clientY-box.top)*1448/box.height;
    return {x,y,z:film.findZone(x,y)}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!free||e.button!==0)return;
    const {x,y,z}=point(e);if(z)strike(z,x,y)
  });
  canvas.addEventListener('click',()=>{if(!free)toggle()});
  canvas.addEventListener('pointermove',e=>{
    if(!free||e.pointerType==='touch')return;
    const z=point(e).z||null;
    if(hover!==z){hover=z;if(!hits.length)paintFree()}
  });
  canvas.addEventListener('pointerleave',()=>{
    hover=null;if(free&&!hits.length)paintFree()
  });
  $('auto').onclick=()=>switchMode(false);
  $('free').onclick=()=>switchMode(true);
  $('play').onclick=toggle;$('replay').onclick=()=>play(0);
  $('labels').onclick=()=>{
    showNames=!showNames;held('labels',showNames);
    $('labels').textContent=showNames?'隐藏鼓名':'显示鼓名';paintFree();
  };
  $('mute').onclick=()=>{muted=!muted;applyVolume()};
  $('gain').oninput=()=>{muted=false;applyVolume()};
  function seekBegin(){
    if(scrubbing)return;
    scrubbing=true;resumeAfterSeek=playing;
    if(playing){playing=false;noLoop();hush()}
  }
  function seekEnd(){
    if(!scrubbing)return;
    scrubbing=false;if(resumeAfterSeek&&pos<duration)play(pos);
    resumeAfterSeek=false;
  }
  $('seek').onpointerdown=seekBegin;
  $('seek').oninput=e=>{seekBegin();pos=Number(e.target.value);paintAuto()};
  $('seek').onchange=seekEnd;$('seek').onpointerup=seekEnd;
  $('seek').onpointercancel=seekEnd;$('seek').onblur=seekEnd;
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(free&&/^[1-9]$/.test(e.key)){e.preventDefault();strike(pads[Number(e.key)-1])}
    if(!free&&e.code==='Space'&&!['BUTTON','INPUT'].includes(e.target.tagName)){e.preventDefault();toggle()}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(playing)pause();else if(free){hush();hits=[];paintFree()}}
  });
  $('play').disabled=false;showTime();
  if(!new URLSearchParams(location.search).has('hq'))setTimeout(()=>{
    if(!free&&!buffers.has('track'))trackData=DrumAudio.track()
  },80)
}
