/**
 * Chụp màn hình các trang chính ở 3 kích thước (mobile / tablet / PC) để rà soát UI.
 * Cần server đang chạy (mặc định http://localhost:3100):
 *   npm run build && npm run start -- -p 3100
 *   npm run ui:shots -- [baseUrl] [outDir] [--only=mobile,desktop] [--pages=home,workout-set]
 * Ảnh lưu ở `.ui-shots/<viewport>/<trang>.png` (đã gitignore).
 */
import { chromium, devices, type Browser, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flag = (name: string) =>
  args
    .find((a) => a.startsWith(`--${name}=`))
    ?.split("=")[1]
    ?.split(",");

const baseUrl = positional[0] ?? "http://localhost:3100";
const outDir = positional[1] ?? ".ui-shots";

const viewports = {
  mobile: { ...devices["Pixel 7"] },
  tablet: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
} as const;
type ViewportName = keyof typeof viewports;

const onlyViewports = (flag("only") as ViewportName[] | undefined) ?? [
  "mobile",
  "tablet",
  "desktop",
];
const onlyPages = flag("pages");

async function shot(page: Page, dir: string, name: string) {
  if (onlyPages && !onlyPages.includes(name)) return;
  await page.waitForLoadState("networkidle");
  // Chờ live query của IndexedDB render xong.
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: true });
  console.log(`  ✓ ${name}`);
}

async function run(browser: Browser, name: ViewportName) {
  const dir = path.join(outDir, name);
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ ...viewports[name], baseURL: baseUrl });
  const page = await context.newPage();
  console.log(name);

  // Người dùng mới.
  await page.goto("/welcome");
  await shot(page, dir, "welcome-1");
  await page.getByRole("button", { name: "Bỏ qua" }).click();
  await shot(page, dir, "welcome-2");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Bỏ qua" }).click();
  await page.waitForURL(/\/$/);
  await shot(page, dir, "home");

  await page.goto("/history");
  await shot(page, dir, "history-empty");

  // Buổi tập.
  await page.goto("/");
  await page
    .getByRole("button", { name: /Bắt đầu/ })
    .first()
    .click();
  await page.waitForURL(/\/workout$/);
  await shot(page, dir, "workout-set");
  await page.getByRole("button", { name: /^Xong — \d+ lần$/ }).click();
  await page.getByRole("heading", { name: "Nghỉ" }).waitFor();
  await shot(page, dir, "workout-rest");
  await page.goto("/");
  await shot(page, dir, "home-active");
  await page.goto("/workout");
  await page.getByRole("button", { name: "Bỏ qua nghỉ" }).click();
  await page.getByRole("button", { name: "Kết thúc buổi" }).click();
  await shot(page, dir, "workout-finish-dialog");
  await page.getByRole("button", { name: "Kết thúc", exact: true }).click();
  await page.getByRole("heading", { name: "Hoàn thành buổi tập!" }).waitFor();
  await shot(page, dir, "workout-summary");

  // Các trang còn lại.
  for (const [route, file] of [
    ["/", "home-after"],
    ["/program", "program"],
    ["/program/phase/foundation", "phase"],
    ["/exercises", "exercises"],
    ["/exercises/push-up", "exercise-detail"],
    ["/history", "history"],
    ["/settings", "settings"],
    ["/about", "about"],
  ] as const) {
    await page.goto(route);
    await shot(page, dir, file);
  }

  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const name of onlyViewports) await run(browser, name);
  } finally {
    await browser.close();
  }
  console.log(`Ảnh lưu ở ${path.resolve(outDir)}`);
})();
