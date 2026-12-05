import type { Building } from "~~/shared/types/api";

/**
 * 楼盘：数据来自 Vectra 的楼盘实体（GET /buildings），不再读 CMS「房源页」页面 JSON 里的 buildings.items。
 * 在 CMS 的「新官网楼盘」里新建、编辑和发布；户型与价格可以跟随内部房源自动更新。
 *
 * 注意：楼盘字段不再经过 usePageContent 的 c() / img()，所以 CMS 里的实时预览暂时点不到楼盘字段，
 * 等 useCmsEdit 支持实体字段标记后再恢复（方案文档 P4）。
 */
export interface BuildingRef extends Building {
  /** 卡片封面的裁切位置（object-position），没填就居中 */
  position: string;
}

export async function useBuildings(region?: string) {
  const api = useApi();
  const { data, error } = await useAsyncData(`buildings:${region ?? ""}`, () => api<{ list: Building[]; total: number }>("/buildings", { query: region ? { region } : {} }));
  // 取不到时不渲染一个没有楼盘的空页面
  if (error.value || !data.value) throw createError({ statusCode: 503, statusMessage: "Content unavailable", fatal: true });
  return computed<BuildingRef[]>(() => data.value!.list.map(item => ({ ...item, position: item.coverPosition })));
}

/** 某个页面该展示哪些楼盘：地区页只展示本地区的；不带地区的页面不展示标了「只在所属地区展示」的 */
export const buildingsFor = (all: BuildingRef[], region?: string) => all.filter(item => (region ? item.region === region : !item.regionOnly));

/**
 * 楼盘卡片与筛选要用到的值。
 */
export async function useBuildingFields() {
  // useTx 要在 await 之前调用：await 之后 Vue 组件上下文已经丢了，useI18n 会报错
  const { bi } = useTx();
  const regions = await useRegions();
  const text = (item: BuildingRef, key: "name" | "state" | "address" | "tag") => (key === "address" ? item.address : bi(item[key]));
  /** 封面：楼盘没有自己的封面时用所在城市的封面图 */
  const cover = (item: BuildingRef) => item.cover?.url || (regions.value.find(entry => entry.slug === item.region)?.cover?.url ?? "");
  // 起租价、最多几间卧室、最多几个卫生间：给房源页的价格、户型筛选用
  const price = (item: BuildingRef) => item.startingPrice ?? 0;
  const maxBeds = (item: BuildingRef) => item.maxBeds ?? 0;
  const maxBaths = (item: BuildingRef) => item.maxBaths ?? 0;
  /** 这栋楼各项设施的英文名（AI 浮窗按关键词找“允许养宠物”之类，与当前语言无关） */
  const amenityNames = (item: BuildingRef) => item.amenities.flatMap(group => group.items.map(leaf => leaf.en || leaf.zh));
  return { text, cover, price, maxBeds, maxBaths, amenityNames };
}
