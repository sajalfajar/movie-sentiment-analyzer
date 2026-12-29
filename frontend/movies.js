// Movie-wise Summary (report.js ke baad load karein)
(function () {
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  const analyzer = document.getElementById("analyzer");
  const stats = document.getElementById("sentimentStats");
  if (!btn || !review || !analyzer || !stats) return;

  // Review box ke upar movie ka naam
  const input = document.createElement("input");
  input.id = "reviewMovie";
  input.placeholder = "Movie name (optional)";
  input.setAttribute("aria-label", "Movie name for this review");
  input.style.cssText = "width:100%;margin-bottom:10px;padding:12px 16px;font:inherit;font-size:14px;" +
    "color:var(--text);background:var(--card);border:2px solid var(--line);border-radius:14px;";
  review.before(input);

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h2>🎞️ Movie-wise Summary</h2>
    <p class="sub">Write the movie name with a review to see it here.</p>
    <div id="movieList"></div>
    <button type="button" class="chip" style="margin-top:12px;">Clear summary</button>
  `;
  // Statistics heading se pehle
  stats.previousElementSibling.before(card);
  const list = card.querySelector("#movieList");
  const clear = card.querySelector("button");

  function load() {
    try {
      return JSON.parse(localStorage.getItem("sentiflixMovies")) || [];
    } catch {
      return [];
    }
  }

  function save(movies) {
    try {
      localStorage.setItem("sentiflixMovies", JSON.stringify(movies));
    } catch {}
  }

  function show() {
    const movies = load();
    list.textContent = movies.length ? "" : "No movies yet.";
    clear.style.display = movies.length ? "" : "none";

    movies.forEach(m => {
      const total = m.Positive + m.Negative + m.Mixed;
      const row = document.createElement("p");
      row.style.cssText = "padding:10px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere;";
      const name = document.createElement("b");
      name.textContent = m.name;
      row.append(name, document.createElement("br"),
        `${total} ${total === 1 ? "review" : "reviews"} | 😍 Positive: ${m.Positive} | 😞 Negative: ${m.Negative} | 🤔 Mixed: ${m.Mixed}`);
      list.append(row);
    });
  }

  clear.addEventListener("click", () => {
    if (!confirm("Delete the movie summary?")) return;
    save([]);
    show();
  });

  let movie = "";
  btn.addEventListener("click", () => {
    movie = review.value.trim() ? input.value.trim().replace(/\s+/g, " ") : "";
  }, true);

  // Result tayyar hone par ginti barhao
  new MutationObserver(() => {
    if (btn.disabled || !movie || !MODEL) return;
    const sentiment = document.getElementById("label").textContent.split(" ")[0];
    const movies = load();
    let entry = movies.find(m => m.name.toLowerCase() === movie.toLowerCase());
    if (!entry) {
      entry = { name: movie, Positive: 0, Negative: 0, Mixed: 0 };
      movies.push(entry);
    }
    entry[sentiment]++;
    save(movies);
    movie = "";
    show();
  }).observe(btn, { attributes: true, attributeFilter: ["disabled"] });

  show();
})();