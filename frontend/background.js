// Animated movie background (index.html aur metrics.html dono mein load karein)
(function () {
  const style = document.createElement("style");
  style.textContent = `
    #movieBg { position:fixed; inset:0; overflow:hidden; pointer-events:none; z-index:-1; }
    #movieBg span { position:absolute; top:100%; opacity:0; animation:popUp linear infinite; }
    html.dark #movieBg { filter:brightness(.85); }
    @keyframes popUp {
      0%   { transform:translateY(0) rotate(0) scale(.4); opacity:0; }
      8%   { transform:translateY(-10vh) rotate(20deg) scale(1.2); opacity:.35; }
      12%  { transform:translateY(-15vh) rotate(10deg) scale(1); }
      85%  { opacity:.3; }
      100% { transform:translateY(-115vh) rotate(-40deg) scale(1); opacity:0; }
    }
    .kernel { position:fixed; width:9px; height:9px; border-radius:50%; background:#FFE7A3; pointer-events:none;
      box-shadow:5px -3px 0 -1px #FFD166, -4px -3px 0 -1px #FFF1C7, 1px 5px 0 -1px #F4B942; }
    #movieBg .kernel { position:absolute; top:-20px; animation:sprinkle linear infinite; }
    @keyframes sprinkle {
      0% { transform:translate(0,0) rotate(0); opacity:0; }
      10%, 80% { opacity:.75; }
      100% { transform:translate(40px,110vh) rotate(360deg); opacity:0; }
    }
    /* thora professional look */
    :root:not(.dark) { --muted:#6F628A; --bg:#FBF8FF; }
    .card, .step, .stat, .use { box-shadow:0 1px 2px rgba(59,42,85,.06), 0 12px 32px rgba(139,92,246,.10); }
    .card { border-top:3px solid #C4A5FA; }
    .section-title, .card h2 { letter-spacing:-.01em; }
    :focus-visible { outline:3px solid #A78BFA; outline-offset:2px; }
    @media (prefers-reduced-motion: reduce) { #movieBg { display:none; } }
  `;
  document.head.append(style);

  const layer = document.createElement("div");
  layer.id = "movieBg";
  layer.setAttribute("aria-hidden", "true");

  // Popcorn zyada, baqi kam
  const icons = ["🍿", "🎬", "🍿", "⭐", "🍿", "🎞️"];
  const total = window.innerWidth < 600 ? 7 : 14; // phone par kam

  for (let i = 0; i < total; i++) {
    const item = document.createElement("span");
    const time = 12 + Math.random() * 12;
    item.textContent = icons[i % icons.length];
    item.style.left = ((i + Math.random()) / total) * 100 + "%";
    item.style.fontSize = 20 + Math.random() * 24 + "px";
    item.style.animationDuration = time + "s";
    item.style.animationDelay = -Math.random() * time + "s"; // shuru se hi screen bhari ho
    layer.append(item);
  }
  // Popcorn sprinkle (ooper se girta hua)
  const count = window.innerWidth < 600 ? 18 : 40;
  for (let i = 0; i < count; i++) {
    const k = document.createElement("i");
    const time = 9 + Math.random() * 10;
    k.className = "kernel";
    k.style.left = Math.random() * 100 + "%";
    k.style.scale = 0.6 + Math.random() * 0.6;
    k.style.animationDuration = time + "s";
    k.style.animationDelay = -Math.random() * time + "s";
    layer.append(k);
  }
  document.body.prepend(layer);

  // Analyze dabane par popcorn ka chhota sa burst
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  if (!btn || !review) return;

  btn.addEventListener("click", () => {
    if (!review.value.trim() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = btn.getBoundingClientRect();
    for (let i = 0; i < 24; i++) {
      const k = document.createElement("i");
      k.className = "kernel";
      k.setAttribute("aria-hidden", "true");
      k.style.left = box.left + box.width / 2 + "px";
      k.style.top = box.top + "px";
      k.style.zIndex = 20;
      document.body.append(k);
      const x = (Math.random() - 0.5) * 360;
      const y = -60 - Math.random() * 140;
      k.animate([
        { transform: "translate(0,0)", opacity: 1 },
        { transform: `translate(${x * 0.7}px,${y}px) rotate(200deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x}px,${y + 160}px) rotate(360deg)`, opacity: 0 }
      ], { duration: 1100, easing: "ease-out" }).onfinish = () => k.remove();
    }
  });
})();