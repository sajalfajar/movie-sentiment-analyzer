// Voice Input (counter.js ke baad load karein)
(function () {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const review = document.getElementById("review");
  const analyze = document.getElementById("btn");
  if (!Recognition || !review || !analyze) return; // jahan support nahi wahan button nahi banega

  const mic = document.createElement("button");
  mic.type = "button";
  mic.className = "chip";
  mic.textContent = "🎤 Speak";

  const status = document.createElement("small");
  status.setAttribute("role", "status");
  status.style.cssText = "display:block;margin:4px 0;";

  // Clear button ke sath rakho (counter.js wali line)
  const counter = document.getElementById("wordCount");
  const clear = counter ? counter.parentElement.querySelector("button") : null;
  if (clear) {
    clear.before(mic);
    counter.style.marginRight = "auto";
    counter.parentElement.after(status);
  } else {
    review.after(mic, status);
  }

  const rec = new Recognition();
  rec.lang = "en-US"; // model sirf English samajhta hai
  rec.interimResults = true;

  let listening = false;
  let before = ""; // bolne se pehle likha hua text

  function reset() {
    listening = false;
    mic.textContent = "🎤 Speak";
  }

  function cancel() {
    if (!listening) return;
    rec.onresult = null;
    rec.abort();
    status.textContent = "";
  }

  function write(event) {
    const said = Array.from(event.results, r => r[0].transcript).join("").trim();
    review.value = (before + " " + said).trim();
    review.dispatchEvent(new Event("input")); // word count update ho
  }

  mic.addEventListener("click", () => {
    if (listening) return rec.stop();
    before = review.value.trim();
    rec.onresult = write;
    try {
      rec.start();
    } catch {
      return; // pichli recording abhi band ho rahi hai
    }
    listening = true;
    mic.textContent = "⏹ Stop";
    status.textContent = "Listening... speak your review in English.";
  });

  rec.onend = () => {
    reset();
    if (status.textContent.startsWith("Listening")) status.textContent = "";
  };

  rec.onerror = event => {
    const messages = {
      "not-allowed": "Microphone is blocked. Allow it from the address bar.",
      "audio-capture": "No microphone found.",
      "no-speech": "No voice heard. Press Speak and try again.",
      "network": "Voice input needs an internet connection."
    };
    if (event.error !== "aborted") {
      status.textContent = messages[event.error] || "Voice input did not work. Please try again.";
    }
  };

  // Analyze ya Clear dabane par sunna band
  analyze.addEventListener("click", cancel, true);
  if (clear) clear.addEventListener("click", () => { cancel(); status.textContent = ""; });
})();