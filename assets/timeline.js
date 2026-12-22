// 将原来的逐帧渲染函数接到时间轴。启用音效时以音频时钟为准。
function attachTimeline(poster,seconds,render,compose) {
  const play=document.querySelector('#play');
  const seek=document.querySelector('#seek');
  const clock=document.querySelector('#clock');
  const canvas=document.querySelector('canvas');
  const sound=document.querySelector('#audio');
  let audio,buffer,voice,anim,base=0,offset=0,playing=false,initial=true,muted=false;
  function now(){return audio ? audio.currentTime : performance.now()/1000}
  function show(t){
    render(t);seek.value=t;
    clock.textContent=t.toFixed(1)+' / '+seconds;
  }
  function pause(){
    if(!playing)return;
    playing=false;
    offset=Math.min(seconds,Math.max(0,now()-base));
    cancelAnimationFrame(anim);
    if(voice){voice.stop();voice.disconnect();voice=null}
    play.textContent=offset>=seconds?'重播':'播放';
    show(offset);
  }
  function tick(){
    if(!playing)return;
    const t=now()-base;
    if(t>=seconds){pause();return}
    show(Math.max(0,t));
    anim=requestAnimationFrame(tick);
  }
  async function start(){
    if(initial||offset>=seconds){offset=0;initial=false}
    if(compose && !muted && window.AudioContext){
      try{
        audio??=new AudioContext();
        await audio.resume();
        buffer??=compose(seconds);
        voice=audio.createBufferSource();
        voice.buffer=buffer;
        voice.connect(audio.destination);
      }catch{voice=null;audio=null;muted=true;sound.textContent='开启声音'}
    }
    base=now()-offset;
    if(voice)voice.start(0,offset);
    play.textContent='暂停';
    playing=true;
    tick();
  }
  const toggle=()=>playing?pause():start();
  play.onclick=canvas.onclick=toggle;
  seek.max=seconds;
  seek.oninput=()=>{
    const value=Number(seek.value),wasPlaying=playing;
    pause();initial=false;offset=value;show(value);
    play.textContent=offset>=seconds?'重播':'播放';
    if(wasPlaying&&offset<seconds)start();
  };
  sound.hidden=!compose;
  sound.onclick=()=>{
    const wasPlaying=playing;
    pause();muted=!muted;sound.textContent=muted?'开启声音':'静音';
    if(wasPlaying)start();
  };
  addEventListener('keydown',ev=>{
    if(ev.target.tagName==='BUTTON'||ev.repeat)return;
    if(ev.code==='Space'){ev.preventDefault();toggle()}
    if(ev.key.toLowerCase()==='r'){pause();offset=0;start()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  addEventListener('pagehide',pause);
  render(poster);
  play.disabled=false;play.textContent='播放';
  clock.textContent='0.0 / '+seconds;
  canvas.style.cursor='pointer';
}
