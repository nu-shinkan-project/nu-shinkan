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

test("returning from an organization preserves search conditions and draft input", async ({
  page,
}) => {
  await page.goto("/");
  const tab = page.getByRole("button", { name: "部活・サークルから探す" });
  await tab.click();
  const panel = page.getByRole("button", { name: "条件から検索する" });
  await panel.click();
  await page.getByLabel("カテゴリ", { exact: true }).selectOption("運動系");
  const affiliation = page.getByLabel("所属", { exact: true });
  await affiliation.selectOption("体育会所属");
  await panel.click();
  const summary = page.getByRole("list", { name: "適用中の絞り込み条件" });
  await expect(summary).toContainText("所属：体育会所属");
  const draft = page.getByRole("combobox", { name: "キーワード検索" });
  await draft.fill("未確定");
  await draft.press("Escape");
  const organization = page.getByRole("link", {
    name: "少林寺拳法部",
    exact: true,
  });
  await organization.click();
  await expect(
    page.getByRole("heading", { name: "私たちについて" }),
  ).toBeVisible();
  await page.goBack();
  await expect(tab).toHaveAttribute("aria-pressed", "true");
  await expect(draft).toHaveValue("未確定");
  await expect(summary).toContainText("カテゴリ：運動系");
  await expect(organization).toBeVisible();
  await organization.click();
  await page.getByRole("button", { name: /ページ上部へ戻る/ }).click();
  await expect(summary).toContainText("所属：体育会所属");
  await panel.click();
  await expect(affiliation).toHaveValue("体育会所属");
});
