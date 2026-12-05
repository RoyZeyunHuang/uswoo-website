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
const buildings = await useBuildings();
const listed = computed(() => buildings.value.find(item => item.slug === slug));
// 列表接口不带单元（505 Summit 有几百套），逐套展示的楼盘再单独取一次详情
const detail = listed.value?.unitDisplay === "units"
  ? (await useAsyncData(`building-units:${slug}`, () => api<Building>(`/buildings/${encodeURIComponent(slug)}`).catch(() => null))).data
  : ref<Building | null>(null);
const building = computed(() => {
  const item = listed.value;
  if (!item) return item;
  // 取详情失败时退回按户型合并
  return detail.value?.units?.length ? { ...item, unitFields: detail.value.unitFields ?? [], units: detail.value.units } : { ...item, unitDisplay: "plans" as const };
});
if (!building.value) {
  // 楼盘改过网址时，旧网址 301 到新网址；查不到就 404
  const found = await api<{ redirect?: string }>(`/buildings/${encodeURIComponent(slug)}`).catch(() => null);
  const target = found?.redirect;
  if (target) {
    const path = target.startsWith("/") ? target : `/listings/building/${target}`;
    await navigateTo(localePath(path), { redirectCode: 301 });
  } else {
    throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true });
  }
}
</script>
