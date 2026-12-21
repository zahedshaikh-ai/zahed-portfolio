const pw = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const output = require("node:os").tmpdir() + "/zahed-qa/";
fs.mkdirSync(output, { recursive: true });
const base = "http://127.0.0.1:4173";
const routes = [
  "/",
  "/projects.html",
  ...fs
    .readdirSync("projects")
    .filter((f) => f.endsWith(".html"))
    .map((f) => "/projects/" + f),
];
const sizes =
  "320x568 360x640 375x667 390x844 393x852 412x915 430x932 600x960 768x1024 820x1180 1024x1366 1280x720 1366x768 1440x900 1536x864 1920x1080 2560x1440 3440x1440 667x375 844x390 915x412".split(
    " ",
  );
async function check(browser) {
  const b = await pw[browser].launch();
  const errors = new Set();
  try {
    const p = await b.newPage({
      reducedMotion: "reduce",
      viewport: { width: 320, height: 568 },
    });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.add(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.add(m.text().slice(0, 130));
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.add(r.url());
    });
    const issues = [];
    const targets = {};
    const anchors = [];
    for (const route of routes) {
      assert.equal((await p.goto(base + route)).status(), 200);
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((im) => {
            im.loading = "eager";
            return im.decode();
          }),
        );
      });
      const bad = await p.evaluate((routes) => {
        const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
        const links = [...document.links].filter((a) =>
          a.origin === location.origin
            ? !routes.includes(a.pathname) ||
              (a.hash &&
                a.pathname === location.pathname &&
                !document.getElementById(a.hash.slice(1)))
            : a.protocol === "https:" &&
              (!a.rel.includes("noopener") ||
                !a.rel.includes("noreferrer") ||
                a.target !== "_blank"),
        );
        return [
          ...links.map((l) => l.href),
          ...ids.filter((id, i) => ids.indexOf(id) !== i),
        ];
      }, routes);
      assert.deepEqual(bad, []);
      targets[route] = await p
        .locator("[id]")
        .evaluateAll((els) => els.map((e) => e.id));
      anchors.push(
        ...(await p
          .locator("a")
          .evaluateAll((els) =>
            els
              .filter((e) => e.origin === location.origin && e.hash)
              .map((e) => [e.pathname, e.hash.slice(1)]),
          )),
      );
      for (const size of sizes) {
        const [width, height] = size.split("x").map(Number);
        await p.setViewportSize({ width, height });
        const result = await p.evaluate(async () => {
          await new Promise(requestAnimationFrame);
          let bad = [];
          if (document.documentElement.scrollWidth > innerWidth + 1)
            bad.push("body");
          for (let el of document.querySelectorAll(
            "h1,h2,h3,p,a,button,input,textarea,.card,.tags,.row,.socials,.cover,footer,.bar",
          )) {
            const r = el.getBoundingClientRect();
            if (
              !r.width ||
              !r.height ||
              el.classList.contains("sr") ||
              el.classList.contains("skip")
            )
              continue;
            if (
              r.left < -1 ||
              r.right > innerWidth + 1 ||
              el.scrollWidth > el.clientWidth + 2 ||
              (el.matches("a,button,input") &&
                (r.width < 43.9 || r.height < 43.9))
            )
              bad.push(
                el.tagName +
                  "." +
                  el.className +
                  " " +
                  Math.round(r.width) +
                  "x" +
                  Math.round(r.height) +
                  " " +
                  el.textContent.trim().slice(0, 12),
              );
          }
          return bad;
        });
        if (result.length) issues.push([route, size, ...result]);
        if (
          route === "/" &&
          browser === "chromium" &&
          [
            "320x568",
            "390x844",
            "1440x900",
            "844x390",
            "768x1024",
            "3440x1440",
          ].includes(size)
        ) {
          await p.screenshot({ path: output + size + ".jpg", quality: 92 });
        }
      }
    }
    console.log(
      browser,
      "checked",
      routes.length * sizes.length,
      "layouts",
      issues.length,
      "with issues",
      JSON.stringify(issues.slice(0, 4)),
    );
    fs.writeFileSync(output + browser + ".json", JSON.stringify(issues));
    for (const [route, id] of anchors)
      assert(targets[route].includes(id), route + "#" + id);
    assert.deepEqual(issues, []);
    await p.goto(base);
    assert.equal(await p.locator("#motion").isVisible(), false);
    for (const size of ["320x568", "844x390", "1440x900"]) {
      const [width, height] = size.split("x").map(Number);
      await p.setViewportSize({ width, height });
      await p.locator("[data-open=menu]").click();
      await p.keyboard.press("Escape");
      await p.waitForSelector("#menu", { state: "hidden" });
      await p.locator("[data-open=menu]").click();
      await p.locator('#menu a[href="#achievements"]').click();
      await p.waitForURL("**/#achievements");
      assert((await p.locator("#achievements").boundingBox()).y < height);
      if (width > 1000) await p.locator('.desktop [href="#work"]').click();
      else await p.locator(".hero-btn").click();
      await p.waitForURL("**/#work");
      for (const [i, n] of [6, 5, 4, 2, 1, 5].entries()) {
        await p.locator('[data-filter="' + i + '"]').click();
        assert.equal(await p.locator(".project:visible").count(), n);
      }
      await p.locator('[data-filter="0"]').click();
      for (const btn of await p.locator(".project [data-open]").all()) {
        await btn.focus();
        await p.keyboard.press("Enter");
        const d = p.locator("dialog[open]");
        await d.waitFor();
        assert(
          await d.evaluate(
            (el) =>
              el.clientWidth >= el.scrollWidth - 1 &&
              el.getBoundingClientRect().height <= innerHeight &&
              el.contains(document.activeElement),
          ),
        );
        if (
          browser === "chromium" &&
          width === 320 &&
          (await d.getAttribute("id")) === "detail-healixai"
        )
          await p.screenshot({ path: output + "dialog.jpg" });
        await p.keyboard.press("Tab");
        await p.keyboard.press("Escape");
        await d.waitFor({ state: "hidden" });
        assert(await btn.evaluate((el) => el === document.activeElement));
      }
    }
    console.log(browser, "filters, dialogs and menu PASS");
    for (const sel of [
      ".satellites button",
      ".hero-btn",
      "footer .reddit",
      "#contact .reddit",
      "aside .reddit",
    ]) {
      let el = p.locator(sel).first();
      if (sel.includes("reddit")) {
        assert.equal(
          await el.getAttribute("href"),
          "https://www.reddit.com/user/Own_Replacement_7234/",
        );
        assert.equal(await el.getAttribute("title"), "Reddit");
        assert(
          await el.evaluate(
            (el) => el.querySelector("use").getBBox().width > 0,
          ),
        );
        await el.hover();
        assert.equal(
          await el.evaluate((el) => getComputedStyle(el).color),
          "rgb(255, 69, 0)",
        );
      } else if (sel.includes("button")) {
        await el.click();
        await p.locator("dialog[open] [data-close]").click();
      }
    }
    await p.setViewportSize({ width: 390, height: 844 });
    const form = p.locator("form");
    const submit = form.locator("button");
    await submit.click();
    assert(await form.evaluate((f) => !f.checkValidity()));
    await form.locator("[name=name]").fill("Test Visitor");
    assert(
      await form.evaluate((f) => f.elements.namedItem("name").checkValidity()),
    );
    await form.locator("[name=email]").fill("invalid-email");
    await form.locator("textarea").fill("Testing");
    await submit.click();
    assert(await form.evaluate((f) => f.elements.email.validity.typeMismatch));
    await form.locator("[name=email]").fill("qa@example.com");
    await form.locator("textarea").fill("  ");
    await submit.click();
    assert(await form.evaluate((f) => f.elements.message.validity.customError));
    await form.locator("textarea").fill("Testing & draft");
    await form.evaluate((f) => f.setAttribute("action", "#test"));
    await submit.click();
    await p.waitForFunction(() =>
      location.hash.includes("Testing%20%26%20draft"),
    );
    console.log(browser, "socials, forms PASS", Array.from(errors));
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.goto(base);
    await p.locator("#motion").click();
    assert(await p.locator("html.paused").count());
    await p.locator("#motion").click();
    await p.locator(".hero-btn").click();
    await p.waitForTimeout(1200);
    assert(Math.abs((await p.locator("#work").boundingBox()).y) < 130);
    console.log(browser, "motion PASS", Array.from(errors));
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(base + "/projects.html");
    await p.locator(".intro .btn").click();
    await p.waitForURL("**/projects.html#portfolio");
    const caseIds = await p
      .locator('dialog[id^="detail-"] a[href$=".html"]')
      .evaluateAll((els) => els.map((a) => a.closest("dialog").id));
    assert.equal(caseIds.length, routes.length - 2);
    for (const id of caseIds) {
      await p.locator('.project [data-open="' + id + '"]').click();
      await p.locator('dialog[open] a[href$=".html"]').click();
      await p.waitForURL("**/projects/*-case-study.html");
      await p.locator('a[href="/projects.html#portfolio"].btn').click();
      await p.waitForURL("**/projects.html#portfolio");
    }
    assert.deepEqual([...errors], []);
    console.log(browser, "case studies PASS");
  } finally {
    await b.close();
  }
}
(async () => {
  for (const browser of process.argv.length > 2
    ? process.argv.slice(2)
    : ["chromium", "firefox", "webkit"])
    try {
      await check(browser);
    } catch (e) {
      console.error(browser, e.stack);
      process.exitCode = 1;
    }
})();
