(() => {
  const $=query=>document.querySelector(query);
  const dialog=$('dialog');
  const list=$('#list');
  const base='https://github.com/wujing066-spec/p5js-sketches/tree/main/sketches/';
  let current,visible=works;
  const url=w=>'./sketches/'+w.folder+'/index.html';
  const count=n=>String(n).padStart(2,'0');
  // 按完整公开目录编号，分类筛选时保持同一个序号。作品 id 仍用于匹配原有缩略图。
  const numbers=new Map(works.map((work,index)=>[work,count(index+1)]));
  const recent=works.slice(-Number($('#recentLink').dataset.count));
  $('#total').textContent='共 '+works.length+' 件作品';
  $('#recentLink').textContent='最近作品 '+numbers.get(recent[0])+'–'+numbers.get(recent.at(-1))+' ↓';
  const cards=new Map(), pending=[];
  let running=false;

  // 每次只在一个隔离页面里绘制一件作品，取到缩略图后立即释放页面。
  function renderNext(){
    if(running||dialog.open||!pending.length)return;
    const w=pending.shift();
    const card=cards.get(w),canvas=card.querySelector('canvas');
    if(!card.isConnected){observer.observe(card);return renderNext()}
    running=true;
    const frame=document.createElement('iframe');
    frame.className='renderer';
    frame.title='生成预览';
    frame.tabIndex=-1;
    frame.setAttribute('aria-hidden','true');
    frame.src=url(w)+'?thumb&render&preview&record';
    const timer=setTimeout(()=>finish(),20000);
    function finish(bitmap){
      clearTimeout(timer);
      window.removeEventListener('message',receive);
      if(bitmap){
        canvas.getContext('2d').drawImage(bitmap,0,0);
        bitmap.close();
        card.classList.add('loaded');
      }else card.querySelector('em').textContent='打开预览 ↗';
      frame.remove();
      running=false;
      setTimeout(renderNext,25);
    }
    function receive(event){
      const expectedOrigin=location.protocol==='file:'?'null':location.origin;
      if(event.source!==frame.contentWindow||event.origin!==expectedOrigin||event.data?.id!==w.id||!(event.data.bitmap instanceof ImageBitmap))return;
      finish(event.data.bitmap);
    }
    window.addEventListener('message',receive);
    document.body.append(frame);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      pending.push(works.find(w=>w.id===entry.target.dataset.id));
    }
    renderNext();
  },{rootMargin:'300px 0px'});
  function view(w){
    current=w;
    $('#viewerTitle').textContent=numbers.get(w)+'  /  '+w.title;
    $('#hint').textContent=w.hint;
    $('#source').href=base+w.folder;
    $('#solo').href=url(w);
    const frame=document.createElement('iframe');
    frame.title=w.title;
    frame.src=url(w);
    $('#stage').replaceChildren(frame);
    if(!dialog.open)dialog.showModal();
  }
  function step(n){view(visible[(visible.indexOf(current)+n+visible.length)%visible.length])}
  $('#next').onclick=()=>step(1);
  $('#previous').onclick=()=>step(-1);
  $('#close').onclick=()=>dialog.close();
  dialog.onclose=()=>{$('#stage').replaceChildren();renderNext()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft')step(-1);
    if(e.key==='ArrowRight')step(1);
  };
  for(const w of works){
    const card=document.createElement('button');
    card.className='card';
    card.dataset.id=w.id;
    card.setAttribute('aria-label','打开 '+numbers.get(w)+' '+w.title+' · '+w.kind);
    card.innerHTML='<div class="thumb"><canvas width="510" height="680"></canvas><em>正在绘制…</em><i>↗</i></div><b></b><span></span>';
    card.querySelector('b').textContent=w.title;
    card.querySelector('span').textContent=numbers.get(w)+'  /  '+w.kind+'  ·  '+w.tool;
    card.onclick=()=>view(w);
    cards.set(w,card);
    observer.observe(card);
  }
  function filter(kind){
    visible=kind==='最近'?recent:works.filter(w=>kind==='全部'||w.kind===kind);
    $('#number').textContent=count(visible.length);
    $('#empty').hidden=visible.length>0;
    for(const b of $('#filters').children)b.setAttribute('aria-pressed',b.textContent===kind);
    list.replaceChildren(...visible.map(w=>cards.get(w)));
  }
  for(const tag of new Set(['全部','最近',...works.map(w=>w.kind)])){
    const b=document.createElement('button');
    b.textContent=tag;
    b.onclick=()=>{
      filter(tag);
      if(tag==='最近'||location.hash==='#recent'){
        history.replaceState(null,'',tag==='最近'?'#recent':'#works');
      }
    };
    $('#filters').append(b);
  }
  function showSection(){
    const focusRecent=location.hash==='#recent';
    filter(focusRecent?'最近':'全部');
    if(focusRecent)$('#works').scrollIntoView({behavior:'instant'});
  }
  $('#recentLink').onclick=()=>{if(location.hash==='#recent')showSection()};
  window.addEventListener('hashchange',showSection);
  showSection();
})();
