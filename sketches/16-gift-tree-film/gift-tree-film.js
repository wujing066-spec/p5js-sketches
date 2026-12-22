const videoFPS=60;
const restTimes=[
  2.14,3.38,4.68,
  5.56,6.08,6.57,7.09,7.60,8.11,8.61,9.12,9.64,10.15,10.64,
  11.60,12.02,12.43,12.84,13.23,13.61,14.00,14.37,14.73,15.10,15.51,15.94,16.37,16.86
];
const firstGifts=[2,1,4];
const openingOrder=firstGifts.map(index=>dropRoutes.find(route=>route.group==='foundation'&&route.index===index));
const order=[...openingOrder,...dropRoutes.filter(route=>route.group!=='foundation'||!firstGifts.includes(route.index))];
const spinMoments=new Map([[1,1],[6,-1],[11,1],[16,-1],[20,1],[23,-1],[26,1]]);
const drops=order.map(({group,index,route},i)=>{
  const gift=(group==='foundation'?foundation:gifts)[index];
  const area=gift.cells.map(([x,y])=>[treeLeft+x*cell,treeTop+y*cell]);
  const duration=i<3?(i===0?1.14:1.09):i<14?.90:.71;
  return {
    gift,area,route,end:restTimes[i],
    start:restTimes[i]-duration-(route.length>2?.12:0),
    drift:i%3===0?-1:i%3===1?1:0,
    turn:spinMoments.get(i)||0,
    introductory:i<3
  };
});
const camera=[
  [0,1,0],[11.02,1,0],[14.00,1.007,1],[16.86,1.022,3],
  [18.12,1.04,4],[19.12,1.043,5],[20.68,1.035,11],
  [21.51,1.021,7],[23.85,1,0],[25,1,0]
];
let backdropImage;
let starImage;
const tiles=new Map();

function cachedTile(x,y,w,h) {
  const tile=document.createElement('canvas');
  tile.width=w;
  tile.height=h;
  tile.getContext('2d').drawImage(document.querySelector('#poster canvas'),x,y,w,h,0,0,w,h);
  return {tile,x,y};
}

function bakeTextures() {
  randomSeed(28477);
  drawRedPaper();
  addPrintGrain();
  backdropImage=cachedTile(0,0,W,H).tile;
  for(const gift of [...foundation,...gifts]){
    ctx.clearRect(0,0,W,H);
    drawGift(gift);
    addPrintGrain();
    const xs=gift.cells.map(cell=>cell[0]);
    const ys=gift.cells.map(cell=>cell[1]);
    const x=Math.max(0,treeLeft+Math.min(...xs)*cell-14);
    const y=Math.max(0,treeTop+Math.min(...ys)*cell-(gift.crown?45:14));
    const right=Math.min(W,treeLeft+(Math.max(...xs)+1)*cell+14);
    const bottom=Math.min(H,treeTop+(Math.max(...ys)+1)*cell+15);
    const image=cachedTile(x,y,right-x,bottom-y);
    image.centerX=treeLeft+cell*(Math.min(...xs)+Math.max(...xs)+1)/2;
    image.centerY=treeTop+cell*(Math.min(...ys)+Math.max(...ys)+1)/2;
    tiles.set(gift,image);
  }
  ctx.clearRect(0,0,W,H);
  goldStar();
  starImage=cachedTile(334,254,232,240);
}

const clip01 = value=>Math.min(1,Math.max(0,value));
const smooth = value=>{
  const p=clip01(value);
  return p*p*(3-2*p);
};

function shotAt(t) {
  const i=camera.findIndex(v=>v[0]>t);
  if(i<1)return camera.at(-1).slice(1);
  const [start,z0,y0]=camera[i-1];
  const [stop,z1,y1]=camera[i];
  const u=smooth((t-start)/(stop-start));
  return [z0+(z1-z0)*u,y0+(y1-y0)*u];
}

