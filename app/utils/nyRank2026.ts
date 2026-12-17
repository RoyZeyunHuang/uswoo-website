/**
 * 临时内容：纽约「The Apartment Collection」的排序，依据 2026-12-17 的《NY大楼排名_按Comm_2024-2026.12.14》里「2026(至12.14)」一页（按佣金，名次越小越靠前）。
 * 只列了会出现在公寓合集里的楼盘；表里没有的楼盘排在最后，保持原来的先后。
 * 「Jackson Park」表里分 1/2/3 三栋，代码里只有一条，暂按最靠前的 Jackson Park 2（第 8 名）排。
 * 后端给公寓合集支持手动排序后，在 CMS 里设置，再删掉这个文件和 useBuildings.ts 里用到它的那一行。
 */
export const NY_RANK_2026: Record<string, number> = {
  dwtn: 4,
  "jackson-park": 8,
  "link-apartments-qpn": 11,
  "1-qps": 13,
  "the-bold": 24,
  "2-21-malt-drive": 27,
  hayden: 29,
  "sola-woodside": 34,
  "tower-28": 39,
  "vista-65": 45,
  "30-halletts-point": 46,
  "gotham-point": 48,
  "aura-lic": 49,
  "the-italic": 47,
  "2-20-malt-drive": 54,
  lumen: 57,
  "core-rego": 70,
  "20-halletts-point": 73,
  terra: 74,
  "skyline-tower": 79,
  "eagle-lofts": 5
};

/** 写在代码里、但属于 Only at USWOO（Preferred Partner）的楼盘，见 useBuildings.ts；迁进 CMS 后删掉 */
export const PREFERRED_CODE_SLUGS = ["fiat-house", "twenty50-by-windsor"];

/** Only at USWOO 的展示顺序（2026-12-17 名单）；FIAT House、Twenty50 要夹在后端那批中间，所以在这里统一排 */
export const ONLY_AT_USWOO_ORDER = [
  "forten-at-columbia", "icross-lic", "25-van-reipen", "8-homestead-place",
  "43-cottage", "1440-amsterdam-ave", "fiat-house", "twenty50-by-windsor", "singh-tower", "ivy-tower",
  "miramar-lot21", "the-greyson", "505-summit", "303-first-street", "eagle-loft-1", "eagle-lofts-2"
];
