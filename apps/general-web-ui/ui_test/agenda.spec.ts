import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 800 } });

async function openAgenda(page: Page, time = "2026-04-01T12:00:00+09:00") {
  await page.clock.setFixedTime(new Date(time));
  await page.goto("/");
}

test("page scrolling pins the strip and the logo returns to search with the selected day", async ({
  page,
}) => {
  await openAgenda(page);
  await expect(page.getByRole("heading", { name: /^イベント / })).toHaveText(
    /^イベント \(全[1-9]\d*件\)$/,
  );
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const second = strip.getByRole("button", { name: /4月2日/ });
  const day = list.locator('[data-day="2026-04-02"]');
  await expect(day).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await day.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top),
  );
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(strip).toBeInViewport();
  await expect(second).toBeInViewport();
  await page.getByRole("button", { name: /ページ上部へ戻る/ }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(list.getByRole("heading", { level: 3 }).first()).toHaveText(
    /4月2日/,
  );
});

test("browsing dates preserves the selection and the badge reveals it in place", async ({
  page,
}) => {
  await openAgenda(page);
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const day = strip.getByRole("button", { name: /4月3日/ });
  const scrollLeft = () => strip.evaluate((row) => row.scrollLeft);

  const initial = await scrollLeft();
  await day.click();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  expect(await scrollLeft()).toBe(initial);

  await strip.evaluate((row) => row.scrollBy(row.clientWidth, 0));
  const badge = page.getByRole("button", {
    name: /選択中の.*4月3日.*日付列に表示/,
  });
  await expect(badge).toBeVisible();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  const firstDay = await list
    .locator("[data-day]")
    .first()
    .getAttribute("data-day");
  const scrollY = await page.evaluate(() => window.scrollY);
  await badge.click();
  await expect(day).toBeFocused();
  await expect(badge).toBeHidden();
  await expect(list.locator("[data-day]").first()).toHaveAttribute(
    "data-day",
    firstDay!,
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
});

test("including finished events changes both counts and exposes previous matches", async ({
  page,
}) => {
  await openAgenda(page);
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("スポーツ大会");
  await input.press("Enter");
  const include = page.getByRole("checkbox", {
    name: "終了済みのイベントも含む",
  });
  const heading = page.getByRole("heading", { name: /^イベント / });
  await expect(include).not.toBeChecked();
  await expect(
    page.getByText("条件に一致する検索結果がありません。"),
  ).toBeVisible();
  await expect(heading).toHaveText(/0\/\d+件/);
  const before = await heading.innerText();
  const total = (label: string) => Number(label.match(/\/(\d+)件/)![1]);
  await include.check();
  await expect(heading).toHaveText(/\([1-9]\d*\/\d+件/);
  expect(total(await heading.innerText())).toBeGreaterThan(total(before));
  await page.getByRole("button", { name: /1つ前/ }).click();
  await expect(
    page.getByRole("heading", { name: /スポーツ大会.*終了済み/ }),
  ).toBeVisible();
  await include.uncheck();
  await expect(heading).toHaveText(before);
});

test("今日 returns focus and restarts the list after browsing past events", async ({
  page,
}) => {
  await openAgenda(page, "2027-01-01T09:00:00+09:00");
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const today = strip.getByRole("button", { name: /2027年1月1日/ });
  const yesterday = strip.getByRole("button", { name: /2026年12月31日/ });
  const first = page
    .getByRole("region", { name: "日別イベント一覧" })
    .getByRole("heading", { level: 3 })
    .first();
  await expect(today).toBeVisible();
  await expect(yesterday).toHaveCount(0);
  await page
    .getByRole("checkbox", { name: "終了済みのイベントも含む" })
    .check();
  await yesterday.click();
  await expect(first).toHaveText(/12月31日/);
  // Show the shortcut by browsing far enough to leave today off-screen.
  await today.evaluate((button) => {
    const row = button.parentElement!;
    const gap = parseFloat(getComputedStyle(row).columnGap);
    row.scrollLeft +=
      button.getBoundingClientRect().right -
      row.getBoundingClientRect().left +
      gap;
  });
  await expect(yesterday).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "今日へ移動" }).click();
  await expect(today).toBeFocused();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveText(/1月1日/);
});

test("the end message follows the final date and event, not an intermediate batch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openAgenda(page, "2026-12-30T12:00:00+09:00");
  const strip = page.getByRole("group", {
    name: "日付を選択（左右にスクロール）",
  });
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const end = "これ以降はありません";
  await expect(strip.getByRole("button", { name: /12月31日/ })).toBeVisible();
  await expect(page.getByText(end)).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const last = strip.getByRole("button", { name: /2027年1月13日/ });
  await expect
    .poll(async () => {
      await strip.evaluate((el) => {
        el.scrollLeft = el.scrollWidth;
      });
      return last.count();
    })
    .toBe(1);
  await expect(strip.getByText(end)).toBeInViewport({ ratio: 0.99 });
  // Keep the final date near the right edge with one gap of clearance for rounding.
  await last.evaluate((button) => {
    const row = button.parentElement!;
    const gap = parseFloat(getComputedStyle(row).columnGap);
    row.scrollLeft +=
      button.getBoundingClientRect().right -
      row.getBoundingClientRect().right +
      gap;
  });
  await expect(last).toBeInViewport({ ratio: 0.99 });
  const left = await strip.evaluate((row) => row.scrollLeft);
  const pinned = (await strip.boundingBox())!.y;
  await last.click();
  await expect(list.locator("[data-day]").first()).toHaveAttribute(
    "data-day",
    "2027-01-13",
  );
  await expect
    .poll(async () => Math.abs((await strip.boundingBox())!.y - pinned))
    .toBeLessThanOrEqual(1);
  expect(await strip.evaluate((row) => row.scrollLeft)).toBe(left);
  await expect(list.getByText(end)).toBeInViewport();
  await expect(list.getByRole("article").last()).toBeInViewport();
});
