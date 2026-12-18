(function () {
  const c = document.getElementById('star-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const isDark = () => root.getAttribute('data-theme') === 'dark';
  const COLORS = ['255,255,255', '186,215,255', '255,236,200'];
  let W = 0, H = 0, stars = [], shoot = null, nextShoot = 0, raf = 0, last = 0;

  function build() {
    W = c.width = window.innerWidth; H = c.height = window.innerHeight;
    const n = Math.min(220, Math.round(W * H / 7000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.2 + 0.25, depth: Math.random(),
      ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.4,
      col: COLORS[(Math.random() * COLORS.length) | 0]
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    if (!isDark()) return;
    const sy = window.scrollY;
    for (const s of stars) {
      const tw = reduce.matches ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(t / 1000 * s.sp + s.ph));
      const y = (((s.y - sy * s.depth * 0.08) % H) + H) % H;
      ctx.fillStyle = `rgba(${s.col},${tw * (0.35 + s.depth * 0.55)})`;
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.2832); ctx.fill();
    }
    if (reduce.matches) return;
    if (!shoot && t > nextShoot) {
      shoot = { x: W * (0.35 + Math.random() * 0.65), y: Math.random() * H * 0.4, vx: -7 - Math.random() * 4, vy: 3.5 + Math.random() * 2, life: 0 };
    }
    if (shoot) {
      const s = shoot; s.x += s.vx; s.y += s.vy; s.life++;
      const a = Math.max(0, 1 - s.life / 55);
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(129,140,248,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
      if (a <= 0 || s.x < -50 || s.y > H + 50) { shoot = null; nextShoot = t + 6000 + Math.random() * 7000; }
    }
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (t - last < 33 || document.hidden) return;
    last = t; draw(t);
  }
  function start() {
    cancelAnimationFrame(raf);
    if (reduce.matches) { draw(0); return; }
    raf = requestAnimationFrame(loop);
  }
  build(); nextShoot = performance.now() + 3000; start();
  window.addEventListener('resize', () => { build(); start(); });
  new MutationObserver(() => draw(performance.now())).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();

(function () {
  const SYN = 29.530588853, REF_JD = 2451550.1;
  const jd = Date.now() / 86400000 + 2440587.5;
  const f = ((((jd - REF_JD) / SYN) % 1) + 1) % 1;
  const illum = (1 - Math.cos(f * 2 * Math.PI)) / 2;
  const names = [[0.03, 'New Moon'], [0.22, 'Waxing Crescent'], [0.28, 'First Quarter'], [0.47, 'Waxing Gibbous'],
                 [0.53, 'Full Moon'], [0.72, 'Waning Gibbous'], [0.78, 'Last Quarter'], [0.97, 'Waning Crescent'], [1.01, 'New Moon']];
  const name = names.find(n => f < n[0])[1];

  const cs = Math.cos(f * 2 * Math.PI), rx = (10 * Math.abs(cs)).toFixed(2);
  const waxing = f < 0.5;
  const half = waxing ? 'M12 2 A10 10 0 0 1 12 22' : 'M12 2 A10 10 0 0 0 12 22';
  const sweep = waxing ? (cs > 0 ? 0 : 1) : (cs > 0 ? 1 : 0);
  const lit = `${half} A${rx} 10 0 0 ${sweep} 12 2 Z`;
  const svg = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1e1b4b" stroke="rgba(129,140,248,.5)"/><path d="${lit}" fill="#fde68a"/></svg>`;

  document.querySelectorAll('[data-moon-icon]').forEach(el => el.innerHTML = svg);
  document.querySelectorAll('[data-moon-name]').forEach(el => el.textContent = name);
  document.querySelectorAll('[data-moon-sub]').forEach(el => el.textContent = Math.round(illum * 100) + '% lit');
})();
