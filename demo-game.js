// Stand-in "game" so the overlay has something behind it.
// Shows how to hook the menu into your loop: pause on open, resume on close.
(function () {
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d');
  let paused = false;
  const orbs = Array.from({ length: 40 }, () => ({
    x: Math.random(), y: Math.random(), r: 4 + Math.random() * 14,
    vx: (Math.random() - .5) * .002, vy: (Math.random() - .5) * .002,
    hue: 30 + Math.random() * 200,
  }));

  function resize() { cvs.width = innerWidth * devicePixelRatio; cvs.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', resize); resize();

  document.getElementById('open-menu').addEventListener('click', () => menu.open());
  menu.on('open', () => { paused = true; });
  menu.on('close', () => { paused = false; });
  menu.on('setting', ({ key, value }) => console.log('setting', key, '=', value));

  function frame() {
    if (!paused) for (const o of orbs) {
      o.x += o.vx; o.y += o.vy;
      if (o.x < 0 || o.x > 1) o.vx *= -1;
      if (o.y < 0 || o.y > 1) o.vy *= -1;
    }
    const w = cvs.width, h = cvs.height;
    ctx.fillStyle = '#0b1622'; ctx.fillRect(0, 0, w, h);
    for (const o of orbs) {
      ctx.beginPath();
      ctx.fillStyle = `hsla(${o.hue},70%,60%,.55)`;
      ctx.arc(o.x * w, o.y * h, o.r * devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
