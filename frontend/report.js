// PDF Report (voice.js ke baad load karein)
(function () {
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  const result = document.getElementById("result");
  if (!btn || !review || !result) return;

  const style = document.createElement("style");
  style.textContent = `
    #printReport { display:none; }
    @media print {
      html, body { background:#fff !important; min-height:0 !important; }
      body > *:not(#printReport) { display:none !important; }
      #printReport { display:block; padding:24px; color:#222; text-align:left;
        -webkit-print-color-adjust:exact; print-color-adjust:exact; }
      #printReport h1 { font-size:24px; }
      #printReport h2 { font-size:16px; margin:22px 0 8px; break-after:avoid; }
    }
  `;
  document.head.append(style);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "chip";
  button.textContent = "📄 PDF report";
  button.style.cssText = "display:none;margin:12px auto 0;";
  result.after(button);

  const report = document.createElement("div");
  report.id = "printReport";
  document.body.append(report);

  function add(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    report.append(el);
    return el;
  }

  let text = "";     // jis review ka abhi analysis ho raha hai
  let analyzed = ""; // jis review ka result screen par hai

  function build() {
    report.textContent = "";
    add("h1", "Sentiflix Sentiment Report");
    add("p", "Date: " + new Date().toLocaleString("en-GB"));

    add("h2", "Review");
    add("p", analyzed).style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;";

    add("h2", "Result");
    add("p", document.getElementById("label").textContent);
    add("p", document.getElementById("conf").textContent);

    // highlight.js wale important words
    const words = document.getElementById("hlText");
    if (words) {
      add("h2", "Important words (green: positive side, red: negative side)");
      const copy = words.cloneNode(true);
      copy.removeAttribute("id");
      report.append(copy);
    }

    // chart.js wala pie chart (saare reviews ka)
    const pie = document.getElementById("pie");
    if (pie) {
      add("h2", "All reviews analyzed in this browser");
      const copy = pie.cloneNode(true);
      copy.removeAttribute("id");
      copy.style.margin = "8px 0";
      report.append(copy);
      add("p", document.getElementById("pieText").textContent);
    }
  }

  button.addEventListener("click", () => {
    build();
    window.print();
  });

  btn.addEventListener("click", () => {
    text = review.value.trim();
    button.style.display = "none";
  }, true);

  // Result tayyar hone par button dikhao
  new MutationObserver(() => {
    if (btn.disabled || !text || !MODEL) return;
    analyzed = text;
    text = "";
    button.style.display = "block";
  }).observe(btn, { attributes: true, attributeFilter: ["disabled"] });
})();