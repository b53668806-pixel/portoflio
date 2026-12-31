import { collect } from "../api/repos.js";
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
const file = "public/projects.json";
const previous = JSON.parse(fs.readFileSync(file));
const data = await collect(previous);
fs.mkdirSync("public/previews", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
const queue = data.filter((x) => x.live);
async function worker() {
  while (queue.length) {
    const p = queue.pop(),
      page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        serviceWorkers: "block",
      });
    try {
      await page.route("**/*", (route) => {
        const u = new URL(route.request().url());
        return u.protocol === "https:" &&
          /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) &&
          !u.hostname.endsWith(".local")
          ? route.continue()
          : route.abort();
      });
      const r = await page.goto(p.live, {
        waitUntil: "domcontentloaded",
        timeout: 20000,
      });
      if (!r.ok() || page.url().includes("vercel.com/login"))
        throw Error(r.status());
      await page
        .waitForLoadState("networkidle", { timeout: 7000 })
        .catch(() => {});
      await page.waitForTimeout(2000);
      const img = await page.screenshot({
        animations: "disabled",
        timeout: 10000,
      });
      const path = "/previews/" + p.name + ".webp";
      await sharp(img)
        .webp({ quality: 86 })
        .toFile("public" + path);
      p.preview = path;
      console.log(p.name, await page.title());
    } catch (e) {
      const old = previous.find((x) => x.name === p.name && p.live === x.live);
      if (old?.preview && e.name === "TimeoutError") p.preview = old.preview;
      console.log(p.name, e.message.slice(0, 120));
    } finally {
      await page.close();
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
await browser.close();
fs.writeFileSync(file, JSON.stringify(data));
