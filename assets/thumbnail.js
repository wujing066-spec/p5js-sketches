// 供首页生成预览。只向嵌入本页的同源父页面返回一张临时位图。
(() => {
  if(parent===window || !new URLSearchParams(location.search).has('thumb')) return;
  const id=document.currentScript.dataset.number;
  const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  window.addEventListener('load',async()=>{
    await wait();
    await wait();
    const frame=document.querySelector('#stage canvas')||document.querySelector('canvas');
    if(!frame)return;
    // 用各作品的原始渲染函数定位代表性时刻。
    if(id==='01'){renderDemo.start();for(let i=0;i<62;i++){renderDemo.frame();if(i%10===9)await wait()}}
    if(id==='02')renderSpring.frame(304);
    if(id==='03')for(let i=0;i<127;i++){renderShredder.step();if(i%16===15)await wait()}
    if(id==='05')for(let i=0;i<122;i++){renderFountain.frame();if(i%16===15)await wait()}
    if(id==='06')renderCodeFlowers(270);
    if(id==='07')renderChineseImpact(56);
    if(id==='08')starfallPreview.advance(155);
    if(id==='15')renderSpringFrame(324);
    if(id==='16')renderGiftFrame(1400);
    if(id==='ear-words')earFilm.drawFrame(5.52);
    if(id==='swept-diary')sweepFilm.showFrame(3.23);
    if(id==='heartbeat')film.frameAt(3.3);
    if(id==='levitation')film.frameAt(10.88);
    if(id==='out-of-focus')film.frameAt(6.45);
    if(id==='starlight-beat')drumFilm.paint(5.17);
    if(id==='sunset-stir')cupFilm.paint(12.42);
    if(id==='star-puff-wind')window.drawSecond(5.35);
    if(id==='apple-orbit')window.drawSecond(15.98);
    const b=document.createElement('canvas');
    b.width=510;b.height=680;
    const ctx=b.getContext('2d');
    ctx.imageSmoothingQuality='high';
    const ratio=Math.max(b.width/frame.width,b.height/frame.height);
    const w=frame.width*ratio,h=frame.height*ratio;
    ctx.drawImage(frame,(b.width-w)/2,(b.height-h)/2,w,h);
    const bitmap=await createImageBitmap(b);
    parent.postMessage({id,bitmap},location.protocol==='file:'?'*':location.origin,[bitmap]);
  });
})();
