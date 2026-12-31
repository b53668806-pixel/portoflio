import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
page.setDefaultTimeout(6000);
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type()))
    console.log(m.text().slice(0, 500));
});
page.on("pageerror", (e) => console.log(e.message));
async function shot(name) {
  await page.waitForTimeout(850);
  await sharp(await page.screenshot())
    .resize(640)
    .png()
    .toFile("output/" + name + ".png");
}
try {
  await page.goto("http://localhost:5173/");
  await page.waitForSelector("#load", { state: "detached" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".menu").click();
  await shot("menu");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.locator(".language button").first().click();
  await page.getByText("RU", { exact: true }).click();
  await page.locator("nav a").nth(2).click();
  await page.waitForTimeout(1750);
  await shot("nav");
  await page.locator(".steps button").nth(1).click();
  await page.waitForTimeout(1400);
  await shot("slide");
  await page.locator("nav a").last().click();
  await page.waitForTimeout(1500);
  await shot("footerRU");
  await page.evaluate(() => scrollTo(0, 450));
  await shot("mid");
  await page.evaluate(() => scrollTo(0, 710));
  await shot("mid2");
  await page.goto("http://localhost:5173/no-such-page");
  await shot("missing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const ctx = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type.includes("webgl") ? null : ctx.call(this, type, ...rest);
    };
  });
  await page.goto("http://localhost:5173/");
  await shot("fallback2");
  await page.goto("http://localhost:5173/work");
  console.log("reduced", await page.locator(".track").boundingBox());
} finally {
  await browser.close();
}
