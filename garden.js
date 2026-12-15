(() => {
  const desk=document.querySelector('.desk-scene');
  if(!desk)return;
  const questions=[
    'What changes when speech and language impairment are counted separately?',
    'How much do statewide patterns vary across Florida’s school districts?',
    'What can membership counts tell us—and what can’t they tell us?'
  ];
  let question=0;
  const turn=desk.querySelector('.turn-page');turn.hidden=false;
  turn.addEventListener('click',()=>{question=(question+1)%questions.length;desk.querySelector('.note-question').textContent=questions[question];});
  const colors=['lilac','rose','sage'];let color=0;
  const paper=desk.querySelector('[data-light]');paper.hidden=false;
  paper.addEventListener('click',()=>{color=(color+1)%colors.length;desk.dataset.paper=colors[color];desk.querySelector('.paper-status').textContent=colors[color]+' paper';});
  const butterfly=desk.querySelector('.garden-butterfly');
  const motion=desk.querySelector('[data-motion]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches,inView=true,frame=0,last=0,time=0,pointerX=0,pointerY=0;
  const draw=now=>{
    frame=0;time+=last?Math.min(now-last,50):0;last=now;
    const x=Math.sin(time/6800)*Math.min(desk.clientWidth*.025,32)+pointerX*6;
    const y=Math.sin(time/4600)*16+Math.cos(time/8300)*7+pointerY*4;
    butterfly.style.transform=`translate(${x}px,${y}px) rotate(${Math.sin(time/4600)*12}deg)`;
    if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  };
  const sync=()=>{
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    desk.toggleAttribute('data-still',paused||!inView||document.hidden);
    motion.textContent=paused?'Play motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));
    if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  };
  motion.hidden=false;motion.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  desk.addEventListener('pointermove',event=>{if(event.pointerType!=='mouse'||paused)return;const b=desk.getBoundingClientRect();pointerX=(event.clientX-b.left)/b.width-.5;pointerY=(event.clientY-b.top)/b.height-.5;},{passive:true});
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();}).observe(desk);
  document.addEventListener('visibilitychange',sync);sync();
})();
