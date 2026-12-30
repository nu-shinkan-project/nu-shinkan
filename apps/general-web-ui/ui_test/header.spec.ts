import { expect, test } from "@playwright/test";

for (const width of [390, 800, 1280]) {
  test(`header collapses without moving the search form at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 650 });
    await page.clock.setFixedTime(new Date("2026-04-01T12:00:00+09:00"));
    await page.goto("/");
    const logo = page.getByRole("img", { name: "名大新歓まとめ" });
    const search = page.getByRole("search");
    await expect(logo).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const expanded = await logo.evaluate(
      (el) => el.getBoundingClientRect().width,
    );
    const position = () =>
      search.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const top = await position();
    const favorite = page.getByRole("button", {
      name: "お気に入り",
      exact: true,
    });
    await favorite.focus();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(page.locator("header p")).toHaveCSS("opacity", "0");
    await expect(logo).toBeInViewport({ ratio: 0.999 });
    await expect(favorite).toBeFocused();
    await expect(
      page.getByRole("button", { name: "サイト案内" }),
    ).toBeInViewport();
    expect(
      await logo.evaluate((el) => el.getBoundingClientRect().width),
    ).toBeLessThan(expanded);
    expect(await position()).toBeCloseTo(top, 0);
    const back = page.getByRole("button", {
      name: /名大新歓まとめ.*ページ上部へ戻る/,
    });
    if (width === 1280) await back.press("Enter");
    else await back.click();
    await expect(
      page.getByRole("button", { name: "イベントから探す" }),
    ).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator("header p")).toHaveCSS("opacity", "1");
    expect(
      await logo.evaluate((el) => el.getBoundingClientRect().width),
    ).toBeCloseTo(expanded, 0);
  });
}

test("returning via the title keeps the organization search and draft keyword", async ({
  page,
}) => {
  await page.goto("/");
  const tab = page.getByRole("button", { name: "部活・サークルから探す" });
  await tab.click();
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("陶芸");
  await input.press("Escape");
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(page.locator("header p")).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: /ページ上部へ戻る/ }).click();
  await expect(tab).toBeFocused();
  await expect(tab).toHaveAttribute("aria-pressed", "true");
  await expect(input).toHaveValue("陶芸");
});
