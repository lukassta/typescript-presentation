"use strict";

// Live JavaScript playgrounds.
//
// Markup:
//   <figure class="playground">
//     <textarea class="code" spellcheck="false">"5" + 3</textarea>
//     <output></output>
//   </figure>
//
// The code runs as you type. The value of the last expression and anything
// passed to console.log is shown in the <output>.
// Code runs in a throwaway Web Worker that is killed after TIMEOUT_MS, so an
// accidental infinite loop can't freeze the presentation.
//
// Keys inside the editor: Tab indents, Ctrl+Enter runs immediately,
// Escape leaves the editor so the arrow keys navigate slides again.

(() => {
  const TIMEOUT_MS = 1000;
  const STARTUP_TIMEOUT_MS = 3000;
  const TYPING_DELAY_MS = 250;
  const INDENT = "  ";

  // Runs inside the worker. Kept as a function so it is real, readable code.
  function workerMain() {
    const format = (value) => {
      if (typeof value === "string") return JSON.stringify(value);
      if (typeof value === "bigint") return `${value}n`;
      if (Object.is(value, -0)) return "-0";
      if (typeof value === "function") return `ƒ ${value.name || "anonymous"}()`;
      if (value instanceof Promise) return "Promise { <pending> }";
      if (value instanceof Error) return `${value.name}: ${value.message}`;
      if (Array.isArray(value)) return `[${value.map(format).join(", ")}]`;
      if (value !== null && typeof value === "object") {
        try {
          return JSON.stringify(value) ?? String(value);
        } catch {
          return String(value);
        }
      }
      return String(value);
    };

    const logs = [];
    const log = (...args) => {
      logs.push(args.map((a) => (typeof a === "string" ? a : format(a))).join(" "));
    };
    console.log = console.info = console.warn = console.error = log;

    self.onmessage = (event) => {
      let result;
      try {
        // Indirect eval: global, non-strict scope, just like the browser console.
        result = { ok: true, value: format((0, eval)(event.data)) };
      } catch (error) {
        result = { ok: false, value: `${error?.name ?? "Error"}: ${error?.message ?? error}` };
      }
      self.postMessage({ ...result, logs });
    };

    self.postMessage("ready");
  }

  let workerUrl = null;
  try {
    const source = `(${workerMain})();`;
    workerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  } catch {
    workerUrl = null;
  }

  // Fallback without a worker (no infinite-loop protection).
  const runInPage = (code) => {
    try {
      return { ok: true, logs: [], value: String((0, eval)(code)) };
    } catch (error) {
      return { ok: false, logs: [], value: `${error.name}: ${error.message}` };
    }
  };

  const run = (code) =>
    new Promise((resolve) => {
      let worker;
      try {
        worker = new Worker(workerUrl);
      } catch {
        resolve(runInPage(code));
        return;
      }

      let timer = null;

      // If the browser refuses to start the worker, run in the page instead.
      const startup = setTimeout(() => {
        worker.terminate();
        resolve(runInPage(code));
      }, STARTUP_TIMEOUT_MS);

      // The clock starts once the worker is up, so slow startup isn't a "loop".
      worker.onmessage = (event) => {
        if (event.data === "ready") {
          clearTimeout(startup);
          timer = setTimeout(() => {
            worker.terminate();
            resolve({
              ok: false,
              logs: [],
              value: `Sustabdyta po ${TIMEOUT_MS / 1000} s. Begalinis ciklas?`,
            });
          }, TIMEOUT_MS);
          worker.postMessage(code);
          return;
        }
        clearTimeout(timer);
        worker.terminate();
        resolve(event.data);
      };

      worker.onerror = (event) => {
        event.preventDefault();
        clearTimeout(startup);
        clearTimeout(timer);
        worker.terminate();
        resolve({ ok: false, logs: [], value: event.message || "Error" });
      };
    });

  const autosize = (textarea) => {
    // Measure from zero: "auto" would keep the browser's default of two rows.
    textarea.style.height = "0";
    const border = textarea.offsetHeight - textarea.clientHeight;
    textarea.style.height = `${textarea.scrollHeight + border}px`;
  };

  const insertText = (textarea, text) => {
    const { selectionStart: start, selectionEnd: end, value } = textarea;
    textarea.value = value.slice(0, start) + text + value.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start + text.length;
    textarea.dispatchEvent(new Event("input"));
  };

  for (const playground of document.querySelectorAll(".playground")) {
    const textarea = playground.querySelector("textarea");
    const output = playground.querySelector("output");
    let latestRun = 0;
    let typingTimer = null;

    const execute = async () => {
      const id = ++latestRun;
      const result = await run(textarea.value);
      if (id !== latestRun) return; // a newer run already started

      output.replaceChildren();
      for (const line of result.logs) {
        const log = document.createElement("samp");
        log.className = "log";
        log.textContent = line;
        output.append(log);
      }
      const value = document.createElement("samp");
      value.className = result.ok ? "value" : "value error";
      value.textContent = result.value;
      output.append(value);
    };

    textarea.addEventListener("input", () => {
      autosize(textarea);
      // Once you start editing, show this result, but not later ones (see nav.js).
      const fragment = playground.querySelector(".fragment");
      document.dispatchEvent(new CustomEvent("slide:reveal", { detail: { fragment } }));
      clearTimeout(typingTimer);
      typingTimer = setTimeout(execute, TYPING_DELAY_MS);
    });

    textarea.addEventListener("keydown", (event) => {
      if (event.key === "Tab" && !event.shiftKey) {
        event.preventDefault();
        insertText(textarea, INDENT);
      } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        clearTimeout(typingTimer);
        execute();
      } else if (event.key === "Escape") {
        textarea.blur();
      }
    });

    autosize(textarea);
    execute();
  }

  // Heights depend on the width (long lines wrap), so re-measure when the
  // window changes size, e.g. when the browser goes fullscreen.
  window.addEventListener("resize", () => {
    document.querySelectorAll(".playground textarea").forEach(autosize);
  });

  // Explanation tooltips open below the "?"; if that would run off the bottom
  // of the window, open them above instead (see .why-text.above in style.css).
  for (const why of document.querySelectorAll(".why")) {
    const tip = why.querySelector(".why-text");
    if (!tip) continue;
    const place = () => {
      tip.classList.remove("above");
      // The tooltip is shown by :hover / :focus-visible, so it can be measured now.
      if (tip.getBoundingClientRect().bottom > window.innerHeight - 8) {
        tip.classList.add("above");
      }
    };
    why.addEventListener("mouseenter", place);
    why.addEventListener("focusin", place);
  }
})();
