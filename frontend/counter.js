// Word Counter aur Clear button (sab se aakhir mein load karein)
(function () {
  const review = document.getElementById("review");
  if (!review) return;

  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0;";
  bar.innerHTML = `
    <small id="wordCount"></small>
    <button type="button" class="chip">✖ Clear</button>
  `;
  review.after(bar);
  const info = bar.querySelector("#wordCount");

  function update() {
    const text = review.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    info.textContent = `${words} ${words === 1 ? "word" : "words"}` +
      (words > 0 && words < 4 ? " · Short review, the result may be less reliable" : "");
  }

  review.addEventListener("input", update);

  // Example buttons text badalte hain to count bhi badle
  document.querySelectorAll(".chip[data-text]").forEach(chip =>
    chip.addEventListener("click", () => setTimeout(update))
  );

  bar.querySelector("button").addEventListener("click", () => {
    review.value = "";
    update();

    // Purana result aur us ke buttons chupao
    const result = document.getElementById("result");
    if (result) {
      result.className = "hidden";
      let el = result.nextElementSibling;
      while (el) {
        el.style.display = "none";
        el = el.nextElementSibling;
      }
    }
    review.focus();
  });

  update();
})();