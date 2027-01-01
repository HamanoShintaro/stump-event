import type { Metadata } from "next";
import type { RouteWalkMetrics } from "@/utils/routeMetrics";
import seoAreaKeywordsData from "@/data/seo_area_keywords.json";

interface AreaKeywordEntry {
  areaName: string;
  city?: string | null;
  prefecture?: string;
  line?: string | null;
  tags?: string[];
  titleHook: string;
  subHook: string;
  topSearchKeywords: string[];
  gscTopQueries?: string[];
  updatedAt?: string;
}

export interface PrefectureKeywordEntry {
  prefecture: string;
  region: string;
  routeCount: number;
  spotCount: number;
  maturityTier: "rich" | "growing" | "empty";
  areaNames: string[];
  cities?: string[];
  lines?: string[];
  categories?: string[];
  featuredSpots: string[];
  titleHook: string;
  subHook: string;
  leadSummary: string;
  topSearchKeywords: string[];
  gscTopQueries?: string[];
  updatedAt?: string;
}

export const PREFECTURE_REGION_MAP: Record<string, string> = {
  北海道: "北海道・東北",
  青森県: "北海道・東北",
  岩手県: "北海道・東北",
  宮城県: "北海道・東北",
  秋田県: "北海道・東北",
  山形県: "北海道・東北",
  福島県: "北海道・東北",
  茨城県: "関東",
  栃木県: "関東",
  群馬県: "関東",
  埼玉県: "関東",
  千葉県: "関東",
  東京都: "関東",
  神奈川県: "関東",
  新潟県: "中部・北陸",
  富山県: "中部・北陸",
  石川県: "中部・北陸",
  福井県: "中部・北陸",
  山梨県: "中部・北陸",
  長野県: "中部・北陸",
  岐阜県: "中部・北陸",
  静岡県: "中部・北陸",
  愛知県: "中部・北陸",
  三重県: "近畿",
  滋賀県: "近畿",
  京都府: "近畿",
  大阪府: "近畿",
  兵庫県: "近畿",
  奈良県: "近畿",
  和歌山県: "近畿",
  鳥取県: "中国・四国",
  島根県: "中国・四国",
  岡山県: "中国・四国",
  広島県: "中国・四国",
  山口県: "中国・四国",
  徳島県: "中国・四国",
  香川県: "中国・四国",
  愛媛県: "中国・四国",
  高知県: "中国・四国",
  福岡県: "九州・沖縄",
  佐賀県: "九州・沖縄",
  長崎県: "九州・沖縄",
  熊本県: "九州・沖縄",
  大分県: "九州・沖縄",
  宮崎県: "九州・沖縄",
  鹿児島県: "九州・沖縄",
  沖縄県: "九州・沖縄",
};

export const REGION_ORDER = [
  "関東",
  "近畿",
  "中部・北陸",
  "北海道・東北",
  "中国・四国",
  "九州・沖縄",
] as const;

export const ALL_PREFECTURE_NAMES = Object.keys(PREFECTURE_REGION_MAP);

export function normalizePrefectureParam(rawParam?: string | null): string | null {
  if (!rawParam || typeof rawParam !== "string") return null;
  let decoded = rawParam.trim();
  try {
    decoded = decodeURIComponent(decoded).trim();
  } catch {
    // ignore malformed URI component
  }
  if (PREFECTURE_REGION_MAP[decoded]) return decoded;
  const matched = ALL_PREFECTURE_NAMES.find(
    (p) => p.replace(/[都府県]$/, "") === decoded
  );
  return matched || null;
}

const byRouteIdMap = ((seoAreaKeywordsData as any)?.byRouteId || {}) as Record<
  string,
  AreaKeywordEntry
>;
const byAreaNameMap = ((seoAreaKeywordsData as any)?.byAreaName || {}) as Record<
  string,
  AreaKeywordEntry
>;
const byPrefectureMap = ((seoAreaKeywordsData as any)?.byPrefecture || {}) as Record<
  string,
  PrefectureKeywordEntry
>;

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://shuin.app";
  return raw.replace(/\/+$/, "");
}

export function extractCityFromAddress(address?: string | null): string | null {
  if (!address || typeof address !== "string") return null;
  const trimmed = address.trim();
  if (!trimmed) return null;
  const withoutPref = trimmed.replace(
    /^(?:東京都|北海道|(?:京都|大阪)府|.{2,3}県)/,
    ""
  );
  // 政令指定都市（例: さいたま市岩槻区・北九州市門司区）は「〇〇市〇〇区」まで抽出
  const match = withoutPref.match(
    /^([^\d\s]+?市[^\d\s]+?区|[^\d\s]+?[市区町村])/
  );
  return match && match[1] ? match[1].trim() : null;
}

function stripCountyPrefix(cityName: string): string {
  return cityName.replace(/^.+?郡(?=.+[町村]$)/, "").trim();
}

export function extractAreaFromTitle(
  title?: string | null,
  description?: string | null,
  cityName?: string | null
): string | null {
  const combined = `${title || ""} ${description || ""}`;

  // 1. 「〇〇駅」から駅名を抽出（漢字・カタカナ・ヶ・ノのみで構成される駅名）
  const stationRegex = /([一-龠々ヶノァ-ヶー]{2,10})駅/g;
  const stationStopWords = new Set([
    "レトロな",
    "最初の",
    "かつての",
    "現在の",
    "終着の",
    "始発の",
    "無人の",
    "木造の",
    "赤煉瓦の",
  ]);
  let match: RegExpExecArray | null;
  while ((match = stationRegex.exec(combined)) !== null) {
    const cand = match[1]
      .replace(
        /^(?:JR|北総線|東武|京成|名鉄|近鉄|南海|阪急|阪神|京阪|西鉄|東京メトロ|都営|小田急|東急|西武|相鉄|京王|京急|江ノ電|箱根登山|伊豆箱根|アルピコ交通|島原鉄道|高松琴平電鉄|琴電|道南いさりび鉄道|あいの風とやま鉄道|秋田内陸縦貫鉄道|旧国鉄|旧)+/,
        ""
      )
      .trim();
    if (
      cand.length >= 2 &&
      cand.length <= 8 &&
      !stationStopWords.has(cand) &&
      !/[のはがをにへでとやもからまでより]$/.test(cand)
    ) {
      return cand;
    }
  }

  // 2. タイトル中の「——〇〇の」パターン（例: 「人形師が宿った城下町——岩槻のしるしを刻む」）
  if (title && typeof title === "string") {
    const dashMatch = title.match(
      /(?:[—―─]{1,2}|ー{2})([一-龠々ヶノァ-ヶー]{2,8})の/
    );
    if (dashMatch && dashMatch[1]) {
      return dashMatch[1].trim();
    }
  }

  // 3. 政令指定都市の区名または市区町村名から郡を除いた地名（例: さいたま市岩槻区 -> 岩槻、上高井郡小布施町 -> 小布施）
  if (cityName) {
    const wardMatch = cityName.match(/市([^\d\s]+?)区$/);
    if (wardMatch && wardMatch[1] && wardMatch[1].length >= 2) {
      return wardMatch[1].trim();
    }
    const cleanCity = stripCountyPrefix(cityName)
      .replace(/[市区町村]$/, "")
      .trim();
    if (cleanCity.length >= 2) {
      return cleanCity;
    }
  }

  return null;
}

export function formatShortAreaLabel(areaName?: string | null): string {
  if (!areaName || typeof areaName !== "string") return "";
  let s = areaName.replace(/（[^）]*）/g, "").trim();
  s = s.replace(/[東西南北]・[東西南北]$/, "").trim();
  if (s.includes("・")) {
    const parts = s
      .split("・")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 1) {
      const first = parts[0];
      const isPref = /^(?:北海道|東京都|京都府|大阪府|.{2,3}県)$/.test(first);
      s = isPref && parts[1] ? parts[1] : first;
    }
  }
  s = s.replace(/空港ターミナル$/, "空港").trim();
  s = s.replace(/^(.{2,})(?:中心部|中心街)$/, "$1").trim();
  s = s.replace(/^(.{2,})(?<!道の)駅$/, "$1").trim();
  return s || areaName.trim();
}

function formatPrefectureAreaChip(areaName?: string | null): string {
  const shortLabel = formatShortAreaLabel(areaName);
  if (
    (shortLabel.length > 7 ||
      (shortLabel.length >= 6 && shortLabel.includes("と"))) &&
    typeof areaName === "string"
  ) {
    const parenCity = areaName.match(/（([^）]+?)[市区町村]）$/);
    if (parenCity && parenCity[1] && parenCity[1].length >= 2) {
      return parenCity[1].trim();
    }
  }
  return shortLabel;
}

const PREFECTURE_REPRESENTATIVE_AREAS: Record<string, string[]> = {
  北海道: ["札幌", "小樽", "函館", "旭川", "帯広", "釧路", "川湯温泉"],
  青森県: ["青森", "弘前", "八戸", "浅虫温泉"],
  茨城県: ["水戸", "笠間", "那珂湊", "牛久", "古河"],
  千葉県: ["成田山表参道", "佐原", "勝浦", "館山", "銚子", "柏", "松戸"],
  東京都: ["自由が丘", "中目黒", "代官山", "目黒", "新柴又"],
  長野県: ["長野", "松本", "小布施", "別所温泉", "奈良井宿", "安曇野"],
  岐阜県: ["岐阜", "高山", "下呂温泉", "郡上八幡", "飛驒古川", "大垣", "中津川"],
  静岡県: ["熱海", "三島", "駿府城下", "下田", "修善寺", "浜松城下"],
  三重県: ["伊勢市", "鳥羽", "松阪", "桑名宿", "四日市", "津城跡と津観音"],
  滋賀県: ["大津", "彦根", "長浜", "近江八幡", "石山寺"],
  京都府: ["京都", "宇治", "天橋立", "伏見桃山", "亀岡"],
  福岡県: ["太宰府", "門司港", "小倉", "西鉄柳川", "久留米"],
};

function prioritizePrefectureAreaChips(
  prefecture: string,
  shortAreas: string[]
): string[] {
  const priorityList = PREFECTURE_REPRESENTATIVE_AREAS[prefecture];
  if (!priorityList || priorityList.length === 0) return shortAreas;
  return [...shortAreas].sort((a, b) => {
    const idxA = priorityList.indexOf(a);
    const idxB = priorityList.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return 0;
  });
}

export interface RouteAreaSeoInfo {
  areaName: string;
  shortAreaName: string;
  cityName: string | null;
  prefecture: string;
  line: string | null;
  fullAreaLabel: string;
  titleHook: string;
  subHook: string;
  topSearchKeywords: string[];
  gscTopQueries: string[];
  spotNames: string[];
  budgetLabel: string;
}

export function extractRouteAreaInfo(
  rally: any,
  spotsList: any[]
): RouteAreaSeoInfo {
  let cityName: string | null = null;
  for (const s of spotsList || []) {
    if (typeof s?.city === "string" && s.city.trim()) {
      cityName = s.city.trim();
      break;
    }
    const parsed = extractCityFromAddress(s?.address);
    if (parsed) {
      cityName = parsed;
      break;
    }
  }

  const matchedByRoute = rally?.id ? byRouteIdMap[rally.id] : undefined;
  const prefecture = (
    rally?.prefecture ||
    matchedByRoute?.prefecture ||
    ""
  ).trim();

  const explicitArea =
    typeof rally?.area_name === "string" && rally.area_name.trim()
      ? rally.area_name.trim()
      : null;
  const titleArea = extractAreaFromTitle(
    rally?.title,
    rally?.description,
    cityName
  );

  const areaName =
    matchedByRoute?.areaName ||
    explicitArea ||
    titleArea ||
    (cityName ? stripCountyPrefix(cityName).replace(/[市区町村]$/, "") : "") ||
    prefecture ||
    "街歩き";

  const matchedEntry = matchedByRoute || byAreaNameMap[areaName];

  const resolvedCity = cityName || matchedEntry?.city || null;
  const resolvedLine = matchedEntry?.line || null;
  const fullAreaLabel = [
    prefecture,
    resolvedCity && resolvedCity !== areaName ? resolvedCity : null,
    resolvedLine || null,
    areaName && areaName !== prefecture && areaName !== resolvedCity
      ? `${areaName}エリア`
      : null,
  ]
    .filter(Boolean)
    .join("・");

  const spotNames = (spotsList || [])
    .map((s: any) => (typeof s?.name === "string" ? s.name.trim() : ""))
    .filter(Boolean);

  const budgetLabel =
    rally?.budget_tier === 1
      ? "〜1,000円"
      : rally?.budget_tier === 2
        ? "〜5,000円"
        : rally?.budget_tier === 3
          ? "5,000円〜"
          : "気軽に散策";

  const titleHook =
    matchedEntry?.titleHook || `${areaName}の街歩き・散歩散策コース`;
  const subHook = matchedEntry?.subHook || "徒歩マップ・所要時間";
  const topSearchKeywords =
    matchedEntry?.topSearchKeywords && matchedEntry.topSearchKeywords.length > 0
      ? matchedEntry.topSearchKeywords
      : [
          `${areaName} 散歩コース`,
          `${areaName} 街歩き`,
          `${areaName} 散策コース`,
          `${areaName} 散歩 所要時間`,
          `${areaName} おすすめスポット`,
        ];

  const shortAreaName = formatShortAreaLabel(areaName) || areaName;
  const gscTopQueries =
    matchedEntry?.gscTopQueries && matchedEntry.gscTopQueries.length > 0
      ? matchedEntry.gscTopQueries
      : [];

  return {
    areaName,
    shortAreaName,
    cityName: resolvedCity,
    prefecture,
    line: resolvedLine,
    fullAreaLabel: fullAreaLabel || shortAreaName,
    titleHook,
    subHook,
    topSearchKeywords,
    gscTopQueries,
    spotNames,
    budgetLabel,
  };
}

