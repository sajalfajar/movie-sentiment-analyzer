// navbar blur on scroll
const nav = document.querySelector("nav");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10));

// count-up numbers
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.dec || 0);
  const suffix = el.dataset.suffix || "";
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / 1200, 1);
    const val = target * (1 - Math.pow(1 - p, 3));
    el.textContent = val.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// real numbers from the model
fetch("metrics.json").then(r => r.json()).then(data => {
  const best = data.results[data.best];
  const acc = document.getElementById("accStat");
  if (acc) acc.dataset.count = (best.accuracy * 100).toFixed(1);
  document.querySelectorAll("[data-count]").forEach(countUp);

  const tbl = document.getElementById("tbl");
  if (tbl) {
    let html = "<tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th></tr>";
    for (const [name, m] of Object.entries(data.results)) {
      const cls = name === data.best ? "best" : "";
      html += `<tr class="${cls}"><td>${name}${cls ? " 🏆" : ""}</td><td>${m.accuracy}</td><td>${m.precision}</td><td>${m.recall}</td><td>${m.f1}</td></tr>`;
    }
    tbl.innerHTML = html;
  }
}).catch(() => document.querySelectorAll("[data-count]").forEach(countUp));

// example buttons
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.getElementById("review").value = chip.dataset.text;
  });
});

// ---------- Model running inside the browser ----------
let MODEL = null;
const modelReady = fetch("model.json").then(r => r.json()).then(m => {
  MODEL = m;
  MODEL.stopSet = new Set(m.stop_words);
});

function cleanText(text) {
  return text.toLowerCase()
    .replace(/<.*?>/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function predict(text) {
  const clean = cleanText(text);
  const tokens = clean.split(" ").filter(w => w.length >= 2 && !MODEL.stopSet.has(w));

  const counts = {};
  const add = t => { if (t in MODEL.vocab) counts[t] = (counts[t] || 0) + 1; };
  tokens.forEach(add);
  for (let i = 0; i < tokens.length - 1; i++) add(tokens[i] + " " + tokens[i + 1]);

  let norm = 0;
  const vals = {};
  for (const t in counts) {
    const idx = MODEL.vocab[t];
    const v = counts[t] * MODEL.idf[idx];
    vals[idx] = v;
    norm += v * v;
  }
  norm = Math.sqrt(norm) || 1;

  let score = MODEL.intercept, posPush = 0, negPush = 0;
  for (const idx in vals) {
    const c = MODEL.coef[idx] * (vals[idx] / norm);
    score += c;
    if (c > 0) posPush += c; else negPush -= c;
  }

  const pPos = 1 / (1 + Math.exp(-score));
  const isPos = pPos >= 0.5;
  const conf = (isPos ? pPos : 1 - pPos);

  // Mixed review: strong words on BOTH sides, or the model is unsure
  const strong = Math.min(posPush, negPush);
  const ratio = strong / (Math.max(posPush, negPush) || 1);
  const isMixed = (strong >= 0.4 && ratio >= 0.25) || conf < 0.65;

  return {
    sentiment: isMixed ? "Mixed" : (isPos ? "Positive" : "Negative"),
    confidence: Math.round(conf * 1000) / 10,
    pPos: Math.round(pPos * 1000) / 10,
    pNeg: Math.round((1 - pPos) * 1000) / 10,
  };
}

// analyze
const btn = document.getElementById("btn");
if (btn) {
  btn.addEventListener("click", async () => {
    const text = document.getElementById("review").value.trim();
    if (!text) { alert("Please write a review first."); return; }

    const btnText = document.getElementById("btnText");
    btnText.innerHTML = '<span class="spin"></span> Analyzing...';
    btn.disabled = true;

    try {
      await modelReady;
      const data = predict(text);
      const isPos = data.sentiment === "Positive";
      const isMixed = data.sentiment === "Mixed";

      const box = document.getElementById("result");
      box.className = (isMixed ? "mixed" : isPos ? "pos" : "neg");
      void box.offsetWidth;
      box.classList.add("show");
      document.getElementById("emoji").textContent = isMixed ? "🤔" : isPos ? "😍" : "😞";
      document.getElementById("label").textContent = data.sentiment + " Review";
      document.getElementById("conf").textContent = isMixed
        ? "Both feelings found · Positive " + data.pPos + "% · Negative " + data.pNeg + "%"
        : "Confidence: " + data.confidence + "%";
      const fill = document.getElementById("fill");
      fill.style.width = "0";
      setTimeout(() => (fill.style.width = (isMixed ? 50 : data.confidence) + "%"), 50);
    } catch (e) {
      alert("Model file could not be loaded.");
    }
    btnText.textContent = "Analyze Review";
    btn.disabled = false;
  });
}