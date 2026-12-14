import { mkdir, readFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright-core";
import { PNG } from "pngjs";
import { preview } from "vite";

const engine = process.env.BROWSER_ENGINE || "chromium";
const buildDir = process.env.STORYBOOK_DIR || "storybook-static";
const output =
  engine === "chromium" ? "output/playwright" : "output/playwright/" + engine;
await mkdir(output, { recursive: true });
const index = JSON.parse(await readFile(buildDir + "/index.json", "utf8"));
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === "story",
);
const server = await preview({
  configFile: false,
  build: { outDir: buildDir },
  preview: { host: "127.0.0.1", port: 6189 },
});
const url = server.resolvedUrls.local[0];
const browser =
  engine === "chromium"
    ? await chromium.launch(
        process.env.BROWSER_CHANNEL
          ? { channel: process.env.BROWSER_CHANNEL }
          : {},
      )
    : await { firefox, webkit }[engine].launch();
const jobs = [];
const failures = [];
const full = process.argv.includes("--full");
const reference = process.argv.includes("--reference");
const interactions = {
  "components-menu--context": ["Shift+F10", "[role=menu]"],
  "components-command--command-palette-dialog": ["Enter", "[role=dialog]"],
  "components-colorpicker--popover": ["Enter", ".react-colorful"],
  "components-colorpicker--with-alpha": ["Enter", ".react-colorful"],
  "components-calendar--single": ["Enter", ".rdp-day_button"],
  "components-calendar--range": ["Enter", ".rdp-day_button"],
  "components-calendar--expanded": ["Enter", "[role=dialog]"],
  "primitives-forms-slider--default": ["ArrowRight", '[aria-valuenow="66"]'],
  "primitives-forms-radiogroup--default": [
    "ArrowDown",
    "[role=radio][aria-checked=true]:focus",
  ],
  "primitives-select--default": ["Space", "[role=listbox]"],
  "components-menu--default": ["Enter", "[role=menu]"],
  "primitives-overlays-popover--default": [
    "Space",
    "[data-slot=popover-content]",
  ],
  "components-overlay--alert": ["Enter", "[role=alertdialog]"],
  "components-overlay--dialog-with-select": ["Enter", "[role=dialog]"],
  "primitives-tooltip--default": [null, "[role=tooltip]"],
  "primitives-toast--default": ["Enter", "[data-slot=toast]"],
  "primitives-display-collapsible--default": [
    "Space",
    "[data-slot=collapsible-content]",
  ],
  "primitives-tabs--default": [
    "ArrowRight",
    "[role=tab]:nth-child(2)[aria-selected=true]",
  ],
  "primitives-forms-switch--default": [
    "Space",
    "[role=switch][aria-checked=false]",
  ],
  "primitives-forms-checkbox--default": [
    "Space",
    "[role=checkbox][aria-checked=false]:focus",
  ],
};
for (const { id } of stories) {
  if (id.startsWith("components-overlay--sheet-"))
    interactions[id] = ["Enter", "[role=dialog]"];
  if (
    process.env.STORY_FILTER &&
    !new RegExp(process.env.STORY_FILTER).test(id)
  )
    continue;
  for (const [width, height] of full
    ? [
        [375, 812],
        [768, 1024],
        [1440, 900],
      ]
    : [[375, 812]]) {
    for (const theme of ["light", "dark"]) {
      for (const palette of full
        ? ["neutral", "onix", "custom"]
        : ["neutral"]) {
        jobs.push({ id, width, height, theme, palette });
      }
    }
  }
}

