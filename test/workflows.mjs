import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({
  configFile: false,
  build: { outDir: process.env.STORYBOOK_DIR || "storybook-static" },
  preview: { host: "127.0.0.1", port: 6193 },
});
const browser = await chromium.launch({
  ...(process.env.BROWSER_CHANNEL
    ? { channel: process.env.BROWSER_CHANNEL }
    : {}),
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
const page = await browser.newPage({ viewport: { width: 980, height: 850 } });
page.setDefaultTimeout(7500);
const errors = [];
page.on("pageerror", (err) => errors.push(err.message));
async function check(id, run) {
  try {
    await page.goto(
      server.resolvedUrls.local[0] + "iframe.html?viewMode=story&id=" + id,
    );
    await page
      .locator("#storybook-root > *")
      .first()
      .waitFor({ state: "attached" });
    await run();
    console.log("passed", id);
  } catch (e) {
    errors.push([
      id,
      String(e).slice(0, 420),
      await page
        .locator("body")
        .innerText()
        .then((x) => x.slice(0, 220)),
    ]);
  }
}
const button = (name) => page.getByRole("button", { name, exact: true });
const click = (name) => button(name).click();
try {
  await check("components-imageeditor--edit", async () => {
    const brightness = page.getByRole("slider", { name: /Яркость/ });
    await brightness.press("ArrowRight");
    assert.equal(await brightness.inputValue(), "101");
    assert.ok(await brightness.evaluate((el) => el === document.activeElement));
    await click("Отменить");
    assert.equal(await brightness.inputValue(), "100");
  });
  await check("components-editor--blocks", async () => {
    await page.getByRole("textbox").focus();
    await page.keyboard.press("Shift+ArrowRight");
    await button("Ссылка").first().click();
    const address = page.getByLabel("Адрес ссылки");
    await address.fill("https://example.org/");
    await address.press("Enter");
    await page.locator('.tiptap a[href="https://example.org/"]').waitFor();
  });
  await check("components-editor--illustration", async () => {
    await click("Обработать");
    await click("Повернуть");
    await click("Отменить");
    await click("Сохранить");
    const canvas = page.locator('svg[aria-label="Пометки"]');
    await canvas.waitFor();
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + 80, box.y + 55);
    await page.mouse.down();
    await page.mouse.move(box.x + 130, box.y + 100, { steps: 10 });
    await page.mouse.up();
    await click("PNG");
    await page.getByRole("textbox").waitFor();
    const offline = page.getByLabel("Имитировать отказ хранилища");
    await offline.check();
    await click("Сохранить");
    await page.getByText(/Нет соединения/).waitFor();
    await offline.uncheck();
    await click("Сохранить");
    await page.getByText("5 · Просмотр").waitFor();
    await click("Начать заново");
    await click("Открыть сохранённую версию");
    await page.getByText("5 · Просмотр").waitFor();
    await page.locator(".tiptap img").evaluate((img) => img.decode());
  });
  await check("components-files--queue", async () => {
    await page
      .locator("input[type=file]")
      .setInputFiles("src/stories/fixtures/tone.mp3");
    await click("Пауза");
    await click("Продолжить");
    await page.getByText("Готов", { exact: true }).waitFor();
  });
  await check("components-files--playback", async () => {
    await page.getByLabel("Режим").selectOption("audio");
    await click("Подключить");
    await click("Начать запись");
    await page.waitForTimeout(1000);
    await click("Остановить");
    await click("Добавить");
    await page.getByText("Готов", { exact: true }).waitFor();
    await click("Старт");
    await page.waitForFunction(
      () => document.querySelector("audio")?.currentTime > 0,
    );
  });
  await check("components-command--commands", async () => {
    const grid = button("Сетка");
    await grid.waitFor();
    await grid.press("Alt+g");
    await page.getByRole("button", { name: "Сетка", pressed: true }).waitFor();
    await grid.press("ControlOrMeta+k");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
  });
  await check("components-calendar--expanded", async () => {
    await click("На весь экран");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(
      await button("На весь экран").evaluate(
        (el) => el === document.activeElement,
      ),
      true,
    );
  });
  await check("components-calendar--schedule", async () => {
    await click("Новое событие");
    await page.getByLabel("Название").fill("Review");
    await click("Сохранить");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  });
  await check("layouts-collection--slides", async () => {
    const activeSlide = page.locator('button[aria-pressed="true"]');
    const currentLabel = await activeSlide.getAttribute("aria-label");
    const current = Number(currentLabel?.match(/\d+/)?.[0] ?? 1);
    const nextButton = page.getByRole("button", { name: "Далее" });
    if (current >= 4) {
      assert.equal(await nextButton.isDisabled(), true);
      return;
    }
    await nextButton.click();
    const expected = current + 1;
    await page.getByRole("button", { name: `Слайд ${expected}`, pressed: true }).waitFor();
  });
  await check("components-media--animation", async () => {
    await click("Старт");
    await page.waitForFunction(
      () => Number(document.querySelector("input[type=range]")?.value) > 0,
    );
    await click("Пауза");
  });
  await check("components-canvas--signature", async () => {
    await click("PNG");
    await page.getByText("Добавьте подпись").waitFor();
  });
} finally {
  await browser.close();
  await server.close();
}
if (errors.length) {
  console.error(errors);
  process.exitCode = 1;
}
