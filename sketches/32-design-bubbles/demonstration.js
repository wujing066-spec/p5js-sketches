// 录像脚本。与交互版共用 begin、renderScene、mixClick。
// 每行指定按下时刻、气泡索引，以及相对于泡心的点击偏移。
const cues=[
  [.86,11,-27,22],
  [2.42,5,28,21],
  [3.68,6,-31,-27],
  [4.82,7,21,8],
  [6.36,12,-21,-5],
  [7.62,16,29,-16],
  [8.74,15,-28,27],
  [10.30,10,24,-14]
];
const DURATION=12.8;
const shots=[
  [0,540,720,1],[.53,540,720,1.07],[1.41,535,710,1.48],[1.71,533,701,1.505],
  [2.46,374,450,1.66],[2.91,364,446,1.68],[3.69,362,563,1.535],
  [4.12,385,630,1.43],[4.85,406,841,1.42],[5.54,363,896,1.61],
  [6.39,535,986,1.724],[6.95,568,1002,1.8],[7.61,705,893,1.522],
  [8.05,691,817,1.406],[8.78,686,595,1.428],[9.42,626,532,1.255],
  [10.25,536,435,1.79],[10.94,524,390,1.92],[11.29,532,393,1.914],
  [12.59,540,720,1],[12.8,540,720,1]
];
function position(t){
  let i=0;
  while(i<shots.length-2&&shots[i+1][0]<t)i++;
  const a=shots[max(0,i-1)],b=shots[i],c=shots[i+1],d=shots[min(shots.length-1,i+2)];
  const v=sat((t-b[0])/(c[0]-b[0]));
  function spline(part){
    const m=(c[part]-a[part])*(c[0]-b[0])/(c[0]-a[0]);
    const n=(d[part]-b[part])*(c[0]-b[0])/(d[0]-b[0]);
    return b[part]+(c[part]-b[part])*v*v*(3-2*v)+v*(1-v)*(m*(1-v)-n*v)
  }
  const k=max(1,spline(3));
  const x=max(540/k,min(1080-540/k,spline(1))),y=max(720/k,min(1440-720/k,spline(2)));
  return {k,x,y}
}
function mouseDemo(c,t,view){
  const aims=[[.02,1150,1250],[.37,817,907]];
  let press=0;
  for(let i=0;i<cues.length;i++){
    const [at,n,ox,oy]=cues[i],o=cells[n],x=o.x+ox,y=o.y+oy;
    const side=i%2?1:-1;
    aims.push([at-.071,x,y],[at+.195,x,y],[at+.39,x+34*side,y+29]);
    press=max(press,soft(at-.01,at+.118,t)*(1-soft(at+.18,at+.31,t)))
  }
  aims.push([11.26,831,691],[11.79,1180,942]);
  if(t>=11.79)return;
  let i=0;while(i<aims.length-2&&aims[i+1][0]<t)i++;
  const a=aims[i],b=aims[i+1],v=soft(a[0],b[0],t);
  const dx=b[1]-a[1],dy=b[2]-a[2],bow=sin(i*3.77)*v*(1-v)*.48;
  const x=a[1]+dx*v-dy*bow,y=a[2]+dy*v+dx*bow;
  c.save();c.scale(width/W,width/W);
  c.translate(540+(x-view.x)*view.k,720+(y-view.y)*view.k);
  const z=(1-.27*press)*1.14;c.scale(z,z);
  const cursor=new Path2D('M0 0 L1.9 39 L12.4 29 L20.7 46.5 L28.0 42.7 L19.6 25.8 L34.1 25 Z');
  c.lineJoin='round';c.fillStyle='#191a20';c.strokeStyle='#fff';c.lineWidth=5.4;
  c.shadowBlur=7;c.shadowOffsetY=3.5;c.shadowColor='#0009';
  c.stroke(cursor);c.shadowColor='transparent';c.fill(cursor);c.restore()
}
let cueNum=0;
window.shot=function(t){
  while(cueNum<cues.length&&cues[cueNum][0]<=t+.00001){
    const [at,i,x,y]=cues[cueNum++],o=cells[i];
    begin(o,o.x+x,o.y+y,at)
  }
  const cam=position(t);
  renderScene(t,cam);
  mouseDemo(ctx,t,cam)
};
window.soundtrack=function(){
  const N=Math.round(DURATION*RATE),pcm=new Float32Array(2*N);
  for(let [t,i,dx] of cues){
    const o=cells[i],clip=mixClick(o,o.x+dx),at=Math.round(t*RATE);
    for(let j=0;j<clip[0].length;j++){
      for(let k=0;k<2;k++)pcm[2*(j+at)+k]+=clip[k][j]
    }
  }
  const data=new Int16Array(pcm.length);let peak=0;
  for(const s of pcm)peak=max(peak,abs(s));
  for(let i=0;i<pcm.length;i++)data[i]=Math.round(pcm[i]*27300/peak);
  const bytes=new Uint8Array(data.buffer);let s='';
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(s)
}
