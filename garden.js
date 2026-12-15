(() => {
  const garden = document.querySelector('.garden');
  if (!garden) return;
  const canvas = garden.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const butterfly = garden.querySelector('.garden-butterfly');
  const motion = garden.querySelector('[data-motion]');
  const light = garden.querySelector('[data-light]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, inView = true, frame = 0, last = 0, time = 0, nextRipple = 0;
  let width = 0, height = 0, pointerX = 0, pointerY = 0;
  let ripples = [];
  const resize = () => {
    width = garden.clientWidth; height = garden.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    ripples = [];
  };
  const pond = () => width <= 760
    ? {x: width * 1.12, y: height * 1.12, rx: width * .64, ry: height * .33}
    : {x: width * 1.10, y: height * 1.12, rx: width * .50, ry: height * .50};
  const draw = now => {
    frame = 0;
    const dt = last ? Math.min(now - last, 50) : 0;
    last = now; time += dt;
    if (butterfly) {
      const x = Math.sin(time / 6800) * Math.min(width * .12, 140) + pointerX * 9;
      const y = Math.sin(time / 4600) * 48 + Math.cos(time / 8300) * 16 + pointerY * 6;
      butterfly.style.transform = `translate(${x}px,${y}px) rotate(${Math.sin(time / 4600) * 14}deg)`;
    }
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
      const p = pond();
      ctx.save(); ctx.beginPath(); ctx.ellipse(p.x,p.y,p.rx,p.ry,0,0,Math.PI*2); ctx.clip();
      if (time > nextRipple) {
        ripples.push({x:width * (.82 + Math.random() * .15),y:height * (.85 + Math.random() * .14),age:0});
        nextRipple = time + 3500;
      }
      ripples = ripples.filter(r => r.age < 6500);
      ripples.forEach(r => {
        r.age += dt;
        for (let i=0; i<3; i++) {
          const age = r.age - i * 500;
          if (age < 0) continue;
          const radius = 8 + age / 35;
          ctx.beginPath(); ctx.ellipse(r.x,r.y,radius,radius*.42,-.12,0,Math.PI*2);
          ctx.strokeStyle = `rgba(255,249,214,${Math.max(0,(1-age/6500)*.22)})`;
          ctx.lineWidth = 1; ctx.stroke();
        }
      });
      ctx.restore();
    }
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(draw);
  };
  const sync = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0;
    garden.toggleAttribute('data-still',paused || !inView || document.hidden);
    motion.textContent = paused ? 'Play motion' : 'Pause motion';
    motion.setAttribute('aria-pressed',String(paused));
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(draw);
  };
  motion.hidden = false; light.hidden = false;
  motion.addEventListener('click', () => {paused = !paused; sync();});
  light.addEventListener('click', () => {
    const evening = garden.toggleAttribute('data-evening');
    light.textContent = evening ? 'Afternoon light' : 'Evening light';
    light.setAttribute('aria-pressed',String(evening));
  });
  reduced.addEventListener('change', () => {paused = reduced.matches; sync();});
  garden.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || paused) return;
    const b = garden.getBoundingClientRect();
    pointerX = (e.clientX-b.left)/width-.5; pointerY = (e.clientY-b.top)/height-.5;
  },{passive:true});
  garden.addEventListener('pointerdown', e => {
    if (paused || e.target.closest('a,button')) return;
    const b = garden.getBoundingClientRect(), x = e.clientX-b.left, y = e.clientY-b.top, p = pond();
    if (((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2 <= 1) ripples.push({x,y,age:0});
  },{passive:true});
  new ResizeObserver(resize).observe(garden);
  new IntersectionObserver(entries => {inView = entries[0].isIntersecting; sync();},{threshold:0}).observe(garden);
  document.addEventListener('visibilitychange',sync);
  resize(); sync();
})();
