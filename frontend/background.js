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
    @media (prefers-reduced-motion: reduce) { #movieBg { display:none; } }
  `;
  document.head.append(style);

  const layer = document.createElement("div");
  layer.id = "movieBg";
  layer.setAttribute("aria-hidden", "true");

  // Popcorn zyada, baqi kam
  const icons = ["🍿", "🎬", "🍿", "⭐", "🍿", "🎞️"];
  const total = window.innerWidth < 600 ? 10 : 22; // phone par kam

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
  document.body.prepend(layer);
})();