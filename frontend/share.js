// Copy / Share Result (script.js ke baad load karein)
(function () {
  const btn = document.getElementById("btn");
  const review = document.getElementById("review");
  const result = document.getElementById("result");
  if (!btn || !review || !result) return;

  const bar = document.createElement("div");
  bar.style.cssText = "display:none;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;";
  bar.innerHTML = `
    <button type="button" class="chip">📋 Copy result</button>
    <button type="button" class="chip">📤 Share</button>
  `;
  result.after(bar);
  const [copyBtn, shareBtn] = bar.querySelectorAll("button");

  let text = "";
  let message = "";

  async function copy(button) {
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(message);
      button.textContent = "✅ Copied";
    } catch {
      button.textContent = "Could not copy";
    }
    setTimeout(() => { button.textContent = label; }, 1500);
  }

  copyBtn.addEventListener("click", () => copy(copyBtn));

  shareBtn.addEventListener("click", async () => {
    // Jahan share menu na ho wahan copy ho jata hai
    if (!navigator.share) return copy(shareBtn);
    try {
      await navigator.share({ title: "Sentiflix Result", text: message });
    } catch (e) {
      if (e.name !== "AbortError") copy(shareBtn);
    }
  });

  btn.addEventListener("click", () => {
    text = review.value.trim();
    bar.style.display = "none";
  }, true);

  // Result tayyar hone par buttons dikhao
  new MutationObserver(() => {
    if (btn.disabled || !text || !MODEL) return;
    message =
      `🎬 Sentiflix Result\n` +
      `Review: "${text}"\n` +
      `${document.getElementById("label").textContent}\n` +
      `${document.getElementById("conf").textContent}\n` +
      `${location.origin}`;
    text = "";
    bar.style.display = "flex";
  }).observe(btn, { attributes: true, attributeFilter: ["disabled"] });
})();