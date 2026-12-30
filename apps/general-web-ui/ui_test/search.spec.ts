import { expect, test, type Page } from "@playwright/test";

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-24T09:00:00+09:00"));
  await page.goto("/");
});

test("keyboard suggestions and keyword survive clearing a closed panel", async ({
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
  const name = "【架空】土の音陶芸会";
  const chip = button(page, `部活・サークル ${name}の選択を解除`);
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
  await button(page, "条件をクリア").click();
  await expect(panel).toHaveAttribute("aria-expanded", "false");
  await expect(input).toHaveValue("工房");
  await expect(tag).toBeVisible();
  await expect(chip).toBeVisible();
  await expect(page.getByRole("heading", { name })).toBeVisible();
});

test("activity filters combine and remember the custom cost until cleared", async ({
  page,
}) => {
  await button(page, "部活・サークルから探す").click();
  await button(page, "条件から検索する").click();
  await page.getByLabel("カテゴリ").selectOption({ label: "文化系" });
  await button(page, "週1回").click();
  await button(page, "月1回").click();
  const cost = page.getByLabel("1年間の活動費（目安）");
  const amount = page.getByRole("textbox");
  await cost.selectOption({ label: "金額を入力" });
  await expect(amount).toHaveValue("10000");
  await amount.fill("7499");
  const pottery = page.getByRole("heading", { name: "【架空】土の音陶芸会" });
  await expect(
    page.getByRole("heading", { name: "【架空】木漏れ日スケッチ会" }),
  ).toBeVisible();
  await expect(pottery).toHaveCount(0);
  await cost.selectOption({ label: "10,000円以下" });
  await expect(pottery).toBeVisible();
  await cost.selectOption({ label: "金額を入力" });
  await expect(amount).toHaveValue("7499");
  await button(page, "条件をクリア").click();
  await cost.selectOption({ label: "金額を入力" });
  await expect(amount).toHaveValue("10000");
});

test("only the active time method filters results and both retain their inputs", async ({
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
  const start = page.getByLabel("開始時間");
  const end = page.getByLabel("終了時間");
  await start.fill("13:00");
  await expect(event).toBeVisible();
  await button(page, "時間帯を追加").click();
  await end.last().fill("10:00");
  await end.first().fill("12:00");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(event).toHaveCount(0);
  await button(page, "時間帯を削除").last().click();
  await expect(event).toBeVisible();
  await end.fill("15:00");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await mode.click();
  await expect(morning).toHaveAttribute("aria-pressed", "true");
  await expect(event).toHaveCount(0);
  await mode.click();
  await expect(start).toHaveValue("13:00");
  await expect(end).toHaveValue("15:00");
  await button(page, "条件をクリア").click();
  await expect(mode).toHaveAttribute("aria-checked", "false");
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
  const sketch = page.getByRole("heading", {
    name: "【架空】木漏れ日スケッチ会",
  });
  await keyword.fill("工房");
  await keyword.press("Escape");
  await expect(sketch).toBeVisible();
  await page.getByRole("textbox").press("Enter");
  await expect(sketch).toBeVisible();
  await expect(keyword).toHaveValue("工房");
  await keyword.press("Enter");
  await expect(sketch).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "【架空】土の音陶芸会" }),
  ).toBeVisible();
});
