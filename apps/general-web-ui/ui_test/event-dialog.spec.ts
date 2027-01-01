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

test("the search card opens details in place while the organizer link opens the profile", async ({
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

  const eventButton = page.getByRole("button", { name: /ランニング部説明会/ });
  const card = page.getByRole("article").filter({ has: eventButton });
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

  // Click the blank part of the organizer row beside the name.
  await organizer.scrollIntoViewIfNeeded();
  const nameBox = (await organizer.boundingBox())!;
  const cardBox = (await card.boundingBox())!;
  const scroll = await page.evaluate(() => window.scrollY);
  await page.mouse.click(
    (nameBox.x + nameBox.width + cardBox.x + cardBox.width) / 2,
    nameBox.y + nameBox.height / 2,
  );
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { name: "私たちについて" }),
  ).toHaveCount(0);
  const openProfile = dialog.getByRole("button", { name: "団体詳細を見る" });
  await expect(openProfile).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/$/);
  await expect(eventButton).toBeFocused();
  await expect(eventButton).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await expect(input).toHaveValue("入力途中");

  await eventButton.press("Enter");
  await openProfile.click();
  await expect(page).toHaveURL(/\/organizations\/sample-running$/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.goBack();
  await expect(input).toHaveValue("入力途中");

  await expect(dialog).toBeHidden();

  const eventUrl =
    "/organizations/sample-running?event=sample-running-0-12%3A00";
  await page.goto(eventUrl);
  await expect(dialog).toBeVisible();
  await expect(openProfile).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();

  const mismatched = new URL(eventUrl, page.url());
  mismatched.pathname = "/organizations/sample-pottery";
  await page.goto(mismatched.toString());
  await expect(
    page.getByRole("heading", { name: "私たちについて" }),
  ).toBeVisible();
  await expect(dialog).toBeHidden();
});

test("the organization only counts and lists finished events when included", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-04-01T11:30:00+09:00"));
  await page.goto("/organizations/sample-running");

  const section = page.getByRole("region", { name: /掲載イベント/ });
  const include = section.getByRole("checkbox", {
    name: "終了済みのイベントも含む",
  });
  const headline = section.getByRole("heading", { name: /掲載イベント/ });
  const past = section.getByRole("button", { name: /練習見学の詳細を開く/ });
  const active = section.getByRole("button", {
    name: /ランニング部説明会の詳細を開く/,
  });
  const rows = section.getByRole("listitem");

  await expect(include).not.toBeChecked();
  await expect(active).toBeVisible();
  await expect(past).toBeHidden();
  const upcoming = await rows.count();
  await expect(headline).toContainText(`${upcoming}件`);
  await include.check();
  await expect(past).toBeVisible();
  const all = await rows.count();
  expect(all).toBeGreaterThan(upcoming);
  await expect(headline).toContainText(`${all}件`);
  await include.uncheck();
  await expect(past).toBeHidden();
  await expect(headline).toContainText(`${upcoming}件`);
});
