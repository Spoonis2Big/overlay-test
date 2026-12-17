// Stand-in "game" so the overlay has something behind it.
// Shows how to hook the menu into your loop: pause on open, resume on close,
// and react to the 'teleport' event (in a real game, move the player there).
(function () {
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;
  let hue = 210, wild = false;
  let cast = null;   // { t, start } while the teleport animation plays
  let flash = 0;     // white flash on arrival, fades to 0

  const orbs = Array.from({ length: 40 }, () => ({
    x: Math.random(), y: Math.random(), r: 4 + Math.random() * 14,
    vx: (Math.random() - .5) * .002, vy: (Math.random() - .5) * .002,
    dh: Math.random() * 60 - 30,
  }));

  function resize() { cvs.width = innerWidth * devicePixelRatio; cvs.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', resize); resize();

  document.getElementById('open-menu').addEventListener('click', () => menu.open());
  document.getElementById('open-tp').addEventListener('click', () => Teleports.open());
  menu.on('open', () => { paused = true; });
  menu.on('close', () => { paused = false; });
  menu.on('setting', ({ key, value }) => console.log('setting', key, '=', value));

  // --- Teleport: play a short cast, then "arrive" ---
  menu.on('teleport', t => {
    console.log('teleport', t.id, t.x, t.y);
    if (reduceMotion) arrive(t);
    else cast = { t, start: performance.now() };
  });

  const CAST_MS = 1400;
  function arrive(t) {
    hue = t.cat.hue;
    wild = !!t.wild;
    flash = reduceMotion ? 0 : 1;
    orbs.forEach(o => { o.x = Math.random(); o.y = Math.random(); });

    const sub = t.wild ? `Wilderness level ${t.wild}` : t.cat.label;
    const loc = document.getElementById('hud-loc');
    loc.textContent = t.name;
    loc.append(Object.assign(document.createElement('small'), { textContent: sub }));
    loc.classList.toggle('wild', wild);

    const toast = document.getElementById('tp-toast');
    toast.textContent = '';
    toast.append(Object.assign(document.createElement('strong'), { textContent: t.name }),
      Object.assign(document.createElement('span'), { textContent: t.wild ? `⚠ ${sub}: watch out for other players` : sub }));
    toast.classList.toggle('wild', wild);
    toast.classList.add('show');
    clearTimeout(arrive.timer);
    arrive.timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function frame(now) {
    if (!paused) for (const o of orbs) {
      o.x += o.vx; o.y += o.vy;
      if (o.x < 0 || o.x > 1) o.vx *= -1;
      if (o.y < 0 || o.y > 1) o.vy *= -1;
    }
    const w = cvs.width, h = cvs.height, d = devicePixelRatio;
    ctx.fillStyle = wild ? 'hsl(355 40% 9%)' : `hsl(${hue} 40% 8%)`;
    ctx.fillRect(0, 0, w, h);
    for (const o of orbs) {
      ctx.beginPath();
      ctx.fillStyle = `hsla(${hue + o.dh},70%,60%,.55)`;
      ctx.arc(o.x * w, o.y * h, o.r * d, 0, Math.PI * 2);
      ctx.fill();
    }

    // Casting rings around the player (screen centre)
    if (cast) {
      const p = (now - cast.start) / CAST_MS;
      const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 4; i++) {
        const k = (p * 2 + i / 4) % 1;
        ctx.beginPath();
        ctx.strokeStyle = `hsla(${cast.t.cat.hue + 180},90%,70%,${(1 - k) * Math.min(1, p * 3)})`;
        ctx.lineWidth = 3 * d;
        ctx.arc(cx, cy, (20 + k * 110) * d, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, (p - .7) / .3)})`;
      ctx.fillRect(0, 0, w, h);
      if (p >= 1) { const t = cast.t; cast = null; arrive(t); }
    }
    // Player marker
    ctx.beginPath(); ctx.fillStyle = '#f0b429';
    ctx.arc(w / 2, h / 2, 7 * d, 0, Math.PI * 2); ctx.fill();

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flash})`;
      ctx.fillRect(0, 0, w, h);
      flash = Math.max(0, flash - 0.04);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
