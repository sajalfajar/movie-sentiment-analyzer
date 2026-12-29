
// =====================================
// NAVBAR BLUR ON SCROLL
// =====================================

const nav = document.querySelector("nav");

if (nav) {
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 10);
  });
}


// =====================================
// COUNT UP NUMBERS
// =====================================

function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.dec || 0);
  const suffix = el.dataset.suffix || "";
  const start = performance.now();

  function step(now) {
    const p = Math.min((now - start) / 1200, 1);
    const val = target * (1 - Math.pow(1 - p, 3));

    el.textContent = val.toLocaleString("en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    }) + suffix;

    if (p < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}


// =====================================
// MODEL METRICS
// =====================================

fetch("metrics.json")
  .then(r => r.json())
  .then(data => {
    const best = data.results[data.best];
    const acc = document.getElementById("accStat");

    if (acc) {
      acc.dataset.count = (best.accuracy * 100).toFixed(1);
    }

    document.querySelectorAll("[data-count]").forEach(countUp);

    const tbl = document.getElementById("tbl");

    if (tbl) {
      let html = "<tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th></tr>";

      for (const [name, m] of Object.entries(data.results)) {
        const cls = name === data.best ? "best" : "";

        html += `<tr class="${cls}">
          <td>${name}${cls ? " 🏆" : ""}</td>
          <td>${m.accuracy}</td>
          <td>${m.precision}</td>
          <td>${m.recall}</td>
          <td>${m.f1}</td>
        </tr>`;
      }

      tbl.innerHTML = html;
    }
  })
  .catch(() => {
    document.querySelectorAll("[data-count]").forEach(countUp);
  });


// =====================================
// EXAMPLE REVIEW BUTTONS
// =====================================

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    const review = document.getElementById("review");

    if (review) {
      review.value = chip.dataset.text;
    }
  });
});


// =====================================
// MOVIE RATING SYSTEM
// =====================================

let selectedRating = 0;

const movieName = document.getElementById("movieName");
const stars = document.querySelectorAll(".stars button");
const ratingText = document.getElementById("ratingText");
const saveRating = document.getElementById("saveRating");
const ratingMessage = document.getElementById("ratingMessage");

const ratingLabels = [
  "Very Poor",
  "Poor",
  "Average",
  "Good",
  "Excellent"
];


// Load saved ratings

function getRatings() {
  try {
    return JSON.parse(localStorage.getItem("sentiflixRatings")) || [];
  } catch {
    return [];
  }
}


// Select stars

stars.forEach(star => {
  star.addEventListener("click", () => {
    selectedRating = Number(star.dataset.rating);

    stars.forEach(item => {
      const value = Number(item.dataset.rating);

      item.classList.toggle("active", value <= selectedRating);
    });

    ratingText.textContent =
      selectedRating + " / 5 - " + ratingLabels[selectedRating - 1];

    ratingMessage.textContent = "";
  });
});


// Display rating history

function displayRatings() {
  const ratings = getRatings();

  let history = document.getElementById("ratingHistory");

  if (!history && ratingMessage) {
    history = document.createElement("div");
    history.id = "ratingHistory";
    ratingMessage.after(history);
  }

  if (!history) return;

  if (ratings.length === 0) {
    history.innerHTML = "<p>No movie ratings yet.</p>";
    return;
  }

  const total = ratings.reduce((sum, item) => sum + item.rating, 0);
  const average = (total / ratings.length).toFixed(1);

  history.innerHTML = `
    <h3 style="margin-top:20px;">Your Movie Ratings</h3>
    <p>Average Rating: ⭐ ${average} / 5</p>
    <p>Total Movies Rated: ${ratings.length}</p>
  `;

  ratings.slice().reverse().forEach(item => {
    const row = document.createElement("p");

    row.style.marginTop = "10px";

    row.textContent =
      item.movie + " - " +
      "★".repeat(item.rating) +
      "☆".repeat(5 - item.rating);

    history.appendChild(row);
  });
}


// Save movie rating

if (saveRating) {
  saveRating.addEventListener("click", () => {
    const name = movieName.value.trim();

    if (!name) {
      ratingMessage.textContent = "Please enter a movie name.";
      return;
    }

    if (selectedRating === 0) {
      ratingMessage.textContent = "Please select a star rating.";
      return;
    }

    const ratings = getRatings();

    ratings.push({
      movie: name,
      rating: selectedRating,
      date: new Date().toLocaleDateString()
    });

    try {
      localStorage.setItem(
        "sentiflixRatings",
        JSON.stringify(ratings)
      );

      ratingMessage.textContent =
        "Your movie rating has been saved successfully! 🎉";

      movieName.value = "";
      selectedRating = 0;

      stars.forEach(star => {
        star.classList.remove("active");
      });

      ratingText.textContent = "Select your rating";

      displayRatings();

    } catch {
      ratingMessage.textContent =
        "Unable to save rating. Browser storage may be full.";
    }
  });
}

displayRatings();


// =====================================
// SENTIMENT MODEL
// =====================================

let MODEL = null;

