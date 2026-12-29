// Do Reviews ka Muqabla (movies.js ke baad load karein)
(function () {
  const stats = document.getElementById("sentimentStats");
  if (!stats) return;

  const card = document.createElement("div");
  card.className = "card";
  const box = n => `
    <div>
      <textarea aria-label="Review ${n}" placeholder="Review ${n}"></textarea>
      <p role="status" style="margin-top:8px;text-align:center;"></p>
    </div>`;
  card.innerHTML = `
    <h2>⚖️ Compare Two Reviews</h2>
    <p class="sub">Paste two reviews and see which one is more positive.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;">
      ${box(1)}${box(2)}
    </div>
    <button type="button" class="chip" style="margin-top:12px;">⚖️ Compare</button>
    <p id="compareResult" role="status" style="margin-top:12px;font-weight:600;"></p>
  `;
  // Statistics heading se pehle
  stats.previousElementSibling.before(card);

  const inputs = card.querySelectorAll("textarea");
  const outputs = card.querySelectorAll("textarea + p");
  const verdict = card.querySelector("#compareResult");
  const icons = { Positive: "😍", Negative: "😞", Mixed: "🤔" };

  function clear() {
    outputs.forEach(o => { o.textContent = ""; });
    verdict.textContent = "";
  }

  // Text badle to purana result hata do
  inputs.forEach(i => i.addEventListener("input", clear));

  card.querySelector("button").addEventListener("click", async () => {
    clear();
    if ([...inputs].some(i => !i.value.trim())) {
      verdict.textContent = "Please write both reviews.";
      return;
    }

    try {
      await modelReady;
      const results = [...inputs].map(i => predict(i.value.trim()));

      results.forEach((r, i) => {
        outputs[i].textContent =
          `${icons[r.sentiment]} ${r.sentiment} · Positive ${r.pPos}% · Negative ${r.pNeg}%`;
      });

      const [a, b] = results;
      const gap = Math.abs(a.pPos - b.pPos);
      verdict.textContent = gap < 5
        ? "Both reviews are about equally positive."
        : `Review ${a.pPos > b.pPos ? 1 : 2} is more positive.`;
    } catch (e) {
      console.error(e);
      verdict.textContent = "Model file could not be loaded.";
    }
  });
})();