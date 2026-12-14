import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { preview } from "vite";

const outDir = process.env.STORYBOOK_DIR || "storybook-static";
for (const font of ["onest", "jetbrains-mono", "geist"]) {
  const license = await readFile(
    "node_modules/@fontsource-variable/" + font + "/LICENSE",
    "utf8",
  );
  for (const dir of [".", outDir]) {
    assert.equal(
      await readFile(dir + "/licenses/fonts/" + font + ".txt", "utf8"),
      license,
    );
  }
}

const server = await preview({
  configFile: false,
  build: { outDir },
  preview: { host: "127.0.0.1", port: 6198 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  for (const [density, size] of [
    ["compact", 14],
    ["comfortable", 15],
    ["spacious", 16],
  ]) {
    await page.goto(
      server.resolvedUrls.local[0] +
        "iframe.html?id=primitives-button--default&viewMode=story&globals=density:" +
        density,
    );
    const button = page.locator('#storybook-root [data-slot="button"]').first();
    await button.waitFor();
    await page.waitForFunction(
      (d) => document.documentElement.dataset.density === d,
      density,
    );
    const metrics = await button.evaluate((el) => {
      const css = getComputedStyle(el);
      return [css.fontSize, css.fontWeight];
    });
    assert.deepEqual(metrics, [size + "px", "550"]);
    console.log(density, metrics);
  }
  await page.evaluate(async () => {
    for (const tag of ["span", "code"])
      for (const [lang, text] of [
        ["ru", "Ёжик"],
        ["en", "Inbox"],
      ]) {
        const el = document.createElement(tag);
        el.id = tag + lang;
        el.textContent = text;
        document.body.append(el);
      }
    document.body.getBoundingClientRect();
    await document.fonts.ready;
  });
  const { root } = await cdp.send("DOM.getDocument");
  for (const [tag, family] of [
    ["span", "Onest"],
    ["code", "JetBrains Mono"],
  ])
    for (const lang of ["ru", "en"]) {
      const { nodeId } = await cdp.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector: "#" + tag + lang,
      });
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", {
        nodeId,
      });
      assert.deepEqual(
        fonts.map((f) => [f.familyName, f.isCustomFont]),
        [[family, true]],
      );
      console.log(lang, family);
    }
} finally {
  await browser.close();
  await server.close();
}
