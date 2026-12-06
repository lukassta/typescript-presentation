"use strict";

// Keyboard-only navigation between slides.
// Next: ArrowRight / ArrowDown / PageDown / Space
// Previous: ArrowLeft / ArrowUp / PageUp
// Home / End jump to the title page / last slide.
//
// The title page is the repository's root index.html. It counts as "slide 0":
// it is not included in TOTAL_SLIDES and shows no slide counter.
//
// Elements with class "fragment" are revealed one at a time before moving on
// to the next slide. Going back to a slide opens it with every fragment shown.
//
// Keys are ignored while typing in a code editor; press Escape to leave it.

(() => {
  const TOTAL_SLIDES = 53;

  const match = location.pathname.match(/slide_(\d+)\//);
  const current = match ? Number(match[1]) : 0; // 0 = title page

  const fragments = [...document.querySelectorAll(".fragment")];
  let revealed = location.hash === "#end" ? fragments.length : 0;

  const render = () => {
    fragments.forEach((fragment, index) => {
      fragment.classList.toggle("visible", index < revealed);
    });
  };

  // Slide pages live in slides/slide_N/, the title page two levels up.
  const urlOf = (slide) => {
    if (slide === 0) return "../../index.html";
    if (current === 0) return `slides/slide_${slide}/index.html`;
    return `../slide_${slide}/index.html`;
  };

  const goTo = (slide, showAll = false) => {
    if (slide < 0 || slide > TOTAL_SLIDES || slide === current) return;
    location.href = urlOf(slide) + (showAll && slide !== 0 ? "#end" : "");
  };

  const next = () => {
    if (revealed < fragments.length) {
      revealed++;
      render();
    } else {
      goTo(current + 1);
    }
  };

  const previous = () => {
    if (revealed > 0) {
      revealed--;
      render();
    } else {
      goTo(current - 1, true);
    }
  };

  const isTyping = (target) =>
    target instanceof HTMLElement &&
    (target.isContentEditable || ["TEXTAREA", "INPUT", "SELECT"].includes(target.tagName));

  // Editing code in a playground reveals fragments up to and including the
  // given one (editor.js), so later results on the same slide stay hidden.
  document.addEventListener("slide:reveal", (event) => {
    const index = fragments.indexOf(event.detail?.fragment);
    const upTo = index === -1 ? fragments.length : index + 1;
    revealed = Math.max(revealed, upTo);
    render();
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // Arrow keys move the cursor while editing code; Escape leaves the editor.
    if (isTyping(event.target)) return;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
      case " ":
        next();
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
        previous();
        break;
      case "Home":
        goTo(0);
        break;
      case "End":
        goTo(TOTAL_SLIDES, true);
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  if (current > 0) {
    const footer = document.createElement("footer");
    const counter = document.createElement("p");
    counter.textContent = `${current} / ${TOTAL_SLIDES}`;
    footer.append(counter);
    document.body.append(footer);
  }

  render();
})();
