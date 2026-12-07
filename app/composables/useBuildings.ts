import type { Building, BuildingBrowse, BuildingCard } from "~~/shared/types/api";

/**
 * 楼盘：数据来自 Vectra 的楼盘实体，在 CMS 的「新官网楼盘」里新建、编辑和发布；户型与价格可以跟随内部房源自动更新。
 *
 * 楼盘有九百多栋，每个页面只取自己要展示的：
 *  - 房源页：`fetchBuildingBrowse()`，筛选和翻页都在后端做，一次只拿一页卡片；
 *  - 首页精选、详情页的“更多楼盘”：`useBuildingCards()` 取排在前面的几栋；
 *  - AI 助手：`fetchBuildingCards()` 按标识取；
 *  - 楼盘详情页：单独取这一栋的完整资料（`/buildings/{slug}`）。
 * 不要再取全部楼盘的完整资料——那份数据有两兆多，会进每个页面的数据包。
 *
 * 注意：楼盘字段不经过 usePageContent 的 c() / img()，所以 CMS 里的实时预览暂时点不到楼盘字段，
 * 等 useCmsEdit 支持实体字段标记后再恢复（方案文档 P4）。
 */
export interface BuildingCardRef extends BuildingCard {
  /** 卡片封面的裁切位置（object-position），没填就居中 */
  position: string;
}
/** 楼盘详情页用的完整资料 */
export interface BuildingRef extends Building {
  position: string;
}

const withPosition = (item: BuildingCard): BuildingCardRef => ({ ...item, position: item.coverPosition });

/** 房源页的筛选条件；没设的不传 */
export interface BuildingBrowseQuery {
  region?: string;
  area?: string;
  priceMin?: number;
  priceMax?: number;
  beds?: number;
  baths?: number;
  /** 每一项是一组等价的设施 key，楼盘有其中之一就算有 */
  amenities?: string[][];
  page?: number;
  pageSize?: number;
}

type Api = ReturnType<typeof useApi>;

/** 房源页的一页楼盘（已按条件筛选、分组） */
export function fetchBuildingBrowse(api: Api, query: BuildingBrowseQuery) {
  return api<BuildingBrowse>("/buildings", {
    query: {
      view: "browse",
      region: query.region || undefined,
      area: query.area || undefined,
      priceMin: query.priceMin || undefined,
      priceMax: query.priceMax || undefined,
      beds: query.beds || undefined,
      baths: query.baths || undefined,
      amenities: query.amenities?.length ? query.amenities.map(keys => keys.join("|")).join(",") : undefined,
      page: query.page && query.page > 1 ? query.page : undefined,
      pageSize: query.pageSize
    }
  });
}

/** 按标识取楼盘卡片（一次最多 30 个）；查不到的不在结果里 */
export async function fetchBuildingCards(api: Api, slugs: string[]): Promise<BuildingCardRef[]> {
  if (!slugs.length) return [];
  const { list } = await api<{ list: BuildingCard[] }>("/buildings", { query: { view: "cards", slugs: slugs.join(",") } });
  return list.map(withPosition);
}

/**
 * 某个地区排在前面的几栋楼（按后台顺序）；不给地区时不含标了「只在所属地区展示」的。
 * 取不到时返回空列表，对应的栏目不显示，不让整页失败。
 */
export async function useBuildingCards(options: { region?: string; limit: number; exclude?: string }) {
  const api = useApi();
  const { data } = await useAsyncData(`building-cards:${options.region ?? ""}:${options.limit}:${options.exclude ?? ""}`, () =>
    api<{ list: BuildingCard[] }>("/buildings", { query: { view: "cards", region: options.region, limit: options.limit, exclude: options.exclude } })
      .then(result => result.list)
      .catch(() => [] as BuildingCard[])
  );
  return computed<BuildingCardRef[]>(() => (data.value ?? []).map(withPosition));
}

/**
 * 楼盘卡片要用到的值。
 */
export async function useBuildingFields() {
  // useTx 要在 await 之前调用：await 之后 Vue 组件上下文已经丢了，useI18n 会报错
  const { bi } = useTx();
  const regions = await useRegions();
  const text = (item: BuildingCard, key: "name" | "state" | "address" | "tag") => (key === "address" ? item.address : bi(item[key]));
  /** 封面：楼盘没有自己的封面时用所在城市的封面图 */
  const cover = (item: BuildingCard) => item.cover?.url || (regions.value.find(entry => entry.slug === item.region)?.cover?.url ?? "");
  const price = (item: BuildingCard) => item.startingPrice ?? 0;
  /** 这栋楼各项设施的英文名（AI 浮窗的卡片副标题用，与当前语言无关） */
  const amenityNames = (item: BuildingCard) => item.amenities.flatMap(group => group.items.map(leaf => leaf.en || leaf.zh));
  return { text, cover, price, amenityNames };
}
