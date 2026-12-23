/* 连续俯拍。镜头沿纸面先近后远，纸面、字块、刷柄共用同一个观察点。 */
function filmCamera(t) {
  function move(a,b) {
    const x=clip01((t-a)/(b-a));
    return x*x*x*(10+x*(-15+6*x));
  }
  const dolly=.176*move(.35,3.32)+.068*move(3.45,6.69)+.054*move(7.4,10.62);
  const scale=1+dolly*(1-move(10.62,12.79));
  const u=.085+.815*move(2.0,4.14)-.623*move(4,5.7)
          +.645*move(5.47,7.19)-.554*move(7.10,8.71)+.548*move(8.64,10.78)
          -.402*move(10.50,12.66);
  const v=.055+.304*move(4.16,6.45)+.275*move(6.44,8.92)+.31*move(8.9,11.55);
  // 小幅滚转，幅度不到半度。开头和结尾都正对本子。
  const roll=(scale-1)*(.013*Math.sin(t*1.43)-.006);
  const cx=W/2+(u-.5)*(W-W/scale),cy=H/2+(v-.5)*(H-H/scale);
  return {scale,cx,cy,roll};
}
function drawScene(t,g) {
  const view=filmCamera(t);
  g.save();
  g.translate(W/2,H/2);g.rotate(view.roll);
  g.scale(view.scale,view.scale);g.translate(-view.cx,-view.cy);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
  g.drawImage(paper,0,0,W,H);
  const visible=paintLetters(g,t);
  paintBroom(g,brush,sweepPose(t),view);
  g.restore();
  return visible;
}
