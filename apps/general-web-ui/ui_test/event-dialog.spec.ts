import { expect, test } from "@playwright/test";

test("event details close in place and return focus to the event row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto("/organizations/sample-running");

  const row = page.getByRole("button", {
    name: /ランニング部説明会の詳細を開く/,
  });
  const dialog = page.getByRole("dialog", { name: /ランニング部説明会/ });
  const close = dialog.getByRole("button", { name: "イベント詳細を閉じる" });
  await row.scrollIntoViewIfNeeded();
  await row.focus();
  const scroll = await page.evaluate(() => window.scrollY);

  await row.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("12:00〜", { exact: true })).toBeVisible();
  await expect(close).toBeFocused();
  await page.mouse.move(1, 1);
  await page.mouse.wheel(0, 600);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(row).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);

  await row.click();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(row).toBeFocused();

  await row.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(1, 1);
  await expect(dialog).toBeHidden();
  await expect(row).toBeFocused();
});
