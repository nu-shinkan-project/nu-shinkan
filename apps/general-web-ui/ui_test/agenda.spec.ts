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

test("horizontal scrolling moves the agenda both before and after pinning", async ({
  page,
}) => {
  await openAgenda(page);
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const move = (days: number) =>
    strip.evaluate((row, delta) => {
      const [a, b] = row.querySelectorAll("button");
      row.scrollLeft += delta * (b.offsetLeft - a.offsetLeft);
    }, days);
  await move(1);
  await expect(page.locator("[data-day]").first()).toHaveAttribute(
    "data-day",
    "2026-04-02",
  );
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await strip.getByRole("button", { name: /4月3日/ }).click();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await strip.evaluate((row) => row.scrollIntoView());
  const before = await page.evaluate(() => scrollY);
  await move(1);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
  await expect(
    strip.getByRole("button", { name: /4月4日.*0件/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: /4月4日/ })).toHaveCount(0);
  await expect(
    page.locator('[data-day="2026-04-05"]').getByRole("article").first(),
  ).toBeInViewport();
  await move(-1);
  await expect(
    strip.getByRole("button", { pressed: true }),
  ).toHaveAccessibleName(/4月3日/);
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
  await strip.evaluate((el) => {
    el.scrollLeft = 0;
  });
  await page.getByRole("button", { name: "今日へ移動" }).click();
  await expect(today).toBeFocused();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveText(/1月1日/);
});

test("the end message follows the final date and event, not an intermediate batch", async ({
  page,
}) => {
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
  // Keep the last date visible without selecting it through horizontal scrolling.
  const earlier = strip.getByRole("button", { name: /2027年1月10日/ });
  await earlier.evaluate((button) => {
    const row = button.parentElement!;
    row.scrollLeft +=
      button.getBoundingClientRect().left - row.getBoundingClientRect().left;
  });
  await expect(earlier).toHaveAttribute("aria-pressed", "true");
  await expect(last).toBeInViewport({ ratio: 0.99 });
  const pinned = (await strip.boundingBox())!.y;
  await last.click();
  await expect(list.locator("[data-day]").first()).toHaveAttribute(
    "data-day",
    "2027-01-13",
  );
  await expect
    .poll(async () => Math.abs((await strip.boundingBox())!.y - pinned))
    .toBeLessThanOrEqual(1);
  await expect(strip.getByText(end)).toBeInViewport({ ratio: 0.99 });
  await expect(list.getByText(end)).toBeInViewport();
  await expect(list.getByRole("article").last()).toBeInViewport();
});