export function buildRouteSeoMetadata(
  rally: any,
  spotsList: any[],
  walkMetrics: RouteWalkMetrics
): Metadata {
  const siteUrl = getSiteUrl();
  const info = extractRouteAreaInfo(rally, spotsList);
  const mins = walkMetrics.estimatedMinutes;
  const distKm = walkMetrics.distanceKm.toFixed(1);
  const spotCount = walkMetrics.spotCount || spotsList.length;

  const shortPref = info.prefecture ? info.prefecture.replace(/[都府県]$/, "") : "";
  const cleanCityDisplay = info.cityName
    ? stripCountyPrefix(info.cityName)
    : "";
  const wardMatch = cleanCityDisplay.match(/^(.+?)市([^\d\s]+?)区$/);
  const cityMatchTokens = wardMatch
    ? [wardMatch[1], wardMatch[2], cleanCityDisplay].filter(
        (t) => Boolean(t) && t.length >= 2
      )
    : [cleanCityDisplay.replace(/[市区町村]$/, ""), cleanCityDisplay].filter(
        (t) => Boolean(t) && t.length >= 2
      );
  const titleHasRegion =
    Boolean(shortPref && info.titleHook.includes(shortPref)) ||
    cityMatchTokens.some((tok) => info.titleHook.includes(tok));
  const regionHint =
    !titleHasRegion && (shortPref || cleanCityDisplay)
      ? [
          shortPref,
          cleanCityDisplay && cleanCityDisplay !== info.prefecture
            ? cleanCityDisplay
            : null,
        ]
          .filter(Boolean)
          .join("・")
      : "";
  const areaTailAfterDot = info.areaName.includes("・")
    ? info.areaName.split("・").slice(1).join("・").replace(/（[^）]*）/g, "").trim()
    : "";
  const dedupeCatchphraseArea =
    Boolean(
      info.areaName.length >= 8 &&
        areaTailAfterDot.length >= 4 &&
        info.shortAreaName &&
        info.shortAreaName !== info.areaName &&
        typeof rally?.title === "string" &&
        ((info.areaName.length > 8 && rally.title.includes(areaTailAfterDot)) ||
          (/(?:の旅|の(?:降る)?里|町並み|(?:[一-龠々ヶァ-ヶー]|まち)と[一-龠々ヶァ-ヶー])/.test(
            areaTailAfterDot
          ) &&
            (rally.title.includes(info.shortAreaName) ||
              rally.title.includes(areaTailAfterDot)))) &&
        info.titleHook.startsWith(`${info.areaName}の`)
    );
  const effectiveTitleHook = dedupeCatchphraseArea
    ? `${info.shortAreaName}の${info.titleHook.slice(info.areaName.length + 1)}`
    : info.titleHook;
  const compactTitleHook = effectiveTitleHook.replace(
    /街歩き・散歩散策コース$/,
    "街歩き・散歩コース"
  );
  const routeHeadline = regionHint
    ? `${compactTitleHook}（${regionHint}）`
    : compactTitleHook;
  const compactSubHook = info.subHook
    .replace(/(?:・|^)徒歩(?=・|$)/g, (m) =>
      info.subHook.includes("徒歩マップ") ? "" : m
    )
    .replace(/(?:・|^)所要時間(?=・|$)/g, "")
    .replace(/^・+|・+$/g, "")
    .replace(/・{2,}/g, "・");
  const seoTitle = `${routeHeadline}｜${rally.title}（徒歩約${mins}分・${compactSubHook || "徒歩マップ"}）`;

  const spotsPreview =
    info.spotNames.length > 0
      ? `${info.spotNames.slice(0, 3).join("・")}${info.spotNames.length > 3 ? "など" : ""}`
      : "";

  const compactLoc =
    [
      info.prefecture,
      cleanCityDisplay && cleanCityDisplay !== info.prefecture
        ? cleanCityDisplay
        : null,
      info.shortAreaName &&
      info.shortAreaName !== info.prefecture &&
      (!cleanCityDisplay || !cleanCityDisplay.includes(info.shortAreaName))
        ? info.shortAreaName
        : null,
    ]
      .filter(Boolean)
      .join("・") || info.fullAreaLabel;

  const rawDesc = typeof rally?.description === "string" ? rally.description.trim() : "";
  const descExcerpt = rawDesc.length > 80 ? `${rawDesc.slice(0, 80)}…` : rawDesc;

  const seoDescription = `【${compactLoc}】徒歩約${mins}分（約${distKm}km・全${spotCount}箇所）で巡る「${rally.title}」。${
    spotsPreview ? `立ち寄り先：${spotsPreview}。` : ""
  }${descExcerpt}`;

  const keywordArea = dedupeCatchphraseArea ? info.shortAreaName : info.areaName;
  const normalizedTopKeywords = dedupeCatchphraseArea
    ? info.topSearchKeywords.map((kw) =>
        kw.replaceAll(info.areaName, info.shortAreaName)
      )
    : info.topSearchKeywords;
  const keywordSet = new Set<string>([
    ...normalizedTopKeywords,
    ...info.gscTopQueries,
    `${keywordArea} デート`,
    `${keywordArea} 散歩`,
    `${keywordArea} カフェ`,
    `${keywordArea} お出かけ`,
    `${keywordArea} 休日`,
    `${keywordArea} 街歩き`,
    `${keywordArea} 散策ルート`,
    "街歩き 散歩コース",
    ...(info.cityName
      ? [
          `${info.cityName} 散策`,
          `${info.cityName} 街歩き`,
          `${info.cityName} デート`,
          `${info.cityName} 散歩コース`,
        ]
      : []),
    ...(info.line
      ? [
          `${info.line} 街歩き`,
          `${info.line} 散策`,
          `${info.line} 散歩`,
          `${info.line} 沿線散歩`,
          `SHUIN ${info.line}`,
        ]
      : []),
    ...info.spotNames.slice(0, 5),
    "SHUIN",
    "まちのしるし",
  ]);

  const canonicalUrl = `${siteUrl}/routes/${rally.id}`;
  const dynamicOgUrl = `${canonicalUrl}/opengraph-image`;
  const ogImageUrl = rally?.thumbnail_url
    ? rally.thumbnail_url.startsWith("http")
      ? rally.thumbnail_url
      : `${siteUrl}${rally.thumbnail_url}`
    : `${siteUrl}/shuin-logo-horizontal.png`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: Array.from(keywordSet),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      url: canonicalUrl,
      siteName: "SHUIN｜知っている街の、知らない散歩道",
      locale: "ja_JP",
      type: "article",
      images: [
        {
          url: dynamicOgUrl,
          width: 1200,
          height: 630,
          alt: `${info.titleHook}「${rally.title}」`,
        },
        {
          url: ogImageUrl,
          alt: `${info.titleHook}「${rally.title}」`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      images: [dynamicOgUrl],
    },
  };
}