function dropPose(drop,t){
  if(t<drop.start)return null;
  if(t>=drop.end)return {x:0,y:0,tilt:0};
  const p=(t-drop.start)/(drop.end-drop.start);
  const route=drop.route;
  const first=route[0],lastLeg=route.length>2?.83:1;
  const easeIn=q=>.23*q+.77*q*q;
  const descent=clip01(p/lastLeg);
  // Give the first silhouettes a readable passage through the upper half.
  const flight=drop.introductory
    ? (descent<.36 ? (.57*descent)
      : descent<.55 ? .205 + (descent-.36)*.26
      : .254 + .117*((descent-.55)/.45) + .629*((descent-.55)/.45)**2)
    : easeIn(descent);
  const approach=smooth((p-(drop.introductory?.25:.13))/.31);
  if(p>lastLeg){
    const lateral=smooth((p-lastLeg)/(1-lastLeg));
    return {x:first[0]*cell*(1-lateral),y:0,tilt:0};
  }
  return {
    x:(first[0]+drop.drift*(1-approach))*cell,
    y:first[1]*cell*(1-flight),
    tilt:drop.turn*Math.PI*.5*(1-smooth((p-(drop.introductory?.25:.23))/.29))
  };
}

function stamp(gift,pose) {
  const {tile,x,y,centerX,centerY}=tiles.get(gift);
  ctx.save();
  ctx.translate(centerX+pose.x,centerY+pose.y);
  if(pose.tilt)ctx.rotate(pose.tilt);
  if(pose.squash)ctx.scale(1+pose.squash*.17,1-pose.squash);
  ctx.drawImage(tile,x-centerX,y-centerY);
  ctx.restore();
}

function crownAt(t) {
  if(t<17.12)return null;
  if(t<18.08) {
    const p=clip01((t-17.12)/.96);
    return {x:0,y:-481*(1-.35*p-.65*p*p),tilt:0};
  }
  if(t<18.45){
    const p=clip01((t-18.08)/.37);
    return {x:0,y:-11*Math.sin(Math.PI*p)*Math.exp(-2.2*p),tilt:0,squash:.027*Math.sin(Math.PI*p)**2};
  }
  if(t<19.10)return {x:0,y:0,tilt:0};
  if(t<20.62) return {
    x:52*smooth((t-20.08)/.54),
    y:-145*smooth((t-19.10)/1.38),
    tilt:0
  };
  const dt=t-20.62;
  return {
    x:52+104*dt+29*dt*dt,
    y:-145-42*dt+277*dt*dt,
    tilt:.058*dt+.14*dt*dt
  };
}

function starAt(t) {
  const rise=66;
  if(t<20.96)return 396;
  const p=clip01((t-20.96)/.94);
  const y=396-4*rise*p*(1-p);
  const impact=5.5*Math.sin(Math.PI*clip01((t-21.90)/.25))**2;
  return y+impact;
}

function renderGiftFrame(frame) {
  const t=frame/videoFPS;
  ctx.drawImage(backdropImage,0,0);
  const [zoom,follow]=shotAt(t);
  ctx.save();
  ctx.translate(450,H+follow);
  ctx.scale(zoom,zoom);
  ctx.translate(-450,-H);
  for(const drop of drops) {
    const pose=dropPose(drop,t);
    if(pose) stamp(drop.gift,pose);
  }
  if(t>=19.16){
    const {tile,x,y}=starImage;
    ctx.save();
    ctx.globalAlpha=smooth((t-19.16)/.39);
    ctx.drawImage(tile,x,y+starAt(t)-374);
    ctx.restore();
  }
  const box=crownAt(t);
  if(box)stamp(gifts[0],box);
  ctx.restore();
}

function validateGiftFilm() {
  // Outside the high entry lane, resting blocks cannot intersect any falling block.
  for(let f=0;f<Math.round(17.05*videoFPS);f++){
    const t=f/videoFPS;
    const live=drops.map(drop=>[drop,dropPose(drop,t)]).filter(([,pose])=>pose);
    for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
      const [a,p]=live[i],[b,q]=live[j];
      if(p.tilt||q.tilt)continue;
      const inContact=a.area.some(([x1,y1])=>b.area.some(([x2,y2])=>
        Math.abs(x1+p.x-x2-q.x)<cell-6 && Math.abs(y1+p.y-y2-q.y)<cell-6 &&
        Math.max(y1+p.y,y2+q.y)>300
      ));
      if(inContact)return {t,earlier:drops.indexOf(a),later:drops.indexOf(b)};
    }
  }
  return null;
}
window.draw=()=>{
  bakeTextures();
  renderGiftFrame(0);
  window.giftFilmReady=true;
};
window.renderGiftFrame=renderGiftFrame;
window.validateGiftFilm=validateGiftFilm;
