document.documentElement.classList.add("js");

// ---- Game cards ----
(function renderGames() {
  const grid = document.getElementById("game-grid");
  const games = window.GAMES || [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  games.forEach((g) => {
    const card = document.createElement("article");
    card.className = "card game";
    card.innerHTML = `
      <div class="thumb">${g.thumbnail ? `<img src="${esc(g.thumbnail)}" alt="${esc(g.title)} screenshot" loading="lazy">` : esc(g.emoji || "🎮")}</div>
      <div class="body">
        <h3>${esc(g.title)}</h3>
        <p>${esc(g.description)}</p>
        <div class="chips">${(g.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <div class="links">
          <a class="btn primary" href="${esc(g.play)}">Play</a>
          ${g.source ? `<a class="btn" href="${esc(g.source)}" target="_blank" rel="noopener">Source</a>` : ""}
        </div>
      </div>`;
    grid.appendChild(card);
  });

  // Always show one "coming soon" slot so the section never looks empty.
  const next = document.createElement("article");
  next.className = "card game placeholder";
  next.innerHTML = `
    <div class="thumb">// next build loading…</div>
    <div class="body">
      <h3>${games.length ? "Next game" : "First game in development"}</h3>
      <p>A new browser game is being designed, built and playtested. Follow the commits on GitHub to watch it come together.</p>
      <div class="links"><a class="btn" href="https://github.com/killbilly000" target="_blank" rel="noopener">Follow on GitHub</a></div>
    </div>`;
  grid.appendChild(next);
})();

// ---- Section reveal + stat counters ----
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".section").forEach((s) => io.observe(s));

document.querySelectorAll("[data-count]").forEach((el) => {
  const target = +el.dataset.count, suffix = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const start = performance.now(), dur = 1400;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
});

// ---- Background: drifting node network that reacts to the mouse ----
(function background() {
  const c = document.getElementById("bg");
  const ctx = c.getContext("2d");
  let w, h, dots, mouse = { x: -1e4, y: -1e4 };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = c.width = innerWidth * dpr;
    h = c.height = innerHeight * dpr;
    const n = Math.min(110, Math.floor((innerWidth * innerHeight) / 14000));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (Math.random() - 0.5) * 0.25 * dpr,
    }));
  }
  addEventListener("resize", resize);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  addEventListener("mouseleave", () => { mouse.x = mouse.y = -1e4; });
  resize();

  const link = 130 * dpr;
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      if (!reduceMotion) { d.x += d.vx; d.y += d.vy; }
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      const mx = d.x - mouse.x, my = d.y - mouse.y, md = Math.hypot(mx, my);
      if (md < 160 * dpr && md > 0) { d.x += (mx / md) * 1.2; d.y += (my / md) * 1.2; }
    }
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < link) {
          ctx.strokeStyle = `rgba(55,226,180,${0.14 * (1 - dist / link)})`;
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(124,108,255,0.55)";
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.6 * dpr, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
