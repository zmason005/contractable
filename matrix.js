/* Standard mode dot matrix (test copy). The guess box stays on the page,
   invisible, on top of five display-only cells: tapping the cells opens the
   keyboard, and VoiceOver and braille displays use the box as before. */
(function () {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    #guess-label { display: none; }
    #standard-stage { position: relative; width: 100%; }
    #standard-cells { display: flex; justify-content: space-between; align-items: center; gap: 1vw; width: 100%; padding: .4em 0; }
    #standard-cells .cell { width: auto; min-width: 0; height: auto; flex: 1 1 0; padding: .08em; border-radius: .3em; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); column-gap: 1vw; row-gap: 1vw; }
    #standard-cells .dot { width: 100%; height: auto; aspect-ratio: 1 / 1; border: .09em solid #ffffff; }
    #standard-stage:focus-within #standard-cells { outline: .12em dashed #FFC107; outline-offset: .2em; }
    #standard-stage #guess-input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; outline: 0; background: transparent; color: transparent; caret-color: transparent; font-size: 16px; }
    #standard-stage #guess-input::selection { background: transparent; }
    #standard-actions { margin-top: 1em; display: flex; justify-content: center; gap: .6em; }
    #standard-actions #submit-btn { margin: 0; font-size: 1rem; }
    #standard-clear-btn { font-family: sans-serif; background: #000; color: #fff; border: .125rem solid #666; padding: .3em 1em; font-size: 1rem; cursor: pointer; }
    #standard-clear-btn:disabled, #standard-actions #submit-btn:disabled { opacity: .5; cursor: default; }
  `;
  document.head.appendChild(style);

  const input = document.getElementById("guess-input");
  const submit = document.getElementById("submit-btn");
  const controls = document.getElementById("controls");
  input.setAttribute("autocorrect", "off");
  submit.textContent = "submit"; // same visible label as the other modes; aria labels are unchanged

  const stage = document.createElement("div");
  stage.id = "standard-stage";
  const cells = document.createElement("div");
  cells.id = "standard-cells";
  cells.setAttribute("aria-hidden", "true");
  for (let c = 0; c < 5; c++) {
    const cell = document.createElement("span");
    cell.className = "cell";
    for (let d = 1; d <= 6; d++) {
      const dot = document.createElement("span");
      dot.className = "dot dot-" + d;
      dot.dataset.dot = d;
      cell.appendChild(dot);
    }
    cells.appendChild(cell);
  }
  stage.append(cells, input);

  const clear = document.createElement("button");
  clear.id = "standard-clear-btn";
  clear.type = "button";
  clear.textContent = "clear";
  const actions = document.createElement("div");
  actions.id = "standard-actions";
  actions.append(clear, submit);
  controls.append(stage, actions);

  let bank = [];
  const toBraille = new Map(); // braille ASCII or Unicode -> Unicode cell
  let worker = null;
  let latest = 0;
  let timer;

  // Only the first five cells are shown
  function show(brl, print) {
    cells.querySelectorAll(".cell").forEach((cell, i) => {
      const bits = i < brl.length ? brl.charCodeAt(i) - 0x2800 : 0;
      cell.querySelectorAll(".dot").forEach((dot, d) => dot.classList.toggle("on", !!(bits & (1 << d))));
    });
    cells.dataset.print = print || ""; // read by the print subtitles
  }

  function getWorker() {
    if (worker) return worker;
    worker = new Worker("louis-worker.js");
    worker.onmessage = evt => {
      const data = evt.data || {};
      if (data.log || data.id !== latest) return;
      const result = data.ok && data.results[0];
      if (result && result.brl) show(result.brl, result.word);
    };
    return worker;
  }

  // Reads the box the same way main.js does: letters/digits are print,
  // anything else is braille. While a translation is on its way the previous
  // cells stay up, so the matrix doesn't flicker.
  function update() {
    const text = input.value.trim();
    const id = ++latest;
    if (!text) return show("");

    if (/^[A-Za-z0-9]+$/.test(text)) {
      const print = text.toLowerCase();
      const known = bank.find(w => w.print.toLowerCase() === print);
      if (known) show(known.brlunicode, print);
      else getWorker().postMessage({ id, words: [print] });
    } else {
      show(Array.from(text, ch => toBraille.get(ch) || "\u2800").join(""));
    }
  }

  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(update, 120);
  });
  clear.addEventListener("click", () => {
    if (input.disabled) return;
    input.value = "";
    update();
    input.focus();
  });
  // A submit or a new day changes the board and empties the box without an input event
  new MutationObserver(update).observe(document.getElementById("game-board"), { childList: true });
  new MutationObserver(() => { clear.disabled = input.disabled; })
    .observe(input, { attributes: true, attributeFilter: ["disabled"] });

  Promise.all([
    fetch("daily-word4.json").then(r => r.json()),
    fetch("brlunicode-mapping.json").then(r => r.json())
  ]).then(([words, mapping]) => {
    bank = words;
    mapping.forEach(m => {
      if (!m.unicodeChar) return;
      toBraille.set(m.unicodeChar, m.unicodeChar);
      if (m.printAscii) toBraille.set(m.printAscii, m.unicodeChar);
    });
    update();
  }).catch(() => {});
})();
