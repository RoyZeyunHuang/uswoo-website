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

/** 房源页的一页楼盘（已按条件筛选、分组）：后端的 */
function fetchBackendBrowse(api: Api, query: BuildingBrowseQuery) {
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

/**
 * 临时内容：纽约页把写在代码里的楼盘（app/utils/licBuildings.ts 等）并进公寓合集，迁进后端「新官网楼盘」后删掉这段。
 * 后端的公寓合集一页放得下时，这里把两边合在一起重新按页切；后端数据多到要分页时不再混入（避免翻页重复）。
 * 代码里的楼盘按筛选条件自己过滤：街区、价格、卧室、卫浴、设施；设施按名称关键字对到后端设施字典的 key（licAmenityKeys）。
 */
export async function fetchBuildingBrowse(api: Api, query: BuildingBrowseQuery): Promise<BuildingBrowse> {
  if (query.region !== "new-york") return fetchBackendBrowse(api, query);
  const page = query.page && query.page > 1 ? query.page : 1;
  const pageSize = query.pageSize ?? 24;
  const base = await fetchBackendBrowse(api, { ...query, page: 1, pageSize: 60 });
  if (base.collection.total > base.collection.list.length) return fetchBackendBrowse(api, query);
  const taken = new Set([...base.exclusive, ...base.popular, ...base.collection.list].map(item => item.slug));
  const own = LIC_BUILDINGS.filter(item => !taken.has(item.slug));
  const extra = own.map(licToCard);
  // 设施筛选：每一项是一组等价的设施 key，楼盘有其中之一就算有；各项之间要都满足
  const hasAmenities = (item: LicBuilding) => {
    const keys = licAmenityKeys(item);
    return (query.amenities ?? []).every(group => group.some(key => keys.includes(key)));
  };
  const matched = own.filter((item, index) => {
    const card = extra[index]!;
    if (!hasAmenities(item)) return false;
    if (query.area && card.area.toLowerCase() !== query.area.toLowerCase()) return false;
    const price = card.startingPrice ?? 0;
    if (price && ((query.priceMin && price < query.priceMin) || (query.priceMax && price > query.priceMax))) return false;
    return (card.maxBeds ?? 0) >= (query.beds ?? 0) && (card.maxBaths ?? 0) >= (query.baths ?? 0);
  }).map(item => licToCard(item));
  // 写在代码里的 Preferred Partner（FIAT House、Twenty50）也放进 Only at USWOO，按名单顺序插在后端那批之间；其余代码楼盘留在公寓合集
  const preferred = matched.filter(card => PREFERRED_CODE_SLUGS.includes(card.slug)).map(card => ({ ...card, tag: { en: "Preferred Partner", zh: "Preferred Partner" } }));
  const rest = matched.filter(card => !PREFERRED_CODE_SLUGS.includes(card.slug));
  const exclusive = [...base.exclusive, ...preferred];
  const place = (slug: string) => { const at = ONLY_AT_USWOO_ORDER.indexOf(slug); return at < 0 ? Infinity : at; };
  exclusive.sort((a, b) => place(a.slug) - place(b.slug));
  // 公寓合集按 2026 年佣金排名排序（临时，见 nyRank2026.ts）；表里没有的排最后，稳定排序保持原来的先后
  const rank = (item: { slug: string }) => NY_RANK_2026[item.slug] ?? Infinity;
  const list = [...base.collection.list, ...rest].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) < rank(b) ? -1 : 1));
  return {
    ...base,
    total: base.total + matched.length,
    exclusive,
    collection: { list: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize },
    facets: {
      ...base.facets,
      total: base.facets.total + extra.length,
      prices: [...base.facets.prices, ...extra.map(card => card.startingPrice ?? 0).filter(Boolean)].sort((a, b) => a - b),
      maxBeds: Math.max(base.facets.maxBeds, ...extra.map(card => card.maxBeds ?? 0)),
      maxBaths: Math.max(base.facets.maxBaths, ...extra.map(card => card.maxBaths ?? 0))
    }
  };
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
