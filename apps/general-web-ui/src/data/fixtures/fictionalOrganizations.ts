import { sampleOrganizationImage } from "./organizationImage";
import type { Organization } from "../../search";

// Cover each frequency and both sides of the annual cost presets.
export const fictionalOrganizations: Organization[] = [
  {
    id: "sample-running",
    name: "【架空】朝風ランニング部",
    description: "授業前にキャンパスの周りを走ります。",
    tags: ["ランニング"],
    category: "運動系",
    frequency: "週4回以上",
    annualCost: 10000,
  },
  {
    id: "sample-fencing",
    name: "【架空】銀の剣フェンシング部",
    description: "基礎練習から試合まで、仲間と一緒に取り組みます。",
    tags: ["フェンシング"],
    category: "運動系",
    frequency: "週2〜3回",
    annualCost: 35000,
  },
  {
    id: "sample-sketch",
    name: "【架空】木漏れ日スケッチ会",
    description: "学内の風景を水彩で描きます。",
    tags: ["水彩"],
    category: "文化系",
    frequency: "週1回",
    annualCost: 5000,
  },
  {
    id: "sample-pottery",
    name: "【架空】土の音陶芸会",
    description: "工房で器や小物を作ります。",
    tags: ["陶芸"],
    category: "文化系",
    frequency: "月1回",
    annualCost: 7500,
  },
  {
    id: "sample-astronomy",
    name: "【架空】星の旅観測会",
    description: "季節ごとに郊外で星空を観察します。",
    tags: ["天体観測"],
    category: "文化系",
    frequency: "月一回未満",
    annualCost: 30000,
  },
  {
    id: "sample-cleanup",
    name: "【架空】まちの清掃隊",
    description: "都合の合う日に地域の清掃に参加できます。",
    tags: ["ボランティア"],
    category: "その他",
    frequency: "任意参加",
    annualCost: 0,
  },
].map((organization) => ({
  ...organization,
  headerImageUrl: sampleOrganizationImage(organization.id),
  instagram: "https://www.instagram.com/nushinkan/",
  x: "https://x.com/nushinkannet",
  website: "https://nu-shinkan.net",
}));
