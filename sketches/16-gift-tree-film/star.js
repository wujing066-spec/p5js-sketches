function goldStar(rise=0) {
  push();
  translate(450,374-rise);
  const glow=ctx.createRadialGradient(0,0,17,0,0,110);
  glow.addColorStop(0,'#ffdb7d56');
  glow.addColorStop(.49,'#ffcf6036');
  glow.addColorStop(1,'#ffe07b00');
  ctx.fillStyle=glow;
  ctx.fillRect(-110,-110,220,220);
  const points=Array.from({length:10},(_,i)=>{
    const angle=-HALF_PI+i*PI/5;
    const radius=i%2===0?67:29;
    return [radius*Math.cos(angle),radius*Math.sin(angle)];
  });
  const colors=['#fbe49a','#f2bf53','#f9d979','#bd791f','#d89632','#f3cc71','#e6a842','#ffedaa','#f5c868','#fff0b5'];
  points.forEach(([x,y],i)=>{
    const [nx,ny]=points[(i+1)%10];
    fill(colors[i]);
    noStroke();
    triangle(0,0,x,y,nx,ny);
  });
  noFill();
  stroke('#fee3a182');
  strokeWeight(1.5);
  beginShape();
  points.forEach(p=>vertex(...p));
  endShape(CLOSE);
  pop();
}
