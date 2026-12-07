/**
 * 只换语言或地区（同一类页面，例如 /contact → /zh/contact、/boston/contact → /chicago/contact）时：
 * 不做淡入淡出，也不回到页面顶部。新页面的数据到了之后直接换上，版式相同的部分看起来不动，
 * 只有文字、图片这些确实不同的地方变化；导航下划线、联系页的城市选中项由 useSlideMark 滑到新位置。
 * 换到别的页面时照常淡入淡出（导航不参与，见 base.css 的 .page-*）。
 */
import type { RouteLocationNormalized } from "vue-router";

/** 页面类型：去掉语言后缀，分地区的页面和它的汇总页算同一类；其余参数（楼盘、文章标识）也要相同 */
function pageKind(route: RouteLocationNormalized) {
  const name = String(route.name ?? "").replace(/___[a-z]+$/, "");
  const { region: _region, ...params } = route.params;
  return `${regionalPageOf(name) ?? name}|${JSON.stringify(params)}`;
}

export default defineNuxtPlugin(() => {
  useRouter().beforeEach((to, from) => {
    const quiet = !!from.name && to.path !== from.path && pageKind(to) === pageKind(from);
    // 不淡入淡出靠样式（base.css 的 .quiet-switch）：旧页面的离开过渡在它渲染时就定好了，改路由上的 pageTransition 管不到它。
    // 新页面仍等数据到了才换上，中间不会空白
    if (import.meta.client) document.documentElement.classList.toggle("quiet-switch", quiet);
    if (quiet) to.meta.scrollToTop = false;
  });
});
