<template>
  <!-- 楼盘卡片左上角的角标：CMS 里的标签用「 / 」隔开时拆成几个独立的小标签（例如 Exclusive / Coming Soon） -->
  <span v-if="parts.length" class="ls-tags">
    <span v-for="part in parts" :key="part" class="ls-tag" :class="{ soon: /^coming soon$|^即将推出$/i.test(part) }">{{ part }}</span>
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ text?: string | null }>();
const parts = computed(() => (props.text ?? "").split("/").map(part => part.trim()).filter(Boolean));
</script>

<style>
/* 几个标签并排放在图片左上角，窄屏放不下时换行；单个标签的底色沿用 .ls-tag */
.ls-tags { position: absolute; top: 14px; left: 14px; right: 14px; z-index: 1; display: flex; flex-wrap: wrap; gap: 6px; pointer-events: none; }
.pg .ls-tags .ls-tag { position: static; }
.pg .ls-tags .ls-tag.soon { background: var(--pink); }
@media (max-width: 767px) {
  .ls-tags { top: 10px; left: 10px; right: 10px; gap: 4px; }
}
</style>
