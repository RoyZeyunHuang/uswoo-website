/**
 * 临时内容（会议纪要 11.25）：全站城市统一顺序 NY → BOS → LA → PHI → DC → CHI。
 * 迁移时由负责人放进 CMS（如房源页的 filters.cityOrder），代码改读 CMS。
 */
export const CITY_ORDER = ["new-york", "boston", "los-angeles", "philadelphia", "washington-dc", "chicago"];

/** 按统一顺序排列地区；没列出的地区按原顺序排在最后 */
export function sortByCityOrder<T extends { slug: string }>(items: T[]): T[] {
  const rank = (slug: string) => (CITY_ORDER.includes(slug) ? CITY_ORDER.indexOf(slug) : CITY_ORDER.length);
  return items.map((item, index) => ({ item, index })).sort((a, b) => rank(a.item.slug) - rank(b.item.slug) || a.index - b.index).map(entry => entry.item);
}