export function buildRouteJsonLd(
  rally: any,
  spotsList: any[],
  walkMetrics: RouteWalkMetrics
) {
  const siteUrl = getSiteUrl();
  const info = extractRouteAreaInfo(rally, spotsList);
  const canonicalUrl = `${siteUrl}/routes/${rally.id}`;
  const mins = walkMetrics.estimatedMinutes;
  const distKm = walkMetrics.distanceKm.toFixed(1);
  const spotCount = walkMetrics.spotCount || spotsList.length;

  const ogImageUrl = rally?.thumbnail_url
    ? rally.thumbnail_url.startsWith("http")
      ? rally.thumbnail_url
      : `${siteUrl}${rally.thumbnail_url}`
    : `${siteUrl}/shuin-logo-horizontal.png`;

  const touristTrip = {
    "@type": "TouristTrip",
    "@id": `${canonicalUrl}#trip`,
    name: `${info.titleHook}：${rally.title}`,
    description: rally.description,
    url: canonicalUrl,
    image: ogImageUrl,
    touristType: info.topSearchKeywords.slice(0, 5),
    keywords: Array.from(
      new Set([
        ...info.topSearchKeywords.slice(0, 8),
        `${info.areaName} デート`,
        `${info.areaName} 散歩`,
        `${info.areaName} 街歩き`,
        `${info.areaName} 散策ルート`,
      ])
    ).join(", "),
    itinerary: {
      "@type": "ItemList",
      numberOfItems: spotsList.length,
      itemListElement: spotsList.map((spot: any, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "TouristAttraction",
          name: spot.name,
          description: spot.description || `${info.areaName}の立ち寄りスポット`,
          address: spot.address || info.fullAreaLabel,
          ...(typeof spot.lat === "number" && typeof spot.lng === "number"
            ? {
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: spot.lat,
                  longitude: spot.lng,
                },
              }
            : {}),
        },
      })),
    },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "SHUIN まちのしるし",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "街歩きルート一覧",
        item: `${siteUrl}/routes`,
      },
      ...(info.prefecture
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: `${info.prefecture}の街歩き・散歩ルート`,
              item: `${siteUrl}/areas/${encodeURIComponent(info.prefecture)}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: `${info.areaName}：${rally.title}`,
              item: canonicalUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: `${info.areaName}：${rally.title}`,
              item: canonicalUrl,
            },
          ]),
    ],
  };

  const faqPage = {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `${info.titleHook}「${rally.title}」の所要時間と歩行距離は？`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${info.areaName}（${info.fullAreaLabel}）を徒歩でめぐるこのルートは、全${spotCount}箇所・歩行距離約${distKm}kmで、所要時間は約${mins}分が目安です。車なしで気軽に巡る半日散歩や街歩きコース、ひとり散歩や休日のお出かけコースとしても楽しめます。`,
        },
      },
      {
        "@type": "Question",
        name: `この${info.areaName}ルートではどんなスポット・立ち寄り先をめぐりますか？`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${info.spotNames.join(" → ")}の順に全${spotCount}箇所を訪れます。グルメ・カフェや買い物の立ち寄りを含めた予算目安は「${info.budgetLabel}」です。`,
        },
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [touristTrip, breadcrumb, faqPage],
  };
}

export function extractPrefectureHubSeoInfo(
  prefecture: string,
  routesList: any[]
): PrefectureKeywordEntry {
  const cached = byPrefectureMap[prefecture];
  const region = PREFECTURE_REGION_MAP[prefecture] || cached?.region || "全国";

  const areaSet = new Set<string>(cached?.areaNames || []);
  const citySet = new Set<string>(cached?.cities || []);
  const categorySet = new Set<string>(cached?.categories || []);
  const liveSpotNames: string[] = [];
  let liveSpotCount = 0;
  const routeSpotLists: string[][] = [];

  for (const r of routesList || []) {
    const spots = Array.isArray(r.spots) ? r.spots : [];
    liveSpotCount += spots.length;
    const info = extractRouteAreaInfo(r, spots);
    if (info.areaName && info.areaName !== prefecture) {
      areaSet.add(info.areaName);
    }
    if (info.cityName) {
      citySet.add(info.cityName);
    }
    if (r.category) {
      categorySet.add(r.category);
    }
    const namesInRoute = spots
      .map((s: any) => (typeof s?.name === "string" ? s.name.trim() : ""))
      .filter(Boolean);
    if (namesInRoute.length > 0) {
      routeSpotLists.push(namesInRoute);
    }
  }

  // 各ルートから代表的なスポット（駅単体より名所・店舗を優先）を1件ずつラウンドロビンで抽出し、県内各地の魅力をバランス良く訴求する
  if (routeSpotLists.length > 0) {
    for (const names of routeSpotLists) {
      if (liveSpotNames.length >= 16) break;
      const picked =
        names.find(
          (n) =>
            !/駅(?:[（(][^）)]*[）)])?$/.test(n) &&
            n.length <= 16 &&
            !liveSpotNames.includes(n)
        ) ||
        names.find((n) => !/駅(?:[（(][^）)]*[）)])?$/.test(n) && !liveSpotNames.includes(n)) ||
        names.find((n) => !liveSpotNames.includes(n));
      if (picked) {
        liveSpotNames.push(picked);
      }
    }
    for (const names of routeSpotLists) {
      for (const n of names) {
        if (liveSpotNames.length >= 16) break;
        if (!liveSpotNames.includes(n)) {
          liveSpotNames.push(n);
        }
      }
      if (liveSpotNames.length >= 16) break;
    }
  }

  const spotNames =
    liveSpotNames.length > 0 ? liveSpotNames : [...(cached?.featuredSpots || [])];

  const routeCount = routesList.length || cached?.routeCount || 0;
  const spotCount = liveSpotCount || cached?.spotCount || routeCount * 5;
  const maturityTier: "rich" | "growing" | "empty" =
    routeCount >= 3 ? "rich" : routeCount >= 1 ? "growing" : "empty";

  const areaNames = Array.from(areaSet);
  const shortPref = prefecture.replace(/[都府県]$/, "");
  const titleHook =
    cached?.titleHook || `${prefecture}の街歩き・散歩散策コース`;
  const subHook = cached?.subHook || "徒歩マップ・所要時間";

  const shortAreas = prioritizePrefectureAreaChips(
    prefecture,
    Array.from(
      new Set(areaNames.map((a) => formatPrefectureAreaChip(a)).filter(Boolean))
    )
  );
  const areaPreview =
    shortAreas.length > 0
      ? `${shortAreas.slice(0, 4).join("・")}${shortAreas.length > 4 ? "など" : ""}`
      : prefecture;
  const spotPreview =
    spotNames.length > 0
      ? spotNames.slice(0, 3).join("、")
      : "";

  const hasCastleGsc = (cached?.gscTopQueries || []).some((q) =>
    /城めぐり/.test(q)
  );
  const castleLeadPrefix = hasCastleGsc ? "城めぐり・城下町散策をはじめ、" : "";
  const leadSummary =
    routeCount >= 3
      ? `車なし・徒歩で半日から巡れる${prefecture}の街歩き・散歩ルート全${routeCount}コース（徒歩マップ・所要時間付き）。${castleLeadPrefix}${areaPreview}を中心に${spotPreview ? `${spotPreview}など` : ""}計${spotCount}箇所を訪ね、土地の物語としるしを辿れます。`
      : routeCount >= 1
        ? `${prefecture}では現在、${areaPreview}をめぐる街歩きルート（全${routeCount}ルート・${spotCount}箇所のスポット）を公開中です。${spotPreview ? `${spotPreview}など、` : ""}ガイドブックだけでは見えない街の物語を徒歩で辿りながら、訪れた場所のしるし（SHUIN）を刻むことができます。順次${prefecture}内の新たな駅・エリアのルートも拡充しています。`
        : `${prefecture}エリアの街歩きルートは現在準備・拡充中です。近隣の${region}エリアで公開中のルートから気になる街を探してみてください。`;

  const topSearchKeywords =
    cached?.topSearchKeywords && cached.topSearchKeywords.length > 0
      ? cached.topSearchKeywords
      : [
          `${prefecture} 散歩コース`,
          `${shortPref} 街歩き`,
          `${shortPref} 散策コース`,
          `${shortPref} ひとり散歩 電車`,
          ...areaNames.slice(0, 6).map((a) => `${a} 街歩き`),
        ];

  return {
    prefecture,
    region,
    routeCount,
    spotCount,
    maturityTier,
    areaNames,
    cities: Array.from(citySet),
    lines: cached?.lines || [],
    categories: Array.from(categorySet),
    featuredSpots: spotNames.slice(0, 12),
    titleHook,
    subHook,
    leadSummary,
    topSearchKeywords,
  };
}

export function buildPrefectureHubSeoMetadata(
  prefecture: string,
  routesList: any[]
): Metadata {
  const siteUrl = getSiteUrl();
  const hubInfo = extractPrefectureHubSeoInfo(prefecture, routesList);
  const canonicalUrl = `${siteUrl}/areas/${encodeURIComponent(prefecture)}`;

  const shortAreas = prioritizePrefectureAreaChips(
    prefecture,
    Array.from(
      new Set(
        hubInfo.areaNames.map((a) => formatPrefectureAreaChip(a)).filter(Boolean)
      )
    )
  );
  const areaPreview =
    shortAreas.length > 0
      ? `${shortAreas.slice(0, 3).join("・")}${shortAreas.length > 3 ? "など" : ""}`
      : "";

  const compactPrefTitleHook = hubInfo.titleHook.replace(
    /街歩き・散歩散策コース$/,
    "街歩き・散歩コース"
  );
  const hasCarFreeInTitle = /車なし|徒歩/.test(compactPrefTitleHook);
  const countBadge =
    hubInfo.routeCount > 0
      ? hasCarFreeInTitle
        ? `全${hubInfo.routeCount}選`
        : `車なし徒歩${hubInfo.routeCount}選`
      : hubInfo.subHook;
  const hasCastleGsc = (byPrefectureMap[prefecture]?.gscTopQueries || []).some(
    (q) => /城めぐり/.test(q)
  );
  const metaTailBase =
    hasCastleGsc && !compactPrefTitleHook.includes("城めぐり")
      ? areaPreview
        ? `城めぐり・${areaPreview}`
        : "城めぐり"
      : areaPreview;
  const metaTail = metaTailBase ? `${metaTailBase} ${countBadge}` : countBadge;
  const seoTitle = `${compactPrefTitleHook}｜${metaTail}`;
  const seoDescription = hubInfo.leadSummary;

  const firstThumb = routesList.find((r) => r?.thumbnail_url)?.thumbnail_url;
  const ogImageUrl = firstThumb
    ? firstThumb.startsWith("http")
      ? firstThumb
      : `${siteUrl}${firstThumb}`
    : `${siteUrl}/shuin-logo-horizontal.png`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [
      ...hubInfo.topSearchKeywords,
      `${prefecture} デート`,
      `${prefecture.replace(/[都府県]$/, "")} 散歩`,
      `${prefecture} 街歩き`,
      `${prefecture.replace(/[都府県]$/, "")} 散策`,
      `${prefecture} 車なし 散歩`,
      ...hubInfo.featuredSpots.slice(0, 6),
      "SHUIN",
      "まちのしるし",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      url: canonicalUrl,
      siteName: "SHUIN｜知っている街の、知らない散歩道",
      locale: "ja_JP",
      type: "website",
      images: [{ url: ogImageUrl, alt: seoTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      images: [ogImageUrl],
    },
  };
}

export function buildPrefectureHubJsonLd(
  prefecture: string,
  routesList: any[]
) {
  const siteUrl = getSiteUrl();
  const hubInfo = extractPrefectureHubSeoInfo(prefecture, routesList);
  const canonicalUrl = `${siteUrl}/areas/${encodeURIComponent(prefecture)}`;

  const collectionPage = {
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#collection`,
    name: `${hubInfo.titleHook}一覧`,
    description: hubInfo.leadSummary,
    url: canonicalUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: routesList.length,
      itemListElement: routesList.map((r: any, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/routes/${r.id}`,
        name: r.title,
        description: r.description,
      })),
    },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "SHUIN まちのしるし",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "全国エリア別ルート一覧",
        item: `${siteUrl}/areas`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${prefecture}の街歩き・散歩ルート`,
        item: canonicalUrl,
      },
    ],
  };

  const shortAreas = prioritizePrefectureAreaChips(
    prefecture,
    Array.from(
      new Set(
        hubInfo.areaNames.map((a) => formatPrefectureAreaChip(a)).filter(Boolean)
      )
    )
  );
  const faqPage = {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `${prefecture}で車なし（電車・徒歩）で巡れる街歩き・散歩コースはありますか？`,
        acceptedAnswer: {
          "@type": "Answer",
          text: hubInfo.leadSummary,
        },
      },
      {
        "@type": "Question",
        name: `${prefecture}のルートではどのエリアやスポットをめぐることができますか？`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${shortAreas.length > 0 ? `${shortAreas.join("・")}の各駅・街エリアを中心に、` : ""}${hubInfo.featuredSpots.length > 0 ? `${hubInfo.featuredSpots.slice(0, 8).join("、")}など` : ""}計${hubInfo.spotCount}箇所のスポットを一筆書きの徒歩ルートで巡ることができます。`,
        },
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [collectionPage, breadcrumb, faqPage],
  };
}

function resolveSpotTitleAngle(spotName: string, actualSpotDesc: string): string {
  const hasFixedHoliday = /(?:定休|(?:月|火|水|木|金|土|日|祝)曜?休)/.test(
    actualSpotDesc.replace(/不定休/g, "")
  );
  if (/駅(?:[（(][^）)]*[）)])?$/.test(spotName.trim())) {
    if (/(?:無料.*足湯|足湯.*無料)/.test(actualSpotDesc)) {
      return "無料足湯・周辺の見どころ・徒歩マップ";
    }
    if (/足湯/.test(actualSpotDesc)) {
      return "足湯・周辺の見どころ・徒歩マップ";
    }
    return "周辺の見どころ・徒歩マップ";
  }
  const combinedText = `${spotName} ${actualSpotDesc}`;
  const hasCraftWorkshop =
    /工房/.test(combinedText) &&
    !/(?:カフェ|caf[eé]|コーヒー|珈琲|レストラン|食堂|食事処|中国料理|中華料理|ラーメン|味工房|ベーカリー|パン|パティスリー|菓子|ケーキ)/i.test(
      spotName
    ) &&
    !/(?:パン|麦|菓子|ケーキ|スイーツ|珈琲|コーヒー|麺|そば|蕎麦|うどん|チーズ|味噌|抹茶|チョコレート|ビール)工房/.test(
      combinedText
    ) &&
    !/(?:店内の工房|専用工房|店内工房|自家焙煎工房|石臼挽きの.*工房|工房で焼|工房で手作り|農産物直売所)/.test(
      actualSpotDesc
    );
  const isGalleryCafe =
    /(?:カフェ＆ギャラリー|カフェ・ギャラリー|ギャラリーカフェ|茶房・ギャラリー|ギャラリー＆(?:ブック)?カフェ)/i.test(
      combinedText
    ) && !/(?:美術館|博物館|資料館|市立|県立)/.test(spotName);
  const isCompositeCafeOrDining =
    /(?:複合施設・カフェ|和菓子＆カフェ複合施設|複合施設「[^」]+」内にある|複合施設[^。]*1階の(?:カフェ|レストラン|食堂|ベーカリー))/.test(
      actualSpotDesc
    ) ||
    /(?:カフェ|caf[eé]|食堂|レストラン|ベーカリー|パン|パティスリー|菓子)/i.test(
      spotName
    );
  const isShrineOrTemple =
    /(?:神社|大社|神宮|八幡宮|稲荷|寺|観音|不動|大師)(?:[（(][^）)]*[）)])?$/.test(
      spotName.trim()
    ) ||
    (/(?:神社|大社|神宮|八幡宮|(?<![ァ-ヴー])寺(?![町内店])|寺院)/.test(
      spotName
    ) &&
      !/(?:店|本店|支店|本舗|本家|食堂|カフェ|喫茶|ベーカリー|駅|ギャラリー|茶寮|cafe|caf[eé]|coffee|bar|restaurant|bakery|roastery)/i.test(
        spotName
      ));
  const isOnsenVenue =
    !isShrineOrTemple &&
    /(?:温泉|共同浴場|銭湯|公衆浴場)/.test(spotName) &&
    !/(?:食事処|レストラン|食堂|カフェ|喫茶|温泉宿|ホテル|旅館)/.test(
      combinedText
    );
  const isHistoricRuinsSite =
    /(?:御茶屋跡|酒造跡|城跡|城址|陣屋跡)/.test(spotName) &&
    !/(?:カフェ|食堂|レストラン|喫茶|直売)/.test(spotName);
  const isInFacilitySpecialtyShop =
    /(?:COFFEE|珈琲|カフェ|caf[eé]|チョコレート専門店)/i.test(spotName) ||
    /(?:1階|一階)にある(?:自家焙煎)?(?:スペシャルティコーヒー専門店|コーヒー専門店|珈琲専門店|カフェ|レストラン)/.test(
      actualSpotDesc
    ) ||
    /(?:ブック＆カフェ|ブック&カフェ|コーヒースタンドも併設|Bean to Bar.*チョコレート専門店)/.test(
      actualSpotDesc
    );
  const actualSpotDescWithoutNearbyFacility = actualSpotDesc.replace(
    /(?:美術館|博物館|博物苑|資料館)(?:の(?:近く|そば|隣|向かい|前|周辺|目の前)|から徒歩)/g,
    ""
  );
  const isBookstoreSpot = /(?:蔦屋書店|専門書店|独立(?:系)?古?書店|ブック＆カフェ|ブック&カフェ)/.test(
    combinedText
  );
  const isExhibitionSaleFacility =
    !/(?:食堂|レストラン|ランチ|喫茶|カフェ|caf[eé]|ベーカリー|パン屋|うどん|そば|蕎麦|ラーメン)/i.test(
      combinedText
    ) &&
    (/(?:伝統産業会館|工芸館|陶芸館)/.test(spotName) ||
      /(?:展示・販売施設|作品の展示・販売)/.test(actualSpotDesc));
  const isFacilityOrCraftShop =
    /(?:ファクトリーショップ|蔦屋書店|専門書店|独立(?:系)?古?書店)/.test(combinedText) ||
    isExhibitionSaleFacility ||
    (/(?:美術館|博物館|博物苑|資料館|文化発信拠点)/.test(
      `${spotName} ${actualSpotDescWithoutNearbyFacility}`
    ) &&
      !isInFacilitySpecialtyShop) ||
    (/案内所/.test(combinedText) &&
      !/(?:カフェ|珈琲|コーヒー|物産拠点|物産館|特産品)/i.test(combinedText)) ||
    (/記念館/.test(spotName) &&
      !/(?:カフェ|食堂|レストラン|菓子)/.test(spotName)) ||
    (/ギャラリー/.test(combinedText) && !isGalleryCafe) ||
    (/複合施設/.test(combinedText) && !isCompositeCafeOrDining) ||
    hasCraftWorkshop;
  const isNonBakeryRestaurantOrCafe =
    /(?:カフェ＆|イタリアン|レストラン|喫茶|珈琲専門店|珈琲の専門店|珈琲店|コーヒー専門店|コーヒーショップ|蕎麦|そば|うどん|ラーメン|食堂|食事処)/i.test(
      combinedText
    ) &&
    !/(?:ベーカリー|bakery|パン屋|パン工房|ブーランジェリー|(?<![ァ-ヴー・])パン(?![ァ-ヴー]))/i.test(
      spotName
    );
  const spotHasPatisserieOnlyName =
    /(?:パティスリー|patisserie|洋菓子|仏蘭西菓子|ケーキ)/i.test(spotName) &&
    !/(?:ベーカリー|bakery|パン屋|パン工房|ブーランジェリー|(?<![ァ-ヴー・])パン(?![ァ-ヴー]))/i.test(
      spotName
    );
  const isBakeryShop =
    !isFacilityOrCraftShop &&
    !isNonBakeryRestaurantOrCafe &&
    !/和洋菓子舗/.test(actualSpotDesc) &&
    !/(?:外観見学|店舗機能は.*移転)/.test(actualSpotDesc) &&
    (!spotHasPatisserieOnlyName || /(?:ベーカリー|bakery)/i.test(actualSpotDesc)) &&
    /(?:ベーカリー|bakery|パン屋|パン工房|焼きたてパン|焼き立てパン|天然酵母パン|ブーランジェリー|バゲット|クロワッサン|惣菜パン|菓子パン|食パン|コッペパン|(?<![ァ-ヴー・])パン(?![ァ-ヴー]))/i.test(
      combinedText
    );
  if (isBakeryShop) {
    const isBakeryAndSweets =
      /(?:パン・洋菓子|パンと洋菓子|洋菓子・ベーカリー|パティスリー・ベーカリー|シュークリーム)/.test(
        actualSpotDesc
      );
    const hasBakeryCafe =
      /(?:ベーカリー＆カフェ|ベーカリーカフェ|カフェも併設|カフェ併設|カフェ席|イートイン|カフェ\d{1,2}:\d{2})/.test(
        actualSpotDesc
      );
    const bakeryLabel = isBakeryAndSweets
      ? "パン・洋菓子"
      : hasBakeryCafe
        ? "焼きたてパン・カフェ"
        : "焼きたてパン";
    if (/(?:\d{1,2}:\d{2}|営業)/.test(actualSpotDesc)) {
      return `営業時間・${bakeryLabel}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${bakeryLabel}・アクセス`;
    }
    return `${bakeryLabel}・アクセス`;
  }
  const spotHasWagashiName = /(?:御菓子司|御菓子処|菓子司|菓匠苑|和菓子司|和菓子処|和菓子店|和洋菓子舗|和菓子|菓舗|菓子舗|餅菓子|もち菓子|(?:だんご|団子|まんじゅう|饅頭|大福|煎餅)(?:店|本舗|屋)?)/.test(
    spotName
  );
  const isJapaneseConfectioneryShop =
    !isFacilityOrCraftShop &&
    (spotHasWagashiName ||
      !/(?:庭園|公園|カフェ|喫茶|cafe|restaurant|レストラン|食堂|喰い処|喰処|食べ処|食事処|ラーメン|そば|蕎麦|うどん)/i.test(
        combinedText
      )) &&
    /(?:御菓子司|御菓子処|菓子司|和菓子司|和菓子処|和菓子店|和洋菓子舗|和洋菓子|和菓子|菓舗|菓子舗|餅菓子|もち菓子|餅・だんごの専門店|だんごの専門店|団子専門店)/.test(
      combinedText
    );
  if (isJapaneseConfectioneryShop) {
    const sweetLabel = /(?:だんご|団子)/.test(spotName)
      ? "だんご・和菓子"
      : /和洋菓子/.test(actualSpotDesc)
        ? "和洋菓子"
        : "和菓子";
    const withCafe = spotHasWagashiName && /(?:カフェ|喫茶)/.test(actualSpotDesc);
    const label = withCafe ? `${sweetLabel}・喫茶` : sweetLabel;
    if (/(?:\d{1,2}:\d{2}|営業)/.test(actualSpotDesc)) {
      return `営業時間・${label}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${label}・アクセス`;
    }
    return `${label}・アクセス`;
  }
  const spotHasPatisserieName = /(?:パティスリー|patisserie|洋菓子|ケーキ|タルト)/i.test(
    spotName
  );
  const isWesternConfectioneryShop =
    !isFacilityOrCraftShop &&
    (spotHasPatisserieName ||
      !/(?:カフェ|喫茶|cafe|restaurant|レストラン|食堂|喰い処|喰処|食べ処|食事処|ラーメン|そば|蕎麦|うどん|ベーカリー|パン屋|パン工房)/i.test(
        combinedText
      )) &&
    /(?:パティスリー|patisserie|洋菓子|ケーキ|タルト|ロールケーキ)/i.test(
      combinedText
    );
  if (isWesternConfectioneryShop) {
    const withCafe = spotHasPatisserieName && /(?:カフェ|cafe)/i.test(actualSpotDesc);
    const label = withCafe ? "洋菓子・カフェ" : "洋菓子";
    if (/(?:\d{1,2}:\d{2}|営業)/.test(actualSpotDesc)) {
      return `営業時間・${label}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${label}・アクセス`;
    }
    return `${label}・アクセス`;
  }
  const isFreeArcadeMarket =
    /(?:朝市|市場)/.test(spotName) &&
    /(?:終日見学自由|終日散策自由|見学自由)/.test(actualSpotDesc) &&
    !/(?:海鮮|鮮魚|魚介|水産|海産|営業時間|\d{1,2}:\d{2})/.test(actualSpotDesc);
  const spotHasFoodShopName =
    !isFreeArcadeMarket &&
    /(?:カフェ|喫茶|珈琲|コーヒー|coffee|caf[eé]|ロースタリー|roastery|ティールーム|レストラン|restaurant|食堂|喰い処|食事処|めん処|麺処|ドライブイン|(?<!高|御)茶屋(?!跡)|茶房|茶寮|菓舗|菓子|(?<![ァ-ヴー・])パン(?![ァ-ヴー])|パン屋|パン工房|ベーカリー|bakery|ラーメン|らーめん|そば|蕎麦|うどん|鮨|寿司|釜めし|釜飯|旬のお料理|酒造(?!跡)|ブルワリー|ブルーイング|brewery|taproom|タップルーム|ハンバーガー|朝市|(?<!一日)市場|の市(?![民街役電長舎政議])|直売店|直売所|漁協|洋食|甘味|和菓子|ちくわ|餅|だんご|団子|まんじゅう|饅頭|スイーツ|ケーキ|パティスリー|ジェラテリア|クレープ|ドーナツ(?!状|型)|お好み焼|かつ丼|割烹|とんかつ|うなぎ|鰻|餃子)/i.test(
      spotName
    );
  const isNonFoodVenueName =
    /(?:公園|庭園|神社|大社|神宮|寺院|図書館|駅|美術館|博物館|記念館|書店|マーケット|細道|裏通り|ホテル|モール|通り|足湯|中華街|古墳|遺跡|墓群|周堤墓|史跡)(?:[（(][^）)]*[）)])?$/.test(
      spotName.trim()
    );
  const isPrimaryBathingOnsen =
    /(?:温泉|共同浴場|銭湯|公衆浴場)/.test(spotName) &&
    /(?:掛け流し|かけ流し|入浴\d|日帰り温泉|日帰り入浴)/.test(actualSpotDesc);
  const isLocalSpecialtyHub =
    /(?:特産館|物産館|物産センター|特産品ショップ)/.test(spotName) ||
    /(?:特産品ショップ|物産館|観光物産館|総合物産館|観光物産センター|観光交流・物産拠点|観光・物産拠点)/.test(
      actualSpotDesc.replace(/隣接する[^。]*(?:特産館|物産館)/g, "")
    );
  const isDiningOrFoodShop =
    !isShrineOrTemple &&
    !isLocalSpecialtyHub &&
    !isExhibitionSaleFacility &&
    (spotHasFoodShopName ||
      (!isOnsenVenue &&
        !isPrimaryBathingOnsen &&
        !isHistoricRuinsSite &&
        !isFreeArcadeMarket &&
        !isNonFoodVenueName &&
        !/外観見学/.test(actualSpotDesc) &&
        /(?:ランチ|モーニング|名物|名産|味わえる|和洋菓子|洋菓子|和菓子|栗菓子|カステラ|焼き菓子|焼菓子|菓子専門店|チョコレート専門店|たい焼き|ぜんざいの専門店|飴の老舗|駄菓子|クレープ専門店|ジェラート専門店|アイスクリームダイナー|おからドーナツ|どうぶつドーナツ|スイーツ|菓子店|菓子処|喫茶店|甘味処|甘味の専門店|茶寮|老舗茶舗|抹茶ソフト|食事処|直売店|直売所|直営店|直売市場|魚市場|漁協直営|海産物|牡蠣|イタリア料理|イタリアンレストラン|イタリアンダイニング|薪窯ピッツァ＆|フランス料理|郷土料理|ご当地グルメ|老舗洋食店|洋食店|中国料理|中華料理|町中華|桜鍋|馬肉鍋|お好み焼き?の名店|とじないかつ丼|ラーメン|沖縄そば|旬の和食|釜めし|銘菓|ちくわ|練り物|ロールケーキ|ケーキ|パン屋|ベーカリー|定食|丼もの|お土産|珈琲|手打ち(?:信州|二八|十割)?そば|手打ち(?:信州|二八|十割)?蕎麦|老舗蕎麦処|蕎麦処|そば処|手打ち(?:讃岐)?うどん|讃岐うどん|麺処|だんごの専門店|ご当地ハンバーガー|クラフトビール|老舗酒造|老舗酒蔵|自家焙煎|スペシャルティコーヒー|コーヒー専門店|珈琲専門店|コーヒースタンド|ハンドドリップ|イタリアンカフェ|隠れ家カフェ|一軒家カフェ|古民家カフェ|温浴カフェ|パティスリー＆カフェ|カフェ・食堂|カフェ＆食堂|カフェ＆ギャラリー|カフェ・ギャラリー|ギャラリーカフェ|茶房・ギャラリー|兼カフェ|カフェ兼|にあるカフェ|そばにあるカフェ|カフェです)/i.test(
          actualSpotDesc
        )));
  if (isDiningOrFoodShop && !isFacilityOrCraftShop && !isOnsenVenue && !isHistoricRuinsSite) {
    const spotNameHasCafeWord =
      /(?:カフェ|喫茶|珈琲|コーヒー|coffee|caf[eé]|茶屋|ティールーム|ロースタリー|roastery)/i.test(
        spotName
      );
    let diningFocus = "名物";
    if (/ドライブイン/.test(spotName)) {
      diningFocus = /和食/.test(actualSpotDesc)
        ? "和食・食事"
        : /定食/.test(actualSpotDesc)
          ? "定食・食事"
          : /名物/.test(actualSpotDesc)
            ? "名物・食事"
            : "食事";
    } else if (/(?:駅弁店|駅弁屋|名物駅弁|駅弁)/.test(actualSpotDesc)) {
      if (/直売[店所]/.test(combinedText)) {
        diningFocus = "駅弁・直売所";
      } else if (/(?:名物|名産)/.test(actualSpotDesc)) {
        diningFocus = "駅弁・名物";
      } else {
        diningFocus = "駅弁";
      }
    } else if (/(?:釜めし|釜飯)/.test(spotName)) {
      diningFocus = /和食/.test(actualSpotDesc) ? "釜めし・和食" : "釜めし";
    } else if (/直売[店所]/.test(combinedText)) {
      if (/直売店/.test(combinedText)) {
        diningFocus = /牡蠣/.test(actualSpotDesc) ? "牡蠣直売店" : "直売店";
      } else {
        diningFocus = "直売所";
      }
    } else if (
      /(?:ブルワリー|ブルーイング|brewery|taproom|タップルーム)/i.test(combinedText)
    ) {
      if (/(?:酒蔵|日本酒)/.test(actualSpotDesc)) {
        diningFocus = "酒蔵・クラフトビール";
      } else if (/レストラン/.test(combinedText)) {
        diningFocus = "クラフトビール・レストラン";
      } else {
        diningFocus = "クラフトビール";
      }
    } else if (
      /(?:ご当地ハンバーガー|ハンバーガー|グルメバーガー|スペシャルバーガー)/.test(
        combinedText
      ) &&
      !/パスタ/.test(actualSpotDesc)
    ) {
      diningFocus = "ハンバーガー";
    } else if (/甘味処/.test(actualSpotDesc)) {
      diningFocus = /(?:喫茶店|純喫茶)/.test(actualSpotDesc)
        ? "甘味処・喫茶"
        : /栗きんとん/.test(actualSpotDesc)
          ? "栗きんとん・甘味処"
          : "甘味処";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:イタリアンレストラン|イタリアンダイニング)/.test(actualSpotDesc)
    ) {
      diningFocus = /カフェ|caf[eé]/i.test(actualSpotDesc)
        ? "イタリアン・カフェ"
        : "イタリアン";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      (/(?:ピッツァ|ピザ)/.test(spotName) ||
        /薪窯ピッツァ＆/.test(actualSpotDesc)) &&
      /カフェ|caf[eé]/i.test(actualSpotDesc)
    ) {
      diningFocus = "ピッツァ・カフェ";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      !spotNameHasCafeWord &&
      /(?:たい焼き)/.test(actualSpotDesc)
    ) {
      diningFocus = /甘味/.test(actualSpotDesc) ? "たい焼き・甘味" : "たい焼き";
    } else if (!spotNameHasCafeWord && /(?:喫茶店|純喫茶)/.test(actualSpotDesc)) {
      diningFocus = "喫茶";
    } else if (
      !spotNameHasCafeWord &&
      /(?:カフェ|cafe)/i.test(actualSpotDesc) &&
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc)
    ) {
      if (/和紙/.test(actualSpotDesc) && /(?:兼カフェ|カフェ兼)/.test(actualSpotDesc)) {
        diningFocus = "和紙・カフェ";
      } else if (
        /(?:和カフェ|和スイーツ|抹茶|団子|だんご)/.test(actualSpotDesc) &&
        /(?:甘味|茶房|和カフェ)/.test(`${spotName} ${actualSpotDesc}`)
      ) {
        diningFocus =
          /抹茶/.test(actualSpotDesc) && /和スイーツ/.test(actualSpotDesc)
            ? "和カフェ・抹茶スイーツ"
            : "和カフェ・スイーツ";
      } else if (
        /茶寮/.test(combinedText) &&
        /(?:甘味|ぜんざい|抹茶)/.test(actualSpotDesc) &&
        !/(?:うどん|そば|蕎麦)/.test(spotName)
      ) {
        diningFocus = "茶寮・甘味";
      } else {
        diningFocus = "カフェ";
      }
    } else if (
      /(?:老舗洋食店|洋食店)/.test(actualSpotDesc) &&
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc)
    ) {
      diningFocus = /ランチ/.test(actualSpotDesc) ? "洋食・ランチ" : "洋食";
    } else if (
      /ランチ/.test(actualSpotDesc) &&
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc)
    ) {
      diningFocus = /洋食/.test(actualSpotDesc) ? "洋食・ランチ" : "ランチ";
    } else if (
      (/(?:朝市|市場|の市(?![民街役電長舎政議]))/.test(spotName) ||
        /(?:直売市場|魚市場|水産市場)/.test(actualSpotDesc)) &&
      /(?:海鮮|鮮魚|魚介|水産|海産|鰹|マグロ|まぐろ|鮪|カニ|ガニ|蟹|牡蠣|カキ|のへ丼|のっけ丼)/.test(
        combinedText
      )
    ) {
      diningFocus =
        /(?:牡蠣|カキ)/.test(actualSpotDesc) &&
        /(?:鮮魚|魚介|海鮮|水産|海産)/.test(actualSpotDesc)
          ? "海鮮市場・牡蠣"
          : /名物/.test(actualSpotDesc)
            ? "海鮮市場・名物"
            : /お土産/.test(actualSpotDesc)
              ? "海鮮市場・お土産"
              : /食堂/.test(actualSpotDesc)
                ? "海鮮市場・食堂"
                : "海鮮市場";
    } else if (/朝市/.test(spotName)) {
      diningFocus = /名物/.test(actualSpotDesc) ? "朝市・名物" : "朝市";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:朝市|市場|の市(?![民街役電長舎政議]))/.test(spotName) &&
      /お土産/.test(actualSpotDesc)
    ) {
      diningFocus = "市場・お土産";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:食堂|喰処|喰い処|食べ処)/.test(combinedText) &&
      /(?:定食|ラーメン|丼もの|カレー|そば|蕎麦|うどん)/.test(actualSpotDesc)
    ) {
      diningFocus =
        /ラーメン/.test(actualSpotDesc) && /定食/.test(actualSpotDesc)
          ? "定食・ラーメン"
          : "定食・メニュー";
    } else if (
      /沖縄そば/.test(combinedText) &&
      !/(?:カフェ|喫茶|レストラン|ケーキ|スイーツ|パン|ベーカリー|cafe|coffee)/i.test(
        spotName
      )
    ) {
      diningFocus = /(?:名物|名産)/.test(actualSpotDesc)
        ? "沖縄そば・名物"
        : "沖縄そば";
    } else if (
      (/(?<!焼き?|中華|沖縄|油|まぜ)(?:そば|蕎麦)/.test(spotName) ||
        /(?:手打ち(?:信州|二八|十割)?そば|手打ち(?:信州|二八|十割)?蕎麦|十割そば|二八そば|ざるそば|もりそば|かけそば|おろしそば|出雲そば|割子そば|板そば|田舎そば|蕎麦[処屋店]|そば処)/.test(
          actualSpotDesc
        ) ||
        /(?:「[^」]*(?<!焼き?|中華|沖縄|油|まぜ)(?:そば|蕎麦)」|名物の[^。]*(?<!焼き?|中華|沖縄|油|まぜ)(?:そば|蕎麦))/.test(
          actualSpotDesc
        )) &&
      !/(?:カフェ|喫茶|レストラン|ケーキ|スイーツ|パン|ベーカリー|cafe|coffee)/i.test(
        spotName
      )
    ) {
      const nameHasSoba = /(?:そば|蕎麦)/.test(spotName);
      if (/(?:名物|名産)/.test(actualSpotDesc)) {
        diningFocus = /手打ち/.test(combinedText)
          ? "手打ちそば・名物"
          : nameHasSoba
            ? "名物"
            : "そば・名物";
      } else {
        diningFocus = /手打ち/.test(combinedText)
          ? "手打ちそば"
          : nameHasSoba
            ? "メニュー"
            : "そば・メニュー";
      }
    } else if (
      (/(?:うどん)/.test(spotName) ||
        /(?:手打ち(?:讃岐)?うどん|讃岐うどん|釜あげうどん|伊勢うどん|稲庭うどん|水沢うどん|うどん[処屋店])/.test(
          actualSpotDesc
        )) &&
      !/(?:カフェ|喫茶|レストラン|ケーキ|スイーツ|パン|ベーカリー|菓子|cafe|coffee)/i.test(
        spotName
      )
    ) {
      const nameHasUdon = /うどん/.test(spotName);
      if (/(?:名物|名産)/.test(actualSpotDesc)) {
        diningFocus = /手打ち/.test(combinedText)
          ? "手打ちうどん・名物"
          : nameHasUdon
            ? "名物"
            : "うどん・名物";
      } else {
        diningFocus = /手打ち/.test(combinedText)
          ? "手打ちうどん"
          : nameHasUdon
            ? "メニュー"
            : "うどん・メニュー";
      }
    } else if (
      /(?:中国料理|中華料理)/.test(actualSpotDesc) &&
      !/(?:ラーメン|中華そば)/.test(spotName) &&
      !/(?:カフェ|喫茶|パン|ケーキ|スイーツ|菓子|cafe|coffee)/i.test(spotName)
    ) {
      diningFocus = /(?:名物|名産)/.test(actualSpotDesc)
        ? "中華料理・名物"
        : "中華料理";
    } else if (
      /(?:ラーメン|らーめん|中華そば)/.test(combinedText) &&
      !/定食/.test(actualSpotDesc) &&
      !/(?:カフェ|喫茶|パン|ケーキ|スイーツ|菓子|cafe|coffee)/i.test(spotName)
    ) {
      if (/食べ比べ/.test(actualSpotDesc)) {
        diningFocus = "ラーメン食べ比べ";
      } else if (/中華そば/.test(spotName)) {
        diningFocus = /(?:名物|名産)/.test(actualSpotDesc)
          ? "中華そば・名物"
          : "中華そば・メニュー";
      } else {
        diningFocus = /(?:名物|名産)/.test(actualSpotDesc)
          ? "ラーメン・名物"
          : "ラーメン・メニュー";
      }
    } else if (
      /町中華/.test(actualSpotDesc) &&
      !/(?:ラーメン|中華そば)/.test(actualSpotDesc)
    ) {
      diningFocus = /(?:名物|名産)/.test(actualSpotDesc)
        ? "中華料理・名物"
        : "中華料理";
    } else if (
      /(?:うなぎ|鰻)/.test(spotName) &&
      !/(?:カフェ|喫茶|パン|ケーキ|スイーツ|菓子|cafe|coffee)/i.test(spotName)
    ) {
      diningFocus = /(?:名物|名産)/.test(actualSpotDesc) ? "うなぎ・名物" : "うなぎ";
    } else if (
      /(?:海鮮食事処|海鮮丼|カニ料理|松葉ガニ|香住ガニ|地魚|刺身定食|活魚割烹|網元料理|しらす料理|鮮魚店|市場食堂)/.test(
        combinedText
      ) &&
      !/(?:そば|蕎麦|カフェ|喫茶|珈琲|パン|菓子)/i.test(spotName)
    ) {
      if (
        /(?:カニ料理|松葉ガニ|香住ガニ)/.test(actualSpotDesc) &&
        /海鮮丼/.test(actualSpotDesc)
      ) {
        diningFocus = "海鮮丼・カニ料理";
      } else if (/海鮮丼/.test(actualSpotDesc)) {
        diningFocus = /名物/.test(actualSpotDesc) ? "海鮮丼・名物" : "海鮮丼";
      } else if (/しらす/.test(combinedText)) {
        diningFocus = /名物/.test(actualSpotDesc)
          ? "しらす料理・名物"
          : "しらす料理";
      } else {
        diningFocus = /名物/.test(actualSpotDesc) ? "海鮮・名物" : "海鮮料理";
      }
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:珈琲|コーヒー|紅茶|茶葉|喫茶|カフェ|スイーツ|ケーキ|チーズケーキ|焼き?菓子|バウムクーヘン|ハンドドリップ|スペシャルティコーヒー|caf[eé]|coffee)/i.test(
        actualSpotDesc
      )
    ) {
      const hasConcreteMenuOrDrink =
        /(?:珈琲|コーヒー|紅茶|茶葉|メニュー|スイーツ|ケーキ|チーズケーキ|パフェ|パンケーキ|バウムクーヘン|パスタ|ピザ|カレー|ランチ|モーニング|焼き?菓子|タルト|ジェラート|アイス|ハンバーガー|サンド|料理|グルメ|味わえる|ハンドドリップ|スペシャルティコーヒー|エスプレッソ|ラテ|スコーン|キッシュ|うどん)/.test(
          actualSpotDesc
        );
      if (
        !hasConcreteMenuOrDrink &&
        /土日(?:中心|限定)?に?営業/.test(actualSpotDesc)
      ) {
        return /隠れ家カフェ/.test(actualSpotDesc)
          ? "土日営業・隠れ家カフェ・アクセス"
          : "土日営業・営業時間・アクセス";
      }
      if (/お土産/.test(actualSpotDesc)) {
        diningFocus =
          spotNameHasCafeWord &&
          /(?:茶葉|日本茶|和紅茶|抹茶|緑茶)/.test(actualSpotDesc) &&
          !/(?:珈琲|コーヒー)/.test(actualSpotDesc)
            ? "茶葉・お土産"
            : spotNameHasCafeWord &&
                /(?:茶葉|珈琲|コーヒー|紅茶|メニュー|スイーツ)/.test(actualSpotDesc)
              ? "メニュー・お土産"
              : "お土産";
      } else if (/温浴カフェ/.test(actualSpotDesc)) {
        diningFocus = "温泉・カフェ";
      } else if (/パティスリー＆カフェ/.test(actualSpotDesc)) {
        diningFocus = "洋菓子・カフェ";
      } else if (/カフェ・食堂/.test(actualSpotDesc)) {
        diningFocus = /うどん/.test(actualSpotDesc) ? "カフェ・うどん" : "カフェ・食堂";
      } else if (
        /(?:チーズケーキ)/.test(actualSpotDesc) &&
        /(?:焼き?菓子)/.test(actualSpotDesc)
      ) {
        diningFocus = "チーズケーキ・焼き菓子";
      } else if (
        /(?:コーヒー|珈琲)/.test(actualSpotDesc) &&
        /ドーナツ/.test(actualSpotDesc)
      ) {
        diningFocus = /(?:マフィン|スコーン|焼き?菓子)/.test(actualSpotDesc)
          ? "珈琲・ドーナツ・焼き菓子"
          : "珈琲・ドーナツ";
      } else if (/スイーツ/.test(actualSpotDesc)) {
        diningFocus = /(?:自家焙煎|スペシャルティコーヒー|ハンドドリップ|ロースタリー|roastery|(?:珈琲|コーヒー)(?:が人気|も人気|を味わ|や|と))/i.test(
          combinedText
        )
          ? "珈琲・スイーツ"
          : "スイーツ";
      } else if (/焼き?菓子/.test(actualSpotDesc)) {
        diningFocus =
          isGalleryCafe
            ? "カフェ・焼き菓子"
            : (spotNameHasCafeWord || /(?:スペシャルティコーヒー|自家焙煎)/.test(actualSpotDesc)) &&
                /(?:自家焙煎|珈琲|コーヒー)/.test(actualSpotDesc)
              ? "珈琲・焼き菓子"
              : "焼き菓子";
      } else if (/カステラ/.test(actualSpotDesc)) {
        diningFocus = /喫茶/.test(actualSpotDesc) ? "カステラ・喫茶" : "カステラ";
      } else if (isGalleryCafe) {
        diningFocus = /茶房/.test(actualSpotDesc) ? "茶房・ギャラリー" : "カフェ・ギャラリー";
      } else if (/モーニング/.test(actualSpotDesc) && !/ランチ/.test(actualSpotDesc)) {
        diningFocus = /(?:珈琲|コーヒー)/.test(actualSpotDesc)
          ? "珈琲・モーニング"
          : /喫茶/.test(actualSpotDesc)
            ? "喫茶・モーニング"
            : "モーニング";
      } else if (/(?:喫茶店|純喫茶|洋食)/.test(actualSpotDesc)) {
        diningFocus = "喫茶";
      } else if (
        /(?:自家焙煎|スペシャルティコーヒー|ハンドドリップ|コーヒースタンド)/.test(
          actualSpotDesc
        )
      ) {
        diningFocus = "珈琲・カフェ";
      } else if (
        /(?:ピザ|ピッツァ)/.test(actualSpotDesc) &&
        /(?:珈琲|コーヒー)/.test(actualSpotDesc)
      ) {
        diningFocus = "ピザ・珈琲";
      } else if (
        /(?:スパイスカレー|カレー)/.test(actualSpotDesc) &&
        /(?:珈琲|コーヒー)/.test(actualSpotDesc)
      ) {
        diningFocus = "珈琲・カレー";
      } else if (
        /(?:珈琲|コーヒー)/.test(actualSpotDesc) &&
        /軽食/.test(actualSpotDesc)
      ) {
        diningFocus = "珈琲・軽食";
      } else if (/甘味/.test(actualSpotDesc) && /軽食/.test(actualSpotDesc)) {
        diningFocus = "甘味・軽食";
      } else if (!hasConcreteMenuOrDrink) {
        if (/イタリアンカフェ/.test(actualSpotDesc)) {
          diningFocus = "イタリアンカフェ";
        } else if (/隠れ家カフェ/.test(actualSpotDesc)) {
          diningFocus = "隠れ家カフェ";
        } else if (spotNameHasCafeWord) {
          diningFocus = /(?:コーヒー|coffee)/i.test(spotName) ? "コーヒー・カフェ" : "カフェ";
        } else {
          diningFocus = "カフェ";
        }
      } else {
        diningFocus = "メニュー";
      }
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      !spotNameHasCafeWord &&
      !/(?:うどん|そば|蕎麦)/.test(spotName) &&
      /ぜんざいの専門店/.test(actualSpotDesc)
    ) {
      diningFocus = "ぜんざい・甘味";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /茶寮/.test(combinedText) &&
      /(?:甘味|菓子|抹茶)/.test(actualSpotDesc) &&
      !/(?:うどん|そば|蕎麦)/.test(spotName)
    ) {
      diningFocus = "茶寮・甘味";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:栗菓子|栗落雁)/.test(actualSpotDesc)
    ) {
      diningFocus = "栗菓子・和菓子";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:飴の老舗|組飴|駄菓子)/.test(actualSpotDesc)
    ) {
      diningFocus = /駄菓子/.test(actualSpotDesc) ? "駄菓子" : "和菓子・飴";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /老舗茶舗/.test(actualSpotDesc)
    ) {
      diningFocus = /抹茶ソフト/.test(actualSpotDesc)
        ? "茶舗・抹茶スイーツ"
        : "日本茶・茶舗";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /チョコレート専門店/.test(combinedText)
    ) {
      diningFocus = /カフェ|caf[eé]/i.test(combinedText)
        ? "チョコレート・カフェ"
        : "チョコレート";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      (/(?:ジェラテリア)/.test(spotName) ||
        /ジェラート専門店/.test(actualSpotDesc))
    ) {
      diningFocus = "ジェラート";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /アイスクリームダイナー/.test(actualSpotDesc)
    ) {
      diningFocus = /ドーナツ/.test(actualSpotDesc)
        ? "アイスクリーム・ドーナツ"
        : "アイスクリーム";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /クレープ専門店/.test(combinedText)
    ) {
      diningFocus = "クレープ";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:おからドーナツ|どうぶつドーナツ)/.test(combinedText) &&
      !/(?:珈琲|コーヒー)/.test(actualSpotDesc)
    ) {
      diningFocus = /甘味/.test(actualSpotDesc) ? "ドーナツ・甘味" : "ドーナツ";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      !spotNameHasCafeWord &&
      !/(?:カフェ|喫茶|caf[eé])/i.test(actualSpotDesc) &&
      /(?:老舗酒蔵|老舗酒造)/.test(actualSpotDesc)
    ) {
      const baseSakeFocus = /直売/.test(actualSpotDesc)
        ? "酒蔵・直売"
        : "酒蔵・地酒";
      diningFocus = /登録有形文化財/.test(actualSpotDesc)
        ? `${baseSakeFocus}・登録有形文化財`
        : baseSakeFocus;
    } else if (/(?:桜鍋|馬肉鍋)/.test(actualSpotDesc)) {
      diningFocus = "桜鍋・名物";
    } else if (
      /お好み焼/.test(spotName) ||
      /お好み焼き?の名店/.test(actualSpotDesc)
    ) {
      diningFocus = "お好み焼き";
    } else if (
      /かつ丼/.test(spotName) ||
      /とじないかつ丼/.test(actualSpotDesc)
    ) {
      diningFocus = "かつ丼";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /直営店/.test(actualSpotDesc) &&
      /お土産|明太子/.test(actualSpotDesc)
    ) {
      diningFocus = "直営店・お土産";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /(?:ハンバーガー|パスタ|ピザ|ピッツァ|定食|プレート|カレー)/.test(
        actualSpotDesc
      )
    ) {
      diningFocus =
        /ハンバーガー/.test(actualSpotDesc) && /パスタ/.test(actualSpotDesc)
          ? "ハンバーガー・パスタ"
          : "メニュー";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /焼き?菓子専門店/.test(actualSpotDesc)
    ) {
      diningFocus = "焼き菓子";
    } else if (
      !/(?:名物|名産|銘菓)/.test(actualSpotDesc) &&
      /メニュー/.test(actualSpotDesc) &&
      /(?:味わえる|楽しめる|提供)/.test(actualSpotDesc)
    ) {
      diningFocus = "メニュー";
    }
    if (
      diningFocus === "名物" &&
      (spotNameHasCafeWord ||
        /(?:喫茶店|純喫茶|お食事喫茶|カフェ＆ショップ|カフェ・ショップ|珈琲専門店|珈琲の専門店)/.test(
          combinedText
        ))
    ) {
      if (/モーニング/.test(actualSpotDesc) && !/ランチ/.test(actualSpotDesc)) {
        diningFocus = /(?:珈琲|コーヒー)/.test(actualSpotDesc)
          ? "珈琲・モーニング"
          : "喫茶・モーニング";
      } else if (/(?:喫茶店|純喫茶|お食事喫茶|喫茶)/.test(combinedText)) {
        diningFocus = "喫茶・名物";
      } else if (/(?:珈琲専門店|珈琲の専門店)/.test(combinedText)) {
        diningFocus = "珈琲・名物";
      } else if (/(?:カフェ＆ショップ|カフェ・ショップ)/.test(actualSpotDesc)) {
        diningFocus = "カフェ＆ショップ・名物";
      } else if (/(?:カフェ|caf[eé])/i.test(spotName)) {
        diningFocus = "カフェ・名物";
      } else if (/(?:珈琲|コーヒー|coffee)/i.test(spotName)) {
        diningFocus = "珈琲・名物";
      }
    }
    const ashiyuPrefix = /(?:無料.*足湯|足湯.*無料)/.test(actualSpotDesc)
      ? "無料足湯"
      : /足湯/.test(actualSpotDesc)
        ? "足湯"
        : "";
    if (ashiyuPrefix) {
      if (diningFocus === "名物" && /スイーツ/.test(actualSpotDesc)) {
        diningFocus = `${ashiyuPrefix}・スイーツ`;
      } else if (!diningFocus.includes("足湯")) {
        diningFocus = `${ashiyuPrefix}・${diningFocus}`;
      }
    }
    if (/(?:\d{1,2}:\d{2}|営業)/.test(actualSpotDesc)) {
      return `営業時間・${diningFocus}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${diningFocus}・アクセス`;
    }
    return `${diningFocus}・アクセス`;
  }
  const isParkOrGarden =
    /(?:公園|緑地|植物園|庭園|ラベンダー園|花公園|バラ園|フラワーパーク)/.test(spotName) &&
    !/(?:神社|大社|神宮)/.test(spotName) &&
    /(?:入園自由|終日散策自由|散策自由|24時間開放|終日開放|常時開放|無料開放|終日見学自由|見学自由|入園無料|芝生広場|広い芝生|芝生|桜|イチョウ|銀杏|紅葉|噴水|ラベンダー|遊歩道|広場|展望|水辺|自然豊か|親水公園|海浜公園|総合公園|近隣公園|街区公園|市民公園)/.test(
      actualSpotDesc
    );
  const heritageMatchEarly = actualSpotDesc.match(
    /((?<!人間)国宝|世界文化遺産|世界自然遺産|世界遺産|重要文化財|重要有形民俗文化財|重要無形民俗文化財|重要伝統的建造物群保存地区|登録有形文化財|有形文化財|特別天然記念物|天然記念物|特別史跡|史跡|特別名勝|名勝|(?:国|都|道|府|県|市|町|村)指定(?:保護)?文化財|重要遺跡)/
  );
  if (
    /(?:展望台|展望塔|展望室|展望広場)/.test(spotName) &&
    !/(?:国宝|重要文化財|登録有形文化財)/.test(actualSpotDesc)
  ) {
    return /(?:24時間開放|終日開放|常時開放|終日散策自由|見学自由|入場無料|入館無料)/.test(
      actualSpotDesc
    )
      ? "眺望・開放・アクセス"
      : "眺望・見どころ・アクセス";
  }
  if (isParkOrGarden && !heritageMatchEarly) {
    const parkFreeMatch = actualSpotDesc.match(
      /(終日散策自由|散策自由|24時間開放|終日開放|常時開放|無料開放|終日見学自由|見学自由|入園自由|入園無料)/
    );
    if (parkFreeMatch) {
      return `${parkFreeMatch[1]}・見どころ・アクセス`;
    }
    if (/(?:展望台|展望塔|一望)/.test(actualSpotDesc)) {
      return "眺望・見どころ・アクセス";
    }
    return "見どころ・散策・アクセス";
  }
  const isParkGardenOrCastle =
    /(?:庭園|公園|緑地|植物園|花公園|バラ園|フラワーパーク|城跡|城址)/.test(
      spotName
    ) ||
    /(?:池泉庭園|日本庭園|回遊式庭園|枯山水庭園)/.test(actualSpotDesc);
  const facilityHoursLabel = /営業/.test(actualSpotDesc)
    ? "営業時間"
    : /開館/.test(actualSpotDesc)
      ? "開館時間"
      : isShrineOrTemple
        ? /(?:社務所|授与所)/.test(actualSpotDesc)
          ? "社務所受付"
          : /拝観/.test(actualSpotDesc)
            ? "拝観時間"
            : /開門/.test(actualSpotDesc)
              ? "開門時間"
              : "参拝時間"
        : isParkGardenOrCastle
          ? /開園/.test(actualSpotDesc)
            ? "開園時間"
            : /(?:拝観|参拝)/.test(actualSpotDesc)
              ? "拝観時間"
              : /開放/.test(actualSpotDesc)
                ? "開放時間"
                : /見学/.test(actualSpotDesc)
                  ? "見学時間"
                  : "開園時間"
          : "営業時間";
  const heritageMatch = heritageMatchEarly;
  const heritageLabel =
    heritageMatch && !spotName.includes(heritageMatch[1])
      ? heritageMatch[1]
      : null;
  const freeEntryMatch = actualSpotDesc.match(
    isFacilityOrCraftShop
      ? /(入場無料|入館無料|入園無料|拝観無料|参拝自由|終日参拝可|参拝無料|見学自由|終日散策自由|散策自由|24時間開放|終日開放|無料開放)/
      : /(入場無料|入館無料|入園無料|拝観無料|参拝自由|終日参拝可|参拝無料|見学自由|終日散策自由|散策自由|24時間開放|終日開放|常時開放|無料開放)/
  );
  if (freeEntryMatch) {
    if (/(?:\d{1,2}:\d{2}|営業|開館時間)/.test(actualSpotDesc)) {
      if (facilityHoursLabel === "社務所受付") {
        return heritageLabel
          ? `${heritageLabel}・${freeEntryMatch[1]}・${facilityHoursLabel}・アクセス`
          : `${freeEntryMatch[1]}・${facilityHoursLabel}・アクセス`;
      }
      return heritageLabel
        ? `${facilityHoursLabel}・${heritageLabel}・${freeEntryMatch[1]}・アクセス`
        : `${facilityHoursLabel}・${freeEntryMatch[1]}・アクセス`;
    }
    if (isShrineOrTemple && /参拝時間/.test(actualSpotDesc)) {
      return heritageLabel
        ? `${heritageLabel}・${freeEntryMatch[1]}・参拝時間・アクセス`
        : `${freeEntryMatch[1]}・参拝時間・アクセス`;
    }
    if (isShrineOrTemple && /花手水/.test(actualSpotDesc)) {
      return `${freeEntryMatch[1]}・花手水・アクセス`;
    }
    if (heritageLabel) {
      return `${heritageLabel}・${freeEntryMatch[1]}・アクセス`;
    }
    return `${freeEntryMatch[1]}・見どころ・アクセス`;
  }
  if (
    !isShrineOrTemple &&
    !isFacilityOrCraftShop &&
    /足湯/.test(spotName) &&
    !/駅(?:[（(][^）)]*[）)])?$/.test(spotName.trim())
  ) {
    const ashiyuLabel = /(?:無料.*足湯|足湯.*無料)/.test(actualSpotDesc)
      ? "無料足湯"
      : "足湯";
    if (/(?:\d{1,2}:\d{2}|営業|開館|入浴\d)/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・${ashiyuLabel}・アクセス`;
    }
    return `${ashiyuLabel}・見どころ・アクセス`;
  }
  if (
    !isShrineOrTemple &&
    !isFacilityOrCraftShop &&
    (/(?:温泉|共同浴場|銭湯|公衆浴場|の湯)/.test(spotName) ||
      /(?:外湯|立ち寄り湯|共同浴場|天然温泉施設|天然砂むし温泉|日帰り温泉\d)/.test(
        actualSpotDesc
      ) ||
      (/湯$/.test(spotName.trim()) &&
        /(?:源泉かけ流し温泉|源泉掛け流し温泉|掛け流し温泉|かけ流し温泉|立ち寄り湯|共同浴場)/.test(
          actualSpotDesc
        ))) &&
    /(?:掛け流し|かけ流し|日帰り入浴|日帰り温泉|入浴|露天風呂|大浴場|大衆浴場|浴場|外湯|立ち寄り湯|家族湯|貸切風呂|天然温泉|砂むし温泉|共同浴場|大人\d+円)/.test(
      actualSpotDesc
    ) &&
    !/(?:足湯施設|スキンケア|美肌研究所)/.test(combinedText) &&
    !(
      /無料.*足湯|足湯.*無料/.test(actualSpotDesc) &&
      !/(?:大浴場|大衆浴場|露天風呂|共同浴場|外湯|立ち寄り湯)/.test(actualSpotDesc)
    )
  ) {
    const onsenHoursLabel =
      /入浴/.test(actualSpotDesc) && !/営業/.test(actualSpotDesc)
        ? "入浴時間"
        : facilityHoursLabel;
    const onsenFocus = /(?:掛け流し|かけ流し)/.test(actualSpotDesc)
      ? "掛け流し温泉"
      : /砂むし温泉/.test(actualSpotDesc)
        ? "砂むし温泉"
        : /(?:日帰り温泉|日帰り入浴)/.test(actualSpotDesc)
          ? "日帰り温泉"
          : /共同浴場/.test(combinedText)
            ? "共同浴場"
            : /外湯/.test(actualSpotDesc)
              ? "外湯・温泉"
              : /立ち寄り湯/.test(actualSpotDesc)
                ? "立ち寄り湯"
                : "温泉";
    const onsenAshiyuPrefix = /(?:無料の?足湯|足湯.*無料)/.test(actualSpotDesc)
      ? "無料足湯・"
      : "";
    if (/(?:\d{1,2}:\d{2}|営業|開館|入浴\d)/.test(actualSpotDesc)) {
      return `${onsenHoursLabel}・${onsenAshiyuPrefix}${onsenFocus}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${onsenAshiyuPrefix}${onsenFocus}・アクセス`;
    }
    return `${onsenAshiyuPrefix}${onsenFocus}・アクセス`;
  }
  if (
    isLocalSpecialtyHub ||
    (!isFacilityOrCraftShop &&
      (/(?:特産館|物産館|物産センター|特産品ショップ)/.test(spotName) ||
        /(?:特産品ショップ|物産館|観光物産館|総合物産館|観光物産センター)/.test(
          actualSpotDesc.replace(/隣接する[^。]*(?:特産館|物産館)/g, "")
        )))
  ) {
    const specialtyLabel = /栗きんとん/.test(actualSpotDesc)
      ? "栗きんとん・お土産"
      : /特産品/.test(actualSpotDesc) && /お土産/.test(actualSpotDesc)
        ? "特産品・お土産"
        : /お土産/.test(actualSpotDesc)
          ? "お土産"
          : "特産品・お土産";
    if (/(?:\d{1,2}:\d{2}|営業)/.test(actualSpotDesc)) {
      return `営業時間・${specialtyLabel}・アクセス`;
    }
    return `${specialtyLabel}・アクセス`;
  }
  if (isExhibitionSaleFacility) {
    const craftLabel = /備前焼/.test(combinedText)
      ? "備前焼・お土産"
      : /お土産/.test(actualSpotDesc)
        ? "展示・お土産"
        : "展示・販売";
    if (/(?:\d{1,2}:\d{2}|営業|開館)/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・${craftLabel}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${craftLabel}・アクセス`;
    }
    return `${craftLabel}・アクセス`;
  }
  if (heritageMatch) {
    if (/(?:\d{1,2}:\d{2}|営業|開館時間)/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・${heritageMatch[1]}・アクセス`;
    }
    if (hasFixedHoliday) {
      return `定休日・${heritageMatch[1]}・アクセス`;
    }
    return `${heritageMatch[1]}・見どころ・アクセス`;
  }
  const bookstoreFocus = isBookstoreSpot
    ? /(?:カフェ|caf[eé]|コーヒースタンド)/i.test(actualSpotDesc)
      ? "書店・カフェ"
      : /古書店/.test(actualSpotDesc)
        ? "独立書店・古書"
        : "専門書店・展示"
    : "";
  if (/(?:\d{1,2}:\d{2}|営業|開館時間)/.test(actualSpotDesc)) {
    if (bookstoreFocus) {
      return `${facilityHoursLabel}・${bookstoreFocus}・アクセス`;
    }
    if (/直営ショップ/.test(actualSpotDesc)) {
      return /(?:伝統|木枡)/.test(actualSpotDesc)
        ? `${facilityHoursLabel}・直営ショップ・お土産・アクセス`
        : `${facilityHoursLabel}・直営ショップ・アクセス`;
    }
    if (/(?:無料の?足湯|足湯.*無料)/.test(actualSpotDesc) && /(?:歴史|展示)/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・歴史展示・無料足湯・アクセス`;
    }
    if (/(?:休憩|コミュニティスペース|交流拠点)/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・休憩・交流スペース・アクセス`;
    }
    if (/フードホール/.test(actualSpotDesc)) {
      return `${facilityHoursLabel}・フードホール・見どころ・アクセス`;
    }
    return `${facilityHoursLabel}・見どころ・アクセス`;
  }
  if (isShrineOrTemple && /参拝時間/.test(actualSpotDesc)) {
    return "参拝時間・見どころ・アクセス";
  }
  if (/図書館/.test(spotName) && /(?:展示|書架|建築)/.test(actualSpotDesc)) {
    return /交流広場/.test(actualSpotDesc)
      ? "展示・交流広場・アクセス"
      : "展示・建築・アクセス";
  }
  if (bookstoreFocus) {
    return `${bookstoreFocus}・アクセス`;
  }
  if (/(?:ヴィンテージショップ|ヴィンテージ＆セレクトショップ)/.test(actualSpotDesc)) {
    return "ヴィンテージ・セレクトショップ・アクセス";
  }
  if (/ガラス工房/.test(combinedText)) {
    return /カフェ/.test(actualSpotDesc)
      ? "ガラス工房・カフェ・アクセス"
      : "ガラス工房・アクセス";
  }
  if (/お茶の複合施設/.test(actualSpotDesc) && /カフェ・ショップ/.test(actualSpotDesc)) {
    return "日本茶・カフェ・ショップ・アクセス";
  }
  if (/伝統的?工芸品/.test(actualSpotDesc) && /(?:実演|展示)/.test(actualSpotDesc)) {
    return "伝統工芸・展示・アクセス";
  }
  if (/プラネタリウム/.test(combinedText)) {
    return "プラネタリウム・展示・アクセス";
  }
  if (/美術館/.test(combinedText) && !isInFacilitySpecialtyShop && !isGalleryCafe) {
    return "美術展示・見どころ・アクセス";
  }
  if (
    /(?:博物館|資料館|記念館|文学館|歴史館|伝承館|展示館|ミュージアム|自然館)/.test(
      `${spotName} ${actualSpotDescWithoutNearbyFacility}`
    ) &&
    !isInFacilitySpecialtyShop &&
    !isShrineOrTemple
  ) {
    return "展示・見どころ・アクセス";
  }
  if (/(?:展望台|展望塔|展望室|展望広場)/.test(spotName)) {
    return "眺望・見どころ・アクセス";
  }
  if (
    !isShrineOrTemple &&
    /(?:廃線|鉄路跡|陣屋跡|関跡|関所跡|城跡|城址|古墳|遺跡|石造倉庫|煉瓦建築|歴史的建造物|旧駅舎|近代建築)/.test(
      combinedText
    )
  ) {
    return "歴史・見どころ・アクセス";
  }
  if (isShrineOrTemple) {
    return hasFixedHoliday
      ? "定休日・由緒・見どころ・アクセス"
      : "由緒・見どころ・アクセス";
  }
  if (/お遍路宿/.test(actualSpotDesc) && /地域交流スペース/.test(actualSpotDesc)) {
    return "お遍路宿・地域交流スペース・アクセス";
  }
  if (hasFixedHoliday) {
    return "定休日・見どころ・アクセス";
  }
  return "見どころ・アクセス";
}

