// Analysis History (script.js ke baad load hona chahiye)
(function () {
  const KEY = "sentiflixHistory";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  }

  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {}
  }

  // History card banao aur Analyzer ke neeche lagao
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h2>🕘 Analysis History</h2>
    <p class="sub">Your last 10 analyzed reviews.</p>
    <div id="historyList"></div>
    <button type="button" class="chip" id="clearHistory">Clear History</button>
  `;
  document.getElementById("analyzer").after(card);

  const listBox = card.querySelector("#historyList");
  const icons = { Positive: "😍", Negative: "😞", Mixed: "🤔" };

  function show() {
    const list = load();
    listBox.textContent = list.length ? "" : "No reviews analyzed yet.";

    list.forEach(item => {
      const row = document.createElement("p");
      row.style.margin = "10px 0";
      const short = item.text.length > 80 ? item.text.slice(0, 80) + "..." : item.text;
      row.textContent =
        `${icons[item.sentiment]} ${item.sentiment} (${item.confidence}%) - ${short}`;
      listBox.appendChild(row);
    });
  }

  card.querySelector("#clearHistory").addEventListener("click", () => {
    save([]);
    show();
  });

  // Har analysis ka result history me save karo
  const originalPredict = predict;
  predict = function (text) {
    const data = originalPredict(text);
    save([{ text, sentiment: data.sentiment, confidence: data.confidence }, ...load()].slice(0, 10));
    show();
    return data;
  };

  show();
})();