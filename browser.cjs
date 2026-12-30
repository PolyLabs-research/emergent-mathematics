// Optional browser checks with Playwright. Build explore.html first.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");
const samples = require("./examples.json");

const target = process.argv[2] || pathToFileURL(path.join(__dirname, "explore.html")).href;

async function test(browser, width, theme) {
  const page = await browser.newPage({ viewport: { width, height: 850 }, colorScheme: theme });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  if (target.startsWith("file:")) await page.context().setOffline(true);
  await page.goto(target);
  await page.evaluate(async mode => {
    document.documentElement.dataset.theme = mode;
    await document.fonts.ready;
  }, theme);
  assert.deepEqual(errors, []);
  const click = selector => page.locator(selector).click({ timeout: 3000 });
  const text = id => page.locator("#em-" + id).textContent();
  const grids = page.locator(".em-grids table");
  assert.equal(await grids.count(), 2);
  for (const [index, numbers] of [[0, [6, 10, 12]], [1, [6, 10, 15]]]) {
    const grid = grids.nth(index);
    assert.deepEqual(await grid.locator("thead th").allTextContents(), ["", ...numbers.map(String)]);
    assert.deepEqual(await grid.locator("tbody th").allTextContents(), ["2", "3", "5"]);
    assert.deepEqual(await grid.locator("td").allTextContents(),
      [2, 3, 5].flatMap(p => numbers.map(n => n % p === 0 ? "●" : "")));
  }
  const hideNumbers = page.getByRole("checkbox", { name: "Hide the numbers" });
  await hideNumbers.check();
  assert.equal(await grids.locator("th:visible").count(), 0);
  assert.equal(await grids.locator("td:visible").count(), 18);
  await hideNumbers.uncheck();
  assert.equal(await grids.locator("th:visible").count(), 14);
  assert.equal(await page.locator(".em-interactive:visible").count(), 4);
  assert.equal(await page.locator("#em-grid .em-hit").count(), 44);
  assert.equal(await page.locator("#em-grid .em-found").count(), 0);
  await click("#em-prev");
  assert.equal(await text("selected"), "Test 12 · A B F G");
  await click("#em-next");
  await click('[data-step="1"]');
  assert.equal(await page.locator("#em-map .em-ring-gold").count(), 4);
  await page.locator('[data-step="2"]').press("Enter");
  assert.equal(await text("selected"), "Test 13 · A E I K");
  assert.equal(await page.locator("#em-grid .em-found").count(), 8);
  const seen = new Set();
  for (let i = 0; i < 13; i++) {
    await page.locator("#em-grid button").nth(i).click();
    const points = (await text("selected")).split(" · ")[1].split(" ");
    assert.equal(points.length, 4);
    assert.deepEqual(await page.locator("#em-map text.em-chosen").allTextContents(), points);
    for (let j = 0; j < 4; ++j) for (let k = j + 1; k < 4; ++k) seen.add(points[j] + points[k]);
  }
  assert.equal(seen.size, 78);
  await click('[data-step="0"]');
  assert.equal(await text("selected"), "Test 1 · B E H");
  for (const [id, count] of Object.entries(samples.gs75_counts)) {
    await click('[aria-label="' + id[0] + ' on test ' + id.slice(1) + ' included"]');
    assert.equal(await text("solutions"), count + " planes fit");
    const totals = await page.locator("#em-alternatives div span:last-child").allTextContents();
    assert.equal(totals.reduce((total, t) => total + parseInt(t, 10), 0), count);
  }
  await click("#em-restore");
  assert.equal(await text("solutions"), "One plane fits");
  await click('[aria-label^="Row 1 "]');
  assert.equal(await text("cut-count"), "0 cuts");
  await click('[aria-label^="Row 2 "]');
  assert.equal(await text("cut-count"), "1 cut");
  await click("#em-reset");
  await click('[aria-label^="Row 3 "]');
  await click('[aria-label^="Row 2 "]');
  assert.equal(await text("cut-count"), "2 cuts · order 4");
  assert.equal(await text("chain"), "ABCD→AB→B");
  for (let k = 0; k < 9; k++) {
    const a = Math.floor(k / 3), b = k % 3;
    await page.locator("#em-sums button").nth(k).click();
    assert.equal(await text("sum"), a + " + " + b + " ≡ " + ((a + b) % 3) + "  (mod 3)");
  }
  assert.equal(await page.locator(".stack tbody tr").count(), 9);
  const clipped = await page.evaluate(() => {
    document.querySelectorAll(".em-lab details").forEach(d => { d.open = true; });
    return [document.documentElement, ...document.querySelectorAll(".em-lab, .em-box, .em-result, .em-lab button, .em-plots, .em-lab .table-box")]
      .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.id || el.className || el.tagName);
  });
  assert.deepEqual(clipped, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width + "px " + theme + " passed");
}

(async () => {
  const browser = await chromium.launch();
  try {
    await Promise.all([[320, "light"], [390, "dark"], [768, "dark"], [1280, "light"]]
      .map(([width, theme]) => test(browser, width, theme)));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
