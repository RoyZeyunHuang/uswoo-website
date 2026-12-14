/**
 * 联系电话和邮箱：在 CMS「全站通用」的 contact 里。地区页（/{region}/…）取该地区的版本（地区没单独设置的沿用全站默认），其他网址取全站默认。
 * 楼盘页、房源详情页这类网址不带地区的页面，把楼盘或房源所在的地区传进来，电话才是当地的。
 * phone / email 用 c() 输出（CMS 预览能定位），tel / mailto 链接用原始值拼。
 */
export async function useContactInfo(region?: string) {
  const { c, raw } = await useSite({ region });
  const phone = computed(() => c("contact.phone"));
  const email = computed(() => c("contact.email"));
  const tel = computed(() => `tel:${String(raw<string>("contact.phone") ?? "").replace(/[^+\d]/g, "")}`);
  const mailto = computed(() => `mailto:${String(raw<string>("contact.email") ?? "").trim()}`);
  return { phone, email, tel, mailto };
}
