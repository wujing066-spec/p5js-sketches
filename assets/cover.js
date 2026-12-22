// 封面由两簇闭合曲线叠印而成。鼠标和手指控制每一层之间的相位差。
(() => {
  const paper=document.querySelector('#print'),c=paper.getContext('2d');
  const motion=document.querySelector('#motion');
  const tau=Math.PI*2, cos=Math.cos,sin=Math.sin;
  let index=0,x=0,y=0,tx=0,ty=0,t=0,previous=0,rendering=false,visible=true;
  let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(){
    const {width:w,height:h}=paper;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,w,h);
    const unit=Math.min(w/580,h/450);
    c.translate(w*.5,h*.5);
    c.scale(unit,unit);
    c.rotate(-.28);
    c.globalCompositeOperation='multiply';
    const angle=.24*sin(t*.47)+x*.55;
    const breath=cos(.44*t)*.065+.16*y;
    for(let layer=0;layer<2;layer++){
      c.strokeStyle=layer?'#ed4824d9':'#14293bde';
      c.lineWidth=1.03;
      const count=layer?48:62;
      for(let i=0;i<count;i++){
        const u=i/(count-1),z=(layer?1:-1)*(u*.84+.06);
        c.beginPath();
        for(let n=0;n<=220;n++){
          const a=tau*n/220,b=a+z*.82+angle;
          let px,py;
          if(index===0){
            const r=142+50*cos(3*a+z*1.9+angle)+z*31+16*breath;
            px=r*1.13*cos(a+z*.18)+26*cos(b*2)-21*z;
            py=r*.88*sin(a+z*.18)+22*sin(b*2)+z*12;
          }else if(index===1){
            px=190*cos(a+z*.32)+35*cos(3*a+2*z+angle);
            py=108*sin(2*a+angle+breath)+72*sin(b)*z+z*12;
          }else if(index===2){
            const r=144+35*sin(5*a+z*2.4)+z*29;
            px=r*cos(a+z*.35+angle)+32*cos(b*3);
            py=r*sin(a+z*.35+angle)+breath*94*sin(4*a);
          }else{
            const k=2.4*z+angle;
            px=189*cos(a)*cos(k)-69*sin(a)*sin(k)+z*37;
            py=165*cos(a)*sin(k)+66*sin(a)*cos(k)+z*14+23*breath*cos(3*a);
          }
          if(n)c.lineTo(px,py);else c.moveTo(px,py);
        }
        c.closePath();c.stroke();
      }
    }
  }
  function tick(now){
    rendering=false;
    if(!visible||document.hidden||document.querySelector('dialog').open)return;
    if(previous&&now-previous<32){queue();return}
    if(moving)t+=Math.min(.08,(now-previous)/1000);
    previous=now;
    x+=(tx-x)*.15;y+=(ty-y)*.15;
    paint();
    if(moving||Math.abs(tx-x)+Math.abs(ty-y)>.002)queue();
  }
  function queue(){if(!rendering){rendering=true;requestAnimationFrame(tick)}}
  new ResizeObserver(()=>{
    const density=Math.min(2,window.devicePixelRatio||1);
    paper.width=Math.round(paper.clientWidth*density);
    paper.height=Math.round(paper.clientHeight*density);
    queue();
  }).observe(paper);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()}).observe(paper);
  paper.onpointermove=event=>{
    const r=paper.getBoundingClientRect();
    tx=(event.clientX-r.left)/r.width*2-1;
    ty=(event.clientY-r.top)/r.height*2-1;
    queue();
  };
  paper.onpointerleave=paper.onpointercancel=()=>{tx=ty=0;queue()};
  function label(){
    motion.title=moving?'暂停动效':'播放动效';
    motion.setAttribute('aria-label',motion.title);
    document.querySelector('#motionIcon').setAttribute('d',moving?'M6 3V17M14 3V17':'M5 3L16 10L5 17Z');
  }
  motion.onclick=()=>{moving=!moving;label();queue()};
  label();
  document.querySelector('#change').onclick=()=>{
    index=(index+1)%4;
    document.querySelector('#counter').textContent='FIG. 0'+(index+1)+' / 04';
    queue();
  };
  document.addEventListener('visibilitychange',queue);
  document.querySelector('dialog').addEventListener('close',queue);
})();
