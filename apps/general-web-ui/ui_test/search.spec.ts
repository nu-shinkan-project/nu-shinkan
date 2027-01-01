import { expect, test, type Page } from "@playwright/test";

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-24T09:00:00+09:00"));
  await page.goto("/");
});

test("keyboard suggestions and keyword survive removing a filter chip", async ({
  page,
}) => {
  await button(page, "部活・サークルから探す").click();
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("陶芸");
  await input.press("ArrowDown");
  await input.press("Enter");
  const tag = button(page, "タグ 陶芸を解除");
  await expect(tag).toBeVisible();
  await input.fill("土の音");
  await input.press("ArrowDown");
  await input.press("Enter");
  const chip = page.getByRole("button", {
    name: /部活・サークル .*の選択を解除/,
  });
  await expect(chip).toBeVisible();
  await input.fill("工房");
  await input.press("Enter");
  const panel = button(page, "条件から検索する");
  await panel.click();
  await button(page, "任意参加").click();
  await expect(
    page.getByText("条件に一致する検索結果がありません。"),
  ).toBeVisible();
  await panel.click();
  await button(page, "活動頻度 任意参加を解除").click();
  await expect(panel).toHaveAttribute("aria-expanded", "false");
  await expect(input).toHaveValue("工房");
  await expect(tag).toBeVisible();
  await expect(chip).toBeVisible();
  await expect(page.getByRole("article")).toBeVisible();
});

test("switching time methods keeps exact and custom search ranges active", async ({
  page,
}) => {
  await button(page, "日程を指定する").click();
  const event = page.getByRole("heading", {
    name: "スポーツ大会",
    exact: true,
  });
  const morning = button(page, "1限");
  await expect(event).toBeVisible();
  await morning.click();
  await expect(event).toHaveCount(0);
  const mode = page.getByRole("switch", { name: "時刻で指定" });
  await mode.click();
  const start = page.getByLabel("開始時間", { exact: true });
  const end = page.getByLabel("終了時間", { exact: true });
  await expect(start).toHaveValue("08:45");
  await expect(end).toHaveValue("10:30");
  await expect(event).toHaveCount(0);
  await button(page, "終了時間を選ぶ").click();
  const picker = page.getByRole("group", { name: "終了時間を選ぶ" });
  const hours = picker.getByRole("listbox", { name: "時" });
  await hours.evaluate((wheel) => {
    const item = wheel.firstElementChild!;
    wheel.scrollTop = 12 * item.getBoundingClientRect().height;
  });
  await expect(hours.getByRole("option", { selected: true })).toHaveText("12");
  await picker.getByRole("listbox", { name: "分" }).press("Home");
  await picker.getByRole("listbox", { name: "分" }).press("Escape");
  await expect(end).toHaveValue("12:00");
  await mode.click();
  await expect(morning).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "2限")).toHaveAttribute("aria-pressed", "true");
  await expect(event).toHaveCount(0);
  await mode.click();
  await expect(end).toHaveValue("12:00");
  await end.fill("15:00");
  await start.fill("13:00");
  await expect(event).toBeVisible();
  await end.fill("12:00");
  await expect(end).toHaveValue("");
  await expect(start).toHaveValue("13:00");
  await end.fill("15:00");
  await start.fill("16:00");
  await expect(start).toHaveValue("");
  await expect(end).toHaveValue("15:00");
  await start.fill("13:00");
  await button(page, "時間帯を追加").click();
  await end.last().fill("10:00");
  await button(page, "時間帯を削除").last().click();
  await expect(event).toBeVisible();
  await mode.click();
  const retained = page.getByRole("list", {
    name: "時間割に当てはまらない適用中の時間帯",
  });
  await expect(retained).toHaveText("13:00〜15:00");
  await expect(event).toBeVisible();
  await mode.click();
  await expect(start).toHaveValue("13:00");
  await expect(end).toHaveValue("15:00");
  await mode.click();
  await morning.click();
  const third = button(page, "3限");
  await third.click();
  await expect(retained).toHaveText("13:00〜15:00");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await third.click();
  await expect(morning).toHaveAttribute("aria-pressed", "true");
  await expect(event).toBeVisible();
  await mode.click();
  await expect(start.first()).toHaveValue("08:45");
  await expect(end.first()).toHaveValue("10:30");
  await expect(start.last()).toHaveValue("13:00");
  await expect(end.last()).toHaveValue("15:00");
  const remove = button(page, "時間帯を削除");
  await remove.first().click();
  await expect(start).toHaveValue("13:00");
  await remove.click();
  await expect(start).toHaveValue("");
  await expect(end).toHaveValue("");
  await mode.click();
  await expect(morning).toHaveAttribute("aria-pressed", "false");
  await mode.click();
  await expect(start).toHaveValue("");
  await expect(end).toHaveValue("");
});

