let paper, brush, playingFilm=false, head=0, playOrigin=0;
const byId=id=>document.getElementById(id);
let ac, clip, master, voice, fade, pending=false, muted=false;
const now=()=>ac?ac.currentTime:performance.now()/1000;
function soundCues(){
  const chars=tracks.map(b=>{
    const k=b.path.findIndex((x,i)=>i%4===0&&x>=1068);
    return {id:b.index,row:b.row,when:b.first,edge:k/(framesPerSec*4),x:b.path[0],radius:b.r,pass:b.pass};
  });
  return {passes,chars,duration:endTime};
}
async function startSound(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!ac){
    ac=new Audio({latencyHint:'interactive'});
    master=ac.createGain();master.gain.value=muted?0:1;master.connect(ac.destination);
  }
  if(ac.state!=='running')await ac.resume();
  if(!clip){
    const {rate,L,R}=makeSoundtrack(soundCues());
    clip=ac.createBuffer(2,L.length,rate);
    clip.copyToChannel(L,0);clip.copyToChannel(R,1);
  }
}
function toggleSound(){
  muted=!muted;
  if(master)master.gain.setTargetAtTime(muted?0:1,ac.currentTime,.009);
  byId('mute').textContent=muted?'开声':'静音';
  byId('mute').title=muted?'开启声音 (M)':'静音 (M)';
  byId('mute').setAttribute('aria-pressed',String(muted));
}
function setup(){
  pixelDensity(1);createCanvas(W,H).parent('stage');noLoop();
  paper=buildNotebook();
  brush=makeBrush();
  planMotion();
  const seek=byId('seek'),btn=byId('start');
  for(const [index,[t,title,desc]] of shots.entries()){
    const jump=document.createElement('button');
    jump.textContent='0'+(index+1);jump.title=title+' · '+desc;
    jump.setAttribute('aria-label',title);
    jump.onclick=()=>{pauseFilm();showFrame(t);};
    byId('cuts').append(jump);
  }
  async function playPause(){
    if(playingFilm){pauseFilm();return;}
    if(pending)return;
    pending=true;
    if(head>=endTime)head=0;
    try {
      await startSound();
    } catch(err) {
      if(ac)ac.close().catch(()=>{});
      ac=master=clip=null;
      byId('mute').textContent='无声';
      byId('mute').disabled=true;
    }
    if(!pending||document.hidden)return;
    pending=false;
    playOrigin=now()-head;
    if(ac){
      voice=ac.createBufferSource();voice.buffer=clip;
      fade=ac.createGain();voice.connect(fade);fade.connect(master);
      const active=voice,node=fade;
      voice.onended=()=>{active.disconnect();node.disconnect();};
      const start=ac.currentTime+.015;
      fade.gain.setValueAtTime(0,start);
      fade.gain.linearRampToValueAtTime(1,start+.004);
      voice.start(start,head);
      playOrigin=start-head;
    }
    playingFilm=true;btn.textContent='暂停';loop();
  }
  btn.onclick=byId('stage').onclick=playPause;
  byId('mute').onclick=toggleSound;
  seek.oninput=()=>{pauseFilm();showFrame(+seek.value);};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='KeyM'&&!e.repeat)toggleSound();
    if(e.code==='Space'||(e.key==='Enter'&&e.target===byId('stage'))){
      e.preventDefault();if(!e.repeat)playPause();
    }
    if('123456'.includes(e.key)&&e.key.length===1)byId('cuts').children[+e.key-1].click();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFilm();});
  window.sweepFilm={showFrame,shots,tracks,sweepPose};
  btn.disabled=false;
  showFrame(0);
}
function pauseFilm(){
  pending=false;
  if(voice){
    fade.gain.cancelScheduledValues(ac.currentTime);
    fade.gain.setTargetAtTime(0,ac.currentTime,.003);
    voice.stop(ac.currentTime+.02);voice=null;
  }
  playingFilm=false;noLoop();
  byId('start').textContent=head>=endTime?'重播':'播放';
}
function showFrame(t){
  head=Math.min(endTime,Math.max(0,t));
  const visible=drawScene(head,drawingContext);
  const part=[.95,2.22,4.45,7.52,11.95,Infinity].findIndex(t=>head<t);
  byId('info').textContent='0'+(part+1)+'　'+shots[part][1];
  Array.from(byId('cuts').children).forEach((b,i)=>b.setAttribute('aria-current',i===part));
  byId('seek').value=head;byId('time').textContent=head.toFixed(2)+' / 13s';
  if(!playingFilm)byId('start').textContent=head>=endTime?'重播':'播放';
  return visible;
}
function draw(){
  if(!playingFilm)return;
  showFrame(Math.max(head,now()-playOrigin));
  if(head>=endTime)pauseFilm();
}
