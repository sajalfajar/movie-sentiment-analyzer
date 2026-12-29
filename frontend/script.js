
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
// SENTIMENT ANALYSIS WITH FASTAPI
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

      const response = await fetch(
        "http://127.0.0.1:8000/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: text
          })
        }
      );

      if (!response.ok) {
        throw new Error("Prediction failed");
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const isPos = data.sentiment === "Positive";
      const isNeutral = data.sentiment === "Neutral";

      const box = document.getElementById("result");

      box.className = isPos
        ? "pos"
        : isNeutral
          ? "mixed"
          : "neg";

      void box.offsetWidth;

      box.classList.add("show");

      document.getElementById("emoji").textContent =
        isPos
          ? "😍"
          : isNeutral
            ? "😐"
            : "😞";

      document.getElementById("label").textContent =
        data.sentiment + " Review";

      document.getElementById("conf").textContent =
        "Predicted Sentiment: " + data.sentiment;

      const fill = document.getElementById("fill");

      fill.style.width = "0";

      setTimeout(() => {
        fill.style.width = "100%";
      }, 50);

    } catch (e) {

      console.error(e);

      alert(
        "Could not connect to sentiment model. Please check backend."
      );

    }

    btnText.textContent = "Analyze Review";
    btn.disabled = false;

  });
}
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