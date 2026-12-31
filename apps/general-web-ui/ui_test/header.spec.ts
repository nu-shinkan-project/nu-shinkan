import { expect, test } from "@playwright/test";

test("returning via the title keeps the organization search and draft keyword", async ({
  page,
}) => {
  await page.goto("/");
  const tab = page.getByRole("button", { name: "部活・サークルから探す" });
  await tab.click();
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("陶芸");
  await input.press("Escape");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const title = page.getByRole("button", { name: /ページ上部へ戻る/ });
  await expect(title).toBeInViewport();
  await title.press("Enter");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(tab).toBeFocused();
  await expect(tab).toHaveAttribute("aria-pressed", "true");
  await expect(input).toHaveValue("陶芸");
});
