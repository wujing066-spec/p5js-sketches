// 用时间定位原始渲染帧。碎纸机的物理世界按固定步长推进。
(() => {
  if (new URLSearchParams(location.search).has('thumb')) return;
  const [key, hz, seconds, sound] = document.currentScript.dataset.player.split(' ');
  const end = Number(hz) * Number(seconds) - 1;
  const ready = {renderSpringFrame:'springFilmReady',renderGiftFrame:'giftFilmReady'}[key];
  let before, elapsed=0, frame=-1, started=false, paused=false;
  const controls=document.createElement('div');
  // 控件单独占一行，保留画面底边的碰撞与堆积细节。
  const layout=document.createElement('style');
  layout.textContent='body{box-sizing:border-box;padding-bottom:55px}body canvas{width:min(100vw,calc((100svh - 55px)*.75))!important}';
  document.head.append(layout);
  controls.style.cssText='position:fixed;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:5px;z-index:2';
  function button(label,handler){
    const el=document.createElement('button');
    el.textContent=label;
    el.style.cssText='font:13px system-ui;white-space:nowrap;color:white;background:#13151bd6;border:1px solid #ffffff45;border-radius:18px;padding:7px 14px;cursor:pointer';
    el.onclick=handler;
    controls.append(el);
    return el;
  }
  const pause=button('暂停',()=>{
    paused=!paused;
    pause.textContent=paused?'播放':'暂停';
    before=undefined;
    if(!paused) requestAnimationFrame(tick);
  });
  button('重播',()=>location.reload());

  // 用不成整数倍的泛音模拟金属碰撞，不加载音频文件。
  let ac,enabled=false,seen=0,lastStrike=-1,mute;
  if(sound&&window.AudioContext){
    mute=button('开启声音',async()=>{
      if(!ac) ac=new AudioContext();
      await ac.resume();
      enabled=!enabled;
      mute.textContent=enabled?'关闭声音':'开启声音';
    });
  }
  function chime(){
    const hits=window.chineseImpactAudio();
    while(seen<hits.length){
      const hit=hits[seen++];
      if(!enabled||hit.time-lastStrike<.045) continue;
      lastStrike=hit.time;
      const t=ac.currentTime, pitch=370+Math.abs(hit.x)*.95;
      [1,1.58,2.47,3.32].forEach((ratio,i)=>{
        const oscillator=ac.createOscillator(),gain=ac.createGain();
        oscillator.frequency.value=pitch*ratio;
        gain.gain.setValueAtTime(.008*(hit.first?3:1)/(i+1),t);
        gain.gain.exponentialRampToValueAtTime(.00001,t+.28-i*.035);
        oscillator.connect(gain).connect(ac.destination);
        oscillator.start(t);oscillator.stop(t+.3);
      });
    }
  }
  document.addEventListener('visibilitychange',()=>{before=undefined});
  function tick(now){
    if(paused)return;
    if(!window[key]||(ready&&!window[ready]))return requestAnimationFrame(tick);
    if(!started){document.body.append(controls);started=true}
    if(before!==undefined)elapsed+=Math.min(160,now-before);
    before=now;
    const next=Math.min(end,Math.floor(elapsed*hz/1000));
    if(next>frame){
      if(key==='renderShredder'){
        for(let i=Math.max(1,frame+1);i<=next;i++)window[key].step();
      }else window[key](next);
      frame=next;
      if(sound)chime();
    }
    if(frame<end)requestAnimationFrame(tick);
    else{pause.remove();mute?.remove()}
  }
  requestAnimationFrame(tick);
})();