const SPOT_SEARCH_READING_ALIASES: Record<string, string> = {
  "fudan cafe": "フダンカフェ",
  "b-speak": "ビースピーク",
  "cafe 想奈": "カフェ想奈",
  "caf'e diane（カフェ・ダイアン）": "cafe diane",
  "rana cafe": "ラーナカフェ",
  "cafe del mar": "カフェ デルマ",
  "t2lab.": "ティーツーラボ",
  "cafe kotobuki": "カフェことぶき",
  "清水魚市場 河岸の市": "shimizu fish market",
  "route 38（ルートサンジュウハチ）": "route38",
  "moco.sweet": "moco sweet",
  "pizzeria sei otto": "ピッツェリア セイオット",
  "そば処 上代": "かみだい",
  "cafe & grill ゼロポイント": "カフェアンドグリルゼロポイント",
  "天然酵母パン nichi": "ニチ",
  "厚岸漁業協同組合直売店 エーウロコ": "エー鱗",
  "御菓子司 角屋": "かどや",
  "かすみ朝市センター": "香住朝市センター",
  "御菓子処 嶋屋 本店": "しまや",
  "coffee&treat belong": "ビロング",
  "blue beans roastery": "ブルービーンズロースタリー",
  "葛の花酵母が香る街角パン工房（nora bakery）": "ノラベーカリー",
  "にぎわい特産館": "にぎわいプラザ",
  "藝術喫茶 清水温泉": "芸術喫茶 清水温泉",
  "菓匠苑 梅ぞの 橿原店": "梅園",
  "徳川家康最後陣地": "徳川家康最後陣跡",
};

