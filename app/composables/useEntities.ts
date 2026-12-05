import type { Area, AmenityGroup, Collection, Developer, Office } from "~~/shared/types/api";

/**
 * 楼盘关联的几类实体：街区、设施字典、楼盘分组、开发商、办公室。
 * 都是公开只读接口；取不到时返回空列表，页面上对应的筛选或栏目留空，不让整页失败。
 */

/** 房源页街区筛选用：某个地区里勾了“出现在楼盘筛选”的街区，按后台顺序 */
export async function useFilterAreas(region?: string) {
  const api = useApi();
  const { data } = await useAsyncData(`areas:${region ?? ""}`, () => (region ? api<{ list: Area[] }>("/areas", { query: { region } }).then(r => r.list) : Promise.resolve([] as Area[])).catch(() => [] as Area[]));
  return computed(() => (data.value ?? []).filter(area => area.inFilter));
}

/** 房源页设施筛选用：设施字典里勾了“用作筛选项”的设施，按后台顺序 */
export async function useFilterAmenities() {
  const api = useApi();
  const { data } = await useAsyncData("amenities", () => api<{ list: AmenityGroup[] }>("/amenities").then(r => r.list).catch(() => [] as AmenityGroup[]));
  return computed(() => (data.value ?? []).flatMap(group => group.items).filter(item => item.isFilter));
}

/** 房源页的三类分组（独家、本季热门、公寓合集）；给了地区就含该地区自己的分组 */
export async function useCollections(region?: string) {
  const api = useApi();
  const { data } = await useAsyncData(`collections:${region ?? ""}`, () => api<{ list: Collection[] }>("/collections", { query: region ? { region } : {} }).then(r => r.list).catch(() => [] as Collection[]));
  return computed(() => data.value ?? []);
}

/** Partners 页的开发商 logo 墙：只要勾了“在合作伙伴页展示”的 */
export async function useDevelopers() {
  const api = useApi();
  const { data } = await useAsyncData("developers", () => api<{ list: Developer[] }>("/developers").then(r => r.list).catch(() => [] as Developer[]));
  return computed(() => (data.value ?? []).filter(item => item.showOnPartners));
}

/** 页脚办公室：全部地区里勾了“在页脚展示”的 */
export async function useFooterOffices() {
  const api = useApi();
  const { data } = await useAsyncData("offices", () => api<{ list: Office[] }>("/offices").then(r => r.list).catch(() => [] as Office[]));
  return computed(() => (data.value ?? []).filter(item => item.showInFooter));
}
