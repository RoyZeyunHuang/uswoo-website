<template>
  <ViewsBuildingView v-if="building" :building="building" />
</template>

<script setup lang="ts">
/** 楼盘页：/listings/building/<slug>。楼盘信息来自楼盘实体（CMS「新官网楼盘」），版式在 views/BuildingView.vue。 */
const route = useRoute();
const api = useApi();
const localePath = useLocalePath();
const slug = String(route.params.slug);
const buildings = await useBuildings();
const building = computed(() => buildings.value.find(item => item.slug === slug));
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
