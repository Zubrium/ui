import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright-core";
import { preview } from "vite";

const server = await preview({
  configFile: false,
  build: { outDir: "storybook-static" },
  preview: { host: "127.0.0.1", port: 6197 },
});
try {
  for (const engine of process.argv.includes("--all") ? [chromium, firefox, webkit] : [chromium]) {
    const browser = await engine.launch();
    try {
      for (const deviceScaleFactor of [1, 2]) {
        const page = await browser.newPage({
          deviceScaleFactor,
          viewport: { width: 375, height: 812 },
        });
        await page.goto(
          server.resolvedUrls.local[0] +
            "iframe.html?id=components-media--art-direction&viewMode=story",
        );
        const img = page.locator("picture:has(source) img");
        await img.waitFor({ timeout: 8000 });
        for (const width of [375, 812, 1440, 375]) {
          await page.setViewportSize({
            width,
            height: width === 375 ? 812 : 700,
          });
          const ratio = width === 375 ? 0.8 : 16 / 9;
          await page.waitForFunction(
            (expected) => {
              const i = document.querySelector("picture img");
              return (
                !!i?.currentSrc &&
                i.complete &&
                Math.abs(i.naturalWidth / i.naturalHeight - expected) < 0.02
              );
            },
            ratio,
            { timeout: 5000 },
          );
          const box = await img.boundingBox();
          assert.ok(Math.abs(box.width / box.height - ratio) < 0.02);
          console.log(
            engine.name(),
            deviceScaleFactor,
            width,
            await img.evaluate((i) => i.currentSrc.slice(0, 90)),
          );
        }
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
