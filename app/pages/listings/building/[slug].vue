<template>
  <ViewsBuildingView v-if="building" :building="building" />
</template>

<script setup lang="ts">
import type { Building } from "~~/shared/types/api";

/** 楼盘页：/listings/building/<slug>。楼盘信息来自楼盘实体（CMS「新官网楼盘」），版式在 views/BuildingView.vue。 */
const route = useRoute();
const api = useApi();
const localePath = useLocalePath();
const slug = String(route.params.slug);
// 只取这一栋楼的完整资料（含相册、户型；逐套展示的楼盘还带单元）。改过网址的楼盘，接口返回 { redirect: 新网址 }
const { data, error } = await useAsyncData(`building:${slug}`, async () => (await orNull(api<Building | { redirect: string }>(`/buildings/${encodeURIComponent(slug)}`))) ?? codeBuilding(slug));
// 接口故障时不当成“楼盘不存在”
if (error.value) throw createError({ statusCode: 503, statusMessage: "Content unavailable", fatal: true });
// 临时：后端还没有的楼盘用写在代码里的资料（app/utils/licBuildings.ts），迁进后端后删掉
function codeBuilding(key: string): Building | null {
  const item = LIC_BUILDINGS.find(entry => entry.slug === key);
  return item ? licToBuilding(item) : null;
}
const found = data.value;
if (found && "redirect" in found) {
  // 旧网址 301 到新网址
  const target = found.redirect;
  await navigateTo(localePath(target.startsWith("/") ? target : `/listings/building/${target}`), { redirectCode: 301 });
} else if (!found) {
  throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true });
}
const building = computed(() => {
  const item = data.value;
  if (!item || "redirect" in item) return null;
  // 没有可展示的单元时按户型合并
  return { ...item, position: item.coverPosition, unitDisplay: item.units?.length ? item.unitDisplay : ("plans" as const) };
});
</script>
