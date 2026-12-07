"use strict";

// Slide 8: a giant banana drops in when the "baNaNas" result is revealed.
// The result is a fragment (see nav.js); we watch its "visible" class so the
// banana drops on the arrow key, on editing the code, and leaves again on going back.

(() => {
  const result = document.querySelector(".result");
  const main = document.querySelector("main");
  if (!result || !main) return;

  const banana = document.createElement("img");
  banana.src = "../../assets/banana.png";
  banana.alt = "";
  banana.className = "banana";
  banana.setAttribute("aria-hidden", "true");
  document.body.append(banana);

  let shown = false;

  const update = () => {
    const visible = result.classList.contains("visible");
    if (visible === shown) return;
    shown = visible;

    banana.classList.toggle("dropped", visible);
    main.classList.remove("impact");
    if (visible) {
      void main.offsetWidth; // restart the shake animation
      main.classList.add("impact");
    }
  };

  new MutationObserver(update).observe(result, { attributes: true, attributeFilter: ["class"] });
  update();
})();
