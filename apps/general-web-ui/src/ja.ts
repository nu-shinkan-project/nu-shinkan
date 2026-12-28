const weekday = new Intl.DateTimeFormat("ja-JP", {
  weekday: "short",
  timeZone: "Asia/Tokyo",
});

export const ja = {
  title: ["好きなこと、", "ここにある。"],
  subtitle: "部活・サークルも、新歓イベントも。あなたに合う大学生活を探そう。",
  tabs: ["イベントから探す", "部活・サークルから探す"],
  modes: "探し方",
  search: "検索",
  clear: "条件をクリア",
  keyword: "キーワード検索",
  placeholder: [
    "イベント名・部活・サークル名・タグ",
    "部活・サークル名・タグ・キーワード",
  ],
  candidates: "タグと部活・サークルの候補",
  selected: "選択中のタグ・部活・サークル",
  tag: "タグ",
  organization: "部活・サークル",
  filterOrganization: "部活・サークルで絞る",
  empty: "条件に一致する検索結果がありません。",
  noSuggestions:
    "一致するタグ・部活・サークルはありません。Enterでキーワード検索できます。",
  announce: (count: number) =>
    count
      ? `${count}件の候補。上下キーで選択できます。`
      : "一致する候補はありません。",
  removeTag: (name: string) => `タグ ${name}を解除`,
  removeOrganization: (name: string) => `部活・サークル ${name}の選択を解除`,
  heading: ({
    mode,
    count,
    total,
  }: {
    mode: number;
    count: number;
    total: number;
  }) =>
    `${mode ? "部活・サークル" : "イベント"} (${count === total ? "全件" : count + "/" + total + "件"})`,
  eventCardDate: (date: string) => {
    const [, month, day] = date.split("-").map(Number);
    const label = weekday.format(new Date(date + "T00:00:00+09:00"));
    return `${month}/${day} (${label})`;
  },
  eventTime: ({ start, end }: { start: string; end: string | null }) =>
    `${start}〜${end ?? ""}`,
  unavailable: "現在、掲載情報を取得できません。",
};
