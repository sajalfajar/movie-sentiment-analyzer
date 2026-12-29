// CSV Upload (script.js ke baad aur history.js se pehle load karein)
(function () {
  // history.js se pehle wala predict, taky CSV reviews history na bharein
  const rawPredict = predict;

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h2>📁 CSV Upload</h2>
    <p class="sub">Upload a CSV file with one review per row (column name: review).</p>
    <input type="file" id="csvFile" accept=".csv">
    <div id="csvResult" style="margin-top:15px;"></div>
  `;
  document.getElementById("analyzer").after(card);

  const input = card.querySelector("#csvFile");
  const output = card.querySelector("#csvResult");

  // CSV ko rows me todo (quotes aur commas handle hote hain)
  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;

    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    row.push(cell);
    rows.push(row);
    return rows;
  }

  function addLine(text) {
    const p = document.createElement("p");
    p.style.margin = "8px 0";
    p.textContent = text;
    output.appendChild(p);
  }

  // Saare results ki CSV file download karo
  function addDownload(results) {
    const quote = v => {
      let s = String(v);
      if (/^[=+\-@]/.test(s)) s = "'" + s; // Excel formula se bachao
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const lines = ["review,sentiment,confidence"].concat(
      results.map(r => [quote(r.text), r.sentiment, r.confidence].join(","))
    );

    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = "⬇️ Download all results";
    button.addEventListener("click", () => {
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "sentiflix-results.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
    output.appendChild(button);
  }

  input.addEventListener("change", async () => {
    const file = input.files[0];
    if (!file) return;
    output.textContent = "Analyzing...";

    try {
      await modelReady;
      const rows = parseCSV((await file.text()).replace(/^\uFEFF/, ""));
      const header = rows[0].map(h => h.trim().toLowerCase());
      let col = header.findIndex(h => h === "review" || h === "text");
      if (col >= 0) rows.shift();
      else col = 0;

      const reviews = rows.map(r => (r[col] || "").trim()).filter(Boolean);
      output.textContent = "";

      if (!reviews.length) {
        addLine("No reviews found in this file.");
        return;
      }

      const results = reviews.map(t => ({ text: t, ...rawPredict(t) }));
      const count = s => results.filter(r => r.sentiment === s).length;

      addLine(`Total: ${results.length} | 😍 Positive: ${count("Positive")} | 😞 Negative: ${count("Negative")} | 🤔 Mixed: ${count("Mixed")}`);

      addDownload(results);

      results.slice(0, 20).forEach((r, i) => {
        const short = r.text.length > 60 ? r.text.slice(0, 60) + "..." : r.text;
        addLine(`${i + 1}. ${r.sentiment} (${r.confidence}%) - ${short}`);
      });

      if (results.length > 20) addLine("Only the first 20 are shown.");
    } catch (e) {
      console.error(e);
      output.textContent = "Could not read this file.";
    } finally {
      input.value = "";
    }
  });
})();