async function audit(page, name) {
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const results = await page.evaluate(async () => {
    const auditPage = () =>
      window.axe.run(document.body, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
    let report;
    for (let attempt = 0; ; attempt++) {
      try {
        report = await auditPage();
        break;
      } catch (error) {
        if (attempt === 4 || !String(error).includes("Axe is already running"))
          throw error;
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }
    return report.violations.map((rule) => [
      rule.id,
      rule.nodes[0].target,
      rule.nodes[0].failureSummary,
    ]);
  });
  if (results.length) failures.push([name, results]);
}

async function check(page, { id, width, height, theme, palette }) {
  const name = [id, width, theme, palette].join("_");
  const path = (state = "") =>
    process.argv.includes("--no-save") ? undefined : output + "/" + name + state + ".png";
  const route =
    "iframe.html?id=" +
    id +
    "&viewMode=story&globals=theme:" +
    theme +
    ";palette:" +
    palette;
  await page.setViewportSize({ width, height });
  await page.mouse.move(width - 1, height - 1);
  async function load(base, storyRoute = route) {
    await page.goto(base + storyRoute, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    await page.waitForSelector("#storybook-root > *", {
      state: "attached",
      timeout: 30000,
    });
    await page.waitForFunction(
      ([t, p]) =>
        document.documentElement.dataset.theme === t &&
        document.documentElement.dataset.palette === p,
      [theme, palette],
    );
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(id === "components-navigation--playground" ? 450 : 120);
  }
  await load(url);
  const error = await page
    .locator("#error-message")
    .first()
    .textContent({ timeout: 200 })
    .catch(() => "");
  if (
    error?.trim() &&
    (await page.locator("#error-message").first().isVisible())
  )
    throw new Error(error);
  if (
    id === "primitives-forms-slider--vertical" &&
    (await page
      .locator("[data-slot=slider-track]")
      .evaluate((el) => el.clientHeight < 120))
  )
    failures.push([name, "Vertical track is too short"]);
  const collapsed = await page
    .locator(".ui-workbench")
    .evaluateAll((nodes) =>
      nodes
        .filter(
          (el) =>
            el.clientWidth < Math.min(240, el.parentElement.clientWidth - 32),
        )
        .map((el) => [el.className, el.clientWidth]),
    );
  if (collapsed.length) failures.push([name, "Collapsed workspace", collapsed]);
  const outlined = await page
    .locator('.ui-toggle, [data-slot="slider-thumb"]')
    .evaluateAll((controls) =>
      controls
        .filter((control) => getComputedStyle(control).borderTopWidth !== "0px")
        .map((control) => control.dataset.slot),
    );
  if (outlined.length)
    failures.push([name, "Unexpected control border", outlined]);
  const shot = await page.screenshot({ path: path(), fullPage: true });
  if (
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  )
    failures.push([name, "horizontal overflow"]);
  if (id === "components-navigation--playground") {
    const shell = await page
      .locator("nav > div")
      .first()
      .evaluate((el) => {
        const css = getComputedStyle(el);
        return (
          css.backgroundColor !== "rgba(0, 0, 0, 0)" &&
          css.boxShadow !== "none" &&
          parseFloat(css.borderRadius) >= el.offsetHeight / 2 &&
          css.borderTopWidth !== "0px"
        );
      });
    if (!shell) failures.push([name, "Missing NavPanel capsule"]);
  }
  if (
    reference &&
    id === "components-navigation--playground" &&
    palette === "neutral"
  ) {
    const published = "https://zubrium.github.io/ui/";
    const publishedRoute =
      "iframe.html?id=components-navpanel--playground&viewMode=story&globals=theme:" +
      theme +
      ";palette=" +
      palette;
    try {
      await load(published, publishedRoute);
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
      await load(published, publishedRoute);
    }
    const before = PNG.sync.read(
      await page.screenshot({ path: path("-reference"), fullPage: true }),
    );
    const after = PNG.sync.read(shot);
    if (
      before.width !== after.width ||
      before.height !== after.height ||
      before.data.some((value, i) => Math.abs(value - after.data[i]) > 1)
    )
      failures.push([name, "NavPanel changed"]);
    return;
  }
  if (width === 375) await audit(page, name);
  if (id === "foundations-material-studio--editor") {
    const sample = page.locator(".ms-samples");
    await page.getByLabel("Плотность").selectOption("spacious");
    await page.getByLabel("Яркость блика").press("Home");
    await page.getByLabel("Направление света").press("End");
    await page.getByLabel("Тонировка").press("End");
    await page.getByRole("button", { name: "Тёмный образец" }).click();
    await page.waitForTimeout(100);
    const control = await sample
      .locator("[data-slot=button]")
      .first()
      .evaluate((element) => {
        const css = getComputedStyle(element);
        return [
          css.height,
          css.colorScheme,
          css.getPropertyValue("--glint-strength"),
          css.getPropertyValue("--light-angle"),
        ];
      });
    if (control.join() !== "48px,dark,0,360deg")
      failures.push([name, "Unexpected studio values", control]);
    const download = page.waitForEvent("download");
    await page.getByText("Скачать CSS").click();
    const file = await download;
    const css = await readFile(await file.path(), "utf8");
    if (!css.includes("--glint-strength: 0;") || !css.includes(".alternate"))
      failures.push([name, "Incomplete CSS export"]);
    await page.getByText("Сравнить", { exact: true }).click();
    await page.waitForTimeout(500);
    const finishes = await page
      .locator(".ms-compare .ms-samples")
      .evaluateAll((samples) =>
        samples.map((row) =>
          Array.from(
            row.querySelectorAll(
              "a[aria-current=page], [data-slot=tabs-indicator]",
            ),
            (element) => {
              const { backgroundColor, color, boxShadow, borderTopWidth } =
                getComputedStyle(element);
              return [
                backgroundColor,
                element.matches("[data-slot=tabs-indicator]")
                  ? getComputedStyle(
                      element.parentElement.querySelector(
                        "[role=tab][aria-selected=true]",
                      ),
                    ).color
                  : color,
                boxShadow,
                borderTopWidth,
              ];
            },
          ),
        ),
      );
    for (const pair of finishes) {
      if (
        pair.length !== 2 ||
        pair[0].join() !== pair[1].join() ||
        !pair[0][2].includes("inset") ||
        pair[0][3] !== "0px"
      ) {
        failures.push([name, "Inconsistent NavPanel and tab material", pair]);
      }
    }
    if (finishes.length !== 3 || finishes[0][0]?.[0] === finishes[1][0]?.[0])
      failures.push([name, "Missing tint"]);
    await page.screenshot({ path: path("-compare"), fullPage: true });
    await page.getByText("Применить").last().click();
    await sample.locator("[data-slot=select-trigger]").click();
    const matte = await page
      .getByRole("listbox")
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--matte").trim(),
      );
    if (matte !== "0.98")
      failures.push([name, "Material was lost in portal", matte]);
    await page.keyboard.press("Escape");
  }
  if (id === "primitives-button--variants") {
    for (const button of await page.getByRole("button").all()) {
      const variant = await button.getAttribute("data-variant");
      await button.hover();
      await page.screenshot({ path: path("-hover-" + variant) });
      await page.mouse.down();
      await page.screenshot({ path: path("-pressed-" + variant) });
      await page.mouse.up();
    }
  }
  if (
    interactions[id] &&
    width === 375 &&
    theme === "light" &&
    palette === "neutral"
  ) {
    const [key, selector] = interactions[id];
    if (id === "primitives-forms-checkbox--default")
      await page.locator("#frontend").focus();
    else if (id === "components-overlay--dialog-with-select")
      await page.locator('[data-slot="dialog-trigger"]').focus();
    else if (id === "components-calendar--expanded")
      await page.getByRole("button", { name: "На весь экран" }).focus();
    else await page.keyboard.press("Tab");
    if (id === "primitives-forms-radiogroup--default")
      await page.locator("[role=radio][aria-checked=true]").waitFor();
    if (key) await page.keyboard.press(key);
    if (id === "primitives-tabs--default") await page.keyboard.press("Enter");
    if (id === "primitives-forms-radiogroup--default") {
      const current = await page
        .getByRole("radio")
        .nth(2)
        .getAttribute("aria-checked");
      if (current !== "true")
        throw new Error("ArrowDown did not select the next option");
    }
    await page.locator(selector).first().waitFor({ state: "visible" });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path("-keyboard"), fullPage: true });
    if (width === 375) await audit(page, name + "-keyboard");
    await page.keyboard.press("Escape");
  }
}

const total = jobs.length;
try {
  await Promise.all(
    Array.from({ length: engine === "chromium" ? 5 : 2 }, async () => {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      page.setDefaultTimeout(5000);
      while (jobs.length) {
        const job = jobs.shift();
        try {
          await check(page, job);
        } catch (error) {
          failures.push([job, error.message]);
        }
      }
    }),
  );
} finally {
  await browser.close();
  await server.close();
}
console.log({ total, failures: failures.length });
for (const failure of failures) console.error(JSON.stringify(failure));
if (failures.length) process.exitCode = 1;
