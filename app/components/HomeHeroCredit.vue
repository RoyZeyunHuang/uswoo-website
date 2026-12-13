<template>
  <!--
    Hero 照片的署名（CC BY-SA 要求写明作者、出处、许可与改动）。
    平时只在右下角留一行小字，点开在原地弹出小卡片，不遮挡页面、不打断浏览；点外面或按 Esc 收起。
  -->
  <div ref="root" class="hero-credit" :class="{ open }">
    <div v-show="open" :id="cardId" class="hero-credit-card" role="region" :aria-label="tx('Image credit')">
      <strong v-if="author">{{ author }}</strong>
      <p v-if="title">
        <a v-if="sourceUrl" :href="sourceUrl" target="_blank" rel="noopener">{{ title }}</a>
        <template v-else>{{ title }}</template>
      </p>
      <p v-if="note">{{ note }}</p>
      <p v-if="license">
        <a v-if="licenseUrl" :href="licenseUrl" target="_blank" rel="noopener license">{{ license }}</a>
        <template v-else>{{ license }}</template>
      </p>
    </div>
    <button type="button" class="hero-credit-btn" :aria-expanded="open" :aria-controls="cardId" :aria-label="tx('Image credit')" @click="open = !open">
      <span class="hero-credit-short">{{ short }}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
/** 文字由页面用 c() / raw() 取好传进来（直接输出，CMS 编辑预览靠文字里的标记定位字段） */
defineProps<{ short: string; author?: string; title?: string; note?: string; license?: string; sourceUrl?: string; licenseUrl?: string }>();

const { tx } = useTx();
const cardId = useId();
const open = ref(false);
const root = ref<HTMLElement | null>(null);

function onPointer(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false;
}
function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") open.value = false;
}
// 只在卡片打开时监听，平时不占任何事件
watch(open, isOpen => {
  if (!import.meta.client) return;
  if (isOpen) {
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
  } else {
    document.removeEventListener("pointerdown", onPointer);
    document.removeEventListener("keydown", onKey);
  }
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointer);
  document.removeEventListener("keydown", onKey);
});
</script>
