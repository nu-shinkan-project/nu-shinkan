import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-04-01T12:00:00+09:00"));
  await page.goto("/");
});

test("explicit empty dates show guidance and a repeated search resets the agenda", async ({
  page,
}) => {
  const first = page.getByRole("button", { name: "2026年4月1日（水） 4件" });
  const empty = page.getByRole("button", { name: "2026年4月4日（土） 0件" });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await empty.click();
  const notice = page.getByText("この日の条件に一致するイベントはありません。");
  await expect(notice).toBeVisible();
  const offset = () => page.evaluate(() => window.scrollY);
  const before = await offset();
  await empty.click();
  expect(await offset()).toBe(before);
  await page.getByRole("button", { name: "検索", exact: true }).click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(notice).toHaveCount(0);
});

test("page scrolling pins the strip and the logo returns to search with the selected day", async ({
  page,
}) => {
  const list = page.getByRole("region", { name: "日別イベント一覧" });
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const second = strip.getByRole("button", { name: /4月2日/ });
  const heading = list.getByRole("heading", { name: /4月2日/ });
  await expect(heading).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await heading.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - 120),
  );
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(async () =>
      Math.abs(
        (await second.boundingBox())!.x - (await strip.boundingBox())!.x,
      ),
    )
    .toBeLessThan(1.5);
  await expect(list).toHaveCSS("overflow-y", "visible");
  const pinned = (await strip.boundingBox())!.y;
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect.poll(async () => (await strip.boundingBox())!.y).toBe(pinned);
  await page.getByRole("button", { name: /ページ上部へ戻る/ }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(list.getByRole("heading", { level: 3 }).first()).toHaveText(
    /4月2日/,
  );
});

test("the strip uses an even number of whole slots and 今日 selects and focuses today", async ({
  page,
}) => {
  await page.setViewportSize({ width: 460, height: 800 });
  const strip = page.getByRole("group", { name: /日付を選択/ });
  const today = strip.getByRole("button", { name: /4月1日（/ });
  await expect(today).toBeVisible();
  await expect
    .poll(() =>
      strip.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.querySelectorAll("button")].filter(
          (b) =>
            b.getBoundingClientRect().left >= box.left - 1 &&
            b.getBoundingClientRect().right <= box.right + 1,
        ).length;
      }),
    )
    .toBe(6);
  const back = page.getByRole("button", { name: "今日へ移動" });
  await strip.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await back.click();
  await expect(today).toBeFocused();
  await strip.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await strip.getByRole("button", { name: /4月6日/ }).click();
  await back.click();
  await expect(today).toBeFocused();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: /4月1日（/ }),
  ).toBeInViewport();
});

test("horizontal scrolling moves the agenda both before and after pinning", async ({
  page,
}) => {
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
  await page.evaluate(() => document.fonts.ready);
  const before = (await strip.boundingBox())!.y;
  await strip.getByRole("button", { name: /4月3日/ }).click();
  expect((await strip.boundingBox())!.y).toBeCloseTo(before);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await strip.evaluate((row) => row.scrollIntoView());
  await move(1);
  const fourth = page.locator('[data-day="2026-04-04"]');
  await expect(fourth).toBeInViewport();
  await expect
    .poll(async () => {
      const bounds = await strip.boundingBox();
      return Math.abs(
        (await fourth.boundingBox())!.y - bounds!.y - bounds!.height,
      );
    })
    .toBeLessThan(2);
  await move(-1);
  await expect(
    strip.getByRole("button", { pressed: true }),
  ).toHaveAccessibleName(/4月3日/);
});

test("the checkbox changes the eligible total before keyword matching", async ({
  page,
}) => {
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("朝風ランニング");
  await input.press("Enter");
  const include = page.getByRole("checkbox", {
    name: "終了済みのイベントも含む",
  });
  await expect(include).not.toBeChecked();
  const heading = page.getByRole("heading", { name: /^イベント \(/ });
  await expect(heading).toHaveText("イベント (5/98件)");
  await include.check();
  await expect(heading).toHaveText("イベント (8/107件)");
  await include.uncheck();
  await expect(heading).toHaveText("イベント (5/98件)");
});

test("zero matches show the general message without an empty agenda", async ({
  page,
}) => {
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("no-such-event");
  await input.press("Enter");
  await expect(
    page.getByText("条件に一致する検索結果がありません。"),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "日別イベント一覧" }),
  ).toHaveCount(0);
});

test("finished events change the count and bound the dates for a single result", async ({
  page,
}) => {
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("スポーツ大会");
  await input.press("Enter");
  await expect(
    page.getByText("条件に一致する検索結果がありません。"),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: "終了済みのイベントも含む" })
    .check();
  const dates = page
    .getByRole("group", { name: "日付を選択（左右にスクロール）" })
    .getByRole("button");
  await expect(dates.last()).toHaveAccessibleName(/4月1日/);
  await expect.poll(() => dates.count()).toBeGreaterThan(1);
  await page
    .getByRole("group", { name: "日付を選択（左右にスクロール）" })
    .evaluate((el) => {
      el.scrollLeft = 0;
    });
  await expect(dates.first()).toHaveAccessibleName(/3月24日/);
  await expect(dates).toHaveCount(9);
  const previous = page.getByRole("button", { name: /1つ前/ });
  await dates.filter({ hasText: "3/29" }).click();
  await expect(previous).toHaveCount(0);
  await dates.filter({ hasText: "3/30" }).click();
  await expect(previous).toBeVisible();
  await previous.click();
  await expect(dates.first()).toBeFocused();
  await expect(previous).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: /スポーツ大会.*終了済み/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "イベント (1/107件)" }),
  ).toBeVisible();
});