test("changing tabs clears search conditions and closes the panel", async ({
  page,
}) => {
  const heading = page.getByRole("heading", { name: /^イベント \(/ });
  const initial = await heading.innerText();
  const input = page.getByRole("combobox", { name: "キーワード検索" });
  await input.fill("スポーツ大会");
  await input.press("Enter");
  const panel = button(page, "日程を指定する");
  await panel.click();
  await button(page, "火").click();
  await button(page, "部活・サークルから探す").click();
  await expect(input).toHaveValue("");
  await button(page, "イベントから探す").click();
  await expect(panel).toHaveAttribute("aria-expanded", "false");
  await expect(heading).toHaveText(initial);
  await panel.click();
  await expect(button(page, "火")).toHaveAttribute("aria-pressed", "false");
});

test("Enter in the cost field leaves a draft keyword unsubmitted", async ({
  page,
}) => {
  await button(page, "部活・サークルから探す").click();
  await button(page, "条件から検索する").click();
  await page
    .getByLabel("1年間の活動費（目安）")
    .selectOption({ label: "金額を入力" });
  const keyword = page.getByRole("combobox", { name: "キーワード検索" });
  const results = page.getByRole("heading", { name: /^部活・サークル / });
  const before = await results.innerText();
  await keyword.fill("工房");
  await keyword.press("Escape");
  const amount = page.getByRole("textbox");
  await amount.press("Enter");
  await expect(results).toHaveText(before);
  await expect(keyword).toHaveValue("工房");
  await keyword.press("Enter");
  await expect(results).not.toHaveText(before);
  await expect(page.getByRole("article")).toContainText("工房");
});

test("applied schedule chips remove only the selected value", async ({
  page,
}) => {
  const panel = button(page, "日程を指定する");
  const summary = page.getByRole("list", { name: "適用中の絞り込み条件" });
  await panel.click();
  await button(page, "月").click();
  await button(page, "火").click();
  await button(page, "1限").click();
  await button(page, "2限").click();
  await panel.click();

  const groups = summary.getByRole("listitem");
  await expect(groups).toHaveCount(2);
  await expect(
    groups.first().getByRole("button", { name: /^曜日/ }),
  ).toHaveCount(2);
  await expect(
    groups.last().getByRole("button", { name: /^時間帯/ }),
  ).toHaveCount(2);
  await button(page, "曜日 月を解除").press("Enter");
  await expect(button(page, "曜日 火を解除")).toBeFocused();
  await button(page, "時間帯 1限を解除").click();
  await panel.click();
  await expect(button(page, "月")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "火")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "1限")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "2限")).toHaveAttribute("aria-pressed", "true");
});

test("removing an unrelated time chip keeps the explicitly selected overlapping slot", async ({
  page,
}) => {
  const panel = button(page, "日程を指定する");
  await panel.click();
  const mode = page.getByRole("switch", { name: "時刻で指定" });
  await mode.click();
  await page.getByLabel("終了時間", { exact: true }).fill("11:00");
  await page.getByLabel("開始時間", { exact: true }).fill("09:00");
  await mode.click();
  const overlapping = button(page, "1限");
  await overlapping.click();
  await button(page, "3限").click();

  await panel.click();
  await button(page, "時間帯 3限を解除").click();
  await panel.click();
  await expect(overlapping).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "3限")).toHaveAttribute("aria-pressed", "false");
  const retained = page.getByRole("list", {
    name: "時間割に当てはまらない適用中の時間帯",
  });
  await expect(retained).toHaveText("09:00〜11:00");
  await overlapping.click();
  await expect(overlapping).toHaveAttribute("aria-pressed", "false");
  await expect(retained).toHaveText("09:00〜11:00");
});
