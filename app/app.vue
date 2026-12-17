<template>
  <!-- 页面切换要等新页面的数据：点下去 150 毫秒还没切过去就在顶部走进度条，让访客知道点到了 -->
  <NuxtLoadingIndicator color="var(--pink, #e6007e)" :height="2" :throttle="150" />
  <NuxtPage :page-key="pageKey" />
  <BackToTop />
  <RegionHint :regions="regions" />
  <AiChat />
</template>

<script setup lang="ts">
const { locale } = useI18n();
const head = useLocaleHead();
const config = useRuntimeConfig();

// CMS 可视化编辑预览时，区块显隐变化后让页面整体重新挂载（见 useCmsEdit）；平时就是按路由区分
const { epoch } = useCmsEdit();
// 用路径而不是完整网址：只改 ?page= 这类参数（房源页翻页）时不重新挂载整个页面
const pageKey = (route: { path: string }) => `${route.path}#${epoch.value}`;

// 访问记录（市场分析用），要在第一个 await 之前调用
useVisitLog();

// 站点名称、favicon、默认分享图来自 CMS「新官网页面 → 全站通用」的全站默认版本（不随地区变化）；
// 这里先取好，usePageSeo 直接读这份数据。导航、页脚在地区页上另取该地区的版本
const { img: siteImage } = await useSite({ global: true });

// 把访客带到他的地区：记住的地区自动进入，新访客按浏览器定位选一次（规则见 useRegionChoice）
const regions = await useRegions();
useRegionAutoSelect(regions);

useHead({
  // 有记忆时在画出任何内容之前就跳到对应地区（站内点击由 middleware/region.global.ts 负责），免得先闪一下全站版
  script: [{ innerHTML: regionRedirectScript(regions.value.map(region => region.slug)), tagPosition: "head", tagPriority: "critical" }],
  // data-lang 供沿用自原站的样式使用（html[data-lang="zh"] …）
  htmlAttrs: { lang: () => head.value.htmlAttrs?.lang ?? "en", "data-lang": () => locale.value },
  // canonical 由各页面的 usePageSeo 输出（地区页回退到全站默认时要指向汇总页），这里只保留 hreflang
  link: () => [
    ...(head.value.link ?? []).filter(link => link.rel !== "canonical"),
    ...(siteImage("brand.favicon") ? [{ rel: "icon" as const, href: siteImage("brand.favicon"), key: "favicon" }] : [])
  ],
  meta: () => [
    ...(head.value.meta ?? []),
    // 测试站整站不被收录；正式站由各页面自己决定
    ...(config.public.deployEnv === "production" ? [] : [{ name: "robots", content: "noindex, nofollow" }])
  ]
});
</script>