test("on the end minute the default list hides the event and the checkbox restores it", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-04-01T15:00:00+09:00"));
  await page.reload();
  const event = page.getByText("畑作業新歓", { exact: true });
  await expect(
    page.getByRole("button", { name: "2026年4月1日（水） 3件" }),
  ).toBeVisible();
  await expect(event).toHaveCount(0);
  await page
    .getByRole("checkbox", { name: "終了済みのイベントも含む" })
    .check();
  await expect(
    page.getByRole("heading", { name: /畑作業新歓.*終了済み/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "2026年4月1日（水） 5件" }),
  ).toBeVisible();
});

test("the strip starts at today and only shows past dates on request", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-01T09:00:00+09:00"));
  await page.reload();
  const strip = page.getByRole("group", {
    name: "日付を選択（左右にスクロール）",
  });
  const today = strip.getByRole("button", { name: /2027年1月1日/ });
  const yesterday = strip.getByRole("button", { name: /2026年12月31日/ });
  const toggle = page.getByRole("checkbox", {
    name: "終了済みのイベントも含む",
  });
  const offset = async () =>
    Math.abs((await today.boundingBox())!.x - (await strip.boundingBox())!.x);
  await expect(today).toBeVisible();
  await expect(today).not.toContainText("2027年");
  await expect(yesterday).toHaveCount(0);
  await expect.poll(offset).toBeLessThan(1.5);
  await toggle.check();
  await expect(yesterday).not.toContainText("2026年");
  await expect.poll(offset).toBeLessThan(1.5);
  await expect(yesterday.getByText("12/31")).toHaveCSS(
    "text-decoration-line",
    "line-through",
  );
  await expect(yesterday.getByText(/件/)).toHaveCSS(
    "text-decoration-line",
    "none",
  );
  await expect(yesterday).toHaveCSS("text-decoration-line", "none");
  await expect(today).toHaveCSS("text-decoration-line", "none");
  await expect(page.getByRole("heading", { name: /12月31日/ })).toHaveCount(0);
  await yesterday.click();
  await expect(
    page.getByRole("heading", { name: /12月31日/ }),
  ).toBeInViewport();
  await expect(yesterday).toHaveAttribute("aria-pressed", "true");
  const firstDay = page.locator("[data-day]").first();
  await expect(firstDay).toHaveAttribute("data-day", "2026-12-31");
  await strip.evaluate((el) => {
    el.scrollLeft = 0;
  });
  await page.getByRole("button", { name: "今日へ移動" }).click();
  await expect(firstDay).toHaveAttribute("data-day", "2027-01-01");
  await yesterday.click();
  await today.click();
  await expect(firstDay).toHaveAttribute("data-day", "2027-01-01");
  await toggle.uncheck();
  await expect(yesterday).toHaveCount(0);
  await expect.poll(offset).toBeLessThan(1.5);
});

test("years follow their visible dates across New Year without jumping when dates load", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-30T09:00:00+09:00"));
  await page.reload();
  const strip = page.getByRole("group", {
    name: "日付を選択（左右にスクロール）",
  });
  const current = page.getByText("2026年", { exact: true });
  const next = page.getByText("2027年", { exact: true });
  await expect(current).toBeVisible();
  await expect(next).toBeVisible();
  const offset = async () => {
    const label = await next.boundingBox();
    const row = await strip.boundingBox();
    return Math.abs(label!.x + label!.width / 2 - row!.x - row!.width / 2);
  };
  await strip.evaluate((el) => {
    el.scrollLeft = el.clientWidth / 2;
  });
  await expect(current).toBeHidden();
  await expect.poll(offset).toBeLessThan(1);
  const count = await strip.getByRole("button").count();
  await strip.evaluate((el) => {
    el.scrollLeft = el.scrollWidth - el.clientWidth;
  });
  await expect
    .poll(() => strip.getByRole("button").count())
    .toBeGreaterThan(count);
  await expect.poll(offset).toBeLessThan(1);
});

test("only finished dates and times are struck out", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-04-01T16:00:00+09:00"));
  await page.reload();
  await page
    .getByRole("checkbox", { name: "終了済みのイベントも含む" })
    .check();
  const card = page.getByRole("article").filter({ hasText: "畑作業新歓" });
  await expect(card.getByText("4/1 (水)", { exact: true })).toHaveCSS(
    "text-decoration-line",
    "line-through",
  );
  await expect(card.getByText("13:30〜15:00", { exact: true })).toHaveCSS(
    "text-decoration-line",
    "line-through",
  );
  await expect(card.getByRole("heading")).toHaveCSS(
    "text-decoration-line",
    "none",
  );
});

test("the end message follows the final date and event, not an intermediate batch", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-30T12:00:00+09:00"));
  await page.reload();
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
