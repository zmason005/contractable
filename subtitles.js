/* Print subtitles for CONTRACTABLE: an on/off button that shows the print
   letters or contraction under each braille cell, in all three entry modes.
   Display only: it reads the guess box and entry cells and draws under them.
   It never changes input or game data. To remove the feature, delete the
   <script src="subtitles.js"> line in index.html. */
(function () {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    #sub-preview { display: grid; grid-auto-flow: column; grid-template-rows: auto auto; justify-content: center; column-gap: .5rem; row-gap: .3rem; margin-top: 1rem; overflow-x: auto; }
    .sub-cell { grid-row: 1; display: grid; grid-template: repeat(3, .55rem) / repeat(2, .55rem); grid-auto-flow: column; gap: .2rem; justify-content: center; min-width: 2.2rem; }
    .sub-dot { border-radius: 50%; background: #442222; }
    .sub-dot.on { background: #fff; }
    .sub-label { grid-row: 2; text-align: center; color: #ffd700; padding-top: .25rem; border-top: 2px solid transparent; }
    .sub-label.pending { color: #bbb; font-size: .75rem; max-width: 2.6rem; }
    .sub-label.multi { border-top-color: #ffd700; }
    .sub-under { position: relative; height: 2.6em; pointer-events: none; }
    .sub-under .sub-label { position: absolute; top: 0; box-sizing: border-box; line-height: 1.15; }
    .sub-under .sub-label.pending { max-width: none; }
    #sub-toggle-wrap { margin-top: .75rem; text-align: center; }
    #sub-toggle { font: inherit; font-family: sans-serif; font-size: .9rem; background: #000; color: #fff; border: .08rem solid #777; padding: .35em .9em; cursor: pointer; }
    #sub-toggle[data-on="true"] { border: .125rem solid #FFC107; font-weight: bold; }
    body:not(.subs-on) #sub-preview, body:not(.subs-on) .sub-under { display: none; }
`;
  document.head.appendChild(style);

/* ── Sign table: braille=print. Edit these lists to change labels. ── */
// Usable anywhere in a word
const PARTS = `⠁=a ⠃=b ⠉=c ⠙=d ⠑=e ⠋=f ⠛=g ⠓=h ⠊=i ⠚=j ⠅=k ⠇=l ⠍=m ⠝=n ⠕=o ⠏=p ⠟=q ⠗=r ⠎=s ⠞=t ⠥=u ⠧=v ⠺=w ⠭=x ⠽=y ⠵=z
⠯=and ⠿=for ⠷=of ⠮=the ⠾=with ⠡=ch ⠣=gh ⠩=sh ⠹=th ⠱=wh ⠫=ed ⠻=er ⠳=ou ⠪=ow ⠌=st ⠬=ing ⠜=ar
⠂=ea ⠆=bb ⠆=be ⠒=cc ⠒=con ⠲=dis ⠖=ff ⠶=gg ⠢=en ⠔=in
⠘⠥=upon ⠘⠮=these ⠘⠹=those ⠘⠱=whose ⠘⠺=word ⠸⠉=cannot ⠸⠓=had ⠸⠍=many ⠸⠎=spirit ⠸⠮=their ⠸⠺=world
⠐⠙=day ⠐⠑=ever ⠐⠋=father ⠐⠓=here ⠐⠅=know ⠐⠇=lord ⠐⠍=mother ⠐⠝=name ⠐⠕=one ⠐⠏=part ⠐⠟=question ⠐⠗=right ⠐⠎=some ⠐⠞=time ⠐⠥=under ⠐⠽=young ⠐⠮=there ⠐⠡=character ⠐⠹=through ⠐⠱=where ⠐⠳=ought ⠐⠺=work
⠨⠙=ound ⠨⠑=ance ⠨⠝=sion ⠨⠎=less ⠨⠞=ount ⠰⠑=ence ⠰⠛=ong ⠰⠇=ful ⠰⠝=tion ⠰⠎=ness ⠰⠞=ment ⠰⠽=ity`;

// Shortforms
const SHORT = `⠁⠃=about ⠁⠃⠧=above ⠁⠉=according ⠁⠉⠗=across ⠁⠋=after ⠁⠋⠝=afternoon ⠁⠋⠺=afterward ⠁⠛=again ⠁⠛⠌=against ⠁⠇=also ⠁⠇⠍=almost ⠁⠇⠗=already ⠁⠇⠞=altogether ⠁⠇⠹=although ⠁⠇⠺=always ⠃⠇=blind ⠃⠗⠇=braille ⠉⠙=could ⠙⠉⠇=declare ⠙⠉⠇⠛=declaring ⠙⠉⠧=deceive ⠙⠉⠧⠛=deceiving ⠑⠊=either ⠋⠗=friend ⠋⠌=first ⠛⠙=good ⠛⠗⠞=great ⠓⠍=him ⠓⠍⠋=himself ⠓⠻⠋=herself ⠊⠍⠍=immediate ⠇⠇=little ⠇⠗=letter ⠍⠽⠋=myself ⠍⠡=much ⠍⠌=must ⠝⠑⠉=necessary ⠝⠑⠊=neither ⠏⠙=paid ⠏⠻⠉⠧=perceive ⠏⠻⠉⠧⠛=perceiving ⠏⠻⠓=perhaps ⠟⠅=quick ⠗⠉⠧=receive ⠗⠉⠧⠛=receiving ⠗⠚⠉=rejoice ⠗⠚⠉⠛=rejoicing ⠎⠙=said ⠎⠡=such ⠞⠙=today ⠞⠛⠗=together ⠞⠍=tomorrow ⠞⠝=tonight ⠭⠋=itself ⠭⠎=its ⠽⠗=your ⠽⠗⠋=yourself ⠽⠗⠧⠎=yourselves ⠮⠍⠧⠎=themselves ⠡⠝=children ⠩⠙=should ⠹⠽⠋=thyself ⠳⠗⠧⠎=ourselves ⠺⠙=would ⠆⠉=because ⠆⠋=before ⠆⠓=behind ⠆⠇=below ⠆⠝=beneath ⠆⠎=beside ⠆⠞=between ⠆⠽=beyond ⠒⠉⠧=conceive ⠒⠉⠧⠛=conceiving ⠐⠕⠋=oneself`;

// Only when the sign is the whole word
const WHOLE = `⠃=but ⠉=can ⠙=do ⠑=every ⠋=from ⠛=go ⠓=have ⠚=just ⠅=knowledge ⠇=like ⠍=more ⠝=not ⠏=people ⠟=quite ⠗=rather ⠎=so ⠞=that ⠥=us ⠧=very ⠺=will ⠭=it ⠽=you ⠵=as
⠡=child ⠩=shall ⠹=this ⠱=which ⠳=out ⠌=still ⠆=be ⠢=enough ⠶=were ⠦=his ⠔=in ⠴=was`;

const parse = t => t.split(/\s+/).map(p => p.split("="));
const SHORT_SIGNS = parse(SHORT);
const PART_SIGNS = parse(PARTS).concat(SHORT_SIGNS);
const WHOLE_SIGNS = parse(WHOLE);

// Match braille cells to typed letters. Returns [{cells, print}] or null.
function splitWord(print, brl) {
  const memo = new Map();
  function walk(i, j) {
    if (i === brl.length && j === print.length) return [];
    const key = i + "," + j;
    if (memo.has(key)) return memo.get(key);
    let best = null;
    const whole = i === 0 && j === 0
      ? WHOLE_SIGNS.filter(([b, p]) => b === brl && p === print) : [];
    // Longest letter groups first, so contractions win over single letters
    const options = whole.concat(PART_SIGNS
      .filter(([b, p]) => brl.startsWith(b, i) && print.startsWith(p, j))
      .sort((a, b) => b[1].length - a[1].length));
    for (const [b, p] of options) {
      const rest = walk(i + b.length, j + p.length);
      if (rest) { best = [{ cells: b, print: p }, ...rest]; break; }
    }
    memo.set(key, best);
    return best;
  }
  return walk(0, 0);
}

// Where a sign may appear when reading braille that isn't a finished word
const MIDDLE_ONLY = ["ea", "bb", "cc", "ff", "gg"];
const START_ONLY = ["be", "con", "dis"];
const NOT_AT_START = ["ound", "ance", "sion", "less", "ount", "ence", "ong", "ful", "tion", "ness", "ment", "ity"];

function dotName(ch) {
  const bits = ch.codePointAt(0) - 0x2800;
  const dots = [1, 2, 3, 4, 5, 6].filter(d => bits & (1 << (d - 1)));
  return (dots.length === 1 ? "dot " : "dots ") + dots.join(" ");
}

// Read cells left to right, longest sign first. Leftovers show their dot numbers.
function decodeCells(brl) {
  const whole = WHOLE_SIGNS.concat(SHORT_SIGNS).find(([b]) => b === brl);
  if (whole) return [{ cells: brl, print: whole[1] }];
  const signs = parse(PARTS).sort((a, b) => b[0].length - a[0].length);
  const out = [];
  for (let i = 0; i < brl.length; ) {
    const hit = signs.find(([b, p]) => {
      if (!brl.startsWith(b, i)) return false;
      const more = i + b.length < brl.length;
      if (MIDDLE_ONLY.includes(p)) return i > 0 && more;
      if (START_ONLY.includes(p)) return i === 0 && more;
      if (NOT_AT_START.includes(p)) return i > 0;
      return true;
    });
    const cells = hit ? hit[0] : brl[i];
    out.push(hit ? { cells, print: hit[1] } : { cells, print: dotName(cells), pending: true });
    i += cells.length;
  }
  return out;
}


  const input = document.getElementById("guess-input");
  const preview = document.createElement("div");
  preview.id = "sub-preview";
  preview.setAttribute("aria-hidden", "true");
  document.getElementById("controls").appendChild(preview);

  // On/off button, off until the player turns it on
  const SUBS_KEY = "contractable_subtitles";
  let enabled = false;
  try { enabled = localStorage.getItem(SUBS_KEY) === "on"; } catch (e) {}
  const toggleWrap = document.createElement("div");
  toggleWrap.id = "sub-toggle-wrap";
  const toggle = document.createElement("button");
  toggle.id = "sub-toggle";
  toggle.type = "button";
  toggleWrap.appendChild(toggle);
  document.getElementById("mode-toggle-wrap").insertAdjacentElement("afterend", toggleWrap);

  let bank = [];
  const toBraille = new Map(); // braille ASCII or Unicode -> Unicode cell
  let worker = null;
  let latest = 0;
  let timer;

  function draw(brl, parts) {
    preview.textContent = "";
    let column = 1;
    for (const ch of brl) {
      const cell = document.createElement("span");
      cell.className = "sub-cell";
      cell.style.gridColumn = column++;
      const bits = ch.codePointAt(0) - 0x2800;
      for (let d = 0; d < 6; d++) {
        const dot = document.createElement("span");
        dot.className = "sub-dot" + (bits & (1 << d) ? " on" : "");
        cell.appendChild(dot);
      }
      preview.appendChild(cell);
    }
    column = 1;
    for (const part of parts) {
      const label = document.createElement("span");
      label.className = "sub-label" + (part.cells.length > 1 ? " multi" : "") + (part.pending ? " pending" : "");
      label.style.gridColumn = column + " / span " + part.cells.length;
      label.textContent = part.print;
      column += part.cells.length;
      preview.appendChild(label);
    }
  }

  // Blank cells get no label
  function decode(brl) {
    return brl.split(/(\u2800)/).filter(Boolean).flatMap(piece =>
      piece === "\u2800" ? [{ cells: piece, print: "" }] : decodeCells(piece));
  }

  function show(print, brl) {
    draw(brl, splitWord(print, brl) || decode(brl));
  }

  function getWorker() {
    if (worker) return worker;
    worker = new Worker("louis-worker.js");
    worker.onmessage = evt => {
      const data = evt.data || {};
      if (data.log || data.id !== latest) return;
      const result = data.ok && data.results[0];
      if (result && result.brl) show(result.word, result.brl);
    };
    return worker;
  }

  // Reads the box the same way main.js does: letters/digits are print,
  // anything else is braille.
  function update() {
    const text = input.value.trim();
    const id = ++latest;
    preview.textContent = "";
    if (!enabled || !text) return;

    if (/^[A-Za-z0-9]+$/.test(text)) {
      const print = text.toLowerCase();
      const known = bank.find(w => w.print.toLowerCase() === print);
      if (known) show(print, known.brlunicode);
      else if (/^[a-z]+$/.test(print)) getWorker().postMessage({ id, words: [print] });
    } else {
      const cells = Array.from(text, ch => toBraille.get(ch));
      if (cells.some(c => !c)) return;
      const brl = cells.join("");
      const known = bank.find(w => w.brlunicode === brl);
      if (known) show(known.print, brl);
      else draw(brl, decode(brl));
    }
  }

  // 6-key and tappable dot: labels in their own strip under the entry cells
  const BITS = [1, 2, 4, 8, 16, 32]; // dot 1 ... dot 6
  const entryViews = ["sixkey-cells", "tapdot-cells"].map(id => {
    const cells = document.getElementById(id);
    const strip = document.createElement("div");
    strip.className = "sub-under";
    strip.setAttribute("aria-hidden", "true");
    cells.insertAdjacentElement("afterend", strip);

    function render() {
      strip.textContent = "";
      if (!enabled) return;
      const cellEls = Array.from(cells.querySelectorAll(".cell"));
      const brl = cellEls.map(cell => String.fromCharCode(0x2800 +
        Array.from(cell.querySelectorAll(".dot.on"))
          .reduce((sum, dot) => sum + BITS[dot.dataset.dot - 1], 0))).join("");
      const origin = strip.getBoundingClientRect();
      if (!origin.width) return; // mode is hidden
      const known = bank.find(w => w.brlunicode === brl);
      const parts = (known && splitWord(known.print, brl)) || decode(brl);
      let index = 0;
      for (const part of parts) {
        const first = cellEls[index].getBoundingClientRect();
        const last = cellEls[index + part.cells.length - 1].getBoundingClientRect();
        index += part.cells.length;
        if (!part.print) continue; // empty cell
        const label = document.createElement("span");
        label.className = "sub-label" + (part.cells.length > 1 ? " multi" : "") + (part.pending ? " pending" : "");
        label.style.left = (first.left - origin.left) + "px";
        label.style.width = (last.right - first.left) + "px";
        label.textContent = part.print;
        strip.appendChild(label);
      }
    }
    new MutationObserver(render).observe(cells, { subtree: true, attributes: true, attributeFilter: ["class"] });
    new ResizeObserver(render).observe(cells); // mode shown, rotation
    return render;
  });

  function applyToggle() {
    toggle.textContent = "Print subtitles: " + (enabled ? "on" : "off");
    toggle.dataset.on = String(enabled);
    document.body.classList.toggle("subs-on", enabled);
    if (enabled) getWorker(); // load the translator only when wanted
    update();
    entryViews.forEach(render => render());
  }
  toggle.addEventListener("click", () => {
    enabled = !enabled;
    try { localStorage.setItem(SUBS_KEY, enabled ? "on" : "off"); } catch (e) {}
    applyToggle();
  });

  applyToggle();

  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(update, 120);
  });
  // A submit or a new day changes the board and empties the box without an input event
  new MutationObserver(update).observe(document.getElementById("game-board"), { childList: true });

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
    applyToggle();
  }).catch(() => {});
  })();
