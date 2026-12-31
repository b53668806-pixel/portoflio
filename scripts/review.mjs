import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
async function run(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(10000);
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      console.log(width, m.text().slice(0, 500));
  });
  page.on("pageerror", (e) => console.log(width, e.message));
  await page.goto("http://localhost:5173/");
  await page.waitForSelector("#load", { state: "detached" });
  await page.waitForTimeout(850);
  async function snap(id) {
    await page.waitForTimeout(520);
    const buf = await page.screenshot({
      path: "output/playwright/" + id + width + ".png",
    });
    await sharp(buf)
      .resize(Math.min(width, 600))
      .png()
      .toFile("output/" + id + width + ".png");
  }

  for (const id of ["about", "work", "contacts", "archive"]) {
    if (!(await page.locator("nav").isVisible()))
      await page.locator(".menu").click();
    await page
      .locator('header a[href="#' + id + '"]:visible')
      .first()
      .click();
    await page.waitForSelector(id === "contacts" ? "#contacts" : "#" + id);
    await page.waitForTimeout(1400);
    await snap(id);
    if (id === "work" && width === 1440) {
      await page.mouse.move(730, 420);
      await page.waitForTimeout(400);
      await page.mouse.click(730, 420);
      await page.waitForTimeout(950);
      console.log(page.url());
      await snap("project");
      if (await page.locator(".back").count()) {
        await page.locator(".back").click();
        await page.waitForTimeout(1200);
        console.log(
          "return",
          await page.evaluate(() => [
            scrollY,
            document.querySelector("#work").offsetTop,
          ]),
        );
      }
    }
  }
  console.log(
    width,
    await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.querySelectorAll("#archive article").length,
    ]),
  );
  await page.locator(".expand").click();
  console.log("expanded", await page.locator("#archive article").count());
  await page.getByPlaceholder("Search projects").fill("ride");
  await page.getByLabel("Grid", { exact: true }).click();
  console.log("filter", await page.locator(".grid article").count());
  await page.close();
}
try {
  for (const size of [
    [1440, 900],
    [390, 844],
    [820, 1180],
  ])
    await run(...size);
} finally {
  await browser.close();
}
