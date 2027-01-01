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

test("the search card opens its event while the organizer link opens the profile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.clock.setFixedTime(new Date("2026-04-01T11:30:00+09:00"));
  await page.goto("/");

  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("ランニング部説明会");
  await input.press("Enter");
  await input.fill("入力途中");
  await input.press("Escape");

  const eventLink = page.getByRole("link", { name: /ランニング部説明会/ });
  const card = page.getByRole("article").filter({ has: eventLink });
  const organizer = card.getByRole("link", {
    name: /ランニング部$/,
    exact: false,
  });
  const dialog = page.getByRole("dialog", { name: /ランニング部説明会/ });
  const row = page.getByRole("button", {
    name: /ランニング部説明会の詳細を開く/,
  });

  await organizer.click();
  await expect(
    page.getByRole("heading", { name: "私たちについて" }),
  ).toBeVisible();
  await expect(dialog).toBeHidden();
  await page.goBack();
  await expect(input).toHaveValue("入力途中");

  // Click the description below the separate organizer link.
  const description = card.getByText("初めての方も気軽にご参加ください。");
  await description.scrollIntoViewIfNeeded();
  const box = (await description.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\?event=/);
  const eventUrl = page.url();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/organizations\/sample-running$/);
  await expect(dialog).toBeHidden();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
  await page.goBack();
  await expect(input).toHaveValue("入力途中");

  await page.goto(eventUrl);
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();

  const mismatched = new URL(eventUrl);
  mismatched.pathname = "/organizations/sample-pottery";
  await page.goto(mismatched.toString());
  await expect(
    page.getByRole("heading", { name: "私たちについて" }),
  ).toBeVisible();
  await expect(dialog).toBeHidden();
});
