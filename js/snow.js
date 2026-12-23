export function startSnowfall(canvas) {
  if (!canvas) return () => {};
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let rafId = 0;
  let flakes = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = prefersReduced ? 20 : Math.min(68, Math.max(30, Math.floor(width / 14)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.2,
      speedY: 0.35 + Math.random() * 0.85,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.015,
      alpha: 0.38 + Math.random() * 0.48
    }));
  }

  function drawStatic() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.drift += f.driftSpeed;
      f.y += f.speedY;
      f.x += Math.sin(f.drift) * 0.45;

      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize);

  if (prefersReduced) {
    drawStatic();
  } else {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
