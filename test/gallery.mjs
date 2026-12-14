import { readFile } from "node:fs/promises";
import { preview } from "vite";
import { chromium } from "playwright-core";
const server = await preview({
  configFile: false,
  build: { outDir: "storybook-static" },
  preview: { host: "127.0.0.1", port: 6194 },
});
const entries = Object.values(
  JSON.parse(await readFile("storybook-static/index.json", "utf8")).entries,
);
const browser = await chromium.launch(
  process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {},
);
const page = await browser.newPage({
  viewport: { width: 320, height: 780 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(5000);
const errors = [];
let current = "";
page.on("pageerror", (e) => errors.push([current, e.message.slice(0, 160)]));
async function open(id, selector, extra = "", docs = false) {
  current = id + extra;
  try {
    await page.goto(
      server.resolvedUrls.local[0] +
        "iframe.html?id=" +
        id +
        "&viewMode=" +
        (docs ? "docs" : "story") +
        extra,
    );
    await page.locator(selector).first().waitFor({ state: "visible" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    if (
      !docs &&
      (await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ))
    )
      errors.push([current, "overflow"]);
  } catch (e) {
    errors.push([current, String(e).slice(0, 150)]);
  }
}
try {
  const { chartTypes } = await import("../dist/components/chart.js");
  for (const kind of chartTypes) {
    const selector =
      kind === "heatmap" ? "figure table" : "figure .recharts-surface";
    await open(
      "components-chart--explorer",
      selector,
      "&args=kind:" + kind,
    );
  }
  const docs = entries.filter(
    (e) => e.type === "docs" && e.id.endsWith("-guide--docs"),
  );
  for (const { id } of docs) await open(id, "#storybook-docs h1", "", true);
  const stories = entries.filter(
    (e) =>
      e.type === "story" &&
      /components-(canvas|chart|calendar|command|editor|files|imageeditor|media|menu|navigation|overlay|table)|layouts-collection/.test(e.id),
  );
  for (const { id } of stories) await open(id, "#storybook-root > *");
  console.log({
    charts: chartTypes.length,
    docs: docs.length,
    stories: stories.length,
    errors,
  });
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
