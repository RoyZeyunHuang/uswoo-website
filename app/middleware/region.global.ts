import type { Region } from "~~/shared/types/api";

/**
 * 站内点击到不带地区的汇总页时（例如从文章页点「房源」），按记住的地区在页面渲染之前就换成该地区的页面，
 * 否则会先渲染一次全站版，再被 useRegionAutoSelect 在挂载后换掉，访客能看到闪一下。
 * 首次打开的网址不在这里处理：服务端没有访客的记忆，由 <head> 里的内联脚本（regionRedirectScript）在浏览器里先跳走。
 * 定位选地区、「全部地区」等其余规则仍在 useRegionAutoSelect。
 */
export default defineNuxtRouteMiddleware((to, from) => {
  // 服务端输出不随访客变化；from.name 为空是首次进入，交给内联脚本
  if (import.meta.server || !from.name) return;
  // CMS 编辑器里内嵌的预览：编辑哪个地区由编辑器决定
  if (window.self !== window.top) return;

  const page = regionalPageOf(to.name);
  if (!page || typeof to.params.region === "string") return;

  const saved = savedRegion();
  const regions = useNuxtData<Region[]>("regions").data.value;
  if (!saved || !regions?.some(region => region.slug === saved)) return;

  // 用目标页面自己的语言（路由名以 ___en / ___zh 结尾），此时全站的当前语言可能还是上一页的
  const suffix = String(to.name).match(/___([a-z]+)$/)?.[1];
  const locale = suffix === "zh" ? "zh" : suffix === "en" ? "en" : undefined;
  const localePath = useLocalePath();
  return navigateTo({ path: localePath(regionPath(page, saved), locale), query: to.query, hash: to.hash }, { replace: true });
});
