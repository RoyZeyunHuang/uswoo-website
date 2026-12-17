import type { Region } from "~~/shared/types/api";

/** 带地区的页面类型 → 网址里的那一段。不带地区的路径在 AGGREGATE 里（首页的地区版本是 /{region}）。 */
const REGIONAL = { home: "", services: "services", "city-guide": "city-guide", listings: "listings", press: "press", partners: "partners", about: "about", contact: "contact", careers: "careers" } as const;
const AGGREGATE = { home: "/", services: "/services", "city-guide": "/city-guides", listings: "/listings", press: "/press", partners: "/partners", about: "/about", contact: "/contact", careers: "/careers" } as const;
export type RegionalPage = keyof typeof REGIONAL;
export const REGIONAL_PAGES = Object.keys(REGIONAL) as RegionalPage[];

/** 不含语言前缀的路径：给了地区就是 /{region}/xxx，没给就是汇总页 */
export function regionPath(page: RegionalPage, region?: string | null): string {
  if (!region) return AGGREGATE[page];
  return REGIONAL[page] ? `/${region}/${REGIONAL[page]}` : `/${region}`;
}

/** 路由名（去掉语言后缀）→ 分地区的页面类型；不在表里的页面（文章、房源详情页等）没有地区版本 */
const REGIONAL_ROUTES: Record<string, RegionalPage> = {
  index: "home",
  region: "home",
  services: "services",
  "region-services": "services",
  "city-guides": "city-guide",
  "region-city-guide": "city-guide",
  listings: "listings",
  "region-listings": "listings",
  press: "press",
  "region-press": "press",
  partners: "partners",
  "region-partners": "partners",
  about: "about",
  "region-about": "about",
  contact: "contact",
  "region-contact": "contact",
  careers: "careers",
  "region-careers": "careers"
};
/** 当前路由属于哪一类分地区的页面；没有地区版本的页面返回 null */
export function regionalPageOf(routeName: unknown): RegionalPage | null {
  return REGIONAL_ROUTES[String(routeName ?? "").replace(/___[a-z]+$/, "")] ?? null;
}

/** 已上线的地区（全站共用一次请求） */
export async function useRegions() {
  const api = useApi();
  const { data } = await useAsyncData("regions", () => api<Region[]>("/regions").catch(() => [] as Region[]));
  // 城市顺序由接口给出（CMS「地区」里的排序），全站统一
  return computed(() => data.value ?? []);
}

/**
 * 地区页用：校验网址里的地区，不存在就是真实的 404。
 * 不传 slug（汇总页）时 region 为 null。
 */
export async function useRegion(slug?: string | null) {
  const regions = await useRegions();
  const region = computed(() => (slug ? (regions.value.find(item => item.slug === slug) ?? null) : null));
  if (slug && !region.value) throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true });
  return { region, regions };
}