const modelReady = fetch("model.json")
  .then(r => {
    if (!r.ok) throw new Error("Model file not found");
    return r.json();
  })
  .then(m => {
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

  const tokens = clean.split(" ")
    .filter(w => w.length >= 2 && !MODEL.stopSet.has(w));

  const counts = {};

  const add = t => {
    if (t in MODEL.vocab) {
      counts[t] = (counts[t] || 0) + 1;
    }
  };

  tokens.forEach(add);

  for (let i = 0; i < tokens.length - 1; i++) {
    add(tokens[i] + " " + tokens[i + 1]);
  }

  let norm = 0;
  const vals = {};

  for (const t in counts) {
    const idx = MODEL.vocab[t];
    const v = counts[t] * MODEL.idf[idx];

    vals[idx] = v;
    norm += v * v;
  }

  norm = Math.sqrt(norm) || 1;

  let score = MODEL.intercept;
  let posPush = 0;
  let negPush = 0;

  for (const idx in vals) {
    const c = MODEL.coef[idx] * (vals[idx] / norm);

    score += c;

    if (c > 0) {
      posPush += c;
    } else {
      negPush -= c;
    }
  }

  const pPos = 1 / (1 + Math.exp(-score));
  const isPos = pPos >= 0.5;
  const conf = isPos ? pPos : 1 - pPos;

  const strong = Math.min(posPush, negPush);
  const ratio = strong / (Math.max(posPush, negPush) || 1);

  const isMixed =
    (strong >= 0.4 && ratio >= 0.25) || conf < 0.65;

  return {
    sentiment: isMixed ? "Mixed" : (isPos ? "Positive" : "Negative"),
    confidence: Math.round(conf * 1000) / 10,
    pPos: Math.round(pPos * 1000) / 10,
    pNeg: Math.round((1 - pPos) * 1000) / 10
  };
}


// =====================================
// REVIEW ANALYSIS
// =====================================

const btn = document.getElementById("btn");

if (btn) {
  btn.addEventListener("click", async () => {
    const reviewElement = document.getElementById("review");
    const text = reviewElement.value.trim();

    if (!text) {
      alert("Please write a review first.");
      return;
    }

    const btnText = document.getElementById("btnText");

    btnText.innerHTML =
      '<span class="spin"></span> Analyzing...';

    btn.disabled = true;

    try {
      await modelReady;

      const data = predict(text);
      addStat(data.sentiment);

      const isPos = data.sentiment === "Positive";
      const isMixed = data.sentiment === "Mixed";

      const box = document.getElementById("result");

      box.className = isMixed ? "mixed" : isPos ? "pos" : "neg";

      void box.offsetWidth;
      box.classList.add("show");

      document.getElementById("emoji").textContent =
        isMixed ? "🤔" : isPos ? "😍" : "😞";

      document.getElementById("label").textContent =
        data.sentiment + " Review";

      document.getElementById("conf").textContent =
        isMixed
          ? "Both feelings found · Positive " +
            data.pPos + "% · Negative " + data.pNeg + "%"
          : "Confidence: " + data.confidence + "%";

      const fill = document.getElementById("fill");

      fill.style.width = "0";

      setTimeout(() => {
        fill.style.width =
          (isMixed ? 50 : data.confidence) + "%";
      }, 50);

    } catch (e) {
      console.error(e);
      alert("Model file could not be loaded.");
    }

    btnText.textContent = "Analyze Review";
    btn.disabled = false;
  });
}


// =====================================
// SENTIMENT STATISTICS
// =====================================

function getStats() {
  try {
    return JSON.parse(localStorage.getItem("sentiflixStats")) || { Positive: 0, Negative: 0, Mixed: 0 };
  } catch {
    return { Positive: 0, Negative: 0, Mixed: 0 };
  }
}

function showStats() {
  if (!document.getElementById("totalReviews")) return;
  const s = getStats();
  const total = s.Positive + s.Negative + s.Mixed;
  const percent = n => (total ? Math.round((n / total) * 100) : 0) + "%";
  document.getElementById("totalReviews").textContent = total;
  document.getElementById("positiveReviews").textContent = percent(s.Positive);
  document.getElementById("negativeReviews").textContent = percent(s.Negative);
  document.getElementById("neutralReviews").textContent = percent(s.Mixed);
}

function addStat(sentiment) {
  const s = getStats();
  s[sentiment]++;
  try {
    localStorage.setItem("sentiflixStats", JSON.stringify(s));
  } catch {}
  showStats();
}

showStats();

// ===== REVIEW HISTORY =====
(() => {
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  if (!btn || !review) return;

  const box = document.createElement("div");
  box.id = "webHistory";
  box.style.cssText = "max-width:640px;margin:24px auto;padding:20px;background:#fff;color:#2b1b3d;border-radius:16px";
  document.getElementById("result").parentElement.after(box);

  // hide this box if the extension is already showing history
  const style = document.createElement("style");
  style.textContent = "body:has(#sfHistory) #webHistory{display:none}";
  document.head.append(style);

  const get = () => JSON.parse(localStorage.getItem("reviewHistory") || "[]");

  function show() {
    box.innerHTML = "<h3>🕘 Review History</h3>";
    const list = get();
    if (!list.length) box.append("No reviews yet.");
    list.forEach(h => {
      const p = document.createElement("p");
      p.style.marginTop = "8px";
      p.textContent = h.sentiment + ": " + h.text.slice(0, 90);
      box.append(p);
    });
    if (list.length) {
      const del = document.createElement("button");
      del.textContent = "Delete history";
      del.style.cssText = "margin-top:12px;padding:8px 14px;cursor:pointer";
      del.onclick = () => { localStorage.removeItem("reviewHistory"); show(); };
      box.append(del);
    }
  }

  let text = "";
  btn.addEventListener("click", () => { text = review.value.trim(); }, true);

  // save when the result is ready
  new MutationObserver(() => {
    if (btn.disabled || !text) return;
    const sentiment = document.getElementById("label").textContent.split(" ")[0];
    const list = [{ text, sentiment }, ...get()].slice(0, 10);
    localStorage.setItem("reviewHistory", JSON.stringify(list));
    text = "";
    show();
  }).observe(btn, { attributes: true, attributeFilter: ["disabled"] });

  show();
})();