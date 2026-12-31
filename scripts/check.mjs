import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("output/playwright", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    console.log(m.text().slice(0, 900));
});
page.on("pageerror", (e) => console.log(e.message));
await page.goto("http://localhost:5173/", { waitUntil: "domcontentloaded" });
await page.waitForSelector("h1", { timeout: 18000 });
await page.waitForTimeout(1800);
for (const [w, h] of [
  [1440, 900],
  [390, 844],
  [820, 1180],
]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(650);
  const shot = await page.screenshot({
    path: "output/playwright/home" + w + ".png",
  });
  await sharp(shot)
    .resize(Math.min(w, 900))
    .png()
    .toFile("output/home" + w + ".png");
}
await browser.close();
