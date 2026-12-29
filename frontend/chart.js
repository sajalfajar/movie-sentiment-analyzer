// Pie Chart (script.js ke baad load karein)
(function () {
  const stats = document.getElementById("sentimentStats");
  if (!stats) return;

  const box = document.createElement("div");
  box.className = "card";
  box.style.textAlign = "center";
  box.innerHTML = `
    <h2>🥧 Sentiment Chart</h2>
    <div id="pie" style="width:200px;height:200px;border-radius:50%;margin:20px auto;"></div>
    <p id="pieText"></p>
  `;
  stats.after(box);

  function draw() {
    const s = getStats();
    const total = s.Positive + s.Negative + s.Mixed;
    const pie = box.querySelector("#pie");
    const text = box.querySelector("#pieText");

    if (!total) {
      pie.style.background = "#ddd";
      text.textContent = "No reviews analyzed yet.";
      return;
    }

    const p = (s.Positive / total) * 100;
    const n = p + (s.Negative / total) * 100;

    pie.style.background =
      `conic-gradient(#22c55e 0 ${p}%, #ef4444 ${p}% ${n}%, #f59e0b ${n}% 100%)`;
    text.textContent =
      `🟢 Positive: ${s.Positive}   🔴 Negative: ${s.Negative}   🟠 Mixed: ${s.Mixed}`;
  }

  // Jab statistics badlein to chart dobara banao
  new MutationObserver(draw).observe(
    document.getElementById("totalReviews"),
    { childList: true }
  );

  draw();
})();