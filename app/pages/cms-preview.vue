<template>
  <ClientOnly>
    <ViewsBuildingView v-if="building" :key="edit.epoch.value" :building="building" />
    <p v-else class="cms-preview-wait">Waiting for the CMS…</p>
  </ClientOnly>
</template>

<script setup lang="ts">
/**
 * CMS 楼盘编辑抽屉的实时预览页：只在被 CMS 内嵌（?cms-edit）时有内容。
 * 楼盘数据来自编辑器经 postMessage 送来的草稿（key 为 "building"，见 plugins/cms-edit.client.ts），不读接口，所以未发布的草稿楼盘也能预览。
 * 访客直接打开这个网址只会看到一行等待提示，且不让搜索引擎收录。
 */
import type { BuildingRef } from "~/composables/useBuildings";

const edit = useCmsEdit();
useHead({ meta: [{ name: "robots", content: "noindex,nofollow" }] });
const building = computed(() => {
  const draft = edit.overrides.value.building as unknown as (BuildingRef & { coverPosition?: string }) | undefined;
  return draft && Array.isArray(draft.plans) ? { ...draft, position: draft.coverPosition ?? "" } : null;
});
</script>
