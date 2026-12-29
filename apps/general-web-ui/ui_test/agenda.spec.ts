import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-04-01T12:00:00+09:00"));
  await page.goto("/");
});

test("explicit empty dates show guidance and a repeated search resets the agenda", async ({
  page,
}) => {
  const first = page.getByRole("button", { name: "2026年4月1日（水） 3件" });
  const empty = page.getByRole("button", { name: "2026年4月4日（土） 0件" });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await empty.click();
  const notice = page.getByText("この日の条件に一致するイベントはありません。");
  await expect(notice).toBeVisible();
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const offset = () => list.evaluate((el) => el.scrollTop);
  const before = await offset();
  await empty.click();
  expect(await offset()).toBe(before);
  await page.getByRole("button", { name: "検索", exact: true }).click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(notice).toHaveCount(0);
});

test("the compact header returns to search without moving the selected day", async ({
  page,
}) => {
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const second = page.getByRole("button", { name: "2026年4月2日（木） 4件" });
  await expect(second).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(list).toHaveCSS("overflow-y", "auto");
  const heading = list.getByRole("heading", { name: /4月2日/ });
  const distance =
    (await heading.boundingBox())!.y - (await list.boundingBox())!.y;
  await list.evaluate((el, delta) => {
    el.scrollTop += delta + 10;
  }, distance);
  await expect(second).toHaveAttribute("aria-pressed", "true");
  const offset = await list.evaluate((el) => el.scrollTop);
  await page.getByRole("button", { name: /ページ上部へ戻る/ }).click();
  await expect(list).toHaveCSS("overflow-y", "hidden");
  expect(await list.evaluate((el) => el.scrollTop)).toBe(offset);
  await expect(second).toHaveAttribute("aria-pressed", "true");
});

test("extends both ways without moving the page and returns to today", async ({
  page,
}) => {
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const strip = page.getByRole("group", {
    name: "日付を選択（左右にスクロール）",
  });
  const dates = strip.getByRole("button");
  await expect(page.getByRole("button", { name: /4月2日/ })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(list).toHaveCSS("overflow-y", "auto");
  const pageY = await page.evaluate(() => window.scrollY);
  const count = await dates.count();
  const first = list.getByRole("heading", { level: 3 }).first();
  const name = await first.textContent();
  await list.evaluate((el) => {
    el.scrollTop = 20;
  });
  await expect.poll(() => dates.count()).toBeGreaterThan(count);
  const original = list
    .getByRole("heading", { level: 3 })
    .filter({ hasText: name! });
  // Engines round fractional scroll offsets to device pixels.
  await expect
    .poll(async () =>
      Math.abs(
        (await list.boundingBox())!.y - (await original.boundingBox())!.y - 20,
      ),
    )
    .toBeLessThanOrEqual(1);
  const extended = await dates.count();
  await list.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await expect.poll(() => dates.count()).toBeGreaterThan(extended);
  expect(await page.evaluate(() => window.scrollY)).toBe(pageY);
  await page.getByRole("button", { name: "今日へ移動" }).click();
  await expect(page.getByRole("button", { name: /4月1日（/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("zero matches keep a navigable list and distinguish scrolling from choosing", async ({
  page,
}) => {
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("no-such-event");
  await input.press("Enter");
  const first = page.getByRole("button", { name: "2026年4月1日（水） 0件" });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const notice = page.getByText("この日の条件に一致するイベントはありません。");
  await expect(notice).toHaveCount(0);
  const second = page.getByRole("button", { name: "2026年4月2日（木） 0件" });
  await expect(second).toBeVisible();
  const heading = list.getByRole("heading", { name: /4月2日/ });
  const distance =
    (await heading.boundingBox())!.y - (await list.boundingBox())!.y;
  await list.evaluate((el, delta) => {
    el.scrollTop += delta + 5;
  }, distance);
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(notice).toHaveCount(0);
  await second.click();
  await expect(notice).toBeVisible();
  await input.fill("draft");
  await expect(notice).toBeVisible();
  await input.press("Escape");
  await input.press("Enter");
  await expect(notice).toHaveCount(0);
  await expect(first).toHaveAttribute("aria-pressed", "true");
});
