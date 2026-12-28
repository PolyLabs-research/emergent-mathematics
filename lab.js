/* The build inserts the public examples and the verified omission counts. */
(() => {
  "use strict";
  const { tests, clues, drops, rows } = /* EXAMPLES */ {};
  const byId = id => document.getElementById("em-" + id);
  const set = (id, value) => { byId(id).textContent = value; };
  const spaced = s => [...s].join(" ");
  function make(tag, text = "", cls = "") {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== "") e.textContent = text;
    return e;
  }
  function button(text, label, action) {
    const b = make("button", text);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", action);
    return b;
  }
  function draw(tag, attrs, text = "") {
    const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
    item.textContent = text;
    byId("map").append(item);
  }

  // The missing line and the locations of M follow from the two degree counts.
  const points = "ABCDEFGHIJKL";
  const occurrences = p => tests.filter(t => t.includes(p)).length;
  const absent = [...points].filter(p => occurrences(p) === 3).join("");
  const plane = tests.map(t => t.length === 3 ? t + "M" : t).concat(absent);
  const axis = points + "M";
  const hasPair = (line, a, b) => line.includes(a) && line.includes(b);
  const coords = [...axis].map((_, i) => {
    const angle = Math.PI * i / 6;
    return i === 12 ? [200, 200] : [200 + 161 * Math.sin(angle), 200 - 161 * Math.cos(angle)];
  });
  let step = 0, active = 0;
  const steps = document.querySelectorAll("#em-plane [data-step]");
  const grid = byId("grid");
  const labels = make("div", "", "em-test em-axis");
  const totals = make("div", "", "em-test em-axis");
  grid.append(labels);
  const testRows = plane.map((_, i) => {
    const row = button("", "Test " + (i + 1), () => choose(i));
    row.className = "em-test";
    grid.append(row);
    return row;
  });
  grid.append(totals);

  function matrix() {
    const complete = step === 2;
    labels.replaceChildren(make("span", "#"));
    totals.replaceChildren(make("span", "Σ"));
    for (const p of axis) {
      const short = step === 1 && occurrences(p) === 3;
      const hidden = p === "M" && !complete;
      const cls = short || p === "M" ? "em-gold" : "";
      labels.append(make("span", hidden ? "?" : p, cls));
      totals.append(make("span", hidden ? "?" : complete ? 4 : occurrences(p), cls));
    }
    labels.append(make("span", "Σ"));
    testRows.forEach((row, i) => {
      const missing = i === 12 && !complete;
      const line = (complete ? plane : tests)[i] || "";
      const cls = i === 12 || (step === 1 && line.length === 3) ? "em-gold" : "";
      row.disabled = missing;
      row.setAttribute("aria-pressed", String(i === active));
      row.setAttribute("aria-label", missing ? "Missing test" :
        "Test " + (i + 1) + ", " + spaced(line) + ", " + line.length + " points" +
        (complete && i === 12 ? ", all inferred" : line.includes("M") ? ", M inferred" : ""));
      row.replaceChildren(make("span", missing ? "?" : i + 1, cls));
      for (const p of axis) {
        const cell = make("span");
        if (missing || (p === "M" && !complete)) cell.className = "em-hidden-cell";
        else if (line.includes(p)) cell.append(make("i", "", p === "M" || i === 12 ? "em-found" : "em-hit"));
        else cell.append(make("i", "", "em-miss"));
        row.append(cell);
      }
      row.append(make("span", missing ? "?" : line.length, cls));
    });
    grid.dataset.step = String(step);
  }

  function wheel(line) {
    byId("map").replaceChildren();
    const visible = step === 2 ? axis : points;
    draw("circle", { cx: 200, cy: 200, r: 161, class: "em-orbit" });
    const lit = [];
    function link({ x1, y1, x2, y2, bend }, cls) {
      // Opposite labels share a diameter. Keep chords clear of the new central point.
      if (bend) {
        const x = 200 + (y2 - y1) * .23, y = 200 - (x2 - x1) * .23;
        draw("path", { d: "M " + x1 + " " + y1 + " Q " + x + " " + y + " " + x2 + " " + y2,
          fill: "none", class: cls });
      } else draw("line", { x1, y1, x2, y2, class: cls });
    }
    for (let i = 0; i < visible.length; i++) {
      for (let j = i + 1; j < visible.length; j++) {
        const p = axis[i], q = axis[j];
        const seen = tests.some(t => hasPair(t, p, q));
        if (!seen && step < 2) continue;
        const [x1, y1] = coords[i], [x2, y2] = coords[j];
        const segment = { x1, y1, x2, y2, bend: step === 2 && j < 12 && j - i === 6 };
        if (hasPair(line, p, q)) lit.push({ ...segment, class: seen ? "em-link" : "em-derived" });
        else link(segment, "em-faint");
      }
    }
    lit.forEach(s => link(s, s.class));
    [...visible].forEach((p, i) => {
      const [cx, cy] = coords[i];
      const member = line.includes(p), inferred = p === "M" || active === 12;
      const short = step === 1 && absent.includes(p);
      const cls = member ? (inferred ? "em-new" : "em-lit") : "";
      if (short || member) draw("circle", { cx, cy, r: 24, class: short || inferred ? "em-ring-gold" : "em-ring" });
      draw("circle", { cx, cy, r: 18, class: "em-point " + cls });
      draw("text", { x: cx, y: cy, dy: ".34em", class: member ? "em-chosen" : "" }, p);
    });
  }

  function choose(n) {
    const size = step === 2 ? 13 : 12;
    active = (n + size) % size;
    const line = (step === 2 ? plane : tests)[active];
    matrix();
    wheel(line);
    const label = "Test " + (active + 1) + " · " + spaced(line);
    set("selected", label);
    set("plane-title", step === 0 ? "Trace a test" : step === 1 ? "Four gaps on each axis" : "The completed plane");
    if (step === 0) {
      set("plane-text", label + ". " + (line.length === 3 ? "Only three points appear here. Which point is missing? " :
        "All four points appear here. Compare with test 1. ") +
        "Select a row to trace its connections, then choose Count.");
    } else if (step === 1) {
      set("plane-text", "A, E, I and K each occur three times. They need one more line. Tests 1, 2, 9 and 10 each need one more point. Choose Rebuild to fill the gaps.");
    } else {
      set("plane-text", label + ". " + (active === 12 ? "A and E never passed a recorded test together. The counts force them onto the missing line with I and K. Select test 1 to locate M." :
        line.includes("M") ? "M is the fourth point on this line. It also completes the other three short rows. The diamonds mark the eight inferred successes." :
          "All four points were in the record. Across the completed plane, each of the 78 pairs now shares exactly one line."));
    }
  }
  steps.forEach(b => b.addEventListener("click", () => {
    step = Number(b.dataset.step);
    steps.forEach(other => other.setAttribute("aria-pressed", String(b === other)));
    choose(step === 2 ? 12 : active === 12 ? 0 : active);
  }));
  byId("prev").addEventListener("click", () => choose(active - 1));
  byId("next").addEventListener("click", () => choose(active + 1));
  choose(0);

  // Twenty positive cells. Only one omission at a time is defined by this study.
  let omitted = "";
  const clueButtons = new Map();
  for (const [number, letters] of Object.entries(clues)) {
    const box = make("div", "", "em-clue");
    box.append(make("span", "Test " + number));
    for (const p of letters) {
      const key = p + number;
      const b = button(p, p + " on test " + number + " included", () => displayClues(omitted === key ? "" : key));
      clueButtons.set(key, b);
      box.append(b);
    }
    byId("clue-rows").append(box);
  }
  function displayClues(key) {
    omitted = key;
    clueButtons.forEach((b, name) => b.setAttribute("aria-pressed", String(name !== key)));
    const results = byId("alternatives");
    results.replaceChildren();
    set("known", key ? "19 clues · " + key[0] + " hidden on test " + key.slice(1) : "20 clues · 124 unknowns");
    if (!key) {
      set("solutions", "One plane fits");
      set("clue-text", "The clues force a fourth point on each incomplete test. Hide a letter to compare the possible answers.");
      for (const [test, letters] of Object.entries(clues)) {
        if (letters.length === 4) continue;
        const r = make("div");
        r.append(make("span", "Test " + test), make("strong", spaced(plane[test - 1])));
        results.append(r);
      }
      return;
    }
    const { count, lines } = drops[key];
    set("solutions", count + " planes fit");
    set("clue-text", "Possible lines for test " + key.slice(1) + " and the number of planes with each. The recorded line is marked.");
    for (const [word, total] of Object.entries(lines)) {
      const r = make("div");
      r.append(make("strong", spaced(word)), make("span", word === plane[Number(key.slice(1)) - 1] ? "Recorded" : ""),
        make("span", total + (total === 1 ? " plane" : " planes")));
      results.append(r);
    }
  }
  byId("restore").addEventListener("click", () => displayClues(""));
  displayClues("");

  // Every row can be applied. Only strict reductions extend the chain.
  const labels4 = "ABCD";
  const header = make("div", "", "em-filter");
  header.append(make("span", "Row"), ...[...labels4].map(p => make("span", p)));
  byId("rows").append(header);
  const filters = rows.map((word, i) => {
    const row = button("", "Row " + (i + 1) + " keeps " + spaced(word), () => cut(i));
    row.className = "em-filter";
    row.append(make("strong", String(i + 1)));
    for (const p of labels4) row.append(make("span", word.includes(p) ? "Yes" : "No", word.includes(p) ? "em-yes" : ""));
    byId("rows").append(row);
    return row;
  });
  let chain = [labels4];
  function cut(i) {
    const current = chain[chain.length - 1];
    const left = i < 0 ? current : [...current].filter(p => rows[i].includes(p)).join("");
    if (left !== current) chain.push(left);
    filters.forEach((r, j) => {
      r.classList.toggle("em-last", i === j);
      for (let c = 1; c <= 4; c++) r.children[c].classList.toggle("em-out", !left.includes(labels4[c - 1]));
    });
    byId("chain").replaceChildren();
    chain.forEach((s, k) => {
      if (k) byId("chain").append(make("span", "→"));
      byId("chain").append(make("strong", s));
    });
    const n = chain.length - 1;
    set("cut-count", n === 2 ? "2 cuts · order 4" : n === 1 ? "1 cut" : "0 cuts");
    const message = i >= 0 && left === current ? "Row " + (i + 1) + " removes nothing. " : "";
    set("cut-text", message + (n === 2 ? "You found a longest chain. B survives every row. Add two to the cut count to recover the order." :
      left === "B" ? "Only B survives. Try starting over with row 3 or 4 to leave room for another cut." :
        n ? "One more cut is possible. Which row leaves just B?" : "Try row 2 first. Then start over and compare it with row 3 followed by row 2."));
  }
  function reset() {
    chain = [labels4];
    cut(-1);
  }
  byId("reset").addEventListener("click", reset);
  reset();

  // Apply the choice rule itself twice. No addition table is hard-coded.
  const values = [0, 1, 2];
  const combine = (x, y) => x === y ? x : values.find(v => v !== x && v !== y);
  const cells = [];
  const sums = byId("sums");
  sums.append(make("span", "+"), ...values.map(n => make("span", n)));
  for (const x of values) {
    sums.append(make("span", x));
    for (const y of values) {
      const answer = combine(0, combine(x, y));
      const b = button(answer, x + " plus " + y + " gives " + answer + " modulo 3", () => add(x, y));
      sums.append(b);
      cells.push(b);
    }
  }
  function add(x, y) {
    cells.forEach((b, i) => b.setAttribute("aria-pressed", String(i === 3 * x + y)));
    byId("steps").replaceChildren();
    const first = combine(x, y), second = combine(0, first);
    for (const [a, b, value] of [[x, y, first], [0, first, second]]) {
      const line = make("div");
      line.append(make("strong", a), make("span", "★"), make("strong", b), make("span", "→"),
        make("strong", value), make("span", a === b ? "Keep" : "Take third"));
      byId("steps").append(line);
    }
    set("sum", x + " + " + y + " ≡ " + second + "  (mod 3)");
    set("sum-text", x + y >= 3 ? "Counting wraps back to zero at three. The ordinary sum is " + (x + y) + ", so the remainder is " + second + "." :
      "The sum is less than three. The ordinary sum and its remainder agree.");
  }
  add(2, 2);
  document.querySelectorAll(".em-lab .em-interactive").forEach(box => { box.hidden = false; });
})();
