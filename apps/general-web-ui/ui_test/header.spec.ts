import { expect, test } from "@playwright/test";

for (const width of [390, 800, 1280]) {
  test(`header collapses without moving the search form at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 650 });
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
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator("header p")).toHaveCSS("opacity", "1");
    expect(
      await logo.evaluate((el) => el.getBoundingClientRect().width),
    ).toBeCloseTo(expanded, 0);
  });
}
