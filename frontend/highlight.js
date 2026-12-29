// Important Words Highlight (script.js ke baad load karein)
(function () {
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  const result = document.getElementById("result");
  if (!btn || !review || !result) return;

  const box = document.createElement("div");
  box.style.cssText = "display:none;margin-top:16px;text-align:left;";
  result.after(box);

  // Har word ne result ko kitna positive (+) ya negative (-) banaya
  function wordScores(text) {
    const tokens = cleanText(text).split(" ")
      .filter(w => w.length >= 2 && !MODEL.stopSet.has(w));

    const terms = tokens.concat(tokens.slice(1).map((w, i) => tokens[i] + " " + w));
    const counts = new Map();
    terms.forEach(t => {
      if (Object.hasOwn(MODEL.vocab, t)) counts.set(t, (counts.get(t) || 0) + 1);
    });

    let norm = 0;
    counts.forEach((n, t) => { norm += (n * MODEL.idf[MODEL.vocab[t]]) ** 2; });
    norm = Math.sqrt(norm) || 1;

    const scores = new Map();
    counts.forEach((n, t) => {
      const i = MODEL.vocab[t];
      const value = MODEL.coef[i] * n * MODEL.idf[i] / norm;
      const words = t.split(" ");
      words.forEach(w => scores.set(w, (scores.get(w) || 0) + value / words.length));
    });
    return scores;
  }

  function show(text) {
    const scores = wordScores(text);
    const max = Math.max(0, ...[...scores.values()].map(Math.abs));

    box.innerHTML = `
      <p><b>Important words</b></p>
      <p style="font-size:13px;margin:4px 0 10px;">🟢 positive side &nbsp; 🔴 negative side</p>
      <p id="hlText" style="line-height:2;white-space:pre-wrap;overflow-wrap:anywhere;"></p>
    `;
    const out = box.querySelector("#hlText");

    text.split(/([a-zA-Z]+)/).forEach(part => {
      const s = scores.get(part.toLowerCase()) || 0;
      if (!s || Math.abs(s) < max * 0.15) {
        out.append(part);
        return;
      }
      const mark = document.createElement("span");
      mark.textContent = part;
      mark.style.cssText = "padding:2px 5px;border-radius:6px;color:#2b1b3d;background:" +
        (s > 0 ? "#bbf7d0" : "#fecaca");
      mark.title = s > 0 ? "Positive side" : "Negative side";
      out.append(mark);
    });

    box.style.display = "block";
  }

  let text = "";
  btn.addEventListener("click", () => {
    text = review.value.trim();
    box.style.display = "none";
  }, true);

  // Result tayyar hone par highlight dikhao
  new MutationObserver(() => {
    if (btn.disabled || !text || !MODEL) return;
    show(text);
    text = "";
  }).observe(btn, { attributes: true, attributeFilter: ["disabled"] });
})();