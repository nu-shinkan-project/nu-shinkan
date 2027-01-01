const weekday = new Intl.DateTimeFormat("ja-JP", {
  weekday: "short",
  timeZone: "Asia/Tokyo",
});

const approximateYen = ({ cost }: { cost: number }) =>
  `約${new Intl.NumberFormat("ja-JP").format(cost)}円`;

const dayHeading = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return `${year}年${month}月${day}日（${weekday.format(new Date(date))}）`;
};

const eventTime = ({ start, end }: { start: string; end: string | null }) =>
  `${start}〜${end ?? ""}`;

export const ja = {
  organizationProfile: {
    about: "私たちについて",
    links: "部活・サークルの公式リンク",
    website: "公式サイト",
    instagram: "Instagram",
    x: "X",
    frequency: "活動頻度",
    activityTime: "活動時間",
    annualCost: "1年間の活動費（目安）",
    activityPlace: "活動場所",
  },
  organizationEvents: {
    heading: "掲載イベント",
    count: ({ count }: { count: number }) => `${count}件`,
    empty: "掲載イベントはありません。",
    noUpcoming: "終了していないイベントはありません。",
    instructions: "イベントを選ぶと、詳細が開きます。",
    open: ({
      date,
      start,
      end,
      name,
      finished,
    }: {
      date: string;
      start: string;
      end: string | null;
      name: string;
      finished: boolean;
    }) =>
      `${dayHeading(date)} ${eventTime({ start, end })} ${name}の詳細を開く${finished ? "（終了済み）" : ""}`,
  },
  eventDetails: {
    heading: ({ organizationName }: { organizationName: string }) =>
      `${organizationName} / イベント詳細`,
    date: "開催日",
    time: "開催時間",
    place: "開催場所",
    participation: "参加方法・ご案内",
    registration: ({ requirement }: { requirement: string }) =>
      `事前申込：${requirement}`,
    noDescription: "説明は未掲載です。",
    close: "×",
    closeLabel: "イベント詳細を閉じる",
    viewOrganization: "団体詳細を見る",
  },
  annualActivityCost: ({ cost }: { cost: number }) =>
    `年間活動費 ${approximateYen({ cost })}`,
  approximateYen,
  unpublished: "未掲載",
  organizationDescriptionUnavailable: "紹介文は未掲載です。",
  organizationNotFound: "部活・サークルが見つかりません",
  invalidOrganization: "部活・サークルの指定が正しくありません。",
  backToTop: "ページ上部へ戻る",
  siteName: "名大新歓まとめ",
  favorites: "お気に入り",
  information: "サイト案内",
  subtitle: [
    "部活・サークルも、",
    "新歓イベントも。",
    "あなたに合う",
    "大学生活を探そう。",
  ],
  tabs: ["イベントから探す", "部活・サークルから探す"],
  modes: "探し方",
  search: "検索",
  filterSummary: {
    activeConditions: "適用中の絞り込み条件",
    remove: ({ label, value }: { label: string; value: string }) =>
      `${label} ${value}を解除`,
  },
  schedule: {
    weekdaySummary: "曜日",
    timeSummary: "時間帯",
    retainedRanges: "時間割に当てはまらない適用中の時間帯",
    expand: "日程を指定する",
    weekdaysLabel: "曜日を選択",
    weekdays: ["日", "月", "火", "水", "木", "金", "土"],
    timetable: "時間割で指定",
    custom: "時刻で指定",
    start: "開始時間",
    end: "終了時間",
    separator: "〜",
    add: "＋",
    remove: "×",
    addRange: "時間帯を追加",
    removeRange: "時間帯を削除",
    rangeGuidance: "※開始が空欄なら0時から、終了が空欄なら24時まで検索します。",
    timeOrderGuidance: "※終了は開始より後にしてください。",
    unavailableTime: "指定できない時刻",
    pickTime: ({ label }: { label: string }) => `${label}を選ぶ`,
    hour: "時",
    minute: "分",
    periods: {
      earlyMorning: "早朝",
      period1: "1限",
      period2: "2限",
      lunch: "昼休み",
      period3: "3限",
      period4: "4限",
      period5: "5限",
      period6: "6限",
      night: "夜",
    },
    guidance: "※終了が未掲載のイベントは、開始が指定範囲内の場合に表示します。",
  },
  organizationFilter: {
    expand: "条件から検索する",
    category: "カテゴリ",
    all: "全て",
    categories: ["文化系", "運動系", "その他"],
    affiliation: "所属",
    affiliations: ["文サ連所属", "体育会所属", "名大祭実行委員"] as const,
    frequencySummary: "活動頻度",
    frequency: "活動頻度（複数選択可）",
    frequencies: [
      "週4回以上",
      "週2〜3回",
      "週1回",
      "月1回",
      "月一回未満",
      "任意参加",
    ],
    cost: "1年間の活動費（目安）",
    unlimited: "指定しない",
    free: "無料",
    limit: ({ amount }: { amount: number }) =>
      `${amount.toLocaleString("ja-JP")}円以下`,
    custom: "金額を入力",
    annual: "年間",
    yenLimit: "円以下",
  },
  keyword: "キーワード検索",
  placeholder: [
    "イベント名・部活・サークル名・タグ",
    "部活・サークル名・タグ・キーワード",
  ],
  candidates: "タグと部活・サークルの候補",
  selected: "選択中のタグ・部活・サークル",
  tag: "タグ",
  organization: "部活・サークル",
  tagLabel: ({ tag }: { tag: string }) => `# ${tag}`,
  tagCount: ({ count }: { count: number }) => `${count}件`,
  filterOrganization: "部活・サークルで絞る",
  includeFinished: "終了済みのイベントも含む",
  finished: "終了済み",
  empty: "条件に一致する検索結果がありません。",
  noSuggestions:
    "一致するタグ・部活・サークルはありません。Enterでキーワード検索できます。",
  announce: ({ count }: { count: number }) =>
    count
      ? `${count}件の候補。上下キーで選択できます。`
      : "一致する候補はありません。",
  removeTag: ({ name }: { name: string }) => `タグ ${name}を解除`,
  removeOrganization: ({ name }: { name: string }) =>
    `部活・サークル ${name}の選択を解除`,
  heading: ({
    mode,
    count,
    total,
  }: {
    mode: number;
    count: number;
    total: number;
  }) =>
    `${mode ? "部活・サークル" : "イベント"} (${count === total ? `全${total}件` : count + "/" + total + "件"})`,
  agenda: {
    label: "イベント日別一覧",
    strip: "日付を選択（左右にスクロール）",
    list: "日別イベント一覧",
    today: "今日",
    previous: "1つ前",
    goToday: "今日へ移動",
    revealSelected: ({ date }: { date: string }) =>
      `選択中の${date}を日付列に表示`,
    end: ["これ以降は", "ありません"],
    empty: "この日の条件に一致するイベントはありません。",
    count: ({ count }: { count: number }) => `${count}件`,
    choice: ({ date, count }: { date: string; count: number }) =>
      `${date} ${count}件`,
  },
  year: (date: string) => `${date.slice(0, 4)}年`,
  monthDay: (date: string) => {
    const [, month, day] = date.split("-").map(Number);
    return `${month}/${day}`;
  },
  weekday: (date: string) => weekday.format(new Date(date)),
  dayHeading,
  eventTime,
  eventDates: ({ date, endDate }: { date: string; endDate: string }) =>
    `${dayHeading(date)}〜${dayHeading(endDate)}`,
  unavailable: "現在、掲載情報を取得できません。",
};