function resolveSpotReadingAlias(spotName: string): string | null {
  const normalized = spotName.trim().toLowerCase();
  const alias = SPOT_SEARCH_READING_ALIASES[normalized];
  if (!alias || spotName.toLowerCase().includes(alias.toLowerCase())) return null;
  return alias;
}

function resolveMatchingAreaSegment(
  areaName: string,
  spotName: string,
  spotAddress?: string | null
): string | null {
  if (!areaName || !areaName.includes("・")) return null;
  if (/[東西南北]・[東西南北]$/.test(areaName)) return null;
  const parts = areaName
    .split("・")
    .map((p) => p.replace(/（[^）]*）/g, "").trim())
    .filter(
      (p) =>
        p.length >= 2 &&
        !/^(?:北海道|東京都|京都府|大阪府|.{2,3}県)$/.test(p)
    );
  if (parts.length <= 1) return null;
  const genericSubDistrictRe =
    /^(?:本町|宮町|栄町|幸町|桜町|新町|仲町|元町|寿町|旭町|緑町|大町|中央|北栄|みずほ|文京|東山|西\d+条|東\d+線)$/;
  const haystack = `${spotAddress || ""} ${spotName}`;
  const exact = parts.find(
    (part, idx) =>
      (idx === 0 || !genericSubDistrictRe.test(part)) && haystack.includes(part)
  );
  if (exact) return exact;

  const addrWithoutPrefCity = (spotAddress || "")
    .replace(/^(?:東京都|北海道|(?:京都|大阪)府|.{2,3}県)/, "")
    .replace(/^[^\d\s]+?(?:市[^\d\s]+?区|[市区町村])/, "");
  const districtHaystack = `${addrWithoutPrefCity} ${spotName}`;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (i > 0 && genericSubDistrictRe.test(part)) continue;
    const stripped = part.replace(/^(?:JR|新)/, "").trim();
    if (stripped.length >= 2 && districtHaystack.includes(stripped)) {
      return stripped;
    }
  }
  return null;
}

