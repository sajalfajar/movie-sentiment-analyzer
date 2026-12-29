// Dark / Light Mode (index.html aur metrics.html dono mein load karein)
(function () {
  const style = document.createElement("style");
  style.textContent = `
    html.dark { --bg:#15101F; --card:#211A30; --text:#EDE7FA; --muted:#B3A8C9; --line:#3A2F52;
      --mint-bg:#0F2E25; --coral-bg:#361621; color-scheme:dark; }
    html.dark nav.scrolled { background:rgba(21,16,31,.85); }
    html.dark .blob { opacity:.15; }
    html.dark .step, html.dark .chip, html.dark textarea, html.dark #movieName,
    html.dark #movieRating, html.dark .stats > *, html.dark table, html.dark th, html.dark td,
    html.dark .card, html.dark .use, html.dark .stat, html.dark .tech span, html.dark .full { background:var(--card); color:var(--text); border-color:var(--line); }
    html.dark #webHistory { background:var(--card) !important; color:var(--text) !important; }
    html.dark .tag, html.dark .btn-soft, html.dark .links a:hover:not(.active) { background:#32254D; color:#C4B5FD; }
    html.dark #result.pos { color:#6EE7B7; }
    html.dark #result.neg { color:#FDA4AF; }
    html.dark #result.mixed { background:#3A2E10; color:#FCD34D; }
    html.dark tr.best td { background:var(--mint-bg); }
    html.dark .use h3 { color:var(--text); }
    html.dark .use .ico { background:#32254D; }
    html.dark img { background:#fff; border-radius:8px; }
    #themeBtn { border:1px solid var(--line); background:var(--card); color:var(--text);
      border-radius:20px; padding:8px 14px; cursor:pointer; font:inherit; }
  `;
  document.head.append(style);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "themeBtn";

  function apply(dark) {
    document.documentElement.classList.toggle("dark", dark);
    btn.textContent = dark ? "☀️ Light" : "🌙 Dark";
  }

  let saved = null;
  try { saved = localStorage.getItem("sentiflixTheme"); } catch {}
  apply(saved === "dark");

  btn.addEventListener("click", () => {
    const dark = !document.documentElement.classList.contains("dark");
    apply(dark);
    try { localStorage.setItem("sentiflixTheme", dark ? "dark" : "light"); } catch {}
  });

  (document.querySelector("nav .links") || document.querySelector("nav") || document.body).append(btn);
})();