import { addDays, todayInJapan } from "../calendar";
import type { Entry } from "../search";
import { fictionalOrganizations } from "./fictionalOrganizations.sample";

// Keep the agenda useful outside the historical fixture's recruitment season.
export function fictionalEvents(): Entry[] {
  const today = todayInJapan();
  const organization = fictionalOrganizations.find(
    ({ id }) => id === "sample-running",
  );
  if (!organization) return [];

  const sessions = [
    [-3, "練習見学", "16:00", "17:00"],
    [-1, "夕方の体験ラン", "17:00", "18:00"],
    [0, "朝の体験ラン", "07:00", "08:00"],
    [0, "ランニング部説明会", "12:00", null],
    [1, "キャンパス散策", "13:00", "14:00"],
    [2, "初心者向け練習会", "10:00", "11:30"],
    [7, "合同練習", "09:00", "10:30"],
    [14, "新入生交流ラン", "15:00", "16:00"],
  ] as const;

  return sessions.map(([offset, name, start, end]) => ({
    organization,
    event: {
      id: `sample-running-${offset}-${start}`,
      name: `【架空】${name}`,
      description: "初めての方も気軽にご参加ください。",
      date: addDays(today, offset),
      start,
      end,
      place: "キャンパス正門前",
    },
  }));
}