export function buildSpotSeoMetadata(
  rally: any,
  spot: any,
  spotsList: any[],
  walkMetrics: RouteWalkMetrics
): Metadata {
  const siteUrl = getSiteUrl();
  const areaInfo = extractRouteAreaInfo(rally, spotsList);
  const spotOrder =
    spotsList.findIndex((s) => s.id === spot.id) + 1 ||
    spot.order_index ||
    1;
  const canonicalUrl = `${siteUrl}/routes/${rally.id}/spot/${spot.id}`;

  const spotName = typeof spot?.name === "string" ? spot.name : "";
  const spotReadingAlias = resolveSpotReadingAlias(spotName);
  const rallyTitle = typeof rally?.title === "string" ? rally.title : "";

  const shortPref = areaInfo.prefecture
    ? areaInfo.prefecture.replace(/[都府県]$/, "")
    : "";
  const ownSpotCity = extractCityFromAddress(spot?.address);
  const rawSpotCity = ownSpotCity || areaInfo.cityName;
  const cleanSpotCity = rawSpotCity ? stripCountyPrefix(rawSpotCity) : "";
  const cityCore = cleanSpotCity
    ? cleanSpotCity.replace(/市[^\d\s]+?区$/, "").replace(/[市区町村]$/, "")
    : "";
  const matchedSegment = resolveMatchingAreaSegment(
    areaInfo.areaName,
    spotName,
    spot?.address
  );
  const effectiveShortArea = matchedSegment || areaInfo.shortAreaName;
  const isHistoricOrStopAreaWithoutCity =
    Boolean(cleanSpotCity && cityCore.length >= 2) &&
    !effectiveShortArea.includes(cityCore) &&
    (/(?:公園前|神社前|学校前)$/.test(effectiveShortArea) ||
      /^(?:東海道|中山道|吉田宿)$/.test(effectiveShortArea));
  const preferCityOverLongArea =
    Boolean(cleanSpotCity) &&
    (isHistoricOrStopAreaWithoutCity ||
      (effectiveShortArea.length > 7 &&
        !spotName.includes(effectiveShortArea) &&
        !/(?:空港|温泉|港|駅|宿|海岸|公園|大社|神社|城下町?)$/.test(
          effectiveShortArea
        )));
  const resolvedSpotArea = preferCityOverLongArea
    ? cleanSpotCity
    : effectiveShortArea;
  const areaCore = resolvedSpotArea
    ? resolvedSpotArea.replace(/(?:駅|前|口|[市区町村])$/, "")
    : "";
  const spotOverlapsArea =
    Boolean(resolvedSpotArea && spotName.includes(resolvedSpotArea)) ||
    Boolean(areaCore.length >= 2 && spotName.includes(areaCore));
  // 「各務原市民公園」が「各務原市」を部分一致で誤検知しないよう、自治体名の直後に「民・立・営・長・議・政」が続く場合は未含有とみなす
  const escapeRegExp = (str: string) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const spotContainsCity = Boolean(
    cleanSpotCity &&
      new RegExp(`${escapeRegExp(cleanSpotCity)}(?![民立営長議政])`).test(
        spotName
      )
  );
  const spotContainsPref = Boolean(shortPref && spotName.includes(shortPref));

  let spotRegionTag = "";
  if (spotOverlapsArea) {
    if (cleanSpotCity && !spotContainsCity) {
      spotRegionTag =
        shortPref && !cleanSpotCity.includes(shortPref) && !spotContainsPref
          ? `${shortPref}・${cleanSpotCity}`
          : cleanSpotCity;
    } else {
      spotRegionTag = areaInfo.prefecture || cleanSpotCity || "";
    }
  } else if (
    (resolvedSpotArea === shortPref || resolvedSpotArea === areaInfo.prefecture) &&
    cleanSpotCity
  ) {
    spotRegionTag =
      shortPref && !cleanSpotCity.includes(shortPref) && !spotContainsPref
        ? `${shortPref}・${cleanSpotCity}`
        : cleanSpotCity;
  } else if (resolvedSpotArea) {
    if (
      shortPref &&
      resolvedSpotArea !== areaInfo.prefecture &&
      !resolvedSpotArea.includes(shortPref) &&
      !spotContainsPref
    ) {
      spotRegionTag = `${shortPref}・${resolvedSpotArea}`;
    } else if (
      shortPref &&
      resolvedSpotArea.includes(shortPref) &&
      resolvedSpotArea !== areaInfo.prefecture &&
      resolvedSpotArea !== shortPref &&
      cleanSpotCity &&
      !resolvedSpotArea.includes(cityCore)
    ) {
      spotRegionTag = `${resolvedSpotArea}・${cleanSpotCity}`;
    } else {
      spotRegionTag = resolvedSpotArea;
    }
  } else {
    spotRegionTag = areaInfo.prefecture || "";
  }

  const actualSpotDesc =
    typeof spot?.description === "string" ? spot.description.trim() : "";

  const gscHasCityForSpot =
    Boolean(cleanSpotCity && cityCore.length >= 2) &&
    areaInfo.gscTopQueries.some(
      (q) =>
        q.includes(cityCore) &&
        (q.includes(spotName.replace(/\s+/g, "")) ||
          spotName
            .split(/\s+/)
            .some((tok: string) => tok.length >= 2 && q.includes(tok)))
    );
  const descCityOnly = Boolean(
    cityCore.length >= 2 &&
      actualSpotDesc.includes(cityCore) &&
      resolvedSpotArea &&
      !actualSpotDesc.includes(resolvedSpotArea)
  );
  const descHasExactWardCity = Boolean(
    /市[^\d\s]+?区$/.test(cleanSpotCity) &&
      actualSpotDesc.includes(cleanSpotCity) &&
      resolvedSpotArea &&
      !actualSpotDesc.includes(resolvedSpotArea) &&
      !rallyTitle.includes(cleanSpotCity)
  );
  if (
    cleanSpotCity &&
    cityCore.length >= 2 &&
    !spotOverlapsArea &&
    resolvedSpotArea &&
    !resolvedSpotArea.includes(cityCore) &&
    !spotName.includes(cityCore) &&
    (!rallyTitle.includes(cityCore) || descHasExactWardCity) &&
    !/(?:空港|温泉|港|海岸|公園|大社|神社|城下町?)$/.test(resolvedSpotArea) &&
    (gscHasCityForSpot || descCityOnly)
  ) {
    spotRegionTag =
      shortPref && !cleanSpotCity.includes(shortPref) && !spotContainsPref
        ? `${shortPref}・${cleanSpotCity}・${resolvedSpotArea}`
        : `${cleanSpotCity}・${resolvedSpotArea}`;
  }

  const rawSpotDesc =
    actualSpotDesc ||
    `${areaInfo.fullAreaLabel}の街歩きルート「${rallyTitle}」第${spotOrder}スポット。`;
  const spotAngle = resolveSpotTitleAngle(spotName, actualSpotDesc);
  const spotHasParen = /[（(].*[)）]/.test(spotName);
  const regionSegments = spotRegionTag.split("・").filter(Boolean);
  const compactRegionForAlias =
    spotReadingAlias &&
    regionSegments.length >= 3 &&
    shortPref &&
    regionSegments[0] === shortPref &&
    resolvedSpotArea
      ? `${shortPref}・${resolvedSpotArea}`
      : spotRegionTag;
  const titleParenContent = [spotReadingAlias, compactRegionForAlias]
    .filter(Boolean)
    .join("／");
  const seoTitle = titleParenContent
    ? spotHasParen
      ? `${spotName}｜${titleParenContent}｜${spotAngle}｜${rallyTitle}`
      : `${spotName}（${titleParenContent}）｜${spotAngle}｜${rallyTitle}`
    : `${spotName}｜${spotAngle}｜${rallyTitle}`;
  let descExcerpt = rawSpotDesc;
  if (rawSpotDesc.length > 125) {
    const sliced = rawSpotDesc.slice(0, 125);
    const lastSentenceEnd = sliced.lastIndexOf("。");
    descExcerpt =
      lastSentenceEnd >= 60
        ? sliced.slice(0, lastSentenceEnd + 1)
        : `${sliced}…`;
  }

  const locParts = [shortPref || areaInfo.prefecture].filter(Boolean);
  const locSecondary = spotOverlapsArea
    ? cleanSpotCity && !spotContainsCity
      ? cleanSpotCity
      : ""
    : resolvedSpotArea === shortPref || resolvedSpotArea === areaInfo.prefecture
      ? cleanSpotCity && !spotContainsCity
        ? cleanSpotCity
        : ""
      : resolvedSpotArea;
  if (
    locSecondary &&
    locSecondary !== areaInfo.prefecture &&
    locSecondary !== shortPref
  ) {
    locParts.push(locSecondary);
  }
  const spotCompactLoc = locParts.join("・") || areaInfo.fullAreaLabel;

  const compactAddress =
    spot?.address && areaInfo.prefecture && spot.address.startsWith(areaInfo.prefecture)
      ? spot.address.slice(areaInfo.prefecture.length).trim()
      : spot?.address;

  const seoDescription = `【${spotCompactLoc}】${descExcerpt}${compactAddress ? `（${compactAddress}）` : ""}｜徒歩約${walkMetrics.estimatedMinutes}分で巡る「${rallyTitle}」の立ち寄り先。`;

  const imgRaw = spot?.image_url || spot?.cover_image_url || rally?.thumbnail_url;
  const ogImageUrl = imgRaw
    ? imgRaw.startsWith("http")
      ? imgRaw
      : `${siteUrl}${imgRaw}`
    : `${siteUrl}/shuin-logo-horizontal.png`;

  const compactSpotName = spotName.replace(/\s+/g, "");
  const compactSpotAlias = spotReadingAlias
    ? spotReadingAlias.replace(/\s+/g, "")
    : "";
  const spotBaseName = spotName.replace(/[（(][^）)]*[）)]/g, "").trim();
  const spotParenInner = (spotName.match(/[（(]([^）)]+)[）)]/) || [])[1]?.trim() || "";
  const compactParenInner = spotParenInner ? spotParenInner.replace(/\s+/g, "") : "";
  const parenTokens = spotParenInner ? spotParenInner.split(/\s+/).filter(Boolean) : [];
  const parenTrailingToken = parenTokens.length >= 2 ? parenTokens[parenTokens.length - 1] : "";
  const spaceTokens = spotBaseName.split(/\s+/).filter(Boolean);
  const leadingShopPrefixRe =
    /^(?:そば処|うどん処|手打ちうどん|讃岐うどん|お食事処|食事処|食べ処|喰処|喰い処|御菓子司|御菓子処|菓子司|菓匠苑|菓匠|和菓子司|和菓子処|和菓子店|和菓子|老舗|手打ちそば|手打ち蕎麦|手打ち蕎麦処|蕎麦|うどん|ラーメン|ベーカリー|パン工房|カフェサロン|甘味茶房|和カフェ|カフェ|喫茶|コーヒーショップ|珈琲|レストラン|パティスリー|ひだまり小路)$/;
  const branchSuffixRe = /^.+?(?:本店|支店|駅前店|総本店|店)$/;
  const unspacedPrefixMatch =
    spaceTokens.length === 1
      ? spotBaseName.match(
          /^(そば処|うどん処|お食事処|食事処|食べ処|喰処|喰い処|御菓子司|御菓子処|菓子司|和菓子司|和菓子処)(.{2,})$/
        )
      : null;
  const unspacedPrefixSpaced = unspacedPrefixMatch
    ? `${unspacedPrefixMatch[1]} ${unspacedPrefixMatch[2]}`
    : "";
  const unspacedCore = unspacedPrefixMatch ? unspacedPrefixMatch[2].trim() : "";
  const withoutLeadingPrefix =
    spaceTokens.length >= 2 && leadingShopPrefixRe.test(spaceTokens[0])
      ? spaceTokens.slice(1).join(" ")
      : "";
  const withoutLeadingPrefixCompact = withoutLeadingPrefix
    ? withoutLeadingPrefix.replace(/\s+/g, "")
    : "";
  const prefixWithCompactTail =
    spaceTokens.length >= 3 && leadingShopPrefixRe.test(spaceTokens[0])
      ? `${spaceTokens[0]} ${spaceTokens.slice(1).join("")}`
      : "";
  const trailingShopSegment =
    spaceTokens.length >= 2
      ? spaceTokens[spaceTokens.length - 1]
      : "";
  const genericTrailingWords = new Set([
    "本店",
    "支店",
    "駅前店",
    "総本店",
    "店",
    "駅",
    "公園",
    "カフェ",
  ]);
  const parenTrailingCore =
    parenTrailingToken.length >= 3 &&
    !genericTrailingWords.has(parenTrailingToken) &&
    !leadingShopPrefixRe.test(parenTrailingToken) &&
    !branchSuffixRe.test(parenTrailingToken) &&
    !/^[a-zA-Z0-9.&'-]+$/.test(parenTrailingToken)
      ? parenTrailingToken
      : "";
  const candidateCoreSegment =
    spaceTokens.length >= 2 && branchSuffixRe.test(trailingShopSegment)
      ? spaceTokens[spaceTokens.length - 2]
      : trailingShopSegment;
  const extractedShopCore =
    candidateCoreSegment.length >= 2 &&
    !genericTrailingWords.has(candidateCoreSegment) &&
    !leadingShopPrefixRe.test(candidateCoreSegment) &&
    !branchSuffixRe.test(candidateCoreSegment) &&
    candidateCoreSegment !== cityCore &&
    candidateCoreSegment !== shortPref &&
    !/^[a-zA-Z0-9.&'-]+$/.test(candidateCoreSegment)
      ? candidateCoreSegment
      : "";
  const genericAsciiVenueRe =
    /^(?:cafe|coffee|roastery|bakery|kitchen|restaurant|house|shop|store|market|park|station|hotel|inn|treat|drinks|food|del|mar|est)$/i;
  const extractedAsciiBrand =
    spaceTokens.length >= 2 &&
    /^[a-zA-Z0-9.&'-]{4,}$/.test(trailingShopSegment) &&
    !genericAsciiVenueRe.test(trailingShopSegment)
      ? trailingShopSegment
      : "";
  const roleShortProperName =
    (spotBaseName.match(
      /(?:教師|先生|博士|翁)([ァ-ヶー・]{2,}(?:邸|館|記念館|旧宅))$/
    ) || [])[1] || "";
  const roleSchoolPrefix =
    (spotBaseName.match(
      /^(.{2,}?(?:洋学校|女学校|中学校|小学校|学校))(?:教師|先生|博士)/
    ) || [])[1] || "";
  const artKanjiVariant = spotBaseName.includes("藝術")
    ? spotBaseName.replace(/藝術/g, "芸術")
    : "";
  const artKanjiCompact = artKanjiVariant ? artKanjiVariant.replace(/\s+/g, "") : "";
  const noMiddleDotCore = extractedShopCore.includes("・")
    ? extractedShopCore.replace(/・/g, "")
    : "";
  const noMiddleDotBase =
    spotBaseName && spotBaseName.includes("・")
      ? spotBaseName.replace(/・/g, "")
      : "";
  const middleDotSpacedBase =
    spotBaseName && spotBaseName.includes("・")
      ? spotBaseName.replace(/・/g, " ")
      : "";
  const middleDotBranchMatch = spotBaseName.match(
    /^(.{3,})・(?:蔵|本店|支店|駅前店|総本店|別館|離れ)$/
  );
  const middleDotShopStem = middleDotBranchMatch
    ? middleDotBranchMatch[1].trim()
    : "";
  const cjkAsciiSpaced = spotBaseName
    .replace(/([\u3040-\u30ff\u4e00-\u9faf])([A-Za-z0-9])/g, "$1 $2")
    .replace(/([A-Za-z0-9])([\u3040-\u30ff\u4e00-\u9faf])/g, "$1 $2")
    .trim();
  const prefPrefixToStrip =
    areaInfo.prefecture && spotBaseName.startsWith(areaInfo.prefecture)
      ? areaInfo.prefecture
      : shortPref &&
          spotBaseName.startsWith(shortPref) &&
          !/^[都府県]/.test(spotBaseName.slice(shortPref.length))
        ? shortPref
        : "";
  const noPrefPrefixName =
    prefPrefixToStrip && spotBaseName.length > prefPrefixToStrip.length + 2
      ? spotBaseName.slice(prefPrefixToStrip.length).trim()
      : "";
  const unspacedShopStem =
    spaceTokens.length === 1 && spotBaseName.length <= 16
      ? (spotBaseName.match(
          /^(.{3,}?)(?<!商|書|百貨|専門|喫茶|和菓子|洋菓子|直売|飲食|売|支|本|名|飯|酒|茶|の|る|た|い|し)店$/
        ) || [])[1] || ""
      : "";
  const unspacedDirectSaleMatch =
    spaceTokens.length === 1
      ? spotBaseName.match(/^(.{2,}?)(直売本舗|直売所|直売店)$/)
      : null;
  const unspacedDirectSaleSpaced = unspacedDirectSaleMatch
    ? `${unspacedDirectSaleMatch[1]} ${unspacedDirectSaleMatch[2]}`
    : "";
  const fuKanjiVariant = spotBaseName.includes("冨")
    ? spotBaseName.replace(/冨/g, "富")
    : "";
  const spotNickname =
    (actualSpotDesc.match(
      /「([^」]{2,12}(?:神社|寺|大社|宮|城|橋|坂|駅|カフェ|市場|堂))」(?:として|の愛称|と呼ばれ)/
    ) || [])[1] || "";
  const spotFeaturedSymbol =
    (actualSpotDesc.match(
      /「([^」]{2,14}(?:地蔵|観音|不動|仏|像|塔|碑))」(?:を祀る|で知られ|と親しまれ|として)/
    ) || [])[1] || "";
  const cafePrefixMatch = spotBaseName.match(/^caf['’]?[eé]\s+(?![&＆])(.+)$/i);
  const cafeKatakanaVariant = cafePrefixMatch
    ? `カフェ ${cafePrefixMatch[1].trim()}`
    : null;
  const swapAmpersand = (val: string) =>
    val.includes("&")
      ? val.replace(/&/g, "＆")
      : val.includes("＆")
        ? val.replace(/＆/g, "&")
        : null;
  const extraSpotKeywords = Array.from(
    new Set(
      [
        spotReadingAlias,
        compactSpotName !== spotName ? compactSpotName : null,
        compactSpotAlias && compactSpotAlias !== spotReadingAlias
          ? compactSpotAlias
          : null,
        spotBaseName && spotBaseName !== spotName ? spotBaseName : null,
        spotParenInner || null,
        compactParenInner && compactParenInner !== spotParenInner ? compactParenInner : null,
        parenTrailingCore || null,
        spotParenInner ? swapAmpersand(spotParenInner) : null,
        compactParenInner ? swapAmpersand(compactParenInner) : null,
        spotBaseName ? swapAmpersand(spotBaseName) : null,
        cafeKatakanaVariant,
        unspacedPrefixSpaced || null,
        unspacedCore || null,
        unspacedShopStem || null,
        unspacedDirectSaleSpaced || null,
        unspacedDirectSaleSpaced && cityCore
          ? `${unspacedDirectSaleSpaced} ${cityCore}`
          : null,
        fuKanjiVariant || null,
        artKanjiVariant || null,
        artKanjiCompact && artKanjiCompact !== artKanjiVariant ? artKanjiCompact : null,
        roleSchoolPrefix || null,
        spotNickname || null,
        spotFeaturedSymbol || null,
        withoutLeadingPrefix || null,
        withoutLeadingPrefixCompact &&
        withoutLeadingPrefixCompact !== withoutLeadingPrefix
          ? withoutLeadingPrefixCompact
          : null,
        prefixWithCompactTail || null,
        extractedShopCore || null,
        extractedAsciiBrand || null,
        extractedAsciiBrand && cityCore ? `${extractedAsciiBrand} ${cityCore}` : null,
        extractedAsciiBrand &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref
          ? `${extractedAsciiBrand} ${effectiveShortArea}`
          : null,
        noMiddleDotCore || null,
        noMiddleDotBase && noMiddleDotBase !== spotBaseName ? noMiddleDotBase : null,
        middleDotSpacedBase && middleDotSpacedBase !== spotBaseName
          ? middleDotSpacedBase
          : null,
        middleDotShopStem || null,
        cjkAsciiSpaced && cjkAsciiSpaced !== spotBaseName ? cjkAsciiSpaced : null,
        roleShortProperName || null,
        noPrefPrefixName || null,
        swapAmpersand(spotName),
        spotName.toLowerCase() === "cafe kotobuki" ? "カフェ コトブキ" : null,
        spotName.toLowerCase() === "cafe du mbf" ? "カフェ ドゥ エムビーエフ" : null,
        spotName.toLowerCase() === "b-speak" ? "bスピーク" : null,
        spotName.toLowerCase() === "rana cafe" ? "ラナカフェ" : null,
        spotName === "メフィストフェレス" ? "メフィスト 高知" : null,
        ...(spotName === "厚岸漁業協同組合直売店 エーウロコ"
          ? [
              "エー 鱗",
              "エーウロコ",
              "厚岸漁協",
              "厚岸漁協 直売店",
              "厚岸市場",
              "厚岸 市場",
              "厚岸漁協 直売所 エーウロコ",
              "厚岸 牡蠣 直売",
              "エーウロコ 厚岸",
            ]
          : []),
        ...(spotName === "冨貴屋"
          ? ["富貴屋", ...(cityCore ? [`富貴屋 ${cityCore}`, `冨貴屋 ${cityCore}`] : [])]
          : []),
        ...(spotName === "ヤマサちくわ 本店"
          ? ["ヤマサのちくわ 本店", ...(cityCore ? [`ヤマサちくわ ${cityCore}`] : [])]
          : []),
        ...(spotName === "喰処 つかもと（つかもと食堂）"
          ? ["塚本食堂", "西神楽 塚本食堂", "つかもと食堂 西神楽"]
          : []),
        ...(spotName === "御菓子司 角屋"
          ? ["御菓子司 かどや", ...(cityCore ? [`かどや ${cityCore}`] : [])]
          : []),
        ...(spotName === "菓匠苑 梅ぞの 橿原店"
          ? ["梅園", "梅園 奈良", ...(cityCore ? [`梅園 ${cityCore}`] : [])]
          : []),
        ...(spotName === "虎渓渡辺製菓"
          ? [
              "菓匠 虎渓",
              "陶都菓匠 虎渓",
              "虎渓",
              ...(cityCore ? [`菓匠 虎渓 ${cityCore}`] : []),
            ]
          : []),
        ...(spotName === "白雪ブルワリービレッジ長寿蔵"
          ? [
              "長寿蔵",
              "白雪 長寿蔵",
              ...(cityCore ? [`長寿蔵 ${cityCore}`] : []),
            ]
          : []),
        ...(spotBaseName.includes("釜めし")
          ? [
              spotBaseName.replace(/釜めし/g, "釜飯"),
              ...(cityCore ? [`${cityCore} 釜飯`, `釜飯 ${cityCore}`] : []),
              ...(extractedShopCore ? [`${extractedShopCore} 釜飯`] : []),
            ]
          : []),
        ...(spotBaseName === "北星山ラベンダー園"
          ? ["中富良野町営ラベンダー園", "町営ラベンダー園"]
          : []),
        ...(spotBaseName === "住民保養センター 天塩川温泉"
          ? ["音威子府住民保養センター 天塩川温泉", "音威子府 天塩川温泉"]
          : []),
        ...(spotBaseName === "にぎわい特産館"
          ? [
              "にぎわいプラザ 中津川",
              "中津川 にぎわいプラザ",
              "中津川にぎわいプラザ",
              "中津川 栗きんとん",
            ]
          : []),
        ...(spotBaseName === "久礼大正町市場"
          ? [
              "大正町市場",
              "大正町市場 土佐久礼",
              ...(cityCore ? [`大正町市場 ${cityCore}`] : []),
            ]
          : []),
        ...(spotBaseName === "那珂湊おさかな市場"
          ? [
              "なかみなとおさかな市場",
              "なかみなと",
              "那珂湊おさかな市場 読み方",
              "那珂湊 海鮮市場",
              ...(cityCore ? [`${cityCore} 海鮮市場`] : []),
              "茨城 海鮮市場",
            ]
          : []),
        ...(spotBaseName === "渉成園" ? ["枳殻邸", "枳殻邸 京都"] : []),
        ...(spotBaseName === "吹揚神社"
          ? ["吹揚公園", "吹揚公園 今治", "吹揚城", "今治城 吹揚公園"]
          : []),
        ...(spotBaseName === "徳川家康最後陣地"
          ? [
              "徳川家康最後陣跡",
              "徳川家康最後陣跡 関ケ原",
              "陣場野公園",
              "床几場",
            ]
          : []),
        ...(spotBaseName === "紅家 紅粉屋九右衛門"
          ? ["紅屋", "紅屋 藤枝", "長寿柿 紅屋"]
          : []),
        ...(spotBaseName === "五味の市"
          ? ["五味の市 牡蠣", "日生 五味の市", "日生 牡蠣"]
          : []),
        ...(spotBaseName === "おび天蔵"
          ? ["おび天 蔵", "おび天 蔵 飫肥", "おび天 蔵 日南"]
          : []),
        ...(spotBaseName === "備前焼伝統産業会館"
          ? [
              "備前焼 伝統 産業 会館",
              "備前焼 伝統産業会館",
              "伊部駅 備前焼",
            ]
          : []),
        ...(spotBaseName === "二の丸館"
          ? ["日出城 二の丸館", "日出町 二の丸館"]
          : []),
        ...(spotBaseName.endsWith("珈琲") && !spotName.endsWith("店")
          ? [`${spotBaseName}店`]
          : []),
        ...(spotName.includes("モンブラン") &&
        /(?:発祥|初めて)/.test(`${spotName} ${actualSpotDesc}`)
          ? ["モンブラン 元祖", "元祖 モンブラン", "自由が丘 モンブラン 元祖"]
          : []),
        ...(spotBaseName.includes("瓦そば")
          ? [
              `${compactSpotName} メニュー`,
              `${spotBaseName} メニュー`,
              ...(effectiveShortArea
                ? [
                    `${compactSpotName} ${effectiveShortArea} メニュー`,
                    `${compactSpotName} ${effectiveShortArea}店 メニュー`,
                  ]
                : []),
            ]
          : []),
        ...(spotName.includes("パン工房") &&
        effectiveShortArea &&
        effectiveShortArea !== shortPref
          ? [
              `${effectiveShortArea}パン工房`,
              `${effectiveShortArea} パン工房`,
              `パン工房${effectiveShortArea}`,
              `パン工房 ${effectiveShortArea}`,
            ]
          : []),
        ...(/(?:駅弁店|駅弁屋|名物駅弁|駅弁)/.test(actualSpotDesc) &&
        !/駅(?:[（(][^）)]*[）)])?$/.test(spotName.trim())
          ? [
              `${spotBaseName} 駅弁`,
              ...(cityCore ? [`${cityCore} 駅弁`] : []),
              ...(effectiveShortArea &&
              effectiveShortArea !== cityCore &&
              effectiveShortArea !== shortPref
                ? [`${effectiveShortArea} 駅弁`]
                : []),
            ]
          : []),
        cityCore ? `${spotName} ${cityCore}` : null,
        cityCore && compactSpotName !== spotName ? `${compactSpotName} ${cityCore}` : null,
        cityCore &&
        cityCore.length >= 2 &&
        spotBaseName.length <= 12 &&
        !/\s/.test(spotBaseName) &&
        !spotBaseName.includes(cityCore)
          ? `${cityCore}${spotBaseName}`
          : null,
        cleanSpotCity ? `${spotName} ${cleanSpotCity}` : null,
        spotReadingAlias && cityCore && spotReadingAlias !== cityCore
          ? `${spotReadingAlias} ${cityCore}`
          : null,
        spotReadingAlias &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref &&
        !spotReadingAlias.includes(effectiveShortArea)
          ? `${spotReadingAlias} ${effectiveShortArea}`
          : null,
        withoutLeadingPrefixCompact &&
        cityCore &&
        withoutLeadingPrefixCompact !== cityCore
          ? `${withoutLeadingPrefixCompact} ${cityCore}`
          : null,
        withoutLeadingPrefixCompact &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref &&
        withoutLeadingPrefixCompact !== effectiveShortArea
          ? `${withoutLeadingPrefixCompact} ${effectiveShortArea}`
          : null,
        extractedShopCore &&
        effectiveShortArea &&
        extractedShopCore !== effectiveShortArea &&
        !extractedShopCore.includes(effectiveShortArea)
          ? `${effectiveShortArea}${extractedShopCore}`
          : null,
        compactParenInner &&
        compactParenInner !== spotParenInner &&
        cityCore &&
        compactParenInner !== cityCore
          ? `${compactParenInner} ${cityCore}`
          : null,
        parenTrailingCore && cityCore && parenTrailingCore !== cityCore
          ? `${parenTrailingCore} ${cityCore}`
          : null,
        parenTrailingCore &&
        effectiveShortArea &&
        parenTrailingCore !== effectiveShortArea
          ? `${parenTrailingCore} ${effectiveShortArea}`
          : null,
        unspacedCore && cityCore && unspacedCore !== cityCore
          ? `${unspacedCore} ${cityCore}`
          : null,
        unspacedCore &&
        effectiveShortArea &&
        unspacedCore !== effectiveShortArea
          ? `${unspacedCore} ${effectiveShortArea}`
          : null,
        unspacedShopStem && cityCore && unspacedShopStem !== cityCore
          ? `${unspacedShopStem} ${cityCore}`
          : null,
        unspacedShopStem &&
        effectiveShortArea &&
        unspacedShopStem !== effectiveShortArea
          ? `${unspacedShopStem} ${effectiveShortArea}`
          : null,
        fuKanjiVariant && cityCore ? `${fuKanjiVariant} ${cityCore}` : null,
        spotNickname && cityCore ? `${spotNickname} ${cityCore}` : null,
        spotNickname &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref
          ? `${spotNickname} ${effectiveShortArea}`
          : null,
        spotFeaturedSymbol && cityCore ? `${spotFeaturedSymbol} ${cityCore}` : null,
        spotFeaturedSymbol &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref
          ? `${spotFeaturedSymbol} ${effectiveShortArea}`
          : null,
        extractedShopCore && cityCore && extractedShopCore !== cityCore
          ? `${extractedShopCore} ${cityCore}`
          : null,
        extractedShopCore &&
        effectiveShortArea &&
        extractedShopCore !== effectiveShortArea
          ? `${extractedShopCore} ${effectiveShortArea}`
          : null,
        extractedShopCore &&
        effectiveShortArea &&
        extractedShopCore !== effectiveShortArea
          ? `${effectiveShortArea} ${extractedShopCore}`
          : null,
        roleShortProperName && cityCore
          ? `${roleShortProperName} ${cityCore}`
          : null,
        roleShortProperName && effectiveShortArea
          ? `${roleShortProperName} ${effectiveShortArea}`
          : null,
        noMiddleDotCore && cityCore ? `${noMiddleDotCore} ${cityCore}` : null,
        noMiddleDotCore && effectiveShortArea
          ? `${noMiddleDotCore} ${effectiveShortArea}`
          : null,
        middleDotShopStem && cityCore && middleDotShopStem !== cityCore
          ? `${middleDotShopStem} ${cityCore}`
          : null,
        middleDotShopStem &&
        effectiveShortArea &&
        middleDotShopStem !== effectiveShortArea
          ? `${middleDotShopStem} ${effectiveShortArea}`
          : null,
        noPrefPrefixName && effectiveShortArea
          ? `${noPrefPrefixName} ${effectiveShortArea}`
          : null,
        spotBaseName && spotBaseName !== spotName && cityCore
          ? `${spotBaseName} ${cityCore}`
          : null,
        spotBaseName &&
        effectiveShortArea &&
        effectiveShortArea !== cityCore &&
        effectiveShortArea !== shortPref &&
        !spotBaseName.includes(effectiveShortArea)
          ? `${spotBaseName} ${effectiveShortArea}`
          : null,
        spotParenInner && cityCore ? `${spotParenInner} ${cityCore}` : null,
        spotParenInner && effectiveShortArea
          ? `${spotParenInner} ${effectiveShortArea}`
          : null,
      ].filter((v): v is string => Boolean(v))
    )
  );

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: Array.from(
      new Set(
        [
          spotName,
          ...extraSpotKeywords,
          ...(spotName
            ? [
                `${spotName} 見どころ`,
                `${spotName} 歴史`,
                `${spotName} アクセス`,
                `${spotName} デート`,
                `${spotName} 散歩`,
                `${spotName} 街歩き`,
              ]
            : []),
          areaInfo.shortAreaName,
          ...(cleanSpotCity && cleanSpotCity !== areaInfo.shortAreaName
            ? [cleanSpotCity]
            : []),
          `${areaInfo.shortAreaName} デート`,
          `${areaInfo.shortAreaName} 散策`,
          ...areaInfo.topSearchKeywords.slice(0, 5),
          ...areaInfo.gscTopQueries.slice(0, 4),
          "SHUIN",
          "まちのしるし",
        ].filter((v): v is string => Boolean(v))
      )
    ),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      url: canonicalUrl,
      siteName: "SHUIN｜知っている街の、知らない散歩道",
      locale: "ja_JP",
      type: "article",
      images: [{ url: ogImageUrl, alt: `${spot.name}（${areaInfo.areaName}）` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | SHUIN｜知っている街の、知らない散歩道`,
      description: seoDescription,
      images: [ogImageUrl],
    },
  };
}

export function buildSpotJsonLd(
  rally: any,
  spot: any,
  spotsList: any[]
) {
  const siteUrl = getSiteUrl();
  const areaInfo = extractRouteAreaInfo(rally, spotsList);
  const canonicalUrl = `${siteUrl}/routes/${rally.id}/spot/${spot.id}`;
  const routeUrl = `${siteUrl}/routes/${rally.id}`;

  const attraction = {
    "@type": "TouristAttraction",
    "@id": `${canonicalUrl}#attraction`,
    name: spot.name,
    description: spot.description || `${areaInfo.areaName}の立ち寄りスポット`,
    url: canonicalUrl,
    address: spot.address || areaInfo.fullAreaLabel,
    isPartOf: {
      "@type": "TouristTrip",
      name: rally.title,
      url: routeUrl,
    },
    ...(typeof spot.lat === "number" && typeof spot.lng === "number"
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: spot.lat,
            longitude: spot.lng,
          },
        }
      : {}),
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "SHUIN まちのしるし",
        item: siteUrl,
      },
      ...(areaInfo.prefecture
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: `${areaInfo.prefecture}の街歩き・散歩ルート`,
              item: `${siteUrl}/areas/${encodeURIComponent(areaInfo.prefecture)}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: `${areaInfo.areaName}：${rally.title}`,
              item: routeUrl,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: spot.name,
              item: canonicalUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 2,
              name: `${areaInfo.areaName}：${rally.title}`,
              item: routeUrl,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: spot.name,
              item: canonicalUrl,
            },
          ]),
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [attraction, breadcrumb],
  };
}
