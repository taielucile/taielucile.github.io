(() => {
  const studio=document.querySelector('.studio');
  if (!studio) return;
  const butterfly=studio.querySelector('.garden-butterfly');
  const motion=studio.querySelector('[data-motion]');
  const light=studio.querySelector('[data-light]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches,inView=true,frame=0,last=0,time=0;
  let pointerX=0,pointerY=0;
  const draw=now=>{
    frame=0;
    time+=last?Math.min(now-last,50):0;last=now;
    const x=Math.sin(time/6800)*Math.min(studio.clientWidth*.07,80)+pointerX*9;
    const y=Math.sin(time/4600)*28+Math.cos(time/8300)*12+pointerY*6;
    butterfly.style.transform=`translate(${x}px,${y}px) rotate(${Math.sin(time/4600)*14}deg)`;
    if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  };
  const sync=()=>{
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;
    studio.toggleAttribute('data-still',paused||!inView||document.hidden);
    motion.textContent=paused?'Play motion':'Pause motion';
    motion.setAttribute('aria-pressed',String(paused));
    if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  };
  motion.hidden=false;light.hidden=false;
  motion.addEventListener('click',()=>{paused=!paused;sync();});
  light.addEventListener('click',()=>{
    const evening=studio.toggleAttribute('data-evening');
    light.textContent=evening?'Afternoon light':'Evening light';
    light.setAttribute('aria-pressed',String(evening));
  });
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  studio.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||paused)return;
    const b=studio.getBoundingClientRect();
    pointerX=(e.clientX-b.left)/b.width-.5;pointerY=(e.clientY-b.top)/b.height-.5;
  },{passive:true});
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();}).observe(studio);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
